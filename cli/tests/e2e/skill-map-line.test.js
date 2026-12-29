/**
 * One line in CLAUDE.md that says which skill is for which kind of work.
 *
 * Wires that turn this red when cut: `wire:block-carries-skill-map`, `wire:plan-expects-skill-map`,
 * `wire:check-allows-edited-skill-map`, `wire:skill-choice-updates-skill-map`.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { computeIntegrationBlockHash } from '../../src/utils/hasher.js';
import { createHarness } from '../utils/staged-cli-harness.js';

const h = createHarness('skill-map');
let base;
let project;
const file = (...p) => join(project, ...p);
const claude = () => readFileSync(file('CLAUDE.md'), 'utf8');
const manifestText = () => readFileSync(file('.standards', 'manifest.json'), 'utf8');
const lines = () => claude().split('\n').filter((l) => l.includes('uds:skill-map'));
const run = async (...args) => {
  const r = await h.runCli(args, project);
  expect(r.code, `${r.stdout}\n${r.stderr}`).toBe(0);
  return `${r.stdout}\n${r.stderr}`;
};
/** The project as a UDS without this line left it. */
const olderProject = (version) => {
  writeFileSync(file('CLAUDE.md'), claude().replace(`\n\n${lines()[0]}`, ''));
  const manifest = JSON.parse(manifestText());
  manifest.integrationBlockHashes['CLAUDE.md'] = computeIntegrationBlockHash(file('CLAUDE.md'));
  if (version) manifest.upstream.version = version;
  writeFileSync(file('.standards', 'manifest.json'), JSON.stringify(manifest, null, 2));
};
const outside = () => claude().replace(/<!-- UDS:STANDARDS:START[\s\S]*UDS:STANDARDS:END -->/, '');

beforeAll(async () => {
  base = h.makeDir('base');
  project = base;
  spawnSync('git', ['init', '-q'], { cwd: base });
  mkdirSync(join(base, '.claude'));
  await run('init', '-y');
}, 90_000);
beforeEach(() => {
  project = h.makeDir('project');
  cpSync(base, project, { recursive: true });
});
afterAll(() => h.cleanup());

describe('writing the line', () => {
  it('uds init names the five skills once, says the effect is not measured, and stays within 300 characters', () => {
    expect(lines()).toHaveLength(1);
    const [line] = lines();
    for (const id of ['commit-standards', 'checkin-assistant', 'plan', 'sweep', 'spec-driven-dev']) {
      expect(line).toContain(`→${id}`);
      expect(existsSync(file('.claude', 'skills', id, 'SKILL.md'))).toBe(true);
    }
    expect(line).toContain('effect not measured');
    expect(line.length).toBeLessThanOrEqual(300);
    expect(claude().split('UDS:STANDARDS:END')[0]).toContain(line);
  });

  it('an update from an older version adds it once, inside the UDS block only', async () => {
    olderProject('7.0.0');
    const before = outside();
    await run('update', '-y', '--offline');
    expect(lines()).toHaveLength(1);
    expect(outside()).toBe(before);
    const after = claude();
    await run('update', '--apply', '-y', '--offline');
    expect(claude()).toBe(after);
  }, 90_000);

  it('--plan names the file and writes nothing; --apply writes the line; --rollback gives both files back byte for byte', async () => {
    olderProject();
    const before = [claude(), manifestText()];
    expect(await run('update', '--plan', '--offline')).toContain('CLAUDE.md');
    expect([claude(), manifestText()]).toEqual(before);
    await run('update', '--apply', '-y', '--offline');
    expect(lines()).toHaveLength(1);
    await run('update', '--rollback', '-y');
    expect([claude(), manifestText()]).toEqual(before);
  }, 90_000);
});

describe('choosing skills', () => {
  it('--remove-skill and --add-skill change only that line, leave nothing to plan, and can be rolled back', async () => {
    const before = [claude(), manifestText()];
    const full = lines()[0];
    await run('update', '--remove-skill', 'sweep', '--offline');
    expect(lines()[0]).not.toContain('→sweep');
    expect(claude().replace(lines()[0], full)).toBe(before[0]);
    expect(await run('update', '--plan', '--offline')).toContain('No changes needed');
    await run('update', '--rollback', '-y');
    expect([claude(), manifestText()]).toEqual(before);
    await run('update', '--remove-skill', 'sweep', '--offline');
    await run('update', '--add-skill', 'sweep', '--offline');
    expect(claude()).toBe(before[0]);
  }, 120_000);
});

describe('the adopter\'s version', () => {
  it('an edited line survives every kind of update, and uds check does not call it damage', async () => {
    const clean = await run('check', '--offline', '--no-interactive');
    const edited = claude().replace('→plan', '→my-own-planner');
    writeFileSync(file('CLAUDE.md'), edited);
    expect(await run('check', '--offline', '--no-interactive')).toBe(clean);
    await run('update', '--apply', '-y', '--offline');
    await run('update', '--force', '-y', '--offline');
    expect(lines()[0]).toContain('→my-own-planner');
    expect(claude()).toBe(edited);
  }, 120_000);

  it('a deleted line is not put back', async () => {
    writeFileSync(file('CLAUDE.md'), claude().replace(`${lines()[0]}\n`, ''));
    await run('update', '--apply', '-y', '--offline');
    await run('update', '--force', '-y', '--offline');
    expect(claude()).not.toContain('→commit-standards');
  }, 90_000);

  it('uninstall leaves nothing of it', async () => {
    writeFileSync(file('CLAUDE.md'), `# Mine\n\n${claude()}`);
    await run('uninstall', '-y');
    expect(claude()).toContain('# Mine');
    expect(claude()).not.toContain('uds:skill-map');
  }, 60_000);
});
