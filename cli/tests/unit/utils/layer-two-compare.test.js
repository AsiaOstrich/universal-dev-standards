/** Which problems count as new, and that every fix sentence exists in every language. */
import { describe, it, expect, afterEach } from 'vitest';
import { compare } from '../../../src/utils/layer-two.js';
import { setLanguage, t } from '../../../src/i18n/messages.js';

const p = (file, rule, hash) => ({ file, rule, hash });
const on = (file, rule, hash, count = 1) => ({ file, rule, hash, count });
const all = () => true;

describe('compare', () => {
  it('should_call_only_the_extra_one_new_when_the_same_line_appears_once_more_than_on_record', () => {
    const { fresh, old } = compare([p('a.js', 'r', 'h'), p('a.js', 'r', 'h'), p('a.js', 'r', 'h')], [on('a.js', 'r', 'h', 2)], all);
    expect(old).toHaveLength(2);
    expect(fresh).toHaveLength(1);
  });

  it('should_call_a_problem_new_when_rule_line_or_file_differs', () => {
    const recorded = [on('a.js', 'r', 'h')];
    for (const other of [p('b.js', 'r', 'h'), p('a.js', 's', 'h'), p('a.js', 'r', 'i')]) expect(compare([other], recorded, all).fresh).toEqual([other]);
  });

  it('should_not_bring_old_problems_back_when_their_file_was_moved', () => {
    const gone = (f) => f !== 'old/a.js';
    expect(compare([p('new/a.js', 'r', 'h')], [on('old/a.js', 'r', 'h')], gone).fresh).toEqual([]);
  });
});

describe('the fix sentences', () => {
  afterEach(() => setLanguage('en'));
  it('should_cover_the_same_rules_in_every_language', () => {
    const rules = Object.keys(t().commands.layerTwo.fixes).sort();
    expect(rules.length).toBeGreaterThan(20);
    for (const lang of ['zh-tw', 'zh-cn']) {
      setLanguage(lang);
      const { fixes } = t().commands.layerTwo;
      expect(Object.keys(fixes).sort()).toEqual(rules);
      expect(Object.values(fixes).every((s) => /[\u4e00-\u9fff]/.test(s))).toBe(true);
    }
  });
});
