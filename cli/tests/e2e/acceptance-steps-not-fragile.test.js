/**
 * E2E: an acceptance step must not fail after a release when the product is right.
 *
 * 7.3.0-beta.1 went out with six such steps: five named the version of a standard that had since been edited, and one reused the
 * session_id of the step before it, so the hook's once-per-session cooldown gave it no answer. Nothing had run the whole list
 * on the package before it was published.
 *
 * Wire that makes these red when cut (one line of source):
 *   scripts/beta-acceptance/check-steps.mjs   const fragile = fragileSteps(doc);
 */

import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { load } from 'js-yaml';
import { resolveNpm } from '../../../scripts/beta-acceptance/lib/install.mjs';
import { ACCEPT_DIR, REPO, buildChangelog, copyProgram, scratch, weaken, withEnv } from '../utils/xspec-469.js';

const tmp = scratch('uds-fragile-steps-');
afterAll(() => tmp.cleanup());

const CHANGELOG = tmp.next('CHANGELOG.md');
writeFileSync(CHANGELOG, buildChangelog({ released: { Added: ['**The first release of a thing.** It is long enough to be an entry.'] } }));

const check = (steps, script = join(ACCEPT_DIR, 'check-steps.mjs')) => {
  const file = tmp.next('steps.json');
  writeFileSync(file, JSON.stringify({ schema: 1, steps }));
  const r = spawnSync(process.execPath, [script, '--changelog', CHANGELOG, '--steps', file], { encoding: 'utf-8', timeout: 60000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const base = (id, extra) => ({ id, title: id, titleZh: id, platform: 'all', smoke: true, changelog: [], ...extra });
const reads = (id, path, contains) => base(id, { inspect: true, expect: { files: [{ path, contains }] } });
const hook = (id, workspace, session) => base(id, { workspace, run: ['{node}', 'hook.mjs'], stdin: JSON.stringify({ session_id: session }), expect: { contains: ['block'] } });

it('should_name_the_step_when_it_pins_the_version_of_a_shipped_standard', () => {
  for (const path of ['.standards/code-review.ai.yaml', '{shipped}/ai/standards/testing.ai.yaml', '{shipped}/ai/options/testing/e2e-testing.ai.yaml']) {
    const r = check([reads('pinned', path, ['version: "2.4.0"', 'id: a-rule'])]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain('FAIL step that breaks without a product defect: pinned');
  }
  // the rule itself, and a version that is the subject of the step in another kind of file, are both fine
  const ok = check([reads('rule', '.standards/code-review.ai.yaml', ['id: a-rule']), reads('other', '.ai-context.yaml', ['version: 1.0.0'])]);
  expect(ok.code, ok.out).toBe(0);
});

it('should_name_the_later_step_when_two_steps_share_a_session_in_one_workspace', () => {
  const r = check([hook('first', 'w', 'b4'), hook('second', 'w', 'b4')]);
  expect(r.code, r.out).toBe(1);
  expect(r.out).toContain('second: uses session_id "b4"');
  const ok = check([hook('first', 'w', 'b4'), hook('second', 'w', 'b6'), hook('third', 'another', 'b4')]);
  expect(ok.code, ok.out).toBe(0);
});

it('should_miss_both_when_the_check_is_cut_off', () => {
  const dir = copyProgram(tmp.next('cut'));
  weaken(join(dir, 'check-steps.mjs'), 'const fragile = fragileSteps(doc);', 'const fragile = [];');
  const r = check([reads('pinned', '.standards/code-review.ai.yaml', ['version: "2.4.0"', 'id: a-rule']), hook('a', 'w', 'b4'), hook('b', 'w', 'b4')], join(dir, 'check-steps.mjs'));
  expect(r.code, r.out).toBe(0);
});

it('should_run_every_acceptance_step_on_the_packed_cli_before_merging', () => {
  const ci = load(readFileSync(join(REPO, '.github', 'workflows', 'ci.yml'), 'utf-8'));
  const job = ci.jobs['acceptance-packed'];
  expect(job.strategy.matrix.os).toEqual(['ubuntu-latest', 'macos-latest', 'windows-latest']);
  expect(job.if, 'nothing may skip it').toBeUndefined();
  const run = job.steps.map((s) => s.run || '').join('\n');
  expect(run).toContain('npm pack');
  expect(run).toContain('scripts/beta-acceptance/run.mjs --source');
  expect(run, 'a partial run is not an acceptance run').not.toContain('--only');
  expect(job.steps.some((s) => s['continue-on-error'])).toBe(false);
});

it('should_fill_the_same_npm_cache_that_the_acceptance_run_installs_from', () => {
  const steps = load(readFileSync(join(REPO, '.github', 'workflows', 'ci.yml'), 'utf-8')).jobs['acceptance-packed'].steps;
  const fill = steps.find((s) => /npm install --prefix/.test(s.run || ''));
  const run = steps.find((s) => /beta-acceptance\/run\.mjs/.test(s.run || ''));
  // a machine like the Windows runner: the global npmrc says where the cache is, and --prefix makes npm look for another one
  const globalrc = tmp.next('npmrc');
  writeFileSync(globalrc, `cache=${tmp.next('global-cache')}\n`);
  const npm = resolveNpm();
  const cacheOf = (step, global) => {
    const named = Object.fromEntries(Object.entries(step.env || {}).map(([k, v]) => [k, v.replace('${{ runner.temp }}', tmp.dir)]));
    const env = withEnv({ npm_config_globalconfig: global, npm_config_cache: undefined, ...named });
    const r = spawnSync(npm.file, [...npm.prefixArgs, 'config', 'get', 'cache'], { encoding: 'utf-8', shell: npm.shell, env });
    expect(r.status, r.stderr).toBe(0);
    return r.stdout.trim();
  };
  expect(cacheOf({}, globalrc), 'without a named cache the two differ').not.toBe(cacheOf({}, tmp.next('no-npmrc')));
  expect(cacheOf(fill, tmp.next('no-npmrc'))).toBe(cacheOf(run, globalrc));
});
