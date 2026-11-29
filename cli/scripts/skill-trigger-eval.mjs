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
 *   - Arms (`--arms`, default `main,control`):
 *       main     every question, the descriptions as they are.
 *       control  for a sample of skills the `Use when:` and `Keywords:` lines are removed from THAT
 *                skill's description (only its own) and its should-trigger questions are asked again
 *                (`--control-questions all` also asks its should-not-trigger ones). Recall that does
 *                not drop marks the skill "no discrimination": the gauge could not tell the wording
 *                mattered.
 *       masked   every question, with every skill NAME replaced by a code `skill-01`..`skill-NN`
 *                (also `/<name>` references inside descriptions). The model's code answers are mapped
 *                back to real names before scoring. It measures how much the name itself carries.
 *   - `--repeats <n>` asks every (arm, question) n times; answers carry `rep` (0-based).
 *   - The report has a `paired` section: for each arm other than main, questions are paired with
 *     main by (question, rep); b = main right and the arm wrong, c = main wrong and the arm right,
 *     with a two-sided exact sign test (binomial, p = 0.5). A pair where either side is
 *     undeterminable is not counted. Reported for all pairs, and for the should-trigger and
 *     should-not-trigger questions separately.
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
 *     The cost of a call that was running when the process died is not known and is not counted.
 *   - Each call runs in an empty temporary directory with no MCP server
 *     (--strict-mcp-config), so neither a project instruction file nor a
 *     connector's tool list is sent with it (754A: they were most of the cost).
 *   - Tests and development MUST use a fake executor (`--claude-bin <file.mjs>`
 *     or env UDS_TRIGGER_EVAL_CLAUDE_BIN); a `.js/.mjs/.cjs` bin is run with
 *     the current node, so a fake needs no shell or exec bit.
 *
 * Long runs that must survive a dead laptop (DEC-132, decision 755A)
 *   - With `--out`, the report is rewritten after EVERY call (temp file in the same directory, then
 *     rename: a reader never sees half a file). It has `complete: false` until the run reaches its end.
 *     `complete: true` means the loop ran through every planned call; it does NOT mean every call was
 *     answered (budget exhaustion and errors leave answers missing): read `run.pendingCalls`.
 *   - `--resume <report> --out <report>` asks only what has no answer. The spending cap is for ALL
 *     runs together: the cost already in the report counts. A resume is refused (exit 2) when the
 *     model, the questions (fixtures digest), the skill descriptions (digest of every key and
 *     description, not the git commit: a worktree can hold uncommitted edits), the arms or the
 *     repeats differ. A report written before a field existed is judged on the fields it has.
 *   - `--max-consecutive-errors <k>` (default 5): k call errors in a row (timeout, non-zero exit,
 *     unparseable; running out of budget does not count) stop the run, progress is saved, exit 3.
 *     An errored question is never saved as an answer, so a resume asks it again.
 *
 * How to run for real (needs the user's agreement on model cost, DEC-132 D3)
 *   npm run eval:trigger -- --run --model <model> --max-budget-usd <usd> \
 *       --out trigger-eval-report.json
 *   Calls = per arm, its questions x repeats. Run the dry run first to see the real count.
 *   [UNVERIFIED] The shape of `claude --output-format json` output (where the
 *   structured answer sits) was read from `claude --help` only, never from a
 *   real call; the parser accepts `structured_output`, a JSON string in
 *   `result`, or a bare `{"skills": [...]}` and marks anything else
 *   undeterminable. Check the first real report's "undeterminable" count.
 *
 * Exit codes: 0 report produced (misses are NOT failures; there is no gate yet,
 * DEC-132 D1 item 6); 2 usage error, invalid fixtures, a refused --resume, or internal error;
 * 3 stopped early by --max-consecutive-errors (progress saved; resume to continue).
 */

import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import {
  REPORT_DISCLAIMER,
  digestSkills,
  loadFixtures,
  loadSkills,
  maskSkills,
  signTestP,
  stripTriggerLines,
} from './lib/skill-trigger-eval-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI_ROOT = join(__dirname, '..');
const REPO_ROOT = join(CLI_ROOT, '..');
const DEFAULT_SKILLS_DIR = join(REPO_ROOT, 'skills');
const DEFAULT_FIXTURES_DIR = join(CLI_ROOT, 'tests', 'fixtures', 'trigger-eval');

/** The arms, in the order they are asked and reported. */
export const ALL_ARMS = ['main', 'control', 'masked'];
const DEFAULT_ARMS = ['main', 'control'];
/** The arms of a report written before `arms` was recorded. */
const LEGACY_ARMS = DEFAULT_ARMS;

const HELP = `Usage: npm run eval:trigger -- [options]

Dry run (default): prints question/call counts and an input-token estimate. No model call.

  --run                     Really call the model (costs money). Requires --model and --max-budget-usd.
  --model <model>           Model to evaluate with. No default: name the one you mean.
  --max-budget-usd <usd>    Total spending cap for the whole run, all resumes together (also passed to each call).
  --out <file>              Write the JSON report here after EVERY call (atomic) and at the end;
                            stdout always gets the readable table.
  --skills-dir <dir>        Default: <repo>/skills
  --fixtures-dir <dir>      Default: cli/tests/fixtures/trigger-eval
  --arms <list>             Comma list of: main, control, masked (default main,control).
                            masked = every skill name replaced by skill-01..skill-NN.
  --repeats <n>             Ask every (arm, question) n times (default 1).
  --control-skills <n>      Skills in the stripped-description control arm (default 10, 0 = off).
  --control-questions <m>   should (default): the control arm asks only should-trigger questions;
                            all: it also asks the should-not-trigger ones of the sampled skills.
  --timeout-ms <ms>         Per-call timeout (default 60000). A timeout is "undeterminable".
  --delay-ms <ms>           Pause between calls (default 0).
  --max-consecutive-errors <k>
                            Stop after k call errors in a row (default 5): progress is saved, exit code 3.
  --claude-bin <path>       Executable to run instead of \`claude\` (env: UDS_TRIGGER_EVAL_CLAUDE_BIN).
  --resume <report.json>    Reuse the determined answers of an earlier --out report; ask only the rest.
                            Refused (exit 2) if model, questions, skill descriptions, arms or repeats differ.
  --min-call-usd <usd>      Stop asking when the budget left is below this or the largest call so far (default 0.05).
  --price-in-per-mtok <usd> With --price-out-per-mtok: dry run also prints a dollar estimate.
  --price-out-per-mtok <usd>
  --help                    This text.

Exit codes: 0 report produced; 2 usage error / invalid fixtures / refused --resume; 3 stopped by --max-consecutive-errors.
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

/** Is this selection a right answer to the question? (should: the skill or an acceptable one; should not: not the skill) */
function isCorrect(question, selected) {
  if (question.should_trigger) {
    return selected.includes(question.skill) || question.acceptable.some((a) => selected.includes(a));
  }
  return !selected.includes(question.skill);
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
    if (question.should_trigger) {
      posDen++;
      if (isCorrect(question, selected)) posHits++;
    } else {
      negDen++;
      if (!isCorrect(question, selected)) negHits++;
    }
  }
  return {
    recall: rate(posHits, posDen),
    falseTrigger: rate(negHits, negDen),
    undeterminable: { shouldTrigger: posUnd, shouldNotTrigger: negUnd },
  };
}

/** Pairs (question, rep) that main and `arm` both answered; b = main right and arm wrong, c = the reverse. */
function pairedAgainstMain(mainOutcomes, armOutcomes) {
  const mainBy = new Map(mainOutcomes.map((o) => [`${o.question.id}:${o.rep}`, o]));
  const empty = () => ({ pairs: 0, bothCorrect: 0, bothWrong: 0, b: 0, c: 0 });
  const sets = { all: empty(), shouldTrigger: empty(), shouldNotTrigger: empty() };
  for (const o of armOutcomes) {
    const m = mainBy.get(`${o.question.id}:${o.rep}`);
    if (!m || m.selected === null || o.selected === null) continue;
    const mainRight = isCorrect(o.question, m.selected);
    const armRight = isCorrect(o.question, o.selected);
    for (const set of [sets.all, o.question.should_trigger ? sets.shouldTrigger : sets.shouldNotTrigger]) {
      set.pairs++;
      if (mainRight && armRight) set.bothCorrect++;
      else if (!mainRight && !armRight) set.bothWrong++;
      else if (mainRight) set.b++;
      else set.c++;
    }
  }
  return Object.fromEntries(
    Object.entries(sets).map(([k, v]) => [k, { ...v, n: v.b + v.c, p: signTestP(v.b, v.c) }]),
  );
}

/** Per arm: how many planned calls there were, how many have an answer, and how many questions got different answers on different reps. */
function summarizeArm(planned, outcomes) {
  const byQuestion = new Map();
  let determined = 0, undeterminable = 0;
  for (const o of outcomes) {
    if (o.selected === null) {
      undeterminable++;
      continue;
    }
    determined++;
    const list = byQuestion.get(o.question.id) ?? [];
    list.push([...o.selected].sort().join('\0'));
    byQuestion.set(o.question.id, list);
  }
  const repeated = [...byQuestion.entries()].filter(([, l]) => l.length >= 2);
  const inconsistent = repeated.filter(([, l]) => new Set(l).size > 1).map(([id]) => id);
  return {
    planned,
    determined,
    undeterminable,
    notAsked: planned - determined - undeterminable,
    questionsWithRepeats: repeated.length,
    inconsistentQuestions: inconsistent.length,
    inconsistentIds: inconsistent,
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

/** Write the report next to its final place and rename it over: a reader (or a resume) never sees half a file. */
function writeReportAtomic(file, report) {
  const tmp = `${file}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(report, null, 2)}\n`);
  renameSync(tmp, file);
}

const resumeError = (message) => Object.assign(new Error(message), { code: 'RESUME' });

/**
 * Answers a previous --out report already holds, keyed "<arm>:<question id>:<rep>" (a report without
 * `rep` means rep 0). Only determined answers are reused; undeterminable ones are asked again.
 * Refused when the report is not comparable with this run: the model, the arms, the repeats, the
 * questions (fixtures digest) or the skill descriptions (their digest) differ. A field the old
 * report never had cannot differ: it is not judged.
 */
function loadResume(file, expect) {
  const prev = JSON.parse(readFileSync(file, 'utf8'));
  if (prev.model !== expect.model) {
    throw resumeError(`--resume report was run with model ${JSON.stringify(prev.model)}, not ${JSON.stringify(expect.model)}`);
  }
  if (!Array.isArray(prev.answers)) {
    throw resumeError('--resume report has no "answers" (it was written before resume existed); rerun from scratch');
  }
  const differs = (item, had, now) =>
    resumeError(`--resume report differs in ${item}: the report has ${had}, this run has ${now}`);
  const prevArms = (prev.arms ?? LEGACY_ARMS).join(',');
  if (prevArms !== expect.arms.join(',')) throw differs('arms', prevArms, expect.arms.join(','));
  const prevRepeats = prev.repeats ?? 1;
  if (prevRepeats !== expect.repeats) throw differs('repeats', prevRepeats, expect.repeats);
  const prevFixtures = prev.fixtures?.digest;
  if (prevFixtures !== undefined && prevFixtures !== expect.fixturesDigest) {
    throw differs('the questions (fixtures digest)', prevFixtures, expect.fixturesDigest);
  }
  const prevSkills = prev.descriptionSource?.digest;
  if (prevSkills !== undefined && prevSkills !== expect.skillsDigest) {
    throw differs('the skill descriptions (skills digest)', prevSkills, expect.skillsDigest);
  }
  const answers = new Map();
  for (const a of prev.answers) {
    if (!Array.isArray(a.selected)) continue;
    const rep = a.rep ?? 0;
    answers.set(`${a.arm}:${a.id}:${rep}`, { arm: a.arm, id: a.id, rep, skill: a.skill, selected: a.selected });
  }
  return {
    answers,
    spent: typeof prev.run?.totalCostUsd === 'number' ? prev.run.totalCostUsd : 0,
    costReportedCalls: prev.run?.costReportedCalls ?? 0,
    maxCallCost: prev.run?.maxCallCostUsd ?? 0,
  };
}

/**
 * Run the evaluation and return the report object. Exposed for reuse; the
 * entry point below wraps it with argument parsing and output. With `opts.out`
 * the report is also written after every call and at the end.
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
  const arms = ALL_ARMS.filter((a) => (opts.arms ?? DEFAULT_ARMS).includes(a));
  const repeats = opts.repeats ?? 1;
  const controlQuestionsMode = opts.controlQuestions ?? 'should';
  const maxConsecutiveErrors = opts.maxConsecutiveErrors ?? 5;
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
  const sampled = arms.includes('control') && opts.controlSkills > 0 ? spreadPick(eligible, opts.controlSkills) : [];
  const sampledKeys = new Set(sampled.map((s) => s.key));
  const controlQuestions = questions.filter(
    (q) => sampledKeys.has(q.skill) && (controlQuestionsMode === 'all' || q.should_trigger),
  );
  const armQuestions = { main: questions, control: controlQuestions, masked: questions };

  // How each arm asks: the system prompt for a question, the schema, and how to read the answer back as real names.
  const strippedPrompts = new Map();
  for (const s of sampled) {
    strippedPrompts.set(s.key, buildSystemPrompt(skills, new Map([[s.key, stripTriggerLines(s.description)]])));
  }
  const identity = (list) => list;
  const armConf = {
    main: { prompt: () => baseSystemPrompt, schema, known, decode: identity },
    control: { prompt: (q) => strippedPrompts.get(q.skill), schema, known, decode: identity },
  };
  if (arms.includes('masked')) {
    const masked = maskSkills(skills);
    const codes = [...masked.codeToName.keys()];
    const maskedPrompt = buildSystemPrompt(masked.skills);
    armConf.masked = {
      prompt: () => maskedPrompt,
      schema: ANSWER_SCHEMA_FOR(codes),
      known: new Set(codes),
      decode: (list) => list.map((code) => masked.codeToName.get(code)),
    };
  }

  // The plan: one slot per call. Repeat-major, so a stopped run has finished whole passes, not one arm of all repeats.
  const slots = [];
  for (let rep = 0; rep < repeats; rep++) {
    for (const arm of arms) {
      for (const question of armQuestions[arm]) slots.push({ arm, rep, question, key: `${arm}:${question.id}:${rep}` });
    }
  }
  const callCount = slots.length;
  const armPlanned = Object.fromEntries(arms.map((a) => [a, slots.filter((s) => s.arm === a).length]));

  const plan = {
    skills: skills.length,
    questions: questions.length,
    arms,
    repeats,
    controlSkills: sampled.map((s) => s.key),
    controlQuestions: controlQuestions.length,
    armCalls: armPlanned,
    calls: callCount,
    estimatedInputTokens: Math.round(
      (callCount * (baseSystemPrompt.length + 200) + repeats * questions.reduce((n, q) => n + q.prompt.length, 0)) / 3.6,
    ),
  };
  if (!opts.run) return { dryRun: true, plan };

  const fixturesDigest = digestFixtures(opts.fixturesDir, files);
  const skillsDigest = digestSkills(skills);
  const commit = gitHead(opts.skillsDir);
  const out = opts.out ? resolve(opts.out) : null;
  if (out && !existsSync(dirname(out))) throw new Error(`--out directory does not exist: ${dirname(out)}`);

  const previous = opts.resume
    ? loadResume(opts.resume, { model: opts.model, arms, repeats, fixturesDigest, skillsDigest })
    : null;
  // Every earlier answer is in the table before the first call: a report written mid-run (maybe over the
  // very file it resumed from) therefore never drops an answer that has not been reached yet.
  const answerByKey = new Map();
  const planKeys = new Set(slots.map((s) => s.key));
  let reusedCalls = 0;
  for (const [key, rec] of previous?.answers ?? []) {
    answerByKey.set(key, { ...rec, ...(planKeys.has(key) ? { reused: true } : {}) });
    if (planKeys.has(key)) reusedCalls++;
  }
  const unanswered = new Set(); // slots asked in this run that ended with no answer
  const askFailures = [];
  let spent = previous?.spent ?? 0;
  let costReportedCalls = previous?.costReportedCalls ?? 0;
  let maxCallCost = previous?.maxCallCost ?? 0;
  let callsMade = 0;
  let undeterminableCalls = 0;
  let budgetStopped = false;
  let consecutiveErrors = 0;
  let stoppedBy = null;

  const snapshot = (complete) => {
    const outcomes = Object.fromEntries(ALL_ARMS.map((a) => [a, []]));
    const answers = [];
    for (const slot of slots) {
      const rec = answerByKey.get(slot.key);
      if (rec) {
        outcomes[slot.arm].push({ question: slot.question, rep: slot.rep, selected: rec.selected });
        answers.push(rec);
      } else if (unanswered.has(slot.key)) {
        outcomes[slot.arm].push({ question: slot.question, rep: slot.rep, selected: null });
      }
    }
    for (const [key, rec] of answerByKey) if (!planKeys.has(key)) answers.push(rec); // kept, not scored
    const mainOutcomes = outcomes.main;

    const failures = [...askFailures];
    for (const { question, rep, selected } of mainOutcomes) {
      if (selected === null) continue;
      const where = repeats > 1 ? { rep } : {};
      if (question.should_trigger && !isCorrect(question, selected)) {
        failures.push({ id: question.id, skill: question.skill, arm: 'main', ...where, kind: 'missed', selected });
      } else if (!question.should_trigger && !isCorrect(question, selected)) {
        failures.push({ id: question.id, skill: question.skill, arm: 'main', ...where, kind: 'false-trigger', selected });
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
          masked: null,
        };
        if (sampledKeys.has(s.key)) {
          const c = scoreSkill(s.key, outcomes.control);
          let verdict = 'cannot-judge';
          if (row.recall.rate !== null && c.recall.rate !== null) {
            verdict = c.recall.rate < row.recall.rate ? 'discriminating' : 'no-discrimination';
          }
          row.control = {
            recall: c.recall,
            undeterminable: c.undeterminable.shouldTrigger,
            verdict,
            falseTrigger: c.falseTrigger,
            undeterminableShouldNot: c.undeterminable.shouldNotTrigger,
          };
        }
        if (arms.includes('masked')) row.masked = scoreSkill(s.key, outcomes.masked);
        return row;
      });

    const controlRows = reportSkills.filter((r) => r.control);
    const answered = slots.filter((s) => answerByKey.has(s.key)).length;
    const paired = {};
    if (arms.includes('main')) {
      for (const arm of arms.filter((a) => a !== 'main')) paired[arm] = pairedAgainstMain(mainOutcomes, outcomes[arm]);
    }
    return {
      dryRun: false,
      tool: 'skill-trigger-eval',
      disclaimer: REPORT_DISCLAIMER,
      complete,
      model: opts.model,
      arms,
      repeats,
      controlQuestions: controlQuestionsMode,
      plan,
      fixtures: { files: files.length, questions: questions.length, digest: fixturesDigest },
      descriptionSource: { commit, digest: skillsDigest, dir: opts.skillsDir },
      run: {
        calls: callCount,
        callsMade,
        pendingCalls: callCount - answered,
        undeterminableCalls,
        totalCostUsd: spent,
        costReportedCalls,
        maxCallCostUsd: maxCallCost,
        budgetUsd: opts.maxBudgetUsd,
        budgetExhausted: budgetStopped,
        maxConsecutiveErrors,
        stoppedBy,
        reusedCalls,
        resumedFrom: opts.resume ?? null,
      },
      answers,
      skills: reportSkills,
      armSummary: Object.fromEntries(arms.map((a) => [a, summarizeArm(armPlanned[a], outcomes[a])])),
      paired,
      controlSummary: {
        sampled: controlRows.length,
        discriminating: controlRows.filter((r) => r.control.verdict === 'discriminating').length,
        noDiscrimination: controlRows.filter((r) => r.control.verdict === 'no-discrimination').length,
        cannotJudge: controlRows.filter((r) => r.control.verdict === 'cannot-judge').length,
        eligible: eligible.length,
      },
      failures,
    };
  };

  const callCwd = mkdtempSync(join(tmpdir(), 'uds-trigger-eval-cwd-'));
  try {
    for (const slot of slots) {
      const { question, arm, rep, key } = slot;
      if (answerByKey.has(key)) continue; // answered in an earlier run
      const where = repeats > 1 ? { rep } : {};
      // 754A: stop when what is left cannot pay for one more call (the largest call seen so far, or the
      // floor before any call has reported a cost). A call started with almost no budget only fails.
      const floor = Math.max(maxCallCost, opts.minCallUsd ?? 0.05);
      if (budgetStopped || opts.maxBudgetUsd - spent < floor) {
        budgetStopped = true;
        undeterminableCalls++;
        unanswered.add(key);
        askFailures.push({ id: question.id, skill: question.skill, arm, ...where, kind: 'undeterminable', reason: 'budget-exhausted' });
        continue;
      }
      const conf = armConf[arm];
      const res = callModel({
        bin: opts.claudeBin,
        model: opts.model,
        systemPrompt: conf.prompt(question),
        prompt: question.prompt,
        schema: conf.schema,
        budgetLeft: Math.max(opts.maxBudgetUsd - spent, 0),
        timeoutMs: opts.timeoutMs,
        cwd: callCwd,
      });
      callsMade++;
      sleep(opts.delayMs);
      const parsed = res.error ? { error: res.error } : parseAnswer(res.stdout, conf.known);
      if (parsed.error) {
        undeterminableCalls++;
        unanswered.add(key);
        askFailures.push({ id: question.id, skill: question.skill, arm, ...where, kind: 'undeterminable', reason: parsed.error });
        consecutiveErrors++;
      } else {
        consecutiveErrors = 0;
        if (parsed.cost !== null) {
          spent += parsed.cost;
          costReportedCalls++;
          maxCallCost = Math.max(maxCallCost, parsed.cost);
        }
        answerByKey.set(key, { arm, id: question.id, rep, skill: question.skill, selected: conf.decode(parsed.skills) });
      }
      if (consecutiveErrors >= maxConsecutiveErrors) stoppedBy = 'consecutive-errors';
      if (out) writeReportAtomic(out, snapshot(false));
      if (stoppedBy) break;
    }
  } finally {
    rmSync(callCwd, { recursive: true, force: true });
  }

  const report = snapshot(stoppedBy === null);
  if (out) writeReportAtomic(out, report);
  return report;
}

export function formatReport(r) {
  const out = [];
  out.push(r.disclaimer, '');
  out.push(`model: ${r.model}   fixtures: ${r.fixtures.questions} questions (digest ${r.fixtures.digest})`);
  out.push(`descriptions from commit: ${r.descriptionSource.commit ?? 'unknown (not a git checkout)'}   skills digest: ${r.descriptionSource.digest}`);
  out.push(`arms: ${r.arms.join(',')}   repeats: ${r.repeats}`);
  out.push(
    `calls: ${r.run.calls}   undeterminable: ${r.run.undeterminableCalls}   ` +
      `total_cost_usd: ${r.run.totalCostUsd} (reported on ${r.run.costReportedCalls} calls)   budget: ${r.run.budgetUsd}` +
      (r.run.budgetExhausted ? '   BUDGET EXHAUSTED' : ''),
  );
  if (!r.complete) {
    out.push(`INCOMPLETE: stopped by ${r.run.stoppedBy}; ${r.run.pendingCalls} of ${r.run.calls} calls have no answer yet. Resume with --resume.`);
  } else if (r.run.pendingCalls > 0) {
    out.push(`${r.run.pendingCalls} of ${r.run.calls} calls have no answer (undeterminable); --resume asks them again.`);
  }
  const hasMasked = r.arms.includes('masked');
  out.push(
    '',
    'skill | recall | false-trigger | undeterminable (should/should-not) | control (stripped) recall -> verdict' +
      (hasMasked ? ' | masked recall / false-trigger' : ''),
  );
  for (const s of r.skills) {
    const c = s.control ? `${pct(s.control.recall)} -> ${s.control.verdict}` : '-';
    const m = hasMasked && s.masked ? ` | ${pct(s.masked.recall)} / ${pct(s.masked.falseTrigger)}` : '';
    out.push(
      `${s.skill} | ${pct(s.recall)} | ${pct(s.falseTrigger)} | ` +
        `${s.undeterminable.shouldTrigger}/${s.undeterminable.shouldNotTrigger} | ${c}${m}`,
    );
  }
  const cs = r.controlSummary;
  out.push(
    '',
    `control arm: ${cs.sampled} sampled of ${cs.eligible} eligible; discriminating ${cs.discriminating}, ` +
      `no discrimination ${cs.noDiscrimination}, cannot judge ${cs.cannotJudge}`,
  );
  if (r.repeats > 1) {
    out.push('', 'repeat disagreement (questions whose answers differed between repeats):');
    for (const [arm, a] of Object.entries(r.armSummary)) {
      out.push(`  ${arm}: ${a.inconsistentQuestions} of ${a.questionsWithRepeats} questions with 2+ answers`);
    }
  }
  const pairedArms = Object.keys(r.paired ?? {});
  if (pairedArms.length > 0) {
    out.push(
      '',
      'paired vs main (b = main right and arm wrong, c = main wrong and arm right; two-sided exact sign test, n = b + c):',
    );
    for (const arm of pairedArms) {
      for (const [label, key] of [['all', 'all'], ['should-trigger', 'shouldTrigger'], ['should-not-trigger', 'shouldNotTrigger']]) {
        const t = r.paired[arm][key];
        out.push(
          `  ${arm} | ${label} | pairs ${t.pairs} | b ${t.b} | c ${t.c} | n ${t.n} | p ${t.p === null ? 'n/a (no differing pair)' : t.p}`,
        );
      }
    }
  }
  if (r.failures.length > 0) {
    out.push('', 'failures:');
    for (const f of r.failures) {
      out.push(`  [${f.arm}] ${f.kind} ${f.skill}/${f.id}${f.rep !== undefined ? `#${f.rep}` : ''}${f.reason ? ` (${f.reason})` : ''}${f.selected ? ` selected: ${f.selected.join(', ') || 'none'}` : ''}`);
    }
  }
  return out.join('\n');
}

function formatDryRun(plan, opts) {
  const lines = [
    'DRY RUN: no model was called. Add --run (with --model and --max-budget-usd) to spend money.',
    `skills: ${plan.skills}   questions: ${plan.questions}   control arm: ${plan.controlSkills.length} skills, ${plan.controlQuestions} questions`,
    `arms: ${plan.arms.join(',')}   repeats: ${plan.repeats}   calls per arm (all repeats): ${plan.arms.map((a) => `${a} ${plan.armCalls[a]}`).join(', ')}`,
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
        arms: { type: 'string', default: DEFAULT_ARMS.join(',') },
        repeats: { type: 'string', default: '1' },
        'control-skills': { type: 'string', default: '10' },
        'control-questions': { type: 'string', default: 'should' },
        'timeout-ms': { type: 'string', default: '60000' },
        'delay-ms': { type: 'string', default: '0' },
        'max-consecutive-errors': { type: 'string', default: '5' },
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

  const num = (name, v, { min = 0, allowEmpty = false, integer = false } = {}) => {
    if (v === undefined && allowEmpty) return null;
    const n = Number(v);
    if (v === undefined || v === '' || !Number.isFinite(n) || n < min || (integer && !Number.isInteger(n))) {
      throw new Error(`--${name} must be ${integer ? 'an integer' : 'a number'} >= ${min} (got ${JSON.stringify(v)})`);
    }
    return n;
  };

  try {
    const requestedArms = values.arms.split(',').map((a) => a.trim()).filter(Boolean);
    const badArm = requestedArms.find((a) => !ALL_ARMS.includes(a));
    if (badArm !== undefined || requestedArms.length === 0 || new Set(requestedArms).size !== requestedArms.length) {
      throw new Error(
        `--arms must be a comma list of distinct arms from ${ALL_ARMS.join(', ')} (got ${JSON.stringify(values.arms)})`,
      );
    }
    if (!['should', 'all'].includes(values['control-questions'])) {
      throw new Error(`--control-questions must be "should" or "all" (got ${JSON.stringify(values['control-questions'])})`);
    }
    const opts = {
      run: values.run,
      model: values.model,
      maxBudgetUsd: values['max-budget-usd'] === undefined ? null : num('max-budget-usd', values['max-budget-usd'], { min: 0 }),
      out: values.out ? resolve(values.out) : undefined,
      skillsDir: resolve(values['skills-dir'] ?? DEFAULT_SKILLS_DIR),
      fixturesDir: resolve(values['fixtures-dir'] ?? DEFAULT_FIXTURES_DIR),
      arms: ALL_ARMS.filter((a) => requestedArms.includes(a)),
      repeats: num('repeats', values.repeats, { min: 1, integer: true }),
      controlSkills: num('control-skills', values['control-skills']),
      controlQuestions: values['control-questions'],
      timeoutMs: num('timeout-ms', values['timeout-ms'], { min: 1 }),
      delayMs: num('delay-ms', values['delay-ms']),
      maxConsecutiveErrors: num('max-consecutive-errors', values['max-consecutive-errors'], { min: 1, integer: true }),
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
    console.log(formatReport(result));
    if (result.run.stoppedBy === 'consecutive-errors') {
      console.error(
        `error: stopped after ${result.run.maxConsecutiveErrors} call errors in a row (--max-consecutive-errors); ` +
          `${result.run.pendingCalls} of ${result.run.calls} calls have no answer.` +
          (opts.out ? ` Progress is saved in ${opts.out}; fix the cause, then rerun with --resume ${opts.out} --out ${opts.out}.` : ' No --out was given, so nothing was saved.'),
      );
      return 3;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e.message}`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
