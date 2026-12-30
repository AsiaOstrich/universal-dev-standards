/**
 * E2E: `--with-hooks` wires only the hooks of the standards the project has installed (dev-platform decision 967, board #545).
 *
 * Before this, `uds update --with-hooks` (and `uds init --with-hooks`) walked every standard UDS ships and wired every
 * hook it declares, so a project that never installed turn-completion-integrity still got its Stop hook. The rule now:
 *
 *   1. only a standard in the project's `.standards/manifest.json` contributes a hook;
 *   2. a hook that is already wired stays wired, whether or not its standard is installed (nothing is ever removed);
 *   3. the CHANGELOG says this is a behaviour change.
 *
 * Every test spawns the real CLI in a throwaway project and reads back what the project holds: `.claude/settings.json`,
 * `.codex/hooks.json`. The project is the manifest of a real UDS 6.11.0 (tests/utils/xspec-458.js): it lists
 * commit-message, security-standards, logging, developer-memory and ai-instruction-standards, and has never heard of turn-completion-integrity. The expected scripts
 * are written out below from the standards' `enforcement:` blocks, not computed by the code under test.
 *
 * Wires that make these red when cut (one line each; cut it and the named tests fail):
 *   cli/src/installers/hooks-installer.js   if (installedStandards && !installedStandards.has(...)) continue;   // wire:with-hooks-installed-standards-only
 *   cli/src/commands/update.js              installedStandards: installedStandardIds(manifest),
 *   cli/src/commands/init.js                installedStandards: installedStandardIds({ standards: config.installedStandards })
 *
 * Every test builds its own project, so each passes when selected on its own.
 */

import { it, expect, afterAll, vi } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { makeUpgradeProject } from '../utils/xspec-458.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('issue545-with-hooks-installed-only');
afterAll(() => h.cleanup());

const out = (r) => `${r.stdout}\n${r.stderr}`;
const settingsPath = (dir) => join(dir, '.claude', 'settings.json');
const readSettings = (dir) => JSON.parse(readFileSync(settingsPath(dir), 'utf-8'));
/** Every command string in a Claude Code settings.json, whatever the event. */
const commandsOf = (settings) => Object.values(settings.hooks ?? {}).flat().flatMap((e) => (e.hooks ?? []).map((x) => x.command)).sort();

/** The hooks of the five standards that declare one and that the 6.11.0 project has, and the one it lacks. */
const INSTALLED_COMMANDS = [
  'node scripts/hooks/check-dangerous-cmd.mjs', // security-standards
  'node scripts/hooks/check-logging-standard.mjs', // logging
  'node scripts/hooks/guard-memory-secrets.mjs', // developer-memory
  'node scripts/hooks/log-skill-use.mjs', // ai-instruction-standards (DEC-161 D2)
  'node scripts/hooks/validate-commit-msg.mjs' // commit-message
];
const LACKED_COMMAND = 'node scripts/hooks/check-turn-completion.mjs'; // turn-completion-integrity
const LACKED_CODEX_COMMAND = 'node scripts/hooks/check-turn-completion-codex.mjs';

it('uds update --with-hooks wires the hooks of the installed standards and not the hook of a standard the project lacks (#545)', async () => {
  const dir = makeUpgradeProject(h);
  expect(existsSync(join(dir, '.standards', 'turn-completion-integrity.ai.yaml')), 'setup: the project lacks turn-completion-integrity').toBe(false);

  const run = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(run.code, out(run)).toBe(0);

  const settings = readSettings(dir);
  expect(commandsOf(settings), 'exactly the five installed standards\' hooks').toEqual(INSTALLED_COMMANDS);
  expect(settings.hooks.Stop, 'no Stop entry: its standard is not installed').toBeUndefined();
  expect(run.stdout).toContain('Hooks wired (5):');
  expect(run.stdout, 'the output names what it left out').toMatch(/Not wired: 1 standard\(s\).*turn-completion-integrity/);
});

it('uds update --with-hooks --ai-tool codex wires nothing and says so when the standard the Codex hook belongs to is not installed (#545)', async () => {
  const dir = makeUpgradeProject(h);
  const run = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'codex'], dir);
  expect(run.code, out(run)).toBe(0);
  expect(existsSync(join(dir, '.codex', 'hooks.json')), 'no Codex hook config was written').toBe(false);
  expect(run.stdout).toMatch(/codex: not wired.*turn-completion-integrity/);
});

it('uds update --with-hooks keeps a hook that is already wired although its standard is not installed, and still adds the others (#545)', async () => {
  const dir = makeUpgradeProject(h);
  // What an older UDS left behind: the Stop hook of a standard this project does not have, wired in both tools.
  writeFileSync(settingsPath(dir), JSON.stringify({ hooks: { Stop: [{ matcher: '', hooks: [{ type: 'command', command: LACKED_COMMAND }] }] } }, null, 2));
  mkdirSync(join(dir, '.codex'), { recursive: true });
  writeFileSync(join(dir, '.codex', 'hooks.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: LACKED_CODEX_COMMAND, timeout: 30 }] }] } }, null, 2));

  const run = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code,codex'], dir);
  expect(run.code, out(run)).toBe(0);

  const settings = readSettings(dir);
  expect(settings.hooks.Stop, 'the Stop hook is still there, once').toEqual([{ matcher: '', hooks: [{ type: 'command', command: LACKED_COMMAND }] }]);
  expect(commandsOf(settings), 'and the installed standards\' hooks were added beside it').toEqual([...INSTALLED_COMMANDS, LACKED_COMMAND].sort());
  const codex = JSON.parse(readFileSync(join(dir, '.codex', 'hooks.json'), 'utf-8'));
  expect(codex.hooks.Stop.map((e) => e.hooks[0].command), 'the Codex hook is untouched').toEqual([LACKED_CODEX_COMMAND]);
});

it('uds update --with-hooks adds the hook once the standard is installed, and a run after that changes nothing (#545)', async () => {
  const dir = makeUpgradeProject(h);
  const first = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(first.code, out(first)).toBe(0);
  expect(readSettings(dir).hooks.Stop).toBeUndefined();

  const add = await h.runCli(['update', '--apply', '--yes', '--offline', '--add-standard', 'turn-completion-integrity'], dir);
  expect(add.code, out(add)).toBe(0);
  const second = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(second.code, out(second)).toBe(0);
  expect(commandsOf(readSettings(dir)), 'now all six').toEqual([...INSTALLED_COMMANDS, LACKED_COMMAND].sort());

  const before = readFileSync(settingsPath(dir), 'utf-8');
  const third = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(third.code, out(third)).toBe(0);
  expect(readFileSync(settingsPath(dir), 'utf-8'), 'the third run wrote nothing new').toBe(before);
});

it('uds init --with-hooks wires only the hooks of the standards it installed (#545)', async () => {
  const dir = h.makeDir('init-with-hooks');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const run = await h.runCli(['init', '--yes', '--skills-location', 'project', '--with-hooks'], dir);
  expect(run.code, out(run)).toBe(0);
  expect(existsSync(join(dir, '.standards', 'turn-completion-integrity.ai.yaml')), 'setup: init does not install turn-completion-integrity').toBe(false);

  const settings = readSettings(dir);
  expect(commandsOf(settings)).toEqual(INSTALLED_COMMANDS);
  expect(settings.hooks.Stop, 'no Stop entry: its standard was not installed').toBeUndefined();
});
