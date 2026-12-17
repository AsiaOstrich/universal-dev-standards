/**
 * Conversion Rules for Markdown to AI-YAML
 *
 * Defines mappings, naming conventions, and transformation rules
 * for converting core standards to AI-optimized format.
 */

/**
 * Standard ID mappings
 * Maps source filename (without .md) to target YAML id
 */
export const STANDARD_ID_MAPPING = {
  'commit-message-guide': 'commit-message',
  'changelog-standards': 'changelog',
  'code-review-checklist': 'code-review',
  'testing-standards': 'testing',
  'git-workflow': 'git-workflow',
  'documentation-structure': 'documentation',
  'checkin-standards': 'checkin',
  'anti-hallucination': 'anti-hallucination',
  'versioning': 'versioning',
  'test-driven-development': 'tdd',
  'spec-driven-development': 'sdd',
  'test-completeness-dimensions': 'test-completeness',
  'logging-standards': 'logging',
  'error-code-standards': 'error-code',
  'refactoring-standards': 'refactoring',
  'graceful-failure': 'graceful-failure',
  'release-workflow': 'release-workflow'
};

/**
 * Section name mappings
 * Maps Markdown section headers to YAML keys
 */
export const SECTION_MAPPINGS = {
  'Purpose': 'meta.description',
  'Basic Format': 'format',
  'Type Classification': 'types',
  'Scope Guidelines': 'scopes',
  'Subject Line': 'subject',
  'Body': 'body',
  'Footer': 'footer',
  'Complete Examples': 'examples',
  'Anti-Patterns': 'anti_patterns',
  'Automation and Tooling': 'tooling',
  'Project Configuration Template': 'configuration',
  'Testing Pyramid': 'pyramid',
  'Test Categories': 'categories',
  'Commit Types': 'types',
  'Branch Naming': 'branches',
  'Merge Strategy': 'merge_strategy',
  'Quick Reference': 'quick_reference'
};

/**
 * Locale configurations
 */
export const LOCALE_CONFIG = {
  'zh-TW': {
    name: 'Traditional Chinese',
    direction: 'ltr',
    coreDir: 'locales/zh-TW/core',
    aiDir: 'locales/zh-TW/ai/standards'
  },
  'zh-CN': {
    name: 'Simplified Chinese',
    direction: 'ltr',
    coreDir: 'locales/zh-CN/core',
    aiDir: 'locales/zh-CN/ai/standards'
  }
};

/**
 * Get all supported locales
 * @returns {string[]} Array of locale codes
 */
export function getSupportedLocales() {
  return Object.keys(LOCALE_CONFIG);
}

/**
 * Output path mappings
 * Maps source patterns to output directories
 */
export const OUTPUT_PATHS = {
  'core': 'ai/standards',
  'locales/zh-TW/core': 'locales/zh-TW/ai/standards',
  'locales/zh-CN/core': 'locales/zh-CN/ai/standards'
};

/**
 * Get output directory for a source path
 * @param {string} sourcePath - Source file path
 * @returns {string} Output directory
 */
export function getOutputDir(sourcePath) {
  // Check longer patterns first (locales before core)
  // Sort by pattern length descending to ensure more specific matches first
  const sortedEntries = Object.entries(OUTPUT_PATHS)
    .sort((a, b) => b[0].length - a[0].length);

  for (const [pattern, outputDir] of sortedEntries) {
    if (sourcePath.includes(pattern)) {
      return outputDir;
    }
  }
  return 'ai/standards';
}

/**
 * Generate output filename from source filename
 * @param {string} sourceFilename - Source .md filename
 * @returns {string} Output .ai.yaml filename
 */
export function getOutputFilename(sourceFilename) {
  // Get the base name without .md
  let baseName = sourceFilename.replace(/\.md$/, '');

  // Map to standard ID if available
  if (STANDARD_ID_MAPPING[baseName]) {
    baseName = STANDARD_ID_MAPPING[baseName];
  }

  return `${baseName}.ai.yaml`;
}
