/**
 * Unified Skills and Commands Installer
 *
 * Provides a unified interface for installing skills and slash commands
 * across all supported AI coding assistants.
 *
 * @version 1.0.0
 */

import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, copyFileSync, statSync, rmSync, unlinkSync } from 'fs';
import { dirname, join, basename } from 'path';
import { createHash } from 'crypto';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { parseFrontmatter, rebuildWithFrontmatter } from './skill-frontmatter.js';
import {
  getAgentConfig,
  getSkillsDirForAgent,
  getCommandsDirForAgent,
  getSkillsSupportedAgents,
  getCommandsSupportedAgents,
  getCommandFileExtension
} from '../config/ai-agent-paths.js';
import { computeDirectoryHashes, computeFileHash, normalizeLineEndings } from './hasher.js';
import { isLocalizedLocale } from './locale.js';
import { getSkillsSourceDir } from './skills-source.js';
import { rewriteOutsideLinks, createRepoPathProbe } from './skill-link-rewriter.js';
import { t } from '../i18n/messages.js';
import { selectSkillNamesForInstall } from './skill-selection.js';
import {
  composeSkillText,
  readTierOverlay,
  readLocalOverlay,
  localOverlayRoot,
  capabilityTierOfManifest,
  parseCapabilityTier
} from './capability-layers.js';
import { readManifest } from '../core/manifest.js';

// Get the CLI package root directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const CLI_ROOT = join(__dirname, '..', '..');
const BUNDLED_DIR = join(CLI_ROOT, 'bundled');

// getSkillsSourceDir now lives in skills-source.js so github.js resolves the same path.
// Its previous private copy here was the half that worked; the copy in github.js was not.

/**
 * Where this copy of UDS keeps the skill texts of a locale, or `null` when it keeps none.
 *
 * `null` is the answer that matters (XSPEC-468 R3). This lookup used to fall back to the English directory
 * on its own, so a copy of UDS without the locale pack installed English skills for `--locale zh-tw`, exit
 * code 0, and not one word about it: the same shape as `zh-CN` becoming English in XSPEC-451. Whoever asks
 * now learns the pack is absent and says so.
 *
 * The pack is part of the npm package (`cli/scripts/prepack.mjs` bundles `locales/` into
 * `bundled/locales/`), so an absent pack means an incomplete or damaged copy, not a missing network.
 *
 * @param {string} locale - e.g. 'zh-TW', 'zh-CN'
 * @returns {string|null}
 */
export function findLocalePackSkillsDir(locale) {
  if (!isLocalizedLocale(locale)) return null;

  // Try bundled path first (npm install)
  const bundledPath = join(BUNDLED_DIR, 'locales', locale, 'skills');
  if (existsSync(bundledPath)) {
    return bundledPath;
  }

  // Development environment fallback
  const devPath = join(CLI_ROOT, '..', 'locales', locale, 'skills');
  if (existsSync(devPath)) {
    return devPath;
  }

  return null;
}

/**
 * Whether the skill texts of `locale` are in this copy of UDS. Always true for English.
 * @param {string} locale
 * @returns {boolean}
 */
export function isLocalePackAvailable(locale) {
  return !isLocalizedLocale(locale) || findLocalePackSkillsDir(locale) !== null;
}

/**
 * Get the localized Commands source directory for a given locale.
 * Falls back to the English commands directory if the localized path does not exist.
 * @param {string} locale - Locale identifier (e.g., 'zh-TW', 'zh-CN', 'en')
 * @returns {string} Path to commands source directory for the locale
 */
function getLocalizedCommandsSourceDir(locale) {
  const enDir = join(getSkillsSourceDir(), 'commands');
  if (!isLocalizedLocale(locale)) {
    return enDir;
  }

  // Try bundled path first (npm install)
  const bundledPath = join(BUNDLED_DIR, 'locales', locale, 'skills', 'commands');
  if (existsSync(bundledPath)) {
    return bundledPath;
  }

  // Development environment fallback
  const devPath = join(CLI_ROOT, '..', 'locales', locale, 'skills', 'commands');
  if (existsSync(devPath)) {
    return devPath;
  }

  // Locale directory not found, fall back to English
  return enDir;
}

const SKILLS_LOCAL_DIR = getSkillsSourceDir();
const COMMANDS_LOCAL_DIR = join(SKILLS_LOCAL_DIR, 'commands');

/**
 * Get list of available skill names from local directory
 * @returns {string[]} Array of skill names
 */
export function getAvailableSkillNames() {
  if (!existsSync(SKILLS_LOCAL_DIR)) {
    return [];
  }

  try {
    return readdirSync(SKILLS_LOCAL_DIR)
      .filter(item => {
        const itemPath = join(SKILLS_LOCAL_DIR, item);
        if (!statSync(itemPath).isDirectory()) return false;
        // A skill is a directory containing SKILL.md. Defining it positively rather than
        // by a deny-list matters: `skills/` also holds agents/, workflows/, ai/, tools/
        // and _shared/, which belong to other installers. The old deny-list named only
        // some of them, so the rest were treated as skills whose SKILL.md "failed to
        // install" — 5 phantom failures that failed the whole install transaction.
        // A new sibling directory now costs nothing; under a deny-list it would break
        // installation until someone remembered to add it.
        return existsSync(join(itemPath, 'SKILL.md'));
      });
  } catch {
    return [];
  }
}

/**
 * Every directory name in the skills source tree, including the ones that are not
 * skills (`_shared`, `agents`, `ai`, `commands`, `tools`, `workflows`).
 *
 * Used as a provenance test: if a directory in an adopter's skills folder has a
 * counterpart here, UDS put it there. If it does not, UDS did not — it is either
 * an adopter's own skill or an artefact of a UDS version too old to reason about,
 * and deleting it is not this tool's call to make.
 *
 * The distinction matters because an older CLI copied the non-skill siblings in
 * by mistake, so a strict "is it a skill we ship" test would leave those behind
 * while a naive "is it in the skills folder" test deletes hand-written skills.
 * dev-platform has fourteen of those. (XSPEC-343 R2)
 *
 * @returns {Set<string>} Directory names present in the skills source tree
 */
export function getSkillsSourceEntryNames() {
  if (!existsSync(SKILLS_LOCAL_DIR)) {
    return new Set();
  }
  try {
    return new Set(
      readdirSync(SKILLS_LOCAL_DIR, { withFileTypes: true })
        // Dot folders are settings, not skills (skills/.claude-plugin holds the plugin manifest, 2026-10-21).
        .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
        .map((e) => e.name)
    );
  } catch {
    return new Set();
  }
}

/**
 * Get list of available command names from local directory
 * @returns {string[]} Array of command names (without .md extension)
 */
export function getAvailableCommandNames() {
  if (!existsSync(COMMANDS_LOCAL_DIR)) {
    return [];
  }

  // Files to exclude from command list
  const EXCLUDED_FILES = ['README.md', 'COMMAND-FAMILY-OVERVIEW.md'];

  try {
    return readdirSync(COMMANDS_LOCAL_DIR)
      .filter(file => file.endsWith('.md') && !EXCLUDED_FILES.includes(file))
      .map(file => basename(file, '.md'));
  } catch {
    return [];
  }
}

/**
 * Install skills for a specific AI agent
 * @param {string} agent - Agent identifier (e.g., 'opencode', 'cursor')
 * @param {string} level - 'user' or 'project'
 * @param {string[]} skillNames - Array of skill names to install (null = the project's default set, see skill-selection.js)
 * @param {string} projectPath - Project root path (required for project level)
 * @param {string} locale - Locale for skill content (default: 'en')
 * @param {Object} [options]
 * @param {string} [options.capabilityTier] - the capability tier to compose the skills for (XSPEC-500). Without it
 *        the tier the project's manifest records is used, and a project that records none gets the default.
 * @returns {Object} Installation result
 */
export async function installSkillsForAgent(agent, level, skillNames = null, projectPath = null, locale = 'en', options = {}) {
  const config = getAgentConfig(agent);
  if (!config || !config.skills) {
    return {
      success: false,
      agent,
      level,
      error: `Agent '${agent}' does not support skills installation`,
      installed: [],
      errors: []
    };
  }

  // Get target directory
  const targetDir = getSkillsDirForAgent(agent, level, projectPath);
  if (!targetDir) {
    return {
      success: false,
      agent,
      level,
      error: `Could not determine target directory for ${agent} at ${level} level`,
      installed: [],
      errors: []
    };
  }

  // Ensure target directory exists
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Get skills to install.
  //
  // An explicit list is installed as given: the reconciler passes the set its plan already chose, and
  // `--add-skill` names the one skill it adds. `null` means "the project's default set" - shipped, minus the
  // optional skills the project has not asked for, minus the ones it removed (issue #298) - and it is
  // decided by the same function the reconciler's plan asks, so a plan cannot promise a different set than
  // this writes. Every `installSkills*(..., null, ...)` call in init, update and config lands here.
  const availableSkills = getAvailableSkillNames();
  const toInstall = skillNames || selectSkillNamesForInstall({ shipped: availableSkills, projectPath, agent, level }); // wire:install-uses-skill-selection

  const results = {
    success: true,
    agent,
    level,
    targetDir,
    installed: [],
    errors: [],
    fileHashes: {}, // New: file hashes for installed skills
    // List of skill names that requested a localized variant but fell back to
    // the English source because no locale variant exists for them.
    // Populated only when `locale` is a localized locale (not 'en').
    localeFallbacks: []
  };

  // XSPEC-500 R3: the tier is decided once per run, by the caller (init, the reconciler) when it has just chosen
  // one, otherwise by what the project recorded. Never by the name of a model.
  const capabilityTier = tierForInstall(options.capabilityTier, projectPath);
  const overlayRoot = localOverlayRoot({ projectPath, level });

  for (const skillName of toInstall) {
    const result = installSingleSkill(skillName, targetDir, locale, { capabilityTier, localOverlayRoot: overlayRoot }); // wire:install-composes-layers
    if (result.success) {
      results.installed.push(skillName);
      if (result.fallbackToEn) {
        results.localeFallbacks.push(skillName);
      }
    } else {
      results.errors.push({ skill: skillName, error: result.error });
      results.success = false;
    }
  }

  // Write manifest
  if (results.installed.length > 0) {
    writeSkillsManifestForAgent(agent, level, targetDir, locale);

    // Compute file hashes for tracking
    // Key format: agent/level/skillName/filename (e.g., "opencode/project/commit-standards/SKILL.md")
    //
    // XSPEC-454 R2: only the skills THIS run installed are recorded. This used to hash the whole
    // target directory, so everything that happened to sit in `.claude/skills/` — the adopter's own
    // skills, and the `agents/`, `workflows/`, `_shared/` folders an old CLI copied in by mistake —
    // became "files UDS installed". `uds update` later (rightly) deleted the old strays but kept their
    // records, and `uds check` listed 26 of them as missing. A record has to mean "UDS wrote this".
    // `.manifest.json` is deliberately not recorded either: it is UDS's own bookkeeping, rewritten by
    // every install, and nothing a user edits — a hash of it could only ever raise a false alarm.
    const baseKey = `${agent}/${level}`;
    results.fileHashes = {};
    for (const name of results.installed) {
      Object.assign(results.fileHashes, computeDirectoryHashes(join(targetDir, name), `${baseKey}/${name}`));
    }
  }

  return results;
}

// parseFrontmatter / rebuildWithFrontmatter live in ./skill-frontmatter.js (no dependencies, so scripts at the
// repo root can import them without installing the CLI's packages); imported above and re-exported here, so every existing importer keeps working.
export { parseFrontmatter, rebuildWithFrontmatter };
/**
 * Merge required Claude Code frontmatter fields from the English source
 * into an installed localized SKILL.md.
 *
 * The English source contains fields like `name`, `allowed-tools`, `scope`,
 * `argument-hint`, and `disable-model-invocation` that Claude Code needs
 * to function. Translated SKILL.md files typically lack these fields.
 *
 * @param {string} enSourceDir - English source directory for the skill
 * @param {string} targetDir - Target directory where translated SKILL.md is installed
 */
function mergeSkillFrontmatter(enSourceDir, targetDir) {
  const enSkillPath = join(enSourceDir, 'SKILL.md');
  const targetSkillPath = join(targetDir, 'SKILL.md');

  if (!existsSync(enSkillPath) || !existsSync(targetSkillPath)) {
    return;
  }

  const enContent = readFileSync(enSkillPath, 'utf-8');
  const enParsed = parseFrontmatter(enContent);
  if (!enParsed) return;

  // Fields required by Claude Code that must come from English source
  const REQUIRED_FIELDS = ['name', 'allowed-tools', 'scope', 'argument-hint', 'disable-model-invocation'];

  const fieldsToMerge = {};
  for (const field of REQUIRED_FIELDS) {
    if (enParsed.frontmatter[field] !== undefined) {
      fieldsToMerge[field] = enParsed.frontmatter[field];
    }
  }

  if (Object.keys(fieldsToMerge).length === 0) return;

  const targetContent = readFileSync(targetSkillPath, 'utf-8');
  const rebuilt = rebuildWithFrontmatter(targetContent, fieldsToMerge);
  writeFileSync(targetSkillPath, rebuilt);
}

/**
 * Install a single skill to a target directory.
 *
 * When `locale` requests a localized variant but no localized directory exists
 * for the requested skill, the function silently copies the English source and
 * sets `fallbackToEn: true` on the result so callers can surface a WARN at the
 * end of the install run (XSPEC-239 §Req-3 / P1-CLI-1).
 *
 * @param {string} skillName - Skill name
 * @param {string} targetBaseDir - Target base directory
 * @param {string} locale - Locale for skill content (default: 'en')
 * @returns {{success: boolean, skillName: string, path?: string, error?: string, fallbackToEn?: boolean}} Result
 */
/**
 * Resolve what installing a skill would put on disk, without writing anything.
 *
 * This is THE definition of a skill's installed content, and it exists as one
 * function because both the installer and the reconciler need that answer.
 * XSPEC-382 R1 originally proposed hashing the source directory on both sides
 * and letting the existing comparison work. Measurement killed that: installing
 * is not a verbatim copy. Three things sit in between, any one of them fatal to
 * a source-directory hash —
 *
 *   1. a localized SKILL.md gets English frontmatter fields merged in, so the
 *      installed file matches no source file (measured: brainstorm-assistant is
 *      23,866 bytes installed against a 23,753-byte zh-TW source);
 *   2. the source directory is chosen at runtime by locale with fallback to
 *      English per skill, so there is no single path to hash;
 *   3. subdirectories are skipped, making the install a strict subset.
 *
 * The alternative was a second copy of this logic inside the planner. That is
 * the arrangement this file has already been bitten by twice; two copies answer
 * differently the first time one changes, and a planner that disagrees with the
 * installer reports every skill as changed on every upgrade — worse than the
 * no-signal it replaced, because a false signal is indistinguishable from a
 * real one.
 *
 * All 514 installable files are UTF-8 text (508 .md, 5 .yaml, 1 .json), checked
 * by decoding every one of them, so reading content as a string is lossless.
 *
 * @param {string} skillName
 * @param {string} locale
 * @param {Object} [options] XSPEC-500: what is composed onto the skill body
 * @param {string} [options.capabilityTier] - add this tier's overlay (`tiers/<tier>.md`) after the body. Without it
 *        no tier overlay is added.
 * @param {string|null} [options.localOverlayRoot] - a `.uds` folder; the adopter's own overlay for this skill
 *        (`skill-overlays/<skill>.md`) is added last. The installer reads it and never writes it (only `uds skill-rewrite` does, when run).
 * @returns {{files: Array<{name: string, content: string}>, fallbackToEn: boolean, error: string|null}}
 */
export function resolveSkillFiles(skillName, locale = 'en', options = {}) {
  const enSourceDir = join(SKILLS_LOCAL_DIR, skillName);

  let sourceDir = enSourceDir;
  let needsFrontmatterMerge = false;
  let fallbackToEn = false;

  if (isLocalizedLocale(locale)) {
    const packDir = findLocalePackSkillsDir(locale);
    const localizedSkillDir = packDir ? join(packDir, skillName) : null;
    if (localizedSkillDir && existsSync(localizedSkillDir)) {
      sourceDir = localizedSkillDir;
      needsFrontmatterMerge = true;
    } else {
      fallbackToEn = true;
    }
  }

  if (!existsSync(sourceDir)) {
    return { files: [], fallbackToEn, error: `Skill not found: ${skillName}` };
  }

  // Per-FILE fallback to English, not per-skill.
  //
  // A locale pack that has SKILL.md but not its companion files used to install
  // just the SKILL.md, leaving the companions uninstalled entirely. Measured:
  // 4 of 59 localized skills in zh-TW and 5 of 59 in zh-CN are short of the
  // English source, and two of those gaps are REFERENCED — the zh-TW
  // `dev-workflow-guide/SKILL.md` points at `workflow-phases.md` three times
  // and `testing-guide/SKILL.md` at `test-skeleton-templates.md` three times,
  // neither of which the locale pack ships. Those installs shipped a document
  // pointing at files that were never going to be there.
  //
  // Taking the union — locale file where it exists, English where it does not —
  // is also what makes the content comparison usable: without it those skills
  // would report as changed on every upgrade forever. (XSPEC-382 R7)
  const names = new Map(); // fileName -> { path: absolute source path, repoPath: where that file sits in the UDS repo }
  const collect = (dir, repoDir) => {
    if (!existsSync(dir)) return;
    for (const fileName of readdirSync(dir)) {
      const sourcePath = join(dir, fileName);
      // Subdirectories are skipped — matching what the installer has always done.
      if (statSync(sourcePath).isDirectory()) continue;
      if (!names.has(fileName)) names.set(fileName, { path: sourcePath, repoPath: `${repoDir}/${fileName}` });
    }
  };
  // The repo location is what the relative links inside each file were written against (see rewriteOutsideLinks).
  const enRepoDir = `skills/${skillName}`;
  const localeRepoDir = sourceDir !== enSourceDir
    ? `locales/${basename(dirname(dirname(sourceDir)))}/skills/${skillName}`
    : null;
  collect(sourceDir, localeRepoDir || enRepoDir);   // locale first, so it wins
  if (sourceDir !== enSourceDir) collect(enSourceDir, enRepoDir);

  const files = [];
  for (const [name, source] of names) {
    files.push({ name, content: readFileSync(source.path, 'utf-8'), repoPath: source.repoPath });
  }

  if (needsFrontmatterMerge) {
    const skill = files.find((f) => f.name === 'SKILL.md');
    if (skill) {
      const merged = mergeFrontmatterContent(enSourceDir, skill.content);
      if (merged !== null) skill.content = merged;
    }
  }

  // XSPEC-500 R1: the tier overlay joins the body here, BEFORE the link rewrite below, because it is UDS's own text
  // and its links are written the way the body's are. Nothing is added when the skill ships no overlay for the tier,
  // so such a skill resolves to exactly what it did before capability layers existed.
  const skillFile = files.find((f) => f.name === 'SKILL.md');
  if (skillFile && options.capabilityTier) {
    const tierText = readTierOverlay(options.capabilityTier, sourceDir !== enSourceDir ? [sourceDir, enSourceDir] : [enSourceDir]);
    skillFile.content = composeSkillText(skillFile.content, [{ label: `capability-layer ${options.capabilityTier}`, text: tierText }]);
  }

  // Links that point out of the skill folder at places this install does not create (the UDS repo's `core/`,
  // `locales/`, another language's copy of the skill ...) become GitHub addresses; links that still land on a file
  // this install writes stay as they are. Done here, on the final content, so the installer writes it, the planner
  // hashes it and `uds check` compares against it from the one answer. (dev-platform #61)
  const siblingFiles = new Map(); // skill -> Set of file names its install writes
  const isInstalledSkillFile = (skill, fileName) => {
    if (!siblingFiles.has(skill)) {
      siblingFiles.set(skill, skill === skillName
        ? new Set(files.map((f) => f.name))
        : new Set(listSkillFileNames(skill, locale)));
    }
    return siblingFiles.get(skill).has(fileName);
  };
  const linkRewrites = [];
  for (const file of files) {
    if (!file.name.endsWith('.md')) continue;
    const report = rewriteOutsideLinks(file.content, { // wire:skill-links-rewritten
      skillName, sourcePath: file.repoPath, isInstalledSkillFile, repoPathExists: udsRepoPathExists
    });
    file.content = report.text;
    linkRewrites.push({
      file: file.name, rewritten: report.rewritten, kept: report.kept,
      unresolved: report.unresolved, leftAlone: report.leftAlone
    });
  }

  // XSPEC-500 R4: the adopter's own overlay goes on last and AFTER the link rewrite: it is their text, and a link
  // in it that points into their own project must not be turned into a GitHub address of the UDS repo.
  if (skillFile && options.localOverlayRoot) {
    const local = readLocalOverlay(options.localOverlayRoot, skillName); // wire:local-overlay-composed
    skillFile.content = composeSkillText(skillFile.content, [{ label: 'local-overlay', text: local.text }]);
  }

  // Sorted so a hash over this list depends on content, not on directory order.
  files.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { files: files.map(({ name, content }) => ({ name, content })), fallbackToEn, error: null, linkRewrites };
}

/**
 * The tier an install composes for: the one the caller just chose, else the one the project's manifest records,
 * else the default. A project path that has no readable manifest (a first `uds init`) gets the default; `uds init`
 * passes its choice explicitly because the manifest is written after the skills.
 *
 * @param {string|undefined} explicit
 * @param {string|null} projectPath
 * @returns {'fast'|'standard'|'capable'}
 */
function tierForInstall(explicit, projectPath) {
  const chosen = parseCapabilityTier(explicit);
  if (chosen) return chosen;
  let manifest = null;
  if (projectPath) {
    try {
      manifest = readManifest(projectPath);
    } catch {
      manifest = null;
    }
  }
  return capabilityTierOfManifest(manifest);
}

/**
 * Whether a repo path (relative to the UDS repo root, posix) exists in the copy of UDS this CLI reads skills from:
 * the npm package's `bundled/` folder or, in a checkout, the repo. Three-valued, see `createRepoPathProbe`.
 */
const udsRepoPathExists = createRepoPathProbe([BUNDLED_DIR, join(CLI_ROOT, '..')]);

/**
 * The file names an install of `skillName` writes into its folder (locale file where there is one, English
 * otherwise; top-level files only). Empty when UDS does not ship that skill. Answers "will this sibling link
 * still land on a file?" for `resolveSkillFiles`, from the same source selection the install itself uses.
 *
 * @param {string} skillName
 * @param {string} locale
 * @returns {string[]}
 */
function listSkillFileNames(skillName, locale) {
  const enDir = join(SKILLS_LOCAL_DIR, skillName);
  if (!existsSync(join(enDir, 'SKILL.md'))) return []; // not a skill UDS installs (a folder like _shared, workflows)
  const names = new Set();
  const addFrom = (dir) => {
    if (!existsSync(dir)) return;
    for (const fileName of readdirSync(dir)) {
      if (!statSync(join(dir, fileName)).isDirectory()) names.add(fileName);
    }
  };
  if (isLocalizedLocale(locale)) {
    const packDir = findLocalePackSkillsDir(locale);
    if (packDir) addFrom(join(packDir, skillName));
  }
  addFrom(enDir);
  return [...names];
}

/**
 * Content hash of a resolved skill, over names and contents.
 *
 * Names are included: two skills with the same bodies under different filenames
 * are different installs, and a hash over contents alone would call a rename
 * "unchanged".
 *
 * Content is line-ending normalized before hashing (GitHub issue #155): the
 * counterpart on the actual-state side, `hashInstalledSkillDir` in
 * `reconciler/actual-state-scanner.js`, hashes files that were checked out
 * into the adopter's own repo and so may have been rewritten to CRLF by
 * `core.autocrlf=true` on Windows. Both sides must apply the same
 * normalization or every skill would report as changed on Windows, same as
 * the `.standards/*` hashes this issue was filed about — the two functions
 * only stay comparable by construction if they agree on this too, which is
 * why the paired tests in `skill-content-hash.test.js` exist.
 *
 * @param {Array<{name: string, content: string}>} files
 * @returns {string|null} `sha256:<hex>`, or null for an empty resolution
 */
export function computeSkillContentHash(files) {
  if (!files?.length) return null;
  const h = createHash('sha256');
  for (const f of files) {
    h.update(f.name);
    h.update('\0');
    h.update(normalizeLineEndings(f.content));
    h.update('\0');
  }
  return `sha256:${h.digest('hex')}`;
}

/**
 * The in-memory half of `mergeSkillFrontmatter`, so resolution and installation
 * agree by construction rather than by both being kept up to date.
 *
 * @returns {string|null} merged content, or null when there is nothing to merge
 */
function mergeFrontmatterContent(enSourceDir, targetContent) {
  const enSkillPath = join(enSourceDir, 'SKILL.md');
  if (!existsSync(enSkillPath)) return null;

  const enParsed = parseFrontmatter(readFileSync(enSkillPath, 'utf-8'));
  if (!enParsed) return null;

  const REQUIRED_FIELDS = ['name', 'allowed-tools', 'scope', 'argument-hint', 'disable-model-invocation'];
  const fieldsToMerge = {};
  for (const field of REQUIRED_FIELDS) {
    if (enParsed.frontmatter[field] !== undefined) {
      fieldsToMerge[field] = enParsed.frontmatter[field];
    }
  }
  if (Object.keys(fieldsToMerge).length === 0) return null;

  return rebuildWithFrontmatter(targetContent, fieldsToMerge);
}

function installSingleSkill(skillName, targetBaseDir, locale = 'en', composeOptions = {}) {
  const targetDir = join(targetBaseDir, skillName);

  const resolved = resolveSkillFiles(skillName, locale, composeOptions);
  const { fallbackToEn } = resolved;

  if (resolved.error) {
    return {
      success: false,
      skillName,
      error: resolved.error
    };
  }

  // Ensure target directory exists
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  try {
    // Write what `resolveSkillFiles` says this install is. The planner asks the
    // same function what it WOULD be, so the two cannot disagree — which is the
    // whole point of routing installation through it. (XSPEC-382 R1)
    for (const file of resolved.files) {
      writeFileSync(join(targetDir, file.name), file.content, 'utf-8');
    }

    // Remove top-level files UDS does not ship for this skill.
    //
    // Without this, a file UDS once shipped (or that arrived some other way)
    // stays forever, and the content comparison reports the skill as changed on
    // every upgrade with no way to make it stop — the same permanently-true
    // false positive that made `uds check` useless before R6. Found in vibeops:
    // `deploy-assistant/guide.md`, which is in no UDS skills tree and never was.
    //
    // Scoped to files directly inside a directory whose name UDS itself ships,
    // which is the same provenance test that keeps an adopter's OWN skill
    // directories out of every code path here. Subdirectories are left alone —
    // the installer has never written them, so it has no claim on them.
    // (XSPEC-382 R7)
    const shipped = new Set(resolved.files.map((f) => f.name));
    const pruned = [];
    for (const entry of readdirSync(targetDir, { withFileTypes: true })) {
      if (!entry.isFile() || shipped.has(entry.name)) continue;
      try {
        unlinkSync(join(targetDir, entry.name));
        pruned.push(entry.name);
      } catch {
        // Leave it; a stale file is a smaller problem than a failed install.
      }
    }

    return { success: true, skillName, path: targetDir, fallbackToEn, pruned };
  } catch (error) {
    return {
      success: false,
      skillName,
      error: error.message,
      fallbackToEn
    };
  }
}

/**
 * Write skills manifest for an agent
 * @param {string} agent - Agent identifier
 * @param {string} level - 'user' or 'project'
 * @param {string} targetDir - Target directory
 * @param {string} locale - Locale used for installation (default: 'en')
 */
function writeSkillsManifestForAgent(agent, level, targetDir, locale = 'en') {
  const manifestPath = join(targetDir, '.manifest.json');
  const { version } = JSON.parse(
    readFileSync(join(CLI_ROOT, 'package.json'), 'utf-8')
  );

  const manifest = {
    version,
    source: 'universal-dev-standards',
    agent,
    level,
    locale,
    installedDate: new Date().toISOString().split('T')[0]
  };

  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

/**
 * Install slash commands for a specific AI agent
 * @param {string} agent - Agent identifier (e.g., 'opencode', 'copilot')
 * @param {string} level - 'user' or 'project'
 * @param {string[]} commandNames - Array of command names to install (null = all)
 * @param {string} projectPath - Project root path (required for project level)
 * @param {string} locale - Locale for command content (default: 'en')
 * @returns {Object} Installation result
 */
export async function installCommandsForAgent(agent, level = 'project', commandNames = null, projectPath = null, locale = 'en') {
  const config = getAgentConfig(agent);
  if (!config || !config.commands) {
    return {
      success: false,
      agent,
      level,
      error: `Agent '${agent}' does not support slash commands`,
      installed: [],
      errors: []
    };
  }

  // Get target directory
  const targetDir = getCommandsDirForAgent(agent, level, projectPath);
  if (!targetDir) {
    return {
      success: false,
      agent,
      level,
      error: `Could not determine commands directory for ${agent} at ${level} level`,
      installed: [],
      errors: []
    };
  }

  // Ensure target directory exists
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Get commands to install
  const availableCommands = getAvailableCommandNames();
  const toInstall = commandNames || availableCommands;

  const results = {
    success: true,
    agent,
    level,
    targetDir,
    installed: [],
    errors: [],
    fileHashes: {} // New: file hashes for installed commands
  };

  for (const cmdName of toInstall) {
    const result = installSingleCommand(cmdName, targetDir, agent, locale);
    if (result.success) {
      results.installed.push(cmdName);
    } else {
      results.errors.push({ command: cmdName, error: result.error });
      results.success = false;
    }
  }

  // Write manifest
  if (results.installed.length > 0) {
    writeCommandsManifest(agent, level, targetDir, results.installed);

    // Compute file hashes for tracking
    // Key format: agent/filename (e.g., "opencode/commit.md")
    const now = new Date().toISOString();
    for (const cmdName of results.installed) {
      const ext = getCommandFileExtension(agent);
      const filePath = join(targetDir, `${cmdName}${ext}`);
      const hashInfo = computeFileHash(filePath);
      if (hashInfo) {
        results.fileHashes[`${agent}/${cmdName}${ext}`] = {
          ...hashInfo,
          installedAt: now
        };
      }
    }
  }

  return results;
}

// getCommandFileExtension moved to config/ai-agent-paths.js — the reconciler's
// scanner needs the same mapping, and a second private copy is how the writer
// and the reader drift apart. It now reads `commandFormat` from the agent config
// instead of hard-coding one agent id. (XSPEC-343 R2)

/**
 * Install a single command to target directory
 * @param {string} cmdName - Command name (without .md)
 * @param {string} targetDir - Target directory
 * @param {string} agent - Agent identifier (for potential format transformation)
 * @param {string} locale - Locale for command content (default: 'en')
 * @returns {Object} Result
 */
/**
 * Resolve what installing a command would put on disk, without writing anything.
 *
 * The command-side twin of `resolveSkillFiles`, and for the same reason: what
 * gets installed is not what is in the source tree. The source is chosen at
 * runtime by locale with fallback to English, and `transformCommandForAgent`
 * rewrites the content per agent. Hashing the source file would report every
 * command as changed on every upgrade for any agent that transforms.
 *
 * XSPEC-382 R1 covered skills and left commands on `hash: null`, which kept the
 * unconditional-reinstall branch alive for them. R7 closes it the same way —
 * one function the installer writes from and the planner hashes, rather than a
 * second copy of the resolution in the planner.
 *
 * @param {string} cmdName
 * @param {string} agent
 * @param {string} locale
 * @returns {{content: string|null, error: string|null}}
 */
export function resolveCommandContent(cmdName, agent, locale = 'en') {
  let sourcePath = join(COMMANDS_LOCAL_DIR, `${cmdName}.md`);
  // Where the source file sits in the UDS repo: the relative links inside it were written against that place.
  let repoPath = `skills/commands/${cmdName}.md`;

  if (isLocalizedLocale(locale)) {
    const localizedDir = getLocalizedCommandsSourceDir(locale);
    const localizedPath = join(localizedDir, `${cmdName}.md`);
    if (existsSync(localizedPath)) {
      sourcePath = localizedPath;
      // .../locales/<locale>/skills/commands -> <locale>
      repoPath = `locales/${basename(dirname(dirname(localizedDir)))}/skills/commands/${cmdName}.md`;
    }
    // else: fall back to English source
  }

  if (!existsSync(sourcePath)) {
    return { content: null, error: `Command not found: ${cmdName}` };
  }

  try {
    // Links that point out of the install become GitHub addresses BEFORE the per-agent conversion, so the Gemini
    // TOML wraps the finished text and every agent gets the same links. Done here, in the one function the
    // installer writes from, the planner hashes and `uds check` compares against. (dev-platform #62)
    const rewritten = rewriteCommandLinks(readFileSync(sourcePath, 'utf-8'), agent, repoPath); // wire:command-links-rewritten
    return {
      content: transformCommandForAgent(rewritten, cmdName, agent),
      error: null
    };
  } catch (error) {
    return { content: null, error: error.message };
  }
}

/**
 * The commands this install puts in a commands folder, by file name as installed. Commands are installed flat
 * (`<commands folder>/<name><ext>`), every available command for every agent (the English list; a locale without a
 * translation of one falls back to English for that file). Gemini CLI's files are `.toml`, so no `.md` name is among them.
 *
 * @param {string} agent
 * @returns {Set<string>}
 */
function installedCommandFileNames(agent) {
  const ext = getCommandFileExtension(agent);
  return new Set(getAvailableCommandNames().map((name) => `${name}${ext}`));
}

/**
 * `rewriteOutsideLinks` for one command file. A command sits in `<agent commands folder>/`, next to the other
 * commands and nothing else (no `core/`, no skill folders; the skills folder is a different, optional install).
 * A link to another command's `.md` file stays relative when this agent's files are `.md`; everything else that
 * leaves the file becomes the GitHub address of what the author meant.
 */
function rewriteCommandLinks(text, agent, repoPath) {
  const installedNames = installedCommandFileNames(agent);
  return rewriteOutsideLinks(text, {
    sourcePath: repoPath,
    isInstalledLink: (installedPath) => installedNames.has(installedPath), // flat folder: a bare file name only
    repoPathExists: udsRepoPathExists
  }).text;
}

/**
 * Content hash of a resolved command.
 *
 * Same `sha256:` shape as `computeSkillContentHash` so the two sides of the
 * diff can be compared without caring which category an entry came from.
 * Line-ending normalized before hashing for the same reason as
 * `computeSkillContentHash` (GitHub issue #155) — its actual-state
 * counterpart in `reconciler/actual-state-scanner.js` hashes an installed
 * command file that may have been checked out as CRLF on Windows.
 *
 * @param {string|null} content
 * @returns {string|null}
 */
export function computeCommandContentHash(content) {
  if (content === null || content === undefined) return null;
  return `sha256:${createHash('sha256').update(normalizeLineEndings(content)).digest('hex')}`;
}

function installSingleCommand(cmdName, targetDir, agent, locale = 'en') {
  const targetPath = join(targetDir, `${cmdName}${getCommandFileExtension(agent)}`);

  // Write what `resolveCommandContent` says this install is; the planner asks
  // the same function what it WOULD be. (XSPEC-382 R7)
  const resolved = resolveCommandContent(cmdName, agent, locale);
  if (resolved.error) {
    return { success: false, command: cmdName, error: resolved.error };
  }

  try {
    writeFileSync(targetPath, resolved.content);
    return { success: true, command: cmdName, path: targetPath };
  } catch (error) {
    return { success: false, command: cmdName, error: error.message };
  }
}

/**
 * Transform command content for a specific agent if needed
 * @param {string} content - Original command content
 * @param {string} cmdName - Command name
 * @param {string} agent - Agent identifier
 * @returns {string} Transformed content
 */
function transformCommandForAgent(content, cmdName, agent) {
  // Currently, most agents use the same format as Claude Code
  // This function can be extended for agent-specific transformations

  // Example: OpenCode might need different frontmatter fields
  if (agent === 'opencode') {
    // OpenCode uses the same YAML frontmatter format
    // No transformation needed currently
    return content;
  }

  if (agent === 'copilot') {
    // GitHub Copilot prompts might need different format
    // For now, keep the same format
    return content;
  }

  if (agent === 'gemini-cli') {
    // Gemini CLI uses TOML for commands
    return convertMarkdownToGeminiToml(content, cmdName);
  }

  return content;
}

/**
 * Convert markdown command with YAML frontmatter to Gemini CLI TOML format
 * @param {string} content - Markdown content with YAML frontmatter
 * @param {string} cmdName - Command name (for fallback description)
 * @returns {string} TOML formatted content
 */
function convertMarkdownToGeminiToml(content, cmdName) {
  // Parse YAML frontmatter
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

  if (!frontmatterMatch) {
    // No frontmatter, wrap entire content as prompt
    return `description = "${cmdName} command"\n\nprompt = """\n${content}\n"""`;
  }

  const [, frontmatterText, promptContent] = frontmatterMatch;

  // Parse frontmatter fields
  let description = `${cmdName} command`;
  let argumentHint = null;

  // Extract description from YAML
  const descMatch = frontmatterText.match(/^description:\s*(.+)$/m);
  if (descMatch) {
    description = descMatch[1].trim();
  }

  // Extract argument-hint from YAML
  const argHintMatch = frontmatterText.match(/^argument-hint:\s*(.+)$/m);
  if (argHintMatch) {
    argumentHint = argHintMatch[1].trim();
  }

  // Build TOML content
  let toml = `# ${cmdName} command - converted from UDS\n`;
  toml += `description = "${escapeTomlString(description)}"\n\n`;

  // Add argument placeholder if the command accepts arguments
  let prompt = promptContent.trim();
  if (argumentHint) {
    // Insert argument handling instruction at the beginning
    const argInstruction = '\n## Arguments\nUser provided: {{args}}\n';
    prompt = argInstruction + '\n' + prompt;
  }

  // Multi-line string in TOML uses triple quotes
  toml += `prompt = """\n${prompt}\n"""`;

  return toml;
}

/**
 * Escape special characters for TOML string
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
function escapeTomlString(str) {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

/**
 * Write commands manifest
 * @param {string} agent - Agent identifier
 * @param {string} level - 'user' or 'project'
 * @param {string} targetDir - Target directory
 * @param {string[]} commands - List of installed commands
 */
function writeCommandsManifest(agent, level, targetDir, commands) {
  const manifestPath = join(targetDir, '.manifest.json');
  const { version } = JSON.parse(
    readFileSync(join(CLI_ROOT, 'package.json'), 'utf-8')
  );

  const manifest = {
    version,
    source: 'universal-dev-standards',
    agent,
    level,
    commands,
    installedDate: new Date().toISOString().split('T')[0]
  };

  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

/**
 * Get installed skills info for an agent
 * @param {string} agent - Agent identifier
 * @param {string} level - 'user' or 'project'
 * @param {string} projectPath - Project root path (required for project level)
 * @returns {Object|null} Installed skills info or null
 */
export function getInstalledSkillsInfoForAgent(agent, level, projectPath = null) {
  const targetDir = getSkillsDirForAgent(agent, level, projectPath);
  if (!targetDir || !existsSync(targetDir)) {
    return null;
  }

  const manifestPath = join(targetDir, '.manifest.json');

  // Check if manifest exists
  if (!existsSync(manifestPath)) {
    // No manifest - check if there are actual skill files (SKILL.md in subdirectories)
    try {
      const entries = readdirSync(targetDir, { withFileTypes: true });
      // Only a folder named like a skill UDS ships counts. Without a manifest nothing else says whose
      // skills these are, and a skills folder is shared with every other tool (XSPEC-533 R1: someone else's
      // skills were reported as "UDS installed, version unknown").
      const shipped = new Set(getAvailableSkillNames());
      let skillDirs = entries.filter(e => e.isDirectory() && !e.name.startsWith('.'));
      skillDirs = skillDirs.filter(e => shipped.has(e.name)); // wire:no-manifest-counts-only-shipped-skills

      // Check if any subdirectory contains a SKILL.md file
      const hasSkillFiles = skillDirs.some(dir => {
        const skillFile = join(targetDir, dir.name, 'SKILL.md');
        return existsSync(skillFile);
      });

      if (!hasSkillFiles) {
        // Empty directory or no valid skills - not installed
        return null;
      }

      // Has skill files but no manifest
      return {
        installed: true,
        version: null,
        source: 'unknown',
        agent,
        level,
        path: targetDir
      };
    } catch {
      // Error reading directory - assume not installed
      return null;
    }
  }

  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    return {
      installed: true,
      version: manifest.version || null,
      source: manifest.source || 'universal-dev-standards',
      agent,
      level,
      path: targetDir,
      installedDate: manifest.installedDate || null
    };
  } catch {
    return {
      installed: true,
      version: null,
      source: 'unknown',
      agent,
      level,
      path: targetDir
    };
  }
}

/**
 * Get installed commands info for an agent
 * @param {string} agent - Agent identifier
 * @param {string} level - 'user' or 'project'
 * @param {string} projectPath - Project root path (required for project level)
 * @returns {Object|null} Installed commands info or null
 */
export function getInstalledCommandsForAgent(agent, level = 'project', projectPath = null) {
  const targetDir = getCommandsDirForAgent(agent, level, projectPath);
  if (!targetDir || !existsSync(targetDir)) {
    return null;
  }

  const manifestPath = join(targetDir, '.manifest.json');

  // Count command files (handle both .md and .toml based on agent)
  let commandFiles = [];
  try {
    commandFiles = readdirSync(targetDir)
      .filter(f => {
        // For Gemini CLI, look for .toml files
        if (agent === 'gemini-cli') {
          return f.endsWith('.toml');
        }
        // For other agents, look for .md files (excluding README)
        return f.endsWith('.md') && f !== 'README.md';
      });
  } catch {
    return null;
  }

  if (commandFiles.length === 0) {
    return null;
  }

  // Get command names without extension
  const getCommandName = (filename) => {
    if (filename.endsWith('.toml')) return basename(filename, '.toml');
    return basename(filename, '.md');
  };

  if (!existsSync(manifestPath)) {
    return {
      installed: true,
      count: commandFiles.length,
      commands: commandFiles.map(getCommandName),
      version: null,
      agent,
      level,
      path: targetDir
    };
  }

  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    return {
      installed: true,
      count: commandFiles.length,
      commands: manifest.commands || commandFiles.map(getCommandName),
      version: manifest.version || null,
      agent,
      level,
      path: targetDir,
      installedDate: manifest.installedDate || null
    };
  } catch {
    return {
      installed: true,
      count: commandFiles.length,
      commands: commandFiles.map(getCommandName),
      version: null,
      agent,
      level,
      path: targetDir
    };
  }
}

/**
 * Deduplicate installations: if same agent appears at both user + project levels, keep project level.
 * Project level is preferred because it can be shared via Git.
 * @param {Array<{agent: string, level: string}>} installations - Array of installation targets
 * @returns {Array<{agent: string, level: string}>} Deduplicated installations
 */
export function deduplicateInstallations(installations) {
  const seen = new Map();
  const deduped = [];
  for (const inst of installations) {
    const existing = seen.get(inst.agent);
    if (existing) {
      // Same agent at two levels — prefer project
      if (inst.level === 'project') {
        deduped[deduped.indexOf(existing)] = inst;
        seen.set(inst.agent, inst);
      }
      // else: already have project or user, skip this duplicate
    } else {
      seen.set(inst.agent, inst);
      deduped.push(inst);
    }
  }
  return deduped;
}

/**
 * Tell the adopter the locale pack is not in this copy of UDS and that English was installed instead.
 * Not an error, not silence: the install goes on in English, the message says why and how to get the texts.
 * @param {string} locale
 */
const localePackMissingTold = new Set();
function printLocalePackMissing(locale) {
  // Skills and commands both go through here; once per run is enough.
  if (localePackMissingTold.has(locale)) return;
  localePackMissingTold.add(locale);
  const msg = t().commands.common;
  const fill = (text) => text.replaceAll('{locale}', locale).replaceAll('{localeLower}', String(locale).toLowerCase());
  console.log();
  console.log(chalk.yellow(`⚠ ${fill(msg.localePackMissingTitle)}`));
  for (const line of msg.localePackMissingLines) {
    console.log(chalk.gray(`    ${fill(line)}`));
  }
}

/**
 * Install skills to multiple agents at once
 * @param {Array<{agent: string, level: string}>} installations - Array of installation targets
 * @param {string[]} skillNames - Skills to install (null = the project's default set, see skill-selection.js)
 * @param {string} projectPath - Project root path
 * @param {string} locale - Locale for skill content (default: 'en')
 * @param {Object} [options]
 * @param {string} [options.capabilityTier] - see installSkillsForAgent
 * @returns {Object} Combined results
 */
export async function installSkillsToMultipleAgents(installations, skillNames = null, projectPath = null, locale = 'en', options = {}) {
  // Deduplicate: same agent at both levels → keep project
  const uniqueInstallations = deduplicateInstallations(installations);

  const results = {
    success: true,
    installations: [],
    totalInstalled: 0,
    totalErrors: 0,
    allFileHashes: {}, // New: combined file hashes from all installations
    // Aggregated set of skill names that fell back to English across all
    // agents/levels. Used by the high-level installer to print a single WARN.
    localeFallbacks: []
  };

  const fallbackSet = new Set();

  // XSPEC-468 R3: every skills install (init, update, the reconciler's plan) goes through here, so this is the
  // one place that can say "the texts you asked for are not in this copy of UDS" for all of them.
  if (uniqueInstallations.length > 0 && !isLocalePackAvailable(locale)) {
    results.localePackMissing = true;
    printLocalePackMissing(locale);
  }

  for (const { agent, level } of uniqueInstallations) {
    const result = await installSkillsForAgent(agent, level, skillNames, projectPath, locale, options);
    results.installations.push(result);

    if (!result.success) {
      results.success = false;
    }
    results.totalInstalled += result.installed.length;
    results.totalErrors += result.errors.length;

    // Merge file hashes from this installation
    if (result.fileHashes) {
      Object.assign(results.allFileHashes, result.fileHashes);
    }

    // Merge locale fallbacks (dedupe across agents)
    if (Array.isArray(result.localeFallbacks)) {
      for (const name of result.localeFallbacks) {
        fallbackSet.add(name);
      }
    }
  }

  results.localeFallbacks = Array.from(fallbackSet).sort();

  return results;
}

/**
 * Install commands to multiple agents at once
 * @param {Array<{agent: string, level: string}> | string[]} installations - Array of installation targets
 *        Can be either [{agent, level}] objects or simple agent strings (defaults to 'project' level)
 * @param {string[]} commandNames - Commands to install (null = all)
 * @param {string} projectPath - Project root path (required for project level)
 * @param {string} locale - Locale for command content (default: 'en')
 * @returns {Object} Combined results
 */
export async function installCommandsToMultipleAgents(installations, commandNames = null, projectPath = null, locale = 'en') {
  // Normalize to {agent, level} objects first, then deduplicate
  const normalized = installations.map(item =>
    typeof item === 'string' ? { agent: item, level: 'project' } : { agent: item.agent, level: item.level || 'project' }
  );
  const uniqueInstallations = deduplicateInstallations(normalized);

  const results = {
    success: true,
    installations: [],
    totalInstalled: 0,
    totalErrors: 0,
    allFileHashes: {} // New: combined file hashes from all installations
  };

  if (uniqueInstallations.length > 0 && !isLocalePackAvailable(locale)) {
    printLocalePackMissing(locale);
  }

  for (const item of uniqueInstallations) {
    const agent = item.agent;
    const level = item.level;

    const config = getAgentConfig(agent);
    if (!config?.commands) continue; // Skip agents that don't support commands

    const result = await installCommandsForAgent(agent, level, commandNames, projectPath, locale);
    results.installations.push(result);

    if (!result.success) {
      results.success = false;
    }
    results.totalInstalled += result.installed.length;
    results.totalErrors += result.errors.length;

    // Merge file hashes from this installation
    if (result.fileHashes) {
      Object.assign(results.allFileHashes, result.fileHashes);
    }
  }

  return results;
}

/**
 * Cleanup duplicate Skills installations where the same agent has both user and project level.
 * Keeps project level (shareable via Git), removes user level duplicates.
 * @param {string} projectPath - Project root path
 * @returns {{cleaned: Array<{agent: string, level: string, path: string}>, errors: string[]}}
 */
export function cleanupDuplicateSkills(projectPath) {
  const cleaned = [];
  const errors = [];

  const agents = getSkillsSupportedAgents();
  for (const agent of agents) {
    const projectDir = getSkillsDirForAgent(agent, 'project', projectPath);
    const userDir = getSkillsDirForAgent(agent, 'user');

    // Only clean up if both levels have installations
    if (projectDir && userDir && existsSync(projectDir) && existsSync(userDir)) {
      const projectSkills = safeReaddir(projectDir);
      const userSkills = safeReaddir(userDir);

      // Find skills that exist at both levels
      const duplicates = userSkills.filter(s => projectSkills.includes(s));
      for (const skillName of duplicates) {
        const userSkillDir = join(userDir, skillName);
        try {
          if (existsSync(userSkillDir) && statSync(userSkillDir).isDirectory()) {
            rmSync(userSkillDir, { recursive: true, force: true });
            cleaned.push({ agent, level: 'user', path: userSkillDir });
          }
        } catch (err) {
          errors.push(`Failed to remove ${userSkillDir}: ${err.message}`);
        }
      }
    }
  }

  return { cleaned, errors };
}

/**
 * Cleanup legacy command files in .claude/commands/ that duplicate skills in .claude/skills/.
 * @param {string} projectPath - Project root path
 * @returns {{cleaned: Array<{agent: string, level: string, path: string}>, errors: string[]}}
 */
export function cleanupLegacyCommands(projectPath) {
  const cleaned = [];
  const errors = [];

  // Legacy commands path for Claude Code
  const legacyDir = join(projectPath, '.claude', 'commands');
  const skillsDir = join(projectPath, '.claude', 'skills');

  if (!existsSync(legacyDir) || !existsSync(skillsDir)) {
    return { cleaned, errors };
  }

  try {
    const legacyFiles = readdirSync(legacyDir).filter(f => f.endsWith('.md'));
    const skillFolders = safeReaddir(skillsDir);

    for (const file of legacyFiles) {
      const commandName = basename(file, '.md');
      // If there's a matching skill folder, the legacy command is redundant
      if (skillFolders.includes(commandName)) {
        const filePath = join(legacyDir, file);
        try {
          unlinkSync(filePath);
          cleaned.push({ agent: 'claude-code', level: 'project', path: filePath });
        } catch (err) {
          errors.push(`Failed to remove ${filePath}: ${err.message}`);
        }
      }
    }
  } catch (err) {
    errors.push(`Failed to scan legacy commands: ${err.message}`);
  }

  return { cleaned, errors };
}

/**
 * Safe readdir that returns empty array on error
 * @param {string} dir - Directory path
 * @returns {string[]} Directory entries
 */
function safeReaddir(dir) {
  try {
    return readdirSync(dir).filter(item => {
      try {
        return statSync(join(dir, item)).isDirectory();
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

export default {
  installSkillsForAgent,
  installCommandsForAgent,
  getInstalledSkillsInfoForAgent,
  getInstalledCommandsForAgent,
  installSkillsToMultipleAgents,
  installCommandsToMultipleAgents,
  getAvailableSkillNames,
  getAvailableCommandNames,
  deduplicateInstallations,
  cleanupDuplicateSkills,
  cleanupLegacyCommands,
  parseFrontmatter,
  rebuildWithFrontmatter
};
