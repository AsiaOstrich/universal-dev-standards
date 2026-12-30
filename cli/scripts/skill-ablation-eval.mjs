#!/usr/bin/env node

/**
 * Skill ablation evaluation (dev-platform DEC-150 D1, landing DEC-150-L1)
 *
 * Answers one question the trigger evaluation (DEC-132) cannot: "does carrying this skill make the
 * agent do better than not carrying it?" Each task of a question set is run, several times, under
 * three arms, for each model:
 *
 *   without-skill         the agent gets the task and no skill at all.
 *   with-skill            the agent gets the skill: its description and its body.
 *   stripped-description  the body is kept, the trigger wording (`Use when:` and `Keywords:` lines)
 *                         is removed from the description. It is the SAME definition as the control
 *                         arm of `eval:trigger` (DEC-132): `stripTriggerLines` in
 *                         `lib/skill-trigger-eval-lib.mjs` is reused, not copied.
 *
 * Whether a run passed is decided by the task's own verification command (exit 0 = pass, exit 1 =
 * fail, anything else, or a verifier that cannot start = undeterminable, which enters no
 * denominator). The verifier's files are written AFTER the agent finished, in a directory the agent
 * is never told about, so the answer is never in the agent's workspace.
 *
 * Report, per skill x model (never merged into one score): per arm the absolute pass rate, the
 * average tokens and seconds, and the noise band; then a verdict for with-skill against
 * without-skill:
 *
 *   noise band   the largest gap between the pass rates of the repeats of one arm (repeat r of every
 *                task forms one sample). The band of a comparison is the larger of its two arms'.
 *                One repeat gives no band, so the verdict is "cannot judge".
 *   gain         pass rate of with-skill minus pass rate of without-skill.
 *   gain > noise band         effective (pending held-out tasks).  It is never "keep" yet: D1 asks for a
 *                             second look on held-out tasks.
 *   |gain| <= noise band      "about the same / observe"; if with-skill used more tokens: "shrink".
 *   gain < -(noise band)      "delete candidate".
 *
 * Optional fourth arm, `--stripped-gotchas` (dev-platform DEC-161 L4): the skill with its Gotchas
 * section removed and everything else (name, description, every other line of the body) unchanged.
 * It is opt-in, so a run without the flag costs and reports exactly what it did before. A skill with
 * no Gotchas section (or an empty one) is refused with a message: such an arm would silently equal
 * with-skill. The report then compares with-skill against stripped-gotchas for the whole question
 * set and, when a task carries a `gotcha` label (which entry of the Gotchas section the task was
 * recorded from), for each entry. The same noise band decides: a gain above it is "effective
 * (pending held-out tasks)", a gain inside it is "inside the noise band, not shown effective"
 * (在雜訊內，未證明有效), never "effective".
 *
 * The numbers behind this (noise band as max - min of 3 repeats, "more expensive" meaning more
 * average tokens) are an initial judgment, not calibrated. The stripped-description arm gets no
 * verdict of its own; its pass rate and its gap to with-skill are printed so the description's own
 * contribution can be read.
 *
 * Cost safety (DEC-150 D1: count first, refuse above the cap)
 *   The default is a DRY RUN: it counts the runs and the estimated tokens and starts nothing.
 *   `--run` needs `--executor` and `--max-runs`. When the runs exceed `--max-runs` (or the estimate
 *   exceeds `--max-tokens`) nothing runs, the numbers are printed, and the exit code is 2.
 *
 * The executor (the layer that really calls an agent) is replaceable. `--executor <module.mjs>`
 * names a module exporting `createExecutor(): { run(ctx): Promise<{tokens?, seconds?, timedOut?, opened?}> }`.
 * `ctx` = { skill: {name, description, body, folder?, dir?} | null, arm, model, prompt, workdir, taskId, rep,
 * timeoutSeconds }. The built-in name `claude-code` runs one real Claude Code session per run, which costs
 * money or quota: it needs `--max-budget-usd` on top of `--max-runs`. See lib/claude-code-session.mjs.
 *
 * Optional arm, `--old-skill <folder>`: the same skill as it was before a change (a folder holding the old
 * SKILL.md). It answers "is the new text better than the old one", which without-skill cannot.
 *
 * Tasks that every run of without-skill and with-skill passed, or that none passed, are listed: they say
 * nothing about the skill, whatever the pass rate looks like.
 *
 * Not provided yet: resuming an interrupted run, held-out tasks, and the adopter command
 * `uds skill-eval` (DEC-150 D2).
 *
 * Exit codes: 0 report produced (a "delete candidate" is not a failure; there is no gate);
 *             2 usage error, invalid question set, a run refused for exceeding the cap, or an
 *               executor that could not be loaded.
 */

import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, isAbsolute, join, resolve } from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { parseArgs } from 'util';
import { installSkill, openedSkill, runSession } from './lib/claude-code-session.mjs';
import { extractDescription, extractName, loadSkills, stripTriggerLines } from './lib/skill-trigger-eval-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..');
const DEFAULT_SKILLS_DIR = join(REPO_ROOT, 'skills');

/** The arms, in the order they are run and reported. */
export const ARMS = ['without-skill', 'with-skill', 'stripped-description'];
/** The optional fourth arm (DEC-161 L4): with-skill minus the Gotchas section. Run only with --stripped-gotchas. */
export const GOTCHAS_ARM = 'stripped-gotchas';
/** The optional arm for a changed skill: the version before the change. Run only with --old-skill. */
export const OLD_ARM = 'old-skill';
export const DEFAULT_REPEATS = 3;
/** Calibration (XSPEC-500 R2) runs the questions with no skill: the without-skill arm alone. */
export const CALIBRATION_ARMS = ['without-skill'];

export const VERDICTS = {
  effective: '有效（待保留題再驗） / effective (pending held-out tasks)',
  'within-noise': '差不多／觀察 / about the same, observe',
  shrink: '縮小 / shrink (about the same, but costs more tokens)',
  'delete-candidate': '刪除候選 / delete candidate (worse)',
  'cannot-judge': '無法判定 / cannot judge',
};

/** Verdicts of with-skill against stripped-gotchas: what the Gotchas section (or one entry of it) is worth. */
export const GOTCHAS_VERDICTS = {
  effective: '有效（待保留題再驗） / effective (pending held-out tasks)',
  'inside-noise': '在雜訊內，未證明有效 / inside noise band, not shown effective',
  worse: '陷阱段反而更差 / worse with it than without it',
  'cannot-judge': '無法判定 / cannot judge',
};

/** Verdicts of with-skill against old-skill: what the change to the skill is worth. */
export const OLD_VERDICTS = {
  effective: '比舊版好（待保留題再驗） / better than the old version (pending held-out tasks)',
  'inside-noise': '在雜訊內，看不出比舊版好 / inside noise band, not shown better than the old version',
  worse: '比舊版差 / worse than the old version',
  'cannot-judge': '無法判定 / cannot judge',
};

const HELP = `Usage: npm run eval:ablation -- --tasks <file.json> --skill <name> --models <a,b> [options]
       npm run eval:ablation -- --calibration --tasks <file.json> --models <a,b> [options]

Runs each task of the question set under without-skill, with-skill and stripped-description,
for each model, --repeats times. Dry run by default: counts the runs, calls nothing.

  --tasks <file>            Question set (JSON, see the header of cli/scripts/skill-ablation-eval.mjs).
  --skill <name>            Skill under test (its frontmatter name or its directory name).
  --models <list>           Comma list of model names; handed to the executor as given.
  --stripped-gotchas        Add a fourth arm: the skill with its Gotchas section removed and everything else unchanged
                            (DEC-161 L4). Refused when the skill has no (or an empty) Gotchas section. A task may carry
                            "gotcha": "<label of the entry it was recorded from>" to get a with-skill vs stripped-gotchas
                            result per entry, judged by the same noise band.
  --old-skill <folder>      Add an arm: the skill before your change, read from <folder>/SKILL.md. For a skill in git:
                            git worktree add ../before <commit>, then --old-skill ../before/skills/<name>.
  --repeats <n>             Repeats of every task x arm x model (default ${DEFAULT_REPEATS}).
  --calibration             Calibration mode (XSPEC-500 R2): no --skill, only the without-skill arm, so each task runs
                            --repeats times per model with no skill; the rows go to uds calibrate --results.
  --run                     Really run. Requires --executor and --max-runs.
  --executor <module|name>  Executor module (path to .mjs exporting createExecutor()), or the built-in
                            name "claude-code": one real Claude Code session per run. It costs money or quota.
  --max-budget-usd <n>      Required with "claude-code": no session starts once this much is spent.
  --max-runs <n>            Refuse to run when tasks x arms x models x repeats is above n.
  --est-tokens-per-run <n>  Your estimate of tokens per run (no built-in number); the dry run prints
                            runs x n.
  --max-tokens <n>          With --est-tokens-per-run: refuse to run when the estimate is above n.
  --results <file.jsonl>    One JSON row per run (skill, model, arm, task, rep, passed, status,
                            tokens, seconds), appended as the run goes. Refuses an existing file.
  --report <file.json>      The report as JSON.
  --skills-dir <dir>        Default: <repo>/skills
  --verify-timeout-seconds <n>  Timeout of one verification command (default 60).
  --help

Question set: { "tasks": [ { "id", "prompt", "verify": ["node", "{verifier_dir}/check.mjs", "{workdir}"],
  "workspace_files": { "<relative path>": "<text>" },     (what the agent's workspace starts with)
  "verifier_files":  { "<relative path>": "<text>" },     (written only after the agent finished)
  "gotcha": "<entry label>",                              (optional; see --stripped-gotchas)
  "timeout_seconds": 600 } ] }
  "{workdir}" and "{verifier_dir}" in verify are replaced; "node" means the running node.
  A file may not be both a workspace file and a verifier file (the answer would be visible).
`;

// ---------------------------------------------------------------------------------------------
// Skill package and arms
// ---------------------------------------------------------------------------------------------

/** The text after the frontmatter of a SKILL.md. */
export function extractBody(content) {
  const lines = content.split('\n');
  if (lines[0]?.trim() !== '---') return content.trim();
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') return lines.slice(i + 1).join('\n').trim();
  }
  return content.trim();
}

const GOTCHAS_HEADING_NAMES = ['gotchas', '常見陷阱', '常见陷阱'];
const ATX_HEADING = /^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** Is this heading text `Gotchas`, `常見陷阱`, `常见陷阱`, or a `|`-joined combination of them? */
function isGotchasHeading(text) {
  const parts = text.split(/\s*[|｜]\s*/).map((p) => p.trim().toLowerCase());
  return parts.every((p) => GOTCHAS_HEADING_NAMES.includes(p));
}

/**
 * The line ranges of the Gotchas sections of a body: from the heading line up to (not including) the
 * next heading of the same or a higher level; deeper headings (one `###` per entry) stay inside.
 * A heading inside a fenced code block is not a heading.
 *
 * @returns {{start: number, end: number}[]}
 */
function findGotchasSections(lines) {
  const headings = [];
  let fence = null;
  lines.forEach((line, i) => {
    const l = line.replace(/\r$/, '');
    const f = FENCE.exec(l);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      return;
    }
    if (f) {
      fence = f[1];
      return;
    }
    const m = ATX_HEADING.exec(l);
    if (m) headings.push({ line: i, level: m[1].length, text: m[2] });
  });
  const sections = [];
  headings.forEach((h, idx) => {
    if (!isGotchasHeading(h.text)) return;
    const next = headings.slice(idx + 1).find((n) => n.level <= h.level);
    sections.push({ start: h.line, end: next ? next.line : lines.length });
  });
  return sections;
}

/**
 * The body without its Gotchas section(s); every other line is kept as it is. `sections` is how many
 * were removed and `entries` how many of them held anything besides blank lines and HTML comments.
 */
export function stripGotchasSection(body) {
  const lines = body.split('\n');
  const sections = findGotchasSections(lines);
  if (sections.length === 0) return { body, sections: 0, nonEmptySections: 0 };
  const dropped = new Set();
  let nonEmptySections = 0;
  for (const { start, end } of sections) {
    for (let i = start; i < end; i++) dropped.add(i);
    const content = lines.slice(start + 1, end).join('\n').replace(/<!--[\s\S]*?-->/g, '');
    if (content.trim() !== '') nonEmptySections += 1;
  }
  const kept = lines.filter((_, i) => !dropped.has(i)).join('\n').trimEnd();
  return { body: kept, sections: sections.length, nonEmptySections };
}

/** Why the stripped-gotchas arm cannot run on this skill, or null when it can. */
export function gotchasArmProblem(skill) {
  const { sections, nonEmptySections } = stripGotchasSection(skill.body);
  if (sections === 0) {
    return `the ${GOTCHAS_ARM} arm needs a Gotchas section, and skill "${skill.name}" has no Gotchas section (heading "## Gotchas" or "## 常見陷阱"); the arm would silently equal with-skill, so nothing was run`;
  }
  if (nonEmptySections === 0) {
    return `the ${GOTCHAS_ARM} arm needs a Gotchas section with entries, and the Gotchas section of skill "${skill.name}" is empty; the arm would silently equal with-skill, so nothing was run`;
  }
  return null;
}

/**
 * What the agent is given under an arm. without-skill gives nothing; with-skill the description and
 * the body; stripped-description the same body and the description without its trigger lines;
 * stripped-gotchas the same description and the body without its Gotchas section.
 */
export function skillForArm(arm, skill) {
  if (arm === 'without-skill') return null;
  const files = skill.dir ? { folder: skill.folder, dir: skill.dir } : {};
  if (arm === 'with-skill') return { name: skill.name, description: skill.description, body: skill.body, ...files };
  if (arm === OLD_ARM) return skill.old;
  if (arm === 'stripped-description') {
    return { name: skill.name, description: stripTriggerLines(skill.description), body: skill.body, ...files };
  }
  if (arm === GOTCHAS_ARM) {
    const problem = gotchasArmProblem(skill);
    if (problem) throw new Error(problem);
    return { name: skill.name, description: skill.description, body: stripGotchasSection(skill.body).body, ...files };
  }
  throw new Error(`unknown arm: ${arm}`);
}

// ---------------------------------------------------------------------------------------------
// Question set
// ---------------------------------------------------------------------------------------------

const TASK_KEYS = ['id', 'prompt', 'verify', 'workspace_files', 'verifier_files', 'timeout_seconds', 'gotcha'];

function safeRelative(p) {
  if (typeof p !== 'string' || p === '' || isAbsolute(p) || /^[A-Za-z]:/.test(p)) return false;
  return !p.split(/[\\/]/).some((seg) => seg === '..' || seg === '');
}

/** @returns {{tasks: object[], errors: string[]}} */
export function loadTasks(file) {
  const errors = [];
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    return { tasks: [], errors: [`cannot read the question set ${file}: ${e.message}`] };
  }
  if (!data || !Array.isArray(data.tasks) || data.tasks.length === 0) {
    return { tasks: [], errors: [`${file}: "tasks" must be a non-empty array`] };
  }
  const seen = new Set();
  for (const [i, t] of data.tasks.entries()) {
    const where = `task #${i + 1}${t && t.id ? ` (${t.id})` : ''}`;
    if (!t || typeof t !== 'object') {
      errors.push(`${where}: not an object`);
      continue;
    }
    for (const k of Object.keys(t)) if (!TASK_KEYS.includes(k)) errors.push(`${where}: unknown field "${k}"`);
    if (typeof t.id !== 'string' || t.id === '') errors.push(`${where}: "id" must be a non-empty string`);
    else if (seen.has(t.id)) errors.push(`${where}: duplicate id`);
    else seen.add(t.id);
    if (typeof t.prompt !== 'string' || t.prompt.trim() === '') errors.push(`${where}: "prompt" must be a non-empty string`);
    if (!Array.isArray(t.verify) || t.verify.length === 0 || !t.verify.every((a) => typeof a === 'string')) {
      errors.push(`${where}: "verify" must be a non-empty array of strings (the verification command, one element per argument)`);
    }
    for (const field of ['workspace_files', 'verifier_files']) {
      if (t[field] === undefined) continue;
      if (!t[field] || typeof t[field] !== 'object' || Array.isArray(t[field])) {
        errors.push(`${where}: "${field}" must be an object of relative path -> text`);
        continue;
      }
      for (const [p, text] of Object.entries(t[field])) {
        if (!safeRelative(p)) errors.push(`${where}: ${field} path "${p}" must be relative and stay inside its directory`);
        if (typeof text !== 'string') errors.push(`${where}: ${field} "${p}" must be text`);
      }
    }
    if (t.workspace_files && t.verifier_files) {
      const norm = (p) => p.replace(/\\/g, '/');
      const visible = new Set(Object.keys(t.workspace_files).map(norm));
      for (const p of Object.keys(t.verifier_files)) {
        if (visible.has(norm(p))) errors.push(`${where}: "${p}" is both a workspace file and a verifier file; the answer would be visible to the agent`);
      }
    }
    if (t.gotcha !== undefined && (typeof t.gotcha !== 'string' || t.gotcha.trim() === '')) {
      errors.push(`${where}: "gotcha" must be a non-empty string (the label of the Gotchas entry the task was recorded from)`);
    }
    if (t.timeout_seconds !== undefined && !(Number.isFinite(t.timeout_seconds) && t.timeout_seconds > 0)) {
      errors.push(`${where}: "timeout_seconds" must be a number > 0`);
    }
  }
  return { tasks: errors.length ? [] : data.tasks, errors };
}

// ---------------------------------------------------------------------------------------------
// Plan (count first)
// ---------------------------------------------------------------------------------------------

export function planRuns({ taskCount, models, repeats, estTokensPerRun = null, maxRuns = null, maxTokens = null, arms = ARMS }) {
  const runs = taskCount * arms.length * models.length * repeats;
  const estimatedTokens = estTokensPerRun === null ? null : runs * estTokensPerRun;
  const reasons = [];
  if (maxRuns !== null && runs > maxRuns) reasons.push(`${runs} runs is above --max-runs ${maxRuns}`);
  if (maxTokens !== null && estimatedTokens !== null && estimatedTokens > maxTokens) {
    reasons.push(`the estimate of ${estimatedTokens} tokens is above --max-tokens ${maxTokens}`);
  }
  return { tasks: taskCount, arms: arms.length, models: models.length, repeats, runs, estimatedTokens, overCap: reasons.length > 0, reasons };
}

// ---------------------------------------------------------------------------------------------
// One run
// ---------------------------------------------------------------------------------------------

function writeFiles(dir, files = {}) {
  for (const [rel, text] of Object.entries(files)) {
    const target = join(dir, ...rel.split(/[\\/]/));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
}

/**
 * Run the verification command. 0 = pass, 1 = fail, anything else (another exit code, a signal, a
 * command that cannot start, a timeout) = undeterminable.
 */
function verify(task, { workdir, verifierDir, timeoutSeconds }) {
  const argv = task.verify.map((a, i) => {
    if (i === 0 && a === 'node') return process.execPath;
    return a.replaceAll('{workdir}', workdir).replaceAll('{verifier_dir}', verifierDir);
  });
  const r = spawnSync(argv[0], argv.slice(1), {
    cwd: workdir,
    encoding: 'utf8',
    timeout: timeoutSeconds * 1000,
    maxBuffer: 4 * 1024 * 1024,
    shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(argv[0]),
  });
  if (r.error) return { status: 'undeterminable', error: `verifier:${r.error.code ?? r.error.message}` };
  if (r.signal) return { status: 'undeterminable', error: `verifier:killed:${r.signal}` };
  if (r.status === 0) return { status: 'pass' };
  if (r.status === 1) return { status: 'fail' };
  return { status: 'undeterminable', error: `verifier:exit-${r.status}` };
}

/** One (task, arm, model, rep) run. Never throws. */
async function runOne({ executor, skillName, skill, task, arm, model, rep, verifyTimeoutSeconds, now }) {
  const root = mkdtempSync(join(tmpdir(), 'uds-ablation-'));
  const workdir = join(root, 'work');
  const verifierDir = join(root, 'verifier');
  mkdirSync(workdir);
  const row = { skill: skillName, model, arm, task: task.id, rep, passed: null, status: 'undeterminable', tokens: null, seconds: null };
  if (task.gotcha !== undefined) row.gotcha = task.gotcha;
  try {
    writeFiles(workdir, task.workspace_files);
    const start = now();
    let result;
    try {
      result = await executor.run({
        skill: skillForArm(arm, skill),
        arm,
        model,
        prompt: task.prompt,
        workdir,
        taskId: task.id,
        rep,
        timeoutSeconds: task.timeout_seconds ?? null,
      });
    } catch (e) {
      row.error = `executor:${e.message}`;
      row.seconds = round((now() - start) / 1000);
      return row; // the environment broke: undeterminable, not a failure of the skill
    }
    const measured = round((now() - start) / 1000);
    row.seconds = Number.isFinite(result?.seconds) ? result.seconds : measured;
    row.tokens = Number.isFinite(result?.tokens) ? result.tokens : null;
    if (typeof result?.opened === 'boolean') row.opened = result.opened;
    if (result?.timedOut) {
      row.status = 'timeout';
      row.passed = false; // a timeout counts as not passed (DEC-150 matrix, row 3)
      return row;
    }
    // The agent is done. Only now do the verifier's files exist.
    writeFiles(verifierDir, task.verifier_files);
    mkdirSync(verifierDir, { recursive: true });
    const v = verify(task, { workdir, verifierDir, timeoutSeconds: verifyTimeoutSeconds });
    row.status = v.status;
    row.passed = v.status === 'pass' ? true : v.status === 'fail' ? false : null;
    if (v.error) row.error = v.error;
    return row;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const round = (n) => Math.round(n * 1000) / 1000;

// ---------------------------------------------------------------------------------------------
// The whole run
// ---------------------------------------------------------------------------------------------

/**
 * Run every (task, rep, model, arm). The loops interleave the arms so that a drift in time or in the
 * model's load hits every arm alike.
 *
 * @returns {Promise<object[]>} the rows, in run order
 */
export async function runAblation({ executor, skillName, skill, tasks, models, repeats, verifyTimeoutSeconds = 60, now = () => performance.now(), onRow = () => {}, arms = ARMS }) {
  if (arms.includes(GOTCHAS_ARM)) {
    const problem = gotchasArmProblem(skill);
    if (problem) throw new Error(problem);
  }
  const rows = [];
  for (const task of tasks) {
    for (let rep = 0; rep < repeats; rep++) {
      for (const model of models) {
        for (const arm of arms) {
          const row = await runOne({ executor, skillName, skill, task, arm, model, rep, verifyTimeoutSeconds, now });
          rows.push(row);
          onRow(row);
        }
      }
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------------------------

const mean = (xs) => (xs.length === 0 ? null : round(xs.reduce((a, b) => a + b, 0) / xs.length));

function summarizeArm(rows) {
  const determined = rows.filter((r) => r.passed !== null);
  const passes = determined.filter((r) => r.passed).length;
  const byRep = new Map();
  for (const r of determined) {
    const cur = byRep.get(r.rep) ?? { n: 0, p: 0 };
    cur.n += 1;
    cur.p += r.passed ? 1 : 0;
    byRep.set(r.rep, cur);
  }
  const repRates = [...byRep.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v.p / v.n);
  const noiseBand = repRates.length >= 2 ? round(Math.max(...repRates) - Math.min(...repRates)) : null;
  return {
    runs: rows.length,
    determined: determined.length,
    undeterminable: rows.length - determined.length,
    passes,
    pass_rate: determined.length === 0 ? null : round(passes / determined.length),
    avg_tokens: mean(rows.map((r) => r.tokens).filter((t) => t !== null)),
    avg_seconds: mean(rows.map((r) => r.seconds).filter((s) => s !== null)),
    rep_pass_rates: repRates.map(round),
    noise_band: noiseBand,
  };
}

/** The verdict of with-skill against without-skill. See the header for the rule. */
export function judge(withoutArm, withArm) {
  if (withoutArm.pass_rate === null || withArm.pass_rate === null) {
    return { verdict: 'cannot-judge', reason: 'an arm has no determined run' };
  }
  if (withoutArm.noise_band === null || withArm.noise_band === null) {
    return { verdict: 'cannot-judge', reason: 'fewer than 2 repeats with a determined run in an arm, so there is no noise band; the gain cannot be told from noise' };
  }
  // from the counts, not from the rounded rates, so rounding cannot move a gain across the band
  const gain = round(withArm.passes / withArm.determined - withoutArm.passes / withoutArm.determined);
  const band = Math.max(withoutArm.noise_band, withArm.noise_band);
  let verdict;
  if (gain > band) verdict = 'effective';
  else if (gain < -band) verdict = 'delete-candidate';
  else if (withArm.avg_tokens !== null && withoutArm.avg_tokens !== null && withArm.avg_tokens > withoutArm.avg_tokens) verdict = 'shrink';
  else verdict = 'within-noise';
  return { verdict, gain, noise_band: band };
}

/**
 * The verdict of with-skill against stripped-gotchas: what the Gotchas section is worth. The same noise
 * band as `judge`: the larger of the two arms' bands. Cost plays no part here (no "shrink").
 */
export function judgeGotchas(strippedArm, withArm) {
  if (strippedArm.pass_rate === null || withArm.pass_rate === null) {
    return { verdict: 'cannot-judge', reason: 'an arm has no determined run' };
  }
  if (strippedArm.noise_band === null || withArm.noise_band === null) {
    return { verdict: 'cannot-judge', reason: 'fewer than 2 repeats with a determined run in an arm, so there is no noise band; the gain cannot be told from noise' };
  }
  const gain = round(withArm.passes / withArm.determined - strippedArm.passes / strippedArm.determined);
  const band = Math.max(strippedArm.noise_band, withArm.noise_band);
  let verdict;
  if (gain > band) verdict = 'effective';
  else if (gain < -band) verdict = 'worse';
  else verdict = 'inside-noise';
  return { verdict, gain, noise_band: band };
}

/** with-skill against old-skill, by the same rule. */
function compareOld(withArm, oldArm) {
  const j = judgeGotchas(oldArm, withArm);
  return { ...j, verdict_label: OLD_VERDICTS[j.verdict] };
}

/** Tasks that cannot tell the arms apart: every determined run of both arms passed, or none did. */
export function sameEitherWay(rows) {
  const always = [];
  const never = [];
  for (const id of new Set(rows.map((r) => r.task))) {
    const [without, withSkill] = ['without-skill', 'with-skill'].map((arm) => rows.filter((r) => r.task === id && r.arm === arm && r.passed !== null));
    if (without.length === 0 || withSkill.length === 0) continue;
    const both = [...without, ...withSkill];
    if (both.every((r) => r.passed)) always.push(id);
    else if (both.every((r) => !r.passed)) never.push(id);
  }
  return { always_pass: always, never_pass: never };
}

/** with-skill against stripped-gotchas for one set of rows (the whole group, or the rows of one entry). */
function compareGotchas(withRows, strippedRows) {
  const w = summarizeArm(withRows);
  const g = summarizeArm(strippedRows);
  const j = judgeGotchas(g, w);
  return {
    with_skill: { pass_rate: w.pass_rate, passes: w.passes, determined: w.determined, noise_band: w.noise_band },
    stripped_gotchas: { pass_rate: g.pass_rate, passes: g.passes, determined: g.determined, noise_band: g.noise_band },
    ...j,
    verdict_label: GOTCHAS_VERDICTS[j.verdict],
  };
}

export function summarize(rows) {
  const groups = new Map();
  for (const r of rows) {
    const key = `${r.skill}\u0000${r.model}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const out = [];
  for (const group of groups.values()) {
    const arms = {};
    const hasGotchasArm = group.some((r) => r.arm === GOTCHAS_ARM);
    const hasOldArm = group.some((r) => r.arm === OLD_ARM);
    for (const arm of [...ARMS, ...(hasGotchasArm ? [GOTCHAS_ARM] : []), ...(hasOldArm ? [OLD_ARM] : [])]) arms[arm] = summarizeArm(group.filter((r) => r.arm === arm));
    const j = judge(arms['without-skill'], arms['with-skill']);
    const strippedGap =
      arms['stripped-description'].pass_rate !== null && arms['with-skill'].pass_rate !== null
        ? round(arms['stripped-description'].passes / arms['stripped-description'].determined - arms['with-skill'].passes / arms['with-skill'].determined)
        : null;
    let gotchas;
    if (hasGotchasArm) {
      const of = (arm, label) => group.filter((r) => r.arm === arm && (label === undefined || r.gotcha === label));
      const labels = [...new Set(group.filter((r) => r.gotcha !== undefined).map((r) => r.gotcha))];
      gotchas = {
        all_tasks: compareGotchas(of('with-skill'), of(GOTCHAS_ARM)),
        entries: labels.map((label) => ({ gotcha: label, tasks: new Set(of('with-skill', label).map((r) => r.task)).size, ...compareGotchas(of('with-skill', label), of(GOTCHAS_ARM, label)) })),
      };
    }
    const told = group.filter((r) => r.arm === 'with-skill' && r.opened !== undefined);
    out.push({
      skill: group[0].skill,
      model: group[0].model,
      tasks: new Set(group.map((r) => r.task)).size,
      repeats: new Set(group.map((r) => r.rep)).size,
      arms,
      ...j,
      verdict_label: VERDICTS[j.verdict],
      stripped_vs_with_gain: strippedGap,
      ...(gotchas ? { gotchas } : {}),
      ...(hasOldArm ? { old_skill: compareOld(arms['with-skill'], arms[OLD_ARM]) } : {}),
      same_either_way: sameEitherWay(group), // wire:ablation-names-tasks-that-cannot-tell
      ...(told.length ? { opened: { runs: told.length, opened: told.filter((r) => r.opened).length } } : {}),
    });
  }
  return out;
}

const pct = (r) => (r === null ? 'n/a' : `${(r * 100).toFixed(1)}%`);
const num = (n) => (n === null ? 'n/a' : String(n));

export function formatReport(summary) {
  const lines = [];
  for (const s of summary) {
    lines.push(`skill ${s.skill} x model ${s.model}   (${s.tasks} tasks, ${s.repeats} repeats)`);
    lines.push('  arm                    pass rate  tokens(avg)  seconds(avg)  noise band  undeterminable');
    for (const arm of Object.keys(s.arms)) {
      const a = s.arms[arm];
      lines.push(
        `  ${arm.padEnd(22)} ${pct(a.pass_rate).padStart(9)}  ${num(a.avg_tokens).padStart(11)}  ${num(a.avg_seconds).padStart(12)}  ${(a.noise_band === null ? 'n/a' : `${(a.noise_band * 100).toFixed(1)}pp`).padStart(10)}  ${a.undeterminable}/${a.runs}`,
      );
    }
    const gain = s.gain === undefined ? 'n/a' : `${(s.gain * 100).toFixed(1)}pp`;
    const band = s.noise_band === undefined ? 'n/a' : `${(s.noise_band * 100).toFixed(1)}pp`;
    lines.push(`  with-skill vs without-skill: gain ${gain}, noise band ${band}`);
    lines.push(`  verdict: ${s.verdict_label}${s.reason ? ` (${s.reason})` : ''}`);
    if (s.stripped_vs_with_gain !== null) {
      lines.push(`  stripped-description vs with-skill: ${(s.stripped_vs_with_gain * 100).toFixed(1)}pp (what the trigger wording of the description is worth, no verdict)`);
    }
    if (s.opened) lines.push(`  with-skill: the skill was opened in ${s.opened.opened} of ${s.opened.runs} runs${s.opened.opened < s.opened.runs ? '; the other runs say nothing about its text' : ''}`);
    if (s.old_skill) {
      const o = s.old_skill;
      lines.push(`  with-skill vs old-skill: gain ${o.gain === undefined ? 'n/a' : `${(o.gain * 100).toFixed(1)}pp`}; ${o.verdict_label}${o.reason ? ` (${o.reason})` : ''}`);
    }
    if (s.same_either_way.always_pass.length) lines.push(`  tasks that pass with and without the skill (they cannot tell the two apart): ${s.same_either_way.always_pass.join(', ')}`);
    if (s.same_either_way.never_pass.length) lines.push(`  tasks that fail with and without the skill (they cannot tell the two apart): ${s.same_either_way.never_pass.join(', ')}`);
    if (s.gotchas) {
      const line = (label, c) => {
        const gain = c.gain === undefined ? 'n/a' : `${(c.gain * 100).toFixed(1)}pp`;
        const band = c.noise_band === undefined ? 'n/a' : `${(c.noise_band * 100).toFixed(1)}pp`;
        return `${label}: with-skill ${pct(c.with_skill.pass_rate)} vs stripped-gotchas ${pct(c.stripped_gotchas.pass_rate)}, gain ${gain}, noise band ${band}; ${c.verdict_label}${c.reason ? ` (${c.reason})` : ''}`;
      };
      lines.push(`  ${line('Gotchas section, all tasks', s.gotchas.all_tasks)}`);
      for (const e of s.gotchas.entries) lines.push(`    gotcha entry "${e.gotcha}" (${e.tasks} tasks) -> ${line('result', e).replace(/^result: /, '')}`);
    }
    lines.push('');
  }
  lines.push('Per skill x model; no total score. The noise band and the "more expensive" test are an initial judgment, not calibrated (DEC-150 D1).');
  return lines.join('\n');
}

/** The report of a calibration run: per model, how many runs passed. The label itself is `uds calibrate`'s. */
export function formatCalibrationReport(rows) {
  const lines = [];
  for (const model of [...new Set(rows.map((r) => r.model))]) {
    const mine = rows.filter((r) => r.model === model);
    const determined = mine.filter((r) => r.passed !== null);
    const passes = determined.filter((r) => r.passed).length;
    lines.push(`calibration x model ${model}: ${passes} of ${mine.length} runs passed (${determined.length === 0 ? 'n/a' : pct(passes / determined.length)}), ${mine.length - determined.length} undeterminable`);
  }
  lines.push('Next: `uds calibrate --results <the --results file>` turns these rows into the capability-layer label.');
  return lines.join('\n');
}

export function formatPlan(plan, ctx) {
  const lines = [
    `skill ${ctx.skillName}: ${plan.tasks} tasks x ${plan.arms} arms x ${plan.models} models x ${plan.repeats} repeats = ${plan.runs} runs`,
    plan.estimatedTokens === null
      ? 'estimated tokens: unknown (no built-in number; pass --est-tokens-per-run)'
      : `estimated tokens: ${plan.estimatedTokens} (${plan.runs} runs x ${ctx.estTokensPerRun})`,
  ];
  if (plan.overCap) lines.push(`over the cap: ${plan.reasons.join('; ')}`);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------------------------
// Executors
// ---------------------------------------------------------------------------------------------

/**
 * One real Claude Code session per run, in the run's own workspace with only the arm's skill in it. It stops starting
 * sessions once `maxBudgetUsd` is spent; the runs left over are undeterminable, never failures.
 */
export function createClaudeCodeExecutor({ maxBudgetUsd = null } = {}) {
  if (!(maxBudgetUsd > 0)) throw new Error('the claude-code executor costs money or quota: --max-budget-usd <usd> (greater than 0) is required');
  let spent = 0;
  let dearest = 0;
  const pay = (cost) => {
    // A session that was killed reports no cost. It is counted as the dearest one so far.
    const paid = cost ?? dearest;
    spent += paid;
    dearest = Math.max(dearest, paid);
  };
  return {
    spentUsd: () => spent,
    async run({ skill, workdir, prompt, model, timeoutSeconds }) {
      if (spent >= maxBudgetUsd) throw new Error('budget spent, not started');
      if (skill) installSkill(workdir, skill);
      let session;
      try {
        session = await runSession({ workdir, prompt, model, timeoutSeconds: timeoutSeconds ?? 600, maxCostUsd: maxBudgetUsd - spent });
      } catch (error) {
        pay(error.costUsd ?? null);
        throw error;
      }
      pay(session.costUsd ?? null);
      if (session.timedOut) return { timedOut: true };
      return { tokens: session.tokens, seconds: session.seconds, ...(skill ? { opened: openedSkill(session, skill) } : {}) };
    },
  };
}

async function loadExecutor(spec, { maxBudgetUsd }) {
  if (spec === 'claude-code') return createClaudeCodeExecutor({ maxBudgetUsd }); // wire:ablation-runs-claude-code
  const mod = await import(pathToFileURL(resolve(spec)).href);
  if (typeof mod.createExecutor !== 'function') throw new Error(`${spec} does not export createExecutor()`);
  const executor = await mod.createExecutor();
  if (!executor || typeof executor.run !== 'function') throw new Error(`createExecutor() of ${spec} did not return an object with run(ctx)`);
  return executor;
}

// ---------------------------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------------------------

function findSkill(skillsDir, name) {
  const skills = loadSkills(skillsDir);
  const hit = skills.find((s) => s.key === name || s.dir === name);
  if (!hit) throw new Error(`skill "${name}" not found in ${skillsDir} (${skills.length} skills read)`);
  const body = extractBody(readFileSync(join(skillsDir, hit.dir, 'SKILL.md'), 'utf8'));
  return { name: hit.key, description: hit.description, body, folder: hit.dir, dir: join(skillsDir, hit.dir) };
}

/** The version before the change. It keeps the folder and name of the new one, so only the text differs. */
function readOldSkill(dir, current) {
  const file = join(dir, 'SKILL.md');
  if (!existsSync(file)) throw new Error(`--old-skill: no SKILL.md in ${dir}`);
  const content = readFileSync(file, 'utf8');
  const old = { name: extractName(content) || current.name, description: extractDescription(content), body: extractBody(content), folder: current.folder, dir };
  if (old.description === current.description && old.body === current.body) throw new Error('--old-skill: the old SKILL.md is the same as the new one, so there is nothing to compare');
  return old;
}

/** @returns {Promise<number>} the exit code */
export async function main(argv, { stdout = (s) => console.log(s), stderr = (s) => console.error(s) } = {}) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        tasks: { type: 'string' },
        skill: { type: 'string' },
        models: { type: 'string' },
        repeats: { type: 'string', default: String(DEFAULT_REPEATS) },
        run: { type: 'boolean', default: false },
        calibration: { type: 'boolean', default: false },
        'stripped-gotchas': { type: 'boolean', default: false },
        'old-skill': { type: 'string' },
        executor: { type: 'string' },
        'max-budget-usd': { type: 'string' },
        'max-runs': { type: 'string' },
        'est-tokens-per-run': { type: 'string' },
        'max-tokens': { type: 'string' },
        results: { type: 'string' },
        report: { type: 'string' },
        'skills-dir': { type: 'string' },
        'verify-timeout-seconds': { type: 'string', default: '60' },
        help: { type: 'boolean', default: false },
      },
      strict: true,
    }));
  } catch (e) {
    stderr(`${e.message}\n\n${HELP}`);
    return 2;
  }
  if (values.help) {
    stdout(HELP);
    return 0;
  }

  const toNum = (name, v, { integer = false, min = 0, optional = false } = {}) => {
    if (v === undefined && optional) return null;
    const n = Number(v);
    if (v === undefined || v === '' || !Number.isFinite(n) || n < min || (integer && !Number.isInteger(n))) {
      throw new Error(`--${name} must be ${integer ? 'an integer' : 'a number'} >= ${min} (got ${JSON.stringify(v)})`);
    }
    return n;
  };

  try {
    const calibration = values.calibration;
    if (calibration && values.skill) throw new Error('--calibration measures a model with no skill: leave --skill out');
    for (const required of calibration ? ['tasks', 'models'] : ['tasks', 'skill', 'models']) {
      if (!values[required]) throw new Error(`--${required} is required`);
    }
    if (calibration && values['stripped-gotchas']) throw new Error('--stripped-gotchas needs a skill: leave it out with --calibration');
    if (calibration && values['old-skill']) throw new Error('--old-skill needs a skill: leave it out with --calibration');
    const extraArms = [...(values['stripped-gotchas'] ? [GOTCHAS_ARM] : []), ...(values['old-skill'] ? [OLD_ARM] : [])]; // wire:ablation-old-skill-arm
    const arms = calibration ? CALIBRATION_ARMS : [...ARMS, ...extraArms]; // wire:calibration-arm-only
    const models = values.models.split(',').map((m) => m.trim()).filter(Boolean);
    if (models.length === 0) throw new Error('--models must name at least one model');
    const repeats = toNum('repeats', values.repeats, { integer: true, min: 1 });
    const maxRuns = toNum('max-runs', values['max-runs'], { integer: true, min: 1, optional: true });
    const estTokensPerRun = toNum('est-tokens-per-run', values['est-tokens-per-run'], { min: 0, optional: true });
    const maxTokens = toNum('max-tokens', values['max-tokens'], { min: 0, optional: true });
    const maxBudgetUsd = toNum('max-budget-usd', values['max-budget-usd'], { min: 0, optional: true });
    const verifyTimeoutSeconds = toNum('verify-timeout-seconds', values['verify-timeout-seconds'], { min: 1 });
    if (maxTokens !== null && estTokensPerRun === null) throw new Error('--max-tokens needs --est-tokens-per-run (no tokens are estimated otherwise)');

    const { tasks, errors } = loadTasks(resolve(values.tasks));
    if (errors.length) throw new Error(`invalid question set:\n  ${errors.join('\n  ')}`);
    const skill = calibration ? { name: 'calibration', description: '', body: '' } : findSkill(resolve(values['skills-dir'] ?? DEFAULT_SKILLS_DIR), values.skill);

    if (values['old-skill']) skill.old = readOldSkill(resolve(values['old-skill']), skill);

    if (arms.includes(GOTCHAS_ARM)) {
      const problem = gotchasArmProblem(skill);
      if (problem) throw new Error(problem);
    }

    const plan = planRuns({ taskCount: tasks.length, models, repeats, estTokensPerRun, maxRuns, maxTokens, arms });
    const ctx = { skillName: skill.name, estTokensPerRun };

    if (!values.run) {
      stdout(`DRY RUN, nothing is executed.\n${formatPlan(plan, ctx)}`);
      return 0;
    }
    if (!values.executor) throw new Error('--executor is required with --run (the layer that really runs an agent, such as "claude-code")');
    if (maxRuns === null) throw new Error('--max-runs is required with --run: a cap on the total is not optional');
    if (plan.overCap) {
      stderr(`refusing to run, nothing was executed.\n${formatPlan(plan, ctx)}`);
      return 2;
    }
    if (values.results && existsSync(resolve(values.results))) {
      throw new Error(`--results ${values.results} already exists; rows of two runs must not be mixed, name a new file`);
    }

    const executor = await loadExecutor(values.executor, { maxBudgetUsd });
    const resultsFile = values.results ? resolve(values.results) : null;
    if (resultsFile) {
      mkdirSync(dirname(resultsFile), { recursive: true });
      writeFileSync(resultsFile, '');
    }
    stdout(formatPlan(plan, ctx));
    const rows = await runAblation({
      executor,
      skillName: skill.name,
      skill,
      tasks,
      models,
      repeats,
      verifyTimeoutSeconds,
      arms,
      onRow: (row) => {
        if (resultsFile) appendFileSync(resultsFile, `${JSON.stringify(row)}\n`);
      },
    });
    if (executor.spentUsd) stdout(`spent: ${executor.spentUsd().toFixed(4)} USD of ${maxBudgetUsd}`);
    const summary = summarize(rows);
    if (values.report) {
      const reportFile = resolve(values.report);
      mkdirSync(dirname(reportFile), { recursive: true });
      writeFileSync(reportFile, `${JSON.stringify({ plan, summary }, null, 2)}\n`);
    }
    stdout(calibration ? formatCalibrationReport(rows) : formatReport(summary));
    return 0;
  } catch (e) {
    stderr(`error: ${e.message}`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(await main(process.argv.slice(2)));
}
