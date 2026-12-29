/**
 * E2E: `uds config set layers.2 on` makes `uds check`, and so every commit, run the project's own ESLint and Ruff and warn
 * about new problems only.
 *
 * Every test runs the real CLI, the real ESLint of this repository, a real `uds init` and a real `git commit`.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/check.js         // wire:check-runs-layer-2
 *   cli/src/commands/config.js        // wire:config-sets-layers
 *   cli/src/utils/layer-two.js        // wire:layer-2-reads-the-record, // wire:layer-2-says-how-to-fix
 *   cli/src/utils/layer-inventory.js  // wire:inventory-reads-layer-choice
 */
import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness, linkRepoEntry, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { commitCount, gitEnv, installCliShim, out, runProgram } from '../utils/xspec-482.js';

const h = createHarness('layer-two');
afterAll(() => h.cleanup());
let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const hasRuff = spawnSync('ruff', ['--version']).status === 0;
const RECORD = '.uds/layer-2-baseline.json';

const write = (dir, files) => {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
};
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf8');
const git = (dir, ...args) => runProgram('git', args, dir, env());
// `uds init` sets up no hook when it sees VITEST
const uds = async (dir, ...args) => { const r = await h.runCli(args, dir, { env: { VITEST: '' } }); return { ...r, all: out(r) }; };
function commit(dir, files) {
  write(dir, files);
  expect(git(dir, 'add', '--', ...Object.keys(files)).code).toBe(0);
  return git(dir, 'commit', '-m', 'fix: change');
}

const ESLINT = `export default [{ files: ['**/*.js'], rules: { 'no-undef': 'error', 'no-unused-vars': 'warn', eqeqeq: 'error' } }];\n`;
/** Thirty problems that were there before the check was turned on. */
const OLD = Array.from({ length: 30 }, (_, i) => `missing${i}();`).join('\n') + '\n';

async function project({ files = {}, eslint = true, on = true } = {}) {
  const dir = h.makeDir('project');
  git(dir, 'init', '-q', '-b', 'main');
  write(dir, { 'package.json': JSON.stringify({ name: 'x', type: 'module', devDependencies: { eslint: '10.0.0' } }), 'eslint.config.js': ESLINT, 'src/old.js': OLD, '.gitignore': 'node_modules\n', ...files });
  const init = await uds(dir, 'init', '--yes', '--skills-location', 'none');
  expect(init.code, init.all).toBe(0);
  // `uds init` turns the layer on for a project with its own tool; these tests start from one set up before it did
  expect(init.all).toContain('`uds check` will run your own');
  expect(JSON.parse(read(dir, '.uds/config.json'))).toEqual({ layers: { 2: true } });
  rmSync(join(dir, '.uds'), { recursive: true });
  installCliShim(dir, h.cliPath());
  if (eslint) linkRepoEntry(join(dir, 'node_modules', 'eslint'), join(REAL_CLI_DIR, 'node_modules', 'eslint'));
  const turnedOn = on ? await uds(dir, 'config', 'set', 'layers.2', 'on') : null;
  if (turnedOn) expect(turnedOn.code, turnedOn.all).toBe(0);
  git(dir, 'add', '-A');
  // the hook runs the shim, a shell script; on Windows this first commit is only the starting point, so it goes without
  const first = git(dir, 'commit', '-m', 'chore: start', ...(process.platform === 'win32' ? ['--no-verify'] : []));
  expect(first.code, first.all).toBe(0);
  return { dir, turnedOn };
}

it('should_warn_about_the_one_new_problem_with_its_fix_and_count_the_thirty_old_ones_when_a_commit_adds_one', async (ctx) => {
  if (process.platform === 'win32') ctx.skip(); // the shim is a shell script: shown as skipped, not as passed
  const { dir, turnedOn } = await project();
  expect(turnedOn.all).toContain('ESLint: 30 existing problem(s) recorded in .uds/layer-2-baseline.json');
  const before = commitCount(dir, env());
  const record = read(dir, RECORD);

  // a line above the old ones moves all of them down; only the added problem is new
  const r = commit(dir, { 'src/old.js': `added();\n${OLD}`, 'tests/a.test.js': 'export const ok = 1;\n' });
  const text = r.all;
  expect(r.code, text).toBe(0);
  expect(commitCount(dir, env()), 'a warning blocks nothing').toBe(before + 1);
  expect(text).toContain('⚠ [layer-2] ESLint found 1 new problem(s)');
  expect(text).toContain('  - [layer-2] src/old.js:1:1: no-undef: \'added\' is not defined. → import or declare the name, or correct its spelling');
  expect(text).toContain('30 older problem(s) are on record and not listed.');
  expect(text).not.toContain('missing0');
  expect(read(dir, RECORD), 'a commit never writes the record').toBe(record);

  const clean = commit(dir, { 'src/new.js': 'export const a = 1;\n', 'tests/b.test.js': 'export const ok = 1;\n' });
  expect(clean.all).toContain('✓ [layer-2] ESLint: no new problem (30 older one(s) on record)');
}, 240000);

it('should_take_solved_problems_off_the_record_by_hand_only_and_report_them_as_new_when_they_come_back', async () => {
  const { dir } = await project();
  const count = () => JSON.parse(read(dir, RECORD)).tools.eslint.reduce((sum, e) => sum + e.count, 0);
  write(dir, { 'src/old.js': OLD.replace('missing0();\n', '') });
  await uds(dir, 'check', '--ci');
  expect(count(), '--ci only reads').toBe(30);
  const byHand = await uds(dir, 'check');
  expect(byHand.all).toContain('ESLint: 1 old problem(s) are gone');
  expect(count()).toBe(29);

  // a file that does not parse hides its problems: they stay on record
  write(dir, { 'src/old.js': `${OLD}const = ;\n` });
  const broken = await uds(dir, 'check');
  expect(broken.all).toContain('src/old.js:31:7  syntax-error: Parsing error');
  expect(count()).toBe(29);

  write(dir, { 'src/old.js': OLD });
  const back = await uds(dir, 'check', '--ci');
  expect(back.code, back.all).toBe(0);
  expect(back.all).toContain('src/old.js:1:1  no-undef: \'missing0\' is not defined.');
  expect(back.all).toContain('ESLint found 1 new problem(s)');

  const json = JSON.parse((await uds(dir, 'check', '--json')).stdout);
  expect(json.compliant).toBe(true);
  expect(json.layer2).toMatchObject({ on: true, checked: ['ESLint'], notChecked: [], old: 29, new: [{ rule: 'no-undef', file: 'src/old.js', line: 1 }] });
}, 240000);

it('should_say_not_checked_and_never_clean_when_the_tool_is_not_there_or_its_settings_are_broken', async () => {
  const { dir, turnedOn } = await project({ eslint: false });
  expect(turnedOn.all).toContain('NOT checked: ESLint (ESLint is set up here and not installed)');
  expect(existsSync(join(dir, RECORD)), 'nothing was seen, so nothing is on record').toBe(false);

  linkRepoEntry(join(dir, 'node_modules', 'eslint'), join(REAL_CLI_DIR, 'node_modules', 'eslint'));
  const ci = await uds(dir, 'check', '--ci');
  expect(ci.all).toContain('the problems that were already there are not on record');
  expect(existsSync(join(dir, RECORD))).toBe(false);

  write(dir, { 'eslint.config.js': 'export default [{ rules: { "no-such-rule": "error" } }];\n' });
  const broken = await uds(dir, 'check');
  expect(broken.code, broken.all).toBe(0);
  expect(broken.all).toMatch(/NOT checked: ESLint \(.*no-such-rule.*\)/);
  expect(broken.all).not.toContain('✓ [layer-2]');

  write(dir, { 'eslint.config.js': ESLINT, [RECORD]: '{ broken' });
  expect((await uds(dir, 'check')).all).toContain(`NOT checked: ${RECORD}`);
  expect(read(dir, RECORD), 'a record UDS cannot read is left alone').toBe('{ broken');
}, 240000);

it('should_run_nothing_until_asked_and_stay_off_through_an_update_when_the_user_turned_it_off', async () => {
  const { dir } = await project({ on: false });
  const unasked = await uds(dir, 'check');
  expect(unasked.all).not.toContain('[layer-2]');
  expect(existsSync(join(dir, RECORD))).toBe(false);
  expect((await uds(dir, 'config', 'get', 'layers.2')).stdout.trim()).toBe('not set');
  expect((await uds(dir, 'check', '--layers')).all).toContain('uds config set layers.2 on');

  write(dir, { '.uds/config.json': '{"blockerTable":false}' });
  expect((await uds(dir, 'config', 'set', 'layers.2', 'off')).all).toContain('Layer 2 is off');
  expect(JSON.parse(read(dir, '.uds/config.json'))).toEqual({ blockerTable: false, layers: { 2: false } });
  const update = await uds(dir, 'update', '--yes', '--offline');
  expect(update.code, update.all).toBe(0);
  expect((await uds(dir, 'config', 'get', 'layers.2')).stdout.trim()).toBe('off');
  expect((await uds(dir, 'check')).all).not.toContain('[layer-2]');
  const layers = await uds(dir, 'check', '--layers');
  expect(layers.all).toContain('2 Static analysis: turned off by you');

  // on again: the commit hook runs `uds check`, so ESLint is now run by it
  await uds(dir, 'config', 'set', 'layers.2', 'on');
  const inventory = JSON.parse((await uds(dir, 'check', '--layers', '--json')).stdout);
  expect(inventory.layers[1]).toMatchObject({ state: 'running', tools: [{ name: 'ESLint', calledFrom: ['.husky/pre-commit'] }] });

  const bad = await uds(dir, 'config', 'set', 'layers.2', 'maybe');
  expect(bad.code).toBe(1);
  expect(JSON.parse(read(dir, '.uds/config.json')).layers).toEqual({ 2: true });
}, 240000);

it('should_run_the_ruff_of_the_project_the_same_way_when_it_is_a_python_project', async (ctx) => {
  if (!hasRuff || process.platform === 'win32') ctx.skip(); // needs a real Ruff on PATH: shown as skipped, not as passed
  const { dir, turnedOn } = await project({ files: { 'package.json': '{}', 'eslint.config.js': '', 'ruff.toml': 'lint.select = ["F"]\n', 'app.py': 'import os\n' }, eslint: false });
  expect(turnedOn.all).toContain('Ruff: 1 existing problem(s) recorded');
  const r = commit(dir, { 'app.py': 'import sys\nimport os\n', 'test_app.py': 'def test_a():\n    assert 1 + 1 == 2\n' });
  const text = r.all;
  expect(r.code, text).toBe(0);
  expect(text).toContain('Ruff found 1 new problem(s)');
  expect(text).toMatch(/- \[layer-2\] app\.py:1:8: F401: .*sys.* → remove the import, or use it/);
}, 240000);
