// The weekly reminder must count days from the latest RELEASE. git sorts v7.1.0-beta.3 above v7.1.0 unless it is told
// that "-" starts a pre-release suffix, so the reminder kept naming a beta after the stable release was out.
// Runs the step's own shell, taken from the workflow file, in a real repository.
import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'js-yaml';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const DAY = 86400;
const dirs = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop(), { recursive: true, force: true });
});

function tagStep() {
  const workflow = load(readFileSync(join(ROOT, '.github', 'workflows', 'release-reminder.yml'), 'utf8'));
  const step = workflow.jobs['release-reminder'].steps.find((s) => s.id === 'tag');
  expect(step?.run, 'the workflow has no step with id "tag"').toBeTruthy();
  return step.run;
}

/** @param {Array<[string, number]>} tags name and age in days */
function runStep(tags) {
  const dir = mkdtempSync(join(tmpdir(), 'uds-reminder-'));
  dirs.push(dir);
  const git = (args, daysAgo = 0) => {
    const at = `${Math.floor(Date.now() / 1000) - daysAgo * DAY} +0000`;
    execFileSync('git', args, {
      cwd: dir,
      env: {
        ...process.env,
        GIT_CONFIG_GLOBAL: join(dir, 'no-such-config'),
        GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_AUTHOR_DATE: at,
        GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com', GIT_COMMITTER_DATE: at
      }
    });
  };
  git(['init', '-q']);
  for (const [name, age] of tags) {
    git(['commit', '-q', '--allow-empty', '-m', name], age);
    git(['tag', name], age);
  }
  const output = join(dir, 'github_output');
  writeFileSync(output, '');
  const r = spawnSync('bash', ['-e', '-c', tagStep()], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, GIT_CONFIG_GLOBAL: join(dir, 'no-such-config'), GITHUB_OUTPUT: output }
  });
  expect(r.status, r.stderr).toBe(0);
  return Object.fromEntries(readFileSync(output, 'utf8').trim().split('\n').map((l) => l.split(/=(.*)/s).slice(0, 2)));
}

describe.skipIf(process.platform === 'win32')('release-reminder.yml: latest tag', () => {
  it('takes the stable release, not a beta of the same version', () => {
    expect(runStep([['v7.0.0', 30], ['v7.1.0-beta.2', 12], ['v7.1.0-beta.3', 9], ['v7.1.0', 1]]))
      .toEqual({ tag: 'v7.1.0', days: '1' });
  });

  it('takes the newest beta while its stable release is not out', () => {
    expect(runStep([['v7.0.0', 30], ['v7.1.0-beta.2', 12], ['v7.1.0-beta.10', 3]]))
      .toEqual({ tag: 'v7.1.0-beta.10', days: '3' });
  });

  it('says there is no tag when there is none', () => {
    expect(runStep([])).toEqual({ tag: '(none)', days: '999' });
  });
});
