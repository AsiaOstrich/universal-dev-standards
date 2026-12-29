/**
 * `.uds/config.json`: the project's own choices that hook scripts and `uds check` read. Only `uds config set` writes it, so
 * an update cannot change a choice.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

const file = (projectPath) => join(projectPath, '.uds', 'config.json');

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
