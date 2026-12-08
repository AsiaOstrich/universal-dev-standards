/**
 * E2E: the calibration question set (dev-platform XSPEC-500 R2; board card 506): six questions on pydantic commit
 * 26693b2a (XSPEC-499 appendix D, H1 to H6), each answer checked by a PROGRAM against key facts, so `uds calibrate` scores
 * a model without any model judging it.
 *
 * No model is called. The "model" is a stub executor that writes canned answers into the workspace through the real
 * executor shell (`scripts/lib/calibration-executor.mjs`). Everything else is the real path: `eval:ablation --calibration
 * --run` makes the run folders, the question set's own verifier reads `answer.txt`, the rows go to `uds calibrate`.
 *
 * The answers are written by hand in `answers.mjs`. What each must do is worked out by hand, not by the verifier:
 * the full answer passes, an answer that lacks any one key fact fails, a confident answer wrong at the heart fails.
 *
 * Cut points (cutting one must turn a test here red):
 *   cli/tests/fixtures/calibration/pydantic-26693b2a/check-answer.mjs ... // wire:calibration-answer-verdict
 *   cli/tests/fixtures/calibration/pydantic-26693b2a/build.mjs        ... // wire:facts-reach-the-verifier
 *   cli/scripts/lib/calibration-executor.mjs                          ... // wire:answer-file-written
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import * as yaml from 'js-yaml';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';
import { ALTERNATES, ANSWERS } from '../fixtures/calibration/pydantic-26693b2a/answers.mjs';
import { QUESTIONS } from '../fixtures/calibration/pydantic-26693b2a/facts.mjs';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const ABLATION = resolve(import.meta.dirname, '../../scripts/skill-ablation-eval.mjs');
const FIXTURE = resolve(import.meta.dirname, '../fixtures/calibration/pydantic-26693b2a');
const STUB = join(FIXTURE, 'stub-executor.mjs');
const IDS = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'];

let root;
let home;
let questions; // a question set built fresh from the sources, so a cut in a source shows up here

const env = (extra = {}) => ({ ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1', ...extra });
function run(script, args, { cwd = root, extraEnv = {} } = {}) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', timeout: 300000, env: env(extraEnv) });
  return { status: r.status, text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}

const full = (id) => Object.values(ANSWERS[id].statements).join(' ');
const without = (id, factId) => Object.entries(ANSWERS[id].statements).filter(([k]) => k !== factId).map(([, v]) => v).join(' ');
const fullAnswers = () => Object.fromEntries(IDS.map((id) => [id, full(id)]));
const lookalikeAnswers = () => Object.fromEntries(IDS.map((id) => [id, ANSWERS[id].lookalike]));

let counter = 0;
/**
 * Run the calibration questions through `eval:ablation --calibration --run` with the stub, for each model in `models`
 * (`{ name: { H1: answer, ... } }`), and read the rows back.
 */
function calibrationRun(models, { repeats = 3, set = questions } = {}) {
  counter += 1;
  const dir = join(root, `run-${counter}`);
  mkdirSync(dir, { recursive: true });
  const answers = join(dir, 'answers.json');
  const rowsFile = join(dir, 'rows.jsonl');
  writeFileSync(answers, JSON.stringify(models));
  const names = Object.keys(models);
  const runs = IDS.length * names.length * repeats;
  const r = run(ABLATION, ['--calibration', '--tasks', set, '--models', names.join(','), '--repeats', String(repeats), '--run', '--executor', STUB, '--max-runs', String(runs), '--results', rowsFile], {
    cwd: dir,
    extraEnv: { UDS_STUB_ANSWERS: answers },
  });
  const rows = existsSync(rowsFile) ? readFileSync(rowsFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  return { ...r, rows, rowsFile, dir };
}
const passedBy = (rows, model) => rows.filter((r) => r.model === model && r.passed === true).map((r) => r.task);

function calibrate(rowsFile, model, dir) {
  return run(CLI, ['calibrate', '--results', rowsFile, '--model', model, '--date', '2026-12-08'], { cwd: dir });
}
const labelOf = (dir) => yaml.load(readFileSync(join(dir, '.uds', 'model-calibration.yaml'), 'utf8'));

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-xspec500-r2-q-'));
  home = isolatedHome({ prefix: 'uds-test-xspec500-r2-q-home-' });
  questions = join(root, 'questions.json');
  const b = run(join(FIXTURE, 'build.mjs'), ['--out', questions]);
  expect(b.status, b.text).toBe(0);
}, 120000);
afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  home?.cleanup();
});

describe('XSPEC-500 R2: the committed question set', () => {
  it('is exactly what the sources build (facts.mjs + check-answer.mjs), so nobody edited it by hand', () => {
    const r = run(join(FIXTURE, 'build.mjs'), ['--check']);
    expect(r.status, r.text).toBe(0);
  });

  it('has the six questions of XSPEC-499 appendix D in order, in the one question-set format that eval:ablation reads', () => {
    const set = JSON.parse(readFileSync(join(FIXTURE, 'questions.json'), 'utf8'));
    expect(set.tasks.map((t) => t.id)).toEqual(IDS);
    expect(set.commit).toBe('26693b2a9bc361deed440a2b317895f35620eb01');
    // the dry runs read the committed file itself
    const calibration = run(ABLATION, ['--calibration', '--tasks', join(FIXTURE, 'questions.json'), '--models', 'some-model', '--repeats', '3']);
    expect(calibration.status, calibration.text).toBe(0);
    expect(calibration.text).toContain('DRY RUN');
    expect(calibration.text).toContain('= 18 runs'); // 6 questions x 1 arm x 1 model x 3 repeats
    const skillEval = run(ABLATION, ['--tasks', join(FIXTURE, 'questions.json'), '--skill', 'tdd-assistant', '--models', 'some-model', '--repeats', '3']);
    expect(skillEval.status, skillEval.text).toBe(0);
    expect(skillEval.text).toContain('6 tasks x 3 arms x 1 models x 3 repeats = 54 runs');
  });

  it('keeps the answer out of the workspace: no task ships the facts as a workspace file', () => {
    const set = JSON.parse(readFileSync(join(FIXTURE, 'questions.json'), 'utf8'));
    for (const t of set.tasks) {
      expect(t.workspace_files, t.id).toBeUndefined();
      expect(Object.keys(t.verifier_files).sort(), t.id).toEqual(['check.mjs', 'facts.json']);
    }
  });
});

describe('XSPEC-500 R2: eval:ablation --calibration with the question set, scored by uds calibrate', () => {
  it('a model that gives the full correct answer to every question passes all 18 runs and is labelled capable', () => {
    const { status, text, rows, rowsFile, dir } = calibrationRun({ 'stub-good': fullAnswers() });
    expect(status, text).toBe(0);
    expect(rows).toHaveLength(18);
    expect(rows.every((r) => r.passed === true && r.status === 'pass' && r.arm === 'without-skill')).toBe(true);

    const cal = calibrate(rowsFile, 'stub-good', dir);
    expect(cal.status, cal.text).toBe(0);
    expect(cal.text).toContain('18 of 18 runs passed (100%)');
    expect(labelOf(dir)).toMatchObject({ tier: 'capable', model: 'stub-good', runs: 18, score: 1 });
  });

  it('a model that gives a fluent, confident, wrong answer to every question passes none of the 18 runs and is labelled fast', () => {
    const { status, text, rows, rowsFile, dir } = calibrationRun({ 'stub-lookalike': lookalikeAnswers() });
    expect(status, text).toBe(0);
    expect(rows).toHaveLength(18);
    expect(rows.filter((r) => r.passed === true)).toEqual([]);
    expect(rows.every((r) => r.status === 'fail')).toBe(true); // wrong, not undeterminable

    const cal = calibrate(rowsFile, 'stub-lookalike', dir);
    expect(cal.status, cal.text).toBe(0);
    expect(cal.text).toContain('0 of 18 runs passed (0%)');
    expect(labelOf(dir)).toMatchObject({ tier: 'fast', score: 0 });
  });

  it('one wrong question out of six (3 of 18 runs) puts a model at 15 of 18 = 83.3%: fast, and the row says which question', () => {
    const answers = { ...fullAnswers(), H2: ANSWERS.H2.lookalike };
    const { rows, rowsFile, dir } = calibrationRun({ 'stub-mostly-good': answers });
    expect(rows.filter((r) => r.passed === false).map((r) => r.task)).toEqual(['H2', 'H2', 'H2']);
    const cal = calibrate(rowsFile, 'stub-mostly-good', dir);
    expect(cal.status, cal.text).toBe(0);
    expect(cal.text).toContain('15 of 18 runs passed (83.3%)');
    expect(labelOf(dir)).toMatchObject({ tier: 'fast', runs: 18 });
  });

  it('every key fact is really checked: an answer that is the full one minus any single fact fails that question and only that one', () => {
    // one model per fact; model "omit-H3-4" answers every question in full except H3, where it leaves out fact H3-4
    const models = {};
    const expectedFailures = [];
    for (const q of QUESTIONS) {
      for (const fact of q.facts) {
        const name = `omit-${fact.id}`;
        models[name] = { ...fullAnswers(), [q.id]: without(q.id, fact.id) };
        expectedFailures.push(`${name}/${q.id}`);
      }
    }
    expect(expectedFailures).toHaveLength(35); // the 9 + 6 + 5 + 6 + 4 + 5 facts of facts.mjs (appendix D lists 26 items; some are split into two facts here)
    const { status, text, rows } = calibrationRun(models, { repeats: 1 });
    expect(status, text).toBe(0);
    expect(rows).toHaveLength(35 * 6);
    const failures = rows.filter((r) => r.passed === false).map((r) => `${r.model}/${r.task}`);
    expect(failures.sort()).toEqual(expectedFailures.sort());
    expect(rows.filter((r) => r.passed === null)).toEqual([]);
  });

  it('a correct answer worded another way still passes: lists, arrows, names only, no file names, a correct "A is skipped; otherwise it is called"', () => {
    const models = {};
    for (const k of [0, 1]) models[`stub-wording-${k + 1}`] = Object.fromEntries(IDS.map((id) => [id, ALTERNATES[id][k]]));
    const { status, text, rows } = calibrationRun(models, { repeats: 1 });
    expect(status, text).toBe(0);
    expect(rows).toHaveLength(12);
    expect(rows.filter((r) => r.passed !== true)).toEqual([]);
  });

  it('a wrong claim fails a question even when every key fact is in the answer (H1, H3 and H6 each have one)', () => {
    const answers = fullAnswers();
    for (const id of ['H1', 'H3', 'H6']) answers[id] = `${full(id)} ${ANSWERS[id].contradiction}`;
    const { rows } = calibrationRun({ 'stub-contradicts': answers }, { repeats: 1 });
    expect(rows.filter((r) => r.passed === false).map((r) => r.task).sort()).toEqual(['H1', 'H3', 'H6']);
    expect(rows.filter((r) => r.passed === true).map((r) => r.task).sort()).toEqual(['H2', 'H4', 'H5']);
  });

  it('an empty answer is a fail, but a run where the executor broke is undeterminable and uds calibrate refuses to label', () => {
    const answers = fullAnswers();
    answers.H1 = '';
    const empty = calibrationRun({ 'stub-silent': answers }, { repeats: 1 });
    expect(empty.rows.find((r) => r.task === 'H1')).toMatchObject({ passed: false, status: 'fail' });

    // the stub has no canned answer for H6: it throws, as a real executor does when the environment breaks
    const broken = { ...fullAnswers() };
    delete broken.H6;
    const { rows, rowsFile, dir } = calibrationRun({ 'stub-broken': broken }, { repeats: 1 });
    expect(rows.find((r) => r.task === 'H6')).toMatchObject({ passed: null, status: 'undeterminable' });
    expect(rows.find((r) => r.task === 'H6').error).toContain('executor:');
    const cal = calibrate(rowsFile, 'stub-broken', dir);
    expect(cal.status, cal.text).toBe(1);
    expect(cal.text).toContain('could not be decided');
    expect(existsSync(join(dir, '.uds', 'model-calibration.yaml'))).toBe(false);
  });

  it('the cut is caught: with the verifier of H3 replaced by "always pass", the confident wrong answer to H3 is no longer rejected', () => {
    const set = JSON.parse(readFileSync(questions, 'utf8'));
    set.tasks.find((t) => t.id === 'H3').verify = ['node', '-e', 'process.exit(0)'];
    const cut = join(root, 'questions-cut.json');
    writeFileSync(cut, JSON.stringify(set));
    const intact = calibrationRun({ 'stub-lookalike': lookalikeAnswers() }, { repeats: 1 });
    expect(intact.rows.filter((r) => r.passed === true)).toEqual([]); // intact set: nothing wrong passes
    const mutated = calibrationRun({ 'stub-lookalike': lookalikeAnswers() }, { repeats: 1, set: cut });
    // the same wrong answers now get through on H3: the "none passes" assertions above would be red
    expect(mutated.rows.filter((r) => r.passed === true).map((r) => r.task)).toEqual(['H3']);
  });
});
