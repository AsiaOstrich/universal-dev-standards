/**
 * XSPEC-537: the registry module and the shipped registry file. The end-to-end behaviour (the lines `uds update` and
 * `uds check` print, the manifest after every rewrite, the notice) is in tests/e2e/xspec-537-*.test.js; these pin the
 * parts that are cheaper to read as functions: what a valid row is, how a line is made, the count of new codes.
 */

import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, mkdirSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  loadOptInRegistry, validateOptInRegistry, formatOptInHintLine, countNewOptInFeatures, isHintDismissed,
  recordHintDismissal, clearHintDismissal, OPT_IN_REGISTRY_PATH, OPT_IN_LANGUAGES
} from '../../../src/utils/opt-in-registry.js';
import { JUDGES } from '../../../src/utils/opt-in-judges.js';
import { t, setLanguage } from '../../../src/i18n/messages.js';

const shipped = () => JSON.parse(readFileSync(OPT_IN_REGISTRY_PATH, 'utf-8'));

describe('the registry that ships with the CLI', () => {
  it('loads, and every row is complete, with a judging function and a description in each UI language', () => {
    const registry = loadOptInRegistry();
    expect(registry.features.length).toBeGreaterThan(0);
    expect(validateOptInRegistry(registry)).toEqual([]);
    for (const row of registry.features) {
      expect(Object.keys(JUDGES), `${row.code}: its judge exists`).toContain(row.judge);
      for (const lang of OPT_IN_LANGUAGES) expect(row.description[lang].length, `${row.code} ${lang}`).toBeGreaterThan(10);
    }
  });

  it('the first row is the commit-msg hook of #225, off in nobody\'s new project (init installs it)', () => {
    const [first] = loadOptInRegistry().features;
    expect(first.code).toBe('commit-msg-hook');
    expect(first.newProjectDefault).toBe('on');
    expect(first.enableCommand).toBe('uds update --git-hooks');
    expect(first.dismissCommand).toBe('uds update --dismiss-hint commit-msg-hook');
  });

  it('every UI language the CLI has is a language the registry is written in', () => {
    const cliLanguages = ['en', 'zh-tw', 'zh-cn'];
    expect(OPT_IN_LANGUAGES).toEqual(cliLanguages);
    for (const lang of cliLanguages) {
      setLanguage(lang);
      const m = t().optInHints;
      for (const key of ['line', 'defaultOnNote', 'registryUnreadable', 'dismissedRecorded', 'dismissedWouldRecord', 'dismissUnknown', 'dismissNoManifest']) {
        expect(m[key], `${lang}.optInHints.${key}`).toBeTruthy();
      }
      expect(t().updateNotice.newFeatures, `${lang}.updateNotice.newFeatures`).toContain('{count}');
    }
    setLanguage('en');
  });
});

describe('a registry that cannot be used is an error, never "no rows"', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uds-optin-unit-'));
  it('missing file, not JSON and a row with a hole all throw with a reason', () => {
    expect(() => loadOptInRegistry(join(dir, 'nope.json'))).toThrow(/cannot read the opt-in feature registry/);
    writeFileSync(join(dir, 'bad.json'), '{ not json');
    expect(() => loadOptInRegistry(join(dir, 'bad.json'))).toThrow(/cannot read the opt-in feature registry/);
    const row = { ...shipped().features[0] };
    delete row.enableCommand;
    writeFileSync(join(dir, 'hole.json'), JSON.stringify({ features: [row] }));
    expect(() => loadOptInRegistry(join(dir, 'hole.json'))).toThrow(/no "enableCommand"/);
    rmSync(dir, { recursive: true, force: true });
  });

  it('validate names each kind of hole', () => {
    const base = shipped().features[0];
    const problemsOf = (change) => validateOptInRegistry({ features: [{ ...base, ...change }] });
    expect(problemsOf({ judge: 'nothing-here' }).join()).toContain('has no function');
    expect(problemsOf({ code: 'Bad Code' }).join()).toContain('"code"');
    expect(problemsOf({ newProjectDefault: 'maybe' }).join()).toContain('newProjectDefault');
    expect(problemsOf({ description: { en: 'x' } }).join()).toContain('no description in "zh-tw"');
    expect(problemsOf({ flags: ['git-hooks'] }).join()).toContain('flags');
    expect(problemsOf({ defaultOnForExistingFrom: '7' }).join()).toContain('defaultOnForExistingFrom');
    expect(validateOptInRegistry({ features: [base, base] }).join()).toContain('used twice');
    expect(validateOptInRegistry({}).join()).toContain('no "features" list');
  });
});

describe('the line of one row', () => {
  const row = shipped().features[0];
  it('is the old hint of #225, word for word (en)', () => {
    setLanguage('en');
    expect(formatOptInHintLine(row, 'en', t().optInHints)).toBe('ℹ This project has no git commit-msg hook. UDS can install one that refuses a commit whose message is not in the form <type>(<scope>): <subject>, whichever AI tool made it. Turn it on: uds update --git-hooks. Do not ask again: uds update --dismiss-hint commit-msg-hook (records the choice in the manifest).');
  });
  it('adds "will be on by default from X.Y" only to a row that announces one', () => {
    const announced = { ...row, defaultOnForExistingFrom: '8.2' };
    expect(formatOptInHintLine(announced, 'en', t().optInHints)).toMatch(/ Will be on by default from 8\.2\.$/);
    expect(formatOptInHintLine(row, 'en', t().optInHints)).not.toContain('by default from');
  });
});

describe('"do not ask again"', () => {
  const row = shipped().features[0];
  it('counts the new field, and the older --no-git-hooks record, and nothing else', () => {
    expect(isHintDismissed({}, row)).toBe(false);
    expect(isHintDismissed({ optInHints: { dismissed: { 'commit-msg-hook': { date: '2026-12-16', version: '7.0.0' } } } }, row)).toBe(true);
    expect(isHintDismissed({ gitHooks: { commitMsg: 'off' } }, row)).toBe(true);
    expect(isHintDismissed({ optInHints: { dismissed: { other: {} } } }, row)).toBe(false);
  });

  it('is written as raw JSON next to the other fields, and cleared without leaving an empty shell', () => {
    const dir = mkdtempSync(join(tmpdir(), 'uds-optin-rec-'));
    mkdirSync(join(dir, '.standards'));
    const path = join(dir, '.standards/manifest.json');
    writeFileSync(path, JSON.stringify({ version: '3.4.0', somethingNew: { keep: true } }));
    const inMemory = { version: '3.4.0' };
    expect(recordHintDismissal(dir, 'x-feature', '7.0.0', inMemory, new Date('2026-12-16T10:00:00Z'))).toBe(true);
    const written = JSON.parse(readFileSync(path, 'utf-8'));
    expect(written.optInHints.dismissed['x-feature']).toEqual({ date: '2026-12-16', version: '7.0.0' });
    expect(written.somethingNew, 'a field this CLI does not know is not lost').toEqual({ keep: true });
    expect(inMemory.optInHints.dismissed['x-feature'], 'the manifest object the command holds changes too').toBeTruthy();
    expect(clearHintDismissal(dir, 'x-feature', inMemory)).toBe(true);
    expect(JSON.parse(readFileSync(path, 'utf-8')).optInHints).toBeUndefined();
    expect(inMemory.optInHints).toBeUndefined();
    expect(recordHintDismissal(join(dir, 'no-such-project'), 'x', '7.0.0')).toBe(false);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe('R4: how many codes a newer release has that this one does not', () => {
  const mine = shipped().features.map((r) => r.code);
  it('counts codes, not list lengths', () => {
    expect(countNewOptInFeatures([...mine, 'a', 'b'])).toBe(2);
    expect(countNewOptInFeatures(['a'])).toBe(1);
    expect(countNewOptInFeatures(['a', 'a'])).toBe(1);
    expect(countNewOptInFeatures([...mine])).toBe(0);
  });
  it('an empty list is 0; a missing or malformed list is "not known" (null), never 0', () => {
    expect(countNewOptInFeatures([])).toBe(0);
    for (const bad of [undefined, null, 'a', 3, {}, [1], ['a', null]]) expect(countNewOptInFeatures(bad), JSON.stringify(bad)).toBeNull();
  });
});
