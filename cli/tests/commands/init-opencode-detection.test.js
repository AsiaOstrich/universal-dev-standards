/**
 * E2E: a project is taken for an OpenCode project only when it has a file of OpenCode's own.
 *
 * The root AGENTS.md was the marker, so a project that had only AGENTS.md (which many tools read) got OpenCode's
 * skills and commands installed too. The files OpenCode's documentation names for a project are `opencode.json`,
 * `opencode.jsonc` and the `.opencode/` directory.
 *
 * Wire that makes these red when cut: cli/src/utils/detector.js // wire:opencode-detected-by-its-own-files
 */

import { it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, readManifest } from '../utils/xspec-482.js';

const h = createHarness('opencode-detect');
afterAll(() => h.cleanup());

async function initIn(prepare) {
  const dir = h.makeDir('proj');
  prepare(dir);
  const run = await h.runCli(['init', '--yes', '--skills-location', 'project'], dir);
  expect(run.code, out(run)).toBe(0);
  return dir;
}

it('uds init in a project that has only AGENTS.md installs nothing for OpenCode', async () => {
  const dir = await initIn((d) => writeFileSync(join(d, 'AGENTS.md'), '# my agents\n'));
  expect(readManifest(dir).aiTools).toEqual(['codex']);
  expect(existsSync(join(dir, '.opencode'))).toBe(false);
}, 240000);

it.each([
  ['opencode.json', (d) => writeFileSync(join(d, 'opencode.json'), '{}\n')],
  ['opencode.jsonc', (d) => writeFileSync(join(d, 'opencode.jsonc'), '{}\n')],
  ['.opencode/', (d) => mkdirSync(join(d, '.opencode'), { recursive: true })]
])('uds init in a project with %s still takes it for an OpenCode project', async (_name, prepare) => {
  const dir = await initIn(prepare);
  expect(readManifest(dir).aiTools).toContain('opencode');
  expect(existsSync(join(dir, '.opencode', 'skill'))).toBe(true);
}, 240000);
