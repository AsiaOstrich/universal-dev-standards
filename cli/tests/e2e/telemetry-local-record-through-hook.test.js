/**
 * E2E: the installed logging hook writes the local record that `uds report` reads.
 *
 * Before this, `recordTelemetry()` had no caller in any shipped hook, so `.standards/telemetry.jsonl` was never
 * written and `uds report` always said "No telemetry data" (dev-platform decision 1131). The unit tests of the
 * wrapper passed throughout, because they called `recordTelemetry()` directly.
 *
 * Every test does what a user does:
 *   1. `uds init --yes --skills-location project --with-hooks` in a throwaway project (real CLI, real installer);
 *   2. runs the hook command init wired into `.claude/settings.json`, with the stdin payload Claude Code sends,
 *      from the project folder, in a fresh Node process;
 *   3. runs `uds report` there and reads the report back.
 * The expected report rows are written out as literals, not computed from the code under test.
 *
 * Wire that makes these red when cut (cut the line, the named tests fail):
 *   scripts/hooks/check-logging-standard.mjs   recordTelemetry(process.cwd(), entry);   // wire:hook-records-local
 *
 * Every test builds its own project, so each passes when selected on its own.
 */

import { it, expect, afterAll, vi } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness } from '../utils/staged-cli-harness.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('telemetry-local-record-through-hook');
afterAll(() => h.cleanup());

const BAD_CODE = 'console.log("debug");'; // the logging hook says exit 2
const GOOD_CODE = 'logger.info({ event: "startup" });'; // exit 0
const writePayload = (content) => JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: 'src/a.ts', content } });

/** `uds init --with-hooks` in a fresh project outside this repository; returns the project folder. */
async function makeHookedProject() {
  const dir = h.makeDir('local-record');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const init = await h.runCli(['init', '--yes', '--skills-location', 'project', '--with-hooks'], dir);
  expect(init.code, `${init.stdout}\n${init.stderr}`).toBe(0);
  return dir;
}

/** The command init wired for the logging standard, as Claude Code would run it. */
function loggingHookCommand(dir) {
  const settings = JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf-8'));
  const commands = Object.values(settings.hooks).flat().flatMap((e) => (e.hooks ?? []).map((x) => x.command));
  const command = commands.find((c) => c.includes('check-logging-standard.mjs'));
  expect(command, 'setup: init wired the logging hook').toBe('node scripts/hooks/check-logging-standard.mjs');
  return command;
}

function runHook(dir, command, stdin) {
  const [exe, ...args] = command.split(' ');
  const env = { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' };
  const r = spawnSync(exe === 'node' ? process.execPath : exe, args, { cwd: dir, env, input: stdin, encoding: 'utf-8' });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

it('a project that never ran a hook has no data to report', async () => {
  const dir = await makeHookedProject();

  const report = await h.runCli(['report'], dir);

  expect(report.code).toBe(0);
  expect(report.stdout).toContain('No telemetry data available');
});

it('default config: two runs of the installed logging hook (one fail, one pass) appear in `uds report`', async () => {
  const dir = await makeHookedProject();
  const command = loggingHookCommand(dir);
  expect(existsSync(join(dir, '.uds', 'config.json')) && readFileSync(join(dir, '.uds', 'config.json'), 'utf-8').includes('telemetryUpload'),
    'setup: no upload setting, so this is the default configuration').toBe(false);

  const bad = runHook(dir, command, writePayload(BAD_CODE));
  const good = runHook(dir, command, writePayload(GOOD_CODE));
  expect(bad.code, 'the hook keeps its verdict').toBe(2);
  expect(good.code).toBe(0);
  expect(good.stderr, 'a normal run prints nothing extra').toBe('');

  const report = await h.runCli(['report'], dir);

  expect(report.code, `${report.stdout}\n${report.stderr}`).toBe(0);
  expect(report.stdout).toContain('UDS Hook Telemetry Report');
  expect(report.stdout).toContain('Total executions: 2');
  expect(report.stdout).toMatch(/^logging\s+2\s+50\.0%\s+\d+ms$/m);
  // The raw file carries the five documented fields, in the documented values.
  const lines = readFileSync(join(dir, '.standards', 'telemetry.jsonl'), 'utf-8').trim().split('\n').map((l) => JSON.parse(l));
  expect(lines.map((l) => l.result)).toEqual(['fail', 'pass']);
  for (const l of lines) {
    expect(Object.keys(l).sort()).toEqual(['duration_ms', 'hook_type', 'result', 'standard_id', 'timestamp']);
    expect(l.standard_id).toBe('logging');
    expect(l.hook_type).toBe('PostToolUse');
  }
});

it('a record that cannot be written does not change the hook verdict, and says so on stderr', async () => {
  const dir = await makeHookedProject();
  // A folder where the file should be makes every append fail, on every platform.
  mkdirSync(join(dir, '.standards', 'telemetry.jsonl'), { recursive: true });

  const run = runHook(dir, loggingHookCommand(dir), writePayload(BAD_CODE));

  expect(run.code, 'verdict kept').toBe(2);
  expect(run.stderr).toContain('Unstructured logging detected. Use structured logging (e.g., JSON logger) instead.');
  expect(run.stderr).toContain('[uds] could not write .standards/telemetry.jsonl');
});
