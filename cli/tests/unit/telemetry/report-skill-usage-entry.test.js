// `uds report` skills section through the product entry (dev-platform DEC-161 D2, board L3).
//
// Every arm does what an adopter does, with the real CLI in a throwaway project:
//   1. `uds init -y --with-hooks --skills-location project` (the project installs the skills and, because
//      ai-instruction-standards is installed by default, the PreToolUse `Skill` hook);
//   2. run THE COMMAND `.claude/settings.json` wires for `Skill`, from the project folder, with the stdin payload a
//      Skill tool call carries (so the log is written by the real hook, not faked), plus one line written by hand
//      for a day outside the window;
//   3. run the real `uds report` and read its terminal output back.
// Expected counts are literals written out below; they are not computed from the report code.
//
// Wires that make this red when cut (cut the line, the named test fails):
//   cli/bin/uds.js                the formatSkillUsage(generateSkillUsageReport(...)) loop   // wire:report-prints-skill-usage
//   cli/src/commands/report.js    the `if (!existsSync(logPath))` branch returning noData    // wire:no-log-is-no-data-not-zero
//   cli/src/commands/report.js    the zero-call marking in formatSkillUsage                  // wire:zero-call-marking
//
// The test builds its own projects, so it passes when selected on its own.

import { describe, it, expect, afterEach, vi } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, realpathSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.setConfig({ testTimeout: 180_000 });

const CLI_ROOT = join(import.meta.dirname, '..', '..', '..');
const UDS = join(CLI_ROOT, 'bin', 'uds.js');

const temps = [];
const tmp = (p) => { const d = realpathSync(mkdtempSync(join(tmpdir(), p))); temps.push(d); return d; };
afterEach(() => { while (temps.length) rmSync(temps.pop(), { recursive: true, force: true }); });

const uds = (cwd, args, home) => {
  const r = spawnSync(process.execPath, [UDS, ...args], {
    cwd, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home, UDS_NO_UPDATE_CHECK: '1' },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}`, stdout: r.stdout };
};

/** A project `uds init` really ran in. A fresh HOME keeps the machine's own skills and settings out of it. */
function initProject(withHooks) {
  const root = tmp('uds-report-skills-');
  const home = tmp('uds-report-skills-home-');
  spawnSync('git', ['init', '-q'], { cwd: root });
  const args = ['init', '-y', '--skills-location', 'project', ...(withHooks ? ['--with-hooks'] : [])];
  const r = uds(root, args, home);
  expect(r.status, r.out).toBe(0);
  return { root, home };
}

function skillHookCommand(root) {
  const p = join(root, '.claude', 'settings.json');
  if (!existsSync(p)) return undefined;
  const entry = (JSON.parse(readFileSync(p, 'utf8')).hooks?.PreToolUse ?? []).find((e) => e.matcher === 'Skill');
  return entry?.hooks?.[0]?.command;
}

const skillCall = (skill) => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Skill', tool_input: { skill, args: '--token sk-live-1' } });

function runHook(root, command, stdin) {
  const [exe, ...args] = command.split(' ');
  const r = spawnSync(exe === 'node' ? process.execPath : exe, args, { cwd: root, input: stdin, encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
}

/** The report row of one skill: `name   <count>` plus an optional marker. */
const rowOf = (out, name) => out.split('\n').find((l) => l.startsWith(`${name} `));

describe('uds report, skills section', () => {
  it('uds report lists every installed skill with its model-initiated call count over the window, marks installed skills with zero calls, says counts are not evidence of effect, and reports no data rather than zero when the usage hook is not installed', () => {
    // --- Arm 1: the hook is installed. Calls recorded by the real hook, one old line written by hand. ---
    const { root, home } = initProject(true);
    const command = skillHookCommand(root);
    expect(command, 'setup: init --with-hooks wired a PreToolUse Skill hook').toBe('node scripts/hooks/log-skill-use.mjs');

    // Hook installed, nothing called yet: no data, and it says why. It is not a table of zeros.
    const fresh = uds(root, ['report'], home);
    expect(fresh.status, fresh.out).toBe(0);
    expect(fresh.stdout).toContain('model-initiated calls');
    expect(fresh.stdout).toContain('No data / 沒有資料: the skill-use hook is installed but no skill call has been recorded yet.');
    expect(rowOf(fresh.stdout, 'commit-standards'), 'no per-skill row before any call').toBeUndefined();

    runHook(root, command, skillCall('commit-standards'));
    runHook(root, command, skillCall('commit-standards'));
    runHook(root, command, skillCall('tdd-assistant'));
    runHook(root, command, skillCall('not-an-installed-skill'));
    runHook(root, command, 'this is not json');
    // A call from a day before the window.
    appendFileSync(join(root, '.standards', 'skill-use.jsonl'),
      `${JSON.stringify({ timestamp: '2020-03-01T00:00:00.000Z', skill_name: 'commit-standards' })}\n`);

    // Whole log: commit-standards 3 (2 now + 1 old), tdd-assistant 1.
    const all = uds(root, ['report'], home);
    expect(all.status, all.out).toBe(0);
    expect(all.stdout).toContain('Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數');
    expect(all.stdout).not.toMatch(/Installed skills: .*usage/i);
    expect(rowOf(all.stdout, 'commit-standards')).toMatch(/^commit-standards\s+3$/);
    expect(rowOf(all.stdout, 'tdd-assistant')).toMatch(/^tdd-assistant\s+1$/);

    // Window: the 2020 call falls out.
    const windowed = uds(root, ['report', '--since', '2021-01-01'], home);
    expect(windowed.status, windowed.out).toBe(0);
    expect(windowed.stdout).toContain('Window: calls recorded on or after 2021-01-01');
    expect(rowOf(windowed.stdout, 'commit-standards')).toMatch(/^commit-standards\s+2$/);
    expect(rowOf(windowed.stdout, 'tdd-assistant')).toMatch(/^tdd-assistant\s+1$/);

    // Every installed skill is listed, installed skills never called are marked, called ones are not.
    const installedOnDisk = ['ac-coverage', 'adr-assistant', 'brainstorm-assistant', 'code-review-assistant', 'testing-guide'];
    for (const name of installedOnDisk) {
      expect(existsSync(join(root, '.claude', 'skills', name, 'SKILL.md')), `setup: ${name} is installed`).toBe(true);
      expect(rowOf(windowed.stdout, name), `${name} has a row`).toMatch(new RegExp(`^${name}\\s+0\\s+<- zero calls / 零呼叫$`));
    }
    expect(rowOf(windowed.stdout, 'commit-standards')).not.toContain('zero calls');
    expect(rowOf(windowed.stdout, 'tdd-assistant')).not.toContain('zero calls');

    // Unreadable payloads and unknown skills are counted on their own lines, never as a skill row.
    expect(windowed.stdout).toContain('無法判讀的紀錄: 1');
    expect(windowed.stdout).toContain('不在已安裝清單內的呼叫: 1');
    expect(rowOf(windowed.stdout, 'unreadable'), 'unreadable is not a skill row').toBeUndefined();
    expect(rowOf(windowed.stdout, 'not-an-installed-skill'), 'an uninstalled skill gets no row').toBeUndefined();

    // The fixed sentence, in English and in Traditional Chinese.
    expect(windowed.stdout).toContain(
      "Counts are not evidence of effect (see ai-instruction-standards 'Judging a Skill by Its Effect'); for zero-call skills use the trigger eval to check whether they fail to trigger.");
    expect(windowed.stdout).toContain(
      '次數不代表有效（見 ai-instruction-standards〈Judging a Skill by Its Effect〉）；零呼叫的技能請用觸發評測確認是否叫不起來');

    // A bad window is an error, not a silent "everything".
    const bad = uds(root, ['report', '--since', 'last-week'], home);
    expect(bad.status).toBe(1);
    expect(bad.out).toContain('--since expects YYYY-MM-DD');

    // --- Arm 2: the hook is not installed. "No data", never a table of zero counts. ---
    const bare = initProject(false);
    expect(skillHookCommand(bare.root), 'setup: no Skill hook without --with-hooks').toBeUndefined();
    expect(existsSync(join(bare.root, '.claude', 'skills', 'commit-standards', 'SKILL.md')), 'setup: skills are installed, so zeros would be possible').toBe(true);
    const noHook = uds(bare.root, ['report'], bare.home);
    expect(noHook.status, noHook.out).toBe(0);
    expect(noHook.stdout).toContain('model-initiated calls');
    expect(noHook.stdout).toContain('No data / 沒有資料: the skill-use hook is not installed');
    expect(rowOf(noHook.stdout, 'commit-standards'), 'no zero row for a skill when nothing was ever recorded').toBeUndefined();
    expect(noHook.stdout).not.toContain('zero calls / 零呼叫');
  });
});
