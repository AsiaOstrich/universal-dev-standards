/**
 * Where the capability tier of a project comes from (XSPEC-500 R2 label format, R3 choice order).
 *
 * The order, strongest first:
 *
 *   1. what the adopter said outright:   `--capability-tier <tier>`, then `capability_tier:` in `.uds/install.yaml`
 *   2. a calibration label:              `.uds/model-calibration.yaml` (project), then `~/.uds/model-calibration.yaml`
 *   3. nothing                           the caller asks (interactive `uds init`) or uses `standard` and says so
 *
 * A model name never decides a tier. A new small model can beat last year's large one and a local model has no
 * vendor name at all (XSPEC-499 appendix G), so the only thing that turns a model into a tier is a calibration
 * measured on that model. The settings files of the AI tools are read for ONE purpose: to show the adopter which
 * model they appear to use, so they can confirm the question's answer, and to notice a calibration label that was
 * measured on a different model. Only the keys XSPEC-500 OQ-2 documents are read, and nothing else in those files:
 *   Claude Code   ~/.claude/settings.json   `model`
 *   Gemini CLI    ~/.gemini/settings.json   `model.name`
 *
 * The calibration itself (R2: running the question set and writing the label) is not part of this module. Its
 * result is a file the adopter or a later command places; this module only reads it:
 *
 *   # .uds/model-calibration.yaml
 *   tier: fast                  # fast | standard | capable
 *   model: my-local-model-7b    # whatever identifies the model that was measured, free text
 *   calibrated_at: 2026-12-06   # date of the measurement
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import * as yaml from 'js-yaml';
import { parseCapabilityTier } from './capability-layers.js';
import { readInstallYaml } from './config-manager.js';

/** A label older than this is still used, and the adopter is told to measure again (decision 839甲). */
export const CALIBRATION_MAX_AGE_DAYS = 90;

/** File name of the label, inside a `.uds` folder. */
export const CALIBRATION_FILE = 'model-calibration.yaml';

const DAY_MS = 24 * 60 * 60 * 1000;

function readJsonIfPresent(path) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return null;
  }
}

/**
 * The models the adopter's AI tools say they use (XSPEC-500 OQ-2). Only the documented keys are read.
 *
 * @param {Object} [args]
 * @param {string} [args.home]
 * @returns {Array<{ tool: string, model: string, file: string }>}
 */
export function readConfiguredModels({ home = homedir() } = {}) {
  const found = [];
  const claudeFile = join(home, '.claude', 'settings.json');
  const claude = readJsonIfPresent(claudeFile);
  if (claude && typeof claude.model === 'string' && claude.model.trim()) {
    found.push({ tool: 'claude-code', model: claude.model.trim(), file: claudeFile });
  }
  const geminiFile = join(home, '.gemini', 'settings.json');
  const gemini = readJsonIfPresent(geminiFile);
  if (gemini && gemini.model && typeof gemini.model.name === 'string' && gemini.model.name.trim()) {
    found.push({ tool: 'gemini-cli', model: gemini.model.name.trim(), file: geminiFile });
  }
  return found;
}

function isoDay(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value.trim()) && !Number.isNaN(Date.parse(value.trim()))) {
    return value.trim().slice(0, 10);
  }
  return null;
}

/**
 * Read the calibration label: the project's, else the user's.
 *
 * A file that is there and is not a valid label is reported (`problem`) and skipped: neither used nor silently
 * ignored.
 *
 * @param {Object} args
 * @param {string|null} [args.projectPath]
 * @param {string} [args.home]
 * @returns {{ label: {tier: string, model: string, calibratedAt: string, file: string}|null,
 *             problems: Array<{file: string, reason: string}> }}
 */
export function readCalibrationLabel({ projectPath = null, home = homedir() } = {}) {
  const problems = [];
  const candidates = [];
  if (projectPath) candidates.push(join(projectPath, '.uds', CALIBRATION_FILE));
  if (home) candidates.push(join(home, '.uds', CALIBRATION_FILE));

  for (const file of candidates) {
    if (!existsSync(file)) continue;
    let data;
    try {
      data = yaml.load(readFileSync(file, 'utf-8'));
    } catch (error) {
      problems.push({ file, reason: `not valid YAML (${error.message.split('\n')[0]})` });
      continue;
    }
    const tier = parseCapabilityTier(data?.tier);
    const model = typeof data?.model === 'string' ? data.model.trim() : '';
    const calibratedAt = isoDay(data?.calibrated_at);
    const missing = [
      ...(tier ? [] : ['tier (fast, standard or capable)']),
      ...(model ? [] : ['model']),
      ...(calibratedAt ? [] : ['calibrated_at (a date)'])
    ];
    if (missing.length > 0) {
      problems.push({ file, reason: `missing or invalid: ${missing.join(', ')}` });
      continue;
    }
    return { label: { tier, model, calibratedAt, file }, problems };
  }
  return { label: null, problems };
}

/**
 * Decide the tier a project asks for.
 *
 * @param {Object} args
 * @param {string|null} [args.flag] - `--capability-tier` as typed
 * @param {string|null} [args.projectPath]
 * @param {string} [args.home]
 * @param {Date} [args.now] - injected so a test does not depend on today's date
 * @returns {{
 *   tier: 'fast'|'standard'|'capable'|null,
 *   source: 'flag'|'install-yaml'|'calibration'|null,
 *   error: {source: string, value: string}|null,
 *   label: Object|null,
 *   models: Array<{tool: string, model: string, file: string}>,
 *   notes: Array<Object>
 * }}
 *   `tier` is null when nothing asked for one. `error` is set when something asked for a tier that does not exist
 *   (never quietly replaced by another). `notes` are things to tell the adopter, as `{code, ...fields}`.
 */
export function resolveCapabilityTier({ flag = null, projectPath = null, home = homedir(), now = new Date() } = {}) {
  const models = readConfiguredModels({ home });
  const notes = [];
  const { label, problems } = readCalibrationLabel({ projectPath, home });
  for (const p of problems) notes.push({ code: 'label-invalid', file: p.file, reason: p.reason });

  const result = (tier, source) => ({ tier, source, error: null, label, models, notes });

  if (flag !== null && flag !== undefined && String(flag).trim() !== '') {
    const tier = parseCapabilityTier(flag);
    if (!tier) return { ...result(null, null), error: { source: 'flag', value: String(flag) } };
    return result(tier, 'flag');
  }

  const declared = readInstallYaml(projectPath)?.capability_tier;
  if (declared !== undefined && declared !== null && String(declared).trim() !== '') {
    const tier = parseCapabilityTier(String(declared));
    if (!tier) return { ...result(null, null), error: { source: 'install-yaml', value: String(declared) } };
    return result(tier, 'install-yaml');
  }

  if (label) {
    const ageDays = Math.floor((now.getTime() - Date.parse(label.calibratedAt)) / DAY_MS);
    if (ageDays > CALIBRATION_MAX_AGE_DAYS) {
      notes.push({ code: 'label-stale', file: label.file, days: ageDays, model: label.model });
    }
    for (const m of models) {
      if (m.model !== label.model) {
        notes.push({ code: 'label-model-mismatch', file: label.file, labelModel: label.model, tool: m.tool, model: m.model });
      }
    }
    return result(label.tier, 'calibration');
  }

  return result(null, null);
}
