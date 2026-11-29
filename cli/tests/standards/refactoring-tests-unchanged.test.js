/**
 * DEC-155-L1: refactoring-standards 2.3.0 says a refactor change leaves test files and test
 * data unmodified, and that a diff touching them is flagged for human review (not blocked).
 *
 * The test reads the files that actually ship (core, ai/standards, the .standards self-adoption
 * copy, both locales), cuts out the new section by its heading and checks only inside that
 * section, so the same words appearing in the checklist, the version history or the CHANGELOG
 * cannot keep it green after the section is removed. The YAML is parsed with a real parser.
 * Every expected value is written by hand from the decision; none is recomputed from the files.
 *
 * Single test on purpose: its full name is the evidence name DEC-155-L1 points at, and it sets
 * up everything itself, so it can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');

/** Text from the line that starts with `heading` up to (not including) the next "## " heading. */
function sectionOf(markdown, heading) {
  const start = markdown.indexOf(`\n${heading}\n`);
  expect(start, `heading "${heading}" is missing`).toBeGreaterThanOrEqual(0);
  const rest = markdown.slice(start + 1);
  const next = rest.indexOf('\n## ', heading.length);
  return next === -1 ? rest : rest.slice(0, next);
}

// The three rules of DEC-155 D1, with the priority each must carry.
const NEW_RULES = [
  ['refactor-leaves-tests-unchanged', 'required'],
  ['flag-test-diff-for-human-review', 'required'],
  ['exception-needs-written-reason', 'required']
];

it('refactoring standard requires a refactor change to leave test files and test data unmodified and says a diff touching them is flagged for human review', () => {
  // ── core: the English source ──
  const core = read('core', 'refactoring-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 2\.3\.0$/m);
  const section = sectionOf(core, '## Test Files and Test Data Stay Unchanged');
  expect(section).toContain('A change whose type is `refactor` must leave test files and test data unmodified.');
  expect(section).toContain('is flagged for human review');
  expect(section).toContain('It is not blocked automatically');
  expect(section).toContain('Other change types are not affected.');
  // what counts as test files and test data, and who decides the patterns
  expect(section).toContain('fixtures');
  expect(section).toContain('snapshots');
  expect(section).toContain('golden files');
  expect(section).toContain('The project declares its own patterns');
  // the exception: written reason, item by item, with the signature-rename example
  expect(section).toContain('one line per file');
  expect(section).toMatch(/signature/i);
  // coverage work and characterization tests go in a separate change, so the two rules do not collide
  expect(section).toContain('separate change');
  expect(section).toContain('Characterization tests');
  // standards text names no vendor model
  expect(section).not.toMatch(/claude-|gpt-|gemini-/i);

  // ── the AI-facing standard (the file DEC-155-L1 names the path for) ──
  const ai = load(read('ai', 'standards', 'refactoring-standards.ai.yaml'));
  expect(ai.meta.version).toBe('2.3.0');
  const group = ai.tests_unchanged;
  expect(group, 'tests_unchanged section is missing').toBeTruthy();
  expect(group.applies_to).toBe('changes whose type is refactor');
  expect(group.on_touch).toBe('flag_for_human_review');
  expect(group.blocks_automatically).toBe(false);
  expect(group.not_applicable_to).toContain('every other change type');
  expect(group.exception.requires).toContain('written reason, one line per file');
  for (const [id, priority] of NEW_RULES) {
    const rule = ai.rules.find(r => r.id === id);
    expect(rule, `${id} is missing from rules`).toBeTruthy();
    expect(rule.priority, `${id} priority`).toBe(priority);
    expect(String(rule.trigger).length, `${id} trigger`).toBeGreaterThan(0);
    expect(String(rule.instruction).length, `${id} instruction`).toBeGreaterThan(0);
  }
  expect(ai.rules.find(r => r.id === 'flag-test-diff-for-human-review').instruction).toContain('human review');
  expect(ai.rules.find(r => r.id === 'refactor-leaves-tests-unchanged').instruction).toContain('test files and test data');

  // ── the self-adoption copy ships the same rules ──
  const adopted = load(read('.standards', 'refactoring-standards.ai.yaml'));
  expect(adopted.meta.version).toBe('2.3.0');
  expect(adopted.tests_unchanged.on_touch).toBe('flag_for_human_review');
  expect(adopted.rules.map(r => r.id)).toEqual(expect.arrayContaining(NEW_RULES.map(([id]) => id)));

  // ── both translations carry the section and the version ──
  const zhTW = read('locales', 'zh-TW', 'core', 'refactoring-standards.md');
  expect(zhTW).toMatch(/^source_version: 2\.3\.0$/m);
  const zhTWSection = sectionOf(zhTW, '## 測試檔與測試資料維持不變');
  expect(zhTWSection).toContain('標為待人工審查');
  expect(zhTWSection).toContain('`refactor`');
  const zhCN = read('locales', 'zh-CN', 'core', 'refactoring-standards.md');
  expect(zhCN).toMatch(/^source_version: 2\.3\.0$/m);
  const zhCNSection = sectionOf(zhCN, '## 测试文件与测试数据保持不变');
  expect(zhCNSection).toContain('标为待人工审查');
  expect(zhCNSection).toContain('`refactor`');
});
