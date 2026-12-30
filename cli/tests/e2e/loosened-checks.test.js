/**
 * E2E: `uds check` names every check a change makes looser, and only somebody else's review approves it (XSPEC-556 R1).
 *
 * Every test runs the real CLI in a real git repository. GitHub is replaced where the CLI meets the network (`fetch`).
 *
 * Wires that make these red when cut:
 *   cli/src/commands/check.js          // wire:check-names-loosened-checks
 *   cli/src/utils/loosened-checks.js   // wire:loosened-settings-from-base
 *   cli/src/utils/loosened-checks.js   // wire:loosened-asks-github
 *   cli/src/utils/loosened-checks.js   // wire:loosened-reads-linter-settings
 */
import { it, expect, afterAll } from 'vitest';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createHarness } from '../utils/staged-cli-harness.js';
import { out, gitEnv, installCliShim, runProgram } from '../utils/xspec-482.js';

const h = createHarness('loosened-checks');
afterAll(() => h.cleanup());

const POLICY = '.standards/test-policy.json';
const REQUESTS = '.standards/loosened-checks.json';
const TEST = 'import { it, expect } from \'vitest\';\nit(\'adds\', () => {\n  expect(1 + 2).toBe(3);\n});\n';
const LOOSER = TEST.replace('toBe(3)', 'toBe(4)');
const BLOCK = JSON.stringify({ loosenedChecks: { mode: 'block' } });

let envCache = null;
const env = () => (envCache ||= gitEnv(h.makeDir('git-home')));
const git = (dir, ...args) => {
  const r = runProgram('git', args, dir, env());
  expect(r.code, r.all).toBe(0);
  return r.out.trim();
};
const put = (dir, files) => {
  for (const [rel, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); }
};
const commit = (dir, files) => { put(dir, files); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '--no-verify', '-m', 'x'); return git(dir, 'rev-parse', 'HEAD'); };

let template = null;
async function project(files = {}) {
  if (!template) {
    template = h.makeDir('template');
    git(template, 'init', '-q', '-b', 'main');
    git(template, 'config', 'core.autocrlf', 'false');
    const r = await h.runCli(['init', '--yes', '--skills-location', 'none', '--no-git-hooks'], template, { env: { VITEST: '' } });
    expect(r.code, out(r)).toBe(0);
    commit(template, { 'tests/sum.test.js': TEST });
  }
  const dir = h.makeDir('project');
  cpSync(template, dir, { recursive: true });
  if (Object.keys(files).length > 0) commit(dir, files);
  return dir;
}

const FETCH = `
const { readFileSync, appendFileSync } = require('fs');
globalThis.fetch = async (url) => {
  appendFileSync(process.env.TEST_GITHUB + '.log', url + '\\n');
  const answer = JSON.parse(readFileSync(process.env.TEST_GITHUB, 'utf-8'))[new URL(url).pathname.split('/').pop()];
  return { ok: Array.isArray(answer), status: Array.isArray(answer) ? 200 : answer, json: async () => answer };
};`;
const review = (login, head, extra = {}) => ({ state: 'APPROVED', commit_id: head, author_association: 'MEMBER', user: { login, type: 'User' }, ...extra });

/** `uds check --ci` the way a pull request on GitHub Actions runs it. */
async function pullRequest(dir, base, { reviews = () => [], extra = [], envMore = {} } = {}) {
  const head = git(dir, 'rev-parse', 'HEAD');
  const side = h.makeDir('github');
  put(side, {
    'event.json': JSON.stringify({ pull_request: { number: 7, user: { login: 'ann' }, base: { sha: base }, head: { sha: head } } }),
    'answers.json': JSON.stringify({ reviews: typeof reviews === 'function' ? reviews(head) : reviews, commits: [{ author: { login: 'cy' } }] }),
    'fetch.cjs': FETCH
  });
  const r = await h.runCli(['check', '--ci', ...extra], dir, {
    preloads: [join(side, 'fetch.cjs')],
    env: { GITHUB_EVENT_PATH: join(side, 'event.json'), GITHUB_REPOSITORY: 'team/app', GITHUB_TOKEN: 'not-a-real-token', TEST_GITHUB: join(side, 'answers.json'), ...envMore }
  });
  return { code: r.code, text: out(r), stdout: r.stdout };
}
const base = (dir) => git(dir, 'rev-parse', 'HEAD');
const REQUEST = { file: 'tests/sum.test.js', kind: 'expectation-changed', test: 'adds', before: 'expect(1+2).toBe(3)', after: 'expect(1+2).toBe(4)', spec: 'REQ-1' };
const requests = (...list) => JSON.stringify({ requests: list });

it('should_name_the_test_with_before_and_after_when_a_pull_request_changes_an_expected_value', async () => {
  const dir = await project();
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER });
  const r = await pullRequest(dir, from);
  expect(r.text).toContain('tests/sum.test.js › adds — expected value changed');
  expect(r.text).toContain('before: expect(1+2).toBe(3)');
  expect(r.text).toContain('after: expect(1+2).toBe(4)');
  expect(r.text).toContain('not approved: no request on record');
  expect(r.code, r.text).toBe(0); // warns by default
});

it('should_say_it_compared_when_no_check_is_looser', async () => {
  const dir = await project();
  const from = base(dir);
  commit(dir, { 'tests/more.test.js': TEST });
  const r = await pullRequest(dir, from);
  expect(r.text).toContain(`no check was made looser in 1 changed file(s), compared with ${from.slice(0, 8)}`);
  expect(r.code, r.text).toBe(0);
});

it('should_use_the_settings_of_the_base_when_the_change_switches_the_check_off', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER, [POLICY]: JSON.stringify({ loosenedChecks: { mode: 'off' }, ignore: ['tests/**'] }) });
  const r = await pullRequest(dir, from);
  expect(r.text).toContain('tests/sum.test.js › adds — expected value changed');
  expect(r.text).toContain('.standards/test-policy.json — test settings changed');
  expect(r.code).toBe(1);
});

it('should_fail_in_block_mode_until_somebody_else_approves_a_recorded_request', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER });
  const arms = [];
  const run = async (reviews) => { const r = await pullRequest(dir, from, { reviews }); arms.push([r.code, /→ ([^\n]*)/.exec(r.text)?.[1]]); };

  await run((head) => [review('bo', head)]); // approved, nothing on record
  commit(dir, { [REQUESTS]: requests({ ...REQUEST, spec: '', approvedBy: 'bo' }) });
  await run((head) => [review('bo', head)]); // no requirement named
  commit(dir, { [REQUESTS]: requests({ ...REQUEST, after: 'expect(1+2).toBe(9)' }) });
  await run((head) => [review('bo', head)]); // the record is about another change
  const old = commit(dir, { [REQUESTS]: requests({ ...REQUEST, approvedBy: 'bo' }) });
  await run([]); // "approved" in the file only
  await run((head) => [review('ann', head)]); // the author
  await run((head) => [review('cy', head)]); // pushed a commit to it
  commit(dir, { 'README.md': 'x\n' });
  await run([review('bo', old)]); // an earlier commit
  await run(403); // GitHub does not answer
  await run((head) => [review('bo', head)]);
  expect(arms).toEqual([
    [1, 'not approved: no request on record'],
    [1, 'not approved: no request on record'],
    [1, 'not approved: no request on record'],
    [1, 'not approved: request on record, no approving review yet'],
    [1, 'not approved: the approving review is by an author of this change'],
    [1, 'not approved: the approving review is by an author of this change'],
    [1, 'not approved: the approving review is for an earlier commit; it needs a new one'],
    [1, 'cannot confirm the approval: GitHub answered 403 for reviews'],
    [0, 'approved by bo']
  ]);
}, 240000);

it('should_print_a_request_that_counts_once_the_requirement_is_filled_in', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': TEST.replace('it(', 'it.skip(').replace('toBe(3)', `toBe(${'1234567890'.repeat(30)})`) });
  const first = await pullRequest(dir, from);
  const printed = JSON.parse(/^ {6}\{[\s\S]*?^ {6}\}/m.exec(first.text)[0]);
  expect(printed.requests.map((r) => r.kind)).toEqual(['test-skipped', 'expectation-changed']);
  commit(dir, { [REQUESTS]: JSON.stringify({ requests: printed.requests.map((r) => ({ ...r, spec: 'REQ-2' })) }) });
  const r = await pullRequest(dir, from, { reviews: (head) => [review('bo', head)] });
  expect(r.text).toContain('0 without an approval');
  expect(r.code, r.text).toBe(0);
});

it('should_say_not_looked_into_when_a_test_is_in_a_language_it_cannot_read', async () => {
  const dir = await project({ 'sum_test.go': 'package a\n', 'old_test.go': 'package a\n' });
  const from = base(dir);
  runProgram('git', ['rm', '-q', 'old_test.go'], dir, env());
  commit(dir, { 'sum_test.go': 'package a\n// x\n' });
  const r = await pullRequest(dir, from);
  expect(r.text).toMatch(/1 changed test file\(s\) were NOT looked into[^\n]*\n\s+- sum_test\.go/);
  expect(r.text).toContain('old_test.go — test file deleted');
});

it('should_say_not_compared_and_fail_in_block_mode_when_the_base_is_not_in_the_clone', async () => {
  const missing = 'a'.repeat(40);
  const warn = await pullRequest(await project(), missing);
  expect(warn.text).toContain(`NOT compared: the base commit ${missing} is not in this clone`);
  expect(warn.code, warn.text).toBe(0);
  const block = await pullRequest(await project({ [POLICY]: BLOCK }), missing);
  expect(block.code).toBe(1);
});

it('should_compare_with_UDS_BASE_REF_and_call_the_approval_unknown_when_the_ci_is_not_github', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER, [REQUESTS]: requests(REQUEST) });
  const r = await h.runCli(['check', '--ci'], dir, { env: { UDS_BASE_REF: from } });
  expect(out(r)).toContain('cannot confirm the approval: approvals can be read on GitHub pull requests only');
  expect(r.code).toBe(1);
});

it('should_only_remind_when_the_change_is_staged_on_a_developers_machine', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  put(dir, { 'tests/sum.test.js': LOOSER });
  git(dir, 'add', '-A');
  const r = await h.runCli(['check', '--ci'], dir);
  expect(out(r)).toContain('this commit makes 1 check(s) looser. A reminder only');
  expect(out(r)).toContain('before: expect(1+2).toBe(3)');
  expect(r.code, out(r)).toBe(0);
});

it('should_put_the_findings_in_the_json_report', async () => {
  const dir = await project({ [POLICY]: BLOCK });
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER });
  const r = await pullRequest(dir, from, { extra: ['--json'] });
  const report = JSON.parse(r.stdout);
  expect(report.compliant).toBe(false);
  expect(report.loosenedChecks).toMatchObject({ ran: true, mode: 'block', blocked: true, comparedWith: from, items: [{ kind: 'expectation-changed', status: 'no-request' }] });
});

it('should_not_write_to_the_project', async () => {
  const dir = await project();
  const from = base(dir);
  commit(dir, { 'tests/sum.test.js': LOOSER });
  await pullRequest(dir, from);
  expect(git(dir, 'status', '--porcelain')).toBe('');
  expect(readFileSync(join(dir, 'tests/sum.test.js'), 'utf-8')).toBe(LOOSER);
});

const SETTINGS = {
  'eslint.config.js': 'export default [{ rules: { \'no-undef\': \'error\', eqeqeq: \'warn\' } }];\n',
  '.eslintignore': 'dist/\n',
  '.prettierignore': 'dist/\n',
  'tsconfig.json': '{\n  // strict on purpose\n  "compilerOptions": { "strict": true, "outDir": "dist", },\n}\n'
};

it('turning off a lint rule, widening an ignore file and disabling strict types are each named as a loosened check', async () => {
  const dir = h.makeDir('fresh');
  git(dir, 'init', '-q', '-b', 'main');
  put(dir, { 'package.json': '{"name":"x"}\n' });
  const init = await h.runCli(['init', '--yes', '--skills-location', 'none'], dir, { env: { VITEST: '' } });
  expect(init.code, out(init)).toBe(0);
  installCliShim(dir, h.cliPath());
  commit(dir, { ...SETTINGS, '.gitignore': 'node_modules\n' });

  // A person's commit, through the hook `uds init` set up. On Windows the shim cannot run: the hook's own command instead.
  const change = async (files) => {
    put(dir, files);
    git(dir, 'add', '-A');
    if (process.platform === 'win32') return out(await h.runCli(['check', '--ci'], dir));
    const r = runProgram('git', ['commit', '-m', 'chore: change settings'], dir, env());
    expect(r.code, r.all).toBe(0); // a reminder, not a block
    return r.all;
  };
  const looser = await change({
    'eslint.config.js': SETTINGS['eslint.config.js'].replace('\'error\'', '\'off\''),
    '.eslintignore': 'dist/\nsrc/\n',
    '.prettierignore': 'dist/\nsrc/\n',
    'tsconfig.json': SETTINGS['tsconfig.json'].replace('true', 'false')
  });
  expect(looser).toContain('this commit makes 4 check(s) looser');
  expect(looser).toContain('eslint.config.js › no-undef — lint rule turned down');
  expect(looser).toContain('.eslintignore — more files left out of the check');
  expect(looser).toContain('.prettierignore — more files left out of the check');
  expect(looser).toContain('tsconfig.json — type check switched off');

  git(dir, 'commit', '-q', '--no-verify', '--allow-empty', '-m', 'x');
  expect(await change({ ...SETTINGS, '.stylelintrc.json': '{"rules":{"color-no-invalid-hex":null}}' })).not.toContain('[loosened-checks]'); // stricter, and a first settings file
});

it('should_say_settings_changed_and_not_looser_when_the_direction_cannot_be_told_and_ask_for_approval_all_the_same', async () => {
  const dir = await project({ [POLICY]: BLOCK, '.prettierrc': 'semi: true\n', 'package.json': '{"eslintConfig":{"rules":{"eqeqeq":"error"}}}' });
  const from = base(dir);
  commit(dir, { '.prettierrc': 'semi: false\n' });
  const r = await pullRequest(dir, from);
  expect(r.text).toContain('edits 1 linter, formatter or type-check setting(s) in a way UDS cannot call looser or stricter; 1 without an approval');
  expect(r.text).not.toMatch(/makes \d+ check\(s\) looser/);
  expect(r.text).toContain('.prettierrc — settings changed');
  expect(r.code).toBe(1);
  commit(dir, { 'package.json': '{"eslintConfig":{"rules":{"eqeqeq":"warn"}}}' });
  expect((await pullRequest(dir, from)).text).toMatch(/makes 1 check\(s\) looser[\s\S]*package\.json › eqeqeq — lint rule turned down/);
});
