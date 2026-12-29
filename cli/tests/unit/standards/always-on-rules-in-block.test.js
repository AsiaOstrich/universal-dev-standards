// The rules that apply in every session have to be in the block an AI tool loads in every session.
// The table that writes them was keyed by filename, so each install format silently lost part of it.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { generateComplianceInstructions, STANDARD_TASK_MAPPING } from '../../../src/utils/integration-generator.js';
import { getAllStandards, resolveStandardFilename, resolveStandardId } from '../../../src/utils/registry.js';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const alwaysOn = yaml.load(read('ai/standards/context-aware-loading.ai.yaml')).standard.domains['always-on'].standards;
const allIds = getAllStandards().map((s) => s.id);

/** The rows between the "MUST follow" heading and the "SHOULD follow" one. */
const mustSection = (text) => text.slice(text.indexOf('MUST follow'), text.indexOf('SHOULD follow'));

describe('always-on standards and the MUST table', () => {
  it('reads a list that is not empty', () => {
    expect(alwaysOn).toContain('anti-hallucination');
    expect(alwaysOn).toContain('ai-response-navigation');
  });

  for (const format of ['ai', 'human', 'both']) {
    for (const layout of ['markdown', 'plaintext']) {
      it(`has a MUST row for every always-on standard (${format}, ${layout})`, () => {
        const must = mustSection(generateComplianceInstructions(allIds, 'index', layout, 'en', format));
        const missing = alwaysOn.filter((id) => !must.includes(`.standards/${resolveStandardFilename(id, format)}`));
        expect(missing, `always-on, but not in the MUST table of format "${format}"`).toEqual([]);
      });
    }

    it(`writes one row for every entry of the table (${format})`, () => {
      const text = generateComplianceInstructions(allIds, 'index', 'markdown', 'en', format);
      const rows = text.split('\n').filter((l) => l.includes('](.standards/'));
      expect(rows).toHaveLength(Object.keys(STANDARD_TASK_MAPPING).length);
    });
  }

  it('has no key the registry does not know', () => {
    expect(Object.keys(STANDARD_TASK_MAPPING).filter((id) => !allIds.includes(id))).toEqual([]);
  });

  it('does not list a standard that is not installed, nor one twice', () => {
    const text = generateComplianceInstructions(
      ['commit-message', '.standards/commit-message.ai.yaml'], 'index', 'markdown', 'en', 'ai');
    expect(text.split('\n').filter((l) => l.includes('](.standards/'))).toHaveLength(1);
    expect(text).not.toContain('anti-hallucination');
  });

  it('resolves an id, a path and a filename of either format to the same standard, and nothing else', () => {
    for (const entry of ['checkin-standards', 'core/checkin-standards.md', '.standards/checkin-standards.ai.yaml']) {
      expect(resolveStandardId(entry)).toBe('checkin-standards');
    }
    expect(resolveStandardId('not-a-standard.md')).toBeNull();
  });

  it('lists the same always-on standards in the human-readable versions', () => {
    for (const path of ['core/context-aware-loading.md', 'locales/zh-TW/core/context-aware-loading.md', 'locales/zh-CN/core/context-aware-loading.md']) {
      const section = read(path).split('### 1.1')[1].split('### 1.2')[0];
      const listed = [...section.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
      expect(listed.sort(), path).toEqual([...alwaysOn].sort());
    }
  });
});
