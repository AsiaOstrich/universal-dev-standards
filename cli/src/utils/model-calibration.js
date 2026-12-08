/**
 * Turning the results of the calibration questions into a capability-layer label (XSPEC-500 R2).
 *
 * The questions are run, without any skill, on the model whose layer is wanted (the "search only" condition of
 * XSPEC-499 appendix D). They use the question-set format and the result-row format of `eval:ablation` (DEC-150), so
 * that the calibration and the skill evaluations are one mechanism and not two (XSPEC-500 R7): a row is
 * `{ skill, model, arm, task, rep, passed, status, ... }` and the rows of a calibration have `arm: 'without-skill'`.
 *
 * The score is the share of runs whose own verification command passed. A program decides, no model judges a model
 * (R8 point 6). A run that could not be decided (the environment broke: `passed: null`) is NOT left out of the
 * denominator: a label made from fewer runs than were meant to be measured would look as sure as one from all of
 * them, so the whole calibration is refused instead.
 *
 * The layer comes from the score alone, never from the model's name or vendor (XSPEC-499 appendix G):
 *
 *   score <  FAST_BELOW   -> fast        (needs the steps written out)
 *   score >= CAPABLE_AT   -> capable     (does better with goals than with steps)
 *   otherwise             -> standard
 *
 * 🔴 THE TWO NUMBERS ARE AN INITIAL JUDGMENT, NOT CALIBRATED. XSPEC-500 names no threshold. The only measurements are
 * XSPEC-499 appendix H (search-only score on 6 questions x 3 runs: 99% for two stronger Claude models, 91% for the
 * smallest), and 6 questions cannot tell the two stronger ones apart (OQ-3). 0.95 puts the 91% model in `fast` and
 * the 99% ones out of it; 0.99 is where "no failures to speak of" starts. A ruling on them is pending; the command
 * lets the caller move both, and the label records the ones it used.
 *
 * Imports `js-yaml` and the layer helpers only.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import * as yaml from 'js-yaml';
import { CALIBRATION_FILE } from './capability-tier-source.js';

/** Below this score a model is `fast`. Initial judgment, not calibrated (see the header). */
export const DEFAULT_FAST_BELOW = 0.95;

/** At or above this score a model is `capable`. Initial judgment, not calibrated (see the header). */
export const DEFAULT_CAPABLE_AT = 0.99;

/** The condition a calibration is measured in: no skill. */
export const CALIBRATION_ARM = 'without-skill';

const round4 = (n) => Math.round(n * 10000) / 10000;

/**
 * Read result rows (one JSON object per line, the file `eval:ablation --results` writes).
 * @param {string} text
 * @returns {{ rows: Object[], errors: string[] }}
 */
export function parseResultRows(text) {
  const rows = [];
  const errors = [];
  String(text).split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '') return;
    try {
      const row = JSON.parse(line);
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('not an object');
      rows.push(row);
    } catch (error) {
      errors.push(`line ${i + 1}: not a JSON object (${error.message})`);
    }
  });
  return { rows, errors };
}

/** The models that have calibration rows. */
export function modelsOf(rows) {
  return [...new Set(rows.filter((r) => r.arm === CALIBRATION_ARM && typeof r.model === 'string').map((r) => r.model))];
}

/**
 * Score one model.
 * @returns {{ runs: number, passes: number, undeterminable: number, score: number|null }}
 */
export function scoreRows(rows, model) {
  const mine = rows.filter((r) => r.arm === CALIBRATION_ARM && r.model === model);
  const undeterminable = mine.filter((r) => r.passed === null || r.passed === undefined).length;
  const determined = mine.filter((r) => r.passed === true || r.passed === false);
  const passes = determined.filter((r) => r.passed === true).length;
  return {
    runs: mine.length,
    passes,
    undeterminable,
    score: determined.length === 0 ? null : passes / determined.length
  };
}

/**
 * The layer for a score.
 * @param {number} score - 0..1
 * @param {{ fastBelow?: number, capableAt?: number }} [thresholds]
 * @returns {'fast'|'standard'|'capable'}
 */
export function tierForScore(score, { fastBelow = DEFAULT_FAST_BELOW, capableAt = DEFAULT_CAPABLE_AT } = {}) {
  const s = Math.round(score * 1e9) / 1e9;
  if (s < fastBelow) return 'fast'; // wire:calibrate-tier-from-score
  if (s >= capableAt) return 'capable';
  return 'standard';
}

/**
 * Score a model's rows and, unless `dryRun`, write the label.
 *
 * @param {Object} args
 * @param {string} args.rowsText - the result rows (JSONL)
 * @param {string|null} [args.model] - which model; may be left out when the rows hold exactly one
 * @param {string} args.date - YYYY-MM-DD of the measurement
 * @param {string|null} args.udsRoot - the `.uds` folder the label goes under
 * @param {number} [args.fastBelow]
 * @param {number} [args.capableAt]
 * @param {boolean} [args.dryRun]
 * @returns {{ status: 'labelled'|'would-label'|'refused'|'invalid', code: number, errors: string[], model: string|null,
 *             tier: string|null, score: number|null, runs: number, passes: number, path: string|null }}
 *   `code` is the exit code the command uses: 0 labelled, 1 refused (the measurement cannot be trusted), 2 usage.
 */
export function calibrateFromRows({ rowsText, model = null, date, udsRoot, fastBelow = DEFAULT_FAST_BELOW, capableAt = DEFAULT_CAPABLE_AT, dryRun = false }) {
  const out = (status, code, extra = {}) => ({ status, code, errors: [], model: null, tier: null, score: null, runs: 0, passes: 0, path: null, ...extra });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    return out('invalid', 2, { errors: ['--date must be a date (YYYY-MM-DD)'] });
  }
  if (!(fastBelow > 0 && fastBelow <= 1 && capableAt > 0 && capableAt <= 1 && fastBelow <= capableAt)) {
    return out('invalid', 2, { errors: ['--fast-below and --capable-at must be numbers in (0, 1], with --fast-below not above --capable-at'] });
  }
  if (!udsRoot) return out('invalid', 2, { errors: ['there is no place for a calibration label in this install'] });

  const { rows, errors } = parseResultRows(rowsText);
  if (errors.length > 0) return out('invalid', 2, { errors: errors.slice(0, 5) });
  const models = modelsOf(rows);
  if (models.length === 0) {
    return out('invalid', 2, { errors: [`the rows hold no calibration run (a row with arm "${CALIBRATION_ARM}"): run \`eval:ablation --calibration\` first`] });
  }
  let chosen = model;
  if (!chosen) {
    if (models.length > 1) return out('invalid', 2, { errors: [`the rows hold more than one model (${models.join(', ')}): say which with --model`] });
    chosen = models[0];
  } else if (!models.includes(chosen)) {
    return out('invalid', 2, { errors: [`the rows hold no calibration run of "${chosen}" (they hold: ${models.join(', ')})`] });
  }

  const { runs, passes, undeterminable, score } = scoreRows(rows, chosen);
  if (undeterminable > 0 || score === null) {
    return out('refused', 1, {
      model: chosen,
      runs,
      passes,
      errors: [`${undeterminable} of ${runs} runs of "${chosen}" could not be decided (the environment broke, not the model): a label made from fewer runs than were meant would look as sure as a full one. Run the questions again`]
    });
  }

  const tier = tierForScore(score, { fastBelow, capableAt });
  const path = join(udsRoot, CALIBRATION_FILE);
  if (dryRun) return out('would-label', 0, { model: chosen, tier, score, runs, passes, path });

  const label = {
    tier,
    model: chosen,
    calibrated_at: date,
    score: round4(score),
    runs,
    thresholds: { fast_below: fastBelow, capable_at: capableAt }
  };
  mkdirSync(dirname(path), { recursive: true });
  const header = '# Written by `uds calibrate` from the result rows of the calibration questions (XSPEC-500 R2).\n# The layer comes from the score alone. Measure again when the model changes or after 90 days.\n';
  writeFileSync(path, header + yaml.dump(label, { lineWidth: -1 })); // wire:calibrate-writes-label
  return out('labelled', 0, { model: chosen, tier, score, runs, passes, path });
}

/** The text of a file, or null when it cannot be read. */
export function readRowsFile(file) {
  if (!file || !existsSync(file)) return null;
  try {
    return readFileSync(file, 'utf-8');
  } catch {
    return null;
  }
}
