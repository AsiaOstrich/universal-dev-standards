/**
 * E2E: `--no-git-hooks` turns off every git hook UDS installs (UDS-SPEC-002).
 *
 * What is read back: the hook files, git's own `core.hooksPath`, `package.json`, the manifest, and git's own answer to
 * `git commit` with a CLI installed in the project. A malformed message and the check's own output tell whether a hook ran.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js    // wire:init-no-git-hooks-skips-pre-commit
 *   cli/src/commands/update.js  // wire:update-no-git-hooks-removes-pre-commit
 *   cli/src/commands/update.js  // wire:update-git-hooks-restores-pre-commit
 *
 * POSIX only where a commit is made (the stand-in for an installed CLI is a sh script).
 */

import { it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, installCliShim, readManifest, writeManifest } from '../utils/xspec-482.js';

const h = createHarness('no-git-hooks-all');
afterAll(() => h.cleanup());
const posix = process.platform !== 'win32';
const RUN = { env: { VITEST: '' } };
const OFF = { commitMsg: 'off', preCommit: 'off' };
const PKG = `${JSON.stringify({ name: 'adopter', version: '1.0.0', devDependencies: { husky: '^9.0.0' } }, null, 2)}\n`;

let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (args, cwd) => runProgram('git', args, cwd, env());
const hooksPath = (dir) => git(['config', '--local', '--get', 'core.hooksPath'], dir).all.trim();
const uds = async (dir, ...args) => {
  const run = await h.runCli(args, dir, RUN);
  expect(run.code, out(run)).toBe(0);
  return out(run);
};
const update = (dir, ...args) => uds(dir, 'update', '--yes', '--offline', ...args);

async function project({ node, initArgs = [], before = () => {} }) {
  const dir = h.makeDir('proj');
  expect(git(['init', '-q', '-b', 'main'], dir).code).toBe(0);
  git(['config', '--local', 'commit.gpgsign', 'false'], dir);
  if (node) writeFileSync(join(dir, 'package.json'), PKG);
  mkdirSync(join(dir, '.claude'), { recursive: true });
  before(dir);
  const init = await uds(dir, 'init', '--yes', '--skills-location', 'none', ...initArgs);
  if (posix) installCliShim(dir, h.cliPath());
  return { dir, init };
}

let n = 0;
function commit(dir, message) {
  writeFileSync(join(dir, `f${++n}.txt`), 'x\n');
  git(['add', `f${n}.txt`], dir);
  return git(['commit', '-q', '-m', message], dir);
}
const expectNoHooks = (dir) => {
  for (const rel of ['.husky', '.git/hooks/pre-commit', '.git/hooks/commit-msg']) expect(existsSync(join(dir, rel)), rel).toBe(false);
  expect(hooksPath(dir)).toBe('');
  if (!posix) return;
  const done = commit(dir, 'not a conventional message');
  expect(done.code, done.all).toBe(0);
  expect(done.all, 'the pre-commit check did not run').not.toContain('Standards');
};
const expectBothHooks = (dir) => {
  if (!posix) return;
  expect(commit(dir, 'not a conventional message').code, 'commit-msg refuses').not.toBe(0);
  const good = commit(dir, 'chore: good');
  expect(good.code, good.all).toBe(0);
  expect(good.all, 'the pre-commit check ran').toContain('Standards');
};

const KINDS = [['a Node project', true, '.husky/pre-commit'], ['a project without package.json', false, '.git/hooks/pre-commit']];

it.each(KINDS)('init --no-git-hooks in %s installs no hook, leaves core.hooksPath and package.json alone, and records both choices', async (_name, node) => {
  const { dir, init } = await project({ node, initArgs: ['--no-git-hooks'] });
  expect(init).toContain('pre-commit check: off');
  if (node) expect(readFileSync(join(dir, 'package.json'), 'utf-8')).toBe(PKG);
  expect(readManifest(dir).gitHooks).toEqual(OFF);
  expectNoHooks(dir);
}, 240000);

it.each(KINDS)('in %s, update --no-git-hooks removes both hooks, a later update keeps them off, and --git-hooks puts both back', async (_name, node, file) => {
  const { dir } = await project({ node });
  expect(existsSync(join(dir, file)), 'control: init installs it').toBe(true);
  expect(hooksPath(dir)).toBe(node ? '.husky' : '');
  expectBothHooks(dir);

  const plan = await update(dir, '--plan', '--no-git-hooks');
  expect(plan).toContain(`Would remove the UDS pre-commit check (${file})`);
  if (node) expect(plan).toContain('Would unset git core.hooksPath');
  expect(existsSync(join(dir, file)), '--plan writes nothing').toBe(true);
  expect(hooksPath(dir)).toBe(node ? '.husky' : '');
  expect(readManifest(dir).gitHooks).toBeUndefined();

  expect(await update(dir, '--no-git-hooks')).toContain(`Removed the UDS pre-commit check (${file})`);
  expect(readManifest(dir).gitHooks).toEqual(OFF);
  expectNoHooks(dir);

  await update(dir, '--force');
  expect(readManifest(dir).gitHooks).toEqual(OFF);
  expectNoHooks(dir);

  expect(await update(dir, '--plan', '--git-hooks')).toContain('Would put the UDS pre-commit check back');
  expect(existsSync(join(dir, file))).toBe(false);
  await update(dir, '--git-hooks');
  expect(readManifest(dir).gitHooks).toBeUndefined();
  expect(existsSync(join(dir, file))).toBe(true);
  expect(readManifest(dir).installedArtifacts.files, 'uninstall can prove the restored file is UDS\'s').toHaveProperty([file]);
  expectBothHooks(dir);
}, 480000);

it('update --no-git-hooks keeps the adopter\'s own commands in .husky/pre-commit, and git still runs them', async () => {
  const own = '#!/bin/sh\necho own-command-ran\n';
  const { dir } = await project({ node: true, before: (d) => {
    mkdirSync(join(d, '.husky'));
    writeFileSync(join(d, '.husky/pre-commit'), own, { mode: 0o755 });
  } });
  expect(readFileSync(join(dir, '.husky/pre-commit'), 'utf-8'), 'control').toContain('# UDS Standard Check');
  await update(dir, '--no-git-hooks');
  const left = readFileSync(join(dir, '.husky/pre-commit'), 'utf-8');
  expect(left).toContain('echo own-command-ran');
  expect(left).not.toContain('universal-dev-standards');
  expect(hooksPath(dir), 'the adopter\'s hook still needs it').toBe('.husky');
  if (!posix) return;
  const done = commit(dir, 'not a conventional message');
  expect(done.code, done.all).toBe(0);
  expect(done.all).toContain('own-command-ran');
  expect(done.all).not.toContain('Standards');
}, 240000);

it('a 7.2 project that recorded only the commit-msg choice keeps its pre-commit check, after a plain update and after --git-hooks', async () => {
  const { dir } = await project({ node: false });
  unlinkSync(join(dir, '.git/hooks/commit-msg'));
  writeManifest(dir, { ...readManifest(dir), gitHooks: { commitMsg: 'off' } });
  const before = readFileSync(join(dir, '.git/hooks/pre-commit'), 'utf-8');
  await update(dir, '--force');
  expect(readFileSync(join(dir, '.git/hooks/pre-commit'), 'utf-8')).toBe(before);
  expect(readManifest(dir).gitHooks).toEqual({ commitMsg: 'off' });
}, 240000);

it('--git-hooks does not add a pre-commit check to a project that never turned it off', async () => {
  const { dir } = await project({ node: false });
  unlinkSync(join(dir, '.git/hooks/pre-commit'));
  await update(dir, '--git-hooks');
  expect(existsSync(join(dir, '.git/hooks/pre-commit'))).toBe(false);
}, 240000);

it('following the "stop this reminder" command that check and update print leaves the pre-commit check installed', async () => {
  const { dir } = await project({ node: false });
  unlinkSync(join(dir, '.git/hooks/commit-msg'));
  const before = readFileSync(join(dir, '.git/hooks/pre-commit'), 'utf-8');
  const printed = `${await uds(dir, 'check', '--offline')}\n${await update(dir)}`;
  expect(printed).not.toContain('--no-git-hooks');
  expect(printed.split('uds update --dismiss-hint commit-msg-hook').length - 1, 'both commands name it').toBeGreaterThanOrEqual(2);
  await update(dir, '--dismiss-hint', 'commit-msg-hook');
  expect(await update(dir)).not.toContain('This project has no git commit-msg hook');
  expect(readFileSync(join(dir, '.git/hooks/pre-commit'), 'utf-8')).toBe(before);
}, 240000);
