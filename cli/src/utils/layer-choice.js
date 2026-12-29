/**
 * `uds config set layers.<1-5> on|off`, kept in `.uds/config.json` as `"layers": { "2": true }`.
 * Off means the user does not want this layer: `uds check --layers` says so instead of calling it missing. On runs something
 * for layer 2 only. No choice recorded means nothing runs, so an update never starts a tool in a project that did not ask.
 */
import chalk from 'chalk';
import { t, fill } from '../i18n/messages.js';
import { readSettings, writeSettings } from './project-settings.js';
import { recordLayerTwo } from './layer-two.js';

export const isLayerKey = (key) => /^layers\.[1-5]$/.test(key);

/** `{ "2": true }`; `{}` when nothing is chosen or the file cannot be read. */
export function layerChoices(projectPath) {
  try {
    const { layers } = readSettings(projectPath);
    return layers && typeof layers === 'object' && !Array.isArray(layers) ? layers : {};
  } catch {
    return {};
  }
}

/** Record choices for layers, keeping every other setting. Throws when the file is there and cannot be read. */
export function recordLayerChoices(projectPath, choices) {
  const settings = readSettings(projectPath);
  writeSettings(projectPath, { ...settings, layers: { ...settings.layers, ...choices } });
}

export function showLayerChoice(projectPath, key) {
  const value = layerChoices(projectPath)[key.slice(-1)];
  console.log(value === true ? 'on' : value === false ? 'off' : t().commands.layerTwo.notSet);
}

export function setLayerChoice(projectPath, key, value) {
  const msg = t().commands.layerTwo;
  const layer = key.slice(-1);
  const on = { on: true, true: true, off: false, false: false }[String(value).toLowerCase()];
  const refuse = (text) => { console.error(chalk.red(text)); process.exitCode = 1; };
  if (on === undefined) return refuse(fill(msg.badValue, { key }));
  try {
    recordLayerChoices(projectPath, { [layer]: on });
  } catch (error) {
    return refuse(t().endingTable.unreadable.replace('{why}', () => error.message));
  }
  if (!on) console.log(chalk.green(fill(msg.turnedOff, { layer, key })));
  else if (layer !== '2') console.log(chalk.yellow(fill(msg.nothingToRun, { layer })));
  else {
    console.log(chalk.green(msg.turnedOn));
    recordLayerTwo(projectPath);
  }
}
