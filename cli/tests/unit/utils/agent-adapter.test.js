import { describe, it, expect } from 'vitest';
import {
  ExecutionMode,
  getExecutionMode,
  getAllToolsWithModes
} from '../../../src/utils/agent-adapter.js';

describe('Agent Adapter', () => {
  describe('ExecutionMode', () => {
    it('should define all execution modes', () => {
      expect(ExecutionMode.TASK).toBe('task');
      expect(ExecutionMode.INLINE).toBe('inline');
      expect(ExecutionMode.MANUAL).toBe('manual');
    });
  });

  describe('getExecutionMode', () => {
    it('should return TASK for Claude Code', () => {
      expect(getExecutionMode('claude-code')).toBe(ExecutionMode.TASK);
    });

    it('should return TASK for OpenCode', () => {
      expect(getExecutionMode('opencode')).toBe(ExecutionMode.TASK);
    });

    it('should return TASK for Roo Code', () => {
      expect(getExecutionMode('roo-code')).toBe(ExecutionMode.TASK);
    });

    it('should return INLINE for Cline', () => {
      expect(getExecutionMode('cline')).toBe(ExecutionMode.INLINE);
    });

    it('should return INLINE for Copilot', () => {
      expect(getExecutionMode('copilot')).toBe(ExecutionMode.INLINE);
    });

    it('should return INLINE for Cursor (supports agents but not Task)', () => {
      expect(getExecutionMode('cursor')).toBe(ExecutionMode.INLINE);
    });

    it('should return MANUAL for Antigravity (no agents support)', () => {
      expect(getExecutionMode('antigravity')).toBe(ExecutionMode.MANUAL);
    });

    it('should return MANUAL for unknown tools', () => {
      expect(getExecutionMode('unknown-tool')).toBe(ExecutionMode.MANUAL);
    });
  });

    describe('getAllToolsWithModes', () => {
    it('should return array of tool info', () => {
      const tools = getAllToolsWithModes();

      expect(Array.isArray(tools)).toBe(true);
      expect(tools.length).toBeGreaterThan(0);
    });

    it('should include Claude Code with TASK mode', () => {
      const tools = getAllToolsWithModes();
      const claudeCode = tools.find(t => t.id === 'claude-code');

      expect(claudeCode).toBeDefined();
      expect(claudeCode.mode).toBe(ExecutionMode.TASK);
      expect(claudeCode.supportsTask).toBe(true);
    });

    it('should include Cursor with INLINE mode', () => {
      const tools = getAllToolsWithModes();
      const cursor = tools.find(t => t.id === 'cursor');

      expect(cursor).toBeDefined();
      expect(cursor.mode).toBe(ExecutionMode.INLINE);
      expect(cursor.supportsTask).toBe(false);
      expect(cursor.supportsAgents).toBe(true);  // Cursor supports agents (inline mode)
    });

    it('should include all expected tools', () => {
      const tools = getAllToolsWithModes();
      const toolIds = tools.map(t => t.id);

      expect(toolIds).toContain('claude-code');
      expect(toolIds).toContain('opencode');
      expect(toolIds).toContain('cursor');
      expect(toolIds).toContain('cline');
      expect(toolIds).toContain('copilot');
    });
  });

  });
