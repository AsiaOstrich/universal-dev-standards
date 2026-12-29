/**
 * Desired State Calculator
 * Computes the expected file state from manifest configuration + registry data.
 *
 * Given a manifest (what the user chose to install) and the standards registry
 * (what the current UDS version ships), this module produces a UDSState object
 * describing every file that should exist in the project.
 */

import { nextSkillMap } from '../utils/skill-map.js';
import { join, basename } from 'path';
import { getAllStandards, getStandardSource, findOption, getOptionSource } from '../utils/registry.js';
import { getInstalledFormats } from '../core/installed-formats.js';
import {
  resolveToolKey,
  SUPPORTED_AI_TOOLS,
  LEGACY_TOOL_MAPPINGS,
  MANIFEST_OPTION_BINDINGS,
  OPTIONS_INSTALL_DIR
} from '../core/constants.js';
import {
  resolveIntegrationTargetFile,
  buildToolIntegrationConfig,
  generateIntegrationContent,
  extractMarkedContent,
  generateAgentsMdSummary,
  buildAgentsMdSummaryConfig
} from '../utils/integration-generator.js';
import { PathResolver } from '../core/paths.js';
import { projectRelative } from './relative-path.js';
import { computeFileHash } from '../utils/hasher.js';
import { createHash } from 'crypto';
import {
  getSkillsDirForAgent,
  getCommandsDirForAgent,
  getCommandFileExtension
} from '../config/ai-agent-paths.js';
import {
  getAvailableSkillNames,
  getAvailableCommandNames,
  resolveSkillFiles,
  computeSkillContentHash,
  resolveCommandContent,
  computeCommandContentHash
} from '../utils/skills-installer.js';
import { MARKETPLACE_NAMES_SENTINEL } from '../core/manifest.js';
import { selectSkillNames } from '../utils/skill-selection.js';
import { capabilityTierOfManifest, localOverlayRoot } from '../utils/capability-layers.js';

/**
 * @typedef {Object} FileEntry
 * @property {string} relativePath - Path relative to project root
 * @property {string|null} hash - Expected sha256 hash (null if unknown)
 * @property {number|null} size - Expected file size (null if unknown)
 * @property {string} category - 'standard'|'option'|'integration'|'skill'|'command'|'hook'|'manifest'
 * @property {string|null} sourcePath - Absolute path to source file
 * @property {Object} metadata - Additional info (toolName, standardId, etc.)
 */

/**
 * @typedef {Object} UDSState
 * @property {Map<string, FileEntry>} standards - .standards/*.ai.yaml files
 * @property {Map<string, FileEntry>} options - .standards/options/**\/*.ai.yaml files
 * @property {Map<string, FileEntry>} integrations - CLAUDE.md, .cursorrules, etc.
 * @property {Map<string, FileEntry>} skills - .claude/skills/** etc.
 * @property {Map<string, FileEntry>} commands - .claude/commands/** etc.
 * @property {Map<string, FileEntry>} hook - .husky/pre-commit entries
 * @property {Object} manifest - Expected manifest content
 */

/**
 * Calculate the desired state for a project based on its manifest.
 *
 * @param {string} projectPath - Project root path
 * @param {Object} manifest - Migrated manifest (at latest schema)
 * @returns {UDSState}
 */
export function calculateDesiredState(projectPath, manifest) {
  const state = {
    standards: new Map(),
    options: new Map(),
    integrations: new Map(),
    skills: new Map(),
    commands: new Map(),
    hook: new Map(),
    manifest: manifest
  };

  // 1. Standards files
  calculateStandards(state, manifest);

  // 2. Option files
  calculateOptions(state, manifest);

  // 2b. Extension files (locale/language/framework add-ons)
  calculateExtensions(state, manifest);

  // 3. Integration files (CLAUDE.md, .cursorrules, etc.)
  calculateIntegrations(state, manifest, projectPath);

  // 4. Skills
  calculateSkills(state, projectPath, manifest);

  // 5. Commands
  calculateCommands(state, projectPath, manifest);

  return state;
}

/**
 * Calculate expected standard files.
 */
function calculateStandards(state, manifest) {
  const formats = getInstalledFormats(manifest.format); // wire:calculator-standards-formats
  const allStandards = getAllStandards();

  for (const standardId of (manifest.standards || [])) {
    // Skip option file paths — they are handled by calculateOptions, not this function.
    // Option paths look like "ai/options/commit-message/english.ai.yaml".
    if (standardId.includes('/options/') || standardId.startsWith('options/')) continue;

    // Primary lookup: match by registry ID
    let registryEntry = allStandards.find(s => s.id === standardId);

    // Fallback: legacy path-format manifest entry (e.g. "ai/standards/foo.ai.yaml").
    // Handles manifests that have not yet been migrated to v3.4.0 ID format.
    if (!registryEntry && (standardId.includes('/') || standardId.includes('.'))) {
      registryEntry = allStandards.find(s => {
        const src = s.source;
        const paths = typeof src === 'string'
          ? [src]
          : Object.values(src || {}).filter(p => typeof p === 'string');
        return paths.some(p => p === standardId || basename(p) === basename(standardId));
      });
    }

    if (!registryEntry) continue;

    // `format: both` installs the human and the AI copy of every standard, so it expects both files. Reading
    // `both` as if it were one format resolved only the human copy and planned to delete every AI copy (XSPEC-483).
    for (const fileFormat of formats) {
      const source = getStandardSource(registryEntry, fileFormat);
      if (!source) continue;

      // Target path in .standards/
      const fileName = basename(source);
      const relativePath = `.standards/${fileName}`;

      // Resolve source to absolute path
      const absSource = PathResolver.getStandardSource(source);

      // Compute hash from source if available
      let hash = null;
      let size = null;
      if (absSource) {
        const hashInfo = computeFileHash(absSource);
        if (hashInfo) {
          hash = hashInfo.hash;
          size = hashInfo.size;
        }
      }

      state.standards.set(relativePath, {
        relativePath,
        hash,
        size,
        category: 'standard',
        sourcePath: absSource,
        metadata: { standardId, format: fileFormat, registryEntry }
      });
    }
  }
}

/**
 * Calculate expected option files.
 *
 * `manifest.options` is flat — `{ workflow: 'github-flow', test_levels: [...] }` —
 * and the registry nests options under a standard id and a category key whose
 * name is not always the same word (`test_levels` vs `test_level`). This function
 * used to iterate the manifest as if its keys were *standard ids*, look up a
 * standard named `workflow`, find none, and `continue`. It therefore produced an
 * **empty** desired option set for every adopter repo, and every installed option
 * file diffed as "no longer in desired state" — including files the manifest had
 * explicitly selected. EngramGraph's plan proposed deleting all seven of the
 * options its own manifest names. (XSPEC-343 R2)
 *
 * The desired path is flat too: the installer copies into `.standards/options`,
 * not into a `<standardId>/<categoryKey>/` tree.
 */
function calculateOptions(state, manifest) {
  const formats = getInstalledFormats(manifest.format); // wire:calculator-options-formats
  const allStandards = getAllStandards();

  if (!manifest.options) return;

  for (const binding of MANIFEST_OPTION_BINDINGS) {
    const key = binding.manifestKeys.find(k => manifest.options[k] != null);
    if (!key) continue;

    const registryEntry = allStandards.find(s => s.id === binding.standardId);
    if (!registryEntry) continue;

    const selection = manifest.options[key];
    const selections = Array.isArray(selection) ? selection : [selection];

    for (const optionId of selections) {
      if (typeof optionId !== 'string') continue;

      const option = findOption(registryEntry, binding.categoryKey, optionId);
      if (!option) continue;

      // As for the standards: `format: both` installs each option in both formats (XSPEC-483).
      for (const fileFormat of formats) {
        const source = getOptionSource(option, fileFormat);
        if (!source) continue;

        const relativePath = `${OPTIONS_INSTALL_DIR}/${basename(source)}`;
        const absSource = PathResolver.getStandardSource(source);

        let hash = null;
        let size = null;
        if (absSource) {
          const hashInfo = computeFileHash(absSource);
          if (hashInfo) {
            hash = hashInfo.hash;
            size = hashInfo.size;
          }
        }

        state.options.set(relativePath, {
          relativePath,
          hash,
          size,
          category: 'option',
          sourcePath: absSource,
          metadata: { standardId: binding.standardId, categoryKey: binding.categoryKey, optionId, format: fileFormat }
        });
      }
    }
  }
}

/**
 * Calculate expected extension files.
 *
 * `manifest.extensions` records add-ons installed alongside the standards —
 * locale packs (`extensions/locales/zh-tw.md`), language style guides, framework
 * patterns — copied flat into `.standards/` by the installer.
 *
 * The calculator had no branch for them at all: the word "extensions" appeared
 * exactly once in the whole reconciler, in the scanner's empty initialiser. So
 * every installed extension fell outside the desired state and was proposed for
 * deletion, while `manifest.extensions` went on listing it. Three repos lost
 * their 717-line Traditional Chinese locale pack to this before it was noticed —
 * including one where the removal was applied and committed. (XSPEC-343 R2)
 */
function calculateExtensions(state, manifest) {
  for (const source of (manifest.extensions || [])) {
    if (typeof source !== 'string' || !source) continue;

    const relativePath = `.standards/${basename(source)}`;
    const absSource = PathResolver.getStandardSource(source);

    let hash = null;
    let size = null;
    if (absSource) {
      const hashInfo = computeFileHash(absSource);
      if (hashInfo) {
        hash = hashInfo.hash;
        size = hashInfo.size;
      }
    }

    state.standards.set(relativePath, {
      relativePath,
      hash,
      size,
      category: 'standard',
      sourcePath: absSource,
      metadata: { extensionSource: source }
    });
  }
}

/**
 * Compute the block hash generation would produce for this tool right now,
 * using the same builder (`buildToolIntegrationConfig`) and generator
 * (`generateIntegrationContent`) `--apply`/`uds update` themselves use.
 *
 * Hashed the same way `computeIntegrationBlockHash` (hasher.js) hashes an
 * actual on-disk file — extract the marker block, trim, sha256 — so the two
 * are directly comparable. Never throws: generation can fail for reasons
 * outside this module's control (an incomplete/mocked registry, a tool this
 * process cannot resolve, etc.), and the correct response to "cannot compute
 * an expected hash" is `null` — diffIntegrations already knows how to treat
 * that the same as before this fix (always migrate_block), not to crash the
 * whole state calculation over one tool.
 *
 * @param {Object} manifest
 * @param {string} toolName
 * @param {string} format
 * @param {string} projectPath
 * @returns {string|null}
 */
function computeExpectedIntegrationBlockHash(manifest, toolName, format, projectPath) {
  try {
    const config = { ...buildToolIntegrationConfig(manifest, toolName), format: manifest.format || 'ai' };
    const skillMap = nextSkillMap(toolName, resolveIntegrationTargetFile(toolName, manifest), config.language, projectPath); // wire:plan-expects-skill-map
    const generated = generateIntegrationContent({ ...config, tool: toolName, skillMap });
    const { content: blockContent } = extractMarkedContent(generated, format);
    if (!blockContent) return null;
    return `sha256:${createHash('sha256').update(blockContent).digest('hex')}`;
  } catch {
    return null;
  }
}

/**
 * The same block-hash computation as computeExpectedIntegrationBlockHash,
 * for the OTHER AGENTS.md producer (the universal summary — see
 * isAgentsMdGenuinelyToolOwned's docblock for why there are two).
 *
 * @param {Object} manifest
 * @returns {string|null}
 */
function computeExpectedAgentsMdSummaryHash(manifest) {
  try {
    const generated = generateAgentsMdSummary(buildAgentsMdSummaryConfig(manifest));
    const { content: blockContent } = extractMarkedContent(generated, 'markdown');
    if (!blockContent) return null;
    return `sha256:${createHash('sha256').update(blockContent).digest('hex')}`;
  } catch {
    return null;
  }
}

/**
 * Whether `toolName` is a tool the project actually selected, as opposed to
 * one `resolveToolKey` happened to resolve an entry to because a filename
 * collided.
 *
 * AGENTS.md is the one case in `SUPPORTED_AI_TOOLS` where this distinction
 * matters: it is opencode's per-tool file, but it is ALSO the generic
 * "universal AGENTS.md summary" target that `generateAgentsMd` writes for
 * ANY project regardless of which AI tools are selected (`uds init` always
 * pushes 'AGENTS.md' into `manifest.integrations` once that summary is
 * written — see init.js's `generateUniversalAgentsMd` call site — purely as
 * a "this file is UDS-managed" marker, not as a record of a tool choice).
 * `resolveToolKey('AGENTS.md')` resolves to 'opencode' regardless, because
 * that is simply the first (only) tool whose default file matches.
 *
 * Every other file in `SUPPORTED_AI_TOOLS` maps 1:1 to exactly one tool, so
 * this check is only ever consulted for opencode/AGENTS.md; it is written
 * generically in case that ever changes.
 *
 * Confirmed as a real bug, not a hypothetical: `uds init` (aiTools:
 * ['claude-code'] only) followed immediately by `uds update --apply` — zero
 * manifest edits, zero version change, nothing to reconcile — silently
 * replaced AGENTS.md's content, because `calculateIntegrations` treated the
 * bare tracking marker as evidence opencode was selected. Confirmed in
 * production on two real adopters (asiaostrich-telemetry-server,
 * EngramGraph) and dev-platform's own `.standards/` install, all three with
 * `aiTools` containing no codex/opencode entry.
 *
 * @param {string} toolName - Tool key to check (e.g. 'opencode')
 * @param {Object} manifest - Project manifest
 * @returns {boolean}
 */
function isToolGenuinelySelected(toolName, manifest) {
  return (manifest.aiTools || []).some((t) => (LEGACY_TOOL_MAPPINGS[t] || t) === toolName);
}

/**
 * Which integrations the manifest says are in use: tool keys or file paths.
 *
 * `manifest.integrations` is the declared list, but it is not the only record. An adopter manifest with
 * `integrations: []`, `aiTools: ['claude-code']` and an `integrationBlockHashes` entry for CLAUDE.md produced
 * an EMPTY desired set, so `uds update --plan` proposed "integration no longer configured, removing UDS block"
 * while `uds check` called the same project compliant (issue #269; an empty array is a different shape from
 * the file-name one XSPEC-343 R1 handled).
 *
 * When the list is empty or absent, fall back to the two other records of the same fact - `aiTools` (the
 * declared configuration; update.js's orphan-hash pruning already treats it as the source of truth) and the
 * files `integrationBlockHashes` says UDS wrote a block into. A non-empty `integrations` is used as written:
 * this is a fallback for a missing declaration, not a second opinion on a present one. A genuinely removed
 * integration has none of the three, so it is still proposed for removal.
 *
 * @param {Object} manifest
 * @returns {string[]} tool keys or file paths, in the shapes `resolveToolKey` accepts
 */
function integrationEntriesOf(manifest) {
  const declared = manifest.integrations;
  if (Array.isArray(declared) && declared.length > 0) return declared;
  const fromAiTools = (manifest.aiTools || []).map((t) => LEGACY_TOOL_MAPPINGS[t] || t);
  const fromBlockHashes = Object.keys(manifest.integrationBlockHashes || {});
  return [...fromAiTools, ...fromBlockHashes];
}

/**
 * Calculate expected integration files.
 * For integrations we track the UDS marker block, not the entire file.
 */
function calculateIntegrations(state, manifest, projectPath) {
  const seenTools = new Set();
  for (const entry of integrationEntriesOf(manifest)) {
    // Accept both shapes. `manifest.integrations` is normalised to tool keys by
    // the v3.5.0 migration, but a repo whose manifest has not been re-read and
    // rewritten still holds file paths — and treating those as unknown tools
    // silently produced an EMPTY desired state for integrations, which the
    // reconciler then read as "delete CLAUDE.md's UDS block". Twenty of
    // twenty-one adopter repos were in that state on 2026-07-30.
    //
    // Tolerating the legacy shape here rather than relying on migration alone
    // is deliberate: the failure mode is silent and destructive, and the reader
    // is the last place that can still tell the difference.
    const toolName = resolveToolKey(entry);
    const toolConfig = toolName ? SUPPORTED_AI_TOOLS[toolName] : null;
    if (!toolConfig) continue;
    // Two entries can name the same tool (`aiTools: ['claude-code']` plus a recorded `CLAUDE.md` block hash).
    if (seenTools.has(toolName)) continue;
    seenTools.add(toolName);

    // XSPEC-418 R2/R3: the desired path is the tool's ACTUAL target, not always
    // its default file — a local-target claude-code install's desired state
    // must say CLAUDE.local.md, or `--apply`/`--plan` (and their orphan
    // detection) would treat that file as unmanaged and CLAUDE.md as desired.
    const relativePath = resolveIntegrationTargetFile(toolName, manifest) || toolConfig.file;

    // See isToolGenuinelySelected's docblock. `relativePath === 'AGENTS.md'`
    // rather than `toolName === 'opencode'`: correct either way today (only
    // opencode's file is 'AGENTS.md'), but this is the actual thing that
    // matters — which FILE is ambiguous — should another tool ever share it.
    // `uds init --no-agents-md`: nothing is wanted at the root AGENTS.md, so nothing is planned for it.
    if (relativePath === 'AGENTS.md' && manifest.agentsMd === 'off') continue; // wire:no-agents-md-not-desired

    if (relativePath === 'AGENTS.md' && !isToolGenuinelySelected(toolName, manifest)) {
      if (!manifest.generateAgentsMd) continue; // Not wanted at all; nothing to track.
      state.integrations.set(relativePath, {
        relativePath,
        hash: computeExpectedAgentsMdSummaryHash(manifest),
        size: null,
        category: 'integration',
        sourcePath: null,
        metadata: {
          toolName: null,
          // Read by plan-executor.js's executeMigrateBlock to pick the
          // matching writer (writeAgentsMdSummary, not writeIntegrationFile).
          generator: 'summary',
          format: 'markdown',
          toolCategory: null,
          supports: []
        }
      });
      continue;
    }

    state.integrations.set(relativePath, {
      relativePath,
      // XSPEC adopter-report Q6: this used to be a hardcoded `null` ("hashes
      // are computed after generation"), which is why diffIntegrations could
      // never tell "content already matches" from "content differs" and
      // unconditionally produced migrate_block — `--plan` never converged,
      // even immediately after `--apply`. Actually generating the content
      // ahead of time (the same generation `--apply` itself runs) gives a
      // real hash to compare against the actual file's block hash.
      hash: computeExpectedIntegrationBlockHash(manifest, toolName, toolConfig.format, projectPath),
      size: null,
      category: 'integration',
      sourcePath: null,  // Generated, not copied from source
      metadata: {
        toolName,
        format: toolConfig.format,
        toolCategory: toolConfig.category,
        supports: toolConfig.supports
      }
    });
  }
}

/**
 * Calculate expected skill files.
 *
 * The desired set is **what this UDS version ships**, not `manifest.skills.names`.
 * That field is written once by `init` and by no other code path — across five UDS
 * upgrades it stayed frozen at its original 32 entries while the shipped set grew
 * to 55, so every skill installed after init counted as "not desired" and was
 * proposed for deletion. `uds update` always installs the full set (every call site
 * passes `skillNames = null`), so the shipped list *is* the desired list.
 * (XSPEC-343 R1/R2 — 40 of machine-setup's 86 proposed deletions.)
 *
 * "What this UDS ships" is narrowed per tool folder by `selectSkillNames` (#298): optional skills the project
 * has not asked for are not desired, skills the project removed are not desired, and an optional skill that is
 * already in the folder stays desired. The installer asks the same function.
 */
function calculateSkills(state, projectPath, manifest) {
  const skills = manifest.skills;
  if (!skills || !skills.installed) return;

  // Marketplace installs live inside the plugin, not the project. There is no
  // project-level desired state to compute, and computing one would mark every
  // on-disk skill for deletion.
  if (skills.location === 'marketplace' || (skills.names || []).includes(MARKETPLACE_NAMES_SENTINEL)) return;

  const shippedSkillNames = getAvailableSkillNames();
  if (shippedSkillNames.length === 0) {
    // An empty shipped list means the source tree is unreadable, not that the
    // project should hold no skills. Returning here would leave `desired` empty
    // and every installed skill would diff as a deletion — the failure mode this
    // whole function exists to prevent. Fail loudly instead.
    throw new Error(
      'Cannot compute desired skill state: the UDS skills source directory is empty or unreadable. ' +
      'Refusing to plan (an empty desired state would propose deleting every installed skill).'
    );
  }

  const installations = skills.installations || [];
  // The locale the project installed with; skills fall back to English per skill
  // when a locale variant is missing, which `resolveSkillFiles` handles.
  const skillsLocale = skills.locale || 'en';

  for (const installation of installations) {
    const { agent, level } = installation;
    const skillsDir = getSkillsDirForAgent(agent, level, projectPath);
    if (!skillsDir) continue;

    // The skills THIS tool's folder should hold: the one function the installer also asks (#298), so the
    // plan and the write cannot disagree about whether `open-work` or a removed skill belongs here.
    const skillNames = selectSkillNames({ shipped: shippedSkillNames, manifest, projectPath, agent, level }); // wire:plan-uses-skill-selection

    for (const skillName of skillNames) {
      // Each skill is a directory containing files; we track the directory marker
      const relativeBase = level === 'project'
        ? getRelativePath(projectPath, join(skillsDir, skillName))
        : null;

      if (relativeBase) {
        // Content hash of what installing this skill WOULD produce.
        //
        // Asked of `resolveSkillFiles` — the same function the installer writes
        // from — so the two answers cannot drift. Hashing the source directory
        // instead does not work: installing is not a verbatim copy (locale
        // selection, English frontmatter merged into localized SKILL.md,
        // subdirectories skipped), and a planner that computes it differently
        // from the installer reports every skill as changed on every upgrade.
        // (XSPEC-382 R1)
        // XSPEC-500: composed with the tier the manifest records (the plan works from a copy of the manifest that
        // already carries a tier change, so a plan for a new tier hashes what that tier WOULD install) and the
        // adopter's local overlay, exactly as the installer composes them.
        const resolved = resolveSkillFiles(skillName, skillsLocale, { // wire:plan-composes-layers
          capabilityTier: capabilityTierOfManifest(manifest),
          localOverlayRoot: localOverlayRoot({ projectPath, level })
        });
        state.skills.set(`skill:${agent}:${level}:${skillName}`, {
          relativePath: relativeBase,
          hash: resolved.error ? null : computeSkillContentHash(resolved.files),
          size: null,
          category: 'skill',
          sourcePath: null,
          metadata: { agent, level, skillName }
        });
      }
    }
  }
}

/**
 * Calculate expected command files.
 *
 * Same reasoning as calculateSkills: derive from what UDS ships, not from the
 * frozen `manifest.commands.names`. machine-setup's list said 31 while UDS
 * shipped 51. (XSPEC-343 R1/R2)
 */
function calculateCommands(state, projectPath, manifest) {
  const commands = manifest.commands;
  if (!commands || !commands.installed) return;
  // Commands are installed alongside skills and share their locale; fall back
  // to the skills locale, then English.
  const commandsLocale = commands.locale || manifest.skills?.locale || 'en';

  const commandNames = getAvailableCommandNames();
  if (commandNames.length === 0) {
    throw new Error(
      'Cannot compute desired command state: the UDS commands source directory is empty or unreadable. ' +
      'Refusing to plan (an empty desired state would propose deleting every installed command).'
    );
  }

  const installations = commands.installations || [];

  for (const installation of installations) {
    const { agent, level } = installation;
    const commandsDir = getCommandsDirForAgent(agent, level, projectPath);
    if (!commandsDir) continue;

    // The installed file carries the agent's extension; the key does not.
    const ext = getCommandFileExtension(agent);

    for (const commandName of commandNames) {
      const relativeBase = level === 'project'
        ? getRelativePath(projectPath, join(commandsDir, `${commandName}${ext}`))
        : null;

      if (relativeBase) {
        // Content hash of what installing this command WOULD produce, from the
        // same function the installer writes from. (XSPEC-382 R7)
        const resolvedCmd = resolveCommandContent(commandName, agent, commandsLocale);
        state.commands.set(`command:${agent}:${level}:${commandName}`, {
          relativePath: relativeBase,
          hash: resolvedCmd.error ? null : computeCommandContentHash(resolvedCmd.content),
          size: null,
          category: 'command',
          sourcePath: null,
          metadata: { agent, level, commandName }
        });
      }
    }
  }
}

/**
 * Get relative path from project root, converting absolute to relative.
 * @param {string} projectPath
 * @param {string} absPath
 * @returns {string}
 */
function getRelativePath(projectPath, absPath) {
  return projectRelative(projectPath, absPath); // `/` on every system (XSPEC-486 R4)
}
