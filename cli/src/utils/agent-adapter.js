/**
 * Agent Adapter
 *
 * Provides cross-tool adaptation for AGENT.md definitions.
 * Adapts agents for different execution modes based on AI tool capabilities.
 *
 * @version 1.0.0
 */

import { supportsTask, supportsAgents, getAgentConfig } from '../config/ai-agent-paths.js';

/**
 * Execution modes for agents
 */
export const ExecutionMode = {
  TASK: 'task',         // Use Task tool to spawn independent subagent (Claude Code, OpenCode)
  INLINE: 'inline',     // Inject agent content as context prefix (Cursor, Windsurf, etc.)
  MANUAL: 'manual'      // Generate manual instructions (unsupported tools)
};

/**
 * Determine the execution mode for an agent on a specific AI tool
 * @param {string} aiTool - AI tool identifier
 * @returns {string} Execution mode
 */
export function getExecutionMode(aiTool) {
  if (supportsTask(aiTool)) {
    return ExecutionMode.TASK;
  }
  if (supportsAgents(aiTool)) {
    return ExecutionMode.INLINE;
  }
  return ExecutionMode.MANUAL;
}

/**
 * Get all supported AI tools and their execution modes
 * @returns {Object[]} Array of tool info objects
 */
export function getAllToolsWithModes() {
  const tools = [
    'claude-code', 'opencode', 'cursor', 'cline',
    'roo-code', 'codex', 'copilot', 'windsurf', 'gemini-cli'
  ];

  return tools.map(tool => {
    const config = getAgentConfig(tool);
    return {
      id: tool,
      name: config?.name || tool,
      mode: getExecutionMode(tool),
      supportsTask: supportsTask(tool),
      supportsAgents: supportsAgents(tool)
    };
  });
}

export default {
  ExecutionMode,
  getExecutionMode,
  getAllToolsWithModes,
};
