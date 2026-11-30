/**
 * E2E: the minimum Node.js UDS supports is 22.13 (dev-platform #141, decision 760甲; Node 20 reached end of support
 * on 2026-04-30; 22.13 is the lowest Node 22 that commander 15 and @inquirer/prompts 8 both accept).
 *
 * `uds` has no check of its own for the Node version that runs it. The one gate is the `engines.node` field of
 * the published `cli/package.json`, which npm reads at install time. So the tests read that field the way npm does
 * (`semver`, the same range logic), then read back the places that must agree with it: the dependencies the package
 * ships, every CI workflow, and the documents that tell a person which Node to install.
 *
 * Wire that makes these red when cut (one line of source):
 *   cli/package.json   "node": ">=22.0.0"
 * Setting it back to ">=22.0.0" turns the "refuses Node 22.12" test and the dependency-floor test red; setting it back
 * to ">=20.0.0" turns the "refuses Node 20" test red as well. The tests on the workflows and the documents keep guarding
 * the places a revert of only one half would leave behind.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import semver from 'semver';

const CLI = join(import.meta.dirname, '..', '..');
const REPO = join(CLI, '..');
const read = (...parts) => readFileSync(join(REPO, ...parts), 'utf-8');
const pkg = JSON.parse(read('cli', 'package.json'));
const engines = pkg.engines.node;

describe('the published package declares Node 22.13 as its minimum', () => {
  it('refuses Node 20, 21 and 22.12, accepts 22.13 and later', () => {
    for (const v of ['20.19.0', '21.7.3', '22.0.0', '22.12.0', '22.12.9']) {
      expect(semver.satisfies(v, engines), `${v} against "${engines}"`).toBe(false);
    }
    for (const v of ['22.13.0', '22.23.5', '24.0.0']) {
      expect(semver.satisfies(v, engines), `${v} against "${engines}"`).toBe(true);
    }
  });

  it('has no dependency that needs a newer Node than the package declares', () => {
    // The lowest Node the package accepts has to be a Node every dependency accepts too, to the minor: commander 15 needs
    // 22.12 and @inquirer/prompts 8 needs 22.13, so ">=22.0.0" declared a range `uds` cannot run on. A dependency that
    // moves to a newer Node (ora 10 needs 22) while `engines` still allows the old one fails here, naming the dependency.
    const lowest = semver.minVersion(engines).version;
    let withRange = 0;
    for (const name of Object.keys(pkg.dependencies)) {
      const manifest = join(CLI, 'node_modules', ...name.split('/'), 'package.json');
      expect(existsSync(manifest), `${name} is installed (run npm ci in cli/)`).toBe(true);
      const range = JSON.parse(readFileSync(manifest, 'utf-8')).engines?.node;
      if (!range) continue;
      withRange += 1;
      expect(semver.satisfies(lowest, range), `${name} declares "${range}", Node ${lowest} is the lowest the package accepts`).toBe(true);
    }
    expect(withRange, 'dependencies that declare a Node range were found').toBeGreaterThan(0);
  });

  it('declares ora 10, the release that dropped Node 20', () => {
    expect(semver.minVersion(pkg.dependencies.ora).major).toBe(10);
    const installed = JSON.parse(readFileSync(join(CLI, 'node_modules', 'ora', 'package.json'), 'utf-8'));
    expect(semver.major(installed.version)).toBe(10);
  });
});

describe('CI runs only on Node versions the package supports', () => {
  const workflowsDir = join(REPO, '.github', 'workflows');
  const files = readdirSync(workflowsDir).filter((f) => /\.ya?ml$/.test(f));

  // every literal Node major a workflow names: `node-version: 22`, `node-version: '22'`, `image: node:22-alpine`
  const versionsIn = (text) => {
    const found = [];
    for (const m of text.matchAll(/node-version:\s*['"]?(\d+)(?:\.[\w.x]+)?['"]?\s*$/gm)) found.push(Number(m[1]));
    for (const m of text.matchAll(/image:\s*node:(\d+)/g)) found.push(Number(m[1]));
    return found;
  };

  it('names a Node version in the workflows at all', () => {
    const total = files.reduce((n, f) => n + versionsIn(readFileSync(join(workflowsDir, f), 'utf-8')).length, 0);
    expect(total).toBeGreaterThan(10);
  });

  for (const file of files) {
    it(`${file} names no Node version below the declared minimum`, () => {
      const floor = semver.minVersion(engines).major;
      for (const v of versionsIn(readFileSync(join(workflowsDir, file), 'utf-8'))) {
        expect(v, `${file} names Node ${v}`).toBeGreaterThanOrEqual(floor);
      }
    });
  }

  it('the Test matrix runs Node 22 and 24, and no other', () => {
    const ci = readFileSync(join(workflowsDir, 'ci.yml'), 'utf-8');
    const block = ci.slice(ci.indexOf('name: Test (${{ matrix.os }}'));
    const matrix = block.slice(block.indexOf('matrix:'), block.indexOf('steps:'));
    const majors = [...matrix.matchAll(/node-version:\s*(\d+)/g)].map((m) => Number(m[1]));
    expect([...new Set(majors)].sort((a, b) => a - b)).toEqual([22, 24]);
  });
});

describe('the documents tell a person to install Node 22.13', () => {
  const where = [
    ['README.md'],
    ['locales', 'zh-TW', 'README.md'],
    ['locales', 'zh-CN', 'README.md'],
  ];
  for (const parts of where) {
    it(`${parts.join('/')} badge says Node >= 22.13.0`, () => {
      const text = read(...parts);
      expect(text).toContain('Node.js-%3E%3D22.13.0');
      expect(text).not.toMatch(/Node\.js-%3E%3D2[02]\.0\.0/);
    });
  }

  for (const parts of [
    ['docs', 'user', 'GETTING-STARTED.md'],
    ['locales', 'zh-TW', 'docs', 'user', 'GETTING-STARTED.md'],
    ['locales', 'zh-CN', 'docs', 'user', 'GETTING-STARTED.md'],
  ]) {
    it(`${parts.join('/')} requires Node 22.13`, () => {
      const text = read(...parts);
      expect(text).toMatch(/Node\.js ≥ 22\.13\.0/);
      expect(text).not.toMatch(/Node\.js ≥ 2[02]\.0\.0/);
    });
  }
});
