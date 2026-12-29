/**
 * scripts/check-usage-docs-sync.{sh,ps1}: the documents are judged by what they say, not by their file times.
 * Runs the script itself in a copy of this repository's tracked files.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const CHEATSHEET = 'locales/zh-TW/docs/CHEATSHEET.md';
const REFERENCE = 'docs/reference/FEATURE-REFERENCE.md';
let dir;

function check(...args) {
  const [cmd, first] = process.platform === 'win32'
    ? ['powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/check-usage-docs-sync.ps1']]
    : ['bash', ['scripts/check-usage-docs-sync.sh']];
  const r = spawnSync(cmd, [...first, ...args], { cwd: dir, encoding: 'utf-8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
const read = (rel) => readFileSync(join(dir, rel), 'utf-8');
const edit = (rel, change) => writeFileSync(join(dir, rel), change(read(rel)));

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'uds-usage-docs-'));
  const files = execFileSync('git', ['ls-files', '-z', '--', '.usage-docs.yaml', 'skills', 'core', 'scripts', 'docs', 'locales', 'cli/bin', 'cli/src', 'cli/*.json'],
    { cwd: REPO, encoding: 'utf-8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
  for (const f of files) {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    copyFileSync(join(REPO, f), join(dir, f));
  }
  symlinkSync(join(REPO, 'cli/node_modules'), join(dir, 'cli/node_modules'), 'junction');
}, 60_000);
afterAll(() => rmSync(dir, { recursive: true, force: true }));
beforeEach(() => { for (const f of [CHEATSHEET, REFERENCE]) copyFileSync(join(REPO, f), join(dir, f)); });

describe('check-usage-docs-sync', () => {
  it('should_pass_when_the_documents_are_older_than_their_sources_but_say_the_same', () => {
    for (const f of [CHEATSHEET, REFERENCE]) utimesSync(join(dir, f), new Date('2020-01-01'), new Date('2020-01-01'));
    const r = check();
    expect(r.status, r.out).toBe(0);
  }, 60_000);

  it('should_pass_when_only_the_generation_day_or_the_line_endings_differ', () => {
    edit(CHEATSHEET, (t) => t.replace(/Last updated: [\d-]+/, 'Last updated: 2020-01-01').replace(/\r?\n/g, '\r\n'));
    const r = check();
    expect(r.status, r.out).toBe(0);
  }, 60_000);

  it.each([CHEATSHEET, REFERENCE])('should_fail_and_name_it_when_%s_says_something_else', (rel) => {
    edit(rel, (t) => `${t}\nstale\n`);
    const r = check();
    expect(r.status).toBe(1);
    expect(r.out).toContain(`${rel.split('/').pop()} needs update`);
    expect(read(rel)).toContain('stale');
  }, 60_000);

  it('should_bring_the_documents_back_when_asked_to_fix', () => {
    edit(CHEATSHEET, (t) => `${t}\nstale\n`);
    expect(check(process.platform === 'win32' ? '-Fix' : '--fix').status).toBe(0);
    expect(read(CHEATSHEET)).not.toContain('stale');
    expect(check().status).toBe(0);
  }, 60_000);
});
