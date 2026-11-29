/**
 * dev-platform #353 (XSPEC-392 R3 baseline): two AI-optimized YAML files carried rules that
 * the human-readable core standards never received. The core standards, and their zh-TW and
 * zh-CN translations, now say what the YAML says.
 *
 *   - test-completeness-dimensions 1.3.0: dimensions 9, 10 and 11
 *   - testing-standards 3.3.0: Migration Testing (schema parity) and the Test Runner
 *     Configuration Check (the multi-language physical_spec detection order)
 *
 * Every expected value below is written by hand from the YAML text of the commits that
 * introduced it (6759cc00, a8b77ead, 1684915d); none is recomputed from the file under test.
 * Each `it` sets up everything itself, so each can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');
const flat = (value) => String(value).replace(/\s+/g, ' ');

it('test-completeness-dimensions says in core and both translations what its AI yaml says about dimensions 9, 10 and 11', () => {
  // ── the AI layer: the source of the content ──
  const ai = load(read('ai', 'standards', 'test-completeness-dimensions.ai.yaml'));
  expect(ai.meta.version).toBe('1.3.0');
  expect(ai.dimensions.map(d => d.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  expect(ai.dimensions.slice(8).map(d => d.name)).toEqual([
    'Flow Completeness',
    'Branch Coverage',
    'Environment Verifiability'
  ]);
  const dim11 = ai.dimensions.find(d => d.id === 11);
  expect(dim11.test_items).toHaveLength(4);

  // ── core ──
  const core = read('core', 'test-completeness-dimensions.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.3\.0$/m);
  expect(core).toMatch(/^## The Eleven Dimensions$/m);
  expect(core).not.toMatch(/^## The Eight Dimensions$/m);
  expect(core).toMatch(/^### 9\. Flow Completeness$/m);
  expect(core).toMatch(/^### 10\. Branch Coverage$/m);
  expect(core).toMatch(/^### 11\. Environment Verifiability$/m);
  const dimHeadings = core.match(/^### \d+\. /gm) || [];
  expect(dimHeadings).toHaveLength(11);

  // the four test items of dimension 11, each in the words of the YAML
  const section11 = core.split(/^### 11\. Environment Verifiability$/m)[1].split(/^## /m)[0];
  for (const phrase of [
    'environment stratification responsibility matrix exists',
    'minimum verifiable environment layer (local / UAT / PRD)',
    'explicitly tracked and have a PRD smoke test plan',
    '`environment_layer` field'
  ]) {
    expect(flat(section11), `dimension 11 item: ${phrase}`).toContain(phrase);
  }
  for (const external of ['SMS', 'payment', 'IdP', 'email', 'SOAP integrations', 'external REST APIs']) {
    expect(section11, `external dependency kind ${external}`).toContain(external);
  }

  // the feature types the YAML added, with the dimensions each requires
  expect(core).toContain('| External Integration | 1, 3, 7, 11‡, 8* |');
  expect(core).toContain('| Workflow / Multi-step Process | 1, 3, 4, 5, 9†, 10†, 8* |');
  expect(core).toContain('| External-Dependent Workflow | 1, 3, 4, 5, 9†, 10†, 11‡, 8* |');
  expect(core).not.toContain('| External Integration | 1, 3, 7, 8* |');

  // the three checklist sections and the four flow anti-patterns
  for (const heading of [
    '□ Flow Completeness (for multi-step features, 3+ steps)',
    '□ Branch Coverage (for flows with conditional logic)',
    '□ Environment Verifiability (for features with external dependencies)'
  ]) {
    expect(core, heading).toContain(heading);
  }
  expect(core).toContain('❌ Resetting shared context between steps in journey tests');
  expect(core).toContain('❌ Applying All-Combinations to every flow');
  expect(core).toMatch(/^\| 1\.3\.0 \| \d{4}-\d{2}-\d{2} \|/m);

  // ── translations: same version, same number of dimension headings, same table rows ──
  for (const locale of ['zh-TW', 'zh-CN']) {
    const localized = read('locales', locale, 'core', 'test-completeness-dimensions.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 1\.3\.0$/m);
    expect(localized, `${locale} translation_version`).toMatch(/^translation_version: 1\.3\.0$/m);
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect((localized.match(/^### \d+\. /gm) || []).length, `${locale} dimension headings`).toBe(11);
    expect(localized, `${locale} 11th heading`).toMatch(/^### 11\. (環境可驗證性|环境可验证性)$/m);
    expect(localized, `${locale} eleven`).toMatch(/^## (十一個維度|十一个维度)$/m);
    expect(localized, `${locale} external-dependent workflow row`).toContain('1, 3, 4, 5, 9†, 10†, 11‡, 8* |');
    expect(localized, `${locale} environment_layer`).toContain('environment_layer');
  }
});

it('testing-standards says in core and both translations what its AI yaml says about migration testing and the test runner check', () => {
  // ── the AI layer: the source of the content ──
  const ai = load(read('ai', 'standards', 'testing.ai.yaml'));
  expect(ai.standard.meta.version).toBe('2.2.0');
  const parity = ai.migration_testing.schema_parity;
  expect(Object.keys(parity.pattern)).toEqual(['step_1', 'step_2', 'step_3']);
  expect(parity.catches).toHaveLength(4);
  expect(parity.ci_gate.enforcement).toBe('required (blocking)');
  const command = ai.physical_spec.validator.command;

  // ── core ──
  const core = read('core', 'testing-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 3\.3\.0$/m);
  expect(core).toMatch(/^## Migration Testing$/m);
  expect(core).toMatch(/^### Schema Parity$/m);
  const migration = core.split(/^## Migration Testing$/m)[1].split(/^## /m)[0];
  // the three steps, as table rows 1 to 3
  expect(migration).toMatch(/^\| 1 \| Query the \*\*source\*\* schema metadata at test time/m);
  expect(migration).toMatch(/^\| 2 \| Query the \*\*target\*\* schema metadata at test time/m);
  expect(migration).toMatch(/^\| 3 \| Assert that every expected source column exists in the target/m);
  expect(migration).toContain('`intentional_removals`');
  // the four things it catches
  for (const catches of [
    'Column renames not propagated to the mapper',
    'silently truncate data',
    'Source columns added but never mapped to the target',
    'Target columns removed but still referenced in source code'
  ]) {
    expect(flat(migration), `catches: ${catches}`).toContain(catches);
  }
  // the gate is blocking and is triggered by entity or migration changes
  expect(flat(migration)).toMatch(/touches entity definitions or migration scripts MUST run the parity check/);
  expect(flat(migration)).toMatch(/\*\*blocking\*\*/);
  expect(migration).toContain('pragma_table_info');

  // the runner check: ten rows, in the order the YAML tests them
  expect(core).toMatch(/^## Test Runner Configuration Check$/m);
  const runner = core.split(/^## Test Runner Configuration Check$/m)[1].split(/^## /m)[0];
  const rows = runner.split('\n').filter(l => /^\| \d+ \|/.test(l));
  expect(rows).toHaveLength(10);
  expect(rows.map(r => r.split('|')[1].trim())).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  // each ecosystem marker appears in the core row of its position, and in the YAML in the same order
  const markersInOrder = [
    'uds.project.yaml',
    'Makefile',
    'justfile',
    'package.json',
    'requirements.txt',
    'go.mod',
    'pom.xml',
    'Cargo.toml',
    'Gemfile'
  ];
  let last = -1;
  markersInOrder.forEach((marker, i) => {
    expect(rows[i], `row ${i + 1} marker ${marker}`).toContain(marker);
    const at = command.indexOf(marker);
    expect(at, `${marker} in the YAML validator`).toBeGreaterThan(last);
    last = at;
  });
  // the pass conditions that are easy to drop
  for (const condition of [
    'vitest.config.ts', 'jest.config.js', 'pytest.ini', 'go.sum', 'build.gradle.kts',
    '`[[test]]`', 'spec/spec_helper.rb', 'test/test_helper.rb', '`uds configure`'
  ]) {
    expect(runner, `pass condition ${condition}`).toContain(condition);
  }
  expect(rows[9]).toMatch(/fails/);

  // ── translations ──
  for (const locale of ['zh-TW', 'zh-CN']) {
    const localized = read('locales', locale, 'core', 'testing-standards.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 3\.3\.0$/m);
    expect(localized, `${locale} translation_version`).toMatch(/^translation_version: 3\.3\.0$/m);
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect(localized, `${locale} migration heading`).toMatch(/^## (遷移測試|迁移测试)$/m);
    expect(localized, `${locale} runner heading`).toMatch(/^## (測試執行器設定檢查|测试运行器配置检查)$/m);
    const localRunner = localized.split(/^## (?:測試執行器設定檢查|测试运行器配置检查)$/m)[1].split(/^## /m)[0];
    expect((localRunner.match(/^\| \d+ \|/gm) || []).length, `${locale} runner rows`).toBe(10);
    expect(localized, `${locale} intentional_removals`).toContain('`intentional_removals`');
    expect(localized, `${locale} reference implementation`).toContain('pragma_table_info');
  }
});

it('flow-based-testing no longer says test-completeness-dimensions has only eight dimensions', () => {
  const core = read('core', 'flow-based-testing.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.3\.2$/m);
  expect(core).toContain('defines **11** dimensions');
  expect(core).not.toContain('which has only 8');
  for (const locale of ['zh-TW', 'zh-CN']) {
    const localized = read('locales', locale, 'core', 'flow-based-testing.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 1\.3\.2$/m);
    expect(localized, `${locale} says 11`).toContain('**11**');
    expect(localized, `${locale} no longer says only 8`).not.toMatch(/僅有 8 個維度|仅有 8 个维度/);
  }
});
