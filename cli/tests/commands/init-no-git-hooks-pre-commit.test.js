/**
 * E2E: `uds init --no-git-hooks` turns off the commit-msg hook only. The pre-commit check is still installed, so init has
 * to say so, name the file, and say how to remove it; and what it says has to be true.
 *
 * What is read back: the printed line, and git's own answer to `git commit` before and after doing what the line says.
 *
 * Wire that makes these red when cut: cli/src/commands/init.js // wire:init-says-pre-commit-is-still-there
 *
 * The commit half is POSIX only (the stand-in for an installed CLI is a sh script).
 */

import { it, expect, afterAll } from 'vitest';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, installCliShim, commitCount } from '../utils/xspec-482.js';

const h = createHarness('no-git-hooks-note');
afterAll(() => h.cleanup());
const posix = process.platform !== 'win32';

let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (args, cwd) => runProgram('git', args, cwd, env());

async function project({ node, initArgs }) {
  const dir = h.makeDir('proj');
  expect(git(['init', '-q', '-b', 'main'], dir).code).toBe(0);
  git(['config', '--local', 'commit.gpgsign', 'false'], dir);
  if (node) writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'adopter', version: '1.0.0' }));
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const run = await h.runCli(['init', '--yes', '--skills-location', 'none', ...initArgs], dir, { env: { VITEST: '' } });
  expect(run.code, out(run)).toBe(0);
  return { dir, init: out(run) };
}

it.each([
  ['a Node project', true, '.husky/pre-commit'],
  ['a project without package.json', false, '.git/hooks/pre-commit']
])('uds init --no-git-hooks in %s says the pre-commit check is installed all the same, and how to remove it works', async (_name, node, file) => {
  const { dir, init } = await project({ node, initArgs: ['--no-git-hooks'] });
  expect(init).toContain(`--no-git-hooks turns off the commit-msg hook only: the pre-commit check is installed in ${file}.`);
  expect(init).toContain('delete the lines from "# UDS Standard Check" to "# End UDS Standard Check"');
  const hook = readFileSync(join(dir, file), 'utf-8');
  expect(hook).toContain('universal-dev-standards check --ci');
  // the native hook runs a linter too, and init says so; the husky one does not
  if (node) expect(init).not.toContain('delete the whole file');
  else {
    expect(hook, 'control: there is a lint step').toContain('ruff check');
    expect(init).toContain("also runs your language's linter (Python, Go, Rust); delete the whole file");
  }
  if (!posix) return;

  installCliShim(dir, h.cliPath());
  writeFileSync(join(dir, 'a.txt'), 'a\n');
  git(['add', 'a.txt'], dir);
  const first = git(['commit', '-q', '-m', 'chore: first'], dir);
  expect(first.code, first.all).toBe(0);
  expect(first.all, 'control: the check runs at commit time').toContain('Standards');

  writeFileSync(join(dir, file), hook.replace(/# UDS Standard Check\n[\s\S]*?# End UDS Standard Check\n/, ''));
  writeFileSync(join(dir, 'b.txt'), 'b\n');
  git(['add', 'b.txt'], dir);
  const second = git(['commit', '-q', '-m', 'chore: second'], dir);
  expect(second.code, second.all).toBe(0);
  expect(second.all).not.toContain('Standards');
  expect(commitCount(dir)).toBe(2);
}, 240000);

it('control: without --no-git-hooks init prints no such line', async () => {
  const { init } = await project({ node: false, initArgs: [] });
  expect(init).not.toContain('--no-git-hooks turns off');
}, 240000);
