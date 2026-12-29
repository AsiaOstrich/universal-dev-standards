/** Which commands a project's CI runs, worked out from its files (the reading behind `uds check --layers`). */
import { describe, it, expect, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { readCallers } from '../../../src/utils/check-callers.js';

const scratch = mkdtempSync(join(tmpdir(), 'uds-callers-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
let n = 0;

function read(files, manifests = { '': {} }) {
  const root = join(scratch, `p${++n}`);
  mkdirSync(root);
  for (const [rel, text] of Object.entries(files)) { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); }
  return readCallers(root, new Map(Object.entries(manifests)));
}
const flow = (steps, head = 'on: [push]') => `${head}\njobs:\n  a:\n    steps:\n${steps}`;
const indent = (text) => text.split('\n').map((l) => `          ${l}`).join('\n');
const run = (script, manifests, files = {}) => read({ '.github/workflows/ci.yml': flow(`      - run: |\n${indent(script)}\n`), ...files }, manifests);
const texts = (r) => r.commands.map((c) => c.text);

describe('readCallers', () => {
  it.each([
    ['npx --yes eslint .', 'eslint .'],
    ['CI=1 poetry run mypy src', 'mypy src'],
    ['python3 -m pytest -q', 'pytest -q'],
    ['coverage run -m pytest', 'pytest'],
    ['./node_modules/.bin/eslint src', 'eslint src'],
    ['pnpm exec vitest run', 'vitest run'],
    ['yarn eslint .', 'eslint .'],
    ['set -e && (npx tsc --noEmit)', 'tsc --noEmit'],
    ['npx c8 vitest run', 'vitest run']
  ])('%s runs %s', (script, expected) => {
    expect(texts(run(script))).toContain(expected);
  });

  it.each(['npm install --save-dev eslint', 'pip install ruff', '# eslint .', 'echo "run eslint ."', 'npx eslint --version', 'rm -rf .cache/eslint'])('%s runs no linter', (script) => {
    expect(texts(run(script)).filter((t) => /^(eslint|ruff)/.test(t))).toEqual([]);
  });

  it('follows package scripts, their pre script, run-s, lint-staged and a shell script', () => {
    const root = { scripts: { check: 'run-s lint:*', 'lint:js': 'eslint .', 'lint:types': 'tsc --noEmit', pretest: 'oxlint', test: 'jest', staged: 'lint-staged' }, 'lint-staged': { '*.js': ['eslint --fix'] } };
    expect(texts(run('npm run check\nnpm t', { '': root }))).toEqual(expect.arrayContaining(['eslint .', 'tsc --noEmit', 'oxlint', 'jest']));
    expect(texts(run('npm run staged', { '': root }))).toContain('eslint --fix');
    expect(texts(run('bash ci/all.sh', { '': root }, { 'ci/all.sh': 'npx madge --circular src\n' }))).toContain('madge --circular src');
  });

  it('uses the scripts of the folder the command runs in', () => {
    const both = { '': { scripts: { lint: 'eslint root' } }, web: { scripts: { lint: 'eslint web' } } };
    for (const script of ['cd web && npm run lint', 'npm --prefix web run lint', 'pnpm -C web lint']) expect(texts(run(script, both)), script).toEqual(['eslint web']);
    expect(texts(read({ '.github/workflows/ci.yml': flow('      - run: npm run lint\n        working-directory: web\n') }, both))).toEqual(['eslint web']);
    expect(texts(run('pnpm -r lint', both)).sort()).toEqual(['eslint root', 'eslint web']);
  });

  it('should_find_a_folder_two_levels_down_on_every_system_when_a_command_moves_there', () => {
    const deep = { '': {}, 'apps/web': { scripts: { lint: 'eslint web' } } };
    for (const script of ['cd apps/web && npm run lint', 'cd apps && cd ./web/ && npm run lint', 'npm --prefix apps/web run lint', 'pnpm -C apps/web/ lint']) {
      expect(texts(run(script, deep)), script).toEqual(['eslint web']);
    }
    expect(texts(read({ '.github/workflows/ci.yml': flow('      - run: npm run lint\n        working-directory: ./apps/web/\n') }, deep))).toEqual(['eslint web']);
  });

  it('a command for another workspace is not read as the root script of the same name', () => {
    const r = run('npm run lint -w web', { '': { scripts: { lint: 'eslint .' } } });
    expect(r.commands).toEqual([]);
    expect(r.unread).toMatchObject([{ strong: true }]);
  });

  it('a script that calls itself ends', () => {
    expect(texts(run('npm run a', { '': { scripts: { a: 'npm run b', b: 'npm run a && eslint .' } } }))).toEqual(['eslint .']);
  });

  it.each([['make lint', true], ['npx turbo run lint', true], ['pnpm --filter web lint', true], ['node scripts/check.mjs', false], ['npm run gone', false]])('%s is reported as not read', (script, strong) => {
    expect(run(script).unread).toMatchObject([{ strong }]);
  });

  it('a workflow nothing starts by itself, and a job or step switched off, do not count', () => {
    const step = '      - run: npx eslint .\n';
    expect(read({ '.github/workflows/m.yml': flow(step, 'on: workflow_dispatch') }).commands).toEqual([]);
    expect(read({ '.github/workflows/m.yml': flow('      - run: npx eslint .\n        if: false\n') }).commands).toEqual([]);
    const called = read({ '.github/workflows/r.yml': flow(step, 'on: workflow_call'), '.github/workflows/ci.yml': 'on: [push]\njobs:\n  a:\n    uses: ./.github/workflows/r.yml\n' });
    expect(texts(called)).toEqual(['eslint .']);
  });

  it('reads GitLab scripts and the pre-commit framework, and says so for a CI system it does not read', () => {
    expect(texts(read({ '.gitlab-ci.yml': 'lint:\n  script:\n    - npx eslint .\n' }))).toEqual(['eslint .']);
    const hooks = 'repos:\n  - repo: x\n    hooks:\n      - id: ruff\n      - id: mypy\n';
    expect(texts(run('pre-commit run --all-files', undefined, { '.pre-commit-config.yaml': hooks }))).toEqual(expect.arrayContaining(['ruff check', 'mypy']));
    expect(read({ Jenkinsfile: 'node {}' }).unread).toEqual([{ where: 'Jenkinsfile', what: 'Jenkinsfile', strong: true }]);
  });
});
