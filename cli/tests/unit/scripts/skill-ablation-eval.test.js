// DEC-150 L1 (dev-platform cross-project/decisions/DEC-150-skill-ablation-with-and-without-alphaevolve-harbor.md):
// `npm run eval:ablation` runs each task of a question set under three arms (without-skill, with-skill,
// stripped-description), per model, with repeats, and reports per skill x model the absolute pass rate,
// the average tokens and seconds, and the noise band. A gain inside the noise band is never "effective".
//
// No agent and no model is ever called. The layer that runs an agent is replaced by a stub executor
// module written into a temp directory and handed over with --executor. The stub's behaviour comes from
// a plan written in this file: which tasks pass under which arm, model and repeat. Every expected
// number below is worked out by hand from that plan, not recomputed with the script's own formula.
// Every test starts the script the way `npm run eval:ablation` does (the command is read out of
// package.json "scripts") and reads back the results file, the report file and the output.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const CLI_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// The stub executor. For each run it appends what it saw to FAKE_LOG, then does what FAKE_PLAN says:
// writes the right or the wrong answer into the workspace, and returns tokens and seconds.
const STUB_EXECUTOR = `
import { appendFileSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
export function createExecutor() {
  return {
    async run(ctx) {
      const plan = JSON.parse(readFileSync(process.env.FAKE_PLAN, 'utf8'));
      // Can the agent see any verifier file from where it stands? Look through the whole run root.
      const root = dirname(ctx.workdir);
      const seen = readdirSync(root, { recursive: true }).map((p) => String(p).replace(/\\\\/g, '/'));
      appendFileSync(process.env.FAKE_LOG, JSON.stringify({
        arm: ctx.arm, model: ctx.model, task: ctx.taskId, rep: ctx.rep,
        gotSkill: ctx.skill === null ? null : {
          name: ctx.skill.name,
          description: ctx.skill.description,
          descriptionHasKeywords: /Keywords:/.test(ctx.skill.description),
          descriptionHasUseWhen: /Use when:/.test(ctx.skill.description),
          descriptionLength: ctx.skill.description.length,
          body: ctx.skill.body,
        },
        sawVerifierFile: seen.some((p) => p.includes('expected.txt') || p.includes('check.mjs')),
        workspace: readdirSync(ctx.workdir).sort(),
      }) + '\\n');
      const key = [ctx.model, ctx.arm, ctx.taskId, ctx.rep].join('|');
      if (plan.throws && plan.throws.includes(key)) throw new Error('executor environment broke');
      if (plan.timeouts && plan.timeouts.includes(key)) return { timedOut: true, tokens: 5, seconds: 9 };
      const right = plan.pass.includes(key);
      writeFileSync(join(ctx.workdir, 'answer.txt'), right ? 'forty-two' : 'wrong');
      return { tokens: plan.tokens[ctx.model + '|' + ctx.arm], seconds: plan.seconds[ctx.arm] };
    },
  };
}
`;

const SKILL_MD = [
  '---',
  'name: alpha',
  'description: |',
  '  [UDS] Handle billing documents.',
  '  Use when: creating invoices or answering billing questions.',
  '  Keywords: invoice, billing',
  '---',
  '',
  '# Alpha',
  '',
  'BODY-MARKER-7f3a: always total the lines before you write the invoice.',
  '',
].join('\n');

// The verifier is written by the harness only after the agent finished. It compares the agent's answer
// with a file that lives next to it, never in the agent's workspace.
const CHECK_MJS = [
  "import { readFileSync } from 'fs';",
  "import { dirname, join } from 'path';",
  "import { fileURLToPath } from 'url';",
  'const expected = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "expected.txt"), "utf8").trim();',
  'let got = "";',
  'try { got = readFileSync(join(process.argv[2], "answer.txt"), "utf8").trim(); } catch { process.exit(1); }',
  'process.exit(got === expected ? 0 : 1);',
].join('\n');

const task = (id, extra = {}) => ({
  id,
  prompt: `Solve ${id}`,
  workspace_files: { 'input.txt': `input of ${id}` },
  verifier_files: { 'check.mjs': CHECK_MJS, 'expected.txt': 'forty-two' },
  verify: ['node', '{verifier_dir}/check.mjs', '{workdir}'],
  ...extra,
});

const ARM_NAMES = ['without-skill', 'with-skill', 'stripped-description'];
const PLAN_ARM_NAMES = [...ARM_NAMES, 'stripped-gotchas']; // the fourth runs only with --stripped-gotchas

// A skill whose body has a Gotchas section in the middle: two entries (### headings stay inside the
// section), a fenced code block that merely shows a "## Gotchas" line in another section (not a heading),
// and sections before and after. The next "##" heading ends the Gotchas section.
const GOTCHAS_SKILL_HEAD = [
  '---',
  'name: alpha',
  'description: |',
  '  [UDS] Handle billing documents.',
  '  Use when: creating invoices or answering billing questions.',
  '  Keywords: invoice, billing',
  '---',
  '',
].join('\n');
const GOTCHAS_BODY_BEFORE = [
  '# Alpha',
  '',
  'BODY-MARKER-7f3a: always total the lines before you write the invoice.',
  '',
  '## Template',
  '',
  '```markdown',
  '## Gotchas',
  'this line only shows what the section heading looks like',
  '```',
  '',
  '',
].join('\n');
const GOTCHAS_SECTION = [
  '## Gotchas',
  '',
  '### 2026-12-01 totalling',
  '',
  'GOTCHA-ENTRY-ONE: the model summed the lines after rounding each one.',
  '',
  '### 2026-12-02 rounding',
  '',
  'GOTCHA-ENTRY-TWO: the model rounded half up where the invoice needs half even.',
  '',
].join('\n');
const GOTCHAS_BODY_AFTER = [
  '## After',
  '',
  'AFTER-MARKER-91c2: send the invoice only when the total matches.',
  '',
].join('\n');
const GOTCHAS_SKILL_MD = `${GOTCHAS_SKILL_HEAD}${GOTCHAS_BODY_BEFORE}${GOTCHAS_SECTION}${GOTCHAS_BODY_AFTER}`;

let root;
let skillsDir;
let tasksFile;
let executorFile;
let planFile;
let logFile;
let resultsFile;
let reportFile;

function writeTasks(tasks) {
  writeFileSync(tasksFile, JSON.stringify({ tasks }, null, 2));
}

/**
 * spec[model][arm] = the task ids that pass in each repeat, e.g. [['t1','t2'], ['t1'], []].
 * tokens[model][arm] = tokens of every run of that model and arm; seconds[arm] = seconds.
 */
function writePlan({ spec, tokens, seconds = { 'without-skill': 2, 'with-skill': 3, 'stripped-description': 2.5, 'stripped-gotchas': 2.8 }, throws = [], timeouts = [] }) {
  const pass = [];
  const tokenTable = {};
  for (const [model, arms] of Object.entries(spec)) {
    for (const arm of PLAN_ARM_NAMES) {
      (arms[arm] ?? []).forEach((ids, rep) => ids.forEach((id) => pass.push([model, arm, id, rep].join('|'))));
      tokenTable[`${model}|${arm}`] = tokens[model]?.[arm];
    }
  }
  writeFileSync(planFile, JSON.stringify({ pass, tokens: tokenTable, seconds, throws, timeouts }));
}

/** Run what `npm run eval:ablation` runs: the command in package.json's scripts, with these arguments. */
function runAblation(args, extraEnv = {}) {
  const pkg = JSON.parse(readFileSync(join(CLI_ROOT, 'package.json'), 'utf8'));
  const command = pkg.scripts['eval:ablation'];
  if (typeof command !== 'string') throw new Error('cli/package.json has no "eval:ablation" script');
  const [exe, ...rest] = command.split(/\s+/);
  if (exe !== 'node') throw new Error(`"eval:ablation" is expected to start with "node", got: ${command}`);
  return spawnSync(process.execPath, [...rest, ...args], {
    cwd: CLI_ROOT,
    encoding: 'utf8',
    env: { ...process.env, FAKE_PLAN: planFile, FAKE_LOG: logFile, ...extraEnv },
  });
}

const common = (models, repeats) => [
  '--tasks', tasksFile,
  '--skill', 'alpha',
  '--skills-dir', skillsDir,
  '--models', models,
  '--repeats', String(repeats),
  '--executor', executorFile,
  '--results', resultsFile,
  '--report', reportFile,
];

const rows = () => readFileSync(resultsFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const logged = () => (existsSync(logFile) ? readFileSync(logFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const report = () => JSON.parse(readFileSync(reportFile, 'utf8'));
const entry = (rep, model) => rep.summary.find((s) => s.model === model);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-skill-ablation-'));
  skillsDir = join(root, 'skills');
  mkdirSync(join(skillsDir, 'alpha'), { recursive: true });
  writeFileSync(join(skillsDir, 'alpha', 'SKILL.md'), SKILL_MD);
  tasksFile = join(root, 'tasks.json');
  executorFile = join(root, 'stub-executor.mjs');
  writeFileSync(executorFile, STUB_EXECUTOR);
  planFile = join(root, 'plan.json');
  logFile = join(root, 'log.jsonl');
  resultsFile = join(root, 'out', 'results.jsonl');
  reportFile = join(root, 'out', 'report.json');
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('npm run eval:ablation', () => {
  it('skill ablation runs without-skill, with-skill and stripped-description arms with repeats, reports absolute pass rates, tokens and noise band per skill and model, and a skill whose gain is inside the noise band is not reported as effective', () => {
    writeTasks(['t1', 't2', 't3', 't4'].map((id) => task(id)));
    // Pass plan, 4 tasks x 3 repeats per arm (12 runs per arm):
    //   without-skill        passes per repeat [2, 3, 2] -> 7 of 12; per-repeat rates .50 .75 .50 -> noise band .25
    //   with-skill           passes per repeat [3, 3, 3] -> 9 of 12; per-repeat rates .75 .75 .75 -> noise band 0
    //   stripped-description passes per repeat [2, 2, 2] -> 6 of 12; per-repeat rates .50 .50 .50 -> noise band 0
    // with-skill gains 9/12 - 7/12 = 2/12 = 0.167 over without-skill, but the without-skill arm alone
    // moved by .25 between its own repeats, so the gain is inside the noise band.
    writePlan({
      spec: {
        'model-a': {
          'without-skill': [['t1', 't2'], ['t1', 't2', 't3'], ['t3', 't4']],
          'with-skill': [['t1', 't2', 't3'], ['t1', 't2', 't4'], ['t2', 't3', 't4']],
          'stripped-description': [['t1', 't2'], ['t1', 't2'], ['t1', 't2']],
        },
      },
      tokens: { 'model-a': { 'without-skill': 300, 'with-skill': 300, 'stripped-description': 280 } },
    });

    const r = runAblation(['--run', '--max-runs', '100', ...common('model-a', 3)]);
    expect(r.status, r.stderr).toBe(0);

    // The results file: one row per run, 4 tasks x 3 arms x 1 model x 3 repeats = 36.
    const all = rows();
    expect(all).toHaveLength(36);
    for (const arm of ARM_NAMES) {
      expect(all.filter((x) => x.arm === arm)).toHaveLength(12);
      for (let rep = 0; rep < 3; rep++) expect(all.filter((x) => x.arm === arm && x.rep === rep)).toHaveLength(4);
    }
    const first = all.find((x) => x.arm === 'with-skill' && x.task === 't1' && x.rep === 0);
    expect(first).toMatchObject({ skill: 'alpha', model: 'model-a', arm: 'with-skill', task: 't1', rep: 0, passed: true, status: 'pass', tokens: 300, seconds: 3 });
    expect(all.find((x) => x.arm === 'without-skill' && x.task === 't4' && x.rep === 0)).toMatchObject({ passed: false, status: 'fail' });

    // The report: absolute rates, tokens, seconds and the noise band per arm.
    const s = entry(report(), 'model-a');
    expect(s.skill).toBe('alpha');
    expect(s.arms['without-skill']).toMatchObject({ runs: 12, passes: 7, pass_rate: 0.583, avg_tokens: 300, avg_seconds: 2, noise_band: 0.25 });
    expect(s.arms['with-skill']).toMatchObject({ runs: 12, passes: 9, pass_rate: 0.75, avg_tokens: 300, avg_seconds: 3, noise_band: 0 });
    expect(s.arms['stripped-description']).toMatchObject({ runs: 12, passes: 6, pass_rate: 0.5, avg_tokens: 280, avg_seconds: 2.5, noise_band: 0 });
    expect(s.gain).toBe(0.167);
    expect(s.noise_band).toBe(0.25);
    expect(s.stripped_vs_with_gain).toBe(-0.25);

    // Inside the noise band: not effective. Same cost, so "about the same / observe", not "shrink".
    expect(s.verdict).toBe('within-noise');
    expect(r.stdout).toContain('差不多／觀察');
    expect(r.stdout).not.toMatch(/verdict: 有效/);
    expect(r.stdout).toContain('no total score');
  });

  it('npm run eval:ablation refuses to run, runs nothing and says why when the total runs or the token estimate are above the cap, and runs at exactly the cap', () => {
    writeTasks(['t1', 't2'].map((id) => task(id)));
    writePlan({
      spec: { 'model-a': {}, 'model-b': {} },
      tokens: { 'model-a': { 'without-skill': 1, 'with-skill': 1, 'stripped-description': 1 }, 'model-b': { 'without-skill': 1, 'with-skill': 1, 'stripped-description': 1 } },
    });
    // 2 tasks x 3 arms x 2 models x 3 repeats = 36 runs.
    const over = runAblation(['--run', '--max-runs', '35', ...common('model-a,model-b', 3)]);
    expect(over.status).toBe(2);
    expect(over.stderr).toContain('refusing to run');
    expect(over.stderr).toContain('36 runs is above --max-runs 35');
    expect(existsSync(logFile)).toBe(false); // the executor was never started
    expect(existsSync(resultsFile)).toBe(false);
    expect(existsSync(reportFile)).toBe(false);

    // The token estimate: 36 runs x 1000 = 36000 tokens, above 35000.
    const overTokens = runAblation(['--run', '--max-runs', '100', '--est-tokens-per-run', '1000', '--max-tokens', '35000', ...common('model-a,model-b', 3)]);
    expect(overTokens.status).toBe(2);
    expect(overTokens.stderr).toContain('36000 tokens is above --max-tokens 35000');
    expect(existsSync(logFile)).toBe(false);

    // The dry run counts and starts nothing, and also says it is over the cap.
    const dry = runAblation(['--max-runs', '35', ...common('model-a,model-b', 3)]);
    expect(dry.status).toBe(0);
    expect(dry.stdout).toContain('2 tasks x 3 arms x 2 models x 3 repeats = 36 runs');
    expect(dry.stdout).toContain('over the cap');
    expect(existsSync(logFile)).toBe(false);

    // At exactly the cap it runs, all 36.
    const exact = runAblation(['--run', '--max-runs', '36', ...common('model-a,model-b', 3)]);
    expect(exact.status, exact.stderr).toBe(0);
    expect(rows()).toHaveLength(36);
    expect(logged()).toHaveLength(36);

    // --run without a cap is refused: the cap is not optional.
    const noCap = runAblation(['--run', '--tasks', tasksFile, '--skill', 'alpha', '--skills-dir', skillsDir, '--models', 'model-a', '--executor', executorFile]);
    expect(noCap.status).toBe(2);
    expect(noCap.stderr).toContain('--max-runs is required');
  });

  it('npm run eval:ablation reports a gain clearly above the noise band as effective, pending held-out tasks', () => {
    writeTasks(['t1', 't2', 't3', 't4'].map((id) => task(id)));
    // without-skill passes [1, 1, 2] of 4 per repeat -> 4 of 12, rates .25 .25 .50, noise band .25
    // with-skill passes [4, 4, 3] of 4 per repeat -> 11 of 12, rates 1.00 1.00 .75, noise band .25
    // gain = 11/12 - 4/12 = 7/12 = 0.583, above the band of .25.
    writePlan({
      spec: {
        'model-a': {
          'without-skill': [['t1'], ['t1'], ['t1', 't2']],
          'with-skill': [['t1', 't2', 't3', 't4'], ['t1', 't2', 't3', 't4'], ['t1', 't2', 't3']],
          'stripped-description': [['t1', 't2', 't3'], ['t1', 't2', 't3'], ['t1', 't2', 't3']],
        },
      },
      tokens: { 'model-a': { 'without-skill': 300, 'with-skill': 900, 'stripped-description': 800 } },
    });
    const r = runAblation(['--run', '--max-runs', '100', ...common('model-a', 3)]);
    expect(r.status, r.stderr).toBe(0);
    const s = entry(report(), 'model-a');
    expect(s.arms['without-skill']).toMatchObject({ passes: 4, pass_rate: 0.333, noise_band: 0.25 });
    expect(s.arms['with-skill']).toMatchObject({ passes: 11, pass_rate: 0.917, noise_band: 0.25 });
    expect(s.gain).toBe(0.583);
    expect(s.noise_band).toBe(0.25);
    expect(s.verdict).toBe('effective'); // more expensive does not matter once the gain is real
    expect(r.stdout).toContain('有效（待保留題再驗）');
  });

  it('npm run eval:ablation gives each model its own verdict: about the same but dearer is "shrink", worse is "delete candidate"', () => {
    writeTasks(['t1', 't2', 't3', 't4'].map((id) => task(id)));
    writePlan({
      spec: {
        // model-a: identical 2 of 4 in every repeat and arm -> gain 0, band 0; with-skill costs 400 against 300 tokens
        'model-a': {
          'without-skill': [['t1', 't2'], ['t1', 't2'], ['t1', 't2']],
          'with-skill': [['t1', 't2'], ['t1', 't2'], ['t1', 't2']],
          'stripped-description': [['t1', 't2'], ['t1', 't2'], ['t1', 't2']],
        },
        // model-b: without-skill passes 4 of 4, with-skill 2 of 4, in every repeat -> gain -0.5 with band 0
        'model-b': {
          'without-skill': [['t1', 't2', 't3', 't4'], ['t1', 't2', 't3', 't4'], ['t1', 't2', 't3', 't4']],
          'with-skill': [['t1', 't2'], ['t1', 't2'], ['t1', 't2']],
          'stripped-description': [['t1', 't2', 't3', 't4'], ['t1', 't2', 't3', 't4'], ['t1', 't2', 't3', 't4']],
        },
      },
      tokens: {
        'model-a': { 'without-skill': 300, 'with-skill': 400, 'stripped-description': 350 },
        'model-b': { 'without-skill': 300, 'with-skill': 400, 'stripped-description': 350 },
      },
    });
    const r = runAblation(['--run', '--max-runs', '100', ...common('model-a,model-b', 3)]);
    expect(r.status, r.stderr).toBe(0);
    const rep = report();
    expect(rep.summary).toHaveLength(2); // one entry per skill x model, never merged
    expect(entry(rep, 'model-a')).toMatchObject({ verdict: 'shrink', gain: 0, noise_band: 0 });
    expect(entry(rep, 'model-b')).toMatchObject({ verdict: 'delete-candidate', gain: -0.5, noise_band: 0 });
    expect(entry(rep, 'model-b').stripped_vs_with_gain).toBe(0.5);
    expect(r.stdout).toContain('縮小');
    expect(r.stdout).toContain('刪除候選');
  });

  it('npm run eval:ablation with one repeat has no noise band and says "cannot judge" instead of a verdict on the gain', () => {
    writeTasks(['t1', 't2'].map((id) => task(id)));
    writePlan({
      spec: { 'model-a': { 'without-skill': [[]], 'with-skill': [['t1', 't2']], 'stripped-description': [['t1']] } },
      tokens: { 'model-a': { 'without-skill': 1, 'with-skill': 2, 'stripped-description': 2 } },
    });
    const r = runAblation(['--run', '--max-runs', '100', ...common('model-a', 1)]);
    expect(r.status, r.stderr).toBe(0);
    const s = entry(report(), 'model-a');
    expect(s.arms['with-skill']).toMatchObject({ pass_rate: 1, noise_band: null });
    expect(s.verdict).toBe('cannot-judge');
    expect(s.gain).toBeUndefined();
    expect(r.stdout).toContain('無法判定');
  });

  it('npm run eval:ablation gives each arm the right thing: nothing, the whole skill, or the body with the Use when and Keywords lines removed', () => {
    writeTasks([task('t1')]);
    writePlan({
      spec: { 'model-a': {} },
      tokens: { 'model-a': { 'without-skill': 1, 'with-skill': 1, 'stripped-description': 1 } },
    });
    const r = runAblation(['--run', '--max-runs', '10', ...common('model-a', 1)]);
    expect(r.status, r.stderr).toBe(0);
    const seen = (arm) => logged().find((l) => l.arm === arm);
    expect(seen('without-skill').gotSkill).toBeNull();
    const withSkill = seen('with-skill').gotSkill;
    expect(withSkill).toMatchObject({ name: 'alpha', descriptionHasKeywords: true, descriptionHasUseWhen: true });
    expect(withSkill.body).toContain('BODY-MARKER-7f3a');
    expect(withSkill.body).not.toContain('Keywords:');
    const stripped = seen('stripped-description').gotSkill;
    expect(stripped).toMatchObject({ name: 'alpha', descriptionHasKeywords: false, descriptionHasUseWhen: false });
    expect(stripped.descriptionLength).toBeLessThan(withSkill.descriptionLength);
    expect(stripped.body).toBe(withSkill.body); // the body is kept as it is
  });

  it('npm run eval:ablation writes the verifier files only after the agent finished, so the agent never sees the answer, and refuses a task that puts the answer in the workspace', () => {
    writeTasks([task('t1'), task('t2')]);
    writePlan({
      spec: { 'model-a': { 'without-skill': [['t1', 't2']], 'with-skill': [['t1', 't2']], 'stripped-description': [['t1', 't2']] } },
      tokens: { 'model-a': { 'without-skill': 1, 'with-skill': 1, 'stripped-description': 1 } },
    });
    const r = runAblation(['--run', '--max-runs', '10', ...common('model-a', 1)]);
    expect(r.status, r.stderr).toBe(0);
    const seen = logged();
    expect(seen).toHaveLength(6);
    expect(seen.filter((l) => l.sawVerifierFile)).toEqual([]); // while the agent ran, no verifier file existed
    expect(seen[0].workspace).toEqual(['input.txt']); // the workspace held only what the task seeded
    // And the verification really ran afterwards: every run passed through check.mjs and expected.txt.
    expect(rows().every((x) => x.passed === true && x.status === 'pass')).toBe(true);

    // An answer that is a workspace file as well as a verifier file is refused before anything runs.
    rmSync(logFile);
    rmSync(join(root, 'out'), { recursive: true, force: true });
    writeTasks([task('t1', { workspace_files: { 'input.txt': 'x', 'expected.txt': 'forty-two' } })]);
    const bad = runAblation(['--run', '--max-runs', '10', ...common('model-a', 1)]);
    expect(bad.status).toBe(2);
    expect(bad.stderr).toContain('"expected.txt" is both a workspace file and a verifier file');
    expect(existsSync(logFile)).toBe(false);
  });

  it('npm run eval:ablation counts a timeout as not passed, and an executor that throws or a verifier that cannot decide as undeterminable that sits in no denominator', () => {
    writeTasks([
      task('t1'),
      task('t2', { verify: ['node', '-e', 'process.exit(3)'] }), // exit 3: the verifier itself cannot decide
      task('t3'),
      task('t4'),
    ]);
    writePlan({
      spec: {
        'model-a': {
          'without-skill': [['t1', 't3', 't4'], ['t1', 't3', 't4']],
          'with-skill': [['t1', 't3', 't4'], ['t1', 't3', 't4']],
          'stripped-description': [['t1', 't3', 't4'], ['t1', 't3', 't4']],
        },
      },
      tokens: { 'model-a': { 'without-skill': 10, 'with-skill': 10, 'stripped-description': 10 } },
      timeouts: ['model-a|with-skill|t3|0'],
      throws: ['model-a|with-skill|t4|1'],
    });
    const r = runAblation(['--run', '--max-runs', '100', ...common('model-a', 2)]);
    expect(r.status, r.stderr).toBe(0);
    const all = rows();
    expect(all.find((x) => x.arm === 'with-skill' && x.task === 't3' && x.rep === 0)).toMatchObject({ status: 'timeout', passed: false });
    expect(all.find((x) => x.arm === 'with-skill' && x.task === 't4' && x.rep === 1)).toMatchObject({ status: 'undeterminable', passed: null });
    expect(all.find((x) => x.arm === 'with-skill' && x.task === 't4' && x.rep === 1).error).toContain('executor');
    expect(all.find((x) => x.arm === 'without-skill' && x.task === 't2' && x.rep === 0)).toMatchObject({ status: 'undeterminable', passed: null });
    // with-skill: 8 runs, 3 undeterminable (t2 twice, t4 rep 1) -> 5 determined; passes = t1 x2, t3 rep 1, t4 rep 0 = 4
    const s = entry(report(), 'model-a').arms['with-skill'];
    expect(s).toMatchObject({ runs: 8, determined: 5, undeterminable: 3, passes: 4, pass_rate: 0.8 });
  });

  it('the stripped-gotchas arm runs the skill with its Gotchas section removed and everything else unchanged, and a gotcha whose gain over that arm is inside the noise band is not reported as effective', () => {
    writeFileSync(join(skillsDir, 'alpha', 'SKILL.md'), GOTCHAS_SKILL_MD);
    // Two gotcha entries, two tasks recorded from each. 3 repeats, 1 model.
    const g = (id, gotcha) => task(id, { gotcha });
    writeTasks([g('g1a', '2026-12-01 totalling'), g('g1b', '2026-12-01 totalling'), g('g2a', '2026-12-02 rounding'), g('g2b', '2026-12-02 rounding')]);
    // Worked out by hand from this plan (not with the script's formula):
    //   entry 1 (g1a, g1b):  with-skill passes both tasks in every repeat -> rates 1, 1, 1 (band 0), 6 of 6
    //                        stripped-gotchas passes neither in any repeat -> rates 0, 0, 0 (band 0), 0 of 6
    //                        gain 1.0, band 0 -> effective
    //   entry 2 (g2a, g2b):  with-skill passes g2a | g2a+g2b | g2b -> rates .5, 1, .5 (band .5), 4 of 6
    //                        stripped-gotchas passes g2a | g2a | g2b -> rates .5, .5, .5 (band 0), 3 of 6
    //                        gain 4/6 - 3/6 = 1/6 = 0.167, band max(.5, 0) = .5 -> inside the noise band
    //   all tasks: with-skill 10 of 12 (rates .75, 1, .75; band .25), stripped-gotchas 3 of 12 (.25 x3; band 0)
    //              gain 7/12 = 0.583 > .25 -> effective for the section as a whole
    writePlan({
      spec: {
        'model-a': {
          'with-skill': [['g1a', 'g1b', 'g2a'], ['g1a', 'g1b', 'g2a', 'g2b'], ['g1a', 'g1b', 'g2b']],
          'stripped-gotchas': [['g2a'], ['g2a'], ['g2b']],
        },
      },
      tokens: { 'model-a': { 'with-skill': 100, 'stripped-gotchas': 90 } },
    });
    const r = runAblation(['--run', '--stripped-gotchas', '--max-runs', '100', ...common('model-a', 3)]);
    expect(r.status, r.stderr).toBe(0);

    // What the arm fed the runner: the Gotchas section is gone, every other line is as it was.
    const seen = (arm) => logged().find((l) => l.arm === arm && l.task === 'g1a' && l.rep === 0).gotSkill;
    const full = seen('with-skill');
    const stripped = seen('stripped-gotchas');
    expect(full.body).toBe(`${GOTCHAS_BODY_BEFORE}${GOTCHAS_SECTION}${GOTCHAS_BODY_AFTER}`.replace(/\n+$/, ''));
    expect(stripped.body).toBe(
      [
        '# Alpha',
        '',
        'BODY-MARKER-7f3a: always total the lines before you write the invoice.',
        '',
        '## Template',
        '',
        '```markdown',
        '## Gotchas', // inside a code fence: not a heading, kept
        'this line only shows what the section heading looks like',
        '```',
        '',
        '## After',
        '',
        'AFTER-MARKER-91c2: send the invoice only when the total matches.',
      ].join('\n'),
    );
    expect(stripped.body).not.toContain('GOTCHA-ENTRY-ONE');
    expect(stripped.body).not.toContain('GOTCHA-ENTRY-TWO');
    expect(stripped.name).toBe(full.name);
    expect(stripped.description).toBe(full.description); // the description is untouched, trigger lines included
    expect(stripped.description).toContain('Keywords:');
    expect(seen('stripped-description').body).toBe(full.body); // the other arms still carry the Gotchas section
    expect(seen('without-skill')).toBeNull();

    // The result rows: 4 tasks x 4 arms x 3 repeats, each row names its entry.
    const all = rows();
    expect(all).toHaveLength(48);
    expect(all.filter((x) => x.arm === 'stripped-gotchas')).toHaveLength(12);
    expect(all.find((x) => x.arm === 'stripped-gotchas' && x.task === 'g2b' && x.rep === 2)).toMatchObject({ gotcha: '2026-12-02 rounding', passed: true });

    // The report: per entry, with-skill against stripped-gotchas.
    const s = entry(report(), 'model-a');
    expect(s.arms['stripped-gotchas']).toMatchObject({ runs: 12, passes: 3, noise_band: 0 });
    expect(s.gotchas.all_tasks).toMatchObject({ gain: 0.583, noise_band: 0.25, verdict: 'effective' });
    const e1 = s.gotchas.entries.find((e) => e.gotcha === '2026-12-01 totalling');
    const e2 = s.gotchas.entries.find((e) => e.gotcha === '2026-12-02 rounding');
    expect(s.gotchas.entries).toHaveLength(2);
    expect(e1).toMatchObject({ tasks: 2, gain: 1, noise_band: 0, verdict: 'effective' });
    expect(e2).toMatchObject({ tasks: 2, gain: 0.167, noise_band: 0.5, verdict: 'inside-noise' });
    expect(e2.verdict).not.toBe('effective');

    // The wording a person reads: the entry inside the noise band is "not shown effective".
    const line2 = r.stdout.split('\n').find((l) => l.includes('2026-12-02 rounding'));
    expect(line2).toContain('在雜訊內，未證明有效');
    expect(line2).toContain('inside noise band, not shown effective');
    expect(line2).not.toContain('有效（待保留題再驗）');
    const line1 = r.stdout.split('\n').find((l) => l.includes('2026-12-01 totalling'));
    expect(line1).toContain('有效（待保留題再驗）');
  });

  it('npm run eval:ablation --stripped-gotchas refuses, and runs nothing, for a skill with no Gotchas section or an empty one', () => {
    writeTasks([task('t1')]);
    writePlan({ spec: { 'model-a': {} }, tokens: {} });
    // The default skill has no Gotchas section at all.
    const none = runAblation(['--run', '--stripped-gotchas', '--max-runs', '100', ...common('model-a', 1)]);
    expect(none.status).toBe(2);
    expect(none.stderr).toContain('has no Gotchas section');
    expect(none.stderr).toContain('silently equal with-skill');
    expect(existsSync(logFile)).toBe(false); // the executor was never started
    expect(existsSync(resultsFile)).toBe(false);
    // The dry run refuses too, so the cost is not counted for an arm that cannot run.
    const dry = runAblation(['--stripped-gotchas', ...common('model-a', 1)]);
    expect(dry.status).toBe(2);
    expect(dry.stderr).toContain('has no Gotchas section');

    // The section is there but has only the placeholder comment: no entry, so the same refusal.
    writeFileSync(join(skillsDir, 'alpha', 'SKILL.md'), `${SKILL_MD}\n## Gotchas\n\n<!-- observed failures only -->\n`);
    const empty = runAblation(['--run', '--stripped-gotchas', '--max-runs', '100', ...common('model-a', 1)]);
    expect(empty.status).toBe(2);
    expect(empty.stderr).toContain('Gotchas section of skill "alpha" is empty');
    expect(existsSync(logFile)).toBe(false);

    // Without the flag nothing changes: three arms, the empty section is no concern.
    const plain = runAblation(['--run', '--max-runs', '100', ...common('model-a', 1)]);
    expect(plain.status, plain.stderr).toBe(0);
    expect(rows()).toHaveLength(3);
    expect(rows().some((x) => x.arm === 'stripped-gotchas')).toBe(false);
  });

  it('npm run eval:ablation --executor claude-code stops before any run when no spending cap is given', () => {
    writeTasks([task('t1')]);
    const r = runAblation(['--run', '--max-runs', '10', '--tasks', tasksFile, '--skill', 'alpha', '--skills-dir', skillsDir, '--models', 'model-a', '--executor', 'claude-code', '--results', resultsFile]);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('--max-budget-usd <usd> (greater than 0) is required');
    expect(existsSync(resultsFile) && readFileSync(resultsFile, 'utf8')).toBeFalsy(); // no row was written
  });

  it('the real `npm run eval:ablation -- --help` reaches the script', (ctx) => {
    const r = spawnSync('npm', ['run', '--silent', 'eval:ablation', '--', '--help'], {
      cwd: CLI_ROOT,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    if (r.error) return ctx.skip(`npm could not be started here: ${r.error.message}`);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain('Usage: npm run eval:ablation');
  });
});
