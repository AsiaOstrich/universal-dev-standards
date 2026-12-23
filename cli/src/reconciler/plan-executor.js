/**
 * Plan Executor
 * Executes a ReconciliationPlan by performing file operations.
 *
 * Reuses existing UDS installers where possible:
 * - copyStandard() for standard/option files
 * - writeIntegrationFile() for integration files
 * - installSkillsToMultipleAgents() for skills
 * - installCommandsToMultipleAgents() for commands
 *
 * Each action is executed independently — single failures don't block the rest.
 */

import { existsSync, unlinkSync, rmSync, statSync, readFileSync, writeFileSync } from 'fs';
import { UDS_MARKERS } from '../core/constants.js';
import { tryLocateMarkerBlock } from '../utils/marker-locator.js';
import { join, dirname } from 'path';
import { copyStandard } from '../utils/copier.js';
import { copyFileSyncRetrying, mkdirSyncRetrying } from '../utils/transient-fs.js';
import {
  writeIntegrationFile,
  buildToolIntegrationConfig,
  writeAgentsMdSummary,
  buildAgentsMdSummaryConfig
} from '../utils/integration-generator.js';
import {
  installSkillsToMultipleAgents,
  installCommandsToMultipleAgents
} from '../utils/skills-installer.js';
import { writeManifest, mergeInstalledNames } from '../core/manifest.js';
import { getRepositoryInfo, isShippedFilename } from '../utils/registry.js';
import { displayLanguageToLocale } from '../utils/locale.js';
import { computeFileHash, pruneIntegrationFileHashes } from '../utils/hasher.js';
import { createBackup, cleanupBackups, finalizeBackup } from './backup-manager.js';
import { bookkeepingFiles } from './install-roots.js';
import { alignRecordedVersions } from './recorded-versions.js';
import { shouldRecordShipped } from '../utils/downgrade-guard.js';
import { replaceSkillHashesForInstalled } from '../utils/skill-hash-ownership.js';
import { capabilityTierOfManifest } from '../utils/capability-layers.js';

/**
 * @typedef {Object} ExecutionResult
 * @property {boolean} success - Overall success
 * @property {string|null} backupId - Backup ID if created
 * @property {Array<{ action: import('./diff-engine.js').PlanAction, success: boolean, error?: string }>} results
 * @property {Object} updatedManifest - The manifest after execution
 * @property {Object} summary - { succeeded, failed, skipped }
 */

/**
 * Execute a reconciliation plan.
 *
 * @param {string} projectPath - Project root
 * @param {import('./diff-engine.js').ReconciliationPlan} plan - Plan to execute
 * @param {Object} manifest - Current manifest
 * @param {Object} [options]
 * @param {boolean} [options.backup=true] - Create backup before executing
 * @param {boolean} [options.dryRun=false] - Log actions without executing
 * @param {Function} [options.onAction] - Callback for each action: (action, index, total) => void
 * @returns {Promise<ExecutionResult>}
 */
export async function executePlan(projectPath, plan, manifest, options = {}) {
  const { backup = true, dryRun = false, onAction } = options;
  const results = [];
  let backupId = null;
  let backupCleanup = null;
  const updatedManifest = { ...manifest };

  // Ensure hash containers exist
  if (!updatedManifest.fileHashes) updatedManifest.fileHashes = {};
  if (!updatedManifest.skillHashes) updatedManifest.skillHashes = {};
  if (!updatedManifest.commandHashes) updatedManifest.commandHashes = {};
  if (!updatedManifest.integrationBlockHashes) updatedManifest.integrationBlockHashes = {};

  if (plan.actions.length === 0) {
    return {
      success: true,
      backupId: null,
      results: [],
      updatedManifest,
      summary: { succeeded: 0, failed: 0, skipped: 0 }
    };
  }

  // Create backup
  if (backup && !dryRun) {
    // XSPEC-454 R1: the Skills and Commands installers also rewrite `.manifest.json` in each target
    // folder. No plan action names it, so it has to be watched explicitly or a rollback leaves the new one.
    const bookkeeping = bookkeepingFiles(projectPath, manifest, {
      skills: plan.actions.some((a) => a.category === 'skill'),
      commands: plan.actions.some((a) => a.category === 'command')
    });
    const backupResult = createBackup(projectPath, plan, { alsoWatch: bookkeeping });
    // Abort if ANY planned path could not be backed up — not only if every one
    // failed.
    //
    // The old condition required `backedUp.length === 0`, so a run that backed
    // up 74 paths and failed on 55 proceeded silently and overwrote all 55 with
    // no rollback point. One success was enough to hide any number of failures:
    // the same aggregate-masks-partial-failure shape this repo keeps finding.
    // Those 55 were the skill directories, which failed on every platform
    // because the backup called `copyFileSync` on a directory. With that fixed
    // this branch should be rare — and when it does fire, refusing to overwrite
    // a file we could not copy first is the whole point of taking a backup.
    // (XSPEC-382 R6)
    if (backupResult.errors.length > 0) {
      return {
        success: false,
        backupId: null,
        results: [{ action: { type: 'backup', path: '' }, success: false, error: backupResult.errors.join('; ') }],
        updatedManifest,
        summary: { succeeded: 0, failed: 1, skipped: plan.actions.length }
      };
    }
    backupId = backupResult.backupId;

    // Clean up old backups. The result is returned so the command can name what was removed (XSPEC-475 R2).
    backupCleanup = cleanupBackups(projectPath);
  }

  // Execute actions
  // Group skill and command actions for batch installation
  const skillActions = [];
  const commandActions = [];
  const otherActions = [];

  for (const action of plan.actions) {
    if (action.category === 'skill') {
      skillActions.push(action);
    } else if (action.category === 'command') {
      commandActions.push(action);
    } else {
      otherActions.push(action);
    }
  }

  // Execute non-skill/command actions individually
  let actionIndex = 0;
  const totalActions = plan.actions.length;

  for (const action of otherActions) {
    if (onAction) onAction(action, actionIndex++, totalActions);

    if (dryRun) {
      results.push({ action, success: true, dryRun: true });
      continue;
    }

    const result = await executeAction(projectPath, action, updatedManifest);
    results.push(result);
  }

  // Batch execute skills
  if (skillActions.length > 0) {
    if (onAction) onAction({ type: 'batch', category: 'skill', path: 'skills' }, actionIndex++, totalActions);

    if (!dryRun) {
      const skillResults = await executeSkillBatch(projectPath, skillActions, updatedManifest);
      results.push(...skillResults);
    } else {
      for (const a of skillActions) {
        results.push({ action: a, success: true, dryRun: true });
      }
    }
  }

  // Batch execute commands
  if (commandActions.length > 0) {
    if (onAction) onAction({ type: 'batch', category: 'command', path: 'commands' }, actionIndex++, totalActions);

    if (!dryRun) {
      const cmdResults = await executeCommandBatch(projectPath, commandActions, updatedManifest);
      results.push(...cmdResults);
    } else {
      for (const a of commandActions) {
        results.push({ action: a, success: true, dryRun: true });
      }
    }
  }

  // Record the version we just reconciled to — but only on a clean run, mirroring
  // `uds update`'s rule (a partial failure must stay retryable).
  //
  // Without this the reconciler applied everything and advanced nothing: the repo
  // still recorded 6.1.0, `uds check` still said "behind the latest release", and
  // the weekly staleness scout — which reads exactly `upstream.version` — kept
  // reporting the repo as stale after a fully successful reconcile. (XSPEC-343 R2)
  if (!dryRun && results.every(r => r.success)) {
    // XSPEC-475 R6: a clean reconcile leaves the skills and commands exactly as this UDS ships them (the plan covers every
    // difference), so the versions recorded for them move with it - also when no file needed rewriting.
    alignRecordedVersions(updatedManifest); // wire:apply-aligns-versions
    const version = getRepositoryInfo()?.standards?.version;
    // Forward only (#308): an older uds never records itself over a newer project's version.
    if (version && shouldRecordShipped(updatedManifest.upstream?.version, version)) {
      updatedManifest.upstream = {
        ...(updatedManifest.upstream || {}),
        version,
        installed: new Date().toISOString().split('T')[0]
      };
    }
  }

  // Write updated manifest
  if (!dryRun) {
    try {
      // XSPEC-418 R6: catches any stale whole-file entry for an integration
      // file this particular plan didn't touch (e.g. `--plan --skills` never
      // reaches executeMigrateBlock), not just the one this run might
      // otherwise have added.
      pruneIntegrationFileHashes(updatedManifest);
      writeManifest(updatedManifest, projectPath);
    } catch (err) {
      results.push({
        action: { type: 'update', category: 'manifest', path: '.standards/manifest.json' },
        success: false,
        error: `Failed to write manifest: ${err.message}`
      });
    }
    // XSPEC-454 R1: now that the step is over — whether or not that last write worked — record what it
    // created and what the manifest became. This has to stay after the manifest write: the chain between
    // consecutive backups is "the manifest this step left == the manifest the next step started from".
    finalizeBackup(projectPath, backupId);
  }

  const summary = {
    succeeded: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    skipped: 0
  };

  return {
    success: summary.failed === 0,
    backupId,
    backupCleanup,
    results,
    updatedManifest,
    summary
  };
}

/**
 * Execute a single action.
 */
async function executeAction(projectPath, action, manifest) {
  try {
    switch (action.type) {
      case 'create':
      case 'update':
        return await executeCreateOrUpdate(projectPath, action, manifest);
      case 'delete':
        return executeDelete(projectPath, action, manifest);
      case 'migrate_block':
        return executeMigrateBlock(projectPath, action, manifest);
      default:
        return { action, success: false, error: `Unknown action type: ${action.type}` };
    }
  } catch (err) {
    return { action, success: false, error: err.message };
  }
}

/**
 * Execute a create or update action for standards/options.
 */
async function executeCreateOrUpdate(projectPath, action, manifest) {
  if (action.category === 'standard' || action.category === 'option') {
    const sourcePath = action.details?.sourcePath;
    if (!sourcePath) {
      // No absolute path was resolved, so fall back to copyStandard, which walks
      // bundled → repo → download. Two kinds of entry arrive here.
      const metadata = action.details?.metadata;
      let sourceStr = null;
      let targetDir = '.standards';

      if (metadata?.extensionSource) {
        // An entry from `manifest.extensions`. It is resolved from the installed
        // package (`bundled/extensions/`, shipped since XSPEC-452) — never from GitHub.
        // `copyStandard` hands any `extensions/` path to `copyExtension`, which fails
        // by name when the package lacks the file, instead of downloading it.
        //
        // History: before XSPEC-452 the published package had no `extensions/`, so
        // `sourcePath` was null for every adopter who did not install from a source
        // checkout, and this function answered "No source path available" for a file it
        // could fetch from GitHub. The legacy update path (`update.js`, "Update
        // extensions") was the one that worked — only because it fell back to a
        // download. (XSPEC-343)
        sourceStr = metadata.extensionSource;
      } else if (metadata?.registryEntry) {
        const source = metadata.registryEntry.source;
        sourceStr = typeof source === 'string'
          ? source
          : (source?.[metadata.format] || source?.ai || source?.human);
        targetDir = action.category === 'option' ? dirname(action.path) : '.standards';
      }

      if (sourceStr) {
        const result = await copyStandard(sourceStr, targetDir, projectPath);
        if (result.success) {
          // Update hash in manifest
          const hashInfo = computeFileHash(join(projectPath, action.path));
          if (hashInfo) {
            const normalizedPath = action.path.replace(/\\/g, '/');
            manifest.fileHashes[normalizedPath] = {
              ...hashInfo,
              installedAt: new Date().toISOString()
            };
          }
          return { action, success: true };
        }
        return { action, success: false, error: result.error };
      }
      return { action, success: false, error: 'No source path available' };
    }

    // Direct copy from resolved source
    const targetPath = join(projectPath, action.path);
    // Same retry and the same "permission denied" wording as the copy `uds init` does (board #77): a bare
    // mkdirSync / copyFileSync here printed Node's own "EACCES: permission denied, copyfile" text and gave up on the first lock.
    mkdirSyncRetrying(dirname(targetPath));
    copyFileSyncRetrying(sourcePath, targetPath);

    // Update hash in manifest
    const hashInfo = computeFileHash(targetPath);
    if (hashInfo) {
      const normalizedPath = action.path.replace(/\\/g, '/');
      manifest.fileHashes[normalizedPath] = {
        ...hashInfo,
        installedAt: new Date().toISOString()
      };
    }

    return { action, success: true };
  }

  if (action.category === 'integration') {
    return executeMigrateBlock(projectPath, action, manifest);
  }

  return { action, success: false, error: `Unsupported create/update for category: ${action.category}` };
}

/**
 * Remove the UDS marker block from an integration file, keeping everything else.
 * Deletes the file only when the block was all it held. A file with no UDS block is left alone:
 * nothing in it is ours to delete.
 * @param {string} targetPath
 * @returns {{ok: true} | {ok: false, error: string}}
 */
function removeUdsBlock(targetPath) {
  const content = readFileSync(targetPath, 'utf-8');
  for (const markers of [UDS_MARKERS.markdown, UDS_MARKERS.plaintext]) {
    const found = tryLocateMarkerBlock(content, markers);
    if (!found.ok) {
      return { ok: false, error: `${found.error.message} — left ${targetPath} untouched` };
    }
    if (!found.block) continue;
    let end = found.block.endIdx + markers.end.length;
    if (content[end] === '\n') end += 1;
    const rest = (content.slice(0, found.block.startIdx) + content.slice(end)).replace(/\n{3,}/g, '\n\n');
    if (rest.trim() === '') unlinkSync(targetPath);
    else writeFileSync(targetPath, rest, 'utf-8');
    return { ok: true };
  }
  return { ok: true };
}

/**
 * A standard UDS retired (its registry entry is gone) has just been deleted from `.standards/`: make `manifest.standards` stop naming it.
 *
 * Without this the file went and the name stayed. `uds check` then warned "Manifest entries that match no installed standard ...
 * `uds update` does not prune them: delete them from the "standards" list", and the next `uds update` wrote the same sentence
 * into the adopter's CLAUDE.md ("1 manifest entry could not be matched to an installed file"). Found when `open-work-tracking`
 * stopped being a standard (dev-platform XSPEC-427): the one command that removes the file left the one entry that makes the
 * project look broken.
 *
 * The CLAUDE.md and AGENTS.md blocks are generated from `manifest.standards` by the migrate_block actions. `diffPlan` lists the standards
 * before the integrations, so by the time a block is rewritten the entry is already gone and the block does not name the standard.
 *
 * An entry is dropped when it is the file's path (`ai/standards/x.ai.yaml`) or the id the file is named after (`x`). A standard
 * UDS still ships is never touched: the file is only deleted for it when the manifest does not list it, so there is nothing to drop.
 *
 * @param {Object} manifest - Manifest being rewritten (mutated)
 * @param {string} deletedPath - Path of the deleted file, relative to the project (e.g. `.standards/x.ai.yaml`)
 * @returns {string[]} The manifest entries that were dropped
 */
export function dropRetiredStandardEntries(manifest, deletedPath) {
  if (!Array.isArray(manifest?.standards)) return [];
  const fileName = String(deletedPath || '').replace(/\\/g, '/').split('/').pop();
  if (!fileName || isShippedFilename(fileName)) return [];
  const names = (entry) => {
    if (typeof entry !== 'string') return false;
    const normalized = entry.replace(/\\/g, '/');
    const isThatPath = normalized.split('/').pop() === fileName;
    // the bare id the file is named after: x.ai.yaml (format ai) and x.md (format human) are both "x"
    const isThatId = !normalized.includes('/') && !normalized.includes('.') && normalized === fileName.replace(/\.ai\.yaml$|\.md$/, '');
    return isThatPath || isThatId;
  };
  const dropped = manifest.standards.filter(names);
  manifest.standards = manifest.standards.filter((entry) => !names(entry));
  // The copy of the list that each integration file's config keeps (a snapshot taken when the file was written) names it too.
  for (const config of Object.values(manifest.integrationConfigs || {})) {
    if (Array.isArray(config?.installedStandards)) config.installedStandards = config.installedStandards.filter((entry) => !names(entry));
  }
  return dropped;
}

/**
 * Execute a delete action.
 */
function executeDelete(projectPath, action, manifest) {
  const targetPath = join(projectPath, action.path);

  if (!existsSync(targetPath)) {
    return { action, success: true }; // Already gone
  }

  try {
    const stat = statSync(targetPath);
    if (stat.isDirectory()) {
      rmSync(targetPath, { recursive: true, force: true });
    } else if (action.category === 'integration') {
      // An integration file (CLAUDE.md, AGENTS.md, ...) holds the user's own content around the UDS block.
      // Removing the integration removes the block only; the file goes away only when nothing else is left.
      // Unlinking the whole file deleted text the user wrote (found while fixing issue #269).
      const removed = removeUdsBlock(targetPath);
      if (!removed.ok) return { action, success: false, error: removed.error };
    } else {
      unlinkSync(targetPath);
    }

    // Remove from manifest tracking
    delete manifest.fileHashes[action.path];
    delete manifest.integrationBlockHashes[action.path];
    if (action.category === 'standard') dropRetiredStandardEntries(manifest, action.path);

    return { action, success: true };
  } catch (err) {
    return { action, success: false, error: err.message };
  }
}

/**
 * Execute a migrate_block action for integration files.
 * Uses writeIntegrationFile which handles marker-based section replacement.
 */
function executeMigrateBlock(projectPath, action, manifest) {
  // AGENTS.md tracked as the universal summary rather than a genuine
  // per-tool integration — see desired-state-calculator.js's
  // isToolGenuinelySelected docblock. Written through writeAgentsMdSummary,
  // not writeIntegrationFile, so `--apply` produces the SAME content a plain
  // `uds update` would for this case, instead of the opencode-shaped block a
  // project with no codex/opencode selected never asked for.
  // `diffIntegrations` (diff-engine.js) nests the desired-state metadata
  // under `details.metadata`, not at the top level of `details` — only
  // `toolName`/`format`/the hash fields are copied out. Checking
  // `action.details?.generator` (rather than `action.details?.metadata?.generator`)
  // is silently always false, and this branch would never fire; the
  // fallback below then reads `action.details?.toolName` as `null` (correctly
  // propagated from calculateIntegrations) and fails with "No tool name in
  // action details" — reproduced live via `uds update --apply` E2E
  // (tests/e2e/update-version-advances.test.js) before this fix.
  if (action.details?.metadata?.generator === 'summary') {
    const config = buildAgentsMdSummaryConfig(manifest);
    const result = writeAgentsMdSummary(config, projectPath);
    if (result.success && !result.skipped) {
      if (result.blockHashInfo) {
        manifest.integrationBlockHashes[result.path] = result.blockHashInfo;
      }
      if (manifest.fileHashes) delete manifest.fileHashes[result.path];
      return { action, success: true };
    }
    return { action, success: false, error: result.error };
  }

  const toolName = action.details?.toolName;
  if (!toolName) {
    return { action, success: false, error: 'No tool name in action details' };
  }

  // Build config from manifest for this tool
  const config = buildIntegrationConfig(manifest, toolName);

  const result = writeIntegrationFile(toolName, config, projectPath);
  if (result.skipped) return { action, success: true }; // --no-agents-md: the file is the adopter's
  if (result.success) {
    // Update block hash tracking
    if (result.blockHashInfo) {
      manifest.integrationBlockHashes[result.path] = result.blockHashInfo;
    }
    // XSPEC-418 R6 supersedes the XSPEC-343 R2 fix this replaces. That fix
    // refreshed a whole-file `fileHashes` entry here if one already existed,
    // reasoning that leaving it stale would report the file "modified"
    // forever. Refreshing it does stop that — but a whole-file hash for an
    // integration file disagrees with reality the moment the adopter edits
    // anything OUTSIDE the block, which the marker-based update above
    // deliberately leaves alone; "modified" then fires for content UDS itself
    // says it preserves, and contradicts the same run's block-integrity
    // check. The correct fix is for this path not to be in `fileHashes` at
    // all — it is tracked by the block hash above instead.
    if (manifest.fileHashes) delete manifest.fileHashes[result.path];
    return { action, success: true };
  }

  return { action, success: false, error: result.error };
}

/**
 * After a batch install that succeeded, make the manifest say what the disk now holds: the version of the skills/commands
 * this UDS ships, and the names installed (added to the ones already recorded). XSPEC-475 R6.
 * @param {Object} manifest
 * @param {'skills'|'commands'} kind
 * @param {Object} installResult - from installSkills/CommandsToMultipleAgents
 */
function recordInstalledSet(manifest, kind, installResult) {
  const shipped = getRepositoryInfo()?.skills?.version;
  manifest[kind] = { ...(manifest[kind] || {}) };
  if (shipped && shouldRecordShipped(manifest[kind].version, shipped)) manifest[kind].version = shipped;
  manifest[kind].names = mergeInstalledNames(manifest[kind].names, installResult);
}

/**
 * The outcome of one skill or command action after its batch ran (XSPEC-482 R10).
 *
 * The batch installer answers once for all of them. The old code copied that one answer onto every action and gave
 * no reason, so a read-only skills folder printed "8 failed" and then eight lines of "Unknown error" with neither a path nor a
 * cause, and a skill that had installed fine was counted as failed too. Here each action is judged on its own: it fails when
 * the installer recorded an error for its name (or for its whole agent), and the error says which path and why.
 *
 * @param {Object} action - plan action (category 'skill' or 'command')
 * @param {Object} installResult - from installSkills/CommandsToMultipleAgents
 * @param {'skill'|'command'} kind
 * @returns {{ action: Object, success: boolean, error?: string }}
 */
export function judgeBatchAction(action, installResult, kind) {
  const meta = action.details?.metadata;
  const name = kind === 'skill' ? meta?.skillName : meta?.commandName;
  const installs = (installResult.installations || []).filter(i => !meta?.agent || i.agent === meta.agent);
  const reasons = [];
  for (const inst of installs) {
    if (inst.error) reasons.push(inst.error);
    for (const e of inst.errors || []) {
      if (e && e[kind] === name && e.error) reasons.push(e.error);
    }
  }
  if (reasons.length > 0) return { action, success: false, error: `${action.path}: ${reasons[0]}` };
  if (installResult.success) return { action, success: true };
  if (installs.some(i => (i.installed || []).includes(name))) return { action, success: true };
  return { action, success: false, error: `${action.path}: the installer did not install ${kind} "${name}" and gave no reason` };
}

/**
 * Batch execute skill installations.
 */
async function executeSkillBatch(projectPath, skillActions, manifest) {
  const results = [];

  // Group by create/update vs delete
  const toInstall = skillActions.filter(a => a.type === 'create' || a.type === 'update');
  const toDelete = skillActions.filter(a => a.type === 'delete');

  // Handle deletions
  for (const action of toDelete) {
    const targetPath = join(projectPath, action.path);
    try {
      if (existsSync(targetPath)) {
        rmSync(targetPath, { recursive: true, force: true });
      }
      // XSPEC-454 R2: a deleted skill folder must also lose its hash records. Commands already
      // do this (see executeCommandBatch); skills did not, so each folder removed here stayed in
      // `skillHashes` and `uds check` later called every file in it missing — 26 of them for one project.
      const meta = action.details?.metadata;
      if (meta?.agent && meta?.level && meta?.skillName && manifest.skillHashes) {
        const prefix = `${meta.agent}/${meta.level}/${meta.skillName}/`;
        for (const key of Object.keys(manifest.skillHashes)) {
          if (key.startsWith(prefix)) delete manifest.skillHashes[key];
        }
      }
      results.push({ action, success: true });
    } catch (err) {
      results.push({ action, success: false, error: err.message });
    }
  }

  // Handle installations using batch installer
  if (toInstall.length > 0 && manifest.skills?.installations) {
    const skillNames = [...new Set(
      toInstall.map(a => a.details?.metadata?.skillName).filter(Boolean)
    )];

    if (skillNames.length > 0) {
      try {
        // The locale argument was omitted here while the command path below
        // passes it, so a reconcile silently reinstalled every skill in English.
        // telemetry-server lost 59 zh-TW skill files to this before it was caught,
        // and its manifest went on recording `skills.locale: zh-TW` throughout.
        // Prefer the recorded skills locale; fall back to the display language,
        // which is what `uds update` uses. (XSPEC-343 R2)
        const skillLocale = manifest.skills?.locale
          || displayLanguageToLocale(manifest?.options?.display_language);
        const installResult = await installSkillsToMultipleAgents(
          manifest.skills.installations,
          skillNames,
          projectPath,
          skillLocale,
          // XSPEC-500: the manifest in hand is the plan's copy, so it carries a tier change the one on disk
          // does not have yet.
          { capabilityTier: capabilityTierOfManifest(manifest) } // wire:executor-passes-tier
        );

        // Replace, not merge: files the installer pruned from a rewritten skill must lose their records (#46).
        replaceSkillHashesForInstalled(manifest, installResult);
        // XSPEC-475 R6: the skill files were just rewritten to what this UDS ships, so the records that describe them
        // are brought to match. They were left at the old version and name list (the 6.11.0 -> 6.14 upgrade rewrote about
        // 200 files and still recorded 6.11.0 and no `comprehension-ladder`), and the second command `--skills` was the
        // only way to make the manifest agree with the disk.
        if (installResult.success) {
          recordInstalledSet(manifest, 'skills', installResult); // wire:apply-records-skills
        }

        for (const action of toInstall) {
          results.push(judgeBatchAction(action, installResult, 'skill')); // wire:skill-batch-names-its-failures
        }
      } catch (err) {
        for (const action of toInstall) {
          results.push({ action, success: false, error: `${action.path}: ${err.message}` });
        }
      }
    }
  }

  return results;
}

/**
 * Hash-map key for a command action: `<agent>/<file>`.
 *
 * `commandHashes` is keyed by agent and filename; a plan action carries a
 * project-relative path (`.opencode/command/atdd.md`). Deleting by the wrong key
 * leaves the entry behind and the next `check` reports the file missing.
 */
function commandHashKey(action) {
  const meta = action.details?.metadata;
  if (meta?.agent && meta?.commandName) return `${meta.agent}/${meta.commandName}.md`;
  const parts = action.path.split('/').filter(Boolean);
  const agent = parts[0] ? parts[0].replace(/^\./, '') : null;
  const file = parts[parts.length - 1];
  return agent && file ? `${agent}/${file}` : action.path;
}

/**
 * Batch execute command installations.
 */
async function executeCommandBatch(projectPath, commandActions, manifest) {
  const results = [];

  const toInstall = commandActions.filter(a => a.type === 'create' || a.type === 'update');
  const toDelete = commandActions.filter(a => a.type === 'delete');

  // Handle deletions
  for (const action of toDelete) {
    const targetPath = join(projectPath, action.path);
    try {
      if (existsSync(targetPath)) {
        rmSync(targetPath, { recursive: true, force: true });
      }
      // A deleted file must also lose its hash entry, or the next check calls
      // it missing for good.
      delete manifest.commandHashes[commandHashKey(action)];
      results.push({ action, success: true });
    } catch (err) {
      results.push({ action, success: false, error: err.message });
    }
  }

  // Handle installations
  if (toInstall.length > 0 && manifest.commands?.installations) {
    const commandNames = [...new Set(
      toInstall.map(a => a.details?.metadata?.commandName).filter(Boolean)
    )];

    if (commandNames.length > 0) {
      try {
        const cmdLocale = displayLanguageToLocale(manifest?.options?.display_language);
        const installResult = await installCommandsToMultipleAgents(
          manifest.commands.installations,
          commandNames,
          projectPath,
          cmdLocale
        );

        if (installResult.allFileHashes) {
          // Merge, exactly as the skill path above does.
          //
          // 🔴 This used to delete every key whose prefix matched an agent in the
          // result before merging. That is correct only when the installer
          // reinstalled ALL of that agent's commands — which `uds update`'s own
          // call sites do (they pass `commandNames = null`). Here the plan names a
          // subset, so the wipe threw away the entry for every command the plan did
          // not mention. Measured on 6.9.0 (2026-09-16): a three-file drift turned
          // 51 tracked commands into 3, the other 48 stayed on disk untracked, and
          // `uds check` printed "All command files intact (3 files)" in the same run
          // as "Commands: 51 installed" — tampering with one of the 48 changed
          // neither line.
          Object.assign(manifest.commandHashes, installResult.allFileHashes);
        }
        if (installResult.success) {
          recordInstalledSet(manifest, 'commands', installResult); // wire:apply-records-commands (XSPEC-475 R6)
        }

        for (const action of toInstall) {
          results.push(judgeBatchAction(action, installResult, 'command'));
        }
      } catch (err) {
        for (const action of toInstall) {
          results.push({ action, success: false, error: `${action.path}: ${err.message}` });
        }
      }
    }
  }

  return results;
}

/**
 * Build integration generation config from manifest.
 *
 * Delegates to the shared builder so the reconciler and `uds update` generate the
 * same block. The private copy that used to live here omitted `categories`,
 * defaulted the output language to English, and read `integrationConfigs` by tool
 * key when the manifest stores it by file name — so reconciling a repo silently
 * dropped sections the normal update path always wrote. (XSPEC-343 R2)
 */
function buildIntegrationConfig(manifest, toolName) {
  return {
    ...buildToolIntegrationConfig(manifest, toolName),
    format: manifest.format || 'ai'
  };
}
