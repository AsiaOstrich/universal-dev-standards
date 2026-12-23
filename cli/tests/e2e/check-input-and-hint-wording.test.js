/**
 * E2E: three commands that answered something other than what was asked.
 *
 *   - `uds check --now <bad date>` silently used today and exited 0, so a caller believed the date was pinned.
 *   - `uds update --dismiss-hint commit-msg-hook` says "do not ask again", and `uds check` went on asking.
 *   - `uds skill-rewrite tdd-assistant` called the skill "tdd", a name that is neither what was typed nor the overlay file.
 *
 * Every case runs the real CLI in throwaway git projects with a throwaway HOME. Expected lines are written here.
 *
 * Cut points:
 *   cli/src/commands/check.js          ... // wire:check-refuses-bad-now
 *   cli/src/commands/check.js          ... // wire:check-stops-asking-after-dismiss
 *   cli/src/commands/skill-rewrite.js  ... // wire:rewrite-names-skill-folder
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const ASKING = 'Turn it on with `uds update --git-hooks`';

let root;
let home;

function env() {
  const e = { ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', UDS_NO_UPDATE_CHECK: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
  delete e.UDS_SKILLS_SOURCE_DIR;
  delete e.VITEST; // init skips the git hooks when it runs inside the test runner
  return e;
}

function run(args, cwd) {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', timeout: 180000, env: env() });
  return { status: r.status, stdout: stripAnsi(r.stdout), stderr: stripAnsi(r.stderr), text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}

/** A git project set up by `uds init`, with no skills (nothing here needs them). */
function project(name) {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  const gitInit = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8', env: env() });
  expect(gitInit.status, gitInit.stderr).toBe(0);
  const r = run(['--ui-lang', 'en', 'init', '-y', '--skills-location', 'none'], dir);
  expect(r.status, r.text).toBe(0);
  return dir;
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-input-wording-'));
  home = isolatedHome();
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  home?.cleanup?.();
});

describe('uds check --now', () => {
  let dir;
  beforeAll(() => { dir = project('now'); });

  it('refuses a value that is not a real YYYY-MM-DD day with exit 1 and judges nothing', () => {
    for (const bad of ['2026-9-1', '2026-02-30', 'yesterday', '']) {
      const r = run(['--ui-lang', 'en', 'check', '--offline', '--now', bad], dir);
      expect(r.status, `--now "${bad}"\n${r.text}`).toBe(1);
      expect(r.stderr).toContain(`error: --now expects YYYY-MM-DD, got "${bad}"`);
      expect(r.stdout, `--now "${bad}" printed a check result`).not.toContain('File Integrity');
    }
  });

  it('refuses it in the --json form too, printing no report', () => {
    const r = run(['check', '--offline', '--json', '--now', '2026-9-1'], dir);
    expect(r.status, r.text).toBe(1);
    expect(r.stderr).toContain('error: --now expects YYYY-MM-DD, got "2026-9-1"');
    expect(r.stdout.trim()).toBe('');
  });

  it('accepts a real day and runs the check', () => {
    const r = run(['--ui-lang', 'en', 'check', '--offline', '--now', '2028-02-29'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.stdout).toContain('File Integrity');
  });
});

describe('uds update --dismiss-hint commit-msg-hook', () => {
  it('makes uds check stop asking to turn the hook on, while still saying commit messages are not checked', () => {
    const dir = project('dismiss');
    rmSync(join(dir, '.git', 'hooks', 'commit-msg'));

    const before = run(['--ui-lang', 'en', 'check', '--offline'], dir);
    expect(before.status, before.text).toBe(0);
    expect(before.stdout).toContain(ASKING);

    const dismiss = run(['--ui-lang', 'en', 'update', '--dismiss-hint', 'commit-msg-hook', '--offline'], dir);
    expect(dismiss.status, dismiss.text).toBe(0);

    const after = run(['--ui-lang', 'en', 'check', '--offline'], dir);
    expect(after.status, after.text).toBe(0);
    expect(after.stdout).not.toContain(ASKING);
    expect(after.stdout).not.toContain('--no-git-hooks');
    expect(after.stdout).toContain('[commit-msg] this clone has no git commit-msg hook, so commit messages are NOT checked (you asked not to be reminded).');

    const tw = run(['--ui-lang', 'zh-tw', 'check', '--offline'], dir);
    expect(tw.stdout).toContain('提交訊息沒有被檢查（你已選擇不再提示）。');
  });
});

describe('uds skill-rewrite names the skill by its folder, as typed and as written to disk', () => {
  let dir;
  beforeAll(() => {
    dir = join(root, 'rewrite');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'candidate.md'), '## answer-briefly\n\nAnswer in at most two sentences.\n');
  });

  const measurements = (name, scores) => {
    const file = join(dir, name);
    writeFileSync(file, JSON.stringify({
      skill: 'tdd-assistant', tier: 'fast', model: 'made-up-local-7b', measured_at: '2026-12-02', ...scores
    }));
    return file;
  };

  it.each(['tdd-assistant', 'tdd'])('says "tdd-assistant" when the rewrite would be adopted (typed: %s)', (typed) => {
    const file = measurements('better.json', { original: 0.6, rewritten: 0.8, sections: { 'answer-briefly': { before: 0.6, after: 0.8 } } });
    const r = run(['skill-rewrite', typed, '--candidate', 'candidate.md', '--measurements', file, '--dry-run'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.stdout).toContain('Rewrite of tdd-assistant would adopt:');
    expect(existsSync(join(dir, '.uds'))).toBe(false);
  });

  it('says "tdd-assistant" when the rewrite is rejected', () => {
    const file = measurements('worse.json', { original: 0.8, rewritten: 0.6, sections: { 'answer-briefly': { before: 0.8, after: 0.6 } } });
    const r = run(['skill-rewrite', 'tdd-assistant', '--candidate', 'candidate.md', '--measurements', file], dir);
    expect(r.status, r.text).toBe(1);
    expect(r.stdout).toContain('Rewrite of tdd-assistant rejected.');
  });
});
