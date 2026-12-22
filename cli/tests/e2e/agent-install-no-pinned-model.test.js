/**
 * E2E: agents installed by `uds agent install` do not pin a model ID (dev-platform board #714).
 *
 * All five agents shipped `model: claude-sonnet-4-20250514`. That model was retired on 2026-06-15, so Claude Code answered
 * every call to an installed agent with "model_not_found" (HTTP 404). Without a `model` line the agent runs on the
 * model of the conversation. An alias (`sonnet`, `opus`, ...) is allowed because it follows model upgrades; a full ID is not.
 *
 * Red when cut: put `model: claude-sonnet-4-20250514` back in any file under skills/agents/.
 */

import { it, expect, afterAll } from 'vitest';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import * as yaml from 'js-yaml';
import { createHarness, REAL_REPO } from '../utils/staged-cli-harness.js';

const h = createHarness('agent-no-pinned-model');
afterAll(() => h.cleanup());

const ALLOWED = [undefined, 'inherit', 'sonnet', 'opus', 'haiku', 'fable'];
const agentFiles = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md');
const modelOf = (file) => yaml.load(readFileSync(file, 'utf-8').match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]).model;

it('uds agent install writes agents that name no concrete model ID', async () => {
  const dir = h.makeDir('agent');
  const run = await h.runCli(['agent', 'install', 'all', '-t', 'claude-code', '-y'], dir);
  expect(run.code, run.stderr).toBe(0);

  const installed = join(dir, '.claude', 'agents');
  const files = agentFiles(installed);
  expect(files.sort()).toEqual(agentFiles(join(REAL_REPO, 'skills', 'agents')).sort());
  expect(files.length).toBeGreaterThanOrEqual(5);
  for (const f of files) expect(ALLOWED, `${f} pins a model`).toContain(modelOf(join(installed, f)));
});

it.each(['zh-TW', 'zh-CN'])('the %s translations of the agents name no concrete model ID', (locale) => {
  const dir = join(REAL_REPO, 'locales', locale, 'skills', 'agents');
  const files = agentFiles(dir);
  expect(files.length).toBeGreaterThanOrEqual(5);
  for (const f of files) expect(ALLOWED, `${locale}/${f} pins a model`).toContain(modelOf(join(dir, f)));
});
