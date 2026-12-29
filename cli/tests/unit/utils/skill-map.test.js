import { describe, expect, it } from 'vitest';
import { placeSkillMap, skillMapLine, withoutSkillMap } from '../../../src/utils/skill-map.js';

const ALL = ['commit-standards', 'checkin-assistant', 'plan', 'sweep', 'spec-driven-dev'];

describe('the skill line', () => {
  it.each([['en', 'effect not measured'], ['zh-tw', '效果未量測'], ['zh-cn', '效果未测量'], ['fr', 'effect not measured']])(
    'in %s it stays within 300 characters and says it was not measured', (language, note) => {
      const line = skillMapLine(ALL, language);
      expect(line.length).toBeLessThanOrEqual(300);
      expect(line).toContain(note);
    });

  it('names only installed skills, and is nothing when there is none', () => {
    expect(skillMapLine(['plan', 'not-one-of-them'], 'zh-tw')).toMatch(/^技能對照：任務計畫→plan。 <!--/);
    expect(skillMapLine(['not-one-of-them'], 'en')).toBe('');
  });

  it.each(['\n', '\r\n'])('is put in, changed and taken out without touching anything else (line end %j)', (eol) => {
    const bare = ['rules', 'END', 'mine', ''].join(eol);
    const one = placeSkillMap(bare, skillMapLine(['plan'], 'en'), 'END');
    expect(one).toBe(['rules', '', skillMapLine(['plan'], 'en'), 'END', 'mine', ''].join(eol));
    const all = placeSkillMap(one, skillMapLine(ALL, 'en'), 'END');
    expect(all).toBe(one.replace(skillMapLine(['plan'], 'en'), skillMapLine(ALL, 'en')));
    expect(placeSkillMap(all, '', 'END')).toBe(bare);
    expect(placeSkillMap(bare, '', 'END')).toBe(bare);
  });

  it('is left out of the text compared, and a block without it has no such text', () => {
    expect(withoutSkillMap(`rules\n\n${skillMapLine(ALL, 'en')}`)).toBe('rules');
    expect(withoutSkillMap('rules')).toBeNull();
  });
});
