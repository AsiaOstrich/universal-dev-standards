/**
 * The license allowlist is written twice for two kinds of reader: `LC-003.allowlist` in the AI-optimized YAML (what an
 * agent follows) and the APPROVED row of the core standard and its two translations (what a person follows). They had
 * drifted apart: the human rows lacked MIT-0, 0BSD and seven more.
 *
 * This runs in the unit set, so a commit that changes one side only is refused by the pre-commit hook and by CI.
 * The two sides are compared as whole sets; neither is derived from the other.
 */
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');

/** SPDX identifiers of a comma-separated list; a note in parentheses (ASCII or full-width) is not part of one. */
const ids = (list) => list.replace(/\([^)]*\)|（[^）]*）/g, '').split(',').map((s) => s.trim()).filter(Boolean).sort();

const ai = load(read('ai', 'standards', 'license-compliance.ai.yaml'));
const allowlist = [...ai.rules.find((r) => r.id === 'LC-003').allowlist].sort();

it.each([
  ['core/license-compliance.md', ['core']],
  ['the zh-TW translation', ['locales', 'zh-TW', 'core']],
  ['the zh-CN translation', ['locales', 'zh-CN', 'core']]
])('the APPROVED row of %s lists exactly the LC-003 allowlist of the AI yaml', (_name, dir) => {
  const row = read(...dir, 'license-compliance.md').match(/^\| APPROVED \| (.+?) \| [^|]+ \|$/m);
  expect(row, 'the APPROVED row of the license tier table').not.toBeNull();
  expect(ids(row[1])).toEqual(allowlist);
});

it('the APPROVED list in REQ-001 of the AI yaml is the same list as LC-003', () => {
  const text = ai.requirements.find((r) => r.id === 'REQ-001').description.replace(/\s+/g, ' ');
  const approved = text.match(/APPROVED: (.+?) — /);
  expect(approved, 'REQ-001 names the approved tier').not.toBeNull();
  expect(ids(approved[1])).toEqual(allowlist);
});
