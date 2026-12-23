/**
 * The model-pin freshness check reads agent definitions, not only YAML.
 *
 * The entry is the script as `npm run check:model-pins` runs it, pointed at a fixture tree with
 * `--root`. It needs the repo-root packages (tsx, js-yaml); without them the tests are skipped and say so.
 *
 * Red when cut: remove the line marked `wire:pin-check-reads-agent-definitions` in
 * scripts/check-model-pin-freshness.ts.
 */
import { it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';

const REPO = resolve(import.meta.dirname, '../../../..');
const TSX = join(REPO, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const roots = [];
afterAll(() => { for (const r of roots) rmSync(r, { recursive: true, force: true }); });

function tree(files) {
  const root = mkdtempSync(join(tmpdir(), 'uds-model-pins-'));
  roots.push(root);
  // The check refuses a tree with no YAML at all (exit 2): that would be a broken scan, not a clean one.
  for (const [rel, text] of Object.entries({ 'core/x.yaml': 'id: x\n', ...files })) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

function check(root) {
  const r = spawnSync(process.execPath, [TSX, join(REPO, 'scripts', 'check-model-pin-freshness.ts'), '--root', root], {
    cwd: REPO, encoding: 'utf8', timeout: 60000
  });
  return { code: r.status, out: `${r.stdout}\n${r.stderr}`.replace(/\x1B\[[0-9;]*m/g, '') };
}

const agent = (model) => `---\nname: a\ndescription: a\nmodel: ${model}\n---\n\nbody\n`;

it('check:model-pins warns about an agent definition that pins a concrete model, and not about an alias', (ctx) => {
  if (!existsSync(TSX)) ctx.skip(`root dependencies (tsx) are not installed at ${TSX}; run \`npm ci\` in the repo root`);
  const root = tree({
    'skills/agents/pinned.md': agent('claude-sonnet-4-20250514'),
    'skills/agents/aliased.md': agent('sonnet')
  });
  const run = check(root);
  expect(run.code, run.out).toBe(0); // advisory: warnings never block
  expect(run.out).toContain('Read 2 agent definition(s)');
  expect(run.out).toContain('[WARN] Agent definition pins a concrete model');
  expect(run.out).toContain(join('skills', 'agents', 'pinned.md'));
  expect(run.out).toContain('model: claude-sonnet-4-20250514');
  expect(run.out).not.toContain('aliased.md');
});

it('check:model-pins accepts a dated concrete model in a host-layer agent, and warns once the date is old', (ctx) => {
  if (!existsSync(TSX)) ctx.skip(`root dependencies (tsx) are not installed at ${TSX}; run \`npm ci\` in the repo root`);
  const dated = (pinDate) => `---\nname: a\ndescription: a\nmodel: claude-opus-5-6\npin_date: "${pinDate}"\n---\n`;
  // Fixed dates far on either side of any day this runs: 2000-01-01 is always old, 2999-01-01 never is.
  const fresh = check(tree({ 'integrations/h/.claude/agents/a.md': dated('2999-01-01') }));
  expect(fresh.code, fresh.out).toBe(0);
  expect(fresh.out).toContain('Read 1 agent definition(s)');
  expect(fresh.out).not.toContain('[WARN]');

  const old = check(tree({ 'integrations/h/.claude/agents/a.md': dated('2000-01-01') }));
  expect(old.code, old.out).toBe(0);
  expect(old.out).toContain('[WARN] Registry entries older than');
  expect(old.out).toContain('pin_date: 2000-01-01');
});
