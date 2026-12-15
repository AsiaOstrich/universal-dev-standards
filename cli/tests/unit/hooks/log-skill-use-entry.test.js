// log-skill-use.mjs through the product entry (dev-platform DEC-161 D2, board L2).
//
// The hook is declared by the `enforcement:` block of ai/standards/ai-instruction-standards.ai.yaml, so it exists in a
// project only when that standard is installed AND the adopter runs `uds update --with-hooks`. Every test here does
// what an adopter does:
//   1. a project that has ai-instruction-standards installed (manifest + the standard file);
//   2. the real CLI: `uds update --with-hooks`;
//   3. read the installed `.claude/settings.json` to find the PreToolUse `Skill` command, and run THAT command,
//      from the project folder, with the stdin payload Claude Code sends for a Skill tool call;
//   4. read `.standards/skill-use.jsonl` back.
// Expected lines are written out as literals, not computed from the hook.
//
// Wires that make these red when cut (cut the line, the named tests fail):
//   ai/standards/ai-instruction-standards.ai.yaml   the whole top-level `enforcement:` block (nothing is installed)
//   scripts/hooks/log-skill-use.mjs                 appendJsonlCapped(process.cwd(), SKILL_USE_FILE, record);  // wire:hook-writes-skill-use-log
//
// Every test builds its own project, so each passes when selected on its own.

import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, realpathSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const CLI_ROOT = join(import.meta.dirname, '..', '..', '..');
const UDS = join(CLI_ROOT, 'bin', 'uds.js');
const STANDARD_FILE = join(CLI_ROOT, '..', 'ai', 'standards', 'ai-instruction-standards.ai.yaml');
const LOG = '.standards/skill-use.jsonl';

// What a Skill tool call looks like to a PreToolUse hook: `tool_input.skill` is the name, `tool_input.args` what the
// model passed. [UNVERIFIED against a live Claude Code run: the field names come from the Skill tool's input schema.]
const USER_NAME = 'alice-private-user';
const SECRET_ARGS = `--token sk-live-9f8e7d --file /home/${USER_NAME}/.ssh/id_rsa`;
const skillPayload = (skill, args = SECRET_ARGS) => JSON.stringify({
  session_id: 's-1',
  cwd: `/home/${USER_NAME}/project`,
  user: { name: USER_NAME },
  hook_event_name: 'PreToolUse',
  tool_name: 'Skill',
  tool_input: { skill, args },
});

const temps = [];
const tmp = (p) => { const d = realpathSync(mkdtempSync(join(tmpdir(), p))); temps.push(d); return d; };
afterEach(() => { while (temps.length) rmSync(temps.pop(), { recursive: true, force: true }); });

const put = (root, rel, content = '') => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  return p;
};

/** A project that `uds init` already ran in, with the given standards installed (manifest AND the file on disk). */
function projectWith(standardIds) {
  const root = tmp('uds-skill-use-');
  put(root, '.standards/manifest.json', JSON.stringify({
    version: '3.3.0',
    upstream: { repo: 'AsiaOstrich/universal-dev-standards', version: '6.13.1', installed: '2026-09-01T00:00:00.000Z' },
    format: 'ai',
    standards: standardIds.map((id) => `.standards/${id}.ai.yaml`),
    extensions: [], integrations: ['claude-code'], aiTools: [], options: {},
  }, null, 2));
  mkdirSync(join(root, '.claude'), { recursive: true });
  if (standardIds.includes('ai-instruction-standards')) {
    copyFileSync(STANDARD_FILE, join(root, '.standards', 'ai-instruction-standards.ai.yaml'));
  }
  return root;
}

function updateWithHooks(root) {
  const r = spawnSync(process.execPath, [UDS, 'update', '--with-hooks'], {
    cwd: root, encoding: 'utf8', env: { ...process.env, UDS_NO_UPDATE_CHECK: '1' },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

/** The command `.claude/settings.json` wires for PreToolUse `Skill`, or undefined. */
function skillHookCommand(root) {
  const p = join(root, '.claude', 'settings.json');
  if (!existsSync(p)) return undefined;
  const settings = JSON.parse(readFileSync(p, 'utf8'));
  const entry = (settings.hooks?.PreToolUse ?? []).find((e) => e.matcher === 'Skill');
  return entry?.hooks?.[0]?.command;
}

/** Run the installed command as Claude Code would: from the project folder, payload on stdin. */
function runHook(root, command, stdin) {
  const [exe, ...args] = command.split(' ');
  const env = { ...process.env, USER: USER_NAME, USERNAME: USER_NAME, NODE_PATH: '', NODE_OPTIONS: '' };
  const r = spawnSync(exe === 'node' ? process.execPath : exe, args, { cwd: root, env, input: stdin, encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

const logLines = (root) => {
  const p = join(root, LOG);
  return existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter((l) => l !== '') : [];
};

describe('log-skill-use as the PreToolUse Skill hook declared by ai-instruction-standards', () => {
  it('in a project that installed ai-instruction-standards, after uds update --with-hooks a Skill tool call through the PreToolUse hook declared by that standard appends one line with time and skill name only, never the user name or the skill arguments, and a malformed payload is recorded as unreadable instead of as a blank skill', () => {
    const root = projectWith(['ai-instruction-standards']);
    const update = updateWithHooks(root);
    expect(update.status, update.out).toBe(0);

    const command = skillHookCommand(root);
    expect(command, `setup: --with-hooks wired a PreToolUse Skill hook\n${update.out}`).toBe('node scripts/hooks/log-skill-use.mjs');
    expect(logLines(root), 'setup: nothing is logged before a skill is called').toEqual([]);

    // A Skill call: one line, time + skill name, and nothing of the user or the arguments.
    const before = Date.now();
    const call = runHook(root, command, skillPayload('commit-standards'));
    const after = Date.now();
    expect(call.status, call.stderr).toBe(0);
    const lines = logLines(root);
    expect(lines).toHaveLength(1);
    const entry = JSON.parse(lines[0]);
    expect(Object.keys(entry).sort()).toEqual(['skill_name', 'timestamp']);
    expect(entry.skill_name).toBe('commit-standards');
    expect(new Date(entry.timestamp).toISOString()).toBe(entry.timestamp);
    expect(Date.parse(entry.timestamp)).toBeGreaterThanOrEqual(before - 1000);
    expect(Date.parse(entry.timestamp)).toBeLessThanOrEqual(after + 1000);
    const raw = readFileSync(join(root, LOG), 'utf8');
    for (const leak of [USER_NAME, 'sk-live-9f8e7d', 'id_rsa', '--token', 'args']) {
      expect(raw, `the log must not contain "${leak}"`).not.toContain(leak);
    }

    // A payload that cannot be read: still one more line, marked unreadable, never a blank skill name. Never blocks.
    const bad = runHook(root, command, '{this is not json');
    expect(bad.status, 'a malformed payload must not block the tool call').toBe(0);
    const empty = runHook(root, command, '');
    expect(empty.status).toBe(0);
    const blank = runHook(root, command, skillPayload(''));
    expect(blank.status).toBe(0);
    const after3 = logLines(root).map((l) => JSON.parse(l));
    expect(after3).toHaveLength(4);
    expect(after3.slice(1).map((e) => e.skill_name)).toEqual(['unreadable', 'unreadable', 'unreadable']);
    for (const e of after3) {
      expect(e.skill_name, 'no line has a blank skill name').not.toBe('');
      expect(Object.keys(e).sort()).toEqual(['skill_name', 'timestamp']);
    }
    expect(readFileSync(join(root, LOG), 'utf8')).not.toContain(USER_NAME);
  });

  it('a skill field that is really an argument string is recorded as unreadable, and its words are not written', () => {
    const root = projectWith(['ai-instruction-standards']);
    expect(updateWithHooks(root).status).toBe(0);
    const command = skillHookCommand(root);
    expect(command, 'setup: hook wired').toBe('node scripts/hooks/log-skill-use.mjs');

    const r = runHook(root, command, skillPayload('commit-standards --token sk-live-9f8e7d', ''));

    expect(r.status).toBe(0);
    expect(logLines(root).map((l) => JSON.parse(l).skill_name)).toEqual(['unreadable']);
    expect(readFileSync(join(root, LOG), 'utf8')).not.toContain('sk-live-9f8e7d');
  });

  it('a project without ai-instruction-standards gets no skill hook from --with-hooks (opt-in follows the standard)', () => {
    const root = projectWith(['logging']);
    const update = updateWithHooks(root);
    expect(update.status, update.out).toBe(0);

    expect(skillHookCommand(root), 'the Skill hook belongs to ai-instruction-standards only').toBeUndefined();
    expect(readFileSync(join(root, '.claude', 'settings.json'), 'utf8'), 'control: --with-hooks did wire the other standard').toContain('check-logging-standard.mjs');
  });

  it('a log that cannot be written does not change the verdict: exit 0, one line on stderr', () => {
    const root = projectWith(['ai-instruction-standards']);
    expect(updateWithHooks(root).status).toBe(0);
    const command = skillHookCommand(root);
    expect(command, 'setup: hook wired').toBe('node scripts/hooks/log-skill-use.mjs');
    // A folder where the file should be makes every append fail, on every platform.
    mkdirSync(join(root, LOG), { recursive: true });

    const r = runHook(root, command, skillPayload('commit-standards'));

    expect(r.status, 'a failed write must not block the skill call').toBe(0);
    expect(r.stderr).toContain('[uds] could not write .standards/skill-use.jsonl');
  });

  it('the log is cut to its newer half above 2MB, by the same writer the telemetry record uses', () => {
    const root = projectWith(['ai-instruction-standards']);
    expect(updateWithHooks(root).status).toBe(0);
    const command = skillHookCommand(root);
    expect(command, 'setup: hook wired').toBe('node scripts/hooks/log-skill-use.mjs');
    // 20,000 old lines of ~110 bytes each is over 2MB; line i carries skill_name "old-<i>".
    const old = Array.from({ length: 20000 }, (_, i) => JSON.stringify({ timestamp: '2026-01-01T00:00:00.000Z', skill_name: `old-${i}`, pad: 'x'.repeat(50) }));
    put(root, LOG, `${old.join('\n')}\n`);
    expect(readFileSync(join(root, LOG)).length, 'setup: the file is over the cap').toBeGreaterThan(2 * 1024 * 1024);

    const r = runHook(root, command, skillPayload('commit-standards'));

    expect(r.status).toBe(0);
    const names = logLines(root).map((l) => JSON.parse(l).skill_name);
    expect(names).toHaveLength(10001);
    expect(names[0], 'the older half is gone').toBe('old-10000');
    expect(names.at(-1)).toBe('commit-standards');
  });
});
