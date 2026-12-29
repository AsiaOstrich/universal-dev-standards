/**
 * `uds check --layers`: which of the seven layers of checks a project has, and whether anything runs them.
 *
 * Read only, and nothing of the project is started. Five answers per layer:
 *   running     a tool of the layer is called before a commit or in CI
 *   idle        a tool is installed, and nothing calls it
 *   missing     no tool found
 *   cancelled   the user turned this layer off (`uds config set layers.<n> off`)
 *   cannot-tell what runs is decided somewhere this program cannot read; the reasons say where
 * The tools it knows are those of Node and Python projects.
 */

import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { readCallers } from './check-callers.js';

const SKIP = new Set(['node_modules', 'vendor', 'dist', 'build', 'venv', '__pycache__', 'coverage']);
const ESLINT_CONFIG = /^(eslint\.config\.(js|mjs|cjs|ts)|\.eslintrc(\.\w+)?)$/;
const PYTHON_FILES = /^(pyproject\.toml|setup\.(py|cfg)|Pipfile|tox\.ini|requirements[\w.-]*\.txt)$/;
const OTHER_LANGUAGES = { 'go.mod': 'Go', 'Cargo.toml': 'Rust', 'pom.xml': 'Java', 'build.gradle': 'Java', 'composer.json': 'PHP', Gemfile: 'Ruby' };

/** dep: package names; py: Python package names; config: file names; call: how it looks when it runs. `extra` tools are listed and do not decide the answer. */
const TOOLS = [
  { layer: 1, name: 'dependency-cruiser', dep: ['dependency-cruiser'], config: /^\.dependency-cruiser\./, call: /^(depcruise|dependency-cruiser)(\s|$)/ },
  { layer: 1, name: 'madge', dep: ['madge'], call: /^madge(\s|$)/ },
  { layer: 1, name: 'import-linter', py: ['import-linter'], config: /^\.importlinter$/, call: /^(lint-imports|import-linter)(\s|$)/ },
  { layer: 1, name: 'ESLint (size or import rules)', eslintRules: /max-lines|no-cycle|no-restricted-paths|boundaries\//, call: /^eslint(\s|$)/ },
  { layer: 2, name: 'ESLint', dep: ['eslint'], config: ESLINT_CONFIG, call: /^eslint(\s|$)/ },
  { layer: 2, name: 'Biome', dep: ['@biomejs/biome'], config: /^biome\.jsonc?$/, call: /^(@biomejs\/)?biome(@\S+)? (check|lint|ci)\b|^biome-(check|ci|lint)$/ },
  { layer: 2, name: 'oxlint', dep: ['oxlint'], config: /^\.oxlintrc\.json$/, call: /^oxlint(\s|$)/ },
  { layer: 2, name: 'TypeScript (tsc)', dep: ['typescript'], needs: 'tsconfig.json', call: /^(vue-)?tsc(\s|$)/ },
  { layer: 2, name: 'Ruff', py: ['ruff'], config: /^\.?ruff\.toml$/, call: /^ruff(@\S+)? (check|\.)|^uses (astral-sh|chartboost)\/ruff-action/ },
  { layer: 2, name: 'Flake8', py: ['flake8'], config: /^\.flake8$/, call: /^flake8(\s|$)/ },
  { layer: 2, name: 'Pylint', py: ['pylint'], config: /^\.?pylintrc$/, call: /^pylint(\s|$)/ },
  { layer: 2, name: 'mypy', py: ['mypy'], config: /^\.?mypy\.ini$/, call: /^mypy(\s|$)/ },
  { layer: 2, name: 'Pyright', dep: ['pyright'], py: ['pyright'], config: /^pyrightconfig\.json$/, call: /^(based)?pyright(\s|$)|^uses jakebailey\/pyright-action/ },
  { layer: 3, name: 'Vitest', dep: ['vitest'], config: /^vitest\.config\./, call: /^vitest(\s|$)/ },
  { layer: 3, name: 'Jest', dep: ['jest', 'react-scripts'], config: /^jest\.config\./, call: /^jest(\s|$)|^react-scripts test/ },
  { layer: 3, name: 'Mocha', dep: ['mocha'], config: /^\.mocharc\./, call: /^mocha(\s|$)/ },
  { layer: 3, name: 'AVA', dep: ['ava'], call: /^ava(\s|$)/ },
  { layer: 3, name: 'Playwright', dep: ['@playwright/test'], config: /^playwright\.config\./, call: /^playwright test/ },
  { layer: 3, name: 'Cypress', dep: ['cypress'], config: /^cypress\.config\./, call: /^cypress run|^uses cypress-io\/github-action/ },
  { layer: 3, name: 'node --test', call: /^node (.*\s)?--test\b/ },
  { layer: 3, name: 'pytest', py: ['pytest'], config: /^pytest\.ini$/, call: /^(pytest|py\.test)(\s|$)/ },
  { layer: 3, name: 'unittest', call: /^unittest(\s|$)/ },
  { layer: 3, name: 'fast-check (random input)', dep: ['fast-check'], extra: true },
  { layer: 3, name: 'Hypothesis (random input)', py: ['hypothesis'], extra: true },
  { layer: 3, name: 'Stryker (mutation)', dep: ['@stryker-mutator/core'], call: /^stryker run/, extra: true },
  { layer: 3, name: 'mutmut (mutation)', py: ['mutmut'], call: /^mutmut run/, extra: true },
  { layer: 4, name: 'TLA+', config: /\.tla$/, call: /^tlc2?(\s|$)/ },
  { layer: 4, name: 'Dafny', config: /\.dfy$/, call: /^dafny(\s|$)/ },
  { layer: 4, name: 'Lean', config: /\.lean$/, call: /^lake(\s|$)/ },
  { layer: 4, name: 'Alloy', config: /\.als$/, call: /^alloy(\s|$)/ },
  { layer: 5, name: 'feature flags', dep: ['@openfeature/server-sdk', '@openfeature/web-sdk', 'launchdarkly-node-server-sdk', '@launchdarkly/node-server-sdk', 'launchdarkly-js-client-sdk', 'unleash-client', 'flagsmith', '@growthbook/growthbook'], py: ['openfeature-sdk', 'launchdarkly-server-sdk', 'UnleashClient', 'flagsmith', 'growthbook'], extra: true }
];

/** The tools `uds check` runs itself when layer 2 is on (utils/layer-two.js). */
const UDS_RUNS = new Set(['ESLint', 'Ruff']);

const read = (file) => { try { return readFileSync(file, 'utf-8'); } catch { return ''; } };
const mentions = (text, name) => new RegExp(`(^|["'\\s\\[(,])${name}(?=[\\s"'\\[=<>~!;,)\\]]|$)|^\\[tool\\.${name}[.\\]]`, 'mi').test(text.replace(/^\s*#.*$/gm, ''));

/** The root and the folders up to two levels below it, with the files UDS looks at. */
function folders(root) {
  const found = [];
  const visit = (dir, depth) => {
    let entries;
    try { entries = readdirSync(join(root, dir), { withFileTypes: true }); } catch { return; }
    found.push({ dir, files: entries.filter((e) => e.isFile()).map((e) => e.name) });
    if (depth < 2) for (const e of entries) if (e.isDirectory() && !e.name.startsWith('.') && !SKIP.has(e.name)) visit(dir ? `${dir}/${e.name}` : e.name, depth + 1);
  };
  visit('', 0);
  return found;
}

/** The folders ESLint is set up in, without those below another one: ESLint covers them from there. */
export function eslintFolders(root) {
  const found = folders(root).filter(({ dir, files }) => files.some((f) => ESLINT_CONFIG.test(f))
    || (files.includes('package.json') && /"eslintConfig"\s*:/.test(read(join(root, dir, 'package.json'))))).map(({ dir }) => dir);
  return found.filter((dir) => !found.some((other) => other !== dir && (other === '' || dir.startsWith(`${other}/`))));
}

/** @param {Record<string, boolean>} choices  what `uds config set layers.<n>` recorded, `{ "2": true }` */
export function takeInventory(projectPath, choices = {}) {
  const dirs = folders(projectPath);
  const at = (dir, file) => (dir ? `${dir}/${file}` : file);
  const manifests = new Map();
  const python = [];
  const eslintConfigs = [];
  for (const { dir, files } of dirs) {
    if (files.includes('package.json')) { try { manifests.set(dir, JSON.parse(read(join(projectPath, dir, 'package.json'))) || {}); } catch { manifests.set(dir, {}); } }
    for (const f of files) {
      if (PYTHON_FILES.test(f)) python.push({ file: at(dir, f), text: read(join(projectPath, dir, f)) });
      if (ESLINT_CONFIG.test(f)) eslintConfigs.push({ file: at(dir, f), text: read(join(projectPath, dir, f)) });
    }
  }
  const others = [...new Set(dirs.flatMap(({ files }) => files.flatMap((f) => OTHER_LANGUAGES[f] || (/\.(csproj|sln)$/.test(f) ? 'C#' : []))))];
  const known = manifests.size > 0 || python.length > 0 || dirs.some(({ files }) => files.some((f) => /\.(py|js|mjs|cjs|ts|tsx|jsx)$/.test(f)));
  const callers = readCallers(projectPath, manifests);

  const declaredIn = (tool) => {
    for (const [dir, pkg] of manifests) {
      const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies };
      if ((tool.dep || []).some((d) => deps[d]) && (!tool.needs || dirs.find((x) => x.dir === dir).files.includes(tool.needs))) return at(dir, 'package.json');
    }
    if (tool.config) for (const { dir, files } of dirs) { const f = files.find((x) => tool.config.test(x)); if (f) return at(dir, f); }
    if (tool.eslintRules) return eslintConfigs.find((c) => tool.eslintRules.test(c.text))?.file || null;
    return python.find((p) => (tool.py || []).some((n) => mentions(p.text, n)))?.file || null;
  };

  const layers = [1, 2, 3, 4, 5].map((layer) => {
    const reasons = new Set();
    const tools = [];
    for (const tool of TOOLS.filter((x) => x.layer === layer)) {
      const declared = declaredIn(tool);
      // rules of a tool are only this layer's when its settings hold them
      let calledFrom = tool.call && (declared || !tool.eslintRules) ? [...new Set(callers.commands.filter((c) => tool.call.test(c.text)).map((c) => c.where))] : [];
      if (layer === 2 && choices[2] === true && declared && UDS_RUNS.has(tool.name)) {
        const byUds = callers.commands.filter((c) => /^(uds|universal-dev-standards) check(\s|$)/.test(c.text) && !/--(commit-msg|layers|summary|standard|i18n)/.test(c.text));
        calledFrom = [...new Set([...calledFrom, ...byUds.map((c) => c.where)])];
      }
      if (!declared && calledFrom.length === 0) continue;
      let state = calledFrom.length > 0 ? 'running' : 'idle';
      if (state === 'running' && !declared && [...callers.guards].some((g) => tool.call.test(`${g} check`) || tool.call.test(g))) {
        state = 'cannot-tell';
        reasons.add(JSON.stringify({ kind: 'only-if-installed', what: tool.name, where: calledFrom[0] }));
      } else if (state === 'idle' && !tool.extra && callers.unread.length > 0) {
        state = 'cannot-tell';
        for (const u of callers.unread) reasons.add(JSON.stringify({ kind: 'unread', what: u.what, where: u.where }));
      }
      tools.push({ name: tool.name, state: tool.extra && !calledFrom.length ? 'found' : state, foundIn: declared, calledFrom, ...(tool.extra && { extra: true }) });
    }
    const deciding = tools.filter((x) => !x.extra).map((x) => x.state);
    let state = ['running', 'cannot-tell', 'idle'].find((s) => deciding.includes(s)) || 'missing';
    if (layer <= 3 && state === 'missing') {
      const strong = callers.unread.filter((u) => u.strong);
      if (!known && others.length > 0) { state = 'cannot-tell'; reasons.add(JSON.stringify({ kind: 'language', what: others.join(', ') })); }
      else if (strong.length > 0) { state = 'cannot-tell'; for (const u of strong) reasons.add(JSON.stringify({ kind: 'unread', what: u.what, where: u.where })); }
    }
    // whether a release can be rolled back, or a flag is really used, is not written in any file UDS can judge
    if (layer === 5) { state = 'cannot-tell'; reasons.add(JSON.stringify({ kind: 'runtime' })); }
    if (choices[layer] === false) state = 'cancelled'; // wire:inventory-reads-layer-choice
    if (state !== 'cannot-tell') reasons.clear();
    return { layer, state, tools, reasons: [...reasons].map((r) => JSON.parse(r)) };
  });

  const { hook, ci } = callers;
  const loop = [];
  if (hook.file) loop.push({ name: 'pre-commit', state: 'running', foundIn: hook.file, calledFrom: ['git commit'] });
  else if (hook.idle) loop.push({ name: 'pre-commit', state: 'idle', foundIn: hook.idle, calledFrom: [] });
  for (const file of ci) loop.push({ name: 'CI', state: 'running', foundIn: file, calledFrom: ['CI'] });
  layers.push({ layer: 6, state: ['running', 'idle'].find((s) => loop.some((x) => x.state === s)) || 'missing', tools: loop, reasons: [] });

  const has = (p) => existsSync(join(projectPath, p));
  const rules = ['CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', 'GEMINI.md', '.cursor/rules', '.cursorrules', '.github/copilot-instructions.md', '.windsurfrules', '.clinerules'].filter(has)
    .concat(['.claude/skills', '.agents/skills'].filter(has));
  const tools7 = rules.map((f) => ({ name: f, state: 'running', foundIn: f, calledFrom: ['AI tool'] }));
  if (has('.standards')) tools7.push({ name: '.standards', state: rules.length > 0 ? 'running' : 'idle', foundIn: '.standards', calledFrom: rules.length > 0 ? ['AI tool'] : [] });
  layers.push({ layer: 7, state: rules.length > 0 ? 'running' : has('.standards') ? 'idle' : 'missing', tools: tools7, reasons: [] });

  return { layers, notLookedAt: known ? others : [] };
}
