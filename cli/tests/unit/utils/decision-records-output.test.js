/**
 * What the decision-record switch prints and writes, function by function: every kind of line in every language, and the
 * settings file left as it was when a command is refused.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { printDecisionRecords } from '../../../src/utils/decision-records.js';
import {
  DECISION_LEVELS, decideDecisionLevel, decisionChoiceOf, recordDecisionChoice, setDecisionLevel, showDecisionLevel
} from '../../../src/utils/decision-records-choice.js';
import { setLanguage, t } from '../../../src/i18n/messages.js';

let dir;
let printed;
let refused;
const NOW = new Date(2026, 5, 1, 0, 5); // five minutes past midnight, local time
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'uds-decision-out-'));
  mkdirSync(join(dir, 'docs', 'adr'), { recursive: true });
  mkdirSync(join(dir, '.standards'));
  printed = [];
  refused = [];
  setLanguage('en');
  vi.spyOn(console, 'log').mockImplementation((...a) => { printed.push(a.join(' ')); });
  vi.spyOn(console, 'error').mockImplementation((...a) => { refused.push(a.join(' ')); });
});
afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
  setLanguage('en');
  rmSync(dir, { recursive: true, force: true });
});

const adr = (name, text) => writeFileSync(join(dir, 'docs', 'adr', name), text);
const manifestFile = () => join(dir, '.standards', 'manifest.json');
const manifest = (value) => writeFileSync(manifestFile(), JSON.stringify(value));
const saved = () => JSON.parse(readFileSync(manifestFile(), 'utf8'));
const report = (level = 'hard-to-reverse', existing = {}) => {
  printDecisionRecords(dir, { level, existing }, NOW);
  return printed.join('\n');
};

describe('printDecisionRecords', () => {
  it('names a value that is not a date', () => {
    adr('ADR-001.md', '- **Reversibility**: Easy\n- **Review on**: next spring\n');
    expect(report()).toContain('docs/adr/ADR-001.md: "Review on" is not a date: next spring');
  });

  it('asks to confirm "easy" with the word that makes it doubtful', () => {
    adr('ADR-001.md', '- **Reversibility**: Easy\n\nWe drop the table.\n');
    expect(report()).toContain('docs/adr/ADR-001.md: please confirm. It says easy to reverse, and it mentions "drop the table".');
  });

  it('counts by the local day, so a review is due just after midnight', () => {
    adr('ADR-001.md', '- **Reversibility**: Easy\n- **Expected result**: fast\n- **Review on**: 2026-06-01\n');
    adr('ADR-002.md', '- **Reversibility**: Easy\n- **Review on**: 2026-06-02\n');
    const text = report();
    expect(text).toContain('ADR-001.md: due for a look back since 2026-06-01. Expected result: fast');
    expect(text).not.toContain('ADR-002.md: due');
    expect(text).toContain('As expected, Wrong call, or Right call, bad luck');
  });

  it('asks for the verdict when only the actual result is written', () => {
    adr('ADR-001.md', '- **Reversibility**: Easy\n- **Actual result**: slower\n');
    expect(report()).toContain('ADR-001.md: the actual result is written, the verdict is not.');
  });

  it('says nothing is wrong when nothing is, and still says what it cannot tell', () => {
    adr('ADR-001.md', '- **Reversibility**: Easy\n');
    expect(report()).toContain('1 new or changed record(s) in docs/adr: 0 thing(s) to look at. This checks only that the items are written, not how good they are.');
  });

  it('reads records in subfolders and names them with forward slashes', () => {
    mkdirSync(join(dir, 'docs', 'adr', 'data'));
    adr(join('data', 'ADR-009.md'), '# nothing\n');
    expect(report()).toContain('docs/adr/data/ADR-009.md: not written: Reversibility');
  });

  it('says that it did not look when docs/adr cannot be read', () => {
    rmSync(join(dir, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(dir, 'docs', 'adr'), 'a file, not a folder');
    expect(report()).toContain('NOT checked: docs/adr cannot be read');
  });

  it.each([['zh-tw', '沒寫：能不能回頭', '只查有沒有寫'], ['zh-cn', '没写：能不能回头', '只查有没有写']])('speaks %s', (lang, item, limit) => {
    setLanguage(lang);
    adr('ADR-001.md', '# x\n');
    expect(report()).toContain(item);
    expect(printed.join('\n')).toContain(limit);
  });
});

describe('uds config set|get decisionRecords', () => {
  it.each(DECISION_LEVELS)('records %s and keeps every other key', (level) => {
    manifest({ standards: ['a'], gitHooks: { commitMsg: 'off' } });
    setDecisionLevel(dir, level);
    expect(saved()).toMatchObject({ standards: ['a'], gitHooks: { commitMsg: 'off' }, decisionRecords: { level, chosenBy: 'command' } });
    printed = [];
    showDecisionLevel(dir);
    expect(printed).toEqual([level]);
  });

  it('keeps no fingerprints when it is off, and takes new ones when it is turned on', () => {
    adr('ADR-001.md', 'one');
    manifest({});
    setDecisionLevel(dir, 'off');
    expect(saved().decisionRecords).not.toHaveProperty('existing');
    setDecisionLevel(dir, 'every');
    expect(Object.keys(saved().decisionRecords.existing)).toEqual(['docs/adr/ADR-001.md']);
  });

  it('moving between the two settings that are on does not excuse the records written since', () => {
    manifest({});
    setDecisionLevel(dir, 'hard-to-reverse');
    adr('ADR-001.md', 'written since');
    setDecisionLevel(dir, 'every');
    expect(saved().decisionRecords).toMatchObject({ level: 'every', existing: {} });
  });

  it('refuses an unknown value, a folder without UDS and a manifest it cannot read', () => {
    manifest({ kept: true });
    setDecisionLevel(dir, 'sometimes');
    expect(saved()).toEqual({ kept: true });
    writeFileSync(manifestFile(), '{ broken');
    setDecisionLevel(dir, 'off');
    expect(readFileSync(manifestFile(), 'utf8')).toBe('{ broken');
    rmSync(manifestFile());
    setDecisionLevel(dir, 'off');
    expect(refused).toHaveLength(3);
    for (const line of refused) expect(line).toContain('Nothing was changed.');
    expect(process.exitCode).toBe(1);
  });

  it('get says that nothing was chosen, instead of naming a default', () => {
    manifest({});
    showDecisionLevel(dir);
    expect(printed).toEqual([t().decisionRecords.notRecorded]);
  });
});

describe('the recorded choice', () => {
  it.each([[undefined], [{}], [{ decisionRecords: 'every' }], [{ decisionRecords: { level: 'sometimes' } }]])('takes %j as no choice', (m) => {
    expect(decisionChoiceOf(m)).toBeNull();
  });

  it('is not written when there is no manifest', () => {
    recordDecisionChoice(dir, { level: 'off' });
    expect(() => saved()).toThrow();
  });

  it('does not stop an install, and records nothing, when docs/adr cannot be read', async () => {
    rmSync(join(dir, 'docs', 'adr'), { recursive: true });
    writeFileSync(join(dir, 'docs', 'adr'), 'a file');
    expect(await decideDecisionLevel(dir, null, { yes: true, ask: null })).toBeNull();
    expect(printed.join('\n')).toContain('NOT checked');
  });
});
