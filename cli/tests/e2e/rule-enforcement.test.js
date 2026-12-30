/**
 * E2E: a new rule in a file AI tools load has to say how it is enforced. The real `uds init` asks, the pre-commit check
 * it installs stops the real `git commit`, `uds update` keeps the choice and `uds uninstall` takes it out.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/init.js    // wire:init-asks-rule-enforcement, // wire:init-records-rule-enforcement
 *   cli/src/commands/check.js   // wire:check-runs-rule-enforcement, // wire:unenforced-rule-blocks
 *   cli/src/commands/config.js  // wire:config-sets-rule-enforcement
 *   cli/src/uninstallers/layer-uninstaller.js  // wire:uninstall-removes-init-choices
 */
import { describe, it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { gitEnv, installCliShim, out, runProgram, typist } from '../utils/xspec-482.js';

const h = createHarness('rule-enforcement');
afterAll(() => h.cleanup());
let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (dir, ...args) => runProgram('git', args, dir, env());
const write = (dir, rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
const settings = (dir) => JSON.parse(readFileSync(join(dir, '.uds/config.json'), 'utf8'));
// `uds init` sets up no hook when it sees VITEST
const uds = async (dir, args, opts = {}) => { const r = await h.runCli(args, dir, { env: { VITEST: '' }, ...opts }); return { ...r, all: out(r) }; };
const OLD = '# Notes\n\n- You must keep the old rule.\n';

/** A project with UDS, one commit, and `notes/CLAUDE.md` holding an old rule that says nothing about enforcement. */
async function project({ on = true } = {}) {
  const dir = h.makeDir('p');
  git(dir, 'init', '-q');
  write(dir, '.gitignore', 'node_modules\n');
  write(dir, 'notes/CLAUDE.md', OLD);
  expect((await uds(dir, ['init', '--yes', '--skills-location', 'none'])).code).toBe(0);
  installCliShim(dir, join(REAL_CLI_DIR, 'bin', 'uds.js'));
  if (on) expect((await uds(dir, ['config', 'set', 'ruleEnforcement', 'on'])).code).toBe(0);
  git(dir, 'add', '-A');
  const first = git(dir, 'commit', '-m', 'chore: start');
  expect(first.code, first.all).toBe(0);
  return dir;
}
const commit = (dir, rel, text) => {
  write(dir, rel, text);
  git(dir, 'add', '-A');
  const r = git(dir, 'commit', '-m', 'docs: change a rule');
  return { code: r.code, all: r.all };
};
const RULE = `${OLD}- Never push on Friday.\n`;
const later = new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);

describe('git commit in a project that turned it on', () => {
  it('stops a new rule that does not say how it is enforced, and takes it once it does', async () => {
    const dir = await project();
    const bare = commit(dir, 'notes/CLAUDE.md', RULE);
    expect(bare.code, bare.all).not.toBe(0);
    expect(bare.all).toContain('1 new rule(s) do not say how they are enforced');
    expect(bare.all).toContain('notes/CLAUDE.md:4  Never push on Friday.');
    expect(bare.all).not.toContain('keep the old rule');
    expect(bare.all).toContain('Enforcement: program (path/to/check)');

    const gone = commit(dir, 'notes/CLAUDE.md', `${RULE}  Enforcement: program (\`scripts/no-friday.sh\`)\n`);
    expect(gone.code).not.toBe(0);
    expect(gone.all).toContain('scripts/no-friday.sh does not exist');

    write(dir, 'scripts/no-friday.sh', 'exit 0\n');
    const named = commit(dir, 'notes/CLAUDE.md', `${RULE}  Enforcement: program (\`scripts/no-friday.sh\`)\n`);
    expect(named.code, named.all).toBe(0);

    const noDate = commit(dir, 'docs/AGENTS.md', '# A\n\n1. 不得刪除別人的分支。\n   強制方式：做不到（要看是誰的分支）\n');
    expect(noDate.code).not.toBe(0);
    expect(noDate.all).toContain('has no review date');
    const dated = commit(dir, 'docs/AGENTS.md', `# A\n\n1. 不得刪除別人的分支。\n   強制方式：做不到（要看是誰的分支；複查日 ${later}）\n`);
    expect(dated.code, dated.all).toBe(0);

    // the answer is taken away again
    const lost = commit(dir, 'notes/CLAUDE.md', RULE);
    expect(lost.code).not.toBe(0);
    expect(lost.all).toContain('Never push on Friday.');
  }, 240_000);

  it('lets an edit, a move, a merge, a plain sentence and an exempted line through', async () => {
    const dir = await project();
    for (const [rel, text] of [
      ['notes/CLAUDE.md', '# Notes\n\n- You must always keep the old rule.\n'],
      ['notes/CLAUDE.md', '# Notes\n\nThe build takes a minute.\n\n```text\n- never seen: this is code\n```\n\n- You must always keep the old rule.\n'],
      ['notes/CLAUDE.md', '# Notes\n\n- You must always keep the old rule.\n- The cache never expires. <!-- not-a-rule -->\n'],
      ['README.md', '- You must not read this file.\n'],
    ]) {
      const r = commit(dir, rel, text);
      expect(r.code, `${text}\n${r.all}`).toBe(0);
    }
    const base = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD').out.trim();
    git(dir, 'checkout', '-q', '-b', 'other');
    write(dir, 'notes/CLAUDE.md', RULE);
    git(dir, 'add', '-A');
    expect(git(dir, 'commit', '--no-verify', '-m', 'docs: other side').code).toBe(0);
    git(dir, 'checkout', '-q', base);
    write(dir, 'here.txt', 'x\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '--no-verify', '-m', 'docs: this side');
    expect(git(dir, 'merge', '--no-ff', '--no-commit', 'other').code).toBe(0);
    const merged = git(dir, 'commit', '-m', 'chore: merge');
    expect(merged.code, merged.all).toBe(0);
  }, 240_000);

  it('warns about an old rule whose review date has passed, and does not stop the commit', async () => {
    const dir = await project();
    write(dir, 'notes/CLAUDE.md', `${RULE}  Enforcement: not possible (nobody can tell; review 2020-01-31)\n`);
    git(dir, 'add', '-A');
    git(dir, 'commit', '--no-verify', '-m', 'docs: old');
    const r = commit(dir, 'a.txt', 'x\n');
    expect(r.code, r.all).toBe(0);
    expect(r.all).toContain('[rules] notes/CLAUDE.md:4: its review date 2020-01-31 has passed');
  }, 240_000);

  it('says it did not check when it cannot read its settings', async () => {
    const dir = await project();
    writeFileSync(join(dir, '.uds/config.json'), '{ broken');
    const r = commit(dir, 'notes/CLAUDE.md', RULE);
    expect(r.all).toContain('[rules] NOT checked (.uds/config.json:');
    expect(r.all).not.toContain('every new rule in the AI rule files says');
  }, 240_000);
});

describe('the choice', () => {
  it('is off when nobody chose it, and then nothing is said', async () => {
    const dir = await project({ on: false });
    expect(existsSync(join(dir, '.uds/config.json')) && 'ruleEnforcement' in settings(dir)).toBe(false);
    const r = commit(dir, 'notes/CLAUDE.md', RULE);
    expect(r.code, r.all).toBe(0);
    expect(r.all).not.toContain('[rules]');
    expect((await uds(dir, ['config', 'set', 'ruleEnforcement', 'maybe'])).code).toBe(1);
  }, 240_000);

  it.each([['y', true], ['', undefined]])('uds init asks (answer "%s"), uds update keeps it, uds uninstall removes it', async (answer, kept) => {
    const dir = h.makeDir('asked');
    git(dir, 'init', '-q');
    write(dir, 'CLAUDE.md', '# x\n'); // without an AI tool the questions end early
    const init = await uds(dir, ['init'], { drive: typist({ 'Block a commit that adds a rule': `${answer}\r` }), idleMs: 900 });
    expect(init.code, init.all).toBe(0);
    expect(init.all).toContain('Block a commit that adds a rule');
    const now = () => (existsSync(join(dir, '.uds/config.json')) ? settings(dir).ruleEnforcement : undefined);
    expect(now()).toBe(kept);
    expect((await uds(dir, ['update', '--yes', '--offline'])).code).toBe(0);
    expect(now()).toBe(kept);
    await uds(dir, ['uninstall', '--yes']);
    expect(now()).toBe(undefined);
  }, 240_000);
});
