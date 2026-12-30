/**
 * E2E: the standard text of XSPEC-460 and XSPEC-461, read back from every place it lives
 * (dev-platform XSPEC-460 R3, R5 and R6).
 *
 * R3 is a requirement about where a record is kept, which a check cannot decide, so it has no wire to cut. What guards it
 * is this reading: the requirement and its reason are in the English text and the zh-TW translation, the
 * reference check says it does not decide it, and a copy of each text with the requirement taken out makes the same
 * reading fail (the mutation block at the end), so the reading is not one that passes on anything.
 * R5 is two short boundary sections, in the English text, the .ai.yaml, and the translations that exist. R6 is
 * the version and the two-place agreement of the reference document (English text and zh-TW translation; the .ai.yaml,
 * the registry entry and the self-adoption copy were removed when the standard became the optional skill `open-work`,
 * dev-platform XSPEC-427), then the two repository sync checks run as real processes.
 *
 * What would make it red: dropping OWT-027 to OWT-029 from any text, a version left behind in any place, a zh-TW source_hash
 * that is not the current hash of the English source, a self-adoption copy of a memory standard that differs from ai/standards/, a boundary
 * section missing from a memory standard, a CHANGELOG language without the entry, or a sync script that exits non-zero.
 */

import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { spawnSync, execFileSync } from 'child_process';
import { REAL_REPO } from '../utils/staged-cli-harness.js';

const read = (rel) => readFileSync(join(REAL_REPO, rel), 'utf8');
const sh = (script, args = []) => {
  const r = spawnSync('bash', [join(REAL_REPO, 'scripts', script), ...args], { cwd: REAL_REPO, encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

/** What the two texts of open-work-tracking must say about where cross-project work is recorded. Returns the problems found. */
function locationProblems({ core, zh }) {
  const problems = [];
  if (!/\*\*OWT-029\*\* \|[^\n]*version control[^\n]*not held only in a personal AI-tool memory[^\n]*\| warning \|/.test(core)) problems.push('core: OWT-029 row');
  if (!/\*\*OWT-029\*\* \|[^\n]*受版本控制[^\n]*不得只放在個人的 AI 工具記憶[^\n]*\| warning \|/.test(zh)) problems.push('zh-TW: OWT-029 row');
  if (!/The reference check does not decide where a carrier is kept/.test(core)) problems.push('core: the check does not decide location');
  if (!/gives a check no named carrier to decide a relation over \(OWT-014\)/.test(core)) problems.push('core: the reason');
  return problems;
}

it('open-work-tracking requires cross-project work to be recorded in a version-controlled repository every involved session can read, not only in a personal AI-tool memory, says why, and says the check does not decide it; removing that from any text turns this reading red (XSPEC-460 R3)', () => {
  const texts = { core: read('core/open-work-tracking.md'), zh: read('locales/zh-TW/core/open-work-tracking.md') };
  expect(locationProblems(texts)).toEqual([]);

  // the check really does not look at where a carrier is kept: no output of the waiting command mentions OWT-029
  const cli = read('cli/src/utils/open-work-tracking.mjs');
  expect(cli.replace(/\/\/ implements[^\n]*/g, '')).not.toMatch(/'OWT-029'|"OWT-029"/);

  // the mutations: the reading must fail for each
  const without = (key, from, to) => ({ ...texts, [key]: texts[key].replace(from, to) });
  const mutants = [
    ['the English row is gone', without('core', /\| \*\*OWT-029\*\* \|[^\n]*\n/, '')],
    ['the row no longer says a personal AI-tool memory is not enough', without('core', 'not held only in a personal AI-tool memory', 'held anywhere')],
    ['the zh-TW row is gone', without('zh', /\| \*\*OWT-029\*\* \|[^\n]*\n/, '')],
    ['the check is said to decide it', without('core', 'The reference check does not decide where a carrier is kept', 'The reference check decides it')],
    ['the reason is gone', without('core', 'gives a check no named carrier to decide a relation over (OWT-014)', 'is unreliable')],
  ];
  for (const [what, mutated] of mutants) {
    expect(mutated, `${what}: the mutation must change the text`).not.toEqual(texts);
    expect(locationProblems(mutated).length, `${what}: the reading must notice`).toBeGreaterThan(0);
  }
}, 60000);

it('developer-memory and project-context-memory each carry a short Boundary section in the English text, the .ai.yaml and the translations that exist, since version 1.2.1, and both sync checks exit 0 (XSPEC-460 R5)', (ctx) => {
  // needs a POSIX shell (bash runs scripts/check-*.sh); skipped, and counted as skipped, on Windows
  if (process.platform === 'win32') ctx.skip();
  // developer-memory moved on to 1.3.0 (credentials out of memory); the section of 1.2.1 is still there
  for (const [id, version] of [['developer-memory', '1.3.0'], ['project-context-memory', '1.2.1']]) {
    const core = read(`core/${id}.md`);
    const ai = read(`ai/standards/${id}.ai.yaml`);
    expect(core, id).toContain(`**Version**: ${version}`);
    expect(ai, id).toContain(`version: "${version}"`);
    expect(core, id).toMatch(/## Boundary: What This Standard Does Not Hold/);
    expect(core, id).toMatch(/Personal, cross-project, identifiable facts/);
    expect(core, id).toMatch(/\(who owns what, how to reach a particular environment\)/);
    expect(core, id).toMatch(/Coordination between projects/);
    expect(core, id).toMatch(/\[Open Work Tracking\]\(open-work-tracking\.md\) \(OWT-027–OWT-029\)/);
    expect(core, id).toMatch(/\| 1\.2\.1 \| 2026-10-07 \| Added: a Boundary section/);
    expect(ai, id).toMatch(/boundary:\n    not_held_here:\n      - what: "個人、跨專案、可識別的資訊（誰負責什麼、怎麼連到某個環境）"\n        belongs_in: "使用者自己的 AI 工具記憶"/);
    expect(ai, id).toMatch(/belongs_in: "選用技能 \/open-work（參考文件 core\/open-work-tracking\.md，OWT-027～OWT-029）"/);
    expect(read(`.standards/${id}.ai.yaml`), `${id}: self-adoption copy is byte-identical`).toBe(ai);
    // the translations that exist (they were already behind, and still are; only this section was added)
    for (const [dir, heading, who] of [['zh-TW', '## 邊界：本標準不放什麼', '個人、跨專案、可識別的資訊'], ['zh-CN', '## 边界：本标准不放什么', '个人、跨项目、可识别的信息']]) {
      const t = read(`locales/${dir}/core/${id}.md`);
      expect(t, `${dir} ${id}`).toContain(heading);
      expect(t, `${dir} ${id}`).toContain(who);
      expect(t, `${dir} ${id}`).toContain('open-work-tracking.md');
    }
  }
  const standards = sh('check-standards-sync.sh');
  expect(standards.status, standards.out).toBe(0);
  expect(standards.out).toMatch(/All standards are consistent/);
  const translations = sh('check-translation-sync.sh', ['zh-TW']);
  expect(translations.status, translations.out).toBe(0);
}, 120000);

it('open-work-tracking 1.3.0 carries OWT-027 to OWT-029 in the English reference text and the zh-TW translation with a current source_hash, has no .ai.yaml or registry entry any more, names the entry in three CHANGELOGs, and both sync checks exit 0 (XSPEC-460 R6)', (ctx) => {
  // needs a POSIX shell (bash runs scripts/check-*.sh); skipped, and counted as skipped, on Windows
  if (process.platform === 'win32') ctx.skip();
  const core = read('core/open-work-tracking.md');
  const zh = read('locales/zh-TW/core/open-work-tracking.md');
  const registry = JSON.parse(read('cli/standards-registry.json'));

  for (const id of ['OWT-027', 'OWT-028', 'OWT-029']) {
    expect(core, `${id} in core`).toMatch(new RegExp(`\\*\\*${id}\\*\\* \\|.*\\| warning \\|`));
    expect(zh, `${id} in zh-TW`).toMatch(new RegExp(`\\*\\*${id}\\*\\* \\|.*\\| warning \\|`));
  }
  // the version moved on to 1.4.0 (XSPEC-464): the text of 1.3.0 is all still there, and that the version is the same 1.4.0 in every
  // place is read back by the XSPEC-464 R4 test
  expect(core).toMatch(/\*\*Version\*\*: 1\.4\.0/);
  expect(zh).toMatch(/source_version: 1\.4\.0\ntranslation_version: 1\.4\.0/);
  const hash = execFileSync('git', ['hash-object', 'core/open-work-tracking.md'], { cwd: REAL_REPO, encoding: 'utf8' }).trim().slice(0, 12);
  expect(zh, 'zh-TW source_hash is the hash of the English source').toMatch(new RegExp(`source_hash: ${hash}\\n`));
  // XSPEC-427: no longer an installed standard
  expect(existsSync(join(REAL_REPO, 'ai/standards/open-work-tracking.ai.yaml')), 'no .ai.yaml under ai/standards').toBe(false);
  expect(existsSync(join(REAL_REPO, '.standards/open-work-tracking.ai.yaml')), 'no self-adoption copy').toBe(false);
  expect(registry.standards.find((s) => s.id === 'open-work-tracking'), 'no registry entry').toBeUndefined();

  // the wording that matters, in the places that still state it
  expect(core).toMatch(/not visible from here/);
  expect(core).toMatch(/\*\*not visible from here\*\*, which means the other project is not on this machine/);
  expect(zh).toMatch(/\*\*從這裡看不到\*\*/);
  expect(core).toMatch(/`待辦` or `TODO` is read only once the adopting project declares that word/);

  for (const [file, needle] of [['CHANGELOG.md', 'open-work-tracking` 1.3.0'], ['locales/zh-TW/CHANGELOG.md', 'open-work-tracking` 1.3.0'], ['locales/zh-CN/CHANGELOG.md', 'open-work-tracking` 1.3.0']]) {
    const log = read(file);
    expect(log, file).toContain(needle);
    expect(log, file).toContain('XSPEC-460');
    expect(log, file).toContain('XSPEC-461');
    expect(log, file).toContain('OWT-029');
  }

  const standards = sh('check-standards-sync.sh');
  expect(standards.status, standards.out).toBe(0);
  const translations = sh('check-translation-sync.sh', ['zh-TW']);
  expect(translations.status, translations.out).toBe(0);
  expect(translations.out, 'the zh-TW translation of this standard is not listed as drifted or outdated').not.toMatch(/open-work-tracking/);
}, 120000);
