/**
 * The repo-wide document checks skip the top-level internal/ folder (maintainer
 * working notes that are not published), and only the top-level one.
 *
 * Each case builds a throwaway git repo with the same broken content in
 * internal/ and in docs/internal/, runs the real script, and reads its report.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
// The .ts checks need the root dependencies; CI's cli jobs install only cli/.
const TSX = join(REPO, 'node_modules', 'tsx', 'dist', 'cli.mjs');

describe('repo checks skip the top-level internal/ folder', () => {
  let root;

  const write = (rel, text) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  const copy = (rel) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    copyFileSync(join(REPO, rel), join(root, rel));
  };
  const track = () => {
    for (const args of [['init', '-q'], ['add', '-A']]) {
      expect(spawnSync('git', args, { cwd: root }).status).toBe(0);
    }
  };
  const run = (command, args) => spawnSync(command, args, { cwd: root, encoding: 'utf8' });

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'uds-skip-internal-'));
    write('package.json', '{ "type": "module" }\n');
    write('internal/note.md', 'zzname [gone](missing-note.md)\n');
    write('docs/internal/nested.md', 'zzname [gone](missing-nested.md)\n');
  });
  afterEach(() => { rmSync(root, { recursive: true, force: true }); });

  it('check-naming-and-refs reports no dangling link from internal/', (ctx) => {
    if (!existsSync(TSX)) ctx.skip('root dependencies (tsx) are not installed; run `npm ci` in the repo root');
    copy('scripts/check-naming-and-refs.ts');
    copy('cli/src/core/constants.js');
    copy('cli/src/config/ai-agent-paths.js');
    track();

    const result = run(process.execPath, [TSX, 'scripts/check-naming-and-refs.ts']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('missing-nested.md');
    expect(result.stdout).not.toContain('missing-note.md');
    expect(result.stdout).toContain('Dangling (error): 1');
  });

  it('check-name-mention-classification counts no hit from internal/', (ctx) => {
    if (!existsSync(TSX)) ctx.skip('root dependencies (tsx) are not installed; run `npm ci` in the repo root');
    write('control.md', 'zzcontrol\n');
    write('classes.tsv', '# empty\n');
    track();

    const result = run(process.execPath, [TSX, join(REPO, 'scripts', 'check-name-mention-classification.ts'),
      '--root', root, '--pattern', 'zzname', '--control-pattern', 'zzcontrol', '--control-min', '1',
      '--tsv', join(root, 'classes.tsv')]);

    expect(result.status).toBe(1);
    expect(result.stdout).toContain('docs/internal/nested.md:1');
    expect(result.stdout).not.toMatch(/(?<!docs\/)internal\/note\.md/);
    expect(result.stdout).toContain('1 筆判不了');
  });

  // bash script; the PowerShell twin carries the same exclusion and is not run here.
  it.skipIf(process.platform === 'win32')('check-docs-integrity raises no link warning from internal/', () => {
    copy('scripts/check-docs-integrity.sh');
    track();

    const result = run('bash', ['scripts/check-docs-integrity.sh']);

    expect(result.stdout).toContain('missing-nested.md');
    expect(result.stdout).not.toContain('missing-note.md');
  });
});
