// DEC-045-L1 — `bundle-exclude.json` is a contract: a standard that exists in `.standards/` but not in
// the bundle must be listed there WITH a reason, or the parity check fails.
//
// Each case builds a tiny fake repo (the script derives every path from its own location, so a copy
// of it, plus its own bundle-exclude.json, runs inside the fake) and reads the script's real exit
// code and output. The expected values are literals, not recomputed with the script's logic.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { spawnSync } from 'child_process';

const SCRIPT = resolve(import.meta.dirname, '../../../scripts/check-bundle-parity.mjs');
let root;

const put = (rel, text) => {
  const full = join(root, rel);
  mkdirSync(join(full, '..'), { recursive: true });
  writeFileSync(full, text);
};

const writeExclude = (excludedFiles) =>
  put('cli/scripts/bundle-exclude.json', JSON.stringify({ excluded_files: excludedFiles }, null, 2));

function runParity() {
  const r = spawnSync(process.execPath, [join(root, 'cli', 'scripts', 'check-bundle-parity.mjs')], { encoding: 'utf-8' });
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-parity-exclude-'));
  mkdirSync(join(root, 'cli', 'scripts'), { recursive: true });
  cpSync(SCRIPT, join(root, 'cli', 'scripts', 'check-bundle-parity.mjs'));
  // Standard `a` is present on every side; standard `source-only` exists ONLY in the source.
  put('.standards/a.ai.yaml', 'id: a\n');
  put('ai/standards/a.ai.yaml', 'id: a\n');
  put('cli/bundled/ai/standards/a.ai.yaml', 'id: a\n');
  put('.standards/source-only.ai.yaml', 'id: source-only\n');
  // The bundle has an (empty) extensions dir on both sides so only the .ai.yaml comparison is in play.
  mkdirSync(join(root, 'extensions'), { recursive: true });
  mkdirSync(join(root, 'cli', 'bundled', 'extensions'), { recursive: true });
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('check-bundle-parity: bundle-exclude.json contract (DEC-045-L1)', () => {
  it('fails when a source-only standard is missing from bundle-exclude.json and passes once it is listed with a reason', () => {
    writeExclude([]);
    const unlisted = runParity();
    expect(unlisted.code, unlisted.out).toBe(1);
    expect(unlisted.out).toContain('source-only.ai.yaml');
    expect(unlisted.out).toMatch(/in source but NOT in bundle/);

    writeExclude([{ path: 'source-only.ai.yaml', reason: 'internal governance standard, not shipped to adopters' }]);
    const listed = runParity();
    expect(listed.code, listed.out).toBe(0);
    expect(listed.out).toMatch(/excludes=1/);
    expect(listed.out).toMatch(/OK/);
  });

  it('fails and names the entry when an exclusion is listed with an empty reason', () => {
    writeExclude([{ path: 'source-only.ai.yaml', reason: '' }]);
    const r = runParity();
    expect(r.code, r.out).toBe(2);
    expect(r.out).toContain('source-only.ai.yaml');
    expect(r.out).toMatch(/missing or empty "reason"/);
  });

  it('fails when the reason is whitespace only', () => {
    writeExclude([{ path: 'source-only.ai.yaml', reason: '   ' }]);
    const r = runParity();
    expect(r.code, r.out).toBe(2);
    expect(r.out).toMatch(/missing or empty "reason"/);
  });

  it('fails when an exclusion has no reason key at all', () => {
    writeExclude([{ path: 'source-only.ai.yaml' }]);
    const r = runParity();
    expect(r.code, r.out).toBe(2);
    expect(r.out).toMatch(/missing or empty "reason"/);
  });

  it('fails when an exclusion is a bare string (no place to put a reason)', () => {
    writeExclude(['source-only.ai.yaml']);
    const r = runParity();
    expect(r.code, r.out).toBe(2);
    expect(r.out).toMatch(/excluded_files\[0\]/);
  });
});
