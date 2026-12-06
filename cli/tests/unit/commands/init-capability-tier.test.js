/**
 * Unit tests for the question `uds init` asks about the capability tier (XSPEC-500 R3).
 *
 * The question itself cannot be answered by a spawned CLI without a terminal, so the e2e file covers the
 * non-interactive entry (`-y`, flag, install.yaml, label) and this file covers the interactive branch: when it is
 * asked, what is shown as context, and that the answer is what gets installed and recorded.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const promptCapabilityTier = vi.fn();
vi.mock('../../../src/prompts/capability-tier.js', () => ({ promptCapabilityTier: (...args) => promptCapabilityTier(...args) }));

const { decideCapabilityTier } = await import('../../../src/commands/init.js');
const { setLanguage } = await import('../../../src/i18n/messages.js');

let root;
let project;
let logged;
const savedEnv = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
const installing = () => ({ skillsConfig: { installed: true, needsInstall: true, location: 'project' } });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-init-tier-'));
  project = join(root, 'project');
  mkdirSync(project, { recursive: true });
  process.env.HOME = join(root, 'home');
  process.env.USERPROFILE = join(root, 'home');
  mkdirSync(process.env.HOME, { recursive: true });
  setLanguage('en');
  promptCapabilityTier.mockReset();
  logged = [];
  vi.spyOn(console, 'log').mockImplementation((...args) => { logged.push(args.join(' ')); });
});

afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
  process.env.HOME = savedEnv.HOME;
  process.env.USERPROFILE = savedEnv.USERPROFILE;
  rmSync(root, { recursive: true, force: true });
});

describe('decideCapabilityTier', () => {
  it('asks when nothing decided, shows the model a tool is set to as context, and installs and records the answer', async () => {
    mkdirSync(join(process.env.HOME, '.claude'), { recursive: true });
    writeFileSync(join(process.env.HOME, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-model-a' }));
    promptCapabilityTier.mockResolvedValue('fast');
    const config = installing();
    expect(await decideCapabilityTier(config, {}, project)).toBe(true);
    expect(promptCapabilityTier).toHaveBeenCalledTimes(1);
    expect(config.skillsConfig.capabilityTier).toBe('fast');
    expect(config.skillsConfig.capabilityTierSource).toBe('asked');
    expect(logged.join('\n')).toContain('claude-code is set to the model "made-up-model-a". That tells UDS which model you use; it does not decide the layer.');
  });

  it('does not let the model a tool is set to answer the question', async () => {
    mkdirSync(join(process.env.HOME, '.gemini'), { recursive: true });
    writeFileSync(join(process.env.HOME, '.gemini', 'settings.json'), JSON.stringify({ model: { name: 'made-up-model-b' } }));
    promptCapabilityTier.mockResolvedValue('standard');
    const config = installing();
    await decideCapabilityTier(config, {}, project);
    expect(promptCapabilityTier).toHaveBeenCalledTimes(1); // asked, not inferred
    expect(config.skillsConfig.capabilityTier).toBe('standard'); // what the person said
  });

  it('does not ask when a calibration label already says', async () => {
    mkdirSync(join(project, '.uds'), { recursive: true });
    writeFileSync(join(project, '.uds', 'model-calibration.yaml'), 'tier: capable\nmodel: made-up-model-c\ncalibrated_at: 2026-12-01\n');
    const config = installing();
    expect(await decideCapabilityTier(config, {}, project)).toBe(true);
    expect(promptCapabilityTier).not.toHaveBeenCalled();
    expect(config.skillsConfig).toMatchObject({ capabilityTier: 'capable', capabilityTierSource: 'calibration' });
  });

  it('with -y uses standard, says so, and records no source (the manifest stays as it was)', async () => {
    const config = installing();
    expect(await decideCapabilityTier(config, { yes: true }, project)).toBe(true);
    expect(promptCapabilityTier).not.toHaveBeenCalled();
    expect(config.skillsConfig.capabilityTier).toBe('standard');
    expect(config.skillsConfig).not.toHaveProperty('capabilityTierSource');
    expect(logged.join('\n')).toContain('Capability layer: standard (the default');
  });

  it('stops the run, with the exit code set, on a tier that does not exist', async () => {
    const config = installing();
    expect(await decideCapabilityTier(config, { yes: true, capabilityTier: 'turbo' }, project)).toBe(false);
    expect(process.exitCode).toBe(1);
    expect(config.skillsConfig).not.toHaveProperty('capabilityTier');
    expect(logged.join('\n')).toContain('Unknown capability layer "turbo" (from --capability-tier)');
  });

  it('does nothing when this init installs no skills into folders', async () => {
    for (const skillsConfig of [
      { installed: true, needsInstall: false, location: 'user' },
      { installed: true, needsInstall: false, location: 'marketplace' },
      { installed: false, needsInstall: false, location: null }
    ]) {
      const config = { skillsConfig };
      expect(await decideCapabilityTier(config, {}, project)).toBe(true);
      expect(config.skillsConfig).not.toHaveProperty('capabilityTier');
    }
    expect(promptCapabilityTier).not.toHaveBeenCalled();
  });

  it('says the same things in Traditional Chinese', async () => {
    setLanguage('zh-tw');
    const config = installing();
    await decideCapabilityTier(config, { yes: true }, project);
    expect(logged.join('\n')).toContain('能力層：standard（預設');
  });
});
