import chalk from 'chalk';
import { createSpinner } from '../utils/spinner.js';
import { flushAndExit } from '../utils/flush-and-exit.js';
import { select, confirm as inquirerConfirm, checkbox, Separator } from '@inquirer/prompts';
import { execSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'fs';
import { join, basename, dirname, relative } from 'path';
import { readManifest, writeManifest, copyStandard, copyExtension, isInitialized, getRepoRoot } from '../utils/copier.js';
import { getRepositoryInfo, getAllStandards, getShippableFilenames, getStandardSource } from '../utils/registry.js';
import { getAvailableStandards } from '../utils/available-standards.js';
import {
  printAvailableStandardsSection,
  resolveAddStandardRequest,
  findAddStandardConflict
} from '../utils/available-standards-report.js';
import { computeFileHash, planStandardsRemovals, refreshIntegrationBlockHashes, pruneIntegrationFileHashes } from '../utils/hasher.js';
import { AmbiguousMarkerError } from '../utils/marker-locator.js';
import {
  writeIntegrationFile,
  resolveIntegrationTargetFile,
  writeAgentsMdSummary,
  resolveContentModeForTool,
  generateIntegrationContent,
  refreshSkillMap,
  extractMarkedContent,
  buildToolIntegrationConfig,
  resolveIntegrationLanguage
} from '../utils/integration-generator.js';
import {
  calculateCategoriesFromStandards,
  repairIntegrationConfigCategories,
  arraysEqual,
  getToolFromPath
} from '../utils/reference-sync.js';
import { checkForUpdates } from '../utils/npm-registry.js';
import { pruneForeignSkillHashes, replaceSkillHashesForInstalled } from '../utils/skill-hash-ownership.js';
import { pruneForeignCommandHashes } from '../utils/command-hash-ownership.js';
import { pruneForeignSkillNames, pruneForeignCommandNames } from '../utils/installed-names-ownership.js';
import { commandsUpdatedMessage } from '../utils/update-summary.js';
import { t, setLanguage, isLanguageExplicitlySet, getLanguage } from '../i18n/messages.js';
import { loadOptInRegistry, printOptInHints, recordHintDismissal, clearDismissalsOfEnabledFeatures } from '../utils/opt-in-registry.js';
import { fileURLToPath } from 'url';
import { resolveLanguage, udsrcLanguage } from '../i18n/resolve-language.js';
import { config } from '../utils/config-manager.js';
import {
  getAvailableSkillNames,
  installSkillsToMultipleAgents,
  installCommandsToMultipleAgents,
  deduplicateInstallations,
  getInstalledSkillsInfoForAgent,
  getInstalledCommandsForAgent,
  cleanupDuplicateSkills,
  cleanupLegacyCommands
} from '../utils/skills-installer.js';
import { displayLanguageToLocale, isLocalizedLocale, detectLocaleFromStandards } from '../utils/locale.js';
import { readInstallYaml } from '../utils/config-manager.js';
import { promptDecisionLevel } from '../prompts/decision-records.js';
import { nextSkillMap } from '../utils/skill-map.js';
import { DECISION_KEY, decideDecisionLevel, recordDecisionChoice } from '../utils/decision-records-choice.js';
import { isPromptClosed } from '../utils/prompt-closed.js';
import { capabilityTierOfManifest, CAPABILITY_TIERS } from '../utils/capability-layers.js';
import { resolveCapabilityTier } from '../utils/capability-tier-source.js';
import { skillsAffectedByTierChange, printCapabilityTierPlan, describeTierSource, describeTierNotes } from '../utils/capability-tier-plan.js';
import {
  getAgentDisplayName,
  getAgentConfig,
  getSkillsDirForAgent,
  hasSkillsLevel,
  getCommandsDirForAgent
} from '../config/ai-agent-paths.js';
import { getMarketplaceSkillsInfo } from '../utils/github.js';
import { printSkillNameCollisionWarning } from '../utils/skill-name-collision.js';
import { OPTIONAL_SKILLS, readSkillChoices, resolveSkillName, skillDisplayName } from '../utils/skill-selection.js';
import { printOptionalSkillsSection, fileBasedSkillInstallations } from '../utils/optional-skills-report.js';
import { detectAITools } from '../utils/detector.js';
import { printEndingHints } from '../utils/ending-table.js';
import { planLayerTwo, printLayerPlan, installLayerTwo } from '../utils/layer-install.js';
import { HOOK_CAPABLE_TOOLS, CLAUDE_HOOK_TRUST_BOUNDARY_NOTICE, resolveHookTools, installMissingHooks, diffHookScripts, replaceStaleHookScripts } from '../installers/hooks-installer.js';
import { persistRecorder, mergeRecorderInto, newRecorder, RECORDS_KEY } from '../core/install-records.js';
import { installGateScripts, gateStandardInstalled, GATE_SCRIPTS } from '../utils/gate-scripts.js';
import { migrateLegacyHuskyHook, migrateHuskyBlockWithoutCi, migrateOlderNativeHook } from '../utils/legacy-hook-migration.js';
import { ensureCommitMsgHook, recordGitHooksChoice, reportCommitMsgHook } from '../utils/commit-msg-hook.js';
import { preCommitDisabled, turnOffPreCommit, reportPreCommitOff } from '../utils/pre-commit-choice.js';
import { setupHuskyHook } from './init.js';
import { printHookEntries, printAddStandardHookHint, installedStandardIds } from '../utils/hook-wiring-report.js';
import {
  promptSkillsInstallLocation,
  promptCommandsInstallation
} from '../prompts/init.js';
import {
  reconcile,
  plan as reconcilerPlan,
  rollbackLast,
  formatPlan,
  listBackups,
  createStepBackup,
  finalizeBackup,
  cleanupBackups
} from '../reconciler/index.js';
import { stepWritePaths } from '../reconciler/install-roots.js';
import { alignRecordedVersions, alignUpstreamVersion } from '../reconciler/recorded-versions.js';
import { findNewerProject, refuseOlderCli, shouldRecordShipped } from '../utils/downgrade-guard.js';
import { restoreSingleFile } from './check.js';
import { guardAgainstSelfAdoption } from '../utils/detect-self-adoption.js';
import { resolveIntegrationFile, SUPPORTED_AI_TOOLS, getToolFormat } from '../core/constants.js';
import {
  mergeInstalledNames,
  recordFileProvenance,
  forgetFileProvenance,
  establishProvenance,
  isProvenanceEstablished,
  bumpManifestVersion,
  MARKETPLACE_NAMES_SENTINEL
} from '../core/manifest.js';

/**
 * How aggressive `uds update` is about deleting standards it no longer ships.
 *
 * XSPEC-384 §4 leaves the staging strategy for R2 undecided, so this is the
 * most conservative of the three options on the table and it lives in one named
 * place rather than being spread through the deletion path. Changing this
 * constant is the whole change of default; the alternatives are:
 *
 *   'report-only'  list what would go, delete nothing without --prune  (current)
 *   'ask'          list, and prompt in interactive sessions only
 *   'auto'         delete as part of a normal update
 *
 * It starts at 'report-only' because the change is adopter-visible in the
 * dangerous direction: files that survive today start disappearing. A default
 * that deletes must not arrive in a patch release, and must not arrive at all
 * before someone decides it should.
 */
export const PRUNE_POLICY = 'report-only';

/**
 * Decide whether this run is allowed to delete.
 *
 * `--prune` is deliberately its own flag rather than a use of `--yes`. `--yes`
 * means "don't ask me about the thing I already asked for"; it is set in CI and
 * in scripts, and letting it also authorise deletion would enable the
 * destructive path silently in exactly the unattended environments that cannot
 * notice it. Non-interactive runs therefore never delete unless --prune is
 * explicit. (XSPEC-384 R3)
 *
 * @param {Object} plan - Result of planStandardsRemovals
 * @param {Object} options - Command options
 * @returns {boolean}
 */
export function shouldPrune(plan, options = {}) {
  if (plan.remove.length === 0) return false;
  if (options.prune) return true;
  return PRUNE_POLICY === 'auto';
}

/**
 * Print the removal plan, including its denominator. (XSPEC-384 R3)
 *
 * The counts are not decoration. A report that lists only the files it intends
 * to touch is bit-for-bit identical to a report from a scan that only *saw*
 * those files — which is the failure the previous code shipped for months,
 * silently, because nothing ever printed how many files it had considered.
 *
 * @param {Object} plan - Result of planStandardsRemovals
 * @param {boolean} provenanceWasEstablished - Whether ownership was already known
 * @param {boolean} willDelete - Whether this run is going to act on the plan
 */
export function reportRemovalPlan(plan, provenanceWasEstablished, willDelete = false) {
  if (plan.scanned === 0) return;

  console.log();
  console.log(chalk.gray(
    `  .standards/ examined: ${plan.scanned} file(s) — ` +
    `${plan.census.udsOwned} written by UDS, ` +
    `${plan.census.foreign} not ours, ` +
    `${plan.census.unknown} ownership unknown, ` +
    `${plan.excluded.length} excluded`
  ));
  for (const { path: p, reason } of plan.excluded) {
    console.log(chalk.gray(`    excluded ${p} (${reason})`));
  }

  if (!provenanceWasEstablished) {
    console.log(chalk.gray(
      '    first run with ownership tracking: files installed before this ' +
      'release cannot be attributed yet, so none will be removed.'
    ));
  }

  if (plan.remove.length === 0) {
    if (plan.census.foreign > 0 || plan.census.unknown > 0) {
      console.log(chalk.gray(
        `    kept ${plan.census.foreign + plan.census.unknown} file(s) UDS did not write`
      ));
    }
    return;
  }

  console.log();
  console.log(chalk.yellow(
    `  ${plan.remove.length} file(s) are no longer shipped by UDS` +
    (willDelete ? ' and will be removed:' : ':')
  ));
  for (const { path: p, reason } of plan.remove) {
    console.log(chalk.yellow(`    - ${p}  (${reason})`));
  }
  console.log(chalk.gray(
    willDelete
      ? '    Removing now (--prune). Files UDS did not write are never touched.'
      : '    Not deleted. Re-run with --prune to remove them.'
  ));
}

/**
 * Determine the correct target directory for a standard file.
 * Options standards (e.g., options/unit-testing.ai.yaml) go to .standards/options/,
 * all others go to .standards/.
 */
function getStandardTargetDir(sourcePath) {
  return sourcePath.includes('options/') ? '.standards/options' : '.standards';
}

/**
 * Clean up stale commandHashes entries before merging new ones.
 * Removes old entries for agents that are being updated.
 */
function replaceCommandHashesForUpdatedAgents(commandHashes, newHashes) {
  const updatedPrefixes = new Set(
    Object.keys(newHashes).map(k => k.split('/')[0])
  );
  for (const prefix of updatedPrefixes) {
    for (const key of Object.keys(commandHashes)) {
      if (key.startsWith(prefix + '/')) {
        delete commandHashes[key];
      }
    }
  }
  Object.assign(commandHashes, newHashes);
}

/**
 * Compare two semantic versions
 * @param {string} v1 - First version (e.g., "3.4.0-beta.3")
 * @param {string} v2 - Second version (e.g., "3.3.0")
 * @returns {number} -1 if v1 < v2, 0 if equal, 1 if v1 > v2
 */
function compareVersions(v1, v2) {
  // Parse version into parts: major.minor.patch-prerelease
  const parseVersion = (v) => {
    const [main, prerelease] = v.split('-');
    const [major, minor, patch] = main.split('.').map(Number);
    return { major, minor, patch, prerelease: prerelease || null };
  };

  const p1 = parseVersion(v1);
  const p2 = parseVersion(v2);

  // Compare major.minor.patch
  if (p1.major !== p2.major) return p1.major > p2.major ? 1 : -1;
  if (p1.minor !== p2.minor) return p1.minor > p2.minor ? 1 : -1;
  if (p1.patch !== p2.patch) return p1.patch > p2.patch ? 1 : -1;

  // Same major.minor.patch - compare prerelease
  // No prerelease > prerelease (e.g., 3.4.0 > 3.4.0-beta.1)
  if (!p1.prerelease && p2.prerelease) return 1;
  if (p1.prerelease && !p2.prerelease) return -1;
  if (!p1.prerelease && !p2.prerelease) return 0;

  // Both have prerelease - compare them
  // Order: alpha < beta < rc
  const prereleaseOrder = { alpha: 1, beta: 2, rc: 3 };
  const parsePrerelease = (pr) => {
    const match = pr.match(/^(alpha|beta|rc)\.?(\d+)?$/);
    if (match) {
      return { type: match[1], num: parseInt(match[2] || '0', 10) };
    }
    return { type: pr, num: 0 };
  };

  const pr1 = parsePrerelease(p1.prerelease);
  const pr2 = parsePrerelease(p2.prerelease);

  const order1 = prereleaseOrder[pr1.type] || 0;
  const order2 = prereleaseOrder[pr2.type] || 0;

  if (order1 !== order2) return order1 > order2 ? 1 : -1;
  if (pr1.num !== pr2.num) return pr1.num > pr2.num ? 1 : -1;

  return 0;
}

/**
 * Detect the global package manager used to install UDS.
 * Checks npm_execpath env var first, then falls back to lock-file detection.
 */
function detectGlobalPackageManager() {
  // npm_execpath is set by npm/yarn/pnpm when running scripts
  const execPath = process.env.npm_execpath || '';
  if (execPath.includes('yarn')) return 'yarn';
  if (execPath.includes('pnpm')) return 'pnpm';

  // Check if running under bun
  if (process.versions?.bun) return 'bun';

  return 'npm'; // default
}

/**
 * Build the global install command for universal-dev-standards.
 */
function buildInstallCommand(pm, tag) {
  switch (pm) {
    case 'yarn': return `yarn global add universal-dev-standards${tag}`;
    case 'pnpm': return `pnpm add -g universal-dev-standards${tag}`;
    case 'bun':  return `bun install -g universal-dev-standards${tag}`;
    default:     return `npm install -g universal-dev-standards${tag}`;
  }
}

/**
 * Update CLI to latest version and prompt user to re-run
 * @param {boolean} useBeta - Whether to install beta version
 */
async function updateCliAndExit(useBeta = false) {
  const msg = t().commands.update;
  const spinner = createSpinner(msg.updatingCli).start();

  try {
    // Command is hardcoded - no user input, safe from injection
    const tag = useBeta ? '@beta' : '@latest';
    const pm = detectGlobalPackageManager();
    const installCmd = buildInstallCommand(pm, tag);
    execSync(installCmd, { stdio: 'pipe' });

    spinner.succeed(msg.cliUpdated);
    console.log();
    console.log(chalk.green(msg.rerunUpdate));
    console.log();
    process.exit(0);
  } catch (error) {
    spinner.fail(msg.cliUpdateFailed);
    console.log(chalk.yellow(`  ${msg.permissionIssue}`));
    console.log(chalk.gray(`  ${msg.tryManually}`));
    const pm = detectGlobalPackageManager();
    const manualTag = useBeta ? '@beta' : '';
    console.log(chalk.white(`    ${buildInstallCommand(pm, manualTag)}`));
    console.log(chalk.gray(`    (or: npm install -g universal-dev-standards${manualTag})`));
    console.log();
    process.exit(1);
  }
}

/**
 * Check for new standards available in the registry that are not yet installed
 * @param {Object} manifest - Manifest object
 * @returns {{newStandards: Array<{source: string, name: string}>, count: number}}
 */
function checkNewStandards(manifest) {
  // One definition of "available but not installed", shared with `update --plan`, `check` and
  // `audit --friction` (XSPEC-458 R1). This function used to hold its own copy of that logic, and the
  // reconciler path (`--plan`/`--apply`) held none — so the two paths disagreed about what was missing.
  const { offered } = getAvailableStandards(manifest);
  const newStandards = offered.map(std => ({ source: std.source, name: std.name }));
  return { newStandards, count: newStandards.length };
}

/**
 * Resolve locale for skill / command installation.
 *
 * Resolution order (XSPEC-239 §Req-3 / P1-CLI-2 + P1-CLI-3, XSPEC-533 R2):
 *   1. CLI `--locale` (passed via `options.locale`)
 *   2. `.uds/install.yaml` `locale:`
 *   3. `UDS_LOCALE` env var
 *   4. manifest `options.display_language`
 *   5. `.standards/<lang>.md` file-based detection
 *   6. a manifest that recorded `en` (and no localized standards on disk) stays `'en'`
 *   7. `~/.udsrc` `ui.language` (the same value `uds init -y` and the interface read)
 *   8. `'en'`
 *
 * Steps 4-6 are what the project already recorded: an update must never silently switch the language of an
 * installed project, so they come before `~/.udsrc`. Step 7 only decides a project that recorded no language
 * (installed by an older UDS); a full `uds update` already backfills `display_language` from `~/.udsrc` for such a
 * project, so the skills now follow the same language instead of staying English.
 *
 * Not read here, on purpose: LANG / LC_ALL / LC_MESSAGES. `uds init -y` and the interface read them (after
 * `~/.udsrc`), but the operating system's locale is a weaker signal than a file the user wrote, and an update that
 * followed it would switch the skills of a project nobody asked to switch. `UDS_LOCALE` (step 3) is the explicit
 * per-run choice and keeps the place XSPEC-239 gave it, above what the project recorded.
 *
 * @param {Object} manifest - Project manifest
 * @param {string} projectPath - Project root path
 * @param {Object} [options] - CLI options object (optional, for `--locale`)
 * @returns {string} Locale directory name (e.g., 'zh-TW', 'en')
 */
function resolveLocale(manifest, projectPath, options) {
  // 1. CLI flag wins
  const cliLocale = options?.locale && displayLanguageToLocale(options.locale);
  if (cliLocale && isLocalizedLocale(cliLocale)) return cliLocale;
  if (cliLocale === 'en') return 'en';

  // 2. .uds/install.yaml
  const installYaml = readInstallYaml(projectPath);
  if (installYaml.locale) {
    const fromYaml = displayLanguageToLocale(installYaml.locale);
    if (isLocalizedLocale(fromYaml)) return fromYaml;
    if (fromYaml === 'en') return 'en';
  }

  // 3. UDS_LOCALE env
  if (process.env.UDS_LOCALE) {
    const fromEnv = displayLanguageToLocale(process.env.UDS_LOCALE);
    if (isLocalizedLocale(fromEnv)) return fromEnv;
    if (fromEnv === 'en') return 'en';
  }

  // 4. Manifest
  const recorded = manifest.options?.display_language;
  const fromManifest = displayLanguageToLocale(recorded);
  if (isLocalizedLocale(fromManifest)) {
    return fromManifest;
  }

  // 5. .standards/ detection
  const fromStandards = detectLocaleFromStandards(projectPath);
  if (fromStandards) return fromStandards;

  // 6. A project that recorded English stays English: ~/.udsrc and LANG are not allowed to switch it.
  if (recorded) return 'en';

  // 7. Nothing recorded: ~/.udsrc, as `init -y` and the interface read it → 8. 'en'
  return displayLanguageToLocale(udsrcLanguage()); // wire:update-uses-shared-language-chain
}

/**
 * Update command - update standards to latest version
 * @param {Object} options - Command options
 */
export async function updateCommand(options) {
  const projectPath = process.cwd();

  // Refuse to run inside the UDS source repo itself.
  // See DEC-044 / XSPEC-071 — without this guard `uds update` would overwrite
  // source-of-truth `.standards/` with bundled copies. `--force` bypasses.
  guardAgainstSelfAdoption('update', options, projectPath);

  // Check if initialized first (use default language)
  if (!isInitialized(projectPath)) {
    const common = t().commands.common;
    console.log(chalk.red(common.notInitialized));
    console.log(chalk.gray(`  ${common.runInit}`));
    console.log();
    return;
  }

  // Read manifest
  const manifest = readManifest(projectPath);
  if (!manifest) {
    const common = t().commands.common;
    console.log(chalk.red(common.couldNotReadManifest));
    console.log();
    return;
  }

  // Set UI language based on display_language setting
  // Only override if user didn't explicitly set --ui-lang flag
  if (!isLanguageExplicitlySet()) {
    // The project's recorded language first, then the shared chain (~/.udsrc, LANG, en): the same one bin/uds.js
    // used to pick the screen language before this command ran. It used to fall to 'en' here and undo that.
    setLanguage(resolveLanguage({ project: manifest.options?.display_language })); // wire:update-screen-uses-shared-chain
  }

  // Now get localized messages
  const msg = t().commands.update;

  console.log();
  console.log(chalk.bold(msg.title));
  console.log(chalk.gray('─'.repeat(50)));

  // dev-platform #308 (decision 666甲): an older uds must not write over a project a newer UDS installed. Before every branch
  // below, because nearly all of them write and most run before the version comparison further down. `--plan` still runs
  // (it writes nothing) and says so first; `--rollback` restores the backup the user chose, so it is let through with a note.
  const olderCliMode = options.rollback ? 'note' : options.plan ? 'warn' : 'refuse';
  // `--allow-downgrade` in a newer project is a request to go back to what this uds ships. Read BEFORE any step below can
  // move a version record, because plain `uds update` otherwise sees "recorded >= shipped" and says it is up to date.
  const downgrading = !!options.allowDowngrade && !!findNewerProject(manifest); // wire:allow-downgrade-is-detected
  if (refuseOlderCli(manifest, { command: 'update', allowDowngrade: !!options.allowDowngrade, mode: olderCliMode })) return; // wire:update-refuses-older-cli

  // Hook scripts in scripts/hooks/ (decision 212甲, 2026-10-30). The forms that update the project
  // (`--apply`, `--force`, plain `uds update`) replace the ones that are unmodified copies of an older UDS,
  // after taking a backup, and keep the ones the adopter edited; `--plan` says what they would replace.
  // The forms that are narrowed to something else (`--skills`, `--commands`, `--integrations-only`,
  // `--standards-only`, `--sync-refs`, `--claude-target`) leave them alone and say so, because the symptom of an
  // old script is a hook that quietly does not do what the new version does (6.14.1-beta.1: the
  // dangerous-command hook that never blocked).
  if (!options.withHooks && !options.rollback) {
    if (!hookStepApplies(options)) {
      const stale = diffHookScriptsQuietly(projectPath).stale;
      if (stale.length) {
        console.log(chalk.yellow(`  ! ${stale.length} hook script(s) in scripts/hooks/ are unmodified copies of an older UDS and are NOT updated by this command: ${stale.slice(0, 5).map((x) => x.path).join(', ')}${stale.length > 5 ? ', ...' : ''}`));
        console.log(chalk.gray('    Replace them with:  uds update --apply   (add --plan first to see what changes)'));
        console.log();
      }
    } else if (options.plan) {
      reportHookScriptsForPlan(projectPath);
    }
  }

  // XSPEC-458 R3: `--add-standard <id>` (repeatable) picks standards UDS ships and this project lacks.
  // Judged here, before any mode runs, so an unknown id stops everything instead of being skipped.
  const addStandardIds = [].concat(options.addStandard || []);
  let addStandards = [];
  if (addStandardIds.length > 0) {
    const conflict = findAddStandardConflict(options);
    if (conflict) {
      console.log(chalk.red(conflict));
      console.log();
      process.exitCode = 1;
      return;
    }
    const request = resolveAddStandardRequest(manifest, addStandardIds);
    if (!request.proceed) return;
    if (request.ids.length === 0) {
      console.log(chalk.gray(t().availableStandards.addNothingDone));
      console.log();
      return;
    }
    addStandards = request.ids;
  }

  // Issue #298: `--add-skill <name>` / `--remove-skill <name>` (repeatable) add or remove ONE skill, in every
  // tool folder the project has, and record the choice so no later update undoes it. Judged here, before any mode
  // runs, so an unknown name stops everything instead of being skipped.
  const addSkillNames = [].concat(options.addSkill || []);
  const removeSkillNames = [].concat(options.removeSkill || []);
  if (addSkillNames.length > 0 || removeSkillNames.length > 0) {
    const outcome = await applySkillChoices(projectPath, manifest, options, addSkillNames, removeSkillNames);
    if (!outcome.carryOn) return;
  }

  // XSPEC-537 R3: `--dismiss-hint <code>` records "do not ask again" for one registered feature. A request about this one
  // thing, like --claude-target below: it does not run an update.
  if (options.dismissHint) {
    dismissOptInHint(projectPath, manifest, options.dismissHint, options);
    return;
  }

  // Handle --claude-target option (XSPEC-418 R4): switch an EXISTING
  // installation's claude-code integration target between CLAUDE.md and
  // CLAUDE.local.md, without a full reinstall. Standalone, like --sync-refs
  // below — it does not compose with other update modes/scopes.
  if (options.claudeTarget) {
    await switchClaudeTarget(projectPath, manifest, options.claudeTarget, options);
    return;
  }

  // Handle --with-hooks (added 2026-09-29): install the enforcement hooks that are
  // MISSING from an already-initialized project — the door `uds init --with-hooks`
  // cannot be, because `uds init` refuses to run twice. Standalone like
  // --claude-target and --sync-refs; and like them it honours --plan by writing nothing.
  if (options.withHooks) {
    await updateHooksOnly(projectPath, manifest, options);
    return;
  }

  // `--layers`: set up the checks `uds init` sets up in a new project. Standalone, and `--plan` writes nothing.
  if (options.layers) {
    setUpLayers(projectPath, options);
    return;
  }

  // Handle --sync-refs option.
  // `--plan` is honoured here too. This branch is above the mode dispatch
  // because sync-refs is its own operation rather than a scope of the
  // reconciler — but "above the dispatch" is exactly how --plan got dropped by
  // three other branches, so it passes the flag down instead of assuming.
  if (options.syncRefs) {
    await syncIntegrationReferences(projectPath, manifest, { plan: !!options.plan });
    return;
  }

  // Handle --integrations-only option
  // ⚠️ 這個分支在 --plan 檢查（見下）**之前**，所以必須自己處理 --plan——
  //    否則 `--plan --integrations-only` 會靜默寫檔。2026-07-30 實測踩到：
  //    以該組合驗證 XSPEC-358 的區塊變更時，它改了 machine-setup 的
  //    CLAUDE.md 與 .standards/manifest.json，而旗標文件寫的是 "without executing"。
  if (options.integrationsOnly) {
    await updateIntegrationsOnly(projectPath, manifest, options);
    return;
  }

  // ── Flags come in two axes, and they must not eat each other ──────────
  // // implements XSPEC-372 R1/R2
  //
  //   mode  : --plan / --apply / --force / --rollback   (what to do)
  //   scope : --skills / --commands / --integrations-only / --standards-only
  //
  // These used to sit in one first-match-wins if/return chain with the scope
  // flags first. `--plan --skills` therefore *installed* Skills — the flag
  // documented as "without executing" was dropped with nothing said — and
  // `--apply --skills` upgraded Skills while silently leaving the standards
  // behind, reporting success either way. Both measured 2026-08-10 while
  // upgrading four repos to 6.3.9.
  //
  // Mode is now decided first, and scope narrows it instead of replacing it.
  const scopedToSkills = !!options.skills;
  const scopedToCommands = !!options.commands;

  // A pre-commit line an older UDS wrote asks npm for the bare name `uds`, which
  // is not this project. Fixed here, before any mode below can return early
  // (an up-to-date adopter still has it). A scope flag ALONE (`--skills`, `--commands`, `--standards-only`) stays narrowed;
  // a MODE (`--apply`, `--force`, `--plan`) is never narrowed by one (dev-platform #310, decision 667甲). The hook UDS 5.x ..
  // 6.13.1 wrote ends in `|| true`, so it lets every commit through, and `--apply --skills` left it: the plan the user read
  // and the command it told them to run did not agree. `--plan --skills` now lists the swap, as `--apply --skills` does it.
  const hookMigrationApplies = !scopedToSkills && !scopedToCommands && !options.standardsOnly
    || !!options.apply || !!options.force || !!options.plan; // wire:apply-scoped-migrates-hook
  if (!options.rollback && hookMigrationApplies) {
    migrateLegacyPreCommitHook(projectPath, manifest, { plan: !!options.plan });
  }

  // The git commit-msg hook (decision 659甲). Same gate as the hook migration above, and an explicit --git-hooks /
  // --no-git-hooks is never narrowed by a scope flag: it is a request about this one thing. Without a flag the project's
  // recorded choice decides, so a project that turned the hook off is not given it back by an update.
  if (!options.rollback && (hookMigrationApplies || options.gitHooks !== undefined)) {
    if (options.gitHooks === true) await restorePreCommit(projectPath, manifest, options); // before commit-msg: it may set core.hooksPath
    applyCommitMsgHook(projectPath, manifest, options);
  }

  // XSPEC-537 R2 + R3: the features this project has not turned on and has not said "do not ask again" about, one line each
  // (the hint of the commit-msg hook, #225, is the first row). Same gate as the hook migration above, and the same place the
  // hint of #225 was printed. Information only: it changes no exit code and writes nothing, except that a "do not ask again"
  // for a feature that is on by now is taken away (a real update only).
  if (!options.rollback && hookMigrationApplies) {
    reportOptInHints(projectPath, manifest, options); // wire:update-prints-opt-in-hints
  }

  // How much a decision record must say: asked once, before anything is updated. `--plan` writes nothing, so it does not ask.
  let decisionChoice = null;
  if (!options.rollback && !options.plan && hookMigrationApplies) {
    decisionChoice = await applyDecisionLevel(projectPath, manifest, options, { appliesLater: !!options.apply || !!options.force || downgrading }); // wire:update-decides-decision-level
  }

  if (options.from && !options.rollback) {
    console.log(chalk.yellow('  ! --from names the backup for --rollback; without --rollback it does nothing and is ignored.'));
    console.log();
  }

  // Handle --rollback option (DSR). It restores a whole backup, so a scope
  // flag cannot narrow it — say so rather than appearing to honour it.
  if (options.rollback) {
    if (scopedToSkills || scopedToCommands) {
      console.log(chalk.yellow('  ! --rollback restores a complete backup; --skills/--commands cannot narrow it and are ignored.'));
      console.log();
    }
    await handleRollback(projectPath, options);
    return;
  }

  // XSPEC-500 R3: the capability tier this run asks for (null: nothing asks, the project keeps its own).
  const tierChoice = resolveTierChoice(projectPath, manifest, options);
  if (tierChoice?.abort) return;

  // Handle --plan option (DSR dry-run). Nothing below this line writes.
  if (options.plan) {
    if (!scopedToSkills && !scopedToCommands) {
      await handlePlan(projectPath, options, manifest, addStandards, tierChoice);
    }
    if (scopedToSkills) await planSkills(projectPath, manifest, options, tierChoice);
    if (scopedToCommands) await planCommands(projectPath, manifest, options);
    return;
  }

  // Handle --apply / --force (DSR reconciliation), composing with scope.
  // A scope flag alone still means "only that scope"; combined with a mode it
  // means "that mode, and also that scope" — the reconciler tracks Skills
  // files only when the manifest records them, so `--skills` is not redundant.
  // Going back with `--allow-downgrade` and no mode is an apply: the reconciler compares file contents, so it rewrites what
  // the newer UDS wrote and records this version, whatever the version markers say. A scope keeps its own path below.
  const applyDowngrade = downgrading && !scopedToSkills && !scopedToCommands && !options.standardsOnly; // wire:allow-downgrade-applies
  if (options.apply || options.force || applyDowngrade) {
    await handleReconcile(projectPath, options, { force: !!options.force, addStandards, tierChoice });
    // After the run has taken its backup: written before, `--rollback` could not give the manifest back as it was.
    if (decisionChoice) recordDecisionChoice(projectPath, decisionChoice); // wire:apply-records-decision-level
    if (!scopedToSkills && !scopedToCommands) return;
    // A single scope exits the process on completion; two are chained and exit once.
    await runScopes(projectPath, manifest, options, { skills: scopedToSkills, commands: scopedToCommands });
    return;
  }

  // XSPEC-500 R3: a plain `uds update` (and the scope shortcuts) never executes a plan, so a pending change of
  // capability tier is named here, not applied behind the adopter's back.
  if (tierChoice?.change) {
    const msg = t().commands.capabilityTier;
    console.log(chalk.yellow(msg.pending
      .replace('{from}', tierChoice.change.from).replace('{to}', tierChoice.change.to)
      .replace('{source}', describeTierSource(tierChoice.change.source))));
    for (const line of describeTierNotes(tierChoice.notes)) console.log(chalk.yellow(`  ${line}`));
    console.log();
  }

  // Scope without a mode: the original shortcuts. Both flags mean both scopes —
  // neither may be dropped for the other (the 6.14.0 bug).
  if (scopedToSkills || scopedToCommands) {
    await runScopes(projectPath, manifest, options, { skills: scopedToSkills, commands: scopedToCommands });
    return;
  }

  // Check versions
  const repoInfo = getRepositoryInfo();
  const currentVersion = manifest.upstream.version;
  const latestVersion = repoInfo.standards.version;

  // Check npm registry for newer CLI version (unless --offline)
  if (!options.offline) {
    const npmVersionInfo = await checkForUpdates(latestVersion, {
      checkBeta: options.beta || false
    });

    // If npm has a newer version, ask user what to do
    if (npmVersionInfo.available && !npmVersionInfo.offline) {
      console.log(chalk.cyan('━'.repeat(50)));
      console.log(chalk.cyan.bold(msg.cliUpdateAvailable));
      console.log(chalk.gray(`  ${msg.bundledVersion}: ${latestVersion}`));
      console.log(chalk.gray(`  ${msg.latestOnNpm}: ${npmVersionInfo.latestVersion}`));
      console.log(chalk.cyan('━'.repeat(50)));
      console.log();

      // Ask user what action to take
      if (!options.yes) {
        const action = await select({
          message: msg.whatToDo,
          choices: [
            { name: msg.updateCliFirst, value: 'update-cli' },
            { name: msg.continueWithCurrent, value: 'continue' },
            { name: msg.cancel, value: 'cancel' }
          ]
        });

        if (action === 'update-cli') {
          await updateCliAndExit(options.beta || false);
          return; // Won't reach here due to process.exit
        } else if (action === 'cancel') {
          console.log(chalk.gray(msg.operationCancelled));
          console.log();
          return;
        }
        // action === 'continue' → proceed with bundled version
        console.log();
      }
    }
  }

  console.log(chalk.gray(`${msg.currentVersion}: ${currentVersion}`));
  console.log(chalk.gray(`${msg.latestVersion}:  ${latestVersion}`));
  console.log();

  // Compare versions properly using semver
  const versionComparison = compareVersions(currentVersion, latestVersion);

  if (versionComparison >= 0 && !downgrading) { // wire:allow-downgrade-is-not-up-to-date
    // Current version is same or newer than registry
    console.log(chalk.green(msg.upToDate));
    if (versionComparison > 0) {
      console.log(chalk.gray(`  ${msg.newerVersion.replace('{version}', currentVersion)}`));
    }

    // Still forget records of files that are gone and no longer shipped. An
    // adopter who followed MIGRATION-v6 §2 is on the current version by
    // definition — telling them to run `uds update --prune` and then returning
    // before anything is examined is how the complaint became unclearable.
    const retiredOnLatest = pruneRetiredHashes(manifest, projectPath);
    // XSPEC-454 R2: skill records UDS never owned go the same way (an up-to-date adopter is exactly the
    // one who has nothing else to trigger the correction).
    const foreignSkillsOnLatest = pruneForeignSkillHashes(manifest);
    const foreignCommandsOnLatest = pruneForeignCommandHashes(manifest);
    // XSPEC-456 R4: and the skill / command NAME lists (same reason).
    const namesOnLatestBefore = (manifest.skills?.names?.length ?? 0) + (manifest.commands?.names?.length ?? 0);
    pruneForeignSkillNames(manifest, projectPath);
    pruneForeignCommandNames(manifest, projectPath);
    const foreignNamesOnLatest = namesOnLatestBefore - (manifest.skills?.names?.length ?? 0) - (manifest.commands?.names?.length ?? 0);
    if (retiredOnLatest.length > 0) {
      console.log();
      console.log(chalk.gray(
        `  ${(msg.droppedRetiredHashes || 'Dropped {count} manifest record(s) for files UDS no longer ships and that are already gone:').replace('{count}', retiredOnLatest.length)}`
      ));
      for (const path of retiredOnLatest) {
        console.log(chalk.gray(`    - ${path}`));
      }
    }
    if (foreignSkillsOnLatest.length > 0) {
      console.log();
      console.log(chalk.gray(
        `  ${(msg.droppedForeignSkillHashes || 'Dropped {count} skill record(s) that do not describe files UDS installed.').replace('{count}', foreignSkillsOnLatest.length)}`
      ));
    }
    if (foreignCommandsOnLatest.length > 0) {
      console.log();
      console.log(chalk.gray(
        `  ${(msg.droppedForeignCommandHashes || 'Dropped {count} command record(s) for commands UDS does not ship.').replace('{count}', foreignCommandsOnLatest.length)}`
      ));
    }
    if (foreignNamesOnLatest > 0) {
      console.log();
      console.log(chalk.gray(
        `  ${(msg.droppedForeignNames || 'Dropped {count} skill/command name(s) from the manifest that UDS does not ship or that are not installed.').replace('{count}', foreignNamesOnLatest)}`
      ));
    }
    if (retiredOnLatest.length > 0 || foreignSkillsOnLatest.length > 0 || foreignCommandsOnLatest.length > 0
      || foreignNamesOnLatest > 0) {
      writeManifest(manifest, projectPath);
    }

    // Decision 212甲: a current version record says nothing about the scripts in scripts/hooks/. After the manifest
    // write above, because the hook step reads and writes the manifest itself.
    const hooksOnLatest = hookStepApplies(options) ? runHookScriptStep(projectPath) : { failed: false };
    console.log();
    if (hooksOnLatest.failed) process.exitCode = 1;
    return;
  }

  console.log(chalk.cyan(msg.updateAvailable.replace('{current}', currentVersion).replace('{latest}', latestVersion)));
  console.log();

  // Detect new standards available in the registry
  const { newStandards } = checkNewStandards(manifest);

  // List files to update
  console.log(chalk.gray(msg.filesToUpdate));
  const displayFormat = manifest.format || 'ai';
  const allStdsDisplay = getAllStandards();
  for (const std of manifest.standards) {
    // ID format: resolve to source path for display
    let resolvedStd = std;
    if (!std.includes('/') && !std.includes('.')) {
      const entry = allStdsDisplay.find(r => r.id === std);
      if (!entry) continue; // Skip unrecognized IDs (e.g. stale AI tool names)
      const src = getStandardSource(entry, displayFormat);
      if (src) resolvedStd = src;
    }
    const fileName = resolvedStd.split('/').pop();
    const displayPath = getStandardTargetDir(resolvedStd) + '/' + fileName;
    console.log(chalk.gray(`  ${displayPath}`));
  }
  for (const ext of manifest.extensions) {
    if (typeof ext !== 'string') continue;
    const fileName = ext.split('/').pop();
    const displayPath = getStandardTargetDir(ext) + '/' + fileName;
    console.log(chalk.gray(`  ${displayPath}`));
  }
  if (!options.standardsOnly) {
    for (const int of manifest.integrations) {
      console.log(chalk.gray(`  ${int}`));
    }
  }

  // Show new standards if any
  if (newStandards.length > 0) {
    console.log();
    console.log(chalk.cyan(msg.newStandardsFound.replace('{count}', newStandards.length)));
    for (const ns of newStandards) {
      console.log(chalk.green(`  + .standards/${ns.name}`));
    }
  }
  // Part of what the confirmation below agrees to (decision 212甲).
  if (hookStepApplies(options)) {
    const hookStale = diffHookScriptsQuietly(projectPath).stale;
    if (hookStale.length) {
      console.log();
      console.log(chalk.gray(`  scripts/hooks/ - ${hookStale.length} unmodified copy(ies) of an older UDS will be replaced (copied to .uds-backups/ first): ${fmtHookList(hookStale.map((x) => x.path))}`));
    }
  }
  console.log();

  // Confirm
  {
    const confirmed = await confirmOrFail({ message: msg.confirmUpdate, options });

    if (!confirmed) {
      console.log(chalk.yellow(msg.updateCancelled));
      return;
    }
  }

  // Perform update
  console.log();
  const spinner = createSpinner(msg.updatingStandards).start();

  const results = {
    updated: [],
    integrations: [],
    errors: []
  };

  // Paths UDS actually wrote this run, taken from the copy result rather than
  // recomputed from the source name. Recomputing is how `fileHashes` ended up
  // with five `.standards/options/<name>.ai.yaml` entries for files that live
  // at `.standards/options/<category>/<name>.ai.yaml`; a provenance record
  // built the same way would claim files that do not exist and disown ones
  // that do. (XSPEC-384 R1)
  const writtenPaths = [];
  const recordWritten = (result) => {
    if (!result?.success || !result.data) return;
    const abs = typeof result.data === 'string' ? result.data : null;
    if (!abs) return;
    const rel = relative(projectPath, abs).replace(/\\/g, '/');
    if (rel && !rel.startsWith('..')) writtenPaths.push(rel);
  };

  // Update standards
  const updateFormat = manifest.format || 'ai';
  const allStdsUpdate = getAllStandards();
  for (const std of manifest.standards) {
    // ID format: resolve to source path for copying
    let sourcePath = std;
    if (!std.includes('/') && !std.includes('.')) {
      const entry = allStdsUpdate.find(r => r.id === std);
      if (!entry) continue; // Skip unrecognized IDs (e.g. stale AI tool names)
      const src = getStandardSource(entry, updateFormat);
      if (src) sourcePath = src;
    }
    const result = await copyStandard(sourcePath, getStandardTargetDir(sourcePath), projectPath);
    if (result.success) {
      results.updated.push(std);
      recordWritten(result);
    } else {
      results.errors.push(`${std}: ${result.error}`);
    }
  }

  // Update extensions (skip non-string entries like custom-domain objects)
  for (const ext of manifest.extensions) {
    if (typeof ext !== 'string') continue;
    // Package-only: an extension is never downloaded (XSPEC-452 R2).
    const result = await copyExtension(ext, '.standards', projectPath);
    if (result.success) {
      results.updated.push(ext);
      recordWritten(result);
    } else {
      results.errors.push(`${ext}: ${result.error}`);
    }
  }

  spinner.succeed(msg.updatedStandards.replace('{count}', results.updated.length));

  // Install new standards if detected
  if (newStandards.length > 0) {
    let shouldInstallNew = false;

    if (options.yes) {
      // --yes mode: auto-install new standards
      shouldInstallNew = true;
    } else {
      // Interactive mode: ask user
      const installNew = await confirmOrFail({ message: msg.installNewStandards, options });
      shouldInstallNew = installNew;
    }

    if (shouldInstallNew) {
      const newSpinner = createSpinner(msg.installingNewStandards).start();
      let newCount = 0;

      for (const ns of newStandards) {
        const result = await copyStandard(ns.source, getStandardTargetDir(ns.source), projectPath);
        if (result.success) {
          manifest.standards.push(ns.source);
          results.updated.push(ns.source);
          recordWritten(result);
          newCount++;
        } else {
          results.errors.push(`${ns.source}: ${result.error}`);
        }
      }

      newSpinner.succeed(msg.newStandardsInstalled.replace('{count}', newCount));
    }
  }

  // Update integrations (unless --standards-only)
  if (!options.standardsOnly && manifest.integrations && manifest.integrations.length > 0) {
    // XSPEC adopter-report Q1 follow-up: this block writes
    // integrationBlockHashes but never touched manifest.integrationConfigs at
    // all, so a manifest that picked up a broken (empty/unrecognized)
    // categories array from an older buggy `--sync-refs` run stayed broken
    // through every subsequent plain `uds update` — the only path that
    // repaired it was `--sync-refs` itself. Self-heal corruption here too, not
    // just there; an already-valid list is left alone (see
    // repairIntegrationConfigCategories's docblock for why).
    repairIntegrationConfigCategories(manifest);

    const intSpinner = createSpinner(msg.syncingIntegrations).start();

    // Build installed standards list
    // Raw, not basename()d. Resolution needs the registry (an ID is not a
    // filename) and the `/options/` segment (it is what classifies an entry).
    // basename() removes both. See resolveStandardFilename.
    const installedStandardsList = manifest.standards || [];

    // Determine language setting.
    //
    // Content language comes from `display_language`, falling back to
    // `output_language`/`commit_language` only when there is no display
    // setting to go on — see resolveIntegrationLanguage's docblock. This used
    // to derive `commonLanguage` from output_language/commit_language alone,
    // which is the commit-message language, not the display language: a
    // project installed with `--locale zh-tw` and `output_language: bilingual`
    // got the correct Chinese heading from `init`/the reconciler and an
    // English one from the next plain `uds update`, silently overwriting the
    // block that was already there. `buildToolIntegrationConfig` picked up
    // the fix on 2026-09-16 (XSPEC-343 R2 follow-up); this call site — the
    // plain `uds update` main flow — did not.
    const commonLanguage = resolveIntegrationLanguage(manifest);

    // Track generated files to handle AGENTS.md sharing
    const generatedFiles = new Set();
    const aiTools = manifest.aiTools || [];

    for (const tool of aiTools) {
      // XSPEC-418 R3: honors manifest.integrationTargets — the tool's file may
      // be CLAUDE.local.md, not the hardcoded default.
      const targetFile = resolveIntegrationTargetFile(tool, manifest);
      if (generatedFiles.has(targetFile)) {
        continue; // Skip if already generated (AGENTS.md sharing)
      }

      // Resolve contentMode per tool based on tier (supports 'auto' from manifest)
      const savedContentMode = manifest.contentMode || 'auto';
      const resolved = resolveContentModeForTool(tool, savedContentMode);
      const toolConfig = {
        tool,
        categories: ['anti-hallucination', 'commit-standards', 'code-review'],
        language: commonLanguage,
        installedStandards: installedStandardsList,
        standardsFormat: manifest.format || 'ai',
        contentMode: resolved.contentMode,
        level: resolved.level,
        // Pass output_language for dynamic commit standards generation
        outputLanguage: manifest.options?.output_language || manifest.options?.commit_language || 'english',
        // XSPEC-418 R2/R3: so writeIntegrationFile resolves the actual target.
        integrationTargets: manifest.integrationTargets
      };

      const result = writeIntegrationFile(tool, toolConfig, projectPath);
      if (result.skipped) continue;
      if (result.success) {
        results.integrations.push(result.path);
        generatedFiles.add(targetFile);

        // Track integration block hash for UDS content integrity
        if (result.blockHashInfo) {
          if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
          manifest.integrationBlockHashes[result.path] = {
            ...result.blockHashInfo,
            installedAt: new Date().toISOString()
          };
        }
      } else {
        results.errors.push(`${tool}: ${result.error}`);
      }
    }

    // Update universal AGENTS.md if enabled and not already generated by tool integration
    if (manifest.generateAgentsMd && !generatedFiles.has('AGENTS.md')) {
      const summaryConfig = {
        installedStandards: installedStandardsList,
        standardsFormat: manifest.format || 'ai',
        language: manifest.options?.display_language || 'en',
        outputLanguage: manifest.options?.output_language || manifest.options?.commit_language || 'english',
        standardOptions: manifest.options || {}
      };
      const agentsMdResult = writeAgentsMdSummary(summaryConfig, projectPath);
      if (agentsMdResult.success && !agentsMdResult.skipped) {
        results.integrations.push(agentsMdResult.path);
        if (agentsMdResult.blockHashInfo) {
          if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
          manifest.integrationBlockHashes[agentsMdResult.path] = {
            ...agentsMdResult.blockHashInfo,
            installedAt: new Date().toISOString()
          };
        }
        refreshTrackedFileHash(manifest, projectPath, agentsMdResult.path);
      }
    }

    intSpinner.succeed(msg.syncedIntegrations.replace('{count}', results.integrations.length));

    // XSPEC-208 BUG-208-02: prune orphaned integrationBlockHashes whose
    // integration file is no longer claimed by manifest.aiTools (e.g. aiTools
    // shrank from ["claude-code","gemini-cli"] to ["claude-code"], leaving a
    // stale GEMINI.md hash). Without this, `uds check` -> checkIntegrationBlocksIntegrity
    // falsely reports those files as missing.
    //
    // The expected set is built from manifest.aiTools (the declared
    // configuration), NOT results.integrations (what was actually written).
    // Using results.integrations would over-prune when writes fail (e.g.
    // sandbox EPERM) and incorrectly drop valid hashes.
    if (manifest.integrationBlockHashes) {
      const expectedFiles = new Set();
      for (const tool of (manifest.aiTools || [])) {
        // XSPEC-418 R3: an expected set built from the hardcoded default file
        // pruned CLAUDE.local.md's own hash the moment a local-target install
        // ran this cleanup — it looked orphaned because nothing here knew the
        // real target had moved.
        const targetFile = resolveIntegrationTargetFile(tool, manifest);
        if (targetFile) expectedFiles.add(targetFile);
      }
      // Universal AGENTS.md is tracked when generateAgentsMd is enabled.
      if (manifest.generateAgentsMd) {
        expectedFiles.add('AGENTS.md');
      }

      const orphaned = Object.keys(manifest.integrationBlockHashes)
        .filter(f => !expectedFiles.has(f));
      for (const f of orphaned) {
        delete manifest.integrationBlockHashes[f];
      }
      if (orphaned.length > 0) {
        console.log(chalk.gray(
          `  ${(msg.prunedOrphanedBlockHashes || 'Pruned {count} orphaned integration hash(es): {files}')
            .replace('{count}', orphaned.length)
            .replace('{files}', orphaned.join(', '))}`
        ));
      }
    }
  }

  // Update layered CLAUDE.md if content_layout is layered
  if (manifest.contentLayout === 'layered') {
    try {
      const { generateLayeredClaudeMd } = await import('../generators/layered-claudemd.js');
      const layeredResult = generateLayeredClaudeMd(projectPath, { update: true });
      if (!layeredResult.fallback) {
        console.log(chalk.green(`  ✓ Layered CLAUDE.md updated (${layeredResult.generatedFiles.length} files)`));
      }
    } catch (error) {
      // XSPEC adopter-report Q5: an ambiguous marker pair is a real problem
      // the adopter needs to see — refuse that one write and say why,
      // rather than folding it into "generator not available".
      if (error instanceof AmbiguousMarkerError) {
        console.log(chalk.red(`  ✗ Layered CLAUDE.md not updated: ${error.message}`));
      }
      // Otherwise: silently skip if generator not available
    }
  }

  // Recompute file hashes for updated files
  const now = new Date().toISOString();
  if (!manifest.fileHashes) {
    manifest.fileHashes = {};
  }

  // The set of `.standards/` files the *current* registry says should exist.
  //
  // Built by accumulating inside the loops that already resolve each entry,
  // rather than by a second function that re-derives the same paths. A second
  // derivation is a second copy, and the two would answer "where does this
  // standard live" differently the moment either is edited — which is the
  // failure mode XSPEC-384 is about, not a shape to reproduce. (XSPEC-384 R2)
  const desiredStandardsFiles = new Set();

  // Standards whose ID no longer resolves against the registry. Collected here
  // instead of being silently `continue`d, because "skipped" and "deleted
  // upstream" were previously indistinguishable — issue #165. (XSPEC-384 R2)
  const unresolvedStandardIds = [];

  // Update hashes for standards (handles both ID format and legacy path format)
  const hashFormat = manifest.format || 'ai';
  const allStdsHash = getAllStandards();
  for (const std of manifest.standards) {
    // Resolve ID-format to source path
    let resolvedPath = std;
    if (!std.includes('/') && !std.includes('.')) {
      const entry = allStdsHash.find(r => r.id === std);
      if (!entry) {
        // Unrecognized ID: either a standard removed from the registry, or a
        // stale AI tool name an old CLI wrote into `standards`. Either way it
        // is no longer a thing we ship, so it must not enter the desired set.
        unresolvedStandardIds.push(std);
        continue;
      }
      const src = getStandardSource(entry, hashFormat);
      if (src) resolvedPath = src;
    }
    const fileName = basename(resolvedPath);
    const relativePath = (resolvedPath.includes('options/')
      ? join('.standards', 'options', fileName)
      : join('.standards', fileName)).replace(/\\/g, '/');
    // Added before the hash check: a file that exists but failed to hash is
    // still wanted. Nominating it for deletion because hashing failed would
    // turn a transient read error into data loss.
    desiredStandardsFiles.add(relativePath);
    const fullPath = join(projectPath, relativePath);
    const hashInfo = computeFileHash(fullPath);
    if (hashInfo) {
      manifest.fileHashes[relativePath] = { ...hashInfo, installedAt: now };
    }
  }

  // Update hashes for extensions
  for (const ext of manifest.extensions) {
    if (typeof ext !== 'string') continue;
    const fileName = basename(ext);
    const relativePath = join('.standards', fileName).replace(/\\/g, '/');
    desiredStandardsFiles.add(relativePath);
    const fullPath = join(projectPath, relativePath);
    const hashInfo = computeFileHash(fullPath);
    if (hashInfo) {
      manifest.fileHashes[relativePath] = { ...hashInfo, installedAt: now };
    }
  }

  // XSPEC-418 R6: integration files (results.integrations — CLAUDE.md,
  // CLAUDE.local.md, AGENTS.md, etc.) are tracked by their UDS block in
  // integrationBlockHashes, not by whole-file hash here. A whole-file entry
  // for one of these disagrees the moment the adopter edits anything outside
  // the block — exactly the customization the marker-based update preserves —
  // and made `uds check` report "modified" while its own block-integrity
  // check said the block was intact. See pruneIntegrationFileHashes below for
  // cleanup of any such entry an older CLI already wrote.

  // Record what UDS wrote this run, then decide what (if anything) may go.
  // (XSPEC-384 R1/R2/R3)
  const provenanceWasEstablished = isProvenanceEstablished(manifest);
  let provenanceCarrier = manifest;
  for (const written of [...writtenPaths, ...results.integrations]) {
    provenanceCarrier = recordFileProvenance(provenanceCarrier, written, 'update');
  }
  manifest.provenance = provenanceCarrier.provenance;

  // Drop `standards` entries the registry no longer knows about. Previously
  // these were `continue`d in three separate loops and left in the manifest
  // forever, so `upstream.version` advanced to "latest" while the manifest
  // still listed standards that had not existed for releases. (issue #165)
  if (unresolvedStandardIds.length > 0) {
    manifest.standards = manifest.standards.filter(s => !unresolvedStandardIds.includes(s));
    console.log();
    console.log(chalk.yellow(
      `⚠ ${unresolvedStandardIds.length} manifest entr${unresolvedStandardIds.length === 1 ? 'y is' : 'ies are'} no longer in the registry and ${unresolvedStandardIds.length === 1 ? 'was' : 'were'} dropped:`
    ));
    for (const id of unresolvedStandardIds) {
      console.log(chalk.gray(`    - ${id}`));
    }
  }

  const removalPlan = planStandardsRemovals(projectPath, manifest, desiredStandardsFiles);
  // Decide before reporting, so the report states what this run will actually
  // do. Reporting first meant printing "Not deleted. Re-run with --prune" on a
  // run that was about to delete — a message contradicting the very action it
  // preceded, which is worse than no message.
  const mayPrune = shouldPrune(removalPlan, options);
  reportRemovalPlan(removalPlan, provenanceWasEstablished, mayPrune);

  if (mayPrune && removalPlan.remove.length > 0) {
    for (const { path: orphan } of removalPlan.remove) {
      try {
        unlinkSync(join(projectPath, orphan));
        results.updated.push(`removed: ${orphan}`);
        delete manifest.fileHashes[orphan];
        // Deleting the file is how we give up the claim on that path, so a
        // file the user later creates under the same name is not inherited.
        manifest.provenance = forgetFileProvenance(manifest, orphan).provenance;
      } catch {
        // Ignore removal errors
      }
    }
  }

  // Records of files that are already gone and that UDS no longer ships. Not
  // part of the removal plan above: that plan walks what is on disk, and these
  // are precisely the ones that are not. Reported rather than done quietly,
  // because a manifest shrinking without explanation is the shape this whole
  // release is about.
  const retiredHashes = pruneRetiredHashes(manifest, projectPath);
  if (retiredHashes.length > 0) {
    console.log();
    console.log(chalk.gray(
      `  ${(msg.droppedRetiredHashes || 'Dropped {count} manifest record(s) for files UDS no longer ships and that are already gone:').replace('{count}', retiredHashes.length)}`
    ));
    for (const path of retiredHashes) {
      console.log(chalk.gray(`    - ${path}`));
    }
  }

  // Provenance is only a complete account of what we own once a run has
  // written the whole installed set. Until then every unrecorded file is
  // `unknown` rather than `foreign`, and nothing gets deleted on the strength
  // of an absent record. Establishing it here — after the writes, not before —
  // is what makes the first upgrade conservative by construction rather than
  // by a flag someone has to remember. (XSPEC-384 §4)
  if (results.errors.length === 0) {
    manifest.provenance = establishProvenance(manifest).provenance;
  }

  // Migrate display_language: if manifest options is missing display_language,
  // attempt to backfill from ~/.udsrc ui.language so the project honours the
  // language the user already configured globally.
  if (!manifest.options?.display_language) {
    const rcLang = config.get('ui.language');
    if (rcLang && rcLang !== 'en') {
      manifest.options = manifest.options || {};
      manifest.options.display_language = rcLang;
      const msg2 = t().commands?.update;
      console.log();
      console.log(chalk.cyan((msg2?.displayLanguageMigrated) || `ℹ Display language migrated from ~/.udsrc: ${rcLang}`));
    }
  }

  // Migrate test_levels: upgrade old 2-level default to full 4-level default
  // Only for projects installed before v5.0.0 stable (pre-5.0 used 2-level default)
  // 5.0.0-alpha/beta/rc are also < 5.0.0 in semver, so they get migrated too
  const installedVersion = currentVersion || '0.0.0';
  const isPreV5 = compareVersions(installedVersion, '5.0.0') < 0;
  if (isPreV5) {
    const ALL_TEST_LEVELS = ['unit-testing', 'integration-testing', 'system-testing', 'e2e-testing'];
    const currentLevels = manifest.options?.test_levels || [];
    const isOldDefault = currentLevels.length === 2 &&
      currentLevels.includes('unit-testing') &&
      currentLevels.includes('integration-testing') &&
      !currentLevels.includes('system-testing') &&
      !currentLevels.includes('e2e-testing');
    if (isOldDefault) {
      manifest.options = manifest.options || {};
      manifest.options.test_levels = ALL_TEST_LEVELS;
      console.log();
      console.log(chalk.cyan(msg.testLevelsMigrated || 'ℹ Test levels updated: 2 → 4 (added system-testing, e2e-testing)'));
    }
  }

  // Migrate testing paradigm: pyramid thresholds → full-coverage (v5.5.0, XSPEC-178)
  const isPreV5_5 = compareVersions(installedVersion, '5.5.0') < 0;
  if (isPreV5_5) {
    manifest.options = manifest.options || {};
    manifest.options.coverage_model = manifest.options.coverage_model || 'full-coverage';
    console.log();
    console.log(chalk.yellow(msg.testParadigmMigrated || '⚠ Testing paradigm migrated: pyramid thresholds (UT≥80%/IT≥70%) → behavior-completeness full coverage (XSPEC-178)'));
    console.log(chalk.cyan(msg.testParadigmNote || '  full-coverage-testing.ai.yaml installed. Review scripts/check-stubs.mjs and scripts/check-anti-fake-tests.mjs in your project (`uds update` offers to write them).'));
  }

  // Update manifest
  // T11 (XSPEC-292 §9.2): never record a partial failure as a completed update.
  // If any standard/extension/integration copy failed, KEEP the previous
  // upstream.version (and installed date) so that re-running `uds update`
  // retries the failed files instead of treating the project as already up to
  // date. The manifest is still written so that hash/migration bookkeeping for
  // the files that DID succeed is persisted.
  const updateIncomplete = results.errors.length > 0;
  bumpManifestVersion(manifest);
  if (!updateIncomplete) {
    manifest.upstream.version = latestVersion;
    manifest.upstream.installed = new Date().toISOString().split('T')[0];
  }
  refreshIntegrationBlockHashes(manifest, projectPath);
  writeManifest(manifest, projectPath);

  // Post-update integrity check: detect and restore missing files
  const allTrackedFiles = [];
  const trackFormat = manifest.format || 'ai';
  const allStdsTrack = getAllStandards();
  for (const std of manifest.standards) {
    // Resolve ID-format to source path for computing relativePath
    let resolvedStd = std;
    if (!std.includes('/') && !std.includes('.')) {
      const entry = allStdsTrack.find(r => r.id === std);
      if (!entry) continue; // Skip unrecognized IDs (e.g. stale AI tool names)
      const src = getStandardSource(entry, trackFormat);
      if (src) resolvedStd = src;
    }
    const fileName = basename(resolvedStd);
    const relativePath = resolvedStd.includes('options/')
      ? join('.standards', 'options', fileName)
      : join('.standards', fileName);
    allTrackedFiles.push(relativePath);
  }
  for (const ext of manifest.extensions) {
    if (typeof ext !== 'string') continue;
    const fileName = basename(ext);
    allTrackedFiles.push(join('.standards', fileName));
  }
  for (const intEntry of (manifest.integrations || [])) {
    // 兩種形狀都要能解出路徑（XSPEC-343 R1），且要尊重 manifest.integrationTargets
    // 的目標覆寫（XSPEC-418 R2/R3）——resolveIntegrationTargetFile 已同時處理兩者。
    const filePath = resolveIntegrationTargetFile(intEntry, manifest);
    if (filePath) {
      allTrackedFiles.push(filePath);
    }
  }

  const missingFiles = allTrackedFiles.filter(f => !existsSync(join(projectPath, f)));

  if (missingFiles.length > 0) {
    console.log();
    console.log(chalk.yellow((msg.missingAfterUpdate || '⚠ {count} file(s) still missing after update').replace('{count}', missingFiles.length)));

    let shouldRestore = false;
    if (options.yes) {
      shouldRestore = true;
    } else {
      const restoreMissing = await confirmOrFail({
        message: (msg.restoreMissingPrompt || 'Restore {count} missing file(s)?').replace('{count}', missingFiles.length),
        options
      });
      shouldRestore = restoreMissing;
    }

    if (shouldRestore) {
      const restoreSpinner = createSpinner((msg.restoringMissing || 'Restoring missing files...')).start();
      const checkMsg = t().commands.check;
      let restoredCount = 0;

      for (const relativePath of missingFiles) {
        const success = await restoreSingleFile(projectPath, manifest, relativePath, checkMsg);
        if (success) restoredCount++;
      }

      restoreSpinner.succeed(
        (msg.restoredCount || 'Restored {restored}/{total} file(s)')
          .replace('{restored}', restoredCount)
          .replace('{total}', missingFiles.length)
      );

      // Re-write manifest with updated hashes from restored files
      writeManifest(manifest, projectPath);

      // Re-generate integration files if files were restored and AI tools are configured
      // This ensures CLAUDE.md / AGENTS.md standards index reflects restored files
      if (restoredCount > 0 && manifest.aiTools?.length > 0) {
        regenerateIntegrations(projectPath, manifest);
        refreshIntegrationBlockHashes(manifest, projectPath);
        writeManifest(manifest, projectPath);
      }
    }
  }

  // Summary
  console.log();
  if (updateIncomplete) {
    // T11: surface the partial state honestly instead of claiming success.
    console.log(chalk.yellow(msg.updateIncomplete ||
      '⚠ Update incomplete — some files failed to update. Version NOT advanced; re-run `uds update` to retry.'));
  } else {
    console.log(chalk.green(msg.updateSuccess));
    console.log(chalk.gray(`  ${msg.versionUpdated.replace('{current}', currentVersion).replace('{latest}', latestVersion)}`));
  }
  if (results.integrations.length > 0) {
    console.log(chalk.gray(`  ${msg.integrationsSynced.replace('{count}', results.integrations.length)}`));
  }

  if (results.errors.length > 0) {
    console.log();
    console.log(chalk.yellow(msg.errorsOccurred.replace('{count}', results.errors.length)));
    for (const err of results.errors) {
      console.log(chalk.gray(`    ${err}`));
    }
  }

  // Check for new features (Skills/Commands) not yet installed or outdated
  if (!options.standardsOnly) {
    const latestSkillsVersion = repoInfo.skills.version;
    const { missingSkills, outdatedSkills, missingCommands, outdatedCommands } = checkNewFeatures(projectPath, manifest, latestSkillsVersion, options.debug);

    if (missingSkills.length > 0 || outdatedSkills.length > 0 || missingCommands.length > 0 || outdatedCommands.length > 0) {
      if (!options.yes) {
        // Interactive mode: prompt user to install/update
        const { installSkills, updateSkills, installCommands, updateCommands, declinedSkills, declinedCommands } = await promptNewFeatureInstallation(
          missingSkills,
          outdatedSkills,
          missingCommands,
          outdatedCommands
        );

        // Install Skills if user agreed
        if (installSkills.length > 0) {
          const skillSpinner = createSpinner(msg.installingNewSkills || 'Installing Skills...').start();
          const skillsLocale = resolveLocale(manifest, projectPath, options);
          const skillResult = await installSkillsToMultipleAgents(installSkills, null, projectPath, skillsLocale);

          // Update manifest
          if (!manifest.skills) manifest.skills = {};
          manifest.skills.installed = true;
          manifest.skills.version = repoInfo.skills.version;
          manifest.skills.locale = skillsLocale;
          // Deduplicate: the append form accumulated a duplicate entry every time
          // an already-installed agent was re-selected. dev-platform's manifest read
          // `['claude-code', 'claude-code']`. Harmless to the installer, which
          // dedupes at install time, but every consumer that iterates installations
          // saw the agent twice. (XSPEC-343 R2)
          manifest.skills.installations = deduplicateInstallations([
            ...(manifest.skills.installations || []),
            ...installSkills
          ]);
          manifest.skills.names = mergeInstalledNames(manifest.skills.names, skillResult);

          // Derive location from installations if not set
          if (!manifest.skills.location) {
            const levels = manifest.skills.installations.map(s => s.level).filter(Boolean);
            const uniqueLevels = [...new Set(levels)];
            if (uniqueLevels.length === 1) {
              manifest.skills.location = uniqueLevels[0];
            } else if (uniqueLevels.length > 1) {
              manifest.skills.location = 'multiple';
            }
          }

          // Update skill hashes for integrity tracking
          if (skillResult.allFileHashes) {
            replaceSkillHashesForInstalled(manifest, skillResult);
          }

          if (skillResult.totalErrors === 0) {
            skillSpinner.succeed((msg.newSkillsInstalled || 'Installed Skills for {count} AI tools')
              .replace('{count}', installSkills.length));
          } else {
            skillSpinner.warn((msg.newSkillsInstalledWithErrors || 'Installed Skills with {errors} errors')
              .replace('{errors}', skillResult.totalErrors));
          }
        }

        // Update outdated Skills if user agreed
        if (updateSkills.length > 0) {
          const updateSpinner = createSpinner(msg.updatingSkills || 'Updating Skills...').start();
          const updateLocale = resolveLocale(manifest, projectPath, options);
          const updateResult = await installSkillsToMultipleAgents(updateSkills, null, projectPath, updateLocale);

          // Update manifest version
          if (!manifest.skills) manifest.skills = {};
          manifest.skills.version = repoInfo.skills.version;
          manifest.skills.locale = updateLocale;
          manifest.skills.names = mergeInstalledNames(manifest.skills.names, updateResult);

          // Derive location from installations if not set
          if (!manifest.skills.location && manifest.skills.installations?.length > 0) {
            const levels = manifest.skills.installations.map(s => s.level).filter(Boolean);
            const uniqueLevels = [...new Set(levels)];
            if (uniqueLevels.length === 1) {
              manifest.skills.location = uniqueLevels[0];
            } else if (uniqueLevels.length > 1) {
              manifest.skills.location = 'multiple';
            }
          }

          // Update skill hashes for integrity tracking
          if (updateResult.allFileHashes) {
            replaceSkillHashesForInstalled(manifest, updateResult);
          }

          if (updateResult.totalErrors === 0) {
            updateSpinner.succeed((msg.skillsUpdated || 'Updated Skills for {count} AI tools')
              .replace('{count}', updateSkills.length));
          } else {
            updateSpinner.warn((msg.skillsUpdatedWithErrors || 'Updated Skills with {errors} errors')
              .replace('{errors}', updateResult.totalErrors));
          }
        }

        // Install Commands if user agreed
        if (installCommands.length > 0) {
          const cmdSpinner = createSpinner(msg.installingNewCommands || 'Installing commands...').start();
          const cmdLocale = resolveLocale(manifest, projectPath, options);
          const cmdResult = await installCommandsToMultipleAgents(installCommands, null, projectPath, cmdLocale);

          // Update manifest
          if (!manifest.commands) manifest.commands = {};
          manifest.commands.installed = true;
          manifest.commands.version = repoInfo.skills.version;  // Track version
          manifest.commands.installations = deduplicateInstallations([
            ...(manifest.commands.installations || []),
            ...installCommands
          ]);
          manifest.commands.names = mergeInstalledNames(manifest.commands.names, cmdResult);

          // Update command hashes for integrity tracking
          if (cmdResult.allFileHashes) {
            if (!manifest.commandHashes) manifest.commandHashes = {};
            replaceCommandHashesForUpdatedAgents(manifest.commandHashes, cmdResult.allFileHashes);
          }

          if (cmdResult.totalErrors === 0) {
            cmdSpinner.succeed((msg.newCommandsInstalled || 'Installed commands for {count} AI tools')
              .replace('{count}', installCommands.length));
          } else {
            cmdSpinner.warn((msg.newCommandsInstalledWithErrors || 'Installed commands with {errors} errors')
              .replace('{errors}', cmdResult.totalErrors));
          }
        }

        // Update outdated Commands if user agreed
        if (updateCommands.length > 0) {
          const updateCmdSpinner = createSpinner(msg.updatingCommands || 'Updating Commands...').start();
          const updateCmdLocale = resolveLocale(manifest, projectPath, options);
          const updateCmdResult = await installCommandsToMultipleAgents(updateCommands, null, projectPath, updateCmdLocale);

          // Update manifest version
          if (!manifest.commands) manifest.commands = {};
          manifest.commands.version = repoInfo.skills.version;
          manifest.commands.names = mergeInstalledNames(manifest.commands.names, updateCmdResult);

          // Update command hashes for integrity tracking
          if (updateCmdResult.allFileHashes) {
            if (!manifest.commandHashes) manifest.commandHashes = {};
            replaceCommandHashesForUpdatedAgents(manifest.commandHashes, updateCmdResult.allFileHashes);
          }

          if (updateCmdResult.totalErrors === 0) {
            updateCmdSpinner.succeed((msg.commandsUpdated || 'Updated Commands for {count} AI tools')
              .replace('{count}', updateCommands.length));
          } else {
            updateCmdSpinner.warn((msg.commandsUpdatedWithErrors || 'Updated Commands with {errors} errors')
              .replace('{errors}', updateCmdResult.totalErrors));
          }
        }

        // Update declined features in manifest
        if (declinedSkills.length > 0 || declinedCommands.length > 0) {
          if (!manifest.declinedFeatures) manifest.declinedFeatures = {};

          // Merge with existing declined items (avoid duplicates)
          if (declinedSkills.length > 0) {
            const existing = manifest.declinedFeatures.skills || [];
            manifest.declinedFeatures.skills = [...new Set([...existing, ...declinedSkills])];
          }

          if (declinedCommands.length > 0) {
            const existing = manifest.declinedFeatures.commands || [];
            manifest.declinedFeatures.commands = [...new Set([...existing, ...declinedCommands])];
          }
        }

        // Remove from declined list if user decided to install this time
        if (installSkills.length > 0 && manifest.declinedFeatures?.skills) {
          const installedAgents = installSkills.map(s => s.agent);
          manifest.declinedFeatures.skills = manifest.declinedFeatures.skills.filter(
            agent => !installedAgents.includes(agent)
          );
        }
        if (installCommands.length > 0 && manifest.declinedFeatures?.commands) {
          manifest.declinedFeatures.commands = manifest.declinedFeatures.commands.filter(
            agent => !installCommands.includes(agent)
          );
        }

        // Write updated manifest if anything was installed, updated, or declined
        const hasChanges = installSkills.length > 0 || updateSkills.length > 0 ||
          installCommands.length > 0 || updateCommands.length > 0 ||
          declinedSkills.length > 0 || declinedCommands.length > 0;
        if (hasChanges) {
          // Re-run integration update if new skills were installed
          // This ensures CLAUDE.md / AGENTS.md standards index is up-to-date
          if (installSkills.length > 0 || updateSkills.length > 0) {
            const regenResult = regenerateIntegrations(projectPath, manifest);
            if (regenResult.updated.length > 0) {
              console.log(chalk.green(`  ✓ ${msg.syncedIntegrations.replace('{count}', regenResult.updated.length)}`));
            }
          }

          refreshIntegrationBlockHashes(manifest, projectPath);
          writeManifest(manifest, projectPath);
        }
      } else {
        // --yes mode: auto-install/update Skills and Commands (treat -y as confirming all prompts)
        const skillsLocale = resolveLocale(manifest, projectPath, options);
        let hasChanges = false;

        if (missingSkills.length > 0) {
          const spinner = createSpinner(msg.installingNewSkills || 'Installing Skills...').start();
          const result = await installSkillsToMultipleAgents(missingSkills, null, projectPath, skillsLocale);
          if (!manifest.skills) manifest.skills = {};
          manifest.skills.installed = true;
          manifest.skills.version = repoInfo.skills.version;
          manifest.skills.locale = skillsLocale;
          manifest.skills.installations = deduplicateInstallations([...(manifest.skills.installations || []), ...missingSkills]);
          manifest.skills.names = mergeInstalledNames(manifest.skills.names, result);
          if (result.allFileHashes) {
            replaceSkillHashesForInstalled(manifest, result);
          }
          if (result.totalErrors === 0) {
            spinner.succeed((msg.newSkillsInstalled || 'Installed Skills for {count} AI tools').replace('{count}', missingSkills.length));
          } else {
            spinner.warn((msg.newSkillsInstalledWithErrors || 'Installed Skills with {errors} errors').replace('{errors}', result.totalErrors));
          }
          hasChanges = true;
        }

        if (outdatedSkills.length > 0) {
          const spinner = createSpinner(msg.updatingSkills || 'Updating Skills...').start();
          const result = await installSkillsToMultipleAgents(outdatedSkills, null, projectPath, skillsLocale);
          if (!manifest.skills) manifest.skills = {};
          manifest.skills.version = repoInfo.skills.version;
          manifest.skills.locale = skillsLocale;
          manifest.skills.names = mergeInstalledNames(manifest.skills.names, result);
          if (!manifest.skills.location && manifest.skills.installations?.length > 0) {
            const levels = manifest.skills.installations.map(s => s.level).filter(Boolean);
            const uniqueLevels = [...new Set(levels)];
            manifest.skills.location = uniqueLevels.length === 1 ? uniqueLevels[0] : (uniqueLevels.length > 1 ? 'multiple' : undefined);
          }
          if (result.allFileHashes) {
            replaceSkillHashesForInstalled(manifest, result);
          }
          if (result.totalErrors === 0) {
            spinner.succeed((msg.skillsUpdated || 'Updated Skills for {count} AI tools').replace('{count}', outdatedSkills.length));
          } else {
            spinner.warn((msg.skillsUpdatedWithErrors || 'Updated Skills with {errors} errors').replace('{errors}', result.totalErrors));
          }
          hasChanges = true;
        }

        if (missingCommands.length > 0) {
          const spinner = createSpinner(msg.installingNewCommands || 'Installing commands...').start();
          const result = await installCommandsToMultipleAgents(missingCommands, null, projectPath, skillsLocale);
          if (!manifest.commands) manifest.commands = {};
          manifest.commands.installed = true;
          manifest.commands.version = repoInfo.skills.version;
          manifest.commands.installations = deduplicateInstallations([...(manifest.commands.installations || []), ...missingCommands]);
          manifest.commands.names = mergeInstalledNames(manifest.commands.names, result);
          if (result.allFileHashes) {
            if (!manifest.commandHashes) manifest.commandHashes = {};
            replaceCommandHashesForUpdatedAgents(manifest.commandHashes, result.allFileHashes);
          }
          if (result.totalErrors === 0) {
            spinner.succeed((msg.newCommandsInstalled || 'Installed commands for {count} AI tools').replace('{count}', missingCommands.length));
          } else {
            spinner.warn((msg.newCommandsInstalledWithErrors || 'Installed commands with {errors} errors').replace('{errors}', result.totalErrors));
          }
          hasChanges = true;
        }

        if (outdatedCommands.length > 0) {
          const spinner = createSpinner(msg.updatingCommands || 'Updating Commands...').start();
          const result = await installCommandsToMultipleAgents(outdatedCommands, null, projectPath, skillsLocale);
          if (!manifest.commands) manifest.commands = {};
          manifest.commands.version = repoInfo.skills.version;
          manifest.commands.names = mergeInstalledNames(manifest.commands.names, result);
          if (result.allFileHashes) {
            if (!manifest.commandHashes) manifest.commandHashes = {};
            replaceCommandHashesForUpdatedAgents(manifest.commandHashes, result.allFileHashes);
          }
          if (result.totalErrors === 0) {
            spinner.succeed((msg.commandsUpdated || 'Updated Commands for {count} AI tools').replace('{count}', outdatedCommands.length));
          } else {
            spinner.warn((msg.commandsUpdatedWithErrors || 'Updated Commands with {errors} errors').replace('{errors}', result.totalErrors));
          }
          hasChanges = true;
        }

        if (hasChanges) {
          if (missingSkills.length > 0 || outdatedSkills.length > 0) {
            const regenResult = regenerateIntegrations(projectPath, manifest);
            if (regenResult.updated.length > 0) {
              console.log(chalk.green(`  ✓ ${msg.syncedIntegrations.replace('{count}', regenResult.updated.length)}`));
            }
          }
          refreshIntegrationBlockHashes(manifest, projectPath);
          writeManifest(manifest, projectPath);
        }
      }
    }
  }

  // Detect and cleanup duplicate installations
  if (manifest.skills?.installed || manifest.commands?.installed) {
    const duplicateResult = cleanupDuplicateSkills(projectPath);
    const legacyResult = cleanupLegacyCommands(projectPath);
    const totalCleaned = duplicateResult.cleaned.length + legacyResult.cleaned.length;

    if (totalCleaned > 0) {
      console.log();
      if (duplicateResult.cleaned.length > 0) {
        console.log(chalk.green(`  ✓ ${(msg.duplicatesCleaned || 'Cleaned {count} duplicate installation(s)').replace('{count}', duplicateResult.cleaned.length)}`));
        for (const item of duplicateResult.cleaned) {
          console.log(chalk.gray(`    - ${item.agent} (${item.level}): ${item.path}`));
        }
      }
      if (legacyResult.cleaned.length > 0) {
        console.log(chalk.green(`  ✓ ${(msg.legacyCleaned || 'Cleaned {count} legacy command file(s)').replace('{count}', legacyResult.cleaned.length)}`));
        for (const item of legacyResult.cleaned) {
          console.log(chalk.gray(`    - ${item.path}`));
        }
      }
    }
  }

  // Skills update reminder
  if (manifest.skills?.installed) {
    const skillsVersion = repoInfo.skills.version;
    if (manifest.skills.version !== skillsVersion) {
      console.log();
      console.log(chalk.cyan(msg.skillsUpdateAvailable));
      console.log(chalk.gray(`  ${msg.skillsCurrent}: ${manifest.skills.version || 'unknown'}`));
      console.log(chalk.gray(`  ${msg.skillsLatest}: ${skillsVersion}`));
      console.log();

      // Determine installation location using multiple sources
      let location = manifest.skills.location;

      // Derive from installations array if location not set
      if (!location && manifest.skills.installations?.length > 0) {
        const hasMarketplace = manifest.skills.installations.some(
          inst => inst.level === 'marketplace' || inst.agent === 'marketplace'
        );
        if (hasMarketplace) {
          location = 'marketplace';
        } else {
          const levels = manifest.skills.installations.map(inst => inst.level).filter(Boolean);
          const uniqueLevels = [...new Set(levels)];
          location = uniqueLevels.length === 1 ? uniqueLevels[0] : (uniqueLevels.length > 1 ? 'project' : null);
        }
      }

      // Fall back to file-system detection if still unknown
      if (!location) {
        for (const tool of (manifest.aiTools || [])) {
          const projInfo = getInstalledSkillsInfoForAgent(tool, 'project', projectPath);
          const usrInfo = getInstalledSkillsInfoForAgent(tool, 'user');
          if (projInfo?.installed) { location = 'project'; break; }
          if (usrInfo?.installed) { location = 'user'; break; }
        }
      }

      location = location || 'unknown';

      if (location === 'marketplace') {
        console.log(chalk.gray(`  ${msg.updateViaMarketplace}`));
        console.log(chalk.gray(`    • ${msg.autoUpdate}`));
        console.log(chalk.gray(`    • ${msg.manualUpdate}`));
      } else {
        // XSPEC-462 R1: project level, user level or not known: one way to update them. This used to call
        // them "deprecated" and point at a generic plugin URL and a `git pull` in the skills folder; neither
        // is how UDS installs or updates skills (`uds update --apply --skills` is).
        console.log(chalk.gray(`  ${msg.skillsUpdateCommand}`));
      }
    }
  }

  // Decision 212甲: replace the unmodified old hook scripts (backup first). After every manifest write above.
  let hookStepFailed = false;
  if (hookStepApplies(options)) {
    console.log();
    hookStepFailed = runHookScriptStep(projectPath).failed;
  }

  console.log();

  // 錯誤訊息單一出口閘門：問過才寫，而且從不覆寫。
  await offerErrorExitGate(projectPath, options);

  // 假測試與空殼掃描（XSPEC-444 R5）：同樣問過才寫、從不覆寫。
  await offerTestQualityGates(projectPath, options);

  // Exit explicitly to prevent hanging.
  // T11: a partial update exits non-zero so CI / scripts can detect the failure.
  // Board #81: the list of failed files above grows with the project (144 KB measured); process.exit() alone cut it
  // at one pipe's worth (65,536 bytes) on macOS, so wait for the output to be taken before ending.
  await flushAndExit(updateIncomplete || hookStepFailed ? 1 : 0); // wire:update-flushes-before-exit
}

/**
 * 提供錯誤訊息單一出口閘門——**顯示它是什麼、問過、才寫，而且絕不覆寫既有檔案。**
 *
 * 🔴 為什麼不自動寫：`uds` 是別人裝進自己 repo 的工具。未經同意往陌生人的專案
 *    寫一支可執行腳本，比它要修的那個問題更糟——那會變成信任問題，而不是 bug。
 *    採用者說不要，我們就不寫，而且下次 `uds check` 只會再提一次，不會偷偷放進去。
 *
 * ⚠️ 已存在就直接跳過，連問都不問：那個檔案裡的 CONFIG 是採用者自己填的，
 *    我們沒有立場拿範本蓋掉它。要更新內容是另一件事，不在這裡做。
 */
async function offerErrorExitGate(projectPath, options) {
  const dest = join(projectPath, 'scripts', 'check-error-exit.mjs');
  if (existsSync(dest)) return;                              // 他們自己的檔案
  if (!existsSync(join(projectPath, 'src'))) return;         // 沒有原始碼就沒有這個問題

  const src = join(getRepoRoot(), 'templates', 'gates', 'check-error-exit.mjs');
  if (!existsSync(src)) return;                              // 範本沒出貨——沉默，不要假裝提供了

  const m = t().commands.update.errorExitOffer;
  console.log(chalk.bold(m.title));
  console.log(chalk.gray(m.guards));
  console.log(chalk.gray(m.drift));
  console.log(chalk.gray(m.willWrite.replace('{kb}', String(Math.round(readFileSync(src, 'utf-8').length / 1024)))));
  console.log(chalk.gray(m.exit2a));
  console.log(chalk.gray(m.exit2b));
  console.log();

  const ok = await confirmOrFail({
    message: m.question,
    defaultValue: false,   // 🔴 預設不寫。沉默不是同意。
    options
  });
  if (!ok) {
    console.log(chalk.gray(m.skipped));
    console.log();
    return;
  }

  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, readFileSync(src, 'utf-8'), 'utf-8');
  console.log(chalk.green(m.written));
  console.log(chalk.gray(m.next));
  console.log();
}

/**
 * Offer the fake-test and stub scanners to an EXISTING installation.
 * // implements XSPEC-444 R5
 *
 * `uds init` writes them for a new project. A project initialised before that has the
 * full-coverage-testing standard — which asks for these two scripts — but never received them.
 * Writing files into a repository nobody asked us to touch is a trust problem, so this shows
 * what is about to be written, asks (default: no), and never overwrites a file that exists.
 */
async function offerTestQualityGates(projectPath, options) {
  if (!gateStandardInstalled(projectPath)) return;
  const wanted = GATE_SCRIPTS.filter(({ file }) => !existsSync(join(projectPath, 'scripts', file)));
  if (wanted.length === 0) return;
  const available = wanted.filter(({ file }) => existsSync(join(getRepoRoot(), 'templates', 'gates', file)));
  if (available.length === 0) return; // templates not shipped in this package — stay silent, do not pretend

  console.log(chalk.bold('  Fake-test and stub scanners'));
  console.log(chalk.gray('    The full-coverage-testing standard asks for these scripts; this project does not have them yet:'));
  for (const { file, what } of available) console.log(chalk.gray(`      - scripts/${file}  (finds ${what})`));
  console.log(chalk.gray('    Pure Node, no dependencies. `uds check` runs them and prints what they find as a WARNING;'));
  console.log(chalk.gray('    nothing is blocked unless you set "mode": "block" in .standards/test-policy.json.'));
  console.log();

  const ok = await confirmOrFail({
    message: 'Write these scripts into scripts/ ?',
    defaultValue: false, // silence is not consent
    options
  });
  if (!ok) {
    console.log(chalk.gray('  Skipped. `uds check` will mention it again, but never writes them on its own.'));
    console.log();
    return;
  }
  const recorder = newRecorder();
  const result = installGateScripts(projectPath, recorder);
  persistRecorder(projectPath, recorder);
  for (const rel of result.written) console.log(chalk.green(`  ✓ ${rel}`));
  for (const rel of result.kept) console.log(chalk.gray(`  · ${rel} already exists — kept as is`));
  console.log();
}

/**
 * Switch the claude-code integration's target file between CLAUDE.md and
 * CLAUDE.local.md for an EXISTING installation, without a full reinstall.
 * // implements XSPEC-418 R4
 *
 * The scenario this exists for: an adopter installed with the default target
 * (CLAUDE.md), then either hand-moved the UDS block to CLAUDE.local.md (it now
 * exists there with markers already) or wants to move it there for the first
 * time. Either way `uds update --claude-target local` should leave exactly one
 * up-to-date block in the new target and none in the old one.
 *
 * @param {string} projectPath
 * @param {Object} manifest - Mutated and written to disk on success
 * @param {string} target - 'project' | 'local'
 * @param {Object} options - CLI options (unused today; kept for symmetry with
 *   the other option handlers and so a future confirmation prompt has somewhere
 *   to read --yes from)
 */
async function switchClaudeTarget(projectPath, manifest, target, options) { // eslint-disable-line no-unused-vars
  if (target !== 'project' && target !== 'local') {
    console.log(chalk.red(`  ✗ --claude-target must be "project" or "local", got "${target}"`));
    console.log();
    process.exitCode = 1;
    return;
  }

  if (!(manifest.aiTools || []).includes('claude-code')) {
    console.log(chalk.yellow('  claude-code is not among the configured AI tools — nothing to switch.'));
    console.log();
    return;
  }

  const oldFile = resolveIntegrationTargetFile('claude-code', manifest);
  const newFile = target === 'local' ? 'CLAUDE.local.md' : 'CLAUDE.md';

  if (oldFile === newFile) {
    console.log(chalk.gray(`  claude-code integration already targets ${newFile}. Nothing to do.`));
    console.log();
    return;
  }

  console.log(chalk.cyan(`  Switching claude-code integration target: ${oldFile} → ${newFile}`));

  // 1. Remove the UDS block from the OLD file, preserving any user content —
  // the same rule uninstallIntegrations already applies. A file left 100%
  // UDS-generated once the block is gone is deleted outright.
  const oldPath = join(projectPath, oldFile);
  if (existsSync(oldPath)) {
    const format = getToolFormat('claude-code');
    const content = readFileSync(oldPath, 'utf-8');
    // XSPEC adopter-report Q5: an ambiguous marker pair means this write
    // must refuse rather than guess which block to move — report and leave
    // the old file untouched instead of switching targets on a bad guess.
    let parts;
    try {
      parts = extractMarkedContent(content, format);
    } catch (error) {
      if (error instanceof AmbiguousMarkerError) {
        console.log(chalk.red(`    ✗ ${oldFile}: ${error.message}`));
        console.log(chalk.gray(`      Not switching — fix the marker pair in ${oldFile} first.`));
        process.exitCode = 1;
        return;
      }
      throw error;
    }
    if (parts.content) {
      const userContent = (parts.before.trim() + parts.after.trim()).trim();
      if (userContent.length > 0) {
        const cleaned = (parts.before + parts.after).trim() + '\n';
        writeFileSync(oldPath, cleaned, 'utf-8');
        console.log(chalk.gray(`    ${oldFile}: UDS block removed, your content kept`));
      } else {
        unlinkSync(oldPath);
        console.log(chalk.gray(`    ${oldFile}: deleted (was 100% UDS-generated)`));
      }
    }
    // else: no UDS markers found in the old file (already moved by hand) —
    // nothing UDS-owned to remove.
  }
  if (manifest.integrationBlockHashes) delete manifest.integrationBlockHashes[oldFile];
  if (manifest.fileHashes) delete manifest.fileHashes[oldFile];

  // 2. Point the manifest at the new target. Switching back to 'project'
  // removes the override entirely rather than writing it as 'CLAUDE.md', so a
  // round-tripped manifest is shaped exactly as if local had never been chosen
  // (XSPEC-418 AC-5).
  if (target === 'local') {
    manifest.integrationTargets = { ...(manifest.integrationTargets || {}), 'claude-code': 'CLAUDE.local.md' };
  } else if (manifest.integrationTargets) {
    delete manifest.integrationTargets['claude-code'];
    if (Object.keys(manifest.integrationTargets).length === 0) delete manifest.integrationTargets;
  }

  // 3. Write (or update in place) the new target. writeIntegrationFile already
  // does a marker-based UPDATE when the file exists and has UDS markers — the
  // "hand-moved to CLAUDE.local.md already" arm of R4 — and only appends when
  // it does not, so this one call covers both AC-4 arms.
  const toolConfig = buildToolIntegrationConfig(manifest, 'claude-code');
  const result = writeIntegrationFile('claude-code', toolConfig, projectPath);
  if (!result.success) {
    console.log(chalk.red(`  ✗ Failed to write ${newFile}: ${result.error}`));
    console.log();
    process.exitCode = 1;
    return;
  }

  if (result.blockHashInfo) {
    if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
    manifest.integrationBlockHashes[result.path] = {
      ...result.blockHashInfo,
      installedAt: new Date().toISOString()
    };
  }
  // XSPEC-418 R6: no whole-file fileHashes entry for the new target either —
  // only its UDS block is tracked, above.

  // 4. manifest.integrations may record the old file path (XSPEC-343 shapes) —
  // point it at the new one instead of leaving a stale entry check would then
  // report as missing.
  manifest.integrations = (manifest.integrations || []).map(entry => (entry === oldFile ? newFile : entry));
  if (!manifest.integrations.includes(newFile) && !manifest.integrations.includes('claude-code')) {
    manifest.integrations.push(newFile);
  }

  // XSPEC-418 R6: also catches a stale whole-file entry for either file left
  // by an older CLI, not just the one this run might otherwise have added.
  pruneIntegrationFileHashes(manifest);

  writeManifest(manifest, projectPath);

  console.log(chalk.green(`  ✓ claude-code now targets ${newFile}`));
  console.log();
}

/**
 * Regenerate integration files for all configured AI tools
 * Reusable core logic that can be called from both updateIntegrationsOnly and configureCommand
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object (will be mutated with updated hashes)
 * @returns {{success: boolean, updated: string[], errors: string[]}}
 */
/**
 * Swap the pre-commit line an older UDS wrote (`npx` + the bare name `uds`) for
 * the block current UDS writes, and say what was done or why not.
 *
 * Runs in every `uds update` mode that is not narrowed to something else, and in
 * `--with-hooks`, and it runs BEFORE the "already up to date" early return: an
 * adopter whose standards are current is exactly the one still carrying the old
 * line. Under `--plan` it reports and writes nothing.
 *
 * Only a line UDS can be shown to have written is changed (exact match under
 * UDS's marker comment — see legacy-hook-migration.js); any other bare-name line
 * is reported with its line number and left alone.
 *
 * @param {string} projectPath
 * @param {object} manifest - mutated only to carry a refreshed install record
 * @param {{plan?: boolean}} [opts]
 * @returns {ReturnType<typeof migrateLegacyHuskyHook>}
 */
export function migrateLegacyPreCommitHook(projectPath, manifest, { plan = false } = {}) {
  const msg = t().commands.update;
  const r = migrateLegacyHuskyHook(projectPath, { plan, manifest });
  if (r.state === 'error') {
    console.log(chalk.yellow(`  ${msg.hookMigrateFailed.replace('{error}', r.error)}`));
    console.log();
  }
  if (r.state === 'migrated') console.log(chalk.green(`  ${msg.hookMigrated}`));
  if (r.state === 'would-migrate') console.log(chalk.cyan(`  ${msg.hookWouldMigrate}`));
  for (const k of r.kept) {
    console.log(chalk.yellow(`  ${msg.hookLegacyKept.replace('{line}', k.line).replace('{text}', k.text)}`));
  }
  if (r.state !== 'none') console.log();
  if (r.recorder) {
    persistRecorder(projectPath, r.recorder);
    // The manifest object is written again later in most update paths; without
    // this the record persisted just above would be overwritten by the older copy.
    Object.assign(manifest, mergeRecorderInto(manifest, r.recorder));
  }

  // XSPEC-482 R3 + R5: hooks that run the check and cannot stop a commit - the husky block that runs `check`
  // without `--ci`, and the native hook of 5.x .. 6.13.1 / the betas. Same treatment as above: only a text UDS
  // provably wrote is replaced, anything else is named and left alone, and --plan lists it.
  const huskyCi = migrateHuskyBlockWithoutCi(projectPath, { plan, manifest });
  if (huskyCi.state === 'error') console.log(chalk.yellow(`  ${msg.hookMigrateFailed.replace('{error}', huskyCi.error)}`));
  if (huskyCi.state === 'migrated') console.log(chalk.green(`  ${msg.hookHuskyCiMigrated}`)); // wire:update-migrates-husky-ci
  if (huskyCi.state === 'would-migrate') console.log(chalk.cyan(`  ${msg.hookHuskyCiWouldMigrate}`));

  const native = migrateOlderNativeHook(projectPath, { plan }); // wire:update-migrates-native-hook
  const nativeFrom = native.from === 'legacy-6.11' ? msg.hookNativeFromLegacy : msg.hookNativeFromWithoutCi;
  if (native.state === 'error') console.log(chalk.yellow(`  ${msg.hookNativeFailed.replace('{error}', native.error)}`));
  const saysPassed = native.from === 'says-passed';
  if (native.state === 'migrated') console.log(chalk.green(`  ${saysPassed ? msg.hookNativePassedMigrated : msg.hookNativeMigrated.replace('{from}', nativeFrom)}`));
  if (native.state === 'would-migrate') console.log(chalk.cyan(`  ${saysPassed ? msg.hookNativePassedWouldMigrate : msg.hookNativeWouldMigrate.replace('{from}', nativeFrom)}`));
  for (const k of native.kept) {
    console.log(chalk.yellow(`  ${msg.hookNativeKept.replace('{line}', k.line).replace('{text}', k.text)}`));
  }
  if (huskyCi.state !== 'none' || native.state !== 'none') console.log();
  for (const extra of [huskyCi.recorder, native.recorder]) {
    if (extra) {
      persistRecorder(projectPath, extra);
      Object.assign(manifest, mergeRecorderInto(manifest, extra));
    }
  }
  return r;
}

/** `uds update --layers [--plan]` */
function setUpLayers(projectPath, options) {
  const plan = planLayerTwo(projectPath);
  printLayerPlan(plan);
  if (plan.off) console.log(chalk.yellow(`  ${t().commands.layerInstall.wasTurnedOff}`));
  if (!plan.does || options.plan) return;
  const recorder = newRecorder();
  installLayerTwo(projectPath, plan, recorder); // wire:update-layers-installs
  persistRecorder(projectPath, recorder);
}

/**
 * XSPEC-537 R2: print one line per registered opt-in feature this project has not turned on and has not asked to stop hearing
 * about, then (a real update only) clear the "do not ask again" of a feature that is on by now.
 * Skipped while in-process tests run, like applyCommitMsgHook: the repo the suite runs in is not a project to judge.
 * @param {string} projectPath
 * @param {object} manifest
 * @param {{plan?: boolean}} options
 */
export function reportOptInHints(projectPath, manifest, options, { allowInTest = false } = {}) {
  if (process.env.VITEST && !allowInTest) return;
  const messages = t().optInHints;
  if (!options.plan) {
    try {
      clearDismissalsOfEnabledFeatures(projectPath, manifest);
    } catch {
      // the listing below says it out loud when the registry cannot be used
    }
  }
  printOptInHints(projectPath, manifest, {
    scope: 'update',
    messages,
    lang: getLanguage(),
    paint: (text, colour) => chalk[colour](text)
  });
}

/**
 * XSPEC-537 R3: `uds update --dismiss-hint <code>`. Records "do not ask again" in the manifest; `--plan` says it would and writes nothing.
 * An unknown code exits 1 and lists the codes there are. Turning the feature on clears the record (clearDismissalsOfEnabledFeatures).
 */
function dismissOptInHint(projectPath, manifest, code, options) {
  const messages = t().optInHints;
  let registry;
  try {
    registry = loadOptInRegistry();
  } catch (error) {
    console.log(chalk.red(`  ${messages.registryUnreadable.replace('{error}', error.message)}`));
    console.log();
    process.exitCode = 1;
    return;
  }
  const row = registry.features.find((f) => f.code === code);
  if (!row) {
    console.log(chalk.red(`  ${messages.dismissUnknown.replace('{code}', code).replace('{codes}', registry.features.map((f) => f.code).join(', '))}`));
    console.log();
    process.exitCode = 1;
    return;
  }
  if (options.plan) {
    console.log(chalk.cyan(`  ${messages.dismissedWouldRecord.replace('{code}', code)}`));
    console.log();
    return;
  }
  const { version } = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../package.json'), 'utf-8'));
  if (!recordHintDismissal(projectPath, code, version, manifest)) {
    console.log(chalk.red(`  ${messages.dismissNoManifest}`));
    console.log();
    process.exitCode = 1;
    return;
  }
  console.log(chalk.green(`  ${messages.dismissedRecorded.replace('{code}', code).replace('{enable}', row.enableCommand)}`));
  console.log();
}

/**
 * `--git-hooks` in a project whose `--no-git-hooks` also turned the pre-commit check off: put that check back.
 * A project that never recorded that is not given one: there the option means the commit-msg hook, as before.
 */
async function restorePreCommit(projectPath, manifest, options) {
  if (!preCommitDisabled(manifest)) return;
  if (options.plan) {
    console.log(chalk.cyan(`  ${t().commands.common.preCommitWouldInstall}`));
    return;
  }
  await setupHuskyHook(projectPath); // wire:update-git-hooks-restores-pre-commit
  // It recorded its files on disk; the manifest in memory is written later and must carry the same records.
  const raw = JSON.parse(readFileSync(join(projectPath, '.standards', 'manifest.json'), 'utf-8'));
  if (raw[RECORDS_KEY]) manifest[RECORDS_KEY] = raw[RECORDS_KEY];
}

/**
 * Update, leave alone or remove the git commit-msg hook, and say which. `--no-git-hooks` records the opt-out
 * in the manifest (and removes UDS's own untouched hook); `--git-hooks` clears it and installs. With neither flag a
 * hook that is not there is NOT installed (decision 680乙: `uds init` installs it, `uds update` only says how to get it,
 * unless the project opted out); a UDS hook that is there and untouched is brought up to date.
 * `--plan` reports and writes nothing, the choice included.
 * @param {string} projectPath
 * @param {object} manifest - carries the install records and the opt-out; changed to match what was recorded
 * @param {{plan?: boolean, gitHooks?: boolean}} options
 */
export function applyCommitMsgHook(projectPath, manifest, options, { allowInTest = false } = {}) {
  if (process.env.VITEST && !allowInTest) return; // in-process tests: the repo this suite runs in must not be touched
  const plan = !!options.plan;
  const wantOff = options.gitHooks === false;
  const wantOn = options.gitHooks === true;
  if (wantOn && !plan) recordGitHooksChoice(projectPath, false, manifest);
  const recorder = newRecorder();
  const effective = wantOn ? { ...manifest, gitHooks: undefined } : manifest;
  const result = ensureCommitMsgHook(projectPath, { manifest: effective, disable: wantOff, plan, recorder, installIfMissing: wantOn }); // wire:update-commit-msg-hook
  if (wantOff && !plan) recordGitHooksChoice(projectPath, true, manifest);
  if (recorder.files && Object.keys(recorder.files).length > 0) {
    persistRecorder(projectPath, recorder);
    Object.assign(manifest, mergeRecorderInto(manifest, recorder));
  }
  // Steady states say nothing on a plain update (quiet pass): `uds check` reports them. A change, a warning, the hint that
  // the hook is not installed (and how to turn it on), or an explicit --git-hooks / --no-git-hooks always gets its line.
  // `not-installed` is also quiet here: its line comes from the opt-in registry (reportOptInHints, XSPEC-537 R2).
  const steady = ['current', 'no-git', 'disabled', 'not-installed'].includes(result.state);
  if (!steady || options.gitHooks !== undefined) {
    reportCommitMsgHook(result, t().commands.common, projectPath);
    if (wantOff) { // wire:update-no-git-hooks-removes-pre-commit
      const alsoGone = result.state === 'would-remove' ? [relative(projectPath, result.file).split('\\').join('/')] : [];
      reportPreCommitOff(turnOffPreCommit(projectPath, { manifest, plan, alsoGone }), t().commands.common, { plan, colour: chalk });
    }
    console.log();
  }
}

/**
 * `uds update --with-hooks [--ai-tool <list>] [--plan] [--force]`
 *
 * Adds the enforcement hooks that are missing; a hook that is already there is not
 * touched, and the adopter's own hooks are never touched (see installMissingHooks).
 * Exit code 1 only when there is no hook-capable tool to act on, or an install failed:
 * "nothing to do" is 0, "could not tell which tool" is not.
 *
 * @param {string} projectPath
 * @param {object} manifest
 * @param {{ plan?: boolean, force?: boolean, aiTool?: string, yes?: boolean }} options
 * @returns {Promise<void>}
 */
export async function updateHooksOnly(projectPath, manifest, options = {}) {
  const ignored = ['skills', 'commands', 'syncRefs', 'integrationsOnly', 'standardsOnly', 'apply', 'rollback', 'prune']
    .filter((k) => options[k]).map((k) => `--${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}`);
  if (ignored.length) {
    console.log(chalk.yellow(`  ! --with-hooks does one thing and does not compose; ${ignored.join(', ')} ignored.`));
    console.log();
  }

  // The hook lines UDS wrote in the past belong to this command's subject too.
  migrateLegacyPreCommitHook(projectPath, manifest, { plan: !!options.plan });

  const capable = HOOK_CAPABLE_TOOLS.join(', ');
  const resolved = resolveHookTools(projectPath, manifest, { aiTool: options.aiTool });

  if (resolved.unknown.length) {
    console.log(chalk.red(`  ✗ No hook installer for: ${resolved.unknown.join(', ')}`));
    console.log(chalk.gray(`    Tools with hooks: ${capable}`));
    console.log();
    process.exitCode = 1;
    return;
  }
  if (resolved.tools.length === 0) {
    // Both non-interactive and interactive get the same message: there is no prompt to
    // fall back to here, so the way to say which tool is spelled out instead.
    console.log(chalk.yellow('  ⚠ Could not tell which AI tool to install hooks for.'));
    console.log(chalk.gray('    Neither this project\'s manifest nor its files name one of: ' + capable + '.'));
    console.log(chalk.gray('    Say which one:  uds update --with-hooks --ai-tool <tool>[,<tool>...]'));
    console.log(chalk.gray('    e.g.            uds update --with-hooks --ai-tool antigravity'));
    console.log(chalk.gray('    What is detected:  claude-code (.claude/ or CLAUDE.md) · codex (root AGENTS.md) · gemini-cli (GEMINI.md)'));
    console.log(chalk.gray('                       antigravity (.agents/AGENTS.md, .agents/rules/, .agents/workflows/, .agents/plugins/ or .agents/hooks.json; .agents/skills/ is shared with Codex and does not count)'));
    console.log();
    process.exitCode = 1;
    return;
  }

  console.log(chalk.bold(options.plan ? 'Hooks — plan (nothing is written)' : 'Hooks'));
  for (const tool of resolved.tools) {
    console.log(chalk.gray(`  ${tool}: ${resolved.sources[tool].join(', ')}`));
  }

  const install = () => installMissingHooks(projectPath, resolved.tools, {
    plan: !!options.plan,
    overwriteScripts: !!options.force,
    // dev-platform #545: only the hooks of the standards this project has installed (the manifest's list) are wired.
    installedStandards: installedStandardIds(manifest),
  });
  // A real run takes a rollback point first: the unmodified old scripts that are about to be replaced, and with
  // `--force` the edited ones that are about to be overwritten, are copied to `.uds-backups/` (decision 212甲).
  const guarded = options.plan
    ? { ok: true, value: install(), backupId: null }
    : withHookScriptBackup(projectPath, { overwrite: !!options.force, watchNew: true }, install);
  if (!guarded.ok) return; // nothing changed (no backup) or the write failed and was undone; already explained
  const { results, scripts, artifacts } = guarded.value;

  // Record what was just written (hook scripts, and folders UDS had to create) in
  // the manifest, so `uds uninstall` can remove exactly that. Never on --plan: a
  // plan writes nothing, and the recorder is empty then anyway.
  if (!options.plan) persistRecorder(projectPath, artifacts);
  // After the manifest write, so the backup records the manifest this step left behind.
  if (guarded.backupId) finalizeBackup(projectPath, guarded.backupId);

  let failed = false;
  for (const r of results) {
    const rel = r.path ? relative(projectPath, r.path) || r.path : '';
    if (r.outcome === 'installed') console.log(chalk.green(`  ✓ ${r.tool}: installed${r.repaired ? ' (replaced an out-of-date UDS entry)' : ''} — ${rel}`));
    else if (r.outcome === 'would-install') console.log(chalk.cyan(`  + ${r.tool}: would install${r.repaired ? ' (replacing an out-of-date UDS entry)' : ''} — ${rel}`));
    else if (r.outcome === 'unchanged') console.log(chalk.gray(`  · ${r.tool}: already installed, not touched — ${rel}`));
    else if (r.outcome === 'skipped') console.log(chalk.gray(`  · ${r.tool}: not wired — ${r.why}. Install the standard first:  uds update --add-standard <id>`));
    else { failed = true; console.log(chalk.yellow(`  ⚠ ${r.tool}: not installed — ${r.why}`)); }
    // dev-platform #310: which hooks go with that line (event, script, standard, severity), so the plan can be judged before it is run.
    if (r.outcome === 'installed' || r.outcome === 'would-install') printHookEntries(projectPath, r.tool, manifest, { plan: !!options.plan }); // wire:update-with-hooks-lists-entries
  }
  // Scripts are judged apart from the hook config: a config that is already there says nothing about
  // whether the script beside it is current (6.14.1-beta.1 shipped a security fix to exactly such a script).
  const { stale, overwritten } = printHookScriptReport(scripts, {
    projectPath,
    plan: !!options.plan,
    force: !!options.force,
    forceCommand: 'uds update --with-hooks --force'
  });
  if (guarded.backupId) {
    printBackupLocation(guarded.backupId);
    printBackupCleanup(guarded.cleanup);
  }
  // DEC-129 D3: said when the Claude Code hook was written just now, not when it was already there.
  if (results.some((r) => r.tool === 'claude-code' && r.outcome === 'installed')) {
    for (const line of CLAUDE_HOOK_TRUST_BOUNDARY_NOTICE) {
      console.log(chalk.yellow(`    ${line}`)); // wire:update-hooks-trust-boundary-notice
    }
  }
  if (results.some((r) => r.outcome === 'installed')) printEndingHints(projectPath);
  if (results.some((r) => r.tool === 'antigravity' && r.outcome === 'installed')) {
    console.log(chalk.yellow('    ⚠ Verified against a real agy session for a single turn without tool calls in `agy -p` mode only; multi-turn, tool-call turns and interactive mode are not yet verified.'));
  }
  if (results.some((r) => r.tool === 'codex' && r.outcome === 'installed')) {
    console.log(chalk.yellow('    ⚠ Codex will not run it until you trust it: open Codex in this project, trust the project, then run /hooks and trust this hook.'));
  }
  if (!results.some((r) => r.outcome === 'installed' || r.outcome === 'would-install') && !stale.length && !overwritten.length) {
    console.log(chalk.gray('  Nothing to add.'));
  }
  console.log();
  if (failed) process.exitCode = 1;
}

export function regenerateIntegrations(projectPath, manifest) {
  const aiTools = manifest.aiTools || [];

  if (aiTools.length === 0) {
    return { success: true, updated: [], errors: [] };
  }

  const results = {
    updated: [],
    errors: []
  };

  // Track generated files to handle AGENTS.md sharing
  const generatedFiles = new Set();
  const now = new Date().toISOString();

  for (const tool of aiTools) {
    // XSPEC-418 R3
    const targetFile = resolveIntegrationTargetFile(tool, manifest);
    if (generatedFiles.has(targetFile)) {
      continue; // Skip if already generated (AGENTS.md sharing)
    }

    // Shared with the reconciler so both paths emit the identical block.
    // buildToolIntegrationConfig already carries manifest.integrationTargets
    // through to writeIntegrationFile (XSPEC-418 R2).
    const toolConfig = buildToolIntegrationConfig(manifest, tool);

    const result = writeIntegrationFile(tool, toolConfig, projectPath);
    if (result.skipped) continue;
    if (result.success) {
      results.updated.push(result.path);
      generatedFiles.add(targetFile);

      // XSPEC-418 R6: no whole-file `fileHashes` entry for an integration
      // file — only the UDS block is tracked, below. A whole-file entry here
      // is exactly what made `uds check` report "CLAUDE.md (modified)" for
      // content outside the block that UDS's own marker-based update leaves
      // alone on purpose.

      // Track integration block hash for UDS content integrity
      if (result.blockHashInfo) {
        if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
        const normalizedBlockPath = result.path.replace(/\\/g, '/');
        manifest.integrationBlockHashes[normalizedBlockPath] = {
          ...result.blockHashInfo,
          installedAt: now
        };
      }
    } else {
      results.errors.push(`${tool}: ${result.error}`);
    }
  }

  // Regenerate universal AGENTS.md if enabled and not already covered
  if (manifest.generateAgentsMd && !generatedFiles.has('AGENTS.md')) {
    const summaryConfig = {
      // Raw — writeAgentsMdSummary resolves via the registry now.
      installedStandards: manifest.standards || [],
      standardsFormat: manifest.format || 'ai',
      language: manifest.options?.display_language || 'en',
      outputLanguage: manifest.options?.output_language || manifest.options?.commit_language || 'english',
      standardOptions: manifest.options || {}
    };
    const agentsMdResult = writeAgentsMdSummary(summaryConfig, projectPath);
    if (agentsMdResult.success && !agentsMdResult.skipped) {
      results.updated.push(agentsMdResult.path);
      if (agentsMdResult.blockHashInfo) {
        if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
        manifest.integrationBlockHashes[agentsMdResult.path] = {
          ...agentsMdResult.blockHashInfo,
          installedAt: now
        };
      }
      refreshTrackedFileHash(manifest, projectPath, agentsMdResult.path);
    }
  }

  // XSPEC-418 R6: drop any fileHashes entry left over from an older CLI (or
  // from refreshTrackedFileHash above, which predates this rule and still
  // refreshes AGENTS.md's whole-file hash if one is already tracked). Called
  // here rather than relying only on refreshIntegrationBlockHashes downstream
  // because not every caller of this function calls that afterward (`uds
  // config`'s AI-tools flow does not).
  pruneIntegrationFileHashes(manifest);

  return {
    success: results.errors.length === 0,
    updated: results.updated,
    errors: results.errors
  };
}

/**
 * Update integration files only (without updating standards)
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object
 */
/**
 * Ask for confirmation, or fail loudly when there is nobody to ask.
 * // implements XSPEC-372 R3
 *
 * `@inquirer/prompts` throws `ExitPromptError` when stdin is not a TTY. That
 * exception was never caught, and the process still ended with **exit code 0**
 * — so in CI a run that wrote nothing was indistinguishable from a successful
 * update. Measured 2026-08-10 on `uds update --apply` and reproduced with
 * `--force --apply`: zero files written, `echo $?` printed 0.
 *
 * Not auto-confirming: that would give an unattended environment broader
 * permission than an interactive one. Exit 2 rather than 1 keeps "could not
 * run" distinct from "ran and found a problem".
 */
async function confirmOrFail({ message, defaultValue = true, options }) {
  if (options?.yes) return true;
  try {
    return await inquirerConfirm({ message, default: defaultValue });
  } catch (err) {
    // Detect by what the prompt does, not by probing `process.stdin.isTTY`.
    // isTTY is a proxy for "somebody can answer", and it is wrong in both
    // directions — a mocked or wrapped stdin answers fine with isTTY unset.
    // The prompt failing IS the condition; anything else is a guess about it.
    const closed = err?.name === 'ExitPromptError' || /force closed the prompt/i.test(err?.message || '');
    if (!closed) throw err;
    console.log();
    console.log(chalk.red('Cannot ask for confirmation: there is nothing attached to answer the prompt (non-interactive shell, CI, or a pipe).'));
    console.log(chalk.gray(`  Pending question: ${message}`));
    console.log(chalk.gray('  Re-run with --yes to confirm up front. Nothing has been written.'));
    console.log();
    process.exit(2);
  }
}

/**
 * Ask for the decision-record level when nobody has chosen it, or when the options changed since; `-y` takes the default and
 * says so. `--apply` and `--force` record the answer themselves, after their backup. With no terminal and no `-y` nothing is asked and nothing is written: a pipe that stays open would hang the run.
 */
async function applyDecisionLevel(projectPath, manifest, options, { appliesLater }) {
  const ask = process.stdin.isTTY ? promptDecisionLevel : null;
  try {
    const choice = await decideDecisionLevel(projectPath, manifest, { yes: !!options.yes, ask });
    if (!choice) return null;
    console.log();
    manifest[DECISION_KEY] = choice; // the plain update writes this object back
    if (!appliesLater) recordDecisionChoice(projectPath, choice);
    return choice;
  } catch (error) {
    if (!isPromptClosed(error)) throw error;
    return null;
  }
}

async function updateIntegrationsOnly(projectPath, manifest, options = {}) {
  const msg = t().commands.update;

  console.log(chalk.cyan(msg.updatingIntegrationsOnly));
  console.log();

  const aiTools = manifest.aiTools || [];
  if (aiTools.length === 0) {
    console.log(chalk.yellow(msg.noAiToolsConfigured));
    console.log(chalk.gray(`  ${msg.runConfigure}`));
    console.log();
    return;
  }

  // --plan：只比對、不寫任何檔（連 manifest 也不寫）。
  // 這一段刻意不呼叫 regenerateIntegrations——那個函式會寫檔，
  // 「先寫再還原」的作法在中途掛掉時會留下壞狀態，比沒有 dry-run 更糟。
  if (options.plan) {
    console.log(chalk.bold('=== Integration Plan (dry run — nothing is written) ==='));
    const wouldChange = [];
    const unchanged = [];
    const ambiguous = [];
    const seen = new Set();
    for (const tool of aiTools) {
      // XSPEC-418 R3: the plan must show the actual target, not the default.
      const targetFile = resolveIntegrationTargetFile(tool, manifest);
      if (seen.has(targetFile)) continue;
      seen.add(targetFile);
      const savedMode = manifest.contentMode || 'auto';
      const resolvedMode = resolveContentModeForTool(tool, savedMode);
      const next = generateIntegrationContent({
        tool,
        categories: ['anti-hallucination', 'commit-standards', 'code-review'],
        // See resolveIntegrationLanguage's docblock: content language comes
        // from `display_language`, not `output_language`/`commit_language`.
        // This inline derivation ignored `display_language` entirely, so
        // `--plan` reported "would change" (or "unchanged" against an
        // already-wrong file) using the wrong language for any project with
        // display_language != output_language (e.g. zh-tw + bilingual).
        language: resolveIntegrationLanguage(manifest),
        // Passed raw. `basename()` here destroyed the two things the
        // generator needs: a registry ID cannot be turned back into a
        // filename once it has been through basename() (it comes out
        // unchanged, and an ID is not a filename), and an option entry loses
        // the `/options/` segment that classifies it. Resolution belongs
        // where the registry is consulted, not at the call site.
        installedStandards: manifest.standards || [],
        standardsFormat: manifest.format || 'ai',
        contentMode: resolvedMode.contentMode,
        level: resolvedMode.level,
        skillMap: nextSkillMap(tool, targetFile, resolveIntegrationLanguage(manifest), projectPath),
        outputLanguage: manifest.options?.output_language || manifest.options?.commit_language || 'english'
      });
      const full = join(projectPath, targetFile);
      const current = existsSync(full) ? readFileSync(full, 'utf8') : '';
      const format = targetFile.endsWith('.md') ? 'markdown' : 'plaintext';
      // XSPEC adopter-report Q5: an ambiguous marker pair can't be diffed
      // against — report it explicitly instead of crashing the whole plan.
      let cur;
      try {
        cur = extractMarkedContent(current, format).content || '';
      } catch (error) {
        if (error instanceof AmbiguousMarkerError) {
          ambiguous.push(`${targetFile}: ${error.message}`);
          continue;
        }
        throw error;
      }
      // 比對正規化過的內容：只關心「受管區塊會不會變」，不關心尾端空白。
      if (cur.trim() === String(next).trim()) {
        unchanged.push(targetFile);
      } else {
        const delta = String(next).trim().length - cur.trim().length;
        wouldChange.push(`${targetFile} (${delta >= 0 ? '+' : ''}${delta} bytes in the UDS block)`);
      }
    }
    if (ambiguous.length > 0) {
      console.log(chalk.red(`  ✗ Ambiguous UDS markers (${ambiguous.length}) — will not be touched by --apply:`));
      for (const a of ambiguous) console.log(chalk.gray(`      ${a}`));
    }
    if (wouldChange.length > 0) {
      console.log(chalk.yellow(`  ~ Would update (${wouldChange.length}):`));
      for (const f of wouldChange) console.log(chalk.gray(`      ${f}`));
    }
    if (unchanged.length > 0) {
      console.log(chalk.gray(`  = Unchanged (${unchanged.length}): ${unchanged.join(', ')}`));
    }
    console.log();
    console.log(chalk.gray('  Also NOT written in plan mode: .standards/manifest.json'));
    console.log(chalk.gray('  (a real run rewrites it — version, fileHashes, integrationBlockHashes,'));
    console.log(chalk.gray('   and it normalises any standards entries stored as full paths)'));
    console.log();
    return;
  }

  const spinner = createSpinner(msg.regeneratingIntegrations).start();

  // Use reusable regeneration function
  const results = regenerateIntegrations(projectPath, manifest);

  spinner.succeed(msg.regeneratedIntegrations.replace('{count}', results.updated.length));

  // Update manifest
  bumpManifestVersion(manifest);
  refreshIntegrationBlockHashes(manifest, projectPath);
  writeManifest(manifest, projectPath);

  // Summary
  console.log();
  console.log(chalk.green(msg.integrationsSuccess));
  console.log(chalk.gray(`  ${msg.filesUpdatedList.replace('{files}', results.updated.join(', ') || 'none')}`));

  if (results.errors.length > 0) {
    console.log();
    console.log(chalk.yellow(msg.integrationsErrors.replace('{count}', results.errors.length)));
    for (const err of results.errors) {
      console.log(chalk.gray(`    ${err}`));
    }
  }

  console.log();
  process.exit(0);
}

/**
 * Rebuild `manifest.integrationConfigs` from what the manifest already records.
 *
 * 🔴 Only `uds init`'s interactive flow and `--sync-refs` itself ever wrote this
 * key; no update or reconcile path backfills it, so a project created with
 * `uds init -y` carries `{}` from the first day (reproduced on a clean 6.9.0
 * project, 2026-09-16). `--sync-refs` then refuses to run — and `uds check` was
 * recommending exactly that command. Everything the config holds is derivable
 * from the manifest, so derive it instead of demanding the user re-init.
 *
 * Existing entries are never overwritten: they may hold choices (categories,
 * content mode) that this derivation cannot know.
 *
 * @param {Object} manifest - Manifest object (mutated)
 * @returns {number} How many entries were added
 */
export function backfillIntegrationConfigs(manifest) {
  if (!manifest.integrationConfigs) manifest.integrationConfigs = {};

  const tools = manifest.aiTools?.length ? manifest.aiTools : [];
  const byFile = new Map();
  for (const tool of tools) {
    // XSPEC-418 R3: keyed by the actual target file, or integrationConfigs
    // would key claude-code's entry as 'CLAUDE.md' while every other record
    // (integrations, integrationBlockHashes) already uses CLAUDE.local.md.
    const file = resolveIntegrationTargetFile(tool, manifest);
    if (file && !byFile.has(file)) byFile.set(file, tool);
  }
  // Integrations can be recorded as file names (`CLAUDE.md`) or tool keys.
  for (const entry of manifest.integrations || []) {
    const file = resolveIntegrationFile(entry) || (String(entry).includes('.') ? String(entry) : null);
    if (!file) continue;
    if (!byFile.has(file)) {
      const tool = getToolFromPath(file) || resolveToolKeyFromEntry(entry);
      if (tool) byFile.set(file, tool);
    }
  }

  let added = 0;
  for (const [file, tool] of byFile) {
    if (manifest.integrationConfigs[file]) continue;
    manifest.integrationConfigs[file] = {
      ...buildToolIntegrationConfig(manifest, tool),
      format: manifest.format || 'ai',
      backfilledAt: new Date().toISOString()
    };
    added++;
  }
  return added;
}

function resolveToolKeyFromEntry(entry) {
  const key = String(entry).replace(/\.[^.]+$/, '').toLowerCase();
  return SUPPORTED_AI_TOOLS?.[key] ? key : null;
}

/**
 * If the manifest already tracks this file, make its record describe what is on
 * disk now.
 *
 * Every path that writes AGENTS.md recorded `integrationBlockHashes` and none
 * recorded `fileHashes`, so a project whose manifest tracked the file (an older
 * install, or one where AGENTS.md was written as a tool's integration file) got
 * `⚠ AGENTS.md (modified)` from `uds check` the moment UDS itself regenerated
 * it. UDS wrote the file and did not record what it wrote.
 *
 * Conditional on purpose. `uds init` does not enrol AGENTS.md in `fileHashes`,
 * and adopters are expected to extend that summary — a path that started
 * tracking it would convert every legitimate edit into a reported fault. This
 * only ever refreshes a record that already exists.
 *
 * XSPEC-418 R6 narrowed that further: AGENTS.md is also tracked by its UDS
 * block (`integrationBlockHashes`) once one exists, and every call site of
 * this function now also calls `pruneIntegrationFileHashes` afterward — so a
 * `fileHashes` entry this refreshes is removed again in the same run. Kept
 * (rather than deleted outright) because it still matters for the moment
 * between this call and the prune, and for any caller added later that
 * forgets to prune; the prune is what actually enforces R6.
 *
 * @param {Object} manifest - Project manifest (mutated)
 * @param {string} projectPath - Project root
 * @param {string} relativePath - Path as UDS reports it
 * @returns {boolean} Whether a record was refreshed
 */
export function refreshTrackedFileHash(manifest, projectPath, relativePath) {
  if (!manifest?.fileHashes || !relativePath) return false;
  const normalized = String(relativePath).replace(/\\/g, '/');
  if (!(normalized in manifest.fileHashes)) return false;

  const hashInfo = computeFileHash(join(projectPath, normalized));
  if (!hashInfo) return false;

  manifest.fileHashes[normalized] = { ...hashInfo, installedAt: new Date().toISOString() };
  return true;
}

/**
 * Forget `fileHashes` records for files that are gone AND that UDS no longer
 * ships.
 *
 * `--prune` deletes files it finds while walking `.standards/`. A file the
 * adopter already removed by hand is not in that walk, so its record survived
 * every prune — and the record is what made `uds check` report the completed
 * migration as seven faults. Following MIGRATION-v6 §2 therefore produced a
 * complaint that no command could clear.
 *
 * This is not a deletion. The file is already absent and no registry entry can
 * ever resolve to it again, so the record cannot refer to anything. Both facts
 * are required: a missing file UDS still ships is a real fault and stays; a
 * descoped standard still on disk is `--prune`'s business, gated on ownership,
 * and is left alone here.
 *
 * @param {Object} manifest - Project manifest (mutated)
 * @param {string} projectPath - Project root
 * @param {{shippable?: Set<string>}} [deps] - Injection point for tests
 * @returns {string[]} Paths whose records were dropped, sorted
 */
export function pruneRetiredHashes(manifest, projectPath, deps = {}) {
  if (!manifest?.fileHashes) return [];

  let shippable;
  try {
    shippable = deps.shippable || getShippableFilenames();
  } catch {
    return [];
  }

  // A shippable set this small means the registry did not load, not that UDS
  // stopped shipping everything. Without this arm a broken install would empty
  // the manifest and every downstream check would go quiet at the same time.
  if (!shippable || shippable.size < 50) return [];

  const dropped = [];
  for (const recorded of Object.keys(manifest.fileHashes)) {
    const normalized = recorded.replace(/\\/g, '/');
    if (!normalized.startsWith('.standards/')) continue;
    const fileName = normalized.split('/').pop();
    if (shippable.has(fileName)) continue;
    if (existsSync(join(projectPath, recorded))) continue;
    delete manifest.fileHashes[recorded];
    dropped.push(recorded);
  }
  return dropped.sort();
}

/**
 * Build the config `--sync-refs` regenerates an integration file from.
 *
 * The stored `integrationConfigs[file]` is a snapshot taken when the file was
 * installed. Its `categories` are the thing sync-refs exists to update, and its
 * `installedStandards` is the thing that must never be trusted: it is not
 * refreshed by any path, so on a project upgraded across majors it still lists
 * standards that stopped shipping, and whatever it lists becomes the file's
 * content. That is how a manifest holding 73 standards produced a CLAUDE.md
 * announcing 76, which `uds check` then flagged against the same manifest.
 *
 * So: manifest-derived fields win, the caller's freshly computed categories win
 * over both, and anything the manifest knows nothing about (timestamps, fields
 * a future version adds) is carried through untouched.
 *
 * `outputLanguage` is the one place the stored value still gets a say — a
 * manifest with no `output_language` should not silently reset a project that
 * chose one before the option was recorded there.
 *
 * @param {Object} manifest - Project manifest
 * @param {string} toolName - Tool key (e.g. 'claude-code')
 * @param {Object} storedConfig - The existing integrationConfigs entry
 * @param {string[]} expectedCategories - Categories computed from current standards
 * @returns {Object} Config for writeIntegrationFile
 */
export function refreshIntegrationConfig(manifest, toolName, storedConfig = {}, expectedCategories = []) {
  const outputLanguage =
    manifest.options?.output_language
    || manifest.options?.commit_language
    || storedConfig.outputLanguage
    || storedConfig.commitLanguage
    || 'english';

  const fresh = buildToolIntegrationConfig(
    { ...manifest, options: { ...(manifest.options || {}), output_language: outputLanguage } },
    toolName
  );

  return {
    ...storedConfig,
    ...fresh,
    tool: toolName,
    categories: expectedCategories,
    outputLanguage,
    format: manifest.format || storedConfig.format || 'ai'
  };
}

/**
 * Sync integration file references based on manifest standards
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object
 */
async function syncIntegrationReferences(projectPath, manifest, { plan = false } = {}) {
  const msg = t().commands.update;

  console.log(chalk.cyan(msg.syncingRefs));
  console.log();

  // Rebuild the config when it is absent rather than sending the user away —
  // the manifest holds everything it is derived from.
  if (!manifest.integrationConfigs || Object.keys(manifest.integrationConfigs).length === 0) {
    const filled = backfillIntegrationConfigs(manifest);
    if (filled > 0) {
      console.log(chalk.gray(`  ${(msg.integrationConfigsBackfilled || 'Rebuilt integration config for {count} file(s) from the manifest.').replace('{count}', filled)}`));
      console.log();
    }
  }

  // Check if integrationConfigs exists
  if (!manifest.integrationConfigs || Object.keys(manifest.integrationConfigs).length === 0) {
    console.log(chalk.yellow(msg.noIntegrationConfigs));
    console.log(chalk.gray(`  ${msg.integrationConfigsRequired}`));
    console.log(chalk.gray(`  ${msg.thisHappensWhen}`));
    console.log(chalk.gray(`    ${msg.oldVersion}`));
    console.log(chalk.gray(`    ${msg.manuallyCopied}`));
    console.log();
    console.log(chalk.gray(`  ${msg.toFixThis}`));
    console.log(chalk.gray(`    ${msg.reinitialize}`));
    console.log(chalk.gray(`    ${msg.manuallyUpdateFiles}`));
    console.log();
    return;
  }

  // Calculate expected categories from current standards
  const expectedCategories = calculateCategoriesFromStandards(manifest.standards);
  console.log(chalk.gray(msg.expectedCategories));
  console.log(chalk.gray(`  ${expectedCategories.join(', ') || '(none)'}`));
  console.log();

  let updatedCount = 0;
  let skippedCount = 0;
  const now = new Date().toISOString();

  for (const [integrationPath, config] of Object.entries(manifest.integrationConfigs)) {
    const fullPath = join(projectPath, integrationPath);

    // Skip if file doesn't exist
    if (!existsSync(fullPath)) {
      console.log(chalk.gray(`  ${msg.skipping.replace('{path}', integrationPath)}`));
      skippedCount++;
      continue;
    }

    const currentCategories = config.categories || [];

    // Check if categories need to be updated
    if (arraysEqual(currentCategories.sort(), expectedCategories.sort())) {
      console.log(chalk.gray(`  ${msg.alreadyInSync.replace('{path}', integrationPath)}`));
      skippedCount++;
      continue;
    }

    // Get tool name for regeneration
    const toolName = config.tool || getToolFromPath(integrationPath);
    if (!toolName) {
      console.log(chalk.yellow(`  ${msg.unknownTool.replace('{path}', integrationPath)}`));
      skippedCount++;
      continue;
    }

    // Regenerate the integration file with updated categories, from the
    // manifest rather than from the snapshot stored beside it.
    const newConfig = refreshIntegrationConfig(manifest, toolName, config, expectedCategories);

    if (plan) {
      console.log(chalk.yellow(`  ~ ${integrationPath}: categories would change to ${expectedCategories.join(', ') || '(none)'} (dry run — nothing is written)`));
      updatedCount++;
      continue;
    }

    const result = writeIntegrationFile(toolName, newConfig, projectPath);
    if (result.skipped) continue;

    if (result.success) {
      console.log(chalk.green(`  ${msg.updated.replace('{path}', integrationPath)}`));
      console.log(chalk.gray(`    ${msg.categoriesChanged.replace('{old}', currentCategories.join(', ') || '(none)').replace('{new}', expectedCategories.join(', ') || '(none)')}`));

      // Update manifest config
      manifest.integrationConfigs[integrationPath] = {
        ...newConfig,
        generatedAt: now
      };

      // XSPEC-418 R6: no whole-file fileHashes entry — only the UDS block is
      // tracked, below.

      // Track integration block hash for UDS content integrity
      if (result.blockHashInfo) {
        if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
        const normalizedIntBlockPath = integrationPath.replace(/\\/g, '/');
        manifest.integrationBlockHashes[normalizedIntBlockPath] = {
          ...result.blockHashInfo,
          installedAt: now
        };
      }

      updatedCount++;
    } else {
      console.log(chalk.red(`  ${msg.failedToUpdate.replace('{path}', integrationPath).replace('{error}', result.error)}`));
    }
  }

  // Update manifest version and save
  if (updatedCount > 0) {
    bumpManifestVersion(manifest);
    refreshIntegrationBlockHashes(manifest, projectPath);
    if (plan) {
      console.log(chalk.gray('  (dry run — the manifest was not written)'));
    } else {
      writeManifest(manifest, projectPath);
    }
  }

  // Summary
  console.log();
  if (updatedCount > 0) {
    console.log(chalk.green(msg.updatedCount.replace('{count}', updatedCount)));
  }
  if (skippedCount > 0) {
    console.log(chalk.gray(`  ${msg.skippedCount.replace('{count}', skippedCount)}`));
  }
  console.log();

  // Exit explicitly
  process.exit(0);
}

/**
 * Update Skills for all AI agents (--skills option)
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object
 * @param {Object} [options] - CLI options (forwarded for locale resolution)
 */
/**
 * `--plan --skills`: say what a Skills update would do, and write nothing.
 * // implements XSPEC-372 R1
 *
 * Deliberately does not call installSkillsToMultipleAgents and roll back.
 * "Write then restore" leaves a broken tree if it dies halfway, which is worse
 * than having no dry run at all — the same reasoning as the integrations plan.
 */
/**
 * A general `uds update --plan` (no --skills/--commands scope) never called
 * planSkills/planCommands — those are the only two places version staleness
 * is computed, and they only run under `--plan --skills`/`--plan --commands`.
 * An adopter running plain `--plan` saw a clean reconciliation plan and
 * nothing else, with Skills or Commands a version behind and no hint that a
 * scoped plan would have said so. This prints a short, best-effort note —
 * not a full plan — so the general path is never silent about it.
 *
 * Skills staleness is read the same way planSkills does: per-installation,
 * from what is actually on disk (`getInstalledSkillsInfoForAgent`), because
 * different agents/levels can be out of sync independently. Commands have no
 * per-installation version on disk (only a file count), so Commands
 * staleness is read from the one version the manifest itself records
 * (`manifest.commands.version`, written by every path that installs
 * commands) against the latest version UDS ships. // implements XSPEC adopter-report Q3
 *
 * @param {string} projectPath
 * @param {Object} manifest
 */
function reportStaleSkillsCommandsHint(projectPath, manifest) {
  const repoInfo = getRepositoryInfo();
  const latestVersion = repoInfo.skills.version;
  const stale = [];

  const skillsInstallations = (manifest.skills?.installations || []).filter((i) => i.level !== 'marketplace');
  for (const inst of skillsInstallations) {
    const info = getInstalledSkillsInfoForAgent(inst.agent, inst.level, projectPath);
    const current = info?.version;
    if (current && current !== latestVersion) {
      stale.push({
        label: `${getAgentDisplayName(inst.agent)} (${inst.level}): Skills v${current} → v${latestVersion}`,
        flag: '--skills'
      });
    }
  }

  if (manifest.commands?.installed && (manifest.commands?.installations || []).length > 0) {
    const current = manifest.commands.version;
    if (current && current !== latestVersion) {
      stale.push({
        label: `Commands: v${current} → v${latestVersion}`,
        flag: '--commands'
      });
    }
  }

  if (stale.length === 0) return;

  console.log(chalk.yellow('  Skills/Commands installed but out of date:'));
  for (const s of stale) {
    console.log(chalk.gray(`    ~ ${s.label}`));
  }
  const flags = [...new Set(stale.map((s) => s.flag))];
  for (const flag of flags) {
    console.log(chalk.gray(`  Run \`uds update --apply --yes ${flag}\` to update.`));
  }
  console.log();
}

/**
 * `--add-skill <name>` / `--remove-skill <name>` (issue #298): put ONE skill into, or take it out of, every
 * tool folder this project has, and record the choice in the manifest so no later `uds update` (plain, `--apply`,
 * `--skills`) undoes it.
 *
 *   manifest.skills.extra     optional skills the project asked for
 *   manifest.skills.excluded  skills the project does not want (any skill, not only the optional ones)
 *
 * Alone it is a whole command: it does that and stops. Combined with `--apply` / `--force` / `--skills` /
 * `--commands` / `--standards-only` it does that first and then lets the rest run (on the same manifest object,
 * so the later steps carry the choice instead of overwriting it). `--plan` writes nothing and says what would happen.
 *
 * A user-level folder (`~/.claude/skills`) is shared by every project on the machine, so a removal leaves it
 * alone and says where it is; the choice still stops this project's updates from writing there.
 *
 * @returns {Promise<{carryOn: boolean}>} carryOn: the caller may go on to the other modes/scopes
 */
async function applySkillChoices(projectPath, manifest, options, addNames, removeNames) {
  const stop = (message) => {
    console.log(chalk.red(message));
    console.log();
    process.exitCode = 1;
    return { carryOn: false };
  };

  for (const [key, flag] of [['rollback', '--rollback'], ['claudeTarget', '--claude-target'], ['withHooks', '--with-hooks'],
    ['syncRefs', '--sync-refs'], ['integrationsOnly', '--integrations-only']]) {
    if (options[key]) return stop(`--add-skill / --remove-skill cannot be combined with ${flag}: run them as separate commands.`);
  }

  // Judge every name first; one bad name stops the run before anything is written.
  const shipped = getAvailableSkillNames();
  const toAdd = [];
  const toRemove = [];
  const unknown = [];
  let available = [];
  for (const [list, names] of [[toAdd, addNames], [toRemove, removeNames]]) {
    for (const raw of names) {
      const found = resolveSkillName(raw, shipped);
      if (found.folder) {
        if (!list.includes(found.folder)) list.push(found.folder);
      } else {
        unknown.push({ raw, reason: found.error });
        available = found.available;
      }
    }
  }
  if (unknown.length > 0) {
    for (const u of unknown) {
      console.log(chalk.red(u.reason === 'ambiguous'
        ? `'${u.raw}' names more than one skill; use the folder name.`
        : `Unknown skill '${u.raw}'. UDS does not ship a skill with that name.`));
    }
    console.log(chalk.gray('  Skills you can name (skill name, with the folder name in brackets when it differs):'));
    console.log(chalk.gray(`    ${available.join(', ')}`));
    console.log();
    process.exitCode = 1;
    return { carryOn: false };
  }
  const both = toAdd.filter((f) => toRemove.includes(f));
  if (both.length > 0) return stop(`'${skillDisplayName(both[0])}' is named by both --add-skill and --remove-skill; pick one.`);

  const skills = manifest.skills || {};
  const installations = fileBasedSkillInstallations(manifest);
  if (installations.length === 0 && ((skills.installations || []).some((i) => i.level === 'marketplace') || (skills.names || []).includes(MARKETPLACE_NAMES_SENTINEL))) {
    return stop('This project\'s skills come from the Claude Code plugin marketplace, which installs them as one set; --add-skill / --remove-skill choose per skill for skills UDS writes into folders.');
  }

  const label = (folder) => {
    const name = skillDisplayName(folder);
    return name === folder ? folder : `${name} (${folder})`;
  };
  const dirOf = ({ agent, level }) => getSkillsDirForAgent(agent, level || 'project', projectPath);
  const isInsideProject = (dir) => {
    const rel = relative(projectPath, dir).replace(/\\/g, '/');
    return rel !== '' && !rel.startsWith('..') && !/^[a-zA-Z]:/.test(rel) && !rel.startsWith('/');
  };
  const toolName = (inst) => getAgentDisplayName(inst.agent) || inst.agent;

  console.log(chalk.bold(options.plan ? 'Skill choices - plan (nothing is written)' : 'Skill choices'));
  if (installations.length === 0) {
    console.log(chalk.gray('  No skill folders are recorded for this project; the choice is recorded for when skills are installed.'));
  }

  // ── plan: say what would happen, write nothing ─────────────────────
  if (options.plan) {
    for (const folder of toAdd) {
      const where = installations.map((i) => `${toolName(i)} (${dirOf(i) ?? 'no folder'})`).join(', ');
      console.log(chalk.cyan(`  + would add ${label(folder)}${where ? ` to ${where}` : ''}`));
    }
    for (const folder of toRemove) {
      const present = installations.filter((i) => { const d = dirOf(i); return d && existsSync(join(d, folder)); });
      console.log(chalk.yellow(`  - would remove ${label(folder)}${present.length ? ` from ${present.map((i) => `${toolName(i)} (${dirOf(i)})`).join(', ')}` : ' (not on disk in any tool folder)'}, and record it so no update installs it`));
    }
    console.log();
    console.log(chalk.gray(`  Apply with: uds update${toAdd.map((f) => ` --add-skill ${skillDisplayName(f)}`).join('')}${toRemove.map((f) => ` --remove-skill ${skillDisplayName(f)}`).join('')}`));
    console.log();
    return { carryOn: false };
  }

  // ── apply ──────────────────────────────────────────────────────────
  const skillMapFile = [resolveIntegrationTargetFile('claude-code', manifest)].filter(Boolean);
  const backup = installations.length > 0 ? takeStepBackup(projectPath, 'skills', installations, 'skills', skillMapFile) : { ok: true, none: true };
  if (!backup.ok) {
    process.exitCode = 1;
    return { carryOn: false };
  }

  const { extra, excluded } = readSkillChoices(manifest);
  manifest.skills = manifest.skills || {};
  let failed = false;

  for (const folder of toRemove) {
    excluded.add(folder);
    extra.delete(folder);
    const removedFrom = [];
    const keptShared = [];
    for (const inst of installations) {
      const dir = dirOf(inst);
      if (!dir || !existsSync(join(dir, folder))) continue;
      if (!isInsideProject(dir)) {
        keptShared.push(join(dir, folder));
        continue;
      }
      try {
        rmSync(join(dir, folder), { recursive: true, force: true });
        removedFrom.push(`${toolName(inst)} (${dir})`);
        for (const key of Object.keys(manifest.skillHashes || {})) {
          if (key.startsWith(`${inst.agent}/${inst.level || 'project'}/${folder}/`)) delete manifest.skillHashes[key];
        }
      } catch (err) {
        failed = true;
        console.log(chalk.red(`  x could not remove ${join(dir, folder)}: ${err.message}`));
      }
    }
    if (Array.isArray(manifest.skills.names)) manifest.skills.names = manifest.skills.names.filter((n) => n !== folder);
    console.log(chalk.green(`  - removed ${label(folder)}${removedFrom.length ? ` from ${removedFrom.join(', ')}` : ' (it was not on disk in any tool folder)'}`));
    for (const shared of keptShared) {
      console.log(chalk.yellow(`    kept ${shared}: a user-level folder is shared by every project on this machine. Delete it yourself if you want it gone everywhere.`));
    }
    console.log(chalk.gray(`    recorded in the manifest (skills.excluded); no later update installs it. Undo: uds update --add-skill ${skillDisplayName(folder)}`));
  }

  if (toAdd.length > 0) {
    for (const folder of toAdd) {
      excluded.delete(folder);
      if (OPTIONAL_SKILLS[folder]) extra.add(folder);
    }
    if (installations.length > 0) {
      // The tool folder's `.manifest.json` says which UDS version the folder was written by. Writing one skill
      // must not make the others look current, so what it said before is put back afterwards.
      const bookkeeping = installations.filter((inst) => dirOf(inst)).map((inst) => join(dirOf(inst), '.manifest.json'));
      const before = bookkeeping.map((f) => (f && existsSync(f) ? readFileSync(f, 'utf-8') : null));
      const locale = resolveLocale(manifest, projectPath, options);
      const result = await installSkillsToMultipleAgents(installations, toAdd, projectPath, locale); // wire:add-skill-installs
      bookkeeping.forEach((f, i) => { if (before[i] !== null) writeFileSync(f, before[i]); });
      replaceSkillHashesForInstalled(manifest, result);
      manifest.skills.names = mergeInstalledNames(manifest.skills.names, result);
      if (!result.success) failed = true;
      for (const folder of toAdd) {
        const tools = result.installations.filter((r) => (r.installed || []).includes(folder)).map((r) => `${getAgentDisplayName(r.agent) || r.agent} (${r.targetDir})`);
        console.log(tools.length > 0
          ? chalk.green(`  + added ${label(folder)} to ${tools.join(', ')}`)
          : chalk.red(`  x could not add ${label(folder)}`));
      }
      for (const inst of result.installations) {
        for (const err of inst.errors || []) console.log(chalk.red(`    ${inst.agent}: ${err.skill}: ${err.error}`));
      }
    } else {
      for (const folder of toAdd) console.log(chalk.green(`  + ${label(folder)} will be installed when skills are installed for this project`));
    }
    for (const folder of toAdd) {
      console.log(chalk.gray(`    ${OPTIONAL_SKILLS[folder] ? 'recorded in the manifest (skills.extra)' : 'no longer excluded'}; updates keep it. Undo: uds update --remove-skill ${skillDisplayName(folder)}`));
    }
  }

  // Write the lists. An empty list is dropped, so a project that never chose anything keeps the manifest it had.
  for (const [key, set] of [['extra', extra], ['excluded', excluded]]) {
    if (set.size > 0) manifest.skills[key] = [...set].sort();
    else delete manifest.skills[key];
  }

  // Re-read before writing, as `updateSkillsOnly` does, and carry over only the fields this step owns.
  const fresh = readManifest(projectPath) || manifest;
  fresh.skills = manifest.skills;
  fresh.skillHashes = manifest.skillHashes;
  writeManifest(fresh, projectPath);
  if (refreshSkillMap(projectPath, fresh)) writeManifest(fresh, projectPath); // wire:skill-choice-updates-skill-map
  if (!backup.none) finishStepBackup(projectPath, backup);
  console.log();
  printOptionalSkillsSection(manifest, projectPath);

  if (failed) {
    process.exitCode = 1;
    return { carryOn: false };
  }
  const carryOn = Boolean(options.apply || options.force || options.skills || options.commands || options.standardsOnly);
  return { carryOn };
}

async function planSkills(projectPath, manifest, options, tierChoice = null) {
  const repoInfo = getRepositoryInfo();
  const latestVersion = repoInfo.skills.version;
  const installations = (manifest.skills?.installations || []).filter(i => i.level !== 'marketplace');

  console.log(chalk.bold('=== Skills Plan (dry run — nothing is written) ==='));

  if (installations.length === 0) {
    // Not "up to date". The manifest records no installation, so a Skills
    // update has nothing to act on — which is a different answer, and the one
    // that explains why `--skills` appears to do nothing here.
    console.log(chalk.yellow('  No Skills installations recorded in the manifest — nothing for --skills to update.'));
    if (manifest.skills?.installed) {
      console.log(chalk.gray('  (manifest.skills.installed is true but installations[] is empty; run `uds skills` to re-register)'));
    }
    console.log();
    return;
  }

  // XSPEC-482 R7: "unchanged" needs the files to agree too, as `uds update --plan` judges them - a recorded version
  // equal to the shipped one says nothing about a skill file that was deleted or edited.
  const skillActions = await skillActionsOf(projectPath, tierOptionsOf(tierChoice));

  // XSPEC-500 R3: `--plan --skills` says it too (it plans the same install `--apply --skills` carries out).
  if (tierChoice?.change) {
    printCapabilityTierPlan(
      tierChoice.change,
      skillsAffectedByTierChange({ manifest: withTierOf(manifest, tierChoice), projectPath, from: tierChoice.change.from, to: tierChoice.change.to }),
      tierChoice.notes
    );
  }

  let changed = 0;
  for (const inst of installations) {
    const info = getInstalledSkillsInfoForAgent(inst.agent, inst.level, projectPath);
    const current = info?.version || 'unknown';
    const dir = getSkillsDirForAgent(inst.agent, inst.level, projectPath) ?? '(no such folder)'; // XSPEC-486: null when the tool has no folder at that level
    const differing = skillActions.filter((a) => a.details?.metadata?.agent === inst.agent && (a.details?.metadata?.level || 'project') === inst.level);
    if (current === latestVersion && differing.length === 0) {
      console.log(chalk.gray(`  = ${getAgentDisplayName(inst.agent)} (${inst.level}): v${current} — unchanged`));
    } else if (current === latestVersion) {
      changed++;
      console.log(chalk.yellow(`  ~ ${getAgentDisplayName(inst.agent)} (${inst.level}): v${current} — ${differing.length} skill file(s) differ from what this UDS ships  ${dir}`));
    } else {
      changed++;
      console.log(chalk.yellow(`  ~ ${getAgentDisplayName(inst.agent)} (${inst.level}): v${current} → v${latestVersion}  ${dir}`));
    }
  }

  console.log();
  console.log(`Summary: ${changed} installation(s) would be updated, ${installations.length - changed} unchanged.`);
  console.log(chalk.gray(`  Locale that would be used: ${resolveLocale(manifest, projectPath, options)}`));
  console.log(chalk.gray('  Run `uds update --apply --yes --skills` to apply.'));
  console.log();
  printOptionalSkillsSection(manifest, projectPath);
}

/**
 * `--plan --commands`: same contract as planSkills.
 * // implements XSPEC-372 R1
 */
async function planCommands(projectPath, manifest, options) {
  const installations = manifest.commands?.installations || [];

  console.log(chalk.bold('=== Commands Plan (dry run — nothing is written) ==='));

  if (installations.length === 0) {
    console.log(chalk.yellow('  No slash-command installations recorded in the manifest — nothing for --commands to update.'));
    console.log();
    return;
  }

  // XSPEC-482 R7: ask the reconciler, the same question `uds update --plan` answers, instead of saying "would be
  // reinstalled" for every installation whatever is on disk. A project that is current used to get "51 command(s)
  // would be reinstalled" here, "unchanged" from `--plan --skills` and "No changes" from `--plan`.
  const actions = await commandActionsOf(projectPath);

  let changed = 0;
  for (const inst of installations) {
    const agent = typeof inst === 'string' ? inst : inst.agent;
    const level = typeof inst === 'string' ? 'project' : (inst.level || 'project');
    const info = getInstalledCommandsForAgent(agent, level, projectPath);
    const dir = getCommandsDirForAgent(agent, level, projectPath);
    const differing = actions.filter((a) => a.details?.metadata?.agent === agent && (a.details?.metadata?.level || 'project') === level);
    if (differing.length === 0) {
      console.log(chalk.gray(`  = ${getAgentDisplayName(agent)} (${level}): ${info?.count || 0} command(s) — unchanged`));
    } else {
      changed++;
      console.log(chalk.yellow(`  ~ ${getAgentDisplayName(agent)} (${level}): ${differing.length} command file(s) would be written or removed  ${dir}`)); // wire:plan-commands-asks-reconciler
    }
  }

  console.log();
  console.log(`Summary: ${changed} installation(s) would be reinstalled, ${installations.length - changed} unchanged.`);
  console.log(chalk.gray(`  Locale that would be used: ${resolveLocale(manifest, projectPath, options)}`));
  if (changed > 0) console.log(chalk.gray('  Run `uds update --apply --yes --commands` to apply.'));
  console.log();
}

/** The reconciler's plan actions for skill and command files (what `uds update --plan` would list). */
async function commandActionsOf(projectPath) {
  const { plan } = await reconcilerPlan(projectPath, {});
  return plan.actions.filter((a) => a.category === 'command');
}

async function skillActionsOf(projectPath, planOptions = {}) {
  const { plan } = await reconcilerPlan(projectPath, planOptions);
  return plan.actions.filter((a) => a.category === 'skill');
}

/**
 * How one scope step (Skills or commands) ends.
 *
 * Alone, it ends the process, as it always did. When `--skills` and `--commands` come
 * together the other scope still has to run, so it hands its exit code back instead and
 * {@link runScopes} ends the process once, with the worse code of the two.
 * (Found 2026-10-27 on Windows: `--skills --commands` ran one scope, exited 0 and said
 * nothing about the other. The same two axes XSPEC-372 R1/R2 separated, one level down.)
 * @param {number} code - 0 on success, non-zero on failure
 * @param {boolean} chained - true when another scope runs after this one
 * @returns {number} the code, so a caller can `return endScope(...)`
 */
function endScope(code, chained) {
  if (!chained) process.exit(code);
  return code;
}

/**
 * Run the scope steps the flags name. One scope runs exactly as before (it exits the
 * process itself). Both run in a fixed order, each printing its own section, and the
 * process ends with the worst code: any failure is non-zero, and so is a failure the
 * reconciler already recorded in `process.exitCode` (`--apply`).
 * @param {string} projectPath
 * @param {Object} manifest
 * @param {Object} options
 * @param {{skills: boolean, commands: boolean}} scopes
 */
async function runScopes(projectPath, manifest, options, { skills, commands }) {
  if (skills && commands) {
    const skillsCode = await updateSkillsOnly(projectPath, manifest, options, { chained: true });
    const commandsCode = await updateCommandsOnly(projectPath, manifest, options, { chained: true });
    process.exit(Math.max(skillsCode, commandsCode, Number(process.exitCode) || 0));
    return;
  }
  if (skills) await updateSkillsOnly(projectPath, manifest, options);
  if (commands) await updateCommandsOnly(projectPath, manifest, options);
}

async function updateSkillsOnly(projectPath, manifest, options, { chained = false } = {}) {
  const msg = t().commands.update;
  const repoInfo = getRepositoryInfo();
  const latestVersion = repoInfo.skills.version;

  console.log(chalk.cyan(msg.updatingSkillsOnly || 'Updating Skills for all AI Agents...'));
  console.log();

  // Check if any skills are installed
  const skillsInstallations = manifest.skills?.installations || [];

  if (skillsInstallations.length === 0) {
    // Check for legacy installation
    if (manifest.skills?.installed && manifest.skills?.location) {
      // Convert legacy format to new format
      const legacyLocation = manifest.skills.location;
      if (legacyLocation === 'user' || legacyLocation === 'project') {
        // 🔴 A legacy manifest records a LOCATION, never a tool — and this used to
        // fill the gap with `claude-code`, unconditionally. For everyone who ran the
        // old `uds init -y` in a codex or opencode repo, that guess is wrong and
        // self-perpetuating: the fix to `init.js` would never reach them, because
        // update would keep re-installing to `.claude/skills/` on the strength of a
        // tool name nobody ever recorded. (XSPEC-408 §18.3 — Codex does not read
        // that directory; measured, two arms, 2026-09-08.)
        //
        // So re-derive from what is actually detected in the repo, and keep
        // `claude-code` only as the fallback for when nothing is detected — which is
        // exactly the case the old line was written for.
        let detected = {};
        try {
          detected = detectAITools(projectPath) || {};
        } catch {
          // Detection failing puts us in the "we do not know" case, which is exactly
          // what the old unconditional `claude-code` line was for. Never let a probe
          // for extra information break the update that would have worked without it.
          detected = {};
        }
        const detectedSkillsTools = Object.entries(detected)
          .filter(([, present]) => present)
          .map(([key]) => (key === 'claudeCode' ? 'claude-code' : key === 'geminiCli' ? 'gemini-cli' : key))
          .filter(agent => {
            const config = getAgentConfig(agent);
            return Boolean(config?.supportsSkills && config?.skills);
          });
        const agents = detectedSkillsTools.length > 0 ? detectedSkillsTools : ['claude-code'];
        // XSPEC-486 R2: a tool with no folder at the recorded level (antigravity has no user-level one) is not given
        // an installation that has nowhere to go.
        // …and the run says so, as `init` and `config` do (beta.15 Windows retest, Issue 1: this path was silent).
        for (const agent of agents) {
          if (hasSkillsLevel(agent, legacyLocation)) {
            skillsInstallations.push({ agent, level: legacyLocation });
          } else {
            console.log(chalk.yellow(
              `⚠ ${getAgentDisplayName(agent) || agent}: ` +
              `${msg.skillsNoUserPath || 'has no user-level skills folder (only the project one), so this update left it out. To put its skills into this project instead: uds config --type skills --ai-tool antigravity --skills-location project'}`
            ));
          }
        }
      } else if (legacyLocation === 'marketplace') {
        console.log(chalk.yellow(msg.skillsViaMarketplace || 'Skills installed via Marketplace'));
        console.log(chalk.gray(`  ${msg.updateViaMarketplace || 'Update through Plugin Marketplace'}`));
        console.log();
        return endScope(0, chained);
      }
    }
  }

  if (skillsInstallations.length === 0) {
    console.log(chalk.yellow(msg.noSkillsInstalled || 'No Skills installations found'));
    console.log(chalk.gray(`  ${msg.runInitToInstall || 'Run uds init to install Skills'}`));
    console.log();
    return endScope(0, chained);
  }

  // Show current status
  console.log(chalk.gray(msg.currentSkillsStatus || 'Current Skills status:'));
  for (const inst of skillsInstallations) {
    if (inst.level === 'marketplace') {
      console.log(chalk.gray(`  ${getAgentDisplayName(inst.agent)}: Marketplace`));
      continue;
    }

    const info = getInstalledSkillsInfoForAgent(inst.agent, inst.level, projectPath);
    const displayName = getAgentDisplayName(inst.agent);
    const version = info?.version || 'unknown';
    const needsUpdate = version !== latestVersion;

    if (needsUpdate) {
      console.log(chalk.yellow(`  ${displayName} (${inst.level}): v${version} → v${latestVersion}`));
    } else {
      console.log(chalk.green(`  ${displayName} (${inst.level}): v${version} ✓`));
    }
  }
  console.log();

  // Filter out marketplace installations
  const fileBasedInstallations = skillsInstallations.filter(i => i.level !== 'marketplace');

  if (fileBasedInstallations.length === 0) {
    console.log(chalk.green(msg.allSkillsUpToDate || 'All Skills are up to date'));
    console.log();
    return endScope(0, chained);
  }

  // XSPEC-454 R1: this step writes outside the reconciler, so it takes its own rollback point — the skill
  // folders UDS ships, in each project-level skills folder (new ones are created, old ones rewritten, and
  // `.manifest.json` replaced), and nothing else: the adopter's own skills are not UDS's to roll back.
  // No backup, no write: an install that cannot be undone must not start.
  const skillsBackup = takeStepBackup(projectPath, 'skills', fileBasedInstallations, 'skills');
  if (!skillsBackup.ok) {
    return endScope(1, chained);
  }

  const spinner = createSpinner(msg.installingSkills || 'Installing Skills...').start();

  const skillsLocaleForUpdate = resolveLocale(manifest, projectPath, options);
  const result = await installSkillsToMultipleAgents(
    fileBasedInstallations,
    null, // Install all skills
    projectPath,
    skillsLocaleForUpdate
  );

  // Build location summary
  const locations = fileBasedInstallations.map(inst => {
    const displayName = getAgentDisplayName(inst.agent);
    const dir = getSkillsDirForAgent(inst.agent, inst.level, projectPath) ?? '(no such folder)'; // XSPEC-486
    return `${displayName}: ${dir}`;
  }).join(', ');

  if (result.totalErrors === 0) {
    // 🔴 `{count}` is worded "AI tools" in every locale, and this passed
    // `totalInstalled` — the number of skill FILES written, summed across targets.
    // A two-tool update of 55 skills printed "Updated Skills for 165 AI tools".
    // It was invisible while this branch only ran from the interactive flow; the
    // fix to `init.js` makes it the common path, so it stops being invisible.
    spinner.succeed((msg.skillsUpdated || 'Updated Skills in {count} locations: {locations}')
      // Counted from the same list that builds `locations`, so the number and the
      // names can never disagree — and it does not depend on the shape of the
      // installer's return value.
      .replace('{count}', fileBasedInstallations.length)
      .replace('{locations}', locations));
  } else {
    spinner.warn((msg.skillsUpdatedWithErrors || 'Updated Skills with {errors} errors')
      .replace('{errors}', result.totalErrors));
  }

  // Update manifest
  if (shouldRecordShipped(manifest.skills.version, latestVersion)) manifest.skills.version = latestVersion;
  manifest.skills.locale = skillsLocaleForUpdate;
  manifest.skills.installations = skillsInstallations;
  manifest.skills.names = mergeInstalledNames(manifest.skills.names, result);

  // Update skill hashes for integrity tracking
  if (result.allFileHashes) {
    replaceSkillHashesForInstalled(manifest, result);
  }
  // XSPEC-454 R2: and forget the records that were never UDS's (the manifest this merges into
  // may come from an installer that hashed the whole skills folder).
  pruneForeignSkillHashes(manifest);
  // XSPEC-456 R4: and the names UDS cannot vouch for (not shipped, or not on disk where installed).
  const skillNamesBefore = manifest.skills.names.length;
  pruneForeignSkillNames(manifest, projectPath, { checkDisk: true });
  const droppedSkillNames = skillNamesBefore - manifest.skills.names.length;
  if (droppedSkillNames > 0) {
    console.log(chalk.gray(
      `  ${(msg.droppedForeignNames || 'Dropped {count} skill/command name(s) from the manifest that UDS does not ship or that are not installed.').replace('{count}', droppedSkillNames)}`
    ));
  }

  // 🔴 Re-read before writing. `manifest` was loaded at the top of the update
  // command, BEFORE the reconciler ran; the reconciler writes its own copy to
  // disk — including the advanced `upstream.version` — and writing this stale
  // object back silently reverts it.
  //
  // Measured 2026-08-18 with probes inside plan-executor: results=57 failing=0,
  // registry version "6.7.1", "about to write upstream = {version:'6.7.1'}" —
  // and the value on disk afterwards was still the old one. The reconciler did
  // everything right and this write undid it. Both runs exited 0 and printed
  // "57 succeeded", so a repo could be fully upgraded while its own manifest
  // said otherwise, and the weekly staleness scout — which reads exactly
  // `upstream.version` — kept reporting it as behind. (XSPEC-382 R5)
  //
  // Only the fields this function owns are carried over: copying the whole
  // object back would reintroduce the same overwrite for any field a later
  // step adds.
  const freshForSkills = readManifest(projectPath) || manifest;
  freshForSkills.skills = manifest.skills;
  freshForSkills.skillHashes = manifest.skillHashes;
  writeManifest(freshForSkills, projectPath);
  finishStepBackup(projectPath, skillsBackup);

  console.log();
  // XSPEC-465 R1: a personal skill with the same name as one of the UDS skills just written wins silently.
  // Information only: it does not change what was installed or the exit code.
  printSkillNameCollisionWarning(projectPath);
  printOptionalSkillsSection(manifest, projectPath);
  return endScope(0, chained);
}

/**
 * Update slash commands for all AI agents (--commands option)
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object
 * @param {Object} [options] - CLI options (forwarded for locale resolution)
 */
async function updateCommandsOnly(projectPath, manifest, options, { chained = false } = {}) {
  const msg = t().commands.update;

  console.log(chalk.cyan(msg.updatingCommandsOnly || 'Updating slash commands for all AI Agents...'));
  console.log();

  // Check if any commands are installed
  let commandsInstallations = manifest.commands?.installations || [];

  // Check for legacy installation (backward compatibility)
  if (commandsInstallations.length === 0) {
    if (manifest.commands?.installed && manifest.aiTools?.length > 0) {
      // Convert legacy format: infer from aiTools that support commands
      for (const tool of manifest.aiTools) {
        const config = getAgentConfig(tool);
        if (config?.commands !== null) {
          // Legacy installations were always project level
          commandsInstallations.push({ agent: tool, level: 'project' });
        }
      }
    }
  }

  if (commandsInstallations.length === 0) {
    console.log(chalk.yellow(msg.noCommandsInstalled || 'No slash commands installations found'));
    console.log(chalk.gray(`  ${msg.runInitToInstall || 'Run uds init to install commands'}`));
    console.log();
    return endScope(0, chained);
  }

  // Show current status
  console.log(chalk.gray(msg.currentCommandsStatus || 'Current commands status:'));
  for (const inst of commandsInstallations) {
    // Support both {agent, level} objects and simple agent strings (backward compatibility)
    const agent = typeof inst === 'string' ? inst : inst.agent;
    const level = typeof inst === 'string' ? 'project' : (inst.level || 'project');

    const info = getInstalledCommandsForAgent(agent, level, projectPath);
    const displayName = getAgentDisplayName(agent);
    const count = info?.count || 0;
    const dir = getCommandsDirForAgent(agent, level, projectPath);

    console.log(chalk.gray(`  ${displayName} (${level}): ${count} commands in ${dir}`));
  }
  console.log();

  // XSPEC-454 R1: same as the Skills step — a rollback point first, and no write without one.
  const commandsBackup = takeStepBackup(projectPath, 'commands', commandsInstallations, 'commands');
  if (!commandsBackup.ok) {
    return endScope(1, chained);
  }

  const spinner = createSpinner(msg.installingCommands || 'Installing commands...').start();

  const commandsLocale = resolveLocale(manifest, projectPath, options);
  const result = await installCommandsToMultipleAgents(
    commandsInstallations,
    null, // Install all commands
    projectPath,
    commandsLocale
  );

  // Build location summary
  const locations = (commandsInstallations || []).map(inst => {
    const agent = typeof inst === 'string' ? inst : inst.agent;
    const level = typeof inst === 'string' ? 'project' : (inst.level || 'project');
    const displayName = getAgentDisplayName(agent);
    const dir = getCommandsDirForAgent(agent, level, projectPath);
    return `${displayName} (${level}): ${dir}`;
  }).join(', ');

  if (result.totalErrors === 0) {
    // XSPEC-454 R4: tools and commands are different numbers; see commandsUpdatedMessage.
    spinner.succeed(commandsUpdatedMessage(msg, commandsInstallations, result, locations));
  } else {
    spinner.warn((msg.commandsUpdatedWithErrors || 'Updated commands with {errors} errors')
      .replace('{errors}', result.totalErrors));
  }

  // Update manifest
  const repoInfo = getRepositoryInfo();
  manifest.commands = manifest.commands || {};
  manifest.commands.installed = true;
  if (shouldRecordShipped(manifest.commands.version, repoInfo.skills.version)) manifest.commands.version = repoInfo.skills.version;  // Track version
  // Normalize to {agent, level} format
  manifest.commands.installations = (commandsInstallations || []).map(inst => {
    if (typeof inst === 'string') {
      return { agent: inst, level: 'project' };
    }
    return inst;
  });
  manifest.commands.names = mergeInstalledNames(manifest.commands.names, result);

  // Update command hashes for integrity tracking
  if (result.allFileHashes) {
    if (!manifest.commandHashes) manifest.commandHashes = {};
    replaceCommandHashesForUpdatedAgents(manifest.commandHashes, result.allFileHashes);
  }
  // XSPEC-454 R2: and forget command records for commands UDS does not ship.
  pruneForeignCommandHashes(manifest);
  // XSPEC-456 R4: same for the command names.
  const commandNamesBefore = manifest.commands.names.length;
  pruneForeignCommandNames(manifest, projectPath, { checkDisk: true });
  const droppedCommandNames = commandNamesBefore - manifest.commands.names.length;
  if (droppedCommandNames > 0) {
    console.log(chalk.gray(
      `  ${(msg.droppedForeignNames || 'Dropped {count} skill/command name(s) from the manifest that UDS does not ship or that are not installed.').replace('{count}', droppedCommandNames)}`
    ));
  }

  // 🔴 Re-read before writing. `manifest` was loaded at the top of the update
  // command, BEFORE the reconciler ran; the reconciler writes its own copy to
  // disk — including the advanced `upstream.version` — and writing this stale
  // object back silently reverts it.
  //
  // Measured 2026-08-18 with probes inside plan-executor: results=57 failing=0,
  // registry version "6.7.1", "about to write upstream = {version:'6.7.1'}" —
  // and the value on disk afterwards was still the old one. The reconciler did
  // everything right and this write undid it. Both runs exited 0 and printed
  // "57 succeeded", so a repo could be fully upgraded while its own manifest
  // said otherwise, and the weekly staleness scout — which reads exactly
  // `upstream.version` — kept reporting it as behind. (XSPEC-382 R5)
  //
  // Only the fields this function owns are carried over: copying the whole
  // object back would reintroduce the same overwrite for any field a later
  // step adds.
  // Found by traversal, not by hitting it: the same shape existed here, and
  // fixing only the instance I ran into would have left the class open.
  const freshForCommands = readManifest(projectPath) || manifest;
  freshForCommands.commands = manifest.commands;
  freshForCommands.commandHashes = manifest.commandHashes;
  writeManifest(freshForCommands, projectPath);
  finishStepBackup(projectPath, commandsBackup);

  console.log();
  return endScope(0, chained);
}

/**
 * Check manifest.aiTools and detect missing/outdated Skills/Commands
 * @param {string} projectPath - Project path
 * @param {Object} manifest - Manifest object
 * @param {string} latestSkillsVersion - Latest skills version from repository
 * @param {boolean} debug - Show debug output
 * @returns {{missingSkills: Array, outdatedSkills: Array, missingCommands: Array, outdatedCommands: Array}}
 */
function checkNewFeatures(projectPath, manifest, latestSkillsVersion, debug = false) {
  const aiTools = manifest.aiTools || [];

  if (debug) {
    console.log();
    console.log(chalk.cyan('━'.repeat(50)));
    console.log(chalk.cyan.bold('🔍 Skills/Commands Detection Debug'));
    console.log(chalk.cyan('━'.repeat(50)));
    console.log(chalk.gray(`  aiTools in manifest: ${JSON.stringify(aiTools)}`));
    console.log(chalk.gray(`  declinedFeatures.skills: ${JSON.stringify(manifest.declinedFeatures?.skills || [])}`));
    console.log(chalk.gray(`  declinedFeatures.commands: ${JSON.stringify(manifest.declinedFeatures?.commands || [])}`));
    console.log(chalk.gray(`  manifest.skills.location: ${manifest.skills?.location || 'not set'}`));
    console.log();
  }

  if (aiTools.length === 0) {
    if (debug) {
      console.log(chalk.yellow('  No aiTools in manifest, skipping detection'));
    }
    return { missingSkills: [], outdatedSkills: [], missingCommands: [], outdatedCommands: [] };
  }

  // Get declined features from manifest (to exclude from prompts)
  const declinedSkills = manifest.declinedFeatures?.skills || [];
  const declinedCommands = manifest.declinedFeatures?.commands || [];

  const missingSkills = [];
  const outdatedSkills = [];
  const missingCommands = [];
  const outdatedCommands = [];

  for (const tool of aiTools) {
    if (debug) {
      console.log(chalk.cyan(`  Checking tool: ${tool}`));
    }

    const config = getAgentConfig(tool);
    if (!config) {
      if (debug) {
        console.log(chalk.red(`    ✗ No config found for '${tool}' - skipping`));
      }
      continue;
    }

    if (debug) {
      console.log(chalk.gray(`    config.supportsSkills: ${config.supportsSkills}`));
      console.log(chalk.gray(`    config.skills: ${config.skills ? 'defined' : 'null'}`));
      console.log(chalk.gray(`    config.commands: ${config.commands ? 'defined' : 'null'}`));
    }

    // Check Skills support
    if (config.supportsSkills && config.skills) {
      // Check if skills are actually installed for this agent (file-based check)
      const projectInfo = getInstalledSkillsInfoForAgent(tool, 'project', projectPath);
      const userInfo = getInstalledSkillsInfoForAgent(tool, 'user');

      // Check if using marketplace (Claude Code only) - marketplace auto-updates
      // IMPORTANT: Only trust marketplace if it's actually installed, not just what manifest says
      // Manifest can be stale if user removed marketplace plugin
      const marketplaceInfo = tool === 'claude-code' ? getMarketplaceSkillsInfo() : null;
      const usingMarketplace = tool === 'claude-code' && marketplaceInfo?.installed === true;

      // Only trust actual file existence, not manifest records
      // (manifest records can be stale if user deleted the directory)
      const hasSkills = projectInfo?.installed || userInfo?.installed || usingMarketplace;

      if (debug) {
        console.log(chalk.gray('    Skills check:'));
        console.log(chalk.gray(`      projectInfo?.installed: ${projectInfo?.installed || false}`));
        console.log(chalk.gray(`      userInfo?.installed: ${userInfo?.installed || false}`));
        console.log(chalk.gray(`      manifest.skills.location: ${manifest.skills?.location || 'not set'} (may be stale)`));
        console.log(chalk.gray(`      marketplaceInfo?.installed: ${marketplaceInfo?.installed || false} (actual status)`));
        console.log(chalk.gray(`      usingMarketplace: ${usingMarketplace} (only true if marketplace actually installed)`));
        console.log(chalk.gray(`      hasSkills: ${hasSkills}`));
        console.log(chalk.gray(`      declinedSkills.includes('${tool}'): ${declinedSkills.includes(tool)}`));
      }

      // Skip if user previously declined this tool's skills
      if (!hasSkills && !declinedSkills.includes(tool)) {
        if (debug) {
          console.log(chalk.green('    ✓ Added to missingSkills'));
        }
        missingSkills.push({
          agent: tool,
          displayName: getAgentDisplayName(tool),
          paths: config.skills
        });
      } else if (latestSkillsVersion) {
        // Check if installed Skills are outdated
        const installedInfo = userInfo || projectInfo;
        const installedVersion = installedInfo?.version;

        // Skip marketplace (auto-updates); treat unknown versions as outdated
        if (!usingMarketplace && (!installedVersion || installedVersion !== latestSkillsVersion)) {
          if (debug) {
            console.log(chalk.yellow(`    ✓ Added to outdatedSkills (${installedVersion || 'unknown'} → ${latestSkillsVersion})`));
          }
          outdatedSkills.push({
            agent: tool,
            displayName: getAgentDisplayName(tool),
            paths: config.skills,
            currentVersion: installedVersion || 'unknown',
            latestVersion: latestSkillsVersion,
            level: userInfo?.installed ? 'user' : 'project',
            path: installedInfo?.path
          });
        } else if (debug) {
          if (hasSkills) {
            console.log(chalk.gray('    - Skills already installed (hasSkills=true)'));
          }
          if (declinedSkills.includes(tool)) {
            console.log(chalk.gray('    - Previously declined by user'));
          }
        }
      }
    } else if (debug) {
      console.log(chalk.gray('    Skills: not supported or not configured'));
    }

    // Check Commands support
    if (config.commands !== null && config.commands) {
      // Check both project and user level installations
      const projectCmdInfo = getInstalledCommandsForAgent(tool, 'project', projectPath);
      const userCmdInfo = getInstalledCommandsForAgent(tool, 'user');

      // Only trust actual file existence, not manifest records
      const hasCommands = projectCmdInfo?.installed || userCmdInfo?.installed;

      if (debug) {
        console.log(chalk.gray('    Commands check:'));
        console.log(chalk.gray(`      projectCmdInfo?.installed: ${projectCmdInfo?.installed || false}`));
        console.log(chalk.gray(`      userCmdInfo?.installed: ${userCmdInfo?.installed || false}`));
        console.log(chalk.gray(`      hasCommands: ${hasCommands}`));
        console.log(chalk.gray(`      declinedCommands.includes('${tool}'): ${declinedCommands.includes(tool)}`));
      }

      // Skip if user previously declined this tool's commands
      if (!hasCommands && !declinedCommands.includes(tool)) {
        if (debug) {
          console.log(chalk.green('    ✓ Added to missingCommands'));
        }
        missingCommands.push({
          agent: tool,
          displayName: getAgentDisplayName(tool),
          paths: config.commands
        });
      } else if (hasCommands && latestSkillsVersion) {
        // Check if installed Commands are outdated (similar to Skills)
        const installedCmdInfo = userCmdInfo?.installed ? userCmdInfo : projectCmdInfo;
        const installedCmdVersion = installedCmdInfo?.version;

        if (debug) {
          console.log(chalk.gray(`      installedCmdVersion: ${installedCmdVersion || 'unknown'}`));
          console.log(chalk.gray(`      latestSkillsVersion: ${latestSkillsVersion}`));
        }

        // Check if version differs from latest; treat unknown versions as outdated
        if (!installedCmdVersion || installedCmdVersion !== latestSkillsVersion) {
          if (debug) {
            console.log(chalk.yellow(`    ✓ Added to outdatedCommands (${installedCmdVersion || 'unknown'} → ${latestSkillsVersion})`));
          }
          outdatedCommands.push({
            agent: tool,
            displayName: getAgentDisplayName(tool),
            paths: config.commands,
            currentVersion: installedCmdVersion || 'unknown',
            latestVersion: latestSkillsVersion,
            level: userCmdInfo?.installed ? 'user' : 'project',
            path: installedCmdInfo?.path
          });
        } else if (debug) {
          console.log(chalk.gray('    - Commands up to date'));
        }
      } else if (debug) {
        if (declinedCommands.includes(tool)) {
          console.log(chalk.gray('    - Previously declined by user'));
        }
      }
    } else if (debug) {
      console.log(chalk.gray('    Commands: not supported'));
    }

    if (debug) {
      console.log();
    }
  }

  if (debug) {
    console.log(chalk.cyan('━'.repeat(50)));
    console.log(chalk.cyan(`Result: ${missingSkills.length} missing Skills, ${outdatedSkills.length} outdated Skills, ${missingCommands.length} missing Commands, ${outdatedCommands.length} outdated Commands`));
    console.log(chalk.cyan('━'.repeat(50)));
    console.log();
  }

  return { missingSkills, outdatedSkills, missingCommands, outdatedCommands };
}

/**
 * Prompt user to install new features discovered during update
 * @param {Array} missingSkills - Array of {agent, displayName, paths}
 * @param {Array} outdatedSkills - Array of {agent, displayName, paths, currentVersion, latestVersion, level, path}
 * @param {Array} missingCommands - Array of {agent, displayName, path}
 * @param {Array} outdatedCommands - Array of {agent, displayName, paths, currentVersion, latestVersion, level, path}
 * @returns {Promise<{installSkills: Array, updateSkills: Array, installCommands: Array, updateCommands: Array, declinedSkills: Array, declinedCommands: Array}>}
 */
async function promptNewFeatureInstallation(missingSkills, outdatedSkills, missingCommands, outdatedCommands = []) {
  const msg = t().commands.update;

  // If nothing to do, return empty
  if (missingSkills.length === 0 && outdatedSkills.length === 0 && missingCommands.length === 0 && outdatedCommands.length === 0) {
    return { installSkills: [], updateSkills: [], installCommands: [], updateCommands: [], declinedSkills: [], declinedCommands: [] };
  }

  console.log();
  console.log(chalk.cyan('━'.repeat(50)));
  console.log(chalk.cyan.bold(msg.newFeaturesAvailable || 'New Features Available'));
  console.log(chalk.cyan('━'.repeat(50)));
  console.log();

  const result = { installSkills: [], updateSkills: [], installCommands: [], updateCommands: [], declinedSkills: [], declinedCommands: [] };

  // Handle missing Skills using unified prompt (consistent with init/configure)
  if (missingSkills.length > 0) {
    console.log(chalk.yellow(msg.skillsNotInstalledFor || 'Skills not yet installed for these AI tools:'));
    for (const skill of missingSkills) {
      console.log(chalk.gray(`  • ${skill.displayName}`));
    }

    // Use unified prompt from init.js (allows per-tool level selection)
    const missingAgents = missingSkills.map(s => s.agent);
    const installations = await promptSkillsInstallLocation(missingAgents);

    if (installations.length > 0) {
      result.installSkills = installations;
    }

    // Track declined skills (agents not selected for installation)
    const installedAgents = installations.map(i => i.agent);
    result.declinedSkills = missingAgents.filter(a => !installedAgents.includes(a));
  }

  // Handle outdated Skills with checkbox selection
  if (outdatedSkills.length > 0) {
    console.log(chalk.yellow(msg.skillsOutdatedFor || 'Skills updates available for these AI tools:'));
    for (const skill of outdatedSkills) {
      const levelLabel = skill.level === 'user' ? 'user' : 'project';
      const pathDisplay = skill.path || getSkillsDirForAgent(skill.agent, skill.level) || '(no such folder)';
      console.log(chalk.gray(`  • ${skill.displayName} (${levelLabel}: ${pathDisplay})`));
      console.log(chalk.gray(`      ${skill.currentVersion} → ${skill.latestVersion}`));
    }
    console.log();

    // Build checkbox choices with path info
    const updateChoices = outdatedSkills.map(skill => {
      const levelLabel = skill.level === 'user' ? 'user' : 'project';
      const pathDisplay = skill.path || getSkillsDirForAgent(skill.agent, skill.level) || '(no such folder)';
      return {
        name: `${skill.displayName} ${chalk.gray(`(${levelLabel}: ${pathDisplay}) ${skill.currentVersion} → ${skill.latestVersion}`)}`,
        value: skill.agent,
        checked: true  // Default checked for opt-out behavior
      };
    });

    // Add skip option
    updateChoices.push(new Separator());
    updateChoices.push({
      name: chalk.gray(msg.skipSkillsUpdate || 'Skip Skills update'),
      value: '__skip__'
    });

    const selectedUpdateAgents = await checkbox({
      message: msg.selectSkillsToUpdate || 'Select AI tools to update Skills for:',
      choices: updateChoices,
      validate: (answer) => {
        if (answer.includes('__skip__') && answer.length > 1) {
          return msg.skipValidationError || 'Cannot select Skip with other options';
        }
        return true;
      }
    });

    // Filter out skip and map to update info
    const filteredUpdateAgents = selectedUpdateAgents.filter(a => a !== '__skip__');

    if (filteredUpdateAgents.length > 0) {
      result.updateSkills = filteredUpdateAgents.map(agent => {
        const skillInfo = outdatedSkills.find(s => s.agent === agent);
        return {
          agent,
          level: skillInfo.level,
          path: skillInfo.path
        };
      });
    }
    console.log();
  }

  // Handle missing Commands using unified prompt (consistent with init/configure)
  if (missingCommands.length > 0) {
    console.log(chalk.yellow(msg.commandsNotInstalledFor || 'Slash commands not yet installed for these AI tools:'));
    for (const cmd of missingCommands) {
      console.log(chalk.gray(`  • ${cmd.displayName}`));
    }

    // Use unified prompt from init.js (allows per-tool level selection)
    const missingAgents = missingCommands.map(c => c.agent);
    const installations = await promptCommandsInstallation(missingAgents);

    if (installations.length > 0) {
      result.installCommands = installations;
    }

    // Track declined commands (agents not selected for installation)
    const installedAgents = installations.map(i => i.agent);
    result.declinedCommands = missingAgents.filter(a => !installedAgents.includes(a));
  }

  // Handle outdated Commands with checkbox selection (similar to Skills)
  if (outdatedCommands.length > 0) {
    console.log(chalk.yellow(msg.commandsOutdatedFor || 'Commands updates available for these AI tools:'));
    for (const cmd of outdatedCommands) {
      const levelLabel = cmd.level === 'user' ? 'user' : 'project';
      const pathDisplay = cmd.path || getCommandsDirForAgent(cmd.agent, cmd.level);
      console.log(chalk.gray(`  • ${cmd.displayName} (${levelLabel}: ${pathDisplay})`));
      console.log(chalk.gray(`      ${cmd.currentVersion} → ${cmd.latestVersion}`));
    }
    console.log();

    // Build checkbox choices with path info
    const updateCmdChoices = outdatedCommands.map(cmd => {
      const levelLabel = cmd.level === 'user' ? 'user' : 'project';
      const pathDisplay = cmd.path || getCommandsDirForAgent(cmd.agent, cmd.level);
      return {
        name: `${cmd.displayName} ${chalk.gray(`(${levelLabel}: ${pathDisplay}) ${cmd.currentVersion} → ${cmd.latestVersion}`)}`,
        value: cmd.agent,
        checked: true  // Default checked for opt-out behavior
      };
    });

    // Add skip option
    updateCmdChoices.push(new Separator());
    updateCmdChoices.push({
      name: chalk.gray(msg.skipCommandsUpdate || 'Skip Commands update'),
      value: '__skip__'
    });

    const selectedUpdateCmdAgents = await checkbox({
      message: msg.selectCommandsToUpdate || 'Select AI tools to update Commands for:',
      choices: updateCmdChoices,
      validate: (answer) => {
        if (answer.includes('__skip__') && answer.length > 1) {
          return msg.skipValidationError || 'Cannot select Skip with other options';
        }
        return true;
      }
    });

    // Filter out skip and map to update info
    const filteredUpdateCmdAgents = selectedUpdateCmdAgents.filter(a => a !== '__skip__');

    if (filteredUpdateCmdAgents.length > 0) {
      result.updateCommands = filteredUpdateCmdAgents.map(agent => {
        const cmdInfo = outdatedCommands.find(c => c.agent === agent);
        return {
          agent,
          level: cmdInfo.level,
          path: cmdInfo.path
        };
      });
    }
    console.log();
  }

  return result;
}

// ─── DSR (Declarative State Reconciliation) Handlers ─────────────

/**
 * Take the rollback point for a Skills/Commands step (XSPEC-454 R1).
 * Prints what it did; `ok: false` means the caller must not write anything.
 */
function takeStepBackup(projectPath, label, installations, kind, alsoWrites = []) {
  const { paths, outside } = stepWritePaths(projectPath, installations, kind);
  const backup = createStepBackup(projectPath, { label, paths: [...paths, ...alsoWrites], notBackedUp: outside });
  if (backup.errors.length > 0) {
    console.log(chalk.red(`Could not take a backup before updating ${label}; nothing was changed.`));
    for (const err of backup.errors) console.log(chalk.red(`  ${err}`));
    console.log();
    return { ok: false };
  }
  return { ok: true, backupId: backup.backupId, cleanup: cleanupBackupsQuietly(projectPath) };
}

/** The step is over (its last manifest write is done): record what it created, and say how to undo it. */
function finishStepBackup(projectPath, backup) {
  finalizeBackup(projectPath, backup.backupId);
  printBackupLocation(backup.backupId);
  printBackupCleanup(backup.cleanup);
}

// ─── Hook scripts in scripts/hooks/ (decision 212甲) ─────────────────

/**
 * Does this invocation replace out-of-date hook scripts in scripts/hooks/? A run narrowed to something else stays narrowed,
 * and `--with-hooks` has its own path (updateHooksOnly). NOT the same gate as the pre-commit line migration above: that one
 * also runs for `--apply`/`--force`/`--plan` combined with a scope flag (#310).
 */
function hookStepApplies(options) {
  return !options.rollback && !options.withHooks && !options.skills && !options.commands
    && !options.standardsOnly && !options.integrationsOnly && !options.syncRefs && !options.claudeTarget;
}

/** The measured state of scripts/hooks/, or an empty one: a notice about scripts is never why `uds update` fails. */
function diffHookScriptsQuietly(projectPath) {
  try {
    return diffHookScripts(projectPath);
  } catch {
    return { added: 0, addedPaths: [], identical: 0, stale: [], kept: [] };
  }
}

const hookRel = (p) => `scripts/hooks/${p}`;
const fmtHookList = (list) => `${list.slice(0, 5).join(', ')}${list.length > 5 ? ', ...' : ''}`;

/**
 * Print what happened (or, with `plan`, what would happen) to the hook scripts. One set of lines for every
 * command that touches them. Returns the three lists it printed.
 *
 * @param {{ stale?: Array<{path:string, since:string}>, kept: string[], replaced?: string[], overwritten?: string[] }} scripts
 * @param {{ plan?: boolean, force?: boolean, forceCommand: string, projectPath: string }} ctx
 */
function printHookScriptReport(scripts, { plan = false, force = false, forceCommand, projectPath }) {
  // A plan reports what is measured; a real run reports only what the installer says it WROTE
  // (`replaced`), never what it measured — so a refresh that did nothing cannot print "replaced".
  const sinceOf = new Map((scripts.stale ?? []).map((x) => [x.path, x.since]));
  const stale = plan ? (scripts.stale ?? []).map((x) => x.path) : (scripts.replaced ?? []);
  if (stale.length) {
    const named = fmtHookList(stale.map((p) => `${p} (unmodified copy from UDS ${sinceOf.get(p)})`));
    if (plan) console.log(chalk.cyan(`  + would replace ${stale.length} out-of-date hook script(s) in scripts/hooks/: ${named}`));
    else console.log(chalk.green(`  ✓ replaced ${stale.length} out-of-date hook script(s) in scripts/hooks/: ${named}`));
  }
  const overwritten = plan ? (force ? scripts.kept : []) : (scripts.overwritten ?? []);
  // UDS-SPEC-004 R5: the engine that asks for the ending table arrives with this replacement, so this is when to say so.
  if ([...stale, ...overwritten].includes('turn-completion/engine.mjs')) printEndingHints(projectPath); // wire:update-says-ending-table
  if (overwritten.length) {
    if (plan) console.log(chalk.cyan(`  + --force would overwrite ${overwritten.length} edited hook script(s): ${fmtHookList(overwritten)}`));
    else console.log(chalk.yellow(`  ! --force: overwrote ${overwritten.length} edited hook script(s) with the shipped version: ${fmtHookList(overwritten)}`));
  }
  const kept = plan && force ? [] : scripts.kept;
  if (kept.length) {
    console.log(chalk.yellow(`  ! ${kept.length} hook script(s) in scripts/hooks/ differ from this UDS version and ${plan ? 'would be' : 'were'} kept: ${fmtHookList(kept)}`));
    console.log(chalk.gray('    They match no copy UDS ever shipped, so they look edited (or are not UDS\'s). An edited script does not receive fixes made to the shipped one.'));
    console.log(chalk.gray(`    To overwrite them with the shipped versions (a backup is taken first): ${forceCommand}`));
  }
  return { stale, overwritten, kept };
}

/** `--plan`: say which hook scripts `uds update --apply` (and plain `uds update`) would replace. Writes nothing. */
function reportHookScriptsForPlan(projectPath) {
  const scripts = diffHookScriptsQuietly(projectPath);
  if (!scripts.stale.length && !scripts.kept.length) return;
  printHookScriptReport(scripts, { projectPath, plan: true, forceCommand: 'uds update --with-hooks --force' });
  console.log();
}

/**
 * Rewrite hook scripts with a rollback point (decision 212甲).
 *
 * The scripts about to be overwritten - the unmodified old copies and, when `overwrite`, the edited ones - are
 * copied into a backup first, in the same `.uds-backups/` folder and format as every other step, so
 * `uds update --rollback` puts them back. `write` then does the writing; if it throws, the backup is applied
 * on the spot and nothing is left half-replaced.
 *
 * @param {string} projectPath
 * @param {{ overwrite?: boolean, watchNew?: boolean }} opts
 *   overwrite: the edited scripts are overwritten too (`--with-hooks --force`)
 *   watchNew:  also watch the scripts that do not exist yet, so a rollback removes what the step created
 * @param {() => any} write
 * @returns {{ ok: boolean, value?: any, backupId: string|null, cleanup?: object|null }}
 *   `ok: false`: nothing was changed (no backup could be taken) or the write failed and was undone; the
 *   explanation is already printed and the exit code set.
 */
function withHookScriptBackup(projectPath, { overwrite = false, watchNew = false } = {}, write) {
  const diff = diffHookScripts(projectPath);
  const targets = [...diff.stale.map((x) => hookRel(x.path)), ...(overwrite ? diff.kept.map(hookRel) : [])];
  if (targets.length === 0) return { ok: true, value: write(), backupId: null };

  const backup = createStepBackup(projectPath, {
    label: 'hooks',
    mustBackUp: targets,
    paths: watchNew ? diff.addedPaths.map(hookRel) : []
  });
  const missing = targets.filter((t) => !backup.backedUp.includes(t));
  if (backup.errors.length > 0 || missing.length > 0) {
    console.log(chalk.red('Could not take a backup before replacing hook scripts; nothing was changed.'));
    for (const err of backup.errors) console.log(chalk.red(`  ${err}`));
    for (const m of missing) console.log(chalk.red(`  Not backed up: ${m}`));
    console.log();
    process.exitCode = 1;
    return { ok: false, backupId: backup.backupId };
  }
  const cleanup = cleanupBackupsQuietly(projectPath);

  try {
    return { ok: true, value: write(), backupId: backup.backupId, cleanup };
  } catch (err) {
    // The write failed part-way. Finalize first so the backup knows what the step created, then put everything back.
    finalizeBackup(projectPath, backup.backupId);
    const undo = rollbackLast(projectPath, backup.backupId);
    console.log(chalk.red(`  ✗ Replacing hook scripts failed: ${err.message}`));
    if (undo.success) {
      console.log(chalk.yellow(`    The hook scripts were restored from the backup (${backup.backupId}); none was left half-replaced.`));
    } else {
      console.log(chalk.red(`    Restoring them from the backup ALSO failed: ${undo.errors.join('; ')}`));
      console.log(chalk.red(`    Copy the files back by hand from ${backup.backupId}/scripts/hooks/.`));
    }
    console.log();
    process.exitCode = 1;
    return { ok: false, backupId: backup.backupId };
  }
}

/**
 * The hook-script step of `uds update --apply`, `--force` and plain `uds update`: replace the unmodified old
 * copies (backup first), keep the edited ones and say so. Never installs a hook config or a script that is not
 * there yet - that stays `--with-hooks`.
 *
 * Never throws: a hook-script problem is reported and sets the exit code, it does not abort the rest of the update.
 *
 * @returns {{ replaced: string[], failed: boolean }}
 */
function runHookScriptStep(projectPath) {
  try {
    const before = diffHookScripts(projectPath);
    if (before.stale.length === 0 && before.kept.length === 0) return { replaced: [], failed: false };

    const guarded = withHookScriptBackup(projectPath, {}, () => replaceStaleHookScripts(projectPath));
    if (!guarded.ok) return { replaced: [], failed: true };
    const { scripts, artifacts } = guarded.value;
    // Record what was written in the manifest first, then finalize: the backup notes the manifest it left behind.
    persistRecorder(projectPath, artifacts);
    if (guarded.backupId) finalizeBackup(projectPath, guarded.backupId);
    const printed = printHookScriptReport(scripts, { projectPath, forceCommand: 'uds update --with-hooks --force' });
    if (guarded.backupId) {
      printBackupLocation(guarded.backupId);
      printBackupCleanup(guarded.cleanup);
    }
    console.log();
    return { replaced: printed.stale, failed: false };
  } catch (err) {
    console.log(chalk.yellow(`  ! Could not check the hook scripts in scripts/hooks/: ${err.message}`));
    console.log();
    return { replaced: [], failed: false };
  }
}

/**
 * Say where the backup is, how to undo, and what to exclude (XSPEC-456 R7). All backups share one folder,
 * `.uds-backups/`, so a tool that does not read .gitignore (an indexer, IDE search, grep) can be told to
 * skip a single name.
 */
function printBackupLocation(backupId) {
  console.log(chalk.gray(`  Backup: ${backupId}`));
  console.log(chalk.gray('  Use `uds update --rollback` to undo.'));
  console.log(chalk.gray('  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.'));
}

function cleanupBackupsQuietly(projectPath) {
  try {
    return cleanupBackups(projectPath);
  } catch {
    // an old backup that cannot be removed is not a reason to stop the update
    return null;
  }
}

/**
 * Say what the backup limit did (XSPEC-475 R2). A backup is the adopter's data: one deleted without a word
 * is how an adopter loses the only copy of something version control cannot give back.
 *  - every backup removed because `.uds-backups/` holds more than the limit is named;
 *  - backups an older UDS left in the project root (`.uds-backup-*`) are never removed by the limit; they
 *    are listed here with a suggestion to move them out themselves.
 * // implements XSPEC-475 R2
 */
function printBackupCleanup(cleanup) {
  if (!cleanup) return;
  const removed = cleanup.removed || [];
  const legacy = cleanup.legacyKept || [];
  if (removed.length > 0) {
    console.log(chalk.yellow(`  Removed ${removed.length} old backup(s) beyond the limit of ${cleanup.keep} in .uds-backups/:`));
    for (const id of removed) console.log(chalk.yellow(`    ✕ ${id}`));
  }
  for (const err of cleanup.errors || []) console.log(chalk.red(`  ${err}`));
  if (legacy.length > 0) {
    console.log(chalk.yellow(`  ${legacy.length} backup(s) from an older UDS are still in the project root and were NOT removed by the limit:`));
    for (const id of legacy) console.log(chalk.yellow(`    - ${id}`));
    console.log(chalk.gray('  UDS never deletes these. If you need them, move them out of the project yourself (for example, to a folder outside the repository).'));
  }
}

/** Print up to `limit` paths, then how many more. */
function printPaths(prefix, paths, limit, colour) {
  for (const p of paths.slice(0, limit)) console.log(colour(`  ${prefix} ${p}`));
  if (paths.length > limit) console.log(colour(`  ${prefix} … and ${paths.length - limit} more`));
}

/**
 * Handle --rollback: undo the newest backup and every earlier one from the same unbroken series of UDS
 * updates, then say, item by item, what was restored, what was removed, and what was NOT put back.
 * It never ends in "successful" while any of those lists is not empty (XSPEC-454 R1).
 */
async function handleRollback(projectPath, options = {}) {
  const backups = listBackups(projectPath);
  if (backups.length === 0) {
    console.log(chalk.yellow('No backups found. Nothing to rollback.'));
    console.log();
    if (options.from) process.exitCode = 1;
    return;
  }

  // XSPEC-482 R11: `--from` names the one backup to restore. The default picks the newest series, and a backup an older
  // UDS made is never in it (it records no manifest hash to chain on), so without this there was no way to reach it.
  let chosen = null;
  if (options.from) {
    const wanted = String(options.from).replace(/\\/g, '/').replace(/\/+$/, '');
    const leaf = (id) => id.slice(id.lastIndexOf('/') + 1);
    chosen = backups.find((b) => b.backupId === wanted) || backups.find((b) => leaf(b.backupId) === leaf(wanted));
    if (!chosen) {
      console.log(chalk.red(`No backup named "${options.from}". Backups in this project:`));
      for (const b of backups) console.log(chalk.gray(`  ${b.backupId}  (${b.createdAt || 'no date'})`));
      console.log();
      process.exitCode = 1;
      return;
    }
  }

  const latest = chosen || backups[0];
  console.log(chalk.cyan(`Rolling back from: ${latest.backupId}`));
  console.log(chalk.gray(`  Created: ${latest.createdAt}`));
  console.log();

  const result = rollbackLast(projectPath, chosen ? chosen.backupId : undefined);

  for (const step of result.steps || []) {
    console.log(chalk.cyan(`${step.backupId}${step.label ? ` (${step.label})` : ''}`));
    console.log(chalk.gray(`  Restored ${step.restored.length} file(s), removed ${step.removed.length} file(s) the update had created.`));
    printPaths('←', step.restored, 12, chalk.gray);
    printPaths('✕', step.removed, 12, chalk.gray);
  }
  if (!result.steps) {
    // a rollbackLast that predates the step report
    printPaths('←', result.restored || [], 12, chalk.gray);
  }
  console.log();

  if ((result.steps || []).length > 1) {
    console.log(chalk.gray(`  ${result.steps.length} consecutive updates were undone together (each one started from where the previous one ended).`));
  }
  if (result.olderBackups > 0) {
    // Say the true reason. A backup an older UDS made records no manifest hash, so there is nothing to tell whether it
    // continues the series; one that does carry the hash and still does not match means something else changed the project.
    const inSeries = (result.steps || []).length;
    const next = backups[inSeries];
    const why = next && !next.postManifestHash
      ? 'it was made by an older UDS, which did not record what links one backup to the next, so it cannot be joined to the series'
      : 'something else changed the project after it was made';
    console.log(chalk.gray(`  ${result.olderBackups} older backup(s) are not part of that series (${why}) and were left alone.`));
    console.log(chalk.gray('  To restore one of them on its own: `uds update --rollback --from <backup>`. They are:'));
    for (const b of backups.slice(inSeries)) console.log(chalk.gray(`    ${b.backupId}  (${b.createdAt || 'no date'})`)); // wire:rollback-names-older-backups
  }

  if (result.errors.length > 0) {
    process.exitCode = 1;
    console.log(chalk.red('Rollback did NOT complete. The project may be in a mixed state:'));
    printPaths('✗', result.errors, 30, chalk.red);
    console.log(chalk.yellow('  What to do: fix the cause above (permissions, a locked file) and run `uds update --rollback` again —'));
    console.log(chalk.yellow('  it is safe to repeat. The backups are still in .uds-backups/ (and .uds-backup-* if an older UDS made them) if you need to copy files back by hand.'));
  }
  if ((result.notRestored || []).length > 0) {
    console.log(chalk.yellow('Not restored:'));
    printPaths('!', result.notRestored, 30, chalk.yellow);
  }
  if (result.errors.length === 0 && (result.notRestored || []).length === 0) {
    console.log(chalk.green(`Rollback successful. Restored ${result.restored.length} file(s), removed ${(result.removed || []).length}.`));
  } else if (result.errors.length === 0) {
    console.log(chalk.yellow('Rollback finished for everything inside this project, except the items listed above.'));
  }
  console.log();
}

/**
 * Handle --plan: show what the reconciler would do without executing.
 */
/**
 * XSPEC-500 R3: which capability tier does this update ask for, and is that a change?
 *
 * The tier comes from `--capability-tier`, then `.uds/install.yaml`, then a calibration label (see
 * capability-tier-source.js). Nothing else changes a tier: a project with none of those keeps the tier it
 * recorded, so an existing project's `--plan` says nothing new. The flag only takes effect with `--plan` /
 * `--apply` (a plain `uds update` never executes a plan, so a change it could not apply is reported, not hidden).
 *
 * @returns {{abort: true}|{tier: string, source: string, change: Object|null, notes: Object[]}|null}
 *   null when the project holds no skills on disk, or nothing asks for a tier
 */
function resolveTierChoice(projectPath, manifest, options) {
  const msg = t().commands.capabilityTier;
  const planning = Boolean(options.plan || options.apply || options.force);
  const holdsSkills = Boolean(manifest.skills?.installed) && manifest.skills?.location !== 'marketplace';
  const flag = options.capabilityTier;
  if (flag !== undefined && !planning) {
    console.log(chalk.yellow(`  ${msg.ignoredFlag}`));
    console.log();
  }
  if (!holdsSkills) return null;

  const resolved = resolveCapabilityTier({ flag: planning ? flag : null, projectPath });
  if (resolved.error) {
    const source = describeTierSource(resolved.error.source);
    console.log(chalk.red(msg.invalidTier.replace('{value}', resolved.error.value).replace('{source}', source)));
    process.exitCode = 1;
    return { abort: true };
  }
  if (!resolved.tier) return null;
  const from = capabilityTierOfManifest(manifest);
  const change = resolved.tier === from ? null : { from, to: resolved.tier, source: resolved.source };
  return { tier: resolved.tier, source: resolved.source, change, notes: resolved.notes };
}

/** The reconciler options that carry a tier choice: only a CHANGE is passed on, so an unchanged project plans as it always did. */
function tierOptionsOf(tierChoice) {
  return tierChoice?.change ? { capabilityTier: tierChoice.tier, capabilityTierSource: tierChoice.source } : {};
}

/** The manifest as it would be with the chosen tier recorded (for answering "which skills would change"). */
function withTierOf(manifest, tierChoice) {
  return tierChoice?.change ? { ...manifest, skills: { ...manifest.skills, capabilityTier: tierChoice.tier } } : manifest;
}

/** The `--apply` command line that applies exactly the tier a `--plan` showed (the flag is needed only when the flag chose it). */
function tierApplyFlag(tierChoice) {
  return tierChoice?.change && tierChoice.source === 'flag' ? ` --capability-tier ${tierChoice.tier}` : '';
}

async function handlePlan(projectPath, options, manifest, addStandards = [], tierChoice = null) {
  const spinner = createSpinner('Calculating reconciliation plan...').start();

  const result = await reconcilerPlan(projectPath, { force: false, addStandards, ...tierOptionsOf(tierChoice) });

  spinner.stop();

  if (result.errors.length > 0) {
    for (const err of result.errors) {
      console.log(chalk.yellow(`  ⚠ ${err}`));
    }
    console.log();
  }

  console.log(formatPlan(result.plan));
  console.log();

  // XSPEC-500 R3: a change of capability tier, and which skills it rewrites, listed before anything is applied.
  if (result.capabilityTierChange) {
    printCapabilityTierPlan(
      result.capabilityTierChange,
      skillsAffectedByTierChange({ manifest: result.manifest, projectPath, ...result.capabilityTierChange }),
      tierChoice?.notes
    );
  }

  // XSPEC adopter-report Q3: the reconciliation plan above never covers
  // Skills/Commands version staleness — only --plan --skills/--commands did.
  if (manifest) {
    reportStaleSkillsCommandsHint(projectPath, manifest);
  }

  if (result.plan.actions.length > 0 || result.capabilityTierChange) {
    // NOT `uds update`. That runs the legacy path, which never executes this
    // plan — it refreshes existing standards and reports success for having done
    // so, which reads exactly like the plan was applied. Upgrading one project it
    // printed "✓ 69 standards updated" while all 8 deletions and 2 creations in
    // the plan above were silently skipped; the files were still on disk
    // afterwards. Nor is `--force` the answer for "apply what I just read": it
    // recomputes with force:true, a larger plan that rewrites every managed file.
    // A plan made with --add-standard is only applied exactly by an --apply that names the same standards.
    const addFlags = addStandards.map(id => ` --add-standard ${id}`).join('') + tierApplyFlag(tierChoice);
    console.log(chalk.gray(`Run \`uds update --apply${addFlags}\` to apply exactly these changes.`));
    console.log(chalk.gray('Run `uds update --force` to rewrite every managed file (a larger plan than the one above).'));
    console.log();
  }

  // XSPEC-458 R2: what UDS ships that this project does not have. Information only — it is printed after
  // the plan is final and nothing above reads it.
  // dev-platform #310: a standard chosen with --add-standard that declares a hook gets the standard file only; say so here.
  printAddStandardHookHint(projectPath, result.manifest || manifest, addStandards); // wire:add-standard-plan-hook-hint
  printAvailableStandardsSection(result.manifest || manifest, { phase: 'plan' });
  console.log();
  // Issue #298: which skills the plan leaves out on purpose (optional, or removed by the project), and how to change that.
  printOptionalSkillsSection(result.manifest || manifest, projectPath);
}

/**
 * Run the reconciler and apply its plan.
 *
 * `force` selects WHICH plan: force mode rewrites every managed file regardless
 * of hash, so it is a different and larger plan than the one `--plan` prints.
 * That difference is why `--apply` exists — see handlePlan.
 *
 * @param {string} projectPath
 * @param {Object} options - Command options (uses `yes`)
 * @param {{ force: boolean }} mode
 */
async function handleReconcile(projectPath, options, { force, addStandards = [], tierChoice = null }) {
  // Decision 212甲: the hook scripts in scripts/hooks/ are part of what --apply brings up to date (a run narrowed
  // to --skills/--commands is not: see hookStepApplies).
  const replacesHooks = hookStepApplies(options);
  console.log(chalk.cyan(
    force
      ? 'Running declarative state reconciliation (force mode)...'
      : 'Running declarative state reconciliation...'
  ));
  console.log();

  // First show the plan
  const planResult = await reconcilerPlan(projectPath, { force, addStandards, ...tierOptionsOf(tierChoice) });

  // XSPEC-500 R3: a change of capability tier is a change even when no skill text differs: the choice is recorded.
  if (planResult.plan.actions.length === 0 && !planResult.capabilityTierChange) {
    // XSPEC-454 R2: nothing to apply, but the manifest may still list skill files UDS never installed
    // (they only ever get corrected by a write, and an up-to-date project has none coming).
    const current = readManifest(projectPath);
    // XSPEC-475 R6: nothing to apply means the files are what this UDS ships; the recorded versions say so too.
    let aligned = current ? alignRecordedVersions(current).changed : false; // wire:up-to-date-aligns-versions
    // XSPEC-482 R6: the same for the standards version, which only an executed plan used to record.
    if (current && alignUpstreamVersion(current).changed) aligned = true; // wire:up-to-date-aligns-upstream
    // XSPEC-456 R4 (kept through XSPEC-482 R6): the NAME lists are corrected here too. This early return used to be reached only by
    // a project that had nothing else to rewrite, which a fresh `uds init` almost never was; once init leaves the project current
    // it is the normal case, and the names UDS cannot vouch for (`_shared`, a retired skill) stayed in the manifest for good.
    // Ownership test only, as the reconciler does (no disk test).
    let droppedNames = 0;
    if (current) {
      const before = (current.skills?.names?.length || 0) + (current.commands?.names?.length || 0);
      pruneForeignSkillNames(current, '');
      pruneForeignCommandNames(current, '');
      droppedNames = before - ((current.skills?.names?.length || 0) + (current.commands?.names?.length || 0)); // wire:up-to-date-prunes-names
    }
    if (current && ((pruneForeignSkillHashes(current).length + pruneForeignCommandHashes(current).length) > 0 || aligned || droppedNames > 0)) writeManifest(current, projectPath);
    // The reconciler has nothing to do, but a project whose version record is current can still be running a
    // hook script from an older UDS (6.14.1 `--apply` recorded the new version and left the old script).
    const hookStep = replacesHooks ? runHookScriptStep(projectPath) : { replaced: [] };
    console.log(chalk.green(hookStep.replaced.length > 0
      ? 'Standards, skills and integrations are up to date; only hook scripts needed changes.'
      : 'Everything is up to date. No changes needed.'));
    if (droppedNames > 0) console.log(chalk.gray(`  ${t().commands.update.droppedForeignNames.replace('{count}', droppedNames)}`));
    // XSPEC-458 R2: "up to date" is about the files UDS manages; say what UDS ships that is not managed here.
    printAvailableStandardsSection(planResult.manifest, { phase: 'apply' });
    console.log();
    printOptionalSkillsSection(planResult.manifest, projectPath);
    return;
  }

  if (planResult.plan.actions.length > 0) {
    console.log(formatPlan(planResult.plan));
    console.log();
  }
  if (planResult.capabilityTierChange) {
    printCapabilityTierPlan(
      planResult.capabilityTierChange,
      skillsAffectedByTierChange({ manifest: planResult.manifest, projectPath, ...planResult.capabilityTierChange }),
      tierChoice?.notes
    );
  }
  // Not in the reconciler's plan, but part of what the confirmation below agrees to.
  if (replacesHooks) {
    const hookStale = diffHookScriptsQuietly(projectPath).stale;
    if (hookStale.length) {
      console.log(chalk.cyan(`  + ${hookStale.length} hook script(s) in scripts/hooks/ will be replaced (unmodified copies of an older UDS; copied to .uds-backups/ first): ${fmtHookList(hookStale.map((x) => x.path))}`));
      console.log();
    }
  }

  // Confirm unless --yes
  {
    const tierMsg = t().commands.capabilityTier;
    const confirmed = await confirmOrFail({
      message: planResult.plan.actions.length > 0
        ? `Apply ${planResult.plan.actions.length} changes?`
        : tierMsg.confirmRecord.replace('{from}', planResult.capabilityTierChange.from).replace('{to}', planResult.capabilityTierChange.to),
      options
    });

    if (!confirmed) {
      console.log(chalk.yellow('Cancelled.'));
      return;
    }
  }

  // Execute
  const spinner = createSpinner('Applying reconciliation plan...').start();

  const result = await reconcile(projectPath, {
    force,
    backup: true,
    addStandards,
    ...tierOptionsOf(tierChoice),
    onAction: (action, index, total) => {
      spinner.text = `[${index + 1}/${total}] ${action.type} ${action.path || action.category}`;
    }
  });

  if (result.success) {
    spinner.succeed(`Reconciliation complete: ${result.execution?.summary.succeeded || 0} succeeded`);
  } else {
    spinner.warn(`Reconciliation completed with errors: ${result.execution?.summary.failed || 0} failed`);
  }

  if (result.execution?.backupId) {
    printBackupLocation(result.execution.backupId);
    printBackupCleanup(result.execution.backupCleanup);
  }

  if (result.errors.length > 0) {
    console.log();
    console.log(chalk.yellow(`Errors (${result.errors.length}):`));
    for (const err of result.errors) {
      console.log(chalk.gray(`  ${err}`));
    }
  }

  // Hook scripts are independent of the plan above: replaced (backup first) whether or not every action succeeded.
  if (replacesHooks) {
    console.log();
    runHookScriptStep(projectPath);
  }

  // Issue #298: this path (a plan with changes) ends here too, so it says what the plan leaves out on purpose, as the other ends do.
  console.log();
  printOptionalSkillsSection(readManifest(projectPath) || planResult.manifest, projectPath);

  if (!result.success) {
    // XSPEC-482 R10: say what a partly failed run left behind and the way to finish it.
    console.log();
    console.log(chalk.yellow(
      'Not everything was applied. The overall version record did not advance, and a skills or commands batch that failed keeps its ' +
      'old version record; a batch that succeeded has already recorded its new version. ' +
      'Fix the cause, then run `uds update --apply` again: it completes what is left.'
    ));
    // XSPEC-482 R2: a failed action is a failed run. CI and scripts read the exit code, not the colour of a line.
    process.exitCode = 1; // wire:apply-fails-exit-1
  }

  // dev-platform #310: same hint as --plan, after the file is written: the hook is the part this did not install.
  if (result.success) printAddStandardHookHint(projectPath, result.manifest || planResult.manifest, addStandards); // wire:add-standard-apply-hook-hint
  // XSPEC-458 R2: the count of what UDS ships and this project lacks, with the command that installs one.
  printAvailableStandardsSection(result.manifest || planResult.manifest, { phase: 'apply' });
  console.log();
}
