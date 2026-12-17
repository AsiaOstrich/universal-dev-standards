/**
 * Every end-to-end test may take 120 s unless it states its own limit (dev-platform #658; the reason is in tests/setup.js).
 *
 * The limit is read from the running test itself, so this is what vitest will enforce and not what a file says. The last
 * test ties the number the CI summary compares with to the same limit: with 30000 left in ci.yml, the summary would call
 * a 16 s test "half of the timeout" for ever and nobody would read the mark.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { E2E_TEST_TIMEOUT_MS } from '../setup.js';

describe('the time limit of an end-to-end test', () => {
  it('is 120 s for a test that states none', ({ task }) => {
    expect(task.timeout).toBe(120000);
  });

  it('is the stated one for a test that states its own', { timeout: 7000 }, ({ task }) => {
    expect(task.timeout).toBe(7000);
  });

  it('is the number the CI summary of the e2e job marks slow tests against', () => {
    const ci = readFileSync(join(import.meta.dirname, '..', '..', '..', '.github', 'workflows', 'ci.yml'), 'utf-8');
    const call = ci.split('\n').find((l) => l.includes('ci-vitest-summary.mjs ../e2e-result.json'));
    expect(call).toContain(`--timeout-ms ${E2E_TEST_TIMEOUT_MS}`);
  });
});
