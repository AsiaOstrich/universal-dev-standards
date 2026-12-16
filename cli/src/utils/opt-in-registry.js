/**
 * XSPEC-537: the opt-in feature registry. See `cli/opt-in-features.json` for what a row is and `opt-in-judges.js` for how
 * a row's state is judged.
 *
 * What this file does:
 *   - loads the registry (an unreadable or malformed one THROWS: a registry that silently loads as "no rows" is the
 *     "not registered, so invisible" failure this feature exists to prevent; the callers say so out loud and go on);
 *   - lists the rows a project has not turned on and has not said "do not ask again" about, as printable lines (R2);
 *   - records and clears "do not ask again" in the project's manifest (R3);
 *   - counts the codes a newer registry has that this one does not (R4).
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { JUDGES } from './opt-in-judges.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const OPT_IN_REGISTRY_PATH = join(__dirname, '../../opt-in-features.json');

/** `manifest.optInHints.dismissed.<code> = { date, version }`: the project said "do not ask again" about <code>. */
export const OPT_IN_HINTS_KEY = 'optInHints';

/** The UI languages a row's description must be written in (the keys of `src/i18n/messages.js`). */
export const OPT_IN_LANGUAGES = ['en', 'zh-tw', 'zh-cn'];

/**
 * Check the shape of a registry. Returns the problems (an empty list is a valid registry); the loader throws on any, and
 * `scripts/check-opt-in-registry.mjs` prints them.
 * @param {unknown} registry
 * @param {{judges?: object}} [opts]
 * @returns {string[]}
 */
export function validateOptInRegistry(registry, { judges = JUDGES } = {}) {
  const problems = [];
  if (!registry || typeof registry !== 'object' || !Array.isArray(registry.features)) return ['the registry has no "features" list'];
  const seen = new Set();
  registry.features.forEach((row, i) => {
    const at = `features[${i}]${row && row.code ? ` (${row.code})` : ''}`;
    if (!row || typeof row !== 'object') { problems.push(`${at}: not an object`); return; }
    if (typeof row.code !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.code)) problems.push(`${at}: "code" must be lower-case words joined by "-"`);
    else if (seen.has(row.code)) problems.push(`${at}: the code is used twice`);
    else seen.add(row.code);
    if (typeof row.judge !== 'string' || !row.judge) problems.push(`${at}: no "judge"`);
    else if (!judges[row.judge] || typeof judges[row.judge].judge !== 'function') problems.push(`${at}: judge "${row.judge}" has no function in src/utils/opt-in-judges.js`);
    if (typeof row.addedIn !== 'string' || !/^\d+\.\d+\.\d+/.test(row.addedIn)) problems.push(`${at}: "addedIn" must be a version`);
    if (!['on', 'off'].includes(row.newProjectDefault)) problems.push(`${at}: "newProjectDefault" must be "on" or "off"`);
    for (const lang of OPT_IN_LANGUAGES) {
      if (typeof row.description?.[lang] !== 'string' || !row.description[lang].trim()) problems.push(`${at}: no description in "${lang}"`);
    }
    for (const field of ['enableCommand', 'dismissCommand']) {
      if (typeof row[field] !== 'string' || !row[field].trim()) problems.push(`${at}: no "${field}"`);
    }
    if (!Array.isArray(row.flags) || row.flags.some((f) => typeof f !== 'string' || !f.startsWith('--'))) problems.push(`${at}: "flags" must be a list of --switches (may be empty)`);
    if (row.defaultOnForExistingFrom !== null && !(typeof row.defaultOnForExistingFrom === 'string' && /^\d+\.\d+$/.test(row.defaultOnForExistingFrom))) {
      problems.push(`${at}: "defaultOnForExistingFrom" must be X.Y or null`);
    }
  });
  return problems;
}

/**
 * Load the registry that ships with this CLI.
 * @param {string} [path]
 * @returns {{features: object[]}}
 * @throws {Error} when the file is missing, is not JSON, or has a row that cannot be used
 */
export function loadOptInRegistry(path = OPT_IN_REGISTRY_PATH) {
  let registry;
  try {
    registry = JSON.parse(readFileSync(path, 'utf-8'));
  } catch (error) {
    throw new Error(`cannot read the opt-in feature registry (${path}): ${error.message}`);
  }
  const problems = validateOptInRegistry(registry);
  if (problems.length > 0) throw new Error(`the opt-in feature registry has ${problems.length} problem(s): ${problems.join('; ')}`);
  return registry;
}

/** Has this project said "do not ask again" about the row? Either in the new field, or by the feature's own older record. */
export function isHintDismissed(manifest, row) {
  const record = manifest?.[OPT_IN_HINTS_KEY]?.dismissed?.[row.code]; // wire:opt-in-reads-dismissal
  if (record) return true;
  return !!JUDGES[row.judge]?.legacyDismissed?.(manifest);
}

const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), text);

/**
 * One printable line for a row, in the UI language `lang`, from the wording in `messages` (`t().optInHints`).
 * The words around the row's own sentence are the screen's; the sentence and the two commands are the row's.
 * @param {object} row
 * @param {string} lang - 'en' | 'zh-tw' | 'zh-cn'
 * @param {{line: string, defaultOnNote: string}} messages
 * @returns {string}
 */
export function formatOptInHintLine(row, lang, messages) {
  const description = row.description[lang] ?? row.description.en;
  const base = fill(messages.line, { description, enable: row.enableCommand, dismiss: row.dismissCommand });
  if (!row.defaultOnForExistingFrom) return base;
  return base + fill(messages.defaultOnNote, { version: row.defaultOnForExistingFrom });
}

/**
 * The rows to print for a project: judged "off" and not dismissed.
 * @param {string} projectPath
 * @param {object} manifest - the manifest as read (the record of "do not ask again" is in it)
 * @param {{scope?: 'update'|'check', registry?: object}} [opts] - `check` leaves out the rows that have their own, fuller line there (`ownCheckLine`)
 * @returns {object[]} the rows
 */
export function pendingOptInFeatures(projectPath, manifest, { scope = 'update', registry = loadOptInRegistry() } = {}) {
  const rows = [];
  for (const row of registry.features) {
    if (scope === 'check' && row.ownCheckLine) continue;
    if (isHintDismissed(manifest, row)) continue;
    if (JUDGES[row.judge].judge(projectPath, manifest) === 'off') rows.push(row);
  }
  return rows;
}

/**
 * Print the lines (R2) for one project, or say out loud that the registry could not be used. Never throws, never changes
 * the exit code: this is information.
 * @param {string} projectPath
 * @param {object} manifest
 * @param {{scope?: 'update'|'check', messages: object, lang: string, log?: Function, paint?: (text: string, colour: 'cyan'|'yellow') => string}} opts
 * @returns {number} how many lines were printed
 */
export function printOptInHints(projectPath, manifest, { scope = 'update', messages, lang, log = console.log, paint = (text) => text }) {
  let rows;
  try {
    rows = pendingOptInFeatures(projectPath, manifest, { scope });
  } catch (error) {
    log(paint(`  ${fill(messages.registryUnreadable, { error: error.message })}`, 'yellow'));
    log();
    return 0;
  }
  if (rows.length === 0) return 0;
  for (const row of rows) log(paint(`  ${formatOptInHintLine(row, lang, messages)}`, 'cyan'));
  log();
  return rows.length;
}

// ── R3: "do not ask again" in the manifest ─────────────────────────────────────────────────────────────────────────

/**
 * Change `.standards/manifest.json` as RAW JSON, the way `recordGitHooksChoice` does (`readManifest` migrates on read, so a
 * read-modify-write through it would change every other field), and change the in-memory `manifest` to match so a later
 * write of it keeps the change.
 * @returns {boolean} false when there is no manifest file to write
 */
function changeHints(projectPath, manifest, change) {
  if (manifest) change(manifest);
  const path = join(projectPath, '.standards', 'manifest.json');
  if (!existsSync(path)) return false;
  let raw;
  try { raw = JSON.parse(readFileSync(path, 'utf-8')); } catch { return false; }
  if (!raw || typeof raw !== 'object') return false;
  change(raw);
  writeFileSync(path, JSON.stringify(raw, null, 2));
  return true;
}

/** Record that the project does not want to be asked about `code` again. */
export function recordHintDismissal(projectPath, code, version, manifest = null, now = new Date()) {
  return changeHints(projectPath, manifest, (m) => {
    const hints = { ...(m[OPT_IN_HINTS_KEY] || {}) };
    hints.dismissed = { ...(hints.dismissed || {}), [code]: { date: now.toISOString().slice(0, 10), version } };
    m[OPT_IN_HINTS_KEY] = hints;
  });
}

/** Take the record away (the project turned the feature on). */
export function clearHintDismissal(projectPath, code, manifest = null) {
  return changeHints(projectPath, manifest, (m) => {
    const hints = { ...(m[OPT_IN_HINTS_KEY] || {}) };
    if (!hints.dismissed || !(code in hints.dismissed)) return;
    const dismissed = { ...hints.dismissed };
    delete dismissed[code];
    if (Object.keys(dismissed).length > 0) hints.dismissed = dismissed; else delete hints.dismissed;
    if (Object.keys(hints).length > 0) m[OPT_IN_HINTS_KEY] = hints; else delete m[OPT_IN_HINTS_KEY];
  });
}

/**
 * A feature that has a "do not ask again" record AND is now on: the record is stale, take it away (R3: turning a
 * feature on clears it, so turning it off later asks again). Called by a real update only; `--plan` and `check` never write.
 * @returns {string[]} the codes cleared
 */
export function clearDismissalsOfEnabledFeatures(projectPath, manifest, registry = loadOptInRegistry()) {
  const cleared = [];
  for (const row of registry.features) {
    if (!manifest?.[OPT_IN_HINTS_KEY]?.dismissed?.[row.code]) continue;
    if (JUDGES[row.judge].judge(projectPath, manifest) !== 'on') continue;
    clearHintDismissal(projectPath, row.code, manifest);
    cleared.push(row.code);
  }
  return cleared;
}

// ── R4: how many rows a newer release has that this one does not ──────────────────────────────────────────────────

/**
 * @param {unknown} latestCodes - the `udsOptInFeatures` of the newest release, as the registry packument gave it
 * @param {{features: object[]}} [registry] - this CLI's own
 * @returns {number|null} how many codes the newer release has that this one does not; null when the newer release's list
 *   is not known (no field, not a list of strings): never a guess
 */
export function countNewOptInFeatures(latestCodes, registry = loadOptInRegistry()) {
  if (!Array.isArray(latestCodes) || latestCodes.some((c) => typeof c !== 'string')) return null;
  const mine = new Set(registry.features.map((r) => r.code));
  return new Set(latestCodes.filter((c) => !mine.has(c))).size;
}
