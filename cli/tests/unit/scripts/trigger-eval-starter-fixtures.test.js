// DEC-132 decision 751A: the starter question set for the skill trigger evaluation.
// Five skills, 8 questions each: 4 that should trigger and 4 near-neighbour questions that should not.
// The set is data, so the tests pin its shape: the counts per skill, no duplicate prompts, the
// Chinese share, and that the repo's own fixture loader accepts it. The entry-point test starts
// the real co-movement check script and shows that a broken fixture makes it fail (exit 1).

import { describe, it, expect } from 'vitest';
import { spawnSync } from 'child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadFixtures, loadSkills } from '../../../scripts/lib/skill-trigger-eval-lib.mjs';

const CLI_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SKILLS_DIR = join(CLI_ROOT, '..', 'skills');
const FIXTURES_DIR = join(CLI_ROOT, 'tests', 'fixtures', 'trigger-eval');
const ECHO_SCRIPT = join(CLI_ROOT, 'scripts', 'check-trigger-eval-echo.mjs');

// Frontmatter `name` of each starter skill (skills/commit-standards declares `name: commit`, etc.).
const STARTER_SKILLS = ['code-review', 'commit', 'sdd', 'security', 'testing-guide'];
const CJK = /[㐀-鿿]/;

function load() {
  return loadFixtures(FIXTURES_DIR, loadSkills(SKILLS_DIR));
}

function runEchoCheck(fixturesDir) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  return spawnSync(
    process.execPath,
    [ECHO_SCRIPT, '--base-dir', SKILLS_DIR, '--fixtures-dir', fixturesDir],
    { encoding: 'utf8', env },
  );
}

describe('trigger-eval starter fixtures (DEC-132 751A)', () => {
  it('the fixtures directory has a file for each of the five starter skills', () => {
    const files = readdirSync(FIXTURES_DIR).filter((f) => f.endsWith('.json'));
    for (const skill of STARTER_SKILLS) expect(files).toContain(`${skill}.json`);
  });

  it('the repo loader accepts every fixture without a schema error', () => {
    const { errors } = load();
    expect(errors).toEqual([]);
  });

  it.each(STARTER_SKILLS)('%s has exactly 4 should-trigger and 4 should-not-trigger questions', (skill) => {
    const { questions } = load();
    const own = questions.filter((q) => q.skill === skill);
    expect(own.filter((q) => q.should_trigger === true)).toHaveLength(4);
    expect(own.filter((q) => q.should_trigger === false)).toHaveLength(4);
    expect(own).toHaveLength(8);
  });

  it.each(STARTER_SKILLS)('%s has at least 3 questions written in Chinese', (skill) => {
    const { questions } = load();
    const chinese = questions.filter((q) => q.skill === skill && CJK.test(q.prompt));
    expect(chinese.length).toBeGreaterThanOrEqual(3);
  });

  it('no two questions in the bank have the same prompt', () => {
    const { questions } = load();
    const seen = new Set();
    const duplicates = [];
    for (const q of questions) {
      const key = q.prompt.trim().toLowerCase();
      if (seen.has(key)) duplicates.push(q.id);
      seen.add(key);
    }
    expect(duplicates).toEqual([]);
  });

  it('the echo-check script reads the starter fixtures and reports no schema error (exit 0)', () => {
    const r = runEchoCheck(FIXTURES_DIR);
    expect(r.status).toBe(0);
    const m = r.stdout.match(/(\d+) questions read/);
    expect(m).not.toBeNull();
    expect(Number(m[1])).toBeGreaterThanOrEqual(40);
    expect(r.stdout).not.toContain('SCHEMA');
  });

  it('a fixture with a drifted field name makes the echo-check script fail (exit 1, SCHEMA line)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'trigger-fixtures-'));
    try {
      cpSync(FIXTURES_DIR, tmp, { recursive: true });
      const file = join(tmp, 'commit.json');
      const data = JSON.parse(readFileSync(file, 'utf8'));
      data.questions[0].query = data.questions[0].prompt;
      delete data.questions[0].prompt;
      writeFileSync(file, JSON.stringify(data));
      const r = runEchoCheck(tmp);
      expect(r.status).toBe(1);
      expect(r.stdout).toContain('SCHEMA');
      expect(r.stdout).toContain('commit.json[0]');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
