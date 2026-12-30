/**
 * `npm run eval:ablation -- --executor claude-code` and `npm run eval:session`, run the way a person runs them. No model
 * is called: `UDS_EVAL_CLAUDE_BIN` names a stand-in that prints what `claude` 2.1.358 printed when it was read, and that
 * looks at the skills lying in the folder it was started in.
 *
 * Wires that make these red when cut:
 *   cli/scripts/skill-ablation-eval.mjs   // wire:ablation-runs-claude-code, // wire:ablation-old-skill-arm,
 *                                         // wire:ablation-names-tasks-that-cannot-tell
 *   cli/scripts/skill-session-eval.mjs    // wire:session-try-asks-claude-code, // wire:session-installs-all-or-alone,
 *                                         // wire:session-starts-in-the-project
 *   cli/scripts/lib/claude-code-session.mjs  // wire:session-tells-own-skills-apart
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

/** Opens the first installed skill whose text or description holds the last word of the question; answers with its text. */
const FAKE_CLAUDE = `
import { appendFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'fs';
const args = process.argv.slice(2);
const prompt = readFileSync(0, 'utf8');
const dir = '.claude/skills';
const skills = existsSync(dir) ? readdirSync(dir).sort().map((d) => ({ d, text: readFileSync(dir + '/' + d + '/SKILL.md', 'utf8'), files: readdirSync(dir + '/' + d) })) : [];
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ args, prompt, skills: skills.map((s) => s.d), files: skills.map((s) => s.files) }) + '\\n');
const say = (e) => console.log(JSON.stringify(e));
say({ type: 'system', subtype: 'init', skills: [...skills.map((s) => s.d), 'alpha'] }); // 'alpha' is also a skill of Claude Code itself
const usage = { input_tokens: 100, cache_creation_input_tokens: 3, cache_read_input_tokens: 20, output_tokens: 7 };
if (prompt.includes('hang')) setInterval(() => {}, 1000);
else if (prompt.includes('broken')) { say({ type: 'result', subtype: 'error_during_execution', is_error: true, api_error_status: 529, total_cost_usd: 0.25, usage }); process.exit(1); }
else {
  const word = prompt.trim().split(' ').at(-1);
  const hit = skills.find((s) => s.text.includes(word));
  if (hit) say({ type: 'assistant', parent_tool_use_id: null, message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: hit.d } }] } });
  if (prompt.includes('its own')) say({ type: 'assistant', parent_tool_use_id: null, message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'alpha' } }] } });
  if (prompt.includes('staged')) say({ type: 'assistant', parent_tool_use_id: null, message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: existsSync('app.js') && /claude/.test(readFileSync('.git/info/exclude', 'utf8')) ? 'alpha-guide' : 'none' } }] } });
  const right = /ANSWER-42/.test(hit?.text ?? '') || prompt.includes('easy');
  if (args.includes('acceptEdits') && !prompt.includes('question')) writeFileSync('answer.txt', right ? '42' : 'wrong');
  say({ type: 'result', subtype: 'success', is_error: false, result: 'answer: ' + (right ? '42' : 'wrong'), total_cost_usd: 0.25, duration_ms: 1500, usage });
}
`;
const skillMd = (name, words, body) => `---\nname: ${name}\ndescription: |\n  About ${words}.\n  Use when: ${words}.\n---\n\n${body}\n`;

let root;
let log;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-real-session-'));
  log = join(root, 'log.jsonl');
  writeFileSync(join(root, 'claude.mjs'), FAKE_CLAUDE);
  const put = (dir, text) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'SKILL.md'), text); };
  put(join(root, 'skills', 'alpha-guide'), skillMd('alpha', 'invoices', 'ANSWER-42'));
  writeFileSync(join(root, 'skills', 'alpha-guide', 'template.md'), 'T');
  put(join(root, 'skills', 'aaa'), skillMd('aaa', 'invoices and shared', 'nothing'));
  put(join(root, 'old'), skillMd('alpha', 'invoices', 'the text before the change'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function run(script, args) {
  const [exe, ...rest] = JSON.parse(readFileSync(join(CLI, 'package.json'), 'utf8')).scripts[script].split(' ');
  expect(exe).toBe('node');
  const r = spawnSync(process.execPath, [...rest, ...args, '--skills-dir', join(root, 'skills')], {
    cwd: CLI, encoding: 'utf8', env: { ...process.env, UDS_EVAL_CLAUDE_BIN: join(root, 'claude.mjs'), FAKE_LOG: log },
  });
  return { code: r.status, all: r.stdout + r.stderr };
}
const seen = () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : []);
const jsonl = (f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

describe('eval:ablation with real sessions', () => {
  const check = { 'check.mjs': 'import { readFileSync } from "fs"; process.exit(readFileSync(process.argv[2] + "/answer.txt", "utf8") === "42" ? 0 : 1);' };
  const ablation = (prompts, extra = [], budget = '100') => {
    const tasks = Object.entries(prompts).map(([id, prompt]) => ({ id, prompt, verifier_files: check, verify: ['node', '{verifier_dir}/check.mjs', '{workdir}'], timeout_seconds: 2 }));
    writeFileSync(join(root, 'tasks.json'), JSON.stringify({ tasks }));
    return run('eval:ablation', ['--run', '--executor', 'claude-code', '--max-runs', '99', '--max-budget-usd', budget, '--tasks', join(root, 'tasks.json'), '--skill', 'alpha', '--models', 'm', '--repeats', '2', '--results', join(root, 'r.jsonl'), '--report', join(root, 'r.json'), ...extra]);
  };

  it('installs only the arm\'s skill, reads tokens and cost, compares with the old version and names the tasks that cannot tell', () => {
    const r = ablation({ needs: 'total the invoices', easy: 'easy sum', hopeless: 'nobody knows' }, ['--old-skill', join(root, 'old')]);
    expect(r.code, r.all).toBe(0);
    expect(seen().filter((s) => s.skills.length === 0)).toHaveLength(6); // without-skill
    expect(seen().every((s) => s.skills.every((d) => d === 'alpha-guide'))).toBe(true);
    expect(seen().some((s) => s.files.flat().includes('template.md'))).toBe(true);
    expect(seen()[0].args.join(' ')).toContain('--setting-sources project --strict-mcp-config');
    expect(jsonl(join(root, 'r.jsonl')).find((x) => x.arm === 'with-skill' && x.task === 'needs')).toMatchObject({ passed: true, tokens: 130, seconds: 1.5, opened: true });
    const s = JSON.parse(readFileSync(join(root, 'r.json'), 'utf8')).summary[0];
    expect(s.old_skill).toMatchObject({ verdict: 'effective', gain: 0.333 });
    expect(s.same_either_way).toEqual({ always_pass: ['easy'], never_pass: ['hopeless'] });
    expect(r.all).toContain('spent: 6.0000 USD of 100');
    expect(r.all).toContain('the skill was opened in 2 of 6 runs; the other runs say nothing about its text');
    expect(r.all).toMatch(/pass with and without the skill .*: easy/);
  });

  it('a failed session is no answer, a session out of time is not passed, and nothing starts once the budget is spent', () => {
    expect(ablation({ a: 'broken' }).code).toBe(0);
    expect(jsonl(join(root, 'r.jsonl')).every((x) => x.passed === null && x.error.includes('error_during_execution (API 529)'))).toBe(true);
    rmSync(join(root, 'r.jsonl'));
    ablation({ a: 'hang' }, ['--repeats', '1']);
    expect(jsonl(join(root, 'r.jsonl')).every((x) => x.status === 'timeout' && x.passed === false)).toBe(true);
    rmSync(join(root, 'r.jsonl'));
    rmSync(log);
    ablation({ a: 'easy' }, [], '0.6');
    expect(seen()).toHaveLength(3);
    expect(jsonl(join(root, 'r.jsonl')).filter((x) => x.error?.includes('budget spent, not started'))).toHaveLength(3);
  });

  it('refuses an old version that is the same, or is not there', () => {
    expect(ablation({ a: 'easy' }, ['--old-skill', join(root, 'skills', 'alpha-guide')]).all).toContain('the same as the new one');
    expect(ablation({ a: 'easy' }, ['--old-skill', join(root, 'nowhere')]).all).toContain('no SKILL.md in');
    expect(seen()).toHaveLength(0);
  });
});

describe('eval:session', () => {
  it('--try asks the sentences in real sessions and writes the answers down for a person', () => {
    const args = ['--try', 'alpha', '--ask', 'total the invoices', '--ask', 'something else', '--model', 'm', '--out', join(root, 'answers.md')];
    expect(run('eval:session', args).all).toContain('2 real Claude Code sessions with m.');
    expect(run('eval:session', [...args, '--run']).code).toBe(2); // no spending cap
    expect(seen()).toHaveLength(0);
    const r = run('eval:session', [...args, '--run', '--max-budget-usd', '5']);
    expect(r.code, r.all).toBe(0);
    const answers = readFileSync(join(root, 'answers.md'), 'utf8');
    expect(answers).toMatch(/## total the invoices\n\nSkill opened: yes\. Files made: answer\.txt\. 130 tokens.*\n\nanswer: 42/);
    expect(answers).toMatch(/## something else\n\nSkill opened: NO/);
  });

  it('--trigger counts what was opened, with all skills installed and with one alone', () => {
    mkdirSync(join(root, 'fx'));
    const q = (id, prompt, should) => ({ id, prompt, should_trigger: should, ambiguity: 'low' });
    writeFileSync(join(root, 'fx', 'alpha.json'), JSON.stringify({ skill: 'alpha', questions: [q('clash', 'question about invoices', true), q('other', 'question about gardens', false), q('bad', 'broken question', true)] }));
    const r = run('eval:session', ['--trigger', '--install', 'all,alone', '--fixtures-dir', join(root, 'fx'), '--model', 'm', '--run', '--max-budget-usd', '9', '--results', join(root, 't.jsonl')]);
    expect(r.code, r.all).toBe(0);
    expect(r.all).toContain('alpha, all skills installed: opened when it should 0/1, left alone when it should 1/1, no answer 1');
    expect(r.all).toContain('alpha, installed alone: opened when it should 1/1, left alone when it should 1/1, no answer 1');
    expect(r.all).toContain('questions that went better alone: clash');
    expect(r.all).toContain('spent: 1.5000 USD of 9');
    expect(seen().map((s) => s.skills.length)).toEqual([2, 1, 2, 1, 2, 1]);
    expect(seen()[0].args.join(' ')).toMatch(/--allowedTools Skill,Read,Glob,Grep .*--max-turns 5/);
    expect(jsonl(join(root, 't.jsonl'))[0]).toMatchObject({ id: 'clash', install: 'all', right: false, opened: ['aaa'] });
  });

  it('--trigger starts in a copy of the project, and does not count a skill Claude Code ships under the same name', () => {
    mkdirSync(join(root, 'fx'));
    mkdirSync(join(root, 'project', '.git'), { recursive: true });
    writeFileSync(join(root, 'project', 'app.js'), '1;');
    const q = (id, prompt, should) => ({ id, prompt, should_trigger: should, ambiguity: 'low' });
    writeFileSync(join(root, 'fx', 'alpha.json'), JSON.stringify({ skill: 'alpha', questions: [q('mine', 'question about what I staged', true), q('theirs', 'question for its own one', true)] }));
    const args = ['--trigger', '--install', 'alone', '--fixtures-dir', join(root, 'fx'), '--model', 'm', '--run', '--max-budget-usd', '9'];
    const r = run('eval:session', [...args, '--project', join(root, 'project'), '--results', join(root, 'p.jsonl')]);
    expect(r.code, r.all).toBe(0);
    expect(jsonl(join(root, 'p.jsonl')).map((x) => [x.id, x.right, x.opened])).toEqual([['mine', true, ['alpha-guide']], ['theirs', false, ['alpha']]]);
    expect(existsSync(join(root, 'project', '.claude'))).toBe(false);
    expect(seen()[0].args.join(' ')).toMatch(/--disallowedTools \S*SendUserFile/);
    expect(run('eval:session', args).all).toContain('No --project: the sessions start in an empty folder');
    expect(run('eval:session', [...args, '--project', join(root, 'nowhere')]).code).toBe(2);
  });
});
