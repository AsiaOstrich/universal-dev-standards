/**
 * Which commands run by themselves in a project: before a commit (the hook git really uses) and in CI.
 *
 * Reads files only and never starts anything of the project. A command that hands over to something this module cannot read
 * is not guessed at. It is returned in `unread`, so a caller can say "cannot tell" instead of "nothing calls it":
 *   strong  another place decides what runs (a workflow in another repository, a task runner, a CI system UDS does not read)
 *   weak    a program of the project (`node scripts/x.mjs`), which may start other tools
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { basename, dirname, join, posix, relative } from 'path';
import { load as parseYaml } from 'js-yaml';
import { getEffectiveHooksDir } from './git-hooks.js';

const INSTALL = /^(npm|pnpm|yarn|bun)\s+(i|install|add|ci|remove|uninstall|up|update)\b|^(yarn|pnpm|bun)$|^pip3?\s|^python3?\s+-m\s+pip\s|^uv\s+(add|sync|pip|tool|lock)\b|^(poetry|pdm|pipenv)\s+(add|install|sync|lock)\b|^pipx\s+install\b|^(echo|printf|which|type|command|apt|apt-get|brew|cp|mv|rm|mkdir|git|export)\b/;
const RUNNERS = /^(make|just|task|tox|nox|turbo|nx|lerna|moon|mise|poe|invoke|gulp|grunt|docker|docker-compose|gradle|bazel|earthly|dagger|wireit|lage|rush)(\s|$)/;
const LINT_SERVICES = /^(super-linter|github)\/super-linter|megalinter|^trunk-io\/|^reviewdog\//;
const OTHER_CI = ['Jenkinsfile', 'azure-pipelines.yml', '.circleci/config.yml', 'bitbucket-pipelines.yml', '.travis.yml', '.drone.yml', '.woodpecker.yml', '.buildkite/pipeline.yml'];
const NOT_AUTOMATIC = new Set(['workflow_dispatch', 'workflow_call', 'repository_dispatch']);

const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const readText = (file) => { try { return statSync(file).isFile() ? readFileSync(file, 'utf-8') : null; } catch { return null; } };
const readJson = (file) => { try { return JSON.parse(readFileSync(file, 'utf-8')); } catch { return null; } };
const readYaml = (file) => { try { return parseYaml(readFileSync(file, 'utf-8')); } catch { return undefined; } };
const words = (text) => text.match(/"[^"]*"|'[^']*'|\S+/g) || [];
const bare = (word) => word.replace(/^(["'])(.*)\1$/, '$2');

/** Words that only start another command: `npx --yes eslint .` runs eslint. */
function unwrap(tokens) {
  let t = [...tokens];
  for (let changed = true; changed && t.length > 0;) {
    const before = t.length;
    while (/^(\(|\{|!|if|then|do|else|time|exec|sudo|-|@)$/.test(t[0]) || /^\w+=/.test(t[0] || '')) t = t.slice(1);
    if (t.length === 0) break;
    const two = `${t[0]} ${t[1] || ''}`;
    if (/^(npx|bunx|uvx|xvfb-run|cross-env|dotenv|nyc|c8)$/.test(t[0])) t = t.slice(1);
    else if (/^(npm|pnpm|yarn|bun) (exec|x|dlx)$/.test(two) || /^(poetry|uv|pdm|pipenv|pipx|hatch) run$/.test(two) || /^python3? -m$/.test(two)) t = t.slice(2);
    else if (/^coverage run$/.test(two)) t = t[2] === '-m' ? t.slice(3) : t.slice(2);
    else if (t[0] === 'timeout') t = t.slice(2);
    if (t.length !== before) while (t[0]?.startsWith('-')) t = t.slice(/^(-p|--package|--with|--from)$/.test(t[0]) ? 2 : 1);
    changed = t.length !== before;
  }
  return t;
}

/** The project's folders are named with "/" on every system, and without one at the end, so that a command's folder is found among them. */
const folderIn = (from, to) => posix.join(from, to.replace(/\\/g, '/')).replace(/(.)\/$/, '$1');

class Walk {
  constructor(root, manifests, where) {
    Object.assign(this, { root, manifests, where, commands: [], unread: [], guards: new Set(), seen: new Set() });
  }

  miss(what, strong) { if (!this.unread.some((u) => u.what === what)) this.unread.push({ where: this.where, what, strong }); }

  shell(text, dir = '') {
    if (typeof text !== 'string') return;
    for (const m of text.matchAll(/(?:command -v|which|type)\s+([\w-]+)|if\s[^\n]*?([\w-]+)\s+--version/g)) this.guards.add(m[1] || m[2]);
    let here = dir;
    for (const line of text.replace(/\\\r?\n/g, ' ').split(/\r?\n/)) {
      for (const part of line.replace(/(^|\s)#.*$/, '').split(/&&|\|\||[;|]/)) {
        const segment = part.trim().replace(/^[({]\s*/, '').replace(/\s*[)}]$/, '');
        if (!segment) continue;
        const cd = /^cd\s+(\S+)$/.exec(segment);
        if (cd) here = here === null || /[$`~]|^\//.test(cd[1]) ? null : folderIn(here, bare(cd[1]));
        else this.command(segment, here);
      }
    }
  }

  command(written, dir) {
    const lead = unwrap(words(written));
    if (lead.length === 0) return;
    const segment = lead.join(' ');
    const text = [basename(bare(lead[0])), ...lead.slice(1)].join(' ');
    if (INSTALL.test(text)) return;
    if (/\s(--version|--help|--init)\b/.test(text)) return;
    const [name, ...args] = lead.map(bare);
    const program = basename(name);
    if (/^(npm|pnpm|yarn|bun)$/.test(program)) { this.packageScript(program, args, dir, segment); return; }
    this.commands.push({ text, where: this.where });

    if (/^(npm-run-all2?|run-s|run-p)$/.test(program)) {
      for (const a of args.filter((x) => !x.startsWith('-'))) this.script(a, dir, segment);
    } else if (program === 'concurrently') {
      for (const a of args.filter((x) => !x.startsWith('-'))) { if (a.startsWith('npm:')) this.script(a.slice(4), dir, segment); else this.shell(a, dir); }
    } else if (program === 'lint-staged') this.lintStaged(dir, segment);
    else if (program === 'pre-commit') this.preCommitConfig();
    else if (program === 'lefthook') this.lefthook();
    else if (RUNNERS.test(text)) this.miss(segment, true);
    else if (/^(bash|sh|zsh|source|\.)$/.test(program) || /^\.?\.?\/|\.sh$/.test(name)) {
      const file = /^(bash|sh|zsh|source|\.)$/.test(program) ? args.find((a) => !a.startsWith('-')) : name;
      this.localScript(file, dir, segment);
    } else if (/^(node|tsx|ts-node|python3?|deno|ruby|perl)$/.test(program) && !/^node (.*\s)?--test\b|^deno (lint|test)\b/.test(text)) this.miss(segment, false);
  }

  localScript(file, dir, segment) {
    const text = file && dir !== null && !/[$`]/.test(file) ? readText(join(this.root, dir, file)) : null;
    if (text === null) { this.miss(segment, false); return; }
    if (!/\.(sh|bash)$/.test(file) && !/^#!.*\b(ba|z|da)?sh\b/.test(text)) { this.miss(segment, false); return; }
    this.once(`file:${join(dir, file)}`, () => this.shell(text, dir));
  }

  once(key, run) { if (!this.seen.has(key)) { this.seen.add(key); run(); } }

  packageScript(manager, args, dir, segment) {
    let at = dir;
    let everywhere = false;
    let i = 0;
    for (; i < args.length && args[i].startsWith('-'); i++) {
      if (/^(--prefix|-C|--cwd|--dir)$/.test(args[i])) at = at === null ? null : folderIn(at, args[++i] || '');
      else if (/^(-r|--recursive|-ws|--workspaces)$/.test(args[i])) everywhere = true;
      else if (/^(-w|--workspace|--filter|-F)/.test(args[i])) { this.miss(segment, true); return; }
    }
    let name = args[i];
    let rest = args.slice(i + 1);
    if (name === undefined) return;
    if (name === 'run' || name === 'run-script') { name = rest.find((a) => !a.startsWith('-')); rest = rest.slice(rest.indexOf(name) + 1); if (!name) return; }
    else if (/^(t|tst)$/.test(name)) name = 'test';
    else if (/^workspaces?$/.test(name)) { this.miss(segment, true); return; }
    else if (manager === 'npm' && !/^(test|start|stop)$/.test(name)) return;
    if (rest.slice(0, rest.includes('--') ? rest.indexOf('--') : undefined).some((a) => /^(-w|--workspace|--filter|-F)(=|$)/.test(a))) { this.miss(segment, true); return; }
    if (args.slice(0, args.indexOf(name)).concat(args.slice(args.indexOf(name) + 1, args.includes('--') ? args.indexOf('--') : undefined)).some((a) => /^(-ws|--workspaces)$/.test(a))) everywhere = true;
    if (everywhere) { for (const d of this.manifests.keys()) if (this.scripts(d)[name]) this.script(name, d, segment); return; }
    // `yarn eslint .` runs the package's program when there is no script of that name
    if (at !== null && !this.scripts(at)[name] && !/^(run|run-script)$/.test(args[i]) && manager !== 'npm') { this.commands.push({ text: [name, ...rest].join(' '), where: this.where }); return; }
    this.script(name, at, segment);
  }

  scripts(dir) { return this.manifests.get(dir === '.' ? '' : dir)?.scripts || {}; }

  script(pattern, dir, segment) {
    const all = dir === null ? {} : this.scripts(dir);
    const match = pattern.includes('*') ? new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*')}$`) : null;
    const names = Object.keys(all).filter((n) => (match ? match.test(n) : n === pattern));
    if (names.length === 0) { this.miss(segment, false); return; }
    for (const n of names) for (const k of [`pre${n}`, n, `post${n}`]) if (all[k]) this.once(`script:${dir}:${k}`, () => this.shell(all[k], dir));
  }

  lintStaged(dir, segment) {
    const at = join(this.root, dir || '');
    let config = this.manifests.get(dir === '.' ? '' : dir || '')?.['lint-staged'] ?? readJson(join(at, '.lintstagedrc.json')) ?? readYaml(join(at, '.lintstagedrc'));
    for (const f of ['.lintstagedrc.yaml', '.lintstagedrc.yml']) config ??= readYaml(join(at, f));
    if (!isObject(config)) { this.miss(segment, false); return; }
    for (const command of Object.values(config).flatMap(list)) this.shell(command, dir);
  }

  preCommitConfig() {
    this.once('pre-commit-config', () => {
      const config = readYaml(join(this.root, '.pre-commit-config.yaml'));
      if (!isObject(config)) { this.miss('.pre-commit-config.yaml', true); return; }
      for (const hook of list(config.repos).flatMap((r) => list(r?.hooks))) {
        if (!hook?.id) continue;
        this.commands.push({ text: hook.id === 'ruff' || hook.id === 'ruff-check' ? 'ruff check' : String(hook.id), where: this.where });
        if (hook.entry) this.shell(String(hook.entry));
      }
    });
  }

  lefthook() {
    this.once('lefthook', () => {
      const config = ['lefthook.yml', '.lefthook.yml', 'lefthook.yaml'].map((f) => readYaml(join(this.root, f))).find(isObject);
      const hook = config?.['pre-commit'];
      if (!isObject(hook)) { this.miss('lefthook.yml', true); return; }
      for (const job of [...Object.values(hook.commands || {}), ...list(hook.jobs)]) this.shell(job?.run, folderIn('', String(job?.root || '')));
    });
  }

  steps(steps, dir) {
    for (const step of list(steps)) {
      if (!step || step.if === false) continue;
      this.shell(step.run, folderIn('', String(step['working-directory'] ?? dir)));
      const uses = String(step.uses || '');
      if (uses.startsWith('./')) {
        const action = ['action.yml', 'action.yaml'].map((f) => readYaml(join(this.root, uses, f))).find(isObject);
        if (Array.isArray(action?.runs?.steps)) this.once(`action:${uses}`, () => this.steps(action.runs.steps, dir));
        else this.miss(uses, false);
      } else if (/^pre-commit\/action@/.test(uses)) this.preCommitConfig();
      else if (LINT_SERVICES.test(uses)) this.miss(uses, true);
      else if (uses) this.commands.push({ text: `uses ${uses}`, where: this.where });
    }
  }

  workflow(file) {
    const flow = readYaml(join(this.root, file));
    if (!isObject(flow) || !isObject(flow.jobs)) { this.miss(file, true); return; }
    const base = flow.defaults?.run?.['working-directory'] ?? '';
    for (const job of Object.values(flow.jobs)) {
      if (!job || job.if === false) continue;
      const uses = String(job.uses || '');
      if (uses.startsWith('./')) this.once(`workflow:${uses}`, () => this.workflow(uses));
      else if (uses) this.miss(uses, true);
      this.steps(job.steps, job.defaults?.run?.['working-directory'] ?? base);
    }
  }
}

/** The pre-commit hook git runs, and a hook file that is in the project but that git does not run. */
function hook(projectPath, manifests, walk) {
  const dir = getEffectiveHooksDir(projectPath);
  const husky = join(projectPath, '.husky', 'pre-commit');
  let file = dir ? join(dir, 'pre-commit') : null;
  // husky's own folder holds forwarding scripts; the real one is a level up
  if (dir && basename(dir) === '_') file = join(dirname(dir), 'pre-commit');
  // a fresh clone has no hooks path yet; `prepare` sets it at install time
  if (!(file && existsSync(file)) && /\bhusky\b/.test(manifests.get('')?.scripts?.prepare || '') && existsSync(husky)) file = husky;
  if (file && existsSync(file)) {
    const text = readText(file) || '';
    walk.where = relative(projectPath, file).split('\\').join('/');
    if (/hook-impl|pre_commit/.test(text)) walk.preCommitConfig();
    else if (/lefthook/.test(text)) walk.lefthook();
    else walk.shell(text);
    return { file: walk.where, idle: null };
  }
  const idle = ['.husky/pre-commit', '.pre-commit-config.yaml', 'lefthook.yml', '.lefthook.yml', '.githooks/pre-commit'].find((f) => existsSync(join(projectPath, f)));
  return { file: null, idle: idle || null };
}

/**
 * @param {string} projectPath
 * @param {Map<string, object>} manifests - folder (POSIX, '' for the root) to its parsed package.json
 * @returns {{ commands: {text: string, where: string}[], unread: {where: string, what: string, strong: boolean}[], guards: Set<string>,
 *   hook: { file: string|null, idle: string|null }, ci: string[] }}
 */
export function readCallers(projectPath, manifests) {
  const walks = [];
  const start = (where) => { const w = new Walk(projectPath, manifests, where); walks.push(w); return w; };

  const hookInfo = hook(projectPath, manifests, start('pre-commit'));
  const ci = [];
  const folder = join(projectPath, '.github', 'workflows');
  for (const name of existsSync(folder) ? readdirSync(folder).filter((f) => /\.ya?ml$/.test(f)).sort() : []) {
    const file = `.github/workflows/${name}`;
    const flow = readYaml(join(projectPath, file));
    const events = isObject(flow?.on) ? Object.keys(flow.on) : list(flow?.on);
    if (flow !== undefined && events.every((e) => NOT_AUTOMATIC.has(e))) continue; // nothing starts it by itself
    ci.push(file);
    start(file).workflow(file);
  }
  if (existsSync(join(projectPath, '.gitlab-ci.yml'))) {
    const walk = start('.gitlab-ci.yml');
    ci.push('.gitlab-ci.yml');
    const config = readYaml(join(projectPath, '.gitlab-ci.yml'));
    if (!isObject(config)) walk.miss('.gitlab-ci.yml', true);
    else {
      if (config.include) walk.miss('include', true);
      for (const job of [config, ...Object.values(config).filter(isObject)]) for (const key of ['before_script', 'script', 'after_script']) list(job[key]).flat(3).forEach((s) => walk.shell(s));
    }
  }
  for (const file of OTHER_CI) if (existsSync(join(projectPath, file))) { ci.push(file); start(file).miss(file, true); }

  return {
    commands: walks.flatMap((w) => w.commands), unread: walks.flatMap((w) => w.unread),
    guards: new Set(walks.flatMap((w) => [...w.guards])), hook: hookInfo, ci
  };
}
