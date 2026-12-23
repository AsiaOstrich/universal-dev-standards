/**
 * E2E: `uds update --allow-downgrade` without `--force` / `--apply` must really go back to what this uds ships.
 *
 * The guard let the run through, and the version comparison further down then saw "recorded >= shipped", said
 * "Standards are up to date" and exited 0 with the newer files still on disk.
 *
 * What is read back: the manifest versions and the content of one standard file and one skill file.
 *
 * Wires that make these red when cut, both in cli/src/commands/update.js:
 *   `const applyDowngrade = ...`                      // wire:allow-downgrade-applies            (the plain form)
 *   `if (versionComparison >= 0 && !downgrading) {`   // wire:allow-downgrade-is-not-up-to-date  (--standards-only)
 */

import { it, expect, afterAll } from 'vitest';
import { readFileSync, writeFileSync, appendFileSync } from 'fs';
import { join } from 'path';
import { createHash } from 'crypto';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { out, readManifest, writeManifest } from '../utils/xspec-482.js';

const h = createHarness('allow-downgrade');
afterAll(() => h.cleanup());

const CLI_VERSION = JSON.parse(readFileSync(join(REAL_CLI_DIR, 'package.json'), 'utf8')).version;
const NEWER = '99.0.0';
const STANDARD = '.standards/anti-hallucination.ai.yaml';
const SKILL = '.claude/skills/commit-standards/SKILL.md';
const SKILL_HASH_KEY = 'claude-code/project/commit-standards/SKILL.md';
const MARK = 'WRITTEN BY THE NEWER UDS';

const read = (dir, rel) => readFileSync(join(dir, rel), 'utf8');

function recordAs(entry, file) {
  const bytes = readFileSync(file);
  entry.hash = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  entry.size = bytes.length;
}

/** A real `uds init` project, then made to look as a newer UDS left it: newer content, and records that match it. */
async function projectInstalledByNewerUds() {
  const dir = await h.newProject();
  const shipped = { standard: read(dir, STANDARD), skill: read(dir, SKILL) };
  const m = readManifest(dir);
  m.upstream.version = NEWER;
  m.skills.version = NEWER;
  appendFileSync(join(dir, STANDARD), `\n# ${MARK}\n`);
  appendFileSync(join(dir, SKILL), `\n${MARK}\n`);
  recordAs(m.fileHashes[STANDARD], join(dir, STANDARD));
  recordAs(m.skillHashes[SKILL_HASH_KEY], join(dir, SKILL));
  const versionFile = join(dir, '.claude', 'skills', '.manifest.json');
  const installed = JSON.parse(readFileSync(versionFile, 'utf8'));
  writeFileSync(versionFile, JSON.stringify({ ...installed, version: NEWER }, null, 2));
  writeManifest(dir, m);
  return { dir, shipped };
}

it.each([
  ['uds update --allow-downgrade -y', []],
  ['uds update --standards-only --allow-downgrade -y', ['--standards-only']]
])('%s rewrites the newer files with the ones this uds ships and records this version', async (_name, extra) => {
  const { dir, shipped } = await projectInstalledByNewerUds();
  const run = await h.runCli(['update', ...extra, '--allow-downgrade', '--yes', '--offline'], dir);
  const text = out(run);
  expect(run.code, text).toBe(0);
  expect(text).not.toContain('Standards are up to date');

  expect(readManifest(dir).upstream.version).toBe(CLI_VERSION);
  expect(read(dir, STANDARD)).toBe(shipped.standard);
  if (extra.length === 0) {
    expect(readManifest(dir).skills.version).toBe(CLI_VERSION);
    expect(read(dir, SKILL)).toBe(shipped.skill);
  }
}, 240000);

it('uds update --allow-downgrade -y records this version even when the version markers of the skill folders already match', async () => {
  const dir = await h.newProject();
  const m = readManifest(dir);
  m.upstream.version = NEWER;
  m.skills.version = NEWER;
  writeManifest(dir, m);
  const run = await h.runCli(['update', '--allow-downgrade', '--yes', '--offline'], dir);
  expect(run.code, out(run)).toBe(0);
  expect(readManifest(dir).upstream.version).toBe(CLI_VERSION);
  expect(readManifest(dir).skills.version).toBe(CLI_VERSION);
}, 240000);

it('control: in a project at this uds\'s own version --allow-downgrade changes nothing and says it is up to date', async () => {
  const dir = await h.newProject();
  appendFileSync(join(dir, SKILL), `\n${MARK}\n`);
  const run = await h.runCli(['update', '--allow-downgrade', '--yes', '--offline'], dir);
  const text = out(run);
  expect(run.code, text).toBe(0);
  expect(text).toContain('Standards are up to date');
  expect(read(dir, SKILL)).toContain(MARK);
}, 240000);
