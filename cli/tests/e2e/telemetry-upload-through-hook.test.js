/**
 * E2E: opt-in telemetry upload, from the installed hook to a server that reads the request back.
 *
 * Before this, `uploadTelemetry()` had no caller in any shipped hook, and the one place that imported the
 * uploader used a path (`../../cli/src/...`) that does not exist inside a user's project. The unit tests of the
 * uploader passed throughout, because they handed it a mock and called it directly (dev-platform decision 1123).
 *
 * Every test here does what a user does:
 *   1. `uds init --yes --with-hooks` in a throwaway project (the real CLI, the real installer);
 *   2. writes `.uds/config.json` the way the docs say (docs/TELEMETRY-UPLOAD.md);
 *   3. runs the hook command that init wired into `.claude/settings.json`, with the stdin payload Claude Code sends,
 *      from the project folder, in a fresh Node process that cannot see this repository's node_modules;
 *   4. reads back what a local fake HTTP server received.
 * The expected request (path, header, fields) is written out below as literals, not computed from the code under test.
 *
 * Wires that make these red when cut (one line each; cut it and the named tests fail):
 *   scripts/hooks/check-logging-standard.mjs   await uploadTelemetry(process.cwd(), entry);        // wire:hook-calls-upload
 *   scripts/hooks/telemetry-wrapper.mjs        if (url.pathname === '' || url.pathname === '/') url.pathname = INGEST_PATH;   // wire:bare-domain-gets-path
 *
 * Every test builds its own project and server, so each passes when selected on its own.
 */

import { it, expect, afterAll, afterEach, vi } from 'vitest';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness } from '../utils/staged-cli-harness.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('telemetry-upload-through-hook');
afterAll(() => h.cleanup());

const servers = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map((s) => new Promise((resolve) => { s.closeAllConnections?.(); s.close(resolve); })));
});

/** A local HTTP server; `reply(res)` decides what it answers (default: 201 JSON, like the real ingest route). */
async function startServer(reply = (res) => { res.writeHead(201, { 'content-type': 'application/json' }); res.end('{"id":"x"}'); }) {
  const received = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      received.push({ method: req.method, url: req.url, apiKey: req.headers['x-api-key'], contentType: req.headers['content-type'], raw: body });
      reply(res);
    });
  });
  servers.push(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { received, origin: `http://127.0.0.1:${server.address().port}` };
}

/** `uds init --with-hooks` in a fresh project outside this repository; returns the project folder. */
async function makeHookedProject() {
  const dir = h.makeDir('telemetry-hook');
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const init = await h.runCli(['init', '--yes', '--skills-location', 'project', '--with-hooks'], dir);
  expect(init.code, `${init.stdout}\n${init.stderr}`).toBe(0);
  return dir;
}

function writeUdsConfig(dir, settings) {
  const path = join(dir, '.uds', 'config.json');
  mkdirSync(join(dir, '.uds'), { recursive: true });
  const existing = existsSync(path) ? JSON.parse(readFileSync(path, 'utf-8')) : {};
  writeFileSync(path, JSON.stringify({ ...existing, ...settings }, null, 2));
}

/** The command init wired for the logging standard, as Claude Code would run it. */
function loggingHookCommand(dir) {
  const settings = JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf-8'));
  const commands = Object.values(settings.hooks).flat().flatMap((e) => (e.hooks ?? []).map((x) => x.command));
  const command = commands.find((c) => c.includes('check-logging-standard.mjs'));
  expect(command, 'setup: init wired the logging hook').toBe('node scripts/hooks/check-logging-standard.mjs');
  return command;
}

/** Run a wired hook command in the project folder with `stdin`; async, because the fake server lives in this process. */
function runHook(dir, command, stdin) {
  const [exe, ...args] = command.split(' ');
  const env = { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' };
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(exe === 'node' ? process.execPath : exe, args, { cwd: dir, env, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += c; });
    child.stderr.on('data', (c) => { stderr += c; });
    child.on('close', (code) => resolve({ code, stdout, stderr, ms: Date.now() - started }));
    child.stdin.end(stdin);
  });
}

const writePayload = (content) => JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: 'src/a.ts', content } });
const BAD_CODE = 'console.log("debug");'; // the logging hook says exit 2
const GOOD_CODE = 'logger.info({ event: "startup" });'; // exit 0

it('opt-in: the installed logging hook sends its result to /api/v1/ingest/telemetry with the API key, and keeps its own exit code', async () => {
  const dir = await makeHookedProject();
  const server = await startServer();
  writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: `${server.origin}/api/v1/ingest/telemetry`, telemetryApiKey: 'test-key-123' });

  const run = await runHook(dir, loggingHookCommand(dir), writePayload(BAD_CODE));

  expect(run.code, 'the hook keeps its verdict (exit 2: unstructured logging)').toBe(2);
  expect(run.stderr).toBe('Unstructured logging detected. Use structured logging (e.g., JSON logger) instead.\n');
  expect(server.received).toHaveLength(1);
  const [req] = server.received;
  expect(req.method).toBe('POST');
  expect(req.url).toBe('/api/v1/ingest/telemetry');
  expect(req.apiKey).toBe('test-key-123');
  expect(req.contentType).toBe('application/json');
  const body = JSON.parse(req.raw);
  expect(Object.keys(body).sort(), 'exactly six fields').toEqual(['duration_ms', 'event_type', 'pass', 'project', 'standard_id', 'user_id']);
  expect(body).toMatchObject({ project: 'uds', event_type: 'PostToolUse', standard_id: 'logging', pass: false });
  expect(Number.isInteger(body.duration_ms) && body.duration_ms >= 0 && body.duration_ms < 5000).toBe(true);
  expect(body.user_id).toMatch(/^[0-9a-f]{16}$/);
  // Nothing about the project or the written code leaves the machine, and neither does the key.
  expect(req.raw).not.toContain('console.log');
  expect(req.raw).not.toContain('src/a.ts');
  expect(req.raw).not.toContain(dir);
  expect(req.raw).not.toContain('test-key-123');
});

it('a passing run is reported as pass=true', async () => {
  const dir = await makeHookedProject();
  const server = await startServer();
  writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: `${server.origin}/api/v1/ingest/telemetry`, telemetryApiKey: 'k' });

  const run = await runHook(dir, loggingHookCommand(dir), writePayload(GOOD_CODE));

  expect(run.code).toBe(0);
  expect(run.stderr).toBe('');
  expect(server.received).toHaveLength(1);
  expect(JSON.parse(server.received[0].raw).pass).toBe(true);
});

it('a telemetryServer given as a bare domain (with or without a trailing slash) still reaches /api/v1/ingest/telemetry', async () => {
  for (const suffix of ['', '/']) {
    const dir = await makeHookedProject();
    const server = await startServer();
    writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: `${server.origin}${suffix}`, telemetryApiKey: 'k' });

    await runHook(dir, loggingHookCommand(dir), writePayload(GOOD_CODE));

    expect(server.received.map((r) => r.url), `server "${server.origin}${suffix}"`).toEqual(['/api/v1/ingest/telemetry']);
  }
});

it('telemetryUpload not true (absent, false): the server receives nothing and the hook prints nothing extra', async () => {
  for (const config of [null, { telemetryUpload: false }, { telemetryUpload: 'true' }]) {
    const dir = await makeHookedProject();
    const server = await startServer();
    if (config) writeUdsConfig(dir, { ...config, telemetryServer: server.origin, telemetryApiKey: 'k' });
    else writeUdsConfig(dir, { telemetryServer: server.origin, telemetryApiKey: 'k' });

    const run = await runHook(dir, loggingHookCommand(dir), writePayload(GOOD_CODE));

    expect(run.code).toBe(0);
    expect(run.stderr).toBe('');
    expect(server.received, `config ${JSON.stringify(config)}`).toHaveLength(0);
  }
});

it('telemetryUpload true but telemetryApiKey empty or missing: the server receives nothing', async () => {
  for (const key of [{ telemetryApiKey: '' }, {}]) {
    const dir = await makeHookedProject();
    const server = await startServer();
    writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: server.origin, ...key });

    const run = await runHook(dir, loggingHookCommand(dir), writePayload(GOOD_CODE));

    expect(run.code).toBe(0);
    expect(server.received, JSON.stringify(key)).toHaveLength(0);
  }
});

it('a server that never answers cannot hold the hook: it ends within the time limit with its own exit code', async () => {
  const dir = await makeHookedProject();
  const server = await startServer(() => { /* never replies */ });
  writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: server.origin, telemetryApiKey: 'k' });

  const run = await runHook(dir, loggingHookCommand(dir), writePayload(BAD_CODE));

  expect(server.received, 'the request did arrive').toHaveLength(1);
  expect(run.code).toBe(2);
  expect(run.ms, 'limit is 2 s plus start-up').toBeLessThan(6000);
});

it('a server that answers 401: the hook keeps its exit code and says once that the server rejected the upload', async () => {
  const dir = await makeHookedProject();
  const server = await startServer((res) => { res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"Invalid API key"}'); });
  writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: server.origin, telemetryApiKey: 'wrong' });

  const run = await runHook(dir, loggingHookCommand(dir), writePayload(GOOD_CODE));

  expect(run.code).toBe(0);
  expect(server.received).toHaveLength(1);
  expect(run.stderr).toBe('[uds] telemetry upload was rejected by the server (HTTP 401); check telemetryServer and telemetryApiKey in .uds/config.json\n');
});

it('a server that is not listening: the hook keeps its exit code and stays silent', async () => {
  const dir = await makeHookedProject();
  const server = await startServer();
  const closedOrigin = server.origin;
  await new Promise((resolve) => { servers[0].close(resolve); });
  writeUdsConfig(dir, { telemetryUpload: true, telemetryServer: closedOrigin, telemetryApiKey: 'k' });

  const run = await runHook(dir, loggingHookCommand(dir), writePayload(BAD_CODE));

  expect(run.code).toBe(2);
  expect(run.stderr).toBe('Unstructured logging detected. Use structured logging (e.g., JSON logger) instead.\n');
});
