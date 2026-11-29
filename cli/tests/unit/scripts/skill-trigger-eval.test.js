// DEC-132 L1 (dev-platform cross-project/decisions/DEC-132-skill-trigger-eval-mongodb-agent-skills.md):
// `npm run eval:trigger` scores, per skill, recall (should-trigger questions that were picked) and
// false-trigger rate (should-not-trigger questions that were picked) SEPARATELY; a call that errors,
// times out or answers garbage is "undeterminable" and sits in no denominator; and the control arm
// (the skill's `Use when:`/`Keywords:` lines removed) must lower recall.
//
// No real model is ever called. The external dependency (`claude`) is replaced by a fake executable
// written into a temp dir and handed over with --claude-bin; it chooses skills from the `Keywords:`
// line of each description in the system prompt it is given, so a description with its Keywords
// removed really is picked less. Every test starts the script the way `npm run eval:trigger` does:
// it reads the command out of package.json "scripts" and runs exactly that, so cutting the npm
// script cuts the test.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const CLI_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const FAKE_CLAUDE = `
import { appendFileSync, readFileSync } from 'fs';
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const systemPrompt = flag('--system-prompt') ?? '';
const question = readFileSync(0, 'utf8');
if (process.env.FAKE_CALL_LOG) appendFileSync(process.env.FAKE_CALL_LOG, question.replace(/\\n/g, ' ') + '\\n');
if (process.env.FAKE_ARGV_LOG) appendFileSync(process.env.FAKE_ARGV_LOG, JSON.stringify({ argv, cwd: process.cwd() }) + '\\n');
// Dies like a closed laptop: the N-th call kills the evaluation process (our parent), then exits.
if (process.env.FAKE_KILL_AT && process.env.FAKE_CALL_LOG && readFileSync(process.env.FAKE_CALL_LOG, 'utf8').split('\\n').filter(Boolean).length === Number(process.env.FAKE_KILL_AT)) { process.kill(process.ppid, 'SIGKILL'); process.exit(0); }
// [[FLIP]]: answers nothing the second time the same question is asked (a model that changes its mind).
const timesAsked = process.env.FAKE_CALL_LOG ? readFileSync(process.env.FAKE_CALL_LOG, 'utf8').split('\\n').filter((l) => l === question.replace(/\\n/g, ' ')).length : 1;
// [[FAIL-STRIPPED]]: fails only when this prompt has lost the alpha Keywords line (the control arm).
if (question.includes('[[FAIL-STRIPPED]]') && !systemPrompt.includes('Keywords: invoice, billing')) { console.error('boom'); process.exit(1); }
if (question.includes('[[FAIL]]')) { console.error('boom'); process.exit(1); }
if (question.includes('[[HANG]]')) { await new Promise((r) => setTimeout(r, 20000)); }
if (question.includes('[[GARBAGE]]')) { console.log('this is not json'); process.exit(0); }
const selected = [];
for (const m of systemPrompt.matchAll(/<skill name="([^"]+)">([\\s\\S]*?)<\\/skill>/g)) {
  const kw = m[2].split('\\n').find((l) => l.trim().toLowerCase().startsWith('keywords:'));
  if (!kw) continue;
  const words = kw.slice(kw.indexOf(':') + 1).split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
  if (words.some((w) => question.toLowerCase().includes(w))) selected.push(m[1]);
}
if (question.includes('[[FLIP]]') && timesAsked >= 2) selected.length = 0;
console.log(JSON.stringify({ type: 'result', is_error: false, total_cost_usd: Number(process.env.FAKE_COST ?? 0.25), structured_output: { skills: selected } }));
`;

const SKILLS = {
  alpha: [
    '[UDS] Handle billing documents.',
    'Use when: creating invoices or answering billing questions.',
    'Not for: deployments; use /beta for those. The plain word beta, docs/beta and /betamax are not skill references.',
    'Keywords: invoice, billing',
  ],
  beta: ['[UDS] Ship software.', 'Use when: deploying or releasing.', 'Keywords: deploy, release'],
  gamma: ['[UDS] Draw zebras.', 'Use when: asked about zebras.', 'Keywords: zebra'],
};

const q = (id, prompt, should_trigger) => ({ id, prompt, should_trigger, ambiguity: 'low' });
const FIXTURES = {
  alpha: [
    q('a1', 'Create an invoice for the client', true),
    q('a2', 'I have a billing question', true),
    q('a3', 'Help me with payment', true), // no keyword: the fake misses it
    q('a4', '[[FAIL]] create an invoice', true), // the executable exits 1
    q('a5', 'What is the weather', false),
    q('a6', 'Write a unit test for the invoice parser', false), // contains a keyword: false trigger
    q('a7', '[[GARBAGE]] anything', false), // the executable prints non-JSON
  ],
  beta: [
    q('b1', 'Deploy the app', true),
    q('b2', 'Ship a release tonight', true),
    q('b3', 'Bake some bread', false),
  ],
  gamma: [q('g1', 'Draw a line', false)],
};

let root;
let skillsDir;
let fixturesDir;
let fakeBin;
let callLog;

function writeSkills() {
  for (const [name, lines] of Object.entries(SKILLS)) {
    mkdirSync(join(skillsDir, name), { recursive: true });
    writeFileSync(
      join(skillsDir, name, 'SKILL.md'),
      `---\nname: ${name}\ndescription: |\n${lines.map((l) => `  ${l}`).join('\n')}\n---\n\n# ${name}\n`,
    );
  }
}

function writeFixtures(map = FIXTURES) {
  mkdirSync(fixturesDir, { recursive: true });
  for (const [skill, questions] of Object.entries(map)) {
    writeFileSync(join(fixturesDir, `${skill}.json`), JSON.stringify({ skill, questions }, null, 2));
  }
}

/** Run what `npm run eval:trigger` runs: the command in package.json's scripts, with these arguments. */
function runEvalTrigger(args, extraEnv = {}) {
  const pkg = JSON.parse(readFileSync(join(CLI_ROOT, 'package.json'), 'utf8'));
  const command = pkg.scripts['eval:trigger'];
  if (typeof command !== 'string') throw new Error('cli/package.json has no "eval:trigger" script');
  const [exe, ...rest] = command.split(/\s+/);
  if (exe !== 'node') throw new Error(`"eval:trigger" is expected to start with "node", got: ${command}`);
  return spawnSync(process.execPath, [...rest, ...args], {
    cwd: CLI_ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv },
  });
}

const common = () => [
  '--skills-dir', skillsDir,
  '--fixtures-dir', fixturesDir,
  '--claude-bin', fakeBin,
];
const calls = () => (existsSync(callLog) ? readFileSync(callLog, 'utf8').split('\n').filter(Boolean) : []);
const skillRow = (report, name) => report.skills.find((s) => s.skill === name);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-trigger-eval-'));
  skillsDir = join(root, 'skills');
  fixturesDir = join(root, 'fixtures');
  fakeBin = join(root, 'fake-claude.mjs');
  callLog = join(root, 'calls.log');
  writeFileSync(fakeBin, FAKE_CLAUDE);
  writeSkills();
  writeFixtures();
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('npm run eval:trigger', () => {
  it('npm run eval:trigger reports recall and false-trigger rate separately per skill, counts errors as undeterminable, and the stripped-description control arm lowers recall', () => {
    const out = join(root, 'report.json');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '3', '--out', out],
      { FAKE_CALL_LOG: callLog },
    );
    expect(r.status, r.stderr).toBe(0);
    const report = JSON.parse(readFileSync(out, 'utf8'));

    // alpha: 3 determinable should-trigger questions (a4 errored), 2 picked.
    // 2 determinable should-not questions (a7 was garbage), 1 picked.
    const alpha = skillRow(report, 'alpha');
    expect(alpha.recall).toEqual({ hits: 2, denominator: 3, rate: 2 / 3 });
    expect(alpha.falseTrigger).toEqual({ hits: 1, denominator: 2, rate: 0.5 });
    expect(alpha.undeterminable).toEqual({ shouldTrigger: 1, shouldNotTrigger: 1 });

    const beta = skillRow(report, 'beta');
    expect(beta.recall).toEqual({ hits: 2, denominator: 2, rate: 1 });
    expect(beta.falseTrigger).toEqual({ hits: 0, denominator: 1, rate: 0 });

    // gamma has no should-trigger question: recall cannot be judged, it is not 100%.
    const gamma = skillRow(report, 'gamma');
    expect(gamma.recall).toEqual({ hits: 0, denominator: 0, rate: null });
    expect(gamma.falseTrigger).toEqual({ hits: 0, denominator: 1, rate: 0 });
    expect(r.stdout).toContain('gamma | cannot judge | 0% (0/1)');

    // Control arm: Keywords lines removed from the skill's own description, its should-trigger
    // questions asked again. The fake picks nothing without Keywords, so recall falls to zero.
    expect(alpha.control.recall).toEqual({ hits: 0, denominator: 3, rate: 0 });
    expect(alpha.control.verdict).toBe('discriminating');
    expect(beta.control.recall).toEqual({ hits: 0, denominator: 2, rate: 0 });
    expect(beta.control.verdict).toBe('discriminating');
    expect(gamma.control).toBeNull();
    expect(report.controlSummary).toMatchObject({ sampled: 2, discriminating: 2, noDiscrimination: 0 });

    // Calls actually made: 11 questions + 6 should-trigger control questions, read back from the
    // executable's own log, not from the report.
    expect(calls()).toHaveLength(17);
    expect(report.run.calls).toBe(17);
    // 3 of the 17 calls produced no answer (2 exits, 1 garbage); cost is summed over the 14 that did.
    expect(report.run.undeterminableCalls).toBe(3);
    expect(report.run.costReportedCalls).toBe(14);
    expect(report.run.totalCostUsd).toBe(3.5);

    expect(report.failures.filter((f) => f.kind === 'undeterminable').map((f) => [f.arm, f.id, f.reason])).toEqual([
      ['main', 'a4', 'exit-1'],
      ['main', 'a7', 'unparseable-output'],
      ['control', 'a4', 'exit-1'],
    ]);
    expect(report.failures.filter((f) => f.kind === 'missed').map((f) => f.id)).toEqual(['a3']);
    expect(report.failures.filter((f) => f.kind === 'false-trigger').map((f) => f.id)).toEqual(['a6']);
    expect(report.model).toBe('fake-model');
    expect(report.disclaimer).toContain('DEC-114 D1');
  });

  it('a control arm that does not lower recall is marked as having no discrimination', () => {
    // The skill's own wording is not in its Keywords/Use-when lines: removing them changes nothing.
    writeFileSync(
      join(skillsDir, 'beta', 'SKILL.md'),
      '---\nname: beta\ndescription: |\n  Ship software: deploy and release.\n  Use when: unrelated words only.\n---\n',
    );
    writeFixtures({ beta: [q('b1', 'Deploy the app', true)] });
    // beta now has no Keywords line, so even the main arm picks nothing: recall 0 = control recall 0.
    const out = join(root, 'report.json');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '3', '--out', out],
    );
    expect(r.status, r.stderr).toBe(0);
    const beta = skillRow(JSON.parse(readFileSync(out, 'utf8')), 'beta');
    expect(beta.recall.rate).toBe(0);
    expect(beta.control.verdict).toBe('no-discrimination');
  });

  it('a call that outlives --timeout-ms is undeterminable with reason timeout', () => {
    writeFixtures({ alpha: [q('a1', 'Create an invoice', true), q('a2', '[[HANG]] create an invoice', true)] });
    const out = join(root, 'report.json');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '0', '--timeout-ms', '1500', '--out', out],
    );
    expect(r.status, r.stderr).toBe(0);
    const report = JSON.parse(readFileSync(out, 'utf8'));
    expect(skillRow(report, 'alpha').recall).toEqual({ hits: 1, denominator: 1, rate: 1 });
    expect(report.failures).toEqual([{ id: 'a2', skill: 'alpha', arm: 'main', kind: 'undeterminable', reason: 'timeout' }]);
  });

  it('stops at the budget and records the unasked questions as undeterminable', () => {
    const out = join(root, 'report.json');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '0.5', '--control-skills', '0', '--out', out],
      { FAKE_CALL_LOG: callLog },
    );
    expect(r.status, r.stderr).toBe(0);
    const report = JSON.parse(readFileSync(out, 'utf8'));
    expect(calls()).toHaveLength(2); // 2 x 0.25 reaches the 0.5 cap
    expect(report.run).toMatchObject({ budgetExhausted: true, totalCostUsd: 0.5, undeterminableCalls: 9 });
    expect(skillRow(report, 'alpha').recall).toEqual({ hits: 2, denominator: 2, rate: 1 });
    expect(report.failures.filter((f) => f.reason === 'budget-exhausted')).toHaveLength(9);
  });

  it('without --run it is a dry run: counts the calls, starts no model process', () => {
    const r = runEvalTrigger([...common(), '--control-skills', '3'], { FAKE_CALL_LOG: callLog });
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain('DRY RUN');
    expect(r.stdout).toContain('calls a real run would make: 17');
    expect(r.stdout).toContain('no dollar estimate');
    expect(existsSync(callLog)).toBe(false);
  });

  it('--run without --model, or without a budget, refuses and calls nothing', () => {
    const noModel = runEvalTrigger([...common(), '--run', '--max-budget-usd', '1'], { FAKE_CALL_LOG: callLog });
    expect(noModel.status).toBe(2);
    expect(noModel.stderr).toContain('--model is required with --run');
    expect(noModel.stderr).toContain('no default model');

    const noBudget = runEvalTrigger([...common(), '--run', '--model', 'fake-model'], { FAKE_CALL_LOG: callLog });
    expect(noBudget.status).toBe(2);
    expect(noBudget.stderr).toContain('--max-budget-usd');

    expect(existsSync(callLog)).toBe(false);
  });

  it('invalid fixtures (a drifted field name) stop the run before any call', () => {
    writeFileSync(
      join(fixturesDir, 'alpha.json'),
      JSON.stringify({ skill: 'alpha', questions: [{ id: 'x1', query: 'Create an invoice', should_trigger: true, ambiguity: 'low' }] }),
    );
    const r = runEvalTrigger([...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '1'], { FAKE_CALL_LOG: callLog });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('unknown field "query"');
    expect(existsSync(callLog)).toBe(false);
  });

  it('the real `npm run eval:trigger -- --help` reaches the script', (ctx) => {
    // Through npm itself, not through package.json. Arguments contain no paths, so the Windows
    // shell (needed to launch npm.cmd) cannot mangle them.
    const r = spawnSync('npm', ['run', '--silent', 'eval:trigger', '--', '--help'], {
      cwd: CLI_ROOT,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    if (r.error) return ctx.skip(`npm could not be started here: ${r.error.message}`);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain('Usage: npm run eval:trigger');
  });

  // 754A (dev-platform decision 754A, 2026-11-29): the first real run spent its $3 cap after 27 of 60 calls and
  // then kept starting calls with $0.003 left, each failing at once. A call is no longer started with a budget it
  // cannot pay for; calls run with no MCP server in an empty directory; and --resume asks only what is left.
  it('stops asking once the budget left cannot pay for another call, instead of starting calls that can only fail', () => {
    rmSync(fixturesDir, { recursive: true, force: true });
    writeFixtures({ beta: FIXTURES.beta.concat([q('b4', 'Release notes', false)]) });
    const out = join(root, 'report.json');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '1', '--control-skills', '0', '--out', out],
      { FAKE_CALL_LOG: callLog, FAKE_COST: '0.4' },
    );
    expect(r.status, r.stderr).toBe(0);
    const report = JSON.parse(readFileSync(out, 'utf8'));
    // $0.4 + $0.4 = $0.8 spent, $0.2 left < the $0.4 a call has cost: the third call is never started.
    expect(calls()).toHaveLength(2);
    expect(report.run.budgetExhausted).toBe(true);
    expect(report.failures.filter((f) => f.reason === 'budget-exhausted')).toHaveLength(2);
  });

  it('runs each call with no MCP server and in an empty directory, not in the repository', () => {
    const argvLog = join(root, 'argv.log');
    const r = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '0'],
      { FAKE_ARGV_LOG: argvLog },
    );
    expect(r.status, r.stderr).toBe(0);
    const seen = readFileSync(argvLog, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    expect(seen.length).toBeGreaterThan(0);
    for (const { argv, cwd } of seen) {
      expect(argv).toContain('--strict-mcp-config');
      expect(argv[argv.indexOf('--mcp-config') + 1]).toBe('{"mcpServers":{}}');
      expect(cwd.startsWith(CLI_ROOT)).toBe(false);
      expect(cwd).toMatch(/uds-trigger-eval-cwd-/);
    }
  });

  it('--resume reuses the determined answers of an earlier report and asks only the undeterminable ones', () => {
    const first = join(root, 'first.json');
    const r1 = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '0', '--out', first],
      { FAKE_CALL_LOG: callLog },
    );
    expect(r1.status, r1.stderr).toBe(0);
    const firstCalls = calls().length;
    rmSync(callLog, { force: true });
    const second = join(root, 'second.json');
    const r2 = runEvalTrigger(
      [...common(), '--run', '--model', 'fake-model', '--max-budget-usd', '100', '--control-skills', '0',
        '--resume', first, '--out', second],
      { FAKE_CALL_LOG: callLog },
    );
    expect(r2.status, r2.stderr).toBe(0);
    // Only a4 ([[FAIL]]) and a7 ([[GARBAGE]]) were undeterminable: only they are asked again.
    expect(calls().map((c) => c.slice(0, 9)).sort()).toEqual(['[[FAIL]] ', '[[GARBAGE'].sort());
    const report = JSON.parse(readFileSync(second, 'utf8'));
    expect(report.run.reusedCalls).toBe(firstCalls - 2);
    // A report from another model is refused, not mixed in.
    const r3 = runEvalTrigger(
      [...common(), '--run', '--model', 'other-model', '--max-budget-usd', '100', '--control-skills', '0', '--resume', first],
    );
    expect(r3.status).toBe(2);
    expect(r3.stderr).toMatch(/--resume report was run with model "fake-model"/);
  });
});

// Decision 755A (dev-platform): the formal measurement is 3 arms x 2 repeats = 720 calls and must finish on a
// laptop that may lose its network or be shut. Progress is saved after every call, a resume asks only what is
// missing, errors in a row stop the run, the spending cap covers all resumes together, and a third arm shows the
// skill names replaced by codes. Every test below starts the script through the npm command and reads the effect
// back from the report file or from the fake executable's own log, never from the script's own claims.
describe('npm run eval:trigger, long runs (755A)', () => {
  const run = (extra, env = {}) =>
    runEvalTrigger([...common(), '--run', '--model', 'fake-model', ...extra], env);
  const readReport = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const keyOf = (a) => `${a.arm}:${a.id}:${a.rep}`;
  const sixQuestions = () => ({
    alpha: [q('a1', 'Create an invoice', true), q('a2', 'I have a billing question', true), q('a3', 'What is the weather', false)],
    beta: [q('b1', 'Deploy the app', true), q('b2', 'Ship a release tonight', true), q('b3', 'Bake some bread', false)],
  });
  const useFixtures = (map) => {
    rmSync(fixturesDir, { recursive: true, force: true });
    writeFixtures(map);
  };
  const newCallLog = () => rmSync(callLog, { force: true });

  describe('progress is written after every call', () => {
    it('npm run eval:trigger leaves a complete:false report with the answers so far when the process dies mid-run, and --resume asks only the rest', () => {
      useFixtures(sixQuestions());
      const out = join(root, 'report.json');
      const dead = run(['--control-skills', '0', '--max-budget-usd', '100', '--out', out], {
        FAKE_CALL_LOG: callLog,
        FAKE_KILL_AT: '4',
      });
      expect(dead.status).not.toBe(0); // killed from inside the 4th call: no normal exit
      expect(calls()).toHaveLength(4);
      const partial = readReport(out);
      expect(partial.complete).toBe(false);
      expect(partial.answers).toHaveLength(3); // the 4th call never came back
      expect(partial.run.totalCostUsd).toBe(0.75);
      expect(partial.run.pendingCalls).toBe(3);
      // no half-written temp file is left beside the report
      expect(readdirSync(root).filter((f) => f.includes('.tmp-'))).toEqual([]);

      newCallLog();
      const resumed = run(['--control-skills', '0', '--max-budget-usd', '100', '--resume', out, '--out', out], {
        FAKE_CALL_LOG: callLog,
      });
      expect(resumed.status, resumed.stderr).toBe(0);
      expect(calls()).toHaveLength(3); // 6 planned - 3 answered
      const done = readReport(out);
      expect(done.complete).toBe(true);
      expect(done.answers).toHaveLength(6);
      expect(done.run.pendingCalls).toBe(0);
      expect(done.run.totalCostUsd).toBe(1.5); // 0.75 from the first run + 3 x 0.25
    });

    it('a run that dies again after a resume does not lose the answers it had not reached yet, and a third run finishes it', () => {
      useFixtures({
        alpha: [q('a1', '[[FAIL]] create an invoice', true), q('a2', 'Create an invoice', true), q('a3', 'I have a billing question', true)],
        beta: sixQuestions().beta,
      });
      const out = join(root, 'report.json');
      const args = ['--control-skills', '0', '--max-budget-usd', '100', '--out', out];
      // calls: a1 (fails), a2, a3, b1, then the 5th call (b2) kills the process
      run(args, { FAKE_CALL_LOG: callLog, FAKE_KILL_AT: '5' });
      expect(readReport(out).answers.map((a) => a.id)).toEqual(['a2', 'a3', 'b1']);

      // The resume asks a1 first (fails again, a report is written), then b2 kills it. a2, a3 and b1 were
      // answered before it started and must still be in the file.
      newCallLog();
      run([...args, '--resume', out], { FAKE_CALL_LOG: callLog, FAKE_KILL_AT: '2' });
      const second = readReport(out);
      expect(second.complete).toBe(false);
      expect(second.answers.map((a) => a.id)).toEqual(['a2', 'a3', 'b1']);

      newCallLog();
      const third = run([...args, '--resume', out], { FAKE_CALL_LOG: callLog });
      expect(third.status, third.stderr).toBe(0);
      expect(calls().map((c) => c.slice(0, 9))).toEqual(['[[FAIL]] ', 'Ship a re', 'Bake some']); // a1, b2, b3
      const last = readReport(out);
      expect(last.answers.map((a) => a.id)).toEqual(['a2', 'a3', 'b1', 'b2', 'b3']);
      expect(last.complete).toBe(true);
    });
  });

  describe('--max-consecutive-errors', () => {
    const failing = (n) => Array.from({ length: n }, (_, i) => q(`f${i + 1}`, `[[FAIL]] create an invoice ${i}`, true));

    it('npm run eval:trigger stops after k errors in a row, saves progress, exits 3, and a resume asks the errored questions again', () => {
      useFixtures({ alpha: [q('a1', 'Create an invoice', true), ...failing(5), q('a9', 'I have a billing question', true)] });
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '0', '--max-budget-usd', '100', '--max-consecutive-errors', '3', '--out', out], {
        FAKE_CALL_LOG: callLog,
      });
      expect(r.status).toBe(3);
      expect(r.stderr).toContain('3 call errors in a row');
      expect(calls()).toHaveLength(4); // a1, then f1 f2 f3: nothing after the third error
      const report = readReport(out);
      expect(report.complete).toBe(false);
      expect(report.run.stoppedBy).toBe('consecutive-errors');
      expect(report.answers.map((a) => a.id)).toEqual(['a1']); // errored questions are not answers
      expect(report.failures.filter((f) => f.kind === 'undeterminable').map((f) => f.id)).toEqual(['f1', 'f2', 'f3']);

      newCallLog();
      const again = run(['--control-skills', '0', '--max-budget-usd', '100', '--max-consecutive-errors', '100', '--resume', out, '--out', out], {
        FAKE_CALL_LOG: callLog,
      });
      expect(again.status, again.stderr).toBe(0);
      expect(calls()).toHaveLength(6); // f1..f5 asked again, plus a9; a1 is not asked again
      expect(calls()[0]).toContain('[[FAIL]] create an invoice 0');
      expect(readReport(out).complete).toBe(true);
    });

    it('a call that works resets the count: two errors, an answer, two errors do not stop a run with k = 3', () => {
      useFixtures({
        alpha: [...failing(2), q('a1', 'Create an invoice', true), ...failing(2).map((f) => ({ ...f, id: `${f.id}x` }))],
      });
      const r = run(['--control-skills', '0', '--max-budget-usd', '100', '--max-consecutive-errors', '3'], { FAKE_CALL_LOG: callLog });
      expect(r.status, r.stderr).toBe(0);
      expect(calls()).toHaveLength(5);
    });

    it('running out of budget is not a call error: the unasked questions never trip the stop', () => {
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '0', '--max-budget-usd', '0.5', '--max-consecutive-errors', '1', '--out', out], {
        FAKE_CALL_LOG: callLog,
      });
      expect(r.status, r.stderr).toBe(0);
      const report = readReport(out);
      expect(report.run.budgetExhausted).toBe(true);
      expect(report.failures.filter((f) => f.reason === 'budget-exhausted').length).toBeGreaterThan(1);
      expect(report.run.stoppedBy).toBeNull();
    });
  });

  describe('spending is counted across resumes', () => {
    it('--max-budget-usd is the total of all runs: a resume with the same cap starts no call that the cap cannot pay for', () => {
      useFixtures({ beta: sixQuestions().beta.concat([q('b4', 'Release notes', false), q('b5', 'Deploy on friday', true), q('b6', 'Bake a cake', false)]) });
      const out = join(root, 'report.json');
      const args = ['--control-skills', '0', '--out', out];
      const first = run([...args, '--max-budget-usd', '1'], { FAKE_COST: '0.4', FAKE_CALL_LOG: callLog });
      expect(first.status, first.stderr).toBe(0);
      expect(calls()).toHaveLength(2); // 0.8 spent, 0.2 left < the 0.4 a call has cost
      expect(readReport(out).run.totalCostUsd).toBe(0.8);

      newCallLog();
      const second = run([...args, '--max-budget-usd', '1', '--resume', out], { FAKE_COST: '0.4', FAKE_CALL_LOG: callLog });
      expect(second.status, second.stderr).toBe(0);
      expect(calls()).toHaveLength(0); // the cap is already used up: the call that would have taken it to 1.2 is not made
      const report = readReport(out);
      expect(report.run.totalCostUsd).toBe(0.8);
      expect(report.run.budgetExhausted).toBe(true);

      newCallLog();
      const third = run([...args, '--max-budget-usd', '1.7', '--resume', out], { FAKE_COST: '0.4', FAKE_CALL_LOG: callLog });
      expect(third.status, third.stderr).toBe(0);
      expect(calls()).toHaveLength(2); // 0.8 + 0.4 + 0.4 = 1.6, then 0.1 left cannot pay for 0.4
      expect(readReport(out).run.totalCostUsd).toBeCloseTo(1.6, 10);
      expect(readReport(out).run.pendingCalls).toBe(2);
    });
  });

  describe('--repeats', () => {
    const flipFixtures = () => ({
      alpha: [q('a1', 'Create an invoice [[FLIP]]', true), q('a2', 'I have a billing question', true), q('a5', 'What is the weather', false)],
    });

    it('npm run eval:trigger --repeats 2 asks each question twice, tags answers with rep, and counts the questions whose answers differed between the two', () => {
      useFixtures(flipFixtures());
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '0', '--max-budget-usd', '100', '--repeats', '2', '--out', out], { FAKE_CALL_LOG: callLog });
      expect(r.status, r.stderr).toBe(0);
      expect(calls()).toHaveLength(6);
      const report = readReport(out);
      expect(report.repeats).toBe(2);
      expect(report.answers.map(keyOf).sort()).toEqual(
        ['main:a1:0', 'main:a1:1', 'main:a2:0', 'main:a2:1', 'main:a5:0', 'main:a5:1'],
      );
      const a1 = report.answers.filter((a) => a.id === 'a1');
      expect(a1.find((a) => a.rep === 0).selected).toEqual(['alpha']);
      expect(a1.find((a) => a.rep === 1).selected).toEqual([]); // the fake changed its mind
      expect(report.armSummary.main).toMatchObject({
        planned: 6, determined: 6, questionsWithRepeats: 3, inconsistentQuestions: 1, inconsistentIds: ['a1'],
      });
      // each (question, rep) is a separate observation: a1 hit once of two, a2 twice of two
      expect(skillRow(report, 'alpha').recall).toEqual({ hits: 3, denominator: 4, rate: 0.75 });
      expect(r.stdout).toContain('main: 1 of 3 questions');
    });

    it('a resume is keyed by rep: after a death in the second pass it asks only the calls of the second pass that are missing', () => {
      useFixtures(flipFixtures());
      const out = join(root, 'report.json');
      const args = ['--control-skills', '0', '--max-budget-usd', '100', '--repeats', '2', '--out', out];
      run(args, { FAKE_CALL_LOG: callLog, FAKE_KILL_AT: '5' }); // pass 0 = calls 1-3, pass 1 = calls 4-6
      expect(readReport(out).answers.map(keyOf)).toEqual(['main:a1:0', 'main:a2:0', 'main:a5:0', 'main:a1:1']);
      newCallLog();
      const r = run([...args, '--resume', out], { FAKE_CALL_LOG: callLog });
      expect(r.status, r.stderr).toBe(0);
      expect(calls().map((c) => c.slice(0, 9))).toEqual(['I have a ', 'What is t']); // a2 and a5, second pass only
      expect(readReport(out).answers).toHaveLength(6);
    });

    it('a report written before rep, arms, repeats and the skills digest existed is read as rep 0 / main+control / 1 repeat', () => {
      const first = join(root, 'first.json');
      const r1 = run(['--control-skills', '0', '--max-budget-usd', '100', '--out', first]);
      expect(r1.status, r1.stderr).toBe(0);
      const old = readReport(first);
      for (const a of old.answers) delete a.rep;
      delete old.arms;
      delete old.repeats;
      delete old.descriptionSource.digest;
      writeFileSync(first, JSON.stringify(old));
      const r2 = run(['--control-skills', '0', '--max-budget-usd', '100', '--resume', first], { FAKE_CALL_LOG: callLog });
      expect(r2.status, r2.stderr).toBe(0);
      expect(calls().map((c) => c.slice(0, 9)).sort()).toEqual(['[[FAIL]] ', '[[GARBAGE'].sort()); // only the two errored
    });
  });

  describe('--resume refuses a report it cannot continue', () => {
    it('npm run eval:trigger --resume exits 2 and calls nothing when the questions, the skill descriptions, the arms or the repeats differ, and says which', () => {
      const first = join(root, 'first.json');
      const base = ['--control-skills', '0', '--max-budget-usd', '100'];
      expect(run([...base, '--out', first]).status).toBe(0);
      const refused = (extra, pattern) => {
        newCallLog();
        const r = run([...base, '--resume', first, ...extra], { FAKE_CALL_LOG: callLog });
        expect(r.status, r.stderr).toBe(2);
        expect(r.stderr).toMatch(pattern);
        expect(calls()).toHaveLength(0);
      };

      // a changed question (the files differ, the descriptions do not)
      writeFixtures({ ...FIXTURES, beta: [q('b1', 'Deploy the whole app', true), ...FIXTURES.beta.slice(1)] });
      refused([], /differs in the questions \(fixtures digest\)/);
      writeFixtures();

      // an uncommitted description edit (no git commit involved: the skills dir is a plain temp dir)
      writeFileSync(
        join(skillsDir, 'gamma', 'SKILL.md'),
        '---\nname: gamma\ndescription: |\n  [UDS] Draw zebras and okapis.\n  Use when: asked about zebras.\n  Keywords: zebra\n---\n',
      );
      refused([], /differs in the skill descriptions \(skills digest\)/);
      writeSkills();

      refused(['--arms', 'main,masked'], /differs in arms: the report has main,control, this run has main,masked/);
      refused(['--repeats', '2'], /differs in repeats: the report has 1, this run has 2/);

      // sanity: with nothing changed the same resume is accepted
      newCallLog();
      expect(run([...base, '--resume', first], { FAKE_CALL_LOG: callLog }).status).toBe(0);
    });
  });

  describe('--arms and --control-questions', () => {
    it('--arms main asks no control question; --arms masked asks only the masked arm; the default stays main + control', () => {
      const out = join(root, 'report.json');
      const mainOnly = run(['--control-skills', '3', '--max-budget-usd', '100', '--arms', 'main', '--out', out], { FAKE_CALL_LOG: callLog });
      expect(mainOnly.status, mainOnly.stderr).toBe(0);
      expect(calls()).toHaveLength(11);
      expect(readReport(out).arms).toEqual(['main']);
      expect(skillRow(readReport(out), 'alpha').control).toBeNull();
      expect(readReport(out).paired).toEqual({});

      newCallLog();
      const maskedOnly = run(['--control-skills', '3', '--max-budget-usd', '100', '--arms', 'masked', '--out', out], { FAKE_CALL_LOG: callLog });
      expect(maskedOnly.status, maskedOnly.stderr).toBe(0);
      expect(calls()).toHaveLength(11);
      expect(new Set(readReport(out).answers.map((a) => a.arm))).toEqual(new Set(['masked']));

      newCallLog();
      expect(run(['--control-skills', '3', '--max-budget-usd', '100'], { FAKE_CALL_LOG: callLog }).status).toBe(0);
      expect(calls()).toHaveLength(17); // unchanged: 11 + 6 should-trigger control questions
    });

    it('--control-questions all also asks the should-not-trigger questions of the sampled skills and reports the control false-trigger rate', () => {
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '3', '--max-budget-usd', '100', '--control-questions', 'all', '--out', out], { FAKE_CALL_LOG: callLog });
      expect(r.status, r.stderr).toBe(0);
      expect(calls()).toHaveLength(21); // 11 + all 7 alpha + all 3 beta questions
      const report = readReport(out);
      expect(skillRow(report, 'alpha').control.falseTrigger).toEqual({ hits: 0, denominator: 2, rate: 0 }); // a7 is garbage
      expect(skillRow(report, 'beta').control.falseTrigger).toEqual({ hits: 0, denominator: 1, rate: 0 });
      // default: no should-not question reaches the control arm
      const dflt = run(['--control-skills', '3', '--max-budget-usd', '100', '--out', out]);
      expect(dflt.status, dflt.stderr).toBe(0);
      expect(skillRow(readReport(out), 'alpha').control.falseTrigger.denominator).toBe(0);
    });

    it('a bad --arms, --control-questions, --repeats or --max-consecutive-errors is a usage error and calls nothing', () => {
      for (const bad of [
        ['--arms', 'main,bogus'], ['--arms', ''], ['--arms', 'main,main'],
        ['--control-questions', 'maybe'], ['--repeats', '0'], ['--repeats', '1.5'], ['--max-consecutive-errors', '0'],
      ]) {
        const r = run(['--max-budget-usd', '100', ...bad], { FAKE_CALL_LOG: callLog });
        expect(r.status, bad.join(' ')).toBe(2);
        expect(existsSync(callLog)).toBe(false);
      }
    });
  });

  describe('the masked arm', () => {
    const promptsAndSchemas = (argvLog) =>
      readFileSync(argvLog, 'utf8').split('\n').filter(Boolean).map((l) => {
        const { argv } = JSON.parse(l);
        return { prompt: argv[argv.indexOf('--system-prompt') + 1], schema: argv[argv.indexOf('--json-schema') + 1] };
      });

    it('npm run eval:trigger --arms masked sends codes instead of names, also inside "/<name>" references, and scores the answers under the real names', () => {
      const argvLog = join(root, 'argv.log');
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '0', '--max-budget-usd', '100', '--arms', 'masked', '--out', out], { FAKE_ARGV_LOG: argvLog });
      expect(r.status, r.stderr).toBe(0);
      const sent = promptsAndSchemas(argvLog);
      expect(sent.length).toBeGreaterThan(0);
      for (const { prompt, schema } of sent) {
        for (const name of ['alpha', 'beta', 'gamma']) {
          expect(prompt).not.toContain(`name="${name}"`);
          // a slash-led complete name (the decoys `/betamax` and `docs/beta` are allowed to stay)
          expect(prompt.replace('docs/beta', 'docs')).not.toMatch(new RegExp(`/${name}(?![A-Za-z0-9_-])`));
          expect(schema).not.toContain(name);
        }
        // Codes follow the order of sha256(name), not the order of the names: alpha=01, gamma=02, beta=03
        // (hand-computed once: alpha 8ed3.., gamma be9d.., beta f44e..). Block order stays the main arm's.
        expect([...prompt.matchAll(/<skill name="([^"]+)">/g)].map((m) => m[1])).toEqual(['skill-01', 'skill-03', 'skill-02']);
        expect(JSON.parse(schema).properties.skills.items.enum).toEqual(['skill-01', 'skill-02', 'skill-03']);
        // alpha's "use /beta" became "use /skill-03"; plain words, a path and a longer name are left alone
        expect(prompt).toContain('use /skill-03 for those');
        expect(prompt).toContain('The plain word beta, docs/beta and /betamax are not skill references.');
      }
      // The fake answers with the codes it was shown; the report holds the real names and scores them like main.
      const report = readReport(out);
      expect(report.answers.find((a) => a.id === 'a1').selected).toEqual(['alpha']);
      expect(report.answers.find((a) => a.id === 'b1').selected).toEqual(['beta']);
      expect(skillRow(report, 'alpha').masked.recall).toEqual({ hits: 2, denominator: 3, rate: 2 / 3 });
      expect(skillRow(report, 'alpha').masked.falseTrigger).toEqual({ hits: 1, denominator: 2, rate: 0.5 });
      expect(skillRow(report, 'beta').masked.recall).toEqual({ hits: 2, denominator: 2, rate: 1 });
      expect(r.stdout).toContain('masked recall / false-trigger');
    });

    it('the main arm still shows the real names (so the check above is looking at something)', () => {
      const argvLog = join(root, 'argv.log');
      run(['--control-skills', '0', '--max-budget-usd', '100', '--arms', 'main'], { FAKE_ARGV_LOG: argvLog });
      const [{ prompt }] = promptsAndSchemas(argvLog);
      expect(prompt).toContain('name="alpha"');
      expect(prompt).toContain('use /beta for those');
    });
  });

  describe('paired comparison against main', () => {
    const pairedFixtures = (positives, negatives, extra = []) => ({
      alpha: [
        ...Array.from({ length: positives }, (_, i) => q(`p${i + 1}`, `Create an invoice number ${i + 1}`, true)),
        ...extra,
        ...Array.from({ length: negatives }, (_, i) => q(`n${i + 1}`, `Write a unit test for the invoice parser ${i + 1}`, false)),
      ],
    });

    it('npm run eval:trigger reports b, c, n and the exact two-sided sign-test p for each arm against main, for all pairs and for each kind of question', () => {
      // main (keywords present): every positive right, every negative that mentions "invoice" wrong.
      // control (alpha keywords removed): every positive wrong, every negative right. masked behaves like main.
      useFixtures({ alpha: [...pairedFixtures(6, 2, [q('p7', '[[FAIL-STRIPPED]] create an invoice', true)]).alpha, q('n3', 'What is the weather', false)] });
      const out = join(root, 'report.json');
      const r = run(
        ['--control-skills', '1', '--control-questions', 'all', '--arms', 'main,control,masked', '--max-budget-usd', '100', '--out', out],
      );
      expect(r.status, r.stderr).toBe(0);
      const { paired } = readReport(out);
      // should-trigger: 6 pairs (p7 failed on the control side and is not a pair); main right, control wrong in all 6
      expect(paired.control.shouldTrigger).toEqual({ pairs: 6, bothCorrect: 0, bothWrong: 0, b: 6, c: 0, n: 6, p: 0.03125 }); // 2 x (1/2)^6
      // should-not-trigger: n1, n2 main wrong and control right (c = 2); n3 both right
      expect(paired.control.shouldNotTrigger).toEqual({ pairs: 3, bothCorrect: 1, bothWrong: 0, b: 0, c: 2, n: 2, p: 0.5 }); // 2 x 1/4
      // all: b 6, c 2, n 8, p = 2 x (1 + 8 + 28) / 256 = 74/256
      expect(paired.control.all).toEqual({ pairs: 9, bothCorrect: 1, bothWrong: 0, b: 6, c: 2, n: 8, p: 0.2890625 });
      // masked answers exactly like main here: 10 pairs, nobody differs, nothing to test
      expect(paired.masked.all).toEqual({ pairs: 10, bothCorrect: 8, bothWrong: 2, b: 0, c: 0, n: 0, p: null });
      expect(r.stdout).toContain('control | all | pairs 9 | b 6 | c 2 | n 8 | p 0.2890625');
      expect(r.stdout).toContain('control | should-trigger | pairs 6 | b 6 | c 0 | n 6 | p 0.03125');
      expect(r.stdout).toContain('masked | all | pairs 10 | b 0 | c 0 | n 0 | p n/a');
    });

    it('a result that goes both ways is not mistaken for one that goes one way: b = 5, c = 1 gives p = 2 x (1 + 6) / 64', () => {
      useFixtures(pairedFixtures(5, 1));
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '1', '--control-questions', 'all', '--max-budget-usd', '100', '--out', out]);
      expect(r.status, r.stderr).toBe(0);
      expect(readReport(out).paired.control.all).toMatchObject({ b: 5, c: 1, n: 6, p: 0.21875 });
    });

    it('without the main arm there is nothing to pair against', () => {
      const out = join(root, 'report.json');
      const r = run(['--control-skills', '3', '--arms', 'control,masked', '--max-budget-usd', '100', '--out', out]);
      expect(r.status, r.stderr).toBe(0);
      expect(readReport(out).paired).toEqual({});
    });
  });
});
