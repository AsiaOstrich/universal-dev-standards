/**
 * UDS Constants Registry
 * Centralized management of all constants used across the UDS CLI
 */

/**
 * UDS markers for different file formats
 * Used to identify UDS-managed sections in integration files
 */
export const UDS_MARKERS = {
  markdown: {
    start: '<!-- UDS:STANDARDS:START -->',
    end: '<!-- UDS:STANDARDS:END -->'
  },
  plaintext: {
    start: '# === UDS:STANDARDS:START ===',
    end: '# === UDS:STANDARDS:END ==='
  },
  // Additional marker variants for future use
  yaml: {
    start: '# === UDS:START ===',
    end: '# === UDS:END ==='
  },
  json: {
    start: '/* === UDS:START === */',
    end: '/* === UDS:END === */'
  }
};

/**
 * Supported AI tools and their configurations
 */
export const SUPPORTED_AI_TOOLS = {
  'claude-code': {
    name: 'Claude Code',
    file: 'CLAUDE.md',
    format: 'markdown',
    category: 'primary',
    supports: ['skills', 'commands', 'agents', 'workflows']
  },
  'opencode': {
    name: 'OpenCode',
    file: 'AGENTS.md',
    format: 'markdown',
    category: 'primary',
    supports: ['skills', 'commands']
  },
  'cursor': {
    name: 'Cursor',
    file: '.cursorrules',
    format: 'plaintext',
    category: 'secondary',
    supports: ['skills']
  },
  'windsurf': {
    name: 'Windsurf',
    file: '.windsurfrules',
    format: 'plaintext',
    category: 'secondary',
    supports: ['skills']
  },
  'cline': {
    name: 'Cline',
    file: '.clinerules',
    format: 'plaintext',
    category: 'secondary',
    supports: ['skills']
  },
  'github-copilot': {
    name: 'GitHub Copilot',
    file: '.github/copilot-instructions.md',
    format: 'markdown',
    category: 'secondary',
    supports: ['skills', 'commands']
  },
  'aider': {
    name: 'Aider',
    file: '.aider.conf.yml',
    format: 'yaml',
    category: 'secondary',
    supports: ['skills']
  },
  // 🔴 Key was 'roo' and the file was 'ROO.md'. Every other module calls this tool
  // `roo-code` (`ai-agent-paths.js`, `REGISTRY.json`, `agent-adapter.js`,
  // `agents-installer.js`), so every lookup here MISSED — and the miss was silent:
  // `getToolFileName()` ends in `return \`${tool}.md\``, so a real `uds init` in a Roo
  // Code repo wrote its instructions to `roo-code.md` in the repo root. Roo Code's
  // docs name `.roo/rules/`, `.roorules`, and `AGENTS.md`; `roo-code.md` is read by
  // nothing, and `ROO.md` was never written by anything either.
  // File value matches REGISTRY.json's `instructionFile` for this agent.
  // (roocodeinc.github.io/Roo-Code/features/custom-instructions, read 2026-09-08)
  'roo-code': {
    name: 'Roo Code',
    file: '.roo/rules/uds-standards.md',
    format: 'markdown',
    category: 'secondary',
    supports: ['skills', 'workflows']
  },
  'antigravity': {
    name: 'Antigravity',
    file: '.agents/AGENTS.md',
    format: 'markdown',
    category: 'secondary',
    supports: ['skills', 'workflows']
  },
  'gemini-cli': {
    name: 'Gemini CLI',
    file: 'GEMINI.md',
    format: 'markdown',
    category: 'primary',
    supports: ['skills', 'commands']
  }
};

/**
 * Legacy tool name mappings (for backward compatibility)
 */
export const LEGACY_TOOL_MAPPINGS = {
  'codex': 'opencode',
  'copilot': 'github-copilot',
  // Maps the OLD key to the CORRECT one, never the reverse — an alias pointing at
  // the wrong name would make the wrong name authoritative. No manifest in any of
  // the five adopting repos records 'roo' (checked 2026-09-08); this exists for
  // manifests written before the rename.
  'roo': 'roo-code'
};

/**
 * Directory structure constants
 */
export const DIRECTORIES = {
  STANDARDS: '.standards',
  UDS: '.uds',
  CORE: 'core',
  AI: 'ai',
  LOCALES: 'locales',
  SKILLS: 'skills',
  AGENTS: 'agents',
  WORKFLOWS: 'workflows',
  TEMPLATES: 'templates',
  INTEGRATIONS: 'integrations',
  CONFIG: 'config',
  DOCS: 'docs'
};

/**
 * Standard file patterns
 */
export const FILE_PATTERNS = {
  STANDARDS: `${DIRECTORIES.CORE}/*.md`,
  AI_STANDARDS: `${DIRECTORIES.AI}/standards/*.ai.yaml`,
  LOCALES: `${DIRECTORIES.LOCALES}/*/**.md`,
  SKILLS: `${DIRECTORIES.SKILLS}/**`,
  WORKFLOWS: `${DIRECTORIES.WORKFLOWS}/**`,
  TEMPLATES: `${DIRECTORIES.TEMPLATES}/**`,
  CONFIG: `${DIRECTORIES.CONFIG}/**`
};

/**
 * Permission flags
 */
export const PERMISSIONS = {
  READABLE: 1 << 0,    // 0b001 = 1
  WRITABLE: 1 << 1,    // 0b010 = 2
  EXECUTABLE: 1 << 2,  // 0b100 = 4
  ALL: (1 << 0) | (1 << 1) | (1 << 2)  // 0b111 = 7
};

/**
 * Helper functions for constants
 */

/**
 * Get normalized tool name
 * @param {string} tool - Tool name
 * @returns {string} Normalized tool name
 */
export function getNormalizedToolName(tool) {
  return LEGACY_TOOL_MAPPINGS[tool] || tool;
}

/**
 * Get tool configuration
 * @param {string} tool - Tool name
 * @returns {Object|null} Tool configuration or null
 */
export function getToolConfig(tool) {
  const normalizedName = getNormalizedToolName(tool);
  return SUPPORTED_AI_TOOLS[normalizedName] || null;
}

/**
 * Get file format for a tool
 * @param {string} tool - Tool name
 * @returns {string} File format ('markdown', 'plaintext', 'yaml', etc.)
 */
export function getToolFormat(tool) {
  const config = getToolConfig(tool);
  return config ? config.format : 'markdown';
}

export default {
  UDS_MARKERS,
  SUPPORTED_AI_TOOLS,
  DIRECTORIES,
  // Helper functions
  getNormalizedToolName,
  getToolConfig,
  getToolFormat
};

/**
 * `manifest.integrations` has been written in two shapes by two code paths:
 * tool keys (`claude-code`) and file paths (`CLAUDE.md`, or even absolute).
 * Three consumers read it with two different assumptions —
 * desired-state-calculator expects tool keys, integration-uninstaller expects
 * file names — so normalising to one shape fixes one and breaks the other.
 *
 * These two resolvers let every consumer accept either shape. Measured
 * 2026-07-30: 20 of 21 adopter repos stored file names. (XSPEC-343 R1)
 */

/** Entry (tool key OR file path) → tool key, or null. */
export function resolveToolKey(entry) {
  if (typeof entry !== 'string' || entry.length === 0) return null;
  if (SUPPORTED_AI_TOOLS[entry]) return entry;
  const norm = entry.replace(/\\/g, '/');

  // Exact or path-suffix only. A bare basename match would let `MY-CLAUDE.md`
  // or `CLAUDE.md.bak` pass as the managed integration file.
  //
  // 🔴 Two passes, and the order matters. Antigravity's file is
  // `.agents/AGENTS.md` while OpenCode's is `AGENTS.md`, so a single pass
  // resolved `.agents/AGENTS.md` to OpenCode — whichever tool happened to be
  // declared first won a path the other had spelled out in full. An exactly
  // declared path must beat another tool's suffix, and among suffixes the
  // longest (most specific) one wins.
  for (const [key, cfg] of Object.entries(SUPPORTED_AI_TOOLS)) {
    if (cfg?.file && norm === cfg.file) return key;
  }
  let best = null;
  for (const [key, cfg] of Object.entries(SUPPORTED_AI_TOOLS)) {
    if (!cfg?.file) continue;
    if (norm.endsWith(`/${cfg.file}`) && (!best || cfg.file.length > best.len)) {
      best = { key, len: cfg.file.length };
    }
  }
  return best ? best.key : null;
}

/** Entry (tool key OR file path) → repo-relative integration file, or null. */
export function resolveIntegrationFile(entry) {
  const key = resolveToolKey(entry);
  return key ? SUPPORTED_AI_TOOLS[key].file : null;
}

/**
 * How the flat keys in `manifest.options` bind to registry option categories.
 *
 * The manifest stores selections flat — `{ workflow: 'github-flow',
 * test_levels: [...] }` — while the registry nests them under a standard id and
 * a category key, and the two names are not always the same word (`test_levels`
 * vs `test_level`). The installer knew this mapping inline; the reconciler's
 * desired-state calculator instead iterated `manifest.options` as if it were
 * keyed by *standard id*, looked up a standard called `workflow`, found nothing,
 * and skipped. It produced an empty desired option set for every adopter repo,
 * so every installed option file diffed as "no longer in desired state" —
 * including the ones the manifest explicitly selected. (XSPEC-343 R2)
 *
 * Keys with no entry here (`display_language`, `release_mode`, `coverage_model`)
 * are behaviour settings that install no file.
 */
export const MANIFEST_OPTION_BINDINGS = [
  { manifestKeys: ['workflow'], standardId: 'git-workflow', categoryKey: 'workflow' },
  { manifestKeys: ['merge_strategy'], standardId: 'git-workflow', categoryKey: 'merge_strategy' },
  { manifestKeys: ['output_language', 'commit_language'], standardId: 'commit-message', categoryKey: 'output_language' },
  { manifestKeys: ['test_levels'], standardId: 'testing', categoryKey: 'test_level' }
];

/**
 * Option files are installed flat, not nested by standard/category.
 * (`installers/standards-installer.js` copies into `.standards/options`.)
 */
export const OPTIONS_INSTALL_DIR = '.standards/options';
