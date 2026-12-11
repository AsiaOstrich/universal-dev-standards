/**
 * E2E: four screens that stayed in English under `--ui-lang zh-tw` (GitHub issue #344, found in the 7.0.0-beta.1
 * acceptance on Windows):
 *
 *   1. `uds quickstart`          the whole screen: prompt, workflow names, descriptions, step descriptions, tip
 *   2. `uds audit --report`      the "Send this report as a public issue ...?" question and the report body
 *   3. the pre-commit check      the `[test-change]` warning (the check `uds init` wires into the pre-commit hook)
 *   4. `uds skills`              the "Project Level", "Path:" and "Skills (N):" labels
 *
 * Every test runs the real CLI (`node cli/bin/uds.js --ui-lang zh-tw ...`, a staged copy so a mutation of the source is
 * what runs) in a throwaway project and reads back the Chinese text it printed. None of them calls a message table.
 *
 * Wires that make these red when cut (one line of CLI source each; the mutation done for each is in the commit message):
 *   1. cli/src/commands/quickstart.js        `const text = t().commands.quickstart; // wire:quickstart-follows-ui-language`
 *   2. cli/src/commands/audit.js             `message: fill(msg.confirmSend, { repo: REPO }), // wire:audit-report-confirms`
 *      cli/src/utils/feedback-reporter.js    `const text = audit.report; // wire:report-body-follows-ui-language`
 *   3. cli/src/utils/test-change-check.js    `const text = t().commands.testChange; // wire:test-change-follows-ui-language`
 *   4. cli/src/commands/skills.js            `const msg = t().commands.skills;`, `location: msg.levelProject, // wire:skills-level-follows-ui-language`,
 *                                            `${msg.pathLabel}: ${install.path}` and `fill(msg.skillsHeading, ...)`
 */

import { it, expect, afterAll } from 'vitest';
import { mkdirSync, readFileSync, writeFileSync, existsSync, chmodSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, runInPty, ptyAvailable, installCliShim } from '../utils/xspec-482.js';

const h = createHarness('issue344');
afterAll(() => h.cleanup());
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf-8');

/** English phrases that must not be left on a screen that was asked for in Chinese. */
const expectNoEnglish = (text, phrases) => {
  for (const phrase of phrases) expect(text, `still English: ${phrase}`).not.toContain(phrase);
};

// ── 1. uds quickstart ────────────────────────────────────────────────────────

const QUICKSTART_ENGLISH = [
  'UDS Quickstart Guide', 'Select a workflow', 'Quick Spec', 'Lightweight spec', 'Create micro-spec from intent',
  'Full SDD Spec Flow', 'Red-Green-Refactor cycle', 'Check Project Health', 'Deep health diagnosis', 'Tip:', 'Nothing here can answer'
];

it('uds quickstart --ui-lang zh-tw prints every workflow name, description, step and the tip in Traditional Chinese when nothing can answer the prompt (#344)', async () => {
  const run = await h.runCli(['quickstart'], h.makeDir('quickstart'), { ui: 'zh-tw' });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expectNoEnglish(text, QUICKSTART_ENGLISH);
  expect(text).toContain('UDS 快速上手指南');
  expect(text).toContain('這裡無法回答問題（不是終端機），所以列出全部流程。');
  expect(text).toContain('快速規格 → 實作（微規格）');
  expect(text).toContain('簡單功能或修正用的輕量規格');
  expect(text).toContain('由需求描述建立微規格');
  expect(text).toContain('完整 SDD 規格流程（加強版）');
  expect(text).toContain('測試驅動開發（TDD）');
  expect(text).toContain('檢查專案健康狀態');
  expect(text).toContain('深入的健康診斷');
  expect(text).toContain('提示：在終端機中執行「uds quickstart」可只挑選一個流程。');
  // the commands themselves are commands, not prose: they stay as they are
  expect(text).toContain('uds spec create "your feature"');
  expect(text).toContain('uds check --i18n');
}, 120000);

it('uds quickstart --ui-lang zh-tw asks "which workflow" in Chinese, lists the choices in Chinese and ends with the Chinese tip (#344)', async () => {
  const run = await h.runCli(['quickstart'], h.makeDir('quickstart-driven'), { ui: 'zh-tw', drive: () => '\r' });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expectNoEnglish(text, ['Quickstart Guide', 'Select a workflow', 'Which workflow', 'Lightweight spec', 'Tip:']);
  expect(text).toContain('UDS 快速上手指南');
  expect(text).toContain('選擇一個流程，查看建議的指令：');
  expect(text).toContain('你想照哪個流程進行？');
  expect(text).toContain('簡單功能或修正用的輕量規格'); // the highlighted choice's description
  expect(text).toContain('由需求描述建立微規格'); // the chosen (first) workflow's first step
  expect(text).toContain('提示：依序執行每個指令。隨時執行「uds quickstart」可再看到這份指南。');
}, 120000);

it('uds quickstart --ui-lang zh-cn says the same screen in Simplified Chinese (#344)', async () => {
  const run = await h.runCli(['quickstart'], h.makeDir('quickstart-cn'), { ui: 'zh-cn' });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expectNoEnglish(text, QUICKSTART_ENGLISH);
  expect(text).toContain('UDS 快速上手指南');
  expect(text).toContain('这里无法回答问题（不是终端），所以列出全部流程。');
  expect(text).toContain('简单功能或修正用的轻量规格');
  expect(text).toContain('提示：在终端中运行“uds quickstart”可只挑选一个流程。');
}, 120000);

it('uds quickstart in English is unchanged (#344, control)', async () => {
  const run = await h.runCli(['quickstart'], h.makeDir('quickstart-en'), { ui: 'en' });
  const text = out(run);
  expect(text).toContain('UDS Quickstart Guide');
  expect(text).toContain('Lightweight spec for simple features/fixes');
  expect(text).toContain('Tip: Run "uds quickstart" in a terminal to pick one workflow.');
}, 120000);

// ── 2. uds audit --report ────────────────────────────────────────────────────

/** A project with one audit finding (a standard file edited by hand) and a stand-in `gh` that records what it is asked to create. */
async function auditProject() {
  const dir = await h.newProject();
  writeFileSync(join(dir, '.standards', 'testing.ai.yaml'), `${read(dir, '.standards/testing.ai.yaml')}\n# edited\n`);
  const bin = h.makeDir('fake-bin');
  const log = join(bin, 'gh.log');
  const gh = join(bin, 'gh');
  writeFileSync(gh, `#!/bin/sh\necho "$@" >> "${log}"\ncase "$1 $2" in "auth status") exit 0;; esac\necho "https://example.invalid/issues/1"\n`);
  chmodSync(gh, 0o755);
  const env = { ...gitEnv(h.makeDir('audit-home')), PATH: `${bin}:${process.env.PATH}` };
  return { dir, log, env };
}
const askedGh = (log) => (existsSync(log) ? readFileSync(log, 'utf-8') : '');

const AUDIT_REPORT_ENGLISH = [
  'Send this report as a public issue', 'This is the report that will be sent', 'Not sent. Nothing was submitted',
  '### Friction Reports', '### Health Issues', '**UDS Version**', '**Node Version**', 'Labels:'
];

it('uds audit --report --ui-lang zh-tw asks "send this report as a public issue" in Chinese, shows the report body in Chinese, and "no" sends nothing (#344)', async (ctx) => {
  if (!ptyAvailable()) ctx.skip();
  const p = await auditProject();
  const run = runInPty({
    cmd: [process.execPath, h.cliPath(), '--ui-lang', 'zh-tw', 'audit', '--report'], cwd: p.dir, env: p.env, cols: 140, rows: 60, timeout: 40,
    script: [
      { expect: '選擇要提交的發現', send: '\r' },
      { expect: '補充說明', send: '\r' },
      { expect: '以公開 issue 送出到', send: 'n\r' }
    ]
  });
  expect(run.timedOut, run.out).toBe(false);
  expect(run.unanswered, `every prompt was reached: ${run.out}`).toEqual([]);
  expectNoEnglish(run.out, AUDIT_REPORT_ENGLISH);
  expect(run.out).toContain('這是即將送出的報告：');
  expect(run.out).toContain('標題：[Audit]');
  expect(run.out).toContain('標籤：audit-friction');
  expect(run.out).toContain('### 摩擦回報');
  expect(run.out).toContain('**UDS 版本**');
  expect(run.out).toContain('testing.ai.yaml');
  expect(run.out).toContain('要將這份報告以公開 issue 送出到 AsiaOstrich/universal-dev-standards 嗎？');
  expect(run.out).toContain('未送出，沒有提交任何東西。');
  expect(askedGh(p.log), 'gh was not asked to create anything').not.toContain('issue create');
}, 240000);

it('uds audit --report --ui-lang zh-tw: answering "yes" sends exactly the Chinese text it showed, and says so in Chinese (#344)', async (ctx) => {
  if (!ptyAvailable()) ctx.skip();
  const p = await auditProject();
  const run = runInPty({
    cmd: [process.execPath, h.cliPath(), '--ui-lang', 'zh-tw', 'audit', '--report'], cwd: p.dir, env: p.env, cols: 140, rows: 60, timeout: 40,
    script: [
      { expect: '選擇要提交的發現', send: '\r' },
      { expect: '補充說明', send: '\r' },
      { expect: '以公開 issue 送出到', send: 'y\r' }
    ]
  });
  expect(run.timedOut, run.out).toBe(false);
  expect(run.out).toContain('已建立 issue：https://example.invalid/issues/1');
  expect(run.out).not.toContain('Issue created');
  const asked = askedGh(p.log);
  expect(asked, 'gh was asked to create the issue').toContain('issue create');
  expect(asked).toContain('--title [Audit]');
  expect(asked, 'the body gh was given is the Chinese one that was shown').toContain('### 摩擦回報');
  // what was sent is what was shown: the Chinese heading of the body is on the screen before the question
  expect(run.out.indexOf('### 摩擦回報')).toBeLessThan(run.out.indexOf('以公開 issue 送出到'));
}, 240000);

it('uds audit --report --dry-run --ui-lang zh-tw prints the report body (headings, labels, friction type) in Traditional Chinese (#344)', async () => {
  const p = await auditProject();
  const run = await h.runCli(['audit', '--report', '--dry-run', '--offline'], p.dir, { ui: 'zh-tw' });
  const text = out(run);
  expectNoEnglish(text, AUDIT_REPORT_ENGLISH);
  expect(text).toContain('預覽模式 — 未建立 issue');
  expect(text).toContain('## UDS Audit Feedback | UDS 審計回饋');
  expect(text).toContain('**UDS 版本**');
  expect(text).toContain('**Node 版本**');
  expect(text).toContain('**作業系統**');
  expect(text).toContain('### 摩擦回報');
  expect(text).toContain('**testing.ai.yaml** — 已修改');
  expect(text).toContain('標題：[Audit] 1 項摩擦');
}, 120000);

it('uds audit --report --dry-run --ui-lang zh-cn prints the report body in Simplified Chinese (#344)', async () => {
  const p = await auditProject();
  const run = await h.runCli(['audit', '--report', '--dry-run', '--offline'], p.dir, { ui: 'zh-cn' });
  const text = out(run);
  expectNoEnglish(text, AUDIT_REPORT_ENGLISH);
  expect(text).toContain('**UDS 版本**');
  expect(text).toContain('**操作系统**');
  expect(text).toContain('### 摩擦反馈');
  expect(text).toContain('**testing.ai.yaml** — 已修改');
}, 120000);

it('uds audit --report --dry-run in English still prints the English report body (#344, control)', async () => {
  const p = await auditProject();
  const run = await h.runCli(['audit', '--report', '--dry-run', '--offline'], p.dir, { ui: 'en' });
  const text = out(run);
  expect(text).toContain('### Friction Reports');
  expect(text).toContain('**UDS Version**');
  expect(text).toContain('**testing.ai.yaml** — Modified');
  expect(text).toContain('Title: [Audit] 1 frictions');
}, 120000);

// ── 3. the pre-commit [test-change] warning ──────────────────────────────────

const TEST_CHANGE_ENGLISH = [
  'This commit changes', 'touches no test file', 'Warning only', 'code files changed without a test change', 'A change to behavior needs a test',
  'Record the exemption', 'To make this block the commit', 'BLOCKED'
];

/** A project (git repo) with one source file staged and no test staged. */
async function stagedSourceProject({ policy } = {}) {
  const dir = await h.newProject();
  const env = gitEnv(h.makeDir('git-home'));
  expect(runProgram('git', ['init', '-q', '-b', 'main'], dir, env).code).toBe(0);
  mkdirSync(join(dir, 'src'), { recursive: true });
  writeFileSync(join(dir, 'src', 'app.js'), 'export const answer = 42;\n');
  if (policy) writeFileSync(join(dir, '.standards', 'test-policy.json'), JSON.stringify(policy));
  expect(runProgram('git', ['add', 'src/app.js'], dir, env).code).toBe(0);
  return { dir, env };
}
const udsCheck = (p, ui) => runProgram(process.execPath, [h.cliPath(), '--ui-lang', ui, 'check', '--offline'], p.dir, p.env);

it('uds check --ui-lang zh-tw prints the [test-change] warning (code staged, no test staged) in Traditional Chinese and does not block (#344)', async () => {
  const p = await stagedSourceProject();
  const run = udsCheck(p, 'zh-tw');
  expectNoEnglish(run.all, TEST_CHANGE_ENGLISH);
  expect(run.all).toContain('⚠ [test-change] 這個提交修改了 1 個程式碼檔案，卻沒有動到任何測試檔（XSPEC-444 R2）。僅為警告，不會擋下提交。');
  expect(run.all).toContain('修改了程式碼、卻沒有對應測試變更的檔案：');
  expect(run.all).toContain('- src/app.js');
  expect(run.all).toContain('行為有變就需要一支「少了這個修改就會失敗」的測試。');
  expect(run.all).toContain('要讓它改為擋下提交：在 .standards/test-policy.json 設定 "mode": "block"。');
  expect(run.code, 'warn mode never changes the exit code').toBe(0);
}, 180000);

it('uds check --ui-lang zh-cn prints the [test-change] warning in Simplified Chinese (#344)', async () => {
  const p = await stagedSourceProject();
  const run = udsCheck(p, 'zh-cn');
  expectNoEnglish(run.all, TEST_CHANGE_ENGLISH);
  expect(run.all).toContain('⚠ [test-change] 这个提交修改了 1 个代码文件，却没有动到任何测试文件（XSPEC-444 R2）。仅为警告，不会拦下提交。');
}, 180000);

it('uds check --ui-lang zh-tw says "blocked" in Chinese when the policy is mode block, and exits 1 (#344)', async () => {
  const p = await stagedSourceProject({ policy: { mode: 'block' } });
  const run = udsCheck(p, 'zh-tw');
  expectNoEnglish(run.all, TEST_CHANGE_ENGLISH);
  expect(run.all).toContain('✗ [test-change] 已擋下：這個提交修改了 1 個程式碼檔案，卻沒有動到任何測試檔（XSPEC-444 R2，模式 "block"）。');
  expect(run.code).toBe(1);
}, 180000);

it('the real pre-commit hook `uds init` wrote prints the [test-change] warning in Chinese when the interface language is zh-tw, and the commit still goes through (#344)', async (ctx) => {
  if (process.platform === 'win32') ctx.skip(); // the hook is a shell script
  const dir = h.makeDir('hook-project');
  const env = { ...gitEnv(h.makeDir('hook-home')), UDS_LOCALE: 'zh-tw' };
  expect(runProgram('git', ['init', '-q', '-b', 'main'], dir, env).code).toBe(0);
  const init = runProgram(process.execPath, [h.cliPath(), '--ui-lang', 'zh-tw', 'init', '--yes'], dir, env);
  expect(init.code, init.all).toBe(0);
  installCliShim(dir, h.cliPath());
  mkdirSync(join(dir, 'src'), { recursive: true });
  writeFileSync(join(dir, 'src', 'app.js'), 'export const answer = 42;\n');
  expect(runProgram('git', ['add', 'src/app.js'], dir, env).code).toBe(0);
  const commit = runProgram('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'chore: add app'], dir, env);
  expect(commit.all).toContain('⚠ [test-change] 這個提交修改了 1 個程式碼檔案，卻沒有動到任何測試檔');
  expectNoEnglish(commit.all, ['touches no test file', 'Warning only']);
  expect(commit.code, commit.all).toBe(0);
  expect(runProgram('git', ['rev-list', '--count', 'HEAD'], dir, env).out.trim()).toBe('1');
}, 240000);

// ── 4. uds skills ────────────────────────────────────────────────────────────

it('uds skills --ui-lang zh-tw prints the level, the path and the skill count labels in Traditional Chinese (#344)', async () => {
  const dir = await h.newProject();
  const run = await h.runCli(['skills'], dir, { ui: 'zh-tw' });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expectNoEnglish(text, ['Project Level', 'Path:', 'Skills (', 'Optional, installed only when you ask']);
  expect(text).toMatch(/● 專案層級/);
  expect(text).toMatch(/路徑: .*\.claude[\\/]skills/);
  expect(text).toMatch(/Skills（\d+ 個）：/);
}, 120000);

it('uds skills --ui-lang zh-cn prints the same labels in Simplified Chinese (#344)', async () => {
  const dir = await h.newProject();
  const run = await h.runCli(['skills'], dir, { ui: 'zh-cn' });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expectNoEnglish(text, ['Project Level', 'Path:', 'Skills (']);
  expect(text).toMatch(/● 项目层级/);
  expect(text).toMatch(/路径: .*\.claude[\\/]skills/);
  expect(text).toMatch(/Skills（\d+ 个）：/);
}, 120000);

it('uds skills in English keeps "Project Level", "Path:" and "Skills (N):" (#344, control)', async () => {
  const dir = await h.newProject();
  const run = await h.runCli(['skills'], dir, { ui: 'en' });
  const text = out(run);
  expect(text).toMatch(/● Project Level/);
  expect(text).toMatch(/Path: .*\.claude/);
  expect(text).toMatch(/Skills \(\d+\):/);
}, 120000);
