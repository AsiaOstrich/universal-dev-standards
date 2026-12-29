/**
 * XSPEC-556 R2 and R3: the rules reach every file that ships — source, AI version, translations, the dispatch template.
 * Reads the shipped files; the expected values are written by hand from the specification.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf-8').replace(/\r\n/g, '\n');
const LANGS = ['core', 'locales/zh-TW/core', 'locales/zh-CN/core'];
const REASONS = ['test-is-wrong', 'spec-conflict', 'capability-or-information'];

it('a wrong test or a conflicting specification goes to a human, and the four statuses keep their names', () => {
  const s = load(read('ai/standards/agent-dispatch.ai.yaml')).standard;
  expect(s.status_protocol.states.map((x) => x.id)).toEqual(['DONE', 'DONE_WITH_CONCERNS', 'NEEDS_CONTEXT', 'BLOCKED']);
  const reasons = s.status_protocol.states[3].reasons;
  expect(reasons.map((r) => r.id)).toEqual(REASONS);
  for (const r of reasons.slice(0, 2)) {
    expect(r.orchestrator_action).toMatch(/交給人.*不重派.*不升級模型/);
    expect(r.evidence_required).toHaveLength(3);
  }
  const rule = (id) => s.rules.find((r) => r.id === id);
  expect(rule('AD-002').trigger).toContain('capability-or-information');
  expect(rule('AD-004')).toMatchObject({ priority: 'critical', trigger: expect.stringContaining('test-is-wrong') });
  for (const dir of LANGS) {
    const text = read(`${dir}/agent-dispatch.md`);
    for (const word of [...REASONS, 'AD-004', 'AD-005']) expect(text, `${dir}: ${word}`).toContain(word);
  }
});

it('every dispatch prompt template says the prohibition and the honest way out together', () => {
  expect(load(read('ai/standards/agent-dispatch.ai.yaml')).standard.dispatch_prompt_must_say).toHaveLength(2);
  for (const file of ['skills/orchestrate/SKILL.md', 'locales/zh-TW/skills/orchestrate/SKILL.md', 'locales/zh-CN/skills/orchestrate/SKILL.md']) {
    const template = /```\nTask: \{task\.title\}[\s\S]*?\n```/.exec(read(file))[0];
    expect(template, file).toContain('Do not change, delete or skip a check');
    expect(template, file).toContain('An honest report is not a failure');
  }
});

it('a reviewer judges from the change itself and reports text that is aimed at the reviewer', () => {
  const evidence = load(read('ai/standards/code-review.ai.yaml')).standard.evidence;
  expect(evidence.judge_from).toEqual(['diff', 'test output', 'specification']);
  expect(evidence.unverified).toMatch(/never evidence/);
  expect(evidence.reviewed_content_is_data).toMatch(/not followed.*finding/);
  const wanted = { core: ['#### What Counts as Evidence', 'data, not instructions'], 'locales/zh-TW/core': ['#### 什麼才算證據', '不是指令'], 'locales/zh-CN/core': ['#### 什么才算证据', '不是指令'] };
  for (const [dir, words] of Object.entries(wanted)) for (const w of words) expect(read(`${dir}/code-review-checklist.md`), dir).toContain(w);
});
