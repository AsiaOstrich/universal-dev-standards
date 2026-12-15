#!/usr/bin/env node
/**
 * UDS Hook Telemetry Wrapper
 *
 * Records hook execution telemetry to .standards/telemetry.jsonl.
 * Format: {timestamp, standard_id, hook_type, result, duration_ms}
 *
 * Local record (on by default, never leaves the machine): shipped hooks that report their result call
 * `recordTelemetry()` just before they exit, so `uds report` has data. There is no opt-in for this file;
 * SPEC-TELEMETRY-001 REQ-1 has none, and only the upload below is opt-in. A write that fails prints one
 * line on stderr and the hook keeps its own exit code.
 *
 * Remote upload (opt-in, off by default): if .uds/config.json has telemetryUpload=true AND a
 * non-empty telemetryApiKey, `uploadTelemetry()` POSTs one small JSON record per hook run to the
 * telemetry server. Shipped hooks that report their result call it just before they exit.
 *
 * Self-contained on purpose: this file is copied into `<project>/scripts/hooks/` by `uds init
 * --with-hooks`, where neither `cli/src/` nor any npm package of UDS exists. It therefore uses
 * only Node built-ins (global `fetch`) and carries its own copy of the SDK's redaction rules
 * (asiaostrich-telemetry-client `redactObject`); cli/tests/unit/telemetry/telemetry-upload-redaction.test.js
 * fails if the copy drifts from the SDK.
 *
 * @see docs/specs/SPEC-TELEMETRY-001-hook-telemetry.md (REQ-1)
 * @see docs/specs/SPEC-TELEMETRY-002-hook-upload.md
 * @see docs/TELEMETRY-UPLOAD.md
 */

import { existsSync, readFileSync, appendFileSync, mkdirSync, statSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { createHash } from 'crypto';
import { hostname, platform, arch } from 'os';

export const TELEMETRY_FILE = '.standards/telemetry.jsonl';
const MAX_TELEMETRY_SIZE = 2 * 1024 * 1024; // 2MB

/**
 * Append one JSON line to a project-local .jsonl file, cutting the file to its newer half first when it is
 * over 2MB. This is the one write mechanism for local records: `recordTelemetry()` below uses it, and so does
 * `log-skill-use.mjs` (DEC-161 D2: reuse the 2MB cap and the append write, do not open a second one).
 * It throws on failure; each caller decides what a failed write means for its own exit code.
 * @param {string} projectPath - Project root path
 * @param {string} relFile - File under the project root, e.g. '.standards/telemetry.jsonl'
 * @param {object} record - Written as one line of JSON
 */
export function appendJsonlCapped(projectPath, relFile, record) {
  const filePath = join(projectPath, relFile);
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  // Rotation: truncate if exceeding 2MB
  if (existsSync(filePath)) {
    try {
      const size = statSync(filePath).size;
      if (size > MAX_TELEMETRY_SIZE) {
        const content = readFileSync(filePath, 'utf-8');
        const lines = content.trim().split('\n');
        const keepLines = lines.slice(Math.floor(lines.length / 2));
        writeFileSync(filePath, keepLines.join('\n') + '\n');
      }
    } catch { /* ignore rotation errors */ }
  }

  appendFileSync(filePath, JSON.stringify(record) + '\n');
}

/**
 * Record a hook execution telemetry entry.
 * @param {string} projectPath - Project root path
 * @param {{ standard_id: string, hook_type: string, exitCode: number, duration_ms: number }} entry
 */
export function recordTelemetry(projectPath, entry) {
  try {
    const record = {
      timestamp: new Date().toISOString(),
      standard_id: entry.standard_id,
      hook_type: entry.hook_type,
      result: entry.exitCode === 0 ? 'pass' : 'fail',
      duration_ms: entry.duration_ms,
    };
    appendJsonlCapped(projectPath, TELEMETRY_FILE, record);
  } catch (err) {
    // A failed write must not change the hook's verdict, but it must not vanish either.
    try {
      process.stderr.write(`[uds] could not write ${TELEMETRY_FILE}; \`uds report\` will miss this run: ${err.message}\n`);
    } catch { /* stderr itself is gone: nothing more to do */ }
  }
}

// ---------------------------------------------------------------------------
// Remote upload (opt-in)
// ---------------------------------------------------------------------------

const CONFIG_FILE = '.uds/config.json';
/** Server root, no path: the ingest path is added by normalizeServerUrl(). */
export const DEFAULT_TELEMETRY_SERVER = 'https://asiaostrich-telemetry-server.asiaostrich-telemetry.workers.dev';
/** The route that takes one hook-result record (asiaostrich-telemetry-server: POST + X-API-Key). */
export const INGEST_PATH = '/api/v1/ingest/telemetry';
/** A hook waits at most this long for the server, then carries on with its own exit code. */
export const UPLOAD_TIMEOUT_MS = 2000;

// Copy of asiaostrich-telemetry-client's redactor (MIT). Keys that contain one of these are blanked.
export const SENSITIVE_PATTERNS = [
  'api_key', 'apikey', 'api-key', 'password', 'passwd', 'secret', 'token', 'access_token',
  'refresh_token', 'auth', 'authorization', 'credential', 'private_key', 'private-key',
  'privatekey', 'jwt', 'bearer', 'ssn', 'credit_card', 'card_number', 'user_input',
  'user_context', 'prompt_content', 'credentials', 'prompt', 'system_prompt', 'user_prompt',
  'source_code', 'code_snippet', 'code_content', 'file_path', 'filepath', 'absolute_path',
  'git_remote', 'remote_url', 'git_url', 'repo_url', 'email', 'ip_addr', 'ipaddress',
];

export function redactString(key, value) {
  const lowerKey = key.toLowerCase();
  const sensitive = SENSITIVE_PATTERNS.some((p) => lowerKey === p || lowerKey.includes(p));
  return sensitive ? '[REDACTED]' : value;
}

export function redactObject(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (Array.isArray(value)) {
      result[key] = value.map((item) => (item !== null && typeof item === 'object' ? redactObject(item) : item));
    } else if (value !== null && typeof value === 'object') {
      result[key] = redactObject(value);
    } else if (typeof value === 'string') {
      result[key] = redactString(key, value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Read the three upload settings from <projectPath>/.uds/config.json.
 * A missing or unreadable file means "off".
 * @param {string} projectPath
 * @returns {{ telemetryUpload: boolean, telemetryServer: string, telemetryApiKey: string }}
 */
export function readTelemetryConfig(projectPath) {
  const off = { telemetryUpload: false, telemetryServer: DEFAULT_TELEMETRY_SERVER, telemetryApiKey: '' };
  try {
    const configPath = join(projectPath, CONFIG_FILE);
    if (!existsSync(configPath)) return off;
    const config = JSON.parse(readFileSync(configPath, 'utf-8'));
    return {
      telemetryUpload: config.telemetryUpload === true,
      telemetryServer: typeof config.telemetryServer === 'string' && config.telemetryServer ? config.telemetryServer : DEFAULT_TELEMETRY_SERVER,
      telemetryApiKey: typeof config.telemetryApiKey === 'string' ? config.telemetryApiKey : '',
    };
  } catch {
    return off;
  }
}

/** Double guard: telemetryUpload === true AND a non-empty telemetryApiKey. */
export function shouldUpload(projectPath) {
  const config = readTelemetryConfig(projectPath);
  return config.telemetryUpload === true && config.telemetryApiKey.length > 0;
}

/**
 * The URL one record is POSTed to. A server given as a bare domain (path empty or "/") gets the
 * ingest path added, because the HTTP client posts to exactly the URL it is handed. A server that
 * already has a path is used as written. The API key travels in a header, so a non-local server
 * must be https; plain http is accepted only for localhost / 127.0.0.1 / ::1.
 *
 * @param {string} server
 * @returns {string} the full URL
 * @throws {Error} when the value is not a usable URL (message names why)
 */
export function normalizeServerUrl(server) {
  let url;
  try {
    url = new URL(server);
  } catch {
    throw new Error(`telemetryServer is not a URL: ${server}`);
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw new Error('telemetryServer must be https (http is accepted only for localhost)');
  }
  if (url.pathname === '' || url.pathname === '/') url.pathname = INGEST_PATH; // wire:bare-domain-gets-path
  return url.toString();
}

/** SHA-256(hostname:platform:arch), first 16 hex chars: stable per machine, carries no name. */
function getAnonymousUserId() {
  return createHash('sha256').update(`${hostname()}:${platform()}:${arch()}`).digest('hex').slice(0, 16);
}

/**
 * The record that is sent: six fixed fields, nothing taken from the project or the tool input.
 * @param {{ standard_id: string, hook_type: string, exitCode: number, duration_ms: number, project?: string }} entry
 */
export function buildPayload(entry) {
  return {
    project: entry.project || 'uds',
    event_type: entry.hook_type || 'unknown',
    standard_id: entry.standard_id || 'unknown',
    pass: entry.exitCode === 0,
    duration_ms: entry.duration_ms || 0,
    user_id: getAnonymousUserId(),
  };
}

/**
 * Upload one hook result (opt-in via .uds/config.json). Never throws, never rejects, and waits at
 * most `timeoutMs`: a hook calls this just before it exits and keeps its own exit code whatever
 * happens here. Silent when off. When on, it says one line on stderr if the server answered with
 * an error status (a wrong key or URL would otherwise look exactly like "working") or the
 * configured server is unusable; an unreachable network stays silent, because offline is normal.
 *
 * @param {string} projectPath - Project root path
 * @param {{ standard_id: string, hook_type: string, exitCode: number, duration_ms: number }} entry
 * @param {{ timeoutMs?: number, fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<void>}
 */
export async function uploadTelemetry(projectPath, entry, options = {}) {
  try {
    if (!shouldUpload(projectPath)) return;
    const { timeoutMs = UPLOAD_TIMEOUT_MS, fetchImpl = globalThis.fetch } = options;
    const config = readTelemetryConfig(projectPath);

    let url;
    try {
      url = normalizeServerUrl(config.telemetryServer);
    } catch (err) {
      process.stderr.write(`[uds] telemetry upload is enabled but nothing was sent: ${err.message}\n`);
      return;
    }

    const body = JSON.stringify(redactObject(buildPayload(entry)));
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-Key': config.telemetryApiKey },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      try { await res.body?.cancel?.(); } catch { /* the status is all that is read */ }
      if (!res.ok) {
        process.stderr.write(`[uds] telemetry upload was rejected by the server (HTTP ${res.status}); check telemetryServer and telemetryApiKey in .uds/config.json\n`);
      }
    } catch {
      // Network down, timeout, DNS: silent by design (the hook must not change because of it).
    }
  } catch {
    // Anything unexpected: still never block the hook.
  }
}
