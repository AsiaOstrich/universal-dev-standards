/**
 * `.uds/config.json`: the project's own choices that hook scripts and `uds check` read. `uds config set` writes it, and so
 * does setting up the layers of checks (`uds init`, `uds update --layers`). A plain update never does.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

export const SETTINGS_FILE = '.uds/config.json';
const file = (projectPath) => join(projectPath, SETTINGS_FILE);

/** The settings, or `{}` when there is no such file. Throws when it is there and is not a JSON object. */
export function readSettings(projectPath) {
  if (!existsSync(file(projectPath))) return {};
  const settings = JSON.parse(readFileSync(file(projectPath), 'utf-8'));
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('not a JSON object');
  return settings;
}

export function writeSettings(projectPath, settings) {
  mkdirSync(dirname(file(projectPath)), { recursive: true });
  writeFileSync(file(projectPath), `${JSON.stringify(settings, null, 2)}\n`);
}
