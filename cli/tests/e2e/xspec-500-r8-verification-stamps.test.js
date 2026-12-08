/**
 * E2E: verification stamps (dev-platform XSPEC-500 R8 points 3c and 4; UDS issue #278).
 *
 * A stamp records, for one skill on one capability layer, when it was last verified and what carrying the skill was
 * worth against leaving it out (the gap, from `npm run eval:ablation`). `uds check` reads the stamps a project keeps
 * in `.uds/skill-verification-stamps.json` and prints one line for each stamp older than 90 days. The maintainer
 * script `cli/scripts/skill-verification-stamps.mjs` turns an ablation report into stamps and checks the file.
 *
 * Everything runs the real entry: `bin/uds.js check`, `scripts/skill-ablation-eval.mjs` (with a stub executor, no
 * model is called), and `scripts/skill-verification-stamps.mjs`. The effect is read back from the stamp file and the
 * output. "Today" is injected with `--now`, so no expected value depends on the day the test runs; the dates are
 * literals worked out by hand (2026-09-08 to 2026-12-08 is 91 days; 2026-09-09 is 90).
 *
 * Cut points:
 *   cli/src/commands/check.js                    ... // wire:check-prints-stale-stamps
 *   cli/src/utils/skill-verification-stamps.js   ... // wire:stamp-from-ablation
 *   cli/src/utils/skill-verification-stamps.js   ... // wire:stale-after-90-days
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const STAMP_SCRIPT = resolve(import.meta.dirname, '../../scripts/skill-verification-stamps.mjs');
const ABLATION_SCRIPT = resolve(import.meta.dirname, '../../scripts/skill-ablation-eval.mjs');
const NOW = '2026-12-08';

let root;
let home;

function env() {
  const e = { ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
  delete e.UDS_SKILLS_SOURCE_DIR;
  return e;
}

function run(script, args, cwd) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', timeout: 180000, env: env() });
  return { status: r.status, text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}
const uds = (args, cwd) => run(CLI, args, cwd);

function project(name) {
  const dir = join(root, name);
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const g = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8', env: { ...home.env, GIT_CONFIG_NOSYSTEM: '1' } });
  expect(g.status, g.stderr).toBe(0);
  writeFileSync(join(dir, 'CLAUDE.md'), '# my own Claude instructions\n');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `fixture-${name}`, version: '1.0.0' }));
  const r = uds(['init', '-y', '--skills-location', 'project', '--format', 'ai'], dir);
  expect(r.status, r.text).toBe(0);
  return dir;
}

const stampFile = (dir) => join(dir, '.uds', 'skill-verification-stamps.json');
function writeStamps(dir, stamps) {
  mkdirSync(join(dir, '.uds'), { recursive: true });
  writeFileSync(stampFile(dir), JSON.stringify({ version: 1, stamps }, null, 2));
}
const stamp = (over) => ({
  skill: 'tdd-assistant',
  tier: 'fast',
  model: 'made-up-local-7b',
  verified_at: '2026-09-08',
  with_rate: 0.9,
  without_rate: 0.6,
  noise_band: 0.05,
  verdict: 'effective',
  ...over
});

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-xspec500-r8-'));
  home = isolatedHome({ prefix: 'uds-test-xspec500-r8-home-' });
}, 120000);
afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  home?.cleanup();
});

describe('XSPEC-500 R8: uds check says which verification stamps are older than 90 days', () => {
  it('names the skill and the layer of a stamp 91 days old, and not one that is 90 days old', () => {
    const dir = project('stale');
    writeStamps(dir, [
      stamp({ skill: 'tdd-assistant', tier: 'fast', verified_at: '2026-09-08' }),
      stamp({ skill: 'commit-standards', tier: 'standard', verified_at: '2026-09-09' })
    ]);
    const r = uds(['check', '--now', NOW], dir);
    expect(r.status, r.text).toBe(0);
    const lines = r.text.split('\n').filter((l) => l.includes('verification stamp'));
    expect(lines.length).toBe(1);
    expect(lines[0]).toContain('tdd-assistant');
    expect(lines[0]).toContain('fast');
    expect(lines[0]).toContain('91 days');
    expect(r.text).not.toContain('commit-standards');
  });

  it('does not report a "slimmable" stamp (gap 0) as stale while it is fresh, and keeps its gap', () => {
    const dir = project('slimmable');
    writeStamps(dir, [stamp({ tier: 'standard', verified_at: '2026-12-01', with_rate: 0.8, without_rate: 0.8, verdict: 'within-noise' })]);
    const r = uds(['check', '--now', NOW], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).not.toContain('verification stamp');
    const verdict = run(STAMP_SCRIPT, ['check', '--file', stampFile(dir), '--now', NOW], dir);
    expect(verdict.status, verdict.text).toBe(0);
    expect(verdict.text).toContain('tdd-assistant');
    expect(verdict.text).toContain('slimmable');
    expect(verdict.text).toContain('gap 0pp');
  });

  it('puts the stale stamps in the --json report, and prints the same as before when there are none', () => {
    const dir = project('json');
    const before = uds(['check', '--now', NOW], dir).text;
    writeStamps(dir, []);
    expect(uds(['check', '--now', NOW], dir).text).toBe(before);
    const emptyOut = uds(['check', '--json', '--now', NOW], dir).text;
    expect(JSON.parse(emptyOut.slice(emptyOut.indexOf('{'))).verificationStamps).toBeUndefined();

    writeStamps(dir, [stamp({ verified_at: '2026-09-08' })]);
    const out = uds(['check', '--json', '--now', NOW], dir).text;
    const report = JSON.parse(out.slice(out.indexOf('{')));
    expect(report.verificationStamps.stale).toEqual([{ skill: 'tdd-assistant', tier: 'fast', days: 91 }]);
  });

  it('says a stamp file it cannot read is ignored, without failing the check', () => {
    const dir = project('malformed');
    mkdirSync(join(dir, '.uds'), { recursive: true });
    writeFileSync(stampFile(dir), '{"version": 1, "stamps": [{"skill": "tdd-assistant"}]}');
    const r = uds(['check', '--now', NOW], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('skill-verification-stamps.json');
    expect(r.text).toContain('ignored');
  });
});

describe('XSPEC-500 R8 / R7: an ablation report becomes stamps, and the stamps reach uds check', () => {
  it('runs the real ablation script with a stub executor, records its report, and uds check then reads the stamp', () => {
    const dir = project('chain');
    const work = join(dir, 'eval');
    mkdirSync(work, { recursive: true });
    // two tasks; the stub solves them only when the skill is carried (with-skill), so the gap is 100pp
    writeFileSync(join(work, 'executor.mjs'), [
      "import { writeFileSync } from 'fs';",
      "import { join } from 'path';",
      'export function createExecutor() {',
      '  return { async run(ctx) {',
      "    writeFileSync(join(ctx.workdir, 'answer.txt'), ctx.arm === 'with-skill' ? 'right' : 'wrong');",
      '    return { tokens: 10, seconds: 1 };',
      '  } };',
      '}'
    ].join('\n'));
    const verifier = ["import { readFileSync } from 'fs';", "import { join } from 'path';", "process.exit(readFileSync(join(process.argv[2], 'answer.txt'), 'utf8') === 'right' ? 0 : 1);"].join('\n');
    const mk = (id) => ({ id, prompt: `do ${id}`, verify: ['node', '{verifier_dir}/check.mjs', '{workdir}'], verifier_files: { 'check.mjs': verifier } });
    writeFileSync(join(work, 'tasks.json'), JSON.stringify({ tasks: [mk('t1'), mk('t2')] }));

    const ablation = run(ABLATION_SCRIPT, ['--tasks', join(work, 'tasks.json'), '--skill', 'tdd-assistant', '--models', 'made-up-local-7b', '--repeats', '2', '--run', '--executor', join(work, 'executor.mjs'), '--max-runs', '100', '--report', join(work, 'report.json')], dir);
    expect(ablation.status, ablation.text).toBe(0);

    const rec = run(STAMP_SCRIPT, ['record', '--report', join(work, 'report.json'), '--tier', 'fast', '--date', '2026-09-08', '--file', stampFile(dir)], dir);
    expect(rec.status, rec.text).toBe(0);
    const written = JSON.parse(readFileSync(stampFile(dir), 'utf8'));
    expect(written.stamps).toHaveLength(1);
    // the skill is named the way the ablation report names it: by the `name:` of its SKILL.md (`tdd`)
    expect(written.stamps[0]).toMatchObject({ skill: 'tdd', tier: 'fast', model: 'made-up-local-7b', verified_at: '2026-09-08', with_rate: 1, without_rate: 0 });

    const check = uds(['check', '--now', NOW], dir);
    expect(check.status, check.text).toBe(0);
    expect(check.text).toContain('verification stamp of tdd on the fast layer is 91 days old');
  });

  it('record replaces the stamp of the same skill and layer, and keeps the others', () => {
    const dir = project('merge');
    const file = stampFile(dir);
    writeStamps(dir, [stamp({ skill: 'tdd-assistant', tier: 'fast', verified_at: '2026-01-01' }), stamp({ skill: 'tdd-assistant', tier: 'capable', verified_at: '2026-01-01' })]);
    const report = join(dir, 'report.json');
    writeFileSync(report, JSON.stringify({ summary: [{ skill: 'tdd-assistant', model: 'm2', arms: { 'without-skill': { pass_rate: 0.5 }, 'with-skill': { pass_rate: 0.75 } }, noise_band: 0.1, verdict: 'effective' }] }));
    const rec = run(STAMP_SCRIPT, ['record', '--report', report, '--tier', 'fast', '--date', '2026-12-04', '--file', file], dir);
    expect(rec.status, rec.text).toBe(0);
    const stamps = JSON.parse(readFileSync(file, 'utf8')).stamps;
    expect(stamps).toHaveLength(2);
    const fast = stamps.find((s) => s.tier === 'fast');
    expect(fast).toMatchObject({ model: 'm2', verified_at: '2026-12-04', with_rate: 0.75, without_rate: 0.5 });
    expect(stamps.find((s) => s.tier === 'capable').verified_at).toBe('2026-01-01');
  });

  it('the maintainer check goes red on a stamp file with a broken shape and green when there is none', () => {
    const dir = project('format');
    const none = run(STAMP_SCRIPT, ['check', '--file', join(dir, 'does-not-exist.json'), '--now', NOW], dir);
    expect(none.status, none.text).toBe(0);
    expect(none.text).toContain('no stamps');
    mkdirSync(join(dir, '.uds'), { recursive: true });
    writeFileSync(stampFile(dir), '{"version": 1, "stamps": [{"skill": "tdd-assistant", "tier": "huge"}]}');
    const broken = run(STAMP_SCRIPT, ['check', '--file', stampFile(dir), '--now', NOW], dir);
    expect(broken.status, broken.text).toBe(1);
    expect(broken.text).toContain('tier');
    expect(existsSync(stampFile(dir))).toBe(true);
  });
});
