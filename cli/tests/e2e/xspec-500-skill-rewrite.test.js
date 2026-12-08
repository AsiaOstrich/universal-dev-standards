/**
 * E2E: `uds skill-rewrite` turns a candidate overlay plus its calibration measurements into the adopter's local
 * overlay, or refuses (dev-platform XSPEC-500 R4 and R5; UDS issue #278).
 *
 * These run the real CLI in throwaway git projects. The effect is read back from the files the CLI wrote AND, as a
 * second read path, from the `SKILL.md` that `uds update --apply` installs afterwards: the overlay is only worth
 * something if it reaches the skill the model reads.
 *
 * No model is called anywhere: the scores are numbers in a measurement file the test writes. The expected values
 * (the lines the output must say, the sections and scores) are written down in this file, none is computed with
 * the code under test. Model and skill names are made up or taken from the shipped skill folder names.
 *
 * Cut points (each makes a specific test below go red when the line is removed):
 *   cli/bin/uds.js                          ... // wire:cli-skill-rewrite
 *   cli/src/utils/skill-rewrite.js          ... // wire:rewrite-guard-score
 *   cli/src/utils/skill-rewrite.js          ... // wire:rewrite-guard-evidence
 *   cli/src/utils/skill-rewrite.js          ... // wire:rewrite-writes-overlay
 *   cli/src/utils/skill-rewrite.js          ... // wire:rewrite-keeps-existing
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import * as yaml from 'js-yaml';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const SKILL = 'tdd-assistant';
const SECTION_A = 'two-sentence-answers';
const SECTION_B = 'name-the-file-first';
const TEXT_A = 'REWRITE-TEXT-A: answer in at most two sentences.';
const TEXT_B = 'REWRITE-TEXT-B: name the file before you describe the change.';
const LOCAL_MARK = '<!-- uds:local-overlay -->';

let root;
let home;

function run(args, cwd) {
  const env = { ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
  delete env.UDS_SKILLS_SOURCE_DIR;
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', timeout: 180000, env });
  return { status: r.status, text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}

const overlayFile = (dir) => join(dir, '.uds', 'skill-overlays', `${SKILL}.md`);
const installedSkill = (dir) => readFileSync(join(dir, '.claude', 'skills', SKILL, 'SKILL.md'), 'utf8');

/** A git project with Claude Code detected and the shipped skills installed (no tier overlay exists for them). */
function project(name) {
  const dir = join(root, name);
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const gitInit = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8', env: { ...home.env, GIT_CONFIG_NOSYSTEM: '1' } });
  expect(gitInit.status, gitInit.stderr).toBe(0);
  writeFileSync(join(dir, 'CLAUDE.md'), '# my own Claude instructions\n');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `fixture-${name}`, version: '1.0.0' }));
  const r = run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], dir);
  expect(r.status, r.text).toBe(0);
  return dir;
}

function candidate(dir, sections = [[SECTION_A, TEXT_A], [SECTION_B, TEXT_B]]) {
  const file = join(dir, 'candidate.md');
  writeFileSync(file, sections.map(([id, text]) => `## ${id}\n\n${text}\n`).join('\n'));
  return file;
}

function measurements(dir, overrides = {}) {
  const base = {
    skill: SKILL,
    tier: 'fast',
    model: 'made-up-local-7b',
    measured_at: '2026-12-02',
    original: 0.6,
    rewritten: 0.8,
    sections: {
      [SECTION_A]: { before: 0.6, after: 0.7 },
      [SECTION_B]: { before: 0.6, after: 0.72 }
    }
  };
  const file = join(dir, 'measurements.json');
  writeFileSync(file, JSON.stringify({ ...base, ...overrides }, null, 2));
  return file;
}

const rewrite = (dir, extra = []) =>
  run(['skill-rewrite', SKILL, '--candidate', join(dir, 'candidate.md'), '--measurements', join(dir, 'measurements.json'), ...extra], dir);

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-xspec500-rewrite-'));
  home = isolatedHome({ prefix: 'uds-test-xspec500-rewrite-home-' });
}, 120000);

afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  home?.cleanup();
});

describe('XSPEC-500 R4: the rewrite command writes a local overlay that reaches the installed skill', () => {
  it('adopts a candidate whose every section has a measured gain, with the evidence recorded per section', () => {
    const dir = project('adopt');
    candidate(dir);
    measurements(dir);
    const r = rewrite(dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('adopted');

    // read back, first path: the file the command wrote
    const written = readFileSync(overlayFile(dir), 'utf8');
    expect(written).toContain(TEXT_A);
    expect(written).toContain(TEXT_B);
    const front = yaml.load(written.split('---')[1]);
    const bySection = Object.fromEntries(front.evidence.map((e) => [e.section, e]));
    expect(Object.keys(bySection).sort()).toEqual([SECTION_B, SECTION_A].sort());
    expect(bySection[SECTION_A]).toMatchObject({ tier: 'fast', model: 'made-up-local-7b', before: 0.6, after: 0.7 });
    expect(bySection[SECTION_B]).toMatchObject({ tier: 'fast', model: 'made-up-local-7b', before: 0.6, after: 0.72 });
    expect(String(bySection[SECTION_A].measured_at)).toContain('2026-12-02');

    // read back, second path: what `uds update --apply` installs for the model to read
    const upd = run(['update', '--apply', '--yes'], dir);
    expect(upd.status, upd.text).toBe(0);
    const installed = installedSkill(dir);
    expect(installed).toContain(LOCAL_MARK);
    expect(installed).toContain(TEXT_A);
    expect(installed).toContain(TEXT_B);
    // the measurement numbers are for tooling and are never sent to the model
    expect(installed).not.toContain('evidence:');
    expect(installed).not.toContain('made-up-local-7b');
    // and the update did not delete what the command wrote
    expect(readFileSync(overlayFile(dir), 'utf8')).toContain(TEXT_A);
  });

  it('refuses a candidate section that has no measurement record, and writes nothing', () => {
    const dir = project('no-record');
    candidate(dir);
    measurements(dir, { sections: { [SECTION_A]: { before: 0.6, after: 0.7 } } });
    const r = rewrite(dir);
    expect(r.status, r.text).toBe(1);
    expect(r.text).toContain(SECTION_B);
    expect(r.text).toContain('no measurement record');
    expect(existsSync(overlayFile(dir))).toBe(false);
    const upd = run(['update', '--apply', '--yes'], dir);
    expect(upd.status, upd.text).toBe(0);
    expect(installedSkill(dir)).not.toContain(TEXT_B);
  });

  it('refuses a section whose measured score did not go up', () => {
    const dir = project('no-gain');
    candidate(dir);
    measurements(dir, { sections: { [SECTION_A]: { before: 0.6, after: 0.7 }, [SECTION_B]: { before: 0.6, after: 0.6 } } });
    const r = rewrite(dir);
    expect(r.status, r.text).toBe(1);
    expect(r.text).toContain(SECTION_B);
    expect(r.text).toContain('did not raise the score');
    expect(existsSync(overlayFile(dir))).toBe(false);
  });

  it('never replaces an overlay that is already there unless told to, and then keeps a copy', () => {
    const dir = project('existing');
    candidate(dir);
    measurements(dir);
    mkdirSync(join(dir, '.uds', 'skill-overlays'), { recursive: true });
    writeFileSync(overlayFile(dir), 'MY-HAND-WRITTEN-RULE: keep me.\n');
    const refused = rewrite(dir);
    expect(refused.status, refused.text).toBe(1);
    expect(refused.text).toContain('already exists');
    expect(readFileSync(overlayFile(dir), 'utf8')).toBe('MY-HAND-WRITTEN-RULE: keep me.\n');

    const replaced = rewrite(dir, ['--replace']);
    expect(replaced.status, replaced.text).toBe(0);
    expect(readFileSync(overlayFile(dir), 'utf8')).toContain(TEXT_A);
    expect(readFileSync(`${overlayFile(dir)}.bak`, 'utf8')).toBe('MY-HAND-WRITTEN-RULE: keep me.\n');
  });

  it('--dry-run says what it would do and writes nothing', () => {
    const dir = project('dry-run');
    candidate(dir);
    measurements(dir);
    const r = rewrite(dir, ['--dry-run']);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('would adopt');
    expect(existsSync(overlayFile(dir))).toBe(false);
  });

  it('rejects a skill name it does not ship, naming what it does', () => {
    const dir = project('unknown-skill');
    candidate(dir);
    measurements(dir);
    const r = run(['skill-rewrite', 'no-such-skill', '--candidate', join(dir, 'candidate.md'), '--measurements', join(dir, 'measurements.json')], dir);
    expect(r.status, r.text).toBe(2);
    expect(r.text).toContain('no-such-skill');
    expect(r.text).toContain(SKILL);
  });
});

describe('XSPEC-500 R5: a rewrite that scores lower than the original is rejected', () => {
  it('85% against 90% keeps the original, lists both scores and installs nothing', () => {
    const dir = project('worse');
    candidate(dir);
    measurements(dir, { original: 0.9, rewritten: 0.85 });
    const r = rewrite(dir);
    expect(r.status, r.text).toBe(1);
    expect(r.text).toContain('rejected');
    expect(r.text).toContain('85%');
    expect(r.text).toContain('90%');
    expect(r.text).toContain('below the original');
    expect(r.text).toContain('the original is kept');
    expect(r.text).not.toContain('did not raise the score');
    expect(existsSync(overlayFile(dir))).toBe(false);
    // the original stays: after an update the skill carries no local overlay at all
    const upd = run(['update', '--apply', '--yes'], dir);
    expect(upd.status, upd.text).toBe(0);
    expect(installedSkill(dir)).not.toContain(LOCAL_MARK);
    expect(installedSkill(dir)).not.toContain(TEXT_A);
  });

  it('the same score as the original is rejected too: an overlay is only for a measured improvement', () => {
    const dir = project('equal');
    candidate(dir);
    measurements(dir, { original: 0.8, rewritten: 0.8 });
    const r = rewrite(dir);
    expect(r.status, r.text).toBe(1);
    expect(r.text).toContain('did not raise the score');
    expect(existsSync(overlayFile(dir))).toBe(false);
  });
});
