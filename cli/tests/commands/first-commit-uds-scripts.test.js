/**
 * E2E: the first commit of the files `uds init` wrote must not be told that it changes code without a test, because of
 * the scripts UDS itself put under scripts/. A file of the adopter's in the same folders, and a UDS script the adopter
 * has edited, are still their code and are still listed.
 *
 * What is read back: what the real pre-commit hook prints during `git commit` (and `uds check` for the single-exit gate).
 *
 * Wire that makes these red when cut: cli/src/utils/test-change-check.js // wire:test-change-skips-uds-scripts
 *
 * The git-commit cases are POSIX only (the stand-in for an installed CLI is a sh script).
 */

import { it, expect, afterAll } from 'vitest';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, installCliShim, commitCount } from '../utils/xspec-482.js';

const h = createHarness('uds-own-scripts');
afterAll(() => h.cleanup());

const posix = process.platform !== 'win32';
const WARNING = 'and touches no test file';

let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (args, cwd) => runProgram('git', args, cwd, env());

/** `uds init --with-hooks` in a Node project: gate scripts and hook scripts, and the pre-commit hook. */
async function project() {
  const dir = h.makeDir('proj');
  expect(git(['init', '-q', '-b', 'main'], dir).code).toBe(0);
  git(['config', '--local', 'commit.gpgsign', 'false'], dir);
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'adopter', version: '1.0.0' }));
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const run = await h.runCli(['init', '--yes', '--skills-location', 'none', '--with-hooks'], dir, { env: { VITEST: '' } });
  expect(run.code, out(run)).toBe(0);
  installCliShim(dir, h.cliPath());
  writeFileSync(join(dir, '.gitignore'), 'node_modules/\n');
  return dir;
}

function commitAll(dir) {
  git(['add', '-A'], dir);
  const staged = git(['diff', '--cached', '--name-only'], dir).out.split('\n');
  expect(staged, 'control: the UDS scripts are part of this commit').toEqual(expect.arrayContaining([
    'scripts/check-anti-fake-tests.mjs', 'scripts/check-stubs.mjs', 'scripts/hooks/validate-commit-msg.mjs'
  ]));
  const before = commitCount(dir);
  const commit = git(['commit', '-q', '-m', 'chore: add uds'], dir);
  expect(commit.code, commit.all).toBe(0);
  expect(commitCount(dir)).toBe(before + 1);
  return commit.all;
}

it.skipIf(!posix)('the first git commit after uds init does not warn about the scripts UDS installed', async () => {
  const text = commitAll(await project());
  expect(text, 'control: the pre-commit check ran').toContain('[test-change]');
  expect(text).not.toContain(WARNING);
  expect(text).toMatch(/not counted: \d+ script\(s\) that UDS installed/);
}, 240000);

it.skipIf(!posix)('git commit still warns about the adopter\'s own files in the same folders, and about a UDS script they edited', async () => {
  const dir = await project();
  writeFileSync(join(dir, 'scripts', 'deploy.mjs'), 'export const deploy = () => 1;\n');
  writeFileSync(join(dir, 'scripts', 'hooks', 'my-hook.mjs'), 'export const mine = () => 1;\n');
  appendFileSync(join(dir, 'scripts', 'check-stubs.mjs'), '\nexport const changedByMe = true;\n');

  const text = commitAll(dir);
  expect(text).toContain(`This commit changes 3 code file(s) ${WARNING}`);
  for (const file of ['scripts/deploy.mjs', 'scripts/hooks/my-hook.mjs', 'scripts/check-stubs.mjs']) {
    expect(text).toContain(`- ${file}`);
  }
  expect(text).not.toContain('- scripts/check-anti-fake-tests.mjs');
  expect(text).not.toContain('- scripts/hooks/validate-commit-msg.mjs');
}, 240000);

it('uds check does not count the single-exit gate as written by UDS unless it is still the shipped one', async () => {
  const dir = h.makeDir('proj');
  expect(git(['init', '-q', '-b', 'main'], dir).code).toBe(0);
  writeFileSync(join(dir, 'README.md'), '# p\n');
  const init = await h.runCli(['init', '--yes', '--skills-location', 'none'], dir);
  expect(init.code, out(init)).toBe(0);
  git(['add', '-A'], dir);
  git(['-c', 'commit.gpgsign=false', 'commit', '-q', '--no-verify', '-m', 'chore: base'], dir);

  const shipped = readFileSync(join(dirname(h.cliPath()), '..', '..', 'templates', 'gates', 'check-error-exit.mjs'), 'utf-8');
  writeFileSync(join(dir, 'scripts', 'check-error-exit.mjs'), shipped);
  git(['add', 'scripts/check-error-exit.mjs'], dir);
  const same = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(out(same)).toMatch(/not counted: 1 script\(s\)/);
  expect(out(same)).not.toContain(WARNING);

  appendFileSync(join(dir, 'scripts', 'check-error-exit.mjs'), '\nexport const mine = 1;\n');
  git(['add', 'scripts/check-error-exit.mjs'], dir);
  const edited = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(out(edited)).toContain('- scripts/check-error-exit.mjs');
}, 240000);
