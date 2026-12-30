/**
 * One session of the real Claude Code, for `eval:ablation` and `eval:trigger --real-session`.
 *
 * The session starts in the given folder with the skills found there and nothing of the person running it: no personal
 * settings, skills or CLAUDE.md, and no MCP server. Claude Code's own skills stay; they are the same in every arm.
 *
 * The output format was read on 2026-12-29 from the real `claude` 2.1.358, answered by a local stand-in for the API.
 * `UDS_EVAL_CLAUDE_BIN` names another program for tests; a `.mjs` file runs with the current node.
 */
import { spawn, spawnSync } from 'child_process';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

/** Bash is not in it: a question set can come from anywhere. `UDS_EVAL_ALLOWED_TOOLS` replaces the list. */
const DEFAULT_TOOLS = 'Skill,Read,Glob,Grep,Edit,Write';

/** Tools that reach a person, another session or an account. Some need no permission, so leaving them out of the allowed ones is not enough. */
const NEVER = 'SendUserFile,SendMessage,PushNotification,CronCreate,CronDelete,ScheduleWakeup,Workflow,SavePlugin,SuggestPluginInstall,SuggestSkills,SuggestConnectors,ShowOnboardingRolePicker,ReadNotifications,ListAgents';

/**
 * Put a skill where a session in `workdir` finds it. `skill.dir` brings the files that lie next to SKILL.md; the text is
 * the one given, because an arm may have changed it.
 */
export function installSkill(workdir, skill) {
  const target = join(workdir, '.claude', 'skills', skill.folder ?? skill.name);
  mkdirSync(target, { recursive: true });
  if (skill.dir && existsSync(skill.dir)) cpSync(skill.dir, target, { recursive: true });
  const frontmatter = ['---', `name: ${JSON.stringify(skill.name)}`, `description: ${JSON.stringify(skill.description)}`, '---', ''];
  writeFileSync(join(target, 'SKILL.md'), `${frontmatter.join('\n')}\n${skill.body}\n`);
}

/**
 * A session names a skill by its folder or by its `name`. The list a session starts with holds the folders, and Claude
 * Code's own skills: a `name` that is in that list and is not our folder is Claude Code's (it ships a `code-review`).
 */
export function openedSkill({ skills, listed = [] }, skill) {
  return skills.some((o) => o === skill.folder || (!listed.includes(o) && (o === skill.name || o === skill.key))); // wire:session-tells-own-skills-apart
}

/** Ends the whole session: on Windows `claude` may be a .cmd whose child outlives it. */
function end(child) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  else child.kill('SIGKILL');
}

/**
 * What a finished session said. Throws when it cannot be read or the session itself failed: that is no answer, right or wrong.
 * @returns {{text: string, skills: string[], listed: string[], tokens: number, seconds: number, costUsd: number|null}} `skills` in the order they were opened, `listed` as the session began with them
 */
export function readSession(stdout, { mayStopEarly = false } = {}) {
  const events = [];
  for (const line of stdout.split('\n')) {
    if (line.trim() === '') continue;
    try { events.push(JSON.parse(line)); } catch { throw new Error('claude printed a line that is not JSON'); }
  }
  const last = events.findLast((e) => e.type === 'result');
  if (!last) throw new Error('claude ended without a result');
  // Stopping after the first turn is what `maxTurns: 1` asks for.
  if (last.is_error && !(mayStopEarly && last.subtype === 'error_max_turns')) {
    const error = new Error(`claude reported ${last.subtype ?? 'an error'}${last.api_error_status ? ` (API ${last.api_error_status})` : ''}`);
    throw Object.assign(error, { costUsd: last.total_cost_usd });
  }
  const u = last.usage;
  if (!u || !Number.isFinite(u.input_tokens) || !Number.isFinite(u.output_tokens)) throw new Error('claude gave no token usage');
  const skills = events.filter((e) => e.type === 'assistant' && !e.parent_tool_use_id)
    .flatMap((e) => e.message?.content ?? [])
    .filter((c) => c.type === 'tool_use' && c.name === 'Skill')
    .map((c) => String(c.input?.skill ?? ''));
  return {
    text: typeof last.result === 'string' ? last.result : '',
    skills: [...new Set(skills)],
    listed: events.find((e) => e.type === 'system' && e.subtype === 'init')?.skills ?? [],
    tokens: u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + u.output_tokens,
    seconds: (last.duration_ms ?? 0) / 1000,
    costUsd: Number.isFinite(last.total_cost_usd) ? last.total_cost_usd : null,
  };
}

/** @returns {Promise<{timedOut: true}|ReturnType<typeof readSession>>} */
export function runSession({ workdir, prompt, model, timeoutSeconds, maxCostUsd = null, maxTurns = null, tools = process.env.UDS_EVAL_ALLOWED_TOOLS || DEFAULT_TOOLS, bin = process.env.UDS_EVAL_CLAUDE_BIN || 'claude' }) {
  const args = [
    '--print', '--output-format', 'stream-json', '--verbose', '--model', model,
    '--setting-sources', 'project', '--strict-mcp-config', '--no-session-persistence',
    '--permission-mode', 'acceptEdits', '--allowedTools', tools, '--disallowedTools', NEVER,
    ...(maxCostUsd === null ? [] : ['--max-budget-usd', String(maxCostUsd)]),
    ...(maxTurns === null ? [] : ['--max-turns', String(maxTurns)]),
  ];
  const script = /\.[cm]?js$/i.test(bin);
  return new Promise((resolve, reject) => {
    const child = spawn(script ? process.execPath : bin, script ? [bin, ...args] : args, {
      cwd: workdir,
      // The program is a .cmd on Windows. The question goes through stdin, never through the shell.
      shell: process.platform === 'win32' && !script,
      env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' },
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; end(child); }, timeoutSeconds * 1000);
    child.stdout.setEncoding('utf8').on('data', (d) => { stdout += d; });
    child.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; });
    child.stdin.on('error', () => { /* the program ended before it read the question; its exit says why */ });
    child.on('error', (error) => { clearTimeout(timer); reject(new Error(`cannot start ${bin}: ${error.code ?? error.message}`)); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (timedOut) return resolve({ timedOut: true });
      try {
        resolve(readSession(stdout, { mayStopEarly: maxTurns !== null }));
      } catch (error) {
        reject(Object.assign(new Error(`${error.message}${code ? `, exit ${code}` : ''}${stderr.trim() ? `: ${stderr.trim().split('\n')[0].slice(0, 200)}` : ''}`), { costUsd: error.costUsd }));
      }
    });
    child.stdin.end(prompt);
  });
}
