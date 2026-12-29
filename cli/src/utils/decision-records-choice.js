/**
 * How much an architecture decision record must say about being wrong: the project's choice, and where it is kept.
 *
 * The choice is `decisionRecords` in `.standards/manifest.json`, so it is shared with the team and goes away with
 * `uds uninstall`. `existing` holds a fingerprint of every record that was there when the switch was turned on: those are
 * not judged until somebody changes them. Fingerprints, not a commit, because a shallow clone or a squash merge loses the
 * commit and a project without git has none.
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { t } from '../i18n/messages.js';
import { fingerprintRecords } from './decision-records.js';

export const DECISION_KEY = 'decisionRecords';
export const DECISION_LEVELS = ['off', 'hard-to-reverse', 'every'];
export const DEFAULT_DECISION_LEVEL = 'hard-to-reverse';

/** Raise this when a level is added, removed or changes meaning: every project is then asked again. */
const OPTIONS_VERSION = 1;

/** The recorded choice, or null when there is none or it cannot be used. */
export function decisionChoiceOf(manifest) {
  const choice = manifest?.[DECISION_KEY];
  return choice && DECISION_LEVELS.includes(choice.level) ? choice : null;
}

/** Turning the switch on takes the fingerprints; moving between the two "on" levels keeps the ones taken then. */
function newChoice(projectPath, level, chosenBy, before) {
  const existing = before && before.level !== 'off' && before.existing ? before.existing : fingerprintRecords(projectPath);
  return { level, chosenBy, optionsVersion: OPTIONS_VERSION, ...(level === 'off' ? {} : { existing }) };
}

/** Somebody chose, among the options as they are now. A default that `-y` wrote down is not a choice. */
const settled = (choice) => !!choice && choice.chosenBy !== 'default' && choice.optionsVersion === OPTIONS_VERSION;

/**
 * Decide the level for `uds init` and `uds update`.
 *
 * @param {string} projectPath
 * @param {object|null} manifest - null for a new project
 * @param {{yes: boolean, ask: ((current: string) => Promise<string>)|null}} how - `ask` is null when nobody can answer
 * @returns {Promise<object|null>} the choice to record, or null when what is recorded stays as it is (also when docs/adr cannot be read)
 */
export async function decideDecisionLevel(projectPath, manifest, { yes, ask }) {
  const before = decisionChoiceOf(manifest);
  if (settled(before)) return null;
  if (yes ? before : !ask) return null;
  const level = yes ? DEFAULT_DECISION_LEVEL : await ask(before?.level ?? DEFAULT_DECISION_LEVEL);
  try {
    const choice = newChoice(projectPath, level, yes ? 'default' : 'asked', before);
    if (yes) console.log(chalk.cyan(`  ${t().decisionRecords.defaulted}`));
    return choice;
  } catch (error) {
    // Without the fingerprints every old record would be judged as new. An install or update does not stop for this.
    console.log(chalk.yellow(`  ${t().decisionRecords.couldNotLook.replace('{why}', error.message)}`));
    return null;
  }
}

const manifestFile = (projectPath) => join(projectPath, '.standards', 'manifest.json');

/** Write the choice into the manifest on disk, leaving every other key as it is there. */
export function recordDecisionChoice(projectPath, choice) {
  const file = manifestFile(projectPath);
  if (!existsSync(file)) return;
  const manifest = JSON.parse(readFileSync(file, 'utf-8'));
  writeFileSync(file, JSON.stringify({ ...manifest, [DECISION_KEY]: choice }, null, 2));
}

/** `uds config get decisionRecords` */
export function showDecisionLevel(projectPath) {
  let choice = null;
  try { choice = decisionChoiceOf(JSON.parse(readFileSync(manifestFile(projectPath), 'utf-8'))); } catch { /* not a UDS project: nothing recorded */ }
  console.log(choice ? choice.level : t().decisionRecords.notRecorded);
}

/** `uds config set decisionRecords off|hard-to-reverse|every` */
export function setDecisionLevel(projectPath, value) {
  const msg = t().decisionRecords;
  const fail = (text) => {
    console.error(chalk.red(text));
    process.exitCode = 1;
  };
  if (!DECISION_LEVELS.includes(value)) return fail(msg.badValue);
  if (!existsSync(manifestFile(projectPath))) return fail(msg.notInitialized);
  try {
    const before = decisionChoiceOf(JSON.parse(readFileSync(manifestFile(projectPath), 'utf-8')));
    recordDecisionChoice(projectPath, newChoice(projectPath, value, 'command', before));
  } catch (error) {
    return fail(msg.unreadable.replace('{why}', error.message));
  }
  console.log(chalk.green(`${msg.nowSet} ${msg.levels[value]}`));
}
