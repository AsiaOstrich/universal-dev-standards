/**
 * Personal install (`uds init --personal`): use UDS in a repository whose other members do not.
 *
 * Every file UDS creates is listed in git's own per-clone ignore file (`info/exclude`), so `git status` stays as it was and
 * the team's `.gitignore` is not touched. What to list is measured, not declared: `git status` before and after the command,
 * and the difference is what UDS created. The install records cover only a handful of the files, so they cannot be the list.
 *
 * `info/exclude` has no effect on a file git already tracks. Those are the team's: init leaves them out up front
 * (`leaveTrackedFilesAlone`), and a tracked file that a command changed all the same is named on screen.
 */

import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import chalk from 'chalk';
import { getManifestPath } from '../core/manifest.js';
import { resolveIntegrationTargetFile } from './integration-generator.js';
import { ROOT_AGENTS_MD } from './agents-md-choice.js';
import { t } from '../i18n/messages.js';

/** The commands, besides init, that create or remove UDS files in a project. */
export const PERSONAL_COMMANDS = Object.freeze(['update', 'config', 'configure', 'uninstall', 'install']);

/** Files `--with-hooks` adds its entries to. */
const HOOK_CONFIG_FILES = ['.claude/settings.json', '.codex/hooks.json', '.gemini/settings.json', '.agents/hooks.json'];

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

/** Is `projectPath` inside a git working tree? */
export function insideGitWorkTree(projectPath) {
  try { return git(['rev-parse', '--is-inside-work-tree'], projectPath).trim() === 'true'; } catch { return false; }
}

/** Does this project's manifest say it is a personal install? Reads the raw file: no migration, nothing written. */
export function isPersonalInstall(projectPath) {
  try { return JSON.parse(readFileSync(getManifestPath(projectPath), 'utf-8')).personal === true; } catch { return false; }
}

const isTracked = (projectPath, rel) => {
  try { return git(['ls-files', '--', `:(literal)${rel}`], projectPath).trim() !== ''; } catch { return false; }
};

/**
 * Take out of an init configuration whatever would write into a file the team has committed.
 * @returns {string[]} the tracked files that are left alone
 */
export function leaveTrackedFilesAlone(projectPath, config) {
  const left = new Set();
  const target = (tool) => resolveIntegrationTargetFile(tool, { integrationTargets: config.integrationTargets });
  const keep = (tool) => {
    const file = target(tool);
    if (!file || !isTracked(projectPath, file)) return true;
    left.add(file);
    return false;
  };
  config.aiTools = (config.aiTools || []).filter(keep);
  config.integrations = (config.integrations || []).filter(keep);
  if (config.generateAgentsMd && isTracked(projectPath, ROOT_AGENTS_MD)) left.add(ROOT_AGENTS_MD);
  if (left.has(ROOT_AGENTS_MD)) {
    config.generateAgentsMd = false;
    config.agentsMdOff = true; // recorded, so a later update does not write it either
  }
  if (config.withHooks) {
    const tracked = HOOK_CONFIG_FILES.filter((file) => isTracked(projectPath, file));
    if (tracked.length > 0) config.withHooks = false;
    for (const file of tracked) left.add(file);
  }
  return [...left];
}

/** What git sees now: untracked files, and tracked files changed in the working tree. Paths are relative to the repository root. */
function readStatus(projectPath) {
  const untracked = new Set();
  const changed = new Set();
  const entries = git(['status', '--porcelain', '-z', '--untracked-files=all', '--no-renames', '--', '.'], projectPath).split('\0');
  for (const entry of entries) {
    if (!entry) continue;
    if (entry.startsWith('??')) untracked.add(entry.slice(3));
    else if (entry[1] !== ' ') changed.add(entry.slice(3));
  }
  return { untracked, changed };
}

/**
 * Shorten a list of created files: `.standards/` and one skill's own folder become one line, unless something was in there
 * before. Any other folder (`.claude/`, `scripts/`) also holds the user's files, so its files are listed one by one.
 */
export function collapseCreated(created, before) {
  const lines = new Set();
  for (const path of created) {
    const folder = path.match(/^(?:.*\/)?\.standards\//)?.[0] || path.match(/^(?:.*\/)?\.[^/]+\/(?:.*\/)?skills\/[^/]+\//)?.[0];
    const shared = !folder || [...before].some((p) => p.startsWith(folder));
    lines.add(shared ? path : folder);
  }
  return [...lines].sort();
}

/** A path as an exclude pattern: anchored to the repository root, with git's pattern characters taken literally. */
const toPattern = (path) => `/${path.replace(/[\\*?[\]]/g, '\\$&').replace(/ $/, '\\ ')}`;

function excludeBlock(projectPath) {
  const file = resolve(projectPath, git(['rev-parse', '--git-path', 'info/exclude'], projectPath).trim());
  const prefix = git(['rev-parse', '--show-prefix'], projectPath).trim() || './';
  const start = `# UDS personal install (${prefix}) - start`;
  const end = `# UDS personal install (${prefix}) - end`;
  const lines = existsSync(file) ? readFileSync(file, 'utf-8').split('\n') : [];
  const from = lines.indexOf(start);
  const to = lines.indexOf(end, from);
  const found = from !== -1 && to !== -1;
  return {
    file, prefix, start, end,
    entries: found ? lines.slice(from + 1, to) : [],
    rest: found ? [...lines.slice(0, from), ...lines.slice(to + 1)] : lines
  };
}

function writeBlock({ file, start, end, rest }, entries) {
  const kept = [...rest];
  while (kept.length > 0 && kept.at(-1) === '') kept.pop();
  const block = entries.length > 0 ? [start, ...entries, end] : [];
  mkdirSync(dirname(file), { recursive: true });
  const all = [...kept, ...block];
  writeFileSync(file, all.length > 0 ? `${all.join('\n')}\n` : '');
}

/** Another worktree of this repository shares `info/exclude`; is UDS installed for personal use there too? */
function usedByAnotherWorktree(projectPath, prefix) {
  const here = resolve(git(['rev-parse', '--show-toplevel'], projectPath).trim());
  return git(['worktree', 'list', '--porcelain'], projectPath).split('\n')
    .filter((line) => line.startsWith('worktree '))
    .map((line) => resolve(line.slice('worktree '.length)))
    .some((root) => root !== here && isPersonalInstall(join(root, prefix)));
}

/**
 * Remember what git sees now; when the process ends, hide what this command created, or drop the list if it uninstalled UDS.
 * On exit rather than at the end of the command, because `init` and `update` end in many places, most by `process.exit`.
 */
export function trackPersonalInstall(projectPath) {
  const before = readStatus(projectPath);
  process.once('exit', () => {
    const msg = t().commands.personal;
    try {
      finish(projectPath, before, msg);
    } catch (e) {
      console.error(chalk.red(`  ${msg.failed.replace('{error}', e.message)}`));
      process.exitCode = 1;
    }
  });
}

function finish(projectPath, before, msg) {
  if (!isPersonalInstall(projectPath)) {
    if (existsSync(getManifestPath(projectPath))) return;
    const block = excludeBlock(projectPath);
    if (block.entries.length === 0 || usedByAnotherWorktree(projectPath, block.prefix)) return;
    writeBlock(block, []); // wire:personal-uninstall-removes-block
    console.log(chalk.gray(`  ${msg.removed.replace('{file}', block.file)}`));
    return;
  }
  const after = readStatus(projectPath);
  const created = [...after.untracked].filter((path) => !before.untracked.has(path));
  if (created.length > 0) {
    const block = excludeBlock(projectPath);
    const added = collapseCreated(created, before.untracked).map(toPattern).filter((line) => !block.entries.includes(line));
    writeBlock(block, [...block.entries, ...added]);
    console.log();
    console.log(chalk.green(`  ${msg.hidden.replace('{count}', created.length).replace('{file}', block.file)}`));
    for (const line of added) console.log(chalk.gray(`    ${line}`));
  }
  const touched = [...after.changed].filter((path) => !before.changed.has(path));
  if (touched.length > 0) {
    console.log(chalk.yellow(`  ${msg.trackedChanged}`));
    for (const path of touched) console.log(chalk.yellow(`    ${path}`));
  }
}
