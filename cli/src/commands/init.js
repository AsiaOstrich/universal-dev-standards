import chalk from 'chalk';
import { printEndingHints } from '../utils/ending-table.js';
import { checkbox } from '@inquirer/prompts';
import { parseSkippedLayers, planLayerTwo, printLayerPlan, installLayerTwo } from '../utils/layer-install.js';
import { recordLayerChoices } from '../utils/layer-choice.js';
import { recordRuleChoice } from '../utils/rule-enforcement.js';
import { createSpinner } from '../utils/spinner.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from 'fs';
import { join } from 'path';
import {
  manifestExists as isInitialized,
  normalizeContentMode,
  SUPPORTED_CONTENT_MODES
} from '../core/manifest.js';
import { t } from '../i18n/messages.js';
import { resolveLanguage } from '../i18n/resolve-language.js';
import { getAllStandards } from '../utils/registry.js';
import { detectAll } from '../utils/detector.js';
import { promptConfirm } from '../prompts/init.js';
import { promptDecisionLevel } from '../prompts/decision-records.js';
import { decideDecisionLevel } from '../utils/decision-records-choice.js';
import { promptCapabilityTier } from '../prompts/capability-tier.js';
import { resolveCapabilityTier } from '../utils/capability-tier-source.js';
import { describeTierSource, describeTierNotes } from '../utils/capability-tier-plan.js';
import { runInitFlow } from '../flows/init-flow.js';
import { installStandards } from '../installers/standards-installer.js';
import { installIntegrations, generateUniversalAgentsMd } from '../installers/integration-installer.js';
import { installSkills, installCommands } from '../installers/skills-installer.js';
import { printSkillNameCollisionWarning } from '../utils/skill-name-collision.js';
import { printSkillListingNotice } from '../utils/skill-listing.js';
import { printDoubleInstallWarning } from '../utils/skills-install-paths.js';
import { writeFinalManifest } from '../installers/manifest-installer.js';
import {
  getInstalledSkillsInfo,
  getProjectInstalledSkillsInfo,
  getMarketplaceSkillsInfo,
  getAgentConfig,
  getAgentDisplayName
} from '../utils/github.js';
import { hasSkillsLevel } from '../config/ai-agent-paths.js';
import { displayLanguageToLocale, normalizeRequestedLocale } from '../utils/locale.js';
import localeUtils from '../utils/locale.js';
const LOCALE_MAP_FOR_INIT = localeUtils.LOCALE_MAP;
import { generateReleaseConfig, RELEASE_MODE_LABELS } from '../utils/release-config.js';
import { guardAgainstSelfAdoption } from '../utils/detect-self-adoption.js';
import { readInstallYaml } from '../utils/config-manager.js';
import { resolveIntegrationTargetFile } from '../utils/integration-generator.js';
import { withFileTransaction } from '../utils/transaction.js';
import { newRecorder, mkdirTracked, recordFile, persistRecorder, RECORD_KINDS } from '../core/install-records.js';
import { wireGitHooksPath, getLocalHooksPathConfig, stripLegacyHuskyShLine, ensureShebang, hookRunsUdsCheck, buildPreCommitBlock, buildNativePreCommitHook } from '../utils/git-hooks.js';
import { migrateLegacyHuskyHook } from '../utils/legacy-hook-migration.js';
import { ensureCommitMsgHook, recordGitHooksChoice, reportCommitMsgHook } from '../utils/commit-msg-hook.js';
import { turnOffPreCommit, reportPreCommitOff } from '../utils/pre-commit-choice.js';
import { insideGitWorkTree, leaveTrackedFilesAlone, trackPersonalInstall } from '../utils/personal-install.js';
import { installGateScripts } from '../utils/gate-scripts.js';
import { formatGroupedErrors } from '../utils/group-errors.js';

/**
 * The values `--output-lang` accepts: the ids of the commit-message option files this UDS ships (the registry lists
 * them under the commit-message standard's `output_language` options), so a new option file is accepted without
 * a second list to keep in step.
 * @returns {string[]}
 */
export function supportedOutputLanguages() {
  const commitMessage = getAllStandards().find((s) => s.id === 'commit-message');
  return (commitMessage?.options?.output_language?.choices || []).map((c) => c.id);
}

/**
 * XSPEC-500 R3: decide the capability tier the skills are composed for, before anything is written.
 *
 * Order: `--capability-tier`, `.uds/install.yaml` `capability_tier:`, a calibration label, then the question (an
 * interactive run) or `standard` with a line saying so (`-y`). A model that a tool's settings name is shown as
 * context for the question and never becomes the answer.
 *
 * Only runs when this init installs skills into folders; otherwise no skill text is composed here.
 *
 * @param {Object} config - installation config; `config.skillsConfig.capabilityTier` is set on success
 * @param {Object} options - command options
 * @param {string} projectPath
 * @returns {Promise<boolean>} false when the run must stop (an unknown tier was asked for)
 */
export async function decideCapabilityTier(config, options, projectPath) {
  const skills = config.skillsConfig;
  const installsSkills = Boolean(skills?.installed && skills.needsInstall && skills.location !== 'marketplace');
  if (!installsSkills) return true;
  const msg = t().commands.capabilityTier;

  const resolved = resolveCapabilityTier({ flag: options.capabilityTier, projectPath });
  if (resolved.error) {
    console.log(chalk.red(msg.invalidTier
      .replace('{value}', resolved.error.value)
      .replace('{source}', describeTierSource(resolved.error.source))));
    process.exitCode = 1;
    return false;
  }
  for (const line of describeTierNotes(resolved.notes)) console.log(chalk.yellow(`  ${line}`));

  let tier = resolved.tier;
  let source = resolved.source;
  if (!tier) {
    if (options.yes) {
      tier = 'standard';
      source = 'default';
      console.log(chalk.gray(`  ${msg.initNonInteractive}`));
    } else {
      for (const m of resolved.models) {
        console.log(chalk.gray(`  ${msg.modelDetected.replace('{tool}', m.tool).replace('{model}', m.model)}`));
      }
      tier = await promptCapabilityTier();
      source = 'asked';
    }
  } else {
    console.log(chalk.gray(`  ${msg.initChosen.replace('{tier}', tier).replace('{source}', describeTierSource(source))}`));
  }

  skills.capabilityTier = tier;
  // A default nobody chose is not recorded, so a project initialised with `-y` has the manifest it always had.
  if (source !== 'default') skills.capabilityTierSource = source;
  console.log();
  return true;
}

/**
 * Init command - initialize standards in current project
 * @param {Object} options - Command options
 */
export async function initCommand(options) {
  const projectPath = process.cwd();
  let msg = t().commands.init;
  let common = t().commands.common;

  // Refuse to run inside the UDS source repo itself.
  // See DEC-044 / XSPEC-071 — UDS source repo already ships its standards;
  // running `uds init` here is nonsensical. `--force` bypasses.
  guardAgainstSelfAdoption('init', options, projectPath);

  // XSPEC-482 R13: `--output-lang` takes the ids of the commit-message option files UDS ships. Anything else
  // (`simplified-chinese`, `klingon`) used to be recorded in the manifest as if it were a choice while no option
  // file was installed for it. Say which values exist, before anything is written.
  if (options.outputLang !== undefined) {
    const valid = supportedOutputLanguages();
    if (!valid.includes(options.outputLang)) { // wire:init-validates-output-lang
      console.error(chalk.red(`Unsupported --output-lang "${options.outputLang}". Supported: ${valid.join(', ')}.`));
      process.exit(1);
      return;
    }
  }

  const noLayers = parseSkippedLayers(options.layer);
  if (noLayers === null) {
    console.error(chalk.red(t().commands.layerInstall.badLayer));
    process.exitCode = 1;
    return;
  }

  console.log();
  console.log(chalk.bold(msg.title));
  console.log(chalk.gray('─'.repeat(50)));

  // STEP 1: Check if already initialized
  if (isInitialized(projectPath)) {
    console.log(chalk.yellow(msg.alreadyInitialized));
    console.log(chalk.gray(`  ${msg.useUpdateOrDelete}`));
    // `init` cannot run twice, so `--with-hooks` has no effect here; say where the door is.
    if (options.withHooks) console.log(chalk.yellow(`  ${msg.useUpdateWithHooks}`));
    return;
  }

  if (options.personal) {
    const refusal = !insideGitWorkTree(projectPath) ? t().commands.personal.needsGit
      : (options.claudeTarget === 'project' || options.contentLayout === 'layered') ? t().commands.personal.conflict : null;
    if (refusal) {
      console.error(chalk.red(`  ${refusal}`));
      process.exitCode = 1;
      return;
    }
    // Claude Code's own personal file, and no git hook: commits here follow the team's rules, not UDS's.
    options = { ...options, claudeTarget: 'local', gitHooks: false }; // wire:init-personal-options
  }

  // STEP 2: Detect project characteristics
  const spinner = createSpinner(msg.detectingProject).start();
  const detected = detectAll(projectPath);
  spinner.succeed(msg.analysisComplete);

  // Show detected info
  const detectedLangs = Object.entries(detected.languages).filter(([, v]) => v).map(([k]) => k);
  const detectedFrameworks = Object.entries(detected.frameworks).filter(([, v]) => v).map(([k]) => k);
  const detectedTools = Object.entries(detected.aiTools).filter(([, v]) => v).map(([k]) => k);

  if (detectedLangs.length > 0) console.log(chalk.gray(`  ${msg.languages}: ${detectedLangs.join(', ')}`));
  if (detectedFrameworks.length > 0) console.log(chalk.gray(`  ${msg.frameworks}: ${detectedFrameworks.join(', ')}`));
  if (detectedTools.length > 0) console.log(chalk.gray(`  ${msg.aiTools}: ${detectedTools.join(', ')}`));
  console.log();

  // Configuration object
  let config;

  if (!options.yes) {
    // Interactive Mode
    config = await runInitFlow(options, detected, projectPath);
    if (!config) return; // Flow cancelled or exited
    // Re-fetch translations after language selection in flow
    msg = t().commands.init;
    common = t().commands.common;
  } else {
    // Non-interactive Mode (Defaults/Flags)
    config = buildNonInteractiveConfig(options, detected, projectPath);
  }

  // XSPEC-500 R3: which capability tier the skills are composed for. Decided here, before the summary and before
  // anything is written, so an unknown tier stops the run with nothing to roll back.
  if (!(await decideCapabilityTier(config, options, projectPath))) return; // wire:init-decides-tier

  config.decisionRecords = await decideDecisionLevel(projectPath, null, { yes: !!options.yes, ask: promptDecisionLevel }); // wire:init-decides-decision-level

  // What the project looks like decides whether release-readiness-gate is installed (XSPEC-498 R7). Passed to the
  // installer through the config, so both the interactive and the non-interactive path carry it. Said on screen
  // either way: a standard that is not installed has to tell the adopter how to get it.
  config.userFlow = detected.userFlow; // wire:init-passes-detected-user-flow
  // `--no-agents-md`: the root AGENTS.md is neither created nor rewritten, by init or by any later command.
  config.agentsMdOff = options.agentsMd === false;
  if (options.personal) {
    config.personal = true;
    const left = leaveTrackedFilesAlone(projectPath, config); // wire:init-personal-leaves-tracked-files
    if (left.length > 0) console.log(chalk.yellow(`  ${t().commands.personal.leftAlone.replace('{files}', left.join(', '))}`));
  }
  if (config.agentsMdOff && (config.aiTools || []).some((tool) => tool === 'codex' || tool === 'opencode')) {
    console.log(chalk.yellow(`  ${msg.agentsMdLeftAlone}`));
  }
  if (config.userFlow.hasUserFlow) {
    console.log(chalk.gray(`  ${msg.userFlowInstalled.replace('{signals}', config.userFlow.signals.join(', '))}`));
  } else {
    console.log(chalk.gray(`  ${msg.userFlowNotInstalled}`));
  }

  // Show Configuration Summary
  displaySummary(config, msg, common);

  // The layers of checks: say what will be written and added, before the last question. Skipped while tests run in-process,
  // for the reason given in setupHuskyHook: it adds a package to the folder the tests are started in.
  let layerPlan = null;
  let skippedLayers = noLayers;
  if (!options.personal && !process.env.VITEST) {
    layerPlan = planLayerTwo(projectPath);
    printLayerPlan(layerPlan, { skipped: skippedLayers });
    if (!options.yes && layerPlan.does && !skippedLayers.includes(2)) {
      const chosen = await checkbox({ // wire:init-asks-layers
        message: t().commands.layerInstall.question,
        choices: [{ name: t().commands.layerInstall.layerTwoName, value: 2, checked: true }]
      });
      if (!chosen.includes(2)) skippedLayers = [...skippedLayers, 2];
    }
  }

  // Whether a new rule in CLAUDE.md and the like has to say how it is enforced. Off unless somebody says yes; without the
  // pre-commit check there is nothing to stop a commit with, so it is not asked then.
  const wantsRuleCheck = !options.yes && options.gitHooks !== false && await promptConfirm(t().commands.ruleEnforcement.question, false); // wire:init-asks-rule-enforcement

  // Confirm Installation
  if (!options.yes) {
    const confirmed = await promptConfirm(msg.proceedInstall);
    if (!confirmed) {
      console.log(chalk.yellow(msg.installCancelled));
      return;
    }
  }

  if (options.personal) trackPersonalInstall(projectPath); // wire:init-personal-hides-files

  // ===== Execute Installation (transactional — T11 / XSPEC-292 §9.2) =====
  console.log();

  // Files/dirs `init` owns and must tear down if the install fails partway.
  // `.standards/` (and release-config.yaml beneath it) plus the per-tool
  // integration files at the project root. Skills/commands install into shared
  // agent dirs (e.g. ~/.claude/skills, .opencode/) that may already hold
  // unrelated content, so they are intentionally NOT tracked here — re-running
  // `uds init` re-installs them idempotently.
  const ownedPaths = [join(projectPath, '.standards')];
  for (const tool of (config.integrations || config.aiTools || [])) {
    // XSPEC-418 R2: honors --claude-target so a local-target install's owned
    // path is CLAUDE.local.md, not CLAUDE.md — rollback must tear down the
    // file actually written, not the tool's default.
    const file = resolveIntegrationTargetFile(tool, { integrationTargets: config.integrationTargets });
    if (file) ownedPaths.push(join(projectPath, file));
  }
  if (config.generateAgentsMd) ownedPaths.push(join(projectPath, 'AGENTS.md'));

  let combinedResults;
  // Captured inside apply() so the catch block can report which installers
  // failed even though the verification error itself is generic.
  let installErrors = [];
  try {
    const tx = await withFileTransaction(
      ownedPaths,
      {
        apply: async () => {
          // 1. Install Standards
          const standardsResults = await installStandards(config, projectPath);
          // Paths, not basenames. Everything downstream classifies an option
          // by an `/options/` segment, so reducing to basenames here is not a
          // simplification — it deletes the only signal that distinguishes the
          // two, and `contentLayout: flat` installs option files with no
          // directory to recover it from. The index block consequently said
          // "options 0" on every project for two releases, while the manifest
          // right beside it listed seven. `buildToolIntegrationConfig` (the
          // update path's equivalent) has carried a comment warning against
          // exactly this reduction the whole time; only this call site did it.
          config.installedStandards = standardsResults.standards;

          // 1.5. Generate release-config.yaml if non-default mode selected
          if (config.releaseMode && config.releaseMode !== 'ci-cd') {
            const releaseConfigData = generateReleaseConfig(config.releaseMode);
            const releaseConfigPath = join(projectPath, '.standards', 'release-config.yaml');
            // js-yaml 5 has no default export: use the namespace (XSPEC-482 R1).
            const yaml = await import('js-yaml'); // wire:init-release-config-yaml
            mkdirSync(join(projectPath, '.standards'), { recursive: true });
            writeFileSync(releaseConfigPath, yaml.dump(releaseConfigData), 'utf-8');
            console.log(chalk.green(`  ✓ release-config.yaml (${config.releaseMode})`));
          }

          // 2. Install Integrations
          const integrationResults = await installIntegrations(config, projectPath);

          // 2.5. Generate universal AGENTS.md if requested
          const agentsMdResult = await generateUniversalAgentsMd(config, integrationResults, projectPath);
          if (agentsMdResult.path) {
            integrationResults.integrations.push(agentsMdResult.path);
            if (agentsMdResult.blockHashInfo) {
              integrationResults.integrationBlockHashes[agentsMdResult.path] = {
                ...agentsMdResult.blockHashInfo,
                installedAt: new Date().toISOString()
              };
            }
          }

          // 3. Install Skills & Commands
          const skillsResults = {
            skills: [],
            commands: [],
            errors: [],
            skillHashes: {},
            commandHashes: {}
          };
          // A detected tool that can take skills and has no verified path gets
          // nothing — and must be told so. Silence was the actual defect measured
          // on 2026-09-08: `--mode skills` installed nothing, printed no skills
          // line, and exited 0. An adopter cannot know to go looking.
          for (const tool of config.skillsConfig.skillsPathUnknownTools || []) {
            console.log(chalk.yellow(
              `⚠ ${getAgentDisplayName(tool) || tool}: ` +
              `${msg.skillsPathUnknown || 'no verified skills path — nothing was installed for this tool'}`
            ));
          }
          for (const tool of config.skillsConfig.skillsNoUserPathTools || []) {
            console.log(chalk.yellow(
              `⚠ ${getAgentDisplayName(tool) || tool}: ` +
              `${msg.skillsNoUserPath || 'has no user-level skills folder (only the project one) — nothing was installed for it at the user level; run again with --skills-location project to install it into this project'}`
            ));
          }
          await installSkills(config.skillsConfig, projectPath, msg, skillsResults);
          await installCommands(config.skillsConfig, projectPath, msg, skillsResults);

          // A tool may need something from the adopter before it will read what
          // we just wrote. Driven by an `installNote` on the path table, so a new
          // precondition is a field and not a branch here.
          for (const { agent } of config.skillsConfig.skillsInstallations || []) {
            const note = getAgentConfig(agent)?.installNote;
            if (note) {
              console.log(chalk.yellow(`  ⚠ ${getAgentDisplayName(agent) || agent}: ${note}`));
            }
          }

          // Combine results
          installErrors = [
            ...standardsResults.errors,
            ...integrationResults.errors,
            ...skillsResults.errors
          ];
          return {
            standards: standardsResults.standards,
            extensions: standardsResults.extensions,
            integrations: integrationResults.integrations,
            skills: skillsResults.skills,
            commands: skillsResults.commands,
            errors: installErrors,
            fileHashes: standardsResults.fileHashes,
            skillHashes: skillsResults.skillHashes,
            commandHashes: skillsResults.commandHashes,
            integrationBlockHashes: integrationResults.integrationBlockHashes,
            manifestIntegrationConfigs: integrationResults.manifestIntegrationConfigs,
            createdIntegrationFiles: [
              ...(integrationResults.createdFiles ?? []),
              ...(agentsMdResult.created ? [agentsMdResult.path] : [])
            ]
          };
        },
        // A half-installed project must never be committed: if any installer
        // reported an error, fail verification → roll back → no manifest written.
        verify: (results) => results.errors.length === 0
      },
      { label: 'uds init' }
    );
    combinedResults = tx.result;
  } catch (err) {
    console.log();
    console.log(chalk.red(
      (msg.installFailed || 'Installation failed and was rolled back: {error}')
        .replace('{error}', err.message)
    ));
    // Board #81: one cause for many files (the folder `.standards/` cannot be made) is printed once, with how many files it
    // hit; it used to be one 700-byte line per file, 50 and more times.
    for (const line of formatGroupedErrors(installErrors, msg)) { // wire:init-groups-errors-by-cause
      console.log(chalk.gray(line));
    }
    if (err.rolledBack === false) {
      console.log(chalk.yellow(
        (msg.rollbackFailed || 'Rollback also failed: {error}. Manual cleanup may be required.')
          .replace('{error}', err.rollbackError?.message || 'unknown')
      ));
    }
    // Not process.exit(1): when stdout is a pipe (CI, an AI assistant, the test harness) Node on macOS writes what
    // does not fit into the pipe asynchronously, and process.exit() throws the rest away. The error list above is
    // one long line per file, so a deep temp path pushed it past the 64 KB pipe and the end of the list - the
    // locale pack, the line that says what failed last - never arrived. Setting exitCode lets the output drain.
    process.exitCode = 1;
    return;
  }

  // 4. Write Manifest & Display Summary (commit point — only reached when the
  //    install verified clean; this is the "initialized" marker for the project)
  writeFinalManifest(config, combinedResults, projectPath);

  // 4.5. Generate layered CLAUDE.md (if --content-layout layered)
  if (config.contentLayout === 'layered') {
    const { generateLayeredClaudeMd } = await import('../generators/layered-claudemd.js');
    const layeredResult = generateLayeredClaudeMd(projectPath);
    if (layeredResult.fallback) {
      console.log(chalk.yellow('  ⚠ No matchable subdirectories found, using flat mode'));
    } else {
      console.log(chalk.green(`  ✓ Layered CLAUDE.md generated (${layeredResult.generatedFiles.length} files)`));
    }
  }

  // 4.6. Install enforcement hooks (if --with-hooks)
  // What this step writes is recorded in the manifest (installedArtifacts) so
  // `uds uninstall` can remove exactly it — hook scripts, and the folders UDS had
  // to create for them — and leave everything the adopter put there alone.
  const installRecorder = newRecorder();
  if (config.withHooks) {
    const { installHooks } = await import('../installers/hooks-installer.js');
    const { installedStandardIds } = await import('../utils/hook-wiring-report.js');
    // dev-platform #545: only the hooks of the standards this init installed (config.installedStandards) are wired.
    const hookResult = installHooks(projectPath, { recorder: installRecorder, installedStandards: installedStandardIds({ standards: config.installedStandards }) });
    if (hookResult.installed) {
      console.log(chalk.green(
        `  ✓ Enforcement hooks installed (${hookResult.scriptsCount} scripts, `
        + `${hookResult.events.join(', ')})`));
    } else {
      // Silence here is how three broken installs reported success.
      console.log(chalk.yellow('  ⚠ No enforcement hooks installed — none of the installed standards declares a usable hook.'));
    }
    for (const s of hookResult.skipped ?? []) {
      console.log(chalk.yellow(`    · skipped ${s.id}: ${s.why}`));
    }
    // turn-completion-integrity R8: a prose-reading hook in a language it does
    // not ship is installed, running, and unable to fire — and that looks
    // exactly like a turn with nothing wrong. Say so at install time; there is
    // no later moment where the adopter could find out.
    for (const l of hookResult.languageLimits ?? []) {
      console.log(chalk.yellow(`    · ${l.script} reads prose, and ships:`));
      for (const line of l.languages.split('\n')) {
        console.log(chalk.gray(`        ${line}`));
      }
    }

    // DEC-129 D3: installed is not enforced. A mod the user installs can allow what these hooks block; say so
    // here, where the adopter believes the guard now holds.
    if (hookResult.installed) {
      for (const line of hookResult.trustBoundaryNotice ?? []) {
        console.log(chalk.yellow(`    ${line}`)); // wire:init-hooks-trust-boundary-notice
      }
    }

    // turn-completion-integrity is also extended to Codex, Gemini CLI and
    // Antigravity CLI (2026-09-25; agy 2026-09-29), each with its own config file and output contract — see
    // installCodexHooks/installGeminiHooks in hooks-installer.js. Gated on the
    // tools the adopter actually selected: writing a hooks.json into every
    // project's .codex/ regardless of whether Codex is used would be noise,
    // not help.
    const selectedTools = config.integrations || config.aiTools || [];
    if (selectedTools.includes('codex')) {
      const { installCodexHooks } = await import('../installers/hooks-installer.js');
      const codexResult = installCodexHooks(projectPath, { recorder: installRecorder });
      if (codexResult.installed) {
        console.log(chalk.green('  ✓ Codex Stop hook installed (turn-completion-integrity)'));
        // Measured 2026-09-28 (codex-cli 0.155.1): Codex skips a project hook
        // until the project is trusted AND that exact hook definition is
        // trusted via /hooks — silently under `codex exec`. Installed is not
        // running; say so here, where the adopter believes it now works.
        console.log(chalk.yellow('    ⚠ Codex will not run it until you trust it: open Codex in this project, trust the project, then run /hooks and trust this hook. Until then it is skipped (silently under `codex exec`).'));
      } else {
        console.log(chalk.yellow(`  ⚠ Codex hook not installed — ${codexResult.reason}`));
      }
    }
    if (selectedTools.includes('gemini-cli')) {
      const { installGeminiHooks } = await import('../installers/hooks-installer.js');
      const geminiResult = installGeminiHooks(projectPath, { recorder: installRecorder });
      if (geminiResult.installed) {
        console.log(chalk.green('  ✓ Gemini CLI AfterAgent hook installed (turn-completion-integrity; Gemini CLI is legacy — see the standard)'));
      } else {
        console.log(chalk.yellow(`  ⚠ Gemini CLI hook not installed — ${geminiResult.reason}`));
      }
    }
    if (selectedTools.includes('antigravity')) {
      const { installAgyHooks } = await import('../installers/hooks-installer.js');
      const agyResult = installAgyHooks(projectPath, { recorder: installRecorder });
      if (agyResult.installed) {
        console.log(chalk.green('  ✓ Antigravity CLI Stop hook installed (turn-completion-integrity; .agents/hooks.json)'));
        // Verified 2026-09-29 (agy 1.2.12): single turn, no tool calls, `agy -p`.
        // Multi-turn, tool-call turns and interactive mode are not verified —
        // say so here, where the adopter believes it now works everywhere.
        console.log(chalk.yellow('    ⚠ Verified against a real agy session for a single turn without tool calls in `agy -p` mode only; multi-turn, tool-call turns and interactive mode are not yet verified.'));
      } else {
        console.log(chalk.yellow(`  ⚠ Antigravity CLI hook not installed — ${agyResult.reason}`));
      }
    }
    printEndingHints(projectPath); // wire:init-says-ending-table
  }

  // 4.7. Record the integration files UDS created from nothing, and the hook
  // files/folders written above. Their text outside the UDS marker block (the
  // `> Auto-generated by ...` header, the generated sections) is what makes
  // "delete the whole file" provable at uninstall time.
  for (const created of combinedResults.createdIntegrationFiles ?? []) {
    recordFile(installRecorder, projectPath, created, RECORD_KINDS.INTEGRATION_FILE);
  }

  // 4.8. Ship the fake-test and stub scanners the full-coverage-testing standard asks for
  // (XSPEC-444 R5). They are written whether or not git is present — the hook step below
  // needs a repository, the scanners do not — and recorded so `uds uninstall` removes
  // exactly these files. A file that already exists is the adopter's and is left alone.
  const gateResult = installGateScripts(projectPath, installRecorder);
  for (const rel of gateResult.written) {
    console.log(chalk.green(`  ✓ ${rel} (fake-test / stub scanner — \`uds check\` runs it and warns; edit it freely)`));
  }
  for (const rel of gateResult.kept) {
    console.log(chalk.gray(`  · ${rel} already exists — kept as is`));
  }
  for (const file of gateResult.missingTemplate) {
    console.log(chalk.yellow(`  ⚠ scripts/${file} not installed — the template is missing from this UDS package`));
  }
  persistRecorder(projectPath, installRecorder);

  // 4.85. XSPEC-482 R6: leave the project in the form `uds update` would leave it in. The init writers and the
  // reconciler are two generators: init wrote the manifest in the 3.3.0 form (standards as file paths) and an
  // integration block whose list of standards is ordered differently from the one `update` writes, so the first
  // `uds update --plan` on a brand new project already showed changes (CLAUDE.md, AGENTS.md "Migrate Block") and the
  // first `--apply` rewrote the manifest and GEMINI.md's whole index. Running the reconciler once, without a backup
  // (there is nothing to go back to yet), makes the two agree by construction instead of by keeping two writers in step.
  // A failure here is reported and does not fail the install: the project is complete without it.
  //
  // Only when the whole difference is integration blocks to rewrite (and the manifest to bring forward). A project whose
  // plan holds anything else is left exactly as init wrote it, because an install must never delete, or overwrite, what
  // it has just written. This used to skip every `--format both` project: the plan for it deleted the AI copy of each
  // standard. The reconciler now expects both copies for `both` (XSPEC-483 R1), so those projects reach the step like any other.
  if (config.contentLayout !== 'layered') {
    try {
      const { reconcile, plan: reconcilerPlan } = await import('../reconciler/index.js');
      const preview = await reconcilerPlan(projectPath);
      if (preview.plan.actions.every((a) => a.type === 'migrate_block')) { // wire:init-converges-both
        const converged = await reconcile(projectPath, { backup: false }); // wire:init-converges-to-current-format
        if (!converged.success) {
          console.log(chalk.yellow(`  ⚠ Could not bring the new project to the current manifest format: ${converged.errors.join('; ')} (\`uds update --apply\` will finish it)`));
        }
      }
    } catch (e) {
      console.log(chalk.yellow(`  ⚠ Could not bring the new project to the current manifest format: ${e.message} (\`uds update --apply\` will finish it)`));
    }
  }

  // 4.9. XSPEC-465 R1: tell the adopter now if a personal skill of theirs has the same name as a UDS skill
  // that was just installed (the personal one wins, with no error). Information only: it does not change
  // what was installed or the exit code.
  if ((combinedResults?.skills?.length ?? 0) > 0) {
    // XSPEC-468 R1: skills now go into the project by default, so a project whose owner already has the UDS
    // plugin would list every skill twice. Same warning `uds check` prints (XSPEC-462 R2); information only,
    // it changes neither what was installed nor the exit code.
    printDoubleInstallWarning(projectPath, getMarketplaceSkillsInfo());
    printSkillNameCollisionWarning(projectPath);
    printSkillListingNotice(projectPath, { atInit: true }); // wire:init-names-long-skill-list
  }

  // 4.95. XSPEC-468 R1: the adopter asked for the plugin by name, so no skill file was written. Say so at the
  // end, where they look for the skills, and say where they come from and what the other way would do.
  if (config.skillsConfig.location === 'marketplace') {
    console.log();
    console.log(chalk.cyan(msg.skillsFromPluginTitle));
    for (const line of msg.skillsFromPluginLines) {
      console.log(chalk.gray(`  ${line}`));
    }
    console.log();
  }

  // 5. Setup Pre-commit Hook
  if (options.gitHooks !== false) await setupHuskyHook(projectPath); // wire:init-no-git-hooks-skips-pre-commit

  // 6. Setup the git commit-msg hook (decision 659甲). After step 5, because that step may point `core.hooksPath`
  // at `.husky`, and the hook has to go where git will look.
  setupCommitMsgHook(projectPath, options, { common: t().commands.common });

  // 7. The layers of checks. Last, so that nothing it adds can stop a step before it.
  try {
    if (skippedLayers.length > 0 && !options.personal) recordLayerChoices(projectPath, Object.fromEntries(skippedLayers.map((n) => [n, false]))); // wire:init-reads-no-layer
    if (wantsRuleCheck) recordRuleChoice(projectPath, true); // wire:init-records-rule-enforcement
    if (layerPlan?.does && !skippedLayers.includes(2)) {
      const layerRecorder = newRecorder();
      installLayerTwo(projectPath, layerPlan, layerRecorder); // wire:init-installs-layer-2
      persistRecorder(projectPath, layerRecorder);
    }
  } catch (error) {
    console.log(chalk.yellow(`  ⚠ ${error.message}`));
  }

  process.exit(0);
}

/**
 * Install the git commit-msg hook that refuses a malformed commit message, for every AI tool (decision 659甲).
 * Steps aside for a hook or a `core.hooksPath` that is not UDS's, says so in one line, and is turned off by
 * `--no-git-hooks` (recorded in the manifest, so `uds update` does not put it back). Skipped while tests run
 * in-process, for the reason given in setupHuskyHook.
 *
 * @param {string} projectPath
 * @param {{gitHooks?: boolean}} options - `gitHooks === false` is `--no-git-hooks`
 * @param {{common: object, allowInTest?: boolean}} ctx
 */
export function setupCommitMsgHook(projectPath, options, { common, allowInTest = false }) {
  if (process.env.VITEST && !allowInTest) return;
  const off = options.gitHooks === false;
  const recorder = newRecorder();
  const manifest = readRawManifest(projectPath);
  const result = ensureCommitMsgHook(projectPath, { manifest, disable: off, recorder }); // wire:init-installs-commit-msg-hook
  if (off) recordGitHooksChoice(projectPath, true);
  persistRecorder(projectPath, recorder);
  reportCommitMsgHook(result, common, projectPath);
  if (off) reportPreCommitOff(turnOffPreCommit(projectPath, { manifest }), common, { colour: chalk });
  console.log();
}

/** The manifest as JSON on disk (install records, the opt-out), or null. Not through readManifest: that migrates on read. */
function readRawManifest(projectPath) {
  try {
    return JSON.parse(readFileSync(join(projectPath, '.standards', 'manifest.json'), 'utf-8'));
  } catch {
    return null;
  }
}

/**
 * Configure pre-commit hook (language-aware)
 * - Node.js projects: use husky
 * - Non-Node.js projects: write native .git/hooks/pre-commit
 */
export async function setupHuskyHook(projectPath, { allowInTest = false, platform = process.platform } = {}) {
  // 2026-07-30：本函式在跑測試時改寫了 universal-dev-standards 自己
  // ——`npm install --save-dev husky`、改 package.json、建 .husky/pre-commit。
  //
  // 路徑是：測試呼叫 `initCommand({...})`（三個 init 測試檔都沒帶路徑、
  // 也沒 mock child_process）→ `init.js` 取 `process.cwd()` → 走到這裡。
  // 而下面那個 `.git` 是唯一的守衛，它只問「cwd 是不是一個 repo」：
  //   從 `cli/` 跑 → cwd 沒有 .git → 提早 return，無害；
  //   從 repo root 跑 → cwd **有** .git → 照跑，動到開發者自己的 repo。
  // 同一批測試、不同 cwd，一個無害一個會寫檔。
  //
  // 守衛用顯式 opt-in 而非「偵測到測試就一律跳過」：`init.husky.test.js` 有十幾條
  // 測試是**刻意**在暫存目錄裡驗這個函式的行為，一律跳過會把它們變成永遠通過的空測試。
  if (process.env.VITEST && !allowInTest) return;

  const hasGit = existsSync(join(projectPath, '.git'));
  if (!hasGit) return;

  const isNodeProject = existsSync(join(projectPath, 'package.json'));

  // What this function creates, for `uds uninstall` (see core/install-records.js).
  const recorder = newRecorder();

  if (isNodeProject) {
    console.log(chalk.cyan('Configuring Pre-commit Hook...'));

    // Every edit we make to the adopter's package.json, reported at the end.
    // `uds init` writes ~70 files; a one-line change to package.json is invisible
    // in that diff unless we say it out loud (XSPEC-341 R1).
    const pkgChanges = [];
    const pkgPath = join(projectPath, 'package.json');

    // 1. Do NOT install husky, and do NOT touch package.json's dependencies.
    //
    // This used to run `npm install --save-dev husky` here. Installing a
    // package for the adopter is not this command's call to make, and — the
    // actual bug this fix addresses — the wiring that install produced only
    // took effect the NEXT time `npm install` ran husky's own `prepare`
    // script. If node_modules already existed, that install never ran again,
    // and the hook this function writes below was never executed by git.
    // Verified against three real adopters (asiaostrich-telemetry-server,
    // asiaostrich-telemetry-client, machine-setup, 2026-09-26): all three
    // have `.husky/pre-commit` calling `npx uds check`, none has
    // `core.hooksPath` set, and the check has never once run on commit.
    //
    // Whether husky is installed is the adopter's own decision. Step 5 below
    // wires git directly and works with or without it.
    let hasHusky = false;
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      hasHusky = Boolean(pkg.devDependencies?.husky || pkg.dependencies?.husky);
    } catch (e) {
      console.log(chalk.yellow(`  ⚠ Failed to read package.json: ${e.message}`));
    }

    // 2. If the adopter already depends on husky, also chain its `prepare`
    // script so a future `npm install` keeps husky's own wiring in sync too.
    // This is belt-and-suspenders — step 5 wires git directly regardless of
    // whether this succeeds — kept only because an adopter who already uses
    // husky should not have `npm install` silently stop maintaining it.
    //
    // We deliberately do NOT run `npx husky init` (XSPEC-341 R1). That command is a
    // one-time bootstrap for a NEW project, not an idempotent operation: it sets
    // `"prepare": "husky"` unconditionally, destroying whatever was there. For a
    // published package whose `prepare` is its build step — `"prepare": "tsup"` with
    // no prepack/prepublishOnly and `files: ["dist"]` — that silently breaks the next
    // `npm publish`, and the failure surfaces at release time, far from this command.
    // (It also seeds .husky/pre-commit with `npm test`, a gate the adopter never asked
    // for.) Adopting a standards library must never rewrite the adopter's build.
    const huskyDir = join(projectPath, '.husky');
    if (hasHusky) {
      try {
        const raw = readFileSync(pkgPath, 'utf-8');
        const pkg = JSON.parse(raw);
        pkg.scripts = pkg.scripts || {};
        const existing = pkg.scripts.prepare;

        if (!existing) {
          pkg.scripts.prepare = 'husky';
          pkgChanges.push('scripts.prepare — added: "husky"');
        } else if (!/\bhusky\b/.test(existing)) {
          // Chain, never clobber. The adopter's command runs first and keeps its
          // exit code meaningful.
          pkg.scripts.prepare = `${existing} && husky`;
          pkgChanges.push(`scripts.prepare — "${existing}" → "${pkg.scripts.prepare}"`);
        }

        if (pkg.scripts.prepare !== existing) {
          // Preserve the file's trailing newline convention.
          const indent = raw.match(/^\{\n(\s+)"/)?.[1]?.length ?? 2;
          writeFileSync(pkgPath, JSON.stringify(pkg, null, indent) + (raw.endsWith('\n') ? '\n' : ''), 'utf-8');
        }
      } catch (e) {
        console.log(chalk.yellow(`  ⚠ Failed to configure the prepare script: ${e.message}`));
      }
    }

    // 3. Ensure .husky directory exists
    if (!existsSync(huskyDir)) {
      try {
        mkdirTracked(recorder, projectPath, huskyDir);
      } catch (e) {
        console.log(chalk.red(`  ✗ Failed to create .husky directory: ${e.message}`));
        return;
      }
    }

    // 4. Add pre-commit hook content
    const preCommitPath = join(huskyDir, 'pre-commit');

    // Only a hook file UDS creates from nothing can later be proven to be wholly
    // its own; one that already existed is appended to and stays the adopter's.
    const preCommitExisted = existsSync(preCommitPath);
    try {
      // husky v9's own templates carry no shebang, no `_/husky.sh` sourcing
      // (that is v8 syntax, deprecated in v9 and removed in v10). Verified
      // empirically (2026-09-26, macOS): git executes a hook file with no
      // shebang directly and correctly propagates its exit code, once it is
      // on git's hooks path — see step 5.
      //
      // 🔴 That verification did not cover Windows, and Windows behaves
      // differently: POSIX git falls back to `/bin/sh` on ENOEXEC (a script
      // with no shebang) — that fallback is why the shebang-less shape above
      // has always worked on macOS and Linux. Git for Windows has no such
      // fallback and fails EVERY commit with `error: cannot spawn
      // <hookfile>: No such file or directory` (measured 2026-09-27 in CI,
      // windows-latest). So a shebang is added below regardless of platform
      // — cheap, harmless on POSIX, and required on Windows. Existing files
      // are appended to, never rewritten — their contents are the adopter's,
      // not ours; ensureShebang only ever prepends a missing first line.
      // A hook an older UDS wrote asks npx for the bare name `uds`, which on the
      // npm registry is an unrelated package (see buildPreCommitBlock). Swap the
      // line UDS itself wrote for the current block before anything else reads
      // the file; a line the adopter edited is left alone and reported below.
      const legacy = existsSync(preCommitPath) ? migrateLegacyHuskyHook(projectPath) : null;
      if (legacy?.state === 'migrated') {
        console.log(chalk.green('  ✓ Replaced the pre-commit line an older UDS wrote (it asked npm to resolve the bare name "uds", which is not this project) with one that runs only the installed UDS CLI'));
      }
      for (const k of legacy?.kept ?? []) {
        console.log(chalk.yellow(`  ⚠ .husky/pre-commit line ${k.line} ("${k.text}") asks npm to resolve the bare name "uds", which on the npm registry is an unrelated package. UDS did not write this exact line, so it was left alone — change it to "universal-dev-standards check" (with the CLI installed in this project or on PATH).`));
      }

      let content = existsSync(preCommitPath) ? readFileSync(preCommitPath, 'utf-8') : '';

      // A pre-existing file may still carry husky v8's `_/husky.sh` sourcing
      // line (adopted before v9, or before this fix). That line references a
      // directory (`.husky/_/`) that only exists after husky's OWN bootstrap
      // has run — but step 5 below wires `core.hooksPath` straight at
      // `.husky`, so git executes THIS FILE directly. Left in place, that
      // line would make every commit fail with "No such file or directory" —
      // strictly worse than the original defect (verified against a real
      // adopter's exact legacy template, 2026-09-27). Rewrite it away rather
      // than appending alongside it; everything else — the adopter's own
      // commands, an existing `uds check` line — is preserved as-is.
      const { content: destripped, removed: hadLegacyLine } = stripLegacyHuskyShLine(content);
      content = destripped;

      const needsAppend = !hookRunsUdsCheck(content);
      if (needsAppend) {
        const sep = content && !content.endsWith('\n') ? '\n' : '';
        content = `${content}${sep}\n${buildPreCommitBlock()}`;
      }

      const { content: shebanged, added: addedShebang } = ensureShebang(content);
      content = shebanged;

      if (hadLegacyLine || needsAppend || addedShebang) {
        writeFileSync(preCommitPath, content, 'utf-8');
        if (!preCommitExisted) recordFile(recorder, projectPath, '.husky/pre-commit', RECORD_KINDS.GIT_HOOK);
        // 🔴 Was `execSync(`chmod +x ...`)` inside try/catch. On Windows that
        // spawned cmd.exe, which printed "'chmod' is not recognized as an
        // internal or external command" straight to the user's terminal —
        // execSync inherits the child's stderr by default, so the catch hid the
        // failure from the code and left it loud for the human (adopter report,
        // 6.14.0-beta.2, Windows 11). No shell is needed to change a mode, and
        // Windows has no exec bit to set (git for Windows runs the hook through
        // its own sh regardless), so it is skipped there.
        if (platform !== 'win32') {
          try {
            chmodSync(preCommitPath, 0o755);
          } catch {
            // A filesystem that refuses the mode change (FAT, some mounts) is not
            // a reason to fail the install; git reports a non-executable hook itself.
          }
        }
      }

      if (hadLegacyLine) {
        console.log(chalk.yellow('  ⚠ Rewrote legacy husky v8 template: removed `_/husky.sh` sourcing (that directory only exists after husky\'s own bootstrap runs; git now executes this file directly, so that line would have failed every commit).'));
      }
      if (addedShebang) {
        console.log(chalk.yellow('  ⚠ Added a missing #!/bin/sh shebang: without it, git cannot execute this hook on Windows.'));
      }
      if (needsAppend) {
        console.log(chalk.green('  ✓ Adding uds check to pre-commit hook'));
      } else if (!hadLegacyLine && !addedShebang) {
        console.log(chalk.gray('  ✓ Pre-commit hook already configured'));
      }
    } catch (e) {
      console.log(chalk.red(`  ✗ Failed to configure pre-commit hook: ${e.message}`));
    }

    persistRecorder(projectPath, recorder);

    // 5. Wire git so the hook ACTUALLY runs — this is the fix. Setting
    // `core.hooksPath` ourselves is what husky's own bootstrap does internally
    // (verified against husky ^9.1.7's source: `git config core.hooksPath
    // <dir>/_`, plus a shim under `_/` forwarding to the real script); doing
    // it directly means the check is live immediately after `uds init`,
    // whether or not husky is installed or `npm install` ever runs again.
    // Never overrides an adopter's own `core.hooksPath`, or an existing
    // native `.git/hooks/pre-commit` (see wireGitHooksPath).
    const wireResult = wireGitHooksPath(projectPath, '.husky');
    if (wireResult.wired) {
      console.log(chalk.green('  ✓ Pre-commit check is active for this clone (git core.hooksPath → .husky)'));
    } else {
      console.log(chalk.yellow(`  ⚠ Pre-commit check NOT enabled: ${wireResult.reason}`));
      console.log(chalk.gray(`    ${wireResult.hint}`));
    }
    // `core.hooksPath` is LOCAL git config — it is never committed. This wiring
    // only applies to this clone; `uds check` reports the gap for anyone who
    // clones the repo without re-running this step (see
    // checkPreCommitHookWiring in git-hooks.js / check.js).
    console.log(chalk.gray('    Note: this is per-clone (git config is not committed) — teammates need to run `uds init` (or the fix above) in their own clone too.'));

    // 6. Say what we changed in their package.json.
    if (pkgChanges.length > 0) {
      console.log(chalk.cyan('  package.json modified:'));
      for (const change of pkgChanges) {
        console.log(chalk.gray(`    • ${change}`));
      }
    }
  } else {
    // Non-Node.js: write native .git/hooks/pre-commit
    console.log(chalk.cyan('Configuring Pre-commit Hook (native git hook)...'));

    const hookDir = join(projectPath, '.git', 'hooks');
    const hookPath = join(hookDir, 'pre-commit');

    // git's default hooks directory is `.git/hooks` — but only when
    // `core.hooksPath` is unset. If the adopter (or another tool) already
    // points it elsewhere, writing here would produce a file git never looks
    // at, and `uds init` would report success for a check that never runs.
    const configuredHooksPath = getLocalHooksPathConfig(projectPath);
    if (configuredHooksPath) {
      console.log(chalk.yellow(`  ⚠ Pre-commit check NOT enabled: git core.hooksPath is already set to "${configuredHooksPath}"`));
      console.log(chalk.gray('    UDS writes to .git/hooks/pre-commit, but git will not look there while core.hooksPath points elsewhere.'));
      console.log(chalk.gray(`    Add "uds check" to a pre-commit hook under "${configuredHooksPath}" yourself, or: git config --local --unset core.hooksPath`));
      console.log();
      return;
    }

    try {
      if (!existsSync(hookDir)) {
        mkdirSync(hookDir, { recursive: true });
      }

      if (existsSync(hookPath)) {
        const existingContent = readFileSync(hookPath, 'utf-8');
        if (hookRunsUdsCheck(existingContent)) {
          console.log(chalk.gray('  ✓ Pre-commit hook already configured'));
        } else {
          // Never clobber an adopter's own hook (this fix — it used to be
          // overwritten unconditionally here).
          console.log(chalk.yellow('  ⚠ Pre-commit check NOT enabled: .git/hooks/pre-commit already exists'));
          console.log(chalk.gray('    UDS will not overwrite it. Add "uds check" to it yourself, or remove it and re-run `uds init`.'));
        }
      } else {
        // Fail-closed (XSPEC-444 R1 class sweep). This script used to run the linters
        // as `... 2>/dev/null || true` and `uds check 2>/dev/null || true`, then print
        // "Pre-commit checks passed" - it could not block a commit for any reason.
        // Now: a linter that is installed and fails blocks the commit; one that is not
        // installed is skipped. The UDS check is the same block the husky path writes
        // (buildPreCommitBlock): its exit status stops the commit, and a missing CLI
        // says so and blocks rather than being skipped in silence. It runs `check --ci`,
        // the mode whose exit code says "issues" (XSPEC-482 R3). The text lives in
        // git-hooks.js (buildNativePreCommitHook) so `uds update` can recognise it exactly.
        const hookContent = buildNativePreCommitHook(); // wire:init-native-hook-check-ci
        writeFileSync(hookPath, hookContent, { mode: 0o755 });
        // Created from nothing (the branch above is "file does not exist"), so the
        // whole file is UDS's — record its hash for `uds uninstall`.
        recordFile(recorder, projectPath, '.git/hooks/pre-commit', RECORD_KINDS.GIT_HOOK);
        persistRecorder(projectPath, recorder);
        console.log(chalk.green('  ✓ Installed .git/hooks/pre-commit (native git hook)'));
      }
    } catch (e) {
      console.log(chalk.red(`  ✗ Failed to configure pre-commit hook: ${e.message}`));
    }
  }
  console.log();
}

/**
 * Build configuration for non-interactive mode
 */
function buildNonInteractiveConfig(options, detected, projectPath) {
  // Locale resolution order (XSPEC-239 §Req-3, XSPEC-533 R2):
  //   CLI --locale > .uds/install.yaml locale: > ~/.udsrc ui.language > UDS_LOCALE env > LANG > 'en'
  // The same function decides the interface language in bin/uds.js (see src/i18n/resolve-language.js).
  const installYaml = readInstallYaml(projectPath);
  const requestedLanguage = resolveLanguage({ explicit: options.locale, project: installYaml.locale }); // wire:init-yes-uses-shared-language-chain
  // Case-insensitive, and an unsupported value is said out loud instead of silently becoming English
  // (dev-platform XSPEC-451 follow-up: `--locale zh-CN` used to install English with exit 0).
  const { displayLanguage: normalizedLanguage, supported } = normalizeRequestedLocale(requestedLanguage);
  const displayLanguage = supported ? normalizedLanguage : 'en';
  if (!supported) {
    console.log(chalk.yellow(`⚠ Unsupported locale "${requestedLanguage}" — installing in English. Supported: ${Object.keys(LOCALE_MAP_FOR_INIT).join(', ')}.`));
  }
  
  // Determine AI tools
  const detectedAiTools = Object.keys(detected.aiTools).filter(k => detected.aiTools[k]);
  const aiToolsNormalized = detectedAiTools.map(k => {
    if (k === 'claudeCode') return 'claude-code';
    if (k === 'geminiCli') return 'gemini-cli';
    return k;
  });

  // Skills Configuration Logic
  //
  // 🔴 Which tools can take skills is asked of the path table, never listed here.
  // This used to read `t === 'claude-code' || t === 'opencode'`, and the two
  // consequences were both measured on 2026-09-08 (XSPEC-408 §18.3):
  //
  //   - A repo detected as codex ran `uds init --mode skills -y` and got **zero
  //     skills, in any directory, with no message saying so.**
  //   - When a location was passed explicitly, the install went to `.claude/skills/`
  //     for every tool, because the branch below never built `skillsInstallations`
  //     and `installSkills()` then fell through to the legacy path, whose target is
  //     the hardcoded `getProjectSkillsDir()`. Codex does not read that directory:
  //     two arms differing only in path gave 15,235 vs 18,096 input tokens, and only
  //     the `.agents/skills` arm made Codex say it could see the skills at all.
  //
  // 🔴 This is the second time in the same shape. `ai-agent-paths.js` records the
  // first: `.codex/skills/` was "a directory UDS invented", skills there were
  // invisible, and a behavioural probe failed while Codex behaved correctly. That
  // fix corrected the path table. This one broke in the code that never asked it.
  // The predicate below is the same one `promptSkillsInstallLocation` already used —
  // the interactive flow was never wrong.
  const skillsCapableTools = aiToolsNormalized.filter(tool => {
    const config = getAgentConfig(tool);
    return Boolean(config?.supportsSkills && config?.skills);
  });
  const hasSkillsCompatibleTool = skillsCapableTools.length > 0;
  // XSPEC-468 R1: with no --skills-location, skills go INTO THE PROJECT (the main path, XSPEC-462).
  // This used to pick 'marketplace' whenever every detected tool could reach Claude's plugin, which left
  // `uds init --yes` with no `.claude/skills/` at all and told a new user to go and install a plugin: the
  // opposite of the recommendation printed by `uds skills`. The plugin is still there for anyone who asks
  // for it by name (`--skills-location marketplace`), and the plugin's limits are printed, not hidden.
  //
  // Two cases keep their old answer, and they are knowledge, not default:
  //   - tools were detected and none of them can take skills -> 'none' (nothing to install, said below);
  //   - nothing was detected at all -> 'project' with Claude Code's own project folder (the historical
  //     guess; see `noToolDetected` below).
  const noToolDetected = aiToolsNormalized.length === 0;

  let skillsLocationFlag = options.skillsLocation;
  if (!skillsLocationFlag) {
    skillsLocationFlag = (noToolDetected || hasSkillsCompatibleTool) ? 'project' : 'none';
  }

  // A detected tool that can take skills and is getting none must SAY SO. The worst
  // property of the old default was not the wrong directory, it was the silence:
  // `--mode skills` printed no skills line at all and exited 0.
  const skippedSkillsTools = aiToolsNormalized.filter(tool => {
    const config = getAgentConfig(tool);
    return Boolean(config?.supportsSkills) && !config?.skills;
  });
  // Carried on the config and printed by the caller — this function builds config
  // and has no message bundle in scope. (First version called `msg` here and every
  // init that detected a pathless tool crashed with `ReferenceError: msg is not
  // defined`; the gate's own control arm missed it, because the string it looked for
  // appeared in the stack trace.)

  // `auto` is resolved later per tool by resolveContentModeForTool, so it is
  // not a content mode and must not go through the normalizer.
  let contentModeFlag = options.contentMode || 'auto';
  if (contentModeFlag !== 'auto') {
    // An unrecognised value is never substituted quietly: a typo that still
    // produces a normal-looking run is how `--content-mode` would lie about
    // what it generated. (XSPEC-357 R7) In 6.x it warns and keeps 6.8.0's
    // result (`index`); it becomes an error in 7.0.0 — see normalizeContentMode.
    const normalized = normalizeContentMode(contentModeFlag);
    if (normalized.unrecognized) {
      console.log(chalk.yellow(
        `⚠ Unknown content mode '${normalized.unrecognized}'; using '${normalized.mode}'. ` +
        `Supported: ${SUPPORTED_CONTENT_MODES.join(', ')}. This will be an error in 7.0.0.`
      ));
    }
    if (normalized.migratedFrom) {
      console.log(chalk.yellow(
        `⚠ --content-mode ${normalized.migratedFrom} is retired; using '${normalized.mode}'. ` +
        'The two produced identical files, so nothing about your output changes.'
      ));
    }
    contentModeFlag = normalized.mode;
  }
  let skillsConfig = {};
  let skillsInstallationsForYes = [];
  let skillsNoUserPathTools = [];

  if (skillsLocationFlag === 'marketplace') {
    skillsConfig = {
      installed: true,
      location: 'marketplace',
      needsInstall: false,
      updateTargets: [],
      standardsScope: 'minimal',
      contentMode: contentModeFlag
    };
  } else if (skillsLocationFlag === 'none') {
    skillsConfig = {
      installed: false,
      location: null,
      needsInstall: false,
      updateTargets: [],
      standardsScope: 'full',
      contentMode: contentModeFlag
    };
  } else {
    // Determine location (project vs user)
    const userSkillsInfo = getInstalledSkillsInfo();
    const projectSkillsInfo = getProjectInstalledSkillsInfo(projectPath);
    let location = 'user';
    
    if (skillsLocationFlag === 'project' || projectSkillsInfo?.installed) {
      location = 'project';
    }

    // 🔴 One installation per skills-capable detected tool, each at that tool's own
    // path from the table. Without this the config carries only `updateTargets`,
    // `installSkills()` takes its legacy branch, and every tool's skills land in
    // `.claude/skills/` — see the block above for what that measured.
    // XSPEC-486 R2: at the user level a tool with no user-level folder (antigravity) gets nothing, and the run says so
    // (printed by the caller from `skillsNoUserPathTools`). Not a project install in its place: the adopter asked for
    // the user level, and writing into the project instead would be a guess.
    skillsNoUserPathTools = location === 'user' ? skillsCapableTools.filter(agent => !hasSkillsLevel(agent, 'user')) : [];
    skillsInstallationsForYes = skillsCapableTools
      .filter(agent => !skillsNoUserPathTools.includes(agent))
      .map(agent => ({ agent, level: location }));
    // Nothing detected: name Claude Code's folder explicitly. Leaving the list empty sent the install down
    // the legacy branch of `installSkills()`, which does not take the locale (so `--locale zh-tw` in a
    // project with no tool marker would have installed English and said nothing).
    if (noToolDetected) skillsInstallationsForYes = [{ agent: 'claude-code', level: location }];

    // 🔴 Detected tools, none of which can take skills, is NOT the same as "no tools
    // detected". The first is knowledge — install nothing and say why. The second is
    // ignorance, and there the historical `.claude/skills/` fallback is the least-bad
    // guess and is kept. Without this split, `--skills-location project` in an
    // Antigravity-only repo wrote 55 skills into `.claude/skills/`, a directory
    // nothing in that repo reads. Caught by `check:install-paths`, not by me.
    // The same holds when every skills-capable tool was left out for having no folder at the asked level (XSPEC-486):
    // an empty installation list would send the install down the legacy `.claude/skills/` branch.
    const knowinglyUnsupported = aiToolsNormalized.length > 0 && skillsInstallationsForYes.length === 0;

    skillsConfig = knowinglyUnsupported
      ? {
          installed: false,
          location: null,
          needsInstall: false,
          updateTargets: [],
          skillsInstallations: [],
          standardsScope: 'full',
          contentMode: contentModeFlag
        }
      : {
          installed: true,
          location,
          skillsInstallations: skillsInstallationsForYes,
          needsInstall: skillsLocationFlag === 'project' || skillsLocationFlag === 'user' || (!userSkillsInfo?.installed && !projectSkillsInfo?.installed),
          updateTargets: [location],
          standardsScope: 'minimal',
          contentMode: contentModeFlag
        };
  }

  // Auto-install commands
  const commandsSupportedAgents = aiToolsNormalized.filter(tool => {
    const config = getAgentConfig(tool);
    return config?.commands !== null;
  });

  if (commandsSupportedAgents.length > 0) {
    skillsConfig.commandsInstallations = commandsSupportedAgents.map(agent => ({
      agent,
      level: 'project'
    }));
  }

  skillsConfig.locale = displayLanguageToLocale(displayLanguage);
  skillsConfig.skillsPathUnknownTools = skippedSkillsTools;
  skillsConfig.skillsNoUserPathTools = skillsNoUserPathTools;

  // AGENTS.md: default to true in --yes mode unless codex/opencode selected or --no-agents-md
  // When codex/opencode is selected, they already generate AGENTS.md — no need for universal output
  const hasAgentsMdTool = aiToolsNormalized.includes('codex') || aiToolsNormalized.includes('opencode');
  const generateAgentsMd = hasAgentsMdTool
    ? false // codex/opencode handles AGENTS.md, skip universal output
    : (options.agentsMd !== undefined ? !!options.agentsMd : true);

  // XSPEC-418 R2: --claude-target <project|local>, default 'project'. An
  // unrecognized value is never substituted quietly (same policy as
  // --content-mode above) — it falls back to 'project' with a warning rather
  // than silently writing into CLAUDE.local.md or vice versa.
  let claudeTargetFlag = options.claudeTarget || 'project';
  if (claudeTargetFlag !== 'project' && claudeTargetFlag !== 'local') {
    console.log(chalk.yellow(
      `⚠ Unknown --claude-target '${claudeTargetFlag}'; using 'project'. Supported: project, local.`
    ));
    claudeTargetFlag = 'project';
  }
  // Only ever set when 'local' — 'project' or unspecified leaves the manifest
  // shape completely unchanged (XSPEC-418 AC-5).
  const integrationTargets = claudeTargetFlag === 'local'
    ? { 'claude-code': 'CLAUDE.local.md' }
    : undefined;

  return {
    languages: options.lang ? [options.lang] : Object.keys(detected.languages).filter(k => detected.languages[k]),
    frameworks: options.framework ? [options.framework] : Object.keys(detected.frameworks).filter(k => detected.frameworks[k]),
    displayLanguage,
    format: options.format || 'ai',
    standardOptions: {
      workflow: options.workflow || 'github-flow',
      merge_strategy: options.mergeStrategy || 'squash',
      output_language: options.outputLang || 'english',
      test_levels: options.testLevels ? options.testLevels.split(',') : ['unit-testing', 'integration-testing', 'system-testing', 'e2e-testing'],
      coverage_model: options.coverageModel || 'full-coverage'
    },
    skillsConfig,
    aiTools: aiToolsNormalized,
    integrations: [...aiToolsNormalized],
    contentMode: skillsConfig.contentMode || 'minimal',
    methodology: null,
    generateAgentsMd,
    releaseMode: options.releaseMode || 'ci-cd',
    withHooks: !!options.withHooks,
    contentLayout: options.contentLayout || 'flat',
    integrationTargets
  };
}

/**
 * Get label for a value from translation labels object
 * Tries to find in messages.js labels, falls back to original value
 * @param {string} key - The translation key (e.g., 'gitWorkflow', 'mergeStrategy', 'level')
 * @param {string|number} value - The value to look up
 * @returns {string} The label or the original value if not found
 */
function getValueLabel(key, value) {
  const translations = t();
  // Try direct key lookup (e.g., t().gitWorkflow.labels)
  const labels = translations[key]?.labels;
  if (labels?.[value]) {
    return labels[value];
  }
  // Try commands.init labels for nested structures
  const initLabels = translations.commands?.init?.[key + 'Labels'];
  if (initLabels?.[value]) {
    return initLabels[value];
  }
  return String(value);
}

/**
 * Display configuration summary
 * Order follows init-flow.js question sequence for consistency
 */
function displaySummary(config, msg, common) {
  console.log(chalk.cyan(msg.configSummary));

  // 1. Display Language (STEP 1)
  const displayLangLabel = config.displayLanguage === 'zh-tw' ? '繁體中文' : config.displayLanguage === 'zh-cn' ? '简体中文' : 'English';
  console.log(chalk.gray(`  ${msg.displayLanguageLabel || 'Display Language'}: ${displayLangLabel}`));

  // 2. AI Tools (STEP 2) - Use getAgentDisplayName for readable names
  const aiToolNames = config.aiTools.map(id => getAgentDisplayName(id) || id);
  console.log(chalk.gray(`  ${common.aiTools}: ${aiToolNames.length > 0 ? aiToolNames.join(', ') : common.none}`));

  // 3. Skills Installation (STEP 4)
  if (config.skillsConfig.installed) {
    let skillsStatusText;
    if (config.skillsConfig.location === 'marketplace') {
      skillsStatusText = msg.skillsMarketplace;
    } else if (config.skillsConfig.location === 'multiple') {
      // Handle multiple installation locations
      const count = config.skillsConfig.skillsInstallations?.length || 0;
      skillsStatusText = (msg.skillsInstalledToCount || '{count} locations').replace('{count}', count);
    } else {
      skillsStatusText = config.skillsConfig.needsInstall
        ? msg.skillsInstallTo.replace('{location}', config.skillsConfig.location)
        : msg.skillsUsingExisting.replace('{location}', config.skillsConfig.location);
    }
    console.log(chalk.gray(`  ${msg.skillsLabel}: ${skillsStatusText}`));
  }

  // 3b. Commands Installation (STEP 5)
  if (config.skillsConfig.commandsInstallations?.length > 0) {
    const count = config.skillsConfig.commandsInstallations.length;
    const commandsStatusText = (msg.commandsInstalledToCount || '{count} locations').replace('{count}', count);
    console.log(chalk.gray(`  ${msg.commandsLabel || 'Slash Commands'}: ${commandsStatusText}`));
  }

  // 4. Standards Format (STEP 6)
  const formatLabels = t().format?.labels || { ai: 'Compact', human: 'Detailed', both: 'Both' };
  console.log(chalk.gray(`  ${common.format}: ${formatLabels[config.format]}`));

  // 5. Standard Options (STEP 7) - use labels for human-readable values
  if (config.standardOptions.workflow) {
    console.log(chalk.gray(`  ${msg.gitWorkflow}: ${getValueLabel('gitWorkflow', config.standardOptions.workflow)}`));
  }
  if (config.releaseMode) {
    const releaseModeLabels = RELEASE_MODE_LABELS;
    console.log(chalk.gray(`  ${msg.releaseMode || 'Release Mode'}: ${releaseModeLabels[config.releaseMode] || config.releaseMode}`));
  }
  if (config.standardOptions.merge_strategy) {
    console.log(chalk.gray(`  ${msg.mergeStrategy}: ${getValueLabel('mergeStrategy', config.standardOptions.merge_strategy)}`));
  }
  if (config.standardOptions.output_language) {
    console.log(chalk.gray(`  ${msg.outputLanguage}: ${getValueLabel('outputLanguage', config.standardOptions.output_language)}`));
  }
  if (config.standardOptions.test_levels?.length > 0) {
    const testLabels = config.standardOptions.test_levels.map(level => getValueLabel('testLevels', level));
    console.log(chalk.gray(`  ${msg.testLevels}: ${testLabels.join(', ')}`));
  }

  // 6. Language Extensions (STEP 8)
  console.log(chalk.gray(`  ${msg.languages}: ${config.languages.length > 0 ? config.languages.join(', ') : common.none}`));

  // 7. Framework Extensions (STEP 9)
  console.log(chalk.gray(`  ${msg.frameworks}: ${config.frameworks.length > 0 ? config.frameworks.join(', ') : common.none}`));

  // 8. Integration Config (STEP 10)
  if (config.skillsConfig.integrationConfigs && Object.keys(config.skillsConfig.integrationConfigs).length > 0) {
    // Get the first config (shared config)
    const firstConfigKey = Object.keys(config.skillsConfig.integrationConfigs)[0];
    const integrationConfig = config.skillsConfig.integrationConfigs[firstConfigKey];

    if (integrationConfig && integrationConfig.mode) {
      const modeLabels = t().integration?.mode?.labels || { default: 'Default', custom: 'Custom', merge: 'Merge' };
      const modeLabel = modeLabels[integrationConfig.mode] || integrationConfig.mode;
      console.log(chalk.gray(`  ${msg.integrationConfigLabel || 'Integration Config'}: ${modeLabel}`));

      // If custom mode, show selected categories
      if (integrationConfig.mode === 'custom' && integrationConfig.categories?.length > 0) {
        const categoryLabels = t().integration?.categoryLabels || {};
        const categoryNames = integrationConfig.categories.map(cat => categoryLabels[cat] || cat);
        console.log(chalk.gray(`  ${msg.ruleCategoriesLabel || 'Rule Categories'}: ${categoryNames.join(', ')}`));
      }
    }
  }

  // 9. Content Mode (STEP 11)
  const contentModeLabels = t().contentMode?.labels || { index: 'Standard', minimal: 'Minimal' };
  console.log(chalk.gray(`  ${msg.contentModeLabel}: ${contentModeLabels[config.contentMode] || config.contentMode}`));

  // 10. Methodology (STEP 12, experimental)
  if (config.skillsConfig.methodology) {
    console.log(chalk.gray(`  ${common.methodology}: ${config.skillsConfig.methodology} ${chalk.yellow('[Experimental]')}`));
  }

  console.log();
}