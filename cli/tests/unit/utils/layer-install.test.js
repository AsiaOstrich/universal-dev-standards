/** What UDS turns on has a sentence for every rule, and which package manager is used. */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { ESLINT_RULES, RUFF_RULES, packageManager, parseSkippedLayers, planLayerTwo } from '../../../src/utils/layer-install.js';
import { t } from '../../../src/i18n/messages.js';

let dir = null;
afterEach(() => { if (dir) rmSync(dir, { recursive: true, force: true }); dir = null; });
function folder(files) {
  dir = mkdtempSync(join(tmpdir(), 'uds-layer-install-'));
  mkdirSync(join(dir, '.git'));
  mkdirSync(join(dir, 'packages', 'a'), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

it('should_have_a_sentence_on_how_to_fix_it_for_every_rule_uds_turns_on', () => {
  const { fixes } = t().commands.layerTwo;
  expect([...Object.keys(ESLINT_RULES), ...RUFF_RULES].filter((rule) => !fixes[rule])).toEqual([]);
});

describe('packageManager', () => {
  it.each([
    [{}, 'npm', false],
    [{ 'package-lock.json': '' }, 'npm', false],
    [{ 'pnpm-lock.yaml': '' }, 'pnpm', false],
    [{ 'bun.lock': '' }, 'bun', false],
    [{ 'yarn.lock': '# yarn lockfile v1\n' }, 'yarn', false],
    [{ 'yarn.lock': '__metadata:\n  version: 8\n' }, 'yarn-berry', true],
    [{ 'yarn.lock': '', '.yarnrc.yml': 'nodeLinker: node-modules\n' }, 'yarn-berry', false],
    [{ 'package.json': '{"packageManager":"yarn@4.5.0"}' }, 'yarn-berry', true],
    [{ 'package.json': '{"packageManager":"pnpm@10.1.0"}', 'package-lock.json': '' }, 'pnpm', false]
  ])('should_read_%j_as_%s', (files, name, pnp) => {
    const root = folder(files);
    expect(packageManager(root)).toEqual({ name, pnp });
    expect(packageManager(join(root, 'packages', 'a')), 'a package of a workspace uses the one at the top').toEqual({ name, pnp });
  });
});

describe('planLayerTwo', () => {
  it.each([
    [{ 'package.json': '{}' }, 'install', true],
    [{ 'package.json': '{"devDependencies":{"eslint":"9"}}' }, 'use', true],
    [{ 'package.json': '{"devDependencies":{"@biomejs/biome":"2"}}' }, 'other', false],
    [{ 'package.json': '{"packageManager":"yarn@4.5.0"}' }, 'pnp', false],
    [{ 'go.mod': 'module x\n' }, null, false]
  ])('should_plan_for_%j', (files, node, does) => {
    expect(planLayerTwo(folder(files))).toMatchObject({ node, does });
  });
});

it('should_accept_only_numbers_of_layers', () => {
  expect(parseSkippedLayers(['2', '5', '2'])).toEqual([2, 5]);
  expect(parseSkippedLayers(undefined)).toEqual([]);
  expect(parseSkippedLayers(['6'])).toBe(null);
});
