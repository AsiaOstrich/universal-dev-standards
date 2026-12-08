/**
 * E2E: `uds calibrate` turns the results of the calibration questions into the model's capability-layer label
 * (dev-platform XSPEC-500 R2; UDS issue #278).
 *
 * The questions are run with the same machinery as every other skill evaluation (R7): `eval:ablation --calibration`
 * takes a question set in the ablation task format, runs each task once per repeat WITHOUT any skill (the
 * "search only" condition), and writes one result row per run in the ablation row format. `uds calibrate` reads
 * those rows, scores them with a program (pass or fail of the task's own verification command, no model judges
 * a model), and writes `.uds/model-calibration.yaml`. `uds update --plan` then lists the layer change.
 *
 * No model is called anywhere: result rows are written by the test, or come from a stub executor. Model names are made
 * up; the label is decided by the score alone, never by the name. Expected scores are worked out by hand
 * (14 of 18 = 77.8%).
 *
 * Cut points:
 *   cli/bin/uds.js                           ... // wire:cli-calibrate
 *   cli/src/utils/model-calibration.js       ... // wire:calibrate-tier-from-score
 *   cli/src/utils/model-calibration.js       ... // wire:calibrate-writes-label
 *   cli/scripts/skill-ablation-eval.mjs      ... // wire:calibration-arm-only
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import * as yaml from 'js-yaml';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const ABLATION_SCRIPT = resolve(import.meta.dirname, '../../scripts/skill-ablation-eval.mjs');
const MODEL = 'made-up-basement-7b';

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

const labelFile = (dir) => join(dir, '.uds', 'model-calibration.yaml');

/** Result rows as `eval:ablation` writes them: `passes` of `total` runs of the calibration questions pass. */
function rowsFile(dir, { model = MODEL, passes, total = 18, undeterminable = 0, file = 'rows.jsonl' }) {
  const rows = [];
  for (let i = 0; i < total; i++) {
    const passed = i < passes;
    rows.push({ skill: 'calibration', model, arm: 'without-skill', task: `q${(i % 6) + 1}`, rep: Math.floor(i / 6), passed, status: passed ? 'pass' : 'fail', tokens: null, seconds: 1 });
  }
  for (let i = 0; i < undeterminable; i++) {
    rows.push({ skill: 'calibration', model, arm: 'without-skill', task: 'q1', rep: 9, passed: null, status: 'undeterminable', error: 'verifier:exit-3', tokens: null, seconds: 1 });
  }
  const path = join(dir, file);
  writeFileSync(path, `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`);
  return path;
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-xspec500-r2-'));
  home = isolatedHome({ prefix: 'uds-test-xspec500-r2-home-' });
}, 120000);
afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  home?.cleanup();
});

describe('XSPEC-500 R2: the calibration score decides the layer, never the model name', () => {
  it('14 of 18 (77.8%) is below the threshold: labelled fast, with the model and the date, and update --plan lists the change', () => {
    const dir = project('fast');
    const rows = rowsFile(dir, { passes: 14 });
    const r = uds(['calibrate', '--results', rows, '--model', MODEL, '--date', '2026-12-08'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('fast');
    expect(r.text).toContain('77.8%');

    const label = yaml.load(readFileSync(labelFile(dir), 'utf8'));
    expect(label.tier).toBe('fast');
    expect(label.model).toBe(MODEL);
    expect(String(label.calibrated_at)).toContain('2026-12-08');
    expect(label.runs).toBe(18);

    // second read path: the reader of the label that `uds update` uses
    const plan = uds(['update', '--plan'], dir);
    expect(plan.text).toContain('Capability layer: standard → fast  (from calibration label)');
  });

  it('a model with an impressive name still gets fast when it scores low, and a modest name gets capable when it scores high', () => {
    const dir = project('names');
    const low = rowsFile(dir, { model: 'frontier-ultra-max', passes: 9, file: 'low.jsonl' });
    expect(uds(['calibrate', '--results', low, '--model', 'frontier-ultra-max', '--date', '2026-12-08'], dir).status).toBe(0);
    expect(yaml.load(readFileSync(labelFile(dir), 'utf8')).tier).toBe('fast');
    const high = rowsFile(dir, { model: 'tiny-local-1b', passes: 18, file: 'high.jsonl' });
    expect(uds(['calibrate', '--results', high, '--model', 'tiny-local-1b', '--date', '2026-12-08'], dir).status).toBe(0);
    expect(yaml.load(readFileSync(labelFile(dir), 'utf8')).tier).toBe('capable');
  });

  it('puts the edges where the thresholds say: 95% is standard, just under it is fast, 99% is capable', () => {
    const dir = project('edges');
    const cases = [
      [19, 20, 'standard'], // 95%: not below 0.95
      [18, 19, 'fast'], // 94.7%
      [99, 100, 'capable'] // 99%
    ];
    for (const [passes, total, tier] of cases) {
      const rows = rowsFile(dir, { passes, total, file: `edge-${passes}.jsonl` });
      const r = uds(['calibrate', '--results', rows, '--model', MODEL, '--date', '2026-12-08'], dir);
      expect(r.status, r.text).toBe(0);
      expect(yaml.load(readFileSync(labelFile(dir), 'utf8')).tier, `${passes}/${total}`).toBe(tier);
    }
  });

  it('--fast-below and --capable-at move the thresholds, and the label records the ones used', () => {
    const dir = project('thresholds');
    const rows = rowsFile(dir, { passes: 14 });
    const r = uds(['calibrate', '--results', rows, '--model', MODEL, '--date', '2026-12-08', '--fast-below', '0.5', '--capable-at', '0.7'], dir);
    expect(r.status, r.text).toBe(0);
    const label = yaml.load(readFileSync(labelFile(dir), 'utf8'));
    expect(label.tier).toBe('capable'); // 77.8% >= 0.7
    expect(label.thresholds).toEqual({ fast_below: 0.5, capable_at: 0.7 });
  });

  it('refuses to label when some run could not be decided, and writes nothing', () => {
    const dir = project('undeterminable');
    const rows = rowsFile(dir, { passes: 18, undeterminable: 1 });
    const r = uds(['calibrate', '--results', rows, '--model', MODEL, '--date', '2026-12-08'], dir);
    expect(r.status, r.text).toBe(1);
    expect(r.text).toContain('could not be decided');
    expect(existsSync(labelFile(dir))).toBe(false);
  });

  it('needs --model when the rows hold more than one, and names them', () => {
    const dir = project('two-models');
    const a = rowsFile(dir, { model: 'model-a', passes: 18, file: 'a.jsonl' });
    const b = rowsFile(dir, { model: 'model-b', passes: 5, file: 'b.jsonl' });
    writeFileSync(join(dir, 'both.jsonl'), readFileSync(a, 'utf8') + readFileSync(b, 'utf8'));
    const r = uds(['calibrate', '--results', join(dir, 'both.jsonl'), '--date', '2026-12-08'], dir);
    expect(r.status, r.text).toBe(2);
    expect(r.text).toContain('model-a');
    expect(r.text).toContain('model-b');
    expect(existsSync(labelFile(dir))).toBe(false);
  });

  it('--dry-run says the layer and writes nothing', () => {
    const dir = project('dry');
    const rows = rowsFile(dir, { passes: 14 });
    const r = uds(['calibrate', '--results', rows, '--model', MODEL, '--date', '2026-12-08', '--dry-run'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('would label');
    expect(existsSync(labelFile(dir))).toBe(false);
  });

  it('a malformed date or a missing results file is a usage error', () => {
    const dir = project('usage');
    const rows = rowsFile(dir, { passes: 14 });
    expect(uds(['calibrate', '--results', rows, '--model', MODEL, '--date', 'yesterday'], dir).status).toBe(2);
    expect(uds(['calibrate', '--results', join(dir, 'nope.jsonl'), '--model', MODEL, '--date', '2026-12-08'], dir).status).toBe(2);
  });
});

describe('XSPEC-500 R2 / R7: the calibration questions run on the same machinery as the skill evaluations', () => {
  const executor = [
    "import { writeFileSync } from 'fs';",
    "import { join } from 'path';",
    'export function createExecutor() {',
    '  return { async run(ctx) {',
    "    // the stub model solves q1, q2 and q3 and fails the rest; it is given no skill",
    "    writeFileSync(join(ctx.workdir, 'answer.txt'), ['q1', 'q2', 'q3'].includes(ctx.taskId) && ctx.skill === null ? 'right' : 'wrong');",
    '    return { tokens: 10, seconds: 1 };',
    '  } };',
    '}'
  ].join('\n');
  const verifier = ["import { readFileSync } from 'fs';", "import { join } from 'path';", "process.exit(readFileSync(join(process.argv[2], 'answer.txt'), 'utf8') === 'right' ? 0 : 1);"].join('\n');
  const mk = (id) => ({ id, prompt: `question ${id}`, verify: ['node', '{verifier_dir}/check.mjs', '{workdir}'], verifier_files: { 'check.mjs': verifier } });

  function setup(name) {
    const dir = project(name);
    const work = join(dir, 'eval');
    mkdirSync(work, { recursive: true });
    writeFileSync(join(work, 'executor.mjs'), executor);
    writeFileSync(join(work, 'questions.json'), JSON.stringify({ tasks: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map(mk) }));
    return { dir, work };
  }

  it('the dry run counts 6 questions x 3 repeats = 18 calls and starts nothing', () => {
    const { dir, work } = setup('dry-count');
    const r = run(ABLATION_SCRIPT, ['--calibration', '--tasks', join(work, 'questions.json'), '--models', MODEL, '--repeats', '3'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('DRY RUN');
    expect(r.text).toContain('= 18 runs');
  });

  it('the same question-set file is a valid input of the skill evaluation too: one format, not two', () => {
    const { dir, work } = setup('one-format');
    const r = run(ABLATION_SCRIPT, ['--tasks', join(work, 'questions.json'), '--skill', 'tdd-assistant', '--models', MODEL, '--repeats', '3'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('6 tasks x 3 arms x 1 models x 3 repeats = 54 runs');
  });

  it('runs the questions with no skill, then uds calibrate labels the model from the rows it wrote', () => {
    const { dir, work } = setup('chain');
    const rows = join(work, 'rows.jsonl');
    const ab = run(ABLATION_SCRIPT, ['--calibration', '--tasks', join(work, 'questions.json'), '--models', MODEL, '--repeats', '3', '--run', '--executor', join(work, 'executor.mjs'), '--max-runs', '18', '--results', rows], dir);
    expect(ab.status, ab.text).toBe(0);
    const written = readFileSync(rows, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    expect(written).toHaveLength(18);
    expect(new Set(written.map((r) => r.arm))).toEqual(new Set(['without-skill']));
    expect(written.filter((r) => r.passed).length).toBe(9); // q1..q3 pass in all 3 repeats

    const cal = uds(['calibrate', '--results', rows, '--date', '2026-12-08'], dir);
    expect(cal.status, cal.text).toBe(0);
    const label = yaml.load(readFileSync(labelFile(dir), 'utf8'));
    expect(label).toMatchObject({ tier: 'fast', model: MODEL, runs: 18, score: 0.5 });
  });
});
