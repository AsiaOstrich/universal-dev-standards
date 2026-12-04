/**
 * The flow-audit standard: seven questions in two layers, as a reader and an adopter receive it.
 *
 * Three readers, three tests:
 *   1. An adopter runs `uds update --apply --add-standard flow-audit` (the product entry for a `core`
 *      category standard, which `uds init` does not install) and reads `.standards/flow-audit.ai.yaml`.
 *      Wire that makes it red when cut: the `flow-audit` entry in cli/standards-registry.json (without it
 *      the CLI refuses the id and installs nothing).
 *   2. A person reads core/flow-audit.md: the seven-question table.
 *   3. A person reads locales/zh-TW/core/flow-audit.md: the same seven questions in Traditional Chinese.
 *
 * What every test asserts, per question: which layer it belongs to (structure: Q1–Q4, answerable from the
 * flow's own description; flow: Q5–Q7, answerable only by counting), which failure it finds (Q1 finds a
 * dead step; Q2–Q7 find a blocked hold point), and the specific thing the question demands. The expected
 * values are written out here by hand, never read from the standard itself.
 *
 * Each test builds what it needs, so each one passes when run alone (`vitest -t "<full name>"`).
 */

import { it, expect, afterAll, vi } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import * as yaml from 'js-yaml';
import { createHarness, REAL_REPO } from '../utils/staged-cli-harness.js';
import { makeUpgradeProject } from '../utils/xspec-458.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('flow-audit');
afterAll(() => h.cleanup());

const ID = 'flow-audit';
const FILE = `${ID}.ai.yaml`;

/** Layer and failure kind per question, written out by hand. */
const SHAPE = {
  Q1: { layer: 'structure', finds: 'dead-step' },
  Q2: { layer: 'structure', finds: 'blocked-hold' },
  Q3: { layer: 'structure', finds: 'blocked-hold' },
  Q4: { layer: 'structure', finds: 'blocked-hold' },
  Q5: { layer: 'flow', finds: 'blocked-hold' },
  Q6: { layer: 'flow', finds: 'blocked-hold' },
  Q7: { layer: 'flow', finds: 'blocked-hold' }
};

/** The requirement ids each question maps to, written out by hand. */
const REQUIREMENTS = {
  Q1: ['FLA-001', 'FLA-002'],
  Q2: ['FLA-003'],
  Q3: ['FLA-004'],
  Q4: ['FLA-005'],
  Q5: ['FLA-006', 'FLA-007'],
  Q6: ['FLA-008'],
  Q7: ['FLA-009']
};

/** What each question must demand, in English (core and the AI yaml). Every phrase must appear. */
const DEMAND_EN = {
  Q1: ['starter', 'start condition', 'start mode'],
  Q2: ['exit step'],
  Q3: ['time limit', 'past the limit'],
  Q4: ['escape hatch', 'entry'],
  Q5: ['entered', 'left', 'per period', 'destination'],
  Q6: ['oldest', 'query failed'],
  Q7: ['maximum number of items', 'when it is full']
};

/** The same demands in the Traditional Chinese translation. */
const DEMAND_ZH_TW = {
  Q1: ['誰或什麼啟動', '啟動條件', '啟動方式'],
  Q2: ['出口步驟'],
  Q3: ['時限', '超過時限'],
  Q4: ['逃生口', '入口'],
  Q5: ['進來', '離開', '每一期', '去向'],
  Q6: ['最舊', '查詢失敗'],
  Q7: ['件數上限', '滿了']
};

const LAYER_ZH_TW = { structure: '第一層', flow: '第二層' };
const FINDS_ZH_TW = { 'dead-step': '死流程', 'blocked-hold': '堵塞流程' };
const FINDS_EN = { 'dead-step': 'dead step', 'blocked-hold': 'blocked hold point' };

/**
 * Rows of the first markdown table whose first cell is Q1..Q7, keyed by that id.
 * The table is the one under the heading that starts with `headingStart`.
 */
function questionRows(markdown, headingStart) {
  const start = markdown.split('\n').findIndex((l) => l.startsWith(headingStart));
  expect(start, `heading "${headingStart}" is present`).toBeGreaterThanOrEqual(0);
  const rows = {};
  for (const line of markdown.split('\n').slice(start + 1)) {
    if (line.startsWith('## ')) break;
    const m = line.match(/^\|\s*(Q[1-7])\s*\|(.*)\|\s*$/);
    if (m) rows[m[1]] = m[2].split('|').map((c) => c.trim());
  }
  return rows;
}

it('uds update --apply --add-standard flow-audit installs the standard, and the installed file carries all seven questions with their layer, their failure kind and what each demands', async () => {
  const dir = makeUpgradeProject(h, 'flow-audit-install');
  const installed = join(dir, '.standards', FILE);

  const apply = await h.runCli(['update', '--apply', '--yes', '--offline', '--add-standard', ID], dir);
  expect(apply.code, apply.stdout + apply.stderr).toBe(0);
  expect(existsSync(installed), 'the file is installed').toBe(true);
  expect(readFileSync(installed).equals(readFileSync(join(REAL_REPO, 'ai', 'standards', FILE))), 'and is what UDS ships').toBe(true);
  const manifest = JSON.parse(readFileSync(join(dir, '.standards', 'manifest.json'), 'utf-8'));
  expect(manifest.standards.some((s) => s === ID || s.endsWith(`/${FILE}`)), 'the manifest lists it').toBe(true);

  const doc = yaml.load(readFileSync(installed, 'utf-8'));
  const questions = doc.questions;
  expect(questions.map((q) => q.id)).toEqual(Object.keys(SHAPE));
  for (const q of questions) {
    expect({ layer: q.layer, finds: q.finds }, `${q.id} layer and failure kind`).toEqual(SHAPE[q.id]);
    for (const phrase of DEMAND_EN[q.id]) {
      expect(q.demand, `${q.id} demands "${phrase}"`).toContain(phrase);
    }
    expect(q.requirement, `${q.id} names its requirements`).toEqual(REQUIREMENTS[q.id]);
  }
  // Q4 is the one question with no outside source, and the file says so.
  expect(questions.find((q) => q.id === 'Q4').source).toBe('none: derived in the originating project, no external source');

  // The sources: what was read in the original and what was not. A citation must never claim more.
  const read = Object.fromEntries(doc.sources.map((s) => [s.key, s.read_original]));
  expect(read).toEqual({
    'aalst-2011': true,
    'aalst-1997': false,
    'aalst-1998': false,
    'bpmn-2.0.2': true,
    'little-1961': false,
    'little-2011': true,
    'kanban-guide-2025': true,
    'official-kanban-guide': true,
    'anderson-2010': false
  });
});

it('core/flow-audit.md lists the seven questions, each with its layer, its failure kind and what it demands', () => {
  const md = readFileSync(join(REAL_REPO, 'core', 'flow-audit.md'), 'utf-8');
  const rows = questionRows(md, '## The seven questions');
  expect(Object.keys(rows).sort()).toEqual(Object.keys(SHAPE));
  for (const [id, cells] of Object.entries(rows)) {
    const [layer, finds, demand] = cells;
    expect(layer.toLowerCase(), `${id} layer`).toContain(SHAPE[id].layer);
    expect(finds.toLowerCase(), `${id} failure kind`).toContain(FINDS_EN[SHAPE[id].finds]);
    for (const phrase of DEMAND_EN[id]) expect(demand, `${id} demands "${phrase}"`).toContain(phrase);
    expect(cells[3].match(/FLA-\d{3}/g), `${id} requirement ids`).toEqual(REQUIREMENTS[id]);
  }
  expect(rows.Q4.join(' '), 'Q4 says it has no external source').toContain('No external source');
});

it('locales/zh-TW/core/flow-audit.md carries the same seven questions in Traditional Chinese', () => {
  const md = readFileSync(join(REAL_REPO, 'locales', 'zh-TW', 'core', 'flow-audit.md'), 'utf-8');
  const rows = questionRows(md, '## 七個問題');
  expect(Object.keys(rows).sort()).toEqual(Object.keys(SHAPE));
  for (const [id, cells] of Object.entries(rows)) {
    const [layer, finds, demand] = cells;
    expect(layer, `${id} 層`).toContain(LAYER_ZH_TW[SHAPE[id].layer]);
    expect(finds, `${id} 抓的病`).toContain(FINDS_ZH_TW[SHAPE[id].finds]);
    for (const phrase of DEMAND_ZH_TW[id]) expect(demand, `${id} 要求「${phrase}」`).toContain(phrase);
    expect(cells[3].match(/FLA-\d{3}/g), `${id} 對應要求`).toEqual(REQUIREMENTS[id]);
  }
  expect(rows.Q4.join(' '), 'Q4 標明無外部出處').toContain('無外部出處');
});
