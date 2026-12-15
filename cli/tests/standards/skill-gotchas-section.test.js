/**
 * DEC-161-L1 (D1): a new Skill's skeleton carries a Gotchas section ("常見陷阱" in the zh locales)
 * that ships EMPTY; an entry is accepted only from an observed failure and must cite its date, the
 * prompt or situation, what the model did, and the correct behavior; the admission bar keeps out
 * what the model already does right and anything that is a step rather than a fact or constraint;
 * and skill-builder's "modify an existing Skill" path says a Skill misused once gets that failure
 * written up as an entry.
 *
 * The test reads the files that actually ship (skill-builder SKILL.md, the Skill Brief template,
 * and the two locale copies of skill-builder), cuts each rule out by its heading and checks only
 * inside that cut, so the same words elsewhere in the file cannot keep it green after the rule is
 * removed. "The template ships empty" is checked by removing HTML comments and rule lines from the
 * section and requiring nothing to be left, so any entry, bullet, table or sentence put under the
 * heading turns it red. Every expected string is written by hand from the decision; none is
 * recomputed from the files.
 *
 * Single test on purpose: its full name is the evidence name DEC-161-L1 points at, and it sets up
 * everything itself, so it can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');
const flat = (value) => String(value).replace(/\s+/g, ' ');

/** Text from the line that equals `heading` up to (not including) the next "## " or "### " heading. */
function sectionOf(markdown, heading) {
  const start = markdown.indexOf(`\n${heading}\n`);
  expect(start, `heading "${heading}" is missing`).toBeGreaterThanOrEqual(0);
  const rest = markdown.slice(start + 1);
  const next = rest.slice(heading.length).search(/\n#{2,3} /);
  return next === -1 ? rest : rest.slice(0, heading.length + next);
}

it('skill-builder and the skill brief template require a Gotchas section whose every entry cites the observed failure it came from, and the template ships that section empty instead of with invented entries', () => {
  // ── skill-builder (English source): the requirement and the four citation fields ──
  const builder = read('skills', 'skill-builder', 'SKILL.md');
  const rule = flat(sectionOf(builder, '## Gotchas Section'));

  expect(rule).toContain('Every new Skill skeleton carries a `## Gotchas` section');
  expect(rule).toContain('`## 常見陷阱`'); // the zh-TW name of the section
  expect(rule).toContain('It **ships empty**');
  expect(rule).toContain('do not pre-fill');
  expect(rule).toContain('an entry is added only from a failure that was actually observed');
  expect(rule).toContain('Every entry cites all four fields');
  for (const field of ['**Date**', '**Situation**', '**What the model did**', '**Correct behavior**']) {
    expect(rule, `citation field ${field}`).toContain(field);
  }
  expect(rule).toContain('An entry that cannot cite an original failure is not accepted.');
  // admission bar
  expect(rule).toContain('Do not write what the model already does right without being told.');
  expect(rule).toContain('An entry states a fact or a constraint, not a sequence of steps.');

  // the modify-an-existing-Skill path carries the one extra rule
  const delta = flat(sectionOf(builder, '### Step 4c — Delta: Identify Change Scope'));
  expect(delta).toContain('when an existing Skill is misused once, write that failure up as one entry in its `## Gotchas` section');
  expect(delta).toContain('never with invented ones');

  // the new-Skill path and the checklist point at the section
  expect(flat(sectionOf(builder, '### Step 5 — Create / Update SKILL.md'))).toContain(
    'New Skill: include a `## Gotchas` section and leave it empty'
  );
  expect(flat(sectionOf(builder, '## Output Checklist'))).toContain(
    '`## Gotchas` section present and empty (no invented entries)'
  );

  // ── template: the Gotchas heading exists, carries the instruction, and has no entries ──
  const template = read('templates', 'SKILL-BRIEF-TEMPLATE.md');
  expect(template.split('\n## Gotchas | 常見陷阱\n').length - 1, 'exactly one Gotchas heading').toBe(1);
  const gotchas = sectionOf(template, '## Gotchas | 常見陷阱');

  // the instruction comment is there and says "observed failures only, four fields"
  const comment = flat((gotchas.match(/<!--([\s\S]*?)-->/) ?? [])[1] ?? '');
  expect(comment, 'instruction comment is missing').not.toBe('');
  expect(comment).toContain('Ships EMPTY on purpose');
  expect(comment).toContain('failure you actually observed');
  for (const field of ['Date', 'Situation', 'What the model did', 'Correct behavior']) {
    expect(comment, `template comment names ${field}`).toContain(field);
  }

  // nothing but the comment: strip the heading line, HTML comments and rule lines, expect nothing
  const leftover = gotchas
    .replace(/^## Gotchas \| 常見陷阱\n/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^---$/gm, '')
    .trim();
  expect(leftover, 'the template must ship the Gotchas section empty; found content under it').toBe('');

  // ── locale copies carry the same requirement (hand-written expectations) ──
  const zhTw = flat(sectionOf(read('locales', 'zh-TW', 'skills', 'skill-builder', 'SKILL.md'), '## 常見陷阱段（Gotchas）'));
  expect(zhTw).toContain('**出廠是空的**');
  expect(zhTw).toContain('條目只能來自實際觀察到的失敗');
  for (const field of ['**日期（Date）**', '**情境（Situation）**', '**模型做了什麼（What the model did）**', '**正確做法（Correct behavior）**']) {
    expect(zhTw, `zh-TW field ${field}`).toContain(field);
  }
  expect(zhTw).toContain('寫不出原始失敗的條目不收');

  const zhCn = flat(sectionOf(read('locales', 'zh-CN', 'skills', 'skill-builder', 'SKILL.md'), '## 常见陷阱段（Gotchas）'));
  expect(zhCn).toContain('**出厂是空的**');
  expect(zhCn).toContain('条目只能来自实际观察到的失败');
  for (const field of ['**日期（Date）**', '**情境（Situation）**', '**模型做了什么（What the model did）**', '**正确做法（Correct behavior）**']) {
    expect(zhCn, `zh-CN field ${field}`).toContain(field);
  }
  expect(zhCn).toContain('写不出原始失败的条目不收');

  expect(flat(sectionOf(read('locales', 'zh-TW', 'skills', 'skill-builder', 'SKILL.md'), '### Step 4c — Delta：識別變更範圍'))).toContain(
    '既有 Skill 被用錯一次，就把那次失敗寫成它的 `## Gotchas` 段裡的一條'
  );
  expect(flat(sectionOf(read('locales', 'zh-CN', 'skills', 'skill-builder', 'SKILL.md'), '### Step 4c — Delta：识别变更范围'))).toContain(
    '既有 Skill 被用错一次，就把那次失败写成它的 `## Gotchas` 段里的一条'
  );
});
