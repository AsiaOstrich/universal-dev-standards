/**
 * The pre-commit half of `--no-git-hooks` / `--git-hooks`.
 *
 * `--no-git-hooks` turns off every git hook UDS installs. The commit-msg half lives in commit-msg-hook.js; this is the
 * pre-commit check and the `core.hooksPath` that `uds init` points at `.husky` for a Node project. What may be deleted is
 * decided by the same code `uds uninstall` uses, so the adopter's own lines in a shared file stay.
 */

import { execFileSync } from 'child_process';
import { existsSync, readFileSync, readdirSync, rmdirSync } from 'fs';
import { join, resolve } from 'path';
import { getLocalHooksPathConfig, hookRunsUdsCheck } from './git-hooks.js';
import { GIT_HOOKS_KEY } from './commit-msg-hook.js';
import { uninstallPreCommit } from '../uninstallers/hook-uninstaller.js';

const PRE_COMMIT_FILES = ['.husky/pre-commit', '.git/hooks/pre-commit'];

/** Has the project turned the pre-commit check off? A 7.2 project that only recorded `commitMsg` has not. */
export function preCommitDisabled(manifest) {
  return manifest?.[GIT_HOOKS_KEY]?.preCommit === 'off';
}

const runsCheck = (projectPath, rel) => {
  try { return hookRunsUdsCheck(readFileSync(join(projectPath, rel), 'utf-8')); } catch { return false; }
};

/**
 * Take UDS's pre-commit check out, and unset `core.hooksPath` when it points at a `.husky` with nothing left in it.
 * @param {string} projectPath
 * @param {{manifest?: object|null, plan?: boolean, alsoGone?: string[]}} [opts] - `plan` writes nothing; `alsoGone` names
 *   files in `.husky` that the caller is removing too (only needed for `plan`, when they are still on disk)
 * @returns {{removed: string[], kept: string[], unwired: boolean, errors: string[]}}
 */
export function turnOffPreCommit(projectPath, { manifest = null, plan = false, alsoGone = [] } = {}) {
  const before = PRE_COMMIT_FILES.filter((rel) => runsCheck(projectPath, rel));
  if (before.length === 0) return { removed: [], kept: [], unwired: false, errors: [] };

  const result = uninstallPreCommit(projectPath, { manifest, dryRun: plan });
  const kept = plan ? [] : before.filter((rel) => runsCheck(projectPath, rel));
  const removed = before.filter((rel) => !kept.includes(rel));

  let unwired = false;
  const huskyDir = join(projectPath, '.husky');
  const configured = getLocalHooksPathConfig(projectPath);
  if (configured && resolve(projectPath, configured) === resolve(huskyDir)) {
    const gone = [...result.deletedPaths, ...alsoGone];
    const left = existsSync(huskyDir) ? readdirSync(huskyDir).filter((name) => !gone.includes(`.husky/${name}`)) : [];
    if (left.length === 0) {
      unwired = true;
      if (!plan) {
        try {
          execFileSync('git', ['config', '--local', '--unset', 'core.hooksPath'], { cwd: projectPath, stdio: 'pipe' });
          if (existsSync(huskyDir)) rmdirSync(huskyDir); // empty by the test above; rmdir refuses anything else
        } catch (e) {
          unwired = false;
          result.errors.push(`core.hooksPath: ${e.message}`);
        }
      }
    }
  }
  return { removed, kept, unwired, errors: result.errors };
}

/** Say what `turnOffPreCommit` did, one line per outcome. */
export function reportPreCommitOff(result, common, { plan = false, colour, log = console.log }) {
  const line = (paint, key, file = '') => log(paint(`  ${common[key].replace('{file}', file)}`));
  for (const file of result.removed) line(plan ? colour.cyan : colour.green, plan ? 'preCommitWouldRemove' : 'preCommitRemoved', file);
  for (const file of result.kept) line(colour.yellow, 'preCommitKeptDisabled', file);
  if (result.unwired) line(plan ? colour.cyan : colour.green, plan ? 'hooksPathWouldUnset' : 'hooksPathUnset');
  for (const error of result.errors) log(colour.red(`  ✗ ${error}`));
  if (result.removed.length + result.kept.length + result.errors.length === 0) line(colour.gray, 'preCommitDisabled');
}
