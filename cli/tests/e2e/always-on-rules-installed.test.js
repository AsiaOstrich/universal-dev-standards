/**
 * E2E: a project that installs UDS finds the rules for every session in the file its AI tool loads in every session.
 * Entry: the real `uds init` and `uds update`; read back: the CLAUDE.md in the project.
 * AGENTS.md also says which of them to read before the first answer; CLAUDE.md does not.
 * Wires that make those tests red when cut (both in integration-generator.js): // wire:first-step-tool-block and
 * // wire:first-step-summary-block
 * The "old" CLI is the same CLI with the table keyed by filename again, as it shipped up to 7.2.0.
 */
import { it, expect, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';

const GENERATOR = 'src/utils/integration-generator.js';
const LOST_IN_7_2 = ['anti-hallucination', 'checkin-standards', 'ai-response-navigation'];

const source = readFileSync(join(REAL_CLI_DIR, GENERATOR), 'utf8');
const oldSource = LOST_IN_7_2.reduce((text, id) => text.replace(`  '${id}': { task:`, `  '${id}.md': { task:`), source)
  .replace('function hasFirstStep(installedStandards) {', 'function hasFirstStep(installedStandards) { return false;');

const registry = JSON.parse(readFileSync(join(REAL_CLI_DIR, 'standards-registry.json'), 'utf8'));
registry.repositories.standards.version = '7.1.0'; // `uds update` does nothing when the project is on the same version
registry.version = '7.1.0';

const current = createHarness('always-on');
const old = createHarness('always-on-old', {
  overrides: { [GENERATOR]: oldSource, 'standards-registry.json': JSON.stringify(registry, null, 2) }
});

afterAll(() => { current.cleanup(); old.cleanup(); });

/** A project that uses Claude Code: `uds init --yes` writes CLAUDE.md only when it finds the tool. */
function claudeProject(cli, name) {
  const dir = cli.makeDir(name);
  mkdirSync(join(dir, '.claude'));
  return dir;
}

/** Files the "MUST follow" table of the instruction file points at (none when there is no table). */
function mustFiles(project, file = 'CLAUDE.md') {
  const text = readFileSync(join(project, file), 'utf8');
  const start = text.indexOf('**MUST follow**');
  if (start === -1) return [];
  const table = text.slice(start).split('\n\n')[0];
  return [...table.matchAll(/\]\((\.standards\/[^)]+)\)/g)].map((m) => m[1]);
}

it('uds init writes every rule for every session into CLAUDE.md, and each link opens', async () => {
  const project = claudeProject(current, 'project');
  const run = await current.runCli(['init', '--yes', '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  const files = mustFiles(project);
  for (const id of [...LOST_IN_7_2, 'commit-message', 'project-context-memory']) {
    expect(files).toContain(`.standards/${id}.ai.yaml`);
  }
  expect(files.filter((f) => !existsSync(join(project, f)))).toEqual([]);
}, 120000);

it.each(['index', 'minimal'])('uds init --content-mode %s has the same rules', async (mode) => {
  const project = claudeProject(current, mode);
  const run = await current.runCli(['init', '--yes', '--content-mode', mode, '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  for (const id of LOST_IN_7_2) expect(mustFiles(project)).toContain(`.standards/${id}.ai.yaml`);
}, 120000);

it('a project where uds init finds no AI tool gets them in AGENTS.md', async () => {
  const project = current.makeDir('agents-md');
  const run = await current.runCli(['init', '--yes', '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  expect(existsSync(join(project, 'CLAUDE.md'))).toBe(false);
  for (const id of LOST_IN_7_2) expect(mustFiles(project, 'AGENTS.md')).toContain(`.standards/${id}.ai.yaml`);
}, 120000);

it('uds init --format human links the human files for the same rules', async () => {
  const project = claudeProject(current, 'human');
  const run = await current.runCli(['init', '--yes', '--format', 'human', '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  const files = mustFiles(project);
  for (const name of ['commit-message-guide', 'project-context-memory', 'anti-hallucination', 'ai-response-navigation']) {
    expect(files).toContain(`.standards/${name}.md`);
  }
  expect(files.filter((f) => !existsSync(join(project, f)))).toEqual([]);
}, 120000);

/** Change the project's manifest the way an older `uds` would have left it. */
function editManifest(dir, change) {
  const path = join(dir, '.standards', 'manifest.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  change(manifest);
  writeFileSync(path, JSON.stringify(manifest, null, 2));
}

it.each([
  ['uds check --restore', ['check', '--restore', '--offline'], (dir) => {
    editManifest(dir, (m) => { for (const c of Object.values(m.integrationConfigs)) delete c.installedStandards; });
    rmSync(join(dir, 'CLAUDE.md'));
  }],
  ['uds update', ['update', '--yes', '--offline'], (dir) => {
    editManifest(dir, (m) => { m.upstream.version = '7.1.0'; });
  }]
])('%s keeps the human links in a human project', async (_name, args, damage) => {
  const project = claudeProject(current, 'human-again');
  const init = await current.runCli(['init', '--yes', '--format', 'human', '--skills-location', 'none'], project);
  expect(init.code, init.stdout + init.stderr).toBe(0);
  damage(project);
  const run = await current.runCli(args, project);
  for (const file of ['CLAUDE.md', 'AGENTS.md']) {
    expect(mustFiles(project, file), file + run.stdout + run.stderr).toContain('.standards/commit-message-guide.md');
  }
  const files = [...mustFiles(project), ...mustFiles(project, 'AGENTS.md')];
  expect(files.filter((f) => !existsSync(join(project, f)))).toEqual([]);
}, 120000);

it('uds update brings the lost rules to a project installed before, and running it again changes nothing', async () => {
  expect(oldSource).not.toBe(source);
  const project = claudeProject(old, 'upgrade');
  const init = await old.runCli(['init', '--yes', '--skills-location', 'none'], project);
  expect(init.code, init.stdout + init.stderr).toBe(0);
  const before = mustFiles(project);
  for (const id of LOST_IN_7_2) expect(before).not.toContain(`.standards/${id}.ai.yaml`);

  const update = await current.runCli(['update', '--yes', '--offline'], project);
  expect(update.code, update.stdout + update.stderr).toBe(0);
  const after = mustFiles(project);
  for (const id of LOST_IN_7_2) expect(after, update.stdout).toContain(`.standards/${id}.ai.yaml`);

  const text = readFileSync(join(project, 'CLAUDE.md'), 'utf8');
  await current.runCli(['update', '--yes', '--offline'], project);
  await current.runCli(['update', '--apply', '--yes', '--offline'], project);
  expect(readFileSync(join(project, 'CLAUDE.md'), 'utf8')).toBe(text);
}, 180000);

const FIRST_STEP = {
  en: '**Your first step in every session, before your first answer, also when the user only asks a question:**',
  'zh-tw': '**每個工作階段的第一步，在第一次回答之前完成，使用者只是問問題時也一樣：**',
  'zh-cn': '**每个会话的第一步，在第一次回答之前完成，用户只是问问题时也一样：**'
};
const readProject = (dir, file) => readFileSync(join(dir, file), 'utf8');

it.each([
  ['a project that uses Codex', 'en', true],
  ['a project that uses Codex', 'zh-tw', true],
  ['a project that uses Codex', 'zh-cn', true],
  ['a project where uds init finds no AI tool', 'en', false],
  ['a project where uds init finds no AI tool', 'zh-tw', false]
])('AGENTS.md of %s (%s) says what to read before the first answer', async (_name, locale, codex) => {
  const project = current.makeDir(`first-step-${locale}-${codex}`);
  if (codex) writeFileSync(join(project, 'AGENTS.md'), '# Ours\n');
  const run = await current.runCli(['--ui-lang', locale, 'init', '--yes', '--locale', locale, '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  const text = readProject(project, 'AGENTS.md');
  expect(text.split(FIRST_STEP[locale])).toHaveLength(2);
  // The step points at rows of the table by their "When", so the rows have to be there under those words.
  for (const when of ['Every response', 'Always', 'Session start']) {
    expect(text.slice(text.indexOf(FIRST_STEP[locale])).split('\n').find((l) => l.startsWith('>') && l.includes(when)), when).toBeDefined();
    expect(text).toContain(`.ai.yaml) | ${when} |`);
  }
}, 120000);

it('CLAUDE.md does not get that step', async () => {
  const project = claudeProject(current, 'first-step-claude');
  const run = await current.runCli(['init', '--yes', '--skills-location', 'none'], project);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  expect(readProject(project, 'CLAUDE.md')).not.toContain('Your first step in every session');
  expect(readProject(project, 'AGENTS.md')).toContain(FIRST_STEP.en);
}, 120000);

it('uds update brings the step to a Codex project installed before, keeps its own text, and running it again changes nothing', async () => {
  const project = old.makeDir('first-step-upgrade');
  writeFileSync(join(project, 'AGENTS.md'), '# Ours\n\nKeep this line.\n');
  const init = await old.runCli(['init', '--yes', '--skills-location', 'none'], project);
  expect(init.code, init.stdout + init.stderr).toBe(0);
  expect(readProject(project, 'AGENTS.md')).toContain('open the relevant file under');
  expect(readProject(project, 'AGENTS.md')).not.toContain(FIRST_STEP.en);

  const update = await current.runCli(['update', '--yes', '--offline'], project);
  expect(update.code, update.stdout + update.stderr).toBe(0);
  const text = readProject(project, 'AGENTS.md');
  expect(text).toContain(FIRST_STEP.en);
  expect(text).toContain('Keep this line.');
  await current.runCli(['update', '--yes', '--offline'], project);
  await current.runCli(['update', '--apply', '--yes', '--offline'], project);
  expect(readProject(project, 'AGENTS.md')).toBe(text);
}, 180000);
