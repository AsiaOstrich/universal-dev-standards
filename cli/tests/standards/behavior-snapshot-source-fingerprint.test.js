/**
 * DEC-154-L1: behavior-snapshot gains an optional `recorded_from` field (the source a snapshot was
 * recorded from, with a fingerprint of it) and three rules: a snapshot that names its source carries
 * the fingerprint, a comparison fails when that source has changed since, and a snapshot with no
 * `recorded_from` is shown as "not bound to a source" and never counted as verified.
 *
 * The test reads the files that actually ship (core, ai/standards, the .standards self-adoption copy,
 * both locales), cuts the new section out by its heading and checks only inside it, so the same words
 * elsewhere in the file (the field table, the anti-patterns, the version history, the CHANGELOG)
 * cannot keep it green after the section is removed. The YAML is parsed with a real parser. Every
 * expected value is written by hand from the decision; none is recomputed from the files.
 *
 * Single test on purpose: its full name is the evidence name DEC-154-L1 points at, and it sets up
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

// The three rules this landing adds to `standard.rules`, after every older rule; all required.
const NEW_RULES = [
  'snapshot-carries-source-fingerprint',
  'stale-snapshot-fails-comparison',
  'unbound-snapshot-is-not-verified'
];

it('behavior-snapshot standard requires a recorded snapshot to carry a fingerprint of the source it was recorded from and says a comparison fails when that source has changed', () => {
  // ── core: the English source ──
  const core = read('core', 'behavior-snapshot.md');
  expect(core).toMatch(/^\| 1\.2\.0 \| \d{4}-\d{2}-\d{2} \|/m);
  const raw = sectionOf(core, '## Source Fingerprint');
  const section = flat(raw);

  // the field: optional, with the source and its fingerprint
  expect(raw).toContain('"recorded_from": {');
  expect(raw).toContain('"fingerprint": "sha256:<hex>"');
  expect(section).toContain('The field is optional. The required fields of a snapshot do not change');
  // the requirement: a snapshot that names its source carries the fingerprint taken when it was recorded
  expect(section).toContain('A snapshot that has `recorded_from` must carry the fingerprint of the source it was recorded from, taken at the moment of recording');
  // the failure: a changed source makes the snapshot stale and the comparison fails
  expect(section).toContain('the fingerprint of the source now is computed and compared with the recorded one');
  expect(section).toContain('If they differ, the snapshot is stale and the comparison fails');
  expect(section).toContain('must be re-recorded from the current source before it is used again');
  // the old snapshots: not bound, not verified
  expect(section).toContain('A snapshot without `recorded_from` stays valid and is shown as "not bound to a source"');
  expect(section).toContain('It must not be counted as verified');
  // the field table lists it as optional, and the anti-pattern table names the failure
  expect(core).toMatch(/^\| `recorded_from` \| No \|/m);
  expect(core).toMatch(/^\| Comparing against a snapshot whose source has changed \|/m);
  // standard text: no vendor model, no tool, no downstream product
  expect(section).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(section).not.toMatch(/vibeops|dev-platform/i);

  // ── the AI-facing standard (the file DEC-154-L1 names) ──
  const ai = load(read('ai', 'standards', 'behavior-snapshot.ai.yaml')).standard;
  expect(ai.meta.version).toBe('1.3.0');
  const ids = ai.rules.map(r => r.id);
  expect(ids.slice(-NEW_RULES.length)).toEqual(NEW_RULES);
  for (const id of NEW_RULES) {
    const rule = ai.rules.find(r => r.id === id);
    expect(rule.priority, `${id} priority`).toBe('required');
    expect(String(rule.trigger).length, `${id} trigger`).toBeGreaterThan(0);
    expect(String(rule.instruction).length, `${id} instruction`).toBeGreaterThan(0);
  }
  expect(flat(ai.rules.find(r => r.id === 'snapshot-carries-source-fingerprint').instruction))
    .toMatch(/must carry the fingerprint of the source it was recorded from/);
  expect(flat(ai.rules.find(r => r.id === 'stale-snapshot-fails-comparison').instruction))
    .toMatch(/the snapshot is stale and the comparison fails/);
  expect(flat(ai.rules.find(r => r.id === 'unbound-snapshot-is-not-verified').instruction))
    .toMatch(/must not be counted as verified/);

  const optional = ai.snapshot_schema.optional_fields.find(f => f.name === 'recorded_from');
  expect(optional, 'recorded_from is missing from snapshot_schema.optional_fields').toBeTruthy();
  expect(optional.type).toBe('object');
  expect(Object.keys(optional.parts)).toEqual(['source', 'fingerprint']);
  expect(flat(optional.backward_compat)).toMatch(/Omitting recorded_from leaves an existing snapshot valid/);
  // the required fields did not gain the new one
  expect(ai.snapshot_schema.required_fields.map(f => f.name)).not.toContain('recorded_from');

  const group = ai.source_fingerprint;
  expect(group, 'source_fingerprint section is missing').toBeTruthy();
  expect(flat(group.field_status)).toBe('optional');
  expect(flat(group.on_source_change)).toBe('the snapshot is stale and the comparison fails; re-record from the current source');
  expect(flat(group.without_field)).toBe('shown as "not bound to a source"; not counted as verified');
  const yamlText = JSON.stringify([optional, group, ...ai.rules.filter(r => NEW_RULES.includes(r.id))]);
  expect(yamlText).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(yamlText).not.toMatch(/vibeops|dev-platform/i);

  // ── the self-adoption copy ships the same AI standard, byte for byte ──
  expect(read('.standards', 'behavior-snapshot.ai.yaml')).toBe(
    read('ai', 'standards', 'behavior-snapshot.ai.yaml')
  );

  // ── both translations carry the section, with the field and the three rules ──
  for (const [locale, heading, notBound, stale] of [
    ['zh-TW', '## 來源指紋', '未綁定來源', '過期'],
    ['zh-CN', '## 来源指纹', '未绑定来源', '过期']
  ]) {
    const localized = read('locales', locale, 'core', 'behavior-snapshot.md');
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 1\.2\.0$/m);
    const text = sectionOf(localized, heading);
    expect(text, `${locale} field`).toContain('"recorded_from": {');
    expect(text, `${locale} fingerprint`).toContain('"fingerprint": "sha256:<hex>"');
    expect(text, `${locale} not bound`).toContain(notBound);
    expect(text, `${locale} stale`).toContain(stale);
    // three numbered rules, as in the English section
    expect((text.match(/^\d\. \*\*/gm) || []).length, `${locale} rules`).toBe(3);
  }
});
