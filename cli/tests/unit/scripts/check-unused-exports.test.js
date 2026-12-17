/**
 * cli/scripts/check-unused-exports.mjs: the count of exports that no code uses may only go down.
 *
 * Every case runs the script the way CI does (a real `node` process, exit code and message read back), against
 * the real tree or a copy of it with ONE thing changed. Nothing here calls the script's functions directly.
 *
 * The three cuts the check must survive, each its own case:
 *   1. an unused export is added            -> exit 1, and the message names it
 *   2. the scan root is an empty directory  -> exit 2 (could not measure), never 0
 *   3. the step is taken out of CI          -> this file goes red (it reads ci.yml and the runner's plan)
 * plus the two ways the baseline can lie: an entry whose export is now used, and an entry whose text evidence is gone.
 *
 * Wires that make these red when cut:
 *   cli/scripts/check-unused-exports.mjs   const unused = unusedOf(rows);
 *   cli/scripts/check-unused-exports.mjs   if (sourceFiles.length === 0) return fail(2,
 *   .github/workflows/ci.yml               run: npm run check:unused-exports
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO = join(import.meta.dirname, '..', '..', '..', '..');
const SCRIPT = join(REPO, 'cli', 'scripts', 'check-unused-exports.mjs');
const BASELINE = join(REPO, 'cli', 'scripts', 'unused-exports-baseline.json');

const run = (args) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', cwd: REPO, timeout: 120_000 });
  return { code: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
};

let work;
let n = 0;
beforeAll(() => { work = mkdtempSync(join(tmpdir(), 'uds-unused-exports-')); });
afterAll(() => rmSync(work, { recursive: true, force: true }));

/** A copy of the four scanned directories: the same code the check reads in the real tree. */
function copyOfTree() {
  const root = join(work, `tree-${++n}`);
  for (const dir of ['cli/src', 'cli/bin', 'cli/scripts', 'scripts']) {
    cpSync(join(REPO, dir), join(root, dir), { recursive: true, filter: (p) => !p.includes('node_modules') });
  }
  return root;
}
const baselineWith = (change) => {
  const value = JSON.parse(readFileSync(BASELINE, 'utf8'));
  change(value);
  const path = join(work, `baseline-${++n}.json`);
  writeFileSync(path, JSON.stringify(value));
  return path;
};

describe('check-unused-exports', () => {
  it('own --self-test: the control group, the green arm, seven red arms and three exit-2 arms all behave', () => {
    const r = run(['--self-test']);
    expect(r.code, r.out).toBe(0);
    expect(r.out).toMatch(/every arm behaved \(control group, green, 7 red, 3 exit-2\)/);
  }, 120_000);

  it('the real tree is green, and the summary says how much it measured', () => {
    const r = run([]);
    expect(r.code, r.out).toBe(0);
    const m = r.out.match(/scanned (\d+) files, (\d+) exports in cli\/src, (\d+) unused, (\d+) on the baseline/);
    expect(m, r.out).not.toBeNull();
    expect(Number(m[1])).toBeGreaterThan(200);
    expect(Number(m[2])).toBeGreaterThan(500);
    // every unused export is accounted for by exactly one baseline entry
    expect(m[3]).toBe(m[4]);
  }, 120_000);

  it('CUT 1: an export nobody uses is added to cli/src -> exit 1 and the message names the file, the line and the export', () => {
    const root = copyOfTree();
    appendFileSync(join(root, 'cli/src/core/paths.js'), '\nexport function addedButNeverCalled() { return 1; }\n');
    const r = run(['--root', root]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toMatch(/UNUSED\s+cli\/src\/core\/paths\.js:\d+\s+addedButNeverCalled/);
  }, 120_000);

  it('an export used only by its own test file still counts as unused (a test proves it is right, not that anyone calls it)', () => {
    const root = copyOfTree();
    appendFileSync(join(root, 'cli/src/core/paths.js'), '\nexport function onlyATestCalls() { return 1; }\n');
    mkdirSync(join(root, 'cli/tests'), { recursive: true });
    writeFileSync(join(root, 'cli/tests/x.test.js'), "import { onlyATestCalls } from '../src/core/paths.js';\nonlyATestCalls();\n");
    const r = run(['--root', root]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain('onlyATestCalls');
  }, 120_000);

  it('CUT 2: the scan root is an empty directory -> exit 2 (could not measure), not 0', () => {
    const empty = join(work, 'empty-root');
    mkdirSync(empty, { recursive: true });
    const r = run(['--root', empty]);
    expect(r.code, r.out).toBe(2);
    expect(r.out).toMatch(/could not measure: no source files under cli\/src/);
  });

  it('a scan root whose cli/src holds no exports at all -> exit 2', () => {
    const root = join(work, 'no-exports');
    mkdirSync(join(root, 'cli/src'), { recursive: true });
    writeFileSync(join(root, 'cli/src/none.js'), 'const x = 1;\nconsole.log(x);\n');
    const r = run(['--root', root]);
    expect(r.code, r.out).toBe(2);
    expect(r.out).toMatch(/zero exports/);
  });

  it('a baseline entry whose export is now used by code -> exit 1 (STALE), so the list can only shrink', () => {
    const baseline = baselineWith((b) => b.entries.push({
      file: 'cli/src/core/manifest.js', name: 'readManifest', reason: 'x', textUsers: ['cli/scripts/test-refactoring.sh'],
    }));
    const r = run(['--baseline', baseline]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toMatch(/STALE\s+cli\/src\/core\/manifest\.js:readManifest\s+.*now used by code/);
  }, 120_000);

  it('a baseline entry whose text evidence is gone -> exit 1: the shell script no longer mentions the name', () => {
    const baseline = baselineWith((b) => {
      b.entries.find((e) => e.name === 'AVAILABLE_COMMANDS').textUsers = ['cli/scripts/test-refactoring.sh'];
    });
    const r = run(['--baseline', baseline]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toMatch(/STALE\s+cli\/src\/config\/ai-agent-paths\.js:AVAILABLE_COMMANDS\s+.*no longer mentions/);
  }, 120_000);

  it('an unused export taken off the baseline -> exit 1: the baseline is the only way to keep one', () => {
    const baseline = baselineWith((b) => { b.entries = b.entries.filter((e) => e.name !== 'clearCache'); });
    const r = run(['--baseline', baseline]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toMatch(/UNUSED\s+cli\/src\/utils\/npm-registry\.js:\d+\s+clearCache/);
  }, 120_000);

  it('a baseline that cannot be read -> exit 2, not a pass', () => {
    const r = run(['--baseline', join(work, 'does-not-exist.json')]);
    expect(r.code, r.out).toBe(2);
  });
});

describe('check-unused-exports is wired into CI and into the local parity run', () => {
  const ci = () => readFileSync(join(REPO, '.github', 'workflows', 'ci.yml'), 'utf8');
  /** The two steps, as they must appear in a job of ci.yml: the self-test first, the real check after it. */
  const wiring = (text) => {
    const selfTest = text.indexOf('run: node scripts/check-unused-exports.mjs --self-test');
    const check = text.indexOf('run: npm run check:unused-exports');
    return selfTest !== -1 && check !== -1 && selfTest < check;
  };

  it('ci.yml runs the self-test and then the check (CUT 3: take either step out and this goes red)', () => {
    expect(wiring(ci())).toBe(true);
    // the probe itself: the same question put to a ci.yml with the step removed gets "no"
    expect(wiring(ci().replace('run: npm run check:unused-exports', 'run: echo removed'))).toBe(false);
    expect(wiring(ci().replace('run: node scripts/check-unused-exports.mjs --self-test', 'run: echo removed'))).toBe(false);
  });

  it('the npm script it calls exists and points at the script', () => {
    const pkg = JSON.parse(readFileSync(join(REPO, 'cli', 'package.json'), 'utf8'));
    expect(pkg.scripts['check:unused-exports']).toBe('node scripts/check-unused-exports.mjs');
    expect(existsSync(SCRIPT)).toBe(true);
  });

  it('`npm run check:ci-parity` plans both steps, so the local run cannot be green while CI is red on it', () => {
    const r = spawnSync(process.execPath, [join(REPO, 'scripts', 'run-ci-checks-locally.mjs'), '--list'], { encoding: 'utf8', cwd: REPO });
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    const planned = r.stdout.split('\n').filter((l) => l.startsWith('  run '));
    expect(planned.some((l) => l.includes('node scripts/check-unused-exports.mjs --self-test'))).toBe(true);
    expect(planned.some((l) => l.includes('npm run check:unused-exports'))).toBe(true);
  });

  it('typescript, which the check needs, is a devDependency of cli/ and not a runtime dependency', () => {
    const pkg = JSON.parse(readFileSync(join(REPO, 'cli', 'package.json'), 'utf8'));
    expect(pkg.devDependencies.typescript).toBeTruthy();
    expect(pkg.dependencies.typescript).toBeUndefined();
  });
});
