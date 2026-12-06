/**
 * Unit tests for where a capability tier comes from (XSPEC-500 R2 label format, R3 order, OQ-2 settings).
 * Dates are injected; model names are made up; expected values are written out by hand.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  CALIBRATION_MAX_AGE_DAYS,
  readConfiguredModels,
  readCalibrationLabel,
  resolveCapabilityTier
} from '../../../src/utils/capability-tier-source.js';

let root;
let home;
let project;
const NOW = new Date('2026-12-06T00:00:00Z');

const write = (path, text) => {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
};
const label = (where, { tier = 'fast', model = 'my-basement-model-7b', at = '2026-12-01' } = {}) =>
  write(join(where, '.uds', 'model-calibration.yaml'), `tier: ${tier}\nmodel: ${model}\ncalibrated_at: ${at}\n`);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-cap-source-'));
  home = join(root, 'home');
  project = join(root, 'project');
  mkdirSync(home, { recursive: true });
  mkdirSync(project, { recursive: true });
});
afterEach(() => { rmSync(root, { recursive: true, force: true }); });

describe('readConfiguredModels (OQ-2: only the two documented keys)', () => {
  it('reads Claude Code `model` and Gemini CLI `model.name`, and nothing else from those files', () => {
    write(join(home, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-model-a', env: { TOKEN: 'secret' } }));
    write(join(home, '.gemini', 'settings.json'), JSON.stringify({ model: { name: 'made-up-model-b' }, apiKey: 'secret' }));
    const found = readConfiguredModels({ home });
    expect(found.map(({ tool, model }) => ({ tool, model }))).toEqual([
      { tool: 'claude-code', model: 'made-up-model-a' },
      { tool: 'gemini-cli', model: 'made-up-model-b' }
    ]);
    expect(JSON.stringify(found)).not.toContain('secret');
  });

  it('finds nothing when the files are absent, unreadable as JSON, or do not carry the key', () => {
    expect(readConfiguredModels({ home })).toEqual([]);
    write(join(home, '.claude', 'settings.json'), '{ not json');
    write(join(home, '.gemini', 'settings.json'), JSON.stringify({ model: 'a-string-not-an-object' }));
    expect(readConfiguredModels({ home })).toEqual([]);
  });
});

describe('readCalibrationLabel', () => {
  it('reads tier, model and date; the project label beats the user label', () => {
    label(home, { tier: 'capable', model: 'user-model' });
    label(project, { tier: 'fast', model: 'project-model', at: '2026-11-30' });
    const { label: found, problems } = readCalibrationLabel({ projectPath: project, home });
    expect(found).toMatchObject({ tier: 'fast', model: 'project-model', calibratedAt: '2026-11-30' });
    expect(problems).toEqual([]);
    expect(readCalibrationLabel({ projectPath: null, home }).label).toMatchObject({ tier: 'capable', model: 'user-model' });
  });

  it('reports a label that is there and unusable, then falls through to the next one', () => {
    write(join(project, '.uds', 'model-calibration.yaml'), 'tier: turbo\nmodel: m\n');
    label(home, { tier: 'standard', model: 'user-model' });
    const { label: found, problems } = readCalibrationLabel({ projectPath: project, home });
    expect(found).toMatchObject({ tier: 'standard', model: 'user-model' });
    expect(problems).toHaveLength(1);
    expect(problems[0].reason).toContain('tier (fast, standard or capable)');
    expect(problems[0].reason).toContain('calibrated_at (a date)');
  });

  it('reports a file that is not YAML', () => {
    write(join(project, '.uds', 'model-calibration.yaml'), 'tier: [unclosed\n');
    const { label: found, problems } = readCalibrationLabel({ projectPath: project, home });
    expect(found).toBeNull();
    expect(problems[0].reason).toContain('not valid YAML');
  });
});

describe('resolveCapabilityTier: the order', () => {
  it('asks for nothing when nothing says anything, and a model setting alone is not an answer', () => {
    write(join(home, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-model-a' }));
    const r = resolveCapabilityTier({ projectPath: project, home, now: NOW });
    expect(r.tier).toBeNull();
    expect(r.source).toBeNull();
    expect(r.models).toHaveLength(1); // offered as context for the question
  });

  it('the flag beats install.yaml, which beats a label', () => {
    label(project, { tier: 'fast' });
    write(join(project, '.uds', 'install.yaml'), 'capability_tier: capable\n');
    expect(resolveCapabilityTier({ flag: 'standard', projectPath: project, home, now: NOW })).toMatchObject({ tier: 'standard', source: 'flag' });
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW })).toMatchObject({ tier: 'capable', source: 'install-yaml' });
    rmSync(join(project, '.uds', 'install.yaml'));
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW })).toMatchObject({ tier: 'fast', source: 'calibration' });
  });

  it('an unknown tier is an error naming where it came from, never another tier', () => {
    expect(resolveCapabilityTier({ flag: 'turbo', projectPath: project, home, now: NOW }))
      .toMatchObject({ tier: null, error: { source: 'flag', value: 'turbo' } });
    write(join(project, '.uds', 'install.yaml'), 'capability_tier: ultra\n');
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW }))
      .toMatchObject({ tier: null, error: { source: 'install-yaml', value: 'ultra' } });
  });
});

describe('resolveCapabilityTier: notes about a label', () => {
  it('says a label older than the limit is old, by the injected date', () => {
    label(project, { at: '2026-09-01' }); // 96 days before NOW
    const r = resolveCapabilityTier({ projectPath: project, home, now: NOW });
    expect(r.tier).toBe('fast'); // still used
    expect(r.notes).toEqual([expect.objectContaining({ code: 'label-stale', days: 96, model: 'my-basement-model-7b' })]);
    expect(CALIBRATION_MAX_AGE_DAYS).toBe(90);
  });

  it('is silent about a label exactly at the limit and a fresh one', () => {
    label(project, { at: '2026-09-07' }); // 90 days before NOW
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW }).notes).toEqual([]);
  });

  it('flags a label measured on another model than a tool is set to, and not one measured on the same model', () => {
    label(project, { model: 'made-up-model-a' });
    write(join(home, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-model-a' }));
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW }).notes).toEqual([]);
    write(join(home, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-model-z' }));
    expect(resolveCapabilityTier({ projectPath: project, home, now: NOW }).notes).toEqual([
      expect.objectContaining({ code: 'label-model-mismatch', labelModel: 'made-up-model-a', tool: 'claude-code', model: 'made-up-model-z' })
    ]);
  });

  it('passes on a label it could not use', () => {
    write(join(project, '.uds', 'model-calibration.yaml'), 'tier: fast\n');
    const r = resolveCapabilityTier({ projectPath: project, home, now: NOW });
    expect(r.tier).toBeNull();
    expect(r.notes).toEqual([expect.objectContaining({ code: 'label-invalid' })]);
  });
});
