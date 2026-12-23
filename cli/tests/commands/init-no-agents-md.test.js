/**
 * E2E: `uds init --no-agents-md` means "do not create or change the root AGENTS.md", for init and for every later command.
 *
 * The option only skipped the universal summary. In a project taken for a Codex or OpenCode project the integration step
 * wrote into AGENTS.md anyway.
 *
 * What is read back: the bytes of AGENTS.md (or its absence).
 *
 * Wires that make these red when cut:
 *   cli/src/utils/integration-generator.js       // wire:no-agents-md-integration, // wire:no-agents-md-summary
 *   cli/src/installers/integration-installer.js  // wire:init-passes-no-agents-md
 *   cli/src/installers/manifest-installer.js     // wire:init-records-no-agents-md
 *   cli/src/reconciler/desired-state-calculator.js  // wire:no-agents-md-not-desired
 *   cli/src/commands/config.js                   // wire:no-agents-md-survives-tool-removal
 */

import { it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, readManifest, writeManifest, typist, DOWN, ENTER } from '../utils/xspec-482.js';

const h = createHarness('no-agents-md');
afterAll(() => h.cleanup());

const MINE = '# my agents\nkeep me exactly as I am\n';
const agentsMd = (dir) => readFileSync(join(dir, 'AGENTS.md'), 'utf-8');

/**
 * `uds init --no-agents-md` in a project that is Codex (its AGENTS.md) and OpenCode (opencode.json). `claude` adds a
 * tool whose integration file is UDS's to write, so that plain `uds update` has integration files to regenerate.
 */
async function project({ own = true, claude = false } = {}) {
  const dir = h.makeDir('proj');
  if (claude) mkdirSync(join(dir, '.claude'), { recursive: true });
  if (own) writeFileSync(join(dir, 'AGENTS.md'), MINE);
  writeFileSync(join(dir, 'opencode.json'), '{}\n');
  const run = await h.runCli(['init', '--yes', '--skills-location', 'project', '--no-agents-md'], dir);
  expect(run.code, out(run)).toBe(0);
  return { dir, init: out(run) };
}

async function ok(dir, args, options) {
  const run = await h.runCli(args, dir, options);
  expect(run.code, out(run)).toBe(0);
  return out(run);
}

it('uds init --no-agents-md leaves an existing AGENTS.md byte for byte, says so, and records nothing for that file', async () => {
  const { dir, init } = await project();
  expect(agentsMd(dir)).toBe(MINE);
  expect(init).toContain('AGENTS.md is left as it is (--no-agents-md)');
  const manifest = readManifest(dir);
  expect(manifest.agentsMd).toBe('off');
  expect(manifest.aiTools).toEqual(expect.arrayContaining(['codex', 'opencode']));
  expect(manifest.integrations).toEqual([]);
  expect(Object.keys(manifest.integrationBlockHashes || {})).toEqual([]);
  await ok(dir, ['check', '--ci', '--offline']);
}, 240000);

it('uds init --no-agents-md does not create an AGENTS.md in an OpenCode project that has none', async () => {
  const { dir } = await project({ own: false });
  expect(existsSync(join(dir, 'AGENTS.md'))).toBe(false);
  await ok(dir, ['check', '--ci', '--offline']);
  await ok(dir, ['update', '--apply', '--yes', '--offline']);
  expect(existsSync(join(dir, 'AGENTS.md'))).toBe(false);
}, 240000);

it('later uds update commands keep to the choice', async () => {
  const { dir } = await project({ claude: true });
  const plan = await ok(dir, ['update', '--plan', '--offline']);
  expect(plan).not.toMatch(/[+~-] AGENTS\.md/);
  await ok(dir, ['update', '--apply', '--yes', '--offline']);
  await ok(dir, ['update', '--force', '--yes', '--offline']);
  await ok(dir, ['update', '--integrations-only', '--yes', '--offline']);
  await ok(dir, ['update', '--sync-refs', '--offline']);
  expect(agentsMd(dir)).toBe(MINE);

  // the plain `uds update` of an older project is its own writing path
  const older = readManifest(dir);
  older.upstream.version = '6.0.0';
  writeManifest(dir, older);
  await ok(dir, ['update', '--yes', '--offline']);
  expect(readManifest(dir).upstream.version).not.toBe('6.0.0');
  expect(agentsMd(dir)).toBe(MINE);
  expect(readManifest(dir).agentsMd).toBe('off');
}, 300000);

it('uds update --plan in a project whose only tools read AGENTS.md plans nothing for that file', async () => {
  const { dir } = await project();
  const plan = await ok(dir, ['update', '--plan', '--offline']);
  expect(plan).not.toMatch(/[+~-] AGENTS\.md/);
  await ok(dir, ['update', '--apply', '--yes', '--offline']);
  expect(agentsMd(dir)).toBe(MINE);
}, 240000);

it('a manifest that also asks for the universal summary does not get AGENTS.md rewritten by plain uds update', async () => {
  const { dir } = await project({ claude: true });
  const older = readManifest(dir);
  older.upstream.version = '6.0.0';
  older.generateAgentsMd = true;
  writeManifest(dir, older);
  await ok(dir, ['update', '--yes', '--offline']);
  expect(agentsMd(dir)).toBe(MINE);
}, 240000);

it('uds check --restore leaves AGENTS.md alone once the manifest says off', async () => {
  // a project whose AGENTS.md UDS managed, then opted out by hand and rewrote the file
  const dir = h.makeDir('proj');
  writeFileSync(join(dir, 'AGENTS.md'), '# my agents\n');
  writeFileSync(join(dir, 'opencode.json'), '{}\n');
  await ok(dir, ['init', '--yes', '--skills-location', 'none']);
  const manifest = readManifest(dir);
  expect(Object.keys(manifest.integrationConfigs), 'control: UDS managed the file').toContain('AGENTS.md');
  manifest.agentsMd = 'off';
  writeManifest(dir, manifest);
  writeFileSync(join(dir, 'AGENTS.md'), MINE);

  const text = await ok(dir, ['check', '--restore', '--offline']);
  expect(agentsMd(dir), text).toBe(MINE);
  expect(text, 'it is not announced as restored').toContain('AGENTS.md: left as it is (--no-agents-md)');
}, 240000);

it('removing Codex with uds config does not delete the AGENTS.md that UDS was told to leave alone', async () => {
  const { dir } = await project();
  const text = await ok(dir, ['config', '--type', 'ai_tools'], {
    drive: typist({ 'What would you like to do': DOWN + ENTER, 'to remove': ` ${ENTER}` })
  });
  expect(readManifest(dir).aiTools, text).not.toContain('codex');
  expect(existsSync(join(dir, 'AGENTS.md')), text).toBe(true);
  expect(agentsMd(dir)).toBe(MINE);
}, 240000);
