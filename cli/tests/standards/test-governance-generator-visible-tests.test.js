/**
 * DEC-109-L1: test-governance 1.3.0 adds the "generator-visible tests" rule group.
 * When a generator (AI or person) can see tests, a held-out set split by behavior family
 * decides the result, not the visible tests. DEC-111 D2 (adequacy per layer) ships in the
 * same version.
 *
 * The tests read the files that actually ship (core, ai/standards, the .standards
 * self-adoption copy, both locales) and parse the YAML with a real parser. Every expected
 * value is written by hand from the decision text; none is recomputed from the file
 * under test.
 *
 * Each `it` sets up everything itself, so each can be run alone with `-t`; the first
 * one's full name is the evidence name DEC-109-L1 points at.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');

// The rules of the generator-visible-tests group, in order, with the priority each must carry.
const VISIBLE_RULES = [
  ['held-out-tests-required', 'required'],
  ['held-out-split-by-behavior-family', 'required'],
  ['overfit-rate-reported', 'required'],
  ['functional-security-joint-contract', 'required'],
  ['diversify-before-more-rounds', 'recommended'],
  ['visibility-decided-by-held-out', 'recommended']
];
const ADEQUACY_RULE = ['per-layer-adequacy-reported', 'required'];

// The six rules that were there before 1.3.0 must keep their place.
const OLD_RULES = [
  'enforce-completion-criteria',
  'pyramid-compliance',
  'sit-isolation',
  'test-execution-continuity',
  'fail-closed-threshold-gate',
  'gate-wiring-required'
];

const ruleRow = (id) => new RegExp(`^\\| ${id} \\|`, 'm');

it('test-governance requires held-out tests split by behavior family when a generator sees tests', () => {
  // ── the AI-facing standard (the file DEC-109-L1 names) ──
  const doc = load(read('ai', 'standards', 'test-governance.ai.yaml'));
  const ai = doc.standard;
  expect(ai.meta.version).toBe('1.3.0');
  expect(ai.meta.changelog[0].version).toBe('1.3.0');

  const ids = ai.rules.map(r => r.id);
  expect(ids.slice(0, OLD_RULES.length)).toEqual(OLD_RULES);
  for (const [id, priority] of [...VISIBLE_RULES, ADEQUACY_RULE]) {
    const rule = ai.rules.find(r => r.id === id);
    expect(rule, `rule ${id} is missing`).toBeTruthy();
    expect(rule.priority, `${id} priority`).toBe(priority);
    expect(String(rule.trigger).length, `${id} trigger`).toBeGreaterThan(0);
    expect(String(rule.instruction).length, `${id} instruction`).toBeGreaterThan(0);
  }

  // the core claim: held-out tests, not visible tests, decide
  const held = ai.rules.find(r => r.id === 'held-out-tests-required').instruction;
  expect(held).toMatch(/cannot see/);
  expect(held).toMatch(/someone other than the generator/);
  expect(held).toMatch(/judge the work by the held-out\s+result/);
  const family = ai.rules.find(r => r.id === 'held-out-split-by-behavior-family').instruction;
  expect(family).toMatch(/behavior family/);
  expect(family).toMatch(/not by randomly\s+removing assertions/);

  // the section the rules summarise
  const section = ai.generator_visible_tests;
  expect(section, 'generator_visible_tests section is missing').toBeTruthy();
  expect(String(section.held_out.definition)).toMatch(/cannot see/);
  expect(String(section.held_out.leakage)).toMatch(/no longer counts as\s+held-out/);
  expect(String(section.behavior_family.not_a_split)).toMatch(/Randomly removing/);
  expect(String(section.overfit_rate.formula)).toMatch(/every visible test passed and at least one held-out test\s+failed/);
  expect(String(section.overfit_rate.zero_rate)).toMatch(/not a finding that nothing\s+is overfitted/);
  // four cells: functional x security
  expect(section.joint_contract.requirements.some(r => /four cells/.test(r))).toBe(true);
  expect(section.diversify_first.examples).toEqual([
    'mutation testing', 'metamorphic tests', 'boundary generation', 'independent fuzzing'
  ]);

  // ── the human-facing standard ──
  const core = read('core', 'test-governance.md');
  expect(core).toMatch(/^\*\*Version\*\*: 1\.3\.0$/m);
  expect(core).toMatch(/^## Generator-Visible Tests$/m);
  for (const heading of [
    'Held-Out Tests', 'Split by Behavior Family', 'Report the Overfit Rate',
    'Functional and Security Are Two Halves of One Contract',
    'Diversify Before Adding Rounds', 'Visibility Is Decided by the Held-Out Result'
  ]) {
    expect(core, `core heading ${heading}`).toMatch(new RegExp(`^### ${heading}$`, 'm'));
  }
  for (const [id] of [...VISIBLE_RULES, ADEQUACY_RULE]) {
    expect(core, `core rules-table row for ${id}`).toMatch(ruleRow(id));
  }
  expect(core).toMatch(/^\| 1\.3\.0 \| \d{4}-\d{2}-\d{2} \|/m);

  // the section is standard text, not an adoption layer: no vendor model identifiers
  // (XSPEC-362 R4) and no project name that is not UDS's own
  const text = core.split(/^## Generator-Visible Tests$/m)[1].split(/^## /m)[0];
  expect(text.length).toBeGreaterThan(1500);
  expect(text).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(text).not.toMatch(/vibeops|dev-platform/i);
  // (only the rules added in 1.3.0: an older rule's evidence note names the project it came from)
  const newIds = [...VISIBLE_RULES, ADEQUACY_RULE].map(([id]) => id);
  const yamlText = JSON.stringify(section) + JSON.stringify(ai.rules.filter(r => newIds.includes(r.id)));
  expect(yamlText).not.toMatch(/\b(claude|gpt|gemini|llama)-[a-z0-9.-]*\d/i);
  expect(yamlText).not.toMatch(/vibeops|dev-platform/i);

  // ── the other layers carry the same version and the same rules ──
  // self-adoption copy is the shipped AI standard, byte for byte
  expect(read('.standards', 'test-governance.ai.yaml')).toBe(
    read('ai', 'standards', 'test-governance.ai.yaml')
  );
  for (const locale of ['zh-TW', 'zh-CN']) {
    const localized = read('locales', locale, 'core', 'test-governance.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 1\.3\.0$/m);
    expect(localized, `${locale} translation_version`).toMatch(/^translation_version: 1\.3\.0$/m);
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect(localized, `${locale} version line`).toMatch(/^\*\*版本\*\*: 1\.3\.0$/m);
    for (const [id] of [...VISIBLE_RULES, ADEQUACY_RULE]) {
      expect(localized, `${locale} rules-table row for ${id}`).toMatch(ruleRow(id));
    }
  }
});

it('test-governance treats a layer with zero cases as not covered and keeps the aggregate from rising on deleted tests', () => {
  const ai = load(read('ai', 'standards', 'test-governance.ai.yaml')).standard;
  const layer = ai.test_policy.layer_adequacy;
  expect(layer, 'layer_adequacy section is missing').toBeTruthy();
  expect(layer.requirements).toHaveLength(3);
  expect(layer.requirements[0]).toMatch(/each risk layer/);
  expect(layer.requirements[1]).toMatch(/zero cases.*"not covered".*never counted as passing and never shown as 100%/);
  expect(layer.requirements[2]).toMatch(/aggregate must not rise because tests were deleted/);

  const rule = ai.rules.find(r => r.id === 'per-layer-adequacy-reported').instruction;
  expect(rule).toMatch(/"not covered", never passed or 100%/);

  const core = read('core', 'test-governance.md');
  expect(core).toMatch(/^### Report Adequacy Per Layer$/m);
  const section = core.split(/^### Report Adequacy Per Layer$/m)[1].split(/^---$/m)[0];
  expect(section).toMatch(/\*\*not covered\*\*/);
  expect(section).toMatch(/not thresholds/);
});
