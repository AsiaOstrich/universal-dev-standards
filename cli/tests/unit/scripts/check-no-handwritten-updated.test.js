/**
 * Shipped standards carry no hand-typed "last updated" line (dev-platform decision 972, XSPEC-392 R2).
 *
 * The date a standard changed is in git (`git log -1 -- <file>`). A typed copy only drifts: on 2026-12-08,
 * 26 of 98 files had a typed date older than the file's last content change, by up to 149 days.
 *
 * Entry tests run scripts/check-no-handwritten-updated.mjs against a throwaway root and read the exit
 * code and the file:line it prints, as CI and a maintainer would. Fixture dates are fixed strings, so
 * nothing depends on the day the test runs.
 *
 *   red   : each of the four writings (Last Updated / 最後更新 / 最后更新 / 更新日期), as its own line,
 *           as a "> " quote line, and as one segment of a `版本 | 狀態 | 更新日期` line; in core/ and
 *           in a locale core/
 *   green : the same text inside a code fence (a template a standard teaches), prose without a date,
 *           a date line past the header, a clean file
 *   exit 2: a root with no standard Markdown at all (a scan of zero files proves nothing)
 *   repo  : the real tree is clean
 *   parser: removing the line changes nothing the generators ship (the typed value was never read)
 *
 * Wires that make these red when cut:
 *   scripts/check-no-handwritten-updated.mjs   if (!inFence && STAMP.test(lines[i])) found.push({ line: i + 1, text: lines[i].trim() });
 *   scripts/check-no-handwritten-updated.mjs   if (scanned === 0) {
 *   cli/src/utils/yaml-generator.js            const gitUpdated = getGitLastModifiedDate(sourcePath);
 */
import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import { parseMarkdown } from '../../../src/utils/md-parser.js';
import { generateAiYaml } from '../../../src/utils/yaml-generator.js';

const CLI = resolve(import.meta.dirname, '../../..');
const REPO = resolve(CLI, '..');
const SCRIPT = join(REPO, 'scripts', 'check-no-handwritten-updated.mjs');

const scratch = mkdtempSync(join(tmpdir(), 'uds-no-handwritten-updated-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let counter = 0;
/** Build a throwaway root holding the given files ({ relPath: content }); returns its path. */
function makeRoot(files) {
  const root = join(scratch, `root-${++counter}`);
  mkdirSync(root, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, ...rel.split('/'));
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

function run(root) {
  const r = spawnSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8', timeout: 60000 });
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

const doc = (...header) => ['# Some Standard', '', ...header, '', '---', '', '## Purpose', '', 'Body.', ''].join('\n');

const RED_SHAPES = [
  ['**Last Updated** own line', ['**Version**: 1.0.0', '**Last Updated**: 2026-05-05'], 4],
  ['**最後更新** own line (fullwidth colon)', ['**版本**：1.0.0', '**最後更新**：2026-05-04'], 4],
  ['**最后更新** own line', ['**版本**: 1.0.0', '**最后更新**: 2026-05-04'], 4],
  ['**更新日期** in a quote line', ['> **版本**: 1.0.0', '> **更新日期**: 2026-05-04'], 4],
  ['plain "> 最後更新：" quote line', ['> 版本：v1.0.0', '> 最後更新：2026-05-05'], 4],
  ['segment of a version | status | date line', ['> **版本**: 1.0.0 | **狀態**: Active | **更新日期**: 2026-06-17'], 3],
  ['segment of "版本: x | 最後更新: d"', ['> 版本: 1.1.0 | 最後更新: 2026-06-24'], 3],
  ['unfilled placeholder', ['**Last Updated**: YYYY-MM-DD'], 3],
];

for (const [name, header, line] of RED_SHAPES) {
  it(`handwritten-updated check: red on ${name}, names file and line`, () => {
    const root = makeRoot({ 'core/some-standard.md': doc(...header) });
    const r = run(root);
    expect(r.code).toBe(1);
    expect(r.stderr).toContain(`core/some-standard.md:${line}:`);
  });
}

it('handwritten-updated check: red in a locale core/, and removing the line turns it green', () => {
  const stamped = doc('**版本**: 1.0.0', '**最後更新**: 2026-03-31');
  const root = makeRoot({ 'locales/zh-TW/core/x.md': stamped });
  const red = run(root);
  expect(red.code).toBe(1);
  expect(red.stderr).toContain('locales/zh-TW/core/x.md:');

  writeFileSync(join(root, 'locales', 'zh-TW', 'core', 'x.md'), doc('**版本**: 1.0.0'));
  const green = run(root);
  expect(green.code).toBe(0);
  expect(green.stdout).toContain('no hand-typed date line');
});

it('handwritten-updated check: green on a template inside a code fence, prose without a date, and a line past the header', () => {
  const body = [
    '# Documentation Structure',
    '',
    '**Version**: 1.0.0',
    '',
    'A README header should say when it was last updated: use a Last Updated field.',
    '',
    '```markdown',
    '**Last Updated**: 2026-01-01',
    '```',
    '',
    ...Array.from({ length: 45 }, (_, i) => `filler ${i}`),
    '**Last Updated**: 2026-01-01',
    '',
  ].join('\n');
  const root = makeRoot({ 'core/documentation-structure.md': body, 'options/x/y.md': doc('**Version**: 1.0.0') });
  const r = run(root);
  expect(r.code).toBe(0);
  expect(r.stdout).toContain('2 standard files');
});

it('handwritten-updated check: exit 2, not green, when there is nothing to scan', () => {
  const root = makeRoot({ 'README.md': '# not a standard\n' });
  const r = run(root);
  expect(r.code).toBe(2);
  expect(r.stderr).toContain('nothing was checked');
});

it('handwritten-updated check: the real repository is clean', () => {
  const r = run(REPO);
  expect(r.stderr).toBe('');
  expect(r.code).toBe(0);
  expect(r.stdout).toMatch(/\d+ standard files, no hand-typed date line/);
});

it('handwritten-updated check: is reachable as an npm script', () => {
  const pkg = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'));
  expect(pkg.scripts['check:no-handwritten-updated']).toBe('node scripts/check-no-handwritten-updated.mjs');
});

// ── the typed line was never an input to anything shipped ──────────────────────────────────────────

it('generator: a typed date line never reaches the AI-YAML, with or without it the output is identical', () => {
  const withLine = ['# Testing Standards', '', '**Version**: 3.4.0', '**Last Updated**: 1999-01-01', '**Applicability**: All', '', '## Purpose', '', 'Test things.', ''].join('\n');
  const withoutLine = withLine.replace('**Last Updated**: 1999-01-01\n', '');
  expect(withoutLine).not.toBe(withLine);

  const a = generateAiYaml(parseMarkdown(withLine), { filename: 'testing-standards.md' });
  const b = generateAiYaml(parseMarkdown(withoutLine), { filename: 'testing-standards.md' });
  expect(a).toEqual(b);
  expect(JSON.stringify(a)).not.toContain('1999-01-01');
  expect(parseMarkdown(withLine).metadata).not.toHaveProperty('updated');
  // the shipped date comes from git for the source file: an ISO date, absent only when git has no record
  expect(a.meta.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
