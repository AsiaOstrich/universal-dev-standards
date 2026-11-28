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
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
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
console.log(JSON.stringify({ type: 'result', is_error: false, total_cost_usd: Number(process.env.FAKE_COST ?? 0.25), structured_output: { skills: selected } }));
`;

const SKILLS = {
  alpha: [
    '[UDS] Handle billing documents.',
    'Use when: creating invoices or answering billing questions.',
    'Not for: deployments.',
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
