// DEC-132 L2 / D4 (dev-platform cross-project/decisions/DEC-132-skill-trigger-eval-mongodb-agent-skills.md):
// the co-movement check. A description edit that makes the description share wording with the same
// skill's own should-trigger questions is "changing the teaching material for the exam", and the
// diff alone shows it. No model is involved.
//
// Every test starts the script the way `npm run check:trigger-echo` does (the command is read from
// package.json "scripts"), reads its output back, and compares with values worked out by hand.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const CLI_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// Prompt of the should-trigger question a1, 11 tokens:
//   help me reconcile the quarterly ledger statements for the client today
const A1 = 'Help me reconcile the quarterly ledger statements for the client today';
// The 10-token span of it that an echoing edit pastes into the description.
const COPIED_SPAN = 'help me reconcile the quarterly ledger statements for the client';

const BASE_LINES = ['[UDS] Handle billing documents.', 'Use when: creating invoices.', 'Keywords: invoice, billing'];

let root;
let baseDir;
let skillsDir;
let fixturesDir;

function writeSkill(dir, lines, name = 'alpha') {
  mkdirSync(join(dir, name), { recursive: true });
  writeFileSync(
    join(dir, name, 'SKILL.md'),
    `---\nname: ${name}\ndescription: |\n${lines.map((l) => `  ${l}`).join('\n')}\n---\n\n# ${name}\n`,
  );
}

function writeFixtures(questions) {
  mkdirSync(fixturesDir, { recursive: true });
  writeFileSync(join(fixturesDir, 'alpha.json'), JSON.stringify({ skill: 'alpha', questions }, null, 2));
}

const q = (id, prompt, should_trigger) => ({ id, prompt, should_trigger, ambiguity: 'low' });

function runCheck(args) {
  const pkg = JSON.parse(readFileSync(join(CLI_ROOT, 'package.json'), 'utf8'));
  const command = pkg.scripts['check:trigger-echo'];
  if (typeof command !== 'string') throw new Error('cli/package.json has no "check:trigger-echo" script');
  const [exe, ...rest] = command.split(/\s+/);
  if (exe !== 'node') throw new Error(`"check:trigger-echo" is expected to start with "node", got: ${command}`);
  return spawnSync(process.execPath, [...rest, ...args], { cwd: CLI_ROOT, encoding: 'utf8' });
}

const baseArgs = (extra = []) => [
  '--skills-dir', skillsDir,
  '--fixtures-dir', fixturesDir,
  '--base-dir', baseDir,
  '--json',
  ...extra,
];

const json = (r) => JSON.parse(r.stdout);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-trigger-echo-'));
  baseDir = join(root, 'base-skills');
  skillsDir = join(root, 'skills');
  fixturesDir = join(root, 'fixtures');
  writeSkill(baseDir, BASE_LINES);
  writeFixtures([
    q('a1', A1, true),
    q('a2', 'What does the weather look like in the north tomorrow', false),
  ]);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('check-trigger-eval-echo', () => {
  it('a description edit that copies wording from its own should-trigger prompts is flagged by the co-movement check', () => {
    writeSkill(skillsDir, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`]);
    const r = runCheck(baseArgs());
    expect(r.status, r.stderr).toBe(0); // a warning, not a block (DEC-132 D4)
    const out = json(r);
    expect(out.changedSkills).toEqual(['alpha']);
    // 8 four-token grams in the question; the pasted 10-token span supplies 7 of them: 7/8.
    expect(out.flags).toEqual([{ skill: 'alpha', id: 'a1', before: 0, after: 0.875, copied: COPIED_SPAN }]);
  });

  it('the readable output names the question and the pasted wording, and --strict turns it into exit 1', () => {
    writeSkill(skillsDir, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`]);
    const readable = runCheck(['--skills-dir', skillsDir, '--fixtures-dir', fixturesDir, '--base-dir', baseDir]);
    expect(readable.status).toBe(0);
    expect(readable.stdout).toContain(`ECHO alpha/a1`);
    expect(readable.stdout).toContain(`longest verbatim run: "${COPIED_SPAN}"`);
    expect(readable.stdout).toContain('WARNING only');

    const strict = runCheck(['--skills-dir', skillsDir, '--fixtures-dir', fixturesDir, '--base-dir', baseDir, '--strict']);
    expect(strict.status).toBe(1);
  });

  it('an edit that adds unrelated wording is not flagged, though the description did change', () => {
    writeSkill(skillsDir, [...BASE_LINES, 'Also covers tax receipts and expense reports.']);
    const out = json(runCheck(baseArgs()));
    expect(out.changedSkills).toEqual(['alpha']);
    expect(out.flags).toEqual([]);
  });

  it('copying wording from a should-NOT-trigger question is not flagged', () => {
    writeSkill(skillsDir, [...BASE_LINES, 'Not for: what does the weather look like in the north tomorrow.']);
    expect(json(runCheck(baseArgs())).flags).toEqual([]);
  });

  it('an edit that removes copied wording lowers the overlap and is not flagged', () => {
    writeSkill(baseDir, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`]);
    writeSkill(skillsDir, BASE_LINES);
    const out = json(runCheck(baseArgs()));
    expect(out.changedSkills).toEqual(['alpha']);
    expect(out.flags).toEqual([]);
  });

  it('a description already echoing the question before the edit is not flagged when the edit leaves the overlap alone', () => {
    writeSkill(baseDir, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`]);
    writeSkill(skillsDir, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`, 'Also covers tax receipts.']);
    expect(json(runCheck(baseArgs())).flags).toEqual([]);
  });

  it('a skill whose description did not change is not examined', () => {
    writeSkill(skillsDir, BASE_LINES);
    const out = json(runCheck(baseArgs()));
    expect(out.changedSkills).toEqual([]);
    expect(out.flags).toEqual([]);
  });

  it('Chinese wording is compared character by character', () => {
    writeFixtures([q('a1', '幫我對帳這個月的銷貨明細並開立發票', true)]);
    writeSkill(skillsDir, [...BASE_LINES, 'Use when: 幫我對帳這個月的銷貨明細。']);
    const out = json(runCheck(baseArgs()));
    // 17 characters, 14 four-grams; the pasted 12 characters give 9 of them: 9/14.
    expect(out.flags).toHaveLength(1);
    expect(out.flags[0]).toMatchObject({ skill: 'alpha', id: 'a1', before: 0 });
    expect(out.flags[0].after).toBeCloseTo(9 / 14, 10);
    expect(out.flags[0].copied).toBe('幫 我 對 帳 這 個 月 的 銷 貨 明 細');
  });

  it('a fixture with a drifted field name is a schema error (exit 1), not a silent skip', () => {
    writeFixtures([{ id: 'a1', query: A1, should_trigger: true, ambiguity: 'low' }]);
    writeSkill(skillsDir, BASE_LINES);
    const r = runCheck(baseArgs());
    expect(r.status).toBe(1);
    expect(json(r).schemaErrors.join('\n')).toContain('unknown field "query"');
  });

  it('with neither --base nor --base-dir it refuses (exit 2)', () => {
    writeSkill(skillsDir, BASE_LINES);
    const r = runCheck(['--skills-dir', skillsDir, '--fixtures-dir', fixturesDir]);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('exactly one of --base');
  });

  it('--base reads the old description from git', (ctx) => {
    const repo = join(root, 'repo');
    const repoSkills = join(repo, 'skills');
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
    const git = (...args) =>
      spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
        cwd: repo,
        encoding: 'utf8',
        env,
      });
    mkdirSync(repo, { recursive: true });
    const init = git('init', '--quiet');
    if (init.error) return ctx.skip(`git is not available here: ${init.error.message}`);
    expect(init.status, init.stderr).toBe(0);
    writeSkill(repoSkills, BASE_LINES);
    expect(git('add', '-A').status).toBe(0);
    const commit = git('commit', '--quiet', '-m', 'base');
    expect(commit.status, commit.stderr).toBe(0);
    writeSkill(repoSkills, [...BASE_LINES, `Use when: ${COPIED_SPAN}.`]);

    const r = runCheck(['--skills-dir', repoSkills, '--fixtures-dir', fixturesDir, '--base', 'HEAD', '--json']);
    expect(r.status, r.stderr).toBe(0);
    expect(json(r).flags).toEqual([{ skill: 'alpha', id: 'a1', before: 0, after: 0.875, copied: COPIED_SPAN }]);

    const missing = runCheck(['--skills-dir', repoSkills, '--fixtures-dir', fixturesDir, '--base', 'no-such-ref']);
    expect(missing.status).toBe(2);
    expect(missing.stderr).toContain('git ref not found: no-such-ref');
  });
});
