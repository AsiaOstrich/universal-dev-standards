// The model-independent shell of a calibration executor (cli/scripts/lib/calibration-executor.mjs) and the program that
// re-reads the sources of the key facts (cli/tests/fixtures/calibration/pydantic-26693b2a/verify-source.mjs).
// No model is called: `ask` is a stub. Git runs only on throwaway repositories made in a temp folder.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { ANSWER_FILE, createAnswerFileExecutor, pinnedRepoWorkspace } from '../../../scripts/lib/calibration-executor.mjs';
import { verifySource } from '../../fixtures/calibration/pydantic-26693b2a/verify-source.mjs';

const hasTar = spawnSync('tar', ['--version']).status === 0;

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-calibration-executor-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));

const ctx = (over = {}) => {
  const workdir = join(root, 'work');
  mkdirSync(workdir, { recursive: true });
  return { skill: null, arm: 'without-skill', model: 'm', prompt: 'the question', workdir, taskId: 'H1', rep: 2, timeoutSeconds: 600, ...over };
};

describe('createAnswerFileExecutor', () => {
  it('hands the model the question and writes its answer to answer.txt, where the verifier reads it', async () => {
    const seen = [];
    const executor = createAnswerFileExecutor({
      async ask(call) {
        seen.push(call);
        return { text: 'the answer', tokens: 42 };
      },
    });
    const c = ctx();
    const result = await executor.run(c);
    expect(readFileSync(join(c.workdir, ANSWER_FILE), 'utf8')).toBe('the answer');
    expect(ANSWER_FILE).toBe('answer.txt');
    expect(result.tokens).toBe(42);
    expect(result.timedOut).toBe(false);
    expect(seen).toEqual([{ prompt: 'the question', model: 'm', workdir: c.workdir, taskId: 'H1', rep: 2, timeoutSeconds: 600, skill: null }]);
  });

  it('passes a timeout on, and an empty answer is still written (an empty answer is a real answer)', async () => {
    const executor = createAnswerFileExecutor({ ask: async () => ({ text: '', timedOut: true }) });
    const c = ctx();
    expect((await executor.run(c)).timedOut).toBe(true);
    expect(readFileSync(join(c.workdir, ANSWER_FILE), 'utf8')).toBe('');
  });

  it('lets an environment failure of ask() through, so eval:ablation records the run as undeterminable', async () => {
    const executor = createAnswerFileExecutor({
      async ask() {
        throw new Error('login expired');
      },
    });
    const c = ctx();
    await expect(executor.run(c)).rejects.toThrow('login expired');
    expect(existsSync(join(c.workdir, ANSWER_FILE))).toBe(false); // nothing written: a missing answer is "cannot decide"
  });

  it('refuses an ask() that does not return text, and a missing ask()', async () => {
    const c = ctx();
    await expect(createAnswerFileExecutor({ ask: async () => ({ tokens: 1 }) }).run(c)).rejects.toThrow('must return { text: string }');
    expect(() => createAnswerFileExecutor({})).toThrow('needs an ask');
  });

  it('prepares the workspace before asking', async () => {
    const order = [];
    const executor = createAnswerFileExecutor({
      prepareWorkspace: () => order.push('prepare'),
      ask: async () => {
        order.push('ask');
        return { text: 'x' };
      },
    });
    await executor.run(ctx());
    expect(order).toEqual(['prepare', 'ask']);
  });
});

/** A throwaway git repository with one commit; returns its folder and the commit hash. */
function tinyRepo(files) {
  const dir = join(root, 'repo');
  mkdirSync(dir, { recursive: true });
  // An empty file, not os.devNull: on Windows git cannot open '\\.\nul' as a config file.
  const emptyGitConfig = join(root, 'empty-gitconfig');
  writeFileSync(emptyGitConfig, '');
  const env = { ...process.env, GIT_CONFIG_GLOBAL: emptyGitConfig, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir, encoding: 'utf8', env });
    expect(r.status, r.stderr).toBe(0);
    return r.stdout.trim();
  };
  git('init', '-q');
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  git('add', '-A');
  git('commit', '-q', '-m', 'one');
  return { dir, commit: git('rev-parse', 'HEAD') };
}

describe('pinnedRepoWorkspace', () => {
  it('extracts the package folder of a checkout that is at the pinned commit, and nothing else', (ctx_) => {
    if (!hasTar) ctx_.skip('no tar on this machine');
    const { dir, commit } = tinyRepo({ 'pkg/a.py': 'A = 1\n', 'pkg/sub/b.py': 'B = 2\n', 'docs/readme.md': 'not extracted\n' });
    const c = ctx();
    pinnedRepoWorkspace({ repoDir: dir, commit, paths: ['pkg'] })(c.workdir);
    expect(readFileSync(join(c.workdir, 'pkg', 'a.py'), 'utf8')).toBe('A = 1\n');
    expect(readFileSync(join(c.workdir, 'pkg', 'sub', 'b.py'), 'utf8')).toBe('B = 2\n');
    expect(existsSync(join(c.workdir, 'docs'))).toBe(false);
  });

  it('extracts the bytes of the commit even where git is set to turn line endings into CRLF (Git for Windows)', (ctx_) => {
    if (!hasTar) ctx_.skip('no tar on this machine');
    const { dir, commit } = tinyRepo({ 'pkg/a.py': 'A = 1\n' });
    const c = ctx();
    // Git for Windows sets core.autocrlf=true in its system config; emulate it for the git the executor runs.
    const saved = { n: process.env.GIT_CONFIG_COUNT, k: process.env.GIT_CONFIG_KEY_0, v: process.env.GIT_CONFIG_VALUE_0 };
    Object.assign(process.env, { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.autocrlf', GIT_CONFIG_VALUE_0: 'true' });
    try {
      pinnedRepoWorkspace({ repoDir: dir, commit, paths: ['pkg'] })(c.workdir);
    } finally {
      for (const [key, val] of [['GIT_CONFIG_COUNT', saved.n], ['GIT_CONFIG_KEY_0', saved.k], ['GIT_CONFIG_VALUE_0', saved.v]]) {
        if (val === undefined) delete process.env[key]; else process.env[key] = val;
      }
    }
    expect(readFileSync(join(c.workdir, 'pkg', 'a.py'), 'utf8')).toBe('A = 1\n');
  });

  it('refuses a checkout at another commit, and a folder that is not a checkout, and names the problem', () => {
    const { dir } = tinyRepo({ 'pkg/a.py': 'A = 1\n' });
    const c = ctx();
    expect(() => pinnedRepoWorkspace({ repoDir: dir, commit: 'a'.repeat(40) })(c.workdir)).toThrow('pinned to');
    expect(() => pinnedRepoWorkspace({ repoDir: join(root, 'nowhere'), commit: 'a'.repeat(40) })(c.workdir)).toThrow('cannot read the commit');
  });
});

describe('verify-source.mjs: re-reading where each key fact comes from', () => {
  const question = (anchor, lines = [2, 2], file = 'pkg/a.py') => [{ id: 'Q1', facts: [{ id: 'Q1-1', source: [{ file, lines, anchor }] }], forbidden: [] }];

  it('passes when every anchor is in its cited lines of the pinned commit', () => {
    const { dir, commit } = tinyRepo({ 'pkg/a.py': 'import os\ndef target():\n    pass\n' });
    const r = verifySource(dir, { commit, questions: question('def target(') });
    expect(r.exitCode).toBe(0);
    expect(r.lines.at(-1)).toContain('all 1 source references hold');
  });

  it('fails and names the fact when the anchor is not in the cited lines (the code moved, or the fact was misread)', () => {
    const { dir, commit } = tinyRepo({ 'pkg/a.py': 'import os\ndef target():\n    pass\n' });
    const r = verifySource(dir, { commit, questions: question('def target(', [3, 3]) });
    expect(r.exitCode).toBe(1);
    expect(r.lines.join('\n')).toContain('Q1 Q1-1: "def target(" is not in pkg/a.py:3-3');
  });

  it('fails when the cited file is not there', () => {
    const { dir, commit } = tinyRepo({ 'pkg/a.py': 'x\n' });
    const r = verifySource(dir, { commit, questions: question('x', [1, 1], 'pkg/gone.py') });
    expect(r.exitCode).toBe(1);
    expect(r.lines.join('\n')).toContain('pkg/gone.py does not exist');
  });

  it('refuses a checkout at another commit: facts read from other code prove nothing (exit 2)', () => {
    const { dir } = tinyRepo({ 'pkg/a.py': 'x\n' });
    const r = verifySource(dir, { commit: 'b'.repeat(40), questions: question('x', [1, 1]) });
    expect(r.exitCode).toBe(2);
    expect(r.lines[0]).toContain('pinned to');
  });
});

describe('the pinned commit of the shipped questions', () => {
  it('is one full 40-digit hash, the same in the facts and in the question set', async () => {
    const { COMMIT } = await import('../../fixtures/calibration/pydantic-26693b2a/facts.mjs');
    expect(COMMIT).toMatch(/^[0-9a-f]{40}$/);
    const set = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'fixtures', 'calibration', 'pydantic-26693b2a', 'questions.json'), 'utf8'));
    expect(set.commit).toBe(COMMIT);
    expect(COMMIT.startsWith('26693b2a')).toBe(true); // the short hash XSPEC-499 names
  });
});
