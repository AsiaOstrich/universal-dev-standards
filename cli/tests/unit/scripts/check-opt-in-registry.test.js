/**
 * XSPEC-537 R6 (and R5's notice): the pre-release check that catches a feature with no row in the opt-in registry.
 *
 * The step is run the way a release runs it: the command is read out of `scripts/pre-release-check.sh` (step 32), and
 * executed against a throwaway copy of the files it reads (`scripts/check-opt-in-registry.mjs` finds its root from its own
 * location, so a copy of the script in a temp tree reads the temp tree's registry, package.json, CLI bin and CHANGELOG).
 * Each red case breaks ONE thing in that copy, runs the same command, and reads exit code and message; the green copy is
 * the control that the rig itself works.
 *
 * What is NOT run here: the whole of pre-release-check.sh (tests, docs sync, network). Its step list is read for the
 * wiring only; `tests/scripts/pre-release-check.bats` pins the step counter.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, cpSync, rmSync, readFileSync, writeFileSync, symlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { spawnSync } from 'child_process';

const REPO = resolve(import.meta.dirname, '../../../..');
const CLI = join(REPO, 'cli');
const posix = process.platform !== 'win32';

/** The command of step 32, with $SCRIPT_DIR filled in: read from the release script, not retyped here. */
function stepCommand(scriptsDir) {
  const line = readFileSync(join(REPO, 'scripts/pre-release-check.sh'), 'utf-8').split('\n').find((l) => l.startsWith('run_check "32"'));
  expect(line, 'pre-release-check.sh has a step 32').toBeTruthy();
  const command = line.match(/"([^"]*)"\s*$/)?.[1];
  expect(command, 'its command is the last quoted word of the line').toBeTruthy();
  return command.replace('$SCRIPT_DIR', scriptsDir);
}

let work;
let n = 0;
beforeAll(() => { work = mkdtempSync(join(tmpdir(), 'uds-optin-check-')); });
afterAll(() => rmSync(work, { recursive: true, force: true }));

/** A copy of every file the check reads, in a tree of its own. `src` and `node_modules` are the real ones (links). */
function tree() {
  const root = join(work, `tree-${++n}`);
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, 'cli/bin'), { recursive: true });
  cpSync(join(REPO, 'scripts/check-opt-in-registry.mjs'), join(root, 'scripts/check-opt-in-registry.mjs'));
  cpSync(join(REPO, 'scripts/opt-in-flag-baseline.json'), join(root, 'scripts/opt-in-flag-baseline.json'));
  cpSync(join(REPO, 'CHANGELOG.md'), join(root, 'CHANGELOG.md'));
  cpSync(join(CLI, 'opt-in-features.json'), join(root, 'cli/opt-in-features.json'));
  cpSync(join(CLI, 'package.json'), join(root, 'cli/package.json'));
  cpSync(join(CLI, 'bin/uds.js'), join(root, 'cli/bin/uds.js'));
  symlinkSync(join(CLI, 'src'), join(root, 'cli/src'), 'junction');
  symlinkSync(join(CLI, 'node_modules'), join(root, 'cli/node_modules'), 'junction');
  return root;
}
const edit = (root, rel, change) => {
  const path = join(root, rel);
  const before = readFileSync(path, 'utf-8');
  const after = change(before);
  expect(after, `fixture: the edit of ${rel} must change the file`).not.toBe(before);
  writeFileSync(path, after);
};
const editJson = (root, rel, change) => edit(root, rel, (text) => { const v = JSON.parse(text); change(v); return JSON.stringify(v, null, 2); });
const run = (root) => {
  const r = spawnSync(stepCommand(join(root, 'scripts')), { shell: true, cwd: root, encoding: 'utf-8' });
  return { code: r.status, text: `${r.stdout}\n${r.stderr}` };
};

describe.skipIf(!posix)('pre-release-check step 32: scripts/check-opt-in-registry.mjs (XSPEC-537 R6)', () => {
  it('the repository as it is: green (the control for every red case below)', () => {
    const r = run(tree());
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain('opt-in feature registry OK');
  });

  it('R6: the commit-msg row deleted, with its package.json entry deleted too: red because `--git-hooks` is now a switch nobody owns', () => {
    const root = tree();
    editJson(root, 'cli/opt-in-features.json', (v) => { v.features = []; });
    editJson(root, 'cli/package.json', (v) => { v.udsOptInFeatures = []; });
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('--git-hooks');
    expect(r.text).toContain('is in neither the registry');
  });

  it('R6: the row deleted and nothing else: red as well (the package list no longer matches)', () => {
    const root = tree();
    editJson(root, 'cli/opt-in-features.json', (v) => { v.features = []; });
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('udsOptInFeatures');
  });

  it('R6: a row whose judging code is not in the CLI: red', () => {
    const root = tree();
    editJson(root, 'cli/opt-in-features.json', (v) => { v.features[0].judge = 'a-judge-that-does-not-exist'; });
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('a-judge-that-does-not-exist');
    expect(r.text).toContain('has no function');
  });

  it('R6: package.json `udsOptInFeatures` that is not the registry\'s codes: red', () => {
    const root = tree();
    editJson(root, 'cli/package.json', (v) => { v.udsOptInFeatures = ['commit-msg-hook', 'a-code-nobody-registered']; });
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('a-code-nobody-registered');
  });

  it('R6: package.json that does not ship the registry file: red', () => {
    const root = tree();
    editJson(root, 'cli/package.json', (v) => { v.files = v.files.filter((f) => f !== 'opt-in-features.json'); });
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('does not ship opt-in-features.json');
  });

  it('R6: a new `uds update` switch that is in neither the registry nor the baseline: red, and the message names it', () => {
    const root = tree();
    edit(root, 'cli/bin/uds.js', (text) => text.replace("  .option('--dismiss-hint <code>'", "  .option('--turn-on-by-default', 'a new behaviour')\n  .option('--dismiss-hint <code>'"));
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('--turn-on-by-default');
  });

  it('R6: a new `uds init` switch, same: red; and the same switch written into the baseline (somebody decided) is green', () => {
    const root = tree();
    edit(root, 'cli/bin/uds.js', (text) => text.replace("  .option('-E, --experimental', 'Enable experimental features (methodology)')\n  .option('--force', 'Bypass UDS source-repo", "  .option('-E, --experimental', 'Enable experimental features (methodology)')\n  .option('--auto-wire', 'x')\n  .option('--force', 'Bypass UDS source-repo"));
    const red = run(root);
    expect(red.code, red.text).toBe(1);
    expect(red.text).toContain('`uds init` has a switch --auto-wire');
    editJson(root, 'scripts/opt-in-flag-baseline.json', (v) => { v.init.push('--auto-wire'); });
    const green = run(root);
    expect(green.code, green.text).toBe(0);
  });

  it('R6: a CHANGELOG "Default behavior changes" entry that names no registered feature: red; naming one that exists: green', () => {
    const root = tree();
    edit(root, 'CHANGELOG.md', (text) => text.replace('## [Unreleased]\n', '## [Unreleased]\n\n### Default behavior changes\n\n- `uds init` now does a new thing by default.\n'));
    const red = run(root);
    expect(red.code, red.text).toBe(1);
    expect(red.text).toContain('does not name a registered feature');
    edit(root, 'CHANGELOG.md', (text) => text.replace('now does a new thing by default.', 'now installs the commit-msg hook by default (opt-in: commit-msg-hook).'));
    const green = run(root);
    expect(green.code, green.text).toBe(0);
  });

  it('R5: a row that announces a default-on version needs its CHANGELOG notice in the same section; with it, green', () => {
    const root = tree();
    editJson(root, 'cli/opt-in-features.json', (v) => { v.features[0].defaultOnForExistingFrom = '99.0'; });
    const red = run(root);
    expect(red.code, red.text).toBe(1);
    expect(red.text).toContain('Upcoming default behavior changes');
    edit(root, 'CHANGELOG.md', (text) => text.replace('## [Unreleased]\n', '## [Unreleased]\n\n### Upcoming default behavior changes\n\n- The commit-msg hook will be on for existing projects too (opt-in: commit-msg-hook).\n'));
    const green = run(root);
    expect(green.code, green.text).toBe(0);
  });

  it('R5: an announcement for a version this package has already reached is not an announcement: red', () => {
    const root = tree();
    const { version } = JSON.parse(readFileSync(join(CLI, 'package.json'), 'utf-8'));
    editJson(root, 'cli/opt-in-features.json', (v) => { v.features[0].defaultOnForExistingFrom = version.split('.').slice(0, 2).join('.'); });
    edit(root, 'CHANGELOG.md', (text) => text.replace('## [Unreleased]\n', '## [Unreleased]\n\n### Upcoming default behavior changes\n\n- The hook will be on (opt-in: commit-msg-hook).\n'));
    const r = run(root);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain('at least one minor version earlier');
  });

  it('a file the check reads is missing: exit 2 ("could not look"), never a pass', () => {
    const root = tree();
    rmSync(join(root, 'scripts/opt-in-flag-baseline.json'));
    const r = run(root);
    expect(r.code, r.text).toBe(2);
  });

  it('pre-release-check.sh runs this step and counts it', () => {
    const script = readFileSync(join(REPO, 'scripts/pre-release-check.sh'), 'utf-8');
    expect(script).toContain('check-opt-in-registry.mjs --self-test');
    const last = Math.max(...[...script.matchAll(/run_check "(\d+)/g)].map((m) => Number(m[1])));
    expect(script).toMatch(new RegExp(`^TOTAL=${last + 1}$`, 'm'));
  });
});
