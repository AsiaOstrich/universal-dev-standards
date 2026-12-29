/**
 * E2E: `uds init --personal` uses UDS in a team repository without the team seeing it (UDS-SPEC-003).
 *
 * Read back: `git status`, the bytes of the files the team committed, git's own `info/exclude` and `core.hooksPath`, and
 * git's answer to `git commit`.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js   // wire:init-personal-options
 *   cli/src/commands/init.js   // wire:init-personal-leaves-tracked-files
 *   cli/src/commands/init.js   // wire:init-personal-hides-files
 *   cli/bin/uds.js             // wire:personal-follows-later-commands
 *   cli/src/utils/personal-install.js // wire:personal-uninstall-removes-block
 */

import { it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, runProgram, readManifest } from '../utils/xspec-482.js';

const h = createHarness('personal-install');
afterAll(() => h.cleanup());

let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (dir, ...args) => runProgram('git', args, dir, env());
const status = (dir) => git(dir, 'status', '--porcelain', '--untracked-files=all').all;
const put = (dir, rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf-8');
const run = (dir, ...args) => h.runCli(args, dir, { env: { VITEST: '' } });
const uds = async (dir, ...args) => {
  const r = await run(dir, ...args);
  expect(r.code, out(r)).toBe(0);
  return out(r);
};
const init = (dir, ...args) => uds(dir, 'init', '--yes', '--skills-location', 'project', ...args);
const update = (dir, ...args) => uds(dir, 'update', '--yes', '--offline', ...args);

const TEAM = {
  'CLAUDE.md': '# Team rules\n',
  'AGENTS.md': '# Team agents\n',
  'package.json': `${JSON.stringify({ name: 'team', devDependencies: { husky: '^9.0.0' } }, null, 2)}\n`,
  '.gitignore': 'node_modules/\n',
  '.husky/pre-commit': 'echo team-hook\n',
  '.claude/settings.json': '{}\n',
  '.codex/config.toml': '\n'
};
const expectTeamFilesUntouched = (dir) => {
  for (const [rel, text] of Object.entries(TEAM)) expect(read(dir, rel), rel).toBe(text);
};

function teamRepo() {
  const dir = h.makeDir('team');
  expect(git(dir, 'init', '-q', '-b', 'main').code).toBe(0);
  git(dir, 'config', '--local', 'core.autocrlf', 'false');
  for (const [rel, text] of Object.entries(TEAM)) put(dir, rel, text);
  git(dir, 'add', '-A');
  const first = git(dir, 'commit', '-q', '-m', 'first');
  expect(first.code, first.all).toBe(0);
  put(dir, '.git/info/exclude', '# mine\n*.local-notes\n');
  return dir;
}

it('leaves git status empty, the team\'s files byte for byte the same and git\'s hooks alone; the user\'s own files still show', async () => {
  const dir = teamRepo();
  const said = await init(dir, '--personal', '--with-hooks');

  expect(status(dir)).toBe('');
  expectTeamFilesUntouched(dir);
  expect(git(dir, 'config', '--local', '--get', 'core.hooksPath').all).toBe('');
  for (const hook of ['pre-commit', 'commit-msg']) expect(existsSync(join(dir, '.git/hooks', hook)), hook).toBe(false);
  expect(existsSync(join(dir, '.husky/commit-msg'))).toBe(false);
  expect(git(dir, 'commit', '-q', '--allow-empty', '-m', 'the team writes messages like this').code).toBe(0);

  expect(read(dir, 'CLAUDE.local.md'), 'UDS is there all the same').toContain('.standards/');
  expect(existsSync(join(dir, '.claude/skills/commit-standards/SKILL.md'))).toBe(true);
  expect(readManifest(dir)).toMatchObject({ personal: true, agentsMd: 'off' });

  const exclude = read(dir, '.git/info/exclude');
  expect(exclude.startsWith('# mine\n*.local-notes\n'), 'the user\'s own lines stay').toBe(true);
  for (const line of ['/.standards/', '/CLAUDE.local.md', '/.claude/skills/commit-standards/']) {
    expect(exclude.split('\n')).toContain(line);
    expect(said, 'and are listed on screen').toContain(line);
  }
  expect(said).toContain('Left alone because the team has committed them');

  put(dir, '.claude/skills/my-own/SKILL.md', 'mine\n');
  put(dir, 'scripts/my-own.sh', 'mine\n');
  expect(status(dir).split('\n').filter(Boolean).sort()).toEqual(['?? .claude/skills/my-own/SKILL.md', '?? scripts/my-own.sh']);
}, 240000);

it('a later update hides what it adds and still leaves the team\'s files alone; uninstall takes the list out', async () => {
  const dir = teamRepo();
  await init(dir, '--personal');
  await update(dir, '--force');
  expect(status(dir)).toBe('');
  expectTeamFilesUntouched(dir);

  await update(dir, '--add-skill', 'open-work');
  expect(existsSync(join(dir, '.claude/skills/open-work-assistant/SKILL.md')), 'control: update created a new folder').toBe(true);
  expect(status(dir)).toBe('');
  expect(read(dir, '.git/info/exclude')).toContain('/.claude/skills/open-work-assistant/');

  await uds(dir, 'uninstall', '--yes');
  expect(existsSync(join(dir, '.standards'))).toBe(false);
  expect(read(dir, '.git/info/exclude')).toBe('# mine\n*.local-notes\n');
  expect(status(dir)).toBe('');
  expectTeamFilesUntouched(dir);
}, 360000);

it('works in a subfolder, and uninstalling in one worktree keeps the list while another worktree still uses it', async () => {
  const dir = teamRepo();
  put(dir, 'pkg/a.txt', 'a\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'pkg');
  const other = join(h.makeDir('wt'), 'other');
  const added = git(dir, 'worktree', 'add', '-q', other, '-b', 'other');
  expect(added.code, added.all).toBe(0);

  await init(join(dir, 'pkg'), '--personal');
  expect(status(dir)).toBe('');
  expect(read(dir, '.git/info/exclude')).toContain('\n/pkg/.standards/\n');
  await init(join(other, 'pkg'), '--personal');
  expect(status(other)).toBe('');

  await uds(join(dir, 'pkg'), 'uninstall', '--yes');
  expect(status(other), 'the other worktree reads the same list').toBe('');
  await uds(join(other, 'pkg'), 'uninstall', '--yes');
  expect(read(dir, '.git/info/exclude')).toBe('# mine\n*.local-notes\n');
}, 360000);

it('refuses, and installs nothing, outside git or together with an option that writes team files', async () => {
  const plain = h.makeDir('no-git');
  const noGit = await run(plain, 'init', '--yes', '--personal');
  expect(noGit.code).toBe(1);
  expect(out(noGit)).toContain('not in a git repository');
  expect(existsSync(join(plain, '.standards'))).toBe(false);

  const dir = teamRepo();
  for (const extra of [['--claude-target', 'project'], ['--content-layout', 'layered']]) {
    const r = await run(dir, 'init', '--yes', '--personal', ...extra);
    expect(r.code, out(r)).toBe(1);
    expect(existsSync(join(dir, '.standards'))).toBe(false);
  }
}, 120000);

it('control: without --personal nothing is written to info/exclude', async () => {
  const dir = teamRepo();
  await init(dir);
  expect(read(dir, '.git/info/exclude')).toBe('# mine\n*.local-notes\n');
  expect(status(dir)).toContain('?? .standards/manifest.json');
  expect(readManifest(dir).personal).toBeUndefined();
}, 120000);
