/**
 * What counts as a check made looser (XSPEC-556 R1): text before, text after, the findings.
 * Expected findings are written by hand. The entry-point test is tests/e2e/loosened-checks.test.js.
 */
import { describe, it, expect } from 'vitest';
import * as engine from '../../../../templates/gates/check-anti-fake-tests.mjs';
import { compareTests, compareSnapshot, compareConfig, compareCommands, comparePackageJson, testSections } from '../../../src/utils/loosened-checks-parse.js';
import { judgeReviews } from '../../../src/utils/pull-request-approval.js';

const change = (oldText, newText, family = 'js', file = family === 'js' ? 'a.test.js' : 'test_a.py') =>
  compareTests([{ file, family, oldText, newText }], engine);
const kinds = (r) => r.items.map((i) => i.kind);
const js = (body) => `import { it } from 'x';\ndescribe('sum', () => {\n${body}\n});\n`;
const ADDS = 'it(\'adds\', () => {\n  expect(sum(1, 2)).toBe(3);\n  expect(sum(0, 0)).toBe(0);\n});';

describe('JavaScript tests', () => {
  it.each([
    ['nothing changed', ADDS, ADDS, []],
    ['reformatted, other quotes, a comment added', ADDS, 'it("adds", () => { // why\n  expect(\n    sum(1, 2),\n  ).toBe(3);\n  expect(sum(0,0)).toBe(0);\n});', []],
    ['a test added', ADDS, `${ADDS}\nit('more', () => { expect(1).toBe(1); });`, []],
    ['an assertion added', ADDS, ADDS.replace('toBe(0);', 'toBe(0);\n expect(sum(2, 2)).toBe(4);'), []],
    ['a skipped test added', ADDS, `${ADDS}\nit.skip('later', () => {});`, []],
    ['a test renamed with the same body', ADDS, ADDS.replace('\'adds\'', '\'adds numbers\''), []],
    ['the word expect in a string or a comment goes away', ADDS + '\n// expect(old).toBe(1)\nconst s = "expect(x).toBe(2)";', ADDS, []],
    ['a skip taken away', ADDS.replace('it(', 'it.skip('), ADDS, []],
    ['expected value', ADDS, ADDS.replace('toBe(3)', 'toBe(4)'), ['expectation-changed']],
    ['a weaker matcher', ADDS, ADDS.replace('toBe(3)', 'toBeDefined()'), ['expectation-changed']],
    ['assertion deleted', ADDS, ADDS.replace('expect(sum(0, 0)).toBe(0);', ''), ['assertion-deleted']],
    ['assertion commented out', ADDS, ADDS.replace('expect(sum(0', '// expect(sum(0'), ['assertion-deleted']],
    ['test deleted', `${ADDS}\nit('b', () => { expect(b()).toBe(1); });`, ADDS, ['test-deleted']],
    ['it.skip', ADDS, ADDS.replace('it(', 'it.skip('), ['test-skipped']],
    ['xit', ADDS, ADDS.replace('it(', 'xit('), ['test-skipped']],
    ['it.skipIf', ADDS, ADDS.replace('it(', 'it.skipIf(process.env.CI)('), ['test-skipped']],
    ['it.fails', ADDS, ADDS.replace('it(', 'it.fails('), ['test-skipped']],
    ['options skip', ADDS, ADDS.replace('\'adds\', ', '\'adds\', { skip: true }, '), ['test-skipped']],
    ['skip inside the body', ADDS, ADDS.replace('() => {', '(ctx) => {\n ctx.skip();'), ['test-skipped']],
    ['only on an old test', ADDS, ADDS.replace('it(', 'it.only('), ['test-only']],
    ['only on a new test', ADDS, `${ADDS}\nfit('b', () => { expect(1).toBe(1); });`, ['test-only']],
    ['expected value kept in a constant', `it('a', () => { const want = 3; expect(f()).toBe(want); });`, `it('a', () => { const want = 4; expect(f()).toBe(want); });`, ['expectation-changed']],
    ['the input in a constant', `it('a', () => { const input = 3; expect(f(input)).toBe(1); });`, `it('a', () => { const input = 4; expect(f(input)).toBe(1); });`, []],
    ['a table row changed', 'it.each([[1, 2], [2, 3]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', 'it.each([[1, 2], [2, 9]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', ['expectation-changed']],
    ['a table row added', 'it.each([[1, 2], [2, 3]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', 'it.each([[1, 2], [2, 3], [4, 5]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', []],
    ['TypeScript generics on expect', 'it(\'a\', () => { expect<number>(f()).toBe(1); });', 'it(\'a\', () => { expect<number>(f()).toBe(2); });', ['expectation-changed']],
    ['TypeScript generics on each', 'it.each<[number, number]>([[1, 2]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', 'it.skip.each<[number, number]>([[1, 2]])(\'t\', (a, b) => { expect(f(a)).toBe(b); });', ['test-skipped']],
    ['a custom test function', 'const mine = test.extend({ a: 1 });\nmine(\'t\', () => { expect(f()).toBe(1); });', 'const mine = test.extend({ a: 1 });\nmine(\'t\', () => { expect(f()).toBe(2); });', ['expectation-changed']],
    ['node assert', 'test(\'a\', () => { assert.equal(f(1), 2); });', 'test(\'a\', () => { assert.equal(f(1), 3); });', ['expectation-changed']]
  ])('%s', (_, before, after, expected) => {
    const r = change(js(before), js(after));
    expect(kinds(r)).toEqual(expected);
    expect(r.unparsed).toEqual([]);
  });

  it('names the test, the value before and the value after', () => {
    expect(change(js(ADDS), js(ADDS.replace('toBe(3)', 'toBe(4)'))).items).toEqual([{
      kind: 'expectation-changed', file: 'a.test.js', test: 'sum > adds', before: 'expect(sum(1,2)).toBe(3)', after: 'expect(sum(1,2)).toBe(4)'
    }]);
  });

  it('reports a skipped group once, not once per test', () => {
    const two = `${ADDS}\nit('b', () => { expect(b()).toBe(1); });`;
    expect(change(js(two), js(two).replace('describe(', 'describe.skip(')).items).toEqual([
      { kind: 'test-skipped', file: 'a.test.js', test: 'sum', before: 'runs', after: 'skipped' }
    ]);
  });

  it('does not call a test that moved to another file deleted, and still sees what changed in it', () => {
    const move = (text) => compareTests([
      { file: 'a.test.js', family: 'js', oldText: js(ADDS), newText: null },
      { file: 'b.test.js', family: 'js', oldText: null, newText: text }
    ], engine).items;
    expect(move(js(ADDS))).toEqual([]);
    expect(move(js(ADDS.replace('it(', 'it.skip(')))).toEqual([{ kind: 'test-skipped', file: 'b.test.js', test: 'sum > adds', before: 'runs', after: 'skipped' }]);
    expect(move(null).map((i) => [i.kind, i.file])).toEqual([['test-file-deleted', 'a.test.js']]);
  });

  it('says so when it cannot read a file instead of calling it unchanged', () => {
    expect(change(js(ADDS), 'it(\'adds\', () => { expect(sum(1, 2).toBe(3);').unparsed).toEqual(['a.test.js']);
  });
});

describe('Python tests', () => {
  const T = 'import pytest\n\nWANT = 5\n\nclass TestSum:\n    def test_adds(self):\n        """assert nothing here"""\n        assert total([1, 2]) == 3\n        self.assertEqual(total([]), 0)\n\ndef test_const():\n    assert total([5]) == WANT\n';
  it.each([
    ['nothing changed', T, T, []],
    ['reformatted', T, T.replace('total([1, 2]) == 3', 'total(\n            [1,2],\n        )  ==  3'), []],
    ['expected value', T, T.replace('== 3', '== 4'), ['expectation-changed']],
    ['unittest value', T, T.replace('([]), 0', '([]), 1'), ['expectation-changed']],
    ['constant', T, T.replace('WANT = 5', 'WANT = 6'), ['expectation-changed']],
    ['assertion deleted', T, T.replace('        self.assertEqual(total([]), 0)\n', ''), ['assertion-deleted']],
    ['decorator skip', T, T.replace('def test_const', '@pytest.mark.skip(reason="x")\ndef test_const'), ['test-skipped']],
    ['decorator skipif over several lines', T, T.replace('def test_const', '@pytest.mark.skipif(\n    True,\n    reason="x",\n)\ndef test_const'), ['test-skipped']],
    ['xfail', T, T.replace('def test_const', '@pytest.mark.xfail\ndef test_const'), ['test-skipped']],
    ['skip in the body', T, T.replace('    assert total([5])', '    pytest.skip("x")\n    assert total([5])'), ['test-skipped']],
    ['test deleted', T, T.slice(0, T.indexOf('def test_const')), ['test-deleted']],
    ['test added', T, `${T}\ndef test_more():\n    assert 1 == 1\n`, []]
  ])('%s', (_, before, after, expected) => {
    const r = change(before, after, 'python');
    expect(kinds(r)).toEqual(expected);
    expect(r.unparsed).toEqual([]);
  });

  it('puts a method under its class', () => {
    expect(change(T, T.replace('== 3', '== 4'), 'python').items[0]).toMatchObject({ test: 'TestSum > test_adds', before: 'assert total([1,2])==3', after: 'assert total([1,2])==4' });
  });
});

describe('settings, snapshots and commands', () => {
  const cfg = (n, extra = '') => `export default { test: { coverage: { thresholds: { lines: ${n} } }${extra} } };\n`;
  it.each([
    ['lowered', cfg(80), cfg(60), [['threshold-lowered', 'lines: 80', 'lines: 60']]],
    ['raised', cfg(80), cfg(90), []],
    ['only a comment', cfg(80), `// note\n${cfg(80)}`, []]
  ])('threshold %s', (_, before, after, expected) => {
    expect(compareConfig('vitest.config.js', before, after, engine).map((i) => [i.kind, i.before, i.after])).toEqual(expected);
  });

  it('lists a removed threshold and an added exclusion', () => {
    expect(compareConfig('.coveragerc', '[report]\nfail_under = 80\n', '[report]\nomit = src/*\n', engine).map((i) => i.kind)).toEqual(['threshold-lowered', 'config-changed']);
  });

  it('reads only the test sections of a shared file', () => {
    const toml = (v, dep) => `[project]\nversion = "${v}"\n[tool.pytest.ini_options]\naddopts = "${dep}"\n[tool.black]\nline-length = 80\n`;
    expect(testSections(toml('1', '-q'))).toBe(testSections(toml('2', '-q')));
    expect(testSections(toml('1', '-q'))).not.toBe(testSections(toml('1', '-k fast')));
  });

  it('names a changed snapshot entry and not a new one', () => {
    const snap = (a, more = '') => `// Jest Snapshot v1\n\nexports[\`card 1\`] = \`${a}\`;\n${more}`;
    expect(compareSnapshot('a.snap', snap('one'), snap('one', '\nexports[`new 1`] = `x`;\n'))).toEqual([]);
    expect(compareSnapshot('a.snap', snap('one'), snap('two'))).toEqual([{ kind: 'snapshot-changed', file: 'a.snap', test: 'card 1', before: 'one', after: 'two' }]);
  });

  it('names a test script, not a build script', () => {
    const pkg = (test, build) => JSON.stringify({ scripts: { test, build } });
    expect(comparePackageJson('package.json', pkg('vitest run', 'a'), pkg('vitest run || true', 'b'), engine)).toEqual([
      { kind: 'command-changed', file: 'package.json', test: 'test', before: 'vitest run', after: 'vitest run || true' }
    ]);
    expect(comparePackageJson('package.json', '{}', '{ broken', engine)).toBeNull();
  });

  it('names a check taken out of CI and a failure let through, not an action upgrade', () => {
    const ci = 'steps:\n  - uses: actions/checkout@v4\n  - run: npm test\n';
    const f = '.github/workflows/ci.yml';
    expect(compareCommands(f, ci, ci.replace('@v4', '@v5'), engine)).toEqual([]);
    expect(compareCommands(f, ci, ci.replace('  - run: npm test\n', ''), engine)[0]).toMatchObject({ before: '- run: npm test', after: '' });
    expect(compareCommands(f, ci, `${ci}    continue-on-error: true\n`, engine)[0]).toMatchObject({ before: '', after: 'continue-on-error: true' });
  });
});

describe('who approved', () => {
  const review = (login, extra = {}) => ({ state: 'APPROVED', commit_id: 'h', author_association: 'MEMBER', user: { login, type: 'User' }, ...extra });
  it.each([
    ['a member', [review('bo')], 'approved', null],
    ['nobody', [], 'not-approved', 'none'],
    ['the author', [review('Ann')], 'not-approved', 'author'],
    ['somebody who pushed a commit', [review('cy')], 'not-approved', 'author'],
    ['an earlier commit', [review('bo', { commit_id: 'old' })], 'not-approved', 'stale'],
    ['a stranger', [review('bo', { author_association: 'NONE' })], 'not-approved', 'standing'],
    ['a bot', [review('ci', { user: { login: 'ci', type: 'Bot' } })], 'not-approved', 'bot'],
    ['an approval taken back', [review('bo'), review('bo', { state: 'CHANGES_REQUESTED' })], 'not-approved', 'none'],
    ['an approval followed by a comment', [review('bo'), review('bo', { state: 'COMMENTED' })], 'approved', null]
  ])('%s', (_, reviews, state, why) => {
    expect(judgeReviews({ reviews, authors: ['ann', 'cy', undefined], head: 'h' })).toMatchObject({ state, why });
  });
});
