/**
 * E2E: Claude Code describes only so many skills to the model; the real `uds init` and `uds check` say when the installed
 * ones are more than that.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js   // wire:init-names-long-skill-list
 *   cli/src/commands/check.js  // wire:check-names-long-skill-list
 *   cli/src/utils/skill-listing.js  // wire:small-window-notice
 */
import { it, expect, afterAll } from 'vitest';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out } from '../utils/xspec-482.js';

const h = createHarness('skill-listing');
afterAll(() => h.cleanup());
const uds = async (dir, args) => out(await h.runCli(args, dir));
const NOTICE = 'skill descriptions: they take';

it('the full English set is announced by init and check, and no longer after the budget is raised or skills are removed', async () => {
  const dir = h.makeDir('english');
  mkdirSync(join(dir, '.claude'));
  expect(await uds(dir, ['init', '--yes', '--skills-location', 'project', '--locale', 'en'])).toMatch(/cut off the ends of your 5\d skill descriptions: they take 2\d,\d{3} characters/);
  expect(await uds(dir, ['check', '--no-interactive'])).toContain(NOTICE);
  writeFileSync(join(dir, '.claude', 'settings.json'), '{"skillListingBudgetFraction":0.02}');
  expect(await uds(dir, ['check', '--no-interactive'])).not.toContain(NOTICE);
  rmSync(join(dir, '.claude', 'settings.json'));
  for (const name of ['sweep', 'push', 'plan', 'orchestrate', 'testing-guide']) rmSync(join(dir, '.claude', 'skills', name), { recursive: true });
  expect(await uds(dir, ['check', '--no-interactive'])).not.toContain(NOTICE);
}, 240_000);

it.each([
  ['zh-tw', '只有你用的模型上下文是 20 萬 token 時才適用：5', '說明的結尾可能被剪掉'],
  ['zh-cn', '只有你用的模型上下文是 20 万 token 时才适用：5', '说明的结尾可能被剪掉']
])('the %s set fits 1M tokens: init says once that it does not fit 200K, and check says nothing', async (locale, small, long) => {
  const dir = h.makeDir(locale);
  mkdirSync(join(dir, '.claude'));
  const lang = ['--ui-lang', locale];
  const init = await uds(dir, [...lang, 'init', '--yes', '--skills-location', 'project', '--locale', locale]);
  expect(init.split(small)).toHaveLength(2);
  expect(init).toContain('"skillListingBudgetFraction": 0.05');
  expect(init).not.toContain(long);
  const check = await uds(dir, [...lang, 'check', '--no-interactive']);
  expect(check).not.toContain(small);
  expect(check).not.toContain(long);
}, 240_000);

it.each([
  ['the budget is set', '{"skillListingBudgetFraction":0.05}', 'project'],
  ['no skill is installed', '{}', 'none']
])('init says nothing about 200K when %s', async (name, settings, location) => {
  const dir = h.makeDir(`quiet-${location}`);
  mkdirSync(join(dir, '.claude'));
  writeFileSync(join(dir, '.claude', 'settings.json'), settings);
  const init = await uds(dir, ['--ui-lang', 'zh-tw', 'init', '--yes', '--skills-location', location, '--locale', 'zh-tw']);
  expect(init).toContain('.standards');
  expect(init).not.toContain('20 萬 token');
}, 240_000);
