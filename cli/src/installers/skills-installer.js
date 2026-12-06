/**
 * Skills and Commands Installer
 *
 * High-level orchestration layer for installing Skills and slash commands
 * across multiple AI agents (Claude Code, OpenCode, Cursor, etc.).
 *
 * Architecture:
 * - Coordinates between low-level installers (utils/skills-installer.js)
 * - Handles remote downloads (utils/github.js)
 * - Aggregates results from multiple agent installations
 * - Provides user feedback via ora spinners
 *
 * @version 1.0.0
 */

import { createSpinner } from '../utils/spinner.js';
import chalk from 'chalk';
import {
  installSkillsToMultipleAgents,
  installCommandsToMultipleAgents,
  getAvailableSkillNames,
  getAvailableCommandNames
} from '../utils/skills-installer.js';
import {
  downloadSkillToLocation,
  getSkillsDir,
  getProjectSkillsDir,
  writeSkillsManifest
} from '../utils/github.js';
import {
  getAgentDisplayName,
  getSkillsDirForAgent,
  getCommandsDirForAgent
} from '../config/ai-agent-paths.js';
import { getRepositoryInfo } from '../utils/registry.js';
import { hasLocalSkillsSource } from '../utils/skills-source.js';

/**
 * Print a single WARN block summarizing skills that fell back to the English
 * source because no localized variant exists for the requested locale.
 *
 * Adopter-facing behaviour (XSPEC-239 §Req-3 / P1-CLI-1):
 * - One yellow block at the end of install, listing all fallen-back skills.
 * - Hint pointer to `locales/COVERAGE.md` for the full coverage matrix.
 *
 * The `messages` bundle is the same flat command-scope bundle that `installSkills`
 * receives (e.g. `t().commands.init`). Falls back to English literals if keys
 * are absent so older translation bundles keep working.
 *
 * @param {string[]} fallenBack - Skill names that fell back to English
 * @param {string} [locale] - Requested locale (e.g. 'zh-TW'); used in the message
 * @param {Object} [messages] - Command-scope i18n bundle (optional)
 * @returns {void}
 */
export function printLocaleFallbackWarning(fallenBack, locale, messages) {
  if (!fallenBack || fallenBack.length === 0) return;

  const count = fallenBack.length;
  const localeLabel = locale || 'requested locale';

  const titleTemplate = messages?.localeFallbackTitle
    || 'Locale fallback: {count} skill(s) fell back to English because no {locale} variant exists:';
  const hint = messages?.localeFallbackHint
    || 'See locales/COVERAGE.md for full coverage status.';

  const title = titleTemplate
    .replace('{count}', String(count))
    .replace('{locale}', localeLabel);

  console.log();
  console.log(chalk.yellow(`⚠ ${title}`));
  for (const name of fallenBack) {
    console.log(chalk.yellow(`    - ${name}`));
  }
  console.log(chalk.gray(`  ${hint}`));
}

/**
 * Get all skill files mapping (skill name -> file paths)
 * Used for remote download fallback
 * @returns {Object} Mapping of skill names to file paths
 */
function getSkillFiles() {
  const skills = getAvailableSkillNames();
  const mapping = {};

  for (const skillName of skills) {
    // Default files in each skill directory
    mapping[skillName] = [
      `skills/claude-code/${skillName}/SKILL.md`,
      `skills/claude-code/${skillName}/README.md`
    ];
  }

  return mapping;
}

/**
 * Install Skills to multiple AI agents
 *
 * Unified installation flow:
 * 1. Determines installation targets (agents + levels)
 * 2. Calls unified installer for local/bundled skills
 * 3. Falls back to remote download if needed
 * 4. Aggregates results and provides user feedback
 *
 * @param {Object} skillsConfig - Skills configuration
 * @param {boolean} skillsConfig.needsInstall - Whether skills installation is needed
 * @param {Array} skillsConfig.skillsInstallations - Array of {agent, level} objects
 * @param {Array} skillsConfig.updateTargets - Legacy: array of 'user'/'project' strings
 * @param {string} projectPath - Project root path
 * @param {Object} messages - i18n messages object
 * @param {Object} results - Results object to populate
 * @returns {Promise<void>}
 */
export async function installSkills(skillsConfig, projectPath, messages, results) {
  // Modern unified multi-agent installation
  if (skillsConfig.needsInstall && skillsConfig.skillsInstallations?.length > 0) {
    const skillSpinner = createSpinner(messages.installingSkills).start();

    // Use new unified installer for multi-agent support
    const installResult = await installSkillsToMultipleAgents(
      skillsConfig.skillsInstallations,
      null, // Install all skills
      projectPath,
      skillsConfig.locale || 'en',
      { capabilityTier: skillsConfig.capabilityTier } // wire:init-passes-tier
    );

    // Collect results
    for (const agentResult of installResult.installations) {
      if (agentResult.installed.length > 0) {
        for (const skillName of agentResult.installed) {
          if (!results.skills.includes(skillName)) {
            results.skills.push(skillName);
          }
        }
      }
      for (const err of agentResult.errors) {
        results.errors.push(`${agentResult.agent} - ${err.skill}: ${err.error}`);
      }
    }

    // Collect skill file hashes for integrity tracking
    if (installResult.allFileHashes) {
      Object.assign(results.skillHashes, installResult.allFileHashes);
    }

    // Build location summary for display
    const targetLocations = (skillsConfig.skillsInstallations || []).map(inst => {
      const displayName = getAgentDisplayName(inst.agent);
      const dir = getSkillsDirForAgent(inst.agent, inst.level, projectPath) ?? '(no such folder)'; // XSPEC-486
      return `${displayName} (${dir})`;
    }).join(', ');

    if (installResult.totalErrors === 0) {
      skillSpinner.succeed(messages.installedSkills
        .replace('{count}', installResult.totalInstalled)
        .replace('{locations}', targetLocations));
    } else {
      skillSpinner.warn(messages.installedSkillsWithErrors
        .replace('{count}', installResult.totalInstalled)
        .replace('{errors}', installResult.totalErrors));
    }

    // P1-CLI-1: Emit a single locale-fallback WARN after the install loop when
    // adopters requested a localized variant but some skills only ship in English.
    // The aggregated list is built in installSkillsToMultipleAgents (deduped).
    // (When the whole pack is missing, `installSkillsToMultipleAgents` already said so once; listing all 56
    // names as well would bury that message.)
    if (!installResult.localePackMissing && Array.isArray(installResult.localeFallbacks) && installResult.localeFallbacks.length > 0) {
      // `messages` is a flat command-scope bundle (e.g. t().commands.init);
      // the WARN helper looks for localeFallbackTitle/Hint keys directly on it.
      printLocaleFallbackWarning(installResult.localeFallbacks, skillsConfig.locale, messages);
    }
  } else if (skillsConfig.needsInstall && skillsConfig.updateTargets?.length > 0) {
    // Legacy fallback for backward compatibility (remote download)
    await installSkillsLegacy(skillsConfig, projectPath, messages, results);
  }
}

/**
 * Legacy skills installation (remote download)
 * Used for backward compatibility with older configurations
 *
 * @param {Object} skillsConfig - Skills configuration
 * @param {string} projectPath - Project root path
 * @param {Object} messages - i18n messages object
 * @param {Object} results - Results object to populate
 * @returns {Promise<void>}
 */
async function installSkillsLegacy(skillsConfig, projectPath, messages, results) {
  const skillSpinner = createSpinner(messages.installingSkills).start();

  // With the skill texts on this machine (an npm install or a checkout: always, in practice), the legacy targets
  // are installed by the same installer as every other path, into the folder this branch has always used
  // (`.claude/skills/`, project or user level). A second way of writing skill files here would be a second copy
  // of the rules for what an installed skill may contain (dev-platform #61: links that point outside the install).
  // The remote download below stays for a machine that has no skill texts at all; it writes the files as the
  // download returns them.
  if (hasLocalSkillsSource()) {
    let installedCount = 0;
    let failedCount = 0;
    for (const target of skillsConfig.updateTargets) {
      const level = target === 'project' ? 'project' : 'user';
      const installResult = await installSkillsToMultipleAgents(
        [{ agent: 'claude-code', level }],
        null,
        level === 'project' ? projectPath : null,
        skillsConfig.locale || 'en',
        { capabilityTier: skillsConfig.capabilityTier }
      );
      for (const agentResult of installResult.installations) {
        for (const skillName of agentResult.installed) {
          installedCount++;
          if (!results.skills.includes(skillName)) results.skills.push(skillName);
        }
        for (const err of agentResult.errors) {
          failedCount++;
          results.errors.push(`Skill ${err.skill} (${target}): ${err.error}`);
        }
      }
      if (installResult.allFileHashes) Object.assign(results.skillHashes, installResult.allFileHashes);
    }
    const where = skillsConfig.updateTargets.map(t =>
      t === 'project' ? getProjectSkillsDir(projectPath) : getSkillsDir()
    ).join(', ');
    if (failedCount === 0) {
      skillSpinner.succeed(messages.installedSkills
        .replace('{count}', installedCount)
        .replace('{locations}', where));
    } else {
      skillSpinner.warn(messages.installedSkillsWithErrors
        .replace('{count}', installedCount)
        .replace('{errors}', failedCount));
    }
    return;
  }

  const skillFiles = getSkillFiles();
  let successCount = 0;
  let errorCount = 0;

  const repoInfo = getRepositoryInfo();

  for (const target of skillsConfig.updateTargets) {
    for (const [skillName, files] of Object.entries(skillFiles)) {
      const result = await downloadSkillToLocation(
        skillName,
        files,
        target,
        target === 'project' ? projectPath : null
      );

      if (result.success) {
        successCount++;
        if (!results.skills.includes(skillName)) {
          results.skills.push(skillName);
        }
      } else {
        errorCount++;
        const failedFiles = (result.files || []).filter(f => !f.success).map(f => f.file).join(', ');
        results.errors.push(`Skill ${skillName} (${target}): failed to install ${failedFiles}`);
      }
    }

    // Write manifest for each target location
    const targetDir = target === 'project'
      ? getProjectSkillsDir(projectPath)
      : getSkillsDir();
    writeSkillsManifest(repoInfo.skills.version, targetDir);
  }

  const targetLocations = skillsConfig.updateTargets.map(t =>
    t === 'project' ? getProjectSkillsDir(projectPath) : getSkillsDir()
  ).join(', ');

  if (errorCount === 0) {
    skillSpinner.succeed(messages.installedSkills
      .replace('{count}', successCount)
      .replace('{locations}', targetLocations));
  } else {
    skillSpinner.warn(messages.installedSkillsWithErrors
      .replace('{count}', successCount)
      .replace('{errors}', errorCount));
  }
}

/**
 * Install slash commands to multiple AI agents
 *
 * Supports agents that have separate command directories (OpenCode, Cursor, etc.)
 * Claude Code merged commands into Skills in v2.1.3+
 *
 * @param {Object} skillsConfig - Skills configuration
 * @param {Array} skillsConfig.commandsInstallations - Array of {agent, level} or agent strings
 * @param {string} projectPath - Project root path
 * @param {Object} messages - i18n messages object
 * @param {Object} results - Results object to populate
 * @returns {Promise<void>}
 */
export async function installCommands(skillsConfig, projectPath, messages, results) {
  if (!skillsConfig.commandsInstallations || skillsConfig.commandsInstallations.length === 0) {
    return;
  }

  const cmdSpinner = createSpinner(messages.installingCommands || 'Installing slash commands...').start();

  const cmdResult = await installCommandsToMultipleAgents(
    skillsConfig.commandsInstallations,
    null, // Install all commands
    projectPath,
    skillsConfig.locale || 'en'
  );

  // Initialize commands results array if not exists
  results.commands = results.commands || [];

  // Collect results
  for (const agentResult of cmdResult.installations) {
    if (agentResult.installed.length > 0) {
      for (const cmdName of agentResult.installed) {
        if (!results.commands.includes(cmdName)) {
          results.commands.push(cmdName);
        }
      }
    }
    for (const err of agentResult.errors) {
      results.errors.push(`${agentResult.agent} command - ${err.command}: ${err.error}`);
    }
  }

  // Collect command file hashes for integrity tracking
  if (cmdResult.allFileHashes) {
    Object.assign(results.commandHashes, cmdResult.allFileHashes);
  }

  // Build location summary
  const cmdLocations = (skillsConfig.commandsInstallations || []).map(item => {
    // Support both {agent, level} objects and simple agent strings (backward compatibility)
    const agent = typeof item === 'string' ? item : item.agent;
    const level = typeof item === 'string' ? 'project' : (item.level || 'project');
    const displayName = getAgentDisplayName(agent);
    const dir = getCommandsDirForAgent(agent, level, projectPath);
    return `${displayName} (${dir})`;
  }).join(', ');

  if (cmdResult.totalErrors === 0) {
    cmdSpinner.succeed((messages.installedCommands || 'Installed {count} commands to: {locations}')
      .replace('{count}', cmdResult.totalInstalled)
      .replace('{locations}', cmdLocations));
  } else {
    cmdSpinner.warn((messages.installedCommandsWithErrors || 'Installed {count} commands with {errors} errors')
      .replace('{count}', cmdResult.totalInstalled)
      .replace('{errors}', cmdResult.totalErrors));
  }
}

/**
 * Get summary of installed skills and commands
 *
 * @param {Object} results - Installation results
 * @returns {Object} Summary object
 */
export function getInstallationSummary(results) {
  return {
    skills: {
      count: results.skills?.length || 0,
      names: results.skills || []
    },
    commands: {
      count: results.commands?.length || 0,
      names: results.commands || []
    },
    errors: {
      count: results.errors?.length || 0,
      messages: results.errors || []
    }
  };
}

export default {
  installSkills,
  installCommands,
  getInstallationSummary
};
