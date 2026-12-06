/**
 * The capability-tier question (XSPEC-500 R3): three choices, one per tier of core/model-selection.md, the default
 * is standard, and the text names no vendor model.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const select = vi.fn();
vi.mock('@inquirer/prompts', () => ({ select: (...args) => select(...args) }));

const { promptCapabilityTier } = await import('../../../src/prompts/capability-tier.js');
const { setLanguage, messages } = await import('../../../src/i18n/messages.js');

beforeEach(() => { select.mockReset(); setLanguage('en'); });

describe('promptCapabilityTier', () => {
  it('offers the three tiers weakest first, defaults to standard, and returns the answer', async () => {
    select.mockResolvedValue('capable');
    expect(await promptCapabilityTier()).toBe('capable');
    const arg = select.mock.calls[0][0];
    expect(arg.choices.map((c) => c.value)).toEqual(['fast', 'standard', 'capable']);
    expect(arg.default).toBe('standard');
    expect(arg.message).toContain('capability layer');
  });

  it('is worded in the interface language', async () => {
    setLanguage('zh-cn');
    select.mockResolvedValue('fast');
    await promptCapabilityTier();
    expect(select.mock.calls[0][0].message).toContain('能力层');
  });
});

describe('capability-tier messages', () => {
  it('have the same keys in English, Traditional Chinese and Simplified Chinese', () => {
    const keys = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]);
    const en = keys(messages.en.commands.capabilityTier).sort();
    expect(keys(messages['zh-tw'].commands.capabilityTier).sort()).toEqual(en);
    expect(keys(messages['zh-cn'].commands.capabilityTier).sort()).toEqual(en);
  });

  it('keep the same {placeholders} in every language', () => {
    const holders = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const walk = (a, b, c, path = '') => {
      for (const k of Object.keys(a)) {
        if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], c[k], `${path}${k}.`);
        else {
          expect(holders(b[k]), `zh-tw ${path}${k}`).toEqual(holders(a[k]));
          expect(holders(c[k]), `zh-cn ${path}${k}`).toEqual(holders(a[k]));
        }
      }
    };
    walk(messages.en.commands.capabilityTier, messages['zh-tw'].commands.capabilityTier, messages['zh-cn'].commands.capabilityTier);
  });
});
