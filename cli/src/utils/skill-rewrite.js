/**
 * Adopting a rewritten skill as the adopter's local overlay (XSPEC-500 R4 and R5).
 *
 * The rewrite of a skill for the adopter's own model is a CANDIDATE: a Markdown file whose `## ` sections are the
 * passages that were added for that model. What turns a candidate into the local overlay (`.uds/skill-overlays/
 * <skill>.md`, the file `uds update` reads and never replaces) is a MEASUREMENT: the calibration score of the
 * skill as UDS ships it, the score of the skill with the whole candidate added, and for every section the score
 * without it and with it. This module is the gate between the two. It calls no model: the scores are numbers in a
 * file, produced by whatever ran the calibration questions on the adopter's model.
 *
 * The rules, all-or-nothing because what gets written must be exactly what was measured:
 *
 *   R5  the rewritten version scores LOWER than the original          -> rejected, the original is kept
 *   R1  the rewritten version scores the SAME as the original         -> rejected: an overlay is only for a
 *       (XSPEC-500 R1: only a passage that turned a measured failure around is allowed in)
 *   R4  a section has no measurement record, or its `after` is not    -> rejected: a section without evidence
 *       above its `before`                                               is not adopted, and dropping it would
 *                                                                        leave a combination nobody measured
 *   a file the adopter already has is never replaced silently          -> `--replace` keeps a `.bak` copy
 *
 * What is written carries the evidence in its front matter, in the fields `OVERLAY_EVIDENCE_FIELDS` fixed in 7.0.
 * The installer already cuts front matter off before the text reaches the model.
 *
 * Imports Node built-ins and `js-yaml` only, plus the layer helpers of `capability-layers.js`.
 */

import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync } from 'fs';
import { dirname } from 'path';
import * as yaml from 'js-yaml';
import { OVERLAY_EVIDENCE_FIELDS, localOverlayPath, parseCapabilityTier, splitLayerFile } from './capability-layers.js';

/** A gain has to be larger than this to count (0 = any rise counts). The caller may raise it. */
export const DEFAULT_MIN_GAIN = 0;

/** `0.85` -> `85%`, `0.855` -> `85.5%`. Only for messages. */
export function percent(score) {
  return `${Math.round(score * 1000) / 10}%`;
}

function isoDay(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value.trim()) && !Number.isNaN(Date.parse(value.trim()))) {
    return value.trim().slice(0, 10);
  }
  return null;
}

const isScore = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;

/**
 * Split a candidate into its `## ` sections. Text before the first `## ` heading belongs to no section and cannot
 * be vouched for, so it is reported (`stray`). Headings inside a fenced code block are not sections.
 *
 * @param {string} raw
 * @returns {{ sections: Array<{id: string, text: string}>, stray: boolean, duplicates: string[] }}
 */
export function parseCandidate(raw) {
  const { body } = splitLayerFile(raw);
  const sections = [];
  let current = null;
  let stray = false;
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1][0];
      else if (fenceMatch[1][0] === fence) fence = null;
    }
    const heading = fence === null ? line.match(/^##[ \t]+(\S.*?)[ \t]*#*[ \t]*$/) : null;
    if (heading) {
      current = { id: heading[1].trim(), lines: [] };
      sections.push(current);
    } else if (current) {
      current.lines.push(line);
    } else if (line.trim() !== '') {
      stray = true;
    }
  }
  const seen = new Set();
  const duplicates = [];
  for (const s of sections) {
    if (seen.has(s.id)) duplicates.push(s.id);
    seen.add(s.id);
  }
  return {
    sections: sections.map((s) => ({ id: s.id, text: s.lines.join('\n').trim() })),
    stray,
    duplicates
  };
}

/**
 * Read a measurement file's content (JSON or YAML) and check its shape.
 *
 * @param {string} raw
 * @returns {{ data: Object|null, errors: string[] }}
 */
export function parseMeasurements(raw) {
  let doc;
  try {
    doc = yaml.load(raw);
  } catch (error) {
    return { data: null, errors: [`not valid JSON or YAML (${error.message.split('\n')[0]})`] };
  }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return { data: null, errors: ['the file must hold one object'] };
  const errors = [];
  const tier = parseCapabilityTier(doc.tier);
  if (!tier) errors.push('"tier" must be fast, standard or capable');
  const model = typeof doc.model === 'string' ? doc.model.trim() : '';
  if (!model) errors.push('"model" must say which model was measured');
  const measuredAt = isoDay(doc.measured_at);
  if (!measuredAt) errors.push('"measured_at" must be a date (YYYY-MM-DD)');
  if (!isScore(doc.original)) errors.push('"original" must be a score between 0 and 1 (the skill as UDS ships it)');
  if (!isScore(doc.rewritten)) errors.push('"rewritten" must be a score between 0 and 1 (the skill with the whole candidate added)');
  const sections = {};
  if (!doc.sections || typeof doc.sections !== 'object' || Array.isArray(doc.sections)) {
    errors.push('"sections" must map each section heading to { before, after }');
  } else {
    for (const [id, rec] of Object.entries(doc.sections)) {
      if (!rec || !isScore(rec.before) || !isScore(rec.after)) {
        errors.push(`section "${id}": "before" and "after" must both be scores between 0 and 1`);
      } else {
        sections[id] = { before: rec.before, after: rec.after };
      }
    }
  }
  if (errors.length > 0) return { data: null, errors };
  return {
    data: {
      skill: typeof doc.skill === 'string' ? doc.skill.trim() : null,
      tier,
      model,
      measuredAt,
      original: doc.original,
      rewritten: doc.rewritten,
      sections
    },
    errors: []
  };
}

/**
 * Decide whether a candidate may be adopted.
 *
 * @param {Object} args
 * @param {Array<{id: string, text: string}>} args.sections - the candidate's sections
 * @param {Object} args.measurements - from `parseMeasurements`
 * @param {number} [args.minGain] - a gain has to be larger than this
 * @returns {{ adopt: boolean, reasons: Array<Object> }} each reason is `{ code, ... }`:
 *   `worse` / `no-gain` (whole version), `no-record` / `section-no-gain` (one section), `record-without-section`
 */
export function judgeRewrite({ sections, measurements, minGain = DEFAULT_MIN_GAIN }) {
  const reasons = [];
  const { original, rewritten } = measurements;
  const wholeGain = Math.round((rewritten - original) * 1e9) / 1e9;
  if (wholeGain < 0) {
    reasons.push({ code: 'worse', original, rewritten }); // wire:rewrite-guard-score
  } else if (wholeGain <= minGain) {
    reasons.push({ code: 'no-gain', original, rewritten });
  }
  const ids = new Set(sections.map((s) => s.id));
  for (const s of sections) {
    const rec = measurements.sections[s.id];
    if (!rec) {
      reasons.push({ code: 'no-record', section: s.id }); // wire:rewrite-guard-evidence
      continue;
    }
    if (Math.round((rec.after - rec.before) * 1e9) / 1e9 <= minGain) {
      reasons.push({ code: 'section-no-gain', section: s.id, before: rec.before, after: rec.after });
    }
  }
  for (const id of Object.keys(measurements.sections)) {
    if (!ids.has(id)) reasons.push({ code: 'record-without-section', section: id });
  }
  return { adopt: reasons.length === 0, reasons };
}

/** One line per reason, for a person. */
export function describeReason(reason) {
  switch (reason.code) {
    case 'worse':
      return `the rewritten version scores ${percent(reason.rewritten)}, below the original's ${percent(reason.original)}: rejected, the original is kept`;
    case 'no-gain':
      return `the rewritten version scores ${percent(reason.rewritten)} and the original ${percent(reason.original)}: it did not raise the score, so there is nothing to adopt (an overlay is only for a measured improvement)`;
    case 'no-record':
      return `section "${reason.section}" has no measurement record: a section without evidence is not adopted (remove it or measure it)`;
    case 'section-no-gain':
      return `section "${reason.section}" scores ${percent(reason.after)} with it and ${percent(reason.before)} without: it did not raise the score (remove it and measure the rest again)`;
    case 'record-without-section':
      return `the measurement file has a record for "${reason.section}", which is not a section of the candidate: the measurement does not describe this candidate`;
    case 'exists':
      return `${reason.path} already exists: it is yours and is never replaced silently (pass --replace to replace it; a .bak copy is kept)`;
    default:
      return reason.code;
  }
}

/**
 * The text of the overlay file: front matter with one evidence entry per section, then the sections.
 *
 * @param {Array<{id: string, text: string}>} sections
 * @param {Object} measurements - from `parseMeasurements`
 * @returns {string}
 */
export function renderOverlay(sections, measurements) {
  const evidence = sections.map((s) => {
    const rec = measurements.sections[s.id];
    const entry = {
      section: s.id,
      tier: measurements.tier,
      model: measurements.model,
      before: rec.before,
      after: rec.after,
      measured_at: measurements.measuredAt
    };
    return Object.fromEntries(OVERLAY_EVIDENCE_FIELDS.map((field) => [field, entry[field]]));
  });
  const front = yaml.dump({ evidence }, { lineWidth: -1 }).trimEnd();
  const body = sections.map((s) => `## ${s.id}\n\n${s.text}`).join('\n\n');
  return `---\n${front}\n---\n${body}\n`;
}

/**
 * Judge a candidate and, when it passes, write the local overlay.
 *
 * @param {Object} args
 * @param {string} args.skill - the skill's folder name
 * @param {string} args.candidateText
 * @param {string} args.measurementsText
 * @param {string|null} args.udsRoot - the `.uds` folder the overlay goes under
 * @param {boolean} [args.replace] - replace an overlay that is already there (a `.bak` copy is kept)
 * @param {boolean} [args.dryRun] - decide, write nothing
 * @param {number} [args.minGain]
 * @returns {{ status: 'adopted'|'would-adopt'|'rejected'|'invalid', path: string|null, reasons: Array<Object>,
 *             errors: string[], measurements: Object|null, backup: string|null, sections: string[] }}
 */
export function adoptRewrite({ skill, candidateText, measurementsText, udsRoot, replace = false, dryRun = false, minGain = DEFAULT_MIN_GAIN }) {
  const outcome = (status, extra = {}) => ({ status, path: null, reasons: [], errors: [], measurements: null, backup: null, sections: [], ...extra });
  const path = localOverlayPath(udsRoot, skill);
  if (!path) return outcome('invalid', { errors: ['there is no place for a local overlay in this install'] });

  const { sections, stray, duplicates } = parseCandidate(candidateText);
  const candidateErrors = [];
  if (sections.length === 0) candidateErrors.push('the candidate has no "## " section: every passage has to sit under a heading, because evidence is recorded per section');
  if (stray) candidateErrors.push('the candidate has text before its first "## " heading: that text belongs to no section and cannot be vouched for');
  for (const id of duplicates) candidateErrors.push(`two sections are called "${id}": a measurement record can only name one`);
  for (const s of sections) if (s.text === '') candidateErrors.push(`section "${s.id}" is empty`);
  const parsed = parseMeasurements(measurementsText);
  if (candidateErrors.length > 0 || !parsed.data) {
    return outcome('invalid', { errors: [...candidateErrors, ...parsed.errors.map((e) => `measurement file: ${e}`)] });
  }
  const measurements = parsed.data;

  const verdict = judgeRewrite({ sections, measurements, minGain });
  const ids = sections.map((s) => s.id);
  if (!verdict.adopt) return outcome('rejected', { reasons: verdict.reasons, measurements, path, sections: ids });

  if (existsSync(path) && !replace) {
    return outcome('rejected', { reasons: [{ code: 'exists', path }], measurements, path, sections: ids }); // wire:rewrite-keeps-existing
  }
  if (dryRun) return outcome('would-adopt', { measurements, path, sections: ids });

  let backup = null;
  if (existsSync(path)) {
    backup = `${path}.bak`;
    copyFileSync(path, backup);
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, renderOverlay(sections, measurements)); // wire:rewrite-writes-overlay
  return outcome('adopted', { measurements, path, backup, sections: ids });
}

/** The text of a file the caller names, or null when it cannot be read (the caller says why). */
export function readTextFile(file) {
  try {
    return readFileSync(file, 'utf-8');
  } catch {
    return null;
  }
}
