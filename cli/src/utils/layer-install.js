/**
 * Setting up the layers of checks: `uds init` (every new project, unless `--no-layer <n>`) and `uds update --layers`.
 *
 * Only layer 2 has something to set up. A project that has its own tool keeps it: with ESLint or Ruff UDS only turns its
 * check on, with another one it does nothing. Otherwise a Node project gets `eslint.config.mjs` and the package `eslint`,
 * and a Python project gets `ruff.toml` when Ruff is there; UDS does not choose how Ruff is installed.
 *
 * When the package cannot be added everything is put back, the reason is printed, and the rest of the install goes on.
 */
import { spawnSync } from 'child_process';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import chalk from 'chalk';
import { t, fill } from '../i18n/messages.js';
import { RECORD_KINDS, recordFile } from '../core/install-records.js';
import { layerChoices, recordLayerChoices } from './layer-choice.js';
import { takeInventory } from './layer-inventory.js';
import { findEslint, findRuff, recordLayerTwo } from './layer-two.js';

export const ESLINT_CONFIG = 'eslint.config.mjs';
export const RUFF_CONFIG = 'ruff.toml';
const TIMEOUT_MS = 300000;
const PYTHON_PROJECT = /^(pyproject\.toml|setup\.(py|cfg)|Pipfile|requirements[\w.-]*\.txt)$/;
const NODE_TOOLS = ['ESLint', 'Biome', 'oxlint', 'TypeScript (tsc)'];
const PYTHON_TOOLS = ['Ruff', 'Flake8', 'Pylint', 'mypy', 'Pyright'];

/** The rules UDS turns on, each with its options. Every one has a sentence on how to fix it (`layerTwo.fixes`). */
export const ESLINT_RULES = {
  'no-cond-assign': 'error',
  'no-const-assign': 'error',
  'no-constant-condition': 'error',
  'no-dupe-else-if': 'error',
  'no-dupe-keys': 'error',
  'no-empty': ['error', { allowEmptyCatch: true }],
  'no-fallthrough': 'error',
  'no-redeclare': 'error',
  'no-self-assign': 'error',
  'no-unreachable': 'error',
  'no-unsafe-finally': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
  'use-isnan': 'error',
  'valid-typeof': 'error'
};
export const RUFF_RULES = ['E711', 'E712', 'E722', 'E741', 'F401', 'F541', 'F632', 'F811', 'F821', 'F841'];

const eslintConfig = () => `// Written by UDS for \`uds check\`. It is yours to change: UDS does not overwrite it.
export default [
  { ignores: ['**/dist/**', '**/build/**', '**/coverage/**', '**/vendor/**', '**/*.min.js', '.standards/**', 'scripts/hooks/**'] },
  {
    files: ['**/*.{js,mjs,cjs,jsx}'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
${Object.entries(ESLINT_RULES).map(([rule, value]) => `      '${rule}': ${JSON.stringify(value).replace(/"(\w+)":/g, ' $1: ').replace(/"/g, '\'').replace(/,(?=\S)/g, ', ').replace(/(\S)\}/g, '$1 }')}`).join(',\n')}
    }
  }
];
`;

const ruffConfig = () => `# Written by UDS for \`uds check\`. It is yours to change: UDS does not overwrite it.
[lint]
select = [${RUFF_RULES.map((r) => `"${r}"`).join(', ')}]
`;

const LOCKS = { 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun', 'package-lock.json': 'npm', 'npm-shrinkwrap.json': 'npm' };
const ADD = {
  npm: ['install', '--save-dev'],
  pnpm: ['add', '--save-dev', '--ignore-workspace-root-check'],
  yarn: ['add', '--dev', '--ignore-workspace-root-check'],
  'yarn-berry': ['add', '--dev'],
  bun: ['add', '--dev']
};

const read = (file) => { try { return readFileSync(file, 'utf-8'); } catch { return ''; } };
const readJson = (file) => { try { return JSON.parse(read(file)) || {}; } catch { return {}; } };

/** The project folder and those above it, up to the repository: a workspace keeps its lock file at the top. */
function upwards(projectPath) {
  const dirs = [];
  for (let dir = projectPath; ; dir = dirname(dir)) {
    dirs.push(dir);
    if (existsSync(join(dir, '.git'))) return dirs;
    if (dir === dirname(dir)) return [projectPath];
  }
}

/** @returns {{name: string, pnp: boolean}} the package manager this project uses; npm when nothing says */
export function packageManager(projectPath) {
  const dirs = upwards(projectPath);
  let name = null;
  let version = null;
  for (const dir of dirs) {
    const declared = /^(npm|pnpm|yarn|bun)@(\d+)/.exec(readJson(join(dir, 'package.json')).packageManager || '');
    if (declared) { name = declared[1]; version = Number(declared[2]); break; }
    const lock = Object.keys(LOCKS).find((f) => existsSync(join(dir, f)));
    if (lock) { name = LOCKS[lock]; break; }
  }
  if (name !== 'yarn') return { name: name || 'npm', pnp: false };
  const settings = dirs.map((dir) => read(join(dir, '.yarnrc.yml'))).find(Boolean) || '';
  const berry = version ? version >= 2 : settings !== '' || dirs.some((dir) => /^__metadata:/m.test(read(join(dir, 'yarn.lock'))));
  return berry ? { name: 'yarn-berry', pnp: !/^nodeLinker:\s*["']?(node-modules|pnpm)\b/m.test(settings) } : { name, pnp: false };
}

const program = (manager) => (manager === 'yarn-berry' ? 'yarn' : manager);

/**
 * What would be done for layer 2; reads only.
 * @returns {{off: boolean, node: string|null, python: string|null, own: string[], manager: object|null, does: boolean}}
 *   node, python: 'use' (their own ESLint or Ruff), 'install', 'other' (another tool, left alone), 'pnp', 'no-ruff', or null
 */
export function planLayerTwo(projectPath) {
  const plan = { off: layerChoices(projectPath)[2] === false, node: null, python: null, own: [], manager: null, does: false };
  let files;
  try { files = readdirSync(projectPath); } catch { return plan; }
  const found = takeInventory(projectPath).layers[1].tools.filter((x) => x.foundIn).map((x) => x.name);
  const decide = (tools, ours) => {
    const own = tools.filter((x) => found.includes(x));
    plan.own.push(...own);
    return own.includes(ours) ? 'use' : own.length > 0 ? 'other' : null;
  };
  plan.node = decide(NODE_TOOLS, 'ESLint');
  if (!plan.node && files.includes('package.json')) {
    plan.manager = packageManager(projectPath);
    plan.node = plan.manager.pnp ? 'pnp' : 'install';
  }
  plan.python = decide(PYTHON_TOOLS, 'Ruff') || (files.some((f) => PYTHON_PROJECT.test(f)) ? (findRuff(projectPath) ? 'install' : 'no-ruff') : null);
  plan.does = !plan.off && [plan.node, plan.python].some((x) => x === 'use' || x === 'install');
  return plan;
}

const command = (manager) => [program(manager.name), ...ADD[manager.name], 'eslint'].join(' ');

/** Say what will be written and added, before anything is. */
export function printLayerPlan(plan, { skipped = [], log = console.log } = {}) {
  const m = t().commands.layerInstall;
  log(chalk.cyan(m.title));
  if (plan.off || skipped.includes(2)) log(chalk.gray(`  2: ${m.skipped}`));
  else {
    if (plan.node === 'use' || plan.python === 'use') log(chalk.gray(`  2: ${fill(m.willUse, { tools: plan.own.filter((x) => x === 'ESLint' || x === 'Ruff').join(', ') })}`));
    if (plan.node === 'install') log(chalk.gray(`  2: ${fill(m.willAddEslint, { file: ESLINT_CONFIG, command: command(plan.manager) })}`));
    if (plan.python === 'install') log(chalk.gray(`  2: ${fill(m.willAddRuff, { file: RUFF_CONFIG })}`));
    const others = plan.own.filter((x) => x !== 'ESLint' && x !== 'Ruff');
    if ((plan.node === 'other' || plan.python === 'other') && others.length > 0) log(chalk.gray(`  2: ${fill(m.keepsOther, { tools: others.join(', ') })}`));
    if (plan.node === 'pnp') log(chalk.yellow(`  2: ${m.pnp}`));
    if (plan.python === 'no-ruff') log(chalk.yellow(`  2: ${m.noRuff}`));
    if (!plan.node && !plan.python) log(chalk.gray(`  2: ${m.noLanguage}`));
  }
  const rest = [1, 3, 5].filter((n) => !skipped.includes(n));
  if (rest.length > 0) log(chalk.gray(`  ${rest.join(', ')}: ${m.notOffered}`));
  if (plan.does && !skipped.includes(2)) log(chalk.gray(`  ${m.howToSkip}`));
  log();
}

/** Add the package; on any failure put back what the package manager may have changed, and throw. */
function addEslint(projectPath, manager) {
  const kept = new Map();
  for (const file of [join(projectPath, 'package.json'), ...upwards(projectPath).flatMap((dir) => Object.keys(LOCKS).map((f) => join(dir, f)))]) {
    kept.set(file, existsSync(file) ? readFileSync(file) : null);
  }
  const options = {
    cwd: projectPath, encoding: 'utf-8', timeout: TIMEOUT_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true,
    env: { npm_config_fetch_retries: '1', npm_config_fetch_retry_mintimeout: '1000', ...process.env }
  };
  // On Windows npm is a .cmd file, which only a shell starts. One string of constant words: Node 24 warns about a list there.
  const r = process.platform === 'win32'
    ? spawnSync(command(manager), { ...options, shell: true })
    : spawnSync(program(manager.name), [...ADD[manager.name], 'eslint'], options);
  if (r.status === 0 && findEslint(projectPath)) return;
  for (const [file, content] of kept) {
    if (content === null) rmSync(file, { force: true });
    else if (!readFileSync(file).equals(content)) writeFileSync(file, content);
  }
  const lines = `${r.stderr || ''}\n${r.stdout || ''}`.split('\n').map((l) => l.trim());
  throw new Error(r.error?.message || lines.find((l) => /^(npm (error|ERR!)|error|ERR_)/i.test(l)) || lines.find(Boolean) || `exit ${r.status}`);
}

/**
 * Do what the plan says and turn the check on. Never throws for a tool: a failure is printed and nothing half done is left.
 * @param {string} projectPath
 * @param {ReturnType<typeof planLayerTwo>} plan
 * @param {{files: object, createdDirs: string[], packages?: string[]}} recorder - what UDS wrote, for `uds uninstall`
 * @returns {boolean} whether the check is on
 */
export function installLayerTwo(projectPath, plan, recorder, { log = console.log } = {}) {
  const m = t().commands.layerInstall;
  let on = plan.node === 'use' || plan.python === 'use';
  const write = (rel, content) => { writeFileSync(join(projectPath, rel), content, { flag: 'wx' }); recordFile(recorder, projectPath, rel, RECORD_KINDS.LAYER_CONFIG); };
  if (plan.node === 'install') {
    log(chalk.cyan(`  ${fill(m.adding, { command: command(plan.manager) })}`));
    try {
      addEslint(projectPath, plan.manager);
      write(ESLINT_CONFIG, eslintConfig());
      recorder.packages = [...(recorder.packages || []), 'eslint'];
      log(chalk.green(`  ✓ ${fill(m.added, { file: ESLINT_CONFIG })}`));
      on = true;
    } catch (error) {
      log(chalk.yellow(`  ⚠ ${fill(m.failed, { tool: 'ESLint', why: error.message })}`));
      log(chalk.gray(`    ${m.tryAgain}`));
    }
  }
  if (plan.python === 'install') {
    try {
      write(RUFF_CONFIG, ruffConfig());
      log(chalk.green(`  ✓ ${RUFF_CONFIG}`));
      on = true;
    } catch (error) {
      log(chalk.yellow(`  ⚠ ${fill(m.failed, { tool: 'Ruff', why: error.message })}`));
    }
  }
  if (plan.node === 'pnp') log(chalk.yellow(`  ⚠ ${fill(m.failed, { tool: 'ESLint', why: m.pnp })}`));
  if (plan.python === 'no-ruff') log(chalk.yellow(`  ⚠ ${fill(m.failed, { tool: 'Ruff', why: m.noRuff })}`));
  if (!on) return false;
  recordLayerChoices(projectPath, { 2: true });
  log(chalk.green(`  ✓ ${t().commands.layerTwo.turnedOn}`));
  recordLayerTwo(projectPath);
  return true;
}

/** `--no-layer <n>`, given once or more: the numbers, or null when one is not a layer. */
export function parseSkippedLayers(values) {
  const numbers = [].concat(values || []).flatMap((v) => String(v).split(','));
  return numbers.every((n) => /^[1-5]$/.test(n)) ? [...new Set(numbers.map(Number))] : null;
}
