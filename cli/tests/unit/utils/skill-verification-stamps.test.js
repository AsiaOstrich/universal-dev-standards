/**
 * Unit tests for the stamp clock and shape (XSPEC-500 R8). The entry-point proof is
 * tests/e2e/xspec-500-r8-verification-stamps.test.js. Expected values are literals worked out by hand.
 */
import { describe, it, expect } from 'vitest';
import { ageInDays, gapOf, isSlimmable, staleStamps, stampFromAblationEntry, stampProblems, withStamp } from '../../../src/utils/skill-verification-stamps.js';

const base = { skill: 's', tier: 'fast', model: 'm', verified_at: '2026-09-08', with_rate: 0.8, without_rate: 0.8, noise_band: null, verdict: 'within-noise' };
const NOW = new Date('2026-12-08T15:30:00Z');

describe('stamp clock', () => {
  it('counts whole days, whatever the time of day', () => {
    expect(ageInDays(base, NOW)).toBe(91);
    expect(ageInDays({ ...base, verified_at: '2026-09-09' }, NOW)).toBe(90);
  });
  it('is stale after 90 days, not at 90', () => {
    expect(staleStamps([base, { ...base, skill: 't', verified_at: '2026-09-09' }], NOW)).toEqual([{ skill: 's', tier: 'fast', days: 91 }]);
  });
});

describe('stamp content', () => {
  it('a gap of 0 with a within-noise verdict is slimmable; the gap is with minus without', () => {
    expect(gapOf(base)).toBe(0);
    expect(isSlimmable(base)).toBe(true);
    expect(isSlimmable({ ...base, verdict: 'effective' })).toBe(false);
    expect(gapOf({ ...base, with_rate: 0.9, without_rate: 0.6 })).toBe(0.3);
  });
  it('names each wrong field', () => {
    expect(stampProblems({ skill: '', tier: 'huge', verified_at: '09/08/2026', with_rate: 2, verdict: 'great' }).length).toBe(7);
    expect(stampProblems(base)).toEqual([]);
  });
  it('refuses to make a stamp from a report entry whose arm had no determined run', () => {
    expect(() => stampFromAblationEntry({ skill: 's', model: 'm', arms: { 'with-skill': { pass_rate: null }, 'without-skill': { pass_rate: 0.5 } }, verdict: 'cannot-judge' }, { tier: 'fast', verifiedAt: '2026-12-04' })).toThrow(/no pass rate/);
  });
  it('replaces the stamp of the same skill and layer only', () => {
    const list = withStamp([base, { ...base, tier: 'capable' }], { ...base, model: 'new' });
    expect(list.map((s) => `${s.tier}:${s.model}`).sort()).toEqual(['capable:m', 'fast:new']);
  });
});
