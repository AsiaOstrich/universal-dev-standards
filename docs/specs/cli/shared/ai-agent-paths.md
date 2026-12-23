# [SHARED-06] AI Agent Paths Specification

**Version**: 1.2.0
**Last Updated**: 2026-12-23
**Status**: Stable
**Spec ID**: SHARED-06

---

## Summary

This specification defines the AI agent paths configuration module (`ai-agent-paths.js`) which provides centralized path configuration for all supported AI agents.

---

## Detailed Design

### Module Location

```
cli/src/config/ai-agent-paths.js
```

### Agent Configuration Structure

```typescript
interface Paths {
  project: string;
  user: string;
}

interface AgentPathConfig {
  name: string;
  tier: string;
  skills: Paths | null;
  commands: Paths | null;
  agents: Paths | null;
  workflows: Paths | null;
  fallbackSkillsPath: string | null;
  supportsSkills: boolean;
  supportsAgents: boolean;
  supportsMarketplace: boolean;
  supportsTask: boolean;
  commandFormat?: string; // only agents whose commands are not Markdown
  installNote?: string;
}
```

### Agent Configurations

A tick under Skills means `supportsSkills` and a skills path; under Commands, Agents and Workflows it means the entry has that path (Agents here is the path, not `supportsAgents`).

| Agent | Skills | Commands | Agents | Workflows | Marketplace | Task |
|-------|--------|----------|--------|-----------|-------------|------|
| claude-code | ✅ | ❌¹ | ✅ | ✅ | ✅ | ✅ |
| opencode | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| cursor | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| cline | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| roo-code | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| codex | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| copilot | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| windsurf | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| gemini-cli | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| antigravity | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

> ¹ **Claude Code v2.1.3+**: Commands and Skills have been merged. UDS CLI now uses Skills for Claude Code.
> See: *"Merged slash commands and skills, simplifying the mental model with no change in behavior."*

### Main API

```typescript
function getAgentConfig(agent: string): AgentPathConfig;
function getAgentDisplayName(agent: string): string;
function getSkillsDirForAgent(agent: string, level: string, projectPath: string): string;
function getCommandsDirForAgent(agent: string, level: string, projectPath: string): string;
function getAgentsDirForAgent(agent: string, level: string, projectPath: string): string;
function getWorkflowsDirForAgent(agent: string, level: string, projectPath: string): string; // removed in 7.1
```

> **7.1**: `getWorkflowsDirForAgent()` was removed with the other unused exports of `cli/src` (dev-platform decision 1159A). No code called it; the CLI has no workflow installer. The other functions above still exist in `cli/src/config/ai-agent-paths.js`, and `supportsMarketplace` is still a field of each agent's entry (the function of the same name was removed).

### Path Resolution

```javascript
function getSkillsDirForAgent(agent, level, projectPath) {
  const config = AI_AGENT_PATHS[agent];
  if (!config?.skills) {
    throw new Error(`Agent ${agent} does not support skills`);
  }

  const pathTemplate = level === 'user' ? config.skills.user : config.skills.project;
  return pathTemplate.startsWith('~')
    ? pathTemplate.replace('~', os.homedir())
    : path.join(projectPath, pathTemplate);
}
```

---

## Acceptance Criteria

- [ ] Every agent in `AI_AGENT_PATHS` has a correct configuration
- [ ] Path resolution handles ~ for user directories
- [ ] Capability flags are accurate per agent
- [ ] Functions throw for unsupported operations

---

## Related Specifications

- [SHARED-07 AI Agent Paths Update](ai-agent-paths-update.md) - January 2026 configuration updates
- [SHARED-05 Skills Installation](skills-installation.md)
- [INIT-02 Configuration Flow](../init/02-configuration-flow.md)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.2.0 | 2026-12-23 | Interface and capability table brought back to the code (`supportsWorkflows` and `supportsCommands` never existed there) |
| 1.1.0 | 2026-01-26 | Claude Code commands set to null (v2.1.3+ merged Commands/Skills) |
| 1.0.0 | 2026-01-23 | Initial specification |
