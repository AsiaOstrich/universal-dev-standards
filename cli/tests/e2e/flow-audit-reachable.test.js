/**
 * E2E: the flow-audit standard is reached from something an adopter really gets, not only listed in the registry.
 *
 * Why this exists: `flow-audit` is category `core`, which `uds init` does not install (the category's own text in
 * cli/standards-registry.json says so). The orphan matrix (cli/scripts/check-standards-orphan-matrix.mjs, run by CI
 * as `npm run check:orphan-matrix`) therefore found it with all five columns empty. The way the other `core`
 * standards that are not orphans are reached is a skill that names the standard's file; flow-audit is named by the
 * `retrospective` skill (Phase 5, TRACK), which a default `uds init` installs.
 *
 * Two readers, two tests:
 *   1. An adopter runs the real `uds init --yes --skills-location project` and reads the installed
 *      `.claude/skills/retrospective-assistant/SKILL.md`: it names flow-audit and says what the audit asks.
 *   2. CI runs the orphan matrix as the product entry and reads its JSON row for flow-audit: not an orphan, and
 *      the columns that moved are "wrapped by a skill" and "called by a skill".
 *
 * Wire that makes both red when cut (one line of source):
 *   skills/retrospective-assistant/SKILL.md   the line holding `core/flow-audit.md` in Phase 5 (TRACK)
 *
 * Expected values are written out here by hand. Each test builds what it needs, so each one passes when run alone
 * (`vitest -t "<full name>"`).
 */

import { it, expect, afterAll, vi } from 'vitest';
import { readFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';

vi.setConfig({ testTimeout: 180_000 });

const h = createHarness('flow-audit-reachable');
afterAll(() => h.cleanup());

const INSTALLED_SKILL = join('.claude', 'skills', 'retrospective-assistant', 'SKILL.md');

it('an adopter whose uds init installed the retrospective skill finds flow-audit named there, with what it asks (flow-audit reachable)', async () => {
  const dir = await h.newProject('flow-audit-reachable');
  const text = readFileSync(join(dir, INSTALLED_SKILL), 'utf-8');

  // Control: this is the real installed skill, so a link it already had is still there. If the read were of
  // something else (an empty file, a different skill) this fails before the arm below can pass by accident.
  expect(text, 'control: the installed retrospective skill still names its own standard').toContain('retrospective-standards.md');

  // The arm: the skill names flow-audit's file and says what to ask.
  expect(text).toContain('flow-audit.md');
  expect(text).toContain('seven questions');
  expect(text).toContain('exit step');
  expect(text).toContain('time limit');
});

it('the orphan matrix, run as CI runs it, no longer counts flow-audit as an orphan, and still counts a known orphan as one (flow-audit reachable)', () => {
  const run = spawnSync('node', [join(REAL_CLI_DIR, 'scripts', 'check-standards-orphan-matrix.mjs'), '--json'], {
    cwd: REAL_CLI_DIR,
    encoding: 'utf-8',
    timeout: 120_000
  });
  expect(run.status, `${run.stdout}${run.stderr}`.slice(-600)).toBe(0);
  const matrix = JSON.parse(run.stdout);
  const row = (id) => matrix.rows.find((r) => r.id === id);

  // Control: the same output still reports a standard nothing reaches as an orphan, so "not an orphan" is a finding.
  expect(row('governance-layer'), 'control: a known orphan is still reported as one').toMatchObject({ orphan: true });

  expect(row('flow-audit'), 'flow-audit has a row').toBeDefined();
  expect(row('flow-audit')).toMatchObject({ orphan: false, hasSkill: true, calledByHookCiSkill: true });
  // And it is not parked on the allowlist: nothing in the verdict lists it.
  expect(matrix.verdict.orphans).not.toContain('flow-audit');
});
