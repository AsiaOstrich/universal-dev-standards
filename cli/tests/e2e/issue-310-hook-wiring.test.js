/**
 * E2E: a standard that declares an enforcement hook is only text until the hook is wired, and the CLI says so
 * (dev-platform board #310, items 2 and 3, reported on 6.14.1 -> 6.16.0 and re-measured on 7.0.0).
 *
 *   item 3  `uds update --plan --with-hooks` listed "+ claude-code: would install - .claude/settings.json" and nothing
 *           else: no event, no script, no standard, no severity. It now lists one row per hook.
 *   item 2  `uds update --add-standard turn-completion-integrity` copied the standard file and said nothing about its
 *           hook, and `uds check` ended "Project is compliant" with the hook missing. Now `--plan` / `--apply` say the
 *           hook is NOT installed (and how), and `uds check` prints an information line (it is not a failure: same
 *           verdict, same exit code) plus a `hooks` field in `--json`.
 *
 * Every test spawns the real CLI in a throwaway project (the manifest of a real UDS 6.11.0, tests/utils/xspec-458.js)
 * and reads back what the adopter reads (the terminal text) and what the project holds (`.claude/settings.json`,
 * `scripts/hooks/`). The expected event / script / standard / severity are written out below from the standards'
 * `enforcement:` blocks, not computed by the code under test.
 *
 * Wires that make these red when cut (each one line of CLI source; cut it and the named test fails):
 *   cli/src/commands/update.js  printHookEntries(...)            // wire:update-with-hooks-lists-entries
 *   cli/src/commands/update.js  printAddStandardHookHint(...)    // wire:add-standard-plan-hook-hint
 *   cli/src/commands/update.js  printAddStandardHookHint(...)    // wire:add-standard-apply-hook-hint
 *   cli/src/commands/check.js   printHookWiringCheck(...)        // wire:check-prints-hook-wiring
 * and a weakening: cli/src/installers/hooks-installer.js `hookEntryWired` returning `wired: true` always.
 *
 * dev-platform #545 changed what `--with-hooks` wires: only the hooks of standards the project has installed. The tests
 * here that list or wire all four hooks therefore start from a project that has all four standards
 * (`projectWithTurnStandard`); what the install does for a standard the project lacks is in
 * issue-545-with-hooks-installed-only.test.js.
 *
 * Every test builds its own project, so each passes when selected on its own.
 */

import { it, expect, afterAll, vi } from 'vitest';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { makeUpgradeProject } from '../utils/xspec-458.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('issue310-hook-wiring');
afterAll(() => h.cleanup());

const settingsPath = (dir) => join(dir, '.claude', 'settings.json');
const readSettings = (dir) => JSON.parse(readFileSync(settingsPath(dir), 'utf-8'));
const out = (r) => `${r.stdout}\n${r.stderr}`;

/** What each Claude Code hook must be described as: written out from the standards' `enforcement:` blocks. */
const CLAUDE_HOOKS = [
  { standard: 'commit-message', event: 'PreToolUse', matcher: 'Bash', script: 'scripts/hooks/validate-commit-msg.mjs', severity: 'error' },
  { standard: 'security-standards', event: 'PreToolUse', matcher: 'Bash', script: 'scripts/hooks/check-dangerous-cmd.mjs', severity: 'error' },
  { standard: 'turn-completion-integrity', event: 'Stop', matcher: '', script: 'scripts/hooks/check-turn-completion.mjs', severity: 'warning' },
  { standard: 'logging', event: 'PostToolUse', matcher: 'Write', script: 'scripts/hooks/check-logging-standard.mjs', severity: 'warning' },
  { standard: 'ai-instruction-standards', event: 'PreToolUse', matcher: 'Skill', script: 'scripts/hooks/log-skill-use.mjs', severity: 'info' },
  { standard: 'developer-memory', event: 'PostToolUse', matcher: 'Bash|Write|Edit|MultiEdit', script: 'scripts/hooks/guard-memory-secrets.mjs', severity: 'warning' }
];
const TURN_STANDARD = 'turn-completion-integrity';
const TURN_SCRIPT = 'scripts/hooks/check-turn-completion.mjs';

/** One row exactly as the CLI prints it: `Stop -> script   (standard: x, severity: y)`, matcher in brackets. */
const row = (e) => `${e.event}${e.matcher ? ` [${e.matcher}]` : ''} -> ${e.script}   (standard: ${e.standard}, severity: ${e.severity})`;

/** An old project (Claude Code, 6.11.0 manifest) that has installed the standard with `--add-standard`. */
async function projectWithTurnStandard() {
  const dir = makeUpgradeProject(h);
  const add = await h.runCli(['update', '--apply', '--yes', '--offline', '--add-standard', TURN_STANDARD], dir);
  expect(add.code, out(add)).toBe(0);
  expect(existsSync(join(dir, '.standards', `${TURN_STANDARD}.ai.yaml`)), 'the standard file is installed').toBe(true);
  return dir;
}

it('uds update --plan --with-hooks lists every hook it would wire with event, script, source standard and severity, and writes nothing (#310 item 3)', async () => {
  const dir = await projectWithTurnStandard();
  const plan = await h.runCli(['update', '--plan', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(plan.code, out(plan)).toBe(0);
  expect(plan.stdout).toContain('would install');
  expect(plan.stdout).toContain('Hooks that would be wired (6):');
  for (const e of CLAUDE_HOOKS) {
    expect(plan.stdout, `one row for ${e.standard}`).toContain(row(e));
  }
  expect(plan.stdout, 'all six standards are installed here, so none is left out').not.toContain('Not wired:');

  // A plan writes nothing.
  expect(existsSync(settingsPath(dir)), 'no settings.json was written').toBe(false);
  expect(existsSync(join(dir, 'scripts', 'hooks')), 'no script was copied').toBe(false);
});

it('uds update --plan --with-hooks lists only the hooks of installed standards and names the standards it leaves out, once (#310 item 3, changed by #545)', async () => {
  const dir = makeUpgradeProject(h);
  const manifestFile = join(dir, '.standards', 'manifest.json');
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf-8'));
  manifest.standards = manifest.standards.filter((id) => !/logging/.test(id));
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));

  const plan = await h.runCli(['update', '--plan', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(plan.code, out(plan)).toBe(0);
  expect(plan.stdout).toContain('Hooks that would be wired (4):');
  expect(plan.stdout).toContain(row(CLAUDE_HOOKS[0]));
  expect(plan.stdout).toContain(row(CLAUDE_HOOKS[1]));
  expect(plan.stdout).toContain(row(CLAUDE_HOOKS[4]));
  expect(plan.stdout).toContain(row(CLAUDE_HOOKS[5]));
  expect(plan.stdout, 'logging was taken out above, so its hook is not listed as wired').not.toContain('standard: logging');
  expect(plan.stdout, 'turn-completion-integrity was never in the manifest').not.toContain(`standard: ${TURN_STANDARD}`);
  const left = plan.stdout.split('\n').filter((l) => l.includes('Not wired:'));
  expect(left, 'one line names what is left out').toHaveLength(1);
  expect(left[0]).toContain('2 standard(s)');
  expect(left[0]).toContain('logging');
  expect(left[0]).toContain(TURN_STANDARD);
});

it('uds update --plan --with-hooks --ai-tool codex describes the Codex adapter: event Stop, its own script, the same standard and severity (#310 item 3)', async () => {
  const dir = await projectWithTurnStandard();
  const plan = await h.runCli(['update', '--plan', '--offline', '--with-hooks', '--ai-tool', 'codex'], dir);
  expect(plan.code, out(plan)).toBe(0);
  expect(plan.stdout).toContain(row({ standard: TURN_STANDARD, event: 'Stop', matcher: '', script: 'scripts/hooks/check-turn-completion-codex.mjs', severity: 'warning' }));
  expect(plan.stdout, 'no Claude Code rows in a Codex-only plan').not.toContain('validate-commit-msg.mjs');
});

it('what uds update --plan --with-hooks lists is what uds update --with-hooks writes: the same scripts in .claude/settings.json and on disk; a second plan has nothing left to list (#310 item 3)', async () => {
  const dir = await projectWithTurnStandard();
  const args = ['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'];
  const plan = await h.runCli([...args, '--plan'], dir);
  const listed = [...plan.stdout.matchAll(/-> (scripts\/hooks\/\S+)/g)].map((m) => m[1]).sort();
  expect(listed.length, out(plan)).toBe(6);

  const real = await h.runCli(args, dir);
  expect(real.code, out(real)).toBe(0);
  expect(real.stdout).toContain('Hooks wired (6):');
  const written = Object.values(readSettings(dir).hooks).flat().map((e) => e.hooks[0].command.replace(/^node /, '')).sort();
  expect(written, 'the plan named exactly the commands that landed in settings.json').toEqual(listed);
  for (const script of listed) expect(existsSync(join(dir, ...script.split('/'))), `${script} is on disk`).toBe(true);

  const again = await h.runCli([...args, '--plan'], dir);
  expect(again.stdout).toContain('already installed, not touched');
  expect(again.stdout, 'nothing left to wire, so no list').not.toContain('Hooks that would be wired');
});

it('uds update --plan --add-standard turn-completion-integrity says the hook is not installed and how to install it; a standard without a hook gets no such line (#310 item 2)', async () => {
  const dir = makeUpgradeProject(h);
  const plan = await h.runCli(['update', '--plan', '--offline', '--add-standard', TURN_STANDARD], dir);
  expect(plan.code, out(plan)).toBe(0);
  expect(plan.stdout).toContain(`${TURN_STANDARD} declares an enforcement hook:`);
  expect(plan.stdout).toContain('claude-code: Stop -> scripts/hooks/check-turn-completion.mjs, severity: warning');
  expect(plan.stdout).toContain('the hook is NOT installed');
  expect(plan.stdout).toContain('uds update --with-hooks');

  // Control: a standard that declares no hook is not given the line (a line printed for every standard would pass the check above).
  const none = await h.runCli(['update', '--plan', '--offline', '--add-standard', 'self-review-protocol'], dir);
  expect(none.code, out(none)).toBe(0);
  expect(none.stdout).not.toContain('declares an enforcement hook');
});

it('uds update --apply --add-standard turn-completion-integrity installs the file only, says the hook is not installed, and that is true: no settings.json entry, no script (#310 item 2)', async () => {
  const dir = makeUpgradeProject(h);
  const apply = await h.runCli(['update', '--apply', '--yes', '--offline', '--add-standard', TURN_STANDARD], dir);
  expect(apply.code, out(apply)).toBe(0);
  expect(apply.stdout).toContain(`${TURN_STANDARD} declares an enforcement hook:`);
  expect(apply.stdout).toContain('the hook is NOT installed');
  expect(existsSync(join(dir, '.standards', `${TURN_STANDARD}.ai.yaml`))).toBe(true);
  expect(existsSync(settingsPath(dir)), 'the claim is true: the hook config was not written').toBe(false);
  expect(existsSync(join(dir, TURN_SCRIPT)), 'and the script was not copied').toBe(false);
});

it('uds update --plan --add-standard does not say "not installed" for a hook that is already wired (#310 item 2)', async () => {
  const dir = makeUpgradeProject(h);
  // `--with-hooks` no longer wires a standard the project lacks (#545), so a project that has this hook wired while the
  // standard is not installed is what an older UDS left behind: wire the other three with the CLI, the Stop hook by hand.
  const wire = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(wire.code, out(wire)).toBe(0);
  const settings = readSettings(dir);
  settings.hooks.Stop = [{ matcher: '', hooks: [{ type: 'command', command: `node ${TURN_SCRIPT}` }] }];
  writeFileSync(settingsPath(dir), JSON.stringify(settings, null, 2));
  expect(existsSync(join(dir, TURN_SCRIPT)), 'the script was copied with the others').toBe(true);
  const plan = await h.runCli(['update', '--plan', '--offline', '--add-standard', TURN_STANDARD, '--ai-tool', 'claude-code'], dir);
  expect(plan.code, out(plan)).toBe(0);
  expect(plan.stdout).not.toContain('declares an enforcement hook');
});

it('uds check on a project that has the standard but not its hook: an information line names the hook, and the verdict and exit code stay compliant / 0 (#310 item 2)', async () => {
  const dir = await projectWithTurnStandard();
  const check = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(check.code, out(check)).toBe(0);
  expect(check.stdout).toContain('Standards files are intact. UDS does not check whether');
  expect(check.stdout).toMatch(/ℹ \[hooks\] \d+ installed standard\(s\) declare an enforcement hook that is not wired/);
  const line = check.stdout.split('\n').find((l) => l.includes(`standard: ${TURN_STANDARD}`) && l.includes('claude-code'));
  expect(line, 'the line for the Claude Code hook').toBeTruthy();
  expect(line).toContain('Stop -> scripts/hooks/check-turn-completion.mjs');
  expect(line).toContain('severity: warning');
  expect(line).toContain('no such entry in .claude/settings.json');
  expect(check.stdout).toContain('uds update --with-hooks');
});

it('uds check --json carries the unwired hooks in a hooks field and stays success: true (#310 item 2)', async () => {
  const dir = await projectWithTurnStandard();
  const check = await h.runCli(['check', '--json', '--offline'], dir);
  expect(check.code, out(check)).toBe(0);
  const report = JSON.parse(check.stdout);
  expect(report.success).toBe(true);
  const hit = report.hooks.notWired.find((e) => e.standard === TURN_STANDARD && e.tool === 'claude-code');
  expect(hit).toMatchObject({ event: 'Stop', script: TURN_SCRIPT, severity: 'warning', configured: false, scriptPresent: false });
});

it('uds check after uds update --with-hooks says every hook is wired; deleting the script or the settings entry brings the line back with the right reason (#310 item 2)', async () => {
  const dir = await projectWithTurnStandard();
  const wire = await h.runCli(['update', '--offline', '--with-hooks'], dir);
  expect(wire.code, out(wire)).toBe(0);

  const wired = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(wired.code, out(wired)).toBe(0);
  expect(wired.stdout).not.toContain('ℹ [hooks]');
  expect(wired.stdout).toMatch(/Enforcement hooks declared by installed standards: all \d+ wired/);

  // The script is gone, the settings entry is still there.
  rmSync(join(dir, TURN_SCRIPT));
  const noScript = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(noScript.code, out(noScript)).toBe(0);
  const scriptLine = noScript.stdout.split('\n').find((l) => l.includes(`standard: ${TURN_STANDARD}`) && l.includes('claude-code'));
  expect(scriptLine, 'the missing script is reported').toContain(`${TURN_SCRIPT} is not installed`);
  expect(scriptLine, 'and the settings entry is not blamed').not.toContain('no such entry');
});

it('uds check reports a hook whose settings.json entry was removed, even though the script is on disk (#310 item 2)', async () => {
  const dir = await projectWithTurnStandard();
  const wire = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code'], dir);
  expect(wire.code, out(wire)).toBe(0);
  const settings = readSettings(dir);
  delete settings.hooks.Stop;
  writeFileSync(settingsPath(dir), JSON.stringify(settings, null, 2));
  expect(existsSync(join(dir, TURN_SCRIPT)), 'the script is still there').toBe(true);

  const check = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(check.code, out(check)).toBe(0);
  const line = check.stdout.split('\n').find((l) => l.includes(`standard: ${TURN_STANDARD}`) && l.includes('claude-code'));
  expect(line).toContain('no such entry in .claude/settings.json');
  expect(line).not.toContain('is not installed');
});

it('a project made by uds init (registry ids in the manifest) is judged on its own standards: uds check lists commit-message, logging and security-standards, and says all wired after uds update --with-hooks (#310 item 2)', async () => {
  const dir = await h.newProject('hook-wiring-init');
  const before = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(before.code, out(before)).toBe(0);
  expect(before.stdout).toContain('Standards files are intact. UDS does not check whether');
  const lines = before.stdout.split('\n').filter((l) => l.includes('claude-code:') && l.includes('no such entry in .claude/settings.json'));
  for (const standard of ['commit-message', 'logging', 'security-standards']) {
    expect(lines.some((l) => l.includes(`standard: ${standard},`)), `a line for ${standard}`).toBe(true);
  }
  expect(lines.some((l) => l.includes(`standard: ${TURN_STANDARD},`)), 'init does not install turn-completion-integrity, so it is not blamed').toBe(false);

  const wire = await h.runCli(['update', '--offline', '--with-hooks'], dir);
  expect(wire.code, out(wire)).toBe(0);
  const after = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(after.code, out(after)).toBe(0);
  expect(after.stdout).not.toContain('ℹ [hooks]');
  expect(after.stdout).toMatch(/Enforcement hooks declared by installed standards: all \d+ wired/);
});
