/**
 * E2E: Claude Code describes only so many skills to the model; the real `uds init` and `uds check` say when the installed
 * ones are more than that.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js   // wire:init-names-long-skill-list
 *   cli/src/commands/check.js  // wire:check-names-long-skill-list
 */
import { it, expect, afterAll } from 'vitest';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out } from '../utils/xspec-482.js';

const h = createHarness('skill-listing');
afterAll(() => h.cleanup());
const uds = async (dir, args) => out(await h.runCli(args, dir));
const NOTICE = 'skills by name only';

it('the full English set is announced by init and check, and no longer after the budget is raised or skills are removed', async () => {
  const dir = h.makeDir('english');
  mkdirSync(join(dir, '.claude'));
  expect(await uds(dir, ['init', '--yes', '--skills-location', 'project', '--locale', 'en'])).toMatch(/list some of your 5\d skills by name only: their descriptions take 2\d,\d{3} characters/);
  expect(await uds(dir, ['check', '--no-interactive'])).toContain(NOTICE);
  writeFileSync(join(dir, '.claude', 'settings.json'), '{"skillListingBudgetFraction":0.02}');
  expect(await uds(dir, ['check', '--no-interactive'])).not.toContain(NOTICE);
  rmSync(join(dir, '.claude', 'settings.json'));
  for (const name of ['sweep', 'push', 'plan', 'orchestrate', 'testing-guide']) rmSync(join(dir, '.claude', 'skills', name), { recursive: true });
  expect(await uds(dir, ['check', '--no-interactive'])).not.toContain(NOTICE);
}, 240_000);

it('the Traditional Chinese set fits and nothing is said', async () => {
  const dir = h.makeDir('chinese');
  mkdirSync(join(dir, '.claude'));
  const init = await uds(dir, ['init', '--yes', '--skills-location', 'project', '--locale', 'zh-tw']);
  expect(init).toMatch(/Skills/);
  expect(init).not.toContain('部分技能可能只列出名稱');
}, 240_000);
