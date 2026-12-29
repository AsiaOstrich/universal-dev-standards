/**
 * How much a decision record must say about being wrong: chosen on install and update, checked by `uds check`.
 *
 * Wires that turn this red when cut: `wire:init-decides-decision-level`, `wire:init-records-decision-level`,
 * `wire:update-decides-decision-level`, `wire:config-sets-decision-level`, `wire:check-reads-decision-records`,
 * `wire:decision-look-back`.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness } from '../utils/staged-cli-harness.js';

const h = createHarness('decision-records');
const out = (r) => `${r.stdout}\n${r.stderr}`;
let project;
const manifestPath = () => join(project, '.standards', 'manifest.json');
const manifest = () => JSON.parse(readFileSync(manifestPath(), 'utf8'));
const adr = (name) => join(project, 'docs', 'adr', name);
const run = async (...args) => {
  const r = await h.runCli(args, project);
  expect(r.code, out(r)).toBe(0);
  return out(r);
};
/** Only the lines of this check: the rest of `uds check` is not what is tested here. */
const check = async () => {
  const r = await h.runCli(['check', '--offline', '--no-interactive'], project);
  return { code: r.code, text: out(r).split('\n').filter((l) => /decision-records|docs\/adr|Actual result/.test(l)).join('\n') };
};

const OLD = '# ADR-001: Written before the switch\n\n- **Status**: Accepted\n';
const HARD = '# ADR-002: Drop the old table\n\n- **Status**: Accepted\n- **Reversibility**: Hard\n- **Most likely cause of failure**: rows are missed\n'
  + '- **What that leads to**: wrong invoices\n- **Why we still choose this**: it is full\n- **Assumptions**: traffic doubles\n- **Expected result**: under 50 ms\n- **Review on**: 2020-01-01\n';

beforeAll(async () => {
  project = h.makeDir('project');
  spawnSync('git', ['init', '-q'], { cwd: project });
  mkdirSync(join(project, 'docs', 'adr'), { recursive: true });
  writeFileSync(adr('ADR-001-old.md'), OLD);
}, 60_000);
afterAll(() => h.cleanup());

describe('the switch', () => {
  it('uds init -y uses it for hard-to-reverse decisions, says how to change it, and remembers the records there were', async () => {
    const text = await run('init', '-y', '--skills-location', 'none');
    expect(text).toContain('Change it: uds config set decisionRecords off|hard-to-reverse|every');
    expect(text).toContain('not measured yet');
    expect(manifest().decisionRecords).toMatchObject({ level: 'hard-to-reverse', chosenBy: 'default' });
    expect(Object.keys(manifest().decisionRecords.existing)).toEqual(['docs/adr/ADR-001-old.md']);
    expect(await run('config', 'get', 'decisionRecords')).toContain('hard-to-reverse');
  }, 60_000);

  it('uds check names what a new hard-to-reverse record leaves out and what is due, and keeps its exit code', async () => {
    const before = await check();
    expect(before.text).toBe('');
    writeFileSync(adr('ADR-002-drop.md'), HARD);
    const after = await check();
    expect(after.text).toContain('1 new or changed record(s)');
    expect(after.text).toContain('not how good they are');
    expect(after.text).toContain('docs/adr/ADR-002-drop.md: not written: Strongest objection');
    expect(after.text).toContain('ADR-002-drop.md: due for a look back since 2020-01-01. Expected result: under 50 ms');
    expect(after.text).not.toContain('ADR-001');
    expect(after.code).toBe(before.code);
  }, 60_000);

  it('an old record is judged once somebody changes it', async () => {
    writeFileSync(adr('ADR-001-old.md'), `${OLD}\nMore.\n`);
    expect((await check()).text).toContain('ADR-001-old.md: not written: Reversibility');
    writeFileSync(adr('ADR-001-old.md'), OLD);
  }, 60_000);

  it('uds config set turns it off, and an update leaves the choice as it is', async () => {
    await run('config', 'set', 'decisionRecords', 'off');
    expect((await check()).text).toBe('');
    const text = await run('update', '--apply', '-y', '--offline');
    expect(text).not.toContain('decisionRecords');
    expect(manifest().decisionRecords).toMatchObject({ level: 'off', chosenBy: 'command' });
  }, 60_000);

  it('turning it on again starts from the records there are now', async () => {
    await run('config', 'set', 'decisionRecords', 'every');
    expect(Object.keys(manifest().decisionRecords.existing)).toHaveLength(2);
    expect((await check()).text).not.toContain('not written');
  }, 60_000);

  it('refuses another value and changes nothing', async () => {
    const before = readFileSync(manifestPath(), 'utf8');
    const r = await h.runCli(['config', 'set', 'decisionRecords', 'maybe'], project);
    expect(r.code).toBe(1);
    expect(readFileSync(manifestPath(), 'utf8')).toBe(before);
  }, 60_000);
});

describe('a project installed before the switch existed', () => {
  const forget = () => {
    const { decisionRecords: _gone, ...rest } = manifest();
    writeFileSync(manifestPath(), JSON.stringify(rest, null, 2));
  };

  it('is not judged, and is not written to by --plan or by a run nobody can answer', async () => {
    forget();
    expect((await check()).text).toBe('');
    await run('update', '--plan', '--offline');
    await run('update', '--offline');
    expect(manifest().decisionRecords).toBeUndefined();
  }, 60_000);

  it.each([[['update', '-y', '--offline']], [['update', '--apply', '-y', '--offline']]])('uds %s takes the default and says so once', async (args) => {
    forget();
    expect(await run(...args)).toContain('Change it: uds config set decisionRecords');
    expect(manifest().decisionRecords).toMatchObject({ level: 'hard-to-reverse', chosenBy: 'default' });
    expect(await run(...args)).not.toContain('decisionRecords');
  }, 60_000);

  it('uds update --rollback gives the manifest back as it was before the apply that recorded the choice', async () => {
    forget();
    rmSync(join(project, '.standards', 'testing.ai.yaml'));
    const before = readFileSync(manifestPath(), 'utf8');
    await run('update', '--apply', '-y', '--offline');
    expect(manifest().decisionRecords).toMatchObject({ level: 'hard-to-reverse' });
    await run('update', '--rollback', '-y');
    expect(readFileSync(manifestPath(), 'utf8')).toBe(before);
  }, 60_000);

  it('uds check does not fail when there is no docs/adr folder', async () => {
    rmSync(join(project, 'docs'), { recursive: true });
    expect((await check()).text).toBe('');
  }, 60_000);
});
