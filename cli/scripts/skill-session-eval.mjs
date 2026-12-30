#!/usr/bin/env node
/**
 * Skills in real Claude Code sessions. Two uses:
 *
 *   --try <skill> --ask "<sentence>"   A new or changed skill, tried on two or three real sentences. Prints whether the
 *                                      skill was opened and what came back, so a person can look at it.
 *   --trigger                          The labelled questions of `eval:trigger`, asked in real sessions. `eval:trigger`
 *                                      shows a model a list and asks it to choose; this one looks at which skill Claude
 *                                      Code really opened. With `--install all,alone` every question is asked twice: with
 *                                      all skills installed, and with only the one it is about.
 *
 * Every session costs money or quota. Without `--run` the sessions are counted and none is started; `--run` needs
 * `--max-budget-usd`. A session that failed or was not started is counted apart and enters no rate.
 */
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import { installSkill, openedSkill, runSession } from './lib/claude-code-session.mjs';
import { loadFixtures, loadSkills } from './lib/skill-trigger-eval-lib.mjs';
import { extractBody } from './skill-ablation-eval.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), '..');
const READ_ONLY = 'Skill,Read,Glob,Grep';

const HELP = `Usage: npm run eval:session -- --try <skill> --ask "<sentence>" [--ask "<sentence>"] --model <m> [options]
       npm run eval:session -- --trigger [--skills <a,b>] [--install all,alone] [--repeats <n>] --model <m> [options]

  --run                  Really start the sessions. They cost money or quota. Without it they are only counted.
  --max-budget-usd <n>   Required with --run: no session starts once this much is spent.
  --est-usd <n>          Your estimate for one session; the count then shows the sum.
  --skills-dir <dir>     Default: <repo>/skills
  --fixtures-dir <dir>   Default: cli/tests/fixtures/trigger-eval
  --timeout-seconds <n>  Per session (default 300).
  --project <dir>        Every session starts in a copy of this folder, its .git included. Without it the folder is empty:
                         a question about "my changes" then has nothing to look at, and the skill is often not opened.
  --max-turns <n>        With --trigger: how many turns Claude gets to open a skill (default 5).
  --results <file>       With --trigger: one JSON row per session. Refuses an existing file.
  --out <file.md>        With --try: the answers as a file to show somebody.
`;

const readSkills = (dir) => loadSkills(dir).map((s) => ({
  key: s.key, name: s.key, folder: s.dir, description: s.description, dir: join(dir, s.dir),
  body: extractBody(readFileSync(join(dir, s.dir, 'SKILL.md'), 'utf8')),
}));

/** Starts sessions until the money is spent. A killed session reports no cost and counts as the dearest one so far. */
function createPurse(maxUsd, project) {
  let spent = 0;
  let dearest = 0;
  return {
    spent: () => spent,
    async session(skills, options) {
      if (spent >= maxUsd) return { error: 'budget spent, not started' };
      const workdir = mkdtempSync(join(tmpdir(), 'uds-session-'));
      let cost = null;
      try {
        if (project) cpSync(project, workdir, { recursive: true }); // wire:session-starts-in-the-project
        if (existsSync(join(workdir, '.git'))) { // the installed skills are not part of the project's changes
          mkdirSync(join(workdir, '.git', 'info'), { recursive: true });
          appendFileSync(join(workdir, '.git', 'info', 'exclude'), '\n.claude/\n');
        }
        for (const skill of skills) installSkill(workdir, skill);
        const before = new Set(readdirSync(workdir));
        const session = await runSession({ workdir, maxCostUsd: maxUsd - spent, ...options });
        cost = session.costUsd ?? null;
        if (session.timedOut) return { error: 'out of time' };
        return { ...session, made: readdirSync(workdir).filter((f) => !before.has(f)) };
      } catch (error) {
        cost = error.costUsd ?? null;
        return { error: error.message };
      } finally {
        spent += cost ?? dearest;
        dearest = Math.max(dearest, cost ?? 0);
        rmSync(workdir, { recursive: true, force: true });
      }
    },
  };
}

async function trySkill(skill, asks, purse, options) {
  const parts = [`# ${skill.name}: ${asks.length} real sentences (${options.model})`];
  let failed = 0;
  for (const prompt of asks) {
    const s = await purse.session([skill], { ...options, prompt });
    if (s.error) failed++;
    parts.push(`## ${prompt}`, s.error
      ? `NO ANSWER: ${s.error}`
      : `Skill opened: ${openedSkill(s, skill) ? 'yes' : 'NO'}. Files made: ${s.made.join(', ') || 'none'}. ${s.tokens} tokens, ${s.seconds} seconds.\n\n${s.text}`);
  }
  parts.push('Show these answers to a person before the skill is used. That a skill was opened does not make the answer right.');
  return { text: parts.join('\n\n'), failed };
}

/** Right: the skill, or one the question allows, was opened; for a question that is not about it: it was not. */
function judge(question, session, installed) {
  const keys = installed.filter((s) => openedSkill(session, s)).map((s) => s.key);
  return question.should_trigger
    ? [question.skill, ...question.acceptable].some((k) => keys.includes(k))
    : !keys.includes(question.skill);
}

function triggerReport(rows, installs) {
  const lines = [];
  for (const skill of [...new Set(rows.map((r) => r.skill))]) {
    for (const install of installs) {
      const mine = rows.filter((r) => r.skill === skill && r.install === install);
      const part = (should) => { const x = mine.filter((r) => r.should === should && r.right !== null); return `${x.filter((r) => r.right).length}/${x.length}`; };
      lines.push(`${skill}, ${install === 'all' ? 'all skills installed' : 'installed alone'}: opened when it should ${part(true)}, left alone when it should ${part(false)}, no answer ${mine.filter((r) => r.right === null).length}`);
    }
  }
  if (installs.length === 2) {
    const wins = { all: [], alone: [] };
    for (const id of new Set(rows.map((r) => r.id))) {
      const rate = (install) => { const x = rows.filter((r) => r.id === id && r.install === install && r.right !== null); return x.length ? x.filter((r) => r.right).length / x.length : null; };
      const [all, alone] = [rate('all'), rate('alone')];
      if (all === null || alone === null || all === alone) continue;
      wins[all > alone ? 'all' : 'alone'].push(id);
    }
    lines.push(`questions that went better alone: ${wins.alone.join(', ') || 'none'}`, `questions that went better with all installed: ${wins.all.join(', ') || 'none'}`);
  }
  lines.push('This shows which skill is opened, not whether the skill helps. Few questions: read the counts, not a percentage.');
  return lines.join('\n');
}

const number = (name, value, least) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < least) throw new Error(`--${name} must be a number of at least ${least} (got ${value})`);
  return n;
};

export async function main(argv) {
  const { values: v } = parseArgs({
    args: argv,
    options: {
      try: { type: 'string' }, ask: { type: 'string', multiple: true }, trigger: { type: 'boolean' }, skills: { type: 'string' },
      install: { type: 'string', default: 'all' }, repeats: { type: 'string', default: '1' }, model: { type: 'string' }, run: { type: 'boolean' },
      'max-budget-usd': { type: 'string' }, 'est-usd': { type: 'string' }, 'skills-dir': { type: 'string', default: join(CLI, '..', 'skills') },
      'fixtures-dir': { type: 'string', default: join(CLI, 'tests', 'fixtures', 'trigger-eval') }, 'timeout-seconds': { type: 'string', default: '300' },
      'max-turns': { type: 'string', default: '5' }, project: { type: 'string' }, results: { type: 'string' }, out: { type: 'string' }, help: { type: 'boolean' },
    },
  });
  if (v.help) { console.log(HELP); return 0; }
  if (Boolean(v.try) === Boolean(v.trigger)) throw new Error('give either --try <skill> or --trigger');
  if (!v.model) throw new Error('--model is required: name the model you mean to use');

  const skills = readSkills(resolve(v['skills-dir']));
  const find = (name) => {
    const hit = skills.find((s) => s.key === name || s.folder === name);
    if (!hit) throw new Error(`skill "${name}" not found in ${v['skills-dir']}`);
    return hit;
  };
  const options = { model: v.model, timeoutSeconds: number('timeout-seconds', v['timeout-seconds'], 1) };
  const repeats = number('repeats', v.repeats, 1);

  const plan = [];
  const installs = v.install.split(',').map((i) => i.trim());
  let trying = null;
  if (v.try) {
    trying = find(v.try);
    if (!v.ask?.length) throw new Error('--try needs at least one --ask "<sentence>"');
  } else {
    if (installs.some((i) => i !== 'all' && i !== 'alone') || new Set(installs).size !== installs.length) throw new Error('--install takes all, alone, or all,alone');
    const { questions, errors } = loadFixtures(resolve(v['fixtures-dir']), skills);
    if (errors.length) throw new Error(`the questions have errors:\n  ${errors.join('\n  ')}`);
    const wanted = v.skills ? new Set(v.skills.split(',').map((s) => find(s.trim()).key)) : null;
    for (let rep = 0; rep < repeats; rep++) for (const question of questions) for (const install of installs) if (!wanted || wanted.has(question.skill)) plan.push({ question, install, rep });
    if (plan.length === 0) throw new Error('no question is about these skills');
  }

  const count = trying ? v.ask.length : plan.length;
  const estimate = v['est-usd'] === undefined ? '' : `, about ${(count * number('est-usd', v['est-usd'], 0)).toFixed(2)} USD by your estimate`;
  console.log(`${count} real Claude Code sessions with ${v.model}${estimate}.`);
  if (!v.run) { console.log('Only counted. Add --run and --max-budget-usd <n> to start them.'); return 0; }
  if (v['max-budget-usd'] === undefined || !(number('max-budget-usd', v['max-budget-usd'], 0) > 0)) throw new Error('--run costs money or quota: --max-budget-usd <n> (greater than 0) is required');
  if (v.results && existsSync(v.results)) throw new Error(`--results ${v.results} already exists; name a new file`);
  if (v.project && !existsSync(v.project)) throw new Error(`--project ${v.project} is not there`);
  if (!v.project && v.trigger) console.log('No --project: the sessions start in an empty folder, so questions about existing work may open no skill.');
  const purse = createPurse(Number(v['max-budget-usd']), v.project ? resolve(v.project) : null);

  let failed = 0;
  if (trying) {
    const r = await trySkill(trying, v.ask, purse, options); // wire:session-try-asks-claude-code
    failed = r.failed;
    if (v.out) writeFileSync(v.out, `${r.text}\n`);
    console.log(`\n${r.text}`);
  } else {
    const rows = [];
    for (const { question, install, rep } of plan) {
      const installed = install === 'all' ? skills : [find(question.skill)]; // wire:session-installs-all-or-alone
      const s = await purse.session(installed, { ...options, prompt: question.prompt, maxTurns: number('max-turns', v['max-turns'], 1), tools: READ_ONLY });
      const row = { id: question.id, skill: question.skill, should: question.should_trigger, install, rep, model: v.model, right: s.error ? null : judge(question, s, installed), opened: s.skills ?? null, ...(s.error ? { error: s.error } : { tokens: s.tokens, costUsd: s.costUsd }) };
      if (s.error) failed++;
      rows.push(row);
      if (v.results) appendFileSync(v.results, `${JSON.stringify(row)}\n`);
    }
    console.log(triggerReport(rows, installs));
    const errors = [...new Set(rows.filter((r) => r.error).map((r) => r.error))];
    for (const e of errors) console.log(`no answer: ${e}`);
  }
  console.log(`spent: ${purse.spent().toFixed(4)} USD of ${v['max-budget-usd']}`);
  return failed === count ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => { console.error(`error: ${error.message}`); process.exitCode = 2; });
}
