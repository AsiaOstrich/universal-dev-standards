/**
 * Decision 1155A (2026-12-17): the `status` field in skill files carried two unrelated
 * vocabularies. English sources used it for maturity (reference / stable / experimental);
 * translations used it for whether the translation matches its source (current), and 15
 * translations had copied the source's maturity into it, so check-translation-sync.sh
 * reported them as [CHECK]. The fields are now split: `maturity` in sources,
 * `translation_status` in translation metadata (the name documentation-writing-standards
 * already defines). The legacy `status` line stays until 8.0 so adopters' readers keep working.
 *
 * This test reads the files that ship and checks the split holds on every one of them:
 * a source with a maturity-type status must carry the same `maturity`; every translation
 * whose metadata has a status must carry a valid `translation_status` (equal to `current`
 * when the legacy value is `current`); and a translation of a source that has `maturity`
 * carries the same value, so a translated install shows it too. The expected counts are written by hand from the
 * 2026-12-17 migration, so deleting the new lines cannot leave this green.
 */
import { it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, relative, dirname } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const MATURITY = new Set(['reference', 'stable', 'experimental']);
const TRANSLATION = new Set(['current', 'needs_update', 'in_progress']);

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
});

/** The front-matter blocks at the top of a file: the first starts on line 1; a command translation has a second
 * block right after it (only blank lines between), which is the command's own front matter. */
const frontMatters = (text) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length && lines[i].trim() === '---') {
    const end = lines.indexOf('---', i + 1);
    if (end < 0) break;
    out.push(lines.slice(i + 1, end));
    i = end + 1;
    while (i < lines.length && lines[i].trim() === '') i += 1;
  }
  return out;
};
/** The first block (same rule as get_yaml_value: line 1 is ---, up to the next ---). */
const frontMatter = (text) => frontMatters(text)[0] ?? null;
const field = (fm, key) => {
  const line = fm.find((l) => l.startsWith(`${key}:`));
  return line === undefined ? undefined : line.slice(key.length + 1).trim();
};

it('decision 1155A: skill sources carry maturity and translations carry translation_status', () => {
  const sourceProblems = [];
  let sourcesWithMaturity = 0;
  for (const file of walk(resolve(ROOT, 'skills'))) {
    const fm = frontMatter(readFileSync(file, 'utf-8'));
    if (!fm) continue;
    const status = field(fm, 'status');
    if (!MATURITY.has(status)) continue;
    const maturity = field(fm, 'maturity');
    if (maturity !== status) sourceProblems.push(`${relative(ROOT, file)}: status ${status}, maturity ${maturity}`);
    else sourcesWithMaturity += 1;
  }

  const translationProblems = [];
  let translationsWithStatus = 0;
  let translationsWithMaturity = 0;
  for (const locale of readdirSync(resolve(ROOT, 'locales'))) {
    const dir = resolve(ROOT, 'locales', locale, 'skills');
    let files;
    try { files = walk(dir); } catch { continue; }
    for (const file of files) {
      const blocks = frontMatters(readFileSync(file, 'utf-8'));
      const fm = blocks[0];
      if (!fm || field(fm, 'source') === undefined) continue;
      // The translation carries its source's maturity, in the block that installs as the skill's own front matter.
      let source;
      try { source = frontMatter(readFileSync(resolve(dirname(file), field(fm, 'source')), 'utf-8')); } catch { source = null; }
      const sourceMaturity = source ? field(source, 'maturity') : undefined;
      if (MATURITY.has(sourceMaturity)) {
        const own = field(blocks[blocks.length - 1], 'maturity');
        if (own !== sourceMaturity) translationProblems.push(`${relative(ROOT, file)}: source maturity ${sourceMaturity}, translation maturity ${own}`);
        else translationsWithMaturity += 1;
      }
      const legacy = field(fm, 'status');
      if (!legacy) continue;
      const ts = field(fm, 'translation_status');
      if (!TRANSLATION.has(ts) || (legacy === 'current' && ts !== 'current')) {
        translationProblems.push(`${relative(ROOT, file)}: status ${legacy}, translation_status ${ts}`);
      } else {
        translationsWithStatus += 1;
      }
    }
  }

  expect(sourceProblems).toEqual([]);
  expect(translationProblems).toEqual([]);
  // Hand-written from the 2026-12-17 migration: 24 sources, 325 translations with translation_status,
  // 46 translations carrying their source's maturity (35 skill files + 11 command files).
  expect(sourcesWithMaturity).toBeGreaterThanOrEqual(24);
  expect(translationsWithStatus).toBeGreaterThanOrEqual(325);
  expect(translationsWithMaturity).toBeGreaterThanOrEqual(46);

  // The generator that creates new translations writes the new field too.
  const generator = readFileSync(resolve(ROOT, 'scripts', 'split-bilingual.ts'), 'utf-8');
  expect(generator).toMatch(/^status: current\ntranslation_status: current$/m);
});
