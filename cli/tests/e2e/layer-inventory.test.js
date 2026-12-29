/**
 * E2E: `uds check --layers` says which layers of checks a project has and whether anything runs them, and changes nothing.
 *
 * Every test runs the real CLI in a real git repository.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/check.js           // wire:check-layers
 *   cli/src/utils/layer-inventory.js    const callers = readCallers(projectPath, manifests);
 */
import { it, expect, afterAll } from 'vitest';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram } from '../utils/xspec-482.js';

const h = createHarness('layer-inventory');
afterAll(() => h.cleanup());
let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));

function project(files) {
  const dir = h.makeDir('project');
  expect(runProgram('git', ['init', '-q', '-b', 'main'], dir, env()).code).toBe(0);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), typeof text === 'string' ? text : JSON.stringify(text));
  }
  return dir;
}
async function layers(files) {
  const r = await h.runCli(['check', '--layers', '--json'], project(files));
  expect(r.code, out(r)).toBe(0);
  const report = JSON.parse(r.stdout);
  return Object.assign(report, { of: (n) => report.layers.find((l) => l.layer === n) });
}
const pkg = (more = {}) => ({ name: 'x', devDependencies: { eslint: '9.0.0', vitest: '4.0.0' }, scripts: { lint: 'eslint .', test: 'vitest run' }, ...more });
const ci = (...run) => `on: [push]\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n${run.map((r) => `      - run: ${r}\n`).join('')}`;
const CI = '.github/workflows/ci.yml';

const snapshot = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).filter((e) => e.name !== '.git')
  .flatMap((e) => (e.isDirectory() ? snapshot(dir, join(at, e.name)) : [`${join(at, e.name)} ${statSync(join(dir, at, e.name)).mtimeMs} ${readFileSync(join(dir, at, e.name), 'utf-8')}`]));

it('a linter that is installed, and that neither the hook nor CI calls, is "installed, nothing runs it"; nothing is written', async () => {
  const dir = project({ 'package.json': pkg(), [CI]: ci('npm test') });
  const before = snapshot(dir);
  const r = await h.runCli(['--ui-lang', 'en', 'check', '--layers'], dir);
  expect(r.code, out(r)).toBe(0);
  expect(r.stdout).toContain('2 Static analysis: installed, nothing runs it');
  expect(r.stdout).toContain(`Vitest: run by ${CI} [package.json]`);
  expect(r.stdout).toContain('4 Formal proof: not found (optional, not a gap)');
  expect(r.stdout).toContain('5 Runtime: cannot tell');
  expect(snapshot(dir)).toEqual(before);
  const zh = await h.runCli(['--ui-lang', 'zh-tw', 'check', '--layers'], dir);
  expect(zh.stdout).toContain('2 靜態分析: 裝了但沒在跑');
}, 60000);

it('the same linter is "yes" once CI calls it through a package script, and the report says from where', async () => {
  const r = await layers({ 'package.json': pkg(), [CI]: ci('npm ci', 'npm run lint') });
  expect(r.of(2)).toMatchObject({ state: 'running', tools: [{ name: 'ESLint', calledFrom: [CI] }] });
  expect(r.of(3).state).toBe('idle');
}, 60000);

it('a hook file counts only when git runs it', async () => {
  const files = { 'package.json': pkg(), '.husky/pre-commit': '#!/bin/sh\nnpx eslint .\n' };
  const unwired = await layers(files);
  expect(unwired.of(2).state).toBe('idle');
  expect(unwired.of(6)).toMatchObject({ state: 'idle', tools: [{ foundIn: '.husky/pre-commit' }] });
  const wired = await layers({ ...files, 'package.json': pkg({ scripts: { prepare: 'husky' } }) });
  expect(wired.of(2).tools[0].calledFrom).toEqual(['.husky/pre-commit']);
  expect(wired.of(6).state).toBe('running');
}, 60000);

it('Biome alone is static analysis, and Python tools are read from pyproject.toml', async () => {
  const biome = await layers({ 'package.json': { devDependencies: { '@biomejs/biome': '2' } }, [CI]: ci('npx @biomejs/biome ci .') });
  expect(biome.of(2)).toMatchObject({ state: 'running', tools: [{ name: 'Biome' }] });
  const python = await layers({ 'pyproject.toml': '[project]\ndependencies = ["pytest>=8"]\n[tool.ruff]\nline-length = 100\n', [CI]: ci('uv run ruff check .', 'python -m pytest') });
  expect(python.of(2)).toMatchObject({ state: 'running', tools: [{ name: 'Ruff', foundIn: 'pyproject.toml' }] });
  expect(python.of(3)).toMatchObject({ state: 'running', tools: [{ name: 'pytest' }] });
}, 60000);

it('what cannot be read is "cannot tell" with the place named, never "yes" or "not found"', async () => {
  const elsewhere = await layers({ 'package.json': pkg(), [CI]: 'on: [push]\njobs:\n  a:\n    uses: acme/shared/.github/workflows/all.yml@v1\n' });
  for (const n of [1, 2, 3]) expect(elsewhere.of(n).state, `layer ${n}`).toBe('cannot-tell');
  expect(elsewhere.of(2).reasons).toEqual([{ kind: 'unread', what: 'acme/shared/.github/workflows/all.yml@v1', where: CI }]);
  const broken = await layers({ 'package.json': pkg(), [CI]: 'on: [push\n  jobs: }' });
  expect(broken.of(2)).toMatchObject({ state: 'cannot-tell', reasons: [{ what: CI }] });
  const go = await layers({ 'go.mod': 'module x\n' });
  expect(go.of(2)).toMatchObject({ state: 'cannot-tell', reasons: [{ kind: 'language', what: 'Go' }] });
}, 60000);

it('a linter the hook runs only where it happens to be installed is "cannot tell"', async () => {
  const r = await layers({
    'requirements.txt': 'requests\n',
    '.husky/pre-commit': '#!/bin/sh\nif python -m ruff --version >/dev/null 2>&1; then\n  python -m ruff check .\nfi\n',
    'package.json': { scripts: { prepare: 'husky' } }
  });
  expect(r.of(2)).toMatchObject({ state: 'cannot-tell', reasons: [{ kind: 'only-if-installed', what: 'Ruff' }] });
}, 60000);
