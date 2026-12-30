import chalk from 'chalk';
import { select } from '@inquirer/prompts';
import { createSpinner } from '../utils/spinner.js';
import { existsSync, readFileSync } from 'fs';
import { join, basename, relative } from 'path';
import { execSync } from 'child_process';
import { readManifest, writeManifest, isInitialized, copyStandard, copyIntegration, readPackagedSource } from '../utils/copier.js';
import {
  getAllStandards,
  getRepositoryInfo, isShippedFilename, resolveStandardFilename, resolveStandardSourcePath } from '../utils/registry.js';
import {
  computeFileHash,
  compareFileHash,
  hasFileHashes,
  compareIntegrationBlockHash,
  computeIntegrationBlockHash,
  pruneIntegrationFileHashes
} from '../utils/hasher.js';
import { getMarketplaceSkillsInfo } from '../utils/github.js';
import {
  getInstalledSkillsInfoForAgent,
  getInstalledCommandsForAgent
} from '../utils/skills-installer.js';
import {
  getAgentConfig,
  getAgentDisplayName,
  getSkillsDirForAgent,
  getCommandsDirForAgent
} from '../config/ai-agent-paths.js';
import {
  parseReferences,
  findBrokenPathMentions,
  compareStandardsWithReferences
} from '../utils/reference-sync.js';
import { extractMarkedContent, resolveIntegrationTargetFile, parseStandardsIndexCount, writeIntegrationFile } from '../utils/integration-generator.js';
import { retiredStandardEntries } from '../utils/retired-standards.js';
import { olderCliNotice, refuseOlderCli, isNewerThan } from '../utils/downgrade-guard.js';
import { AmbiguousMarkerError } from '../utils/marker-locator.js';
import { bumpManifestVersion } from '../core/manifest.js';
import { INTEGRATION_MAPPINGS } from '../installers/integration-installer.js';
import { getToolFormat } from '../core/constants.js';
import { checkForUpdates } from '../utils/npm-registry.js';
import { writeUpdateCache } from '../utils/update-checker.js';
import { StandardValidator } from '../utils/standard-validator.js';
import { WorkflowGate } from '../utils/workflow-gate.js';
import { printLayerInventory } from '../utils/layer-report.js';
import { t, setLanguage, isLanguageExplicitlySet, getLanguage } from '../i18n/messages.js';
import { printOptInHints, isHintDismissed } from '../utils/opt-in-registry.js';
import { rejectBadNow } from '../utils/now-option.js';
import { guardAgainstSelfAdoption } from '../utils/detect-self-adoption.js';
import { lintAll as lintI18nAll, partitionFindings as partitionI18nFindings } from '../lint/i18n.js';
import { resolveIntegrationFile } from '../core/constants.js';
import { checkPreCommitHookWiring } from '../utils/git-hooks.js';
import { runCommitMsgCheck, commitMsgHookStatus } from '../utils/commit-msg-hook.js';
import { printHookWiringCheck } from '../utils/hook-wiring-report.js';
import { runTestChangeCheck } from '../utils/test-change-check.js';
import { runLoosenedChecks } from '../utils/loosened-checks.js';
import { layerChoices } from '../utils/layer-choice.js';
import { runCommentRule } from '../utils/comment-rule.js';
import { runRuleEnforcement } from '../utils/rule-enforcement.js';
import { runLayerTwo } from '../utils/layer-two.js';
import { createCommitOutput, holdBack, isCommitRun } from '../utils/commit-output.js';
import { printDecisionRecords } from '../utils/decision-records.js';
import { decisionChoiceOf } from '../utils/decision-records-choice.js';
import { runTestQualityGates } from '../utils/gate-scripts.js';
import { pruneForeignSkillHashes, skillIssuesOf } from '../utils/skill-hash-ownership.js';
import { pruneForeignCommandHashes, projectCommandHashes, commandIssuesOf } from '../utils/command-hash-ownership.js';
import { printAvailableStandardsCheckLine } from '../utils/available-standards-report.js';
import { printDoubleInstallWarning } from '../utils/skills-install-paths.js';
import { printSkillNameCollisionWarning } from '../utils/skill-name-collision.js';
import { printSkillListingNotice } from '../utils/skill-listing.js';
import { STAMP_FILE, readStamps, staleLine, staleStamps, stampFilePath } from '../utils/skill-verification-stamps.js';

/**
 * Display the summary of file integrity status
 */
function displayFileIntegritySummary(fileStatus, msg) {
  // XSPEC-342 R4（安靜通過）：不再逐檔列印「✓ 未變更」——實測佔 `uds check` 輸出約 70%
  // （121 行中 85 行），把真正該讀的訊息（如標準落後）淹沒，也讓輸出大到被 agent 截斷。
  // 未變更數仍保留在下方 summary 一行；此處只列印「需要注意」的檔（modified/missing/noHash）。
  if (fileStatus.modified.length > 0) {
    for (const file of fileStatus.modified) {
      console.log(chalk.yellow(`  ⚠ ${file} (${msg.modified})`));
    }
  }

  if (fileStatus.missing.length > 0) {
    for (const file of fileStatus.missing) {
      console.log(chalk.red(`  ✗ ${file} (${msg.missing})`));
    }
  }

  // Reported apart from `missing`, and in grey rather than red, because the
  // adopter who sees this did what the migration guide asked. The remedy named
  // here is the one that works: `--restore` cannot resolve a source for any of
  // them, and used to be the only thing offered.
  if (fileStatus.retired?.length > 0) {
    console.log();
    console.log(chalk.gray(`  ${(msg.retiredHeader || '{count} tracked file(s) are no longer shipped by UDS:').replace('{count}', fileStatus.retired.length)}`));
    for (const file of fileStatus.retired) {
      console.log(chalk.gray(`  - ${file} (${msg.retired || 'no longer shipped by UDS'})`));
    }
    console.log(chalk.gray(`    ${msg.retiredHint || 'Run `uds update --prune` to drop their manifest entries.'}`));
  }

  if (fileStatus.noHash.length > 0) {
    for (const file of fileStatus.noHash) {
      console.log(chalk.gray(`  ? ${file} (${msg.existsNoHash})`));
    }
  }

  console.log();
  console.log(chalk.gray(`  ${msg.summary
    .replace('{unchanged}', fileStatus.unchanged.length)
    .replace('{modified}', fileStatus.modified.length)
    .replace('{missing}', fileStatus.missing.length)}` +
    (fileStatus.retired?.length > 0 ? `, ${fileStatus.retired.length} ${msg.retired || 'no longer shipped'}` : '') +
    (fileStatus.noHash.length > 0 ? `, ${fileStatus.noHash.length} no hash` : '')));
  console.log();
}

/**
 * A file `fileHashes` tracks has gone. Is that a problem, or is it the migration
 * guide's instruction carried out?
 *
 * MIGRATION-v6 §2 told adopters to delete the seven descoped `.ai.yaml` copies
 * by hand. Doing so left the hash entries behind, and this check called each one
 * `missing` and offered `uds check --restore` — a restore that then failed on
 * every one with "could not determine source", because there has been no source
 * upstream since 6.0.0. The tool asked the user to undo its own documentation,
 * using a command it already knew could not work.
 *
 * The distinguishing question is whether UDS still ships a file by that name,
 * which is the registry's to answer, not the manifest's. Anything outside
 * `.standards/` is never retired: integration files are generated, not shipped
 * under a standard's name, so a missing CLAUDE.md is exactly what it looks like.
 *
 * @param {string} relativePath - Path as recorded in fileHashes
 * @param {Object} manifest - Project manifest (unused today; kept so callers
 *   need not know whether the answer depends on project state)
 * @returns {'missing'|'retired'}
 */
export function classifyMissingFile(relativePath, manifest) { // eslint-disable-line no-unused-vars
  const normalized = String(relativePath).replace(/\\/g, '/');
  if (!normalized.startsWith('.standards/')) return 'missing';
  const fileName = normalized.split('/').pop();
  return isShippedFilename(fileName) ? 'missing' : 'retired';
}

/**
 * Perform integrity check for standards and integration files
 * @returns {Object} File status object
 */
function performFileIntegrityCheck(projectPath, manifest, msg) {
  const fileStatus = {
    unchanged: [],
    modified: [],
    missing: [],
    // Tracked, gone, and gone on purpose: UDS stopped shipping it. Counted
    // apart from `missing` so the summary line stops calling a completed
    // migration a fault.
    retired: [],
    noHash: []
  };

  if (hasFileHashes(manifest)) {
    // Hash-based integrity check
    for (const [relativePath, hashInfo] of Object.entries(manifest.fileHashes)) {
      // XSPEC-418 R6 gap 2: a manifest written before this fix can still
      // carry a whole-file entry for a path that is ALSO tracked by its UDS
      // block (integrationBlockHashes) — the pruning added for R6 only runs
      // on a write (uds update / check --restore / --migrate), so a project
      // that has not run one of those yet stayed red on `uds check --ci`
      // forever, for content outside the block that the block check itself
      // says is fine. This is a READ-time skip — it does not touch the
      // manifest, so a plain `uds check` alone cannot fix the underlying
      // stale entry; the write paths still do that (see
      // pruneIntegrationFileHashes in hasher.js).
      if (manifest.integrationBlockHashes && relativePath in manifest.integrationBlockHashes) {
        continue;
      }
      const fullPath = join(projectPath, relativePath);
      const status = compareFileHash(fullPath, hashInfo);

      switch (status) {
        case 'unchanged':
          fileStatus.unchanged.push(relativePath);
          break;
        case 'modified':
          fileStatus.modified.push(relativePath);
          break;
        case 'missing':
          fileStatus[classifyMissingFile(relativePath, manifest)].push(relativePath);
          break;
      }
    }
  } else {
    // Legacy manifest - existence check only
    console.log(chalk.gray(`  ${msg.hashNotAvailable}`));
    console.log(chalk.gray(`    ${msg.checkingExistence}`));
    console.log();

    // Check standards — support both legacy path format and current ID format
    const allStdsLegacy = getAllStandards();
    const legacyFormat = manifest.format || 'ai';
    for (const std of manifest.standards) {
      // Option file paths (ai/options/...) use a subdirectory; handle separately
      if (std.includes('/options/') || std.startsWith('options/')) {
        const fileName = std.split('/').pop();
        const filePath = join(projectPath, '.standards', 'options', fileName);
        if (existsSync(filePath)) {
          fileStatus.noHash.push(`.standards/options/${fileName}`);
        } else {
          fileStatus.missing.push(`.standards/options/${fileName}`);
        }
        continue;
      }
      // ID format (no '/' or '.'): resolve via registry to get actual filename
      let fileName;
      if (!std.includes('/') && !std.includes('.')) {
        const entry = allStdsLegacy.find(s => s.id === std);
        if (entry) {
          const src = entry.source;
          const sourcePath = typeof src === 'string'
            ? src
            : (src?.[legacyFormat] || src?.ai || src?.human || std);
          fileName = basename(sourcePath);
        } else {
          fileName = std;
        }
      } else {
        fileName = std.split('/').pop();
      }
      const filePath = join(projectPath, '.standards', fileName);
      if (existsSync(filePath)) {
        fileStatus.noHash.push(`.standards/${fileName}`);
      } else {
        fileStatus.missing.push(`.standards/${fileName}`);
      }
    }

    // Check extensions (skip non-string entries like custom-domain objects)
    for (const ext of manifest.extensions) {
      if (typeof ext !== 'string') continue;
      const filePath = join(projectPath, '.standards', ext.split('/').pop());
      if (existsSync(filePath)) {
        fileStatus.noHash.push(`.standards/${ext.split('/').pop()}`);
      } else {
        fileStatus.missing.push(`.standards/${ext.split('/').pop()}`);
      }
    }

    // Check integrations
    for (const intEntry of manifest.integrations) {
      // 兩種形狀都要能解出路徑（XSPEC-343 R1）
      const int = resolveIntegrationFile(intEntry) || intEntry;
      const filePath = join(projectPath, int);
      if (existsSync(filePath)) {
        fileStatus.noHash.push(int);
      } else {
        fileStatus.missing.push(int);
      }
    }
  }

  return fileStatus;
}

/**
 * Initialize context for the check command (manifest, language, messages)
 * @returns {Object|null} Context object or null if initialization failed
 */
function initializeCheckContext(projectPath) {
  // Get initial messages (before language is set from manifest)
  let common = t().commands.common;

  // Check if initialized
  if (!isInitialized(projectPath)) {
    console.log(chalk.red(common.notInitialized));
    console.log(chalk.gray(`  ${common.runInit}`));
    console.log();
    return null;
  }

  // Read manifest
  const manifest = readManifest(projectPath);
  if (!manifest) {
    console.log(chalk.red(common.couldNotReadManifest));
    console.log(chalk.gray(`  ${t().commands.check.manifestMayBeCorrupted}`));
    console.log();
    return null;
  }

  // Set UI language based on display_language setting
  // Only override if user didn't explicitly set --ui-lang flag
  if (!isLanguageExplicitlySet()) {
    const uiLang = manifest.options?.display_language || 'en';
    setLanguage(uiLang);
  }

  // Re-get localized messages with correct language
  return {
    manifest,
    repoInfo: getRepositoryInfo(),
    msg: t().commands.check,
    common: t().commands.common
  };
}

/**
 * Display standards adoption status and update information
 */
function displayAdoptionStatus(manifest, msg, common, repoInfo) {
  console.log(chalk.green(msg.standardsInitialized));
  console.log();
  console.log(chalk.cyan(msg.adoptionStatus));
  console.log(chalk.gray(`  ${msg.installed}: ${manifest.upstream.installed}`));
  console.log(chalk.gray(`  ${common.version}: ${manifest.upstream.version}`));

  // dev-platform / UDS #299: one report, ONE target version. `uds update` installs the standards and the Skills/Commands
  // this uds ships (`repoInfo.standards.version` / `repoInfo.skills.version`, both from the bundled registry), never the
  // npm `latest`. The standards line used to be compared with npm `latest` and the Skills/Commands lines with this uds, so
  // a beta uds printed two different targets and said nothing about which one `--apply` brings. Both now use `target`,
  // it is printed here, and a newer CLI on npm is a separate line (checkCliVersion). The comparison is local: it also
  // works offline.
  const target = updateTargetVersion(repoInfo); // wire:check-standards-vs-update-target
  console.log(chalk.gray(`  ${msg.updateTarget.replace('{target}', target)}`));
  console.log();

  // Installed newer than the target is not "behind": the uds is the old one (olderCliNotice, #308 says so).
  const installed = manifest.upstream.version;
  if (installed !== target && !isNewerThan(installed, target)) {
    console.log(chalk.yellow(msg.updateAvailable
      .replace('{current}', installed)
      .replace('{latest}', target)));
    console.log(chalk.gray(`  ${msg.runUpdate.replace('{target}', target)}`));
    console.log();
  }
}

/**
 * The one version `uds update` brings a project to, and so the one version `uds check` compares against: what this uds ships.
 * @param {Object} repoInfo - getRepositoryInfo()
 * @returns {string}
 */
function updateTargetVersion(repoInfo) {
  return repoInfo.standards.version;
}

/**
 * `uds check --json` (without --standard / --i18n): run the whole check with its text held back, then print one JSON
 * document. Held back means console output and anything written to stdout while it runs (a spinner, a warning from a
 * helper); what the check decides is read from the report the main body fills in. The exit code is the one the text mode
 * would give (`--ci` and a non-compliant project: 1).
 * @param {Object} options
 */
async function checkAsJson(options) {
  const report = { initialized: null, compliant: null };
  const realWrite = process.stdout.write.bind(process.stdout);
  const quiet = () => true;
  const saved = { log: console.log, info: console.info, warn: console.warn };
  process.stdout.write = quiet;
  console.log = console.info = console.warn = () => {};
  try {
    await checkCommand({ ...options, _report: report });
  } finally {
    process.stdout.write = realWrite;
    console.log = saved.log;
    console.info = saved.info;
    console.warn = saved.warn;
  }
  const completed = report.compliant !== null;
  console.log(JSON.stringify({
    success: report.compliant === true,
    initialized: report.initialized,
    completed,
    ...report
  }, null, 2));
}

/**
 * Check command - verify adoption status
 * @param {Object} options - Command options
 */
export async function checkCommand(options = {}) {
  const projectPath = process.cwd();

  // `--commit-msg <file>` is what the git commit-msg hook runs on every commit (utils/commit-msg-hook.js). It judges one
  // message and nothing else: no integrity check, no self-adoption guard, no network. Exit 1 = malformed, 2 = could not judge.
  if (options.commitMsg) {
    const verdict = await runCommitMsgCheck(projectPath, options.commitMsg); // wire:check-commit-msg-entry
    for (const line of verdict.lines) console.error(line);
    process.exitCode = verdict.code;
    return;
  }

  // Handle --i18n option early — i18n lint is meant to be runnable both
  // inside UDS source (lint canonical + locale variants) and inside
  // adopter projects (lint installed locale variants). It does not require
  // adoption-drift checks, so we short-circuit before guardAgainstSelfAdoption.
  if (options.i18n) {
    await runI18nLint(projectPath, options);
    return;
  }

  if (rejectBadNow(options.now)) return; // wire:check-refuses-bad-now

  // Refuse to run inside the UDS source repo itself.
  // See DEC-044 / XSPEC-071 — adoption-drift check makes no sense for the
  // source repo. `--force` bypasses (e.g. private forks of UDS).
  guardAgainstSelfAdoption('check', options, projectPath);

  if (options.layers) {
    if (!isLanguageExplicitlySet()) setLanguage(readManifest(projectPath)?.options?.display_language || 'en');
    printLayerInventory(projectPath, options); // wire:check-layers
    return;
  }

  // Handle --standard option (validate specific standard physical spec)
  if (options.standard) {
    const validator = new StandardValidator(projectPath);
    const result = await validator.validate(options.standard);
    
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      // Optionally exit with 1 if failed, but ensure JSON is printed first
      if (!result.success) process.exitCode = 1;
      return;
    }

    console.log();
    console.log(chalk.bold(`Checking compliance with standard: ${options.standard}`));
    console.log(chalk.gray('─'.repeat(50)));
    
    if (result.success) {
      if (result.skipped) {
        console.log(chalk.yellow(`⚠  ${result.message}`));
      } else {
        console.log(chalk.green('✓  Validation Passed'));
        console.log(chalk.gray(`   ${result.message}`));
        if (result.details) console.log(chalk.gray(`   ${result.details}`));
      }
    } else {
      console.log(chalk.red('✗  Validation Failed'));
      console.log(chalk.red(`   ${result.message}`));
      if (result.details) console.log(chalk.gray(`   ${result.details}`));
      process.exitCode = 1;
    }
    console.log();
    return;
  }

  // Handle --summary option (compact status for other commands)
  if (options.summary) {
    await displaySummary(projectPath, options);
    return;
  }

  // XSPEC-482 R9: `--json` is documented as "Output result in JSON format" and used to be honoured only together with
  // `--standard` / `--i18n`; on its own it printed the human text. The checks below run unchanged with their text held
  // back, and what they found is printed as one JSON document.
  if (options.json && !options._report) {
    await checkAsJson(options); // wire:check-json-prints-json
    return;
  }

  // git runs this for a commit: say what matters for the commit, warnings last. What is checked and what blocks is the same.
  if (isCommitRun(options) && !options._commit) {
    const output = createCommitOutput();
    await holdBack(output, () => checkCommand({ ...options, _commit: output })); // wire:check-commit-warnings-last
    return;
  }
  const commitOutput = options._commit;
  const warn = commitOutput?.warn;

  // Phase 0: Initialization
  const context = initializeCheckContext(projectPath);
  if (!context) {
    if (options._report) options._report.initialized = false;
    return;
  }

  const { manifest, msg, common, repoInfo } = context;

  console.log();
  console.log(chalk.bold(msg.title));
  console.log(chalk.gray('─'.repeat(50)));

  // XSPEC-482 R14e: UDS_NO_UPDATE_CHECK=1 is the documented switch for "do not ask the npm registry"; `check` asked
  // anyway (and wrote ~/.uds/update-check.json) unless --offline was also given. The variable now counts as --offline here.
  const offline = options.offline || process.env.UDS_NO_UPDATE_CHECK === '1'; // wire:check-honours-no-update-check

  // Display adoption info
  displayAdoptionStatus(manifest, msg, common, repoInfo);

  // dev-platform #308: this uds is OLDER than the project. Say so, and never suggest `--apply` (it would refuse); the exit code
  // is not touched, so the pre-commit hook that runs `uds check --ci` warns and does not block the commit.
  const olderCli = olderCliNotice(manifest);
  if (olderCli) {
    console.log(chalk.yellow(`  ⚠ ${olderCli}`));
    console.log();
  }
  // The writing options of check are writes too (they put this uds's copies of the files back).
  if ((options.restore || options.restoreMissing || options.migrate)
    && refuseOlderCli(manifest, { command: 'check --restore', allowDowngrade: !!options.allowDowngrade })) return; // wire:check-restore-refuses-older-cli

  // Check for CLI updates from npm registry (unless --offline)
  if (!offline && !commitOutput) { // a commit prints no update notice, so it does not ask the registry either
    await checkCliVersion(repoInfo.standards.version);
  }

  // Handle --migrate option
  if (options.migrate) {
    await migrateToHashBasedTracking(projectPath, manifest);
    return;
  }

  // Check file integrity
  console.log(chalk.cyan(msg.fileIntegrity));
  const fileStatus = performFileIntegrityCheck(projectPath, manifest, msg);

  // Display file status
  displayFileIntegritySummary(fileStatus, msg);

  // === Enhanced Integrity Checks (v3.3.0+) ===

  // === Enhanced Integrity Checks (v3.3.0+) ===

  // Check Skills integrity if skillHashes exist.
  //
  // XSPEC-454 R2, in this order and no other. Step 1: forget the records that were never UDS's to
  // keep (the adopter's own skills; `agents/`, `workflows/`, `_shared/` folders an old CLI copied
  // in and a later update removed). In memory only — `check` is read-only — and `uds update`
  // drops them from the file. Step 2: what is left is a record of a file UDS installed, so a
  // missing or changed one is a real finding and counts toward the verdict below. Doing step 2
  // alone would turn every existing project's `check` (and the pre-commit hook that runs it)
  // red the day it upgrades, for files nobody can restore.
  const skillRecordsBefore = Object.keys(manifest.skillHashes || {}).length;
  pruneForeignSkillHashes(manifest);
  const ignoredSkillRecords = skillRecordsBefore - Object.keys(manifest.skillHashes || {}).length;
  const skillsIntegrity = checkSkillsIntegrity(manifest, projectPath, msg, ignoredSkillRecords);
  const skillIssues = skillIssuesOf(skillsIntegrity);

  // Check Commands integrity if commandHashes exist.
  //
  // XSPEC-454 R2, the Commands half, same order as above: first set aside the records this project's
  // check cannot vouch for (commands UDS does not ship; commands installed at user level, which live
  // outside the project), then let what is left decide the verdict.
  const commandRecordsBefore = Object.keys(manifest.commandHashes || {}).length;
  pruneForeignCommandHashes(manifest);
  const ignoredCommandRecords = commandRecordsBefore - Object.keys(manifest.commandHashes || {}).length;
  const projectCommands = projectCommandHashes(manifest);
  const commandsIntegrity = checkCommandsIntegrity(
    { ...manifest, commandHashes: projectCommands.hashes }, projectPath, msg,
    { foreign: ignoredCommandRecords, elsewhere: projectCommands.ignored.length }
  );
  const commandIssues = commandIssuesOf(commandsIntegrity);
  // Decision 293 (2026-11-02): installed command files that no hash covers used to be reported only.
  // A report nothing acts on is how the six 6.9.0 defects stayed hidden, so `--ci` now fails on them too.
  const commandUntracked = commandsIntegrity?.untracked || [];

  // XSPEC adopter-report Q3: neither of the two checks above (content-hash
  // integrity) says anything about an installed Skills/Commands version
  // being behind the latest UDS release — that was only ever computed by
  // `uds update --plan --skills`/`--commands`. A plain `uds check` gave no
  // signal at all that `uds update --skills` had anything to do.
  checkSkillsCommandsVersionStaleness(manifest, projectPath, msg, updateTargetVersion(getRepositoryInfo())); // wire:check-skills-vs-update-target

  // Check Integration blocks integrity if integrationBlockHashes exist
  // XSPEC-418 R1: the return value used to be discarded, so a removed/modified
  // UDS block never affected the final verdict below — `uds check --ci` printed
  // "compliant" and exited 0 with a visible ✗ still on screen.
  const integrationBlockStatus = checkIntegrationBlocksIntegrity(manifest, projectPath, msg);

  // Handle --restore option
  if (options.restore) {
    // XSPEC-418 R6 gap 1: integration files no longer live in `fileHashes`
    // at all (that was the point of R6), so `fileStatus` — built entirely
    // from `fileHashes` — never contains them any more. Without this,
    // `--restore` silently did nothing for a damaged UDS block: it
    // regenerated zero files and printed "Restored 0 file(s)" while the
    // block-modified/markers-removed content sat untouched.
    // `restoreSingleFile`'s integration-file branch (`manifest.integrationConfigs`)
    // does not depend on fileHashes, so feeding these paths in is enough —
    // it already regenerates just the block and leaves everything else alone.
    const integrationFilesToRestore = [
      ...integrationBlockStatus.modified,
      ...integrationBlockStatus.noMarkers,
      ...integrationBlockStatus.missing
    ];
    await restoreFiles(projectPath, manifest, [
      ...new Set([...fileStatus.modified, ...fileStatus.missing, ...integrationFilesToRestore])
    ]);
    return;
  }

  // Handle --restore-missing option
  if (options.restoreMissing) {
    await restoreFiles(projectPath, manifest, fileStatus.missing);
    return;
  }

  // Handle --diff option
  if (options.diff && fileStatus.modified.length > 0) {
    await showDiff(projectPath, manifest, fileStatus.modified);
    return;
  }
  if (options.diff) {
    // Nothing to diff. Say what "nothing" is measured against rather than printing no line at all —
    // silence reads the same as "the diff step did not run".
    printDiffBaseline(manifest, msg);
    console.log(chalk.green(msg.diffNone));
    console.log();
  }

  // Interactive mode (default when issues detected, only in TTY)
  const hasIssues = fileStatus.modified.length > 0 ||
                    fileStatus.missing.length > 0;
  const isTTY = process.stdin.isTTY && process.stdout.isTTY;
  if (hasIssues && !options.noInteractive && !options.ci && isTTY && !olderCli) {
    await interactiveMode(projectPath, manifest, fileStatus, msg);
  } else if (hasIssues) {
    // Non-interactive mode - just show suggestions
    console.log(chalk.yellow(msg.actionsAvailable));
    console.log(chalk.gray(`  ${msg.restoreOption}`));
    console.log(chalk.gray(`  ${msg.diffOption}`));
    console.log(chalk.gray(`  ${msg.interactiveOption}`));
    console.log();
  }

  // Suggest migration for legacy manifests
  if (fileStatus.noHash.length > 0 && !hasFileHashes(manifest)) {
    console.log(chalk.cyan(msg.tip));
    console.log(chalk.gray(`  ${msg.migrateTip}`));
    console.log(chalk.gray(`  ${msg.migrateTip2}`));
    console.log();
  }

  // Reference sync check
  // Decision 293 (2026-11-02): references to files that do not exist used to be reported only; they now count.
  const referenceStatus = checkReferenceSync(manifest, projectPath, msg);

  // Integration files check
  checkIntegrationFiles(manifest, projectPath, msg);

  // Universal AGENTS.md sync check
  checkAgentsMdSync(manifest, projectPath, msg);

  // Skills status
  const { missingSkills, missingCommands } = displaySkillsStatus(manifest, projectPath, msg);

  // XSPEC-462 R2: the project has UDS skills AND the UDS plugin is installed, so each skill shows up twice.
  // One warning, information only: it is not part of `allGood` below, so it changes neither the verdict nor
  // the exit code. It says nothing when either side is missing or the plugin record cannot be read.
  printDoubleInstallWarning(projectPath, getMarketplaceSkillsInfo());

  // XSPEC-465 R1: a personal skill (~/.claude/skills/) with the same name as a UDS skill in this project wins
  // silently. One warning, information only (not part of `allGood`): same verdict and exit code with or without
  // it. It reads the personal folder every run; it cannot see the enterprise level, so no warning is not proof.
  printSkillNameCollisionWarning(projectPath);

  // More skills than Claude Code describes to the model. Information only, like the two above.
  printSkillListingNotice(projectPath); // wire:check-names-long-skill-list

  // XSPEC-500 R8: one line for each skill verification stamp older than 90 days. Information only (not part of
  // `allGood`): same verdict and exit code with or without it. A project with no stamps file sees nothing.
  const stampReport = printVerificationStampLines(projectPath, options.now); // wire:check-prints-stale-stamps

  // Coverage report
  displayCoverageReport(manifest, msg, common, projectPath);

  // XSPEC-458 R5: one line about standards UDS ships that this project does not have. Information only:
  // it is not part of `allGood` below, so it can change neither the verdict nor the exit code.
  printAvailableStandardsCheckLine(manifest); // wire:check-prints-available-standards

  // dev-platform #310: a standard that declares an enforcement hook is text until the hook is wired. Information only,
  // for the same reason as the line above: it is not part of `allGood`, so verdict and exit code do not change.
  const hookWiring = printHookWiringCheck(projectPath, manifest); // wire:check-prints-hook-wiring

  // XSPEC-178: Full coverage compliance check
  checkFullCoverageCompliance(manifest, projectPath);

  // 錯誤訊息單一出口閘門是否已安裝（只報告，不寫入）
  checkErrorExitGate(projectPath);

  // pre-commit 檢查檔存在，但 git 實際不會執行它（只報告，不寫入 —— 見 checkPreCommitWiring 下方註解）
  checkPreCommitWiring(projectPath, msg);

  // git commit-msg hook (decision 659甲): installed, off, left alone for someone else's, or missing. Information only, like the line above.
  const commitMsgStatus = printCommitMsgHookStatus(projectPath, manifest, t().commands.common);

  // XSPEC-537 R2: every other registered opt-in feature this project has not turned on and has not said "do not ask again"
  // about, one line each (a row with its own status line in check, like the commit-msg hook above, is not repeated).
  // Information only, for the same reason as the line above: not part of `allGood` or the exit code. Writes nothing.
  printOptInHints(projectPath, manifest, { scope: 'check', messages: t().optInHints, lang: getLanguage(), paint: (text, colour) => chalk[colour](text) }); // wire:check-prints-opt-in-hints
  // A hook that stepped aside for somebody else's means UDS is NOT checking commit messages here, and "compliant" would say it is.
  // Only the wording of the verdict changes: `allGood`, the exit code and the JSON report are untouched.
  const commitMsgLeftAlone = commitMsgStatus.state === 'yielded' || (commitMsgStatus.state === 'not-installed' && !!commitMsgStatus.hooksPath);

  // XSPEC-444 R2 + R5: this commit changes code but no test; fake tests; empty shells.
  // Warnings by default — a commit is blocked only when the project sets "mode": "block" in
  // .standards/test-policy.json. Both are read-only here (nothing is written to the project).
  // XSPEC-454 R2 (same class): both report whether they blocked; in "block" mode they set the exit code
  // themselves, but the run still ended "compliant" because the verdict below never read what they said.
  commitOutput?.aboutThisCommit();
  const testChange = runTestChangeCheck(projectPath, { warn });
  const testGates = runTestQualityGates(projectPath, { warn });
  // Static analysis, when the project turned it on. Warns only: it is not part of `allGood` or the exit code.
  const layer2 = runLayerTwo(projectPath, { on: layerChoices(projectPath)[2] === true, commit: !!commitOutput, mayWrite: !options.ci && !options.json, warn }); // wire:check-runs-layer-2
  const comments = runCommentRule(projectPath, { commit: !!commitOutput, warn }); // wire:check-runs-comment-rule
  // New rules in AI rule files that do not say how they are enforced. Off unless the project turned it on; on, it blocks.
  const rules = runRuleEnforcement(projectPath, { commit: !!commitOutput, warn }); // wire:check-runs-rule-enforcement
  // Every check this change deletes, skips or weakens, and whether someone other than the author approved it.
  const loosened = await runLoosenedChecks(projectPath, { offline: !!options.offline, warn }); // wire:check-names-loosened-checks
  // What a new or changed decision record leaves out, and which decisions are due for a look back. Information only.
  printDecisionRecords(projectPath, decisionChoiceOf(manifest), new Date(), { warn }); // wire:check-reads-decision-records
  commitOutput?.aboutTheProject();

  // Workflow status
  displayWorkflowStatus(projectPath);

  // Final status
  // XSPEC-418 R1: integration block problems (UDS markers removed, block
  // modified, or the tracked file missing) now feed the verdict — they used to
  // be checked and printed above, then silently dropped here.
  // XSPEC-454 R2: the Skills integrity result used to be thrown away (the call above was a bare
  // statement), so a deleted or edited skill file printed ✗ and still ended in "compliant", exit 0.
  const allGood = fileStatus.missing.length === 0 &&
                  fileStatus.modified.length === 0 &&
                  skillIssues.length === 0 &&
                  commandIssues.length === 0 &&
                  commandUntracked.length === 0 &&
                  referenceStatus.broken === 0 &&
                  !testChange.blocked &&
                  !testGates.blocked &&
                  !loosened.blocked &&
                  !rules?.blocked && // wire:unenforced-rule-blocks
                  integrationBlockStatus.modified.length === 0 &&
                  integrationBlockStatus.missing.length === 0 &&
                  integrationBlockStatus.noMarkers.length === 0 &&
                  integrationBlockStatus.ambiguous.length === 0;
  if (options._report) {
    Object.assign(options._report, {
      initialized: true,
      compliant: allGood,
      version: manifest.upstream?.version ?? null,
      installed: manifest.upstream?.installed ?? null,
      files: {
        unchanged: fileStatus.unchanged.length,
        modified: fileStatus.modified,
        missing: fileStatus.missing,
        retired: fileStatus.retired || []
      },
      skillIssues: skillIssues.length,
      commandIssues: commandIssues.length,
      integrationBlocks: {
        modified: integrationBlockStatus.modified,
        missing: integrationBlockStatus.missing,
        noMarkers: integrationBlockStatus.noMarkers,
        ambiguous: integrationBlockStatus.ambiguous
      },
      testChangeBlocked: !!testChange.blocked,
      testGatesBlocked: !!testGates.blocked,
      loosenedChecks: loosened,
      hooks: { wired: hookWiring.wired, notWired: hookWiring.unwired.map(({ tool, standard, event, matcher, scriptPath, severity, configured, scriptPresent }) => ({ tool, standard, event, matcher, script: scriptPath, severity, configured, scriptPresent })) }
    });
    if (layer2) options._report.layer2 = layer2;
    if (comments) options._report.commentRule = comments;
    if (rules) options._report.ruleEnforcement = rules;
    if (stampReport) options._report.verificationStamps = stampReport;
  }
  const compliant = commitMsgLeftAlone ? msg.projectCompliantCommitMsgLeftAlone : msg.projectCompliant;
  if (allGood) {
    if (!commitOutput) console.log(chalk.green(compliant));
  } else {
    if (!commitOutput) console.log(chalk.yellow(msg.issuesDetected));
    if (commandIssues.length > 0) {
      console.log(chalk.gray(msg.commandsIntegrityFix || '  Command files listed above are missing or were changed: run `uds update --apply --commands` to reinstall them.'));
    }
    if (skillIssues.length > 0) {
      console.log(chalk.gray(msg.skillsIntegrityFix || '  Skill files listed above are missing or were changed: run `uds update --apply --skills` to reinstall them.'));
    }
    // Set non-zero exit code in CI mode so pipelines detect failures
    if (options.ci) {
      process.exitCode = 1;
    }
  }

  // Show hint if Skills/Commands are missing (check is read-only, no installation)
  if (missingSkills.length > 0 || missingCommands.length > 0) {
    console.log();
    console.log(chalk.cyan(msg.missingSkillsHint || 'Tip: Run `uds update` to install missing Skills/Commands'));
  }

  console.log();
  if (!commitOutput) return;
  commitOutput.concluded();
  return {
    version: manifest.upstream?.version ?? '?',
    files: fileStatus.unchanged.length,
    verdict: allGood ? compliant : msg.issuesDetected,
    blocked: !allGood || !!process.exitCode
  };
}

/**
 * XSPEC-500 R8: print one line for each verification stamp in `.uds/skill-verification-stamps.json` that is older than
 * 90 days, and say so when the file cannot be used (it is then ignored). Prints nothing when there is no file or no
 * stamp is stale. `now` is the `--now <YYYY-MM-DD>` option, so a test does not depend on the day it runs.
 *
 * @param {string} projectPath
 * @param {string} [nowOption]
 * @returns {{ stale: Array<{skill: string, tier: string, days: number}> }|null} for the --json report; null when there
 *   is no stamps file or it holds no stamp (the report then carries no new key)
 */
function printVerificationStampLines(projectPath, nowOption) {
  const file = stampFilePath(join(projectPath, '.uds'));
  const { present, stamps, problems } = readStamps(file);
  if (!present) return null;
  if (problems.length > 0) {
    console.log(chalk.yellow(`Skill verification stamps: ${STAMP_FILE} is ignored (${problems[0]}${problems.length > 1 ? `, and ${problems.length - 1} more` : ''})`));
    return { stale: [], ignored: true };
  }
  if (stamps.length === 0) return null;
  const now = nowOption ? new Date(`${nowOption}T00:00:00Z`) : new Date(); // checkCommand has refused a bad value
  const stale = staleStamps(stamps, now);
  for (const s of stale) console.log(chalk.yellow(`  ⚠ ${staleLine(s)}`));
  return { stale };
}

/**
 * Interactive mode for handling modified/missing files
 */
async function interactiveMode(projectPath, manifest, fileStatus, msg) {
  const allIssues = [
    ...fileStatus.modified.map(f => ({ file: f, status: 'modified' })),
    ...fileStatus.missing.map(f => ({ file: f, status: 'missing' }))
  ];

  console.log(chalk.cyan(msg.interactiveMode));
  console.log(chalk.gray(`  ${msg.filesNeedAttention.replace('{count}', allIssues.length)}`));
  console.log();

  let manifestUpdated = false;

  for (const issue of allIssues) {
    console.log(chalk.gray('─'.repeat(50)));
    if (issue.status === 'modified') {
      console.log(chalk.yellow(`⚠ ${msg.modifiedLabel}: ${issue.file}`));
    } else if (issue.status === 'missing') {
      console.log(chalk.red(`✗ ${msg.missingLabel}: ${issue.file}`));
    }

    let choices;
    if (issue.status === 'modified') {
      choices = [
        { name: msg.actionView, value: 'view' },
        { name: msg.actionRestore, value: 'restore' },
        { name: msg.actionKeep, value: 'keep' },
        { name: msg.actionSkip, value: 'skip' }
      ];
    } else {
      // missing
      choices = [
        { name: msg.actionRestoreMissing, value: 'restore' },
        { name: msg.actionRemove, value: 'remove' },
        { name: msg.actionSkip, value: 'skip' }
      ];
    }

    const action = await select({
      message: msg.actionPrompt,
      choices
    });

    switch (action) {
      case 'view': {
        printDiffBaseline(manifest, msg);
        await showSingleFileDiff(projectPath, manifest, issue.file, msg);
        // After viewing, ask again
        const followUp = await select({
          message: msg.followUpPrompt,
          choices: [
            { name: msg.actionRestore, value: 'restore' },
            { name: msg.actionKeep, value: 'keep' },
            { name: msg.actionSkip, value: 'skip' }
          ]
        });
        if (followUp === 'restore') {
          await restoreSingleFile(projectPath, manifest, issue.file, msg);
          manifestUpdated = true;
        } else if (followUp === 'keep') {
          updateFileHash(projectPath, manifest, issue.file);
          manifestUpdated = true;
          console.log(chalk.green(msg.keepingCurrent));
        }
        break;
      }

      case 'restore':
        await restoreSingleFile(projectPath, manifest, issue.file, msg);
        manifestUpdated = true;
        break;

      case 'keep':
        updateFileHash(projectPath, manifest, issue.file);
        manifestUpdated = true;
        console.log(chalk.green(msg.keepingCurrent));
        break;

      case 'remove':
        removeFromManifest(manifest, issue.file);
        manifestUpdated = true;
        console.log(chalk.green(msg.removedFromManifest));
        break;

      case 'skip':
        console.log(chalk.gray(msg.skipped));
        break;
    }
    console.log();
  }

  if (manifestUpdated) {
    // XSPEC-418 R6: interactive mode still has a "keep current content" branch
    // that calls the whole-file updateFileHash(); if issue.file happens to be
    // an integration file left in fileHashes by an older CLI, this is the
    // write point that stops it from surviving another round.
    pruneIntegrationFileHashes(manifest);
    writeManifest(manifest, projectPath);
    console.log(chalk.green(msg.manifestUpdated));
    console.log();
  }
}

/**
 * Tell the reader what the diff is measured against (XSPEC-453 R1).
 *
 * `uds check --diff` answers "what did I change in what UDS gave me". The original is the copy inside
 * the installed UDS package, so this says that — and where to look for what UDS itself changed since.
 * When the project's standards were installed from a different version than the package now installed,
 * a file UDS changed in between shows up as a difference, so that gap is stated rather than left to be
 * discovered.
 */
function printDiffBaseline(manifest, msg) {
  const packageVersion = getRepositoryInfo().standards.version;
  console.log(chalk.gray(msg.diffBaseline.replace('{version}', packageVersion)));
  const installedVersion = manifest?.upstream?.version;
  if (installedVersion && installedVersion !== packageVersion) {
    console.log(chalk.yellow(
      msg.diffBaselineVersionDiffers.replace('{installed}', installedVersion).replace('{version}', packageVersion)
    ));
  }
}

/**
 * Show diff for a single file
 *
 * The original is read from the installed UDS package, never downloaded (XSPEC-453 R1).
 *
 * @returns {Promise<'shown'|'no-original'|'unreadable'>} What happened; `'no-original'` means the
 *   installed package has no original for this file (reported by name, not skipped silently).
 */
async function showSingleFileDiff(projectPath, manifest, relativePath, msg) {
  const { readFileSync } = await import('fs');
  const fullPath = join(projectPath, relativePath);

  // Get current content
  let currentContent;
  try {
    currentContent = readFileSync(fullPath, 'utf-8');
  } catch {
    console.log(chalk.red(msg.couldNotReadFile));
    return 'unreadable';
  }

  // Get original content from the installed package
  const sourcePath = getSourcePathFromRelative(manifest, relativePath);
  if (!sourcePath) {
    console.log(chalk.red(msg.couldNotDetermineSource2));
    return 'unreadable';
  }

  let originalContent;
  try {
    originalContent = readPackagedSource(sourcePath);
  } catch (error) {
    console.log(chalk.red(`${msg.couldNotReadOriginal.replace('{file}', relativePath)} (${error.message})`));
    return 'unreadable';
  }
  if (originalContent === null) {
    console.log(chalk.red(
      msg.noOriginalInPackage
        .replace('{file}', relativePath)
        .replace('{source}', sourcePath)
        .replace('{version}', getRepositoryInfo().standards.version)
    ));
    return 'no-original';
  }

  // Simple diff display
  console.log();
  console.log(chalk.cyan(msg.diffOriginal));
  console.log(chalk.yellow(msg.diffCurrent));
  console.log();

  const originalLines = originalContent.split('\n');
  const currentLines = currentContent.split('\n');

  // Simple line-by-line comparison
  const maxLines = Math.max(originalLines.length, currentLines.length);
  let diffCount = 0;

  for (let i = 0; i < maxLines; i++) {
    const orig = originalLines[i];
    const curr = currentLines[i];

    if (orig !== curr) {
      if (orig !== undefined) {
        console.log(chalk.red(`-${i + 1}: ${orig}`));
      }
      if (curr !== undefined) {
        console.log(chalk.green(`+${i + 1}: ${curr}`));
      }
      diffCount++;
      if (diffCount > 20) {
        console.log(chalk.gray(msg.diffTruncated));
        break;
      }
    }
  }
  console.log();
  return 'shown';
}

/**
 * Show diff for multiple files
 */
async function showDiff(projectPath, manifest, modifiedFiles) {
  const msg = t().commands.check;
  printDiffBaseline(manifest, msg);
  let missingOriginals = 0;
  for (const file of modifiedFiles) {
    console.log(chalk.cyan(`\n${msg.diffFor.replace('{file}', file)}`));
    console.log(chalk.gray('─'.repeat(50)));
    const outcome = await showSingleFileDiff(projectPath, manifest, file, msg);
    if (outcome === 'no-original') missingOriginals++;
  }
  // A package that lacks the original of a file it should have shipped is a defect worth a non-zero
  // exit: scripts must not read "no diff shown" as "no difference".
  if (missingOriginals > 0) process.exitCode = 1;
}

/**
 * Restore files from upstream
 */
async function restoreFiles(projectPath, manifest, files) {
  const msg = t().commands.check;
  console.log(chalk.cyan(msg.restoringFiles));
  let successCount = 0;
  let errorCount = 0;

  for (const file of files) {
    const success = await restoreSingleFile(projectPath, manifest, file, msg);
    if (success) {
      successCount++;
    } else {
      errorCount++;
    }
  }

  console.log();
  console.log(chalk.green(msg.restoredCount.replace('{count}', successCount)));
  if (errorCount > 0) {
    console.log(chalk.red(msg.restoreFailedCount.replace('{count}', errorCount)));
  }

  // Update manifest
  // XSPEC-418 R6: catches any stale whole-file entry for an integration file
  // this particular restore run didn't touch, not just the ones it did.
  pruneIntegrationFileHashes(manifest);
  writeManifest(manifest, projectPath);
  console.log(chalk.gray(`  ${msg.manifestUpdatedShort}`));
  console.log();
}

/**
 * Restore a single file
 */
export async function restoreSingleFile(projectPath, manifest, relativePath, msg) {
  // Get msg if not passed (for backward compatibility)
  if (!msg) {
    msg = t().commands.check;
  }

  // 🔴 Integration files are GENERATED, not copied. Restoring one by downloading a
  // repo template overwrites the adopter's file with a document they never had —
  // `integrations/claude-code/CLAUDE.md` is 140 lines last touched 2026-03-25, and no
  // code path writes it at install time. The installer already records how each file
  // was generated (`manifest.integrationConfigs`), so a correct restore regenerates
  // from that, exactly as `uds update --sync-refs` does.
  const genConfig = manifest.integrationConfigs?.[relativePath];
  if (genConfig?.tool) {
    const result = writeIntegrationFile(genConfig.tool, {
      ...genConfig,
      installedStandards: genConfig.installedStandards || manifest.standards || [],
      standardsFormat: manifest.format || 'ai'
    }, projectPath);
    if (result.skipped) { // wire:no-agents-md-restore
      console.log(chalk.gray(`  ○ ${relativePath}: ${msg.restoreLeftAlone}`));
      return true;
    }
    if (result.success) {
      // XSPEC-418 R6: this rewrites the UDS block, so the BLOCK hash is what
      // must be refreshed — not a whole-file hash. Restoring used to call
      // updateFileHash() here, which recorded the whole file (block +
      // whatever the adopter wrote outside it) while leaving the stale block
      // hash untouched; the next `uds check` then reported "UDS block
      // modified" for a block that had just been correctly restored.
      updateIntegrationBlockHash(manifest, relativePath, result.blockHashInfo);
      console.log(chalk.green(`  ✓ ${relativePath}: ${msg.restored}`));
      return true;
    }
    console.log(chalk.red(`  ✗ ${relativePath}: ${result.error}`));
    return false;
  }

  const sourcePath = getSourcePathFromRelative(manifest, relativePath);
  if (!sourcePath) {
    console.log(chalk.red(`  ✗ ${relativePath}: ${msg.couldNotDetermineSource}`));
    return false;
  }

  // Determine target directory
  let targetDir = '.standards';
  if (relativePath.includes('options/')) {
    targetDir = '.standards/options';
  } else if (!relativePath.startsWith('.standards')) {
    // Integration file - copy to root
    const result = await copyIntegration(sourcePath, relativePath, projectPath);
    if (result.success) {
      // XSPEC-418 R6: same rule as the genConfig branch above — track the
      // block, not the whole file. This legacy static-copy fallback has no
      // blockHashInfo returned to it, so compute one from what was just
      // written; a template with no UDS markers at all (computeIntegration
      // BlockHash returns null) falls back to the old whole-file behaviour,
      // since there is no block to track instead.
      // XSPEC adopter-report Q5: the file was just overwritten wholesale by
      // copyIntegration (a full template copy, not a marker-preserving
      // merge), so an ambiguous marker pair here cannot be this restore's
      // own doing — fall back to whole-file hashing rather than fail a
      // restore that already succeeded on disk.
      let blockHashInfo;
      try {
        blockHashInfo = computeIntegrationBlockHash(join(projectPath, relativePath));
      } catch (error) {
        if (error instanceof AmbiguousMarkerError) {
          blockHashInfo = null;
        } else {
          throw error;
        }
      }
      if (blockHashInfo) {
        updateIntegrationBlockHash(manifest, relativePath, blockHashInfo);
      } else {
        updateFileHash(projectPath, manifest, relativePath);
      }
      console.log(chalk.green(`  ✓ ${relativePath}: ${msg.restored}`));
      return true;
    } else {
      console.log(chalk.red(`  ✗ ${relativePath}: ${result.error}`));
      return false;
    }
  }

  const result = await copyStandard(sourcePath, targetDir, projectPath);
  if (result.success) {
    updateFileHash(projectPath, manifest, relativePath);
    console.log(chalk.green(`  ✓ ${relativePath}: ${msg.restored}`));
    return true;
  } else {
    console.log(chalk.red(`  ✗ ${relativePath}: ${result.error}`));
    return false;
  }
}

/**
 * Update an integration file's UDS BLOCK hash in the manifest — not its
 * whole-file hash (XSPEC-418 R6). Also drops any whole-file `fileHashes`
 * entry for the same path, so restoring an integration file can never leave
 * both records behind at once.
 *
 * @param {Object} manifest - Manifest object (mutated in place)
 * @param {string} relativePath - Path as UDS reports it
 * @param {Object|null|undefined} blockHashInfo - `{ blockHash, blockSize, fullHash, fullSize }`,
 *   e.g. from `writeIntegrationFile`'s result or `computeIntegrationBlockHash`
 * @returns {boolean} Whether a block hash was recorded
 */
export function updateIntegrationBlockHash(manifest, relativePath, blockHashInfo) {
  if (!blockHashInfo) return false;
  const normalizedPath = relativePath.replace(/\\/g, '/');
  if (!manifest.integrationBlockHashes) manifest.integrationBlockHashes = {};
  manifest.integrationBlockHashes[normalizedPath] = {
    ...blockHashInfo,
    installedAt: new Date().toISOString()
  };
  if (manifest.fileHashes) delete manifest.fileHashes[normalizedPath];
  return true;
}

/**
 * Update file hash in manifest
 */
export function updateFileHash(projectPath, manifest, relativePath) {
  const normalizedPath = relativePath.replace(/\\/g, '/');
  const fullPath = join(projectPath, normalizedPath);
  const hashInfo = computeFileHash(fullPath);
  if (hashInfo) {
    if (!manifest.fileHashes) {
      manifest.fileHashes = {};
    }
    manifest.fileHashes[normalizedPath] = {
      ...hashInfo,
      installedAt: new Date().toISOString()
    };
  }
}

/**
 * Remove file from manifest tracking
 */
function removeFromManifest(manifest, relativePath) {
  // Remove from fileHashes
  if (manifest.fileHashes && manifest.fileHashes[relativePath]) {
    delete manifest.fileHashes[relativePath];
  }

  // Remove from standards/extensions/integrations arrays
  const fileName = basename(relativePath);
  manifest.standards = manifest.standards.filter(s => !s.endsWith(fileName));
  manifest.extensions = manifest.extensions.filter(e => typeof e !== 'string' || !e.endsWith(fileName));
  manifest.integrations = manifest.integrations.filter(
    i => (resolveIntegrationFile(i) || i) !== relativePath
  );

  // Remove from integrationBlockHashes
  if (manifest.integrationBlockHashes && manifest.integrationBlockHashes[relativePath]) {
    delete manifest.integrationBlockHashes[relativePath];
  }

  // Remove from integrationConfigs
  if (manifest.integrationConfigs && manifest.integrationConfigs[relativePath]) {
    delete manifest.integrationConfigs[relativePath];
  }
}

/**
 * Get source path from relative path
 */
export function getSourcePathFromRelative(manifest, relativePath) {
  const fileName = basename(relativePath);
  const format = manifest.format || 'ai';

  // Check standards.
  //
  // Compare the RESOLVED filename, not the raw entry. Manifests have stored IDs
  // (`commit-message`) rather than paths since 3.4.0, and `'commit-message'
  // .endsWith('commit-message.ai.yaml')` is false for every one of them —
  // so this returned null for 64 of 72 tracked standards and `uds check
  // --restore` reported "Could not determine source" for all of them. The eight
  // that worked were the `options/` entries, still stored as paths, which is
  // why the failure never looked total. (XSPEC-382 R6)
  for (const std of manifest.standards) {
    if (resolveStandardFilename(std, format) === fileName) {
      return resolveStandardSourcePath(std, format);
    }
  }

  // Check extensions
  for (const ext of manifest.extensions) {
    if (typeof ext === 'string' && ext.endsWith(fileName)) {
      return ext;
    }
  }

  // Check integrations - these might need special handling
  if (manifest.integrations.some(i => (resolveIntegrationFile(i) || i) === relativePath)) {
    // 🔴 This was a hand-copied list of five targets. The installer's own
    // INTEGRATION_MAPPINGS covers eight and is the map actually used when a
    // generation falls back to a static copy, so a second copy here could only
    // drift — and had: it named `CLAUDE.md`, which INTEGRATION_MAPPINGS does not
    // contain because no code path ever writes that template.
    //
    // Reached only for legacy manifests with no `integrationConfigs`; a current
    // install regenerates instead (see restoreSingleFile).
    for (const { source, target } of Object.values(INTEGRATION_MAPPINGS)) {
      if (target === relativePath) return source;
    }
    return null;
  }

  return null;
}

/**
 * Migrate legacy manifest to hash-based tracking
 */
async function migrateToHashBasedTracking(projectPath, manifest) {
  const msg = t().commands.check;
  console.log(chalk.cyan(msg.migratingToHash));
  console.log();

  const fileHashes = {};
  const now = new Date().toISOString();
  let count = 0;

  // Process standards — support both legacy path format and current ID format
  const format = manifest.format || 'ai';
  const allStds = getAllStandards();
  for (const std of manifest.standards) {
    // Resolve path: ID format → look up source path from registry
    let resolvedPath = std;
    if (!std.includes('/') && !std.includes('.')) {
      const entry = allStds.find(s => s.id === std);
      if (entry) {
        const src = entry.source;
        resolvedPath = typeof src === 'string'
          ? src
          : (src?.[format] || src?.ai || src?.human || std);
      }
    }
    const fileName = basename(resolvedPath);
    const relativePath = (resolvedPath.includes('options/')
      ? join('.standards', 'options', fileName)
      : join('.standards', fileName)).replace(/\\/g, '/');
    const fullPath = join(projectPath, relativePath);

    const hashInfo = computeFileHash(fullPath);
    if (hashInfo) {
      fileHashes[relativePath] = { ...hashInfo, installedAt: now };
      count++;
    }
  }

  // Process extensions
  for (const ext of manifest.extensions) {
    if (typeof ext !== 'string') continue;
    const fileName = basename(ext);
    const relativePath = join('.standards', fileName).replace(/\\/g, '/');
    const fullPath = join(projectPath, relativePath);

    const hashInfo = computeFileHash(fullPath);
    if (hashInfo) {
      fileHashes[relativePath] = { ...hashInfo, installedAt: now };
      count++;
    }
  }

  // Process integrations — tracked by their UDS BLOCK hash, not a whole-file
  // hash (XSPEC-418 R6). This loop used to write the whole file into the same
  // `fileHashes` map as standards/extensions above, which is the same defect
  // as every other write site R6 fixes, just reached by `--migrate` instead
  // of a normal update: any content the adopter had outside the block then
  // read as "modified" by standards-file integrity, contradicting the block
  // check in the same `uds check` run.
  const integrationBlockHashes = { ...(manifest.integrationBlockHashes || {}) };
  for (const intEntry of manifest.integrations) {
    const int = resolveIntegrationFile(intEntry) || intEntry;
    const fullPath = join(projectPath, int);

    // XSPEC adopter-report Q5: this is a read-only manifest migration over
    // every tracked integration file at once — one file with an ambiguous
    // marker pair must not abort migrating the rest. It is simply left
    // without a block hash, same as a file with no markers at all; `uds
    // check`'s own block-integrity pass (below) is what surfaces the
    // ambiguity to the user, with line numbers.
    let blockHashInfo;
    try {
      blockHashInfo = computeIntegrationBlockHash(fullPath);
    } catch (error) {
      if (error instanceof AmbiguousMarkerError) {
        blockHashInfo = null;
      } else {
        throw error;
      }
    }
    if (blockHashInfo) {
      integrationBlockHashes[int] = { ...blockHashInfo, installedAt: now };
      count++;
    } else {
      // No UDS markers found (plaintext template with none, or a file the
      // adopter fully rewrote) — fall back to whole-file tracking, same as
      // before this fix, rather than silently tracking nothing.
      const hashInfo = computeFileHash(fullPath);
      if (hashInfo) {
        fileHashes[int] = { ...hashInfo, installedAt: now };
        count++;
      }
    }
  }

  // Update manifest
  manifest.fileHashes = fileHashes;
  manifest.integrationBlockHashes = integrationBlockHashes;
  bumpManifestVersion(manifest);
  pruneIntegrationFileHashes(manifest);
  writeManifest(manifest, projectPath);

  console.log(chalk.green(msg.migratedCount.replace('{count}', count)));
  console.log(chalk.gray(`  ${msg.manifestUpgraded}`));
  console.log();
}

/**
 * Display skills status and return missing Skills/Commands info
 * @returns {{missingSkills: Array, missingCommands: Array}}
 */
function displaySkillsStatus(manifest, projectPath, msg) {
  console.log(chalk.cyan(msg.skillsStatus));

  const aiTools = manifest.aiTools || [];
  const missingSkills = [];
  const missingCommands = [];

  // If no AI tools configured, show basic info
  if (aiTools.length === 0) {
    console.log(chalk.gray(`  ${msg.noAiToolsConfigured || 'No AI tools configured'}`));
    console.log();
    return { missingSkills, missingCommands };
  }

  // Check for Marketplace installation (Claude Code specific)
  // Dynamically detect marketplace installation regardless of manifest
  const hasClaudeCode = aiTools.includes('claude-code');
  const marketplaceInfo = getMarketplaceSkillsInfo();
  const hasMarketplaceSkills = marketplaceInfo?.installed;

  const location = manifest.skills?.location || '';
  const isMarketplaceInManifest = location === 'marketplace' ||
    location.includes('plugins/cache') ||
    location.includes('plugins\\cache');

  // Show marketplace status if actually installed (not just manifest)
  if (hasMarketplaceSkills && hasClaudeCode) {
    console.log(chalk.green(`  ${msg.skillsViaMarketplace}`));

    if (marketplaceInfo.version && marketplaceInfo.version !== 'unknown') {
      console.log(chalk.gray(`    ${t().commands.common.version}: ${marketplaceInfo.version}`));
      if (marketplaceInfo.lastUpdated) {
        const updateDate = marketplaceInfo.lastUpdated.split('T')[0];
        console.log(chalk.gray(`    ${msg.lastUpdated}: ${updateDate}`));
      }
    } else {
      console.log(chalk.gray(`    ${t().commands.common.version}: (run /plugin list to check)`));
    }

    console.log(chalk.gray(`    ${msg.skillsManaged}`));
    console.log(chalk.gray(`    ${msg.skillsNotFileBased}`));
    console.log();
  }

  // Check each AI agent's Skills and Commands status
  for (const tool of aiTools) {
    const config = getAgentConfig(tool);
    if (!config) continue;

    const displayName = getAgentDisplayName(tool);
    console.log(chalk.cyan(`  ${displayName}:`));

    // Check Skills installation for this agent (both user and project level)
    const projectSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'project', projectPath);
    const userSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'user', projectPath);

    // Check if using marketplace for Claude Code
    const usingMarketplace = (hasMarketplaceSkills || isMarketplaceInManifest) && tool === 'claude-code';

    if (projectSkillsInfo?.installed || userSkillsInfo?.installed || usingMarketplace) {
      console.log(chalk.green(`    ✓ Skills ${msg.installed || 'installed'}:`));
      if (userSkillsInfo?.installed) {
        console.log(chalk.gray(`      - ${msg.skillsGlobal || 'User level'}: ${userSkillsInfo.path}`));
        if (userSkillsInfo.version) {
          console.log(chalk.gray(`        ${t().commands.common.version}: ${userSkillsInfo.version}`));
        }
      }
      if (projectSkillsInfo?.installed) {
        console.log(chalk.gray(`      - ${msg.skillsProject || 'Project level'}: ${projectSkillsInfo.path}`));
        if (projectSkillsInfo.version) {
          console.log(chalk.gray(`        ${t().commands.common.version}: ${projectSkillsInfo.version}`));
        }
      }
    } else if (config.supportsSkills) {
      console.log(chalk.gray(`    ○ Skills: ${msg.notInstalled || 'Not installed'}`));
      if (config.fallbackSkillsPath) {
        // Check if can use fallback (Claude skills path)
        const fallbackPath = join(projectPath, config.fallbackSkillsPath);
        if (existsSync(fallbackPath)) {
          console.log(chalk.gray(`      ${msg.canUseFallback || 'Can use fallback'}: ${config.fallbackSkillsPath}`));
        }
      }
      // Track missing Skills
      missingSkills.push({
        agent: tool,
        displayName,
        paths: config.skills
      });
    }

    // Check Commands installation for this agent (check both project and user levels)
    if (config.commands) {
      const projectCmdInfo = getInstalledCommandsForAgent(tool, 'project', projectPath);
      const userCmdInfo = getInstalledCommandsForAgent(tool, 'user');
      const commandsInfo = projectCmdInfo || userCmdInfo;
      if (commandsInfo?.installed) {
        console.log(chalk.green(`    ✓ Commands: ${commandsInfo.count} ${msg.commandsInstalled || 'installed'}`));
        console.log(chalk.gray(`      ${msg.path || 'Path'}: ${commandsInfo.path}`));
        if (commandsInfo.version) {
          console.log(chalk.gray(`      ${t().commands.common.version}: ${commandsInfo.version}`));
        }
      } else {
        console.log(chalk.gray(`    ○ Commands: ${msg.notInstalled || 'Not installed'}`));
        // Track missing Commands
        missingCommands.push({
          agent: tool,
          displayName,
          path: config.commands.project
        });
      }
    }
  }

  // Show installations tracking from manifest (if using new format)
  if (manifest.skills?.installations?.length > 0) {
    console.log();
    console.log(chalk.gray(`  ${msg.trackedInstallations || 'Tracked installations'}:`));
    for (const inst of manifest.skills.installations) {
      console.log(chalk.gray(`    - ${inst.agent}: ${inst.level}`));
    }
  }

  if (manifest.commands?.installations?.length > 0) {
    console.log(chalk.gray(`  ${msg.trackedCommandInstallations || 'Tracked command installations'}:`));
    for (const inst of manifest.commands.installations) {
      console.log(chalk.gray(`    - ${inst.agent}: ${inst.level}`));
    }
  }

  console.log();

  return { missingSkills, missingCommands };
}

/**
 * 錯誤訊息單一出口閘門：**偵測並報告，絕不寫入。**
 *
 * 🔴 為什麼只報告：`uds update` 之外沒有任何時刻是採用者同意我們動他的 repo 的。
 *    未經同意往別人的專案寫可執行腳本，比它要修的那個問題更糟。
 *    所以這裡只說「你沒有這道閘門」與「怎麼拿」，寫入留給 `uds update`，
 *    而那裡會顯示內容並要人點頭。
 *
 * 起因（VibeOps 2026-09-03）：使用者照著建議打上名字，畫面回他一句 `Bad Request`。
 * 真正的原因寫在回應的 `details` 裡，而呼叫端只讀了 `error`。當天的修法改了一個
 * 呼叫端；走訪之後發現同型的有二十四個——其中三個在同一個檔案裡。
 */
function checkErrorExitGate(projectPath) {
  const gatePath = join(projectPath, 'scripts', 'check-error-exit.mjs');
  if (existsSync(gatePath)) {
    return; // 裝了就不出聲。這裡的沉默代表「有」，不代表「跑過了」——那是它自己的事。
  }
  // 沒有 src/ 的專案（純文件、純設定）本來就沒有這個問題，不要對他們嘮叨。
  if (!existsSync(join(projectPath, 'src'))) {
    return;
  }
  const m = t().commands.check.errorExitGate;
  console.log(chalk.yellow(m.missing));
  console.log(chalk.gray(m.why1));
  console.log(chalk.gray(m.why2));
  console.log(chalk.gray(m.howTo));
  console.log();
}

/**
 * pre-commit 檢查檔存在，但 git 實際不會執行它：偵測並報告，絕不寫入。
 *
 * 🔴 起因：`uds init` 會寫 `.husky/pre-commit`（或非 Node 專案的
 * `.git/hooks/pre-commit`），但過去從未確認 git 真的會執行它——它依賴 husky
 * 自己的 bootstrap（`npm install` 觸發 `prepare` script 設定
 * `core.hooksPath`），而那個時機點如果 `node_modules` 已存在就永遠不會再發生。
 * 2026-09-26 實測三個既有採用者（asiaostrich-telemetry-server、
 * asiaostrich-telemetry-client、machine-setup）：三者都有呼叫
 * `npx uds check` 的 `.husky/pre-commit`，但 `core.hooksPath` 皆未設定，
 * 提交時檢查從未跑過，且沒有任何錯誤訊息——這正是這道檢查要補上的訊號。
 *
 * 只報告不寫入的理由與 checkErrorExitGate 相同：`uds check` 不是使用者同意我們
 * 動他 git 設定的時刻；真要修，`uds init`（新 clone／尚未跑過）或使用者自己
 * 手動下指令（既有 clone）才是合適的落筆點。
 *
 * 🔴 刻意不影響 `allGood` / `--ci` 的 exit code：這是一個既有裝置的健康度警告
 * （類似 checkErrorExitGate、checkFullCoverageCompliance 的既有慣例），不是
 * 標準本身的落差，翻動 exit code 會讓不相關的 CI pipeline 因為一個提交前檢查
 * 的本機設定而失敗，而那個設定本來就是 per-clone、CI 環境通常另有一套。
 */
export function checkPreCommitWiring(projectPath, msg) {
  const result = checkPreCommitHookWiring(projectPath);
  if (!result.relevant) return; // 沒有 UDS 管理的 hook

  // 與 wiring 無關的獨立缺陷面：hook 即使已接上，仍可能請 npm 去解析裸名稱 `uds`
  // ——npm registry 上那個名稱不是本專案。見 git-hooks.js buildPreCommitBlock。
  if (result.legacyBareUds) {
    console.log(chalk.yellow((msg.hookBareUdsTitle || '⚠ [pre-commit] {file} asks npm to run the bare name "uds", which on the npm registry is an unrelated package.')
      .replace('{file}', result.hookFile)));
    console.log(chalk.gray(msg.hookBareUdsFix || '  Fix: run `uds update`.'));
    console.log();
  }

  if (result.wired) {
    // 🔴 「已確認會執行」在 POSIX 上為真，在 Windows 上不一定——git for
    // Windows 沒有 POSIX 的 ENOEXEC → /bin/sh 後備機制，缺 shebang 的 hook
    // 每次 commit 都會失敗，訊息卻指向 hook 檔本身
    // （`cannot spawn <file>: No such file or directory`），2026-09-27 實測
    // 於 CI windows-latest。這與「wiring」是兩個獨立的缺陷面，有各自的旗標。
    if (result.missingShebang) {
      console.log(chalk.yellow((msg.hookMissingShebangTitle || '⚠ [pre-commit] {file} has no shebang line — git cannot run it on Windows.')
        .replace('{file}', result.hookFile)));
      console.log(chalk.gray((msg.hookMissingShebangFix || '').replace(/\{file\}/g, result.hookFile)));
      console.log();
    }
    return; // 已確認會執行——wiring 本身安靜通過
  }

  console.log(chalk.yellow((msg.hookNotWiredTitle || '⚠ [pre-commit] {file} was installed, but git will not run it.')
    .replace('{file}', result.hookFile)));

  if (result.configuredHooksPath) {
    const key = result.hookFile === '.git/hooks/pre-commit' ? 'hookNotWiredFixNative' : 'hookNotWiredOverride';
    console.log(chalk.gray((msg[key] || '').replace('{path}', result.configuredHooksPath)));
    // 🔴 legacy 舊範本即使在 override 分支也要提醒——一旦使用者照上面那行改用
    // .husky，同一個 `_/husky.sh` 陷阱一樣會炸。絕不能只在「非 override」分支講。
    if (result.legacyV8) {
      console.log(chalk.gray((msg.hookNotWiredLegacyV8Fix || '').replace(/\{file\}/g, result.hookFile)));
    }
  } else if (result.legacyV8) {
    // 🔴 這是 2026-09-27 的實測教訓：舊 husky v8 範本（含 `_/husky.sh` source
    // 那一行）若只給「設定 core.hooksPath」這個修法，使用者照做後 git 會直接
    // 執行這個檔案、卡死在那一行、每次 commit 都失敗——比原本的缺陷更糟。
    // 這裡絕不能退化成只印 hookNotWiredFix；一定要用把「先刪行、再設定」
    // 兩步講完整的版本。`uds init` 對已初始化專案會直接拒絕執行，修不了這個，
    // 所以這裡的文字必須自己講完整，不能叫使用者去跑別的指令。
    console.log(chalk.gray((msg.hookNotWiredFixLegacy || '').replace(/\{file\}/g, result.hookFile)));
  } else {
    console.log(chalk.gray((msg.hookNotWiredUnwired || '').replace('{file}', result.hookFile)));
    console.log(chalk.gray(msg.hookNotWiredFix || ''));
  }

  // Independent of wiring — a hook can be fully wired for commit and still
  // fail every commit on Windows if it has no shebang (see the `wired`
  // branch above for why). Say so here too so fixing wiring alone does not
  // look like a complete fix.
  if (result.missingShebang) {
    console.log(chalk.gray((msg.hookMissingShebangFix || '').replace(/\{file\}/g, result.hookFile)));
  }

  console.log();
}

/**
 * One line about the git commit-msg hook, in one of four states (see commitMsgHookStatus). Only `active` is a tick: a hook
 * that stepped aside for somebody else's, or is missing, must never read as "commit messages are checked".
 * 🔴 Not part of `allGood` / the `--ci` exit code, for the reason checkPreCommitWiring gives: the hook is per-clone,
 * CI has its own, and the pre-commit hook itself runs `check --ci`, so turning this into a failure would block
 * every commit of a project whose commit-msg is somebody else's. (The verdict LINE does change its wording when the hook
 * stepped aside: see the caller. The verdict itself does not.)
 * @returns {ReturnType<typeof commitMsgHookStatus>}
 */
export function printCommitMsgHookStatus(projectPath, manifest, common) {
  const status = commitMsgHookStatus(projectPath, manifest);
  const file = status.file ? relative(projectPath, status.file).split('\\').join('/') : '';
  const fill = (key) => common[key].split('{file}').join(file).split('{path}').join(status.hooksPath ?? '');
  switch (status.state) {
    case 'active': console.log(chalk.gray(`  ${fill('commitMsgStatusActive')}`)); break;
    case 'disabled': console.log(chalk.gray(`  ${fill('commitMsgStatusDisabled')}`)); break;
    case 'yielded': console.log(chalk.yellow(`  ${fill('commitMsgStatusYielded')}`)); break;
    case 'not-installed': {
      let key = status.hooksPath ? 'commitMsgStatusNotInstalledHooksPath' : 'commitMsgStatusNotInstalled';
      // "Do not ask again" (`uds update --dismiss-hint commit-msg-hook`) ends the asking, not the fact: not installed is
      // still said, so the run never reads as "commit messages are checked". A core.hooksPath warning is not that hint.
      if (!status.hooksPath && isHintDismissed(manifest, { code: 'commit-msg-hook', judge: 'commit-msg-hook' })) key = 'commitMsgStatusNotInstalledDismissed'; // wire:check-stops-asking-after-dismiss
      console.log((key === 'commitMsgStatusNotInstalledDismissed' ? chalk.gray : chalk.yellow)(`  ${fill(key)}`));
      break;
    }
    default: return status; // not a git repository, or git's hook directory cannot be told: nothing to report, nothing to guess
  }
  console.log();
  return status;
}

/**
 * XSPEC-178: Check full-coverage-testing standard presence and STUB markers
 */
function checkFullCoverageCompliance(manifest, projectPath) {
  const msg = t().commands.check;
  // Check 1: full-coverage-testing.ai.yaml presence
  const fullCoveragePath = join(projectPath, '.standards', 'full-coverage-testing.ai.yaml');
  const hasFullCoverage = existsSync(fullCoveragePath);

  if (!hasFullCoverage) {
    try {
      const semver = manifest?.upstream?.version || '0.0.0';
      const parts = semver.split('.').map(Number);
      const isV5_5plus = parts[0] > 5 || (parts[0] === 5 && (parts[1] || 0) >= 5);
      if (isV5_5plus) {
        console.log(chalk.yellow(`  ⚠ ${msg.fullCoverageMissing}`));
        console.log(chalk.gray(`    ${msg.fullCoverageMissingFix}`));
        console.log();
      }
    } catch { /* ignore semver parse errors */ }
  }

  // Check 2: STUB marker count (advisory)
  const srcDir = join(projectPath, 'src');
  if (existsSync(srcDir)) {
    try {
      const result = execSync(
        `grep -rn "WARNING: STUB" "${srcDir}" --include="*.ts" --include="*.js" 2>/dev/null | wc -l`,
        { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] }
      ).trim();
      const stubCount = parseInt(result, 10) || 0;
      if (stubCount > 0) {
        console.log(chalk.yellow(`  ⚠ ${msg.stubMarkersFound.replace('{count}', stubCount)}`));
        console.log(chalk.gray(`    ${msg.stubMarkersFix}`));
        console.log();
      }
    } catch { /* grep not available or src not scannable */ }
  }
}

/**
 * Display coverage report
 */
function displayCoverageReport(manifest, msg, _common, projectPath) {
  console.log(chalk.cyan(msg.coverageSummary));
  const expectedStandards = getAllStandards();
  const skillStandards = expectedStandards.filter(s => s.skillName);
  const refStandards = expectedStandards.filter(s => !s.skillName);

  console.log(chalk.gray(`  ${(msg.totalStandards || 'Total: {count} standards').replace('{count}', expectedStandards.length)}`));
  console.log(chalk.gray(`    ${msg.withSkills.replace('{count}', skillStandards.length)}`));
  console.log(chalk.gray(`    ${msg.referenceDocs.replace('{count}', refStandards.length)}`));

  // Dynamically check if any AI tool has skills installed
  let hasInstalledSkills = false;
  if (manifest.aiTools && manifest.aiTools.length > 0) {
    for (const tool of manifest.aiTools) {
      const projectSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'project', projectPath);
      const userSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'user', projectPath);
      if (projectSkillsInfo?.installed || userSkillsInfo?.installed) {
        hasInstalledSkills = true;
        break;
      }
    }
  }
  const coveredBySkills = hasInstalledSkills ? skillStandards.length : 0;
  const coveredByDocs = manifest.standards.length;

  console.log(chalk.gray(`  ${msg.yourCoverage}`));
  console.log(chalk.gray(`    ${msg.viaSkills.replace('{count}', coveredBySkills)}`));
  console.log(chalk.gray(`    ${msg.viaDocs.replace('{count}', coveredByDocs)}`));
  console.log();
}

/**
 * Check AI tool integration files for standards coverage
 */
function checkIntegrationFiles(manifest, projectPath, msg) {
  // Skip if no AI tools configured
  if (!manifest.aiTools || manifest.aiTools.length === 0) {
    return;
  }

  console.log(chalk.cyan(msg.aiToolIntegration));

  // dev-platform #302: a standard UDS retired (open-work-tracking, 6.15.0) is not a standard the index is missing. Counting it
  // gave "73/74 referenced, missing open-work-tracking" for an adopter who upgraded the CLI before running `uds update`,
  // which drops the entry. The AGENTS.md check below names it instead.
  const retiredEntries = new Set(retiredStandardEntries(manifest, projectPath));
  const standardsFiles = manifest.standards?.filter(s => !retiredEntries.has(s)).map(s => basename(s)) || [];

  // Build a lookup map: registry ID → actual AI filename
  // Needed because some standards have IDs that differ from their .ai.yaml basename
  // (e.g. ID "error-code-standards" → file "error-codes.ai.yaml").
  // After migrateStandardsPathsToIds(), manifest.standards contains IDs, so a plain
  // content.includes(id) check would fail for these mismatched entries.
  const allRegistryStds = getAllStandards();
  // 🔴 `source` is a string for some entries and an object for others. Reading
  // `s.source.ai` on a string yields undefined, so `zh-tw-locale`
  // (source: 'extensions/locales/zh-tw.md') fell out of this map and the file it
  // installs — `.standards/zh-tw.md` — was never recognised: "67/68 項標準已參考,
  // 缺少: zh-tw-locale" on a project whose index lists it (reported 2026-09-16).
  const idToFilenames = new Map(
    allRegistryStds.map(s => {
      const sources = typeof s.source === 'string'
        ? [s.source]
        : [s.source?.ai, s.source?.human].filter(Boolean);
      return [s.id, sources.map(src => basename(src))];
    })
  );

  let hasIssues = false;
  let checkedCount = 0;

  // codex and opencode both write AGENTS.md, so iterating tools printed the same
  // file twice with identical verdicts (reported 2026-09-16). One file, one
  // verdict — the tools that share it are named on the line instead.
  const toolsByFile = new Map();
  for (const tool of manifest.aiTools) {
    // XSPEC-418 R3: check must inspect the actual target file (e.g. CLAUDE.local.md),
    // not the tool's hardcoded default.
    const file = resolveIntegrationTargetFile(tool, manifest);
    if (!file) continue;
    if (!toolsByFile.has(file)) toolsByFile.set(file, []);
    toolsByFile.get(file).push(tool);
  }

  for (const [toolFile, sharingTools] of toolsByFile) {
    const tool = sharingTools[0];
    const sharedSuffix = sharingTools.length > 1 ? ` (${sharingTools.join(', ')})` : '';
    const fullPath = join(projectPath, toolFile);

    // Check if file exists
    if (!existsSync(fullPath)) {
      console.log(chalk.red(`  ✗ ${toolFile}: ${msg.fileNotFound}`));
      hasIssues = true;
      continue;
    }

    checkedCount++;

    // Read file content
    let content;
    try {
      content = readFileSync(fullPath, 'utf-8');
    } catch {
      console.log(chalk.yellow(`  ⚠ ${toolFile}: ${msg.couldNotRead}`));
      continue;
    }

    // Check for standards index marker
    const format = getToolFormat(tool);
    let markedContent;
    try {
      ({ content: markedContent } = extractMarkedContent(content, format));
    } catch (error) {
      if (error instanceof AmbiguousMarkerError) {
        // XSPEC adopter-report Q5: report explicitly with line numbers
        // instead of guessing which marker pair is real, or silently
        // treating the file as if it had no UDS block at all.
        console.log(chalk.red(`  ✗ ${toolFile}: ${error.message}`));
        hasIssues = true;
        continue;
      }
      throw error;
    }
    const hasStandardsIndex = markedContent.length > 0 ||
      content.includes('Standards Index') ||
      content.includes('Standards Compliance');

    // Count referenced standards
    const referencedStandards = [];
    const missingStandards = [];

    for (const stdFile of standardsFiles) {
      // Check if standard is referenced in the file.
      // stdFile is a registry ID (e.g. "error-code-standards") after manifest
      // migration. For standards where the ID doesn't match the .ai.yaml basename
      // (e.g. ID "error-code-standards" → file "error-codes.ai.yaml"), we must
      // also check the actual filename so those aren't falsely reported as missing.
      const filenames = idToFilenames.get(stdFile) || [];
      const isReferenced = content.includes(stdFile) ||
        filenames.some(name => name !== stdFile && content.includes(name)) ||
        content.includes(`.standards/${stdFile}`) ||
        content.includes(`standards/${stdFile}`);

      if (isReferenced) {
        referencedStandards.push(stdFile);
      } else {
        // Track all installed standards from manifest
        missingStandards.push(stdFile);
      }
    }

    // Report status - use all installed standards as the total
    const totalTrackable = standardsFiles.length;

    // Index-mode blocks deliberately do NOT enumerate standards (XSPEC-358 R1);
    // grepping for each name reports a false failure and points at `uds update`,
    // which regenerates the identical block. Assert the declared count instead.
    const declaredCount = parseStandardsIndexCount(content);
    if (declaredCount !== null) {
      if (declaredCount === totalTrackable) {
        console.log(chalk.green(`  ✓ ${toolFile}${sharedSuffix}:`));
        console.log(chalk.gray(`    ${msg.standardsIndexPresent}`));
        console.log(chalk.gray(`    ${msg.standardsIndexCount
          ? msg.standardsIndexCount.replace('{count}', declaredCount)
          : `Index declares ${declaredCount} standards (matches manifest)`}`));
      } else {
        console.log(chalk.yellow(`  ⚠ ${toolFile}:`));
        console.log(chalk.yellow(`    ${msg.standardsIndexCountMismatch
          ? msg.standardsIndexCountMismatch.replace('{declared}', declaredCount).replace('{actual}', totalTrackable)
          : `Index declares ${declaredCount} standards but the manifest has ${totalTrackable}`}`));
        hasIssues = true;
      }
      continue;
    }

    if (hasStandardsIndex && missingStandards.length === 0) {
      console.log(chalk.green(`  ✓ ${toolFile}:`));
      console.log(chalk.gray(`    ${msg.standardsIndexPresent}`));
      console.log(chalk.gray(`    ${msg.standardsReferenced.replace('{count}', referencedStandards.length).replace('{total}', totalTrackable)}`));
    } else if (hasStandardsIndex) {
      console.log(chalk.yellow(`  ⚠ ${toolFile}:`));
      console.log(chalk.gray(`    ${msg.standardsIndexPresent}`));
      console.log(chalk.yellow(`    ${msg.standardsReferenced.replace('{count}', referencedStandards.length).replace('{total}', totalTrackable)}`));
      if (missingStandards.length > 0 && missingStandards.length <= 5) {
        console.log(chalk.yellow(`    ${msg.missingStandardsList.replace('{list}', missingStandards.join(', '))}`));
      } else if (missingStandards.length > 5) {
        console.log(chalk.yellow(`    ${msg.missingStandardsList.replace('{list}', missingStandards.slice(0, 5).join(', ') + '...')}`));
      }
      hasIssues = true;
    } else {
      // No standards index - using minimal mode
      console.log(chalk.gray(`  ℹ ${toolFile}:`));
      console.log(chalk.gray(`    ${msg.usingMinimalMode}`));
      const coreRules = content.includes('Anti-Hallucination') ||
        content.includes('Commit') ||
        content.includes('Code Review');
      if (coreRules) {
        console.log(chalk.gray(`    ${msg.coreRulesEmbedded}`));
      }
    }
  }

  if (checkedCount === 0) {
    console.log(chalk.gray(`  ${msg.noAiToolFiles}`));
  }

  if (hasIssues) {
    console.log();
    console.log(chalk.yellow(`  ${msg.toFixIntegration}`));
    console.log(chalk.gray(`    ${msg.runUpdateToSync}`));
    console.log(chalk.gray(`    ${msg.runConfigureTools}`));
  }

  console.log();
}

/**
 * Check universal AGENTS.md sync with installed standards
 * Verifies the standards listed in AGENTS.md match the manifest
 */
function checkAgentsMdSync(manifest, projectPath, msg) {
  // Skip if generateAgentsMd is not enabled
  if (!manifest.generateAgentsMd) {
    return;
  }

  // Skip if codex/opencode already handles AGENTS.md
  const hasAgentsMdTool = (manifest.aiTools || []).some(t => t === 'codex' || t === 'opencode');
  if (hasAgentsMdTool) {
    return;
  }

  const agentsMdPath = join(projectPath, 'AGENTS.md');

  console.log(chalk.cyan(msg.agentsMdSyncCheck || 'AGENTS.md Standards Sync'));

  if (!existsSync(agentsMdPath)) {
    console.log(chalk.red(`  ✗ AGENTS.md ${msg.missing || 'missing'}`));
    console.log(chalk.gray(`    ${msg.runUpdateToRestore || 'Run "uds update" to restore'}`));
    console.log();
    return;
  }

  const content = readFileSync(agentsMdPath, 'utf-8');
  // Resolved through the registry, not basename()d.
  //
  // This check reported "standards synced (7/7)" for a project with seventy
  // standards in its manifest. basename() leaves a registry ID unchanged, the
  // `.ai.yaml` filter below then drops every ID, and only the seven option
  // entries — which are stored as paths — survived to become the denominator.
  // Seven of seven were present, so it ticked, both before the AGENTS.md block
  // listed the other sixty-three and after, when seven of its paths pointed at
  // nothing. A drift check blind to ninety percent of the content.
  //
  // The AI-tool integration check ~170 lines above already builds this exact
  // mapping and its comment names the exact case (`error-code-standards` ->
  // `error-codes.ai.yaml`). The knowledge was in the file; it had not reached
  // its sibling.
  const installedStandards = (manifest.standards || [])
    .map(entry => resolveStandardFilename(entry, manifest.format || 'ai'))
    .filter(Boolean);

  // 🔴 The `.filter(Boolean)` above is also where a manifest entry the registry cannot resolve
  // disappears. The AI-tool integration check compares the index against the manifest's raw length,
  // so it warned "declares N, manifest has N+1"; this check compared against the filtered list, found
  // N == N, and ticked green for the same file in the same run. Two checks reading one manifest, and
  // only one of them noticed the entry. (reported as dev-platform #45, uds-check-ghost-standard)
  // Not a failure of the exit code: `uds update` does not prune these (standards removed upstream
  // stay in a manifest), so a non-zero exit would turn an adopter's CI red with no command that
  // clears it. The fix is that this check never says "synced" without naming what it skipped.
  const unresolvedEntries = (manifest.standards || [])
    .filter(entry => !resolveStandardFilename(entry, manifest.format || 'ai'));
  // dev-platform #302: of those, the ones UDS retired and `uds update` removes (a leftover installed file is the proof UDS
  // installed it) are said so; only the rest keep the "delete it by hand" advice, which is true for a misspelled id.
  const retiredEntries = new Set(retiredStandardEntries(manifest, projectPath));
  const retiredUnresolved = unresolvedEntries.filter(entry => retiredEntries.has(entry));
  const otherUnresolved = unresolvedEntries.filter(entry => !retiredEntries.has(entry));
  const listEntries = (entries) => (entries.length <= 10
    ? entries.join(', ')
    : `${entries.slice(0, 10).join(', ')}... (+${entries.length - 10})`);
  const printUnresolved = () => {
    if (retiredUnresolved.length > 0) {
      console.log(chalk.yellow(`    ${msg.agentsMdRetiredEntries
        .replace('{count}', retiredUnresolved.length).replace('{list}', listEntries(retiredUnresolved))}`));
      console.log(chalk.gray(`    ${msg.agentsMdRetiredFix}`));
    }
    if (otherUnresolved.length === 0) return;
    console.log(chalk.yellow(`    ${(msg.agentsMdUnresolvedEntries
      || 'Manifest entries that match no installed standard ({count}), not counted above: {list}')
      .replace('{count}', otherUnresolved.length).replace('{list}', listEntries(otherUnresolved))}`));
    console.log(chalk.gray(`    ${msg.agentsMdUnresolvedFix
      || 'They were removed upstream or misspelled. `uds update` does not prune them: delete them from the "standards" list in .standards/manifest.json.'}`));
  };

  // Same as the AI-tool integration check above: an index-mode block declares a
  // count instead of listing names, so the name grep below cannot apply to it.
  const declaredCount = parseStandardsIndexCount(content);
  if (declaredCount !== null) {
    const actual = installedStandards.length;
    if (declaredCount === actual) {
      // A tick only when nothing was skipped; otherwise the same facts under a warning mark.
      const mark = unresolvedEntries.length === 0 ? chalk.green('✓') : chalk.yellow('⚠');
      const paint = unresolvedEntries.length === 0 ? chalk.green : chalk.yellow;
      console.log(`  ${mark} ` + paint(`AGENTS.md ${unresolvedEntries.length === 0 ? msg.standardsSynced : msg.standardsSyncedSkipped} (${declaredCount})`));
    } else {
      console.log(chalk.yellow(`  ⚠ AGENTS.md ${msg.standardsOutOfSync || 'standards out of sync'} (${declaredCount} != ${actual})`));
      console.log(chalk.gray(`    ${msg.runUpdateToSync || 'Run "uds update" to sync'}`));
    }
    printUnresolved();
    const idxLineCount = content.split('\n').length;
    if (idxLineCount > 150) {
      console.log(chalk.yellow(`  ⚠ AGENTS.md ${msg.exceedsLineLimit || 'exceeds 150 line limit'} (${(msg.linesCount || '{count} lines').replace('{count}', idxLineCount)})`));
    }
    console.log();
    return;
  }

  // Check standards listed in AGENTS.md vs manifest
  const aiYamlStandards = installedStandards.filter(s => s.endsWith('.ai.yaml'));
  let listedCount = 0;
  let missingFromAgentsMd = [];

  for (const std of aiYamlStandards) {
    if (content.includes(std)) {
      listedCount++;
    } else {
      missingFromAgentsMd.push(std);
    }
  }

  if (aiYamlStandards.length === 0) { // wire:agents-md-nothing-to-compare
    console.log(chalk.gray(`  ○ AGENTS.md ${msg.standardsNothingToCompare}`));
  } else if (missingFromAgentsMd.length === 0) {
    const mark = unresolvedEntries.length === 0 ? chalk.green('✓') : chalk.yellow('⚠');
    const paint = unresolvedEntries.length === 0 ? chalk.green : chalk.yellow;
    console.log(`  ${mark} ` + paint(`AGENTS.md ${unresolvedEntries.length === 0 ? msg.standardsSynced : msg.standardsSyncedSkipped} (${listedCount}/${aiYamlStandards.length})`));
  } else {
    console.log(chalk.yellow(`  ⚠ AGENTS.md ${msg.standardsOutOfSync || 'standards out of sync'} (${listedCount}/${aiYamlStandards.length})`));
    if (missingFromAgentsMd.length <= 5) {
      console.log(chalk.gray(`    ${msg.missingInAgentsMd || 'Missing'}: ${missingFromAgentsMd.join(', ')}`));
    } else {
      console.log(chalk.gray(`    ${msg.missingInAgentsMd || 'Missing'}: ${missingFromAgentsMd.slice(0, 5).join(', ')}... (+${missingFromAgentsMd.length - 5})`));
    }
    console.log(chalk.gray(`    ${msg.runUpdateToSync || 'Run "uds update" to sync'}`));
  }
  printUnresolved();

  // Check line count
  const lineCount = content.split('\n').length;
  if (lineCount > 150) {
    console.log(chalk.yellow(`  ⚠ AGENTS.md ${msg.exceedsLineLimit || 'exceeds 150 line limit'} (${(msg.linesCount || '{count} lines').replace('{count}', lineCount)})`));
  }

  console.log();
}

/**
 * Check reference sync status between manifest standards and integration files
 */
function checkReferenceSync(manifest, projectPath, msg) {
  // Returns { broken }: how many paths an integration file points at that do not exist
  // (dangling .standards/ references plus broken path mentions). Decision 293 makes them fail `--ci`;
  // orphaned references (a file that exists but the manifest does not list) stay a warning.
  const none = { broken: 0 };
  // Skip if no integrations
  if (!manifest.integrations || manifest.integrations.length === 0) {
    return none;
  }

  // Pre-scan: collect results for files that have references
  const results = [];
  for (const integrationEntry of manifest.integrations) {
    const integrationPath = resolveIntegrationFile(integrationEntry) || integrationEntry;
    const fullPath = join(projectPath, integrationPath);

    if (!existsSync(fullPath)) continue;

    let content;
    try {
      content = readFileSync(fullPath, 'utf-8');
    } catch {
      continue;
    }

    const references = parseReferences(content);
    // Whole-file scan, separate from reference sync: the paths that matter here
    // are the ones outside the UDS block, which no generation ever revisits.
    const brokenMentions = findBrokenPathMentions(content, projectPath);
    if (references.length === 0 && brokenMentions.length === 0) continue;

    results.push({ integrationPath, references, brokenMentions });
  }

  // Skip entire section if no files have references
  if (results.length === 0) return none;

  console.log(chalk.cyan(msg.refSyncStatus));

  let hasIssues = false;
  let broken = 0;

  for (const { integrationPath, references, brokenMentions } of results) {
    // Paths mentioned anywhere in the file that resolve to nothing. Reported
    // first and separately from reference sync, because these are usually
    // outside the UDS markers — left by an older `uds init`, never revisited by
    // any regeneration, and followed by an AI tool that then finds nothing.
    if (brokenMentions?.length > 0) {
      hasIssues = true;
      broken += brokenMentions.length;
      console.log(chalk.red(`  ✗ ${integrationPath}:`));
      console.log(chalk.red(`    ${msg.brokenMentions || 'mentions paths that do not exist in this project:'}`));
      for (const path of brokenMentions) {
        console.log(chalk.red(`      - ${path}`));
      }
      console.log(chalk.gray(`    ${msg.brokenMentionsFix || 'These are usually outside the UDS block and must be corrected by hand; UDS does not rewrite text it did not write.'}`));
    }

    // Compare with manifest standards
    const { orphanedRefs, missingRefs, syncedRefs, danglingRefs } = compareStandardsWithReferences(
      manifest.standards,
      references,
      { projectPath, options: manifest.options }
    );

    // Report results
    // 🔴 A reference to a file that is not on disk is the one failure an AI tool
    // cannot work around: it follows the link and finds nothing. Reported before
    // the manifest-level findings because it needs no interpretation.
    if (danglingRefs.length > 0) {
      hasIssues = true;
      broken += danglingRefs.length;
      console.log(chalk.red(`  ✗ ${integrationPath}:`));
      console.log(chalk.red(`    ${msg.danglingRefs || 'references files that do not exist:'}`));
      for (const ref of danglingRefs) {
        console.log(chalk.red(`      - .standards/${ref}`));
      }
      console.log(chalk.gray(`    ${msg.danglingRefsFix || 'Run `uds update --integrations-only` to regenerate them.'}`));
    }

    if (orphanedRefs.length > 0) {
      hasIssues = true;
      console.log(chalk.yellow(`  ⚠ ${integrationPath}:`));
      console.log(chalk.yellow(`    ${msg.refsNotInManifest}`));
      for (const ref of orphanedRefs) {
        console.log(chalk.yellow(`      - ${ref}`));
      }
    }

    if (missingRefs.length > 0) {
      // This is informational, not an error
      console.log(chalk.gray(`  ℹ ${integrationPath}:`));
      console.log(chalk.gray(`    ${msg.standardsNotReferenced}`));
      for (const ref of missingRefs) {
        console.log(chalk.gray(`      - ${ref}`));
      }
    }

    if (orphanedRefs.length === 0 && missingRefs.length === 0 && danglingRefs.length === 0) {
      console.log(chalk.green(`  ✓ ${msg.refsInSync.replace('{path}', integrationPath).replace('{count}', syncedRefs.length)}`));
    }
  }

  if (hasIssues) {
    console.log();
    // `uds update --sync-refs` refuses to run without `integrationConfigs`, and a
    // project initialised non-interactively never had that key — so this hint
    // named a command that could not work (reproduced on a clean 6.9.0 project,
    // 2026-09-16). Name the one that regenerates from the manifest instead.
    const canSyncRefs = manifest.integrationConfigs && Object.keys(manifest.integrationConfigs).length > 0;
    console.log(chalk.yellow(`  ${canSyncRefs
      ? msg.runSyncRefs
      : (msg.runIntegrationsOnly || 'Run `uds update --integrations-only` to regenerate integration files.')}`));
  }

  console.log();
  return { broken };
}

/**
 * Check CLI version against npm registry and display update info
 * @param {string} bundledVersion - Version bundled with current CLI
 */
async function checkCliVersion(bundledVersion) {
  const msg = t().commands.check;
  const spinner = createSpinner({ text: msg.checkingCliUpdates, spinner: 'dots' }).start();

  try {
    const result = await checkForUpdates(bundledVersion, {
      checkBeta: bundledVersion.includes('-') // wire:check-beta-cli-checks-beta (was includeBeta, an option checkForUpdates never read)
    });
    spinner.stop();

    // Update cache for throttled checks in postAction hook
    if (!result.offline) {
      writeUpdateCache({
        lastChecked: new Date().toISOString(),
        latestVersion: result.latestStable || null,
        latestBeta: result.latestBeta || null
      });
    }

    if (result.offline) {
      console.log(chalk.gray(`  ${msg.couldNotCheckUpdates}`));
      console.log();
      return;
    }

    if (result.available) {
      // One line, apart from the standards/Skills lines: a newer CLI on npm is not "the standards are behind" (UDS #299).
      const newCliLine = msg.newCliAvailable.replace('{latest}', result.latestVersion).replace('{current}', result.currentVersion);
      console.log(chalk.cyan(newCliLine)); // wire:check-new-cli-line
      console.log(chalk.gray(`  ${msg.runNpmUpdate}`));
      console.log();
    }
  } catch {
    spinner.stop();
    // Silent failure - don't disrupt main functionality
  }
}

// ============================================================
// Enhanced Integrity Check Functions (v3.3.0+)
// ============================================================

/**
 * Warn when an installed Skills or Commands version is behind the latest
 * UDS release. This is deliberately modeled on the existing top-level
 * "Version: X → Y ⚠" row (see the `hasUpdate` check in the summary
 * dashboard below) rather than on `checkIntegrationBlocksIntegrity`
 * (XSPEC-418 R1): a version simply being behind the latest release is
 * ambient, expected state until the adopter chooses to update — not a
 * compliance defect the way a modified/missing/ambiguous UDS block is — so
 * it is reported but, unlike a block problem, does not fail `--ci`.
 *
 * Skills staleness is read per-installation from what is actually on disk
 * (`getInstalledSkillsInfoForAgent`), the same source `uds update --plan
 * --skills` uses, because different agents/levels can be out of sync
 * independently. Commands have no per-installation version on disk (only a
 * file count), so Commands staleness is read from the one version the
 * manifest itself records (`manifest.commands.version`).
 * // implements XSPEC adopter-report Q3
 *
 * @param {Object} manifest
 * @param {string} projectPath
 * @param {Object} msg - Localized messages (unused today; kept for symmetry
 *   with the other Enhanced Integrity Check functions, which all take one)
 * @param {string} latestVersion - The update target (updateTargetVersion): the same version the standards line is compared with
 */
function checkSkillsCommandsVersionStaleness(manifest, projectPath, msg, latestVersion) {
  const stale = [];
  // Newer than what this uds ships: not "stale", and `--apply` is not the answer (dev-platform #308) - the uds is the old one.
  const behind = [];

  const skillsInstallations = (manifest.skills?.installations || []).filter((i) => i.level !== 'marketplace');
  for (const inst of skillsInstallations) {
    const info = getInstalledSkillsInfoForAgent(inst.agent, inst.level, projectPath);
    const current = info?.version;
    if (current && isNewerThan(current, latestVersion)) {
      behind.push(`${getAgentDisplayName(inst.agent)} (${inst.level}): Skills v${current}`);
    } else if (current && current !== latestVersion) {
      stale.push(`${getAgentDisplayName(inst.agent)} (${inst.level}): Skills v${current} → v${latestVersion}`);
    }
  }

  if (manifest.commands?.installed && (manifest.commands?.installations || []).length > 0) {
    const current = manifest.commands.version;
    if (current && isNewerThan(current, latestVersion)) {
      behind.push(`Commands: v${current}`);
    } else if (current && current !== latestVersion) {
      stale.push(`Commands: v${current} → v${latestVersion}`);
    }
  }

  if (behind.length > 0) {
    const m = t().commands.common;
    for (const line of behind) {
      console.log(chalk.yellow(`  ⚠ ${line} ${m.newerThanThisUds.replace('{cli}', latestVersion)}`));
    }
    console.log(chalk.gray(`    ${m.upgradeUdsHint}`));
    console.log();
  }
  if (stale.length === 0) return;

  for (const line of stale) {
    console.log(chalk.yellow(`  ⚠ ${line}`));
  }
  console.log(chalk.gray('    Run `uds update --plan --skills` / `--commands` for details, then `--apply` to update.'));
  console.log();
}

/**
 * Check Skills files integrity against stored hashes
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @param {Object} msg - Localized messages
 * @returns {Object} Status { unchanged: [], modified: [], missing: [] }
 */
function checkSkillsIntegrity(manifest, projectPath, msg, ignoredRecords = 0) {
  const skillHashes = manifest.skillHashes;

  // Skip if no skill hashes tracked
  if (!skillHashes || Object.keys(skillHashes).length === 0) {
    return { unchanged: [], modified: [], missing: [], tracked: false };
  }

  console.log(chalk.cyan(msg.skillsIntegrityCheck || 'Skills File Integrity'));
  if (ignoredRecords > 0) {
    console.log(chalk.gray((msg.skillsStaleRecordsIgnored || '  {count} skill record(s) ignored: they describe files UDS did not install.')
      .replace('{count}', ignoredRecords)));
  }

  const status = { unchanged: [], modified: [], missing: [], tracked: true };

  for (const [hashKey, hashInfo] of Object.entries(skillHashes)) {
    // Parse key format: agent/level/skillName/filename
    const keyParts = hashKey.split('/');
    if (keyParts.length < 3) continue;

    const [agent, level] = keyParts;
    const relativePath = keyParts.slice(2).join('/');

    // Get actual file path
    const skillsDir = getSkillsDirForAgent(agent, level, projectPath);
    if (!skillsDir) {
      status.missing.push(hashKey);
      continue;
    }

    const fullPath = join(skillsDir, relativePath);

    if (!existsSync(fullPath)) {
      status.missing.push(hashKey);
      console.log(chalk.red(`  ✗ ${hashKey} (${msg.missing || 'missing'})`));
      continue;
    }

    // Compare hash
    const currentHash = computeFileHash(fullPath);
    if (!currentHash) {
      status.missing.push(hashKey);
      continue;
    }

    if (currentHash.hash === hashInfo.hash && currentHash.size === hashInfo.size) {
      status.unchanged.push(hashKey);
    } else {
      status.modified.push(hashKey);
      console.log(chalk.yellow(`  ⚠ ${hashKey} (${msg.modified || 'modified'})`));
    }
  }

  // Summary
  if (status.modified.length === 0 && status.missing.length === 0) {
    console.log(chalk.green(`  ✓ ${msg.allSkillsIntact || 'All skill files intact'} (${(msg.filesCount || '{count} files').replace('{count}', status.unchanged.length)})`));
  } else {
    console.log(chalk.gray(`  ${(msg.skillsIntegritySummary || '{unchanged} unchanged, {modified} modified, {missing} missing')
      .replace('{unchanged}', status.unchanged.length)
      .replace('{modified}', status.modified.length)
      .replace('{missing}', status.missing.length)}`));
  }

  console.log();
  return status;
}

/**
 * Check Commands files integrity against stored hashes
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @param {Object} msg - Localized messages
 * @returns {Object} Status { unchanged: [], modified: [], missing: [] }
 */
export function checkCommandsIntegrity(manifest, projectPath, msg, ignored = {}) {
  const commandHashes = manifest.commandHashes;

  // Skip if no command hashes tracked
  if (!commandHashes || Object.keys(commandHashes).length === 0) {
    return { unchanged: [], modified: [], missing: [], untracked: [], tracked: false };
  }

  console.log(chalk.cyan(msg.commandsIntegrityCheck || 'Commands File Integrity'));
  if (ignored.foreign > 0) {
    console.log(chalk.gray((msg.commandsStaleRecordsIgnored || '  {count} command record(s) ignored: they describe commands UDS does not ship.')
      .replace('{count}', ignored.foreign)));
  }
  if (ignored.elsewhere > 0) {
    console.log(chalk.gray((msg.commandsElsewhereIgnored || '  {count} command record(s) ignored: those commands are installed at user level, shared by every project.')
      .replace('{count}', ignored.elsewhere)));
  }

  const status = { unchanged: [], modified: [], missing: [], untracked: [], tracked: true };

  for (const [hashKey, hashInfo] of Object.entries(commandHashes)) {
    // Parse key format: agent/filename.md
    const keyParts = hashKey.split('/');
    if (keyParts.length < 2) continue;

    const agent = keyParts[0];
    const filename = keyParts.slice(1).join('/');

    // Get actual file path
    const commandsDir = getCommandsDirForAgent(agent, 'project', projectPath);
    if (!commandsDir) {
      status.missing.push(hashKey);
      continue;
    }

    const fullPath = join(commandsDir, filename);

    if (!existsSync(fullPath)) {
      status.missing.push(hashKey);
      console.log(chalk.red(`  ✗ ${hashKey} (${msg.missing || 'missing'})`));
      continue;
    }

    // Compare hash
    const currentHash = computeFileHash(fullPath);
    if (!currentHash) {
      status.missing.push(hashKey);
      continue;
    }

    if (currentHash.hash === hashInfo.hash && currentHash.size === hashInfo.size) {
      status.unchanged.push(hashKey);
    } else {
      status.modified.push(hashKey);
      console.log(chalk.yellow(`  ⚠ ${hashKey} (${msg.modified || 'modified'})`));
    }
  }

  // 🔴 The loop above measures only what the manifest happens to track. When a
  // partial apply dropped 48 of 51 entries (6.9.0, fixed in plan-executor.js),
  // this section printed "All command files intact (3 files)" while the adoption
  // summary printed "Commands: 51 installed" from a directory listing — two
  // numbers, two sources, never compared, so the gap read as a pass.
  const trackedKeys = new Set(Object.keys(commandHashes));
  const agentsToScan = new Set(Object.keys(commandHashes).map(k => k.split('/')[0]));
  for (const entry of manifest.commands?.installations || []) {
    const agentName = typeof entry === 'string' ? entry : entry?.agent;
    if (agentName) agentsToScan.add(agentName);
  }
  for (const agentName of agentsToScan) {
    // Reuse the installer's own listing so this file filter cannot drift from it.
    const info = getInstalledCommandsForAgent(agentName, 'project', projectPath);
    if (!info?.installed) continue;
    const ext = agentName === 'gemini-cli' ? '.toml' : '.md';
    for (const name of info.commands || []) {
      const key = `${agentName}/${name}${ext}`;
      if (trackedKeys.has(key)) continue;
      // `info.commands` comes from the folder's own `.manifest.json` when there is one, and that list can still
      // name a command whose file is gone. A file that is not there is not "an installed file nothing covers";
      // since decision 293 this list decides the exit code, so it must not name what is absent.
      const dir = getCommandsDirForAgent(agentName, 'project', projectPath);
      if (dir && !existsSync(join(dir, `${name}${ext}`))) continue;
      status.untracked.push(key);
    }
  }
  if (status.untracked.length > 0) {
    console.log(chalk.yellow(`  ⚠ ${(msg.commandsUntracked || '{count} installed command file(s) are covered by no hash — integrity is not checked for them')
      .replace('{count}', status.untracked.length)}`));
    for (const key of status.untracked.slice(0, 5)) {
      console.log(chalk.yellow(`      - ${key}`));
    }
    if (status.untracked.length > 5) {
      console.log(chalk.yellow(`      … +${status.untracked.length - 5}`));
    }
    console.log(chalk.gray(`  ${msg.commandsUntrackedFix || 'Run `uds update --commands` to record them again.'}`));
  }


  // Summary
  if (status.modified.length === 0 && status.missing.length === 0 && status.untracked.length === 0) {
    console.log(chalk.green(`  ✓ ${msg.allCommandsIntact || 'All command files intact'} (${(msg.filesCount || '{count} files').replace('{count}', status.unchanged.length)})`));
  } else {
    console.log(chalk.gray(`  ${(msg.commandsIntegritySummary || '{unchanged} unchanged, {modified} modified, {missing} missing')
      .replace('{unchanged}', status.unchanged.length)
      .replace('{modified}', status.modified.length)
      .replace('{missing}', status.missing.length)}`));
  }

  console.log();
  return status;
}

/**
 * Check Integration files' UDS block integrity against stored hashes
 * Only checks the UDS marker block content, not user customizations outside the block
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @param {Object} msg - Localized messages
 * @returns {Object} Status { unchanged: [], modified: [], missing: [], noMarkers: [], ambiguous: [] }
 */
function checkIntegrationBlocksIntegrity(manifest, projectPath, msg) {
  const blockHashes = manifest.integrationBlockHashes;

  // Skip if no block hashes tracked
  if (!blockHashes || Object.keys(blockHashes).length === 0) {
    return { unchanged: [], modified: [], missing: [], noMarkers: [], ambiguous: [], tracked: false };
  }

  console.log(chalk.cyan(msg.integrationBlocksCheck || 'Integration UDS Block Integrity'));

  const status = { unchanged: [], modified: [], missing: [], noMarkers: [], ambiguous: [], tracked: true };

  for (const [filePath, hashInfo] of Object.entries(blockHashes)) {
    const fullPath = join(projectPath, filePath);

    if (!existsSync(fullPath)) {
      status.missing.push(filePath);
      console.log(chalk.red(`  ✗ ${filePath} (${msg.missing || 'missing'})`));
      continue;
    }

    // Compare block hash
    // XSPEC adopter-report Q5: a file with two real START or END marker
    // lines is not "modified" and not "no markers" — it is ambiguous, and
    // the whole point of this fix is to report that explicitly (with line
    // numbers) instead of silently picking one and guessing.
    let blockStatus;
    try {
      blockStatus = compareIntegrationBlockHash(fullPath, hashInfo);
    } catch (error) {
      if (error instanceof AmbiguousMarkerError) {
        status.ambiguous.push(filePath);
        console.log(chalk.red(`  ✗ ${filePath}: ${error.message}`));
        continue;
      }
      throw error;
    }

    switch (blockStatus) {
      case 'unchanged':
        status.unchanged.push(filePath);
        break;
      case 'modified':
        status.modified.push(filePath);
        console.log(chalk.yellow(`  ⚠ ${filePath} (${msg.udsBlockModified || 'UDS block modified'})`));
        break;
      case 'no_markers':
        status.noMarkers.push(filePath);
        console.log(chalk.red(`  ✗ ${filePath} (${msg.udsMarkersRemoved || 'UDS markers removed'})`));
        break;
      case 'missing':
        status.missing.push(filePath);
        console.log(chalk.red(`  ✗ ${filePath} (${msg.missing || 'missing'})`));
        break;
    }
  }

  // Summary
  if (status.modified.length === 0 && status.missing.length === 0 && status.noMarkers.length === 0 && status.ambiguous.length === 0) {
    console.log(chalk.green(`  ✓ ${msg.allBlocksIntact || 'All UDS blocks intact'} (${(msg.filesCount || '{count} files').replace('{count}', status.unchanged.length)})`));
    console.log(chalk.gray(`    ${msg.userContentPreserved || 'User customizations outside UDS blocks are preserved'}`));
  } else {
    console.log(chalk.gray(`  ${(msg.blocksIntegritySummary || '{unchanged} intact, {modified} modified, {missing} missing')
      .replace('{unchanged}', status.unchanged.length)
      .replace('{modified}', status.modified.length)
      .replace('{missing}', status.missing.length + status.noMarkers.length + status.ambiguous.length)}`));

    if (status.modified.length > 0 || status.noMarkers.length > 0) {
      // XSPEC-418 R6 gap 1: `uds check --restore` now regenerates just the
      // UDS block for these files too (it used to do nothing for them — see
      // the --restore handler above), so it is named alongside `uds update
      // --integrations-only` rather than as a second-choice remedy.
      console.log(chalk.yellow(`    ${msg.runUpdateIntegrations || 'Run "uds check --restore" or "uds update --integrations-only" to restore UDS content'}`));
    }
  }

  console.log();
  return status;
}

// ============================================================
// Summary Mode (--summary)
// ============================================================

/**
 * Display compact status summary for use by other commands
 * @param {string} projectPath - Project root path
 * @param {Object} options - Command options
 */
async function displaySummary(projectPath, _options = {}) {
  const msg = t().commands.check;
  const common = t().commands.common;
  const summaryMsg = msg.summary_mode || {};

  console.log();
  console.log(chalk.bold(summaryMsg.title || 'UDS Status Summary'));
  console.log(chalk.gray('─'.repeat(50)));

  // Check if initialized
  if (!isInitialized(projectPath)) {
    console.log(chalk.red(`  ${summaryMsg.notInitialized || 'Not initialized'}`));
    console.log(chalk.gray(`  ${common.runInit}`));
    console.log(chalk.gray('─'.repeat(50)));
    console.log();
    return;
  }

  // Read manifest
  const manifest = readManifest(projectPath);
  if (!manifest) {
    console.log(chalk.red(`  ${summaryMsg.manifestError || 'Manifest error'}`));
    console.log(chalk.gray('─'.repeat(50)));
    console.log();
    return;
  }

  const repoInfo = getRepositoryInfo();

  // === Row 1: Version ===
  const currentVersion = manifest.upstream.version;
  const latestVersion = repoInfo.standards.version;
  const hasUpdate = currentVersion !== latestVersion;

  if (isNewerThan(currentVersion, latestVersion)) {
    // The project is newer than this uds: an arrow to the older version reads as an update to apply (#308).
    console.log(chalk.yellow(`  ${summaryMsg.version || 'Version'}: ${currentVersion} ⚠ ${t().commands.common.newerThanThisUds.replace('{cli}', latestVersion)}`));
  } else if (hasUpdate) {
    console.log(chalk.yellow(`  ${summaryMsg.version || 'Version'}: ${currentVersion} → ${latestVersion} ⚠`));
  } else {
    console.log(chalk.green(`  ${summaryMsg.version || 'Version'}: ${currentVersion} ✓`));
  }

  // === Row 2: Files Status ===
  const fileStatus = getFileStatusCounts(manifest, projectPath);
  const filesOk = fileStatus.modified === 0 && fileStatus.missing === 0;
  const filesDisplay = filesOk
    ? chalk.green(`${fileStatus.unchanged} ✓`)
    : `${chalk.green(fileStatus.unchanged + ' ✓')} ${chalk.yellow('| ' + fileStatus.modified + ' modified')} ${chalk.red('| ' + fileStatus.missing + ' missing')}`;
  console.log(`  ${summaryMsg.files || 'Files'}: ${filesDisplay}`);

  // === Row 3: Skills Status ===
  const aiTools = manifest.aiTools || [];
  if (aiTools.length > 0) {
    const skillsStatus = getSkillsStatusSummary(manifest, projectPath);
    console.log(`  ${summaryMsg.skills || 'Skills'}: ${skillsStatus}`);
  }

  // === Row 5: Commands Status (if applicable) ===
  const commandsStatus = getCommandsStatusSummary(manifest, projectPath);
  if (commandsStatus) {
    console.log(`  ${summaryMsg.commands || 'Commands'}: ${commandsStatus}`);
  }

  // === Row 6: Workflow Status ===
  const workflowStatus = getWorkflowStatusSummary(projectPath);
  if (workflowStatus) {
    console.log(`  ${summaryMsg.workflow || 'Workflow'}: ${workflowStatus}`);
  }

  console.log(chalk.gray('─'.repeat(50)));
  console.log();
}

/**
 * Get file status counts without logging
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @returns {{unchanged: number, modified: number, missing: number}}
 */
function getFileStatusCounts(manifest, projectPath) {
  const counts = { unchanged: 0, modified: 0, missing: 0 };

  if (hasFileHashes(manifest)) {
    for (const [relativePath, hashInfo] of Object.entries(manifest.fileHashes)) {
      const fullPath = join(projectPath, relativePath);
      const status = compareFileHash(fullPath, hashInfo);

      switch (status) {
        case 'unchanged':
          counts.unchanged++;
          break;
        case 'modified':
          counts.modified++;
          break;
        case 'missing':
          counts.missing++;
          break;
      }
    }
  } else {
    // Legacy manifest - existence check only
    const allFiles = [
      ...manifest.standards.map(s => `.standards/${basename(s)}`),
      ...manifest.extensions.filter(e => typeof e === 'string').map(e => `.standards/${basename(e)}`),
      ...manifest.integrations.map(i => resolveIntegrationFile(i) || i)
    ];
    for (const relativePath of allFiles) {
      const fullPath = join(projectPath, relativePath);
      if (existsSync(fullPath)) {
        counts.unchanged++;
      } else {
        counts.missing++;
      }
    }
  }

  return counts;
}

/**
 * Get skills status summary string
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @returns {string} Formatted skills status
 */
function getSkillsStatusSummary(manifest, projectPath) {
  const aiTools = manifest.aiTools || [];
  const parts = [];

  // Check for Marketplace installation (Claude Code specific)
  // Dynamically detect marketplace installation regardless of manifest
  const marketplaceInfo = getMarketplaceSkillsInfo();
  const hasMarketplaceSkills = marketplaceInfo?.installed;

  const location = manifest.skills?.location || '';
  const isMarketplaceInManifest = location === 'marketplace' ||
    location.includes('plugins/cache') ||
    location.includes('plugins\\cache');

  for (const tool of aiTools) {
    const config = getAgentConfig(tool);
    if (!config || !config.supportsSkills) continue;

    const displayName = getAgentDisplayName(tool);
    const usingMarketplace = (hasMarketplaceSkills || isMarketplaceInManifest) && tool === 'claude-code';

    if (usingMarketplace) {
      parts.push(chalk.green(`${displayName} ✓`));
      continue;
    }

    const projectSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'project', projectPath);
    const userSkillsInfo = getInstalledSkillsInfoForAgent(tool, 'user', projectPath);

    if (projectSkillsInfo?.installed || userSkillsInfo?.installed) {
      parts.push(chalk.green(`${displayName} ✓`));
    } else {
      parts.push(chalk.gray(`${displayName} ○`));
    }
  }

  return parts.join(' | ') || chalk.gray('None configured');
}

/**
 * Get commands status summary string
 * @param {Object} manifest - Manifest object
 * @param {string} projectPath - Project root path
 * @returns {string|null} Formatted commands status or null if no tools support commands
 */
function getCommandsStatusSummary(manifest, projectPath) {
  const aiTools = manifest.aiTools || [];
  const parts = [];

  for (const tool of aiTools) {
    const config = getAgentConfig(tool);
    if (!config || !config.commands) continue;

    const displayName = getAgentDisplayName(tool);
    // Check both project and user levels
    const projectCmdInfo = getInstalledCommandsForAgent(tool, 'project', projectPath);
    const userCmdInfo = getInstalledCommandsForAgent(tool, 'user');
    const commandsInfo = projectCmdInfo || userCmdInfo;

    if (commandsInfo?.installed) {
      parts.push(chalk.green(`${displayName} ✓`));
    } else {
      parts.push(chalk.gray(`${displayName} ○`));
    }
  }

  return parts.length > 0 ? parts.join(' | ') : null;
}

/**
 * Get workflow status summary string (for --summary mode)
 * @param {string} projectPath - Project root path
 * @returns {string|null} Formatted workflow status or null if no active workflows
 */
function getWorkflowStatusSummary(projectPath) {
  try {
    const gate = new WorkflowGate(projectPath);
    const active = gate.listActiveWorkflows();

    if (active.length === 0) {
      return chalk.green('No active workflows ✓');
    }

    const parts = active.map(wf => {
      const progress = wf.progress
        ? `${wf.progress.percentage}%`
        : '';
      return chalk.yellow(`${wf.workflowName}:${wf.currentStep || '?'} ${progress}`);
    });

    return parts.join(' | ') + chalk.yellow(` (${active.length} active)`);
  } catch {
    return null;
  }
}

/**
 * Display workflow status in full check mode
 * @param {string} projectPath - Project root path
 */
function displayWorkflowStatus(projectPath) {
  try {
    const gate = new WorkflowGate(projectPath);
    const active = gate.listActiveWorkflows();

    if (active.length === 0) return;

    console.log(chalk.cyan('Workflow Status | 工作流程狀態'));
    console.log();

    for (const wf of active) {
      const progress = wf.progress
        ? `${wf.progress.completed}/${wf.progress.total} (${wf.progress.percentage}%)`
        : 'unknown';
      const statusColor = wf.status === 'paused' ? chalk.yellow : chalk.blue;

      console.log(`  ${statusColor('●')} ${chalk.bold(wf.workflowName)} — ${wf.status}`);
      console.log(chalk.gray(`    Step: ${wf.currentStep || 'N/A'} | Progress: ${progress}`));

      // Staleness warning
      if (wf.updatedAt) {
        const updatedDate = new Date(wf.updatedAt);
        const daysSince = Math.floor((Date.now() - updatedDate.getTime()) / (1000 * 60 * 60 * 24));
        if (daysSince > 7) {
          console.log(chalk.yellow(`    ⚠ Stale: last updated ${daysSince} days ago`));
        } else {
          console.log(chalk.gray(`    Updated: ${wf.updatedAt}`));
        }
      }
    }

    console.log();
  } catch {
    // Silently skip if workflow gate not available
  }
}

// ============================================================
// i18n Lint (XSPEC-239 — P1-CLI-5)
// ============================================================

/**
 * Run i18n lint across canonical + locale variants and print findings.
 * Exits 1 if any error-level findings are detected.
 *
 * @param {string} projectPath
 * @param {object} options - CLI options (currently honors options.json)
 */
async function runI18nLint(projectPath, options = {}) {
  const findings = lintI18nAll({ projectPath });
  const { errors, warnings, infos } = partitionI18nFindings(findings);

  if (options.json) {
    console.log(JSON.stringify({
      summary: {
        errors: errors.length,
        warnings: warnings.length,
        infos: infos.length,
      },
      findings,
    }, null, 2));
    if (errors.length > 0) process.exitCode = 1;
    return;
  }

  console.log();
  console.log(chalk.bold('UDS i18n Lint (XSPEC-239)'));
  console.log(chalk.gray('─'.repeat(50)));
  console.log();

  if (findings.length === 0) {
    console.log(chalk.green('  ✓ No i18n violations found.'));
    console.log();
    return;
  }

  // Display errors first
  for (const f of errors) {
    console.log(chalk.red(`  ✗ [${f.rule}]`));
    console.log(chalk.red(`    ${f.file}:${f.line}`));
    console.log(chalk.gray(`    ${f.message}`));
    console.log();
  }
  for (const f of warnings) {
    console.log(chalk.yellow(`  ⚠ [${f.rule}]`));
    console.log(chalk.yellow(`    ${f.file}:${f.line}`));
    console.log(chalk.gray(`    ${f.message}`));
    console.log();
  }

  // Info findings are collapsed to a summary line to avoid flooding output
  // (e.g. many locale files still lack source_hash). They never fail the gate.
  if (infos.length > 0) {
    console.log(chalk.cyan(`  ℹ ${infos.length} locale file(s) lack source_hash — silent content drift cannot be detected for them.`));
    console.log(chalk.gray('    Stamp source_hash (sha256[:12] of canonical) when a locale is verified in sync to enable detection.'));
    console.log();
  }

  console.log(chalk.gray('─'.repeat(50)));
  console.log(`  ${chalk.red('Errors:')} ${errors.length}    ${chalk.yellow('Warnings:')} ${warnings.length}    ${chalk.cyan('Info:')} ${infos.length}`);
  console.log();

  if (errors.length > 0) {
    process.exitCode = 1;
  }
}
