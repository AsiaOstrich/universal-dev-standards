/**
 * dev-platform #387 (decision 798甲): testing-standards 3.4.0 adds "Candidate Test Tools by
 * Platform", a table of candidate tools (not defaults) for web, mobile, API, performance,
 * contract and security testing. Mobile had no coverage in UDS before.
 *
 * Every expected value below is written by hand from the table the maintainer supplied on
 * 2026-12-02 plus the tools UDS already named in its own standards; nothing is recomputed
 * from the file under test. Link targets are checked against the real file system, which is
 * independent of the document that names them. Each `it` sets up everything itself, so each
 * can be run alone with `-t`.
 */
import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { load } from 'js-yaml';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const read = (...parts) => readFileSync(resolve(ROOT, ...parts), 'utf-8').replace(/\r\n/g, '\n');

// platform label (core wording) -> tools in the candidate cell, in table order
const EXPECTED_ROWS = [
  { id: 'web', tools: ['Playwright', 'Cypress', 'Selenium'] },
  { id: 'mobile', tools: ['Appium', 'Maestro'] },
  { id: 'api', tools: ['Postman', 'Newman', 'REST Assured'] },
  { id: 'performance', tools: ['k6', 'Apache JMeter', 'Gatling', 'Locust'] },
  { id: 'contract', tools: ['Pact', 'Spring Cloud Contract'] },
  { id: 'security-sast', tools: ['Semgrep', 'CodeQL'] },
  { id: 'security-dast', tools: ['OWASP ZAP', 'Nuclei'] },
  { id: 'security-dependency-scanning', tools: ['Dependabot', 'npm audit', 'OWASP Dependency-Check', 'Snyk'] }
];

/** The table rows of the section: arrays of the four cells, header and separator dropped. */
function tableRows(sectionText) {
  return sectionText
    .split('\n')
    .filter(l => l.startsWith('| ') && !l.startsWith('| Platform') && !l.startsWith('| 平台'))
    .map(l => l.split('|').slice(1, -1).map(c => c.trim()));
}

/** Relative markdown link targets (no http, no pure anchors) in the text, anchor stripped. */
function relativeTargets(text) {
  return [...text.matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g)].map(m => m[1]);
}

it('core testing-standards has a candidate-tools table with one row per platform and the hand-written tools', () => {
  const core = read('core', 'testing-standards.md');
  expect(core).toMatch(/^\*\*Version\*\*: 3\.4\.0$/m);
  expect(core).toMatch(/^## Candidate Test Tools by Platform$/m);
  const section = core.split(/^## Candidate Test Tools by Platform$/m)[1].split(/^## /m)[0];

  const rows = tableRows(section);
  expect(rows).toHaveLength(EXPECTED_ROWS.length);
  EXPECTED_ROWS.forEach((expected, i) => {
    const toolsCell = rows[i][1];
    for (const tool of expected.tools) {
      expect(toolsCell, `row ${i + 1} (${expected.id}) names ${tool}`).toContain(tool);
    }
    // a row with only one tool would have to say why; every row here has at least two
    expect(expected.tools.length, `${expected.id} has at least two candidates`).toBeGreaterThanOrEqual(2);
    // every row says when to pick which, and names the standard to follow
    expect(rows[i][2].length, `row ${i + 1} when-to-pick`).toBeGreaterThan(20);
    expect(rows[i][3].length, `row ${i + 1} standard`).toBeGreaterThan(10);
  });

  // the platform column
  expect(rows[0][0]).toContain('Web');
  expect(rows[1][0]).toContain('Mobile');
  expect(rows[1][0]).toContain('iOS');
  expect(rows[1][0]).toContain('Android');
  expect(rows[2][0]).toBe('API');
  expect(rows[3][0]).toBe('Performance');
  expect(rows[4][0]).toBe('Contract');
  expect(rows[5][0]).toContain('SAST');
  expect(rows[6][0]).toContain('DAST');
  expect(rows[7][0]).toContain('dependency scanning');

  // mobile has no UDS standard of its own, and the row says so rather than linking to a made-up one
  expect(rows[1][3]).toContain('No mobile-specific UDS standard exists yet');
});

it('the candidate-tools table states candidates not defaults and never recommends a tool', () => {
  const core = read('core', 'testing-standards.md');
  const section = core.split(/^## Candidate Test Tools by Platform$/m)[1].split(/^## /m)[0];
  expect(section).toContain('**candidates**, not defaults');
  expect(section).toContain('does not rank the tools in a row');
  // narrow patterns for the wording that would turn a candidate into a default
  expect(section).not.toMatch(/\(Recommended\)/);
  expect(section).not.toMatch(/we recommend/i);
  expect(section).not.toMatch(/\bis recommended\b/i);
  expect(section).not.toMatch(/\bthe default\b/i);
  expect(section).not.toMatch(/\bbest choice\b/i);
  // no vendor model identifiers either: tool names only
  expect(section).not.toMatch(/claude-[a-z]+-\d/i);
});

it('every link in the core candidate-tools table resolves to a file that exists, and its two anchors resolve to headings', () => {
  const core = read('core', 'testing-standards.md');
  const section = core.split(/^## Candidate Test Tools by Platform$/m)[1].split(/^## /m)[0];
  const targets = relativeTargets(section);
  // the ten files the table links to: seven core standards and three option documents
  const expected = [
    'browser-compatibility-standards.md',
    '../options/testing/e2e-testing.md',
    'api-design-standards.md',
    '../options/testing/integration-testing.md',
    'performance-standards.md',
    '../options/testing/performance-testing.md',
    'contract-testing-standards.md',
    'security-testing.md',
    'sast-advanced.md',
    'supply-chain-security-standards.md'
  ];
  for (const target of expected) {
    expect(targets, `link to ${target}`).toContain(target);
  }
  for (const target of new Set(targets)) {
    const onDisk = resolve(ROOT, 'core', target);
    expect(existsSync(onDisk), `${target} exists relative to core/`).toBe(true);
  }
  // the two same-file anchors
  expect(section).toContain('(#test-documentation-structure)');
  expect(section).toContain('(#end-to-end-testing-e2e)');
  expect(core).toMatch(/^## Test Documentation Structure$/m);
  expect(core).toMatch(/^### End-to-End Testing \(E2E\)$/m);
});

it('zh-TW and zh-CN testing-standards carry the same eight rows, the same tools and links that exist', () => {
  for (const [locale, heading, mobileNote] of [
    ['zh-TW', '各平台候選測試工具', 'UDS 目前沒有手機專屬標準'],
    ['zh-CN', '各平台候选测试工具', 'UDS 目前没有手机专属标准']
  ]) {
    const localized = read('locales', locale, 'core', 'testing-standards.md');
    expect(localized, `${locale} source_version`).toMatch(/^source_version: 3\.4\.0$/m);
    expect(localized, `${locale} translation_version`).toMatch(/^translation_version: 3\.4\.0$/m);
    expect(localized, `${locale} status`).toMatch(/^status: current$/m);
    expect(localized, `${locale} version history row`).toMatch(/^\| 3\.4\.0 \| 2026-12-03 \|/m);

    const headingRe = new RegExp(`^## ${heading}$`, 'm');
    expect(localized, `${locale} heading`).toMatch(headingRe);
    const section = localized.split(headingRe)[1].split(/^## /m)[0];
    const rows = tableRows(section);
    expect(rows, `${locale} row count`).toHaveLength(EXPECTED_ROWS.length);
    EXPECTED_ROWS.forEach((expected, i) => {
      for (const tool of expected.tools) {
        expect(rows[i][1], `${locale} row ${i + 1} (${expected.id}) names ${tool}`).toContain(tool);
      }
    });
    expect(rows[1][3], `${locale} mobile note`).toContain(mobileNote);

    // links resolve relative to the translation's own folder
    const targets = relativeTargets(section);
    expect(targets.length, `${locale} has links`).toBeGreaterThanOrEqual(10);
    for (const target of new Set(targets)) {
      const onDisk = resolve(ROOT, 'locales', locale, 'core', target);
      expect(existsSync(onDisk), `${locale}: ${target} exists`).toBe(true);
      expect(dirname(onDisk).startsWith(resolve(ROOT, 'locales', locale)), `${locale}: ${target} stays in the locale`).toBe(true);
    }
    // the same-file anchors point at headings that exist in this translation
    const anchors = [...section.matchAll(/\]\((#[^)]+)\)/g)].map(m => m[1]);
    expect(anchors, `${locale} anchors`).toHaveLength(2);
    expect(localized, `${locale} documentation heading`).toMatch(/^## (測試文件結構|测试文档结构)$/m);
    expect(localized, `${locale} e2e heading`).toMatch(/^### (端對端測試|端到端测试) \(E2E\)$/m);
  }
});

it('the testing AI yaml lists the same platforms and tools, and every standard it points to exists', () => {
  const ai = load(read('ai', 'standards', 'testing.ai.yaml'));
  expect(ai.standard.meta.version).toBe('2.3.0');
  const platforms = ai.candidate_tools.platforms;
  expect(platforms.map(p => p.id)).toEqual(EXPECTED_ROWS.map(r => r.id));
  EXPECTED_ROWS.forEach((expected, i) => {
    const text = platforms[i].tools.join(' | ');
    for (const tool of expected.tools) {
      expect(text, `yaml ${expected.id} names ${tool}`).toContain(tool);
    }
    for (const standard of platforms[i].standards) {
      expect(existsSync(resolve(ROOT, standard)), `yaml ${expected.id}: ${standard} exists`).toBe(true);
    }
  });
  // mobile points to no standard because none exists
  expect(platforms[1].standards).toEqual([]);
  expect(ai.candidate_tools.description).toContain('not defaults');
});

/**
 * dev-platform #387 (decision 802乙): the E2E option document used to head its first example
 * "Playwright (Recommended)" while the candidate-tools table above says "candidates, not
 * defaults". The four copies below must not rank Playwright any more. Expected headings are
 * hand-written, not derived from the files.
 */
const E2E_OPTION_DOCS = [
  { file: ['options', 'testing', 'e2e-testing.md'], heading: '### Playwright' },
  { file: ['locales', 'zh-TW', 'options', 'testing', 'e2e-testing.md'], heading: '### Playwright' },
  { file: ['locales', 'zh-CN', 'options', 'testing', 'e2e-testing.md'], heading: '### Playwright' }
];

it('the E2E option document and its two locale copies head the Playwright example plainly, with no recommendation marker', () => {
  for (const { file, heading } of E2E_OPTION_DOCS) {
    const text = read(...file);
    const lines = text.split('\n');
    expect(lines, `${file.join('/')} has the plain Playwright heading`).toContain(heading);
    // narrow: only a heading line that names Playwright and carries a recommendation word
    const ranked = lines.filter(l => /^#+ .*Playwright/.test(l) && /Recommended|推薦|推荐/.test(l));
    expect(ranked, `${file.join('/')} ranks Playwright in a heading`).toEqual([]);
  }
});

it('the E2E AI option yaml and its two locale copies do not mark Playwright as recommended', () => {
  const core = load(read('ai', 'options', 'testing', 'e2e-testing.ai.yaml'));
  const playwright = core.tools.browser_automation.find(t => t.name === 'Playwright');
  expect(playwright, 'Playwright is still listed as a candidate').toBeDefined();
  expect(playwright).not.toHaveProperty('recommended');
  expect(core.tools.browser_automation.map(t => t.name)).toEqual(['Playwright', 'Cypress', 'Selenium']);

  for (const lang of ['zh-TW', 'zh-CN']) {
    const localized = load(read('locales', lang, 'ai', 'options', 'testing', 'e2e-testing.ai.yaml'));
    expect(localized.tools.browsers, `${lang} lists the four browser tools by plain name`)
      .toEqual(['Playwright', 'Cypress', 'Selenium', 'Puppeteer']);
  }
});
