// The flaky-test standard told readers to retry only known-flaky tests while its sample
// configuration retried every test twice. The files are found the way the package finds them
// (cli/standards-registry.json), so this reads what an adopter receives, not fixture data.

import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const read = (rel) => readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
const entry = JSON.parse(read('cli/standards-registry.json')).standards.find((s) => s.id === 'flaky-test-management');
const files = [entry.source.ai, entry.source.human, ...['zh-TW', 'zh-CN'].map((l) => `locales/${l}/${entry.source.human}`)];

it.each(files)('no sample in %s turns automatic retries on', (rel) => {
  const values = [...read(rel).matchAll(/\bretry:\s*(\d+)/g)].map((m) => Number(m[1]));
  expect(values.length, 'the sample configuration states a retry value').toBeGreaterThan(0);
  expect(values.filter((n) => n > 0)).toEqual([]);
});

it('the retry rule an agent follows forbids automatic retries, allows one manual re-run and wants a red-then-green run recorded', () => {
  const rule = load(read(entry.source.ai)).requirements.find((r) => r.id === 'REQ-03').description;
  expect(rule).toMatch(/SHOULD NOT retry failed tests automatically/);
  expect(rule).toMatch(/at most once/);
  expect(rule).toMatch(/red then green is\s+not a pass/);
});
