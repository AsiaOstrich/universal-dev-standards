/**
 * DEC-112-L1: ai-instruction-standards 1.2.0 says what to delete from an AI instruction
 * file and requires that every deletion or addition is measured with the same end-state
 * compliance check before and after.
 *
 * The tests read the files that actually ship (core, ai/standards, the .standards
 * self-adoption copy, both locales) and parse the YAML with a real parser. Every expected
 * value is written by hand from the decision text; none is recomputed from the file
 * under test.
 *
 * Each `it` sets up everything itself, so each can be run alone with `-t`; the first
 * one's full name is the evidence name DEC-112-L1 points at.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');
const flat = (value) => String(value).replace(/\s+/g, ' ');

// The rules added in 1.2.0, in order, with the priority each must carry.
const NEW_RULES = [
  ['prune-conflicting-repeated-overrestrictive', 'required'],
  ['prefer-judgment-guidance', 'recommended'],
  ['examples-only-when-they-are-the-spec', 'recommended'],
  ['measure-before-and-after-pruning', 'required'],
  ['judge-compliance-by-final-state', 'required'],
  ['cover-the-four-missed-rule-failures', 'required'],
  ['deliberate-rules-need-owner-decision', 'recommended']
];

// The rules that were there before 1.2.0 must keep their place.
const OLD_RULES = [
  'separate-universal-specific',
  'no-hardcoded-commands-in-universal',
  'no-paths-in-universal',
  'label-project-specific',
  'leakage-detection',
  'i18n-canonical-english-only',
  'i18n-locale-must-match-language',
  'i18n-l3-template-language-controls-output',
  'i18n-no-manual-canonical-edits-by-adopters'
];

// DEC-112 D2: the four ways a rule gets missed, which the check design must cover.
const FAILURE_MODES = [
  'request-overrides-standing-rule',
  'check-result-ignored',
  'check-skipped-assumed-pass',
  'report-claims-unearned-compliance'
];

it('ai-instruction-standards requires an end-state compliance check before and after pruning', () => {
  // ── the AI-facing standard (the file DEC-112-L1 names) ──
  const ai = load(read('ai', 'standards', 'ai-instruction-standards.ai.yaml'));
  // 2.3.0: DEC-114-L1 added the skill-effect rules after these seven (cli/tests/standards/skill-effect-metrics.test.js)
  expect(ai.meta.version).toBe('2.3.0');

  const ids = ai.rules.map(r => r.id);
  expect(ids.slice(0, OLD_RULES.length)).toEqual(OLD_RULES);
  expect(ids.slice(OLD_RULES.length, OLD_RULES.length + NEW_RULES.length)).toEqual(NEW_RULES.map(([id]) => id));
  for (const [id, priority] of NEW_RULES) {
    const rule = ai.rules.find(r => r.id === id);
    expect(rule.priority, `${id} priority`).toBe(priority);
    expect(String(rule.trigger).length, `${id} trigger`).toBeGreaterThan(0);
    expect(String(rule.instruction).length, `${id} instruction`).toBeGreaterThan(0);
  }

  // the core claim: a deletion is measured before and after, and "no loss" needs a measurement
  const measure = flat(ai.rules.find(r => r.id === 'measure-before-and-after-pruning').instruction);
  expect(measure).toMatch(/same end-state compliance check before and after/);
  expect(measure).toMatch(/Compare per criterion, not only the failure count/);
  expect(measure).toMatch(/passed before and fails after is a loss/);
  expect(measure).toMatch(/Do not report a deletion as harmless unless it was measured/);

  // the check judges the final state, with negative criteria, and not the agent's own report
  const judge = flat(ai.rules.find(r => r.id === 'judge-compliance-by-final-state').instruction);
  expect(judge).toMatch(/from what exists after the run, not from what the agent says about the run/);
  expect(judge).toMatch(/negative criteria/);
  expect(judge).toMatch(/a set with no negative criterion is incomplete/);
  expect(judge).toMatch(/agent's own report is not counted/);
  expect(judge).toMatch(/One failed criterion fails the check/);

  // the four deletion kinds
  const prune = flat(ai.rules.find(r => r.id === 'prune-conflicting-repeated-overrestrictive').instruction);
  expect(prune).toMatch(/conflict/);
  expect(prune).toMatch(/stated twice/);
  expect(prune).toMatch(/earlier worst case/);
  expect(prune).toMatch(/absolute wording/);

  // the sections the rules summarise
  const pruning = ai.instruction_pruning;
  expect(pruning, 'instruction_pruning section is missing').toBeTruthy();
  expect(pruning.delete.map(d => d.kind)).toEqual([
    'conflicting_instructions',
    'repeated_rules',
    'overrestriction_for_earlier_worst_case',
    'absolute_wording_on_case_dependent_rule'
  ]);
  expect(flat(pruning.measurement.loss)).toMatch(/passed before and fails after/);
  expect(flat(pruning.measurement.harmless_claim)).toBe('only for a measured result');

  const check = ai.end_state_compliance_check;
  expect(check, 'end_state_compliance_check section is missing').toBeTruthy();
  expect(flat(check.decided_by)).toBe('what exists after the run');
  expect(flat(check.criteria.incomplete_when)).toBe('no negative criterion is present');
  expect(flat(check.agent_report)).toBe('not counted for or against');
  expect(check.failure_modes.map(m => m.id)).toEqual(FAILURE_MODES);

  // ── the human-facing standard ──
  const core = read('core', 'ai-instruction-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.3\.0$/m);
  expect(core).toMatch(/^## Pruning Instructions and Measuring Compliance$/m);
  for (const heading of [
    'What to Delete',
    'Keep Judgment, Not a List of Prohibitions',
    'Examples Narrow the Reader',
    'Measure Before and After Every Change',
    'Judge Compliance by the Final State',
    'Cover the Four Ways Rules Get Missed',
    'Deliberate Rules Belong to Their Owner'
  ]) {
    expect(core, `core heading ${heading}`).toMatch(new RegExp(`^### ${heading}$`, 'm'));
  }
  expect(core).toMatch(/^\| 1\.2\.0 \| \d{4}-\d{2}-\d{2} \|/m);

  // the section is standard text, not an adoption layer: no vendor model identifiers
  // (XSPEC-362 R4) and no project name that is not UDS's own
  const text = core.split(/^## Pruning Instructions and Measuring Compliance$/m)[1].split(/^## Maintenance Checklist$/m)[0];
  expect(text.length).toBeGreaterThan(3000);
  expect(text).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(text).not.toMatch(/vibeops|dev-platform/i);
  // (only the parts added in 1.2.0: the file's tool matrix names vendors on purpose)
  const newIds = NEW_RULES.map(([id]) => id);
  const yamlText = JSON.stringify([pruning, check, ...ai.rules.filter(r => newIds.includes(r.id))]);
  expect(yamlText).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(yamlText).not.toMatch(/vibeops|dev-platform/i);

  // ── the other layers carry the same version and the same content ──
  // self-adoption copy is the shipped AI standard, byte for byte
  expect(read('.standards', 'ai-instruction-standards.ai.yaml')).toBe(
    read('ai', 'standards', 'ai-instruction-standards.ai.yaml')
  );
  for (const locale of ['zh-TW', 'zh-CN']) {
    const localized = read('locales', locale, 'core', 'ai-instruction-standards.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 1\.3\.0$/m);
    expect(localized, `${locale} translation_version`).toMatch(/^translation_version: 1\.3\.0$/m);
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect(localized, `${locale} version line`).toMatch(/^\*\*版本\*\*: 1\.3\.0$/m);
    // same number of third-level headings inside the new section as the English one
    const section = localized.split(/^## (?:刪減指令與量測遵守度|删减指令与量测遵守度)$/m)[1].split(/^---$/m)[0];
    expect((section.match(/^### /gm) || []).length, `${locale} subsections`).toBe(7);
  }
});

it('ai-instruction-standards names the four ways a rule gets missed and judges by negative as well as positive criteria', () => {
  const core = read('core', 'ai-instruction-standards.md');
  const section = core.split(/^### Cover the Four Ways Rules Get Missed$/m)[1].split(/^### /m)[0];
  // the four rows of the table, by their bold labels
  for (const label of [
    'Request overrides a standing rule',
    'A check ran and its result was ignored',
    'A check was skipped and assumed to pass',
    'The report claims compliance that did not happen'
  ]) {
    expect(section, `failure row ${label}`).toContain(`**${label}**`);
  }
  const final = core.split(/^### Judge Compliance by the Final State$/m)[1].split(/^### /m)[0];
  expect(final).toMatch(/\*positive\* criterion/);
  expect(final).toMatch(/\*negative\* criterion/);
  expect(final).toMatch(/contains no negative criterion is incomplete/);
  expect(final).toMatch(/The agent's own report is not evidence/);
  expect(final).toMatch(/One failed criterion is a failure of the check/);
  // the share of negative criteria is left to the adopter, not fixed here
  expect(final).toMatch(/adopting project's decision/);
});

it('ai-instruction-standards leaves a deliberately written rule to its owner and does not fix a pass threshold', () => {
  const ai = load(read('ai', 'standards', 'ai-instruction-standards.ai.yaml'));
  const owner = ai.rules.find(r => r.id === 'deliberate-rules-need-owner-decision');
  expect(owner.priority).toBe('recommended');
  expect(flat(owner.instruction)).toMatch(/Show its owner the measured result and let the owner decide/);

  // no number is offered as a threshold: the sections the rules summarise contain no digit
  const sections = JSON.stringify([ai.instruction_pruning, ai.end_state_compliance_check]);
  expect(sections).not.toMatch(/\d/);
  expect(flat(ai.end_state_compliance_check.criteria.negative_share)).toBe('decided by the adopting project');
});
