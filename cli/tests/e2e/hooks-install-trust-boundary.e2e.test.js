/**
 * E2E: installing the Claude Code hooks tells the adopter what those hooks do NOT guarantee.
 * Evidence for dev-platform DEC-129-L2 (board #305, UDS 6.17).
 *
 * The fact: the hooks UDS writes go into the project's `.claude/settings.json`. A mod that a user installs in Claude
 * Code can allow a tool call that such a hook blocked; only a hook in Claude Code's managed settings is final. Before
 * this, `uds init --with-hooks` printed "Enforcement hooks installed" and nothing else, so an adopter had no way to
 * learn that "installed" is not "enforced".
 *
 * Both doors that write the Claude Code hook are run for real, in a throwaway project, and what is read back is the
 * text the adopter sees on the terminal:
 *   - `uds init --yes --with-hooks`
 *   - `uds update --with-hooks` (the door for a project that is already initialised)
 * Each has its control: without `--with-hooks` nothing is written and the notice is not printed (so a notice that is
 * printed on every run would not pass), and a second `update --with-hooks` finds the hook already there and does not
 * print it again.
 *
 * What the notice must say (checked on the words that carry each fact, not on the whole sentence): the hooks stop a
 * cooperating user or agent and are not an enforcement boundary; a mod the user installs can allow a call a project
 * hook blocked; the remedy is managed settings (and allowManagedModsOnly); and where the details are. What it must
 * not say: that an agent can install a mod itself, and `--safe-mode` (which switches the project's own hooks off too,
 * DEC-129 "not borrowed").
 *
 * Wires that make these red when cut (one line each):
 *   cli/src/installers/hooks-installer.js  trustBoundaryNotice: CLAUDE_HOOK_TRUST_BOUNDARY_NOTICE,   (the result carries no notice)
 *   cli/src/commands/init.js               console.log(chalk.yellow(`    ${line}`)); // wire:init-hooks-trust-boundary-notice
 *   cli/src/commands/update.js             console.log(chalk.yellow(`    ${line}`)); // wire:update-hooks-trust-boundary-notice
 *   cli/src/commands/init.js               const hookResult = installHooks(projectPath, ...)         (the installer is never called)
 *
 * Runs the real CLI through the staged harness (a copy of cli/bin + cli/src made at test time, no `cli/bundled/`),
 * with HOME and the XDG variables pointed at a throwaway directory and the network blocked. Every test makes its own
 * project, so each passes when selected on its own.
 *
 * Why e2e and not unit: the notice is printed by the command, not by the installer; a test of the installer alone
 * would stay green with the print line cut. CI runs this directory in the `e2e` job (`npm run test:e2e`).
 */

import { it, expect, afterAll } from 'vitest';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';

const h = createHarness('hooks-trust-boundary');
afterAll(() => h.cleanup());

const INIT = ['init', '--yes', '--skills-location', 'project'];
const all = (r) => `${r.stdout}\n${r.stderr}`;

/** A project whose files show Claude Code (an empty `.claude/`), not yet initialised. */
function claudeProject() {
  const dir = h.makeDir('proj');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  return dir;
}

/** Every fact the notice must carry, one assertion each so a failure names the fact that is missing. */
function expectNotice(text) {
  expect(text, 'says what the hooks are for: a cooperating user or agent').toMatch(/stop a cooperating user or agent/);
  expect(text, 'says they are not an enforcement boundary').toMatch(/not an enforcement boundary/);
  expect(text, 'says a mod the user installs can allow a call the project hook blocked').toMatch(/mod a user installs in Claude Code can allow a tool call that a hook in this project's \.claude\/settings\.json blocked/);
  expect(text, 'points to managed settings as the remedy').toMatch(/managed settings/);
  expect(text, 'says a managed hook runs before any mod').toMatch(/managed PreToolUse hook runs before any mod/);
  expect(text, 'names allowManagedModsOnly').toContain('allowManagedModsOnly');
  expect(text, 'points to where the details are').toContain('docs/CLI-INIT-OPTIONS.md#hook-trust-boundary');
}

/** What the notice must not claim. */
function expectNoOverclaim(text) {
  expect(text, 'does not recommend --safe-mode (it switches the project hooks off too)').not.toContain('--safe-mode');
  expect(text, 'does not say an agent can install a mod itself').not.toMatch(/agent (can|could|may) install/i);
}

it('installing Claude Code hooks tells the adopter that project hooks can be overridden by a user-installed mod and points to managed settings', async () => {
  const dir = claudeProject();

  const run = await h.runCli([...INIT, '--with-hooks'], dir);

  expect(run.code, all(run)).toBe(0);
  const text = all(run);
  // The hook really was written: the notice is about an install that happened.
  expect(text, 'init reports the hooks installed').toContain('Enforcement hooks installed');
  expectNotice(text);
  expectNoOverclaim(text);
  // Said after the install line, where the adopter reads "installed" and believes it holds.
  expect(text.indexOf('mod a user installs'), 'the notice comes after the install line').toBeGreaterThan(text.indexOf('Enforcement hooks installed'));
}, 240000);

it('uds init without --with-hooks installs no hook and prints no trust-boundary notice (control)', async () => {
  const dir = claudeProject();

  const run = await h.runCli(INIT, dir);

  expect(run.code, all(run)).toBe(0);
  expect(all(run), 'fixture: no hook installed').not.toContain('Enforcement hooks installed');
  expect(all(run)).not.toContain('enforcement boundary');
  expect(all(run)).not.toContain('allowManagedModsOnly');
}, 240000);

it('uds update --with-hooks prints the trust-boundary notice when it installs the Claude Code hook, and not when the hook is already there', async () => {
  const dir = claudeProject();
  const init = await h.runCli(INIT, dir);
  expect(init.code, all(init)).toBe(0);

  const first = await h.runCli(['update', '--with-hooks'], dir);

  expect(first.code, all(first)).toBe(0);
  expect(all(first), 'fixture: update installed the Claude Code hook').toMatch(/claude-code: installed/);
  expectNotice(all(first));
  expectNoOverclaim(all(first));

  const second = await h.runCli(['update', '--with-hooks'], dir);

  expect(second.code, all(second)).toBe(0);
  expect(all(second), 'control: the hook is now there and is not touched').toMatch(/claude-code: already installed/);
  expect(all(second), 'so there is nothing new to warn about').not.toContain('enforcement boundary');
}, 240000);
