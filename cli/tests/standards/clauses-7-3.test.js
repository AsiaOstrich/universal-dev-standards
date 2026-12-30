/**
 * The clauses added in 7.3 reach every file that ships: source, AI version, translations, the /orchestrate skill.
 * Expected values are written by hand. This shows that the text ships, not that an AI follows it.
 */
import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf-8').replace(/\r\n/g, '\n');
const ai = (name) => load(read(`ai/standards/${name}.ai.yaml`));

const RULES = {
  'verification-evidence': ['VE-021', 'VE-022'],
  'agent-dispatch': ['AD-006', 'AD-007', 'AD-008'],
  'systematic-debugging': ['SD-004', 'SD-005'],
};

it.each(Object.entries(RULES))('%s: every new rule is in the source, both translations and the AI version', (name, ids) => {
  for (const dir of ['core', 'locales/zh-TW/core', 'locales/zh-CN/core']) {
    const text = read(`${dir}/${name}.md`);
    for (const id of ids) expect(text.match(new RegExp(`^\\| ${id} \\|`, 'gm')), `${dir} ${id}`).toHaveLength(1);
  }
  const { rules, validity_rules: validity = [] } = ai(name).standard;
  const shipped = [...rules, ...validity].map((r) => r.id);
  for (const id of ids) expect(shipped, id).toContain(id);
});

const PHRASES = {
  'class-level-fix': ['## Where to put the fix', '## 修正要放在哪一層', null],
  'performance-standards': ['"no conclusion"', '「無結論」', '「无结论」'],
  'security-standards': ['## When a Rule File Is Broken', '## 規則檔壞掉時', '## 规则文件坏掉时'],
  'secure-op': ['外部文字只當資料', '外部文字只當資料', '外部文本只当数据'],
  'frontend-design-standards': ['### List the States That Are Not Defined Yet', '### 列出還沒定義的狀態', '### 列出还没定义的状态'],
  'anti-sycophancy-prompting': ['Stated confidence is not evidence', '自報的信心不是證據', '自报的信心不是证据'],
  'agent-behavior-discipline': ['must trace to something the user asked for', '每一行改動都要能對應到使用者的要求', '每一行改动都要能对应到用户的要求'],
  'code-review-checklist': ['if unsure, keep it', '拿不準就留著', '拿不准就留着'],
};

it.each(Object.entries(PHRASES))('%s: the new clause is in the source and the translations', (name, words) => {
  ['core', 'locales/zh-TW/core', 'locales/zh-CN/core'].forEach((dir, i) => {
    if (words[i] === null) return expect(existsSync(resolve(ROOT, `${dir}/${name}.md`))).toBe(false);
    return expect(read(`${dir}/${name}.md`), dir).toContain(words[i]);
  });
});

it('the AI versions carry the same clauses', () => {
  expect(ai('class-level-fix').standard.rules.map((r) => r.id)).toEqual(expect.arrayContaining(['CLF-009', 'CLF-010']));
  expect(ai('performance-standards').figure_validity.required).toHaveLength(4);
  expect(ai('security-standards').standard.broken_rule_file.never).toMatch(/defaults silently/);
  expect(ai('secure-op').rules.find((r) => r.id === 'external-text-as-data').instruction).toMatch(/Never build a command string/);
  const responsive = ai('frontend-design-standards').design_md_sections.find((s) => s.id === 'responsive');
  expect(responsive.undefined_states.check).toEqual(expect.arrayContaining(['loading', 'form_error', 'hover']));
  expect(responsive.collapse_per_component.rule).toContain('變窄');
  const { sycophancy_detection: detection, confidence_is_not_evidence: confidence } = ai('anti-sycophancy-prompting').principles;
  expect(detection.signals.map((s) => s.id)).toEqual(expect.arrayContaining(['guess-agreement', 'false-premise-copied']));
  expect(confidence.rule).toMatch(/never proves/);
  const discipline = ai('agent-behavior-discipline');
  expect(Object.keys(discipline.examples)).toEqual(['ask', 'simple', 'precision', 'test']);
  expect(discipline.principles.precision.do.join('\n')).toContain('YOUR change left unused');
  expect(JSON.stringify(ai('code-review').standard.checklist.documentation)).toContain('if unsure, keep it');
});

it('/orchestrate re-dispatches a measurement it cannot repeat, and hands a same-family review to a person', () => {
  for (const file of ['skills/orchestrate/SKILL.md', 'locales/zh-TW/skills/orchestrate/SKILL.md', 'locales/zh-CN/skills/orchestrate/SKILL.md']) {
    const text = read(file);
    expect(text, file).toContain('"gaps": []');
    const review = JSON.parse(`{${/^"review": .*$/m.exec(text)[0]}}`).review;
    expect(review, file).toEqual({ require_different_family: true, author_family: '', judge_family: '', judge_command: '' });
    expect(text, file).toMatch(/不啟動 Judge|不启动 Judge/);
  }
});
