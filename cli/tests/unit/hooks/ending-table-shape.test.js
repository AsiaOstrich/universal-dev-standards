/**
 * UDS-SPEC-004 and UDS-SPEC-007: what counts as a proper ending, judged by the functions the turn-completion hook calls.
 * The hook itself, run as the harness runs it, is in tests/e2e/ending-table.test.js.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { endingProblem, reportProblem, withoutBlockerList } from '../../../../scripts/hooks/turn-completion/detect.mjs';
import { endingRuleOn, loadPacks } from '../../../../scripts/hooks/turn-completion/engine.mjs';

let packs;
beforeAll(async () => { ({ packs } = await loadPacks()); });

const table = (...rows) => ['| Item | Waiting on | Next step |', '|---|:---:|---|', ...rows, '', 'No other open work.'].join('\n');
const problems = (text) => endingProblem(text, packs)?.problems ?? [];

describe('endingProblem', () => {
  it.each([
    ['Windows line endings', table('| Deploy | **You** | Give the key |').replaceAll('\n', '\r\n')],
    ['an escaped pipe inside a cell', table('| Run a \\| b | The vendor | They reply |')],
    ['a long link whose text is short', table(`| [Deploy](https://example.com/${'a'.repeat(200)}) | **You** | Give the key |`)],
    ['no outer pipe at the end of a row', table('| Deploy | **You** | Give the key')],
    ['a thing that belongs to the user, not the user', table('| Renewal | The vendor | Reply |', '| Test run | The user\'s laptop | It finishes |')],
  ])('accepts %s', (_, text) => expect(problems(text)).toEqual([]));

  it('names every problem of one table, not only the first', () => {
    const found = problems(table('| Renewal | The vendor | Reply |', '| Deploy | You | Give the key |', '| Docs | Me |').replace('No other open work.', ''));
    expect(found).toHaveLength(4);
    expect(found.join('\n')).toMatch(/move it to the top[\s\S]*bold[\s\S]*row 3 .* has 2 cells[\s\S]*no line after/);
  });

  it('judges the last blocker table, because an ending is at the end', () => {
    const wrong = table('| Deploy | You | Give the key |');
    const right = table('| Deploy | **You** | Give the key |');
    expect(problems(`${wrong}\n\n${right}`)).toEqual([]);
    expect(problems(`${right}\n\n${wrong}`)).toHaveLength(1);
  });

  it('counts characters, not bytes, against the limit of the column', () => {
    const zh = (n) => `| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| ${'字'.repeat(n)} | **你** | 回覆 |\n\n沒有其他待辦。`;
    expect(problems(zh(50))).toEqual([]);
    expect(problems(zh(51))[0]).toContain('has 51 characters, the limit is 50');
  });
});

describe('reportProblem', () => {
  const report = (text, options) => reportProblem(text, packs, options)?.problems ?? [];
  const parts = (last = 'Give the key.') => `**What was done**\n- Fixed.\n\n**Is anything broken**\n- No.\n\n**What you need to do**\n- ${last}\n\n`;
  const rows = table('| Deploy | **You** | Give the key |');

  it.each([
    ['the parts, then the table', `${parts()}Here is who each item waits on:\n\n${rows}`],
    ['Windows line endings', `${parts()}${rows}`.replaceAll('\n', '\r\n')],
    ['a decision table inside the last part', `${parts('One decision:\n\n| Option | Effect | Cost |\n|---|---|---|\n| A | fast | dear |')}${rows}`],
    ['an earlier, incomplete set above a complete one', `**What you need to do**: x\n\n${parts()}`],
  ])('accepts %s', (_, text) => expect(report(text)).toEqual([]));

  it('names every missing part', () => expect(report('**What was done**: fixed.')).toEqual(['there is no part "Is anything broken"', 'there is no part "What you need to do"']));

  it('wants the table after the parts only while the table is asked for', () => {
    const text = `${rows}\n\n${parts()}`;
    expect(report(text)[0]).toContain('must come after "What you need to do"');
    expect(report(text, { tableOn: false })).toEqual([]);
  });

  it('does not take the line that introduces the table for the last part', () => {
    expect(report(`${parts('').replace(/- \n\n$/, '\n')}Here is who each item waits on:\n\n${rows}`)).toEqual(['"What you need to do" says nothing']);
  });

  it('asks nothing of a locale pack an adopter kept from before the three parts', () => {
    expect(reportProblem('The parser is fixed and the tests pass.', packs.map(({ report: _, ...old }) => old))).toBeNull();
  });
});

describe('withoutBlockerList', () => {
  const kept = (text) => withoutBlockerList(text, packs);

  it('drops items under a line that says who they wait on, and keeps the prose around them', () => {
    expect(kept('These wait on you:\n- deploy\n- renewal\n\nDone.')).toBe('These wait on you:\n\nDone.');
  });

  it.each([
    ['one item', '- Deploy waits on your key'],
    ['items that name nobody', '- deploy\n- renewal'],
    ['a list that sums up the rest', '- Deploy waits on your key\n- Renewal waits on the vendor\n\nThe rest is done.'],
  ])('keeps %s', (_, text) => expect(kept(text)).toBe(text));
});

describe('endingRuleOn', () => {
  let dir;
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'uds-ending-choice-')); });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('is on without a settings file', () => expect(endingRuleOn('blockerTable', join(dir, 'none.json'))).toBe(true));
  it.each([
    ['{}', true], ['{"blockerTable": true}', true], ['{"blockerTable": false}', false],
    ['{"blockerTable": "yes"}', false], ['{"threePartReport": false}', true], ['not json', false], ['null', false],
  ])('reads %s as %s', (content, on) => {
    writeFileSync(join(dir, 'config.json'), content);
    expect(endingRuleOn('blockerTable', join(dir, 'config.json'))).toBe(on);
  });
});
