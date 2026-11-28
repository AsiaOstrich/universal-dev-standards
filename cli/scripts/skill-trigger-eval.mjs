#!/usr/bin/env node

/**
 * Skill trigger evaluation (DEC-132 L1, XSPEC-378 R3)
 *
 * Measures, per skill, whether a model PICKS the skill from its description
 * when it should (recall) and whether it picks it when it should not
 * (false-trigger rate). The two are reported separately and are never merged
 * into one pass count. This measures selectability among descriptions, NOT
 * whether a skill is effective (DEC-114 D1), and it is a simulated selector,
 * not Claude Code's real skill selection (DEC-132 D2, layer A).
 *
 * How it works
 *   - Questions come from labelled fixtures, one file per skill
 *     (`cli/tests/fixtures/trigger-eval/<skill>.json`, see the README there).
 *   - All questions form one shared bank. Each question costs ONE call to a
 *     headless `claude --print`; the answer is a list of skill names, scored for
 *     the skill the question belongs to.
 *   - A call that errors, times out, or answers unparseable/unknown JSON is
 *     "undeterminable": it is listed, and it enters NO denominator. A skill with
 *     an empty denominator prints "cannot judge", never 100%.
 *   - Control arm: for a sample of skills the `Use when:` and `Keywords:` lines
 *     are removed from THAT skill's description (only its own), and its
 *     should-trigger questions are asked again. Recall that does not drop marks
 *     the skill "no discrimination": the gauge could not tell the wording
 *     mattered. Only should-trigger questions are re-asked (recall is all the
 *     arm needs; DEC-132 H2), which keeps the arm cheap.
 *
 * Cost safety (DEC-132 D3)
 *   - The default is a DRY RUN: counts questions and calls and estimates input
 *     tokens; it never starts a model process. `--run` is required to call the
 *     model, and `--run` also requires `--model` and `--max-budget-usd`.
 *   - There is NO default model: the model is whatever you name. No dollar
 *     estimate is printed unless you give the prices.
 *   - Cumulative `total_cost_usd` is summed into the report. When the budget
 *     left is below the largest call seen so far (or --min-call-usd before the
 *     first), remaining questions are recorded as undeterminable (budget); a
 *     call is never started with a budget it cannot pay for (754A).
 *   - Each call runs in an empty temporary directory with no MCP server
 *     (--strict-mcp-config), so neither a project instruction file nor a
 *     connector's tool list is sent with it (754A: they were most of the cost).
 *   - Tests and development MUST use a fake executor (`--claude-bin <file.mjs>`
 *     or env UDS_TRIGGER_EVAL_CLAUDE_BIN); a `.js/.mjs/.cjs` bin is run with
 *     the current node, so a fake needs no shell or exec bit.
 *
 * How to run for real (needs the user's agreement on model cost, DEC-132 D3)
 *   npm run eval:trigger -- --run --model <model> --max-budget-usd <usd> \
 *       --out trigger-eval-report.json
 *   Calls = questions + should-trigger questions of the control sample
 *   (default 10 skills). 56 skills x 8 questions = 448 + about 40 = ~490 calls.
 *   Run the dry run first to see the real count for the current fixtures.
 *   [UNVERIFIED] The shape of `claude --output-format json` output (where the
 *   structured answer sits) was read from `claude --help` only, never from a
 *   real call; the parser accepts `structured_output`, a JSON string in
 *   `result`, or a bare `{"skills": [...]}` and marks anything else
 *   undeterminable. Check the first real report's "undeterminable" count.
 *
 * Exit codes: 0 report produced (misses are NOT failures; there is no gate yet,
 * DEC-132 D1 item 6); 2 usage error, invalid fixtures, or internal error.
 */

import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import {
  REPORT_DISCLAIMER,
  loadFixtures,
  loadSkills,
  stripTriggerLines,
} from './lib/skill-trigger-eval-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI_ROOT = join(__dirname, '..');
const REPO_ROOT = join(CLI_ROOT, '..');
const DEFAULT_SKILLS_DIR = join(REPO_ROOT, 'skills');
const DEFAULT_FIXTURES_DIR = join(CLI_ROOT, 'tests', 'fixtures', 'trigger-eval');

const HELP = `Usage: npm run eval:trigger -- [options]

Dry run (default): prints question/call counts and an input-token estimate. No model call.

  --run                     Really call the model (costs money). Requires --model and --max-budget-usd.
  --model <model>           Model to evaluate with. No default: name the one you mean.
  --max-budget-usd <usd>    Total spending cap for the whole run (also passed to each call).
  --out <file>              Write the JSON report here (stdout always gets the readable table).
  --skills-dir <dir>        Default: <repo>/skills
  --fixtures-dir <dir>      Default: cli/tests/fixtures/trigger-eval
  --control-skills <n>      Skills in the stripped-description control arm (default 10, 0 = off).
  --timeout-ms <ms>         Per-call timeout (default 60000). A timeout is "undeterminable".
  --delay-ms <ms>           Pause between calls (default 0).
  --claude-bin <path>       Executable to run instead of \`claude\` (env: UDS_TRIGGER_EVAL_CLAUDE_BIN).
  --resume <report.json>    Reuse the determined answers of an earlier --out report (same model); ask only the rest.
  --min-call-usd <usd>      Stop asking when the budget left is below this or the largest call so far (default 0.05).
  --price-in-per-mtok <usd> With --price-out-per-mtok: dry run also prints a dollar estimate.
  --price-out-per-mtok <usd>
  --help                    This text.
`;

const ANSWER_SCHEMA_FOR = (names) => ({
  type: 'object',
  properties: { skills: { type: 'array', items: { type: 'string', enum: names } } },
  required: ['skills'],
  additionalProperties: false,
});

/** The selector's system prompt: every skill's name and description, nothing else. */
export function buildSystemPrompt(skills, overrides = new Map()) {
  const blocks = skills.map((s) => {
    const d = overrides.has(s.key) ? overrides.get(s.key) : s.description;
    return `<skill name="${s.key}">\n${d}\n</skill>`;
  });
  return [
    'You are a skill selector. Below is the list of available skills, each with a name and a description.',
    "Given the user's message, choose which skills (zero or more) the assistant should invoke.",
    'Decide only from the descriptions. Select a skill only when the message clearly falls in its scope; ' +
      'select none when no skill clearly applies. Answer with JSON only: {"skills": [<skill names>]}.',
    '',
    ...blocks,
  ].join('\n');
}

/** Turn one `claude --output-format json` stdout into {skills, cost} or {error}. */
export function parseAnswer(stdout, knownNames) {
  let envelope;
  try {
    envelope = JSON.parse(stdout);
  } catch {
    return { error: 'unparseable-output' };
  }
  if (envelope === null || typeof envelope !== 'object') return { error: 'unparseable-output' };
  if (envelope.is_error === true) return { error: 'cli-reported-error' };
  let answer = envelope.structured_output;
  if (answer === undefined && typeof envelope.result === 'string') {
    try {
      answer = JSON.parse(envelope.result);
    } catch {
      return { error: 'unparseable-answer' };
    }
  }
  if (answer === undefined && Array.isArray(envelope.skills)) answer = envelope;
  if (!answer || !Array.isArray(answer.skills)) return { error: 'no-skills-field' };
  for (const n of answer.skills) {
    if (typeof n !== 'string' || !knownNames.has(n)) return { error: 'unknown-skill-name' };
  }
  const cost = typeof envelope.total_cost_usd === 'number' ? envelope.total_cost_usd : null;
  return { skills: [...new Set(answer.skills)], cost };
}

/** One model call. Never throws: every failure is returned as {error}. */
function callModel({ bin, model, systemPrompt, prompt, schema, budgetLeft, timeoutMs, cwd }) {
  const args = [
    '--print',
    '--output-format', 'json',
    '--json-schema', JSON.stringify(schema),
    '--tools', '',
    '--no-session-persistence',
    '--model', model,
    '--max-budget-usd', String(budgetLeft),
    '--system-prompt', systemPrompt,
    // 754A: no MCP server (a connector's tool list is sent on every call and was most of the cost)
    '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}',
  ];
  let command = bin;
  let commandArgs = args;
  if (/\.(mjs|cjs|js)$/i.test(bin)) {
    command = process.execPath;
    commandArgs = [bin, ...args];
  }
  const r = spawnSync(command, commandArgs, {
    input: prompt,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
    // .cmd/.bat shims on Windows cannot be spawned without a shell.
    shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(bin),
    env: process.env,
    // 754A: an empty directory, so no project instruction file (CLAUDE.md / AGENTS.md) is read into the call
    cwd,
  });
  if (r.error) {
    return { error: r.error.code === 'ETIMEDOUT' ? 'timeout' : `spawn-error:${r.error.code ?? r.error.message}` };
  }
  if (r.signal) return { error: `killed:${r.signal}` };
  if (r.status !== 0) return { error: `exit-${r.status}` };
  return { stdout: r.stdout };
}

const sleep = (ms) => {
  if (ms > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

function rate(hits, denominator) {
  return { hits, denominator, rate: denominator > 0 ? hits / denominator : null };
}

function pct(r) {
  return r.rate === null ? 'cannot judge' : `${(r.rate * 100).toFixed(0)}% (${r.hits}/${r.denominator})`;
}

/**
 * Score outcomes for one skill. An outcome is {question, selected: string[] | null, reason?}.
 * `selected === null` means undeterminable and it is counted in NO denominator.
 */
function scoreSkill(skill, outcomes) {
  let posHits = 0, posDen = 0, negHits = 0, negDen = 0, posUnd = 0, negUnd = 0;
  for (const { question, selected } of outcomes) {
    if (question.skill !== skill) continue;
    if (selected === null) {
      if (question.should_trigger) posUnd++; else negUnd++;
      continue;
    }
    const picked = selected.includes(skill) || question.acceptable.some((a) => selected.includes(a));
    if (question.should_trigger) {
      posDen++;
      if (picked) posHits++;
    } else {
      negDen++;
      if (selected.includes(skill)) negHits++;
    }
  }
  return {
    recall: rate(posHits, posDen),
    falseTrigger: rate(negHits, negDen),
    undeterminable: { shouldTrigger: posUnd, shouldNotTrigger: negUnd },
  };
}

/** Evenly spread, deterministic pick of `n` items from a sorted list. */
function spreadPick(list, n) {
  if (n >= list.length) return list.slice();
  const out = [];
  for (let i = 0; i < n; i++) out.push(list[Math.floor((i * list.length) / n)]);
  return out;
}

function gitHead(dir) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const r = spawnSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8', env });
  return !r.error && r.status === 0 ? r.stdout.trim() : null;
}

function digestFixtures(fixturesDir, files) {
  const h = createHash('sha256');
  for (const f of files) h.update(f).update('\0').update(readFileSync(join(fixturesDir, f)));
  return h.digest('hex').slice(0, 12);
}

/**
 * 754A: answers a previous --out report already holds, keyed "<arm>:<question id>". Only determined
 * answers are reused; undeterminable ones are asked again. The model must match: an answer from
 * another model is not this model's answer.
 */
function loadResume(file, { model }) {
  const prev = JSON.parse(readFileSync(file, 'utf8'));
  if (prev.model !== model) {
    const e = new Error(`--resume report was run with model ${JSON.stringify(prev.model)}, not ${JSON.stringify(model)}`);
    e.code = 'RESUME';
    throw e;
  }
  if (!Array.isArray(prev.answers)) {
    const e = new Error('--resume report has no "answers" (it was written before resume existed); rerun from scratch');
    e.code = 'RESUME';
    throw e;
  }
  const map = new Map();
  for (const a of prev.answers) if (Array.isArray(a.selected)) map.set(`${a.arm}:${a.id}`, a.selected);
  return map;
}

/**
 * Run the evaluation and return the report object. Exposed for reuse; the
 * entry point below wraps it with argument parsing and output.
 */
export function evaluate(opts) {
  const skills = loadSkills(opts.skillsDir);
  const { questions, errors, files } = loadFixtures(opts.fixturesDir, skills);
  if (errors.length > 0) {
    const e = new Error(`invalid fixtures:\n  ${errors.join('\n  ')}`);
    e.code = 'FIXTURES';
    throw e;
  }
  if (questions.length === 0) {
    const e = new Error(`no questions found in ${opts.fixturesDir}`);
    e.code = 'FIXTURES';
    throw e;
  }
  const names = skills.map((s) => s.key);
  const known = new Set(names);
  const schema = ANSWER_SCHEMA_FOR(names);
  const baseSystemPrompt = buildSystemPrompt(skills);

  // Control sample: skills that have trigger wording to strip and at least one should-trigger question.
  const eligible = skills.filter(
    (s) =>
      stripTriggerLines(s.description) !== s.description.trim() &&
      questions.some((q) => q.skill === s.key && q.should_trigger),
  );
  const sampled = opts.controlSkills > 0 ? spreadPick(eligible, opts.controlSkills) : [];
  const sampledKeys = new Set(sampled.map((s) => s.key));
  const controlQuestions = questions.filter((q) => sampledKeys.has(q.skill) && q.should_trigger);
  const callCount = questions.length + controlQuestions.length;

  const plan = {
    skills: skills.length,
    questions: questions.length,
    controlSkills: sampled.map((s) => s.key),
    controlQuestions: controlQuestions.length,
    calls: callCount,
    estimatedInputTokens: Math.round(
      (callCount * (baseSystemPrompt.length + 200) + questions.reduce((n, q) => n + q.prompt.length, 0)) / 3.6,
    ),
  };
  if (!opts.run) return { dryRun: true, plan };

  let spent = 0;
  let costReportedCalls = 0;
  let undeterminableCalls = 0;
  let budgetStopped = false;
  let maxCallCost = 0;
  let reusedCalls = 0;
  const failures = [];
  const answers = [];
  const previous = opts.resume ? loadResume(opts.resume, { model: opts.model }) : new Map();
  const callCwd = mkdtempSync(join(tmpdir(), 'uds-trigger-eval-cwd-'));

  const ask = (question, systemPrompt, arm) => {
    const prior = previous.get(`${arm}:${question.id}`);
    if (prior) {
      reusedCalls++;
      answers.push({ arm, id: question.id, skill: question.skill, selected: prior, reused: true });
      return { question, selected: prior };
    }
    // 754A: stop when what is left cannot pay for one more call (the largest call seen so far, or the
    // floor before any call has reported a cost). A call started with almost no budget only fails.
    const floor = Math.max(maxCallCost, opts.minCallUsd ?? 0.05);
    if (budgetStopped || opts.maxBudgetUsd - spent < floor) {
      budgetStopped = true;
      undeterminableCalls++;
      failures.push({ id: question.id, skill: question.skill, arm, kind: 'undeterminable', reason: 'budget-exhausted' });
      return { question, selected: null };
    }
    const res = callModel({
      bin: opts.claudeBin,
      model: opts.model,
      systemPrompt,
      prompt: question.prompt,
      schema,
      budgetLeft: Math.max(opts.maxBudgetUsd - spent, 0),
      timeoutMs: opts.timeoutMs,
      cwd: callCwd,
    });
    sleep(opts.delayMs);
    const parsed = res.error ? { error: res.error } : parseAnswer(res.stdout, known);
    if (parsed.error) {
      undeterminableCalls++;
      failures.push({ id: question.id, skill: question.skill, arm, kind: 'undeterminable', reason: parsed.error });
      return { question, selected: null };
    }
    if (parsed.cost !== null) {
      spent += parsed.cost;
      costReportedCalls++;
      maxCallCost = Math.max(maxCallCost, parsed.cost);
    }
    answers.push({ arm, id: question.id, skill: question.skill, selected: parsed.skills });
    return { question, selected: parsed.skills };
  };

  const mainOutcomes = questions.map((q) => ask(q, baseSystemPrompt, 'main'));
  const strippedPrompts = new Map();
  for (const s of sampled) {
    strippedPrompts.set(s.key, buildSystemPrompt(skills, new Map([[s.key, stripTriggerLines(s.description)]])));
  }
  const controlOutcomes = controlQuestions.map((q) => ask(q, strippedPrompts.get(q.skill), 'control'));
  rmSync(callCwd, { recursive: true, force: true });

  for (const { question, selected } of mainOutcomes) {
    if (selected === null) continue;
    const picked = selected.includes(question.skill) || question.acceptable.some((a) => selected.includes(a));
    if (question.should_trigger && !picked) {
      failures.push({ id: question.id, skill: question.skill, arm: 'main', kind: 'missed', selected });
    } else if (!question.should_trigger && selected.includes(question.skill)) {
      failures.push({ id: question.id, skill: question.skill, arm: 'main', kind: 'false-trigger', selected });
    }
  }

  const reportSkills = skills
    .filter((s) => questions.some((q) => q.skill === s.key))
    .map((s) => {
      const row = {
        skill: s.key,
        questions: {
          shouldTrigger: questions.filter((q) => q.skill === s.key && q.should_trigger).length,
          shouldNotTrigger: questions.filter((q) => q.skill === s.key && !q.should_trigger).length,
        },
        ...scoreSkill(s.key, mainOutcomes),
        control: null,
      };
      if (sampledKeys.has(s.key)) {
        const c = scoreSkill(s.key, controlOutcomes);
        let verdict = 'cannot-judge';
        if (row.recall.rate !== null && c.recall.rate !== null) {
          verdict = c.recall.rate < row.recall.rate ? 'discriminating' : 'no-discrimination';
        }
        row.control = { recall: c.recall, undeterminable: c.undeterminable.shouldTrigger, verdict };
      }
      return row;
    });

  const controlRows = reportSkills.filter((r) => r.control);
  return {
    dryRun: false,
    tool: 'skill-trigger-eval',
    disclaimer: REPORT_DISCLAIMER,
    model: opts.model,
    plan,
    fixtures: { files: files.length, questions: questions.length, digest: digestFixtures(opts.fixturesDir, files) },
    descriptionSource: { commit: gitHead(opts.skillsDir), dir: opts.skillsDir },
    run: {
      calls: callCount,
      undeterminableCalls,
      totalCostUsd: spent,
      costReportedCalls,
      budgetUsd: opts.maxBudgetUsd,
      budgetExhausted: budgetStopped,
      reusedCalls,
      resumedFrom: opts.resume ?? null,
    },
    answers,
    skills: reportSkills,
    controlSummary: {
      sampled: controlRows.length,
      discriminating: controlRows.filter((r) => r.control.verdict === 'discriminating').length,
      noDiscrimination: controlRows.filter((r) => r.control.verdict === 'no-discrimination').length,
      cannotJudge: controlRows.filter((r) => r.control.verdict === 'cannot-judge').length,
      eligible: eligible.length,
    },
    failures,
  };
}

export function formatReport(r) {
  const out = [];
  out.push(r.disclaimer, '');
  out.push(`model: ${r.model}   fixtures: ${r.fixtures.questions} questions (digest ${r.fixtures.digest})`);
  out.push(`descriptions from commit: ${r.descriptionSource.commit ?? 'unknown (not a git checkout)'}`);
  out.push(
    `calls: ${r.run.calls}   undeterminable: ${r.run.undeterminableCalls}   ` +
      `total_cost_usd: ${r.run.totalCostUsd} (reported on ${r.run.costReportedCalls} calls)   budget: ${r.run.budgetUsd}` +
      (r.run.budgetExhausted ? '   BUDGET EXHAUSTED' : ''),
  );
  out.push('', 'skill | recall | false-trigger | undeterminable (should/should-not) | control (stripped) recall -> verdict');
  for (const s of r.skills) {
    const c = s.control ? `${pct(s.control.recall)} -> ${s.control.verdict}` : '-';
    out.push(
      `${s.skill} | ${pct(s.recall)} | ${pct(s.falseTrigger)} | ` +
        `${s.undeterminable.shouldTrigger}/${s.undeterminable.shouldNotTrigger} | ${c}`,
    );
  }
  const cs = r.controlSummary;
  out.push(
    '',
    `control arm: ${cs.sampled} sampled of ${cs.eligible} eligible; discriminating ${cs.discriminating}, ` +
      `no discrimination ${cs.noDiscrimination}, cannot judge ${cs.cannotJudge}`,
  );
  if (r.failures.length > 0) {
    out.push('', 'failures:');
    for (const f of r.failures) {
      out.push(`  [${f.arm}] ${f.kind} ${f.skill}/${f.id}${f.reason ? ` (${f.reason})` : ''}${f.selected ? ` selected: ${f.selected.join(', ') || 'none'}` : ''}`);
    }
  }
  return out.join('\n');
}

function formatDryRun(plan, opts) {
  const lines = [
    'DRY RUN: no model was called. Add --run (with --model and --max-budget-usd) to spend money.',
    `skills: ${plan.skills}   questions: ${plan.questions}   control arm: ${plan.controlSkills.length} skills, ${plan.controlQuestions} questions`,
    `calls a real run would make: ${plan.calls}   estimated input tokens: ${plan.estimatedInputTokens}`,
  ];
  if (opts.priceIn !== null && opts.priceOut !== null) {
    const usd = (plan.estimatedInputTokens * opts.priceIn + plan.calls * 500 * opts.priceOut) / 1e6;
    lines.push(`estimated cost with the prices you gave (assumes 500 output tokens/call): about $${usd.toFixed(2)}`);
  } else {
    lines.push('no dollar estimate: pass --price-in-per-mtok and --price-out-per-mtok to get one (no price is built in).');
  }
  return lines.join('\n');
}

function main(argv) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        run: { type: 'boolean', default: false },
        model: { type: 'string' },
        'max-budget-usd': { type: 'string' },
        out: { type: 'string' },
        'skills-dir': { type: 'string' },
        'fixtures-dir': { type: 'string' },
        'control-skills': { type: 'string', default: '10' },
        'timeout-ms': { type: 'string', default: '60000' },
        'delay-ms': { type: 'string', default: '0' },
        'claude-bin': { type: 'string' },
        resume: { type: 'string' },
        'min-call-usd': { type: 'string', default: '0.05' },
        'price-in-per-mtok': { type: 'string' },
        'price-out-per-mtok': { type: 'string' },
        help: { type: 'boolean', default: false },
      },
      strict: true,
    }));
  } catch (e) {
    console.error(`${e.message}\n\n${HELP}`);
    return 2;
  }
  if (values.help) {
    console.log(HELP);
    return 0;
  }

  const num = (name, v, { min = 0, allowEmpty = false } = {}) => {
    if (v === undefined && allowEmpty) return null;
    const n = Number(v);
    if (v === undefined || v === '' || !Number.isFinite(n) || n < min) {
      throw new Error(`--${name} must be a number >= ${min} (got ${JSON.stringify(v)})`);
    }
    return n;
  };

  try {
    const opts = {
      run: values.run,
      model: values.model,
      maxBudgetUsd: values['max-budget-usd'] === undefined ? null : num('max-budget-usd', values['max-budget-usd'], { min: 0 }),
      skillsDir: resolve(values['skills-dir'] ?? DEFAULT_SKILLS_DIR),
      fixturesDir: resolve(values['fixtures-dir'] ?? DEFAULT_FIXTURES_DIR),
      controlSkills: num('control-skills', values['control-skills']),
      timeoutMs: num('timeout-ms', values['timeout-ms'], { min: 1 }),
      delayMs: num('delay-ms', values['delay-ms']),
      claudeBin: values['claude-bin'] ?? process.env.UDS_TRIGGER_EVAL_CLAUDE_BIN ?? 'claude',
      resume: values.resume ? resolve(values.resume) : undefined,
      minCallUsd: num('min-call-usd', values['min-call-usd']),
      priceIn: num('price-in-per-mtok', values['price-in-per-mtok'], { allowEmpty: true }),
      priceOut: num('price-out-per-mtok', values['price-out-per-mtok'], { allowEmpty: true }),
    };

    if (opts.run) {
      if (!opts.model) {
        console.error(
          'error: --model is required with --run. There is no default model: name the model you mean to evaluate.',
        );
        return 2;
      }
      if (!(opts.maxBudgetUsd > 0)) {
        console.error('error: --max-budget-usd <usd> (greater than 0) is required with --run: a spending cap is not optional.');
        return 2;
      }
    }

    const result = evaluate(opts);
    if (result.dryRun) {
      console.log(formatDryRun(result.plan, opts));
      return 0;
    }
    if (values.out) writeFileSync(resolve(values.out), `${JSON.stringify(result, null, 2)}\n`);
    console.log(formatReport(result));
    return 0;
  } catch (e) {
    console.error(`error: ${e.message}`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
