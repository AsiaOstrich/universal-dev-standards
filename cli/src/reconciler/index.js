/**
 * UDS Declarative State Reconciliation (DSR)
 *
 * Public API — analogous to Terraform's plan/apply workflow:
 *
 *   1. reconcile(projectPath)      — Full pipeline: migrate → scan → diff → execute
 *   2. plan(projectPath)           — Dry-run: returns the plan without executing
 *   3. rollbackLast(projectPath)   — Restore from the most recent backup
 *
 * Usage:
 *   import { reconcile, plan, rollbackLast } from './reconciler/index.js';
 *
 *   // Preview what would change
 *   const { plan } = await plan(projectPath);
 *   console.log(formatPlan(plan));
 *
 *   // Apply changes
 *   const result = await reconcile(projectPath);
 *
 *   // Undo
 *   const rollbackResult = rollbackLast(projectPath);
 */

import { readManifest, writeManifest, needsMigration, migrateStandardsPathsToIds } from '../core/manifest.js';
import { migrateAndBackfill } from './manifest-migrator.js';
import { calculateDesiredState } from './desired-state-calculator.js';
import { scanActualState, legacyDiscovery } from './actual-state-scanner.js';
import { computeDiff, createEmptyPlan } from './diff-engine.js';
import { executePlan } from './plan-executor.js';
import { rollback } from './backup-manager.js';
import { pruneForeignSkillHashes } from '../utils/skill-hash-ownership.js';
import { withCapabilityTier, capabilityTierOfManifest } from '../utils/capability-layers.js';
import { pruneForeignCommandHashes } from '../utils/command-hash-ownership.js';
import { pruneForeignSkillNames, pruneForeignCommandNames } from '../utils/installed-names-ownership.js';

/**
 * Full reconciliation pipeline.
 *
 * @param {string} projectPath - Project root
 * @param {Object} [options]
 * @param {boolean} [options.force=false] - Force update even when hashes match
 * @param {boolean} [options.backup=true] - Create backup before applying
 * @param {Function} [options.onAction] - Progress callback
 * @returns {Promise<{
 *   success: boolean,
 *   plan: import('./diff-engine.js').ReconciliationPlan,
 *   execution: import('./plan-executor.js').ExecutionResult | null,
 *   manifest: Object,
 *   errors: string[]
 * }>}
 */
/**
 * Bring `manifest.fileHashes` in line with files proved byte-identical to what
 * UDS ships (XSPEC-382 R6).
 *
 * Returns the manifest plus a count of entries corrected, or null when nothing
 * needed correcting — so the caller can skip a pointless write.
 *
 * Deliberately narrow. It only ever writes a hash the reconciler computed from
 * disk AFTER proving that disk matches the desired upstream content, so it
 * cannot absorb a hand edit. Widening it to "sync the record to disk" would
 * make `uds check` incapable of ever reporting a modified standard again, which
 * is the one thing that check exists to do.
 */
function reconcileFileHashes(manifest, verifiedPristine) {
  const current = manifest.fileHashes || {};

  // Drop entries 6.7.3 wrote here that do not belong: skill directories and
  // command files are tracked in `skillHashes` / `commandHashes`, and
  // `uds check` validates everything in `fileHashes` with an `isFile()` test,
  // so those entries surfaced as phantom "missing" reports — 52 of them per
  // adopter repo. Fixing the writer does not remove what it already wrote, and
  // there is no other path that would: a bad key is never revisited because
  // nothing on disk corresponds to it. (XSPEC-382 R7)
  const stale = Object.keys(current).filter(
    (k) => k.startsWith('.claude/skills/') || k.startsWith('.claude/commands/')
  );

  // XSPEC-454 R2 step 1: forget skillHashes records that were never UDS's (see
  // utils/skill-hash-ownership.js). They are not harmless: once `uds check` counts a missing
  // skill file against the verdict, a record for a folder an older update already removed
  // would fail the project for a file nobody can restore. This runs on every apply, plan empty
  // or not, so an existing project is corrected by its next `uds update --apply` with nothing
  // for the adopter to do.
  const skillProbe = { skillHashes: { ...(manifest.skillHashes || {}) } };
  const foreignSkillKeys = pruneForeignSkillHashes(skillProbe);
  // ...and the same for command records that name a command UDS does not ship.
  const commandProbe = { commandHashes: { ...(manifest.commandHashes || {}) } };
  const foreignCommandKeys = pruneForeignCommandHashes(commandProbe);

  // XSPEC-456 R4: and the NAME lists. The hash records above were cleaned and these were not, so a
  // project could read "56 skills installed, 61 skills named". Ownership test only (no disk test): the
  // plan below is what installs or removes files, and a name is judged against what UDS ships.
  const namesProbe = {
    skills: { names: [...(manifest.skills?.names || [])] },
    commands: { names: [...(manifest.commands?.names || [])] }
  };
  const namesBefore = { skills: namesProbe.skills.names.length, commands: namesProbe.commands.names.length };
  pruneForeignSkillNames(namesProbe, '');
  pruneForeignCommandNames(namesProbe, '');
  const foreignSkillNames = namesBefore.skills - namesProbe.skills.names.length;
  const foreignCommandNames = namesBefore.commands - namesProbe.commands.names.length;

  if (!verifiedPristine?.length && stale.length === 0 && foreignSkillKeys.length === 0 && foreignCommandKeys.length === 0
    && foreignSkillNames === 0 && foreignCommandNames === 0) return null;

  const kept = Object.fromEntries(Object.entries(current).filter(([k]) => !stale.includes(k)));
  const corrected = {};
  let count = stale.length + foreignSkillKeys.length + foreignCommandKeys.length + foreignSkillNames + foreignCommandNames;

  for (const entry of verifiedPristine || []) {
    const key = entry.path.replace(/\\/g, '/');
    const recorded = kept[key];
    if (recorded && recorded.hash === entry.hash && recorded.size === entry.size) continue;
    corrected[key] = {
      hash: entry.hash,
      size: entry.size,
      installedAt: new Date().toISOString()
    };
    count++;
  }

  if (count === 0) return null;
  return {
    manifest: {
      ...manifest,
      fileHashes: { ...kept, ...corrected },
      ...(foreignSkillKeys.length > 0 ? { skillHashes: skillProbe.skillHashes } : {}),
      ...(foreignCommandKeys.length > 0 ? { commandHashes: commandProbe.commandHashes } : {}),
      ...(foreignSkillNames > 0 ? { skills: { ...manifest.skills, names: namesProbe.skills.names } } : {}),
      ...(foreignCommandNames > 0 ? { commands: { ...manifest.commands, names: namesProbe.commands.names } } : {})
    },
    count
  };
}

/**
 * A copy of `manifest` with extra standards listed (XSPEC-458 R3, `uds update --add-standard`).
 *
 * The reconciler treats a file under `.standards/` that the manifest does not list as surplus and
 * deletes it, so a standard the user picks has to be in the manifest the plan is computed from AND
 * in the manifest the executor writes back. Both are this copy. The manifest ON DISK is not touched
 * here: the backup the executor takes holds the old one, which is what lets one `--rollback` take
 * the standard out again.
 *
 * The list is put through the same normalisation `readManifest` applies on every read (registry ids
 * sorted, option paths after them). That is not tidiness: the integration blocks (CLAUDE.md,
 * AGENTS.md) are generated from this list, and their text depends on its order. Generated from an
 * un-normalised copy, the block would differ from what the next run expects of the manifest as
 * written, and `--plan` would still show "migrate block" after a successful `--apply`.
 *
 * @param {Object} manifest
 * @param {string[]} [ids] - Registry ids to add
 * @returns {Object}
 */
export function withAddedStandards(manifest, ids = []) {
  if (!manifest || ids.length === 0) return manifest;
  const listed = new Set(manifest.standards || []);
  const added = ids.filter(id => !listed.has(id));
  if (added.length === 0) return manifest;
  return { ...manifest, standards: migrateStandardsPathsToIds([...(manifest.standards || []), ...added]) };
}

/**
 * The change of capability tier a run makes (XSPEC-500 R3): what the manifest on disk records, and what the
 * manifest this run works from records. null when they are the same.
 *
 * @param {Object|null} before - manifest as read from disk
 * @param {Object|null} after - manifest the run works from
 * @returns {{from: string, to: string, source: string|null}|null}
 */
export function capabilityTierChangeBetween(before, after) {
  if (!before || !after) return null;
  const from = capabilityTierOfManifest(before);
  const to = capabilityTierOfManifest(after);
  return from === to ? null : { from, to, source: after.skills?.capabilityTierSource || null };
}

export async function reconcile(projectPath, options = {}) {
  const { force = false, backup = true, onAction, addStandards = [], capabilityTier = null, capabilityTierSource } = options;
  const errors = [];

  // Step 1: Get manifest (migrate if needed, or discover from legacy)
  const { manifest: diskManifest, migrationErrors } = await getManifest(projectPath);
  // XSPEC-500 R3: a change of capability tier is carried by this copy, like a standard added with --add-standard.
  const manifest = withCapabilityTier(withAddedStandards(diskManifest, addStandards), capabilityTier, capabilityTierSource);
  const capabilityTierChange = capabilityTierChangeBetween(diskManifest, manifest);
  if (migrationErrors.length > 0) errors.push(...migrationErrors);
  if (!manifest) {
    return {
      success: false,
      plan: createEmptyPlan(),
      execution: null,
      manifest: null,
      errors: [...errors, 'No manifest found and legacy discovery failed']
    };
  }

  // Step 2: Calculate desired state
  const desired = calculateDesiredState(projectPath, manifest);

  // Step 3: Scan actual state
  const actual = scanActualState(projectPath, manifest);

  // Step 4: Compute diff
  const reconciliationPlan = computeDiff(desired, actual, { force });

  // Step 4b: correct any stale recorded hashes for files already pristine.
  //
  // This runs BEFORE the empty-plan early return on purpose. A manifest whose
  // only problem is a stale hash produces zero actions, and the old early
  // return meant it was never written — so `uds check` reported a byte-perfect
  // file as modified with no path back through normal use. (XSPEC-382 R6)
  // `manifest` above is destructured const, so carry the corrected copy in its
  // own binding rather than reassigning it.
  const hashFix = reconcileFileHashes(manifest, reconciliationPlan.verifiedPristine);
  const effectiveManifest = hashFix ? hashFix.manifest : manifest;
  // With a non-empty plan the executor writes `effectiveManifest` itself, AFTER it has taken its backup.
  // Writing it here first would put the hash correction into the backup's "before" copy, so a rollback
  // could not give back the manifest byte for byte (XSPEC-454 R1).
  if (hashFix && reconciliationPlan.actions.length === 0) writeManifest(effectiveManifest, projectPath);
  // XSPEC-458 R3: a chosen standard whose file is already on disk, byte for byte, produces no action —
  // and with no action the executor never writes the manifest, so the choice would be lost and the next
  // run would call that file surplus. Record it. (Nothing but the manifest changes, so there is no
  // file for a backup to protect.)
  if (addStandards.length > 0 && !hashFix && manifest !== diskManifest && reconciliationPlan.actions.length === 0) {
    writeManifest(effectiveManifest, projectPath);
  }
  // XSPEC-500 R3: the same for a change of capability tier. Today no skill ships a tier overlay, so a change of
  // tier usually rewrites nothing; with no action the executor never writes the manifest, and the choice would be
  // lost and offered again by the next run.
  if (capabilityTierChange && !hashFix && reconciliationPlan.actions.length === 0) {
    writeManifest(effectiveManifest, projectPath); // wire:tier-change-recorded
  }

  // Step 5: Execute plan
  if (reconciliationPlan.actions.length === 0) {
    return {
      success: true,
      plan: reconciliationPlan,
      execution: null,
      manifest: effectiveManifest,
      capabilityTierChange,
      hashesCorrected: hashFix?.count ?? 0,
      errors
    };
  }

  const execution = await executePlan(projectPath, reconciliationPlan, effectiveManifest, {
    backup,
    onAction
  });

  return {
    success: execution.success,
    plan: reconciliationPlan,
    execution,
    manifest: execution.updatedManifest,
    capabilityTierChange,
    hashesCorrected: hashFix?.count ?? 0,
    errors: [
      ...errors,
      ...execution.results.filter(r => !r.success).map(r => r.error || 'Unknown error')
    ]
  };
}

/**
 * Plan-only mode: returns what would change without executing.
 *
 * @param {string} projectPath
 * @param {Object} [options]
 * @param {boolean} [options.force=false]
 * @returns {Promise<{
 *   plan: import('./diff-engine.js').ReconciliationPlan,
 *   manifest: Object,
 *   errors: string[]
 * }>}
 */
export async function plan(projectPath, options = {}) {
  const { force = false, addStandards = [], capabilityTier = null, capabilityTierSource } = options;
  const errors = [];

  const { manifest: diskManifest, migrationErrors } = await getManifest(projectPath);
  // XSPEC-458 R3: `--plan --add-standard X` plans from the manifest as it would be with X listed.
  // XSPEC-500 R3: and `--plan` for a new capability tier plans from the manifest as it would be with that tier.
  const manifest = withCapabilityTier(withAddedStandards(diskManifest, addStandards), capabilityTier, capabilityTierSource);
  const capabilityTierChange = capabilityTierChangeBetween(diskManifest, manifest);
  if (migrationErrors.length > 0) errors.push(...migrationErrors);
  if (!manifest) {
    return {
      plan: createEmptyPlan(),
      manifest: null,
      errors: [...errors, 'No manifest found']
    };
  }

  const desired = calculateDesiredState(projectPath, manifest);
  const actual = scanActualState(projectPath, manifest);
  const reconciliationPlan = computeDiff(desired, actual, { force });

  return { plan: reconciliationPlan, manifest, capabilityTierChange, errors };
}

/**
 * Rollback to the most recent backup (or a specific one).
 *
 * @param {string} projectPath
 * @param {string} [backupId] - Specific backup ID (defaults to most recent)
 * @returns {{ success: boolean, restored: string[], errors: string[] }}
 */
export function rollbackLast(projectPath, backupId) {
  return rollback(projectPath, backupId);
}

/**
 * Internal: get a valid, migrated manifest.
 * Falls back to legacy discovery if no manifest exists.
 */
async function getManifest(projectPath) {
  const migrationErrors = [];

  // Try reading existing manifest
  let manifest = readManifest(projectPath);

  if (manifest) {
    // Migrate if needed
    if (needsMigration(manifest)) {
      const result = migrateAndBackfill(projectPath, { backfillHashes: true });
      if (result.errors.length > 0) migrationErrors.push(...result.errors);
      manifest = result.manifest || manifest;
    }
  } else {
    // No manifest — try legacy discovery
    try {
      const discovery = legacyDiscovery(projectPath);
      manifest = discovery.syntheticManifest;
      migrationErrors.push('No manifest found; reconstructed from legacy discovery');
    } catch (err) {
      migrationErrors.push(`Legacy discovery failed: ${err.message}`);
    }
  }

  return { manifest, migrationErrors };
}

// Re-export for convenience
export { formatPlan } from './diff-engine.js';
export { listBackups, createStepBackup, finalizeBackup, cleanupBackups } from './backup-manager.js';
export { migrateAndBackfill } from './manifest-migrator.js';
