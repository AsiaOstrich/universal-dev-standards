import { describe, it, expect } from 'vitest';
import {
  UDS_MARKERS,
  SUPPORTED_AI_TOOLS,
  LEGACY_TOOL_MAPPINGS,
  DIRECTORIES,
  getNormalizedToolName,
  getToolConfig,
  getToolFormat
} from '../../../src/core/constants.js';

describe('Core Constants', () => {
  describe('UDS_MARKERS', () => {
    it('should have markdown markers', () => {
      expect(UDS_MARKERS.markdown.start).toBe('<!-- UDS:STANDARDS:START -->');
      expect(UDS_MARKERS.markdown.end).toBe('<!-- UDS:STANDARDS:END -->');
    });

    it('should have plaintext markers', () => {
      expect(UDS_MARKERS.plaintext.start).toBe('# === UDS:STANDARDS:START ===');
      expect(UDS_MARKERS.plaintext.end).toBe('# === UDS:STANDARDS:END ===');
    });

    it('should have yaml markers', () => {
      expect(UDS_MARKERS.yaml.start).toBe('# === UDS:START ===');
      expect(UDS_MARKERS.yaml.end).toBe('# === UDS:END ===');
    });

    it('should have json markers', () => {
      expect(UDS_MARKERS.json.start).toBe('/* === UDS:START === */');
      expect(UDS_MARKERS.json.end).toBe('/* === UDS:END === */');
    });
  });

    describe('SUPPORTED_AI_TOOLS', () => {
    it('should have claude-code configuration', () => {
      const claudeCode = SUPPORTED_AI_TOOLS['claude-code'];
      expect(claudeCode.name).toBe('Claude Code');
      expect(claudeCode.file).toBe('CLAUDE.md');
      expect(claudeCode.format).toBe('markdown');
      expect(claudeCode.category).toBe('primary');
      expect(claudeCode.supports).toContain('skills');
      expect(claudeCode.supports).toContain('commands');
      expect(claudeCode.supports).toContain('agents');
      expect(claudeCode.supports).toContain('workflows');
    });

    it('should have cursor configuration', () => {
      const cursor = SUPPORTED_AI_TOOLS['cursor'];
      expect(cursor.name).toBe('Cursor');
      expect(cursor.file).toBe('.cursorrules');
      expect(cursor.format).toBe('plaintext');
    });

    it('should have opencode configuration', () => {
      const opencode = SUPPORTED_AI_TOOLS['opencode'];
      expect(opencode.name).toBe('OpenCode');
      expect(opencode.file).toBe('AGENTS.md');
    });

    it('should have github-copilot configuration with nested path', () => {
      const copilot = SUPPORTED_AI_TOOLS['github-copilot'];
      expect(copilot.file).toBe('.github/copilot-instructions.md');
    });

    it('should have all primary and secondary tools', () => {
      const primaryTools = Object.entries(SUPPORTED_AI_TOOLS)
        .filter(([, config]) => config.category === 'primary');
      const secondaryTools = Object.entries(SUPPORTED_AI_TOOLS)
        .filter(([, config]) => config.category === 'secondary');

      expect(primaryTools.length).toBeGreaterThanOrEqual(2);
      expect(secondaryTools.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe('LEGACY_TOOL_MAPPINGS', () => {
    it('should map legacy tool names', () => {
      expect(LEGACY_TOOL_MAPPINGS['codex']).toBe('opencode');
      expect(LEGACY_TOOL_MAPPINGS['copilot']).toBe('github-copilot');
    });

    it('should not map gemini-cli to opencode', () => {
      expect(LEGACY_TOOL_MAPPINGS['gemini-cli']).toBeUndefined();
    });
  });

              describe('DIRECTORIES', () => {
    it('should have directory names', () => {
      expect(DIRECTORIES.STANDARDS).toBe('.standards');
      expect(DIRECTORIES.UDS).toBe('.uds');
      expect(DIRECTORIES.CORE).toBe('core');
      expect(DIRECTORIES.AI).toBe('ai');
      expect(DIRECTORIES.LOCALES).toBe('locales');
      expect(DIRECTORIES.SKILLS).toBe('skills');
      expect(DIRECTORIES.AGENTS).toBe('agents');
      expect(DIRECTORIES.WORKFLOWS).toBe('workflows');
    });
  });
});

describe('Helper Functions', () => {
    describe('getNormalizedToolName', () => {
    it('should return normalized name for legacy tools', () => {
      expect(getNormalizedToolName('codex')).toBe('opencode');
      expect(getNormalizedToolName('gemini-cli')).toBe('gemini-cli');
      expect(getNormalizedToolName('copilot')).toBe('github-copilot');
    });

    it('should return same name for non-legacy tools', () => {
      expect(getNormalizedToolName('claude-code')).toBe('claude-code');
      expect(getNormalizedToolName('cursor')).toBe('cursor');
    });
  });

  describe('getToolConfig', () => {
    it('should return config for supported tools', () => {
      const config = getToolConfig('claude-code');
      expect(config).not.toBeNull();
      expect(config.name).toBe('Claude Code');
      expect(config.file).toBe('CLAUDE.md');
    });

    it('should return config for legacy tool names', () => {
      const config = getToolConfig('copilot');
      expect(config).not.toBeNull();
      expect(config.name).toBe('GitHub Copilot');
    });

    it('should return null for unsupported tools', () => {
      expect(getToolConfig('nonexistent')).toBeNull();
    });
  });

    describe('getToolFormat', () => {
    it('should return correct format', () => {
      expect(getToolFormat('claude-code')).toBe('markdown');
      expect(getToolFormat('cursor')).toBe('plaintext');
      expect(getToolFormat('aider')).toBe('yaml');
    });

    it('should return markdown as default for unknown tools', () => {
      expect(getToolFormat('unknown')).toBe('markdown');
    });
  });

  });
