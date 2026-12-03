/**
 * DEC-114-L1 (D1): ai-instruction-standards 1.3.0 says a skill is judged by its effect (findings per
 * run, findings acted on, changes merged while a finding was still open), not by how often it was
 * invoked; every finding is attributed to the skill that produced it; and a skill whose findings are
 * absent or ignored is a retirement candidate handed to the pruning process.
 *
 * The test reads the files that actually ship (core, ai/standards, the .standards self-adoption copy,
 * both locales), cuts the new section out by its heading and checks only inside it, so the same words
 * elsewhere (the pruning section, the version history, the CHANGELOG) cannot keep it green after the
 * section is removed. The YAML is parsed with a real parser. Every expected value is written by hand
 * from the decision; none is recomputed from the files.
 *
 * Single test on purpose: its full name is the evidence name DEC-114-L1 points at, and it sets up
 * everything itself, so it can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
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

// The three rules this landing adds to `rules`, after every older rule, with their priority.
const NEW_RULES = [
  ['judge-skill-by-effect-not-invocation', 'required'],
  ['attribute-each-finding-to-its-skill', 'required'],
  ['retire-skills-by-effect-through-pruning', 'recommended']
];

it('a skill is judged by findings acted on, not by how often it was invoked', () => {
  // ── core: the English source ──
  const core = read('core', 'ai-instruction-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.3\.0$/m);
  expect(core).toMatch(/^\| 1\.3\.0 \| \d{4}-\d{2}-\d{2} \|/m);
  const raw = sectionOf(core, '## Judging a Skill by Its Effect');
  const section = flat(raw);

  // the claim itself: invocation count is not evidence
  expect(section).toContain('Invocation count alone is never evidence that a skill works');
  // the three effect measures, by their bold labels
  for (const label of [
    'Findings per run',
    'Findings acted on',
    'Changes merged with an open finding'
  ]) {
    expect(raw, `measure ${label}`).toContain(`**${label}**`);
  }
  expect(section).toContain('A finding is acted on when the change it asked for was made, or when a person recorded a decision not to make it');
  expect(section).toContain('A finding nobody responded to is not acted on');
  // attribution and retirement
  expect(section).toContain('Every finding records which skill produced it');
  expect(section).toContain('A skill whose runs yield no findings over a long period, or whose findings are ignored over a long period, is a retirement candidate');
  expect(section).toContain('How long a period is the adopting project\'s decision');
  expect(section).toContain('goes through the pruning process');
  expect(section).toContain('is not deleted on this measure alone');
  // exactly the three subsections, nothing borrowed beyond the decision
  expect((raw.match(/^### /gm) || []).length).toBe(3);
  // no number is offered as a threshold, no vendor model, no downstream product
  expect(section).not.toMatch(/\d/);
  expect(section).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(section).not.toMatch(/vibeops|dev-platform/i);

  // ── the AI-facing standard (the file DEC-114-L1 names) ──
  const ai = load(read('ai', 'standards', 'ai-instruction-standards.ai.yaml'));
  expect(ai.meta.version).toBe('2.3.0');
  const ids = ai.rules.map(r => r.id);
  expect(ids.slice(-NEW_RULES.length)).toEqual(NEW_RULES.map(([id]) => id));
  for (const [id, priority] of NEW_RULES) {
    const rule = ai.rules.find(r => r.id === id);
    expect(rule.priority, `${id} priority`).toBe(priority);
    expect(String(rule.trigger).length, `${id} trigger`).toBeGreaterThan(0);
    expect(String(rule.instruction).length, `${id} instruction`).toBeGreaterThan(0);
  }
  const judge = flat(ai.rules.find(r => r.id === 'judge-skill-by-effect-not-invocation').instruction);
  expect(judge).toMatch(/Invocation count alone is never evidence that a skill works/);
  expect(judge).toMatch(/findings per run/);
  expect(judge).toMatch(/findings acted on/);
  expect(judge).toMatch(/changes merged with an open finding/);
  expect(flat(ai.rules.find(r => r.id === 'attribute-each-finding-to-its-skill').instruction))
    .toMatch(/Record which skill produced each finding/);
  expect(flat(ai.rules.find(r => r.id === 'retire-skills-by-effect-through-pruning').instruction))
    .toMatch(/not deleted on this measure alone/);

  const effect = ai.skill_effect;
  expect(effect, 'skill_effect section is missing').toBeTruthy();
  expect(flat(effect.applies_to)).toBe('a skill that produces findings (a review, a scan, a check)');
  expect(effect.measures.map(m => m.id)).toEqual([
    'findings_per_run',
    'findings_acted_on',
    'changes_merged_with_an_open_finding'
  ]);
  expect(flat(effect.invocation_count)).toBe('never evidence by itself that a skill works');
  expect(flat(effect.attribution)).toBe('every finding records the skill that produced it');
  expect(effect.retirement_candidate.when).toEqual([
    'no findings over a long period',
    'findings ignored over a long period'
  ]);
  expect(flat(effect.retirement_candidate.period)).toBe('decided by the adopting project');
  expect(flat(effect.retirement_candidate.handled_by)).toBe('the pruning process, measured before and after');
  // the YAML summary is standard text too: no digit offered as a threshold, no vendor model
  const yamlText = JSON.stringify(effect);
  expect(yamlText).not.toMatch(/\d/);
  expect(yamlText).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(yamlText).not.toMatch(/vibeops|dev-platform/i);

  // ── the self-adoption copy ships the same AI standard, byte for byte ──
  expect(read('.standards', 'ai-instruction-standards.ai.yaml')).toBe(
    read('ai', 'standards', 'ai-instruction-standards.ai.yaml')
  );

  // ── both translations carry the section, with the same three subsections ──
  const zhTW = read('locales', 'zh-TW', 'core', 'ai-instruction-standards.md');
  expect(zhTW).toMatch(/^source_version: 1\.3\.0$/m);
  expect(zhTW).toMatch(/^translation_version: 1\.3\.0$/m);
  expect(zhTW).toMatch(/^status: current$/m);
  const zhTWRaw = sectionOf(zhTW, '## 以效果評量技能');
  expect((zhTWRaw.match(/^### /gm) || []).length).toBe(3);
  expect(flat(zhTWRaw)).toContain('只有呼叫次數，永遠不能證明技能有效');
  expect(flat(zhTWRaw)).toContain('被處理的發現');
  const zhCN = read('locales', 'zh-CN', 'core', 'ai-instruction-standards.md');
  expect(zhCN).toMatch(/^source_version: 1\.3\.0$/m);
  const zhCNRaw = sectionOf(zhCN, '## 以效果评量技能');
  expect((zhCNRaw.match(/^### /gm) || []).length).toBe(3);
  expect(flat(zhCNRaw)).toContain('被处理的发现');
});
