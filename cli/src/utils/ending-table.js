/**
 * The endings turn-completion-integrity asks for: the table of who each item waits on (R13, `blockerTable`) and the three
 * parts before it (R14, `threePartReport`). Each has its own on/off choice, and a line that says how to change it.
 *
 * The choices are in `.uds/config.json`, where the hook scripts read their settings (they carry no YAML parser,
 * so it is not the `.uds/config.yaml` other `uds config set` keys go to). Nothing else in UDS writes that file, so an update
 * cannot change a choice. No choice recorded means on.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import chalk from 'chalk';
import { t } from '../i18n/messages.js';

/** The setting, and where its messages are. */
const MESSAGES = { threePartReport: 'endingReport', blockerTable: 'endingTable' };
export const ENDING_KEYS = Object.keys(MESSAGES);

/** Where each harness with evidence that a turn did work names its hook. The others are never asked for an ending. */
const HOOK_CONFIGS = ['.claude/settings.json', '.codex/hooks.json'];

const configFile = (projectPath) => join(projectPath, '.uds', 'config.json');

/** The settings in `.uds/config.json`, or `{}` when there is no such file. Throws when it is there and is not a JSON object. */
function readSettings(projectPath) {
  const file = configFile(projectPath);
  if (!existsSync(file)) return {};
  const settings = JSON.parse(readFileSync(file, 'utf-8'));
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('not a JSON object');
  return settings;
}

/** `uds config get blockerTable|threePartReport` */
export function showEndingChoice(projectPath, key) {
  try {
    const value = readSettings(projectPath)[key];
    console.log(value === undefined || value === true ? 'on' : 'off');
  } catch {
    console.log('off'); // what the hook does with a file it cannot read
  }
}

/** `uds config set blockerTable|threePartReport on|off`: keeps every other setting in the file. */
export function setEndingChoice(projectPath, key, value) {
  const msg = t()[MESSAGES[key]];
  const on = { on: true, true: true, off: false, false: false }[String(value).toLowerCase()];
  if (on === undefined) {
    console.error(chalk.red(msg.badValue));
    process.exitCode = 1;
    return;
  }
  let settings;
  try {
    settings = readSettings(projectPath);
  } catch (error) {
    console.error(chalk.red(t().endingTable.unreadable.replace('{why}', error.message)));
    process.exitCode = 1;
    return;
  }
  const file = configFile(projectPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ ...settings, [key]: on }, null, 2)}\n`);
  console.log(chalk.green(on ? msg.turnedOn : msg.turnedOff));
}

/** One line for each ending that is on, with how to turn it off. Silent once the project has chosen, or when no hook would ask for it. */
export function printEndingHints(projectPath) {
  let settings;
  try {
    settings = readSettings(projectPath);
  } catch {
    return;
  }
  const wired = HOOK_CONFIGS.some((rel) => {
    try { return readFileSync(join(projectPath, rel), 'utf-8').includes('check-turn-completion'); } catch { return false; }
  });
  if (!wired) return;
  for (const key of ENDING_KEYS) if (settings[key] === undefined) console.log(chalk.cyan(`  ${t()[MESSAGES[key]].hint}`));
}
