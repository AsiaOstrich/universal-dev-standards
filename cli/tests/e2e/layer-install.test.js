/**
 * E2E: `uds init` sets up static analysis in a new project and says so first, `--no-layer` leaves it out, `uds update` only
 * names it, `uds update --layers` sets it up, `uds uninstall` takes back what is still UDS's. And `commentRule`.
 *
 * The real CLI, git and ESLint. The package manager is the real npm for the failing case (a registry that does not answer),
 * and a stand-in called `npm` where the package has to arrive, so that no test needs the network.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js       // wire:init-installs-layer-2, // wire:init-reads-no-layer, // wire:init-asks-layers
 *   cli/src/commands/update.js     // wire:update-layers-installs
 *   cli/src/commands/uninstall.js  // wire:uninstall-removes-layers
 *   cli/src/commands/check.js      // wire:check-runs-comment-rule
 */
import { describe, it, expect, afterAll } from 'vitest';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'fs';
import { delimiter, dirname, join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { gitEnv, installCliShim, out, runProgram, typist, ENTER } from '../utils/xspec-482.js';

const h = createHarness('layer-install');
afterAll(() => h.cleanup());
let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (dir, ...args) => runProgram('git', args, dir, env());
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf8');
const write = (dir, files) => {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
};

/** A folder with a program called `npm` that does what `npm install --save-dev eslint` leaves behind, from this repository. */
let binCache = null;
function fakeNpm() {
  if (binCache) return binCache;
  binCache = h.makeDir('bin');
  write(binCache, { npm: `#!${process.execPath}
const { appendFileSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } = require('fs');
appendFileSync('npm-was-called.txt', process.argv.slice(2).join(' ') + '\\n');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
writeFileSync('package.json', JSON.stringify({ ...pkg, devDependencies: { ...pkg.devDependencies, eslint: '^10.0.0' } }, null, 2));
writeFileSync('package-lock.json', '{}');
mkdirSync('node_modules', { recursive: true });
symlinkSync(${JSON.stringify(join(REAL_CLI_DIR, 'node_modules', 'eslint'))}, 'node_modules/eslint');
` });
  chmodSync(join(binCache, 'npm'), 0o755);
  return binCache;
}
// `uds init` sets up no hook and no layer when it sees VITEST
const withNpm = () => ({ VITEST: '', PATH: `${fakeNpm()}${delimiter}${process.env.PATH}` });
const uds = async (dir, args, more = {}) => { const r = await h.runCli(args, dir, { env: withNpm(), ...more }); return { ...r, all: out(r) }; };
const PKG = '{\n  "name": "x"\n}\n';
function project(files = {}) {
  const dir = h.makeDir('project');
  git(dir, 'init', '-q', '-b', 'main');
  write(dir, { 'package.json': PKG, '.gitignore': 'node_modules\n', 'src/a.js': 'const old = 1;\n', ...files });
  return dir;
}
const INIT = ['init', '--yes', '--skills-location', 'none'];

// the stand-ins are scripts with a `#!` line: shown as skipped on Windows, not as passed
describe.skipIf(process.platform === 'win32')('the layers of checks', () => {
  it('should_say_first_then_set_up_eslint_and_warn_at_the_next_commit_when_a_new_node_project_is_initialised', async () => {
    const dir = project();
    const init = await uds(dir, INIT);
    expect(init.code, init.all).toBe(0);
    const said = init.all.indexOf('adds ESLint with `npm install --save-dev eslint` and writes eslint.config.mjs');
    expect(said).toBeGreaterThan(0);
    expect(init.all.indexOf('ESLint added'), 'the list comes before the change').toBeGreaterThan(said);
    expect(init.all).toContain('1, 3, 5: not offered in 7.3, so nothing is set up');
    expect(init.all).toContain('ESLint: 1 existing problem(s) recorded');
    expect(read(dir, 'npm-was-called.txt')).toBe('install --save-dev eslint\n');

    installCliShim(dir, h.cliPath());
    write(dir, { 'src/b.js': 'const o = { a: 1, a: 2 };\nexport default o;\n', 'tests/b.test.js': 'export const ok = 1;\n' });
    git(dir, 'add', 'src/b.js', 'tests/b.test.js');
    const commit = git(dir, 'commit', '-m', 'feat: add b');
    expect(commit.code, commit.all).toBe(0);
    expect(commit.all).toMatch(/- \[layer-2\] src\/b\.js:1:19: no-dupe-keys: .* → keep one of the keys/);

    const removed = await uds(dir, ['uninstall', '--yes']);
    expect(removed.all).toContain('eslint (a dev dependency UDS added; it stays');
    expect(existsSync(join(dir, 'eslint.config.mjs'))).toBe(false);
    expect(existsSync(join(dir, '.uds'))).toBe(false);
    expect(JSON.parse(read(dir, 'package.json')).devDependencies).toHaveProperty('eslint');
  }, 240000);

  it('should_keep_the_settings_file_when_uninstalling_after_the_user_changed_it', async () => {
    const dir = project();
    await uds(dir, INIT);
    write(dir, { 'eslint.config.mjs': `${read(dir, 'eslint.config.mjs')}// mine\n` });
    const removed = await uds(dir, ['uninstall', '--yes']);
    expect(removed.all).toContain('eslint.config.mjs (modified since UDS wrote it)');
    expect(read(dir, 'eslint.config.mjs')).toContain('// mine');
  }, 240000);

  it('should_finish_the_install_and_leave_no_half_setup_when_the_package_cannot_be_downloaded', async () => {
    const dir = project();
    const init = await uds(dir, INIT, { env: { VITEST: '', npm_config_registry: 'http://127.0.0.1:9/' } });
    expect(init.code, init.all).toBe(0);
    expect(init.all).toMatch(/ESLint NOT set up: npm error/);
    expect(existsSync(join(dir, '.standards', 'manifest.json'))).toBe(true);
    expect(read(dir, 'package.json')).toBe(PKG);
    for (const rel of ['eslint.config.mjs', 'package-lock.json', '.uds/config.json', '.uds/layer-2-baseline.json']) expect(existsSync(join(dir, rel)), rel).toBe(false);
  }, 240000);

  it('should_write_the_settings_for_ruff_when_it_is_there_and_say_how_to_install_it_when_it_is_not', async () => {
    const python = () => { const dir = project({ 'requirements.txt': '', 'a.py': 'import os\n' }); rmSync(join(dir, 'package.json')); return dir; };
    const bin = h.makeDir('ruff-bin');
    write(bin, { ruff: '#!/bin/sh\n[ "$1" = --version ] || echo "[]"\n' });
    chmodSync(join(bin, 'ruff'), 0o755);
    const withRuff = python();
    const init = await uds(withRuff, INIT, { env: { VITEST: '', PATH: `${bin}${delimiter}${process.env.PATH}` } });
    expect(init.all).toContain('writes ruff.toml for the Ruff you have');
    expect(read(withRuff, 'ruff.toml')).toContain('"F401"');
    expect(JSON.parse(read(withRuff, '.uds/config.json'))).toEqual({ layers: { 2: true } });

    const without = python();
    const only = h.makeDir('node-only'); // this machine may have a Ruff of its own
    symlinkSync(process.execPath, join(only, 'node'));
    const system = [only, '/usr/bin', '/bin'].join(delimiter);
    const none = await uds(without, INIT, { env: { VITEST: '', PATH: system } });
    expect(none.code, none.all).toBe(0);
    expect(none.all).toContain('Ruff was not found; install it the way your project does');
    expect(existsSync(join(without, 'ruff.toml'))).toBe(false);
    expect(existsSync(join(without, '.uds', 'config.json'))).toBe(false);
  }, 240000);

  it('should_add_nothing_and_stay_off_through_an_update_when_the_layer_is_left_out', async () => {
    const dir = project();
    const bad = await uds(dir, [...INIT, '--no-layer', '9']);
    expect(bad.code).toBe(1);
    expect(existsSync(join(dir, '.standards'))).toBe(false);

    const init = await uds(dir, [...INIT, '--no-layer', '2', '--no-layer', '5']);
    expect(init.all).toContain('2: left out, as you chose');
    expect(existsSync(join(dir, 'npm-was-called.txt'))).toBe(false);
    expect(JSON.parse(read(dir, '.uds/config.json'))).toEqual({ layers: { 2: false, 5: false } });
    const update = await uds(dir, ['update', '--yes', '--offline']);
    expect(update.all).not.toContain('uds update --layers');
    expect((await uds(dir, ['update', '--layers'])).all).toContain('Turn it on first: uds config set layers.2 on');
    expect(read(dir, 'package.json')).toBe(PKG);
  }, 240000);

  it('should_leave_the_layer_out_when_the_user_unticks_it', async () => {
    const dir = project({ 'CLAUDE.md': '# x\n' }); // without an AI tool the questions end early
    const init = await uds(dir, ['init'], { drive: typist({ 'Which layers of checks': ` ${ENTER}` }), idleMs: 900 });
    expect(init.code, init.all).toBe(0);
    expect(init.all).toContain('Which layers of checks');
    expect(JSON.parse(read(dir, '.uds/config.json'))).toEqual({ layers: { 2: false } });
    expect(existsSync(join(dir, 'npm-was-called.txt'))).toBe(false);
  }, 240000);

  it('should_only_name_the_command_on_update_and_set_it_up_when_asked_in_an_existing_project', async () => {
    const dir = project();
    await uds(dir, INIT, { env: { VITEST: '1' } }); // an install without the layers, as an older UDS leaves it
    expect(existsSync(join(dir, 'npm-was-called.txt'))).toBe(false);
    const update = await uds(dir, ['update', '--yes', '--offline']);
    expect(update.all).toContain('uds update --layers');
    expect(read(dir, 'package.json')).toBe(PKG);

    expect((await uds(dir, ['update', '--layers', '--plan'])).all).toContain('adds ESLint with');
    expect(read(dir, 'package.json')).toBe(PKG);
    const done = await uds(dir, ['update', '--layers']);
    expect(done.all).toContain('ESLint added, eslint.config.mjs written');
    expect(JSON.parse(read(dir, '.uds/config.json'))).toEqual({ layers: { 2: true } });
    expect((await uds(dir, ['update', '--yes', '--offline'])).all).not.toContain('uds update --layers');
  }, 240000);
});

it('should_warn_about_added_comments_only_when_the_rule_is_on', async () => {
  const dir = project({ 'src/a.js': '// was here before\nexport const a = 1;\n' });
  await uds(dir, INIT, { env: { VITEST: '1' } });
  git(dir, 'add', '-A');
  expect(git(dir, 'commit', '-m', 'chore: start').code).toBe(0);
  write(dir, { 'src/a.js': '// was here before\n// eslint-disable-next-line no-var\nexport var a = 1;\n// add one\n// to it\na += 1;\n' });
  git(dir, 'add', '-A');
  const check = (...args) => uds(dir, ['check', '--ci', ...args], { env: { VITEST: '', GIT_INDEX_FILE: join(dir, '.git', 'index') } });
  expect((await check()).all).not.toContain('[comment]');

  expect((await uds(dir, ['config', 'set', 'commentRule', 'on'])).code).toBe(0);
  const on = await check();
  expect(on.code, on.all).toBe(0);
  expect(on.all).toContain('This change adds 1 comment(s)');
  expect(on.all).toContain('- [comment] src/a.js:4: 1 added comment(s) → name or split the code');
  expect(on.all).not.toContain('was here before');
}, 240000);
