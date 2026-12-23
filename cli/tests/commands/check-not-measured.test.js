/**
 * E2E: a check that looked at nothing must not print a tick.
 *
 * `uds check --ci` in a project with no test file printed "✓ ... nothing found" and, on the next line, "nothing was
 * measured". The same shape was in the stub scan (no source file), in the AGENTS.md sync check (a `--format human`
 * project has no .ai.yaml to compare: "✓ ... synced (0/0)") and in the error-exit gate's "not applicable" answer.
 *
 * Exit codes do not change: a project that has no test or source file yet (a new project, a docs repository) is not
 * failing, and exit 2 ("could not judge") would block every commit in block mode.
 *
 * Wires that make these red when cut:
 *   cli/src/utils/gate-scripts.js            `if (measuredNothing(r.stdout)) {` // wire:gate-zero-files-is-not-measured
 *   cli/src/commands/check.js                `if (aiYamlStandards.length === 0) {` // wire:agents-md-nothing-to-compare
 *   templates/gates/check-anti-fake-tests.mjs, check-stubs.mjs   the `RESULT: NOT MEASURED` line
 *   templates/gates/check-error-exit.mjs     the `files.length === 0` answer of the "not applicable" branch
 *   templates/gates/check-stubs.mjs          // wire:stub-scan-skips-uds-scripts
 */

import { it, expect, afterAll } from 'vitest';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'fs';
import { join } from 'path';
import { spawnSync } from 'child_process';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram } from '../utils/xspec-482.js';

const h = createHarness('not-measured');
afterAll(() => h.cleanup());

const node = (args, cwd) => {
  const r = spawnSync(process.execPath, args, { cwd, encoding: 'utf-8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const lineOf = (text, label) => text.split('\n').find((l) => l.includes(`[${label}]`)) || '';

function write(dir, rel, content) {
  mkdirSync(join(dir, rel, '..'), { recursive: true });
  writeFileSync(join(dir, rel), content);
}

it('uds check --ci in a project with no test file says the test scan was not measured, without a tick, and exits 0', async () => {
  const dir = await h.newProject();
  const run = await h.runCli(['check', '--ci', '--offline'], dir);
  const text = out(run);
  expect(run.code, text).toBe(0);
  const line = lineOf(text, 'anti-fake-test');
  expect(line).toContain('○');
  expect(line).toContain('not measured');
  expect(line).not.toContain('✓');
  expect(line).not.toContain('nothing found');
}, 240000);

it('a project whose only source files are the scripts UDS installed gets no tick from the stub scan', async () => {
  const dir = h.makeDir('only-uds');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const init = await h.runCli(['init', '--yes', '--with-hooks', '--skills-location', 'none'], dir);
  expect(init.code, out(init)).toBe(0);
  expect(readFileSync(join(dir, 'scripts', 'hooks', 'validate-commit-msg.mjs'), 'utf-8').length, 'control: UDS wrote scripts').toBeGreaterThan(0);

  const before = lineOf(out(await h.runCli(['check', '--ci', '--offline'], dir)), 'stub');
  expect(before).toContain('○');
  expect(before).toContain('not measured');

  // a UDS script the adopter edited is theirs from then on: it is scanned, and an empty function in it is found
  appendFileSync(join(dir, 'scripts', 'hooks', 'validate-commit-msg.mjs'), '\nexport function mine() {}\n');
  const after = node(['scripts/check-stubs.mjs'], dir);
  expect(after.out).toContain('scanned 1 source file(s)');
  expect(after.out).toContain('scripts/hooks/validate-commit-msg.mjs');
}, 240000);

it('control: with a test file and a source file both scans are ticked as before', async () => {
  const dir = await h.newProject();
  write(dir, 'tests/add.test.js', "it('adds', () => { expect(add(1, 2)).toBe(3); });\n");
  write(dir, 'src/add.js', 'export function add(a, b) { return a + b; }\n');
  const run = await h.runCli(['check', '--ci', '--offline'], dir);
  const text = out(run);
  expect(run.code, text).toBe(0);
  for (const label of ['anti-fake-test', 'stub']) {
    expect(lineOf(text, label)).toContain('✓');
    expect(lineOf(text, label)).toContain('nothing found');
  }
}, 240000);

it('uds check with only a test file staged says the stub scan was not measured on the staged files', async () => {
  const dir = await h.newProject();
  const env = gitEnv(h.makeDir('git-home'));
  expect(runProgram('git', ['init', '-q'], dir, env).code).toBe(0);
  write(dir, 'tests/add.test.js', "it('adds', () => { expect(add(1, 2)).toBe(3); });\n");
  runProgram('git', ['add', 'tests/add.test.js'], dir, env);
  const run = await h.runCli(['check', '--offline'], dir);
  const text = out(run);
  expect(lineOf(text, 'stub')).toContain('○');
  expect(lineOf(text, 'stub')).toContain('not measured (none of the staged files');
  expect(lineOf(text, 'anti-fake-test')).toContain('✓');
}, 240000);

it('each scanner run on its own says NOT MEASURED in its result line, and still exits 0', async () => {
  const dir = await h.newProject();
  const anti = node(['scripts/check-anti-fake-tests.mjs'], dir);
  expect(anti.code, anti.out).toBe(0);
  expect(anti.out).toContain('RESULT: NOT MEASURED');
  expect(anti.out).not.toContain('RESULT: no fake tests found');

  const empty = h.makeDir('empty');
  mkdirSync(join(empty, 'tools'), { recursive: true });
  copyFileSync(join(dir, 'scripts', 'check-stubs.mjs'), join(empty, 'tools', 'check-stubs.mjs'));
  const stubs = node(['tools/check-stubs.mjs'], empty);
  expect(stubs.code, stubs.out).toBe(0);
  expect(stubs.out).toContain('RESULT: NOT MEASURED');
}, 240000);

it('uds check in a --format human project does not tick an AGENTS.md comparison of zero against zero', async () => {
  const dir = h.makeDir('human');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const init = await h.runCli(['init', '--yes', '--format', 'human', '--skills-location', 'project'], dir);
  expect(init.code, out(init)).toBe(0);
  const run = await h.runCli(['check', '--offline'], dir);
  const text = out(run);
  expect(text).toContain('○ AGENTS.md not measured');
  expect(text).not.toContain('(0/0)');
}, 240000);

it('the error-exit gate declared not applicable over zero files does not tick the declaration', () => {
  const dir = h.makeDir('error-exit');
  const template = readFileSync(join(REAL_CLI_DIR, '..', 'templates', 'gates', 'check-error-exit.mjs'), 'utf-8');
  const configured = template
    .replace('configured: false,', 'configured: true,')
    .replace('notApplicable: null,', "notApplicable: { reason: 'no HTTP client here', declaredOn: '2000-01-01' },");
  expect(configured).not.toBe(template);
  write(dir, 'scripts/check-error-exit.mjs', configured);
  const run = node(['scripts/check-error-exit.mjs'], dir);
  expect(run.code, run.out).toBe(0);
  expect(run.out).toContain('○');
  expect(run.out).not.toContain('✓');
});
