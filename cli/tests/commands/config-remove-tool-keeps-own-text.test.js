/**
 * E2E: removing an AI tool with `uds config` takes out the UDS block and leaves what the adopter wrote.
 *
 * It deleted the whole instruction file, the adopter's own text included, and it deleted AGENTS.md even when another
 * tool that reads the same file stayed in the project.
 *
 * Wires that make these red when cut (cli/src/commands/config.js):
 *   // wire:tool-removal-keeps-own-text, // wire:tool-removal-keeps-shared-file
 */

import { it, expect, afterAll } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, readManifest, typist, DOWN, ENTER } from '../utils/xspec-482.js';

const h = createHarness('config-remove-tool');
afterAll(() => h.cleanup());

const MINE = '# my agents\nkeep me exactly as I am\n';
const START = '<!-- UDS:STANDARDS:START -->';

async function ok(dir, args, options) {
  const run = await h.runCli(args, dir, options);
  expect(run.code, out(run)).toBe(0);
  return out(run);
}

/** A project whose AGENTS.md holds the adopter's text and, after `uds init`, the UDS block too. */
async function project({ opencode = false } = {}) {
  const dir = h.makeDir('proj');
  writeFileSync(join(dir, 'AGENTS.md'), MINE);
  if (opencode) writeFileSync(join(dir, 'opencode.json'), '{}\n');
  await ok(dir, ['init', '--yes', '--skills-location', 'project']);
  const text = readFileSync(join(dir, 'AGENTS.md'), 'utf-8');
  expect(text).toContain('keep me exactly as I am');
  expect(text).toContain(START);
  return dir;
}

const removeFirstTool = (dir) => ok(dir, ['config', '--type', 'ai_tools'], {
  drive: typist({ 'What would you like to do': DOWN + ENTER, 'to remove': ` ${ENTER}` })
});

it('removing Codex with uds config takes the UDS block out of AGENTS.md and keeps the text the adopter wrote', async () => {
  const dir = await project();
  const text = await removeFirstTool(dir);
  expect(readManifest(dir).aiTools, text).not.toContain('codex');
  expect(existsSync(join(dir, 'AGENTS.md')), text).toBe(true);
  const after = readFileSync(join(dir, 'AGENTS.md'), 'utf-8');
  expect(after).toContain('keep me exactly as I am');
  expect(after).not.toContain(START);
}, 240000);

it('removing Codex with uds config leaves AGENTS.md as it is while OpenCode still reads it', async () => {
  const dir = await project({ opencode: true });
  // Text below the block too: taking the block out and writing it again would move it.
  writeFileSync(join(dir, 'AGENTS.md'), `${readFileSync(join(dir, 'AGENTS.md'), 'utf-8')}\n## Below the block\nstay below\n`);
  const before = readFileSync(join(dir, 'AGENTS.md'), 'utf-8');
  const recorded = readManifest(dir).integrationBlockHashes?.['AGENTS.md']?.blockHash;
  expect(recorded).toBeTruthy();
  const text = await removeFirstTool(dir);
  const { aiTools, integrationBlockHashes } = readManifest(dir);
  expect(aiTools, text).toContain('opencode');
  expect(aiTools, text).not.toContain('codex');
  expect(existsSync(join(dir, 'AGENTS.md')), text).toBe(true);
  expect(readFileSync(join(dir, 'AGENTS.md'), 'utf-8')).toBe(before);
  expect(integrationBlockHashes?.['AGENTS.md']?.blockHash).toBe(recorded);
}, 240000);
