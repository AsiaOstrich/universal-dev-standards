/**
 * the three checks run on a `pretest/**` branch, and the baseline of known gaps is compared with main there.
 *
 * A workflow runs on GitHub, so its triggers are read as YAML. The comparison step is a bash program, and it is taken out of
 * ci.yml and run as GitHub runs it, in a small git repository, with a stand-in for the program that does the comparing which
 * prints what it was asked to compare with.
 *
 * Wire that makes the comparison tests red when cut (one line of source):
 *   .github/workflows/ci.yml   elif [[ "$REF" == refs/heads/pretest/* ]]; then BASE="origin/main"
 */

import { it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { load } from 'js-yaml';

const REPO = resolve(import.meta.dirname, '../../../..');
const workflow = (name) => load(readFileSync(join(REPO, '.github', 'workflows', name), 'utf-8'));
const step = () => workflow('ci.yml').jobs['beta-acceptance'].steps.find((s) => s.name === 'The baseline of known gaps did not grow');
const ZEROS = '0'.repeat(40);

let root;
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (...args) => {
  const r = spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf-8', env });
  expect(r.status, `control: git ${args.join(' ')}: ${r.stderr}`).toBe(0);
  return r.stdout.trim();
};

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-pretest-ci-'));
  mkdirSync(join(root, 'scripts', 'beta-acceptance'), { recursive: true });
  writeFileSync(join(root, 'scripts', 'beta-acceptance', 'check-cli-coverage.mjs'), "console.log('COMPARED ' + process.argv.slice(2).join(' '));\n");
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'main');
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

function compare({ event = 'push', ref, before = ZEROS, base = '', originMain = true }) {
  if (originMain) git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  else git('update-ref', '-d', 'refs/remotes/origin/main');
  const r = spawnSync('bash', ['-eo', 'pipefail', '-c', step().run], { cwd: root, encoding: 'utf-8', env: { ...env, EVENT_NAME: event, REF: ref, BEFORE_SHA: before, BASE_REF: base } });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

it('ci, bundle-parity and docs-check run on a push to main and to pretest/**, and no path filter can leave one out', () => {
  for (const name of ['ci.yml', 'bundle-parity.yml', 'docs-check.yml']) {
    const { push } = workflow(name).on;
    expect(push.branches, name).toEqual(['main', 'pretest/**']);
    expect(push.paths, `${name}: a check that did not start looks like nothing went wrong`).toBeUndefined();
  }
});

it('on a new pretest branch the baseline is compared with main, and fails when main cannot be read', (ctx) => {
  if (process.platform === 'win32') ctx.skip(); // the step runs on ubuntu, and `bash` on Windows may be WSL
  expect(step().env.REF).toBe('${{ github.ref }}');
  const ok = compare({ ref: 'refs/heads/pretest/pr-2' });
  expect(ok.out).toContain('COMPARED --baseline-not-larger-than origin/main');
  expect(ok.code, ok.out).toBe(0);

  const gone = compare({ ref: 'refs/heads/pretest/pr-2', originMain: false });
  expect(gone.code, gone.out).toBe(1);
  expect(gone.out).toContain('Cannot read origin/main');
  expect(gone.out).not.toContain('COMPARED');
});

it('a push to main is still compared with the commit before it, and a pull request with its base branch', (ctx) => {
  if (process.platform === 'win32') ctx.skip(); // the step runs on ubuntu, and `bash` on Windows may be WSL
  const head = git('rev-parse', 'HEAD');
  expect(compare({ ref: 'refs/heads/main', before: head }).out).toContain(`COMPARED --baseline-not-larger-than ${head}`);
  expect(compare({ event: 'pull_request', ref: 'refs/pull/2/merge', base: 'main' }).out).toContain('COMPARED --baseline-not-larger-than origin/main');
  const first = compare({ ref: 'refs/heads/main' });
  expect(first.code, first.out).toBe(0);
  expect(first.out).toContain('this run did not check that the baseline only shrinks');
});
