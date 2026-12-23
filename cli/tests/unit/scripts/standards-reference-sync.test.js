/**
 * docs/STANDARDS-REFERENCE.md lists every core standard, and CI checks that it keeps doing so.
 *
 * The check was in the repository for months, red, and run by nothing, so the wiring is part of what
 * is tested: the step in ci.yml, and the two commands that step runs, on this repository as it is.
 *
 * Red when cut: remove the line `./scripts/check-standards-reference-sync.sh` or the line
 * `node scripts/generate-standards-reference.mjs --check` from .github/workflows/ci.yml, or add a
 * file to core/ without regenerating the documents.
 */
import { it, expect } from 'vitest';
import { spawnSync } from 'child_process';
import { readFileSync } from 'fs';
import { join, resolve } from 'path';

const REPO = resolve(import.meta.dirname, '../../../..');
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: REPO, encoding: 'utf8', timeout: 60000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const stepLines = () => readFileSync(join(REPO, '.github', 'workflows', 'ci.yml'), 'utf8')
  .split(/\r?\n/).map((line) => line.trim());

it('ci.yml runs the standards reference check and the generator in check mode', () => {
  expect(stepLines()).toContain('./scripts/check-standards-reference-sync.sh');
  expect(stepLines()).toContain('node scripts/generate-standards-reference.mjs --check');
});

it('the standards reference documents are up to date with core/', () => {
  const current = run(process.execPath, ['scripts/generate-standards-reference.mjs', '--check']);
  expect(current.code, current.out).toBe(0);
});

it('check-standards-reference-sync.sh passes on this repository', (ctx) => {
  if (process.platform === 'win32') ctx.skip('a bash script; CI runs it on Linux');
  const check = run('bash', ['scripts/check-standards-reference-sync.sh']);
  expect(check.code, check.out.slice(-2000)).toBe(0);
});
