/**
 * What `uds uninstall` does with the layers of checks: removes the settings file UDS wrote when nobody changed it, the
 * record of old problems and the on/off choices. A package UDS added is named and stays: other work may use it by now.
 */
import { existsSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { RECORDS_KEY, RECORD_KINDS, proveUnchanged } from '../core/install-records.js';
import { t, fill } from '../i18n/messages.js';
import { BASELINE } from '../utils/layer-two.js';
import { RULE_KEY } from '../utils/rule-enforcement.js';
import { SETTINGS_FILE, readSettings, writeSettings } from '../utils/project-settings.js';

export function uninstallLayers(projectPath, { dryRun = false, manifest = null } = {}) {
  const result = { removed: [], skipped: [], errors: [], deletedPaths: [] };
  const m = t().commands.layerInstall;
  const remove = (rel) => {
    try {
      if (!dryRun) unlinkSync(join(projectPath, rel));
      result.removed.push(rel);
      result.deletedPaths.push(rel);
    } catch (error) {
      result.errors.push(`${rel} — ${error.message}`);
    }
  };
  const records = manifest?.[RECORDS_KEY] || {};
  for (const [rel, record] of Object.entries(records.files || {})) {
    if (record.kind !== RECORD_KINDS.LAYER_CONFIG || !existsSync(join(projectPath, rel))) continue;
    const { state, why } = proveUnchanged(manifest, projectPath, rel); // wire:uninstall-keeps-changed-layer-config
    if (state === 'proven') remove(rel);
    else result.skipped.push(`${rel} (${why})`);
  }
  if (existsSync(join(projectPath, BASELINE))) remove(BASELINE);

  let settings = {};
  try { settings = readSettings(projectPath); } catch { /* not ours to repair */ }
  // The choices `uds init` asks for: the layers, and whether a new rule has to say how it is enforced.
  const ours = ['layers', RULE_KEY].filter((key) => settings[key] !== undefined); // wire:uninstall-removes-init-choices
  if (ours.length > 0) {
    const others = Object.fromEntries(Object.entries(settings).filter(([key]) => !ours.includes(key)));
    if (Object.keys(others).length === 0) remove(SETTINGS_FILE);
    else {
      if (!dryRun) writeSettings(projectPath, others);
      result.removed.push(`${SETTINGS_FILE} (${ours.join(', ')})`);
    }
  }

  const folder = join(projectPath, '.uds');
  if (!dryRun && existsSync(folder) && result.deletedPaths.length > 0 && readdirSync(folder).length === 0) rmdirSync(folder);

  let dev = {};
  try { dev = JSON.parse(readFileSync(join(projectPath, 'package.json'), 'utf-8')).devDependencies || {}; } catch { /* no package.json */ }
  for (const name of records.packages || []) if (dev[name]) result.skipped.push(fill(m.packageStays, { name }));
  return result;
}
