import chalk from 'chalk';
import { createSpinner } from '../utils/spinner.js';
import { basename, join } from 'path';
import {
  getAllStandards,
  getStandardSource,
  getOptionSource,
  findOption
} from '../utils/registry.js';
import { copyStandard, copyExtension } from '../utils/copier.js';
import { t } from '../i18n/messages.js';
import { computeFileHash } from '../utils/hasher.js';
import { MANIFEST_OPTION_BINDINGS } from '../core/constants.js';
import { getInstalledFormats } from '../core/installed-formats.js';

// Extension file mappings
export const EXTENSION_MAPPINGS = {
  csharp: 'extensions/languages/csharp-style.md',
  php: 'extensions/languages/php-style.md',
  'fat-free': 'extensions/frameworks/fat-free-patterns.md',
  'zh-tw': 'extensions/locales/zh-tw.md',
  'zh-cn': 'extensions/locales/zh-cn.md'
};

/**
 * Install standards and extensions
 * @param {Object} config - Installation configuration
 * @param {string} projectPath - Project directory path
 * @returns {Promise<Object>} Installation results (standards, extensions, errors, fileHashes)
 */
export async function installStandards(config, projectPath) {
  const msg = t().commands.init;
  const results = {
    standards: [],
    extensions: [],
    errors: [],
    fileHashes: {}
  };

  // Get all standards (level system removed — install everything)
  const standards = getAllStandards();

  // Copy all reference and skill standards, plus the ones a registry entry installs only for a project with a screen
  // or a multi-step user flow (`installWhen: "user-flow"`, XSPEC-498 R7). `config.userFlow` is what init detected;
  // a caller that did not detect anything gets none of them, which is what init did before.
  const installsForUserFlow = (s) => s.installWhen === 'user-flow' && config.userFlow?.hasUserFlow === true; // wire:init-installs-user-flow-standards
  const standardsToCopy = standards.filter(s => s.category === 'reference' || s.category === 'skill' || installsForUserFlow(s));

  // Helper to copy standard with format awareness
  const copyStandardWithFormat = async (std, targetFormat) => {
    const sourcePath = getStandardSource(std, targetFormat);
    if (!sourcePath) {
      // Skill-only standards have no source file to copy — skip silently
      return { success: true, sourcePath: null };
    }
    const result = await copyStandard(sourcePath, '.standards', projectPath);
    return { ...result, sourcePath };
  };

  // Helper to copy option files
  const copyOptionFiles = async (std, optionCategory, selectedOptionIds, targetFormat) => {
    const copiedOptions = [];
    if (!std.options || !std.options[optionCategory]) return copiedOptions;

    const optionIds = Array.isArray(selectedOptionIds) ? selectedOptionIds : [selectedOptionIds];
    for (const optionId of optionIds) {
      const option = findOption(std, optionCategory, optionId);
      if (option) {
        const sourcePath = getOptionSource(option, targetFormat);
        const result = await copyStandard(sourcePath, '.standards/options', projectPath);
        if (result.success) {
          copiedOptions.push(sourcePath);
        } else {
          results.errors.push(`${sourcePath}: ${result.error}`);
        }
      }
    }
    return copiedOptions;
  };

  // Start copying standards
  const copySpinner = createSpinner(msg.copyingStandards).start();

  // Copy standards based on format
  // The reconciler expects the same list (XSPEC-483), so the two cannot disagree about what `both` installs.
  const formatsToUse = config.format === 'both' ? getInstalledFormats('both') : [config.format];

  for (const std of standardsToCopy) {
    for (const targetFormat of formatsToUse) {
      const { success, sourcePath, error } = await copyStandardWithFormat(std, targetFormat);
      if (success && sourcePath) {
        results.standards.push(sourcePath);
      } else if (!success) {
        results.errors.push(`${sourcePath}: ${error}`);
      }
    }

    // Copy selected options for this standard.
    // The manifest-key → (standard, category) mapping lives in MANIFEST_OPTION_BINDINGS
    // so the reconciler computes the same desired set this loop installs. It used to
    // be spelled out inline here and guessed at incorrectly there. (XSPEC-343 R2)
    if (std.options) {
      for (const targetFormat of formatsToUse) {
        for (const binding of MANIFEST_OPTION_BINDINGS) {
          if (binding.standardId !== std.id) continue;
          const key = binding.manifestKeys.find(k => config.standardOptions?.[k] != null);
          if (!key) continue;
          const copied = await copyOptionFiles(std, binding.categoryKey, config.standardOptions[key], targetFormat);
          results.standards.push(...copied);
        }
      }
    }
  }

  copySpinner.succeed(msg.copiedStandards.replace('{count}', results.standards.length));

  // Copy extensions
  const localeExtension = (config.displayLanguage === 'zh-tw' || config.displayLanguage === 'zh-cn') ? config.displayLanguage : null;

  if (config.languages.length > 0 || config.frameworks.length > 0 || localeExtension) {
    const extSpinner = createSpinner(msg.copyingExtensions).start();

    // One helper, one copy call. Extension files come from the installed package only:
    // a declared extension that is missing from it is an error naming that file, never a
    // download and never a silent skip (XSPEC-452 R2).
    const installExtension = async (sourcePath) => {
      const result = await copyExtension(sourcePath, '.standards', projectPath);
      if (result.success) {
        results.extensions.push(sourcePath);
      } else {
        results.errors.push(`${sourcePath}: ${result.error}`);
      }
    };

    for (const lang of config.languages) {
      if (EXTENSION_MAPPINGS[lang]) await installExtension(EXTENSION_MAPPINGS[lang]);
    }

    for (const fw of config.frameworks) {
      if (EXTENSION_MAPPINGS[fw]) await installExtension(EXTENSION_MAPPINGS[fw]);
    }

    // Auto-install locale extension based on display language
    if (localeExtension && EXTENSION_MAPPINGS[localeExtension]) {
      await installExtension(EXTENSION_MAPPINGS[localeExtension]);
    }

    extSpinner.succeed(msg.copiedExtensions.replace('{count}', results.extensions.length));
  }

  // Compute file hashes for integrity checking
  const now = new Date().toISOString();

  // Helper to compute and store hash
  const addFileHash = (relativePath) => {
    const normalizedPath = relativePath.replace(/\\/g, '/');
    const fullPath = join(projectPath, normalizedPath);
    const hashInfo = computeFileHash(fullPath);
    if (hashInfo) {
      results.fileHashes[normalizedPath] = {
        ...hashInfo,
        installedAt: now
      };
    }
  };

  // Hash standards
  for (const sourcePath of results.standards) {
    const fileName = basename(sourcePath);
    const relativePath = sourcePath.includes('options/')
      ? join('.standards', 'options', fileName)
      : join('.standards', fileName);
    addFileHash(relativePath);
  }

  // Hash extensions
  for (const sourcePath of results.extensions) {
    const fileName = basename(sourcePath);
    const relativePath = join('.standards', fileName);
    addFileHash(relativePath);
  }

  return results;
}
