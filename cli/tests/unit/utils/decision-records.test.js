/**
 * What a decision record leaves out, and who decided how much it must say.
 * The commands (`uds init`, `update`, `config`, `check`) are in tests/e2e/decision-records.test.js; a spawned CLI has no
 * terminal, so the branch that asks is covered here.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fingerprintRecords, judgeRecord, lookBack, printDecisionRecords, readFields } from '../../../src/utils/decision-records.js';
import { decideDecisionLevel } from '../../../src/utils/decision-records-choice.js';
import { setLanguage } from '../../../src/i18n/messages.js';

const FULL = {
  'Reversibility': 'Hard - the old table is dropped',
  'Most likely cause of failure': 'the copy misses rows',
  'What that leads to': 'orders vanish from invoices',
  'Strongest objection': 'the old table works',
  'Why we still choose this': 'it cannot hold the next year of orders',
  'Assumptions': 'traffic doubles',
  'Expected result': 'queries under 50 ms',
  'Review on': '2026-06-01'
};
const record = (changes = {}, body = '') => `# ADR-001: Move the orders\n\n- **Status**: Accepted\n${Object.entries({ ...FULL, ...changes })
  .filter(([, v]) => v !== null).map(([k, v]) => `- **${k}**: ${v}`).join('\n')}\n\n## Context\n\n${body}\n`;
const EASY = Object.fromEntries(Object.keys(FULL).map((k) => [k, null]));

describe('judgeRecord', () => {
  const missing = (text, level = 'hard-to-reverse') => judgeRecord(text, level).missing;

  it('accepts a hard-to-reverse record that says all of it', () => {
    expect(judgeRecord(record(), 'hard-to-reverse')).toEqual({ missing: [], badDate: null, confirm: null });
  });

  it.each([
    ['Reversibility', 'reversibility'], ['Most likely cause of failure', 'cause'], ['What that leads to', 'leadsTo'],
    ['Strongest objection', 'objection'], ['Why we still choose this', 'whyStill'], ['Assumptions', 'assumptions'],
    ['Expected result', 'expected'], ['Review on', 'reviewOn']
  ])('names %s when it is absent, empty, a placeholder or TBD', (label, key) => {
    for (const value of [null, '', '[fill this in]', 'TBD', '待補']) expect(missing(record({ [label]: value }), 'every')).toEqual([key]);
  });

  it('asks an easy record for nothing more, unless every decision has to', () => {
    const easy = record({ ...EASY, Reversibility: 'Easy' });
    expect(missing(easy)).toEqual([]);
    expect(missing(easy, 'every')).toHaveLength(7);
  });

  it.each([
    ['Easy, one config line is hard to miss', 0], ['Difficult', 7], ['Irreversible', 7], ['One-way door', 7],
    ['容易', 0], ['不難', 0], ['不容易', 7], ['難：資料會搬走', 7], ['難以回頭', 7], ['难', 7]
  ])('reads %s', (value, count) => expect(missing(record({ ...EASY, Reversibility: value }))).toHaveLength(count));

  it('does not read the template line, left as it is, as an answer', () => {
    expect(missing(record({ ...EASY, Reversibility: '[Easy | Hard] - [what it takes to go back]' }))).toEqual(['reversibility']);
  });

  it('says the answer is missing when it is neither easy nor hard', () => {
    expect(missing(record({ ...EASY, Reversibility: 'perhaps' }))).toEqual(['reversibility']);
  });

  it.each(['soon', '2026-02-30', '06/01/2026', 'YYYY-MM-DD'])('does not take %s for a date', (value) => {
    expect(judgeRecord(record({ 'Review on': value }), 'hard-to-reverse').badDate).toBe(value);
  });

  it.each([
    ['We delete the old table.', 'delete'], ['A data migration follows.', 'migration'], ['It renames the public API.', 'public API'],
    ['會刪除舊資料。', '刪除'], ['先做資料遷移。', '遷移']
  ])('asks to confirm an easy record that says: %s', (body, word) => {
    const easy = { ...EASY, Reversibility: 'Easy' };
    expect(judgeRecord(record(easy, body), 'hard-to-reverse').confirm).toBe(word);
    expect(judgeRecord(record({ ...easy, Reversibility: `Easy - the ${word} has a way back` }, body), 'hard-to-reverse').confirm).toBeNull();
    expect(judgeRecord(record({}, body), 'hard-to-reverse').confirm).toBeNull();
  });

  it('leaves a record alone once it is superseded or deprecated', () => {
    const old = record(EASY).replace('Accepted', 'Superseded by [ADR-002](ADR-002.md)');
    expect(missing(old, 'every')).toEqual([]);
    expect(lookBack(record().replace('Accepted', 'Deprecated'), '2999-01-01')).toBeNull();
  });
});

describe('readFields', () => {
  it('reads headings, nested lists, Windows line endings and both Chinese scripts', () => {
    const { fields } = readFields('## 能不能回頭\r\n\r\n難\r\n\r\n- **最强的反对意见**：\r\n  - 现在的够用\r\n  - 便宜\r\n\r\n## Links\r\n\r\nx');
    expect(fields).toMatchObject({ reversibility: '難', objection: '现在的够用 便宜' });
  });

  it('ends a value at a blank line and at the next item, and keeps the lines wrapped or nested under it', () => {
    const { fields } = readFields('- **Assumptions**: traffic doubles\n  every year\n  - at most\n- **Date**: 2026-01-01\n- **Expected result**: fast\n\nMore.\n');
    expect(fields).toMatchObject({ assumptions: 'traffic doubles every year at most', expected: 'fast' });
  });

  it('does not read a template shown in a code fence or a comment', () => {
    expect(readFields('```markdown\n- **Reversibility**: Hard\n```\n<!-- - **Review on**: 2026-01-01 -->\n').fields).toEqual({});
  });
});

describe('lookBack', () => {
  it('is due from the day itself, with the result that was expected', () => {
    expect(lookBack(record(), '2026-05-31')).toBeNull();
    expect(lookBack(record(), '2026-06-01')).toEqual({ kind: 'due', on: '2026-06-01', expected: 'queries under 50 ms' });
  });

  it('is settled by a result with a verdict, and asks for the verdict when only the result is there', () => {
    const done = (verdict) => lookBack(`${record()}\n- **Actual result**: 80 ms\n${verdict}`, '2027-01-01');
    expect(done('')).toEqual({ kind: 'verdict' });
    expect(done('- **Verdict**: [As expected | Wrong call | Right call, bad luck]')).toEqual({ kind: 'verdict' });
    for (const v of ['Wrong call', 'Right call, bad luck', 'As expected']) expect(done(`- **Verdict**: ${v}`)).toBeNull();
    for (const v of ['判斷錯了', '判斷沒錯、運氣不好', '符合預期']) expect(done(`- **判斷檢討**：${v}`)).toBeNull();
  });
});

describe('with a project', () => {
  let dir;
  let printed;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'uds-decision-'));
    mkdirSync(join(dir, 'docs', 'adr'), { recursive: true });
    printed = [];
    setLanguage('en');
    vi.spyOn(console, 'log').mockImplementation((...a) => { printed.push(a.join(' ')); });
  });
  afterEach(() => { vi.restoreAllMocks(); rmSync(dir, { recursive: true, force: true }); });
  const write = (name, text) => writeFileSync(join(dir, 'docs', 'adr', name), text);

  it('fingerprints records, not the index or a template, and not the line endings', () => {
    write('ADR-001-a.md', 'one\ntwo\n');
    write('README.md', 'index');
    write('adr-template.md', 'template');
    const before = fingerprintRecords(dir);
    expect(Object.keys(before)).toEqual(['docs/adr/ADR-001-a.md']);
    write('ADR-001-a.md', 'one\r\ntwo\r\n');
    expect(fingerprintRecords(dir)).toEqual(before);
  });

  it('is silent when the switch is off or was never recorded', () => {
    write('ADR-001-a.md', '# nothing in it');
    printDecisionRecords(dir, null);
    printDecisionRecords(dir, { level: 'off' });
    expect(printed).toEqual([]);
  });

  const asks = (answer) => vi.fn(async () => answer);
  const chosen = (over = {}) => ({ decisionRecords: { level: 'every', chosenBy: 'asked', optionsVersion: 1, existing: { a: '1' }, ...over } });

  it('asks a project that has not chosen, and records the answer with the records there are', async () => {
    write('ADR-001-a.md', 'old');
    const ask = asks('every');
    expect(await decideDecisionLevel(dir, {}, { yes: false, ask })).toEqual({
      level: 'every', chosenBy: 'asked', optionsVersion: 1, existing: fingerprintRecords(dir)
    });
    expect(ask).toHaveBeenCalledWith('hard-to-reverse');
  });

  it('does not ask again once somebody chose, by answering or by command', async () => {
    const ask = asks('off');
    for (const chosenBy of ['asked', 'command']) {
      expect(await decideDecisionLevel(dir, chosen({ chosenBy }), { yes: false, ask })).toBeNull();
    }
    expect(ask).not.toHaveBeenCalled();
  });

  it('asks again when the options changed, or when only a default was written down, and keeps the first fingerprints', async () => {
    for (const over of [{ optionsVersion: 0 }, { chosenBy: 'default' }]) {
      const ask = asks('hard-to-reverse');
      expect(await decideDecisionLevel(dir, chosen(over), { yes: false, ask })).toMatchObject({ level: 'hard-to-reverse', existing: { a: '1' } });
      expect(ask).toHaveBeenCalledWith('every');
    }
  });

  it('with -y takes the default once and says so; with nobody to ask it writes nothing', async () => {
    expect(await decideDecisionLevel(dir, {}, { yes: true, ask: asks('off') })).toMatchObject({ level: 'hard-to-reverse', chosenBy: 'default' });
    expect(printed.join('\n')).toContain('uds config set decisionRecords off|hard-to-reverse|every');
    expect(await decideDecisionLevel(dir, chosen({ optionsVersion: 0 }), { yes: true, ask: null })).toBeNull();
    expect(await decideDecisionLevel(dir, {}, { yes: false, ask: null })).toBeNull();
  });
});
