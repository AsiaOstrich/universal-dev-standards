/**
 * E2E: straight after `uds init`, `uds check` said no upstream standard was missing and, on the next line, that two
 * recommended standards were not installed. Both were true and they read as a contradiction. The lines now say which
 * set each one counts: the first only what `uds init` installs, the second that the two are optional.
 *
 * What `uds init` installs is unchanged: the two recommended standards are still not copied.
 *
 * Cut points:
 *   cli/src/commands/check.js  printAvailableStandardsCheckLine   // wire:check-prints-available-standards
 */

import { it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const IDS = 'turn-completion-integrity, pipeline-security-gates';

let root;
let home;
let dir;

function run(args) {
  const env = { ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', UDS_NO_UPDATE_CHECK: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
  delete env.UDS_SKILLS_SOURCE_DIR;
  delete env.VITEST;
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: 'utf8', timeout: 180000, env });
  return { status: r.status, text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-optional-wording-'));
  home = isolatedHome();
  dir = join(root, 'fresh');
  mkdirSync(dir, { recursive: true });
  const r = run(['--ui-lang', 'en', 'init', '-y', '--skills-location', 'none']);
  expect(r.status, r.text).toBe(0);
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  home?.cleanup?.();
});

it('uds check right after uds init: none missing among the defaults, and the two others are called optional', () => {
  const r = run(['--ui-lang', 'en', 'check', '--offline']);
  expect(r.status, r.text).toBe(0);
  expect(r.text).toContain('Upstream standards not installed: none (counting the standards `uds init` installs by default)');
  expect(r.text).toContain(`Optional: 2 recommended core standard(s) not installed (${IDS}) — \`uds init\` does not install them by default; if you want them, \`uds update --plan\` shows the install commands`);
  expect(existsSync(join(dir, '.standards', 'turn-completion-integrity.ai.yaml')), 'the install scope did not change').toBe(false);
});

it.each([
  ['zh-tw', '上游有、專案沒裝的標準：沒有（只計 `uds init` 預設會裝的）', '選用：有 2 個建議安裝的 core 標準未安裝'],
  ['zh-cn', '上游有、项目没装的标准：没有（只计 `uds init` 默认会装的）', '可选：有 2 个建议安装的 core 标准未安装']
])('uds check says the same in %s', (lang, none, optional) => {
  const r = run(['--ui-lang', lang, 'check', '--offline']);
  expect(r.status, r.text).toBe(0);
  expect(r.text).toContain(none);
  expect(r.text).toContain(optional);
});

it('uds update --plan and uds audit --friction call them optional too', () => {
  const plan = run(['--ui-lang', 'en', 'update', '--plan', '--offline']);
  expect(plan.status, plan.text).toBe(0);
  expect(plan.text).toContain('Recommended core standards, not installed (2) — optional: `uds init` does not install them by default');

  const friction = run(['--ui-lang', 'en', 'audit', '--friction', '--offline']);
  expect(friction.status, friction.text).toBe(0);
  expect(friction.text).toContain('2 recommended core standard(s) not installed (optional)');
});
