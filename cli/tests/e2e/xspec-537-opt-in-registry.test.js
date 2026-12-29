/**
 * E2E: the opt-in feature registry (dev-platform XSPEC-537 R1-R3, R5). A feature that changes how an adopting project
 * behaves is one row in `cli/opt-in-features.json`; `uds update` and `uds check` list the rows a project has not turned
 * on and has not said "do not ask again" about, and the choice survives every rewrite of the manifest.
 *
 * Every case runs the real `uds update` / `uds check` as a child process in a throwaway project and reads back what
 * it printed, what it wrote to `.standards/manifest.json` and its exit code. The "fake feature" cases put one extra row
 * (and one extra judging function) into the STAGED copy of the CLI only (harness `overrides`): the prompt code is not
 * touched, so a row that shows up proves the lines are made from the registry, not written per feature.
 *
 * Wires that make these red when cut (each is also run here as a twin build, see the CUT cases at the end):
 *   cli/src/commands/update.js   reportOptInHints(...)      // wire:update-prints-opt-in-hints
 *   cli/src/commands/check.js    reportOptInHints(...)      // wire:check-prints-opt-in-hints
 *   cli/src/utils/opt-in-registry.js  isHintDismissed reads manifest.optInHints  // wire:opt-in-reads-dismissal
 */

import { it, expect, afterAll } from 'vitest';
import { readFileSync, writeFileSync, existsSync, appendFileSync, unlinkSync } from 'fs';
import { join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, readManifest, writeManifest } from '../utils/xspec-482.js';

const read = (rel) => readFileSync(join(REAL_CLI_DIR, rel), 'utf-8');
const swap = (text, from, to) => {
  expect(text.split(from).length - 1, `the cut anchor must match exactly once: ${from}`).toBe(1);
  return text.replace(from, () => to);
};

// ── the staged builds: the real CLI + one fake feature, and the same with one wire cut ───────────────────────────

const FIXTURE_ROW = {
  code: 'fixture-feature',
  judge: 'fixture-flag',
  addedIn: '7.0.0',
  newProjectDefault: 'off',
  description: {
    en: 'Fixture feature does something only this test knows about.',
    'zh-tw': '測試用功能：只有這支測試知道它在做什麼。',
    'zh-cn': '测试用功能：只有这支测试知道它在做什么。'
  },
  enableCommand: 'uds fixture --on',
  dismissCommand: 'uds update --dismiss-hint fixture-feature',
  flags: [],
  defaultOnForExistingFrom: null
};
const ANNOUNCED_ROW = {
  ...FIXTURE_ROW,
  code: 'fixture-announced',
  judge: 'fixture-flag-announced',
  description: {
    en: 'Announced fixture feature will be on for every project later.',
    'zh-tw': '預告中的測試功能：之後所有專案都會預設開。',
    'zh-cn': '预告中的测试功能：之后所有项目都会默认开。'
  },
  enableCommand: 'uds fixture --announced',
  dismissCommand: 'uds update --dismiss-hint fixture-announced',
  defaultOnForExistingFrom: '99.0'
};
const FIXTURE_ON = '.fixture-feature-on';
const ANNOUNCED_ON = '.fixture-announced-on';

function withFixtureRows(rows) {
  const registry = JSON.parse(read('opt-in-features.json'));
  registry.features.push(...rows);
  return JSON.stringify(registry, null, 2);
}
// A judging function is code, so the staged judging module gets two more: "on" when a marker file is in the project.
const FIXTURE_JUDGES = `
import { existsSync as __fxExists } from 'fs';
import { join as __fxJoin } from 'path';
JUDGES['fixture-flag'] = { judge: (projectPath) => (__fxExists(__fxJoin(projectPath, '${FIXTURE_ON}')) ? 'on' : 'off') };
JUDGES['fixture-flag-announced'] = { judge: (projectPath) => (__fxExists(__fxJoin(projectPath, '${ANNOUNCED_ON}')) ? 'on' : 'off') };
`;
const fixtureOverrides = (extra = {}) => ({
  'opt-in-features.json': withFixtureRows([FIXTURE_ROW, ANNOUNCED_ROW]),
  'src/utils/opt-in-judges.js': read('src/utils/opt-in-judges.js') + FIXTURE_JUDGES,
  ...extra
});

const h = createHarness('xspec537-fixture', { overrides: fixtureOverrides() });
const real = createHarness('xspec537-real');
const cuts = [];
const cutHarness = (label, extra) => {
  const c = createHarness(`xspec537-cut-${label}`, { overrides: fixtureOverrides(extra) });
  cuts.push(c);
  return c;
};
afterAll(() => { h.cleanup(); real.cleanup(); cuts.forEach((c) => c.cleanup()); });

const RUN = { env: { VITEST: '' } }; // the in-process guard of the update command is for in-process tests only

const FIXTURE_LINE_EN = 'ℹ Fixture feature does something only this test knows about. Turn it on: uds fixture --on. Do not ask again: uds update --dismiss-hint fixture-feature (records the choice in the manifest).';
const ANNOUNCED_LINE_EN = 'ℹ Announced fixture feature will be on for every project later. Turn it on: uds fixture --announced. Do not ask again: uds update --dismiss-hint fixture-announced (records the choice in the manifest). Will be on by default from 99.0.';
const hasLine = (run, line) => out(run).split('\n').some((l) => l.trim() === line);

const update = (harness, dir, args = ['--plan'], opts = RUN) => harness.runCli(['update', ...args, '--offline'], dir, opts);
const check = (harness, dir, args = [], opts = RUN) => harness.runCli(['check', '--ci', '--offline', ...args], dir, opts);
const dismissed = (dir) => readManifest(dir).optInHints?.dismissed ?? {};

// ── R2: a row the project has not turned on is listed by `update` and by `check` ────────────────────────────────

it('a row in the registry that this project has not turned on is printed by `uds update` and by `uds check`, with how to turn it on and how to stop being asked, and no exit code changes (XSPEC-537 R2)', async () => {
  const dir = await h.newProject();
  const manifestBefore = readFileSync(join(dir, '.standards/manifest.json'), 'utf-8');

  for (const args of [['--plan'], ['--apply', '--yes'], []]) {
    const run = await update(h, dir, args);
    expect(run.code, out(run)).toBe(0);
    expect(hasLine(run, FIXTURE_LINE_EN), `update ${args.join(' ')} prints the line of the fake row\n${out(run)}`).toBe(true);
  }
  const c = await check(h, dir);
  expect(c.code, out(c)).toBe(0);
  expect(hasLine(c, FIXTURE_LINE_EN), `check prints it too\n${out(c)}`).toBe(true);
  expect(readFileSync(join(dir, '.standards/manifest.json'), 'utf-8').includes('optInHints'), 'listing records nothing').toBe(false);
  expect(manifestBefore.includes('optInHints')).toBe(false);

  // The control: the same project, same command, but the feature is on: nothing is printed.
  writeFileSync(join(dir, FIXTURE_ON), 'on\n');
  const on = await update(h, dir, ['--plan']);
  expect(out(on), 'a feature that is on is not listed').not.toContain('Fixture feature does something');
  expect((await check(h, dir)).stdout, 'nor by check').not.toContain('Fixture feature does something');
}, 400000);

it('the line is in the UI language: the same row is printed in zh-tw and zh-cn (XSPEC-537 R1, R2)', async () => {
  const dir = await h.newProject();
  const tw = await h.runCli(['update', '--plan', '--offline'], dir, { ...RUN, ui: 'zh-tw' });
  expect(hasLine(tw, 'ℹ 測試用功能：只有這支測試知道它在做什麼。開啟：uds fixture --on。不要再提示：uds update --dismiss-hint fixture-feature（會把選擇記在 manifest）。'), out(tw)).toBe(true);
  const cn = await h.runCli(['update', '--plan', '--offline'], dir, { ...RUN, ui: 'zh-cn' });
  expect(hasLine(cn, 'ℹ 测试用功能：只有这支测试知道它在做什么。开启：uds fixture --on。不要再提示：uds update --dismiss-hint fixture-feature（会把选择记在 manifest）。'), out(cn)).toBe(true);
}, 200000);

it('a project with nothing un-opted prints no line at all: the real registry in a project with no git has no row to list (XSPEC-537 R2)', async () => {
  const dir = await real.newProject();
  const run = await update(real, dir, ['--plan']);
  expect(run.code, out(run)).toBe(0);
  expect(out(run)).not.toContain('Do not ask again');
  const c = await check(real, dir);
  expect(out(c)).not.toContain('Do not ask again');
}, 200000);

// ── R5: an announced default is said on the line ────────────────────────────────────────────────────────────────

it('a row that announces a default-on version says so on its line, and a row that does not says nothing of the kind (XSPEC-537 R5)', async () => {
  const dir = await h.newProject();
  const run = await update(h, dir, ['--plan']);
  expect(hasLine(run, ANNOUNCED_LINE_EN), out(run)).toBe(true);
  expect(hasLine(run, FIXTURE_LINE_EN), 'the plain row has no "Will be on by default" note').toBe(true);
  const tw = await h.runCli(['update', '--plan', '--offline'], dir, { ...RUN, ui: 'zh-tw' });
  expect(out(tw)).toContain('將於 99.0 起預設開啟');
}, 200000);

// ── R3: "do not ask again" is recorded, read, survives rewrites, and is cleared by turning the feature on ────────

it('`uds update --dismiss-hint <code>` records the choice in the manifest; update and check stop listing that row and the other row stays (XSPEC-537 R3)', async () => {
  const dir = await h.newProject();
  const d = await h.runCli(['update', '--dismiss-hint', 'fixture-feature', '--yes', '--offline'], dir, RUN);
  expect(d.code, out(d)).toBe(0);
  const record = dismissed(dir)['fixture-feature'];
  expect(record, 'the choice is in the manifest').toBeTruthy();
  expect(record.version, 'with the UDS version that was running').toBe(JSON.parse(readFileSync(join(REAL_CLI_DIR, 'package.json'), 'utf-8')).version);
  expect(typeof record.date).toBe('string');

  const u = await update(h, dir, ['--plan']);
  expect(out(u), 'the dismissed row is not listed').not.toContain('Fixture feature does something');
  expect(hasLine(u, ANNOUNCED_LINE_EN), 'the other row still is').toBe(true);
  const c = await check(h, dir);
  expect(out(c)).not.toContain('Fixture feature does something');
  expect(hasLine(c, ANNOUNCED_LINE_EN)).toBe(true);
}, 300000);

it('`--dismiss-hint` with a code the registry does not have exits 1 and says which codes exist; `--plan` records nothing (XSPEC-537 R3)', async () => {
  const dir = await h.newProject();
  const bad = await h.runCli(['update', '--dismiss-hint', 'no-such-feature', '--yes', '--offline'], dir, RUN);
  expect(bad.code, out(bad)).toBe(1);
  expect(out(bad)).toContain('no-such-feature');
  expect(out(bad)).toContain('fixture-feature');
  expect(readManifest(dir).optInHints, 'nothing recorded').toBeUndefined();
  const plan = await h.runCli(['update', '--dismiss-hint', 'fixture-feature', '--plan', '--offline'], dir, RUN);
  expect(plan.code, out(plan)).toBe(0);
  expect(readManifest(dir).optInHints, '--plan writes nothing').toBeUndefined();
}, 300000);

it('the choice is still there after each way the manifest is rewritten: update --apply (a standard put back), update --force, an old schema upgraded, check --restore (XSPEC-537 R3)', async () => {
  const dir = await h.newProject();
  expect((await h.runCli(['update', '--dismiss-hint', 'fixture-feature', '--yes', '--offline'], dir, RUN)).code).toBe(0);
  const want = dismissed(dir)['fixture-feature'];
  const standard = join(dir, '.standards/testing.ai.yaml');
  const settled = async (label, run) => {
    expect(run.code, `${label}\n${out(run)}`).toBe(0);
    expect(dismissed(dir)['fixture-feature'], `${label}: the choice survived`).toEqual(want);
    const again = await update(h, dir, ['--plan']);
    expect(out(again), `${label}: and the row is still not listed`).not.toContain('Fixture feature does something');
  };

  // --apply: a hand-edited standard is put back, so update really rewrote the manifest this time
  appendFileSync(standard, '\n# edited by hand\n');
  const applied = await update(h, dir, ['--apply', '--yes']);
  expect(readFileSync(standard, 'utf-8'), 'fixture: --apply put the standard back').not.toContain('edited by hand');
  await settled('update --apply', applied);

  // --force rewrites everything
  const forced = await update(h, dir, ['--force', '--yes']);
  await settled('update --force', forced);

  // an older manifest schema and an older recorded UDS version: the upgrade path migrates and rewrites the manifest
  const raw = readManifest(dir);
  raw.version = '3.2.0';
  raw.upstream.version = '6.10.0';
  writeManifest(dir, raw);
  const upgraded = await update(h, dir, ['--apply', '--yes']);
  const afterUpgrade = readManifest(dir);
  expect(afterUpgrade.version, 'fixture: the old manifest really was migrated and written').not.toBe('3.2.0');
  expect(afterUpgrade.upstream.version, 'fixture: and the recorded UDS version moved').not.toBe('6.10.0');
  await settled('an old manifest upgraded by update --apply', upgraded);

  // check --restore: a modified standard is restored and the manifest is written
  appendFileSync(standard, '\n# edited again\n');
  const restored = await h.runCli(['check', '--restore', '--ci', '--offline'], dir, RUN);
  expect(readFileSync(standard, 'utf-8'), 'fixture: check --restore put the standard back').not.toContain('edited again');
  await settled('check --restore', restored);
}, 900000);

it('turning the feature on clears the record: after that, turning it off again lists the row again (XSPEC-537 R3)', async () => {
  const dir = await h.newProject();
  expect((await h.runCli(['update', '--dismiss-hint', 'fixture-feature', '--yes', '--offline'], dir, RUN)).code).toBe(0);
  expect(dismissed(dir)['fixture-feature']).toBeTruthy();

  writeFileSync(join(dir, FIXTURE_ON), 'on\n'); // the feature is turned on (the fixture's own way)
  const planned = await update(h, dir, ['--plan']);
  expect(planned.code).toBe(0);
  expect(dismissed(dir)['fixture-feature'], '--plan and check never write, not even to clear').toBeTruthy();
  await check(h, dir);
  expect(dismissed(dir)['fixture-feature']).toBeTruthy();

  const applied = await update(h, dir, ['--apply', '--yes']);
  expect(applied.code, out(applied)).toBe(0);
  expect(dismissed(dir)['fixture-feature'], 'a real update, with the feature on, clears the record').toBeUndefined();

  unlinkSync(join(dir, FIXTURE_ON)); // and off again
  const back = await update(h, dir, ['--plan']);
  expect(hasLine(back, FIXTURE_LINE_EN), 'the row is listed again: the old "do not ask" no longer applies').toBe(true);
}, 400000);

// ── the commit-msg row (#225): same line, same words, in the three UI languages ────────────────────────────────────

const OLD_HINT = {
  en: 'ℹ This project has no git commit-msg hook. UDS can install one that refuses a commit whose message is not in the form <type>(<scope>): <subject>, whichever AI tool made it. Turn it on: uds update --git-hooks. Do not ask again: uds update --dismiss-hint commit-msg-hook (records the choice in the manifest).',
  'zh-tw': 'ℹ 這個專案沒有 git commit-msg hook。UDS 可以裝一個：提交訊息不是 <type>(<scope>): <subject> 的格式就擋下提交，不論是哪個 AI 工具提交的。開啟：uds update --git-hooks。不要再提示：uds update --dismiss-hint commit-msg-hook（會把選擇記在 manifest）。',
  'zh-cn': 'ℹ 这个项目没有 git commit-msg hook。UDS 可以装一个：提交信息不是 <type>(<scope>): <subject> 的格式就拦下提交，不论是哪个 AI 工具提交的。开启：uds update --git-hooks。不要再提示：uds update --dismiss-hint commit-msg-hook（会把选择记在 manifest）。'
};
const posix = process.platform !== 'win32';

async function gitProjectWithoutHook(harness) {
  const dir = harness.makeDir('git-proj');
  const env = gitEnv(harness.makeDir('git-home'));
  expect(runProgram('git', ['init', '-q', '-b', 'main'], dir, env).code).toBe(0);
  const { mkdirSync } = await import('fs');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const init = await harness.runCli(['init', '--yes', '--skills-location', 'project'], dir, RUN);
  expect(init.code, out(init)).toBe(0);
  unlinkSync(join(dir, '.git/hooks/commit-msg'));
  return dir;
}

it('the commit-msg hook hint of #225 is made from the registry and reads the same, byte for byte, in en, zh-tw and zh-cn, in update and in the one `uds check` status line (XSPEC-537 R2)', async (ctx) => {
  if (!posix) ctx.skip('the hook is an sh script; the text does not depend on the platform but the fixture installs it');
  const dir = await gitProjectWithoutHook(real);
  for (const [lang, line] of Object.entries(OLD_HINT)) {
    const run = await real.runCli(['update', '--plan', '--offline'], dir, { ...RUN, ui: lang });
    expect(run.code, out(run)).toBe(0);
    expect(hasLine(run, line), `${lang}: the old line, unchanged\n${out(run)}`).toBe(true);
    expect(out(run).split('\n').filter((l) => l.includes('Do not ask again') || l.includes('不要再提示') || l.includes('不要再提示')).length, `${lang}: once`).toBe(1);
  }
  // `check` has its own fuller status line for this feature (it says commit messages are NOT checked): the generic line is not printed on top of it
  const c = await check(real, dir);
  expect(c.code, out(c)).toBe(0);
  expect(out(c)).toContain('has no git commit-msg hook (git hooks are per-clone), so commit messages are NOT checked');
  expect(out(c), 'one line about the feature, not two').not.toContain('Do not ask again');
}, 400000);

it('the old `--no-git-hooks` choice counts as "do not ask again": no line, no data moved; turning the hook on removes it from the manifest as before (XSPEC-537 R3)', async (ctx) => {
  if (!posix) ctx.skip('the hook is an sh script');
  const dir = await gitProjectWithoutHook(real);
  const off = await real.runCli(['update', '--no-git-hooks', '--yes', '--offline'], dir, RUN);
  expect(off.code, out(off)).toBe(0);
  expect(readManifest(dir).gitHooks, 'the existing field, unchanged').toEqual({ commitMsg: 'off', preCommit: 'off' });
  expect(readManifest(dir).optInHints, 'no copy of it in the new field').toBeUndefined();
  const run = await update(real, dir, ['--apply', '--yes']);
  expect(out(run)).not.toContain('Do not ask again');
  expect(out(run)).not.toContain('This project has no git commit-msg hook');
  expect(readManifest(dir).gitHooks).toEqual({ commitMsg: 'off', preCommit: 'off' });
}, 400000);

// ── a registry that cannot be read is said out loud, and nothing else changes ───────────────────────────────────────

it('a registry the CLI cannot read is reported on the screen, and the command still ends the way it would have: no silent "nothing to list" (XSPEC-537 R1)', async () => {
  const broken = createHarness('xspec537-broken-registry', { overrides: { 'opt-in-features.json': '{ this is not json' } });
  cuts.push(broken);
  const dir = await h.newProject();
  const u = await update(broken, dir, ['--plan']);
  expect(u.code, out(u)).toBe(0);
  expect(out(u)).toContain('Could not read the list of opt-in features');
  const c = await check(broken, dir);
  expect(c.code, out(c)).toBe(0);
  expect(out(c)).toContain('Could not read the list of opt-in features');
  const d = await broken.runCli(['update', '--dismiss-hint', 'fixture-feature', '--yes', '--offline'], dir, RUN);
  expect(d.code, 'recording a choice against a registry that cannot be read is refused').toBe(1);
}, 400000);

// ── the cuts: the same builds with one wire removed; the tests above must be red there ───────────────────────────

it('CUT update.js wire:update-prints-opt-in-hints: the build that does not print lists nothing, so the R2 tests go red', async () => {
  const src = read('src/commands/update.js');
  const anchor = src.split('\n').find((l) => l.includes('// wire:update-prints-opt-in-hints'));
  expect(anchor, 'the wire comment is in update.js').toBeTruthy();
  const cut = cutHarness('print', { 'src/commands/update.js': swap(src, anchor, `  /* cut */`) });
  const dir = await h.newProject();
  const dead = await update(cut, dir, ['--plan']);
  expect(dead.code, out(dead)).toBe(0);
  expect(hasLine(dead, FIXTURE_LINE_EN), 'the cut build prints no line').toBe(false);
  const live = await update(h, dir, ['--plan']);
  expect(hasLine(live, FIXTURE_LINE_EN), 'control: the uncut build does').toBe(true);
}, 400000);

it('CUT check.js wire:check-prints-opt-in-hints: the build that does not print lists nothing in `uds check`', async () => {
  const src = read('src/commands/check.js');
  const anchor = src.split('\n').find((l) => l.includes('// wire:check-prints-opt-in-hints'));
  expect(anchor, 'the wire comment is in check.js').toBeTruthy();
  const cut = cutHarness('check', { 'src/commands/check.js': swap(src, anchor, `  /* cut */`) });
  const dir = await h.newProject();
  const dead = await check(cut, dir);
  expect(hasLine(dead, FIXTURE_LINE_EN)).toBe(false);
  expect(hasLine(await check(h, dir), FIXTURE_LINE_EN), 'control').toBe(true);
}, 400000);

it('CUT opt-in-registry.js wire:opt-in-reads-dismissal: the build that does not read the recorded choice lists a dismissed row again', async () => {
  const src = read('src/utils/opt-in-registry.js');
  const anchor = src.split('\n').find((l) => l.includes('// wire:opt-in-reads-dismissal'));
  expect(anchor, 'the wire comment is in opt-in-registry.js').toBeTruthy();
  const cut = cutHarness('read', { 'src/utils/opt-in-registry.js': swap(src, anchor, `  return false; // cut`) });
  const dir = await h.newProject();
  expect((await h.runCli(['update', '--dismiss-hint', 'fixture-feature', '--yes', '--offline'], dir, RUN)).code).toBe(0);
  expect(hasLine(await update(h, dir, ['--plan']), FIXTURE_LINE_EN), 'control: the uncut build honours the choice').toBe(false);
  expect(hasLine(await update(cut, dir, ['--plan']), FIXTURE_LINE_EN), 'the cut build ignores it').toBe(true);
}, 400000);

it('the staged registry and the files the cuts read exist where the tests say (a cut that cannot find its line proves nothing)', () => {
  for (const rel of ['opt-in-features.json', 'src/utils/opt-in-judges.js', 'src/utils/opt-in-registry.js']) expect(existsSync(join(REAL_CLI_DIR, rel)), rel).toBe(true);
});
