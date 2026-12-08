/**
 * Verification stamps for skills (XSPEC-500 R8, points 3c and 4).
 *
 * A skill carried into a model's context is only worth carrying if it makes that model do better than it does
 * without it, and a model that gets stronger can make a skill redundant. So every skill is re-verified on each
 * capability layer from time to time, and the result is a STAMP: which skill, which layer, which model, when, and
 * what carrying the skill was worth against leaving it out. The measurement is `npm run eval:ablation` (DEC-150);
 * this module is the record of it and the clock on it. It calls no model.
 *
 * File (`.uds/skill-verification-stamps.json` in a project):
 *
 *   { "version": 1,
 *     "stamps": [ { "skill": "tdd-assistant", "tier": "fast", "model": "...", "verified_at": "2026-12-04",
 *                   "with_rate": 0.9, "without_rate": 0.6, "noise_band": 0.05, "verdict": "effective" } ] }
 *
 *   with_rate / without_rate   pass rate (0..1) with and without the skill; the gap is their difference
 *   noise_band                 the largest gap between repeats (0..1), or null when it could not be told
 *   verdict                    the verdict `eval:ablation` gave (one of VERDICTS)
 *
 * A stamp is STALE once it is older than 90 days (decision 839甲): exactly 90 days is not stale, 91 is. A stamp whose
 * verdict says carrying the skill was no better than leaving it out is SLIMMABLE ("可精簡"); a human decides
 * whether to slim or close the skill, and slimmable is not a reason to call a stamp stale.
 *
 * Imports Node built-ins only, so `uds check`, the maintainer script and the tests all reach it.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { CAPABILITY_TIERS } from './capability-layers.js';

/** File name of the stamps, inside a `.uds` folder. */
export const STAMP_FILE = 'skill-verification-stamps.json';

/** Older than this many days is stale (decision 839甲, XSPEC-500 R8 point 4). */
export const STAMP_MAX_AGE_DAYS = 90;

/** The verdicts of `cli/scripts/skill-ablation-eval.mjs`. */
export const VERDICTS = Object.freeze(['effective', 'within-noise', 'shrink', 'delete-candidate', 'cannot-judge']);

/** The verdicts that say carrying the skill was not better than leaving it out. */
const SLIMMABLE_VERDICTS = Object.freeze(['within-noise', 'shrink']);

const DAY_MS = 24 * 60 * 60 * 1000;

/** The path of the stamps under a `.uds` folder. */
export function stampFilePath(udsRoot) {
  return udsRoot ? join(udsRoot, STAMP_FILE) : null;
}

const isRate = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/**
 * Check one stamp's shape.
 * @param {unknown} s
 * @returns {string[]} what is wrong; empty when it is fine
 */
export function stampProblems(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['not an object'];
  const problems = [];
  if (typeof s.skill !== 'string' || !s.skill.trim()) problems.push('"skill" must be the skill name');
  if (!CAPABILITY_TIERS.includes(s.tier)) problems.push(`"tier" must be one of ${CAPABILITY_TIERS.join(', ')}`);
  if (typeof s.model !== 'string' || !s.model.trim()) problems.push('"model" must say which model was verified');
  if (!isDay(s.verified_at)) problems.push('"verified_at" must be a date (YYYY-MM-DD)');
  if (!isRate(s.with_rate)) problems.push('"with_rate" must be a pass rate between 0 and 1');
  if (!isRate(s.without_rate)) problems.push('"without_rate" must be a pass rate between 0 and 1');
  if (s.noise_band !== null && s.noise_band !== undefined && !isRate(s.noise_band)) problems.push('"noise_band" must be between 0 and 1, or null');
  if (!VERDICTS.includes(s.verdict)) problems.push(`"verdict" must be one of ${VERDICTS.join(', ')}`);
  return problems;
}

/**
 * Read a stamp file.
 *
 * @param {string|null} file
 * @returns {{ present: boolean, stamps: Object[], problems: string[] }}
 *   `present` is false when there is no file (which is the normal state: nothing is said about it). A file that is
 *   there and cannot be used gives `problems`, and its stamps are not trusted: a file with ANY wrong stamp yields no
 *   stamps, so a half-read file is never mistaken for a complete one.
 */
export function readStamps(file) {
  if (!file || !existsSync(file)) return { present: false, stamps: [], problems: [] };
  let doc;
  try {
    doc = JSON.parse(readFileSync(file, 'utf-8'));
  } catch (error) {
    return { present: true, stamps: [], problems: [`not valid JSON (${error.message.split('\n')[0]})`] };
  }
  if (!doc || typeof doc !== 'object' || !Array.isArray(doc.stamps)) {
    return { present: true, stamps: [], problems: ['"stamps" must be a list'] };
  }
  const problems = [];
  const seen = new Set();
  doc.stamps.forEach((s, i) => {
    const where = `stamp #${i + 1}${s && typeof s.skill === 'string' ? ` (${s.skill}${s.tier ? `, ${s.tier}` : ''})` : ''}`;
    for (const p of stampProblems(s)) problems.push(`${where}: ${p}`);
    if (s && typeof s === 'object') {
      const key = `${s.skill}\u0000${s.tier}`;
      if (seen.has(key)) problems.push(`${where}: a second stamp for the same skill and layer`);
      seen.add(key);
    }
  });
  return { present: true, stamps: problems.length === 0 ? doc.stamps : [], problems };
}

/** The gap in pass rate: with the skill minus without it (a number, not rounded for display). */
export const gapOf = (stamp) => Math.round((stamp.with_rate - stamp.without_rate) * 1e9) / 1e9;

/** True when carrying the skill was no better than leaving it out on this layer. */
export const isSlimmable = (stamp) => SLIMMABLE_VERDICTS.includes(stamp.verdict);

/** Whole days between a stamp's date and `now`. */
export function ageInDays(stamp, now) {
  return Math.floor((now.getTime() - Date.parse(`${stamp.verified_at}T00:00:00Z`)) / DAY_MS);
}

/**
 * The stamps older than 90 days.
 * @param {Object[]} stamps
 * @param {Date} now - injected, never read from the clock here
 * @returns {Array<{ skill: string, tier: string, days: number }>}
 */
export function staleStamps(stamps, now) {
  const stale = [];
  for (const s of stamps) {
    const days = ageInDays(s, now);
    if (days > STAMP_MAX_AGE_DAYS) stale.push({ skill: s.skill, tier: s.tier, days }); // wire:stale-after-90-days
  }
  return stale;
}

/** The line `uds check` prints for one stale stamp. */
export function staleLine({ skill, tier, days }) {
  return `verification stamp of ${skill} on the ${tier} layer is ${days} days old (more than ${STAMP_MAX_AGE_DAYS}): verify it again with \`npm run eval:ablation\` and record the result`;
}

/**
 * One stamp from one entry of an `eval:ablation` report (`report.summary[]`).
 *
 * @param {Object} entry - `{ skill, model, arms: {'with-skill': {pass_rate}, 'without-skill': {pass_rate}}, noise_band, verdict }`
 * @param {Object} args
 * @param {string} args.tier - the layer the measured model stands for
 * @param {string} args.verifiedAt - YYYY-MM-DD
 * @returns {Object} the stamp
 * @throws {Error} when the entry does not say both pass rates (a stamp with a made-up number would be worse than none)
 */
export function stampFromAblationEntry(entry, { tier, verifiedAt }) {
  const withRate = entry?.arms?.['with-skill']?.pass_rate;
  const withoutRate = entry?.arms?.['without-skill']?.pass_rate;
  if (!isRate(withRate) || !isRate(withoutRate)) {
    throw new Error(`the report entry for ${entry?.skill ?? '?'} x ${entry?.model ?? '?'} has no pass rate for with-skill and without-skill (an arm had no determined run)`);
  }
  const stamp = {
    skill: entry.skill, // wire:stamp-from-ablation
    tier,
    model: entry.model,
    verified_at: verifiedAt,
    with_rate: withRate,
    without_rate: withoutRate,
    noise_band: isRate(entry.noise_band) ? entry.noise_band : null,
    verdict: entry.verdict
  };
  const problems = stampProblems(stamp);
  if (problems.length > 0) throw new Error(`cannot make a stamp from the report entry: ${problems.join('; ')}`);
  return stamp;
}

/** The list with `stamp` in it, replacing the one of the same skill and layer. */
export function withStamp(stamps, stamp) {
  const rest = stamps.filter((s) => !(s.skill === stamp.skill && s.tier === stamp.tier));
  return [...rest, stamp];
}

/** Write the stamps (creating the folder). */
export function writeStamps(file, stamps) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ version: 1, stamps }, null, 2)}\n`);
}
