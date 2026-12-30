/** What each settings format says before and after, and which way it went (XSPEC-556 R1b). The commit itself: tests/e2e/loosened-checks.test.js. */
import { describe, it, expect } from 'vitest';
import * as engine from '../../../../templates/gates/check-anti-fake-tests.mjs';
import { compareSettings, comparePackageSettings, settingsToolOf } from '../../../src/utils/loosened-checks-lint.js';

const kinds = (file, before, after, oldFile) => compareSettings({ file, oldFile, before, after }, engine).map((i) => `${i.kind}${i.test ? `:${i.test}` : ''}`);
const js = (rules, more = '') => `import js from '@eslint/js';\nexport default [\n  js.configs.recommended,\n  { files: ['**/*.js'], rules: { ${rules} } },${more}\n];\n`;
const json = (o) => JSON.stringify(o, null, 2);
const ts = (compilerOptions, more = {}) => json({ compilerOptions, ...more });

describe('which files are settings', () => {
  it.each([
    ['eslint.config.js', 'eslint'], ['packages/a/ESLint.Config.MJS', 'eslint'], ['eslint.config.base.mjs', 'eslint'], ['.eslintrc', 'eslint'], ['.eslintrc.base.json', 'eslint'],
    ['.prettierrc', 'prettier'], ['prettier.config.cjs', 'prettier'], ['.stylelintrc.yml', 'stylelint'], ['.markdownlint.jsonc', 'markdownlint'], ['.markdownlint-cli2.yaml', 'markdownlint'],
    ['TSConfig.build.json', 'types'], ['jsconfig.json', 'types'], ['.PrettierIgnore', 'ignore'], ['.markdownlintignore', 'ignore'],
    ['src/eslint.js', null], ['.gitignore', null], ['docs/tsconfig.md', null], ['my-eslint.config.js', null]
  ])('%s is %s', (file, tool) => expect(settingsToolOf(file)).toBe(tool));
});

describe('looser, stricter, or not possible to tell', () => {
  it.each([
    // JavaScript
    ['error to off', 'eslint.config.js', js('eqeqeq: "error"'), js('eqeqeq: "off"'), ['rule-turned-down:eqeqeq']],
    ['error to warn, with options', 'eslint.config.js', js('"max-len": ["error", { code: 100 }]'), js('"max-len": ["warn", { code: 100 }]'), ['rule-turned-down:max-len']],
    ['numbers', 'eslint.config.js', js('eqeqeq: 2'), js('eqeqeq: 0'), ['rule-turned-down:eqeqeq']],
    ['a new off', 'eslint.config.js', js('eqeqeq: 2'), js('eqeqeq: 2, "no-undef": "off"'), ['rule-turned-down:no-undef']],
    ['off in a new block', 'eslint.config.js', js('eqeqeq: 2'), js('eqeqeq: 2', '\n  { files: ["test/**"], rules: { eqeqeq: "off" } },'), ['rule-turned-down:eqeqeq', 'settings-changed']],
    ['rules in a constant', 'eslint.config.base.mjs', 'export const rules = { eqeqeq: "error" };', 'export const rules = { eqeqeq: "warn" };', ['rule-turned-down:eqeqeq']],
    ['warn to error', 'eslint.config.js', js('eqeqeq: "warn"'), js('eqeqeq: "error"'), []],
    ['a new error', 'eslint.config.js', js('eqeqeq: 2'), js('eqeqeq: 2, "no-undef": "error"'), []],
    ['the first rules block, all errors', 'eslint.config.js', 'export default [{ files: ["a"] }];', 'export default [{ files: ["a"], rules: { eqeqeq: "error" } }];', []],
    ['reformatted, with a comment', 'eslint.config.js', js('eqeqeq: "error", "no-undef": "warn"'), js('\n    // why\n    "no-undef": \'warn\',\n    "eqeqeq": \'error\',\n  '), []],
    ['a rule that is gone', 'eslint.config.js', js('eqeqeq: 2, "no-undef": 2'), js('eqeqeq: 2'), ['settings-changed']],
    ['an off that is gone', 'eslint.config.js', js('eqeqeq: 2, "no-undef": 0'), js('eqeqeq: 2'), []],
    ['other options', 'eslint.config.js', js('"max-len": ["error", { code: 100 }]'), js('"max-len": ["error", { code: 200 }]'), ['settings-changed']],
    ['a preset taken out', 'eslint.config.js', js('eqeqeq: 2'), js('eqeqeq: 2').replace('js.configs.recommended,', ''), ['settings-changed']],
    ['a level only the program knows', 'eslint.config.js', js('eqeqeq: "error"'), js('eqeqeq: ci ? "error" : "off"'), ['settings-changed']],
    ['a longer ignore list', 'eslint.config.js', js('eqeqeq: 2', '\n  { ignores: ["dist"] },'), js('eqeqeq: 2', '\n  { ignores: ["dist", "src/**"] },'), ['ignored-more']],
    ['globalIgnores', 'eslint.config.js', 'export default [globalIgnores(["a"])];', 'export default [globalIgnores(["a", "b"])];', ['ignored-more']],
    ['a shorter ignore list', 'eslint.config.js', js('eqeqeq: 2', '\n  { ignores: ["dist", "src/**"] },'), js('eqeqeq: 2', '\n  { ignores: ["dist"] },'), []],
    ['stylelint null', 'stylelint.config.js', 'export default { rules: { "color-no-hex": true } };', 'export default { rules: { "color-no-hex": null } };', ['rule-turned-down:color-no-hex']],
    // JSON, JSON with comments, YAML
    ['.eslintrc.json', '.eslintrc.json', json({ rules: { eqeqeq: 'error' } }), '{ // x\n "rules": { "eqeqeq": ["warn"], }, }', ['rule-turned-down:eqeqeq']],
    ['.eslintrc in YAML', '.eslintrc', 'rules:\n  eqeqeq: error\n', 'rules:\n  eqeqeq: off\n', ['rule-turned-down:eqeqeq']],
    ['overrides', '.eslintrc.yml', 'overrides:\n  - files: a\n    rules:\n      eqeqeq: 2\n', 'overrides:\n  - files: a\n    rules:\n      eqeqeq: 1\n', ['rule-turned-down:eqeqeq']],
    ['ignorePatterns as text', '.eslintrc.json', json({ ignorePatterns: 'dist' }), json({ ignorePatterns: ['dist', 'src'] }), ['ignored-more']],
    ['a JSON file in another order', '.eslintrc.json', json({ root: true, extends: 'a' }), json({ extends: 'a', root: true }), []],
    ['stylelint severity', '.stylelintrc.json', json({ rules: { 'max-nesting-depth': 2 } }), json({ rules: { 'max-nesting-depth': [2, { severity: 'warning' }] } }), ['rule-turned-down:max-nesting-depth']],
    ['stylelint number', '.stylelintrc.json', json({ rules: { 'max-nesting-depth': 2 } }), json({ rules: { 'max-nesting-depth': 1 } }), ['settings-changed']],
    ['markdownlint false', '.markdownlint.json', json({ default: true }), json({ default: true, MD013: false }), ['rule-turned-down:MD013']],
    ['markdownlint back on', '.markdownlint.yaml', 'MD013: false\n', 'MD013: true\n', []],
    ['markdownlint-cli2', '.markdownlint-cli2.jsonc', json({ config: { MD001: true }, ignores: ['a'] }), json({ config: { MD001: false }, ignores: ['a', 'b'] }), ['rule-turned-down:MD001', 'ignored-more']],
    ['prettier', '.prettierrc.json', json({ semi: true }), json({ semi: false }), ['settings-changed']],
    ['settings nobody can read', '.eslintrc.json', json({ rules: {} }), '{ "rules": ', ['settings-changed']],
    // types
    ['strict false', 'tsconfig.json', ts({ strict: true }), ts({ strict: false }), ['type-check-off']],
    ['one strict option switched off beside strict', 'tsconfig.json', ts({ strict: true }), ts({ strict: true, strictNullChecks: false }), ['type-check-off']],
    ['strict gone', 'tsconfig.json', ts({ strict: true, target: 'es2022' }), ts({ target: 'es2022' }), ['settings-changed']],
    ['strict on', 'tsconfig.json', ts({ strict: false }), ts({ strict: true, noImplicitAny: true }), []],
    ['skipLibCheck', 'tsconfig.json', ts({ strict: true }), ts({ strict: true, skipLibCheck: true }), ['type-check-off']],
    ['output folder', 'tsconfig.json', ts({ strict: true, outDir: 'a' }), ts({ strict: true, outDir: 'b', sourceMap: true }), []],
    ['exclude', 'tsconfig.json', ts({}, { exclude: ['a'] }), ts({}, { exclude: ['a', 'src/old'] }), ['ignored-more']],
    ['include', 'tsconfig.json', ts({}, { include: ['src', 'test'] }), ts({}, { include: ['src'] }), ['settings-changed']],
    // ignore files
    ['one more line', '.eslintignore', 'a\n', '# why\na\r\nb\r\n', ['ignored-more']],
    ['one line fewer', '.eslintignore', 'a\nb\n', 'a\n', []],
    ['an exception taken out', '.eslintignore', 'a\n!a/b\n', 'a\n', ['ignored-more']],
    ['an exception added', '.eslintignore', 'a\n', 'a\n!a/b\n', []],
    ['an exception moved to where it has no effect', '.eslintignore', 'a\n!a/b\n', '!a/b\na\n', ['settings-changed']],
    ['an ignore file deleted', '.eslintignore', 'a\n', null, []],
    ['a settings file deleted', '.eslintrc.json', json({ rules: { eqeqeq: 2 } }), null, ['settings-changed']]
  ])('%s', (_, file, before, after, want) => expect(kinds(file, before, after)).toEqual(want));

  it('a settings file renamed to a name its tool does not look for has changed; one that only moved has not', () => {
    expect(kinds('eslint.config.old.js', js('a: 2'), js('a: 2'), 'eslint.config.js')).toEqual(['settings-changed']);
    expect(kinds('web/eslint.config.js', js('a: 2'), js('a: 2'), 'eslint.config.js')).toEqual([]);
  });

  it('says the levels before and after', () => {
    expect(compareSettings({ file: '.eslintrc.json', before: json({ rules: { a: ['error', 'x'] } }), after: json({ rules: { a: 'off' } }) }, engine))
      .toEqual([{ kind: 'rule-turned-down', file: '.eslintrc.json', test: 'a', before: 'error ["x"]', after: 'off' }]);
  });

  it('reads the same settings in package.json, and leaves a first setup alone', () => {
    const of = (was, now) => comparePackageSettings('package.json', was, now, engine).map((i) => i.kind);
    expect(of({ eslintConfig: { rules: { a: 2 } }, eslintIgnore: ['x'], prettier: { semi: true } }, { eslintConfig: { rules: { a: 1 } }, eslintIgnore: ['x', 'y'] })).toEqual(['rule-turned-down', 'settings-changed', 'ignored-more']);
    expect(of({}, { eslintConfig: { rules: { a: 0 } }, stylelint: { rules: { b: null } } })).toEqual([]);
  });
});
