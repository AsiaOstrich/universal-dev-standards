/**
 * DEC-143-L1: security-standards 1.2.0 adds "Reducing Reachable Code": three reachability passes
 * (default configuration, before authentication, configuration combinations) and four conditions
 * for a finding to count as handled, one of which is that a gate added for a finding leaves the
 * project's own tests and a black-box baseline unchanged.
 *
 * The test reads the files that actually ship (core, ai/standards, the .standards self-adoption
 * copy, both locales), cuts the new section out by its heading and checks only inside it, so the
 * same words elsewhere in the file (the OWASP table, the version history, the CHANGELOG) cannot keep
 * it green after the section is removed. The YAML is parsed with a real parser. Every expected value
 * is written by hand from the decision; none is recomputed from the files.
 *
 * Single test on purpose: its full name is the evidence name DEC-143-L1 points at, and it sets up
 * everything itself, so it can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');
const flat = (value) => String(value).replace(/\s+/g, ' ');

/** Text from the line that starts with `heading` up to (not including) the next "## " heading. */
function sectionOf(markdown, heading) {
  const start = markdown.indexOf(`\n${heading}\n`);
  expect(start, `heading "${heading}" is missing`).toBeGreaterThanOrEqual(0);
  const rest = markdown.slice(start + 1);
  const next = rest.indexOf('\n## ', heading.length);
  return next === -1 ? rest : rest.slice(0, next);
}

/** Table rows of a section whose first cell starts with a numbered bold label, e.g. "| **1. ...". */
const passRows = (section) => section.split('\n').filter(line => /^\| \*\*[123]\. /.test(line));

it('the security standard lists the three reachability passes (default configuration, before authentication, configuration combinations) and requires that a gate added for a finding leaves the project\'s tests and a black-box baseline unchanged, and the zh-TW translation carries the same three passes', () => {
  // ── core: the English source ──
  const core = read('core', 'security-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.2\.0$/m);
  expect(core).toMatch(/^\| 1\.2\.0 \| \d{4}-\d{2}-\d{2} \|/m);
  const section = flat(sectionOf(core, '## Reducing Reachable Code'));

  // the three passes, in order, each with the question it asks
  const rows = passRows(sectionOf(core, '## Reducing Reachable Code'));
  expect(rows).toHaveLength(3);
  expect(rows[0]).toContain('**1. Default configuration**');
  expect(rows[0]).toContain('reached in the default configuration although no default feature needs it');
  expect(rows[1]).toContain('**2. Before authentication**');
  expect(rows[1]).toContain('before the caller is authenticated');
  expect(rows[2]).toContain('**3. Configuration combinations**');
  expect(rows[2]).toContain('each reasonable alone but, set together, quietly switch a protection off');

  // the conditions for a finding to count as handled
  expect(section).toContain('Every finding carries evidence that the code can be reached, in a form someone else can reproduce');
  expect(section).toContain('A suspicion from reading the code is a lead, not a finding');
  expect(section).toContain('Handle a finding by adding a gate');
  expect(section).toContain("the project's own tests and a black-box baseline");
  expect(section).toContain('must give the same results as before the gate');
  expect(section).toContain('A different result means the gate changed behavior that was in use, and the gate is not done');
  expect(section).toContain('A gate that changes behavior outside the default configuration is decided by a person, not applied automatically');
  // a neutral example, so the section is usable without any adopting product
  expect(section).toContain('An upload endpoint accepts an uncommon archive format');

  // standard text, not an adoption layer: no vendor model, no tool, no downstream product
  expect(section).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(section).not.toMatch(/vibeops|dev-platform/i);

  // ── the AI-facing standard (the file DEC-143-L1 names the shipped section for) ──
  const ai = load(read('ai', 'standards', 'security-standards.ai.yaml'));
  expect(ai.standard.meta.version).toBe('2.1.0');
  const group = ai.standard.reduce_reachable_code;
  expect(group, 'reduce_reachable_code section is missing').toBeTruthy();
  expect(group.passes.map(p => p.id)).toEqual([
    'default-configuration',
    'before-authentication',
    'configuration-combinations'
  ]);
  for (const pass of group.passes) {
    expect(String(pass.question).length, `${pass.id} question`).toBeGreaterThan(0);
  }
  expect(flat(group.completion.evidence)).toBe('every finding carries reproducible reachability evidence');
  expect(flat(group.completion.treatment)).toBe('add a gate before considering deletion');
  expect(group.completion.gate_leaves_unchanged).toEqual(['project_tests', 'black_box_baseline']);
  expect(flat(group.completion.different_result)).toBe('the gate is not done');
  expect(flat(group.completion.non_default_behavior)).toBe('decided by a person');
  const yamlText = JSON.stringify(group);
  expect(yamlText).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(yamlText).not.toMatch(/vibeops|dev-platform/i);

  // ── the self-adoption copy ships the same AI standard, byte for byte ──
  expect(read('.standards', 'security-standards.ai.yaml')).toBe(
    read('ai', 'standards', 'security-standards.ai.yaml')
  );

  // ── zh-TW carries the same three passes and the same four conditions ──
  const zhTW = read('locales', 'zh-TW', 'core', 'security-standards.md');
  expect(zhTW).toMatch(/^source_version: 1\.2\.0$/m);
  expect(zhTW).toMatch(/^translation_version: 1\.2\.0$/m);
  expect(zhTW).toMatch(/^status: current$/m);
  const zhTWRaw = sectionOf(zhTW, '## 縮小可達程式碼');
  const zhTWSection = flat(zhTWRaw);
  const zhTWRows = passRows(zhTWRaw);
  expect(zhTWRows).toHaveLength(3);
  expect(zhTWRows[0]).toContain('**1. 預設設定**');
  expect(zhTWRows[1]).toContain('**2. 登入前**');
  expect(zhTWRows[2]).toContain('**3. 設定組合**');
  expect(zhTWSection).toContain('專案自己的測試與黑箱基線');
  expect(zhTWSection).toContain('結果必須與加閘前相同');
  expect(zhTWSection).toContain('由人決定');
  // four numbered conditions in the same section, as in the English one
  expect((zhTWRaw.match(/^\d\. \*\*/gm) || []).length).toBe(4);

  // ── zh-CN follows (its translation is stamped with the same source version) ──
  const zhCN = read('locales', 'zh-CN', 'core', 'security-standards.md');
  expect(zhCN).toMatch(/^source_version: 1\.2\.0$/m);
  const zhCNRaw = sectionOf(zhCN, '## 缩小可达代码');
  expect(passRows(zhCNRaw)).toHaveLength(3);
  expect(flat(zhCNRaw)).toContain('黑盒基线');
});
