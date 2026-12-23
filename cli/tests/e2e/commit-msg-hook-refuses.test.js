/**
 * This repository's own commit-msg hook refuses what CI's commitlint would refuse.
 *
 * The entry is a real `git commit` in a throwaway repository holding copies of the hook and the
 * commitlint rules, with husky wiring them up the way `npm install` does here. Nothing is committed
 * to this repository. It needs the repo-root packages (commitlint); without them the tests are
 * skipped and say so.
 *
 * Red when cut: remove the line marked `wire:commit-msg-hook-checks-format` in cli/.husky/commit-msg.
 */
import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';

const CLI = resolve(import.meta.dirname, '../..');
const REPO = resolve(CLI, '..');
const COMMITLINT = join(REPO, 'node_modules', '@commitlint', 'cli', 'cli.js');
const HUSKY = join(CLI, 'node_modules', 'husky', 'bin.js');
const dirs = [];
afterAll(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });

/** A repository with this repo's commit-msg hook, and an empty HOME so no personal git or husky setup applies. */
function repository({ commitlintInstalled }) {
  const base = mkdtempSync(join(tmpdir(), 'uds-commit-msg-'));
  dirs.push(base);
  const root = join(base, 'repo');
  const home = join(base, 'home');
  for (const d of [root, home]) mkdirSync(d);
  for (const rel of ['cli/.husky/commit-msg', 'commitlint.config.js', 'scripts/commitlint-bilingual-rule.mjs', 'package.json']) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    copyFileSync(join(REPO, rel), join(root, rel));
  }
  chmodSync(join(root, 'cli/.husky/commit-msg'), 0o755);
  if (commitlintInstalled) symlinkSync(join(REPO, 'node_modules'), join(root, 'node_modules'), 'junction');

  // A test may itself run inside a git hook; GIT_DIR and friends would point every command at this repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && k !== 'HUSKY'));
  Object.assign(env, { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: join(home, '.config') });

  const run = (cmd, args) => {
    const r = spawnSync(cmd, args, { cwd: root, env, encoding: 'utf8', timeout: 60000 });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };
  expect(run('git', ['init', '-q']).code).toBe(0);
  expect(run(process.execPath, [HUSKY, 'cli/.husky']).code).toBe(0);

  return {
    commit: (...messages) => run('git', [
      '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false',
      'commit', '-q', '--allow-empty', ...messages.flatMap((m) => ['-m', m])
    ]),
    hasCommit: () => run('git', ['rev-parse', '--verify', '-q', 'HEAD']).code === 0
  };
}

function needsRootPackages(ctx) {
  if (!existsSync(COMMITLINT)) ctx.skip(`commitlint is not installed at ${COMMITLINT}; run \`npm ci\` in the repo root`);
}

it('git commit in this repository is refused for a message commitlint refuses, and nothing is committed', (ctx) => {
  needsRootPackages(ctx);
  const repo = repository({ commitlintInstalled: true });

  const notConventional = repo.commit('changed some things');
  expect(notConventional.code, notConventional.out).not.toBe(0);
  expect(notConventional.out).toContain('type-empty');
  expect(notConventional.out).toContain('Commit refused');

  // This repository's own rule, not a stock one: a bilingual subject needs a Chinese body paragraph too.
  const englishBodyOnly = repo.commit('fix(cli): Correct it. 修正它.', 'Only an English paragraph here.');
  expect(englishBodyOnly.code, englishBodyOnly.out).not.toBe(0);
  expect(englishBodyOnly.out).toContain('bilingual-body-language-split');

  expect(repo.hasCommit()).toBe(false);
});

it('git commit in this repository goes through for a message in the bilingual format', (ctx) => {
  needsRootPackages(ctx);
  const repo = repository({ commitlintInstalled: true });

  const good = repo.commit('fix(cli): Correct it. 修正它.', 'The value was wrong.\n\n原本的值是錯的。');
  expect(good.code, good.out).toBe(0);
  expect(repo.hasCommit()).toBe(true);
});

it('git commit says the message was not checked when commitlint is not installed, and does not block', () => {
  const repo = repository({ commitlintInstalled: false });

  const run = repo.commit('changed some things');
  expect(run.code, run.out).toBe(0);
  expect(run.out).toContain('this message was NOT checked');
  expect(repo.hasCommit()).toBe(true);
});
