// [Source: docs/specs/SPEC-TELEMETRY-002-hook-upload.md] [Docs: docs/TELEMETRY-UPLOAD.md]
//
// The upload half of scripts/hooks/telemetry-wrapper.mjs, called directly. The end-to-end proof that an
// installed hook really sends is cli/tests/e2e/telemetry-upload-through-hook.test.js; this file pins the parts
// that test cannot reach cheaply: the URL rules, the double guard, the payload's privacy, and that the hook
// file's own copy of the redaction rules is the SDK's.
//
// Expected values are written out as literals, not computed with the code under test.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  SENSITIVE_PATTERNS, redactObject, normalizeServerUrl, shouldUpload, buildPayload, uploadTelemetry,
  DEFAULT_TELEMETRY_SERVER,
} from '../../../../scripts/hooks/telemetry-wrapper.mjs';
import * as sdk from 'asiaostrich-telemetry-client';

const ENTRY = { standard_id: 'logging', hook_type: 'PostToolUse', exitCode: 0, duration_ms: 85 };

describe('normalizeServerUrl', () => {
  it('adds the ingest path to a bare domain, with or without a trailing slash', () => {
    expect(normalizeServerUrl('https://telemetry.example.com')).toBe('https://telemetry.example.com/api/v1/ingest/telemetry');
    expect(normalizeServerUrl('https://telemetry.example.com/')).toBe('https://telemetry.example.com/api/v1/ingest/telemetry');
  });

  it('keeps a server that already has a path, and its port', () => {
    expect(normalizeServerUrl('https://telemetry.example.com:8443/custom/ingest')).toBe('https://telemetry.example.com:8443/custom/ingest');
    expect(normalizeServerUrl('https://telemetry.example.com/api/v1/ingest/telemetry')).toBe('https://telemetry.example.com/api/v1/ingest/telemetry');
  });

  it('the shipped default server (a bare domain) resolves to the real ingest route', () => {
    expect(normalizeServerUrl(DEFAULT_TELEMETRY_SERVER)).toBe(
      'https://asiaostrich-telemetry-server.asiaostrich-telemetry.workers.dev/api/v1/ingest/telemetry',
    );
  });

  it('accepts plain http only for localhost, 127.0.0.1 and ::1 (the API key travels in a header)', () => {
    expect(normalizeServerUrl('http://127.0.0.1:8787')).toBe('http://127.0.0.1:8787/api/v1/ingest/telemetry');
    expect(normalizeServerUrl('http://localhost:8787')).toBe('http://localhost:8787/api/v1/ingest/telemetry');
    expect(normalizeServerUrl('http://[::1]:8787')).toBe('http://[::1]:8787/api/v1/ingest/telemetry');
    expect(() => normalizeServerUrl('http://telemetry.example.com')).toThrow('must be https');
  });

  it('rejects a value that is not a URL, and a scheme that is not http(s)', () => {
    expect(() => normalizeServerUrl('telemetry.example.com')).toThrow('not a URL');
    expect(() => normalizeServerUrl('ftp://telemetry.example.com')).toThrow('must be https');
  });
});

describe('double guard and upload', () => {
  let dir;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'uds-telemetry-unit-')); });
  afterEach(() => { rmSync(dir, { recursive: true, force: true }); vi.restoreAllMocks(); });

  const config = (obj) => {
    mkdirSync(join(dir, '.uds'), { recursive: true });
    writeFileSync(join(dir, '.uds', 'config.json'), typeof obj === 'string' ? obj : JSON.stringify(obj));
  };
  const okFetch = () => vi.fn(async () => ({ ok: true, status: 201, body: null }));

  it('is off without a config file, with telemetryUpload false, with it non-boolean, and with an empty or missing key', () => {
    expect(shouldUpload(dir)).toBe(false);
    for (const c of [
      { telemetryUpload: false, telemetryApiKey: 'k' },
      { telemetryUpload: 'true', telemetryApiKey: 'k' },
      { telemetryUpload: 1, telemetryApiKey: 'k' },
      { telemetryUpload: true, telemetryApiKey: '' },
      { telemetryUpload: true },
      { telemetryUpload: true, telemetryApiKey: 42 },
    ]) {
      config(c);
      expect(shouldUpload(dir), JSON.stringify(c)).toBe(false);
    }
  });

  it('is on only with telemetryUpload true and a non-empty key', () => {
    config({ telemetryUpload: true, telemetryApiKey: 'k' });
    expect(shouldUpload(dir)).toBe(true);
  });

  it('makes no request when off', async () => {
    const fetchImpl = okFetch();
    config({ telemetryUpload: false, telemetryApiKey: 'k', telemetryServer: 'https://t.example.com' });
    await uploadTelemetry(dir, ENTRY, { fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('posts the fixed fields to the normalised URL with the key header and a time limit', async () => {
    const fetchImpl = okFetch();
    config({ telemetryUpload: true, telemetryApiKey: 'key-1', telemetryServer: 'https://t.example.com' });
    await uploadTelemetry(dir, ENTRY, { fetchImpl });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://t.example.com/api/v1/ingest/telemetry');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'X-API-Key': 'key-1' });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(init.body)).toMatchObject({ project: 'uds', event_type: 'PostToolUse', standard_id: 'logging', pass: true, duration_ms: 85 });
  });

  it('does not throw and does not make a request for a malformed config file', async () => {
    const fetchImpl = okFetch();
    config('{ not json');
    await expect(uploadTelemetry(dir, ENTRY, { fetchImpl })).resolves.toBeUndefined();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('says one line and sends nothing when the configured server is unusable', async () => {
    const fetchImpl = okFetch();
    const write = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    config({ telemetryUpload: true, telemetryApiKey: 'k', telemetryServer: 'http://t.example.com' });
    await uploadTelemetry(dir, ENTRY, { fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(write).toHaveBeenCalledTimes(1);
    expect(write.mock.calls[0][0]).toBe('[uds] telemetry upload is enabled but nothing was sent: telemetryServer must be https (http is accepted only for localhost)\n');
  });

  it('does not throw and stays silent when the network fails', async () => {
    const write = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    config({ telemetryUpload: true, telemetryApiKey: 'k', telemetryServer: 'https://t.example.com' });
    await expect(uploadTelemetry(dir, ENTRY, { fetchImpl: async () => { throw new Error('ECONNREFUSED'); } })).resolves.toBeUndefined();
    expect(write).not.toHaveBeenCalled();
  });

  it('does not throw when fetch itself is missing', async () => {
    config({ telemetryUpload: true, telemetryApiKey: 'k', telemetryServer: 'https://t.example.com' });
    await expect(uploadTelemetry(dir, ENTRY, { fetchImpl: null })).resolves.toBeUndefined();
  });
});

describe('payload privacy', () => {
  it('has exactly six keys, none of which the redactor would blank, and no path or user name', () => {
    const payload = buildPayload({ ...ENTRY, file_path: '/Users/someone/secret/project/a.ts', cwd: '/home/someone' });
    expect(Object.keys(payload).sort()).toEqual(['duration_ms', 'event_type', 'pass', 'project', 'standard_id', 'user_id']);
    expect(redactObject(payload)).toEqual(payload);
    expect(JSON.stringify(payload)).not.toMatch(/\/Users\/|\/home\/|someone/);
    expect(payload.user_id).toMatch(/^[0-9a-f]{16}$/);
  });

  it('pass is true only for exit code 0', () => {
    expect(buildPayload({ ...ENTRY, exitCode: 0 }).pass).toBe(true);
    expect(buildPayload({ ...ENTRY, exitCode: 1 }).pass).toBe(false);
    expect(buildPayload({ ...ENTRY, exitCode: 2 }).pass).toBe(false);
  });
});

describe('the hook file carries the SDK redaction rules, not its own version of them', () => {
  const SAMPLE = {
    api_key: 'a', Authorization: 'b', nested: { password: 'c', ok: 'fine', deeper: { file_path: '/x', note: 'n' } },
    list: [{ token: 't', keep: 'k' }, 'plain', 3], email: 'e@example.com', source_code: 'x', count: 7, flag: true, nothing: null,
  };

  it('has the same pattern list as asiaostrich-telemetry-client', () => {
    expect(SENSITIVE_PATTERNS).toEqual(sdk.SENSITIVE_PATTERNS);
  });

  it('redacts a nested sample exactly as the SDK does, and a literal expectation holds', () => {
    expect(redactObject(SAMPLE)).toEqual(sdk.redactObject(SAMPLE));
    expect(redactObject(SAMPLE)).toEqual({
      api_key: '[REDACTED]', Authorization: '[REDACTED]',
      nested: { password: '[REDACTED]', ok: 'fine', deeper: { file_path: '[REDACTED]', note: 'n' } },
      list: [{ token: '[REDACTED]', keep: 'k' }, 'plain', 3], email: '[REDACTED]', source_code: '[REDACTED]',
      count: 7, flag: true, nothing: null,
    });
  });
});
