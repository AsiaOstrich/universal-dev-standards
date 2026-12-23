import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * Detect the programming language of the project
 * @param {string} projectPath - Path to the project
 * @returns {Object} Detected languages
 */
export function detectLanguage(projectPath) {
  const detected = {
    csharp: false,
    php: false,
    typescript: false,
    javascript: false,
    python: false
  };

  // Check for C# project files
  if (existsSync(join(projectPath, '*.csproj')) ||
      existsSync(join(projectPath, '*.sln')) ||
      hasFileWithExtension(projectPath, '.csproj') ||
      hasFileWithExtension(projectPath, '.cs')) {
    detected.csharp = true;
  }

  // Check for PHP
  if (existsSync(join(projectPath, 'composer.json')) ||
      hasFileWithExtension(projectPath, '.php')) {
    detected.php = true;
  }

  // Check for TypeScript
  if (existsSync(join(projectPath, 'tsconfig.json')) ||
      hasFileWithExtension(projectPath, '.ts') ||
      hasFileWithExtension(projectPath, '.tsx')) {
    detected.typescript = true;
  }

  // Check for JavaScript
  if (existsSync(join(projectPath, 'package.json')) ||
      hasFileWithExtension(projectPath, '.js') ||
      hasFileWithExtension(projectPath, '.jsx')) {
    detected.javascript = true;
  }

  // Check for Python
  if (existsSync(join(projectPath, 'requirements.txt')) ||
      existsSync(join(projectPath, 'setup.py')) ||
      existsSync(join(projectPath, 'pyproject.toml')) ||
      hasFileWithExtension(projectPath, '.py')) {
    detected.python = true;
  }

  return detected;
}

/**
 * Detect the framework used in the project
 * @param {string} projectPath - Path to the project
 * @returns {Object} Detected frameworks
 */
export function detectFramework(projectPath) {
  const detected = {
    'fat-free': false,
    react: false,
    vue: false,
    angular: false,
    dotnet: false
  };

  // Check for Fat-Free Framework (PHP)
  const composerPath = join(projectPath, 'composer.json');
  if (existsSync(composerPath)) {
    try {
      const composer = JSON.parse(readFileSync(composerPath, 'utf-8'));
      const deps = { ...composer.require, ...composer['require-dev'] };
      if (deps['bcosca/fatfree'] || deps['bcosca/fatfree-core']) {
        detected['fat-free'] = true;
      }
    } catch {
      // Ignore parse errors
    }
  }

  // Check for React/Vue/Angular
  const packagePath = join(projectPath, 'package.json');
  if (existsSync(packagePath)) {
    try {
      const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      if (deps['react'] || deps['react-dom']) {
        detected.react = true;
      }
      if (deps['vue']) {
        detected.vue = true;
      }
      if (deps['@angular/core']) {
        detected.angular = true;
      }
    } catch {
      // Ignore parse errors
    }
  }

  // Check for .NET
  if (hasFileWithExtension(projectPath, '.csproj') ||
      hasFileWithExtension(projectPath, '.sln')) {
    detected.dotnet = true;
  }

  return detected;
}

/**
 * Runtime dependencies (package.json `dependencies`, NOT `devDependencies` / `peerDependencies`) that make a
 * project an application with a screen or an HTTP surface users go through.
 *
 * Why only `dependencies`: a library lists the framework it renders for under `peerDependencies` and tests
 * against it under `devDependencies`, while an application ships it as a runtime dependency. This is the one cheap
 * signal that tells a React component library from a React app. `detectFramework()` above cannot be reused for
 * this: it merges `devDependencies` in, so a pure library with `react` as a dev dependency would count as an app.
 */
const USER_FLOW_NPM_DEPS = [
  // screen
  'react', 'react-dom', 'vue', '@angular/core', 'svelte', '@sveltejs/kit', 'solid-js', 'preact',
  'next', 'nuxt', 'astro', '@remix-run/react', 'electron', 'react-native', 'expo',
  // HTTP surface (the journey goes through an API)
  'express', 'fastify', 'koa', 'hono', '@nestjs/core'
];

/**
 * Meta-frameworks count even from `devDependencies`. Their build tool lives there by convention (SvelteKit, Nuxt, Next
 * and Astro apps are generated with the framework as a dev dependency), and nobody builds a library on top of an
 * application framework: a package that has one is an application. `@remix-run/*` is matched by prefix.
 */
const USER_FLOW_META_FRAMEWORKS = ['@sveltejs/kit', 'nuxt', 'next', 'astro'];
const isMetaFramework = (name) => USER_FLOW_META_FRAMEWORKS.includes(name) || name.startsWith('@remix-run/');

/** Python web and UI frameworks, compared with a package NAME (never with free text such as a description). */
const USER_FLOW_PYTHON_PACKAGES = ['django', 'flask', 'fastapi', 'streamlit', 'gradio'];

const USER_FLOW_COMPOSER_DEPS = [
  'laravel/framework', 'symfony/framework-bundle', 'slim/slim', 'cakephp/cakephp', 'bcosca/fatfree', 'bcosca/fatfree-core'
];

/** .NET SDKs of a web project (`Sdk.Web` for MVC / Razor / minimal API, `Sdk.BlazorWebAssembly` for a Blazor client). */
const USER_FLOW_DOTNET_SDK_RE = /Microsoft\.NET\.Sdk\.(Web|BlazorWebAssembly)\b/;

/** How deep below the project root a `.csproj` is looked for (root = 0). A solution keeps its projects in `src/<Name>/`. */
const CSPROJ_MAX_DEPTH = 2;
const NOT_SEARCHED = new Set(['node_modules', 'bin', 'obj']);

/** Normalise a Python distribution name the way pip does (case, `_` and `.` are `-`). */
const pythonName = (raw) => raw.toLowerCase().replace(/[._]/g, '-');

/**
 * The lines of one table of a TOML file (`[project]`), up to the next header. This is a reader for the two shapes
 * below, not a TOML parser: UDS has no TOML dependency and needs nothing more.
 * @param {string} text
 * @param {string} header - e.g. `project`
 * @returns {string}
 */
function tomlTable(text, header) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex(l => l.trim() === `[${header}]`);
  if (start === -1) return '';
  const body = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^\s*\[/.test(lines[i]) && !/^\s*\[\s*["']/.test(lines[i])) break; // the next `[table]` header
    body.push(lines[i]);
  }
  return body.join('\n');
}

/**
 * Package names of `[project].dependencies = [...]` in a pyproject.toml. Not `optional-dependencies`, not
 * `description` or any other field; the array is read string-aware, so `"uvicorn[standard]>=0.30"` does not end it.
 * @param {string} pyproject
 * @returns {string[]}
 */
function pyprojectDependencyNames(pyproject) {
  const poetry = tomlTable(pyproject, 'tool.poetry.dependencies')
    .split('\n')
    .map(l => /^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*=/.exec(l)?.[1])
    .filter(Boolean)
    .map(pythonName);

  const body = tomlTable(pyproject, 'project').replace(/^\s*#.*$/gm, '');
  const key = /^dependencies\s*=\s*\[/m.exec(body);
  if (!key) return poetry;
  let i = key.index + key[0].length;
  let quote = null;
  let array = '';
  for (; i < body.length; i += 1) {
    const c = body[i];
    if (quote) {
      if (c === '\\') { array += c + (body[i + 1] ?? ''); i += 1; continue; }
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === ']') {
      break;
    }
    array += c;
  }
  const names = [...array.matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g)]
    .map(m => /^\s*([A-Za-z0-9][A-Za-z0-9._-]*)/.exec(m[1] ?? m[2])?.[1])
    .filter(Boolean)
    .map(pythonName);
  return [...names, ...poetry];
}

/** Package names at the start of a requirements.txt line (options, `-r` includes and comments are not packages). */
function requirementsNames(text) {
  return text.split(/\r?\n/)
    .map(l => l.replace(/\s#.*$/, '').replace(/^\s*#.*$/, '').trim())
    .filter(l => l !== '' && !l.startsWith('-'))
    .map(l => /^([A-Za-z0-9][A-Za-z0-9._-]*)/.exec(l)?.[1])
    .filter(Boolean)
    .map(pythonName);
}

/**
 * An `index.html` that is the page of an application: it loads a script from the project's own `src/`
 * (`<script type="module" src="/src/main.jsx">`, what Vite, SvelteKit-less SPA templates and Parcel write).
 * A library's playground or demo page has an inline script or loads it from somewhere else (`/playground/main.ts`)
 * and does not count: an `index.html` alone is not evidence that the package is an app.
 */
function indexHtmlLoadsOwnSource(text) {
  return [...text.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].some(m => /^(\.\/|\/)?src\//.test(m[1]));
}

/**
 * Does the project have a screen or a multi-step user flow? (XSPEC-498 R7)
 *
 * `uds init` uses this to decide whether to install `release-readiness-gate`: a gate that asks "did the critical
 * user journeys run and pass" has nothing to ask of a project with no user journey (a pure library), where it
 * would sit as a permanent "N/A".
 *
 * A project counts only on POSITIVE evidence, listed in `signals`. No evidence is "no" and the caller says how
 * to add the standard anyway: installing a hard-blocking release gate on a project that cannot satisfy it is the
 * worse mistake, and a missed project recovers with one command.
 *
 * Evidence (each one a file the project itself carries):
 *   - package.json `dependencies` names a UI or HTTP framework (USER_FLOW_NPM_DEPS), or `dependencies` /
 *     `devDependencies` name a meta-framework (isMetaFramework); the same in every workspace package
 *     (`workspaces` entries, read one level: `packages/*` or a listed folder; only their package.json is read)
 *   - an `index.html` that loads a script from `src/` (root or `src/`), or any `public/index.html`
 *     (the page a CRA-style app is served from; a library has no reason to keep one there)
 *   - requirements.txt names a Python web framework as a package, or pyproject.toml lists one in
 *     `[project].dependencies` (also `[tool.poetry.dependencies]`); `optional-dependencies` and descriptions are not read
 *   - composer.json `require` names a PHP web framework (USER_FLOW_COMPOSER_DEPS)
 *   - a `.csproj` up to two folders down using `Microsoft.NET.Sdk.Web` or `Microsoft.NET.Sdk.BlazorWebAssembly`
 *   - pubspec.yaml with `sdk: flutter`
 * Not evidence: a language alone (TypeScript, Python, C# say nothing about a screen), `bin` in package.json (a
 * CLI is not a multi-step flow by itself), a framework only in `devDependencies` / `peerDependencies` (except the
 * meta-frameworks above), a bare `index.html` that does not load the project's own source.
 * Not detected at all (so such a project gets "not installed" and the command that adds it): Ruby on Rails,
 * Java / Kotlin Spring, Go and Rust web servers, Elixir Phoenix, and mobile apps other than Flutter and React Native.
 *
 * @param {string} projectPath - Path to the project
 * @returns {{ hasUserFlow: boolean, signals: string[] }}
 */
export function detectUserFlow(projectPath) {
  const signals = [];
  const readJson = (file) => {
    try {
      return JSON.parse(readFileSync(join(projectPath, file), 'utf-8'));
    } catch {
      return null; // absent or not JSON: no evidence from this file
    }
  };
  const readText = (file) => {
    try {
      return readFileSync(file, 'utf-8');
    } catch {
      return '';
    }
  };

  /** Evidence in one package.json; `where` is '' for the root and `packages/web/` for a workspace package. */
  const npmSignals = (pkg, where) => {
    for (const dep of USER_FLOW_NPM_DEPS) {
      if (pkg?.dependencies && dep in pkg.dependencies) signals.push(`${where}package.json dependency: ${dep}`);
    }
    for (const dep of Object.keys(pkg?.devDependencies ?? {})) {
      if (isMetaFramework(dep) && !(pkg.dependencies && dep in pkg.dependencies)) signals.push(`${where}package.json devDependency: ${dep}`);
    }
    for (const dep of Object.keys(pkg?.dependencies ?? {})) {
      if (dep.startsWith('@remix-run/') && !USER_FLOW_NPM_DEPS.includes(dep)) signals.push(`${where}package.json dependency: ${dep}`);
    }
  };

  const pkg = readJson('package.json');
  npmSignals(pkg, '');

  // Workspaces: `["packages/*", "apps/web"]` or `{ "packages": [...] }`. A trailing `/*` lists the folder's children;
  // anything else is taken as one folder. Only the package.json of each is read, never anything below it.
  const patterns = Array.isArray(pkg?.workspaces) ? pkg.workspaces : (pkg?.workspaces?.packages ?? []);
  for (const pattern of patterns) {
    if (typeof pattern !== 'string' || pattern.startsWith('..') || pattern.startsWith('/')) continue;
    const base = pattern.replace(/\/\*$/, '');
    const folders = [];
    if (pattern.endsWith('/*')) {
      try {
        for (const e of readdirSync(join(projectPath, base), { withFileTypes: true })) {
          if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') folders.push(`${base}/${e.name}`);
        }
      } catch {
        // folder does not exist: no evidence from it
      }
    } else {
      folders.push(base);
    }
    for (const folder of folders) npmSignals(readJson(`${folder}/package.json`), `${folder}/`);
  }

  if (existsSync(join(projectPath, 'public', 'index.html'))) signals.push('public/index.html');
  for (const dir of ['.', 'src']) {
    if (indexHtmlLoadsOwnSource(readText(join(projectPath, dir, 'index.html')))) {
      signals.push(`${dir === '.' ? '' : `${dir}/`}index.html (loads a script from src/)`);
    }
  }

  const requirements = requirementsNames(readText(join(projectPath, 'requirements.txt')));
  for (const name of USER_FLOW_PYTHON_PACKAGES.filter(n => requirements.includes(n))) signals.push(`requirements.txt: ${name}`);
  const pyproject = pyprojectDependencyNames(readText(join(projectPath, 'pyproject.toml')));
  for (const name of USER_FLOW_PYTHON_PACKAGES.filter(n => pyproject.includes(n))) signals.push(`pyproject.toml: ${name}`);

  const composer = readJson('composer.json');
  for (const dep of USER_FLOW_COMPOSER_DEPS) {
    if (composer?.require && dep in composer.require) signals.push(`composer.json require: ${dep}`);
  }

  const walk = (dir, depth) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return; // unreadable folder: no evidence from it
    }
    for (const e of entries) {
      if (e.isFile() && e.name.endsWith('.csproj')) {
        const sdk = USER_FLOW_DOTNET_SDK_RE.exec(readText(join(dir, e.name)));
        if (sdk) signals.push(`${e.name}: Microsoft.NET.Sdk.${sdk[1]}`);
      } else if (e.isDirectory() && depth < CSPROJ_MAX_DEPTH && !e.name.startsWith('.') && !NOT_SEARCHED.has(e.name)) {
        walk(join(dir, e.name), depth + 1);
      }
    }
  };
  walk(projectPath, 0);

  if (/^\s*sdk:\s*flutter\s*$/m.test(readText(join(projectPath, 'pubspec.yaml')))) signals.push('pubspec.yaml: flutter');

  return { hasUserFlow: signals.length > 0, signals };
}

/**
 * Files and directories under `.agents/` that Antigravity (agy) owns.
 *
 * 🔴 Detection used to be `.agents/AGENTS.md` alone (2026-09-08). That file is one
 * of the things agy reads but a project can use agy for a long time without ever
 * creating it, so `uds init --with-hooks` in such a project never wired the hook
 * (found 2026-09-29 installing 6.14.0-beta.1 into a fresh project).
 *
 * The markers below come from the agy 1.2.12 binary (`strings`: the literal path
 * templates `.agents/rules/`, `.agents/workflows/`, `.agents/plugins/`,
 * `.agents/hooks.json`, `.agents/skills.json`, `.agents/agents/`) and from
 * antigravity.google/docs/hooks (project hooks live at `.agents/hooks.json`;
 * "Rules" and "Workflows" are documented Antigravity concepts). Chosen: the ones
 * documented or carried by the tool itself whose NAME is agy's — not the generic
 * `agents/` or `skills.json`.
 *
 * ⚠️ `.agents/skills/` is NOT a marker. Codex reads project skills from the same
 * `.agents/skills/` (measured 2026-09-08: only that arm made Codex see the
 * skills), so a directory that both tools share cannot say which one is in use.
 * A repo with root AGENTS.md plus `.agents/skills/` is Codex and must stay Codex.
 *
 * ⚠️ `.agents/hooks.json` is also the file `uds` itself writes for agy. Detecting
 * on it is self-referential: after an install it proves the install happened, not
 * that the adopter uses agy. It is kept because a hooks.json that someone else
 * (the adopter, another tool) put there is real evidence, and because dropping it
 * would make a re-run of the installer stop seeing the project it just wired.
 *
 * Not used: `~/.gemini/projects.json` lists the projects agy has opened. It is the
 * tool's own registry and a strong signal, but it lives in the user's home, is
 * machine-local, and would make the same repository detect differently on two
 * machines. Detection stays a function of the project directory.
 */
export const ANTIGRAVITY_MARKERS = ['AGENTS.md', 'hooks.json', 'rules', 'workflows', 'plugins'];

/**
 * @param {string} projectPath
 * @returns {boolean} true when `.agents/` carries something Antigravity owns
 */
export function detectAntigravity(projectPath) {
  const dir = join(projectPath, '.agents');
  if (!existsSync(dir)) return false;
  return ANTIGRAVITY_MARKERS.some((m) => existsSync(join(dir, m)));
}

/**
 * Detect AI tools configured in the project
 * @param {string} projectPath - Path to the project
 * @returns {Object} Detected AI tools
 */
export function detectAITools(projectPath) {
  const hasAgentsMd = existsSync(join(projectPath, 'AGENTS.md'));

  const detected = {
    cursor: existsSync(join(projectPath, '.cursorrules')),
    windsurf: existsSync(join(projectPath, '.windsurfrules')),
    cline: existsSync(join(projectPath, '.clinerules')),
    copilot: existsSync(join(projectPath, '.github', 'copilot-instructions.md')),
    claudeCode: existsSync(join(projectPath, '.claude')) ||
                existsSync(join(projectPath, 'CLAUDE.md')),
    // Antigravity never read INSTRUCTIONS.md.
    // Measured 2026-09-08 with two positive controls in the same run: tokens planted in `AGENTS.md` and `.agents/AGENTS.md` both came back with correct attribution; the one in INSTRUCTIONS.md did not.
    // `.agents/AGENTS.md` is used rather than the repo root so it does not collide with Codex/OpenCode, which both target root AGENTS.md.
    // See detectAntigravity() for the wider marker set and for what is deliberately NOT one.
    antigravity: detectAntigravity(projectPath),
    // 🔴 Roo Code had a full entry in the path table (`.roo/skills/`, tier "complete"
    // in REGISTRY.json) and NO line here, so `uds init` could never install for it —
    // however correct those paths were. Found by `check:install-paths`, which walks
    // the path table instead of naming tools; nothing else was looking.
    //
    // Markers are the ones Roo Code's own docs name, not a guess from the tool name:
    //   `.roo/rules/`  — "Workspace-wide rules", the current directory-based method
    //   `.roorules`    — the legacy single-file fallback, still read
    // (roocodeinc.github.io/Roo-Code/features/custom-instructions, read 2026-09-08)
    // `.roo` is matched rather than `.roo/rules` because Roo also uses `.roo/skills/`
    // and `.roo/rules-{mode}/`; the directory is what marks the tool.
    //
    // ⚠️ Deliberately NOT `.clinerules`. REGISTRY.json lists it under Roo Code as
    // legacy backward-compat, and it is also Cline's own marker — detecting on it
    // would make the two tools indistinguishable.
    'roo-code': existsSync(join(projectPath, '.roo')) ||
                existsSync(join(projectPath, '.roorules')),
    codex: hasAgentsMd,
    // OpenCode's own files (opencode.ai/docs/config): `opencode.json` / `opencode.jsonc` in the project, or `.opencode/`.
    // Not AGENTS.md: many tools read it, so it is not evidence that this one is used.
    // Written out as literal existsSync calls, the directory first: scripts/check-skills-install-paths.ts reads them.
    opencode: existsSync(join(projectPath, '.opencode')) || // wire:opencode-detected-by-its-own-files
              existsSync(join(projectPath, 'opencode.json')) ||
              existsSync(join(projectPath, 'opencode.jsonc')),
    geminiCli: existsSync(join(projectPath, 'GEMINI.md'))
  };

  return detected;
}

/**
 * Check if any file with the given extension exists in the directory
 * @param {string} dirPath - Directory path
 * @param {string} extension - File extension (with dot)
 * @returns {boolean} True if file exists
 */
function hasFileWithExtension(dirPath, extension) {
  try {
    const files = readdirSync(dirPath);
    return files.some(f => f.endsWith(extension));
  } catch {
    return false;
  }
}

/**
 * Get a summary of all detections
 * @param {string} projectPath - Path to the project
 * @returns {Object} Detection summary
 */
export function detectAll(projectPath) {
  return {
    languages: detectLanguage(projectPath),
    frameworks: detectFramework(projectPath),
    aiTools: detectAITools(projectPath),
    userFlow: detectUserFlow(projectPath)
  };
}
