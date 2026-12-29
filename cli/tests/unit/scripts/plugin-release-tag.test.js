/**
 * the marketplace listing points a Claude Code plugin install at a release tag, and the tag is the one of the version it names.
 *
 * The scripts are run as a release runs them: check-version-sync on a copy of the files it reads, and check-plugin-manifest on
 * a listing handed to it. That Claude Code really installs from such a source was tried by hand (it needs the network).
 *
 * Wires that make these red when cut (one line of source each):
 *   scripts/check-version-sync.sh           if [ "$MARKETPLACE_REF" = "v$MARKETPLACE_VERSION" ]; then
 *   cli/scripts/lib/plugin-manifest.mjs     if (source.source === 'git-subdir' && !source.ref) problems.push(...)
 */

import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';

const CLI = resolve(import.meta.dirname, '../../..');
const REPO = resolve(CLI, '..');
const LISTING = '.claude-plugin/marketplace.json';
const scratch = mkdtempSync(join(tmpdir(), 'uds-plugin-tag-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
let n = 0;

const real = () => JSON.parse(readFileSync(join(REPO, LISTING), 'utf-8'));

/** check-version-sync on a copy; `change` edits the listing's plugin entry first. */
function versionSync(change = () => {}) {
  const root = join(scratch, `sync-${++n}`);
  const script = process.platform === 'win32' ? 'scripts/check-version-sync.ps1' : 'scripts/check-version-sync.sh';
  for (const f of [script, 'cli/package.json', 'cli/standards-registry.json', LISTING]) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    cpSync(join(REPO, f), join(root, f));
  }
  const listing = real();
  change(listing.plugins[0]);
  writeFileSync(join(root, LISTING), JSON.stringify(listing, null, 2));
  const [cmd, args] = process.platform === 'win32'
    ? ['pwsh', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, script)]]
    : ['bash', [join(root, script)]];
  const r = spawnSync(cmd, args, { encoding: 'utf-8', timeout: 60000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

function manifest(change) {
  const listing = real();
  change(listing.plugins[0]);
  const file = join(scratch, `listing-${++n}.json`);
  writeFileSync(file, JSON.stringify(listing));
  const r = spawnSync(process.execPath, [join(CLI, 'scripts', 'check-plugin-manifest.mjs'), '--marketplace', file], { cwd: CLI, encoding: 'utf-8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

it('the listing installs the skills folder of the public repository at the tag of the version it names', () => {
  const entry = real().plugins[0];
  expect(entry.source).toEqual({
    source: 'git-subdir', url: 'https://github.com/AsiaOstrich/universal-dev-standards.git', path: 'skills', ref: `v${entry.version}`,
  });
  const r = versionSync();
  expect(r.out).toContain(`marketplace.json release tag: v${entry.version}`);
  expect(r.code, r.out).toBe(0);
});

it('a tag of another version, a branch, or no tag fails the version check and is named', () => {
  for (const ref of ['v1.2.3', 'main', undefined]) {
    const r = versionSync((e) => { e.source.ref = ref; });
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain('[MISMATCH]');
    expect(r.out).toMatch(/marketplace\.json release tag: .*expected: v/);
  }
});

it('the manifest check refuses a source without a tag, and a kind of source it cannot read', () => {
  expect(manifest(() => {}).code, 'control: the real listing passes').toBe(0);
  const noRef = manifest((e) => { delete e.source.ref; });
  expect(noRef.code, noRef.out).toBe(1);
  expect(noRef.out).toContain('source has no ref');
  const other = manifest((e) => { e.source = { source: 'npm', package: 'x' }; });
  expect(other.code, other.out).toBe(1);
  expect(other.out).toContain('source type npm is not one this check can read');
});
