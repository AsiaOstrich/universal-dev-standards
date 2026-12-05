/**
 * Entry test: scripts/check-release-readiness-signoff.ts judges the "Critical User Journeys" table of a sign-off
 * (dev-platform XSPEC-498 R7, UDS issue #277).
 *
 * The case the issue names: the journey tests were all skipped (their environment variable was not set), so the
 * sign-off records the journeys as SKIPPED. The check must fail and name those journeys; before this, nothing read
 * a journey at all and a skipped suite looked green.
 *
 * What this does NOT cover: the script reads a sign-off record. It does not run the journey tests and cannot see
 * whether a journey crossed the human gate; a person writing "PASS" is trusted for that part (review item).
 *
 * Every test runs the real script as a child process (`tsx scripts/check-release-readiness-signoff.ts --dir <tmp>`)
 * and reads its exit code and output. Sign-offs are written as fixtures in a temp folder; the unfilled template is
 * taken from core/release-readiness-gate.md itself, so a change to the template that the script no longer reads
 * turns this red.
 *
 * Wire that makes these red when cut:
 *   scripts/check-release-readiness-signoff.ts   const journeyIssues = journeyProblems(content);
 * Mutation done by hand, seen red: the SKIPPED branch changed to count as a pass.
 */

import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, realpathSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const REPO = resolve(import.meta.dirname, '..', '..', '..', '..');
const SCRIPT = join(REPO, 'scripts', 'check-release-readiness-signoff.ts');
const TSX = join(REPO, 'node_modules', '.bin', process.platform === 'win32' ? 'tsx.cmd' : 'tsx');

const made = [];
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

/** Run the script against a sign-off directory holding `<version>.md` with this text. */
function run(ctx, signoffText) {
  if (!existsSync(TSX)) ctx.skip(`root dependencies (tsx) are not installed at ${TSX}; run \`npm ci\` in the repo root`);
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'uds-signoff-')));
  made.push(dir);
  mkdirSync(join(dir, 'signoffs'));
  writeFileSync(join(dir, 'signoffs', '1.2.3.md'), signoffText);
  const r = spawnSync(TSX, [SCRIPT, '--dir', join(dir, 'signoffs')], {
    cwd: REPO,
    encoding: 'utf8',
    timeout: 120000,
    shell: process.platform === 'win32' // tsx.cmd cannot be spawned without a shell
  });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

const HEADER = '| Journey (T-NNN) | Status | Executed at | Evidence (link) / N/A reason | Human gate crossed via |\n|---|---|---|---|---|\n';

/** A complete sign-off (GO decided, no FAIL) around the given journey rows. `rows` null leaves the section out. */
function signoff(rows) {
  return [
    '# Release Readiness Sign-off',
    '',
    '| 2 | Security | PASS | https://ci.example/run/1 | a person |',
    '',
    ...(rows === null ? [] : ['## Critical User Journeys (ALL must be PASS)', '', HEADER + rows, '']),
    '## Overall Decision',
    '',
    '- [x] **GO** — decided',
    ''
  ].join('\n');
}

it('release signoff check: every journey skipped (environment variable not set) fails, naming each skipped journey', (ctx) => {
  const r = run(ctx, signoff([
    '| T-001 admin sets up an org | SKIPPED | | | |',
    '| T-002 member opens a project | SKIPPED | | | |'
  ].join('\n')));
  expect(r.code, r.out).toBe(1);
  expect(r.out).toContain('T-001 admin sets up an org: SKIPPED');
  expect(r.out).toContain('T-002 member opens a project: SKIPPED');
  expect(r.out).toContain('not a pass');
});

it('release signoff check: one skipped journey among passed ones fails and names only that journey', (ctx) => {
  const r = run(ctx, signoff([
    '| T-001 admin sets up an org | PASS | 2026-12-05 10:00 | https://ci.example/run/7 | org settings screen |',
    '| T-002 approve a release | SKIPPED | | | |'
  ].join('\n')));
  expect(r.code, r.out).toBe(1);
  expect(r.out).toContain('T-002 approve a release: SKIPPED');
  expect(r.out).not.toContain('T-001 admin sets up an org:');
});

it('release signoff check: every journey passed, with evidence and the screen it crossed, passes', (ctx) => {
  const r = run(ctx, signoff([
    '| T-001 admin sets up an org | PASS | 2026-12-05 10:00 | https://ci.example/run/7 | org settings screen |',
    '| T-002 approve a release | PASS | 2026-12-05 10:05 | https://ci.example/run/8 | POST /api/releases/approve |'
  ].join('\n')));
  expect(r.code, r.out).toBe(0);
  expect(r.out).toContain('Release readiness sign-off found');
});

it('release signoff check: a PASS with no evidence link, or no screen/API entry, does not count as passed', (ctx) => {
  const noEvidence = run(ctx, signoff('| T-001 admin sets up an org | PASS | 2026-12-05 | [link] | settings screen |'));
  expect(noEvidence.code, noEvidence.out).toBe(1);
  expect(noEvidence.out).toContain('T-001 admin sets up an org: PASS without an evidence link');

  const noGate = run(ctx, signoff('| T-001 admin sets up an org | PASS | 2026-12-05 | https://ci.example/run/7 | |'));
  expect(noGate.code, noGate.out).toBe(1);
  expect(noGate.out).toContain('T-001 admin sets up an org: PASS without the screen or API it crossed');
});

it('release signoff check: a PASS whose evidence is a word (not a link or file path) or whose "Executed at" is empty does not count as passed', (ctx) => {
  const word = run(ctx, signoff('| T-001 admin sets up an org | PASS | 2026-12-05 10:00 | ok | settings screen |'));
  expect(word.code, word.out).toBe(1);
  expect(word.out).toContain('T-001 admin sets up an org: PASS but the evidence "ok" is not a link or a file path');

  const prose = run(ctx, signoff('| T-001 admin sets up an org | PASS | 2026-12-05 10:00 | CI run was green | settings screen |'));
  expect(prose.code, prose.out).toBe(1);
  expect(prose.out).toContain('is not a link or a file path');

  const noTime = run(ctx, signoff('| T-001 admin sets up an org | PASS | | https://ci.example/run/7 | settings screen |'));
  expect(noTime.code, noTime.out).toBe(1);
  expect(noTime.out).toContain('T-001 admin sets up an org: PASS without the time it was executed');

  const paths = run(ctx, signoff([
    '| T-001 a | PASS | 2026-12-05 10:00 | reports/journeys/T-001.log | settings screen |',
    '| T-002 b | PASS | 2026-12-05 10:05 | [run 8](https://ci.example/run/8) | POST /api/x |',
    '| T-003 c | PASS | 2026-12-05 10:09 | T-003.xml | none |'
  ].join('\n')));
  expect(paths.code, paths.out).toBe(0);
});

it('release signoff check: a status that is not exactly PASS, FAIL, SKIPPED or N/A fails and says which words are allowed', (ctx) => {
  const r = run(ctx, signoff('| T-001 admin sets up an org | passed-ish | 2026-12-05 | https://ci.example/run/7 | settings screen |'));
  expect(r.code, r.out).toBe(1);
  expect(r.out).toContain('status "passed-ish" is not PASS (the only statuses are PASS, FAIL, SKIPPED, N/A)');
});

it('release signoff check: a sign-off with no Critical User Journeys section fails; an N/A row with a reason passes, one without a reason fails', (ctx) => {
  const none = run(ctx, signoff(null));
  expect(none.code, none.out).toBe(1);
  expect(none.out).toContain('no "Critical User Journeys" section');
  expect(none.out, 'and says it is a new rule, so an older sign-off is understood').toContain('a sign-off written from the older template has no such table');

  const naWithReason = run(ctx, signoff('| (none) | N/A | | pure library, no user journey | none |'));
  expect(naWithReason.code, naWithReason.out).toBe(0);

  const naBare = run(ctx, signoff('| (none) | N/A | | | none |'));
  expect(naBare.code, naBare.out).toBe(1);
  expect(naBare.out).toContain('(none): N/A without a reason');
});

it('release signoff check: the template shipped in core/release-readiness-gate.md fails until its journey row is filled in', (ctx) => {
  const standard = readFileSync(join(REPO, 'core', 'release-readiness-gate.md'), 'utf8');
  const template = /```markdown\n([\s\S]*?)\n```/.exec(standard)?.[1];
  expect(template, 'the standard carries a sign-off template in a markdown code block').toContain('## Critical User Journeys');

  // Decide GO so the check reaches the journey table; leave the journey row as the template ships it.
  const decided = template.replace('- [ ] **GO**', '- [x] **GO**');
  const unfilled = run(ctx, decided);
  expect(unfilled.code, unfilled.out).toBe(1);
  expect(unfilled.out).toContain('[T-001 name]');
  expect(unfilled.out).toContain('is not PASS');

  const filled = decided.replace(
    '| [T-001 name] | PASS / FAIL / SKIPPED / N/A | [YYYY-MM-DD HH:MM] | [link] | [screen or API] |',
    '| T-001 the main journey | PASS | 2026-12-05 10:00 | https://ci.example/run/9 | main screen |'
  );
  const ok = run(ctx, filled);
  expect(ok.code, ok.out).toBe(0);
});
