// DEC-030-L1: the frontend design standard an adopter receives must REQUIRE the minimum token
// set and the two hard constraints the decision names. Nothing here is fixture data. The test
// finds the shipped file the way the package does (cli/standards-registry.json -> source.ai;
// scripts/prepack.mjs copies that same ai/ tree into the npm package), loads the real YAML,
// and reads each requirement back from it.
//
// The expected values below are typed in from DEC-030 itself (colour names, role names, the
// seven spacing steps and their pixel values), not computed from the file, so deleting or
// weakening any one of them in the standard makes this test red.

import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const fromRoot = (rel) => join(ROOT, ...rel.split('/'));

const FIVE_COLOUR_TOKENS = ['background', 'surface', 'primary-text', 'muted-text', 'accent'];
const FOUR_TYPE_ROLES = ['display', 'headline', 'body', 'caption'];
// 8px base; space-7 does not exist on purpose (DEC-030: space-1..6 then space-8).
const SEVEN_SPACING_STEPS = {
  'space-1': '4px',
  'space-2': '8px',
  'space-3': '16px',
  'space-4': '24px',
  'space-5': '32px',
  'space-6': '48px',
  'space-8': '64px'
};

function shippedStandard() {
  const registry = JSON.parse(readFileSync(fromRoot('cli/standards-registry.json'), 'utf8'));
  const entry = registry.standards.find((s) => s.id === 'frontend-design-standards');
  expect(entry, 'standards-registry.json lists frontend-design-standards').toBeDefined();
  const doc = load(readFileSync(fromRoot(entry.source.ai), 'utf8'));
  const human = readFileSync(fromRoot(entry.source.human), 'utf8');
  return { entry, doc, human };
}

it('the shipped frontend design standard requires five colour tokens, four type roles, seven spacing steps and the one-H1 one-accent constraints', () => {
  const { doc, human } = shippedStandard();
  const section = (id) => doc.design_md_sections.find((s) => s.id === id);

  // five colour tokens: required in the DESIGN.md section, defined with a role, and in the human text
  const palette = section('color-palette');
  expect(palette?.required, 'color-palette section is required').toBe(true);
  expect(palette?.required_tokens, 'color-palette requires exactly the five tokens').toEqual(FIVE_COLOUR_TOKENS);
  expect(Object.keys(doc.semantic_color_tokens.required), 'semantic_color_tokens.required defines the five').toEqual(FIVE_COLOUR_TOKENS);
  for (const token of FIVE_COLOUR_TOKENS) {
    expect(doc.semantic_color_tokens.required[token].role, `${token} has a stated role`).toBeTruthy();
    expect(human, `core text names ${token}`).toContain(`\`${token}\``);
  }

  // four type roles
  const typography = section('typography');
  expect(typography?.required, 'typography section is required').toBe(true);
  expect(typography?.required_roles, 'typography requires exactly the four roles').toEqual(FOUR_TYPE_ROLES);
  expect(Object.keys(doc.typography_roles.required), 'typography_roles.required defines the four').toEqual(FOUR_TYPE_ROLES);
  for (const role of FOUR_TYPE_ROLES) {
    expect(human, `core text names the ${role} role`).toContain(`\`${role}\``);
  }

  // seven spacing steps with their values
  const spacingNames = Object.keys(SEVEN_SPACING_STEPS);
  const layout = section('layout-spacing');
  expect(layout?.required, 'layout-spacing section is required').toBe(true);
  expect(layout?.required_tokens, 'layout-spacing requires exactly the seven steps').toEqual(spacingNames);
  expect(doc.spacing_scale.base, 'spacing base is 8px').toBe(8);
  expect(doc.spacing_scale.tokens, 'spacing_scale carries the seven steps and their values').toEqual(SEVEN_SPACING_STEPS);
  expect(doc.spacing_scale.tokens, 'space-7 stays absent').not.toHaveProperty('space-7');

  // one H1 per page
  const h1 = doc.ui_hard_constraints.find((c) => c.id === 'single-h1');
  expect(h1, 'ui_hard_constraints has single-h1').toBeDefined();
  expect(h1.rule, 'single-h1 caps it at one').toMatch(/^每頁最多 1 個 H1$/);

  // one accent colour
  const accent = doc.ui_hard_constraints.find((c) => c.id === 'single-accent');
  expect(accent, 'ui_hard_constraints has single-accent').toBeDefined();
  expect(accent.rule, 'single-accent caps it at one').toMatch(/^強調色最多 1 個/);
  expect(doc.semantic_color_tokens.required.accent.note, 'accent token note says one accent site-wide').toMatch(/只能有 1 個 accent/);

  // the AI-facing rule that makes an agent enforce them, and the section that holds the constraints
  expect(section('design-guidelines')?.required, 'design-guidelines section is required').toBe(true);
  const enforce = doc.rules.find((r) => r.id === 'enforce-hard-constraints');
  expect(enforce?.priority, 'enforce-hard-constraints is required, not optional').toBe('required');
  expect(enforce.instruction, 'enforce rule names the one-H1 limit').toContain('每頁只有 1 個 H1');
  expect(enforce.instruction, 'enforce rule names the one-accent limit').toContain('最多 1 個 accent 色');
});
