/**
 * E2E: a name read from the project must not drive the terminal (CWE-150).
 *
 * `uds check` and `uds audit` print versions and file names from `.standards/manifest.json` and from the
 * `.standards/` folder. In a cloned project those can hold escape sequences. These tests run the real CLI
 * in a project that holds some and read back the bytes it printed. Cutting `guardConsole()` out of
 * `bin/uds.js` turns them red.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { showControlCharacters, guardConsole } from '../../src/utils/safe-console.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const ESC = '\u001b';
const CLEAR_SCREEN = `${ESC}[2J`;
const SET_TITLE = `${ESC}]0;PWNED\u0007`;

describe('E2E: control characters in project names stay visible text', () => {
  let project;
  let home;

  const uds = (...args) => spawnSync(process.execPath, [CLI, '--ui-lang=en', ...args], {
    cwd: project,
    encoding: 'utf8',
    env: { ...home.env, FORCE_COLOR: '1', NO_COLOR: undefined, UDS_NO_UPDATE_CHECK: '1' }
  });

  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), 'uds-test-esc-'));
    home = isolatedHome({ prefix: 'uds-test-esc-home-' });
    expect(spawnSync('git', ['init', '-q', '.'], { cwd: project }).status).toBe(0);
    const init = uds('init', '--yes');
    expect(init.status, init.stdout + init.stderr).toBe(0);

    const path = join(project, '.standards', 'manifest.json');
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    manifest.upstream.version += CLEAR_SCREEN;
    manifest.fileHashes[`.standards/gone${CLEAR_SCREEN}${SET_TITLE}.ai.yaml`] = {
      hash: `sha256:${'0'.repeat(64)}`, size: 1, installedAt: '2026-12-17T00:00:00.000Z'
    };
    writeFileSync(path, JSON.stringify(manifest, null, 2));
  }, 120000);

  afterEach(() => {
    rmSync(project, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    home.cleanup();
  });

  it.each([['check'], ['audit']])('uds %s prints them as text and keeps its own colours', (command) => {
    const { stdout, stderr } = uds(command);
    const printed = stdout + stderr;

    // The premise: the hostile name did reach the output.
    expect(printed).toContain('gone\\u001b[2J\\u001b]0;PWNED\\u0007.ai.yaml');
    expect(printed).not.toContain(CLEAR_SCREEN);
    expect(printed).not.toContain(SET_TITLE);
    expect(printed).toContain(`${ESC}[`); // colour codes of the CLI itself are still there
  }, 120000);
});

describe('showControlCharacters', () => {
  it('keeps text, tabs, newlines and colour codes, and shows the rest', () => {
    const plain = `標準\t✓\r\nnext\n${ESC}[1;31mred${ESC}[0m`;
    expect(showControlCharacters(plain)).toBe(plain);
    expect(showControlCharacters(`a\rb\u0000\u007f\u009b2J${ESC}[10A`)).toBe('a\\u000db\\u0000\\u007f\\u009b2J\\u001b[10A');
  });

  it('leaves JSON output parseable to the original value', () => {
    const value = { name: `x${CLEAR_SCREEN}\u0085\u007f` };
    expect(JSON.parse(showControlCharacters(JSON.stringify(value)))).toEqual(value);
  });

  it('passes values that are not strings through unchanged', () => {
    const seen = [];
    const target = { log: (...v) => seen.push(v), info() {}, warn() {}, error() {} };
    const object = { a: 1 };
    guardConsole(target);
    target.log(`n${CLEAR_SCREEN}`, object, 3);
    expect(seen).toEqual([['n\\u001b[2J', object, 3]]);
    expect(seen[0][1]).toBe(object);
  });
});
