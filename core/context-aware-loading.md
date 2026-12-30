# Context-Aware Standard Loading

> **Language**: English | [繁體中文](../locales/zh-TW/core/context-aware-loading.md)

**Version**: 1.1.1
**Applicability**: All projects using AI-optimized standards (.ai.yaml)
**Scope**: universal

---

## Purpose

This standard defines a protocol for AI tools to selectively load development standards based on the current task context. Instead of loading all standards at once, AI tools load a core set always and activate additional standards on demand, reducing token usage and improving focus.

---

## Quick Reference

| Concept | Description |
|---------|-------------|
| **Domain** | A named group of related standards (e.g., `testing`, `quality`) |
| **Always-On** | Standards loaded in every session regardless of task |
| **On-Demand** | Standards loaded only when the task context matches their domain triggers |
| **Domain Mappings** | The single source of truth is the `domains` section of `context-aware-loading.ai.yaml` |

---

## 1. Domain Classification

### 1.1 Always-On Standards

These standards are fundamental to every AI interaction and must always be loaded:

| Standard | Reason |
|----------|--------|
| `anti-hallucination` | Prevents fabrication in every task |
| `commit-message` | Every session may produce commits |
| `checkin-standards` | Quality gates apply to all changes |
| `project-context-memory` | Project decisions must always be respected |
| `developer-memory` | Past insights should always be available |
| `ai-response-navigation` | Its rules apply to every response |
| `context-aware-loading` | Decides which other standards to load |

### 1.2 On-Demand Domains

| Domain | Standards | Activation Triggers |
|--------|-----------|---------------------|
| `testing` | testing, unit-testing, integration-testing, test-completeness-dimensions, tdd, bdd, atdd | Writing tests, test file edits, "test coverage" discussion |
| `specification` | spec-driven-development, forward-derivation, reverse-engineering, requirement-engineering | `/sdd`, `/spec` commands, spec file edits |
| `quality` | code-review, refactoring, security, performance, accessibility | `/code-review` command, PR review, "refactor" discussion |
| `documentation` | documentation-structure, documentation-writing, ai-instruction, changelog | Writing docs, README/CHANGELOG edits |
| `workflow` | git-workflow, github-flow, squash-merge, versioning, deployment | Branch operations, release preparation, merging |
| `architecture` | ai-friendly-architecture, project-structure, error-codes, logging | Architecture decisions, project setup |

---

## 2. Activation Protocol

### 2.1 Loading Decision Flow

```
Session Start
  ├─ Load all always-on standards
  ├─ Scan user request for trigger keywords
  ├─ Match file patterns if user is editing files
  ├─ Detect slash commands (/sdd, /code-review, etc.)
  └─ Load matching on-demand standards
```

### 2.2 Manifest Domains Configuration

Optional. A project can also write domain mappings in `manifest.json`. `uds` never writes this field, and only the optional hook in section 3.3 reads it:

```json
{
  "domains": {
    "always-on": [
      "ai/standards/anti-hallucination.ai.yaml",
      "ai/standards/commit-message.ai.yaml",
      "ai/standards/checkin-standards.ai.yaml",
      "ai/standards/project-context-memory.ai.yaml",
      "ai/standards/developer-memory.ai.yaml"
    ],
    "testing": [
      "ai/standards/testing.ai.yaml",
      "ai/options/testing/unit-testing.ai.yaml",
      "ai/options/testing/integration-testing.ai.yaml",
      "ai/standards/test-completeness-dimensions.ai.yaml",
      "ai/standards/test-driven-development.ai.yaml",
      "ai/standards/behavior-driven-development.ai.yaml",
      "ai/standards/acceptance-test-driven-development.ai.yaml"
    ]
  }
}
```

---

## 3. Custom Domains

Projects can define custom domains in `manifest.json` using the `extensions` array. Custom domains are **additive only** — they cannot override built-in domains.

### 3.1 Extension Format

```json
{
  "extensions": [
    {
      "type": "custom-domain",
      "domain": "ml-pipeline",
      "description": "Standards for ML pipeline workflows",
      "triggers": ["pipeline", "model training", "dataset", "*.pipeline.*"],
      "standards": ["ai/standards/custom-ml-pipeline.ai.yaml"]
    }
  ]
}
```

### 3.2 Custom Domain Rules

| Rule | Description |
|------|-------------|
| **Additive only** | Custom domains cannot override or shadow built-in domains |
| **Unique names** | Domain names must not conflict with built-in domain names |
| **Standard paths** | Referenced standards must exist in the project |
| **Trigger format** | Same format as built-in domain triggers (keywords, file patterns, commands) |

### 3.3 Hook-Based Enforcement (Optional)

For Claude Code users, a `UserPromptSubmit` hook can automatically inject relevant standards based on the user's prompt. The hook reads the prompt, matches it against manifest domain triggers (both built-in and custom), and outputs matching standard file paths as context.

**Requirements:**
- Hook execution must complete in < 500ms
- Hook failures must not block the user's prompt
- Hook output must fit the host's limit. Claude Code replaces output over 10,000 characters by a file path and a short preview. A list that is too long must be shortened by the hook itself, from the least important entry back, and must say how many entries it left out
- See `scripts/hooks/inject-standards.mjs` for reference implementation

---

## 4. Implementation Guidelines

### 4.1 For Standard Authors

- Register new standards in the `domains` section of `context-aware-loading.ai.yaml` under the appropriate domain
- Choose `always-on` only for standards that genuinely apply to every interaction
- Define specific, actionable triggers in the domain configuration (not vague keywords)
- Assign each standard to exactly one domain

### 4.2 For AI Tool Integrations

- At session start, always load the `always-on` domain
- Parse user's first message for trigger keywords before loading additional standards
- When in doubt, load the standard — false positives are better than missing context
- Cache domain membership for the session duration

### 4.3 Backward Compatibility

- Existing `manifest.json` without `domains` continues to work (all standards loaded)
- The `domains` field is additive — it does not remove existing `standards` list behavior

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.1.1 | 2026-12-29 | Hook output must fit the host's limit and say what it left out (§3.3) |
| 1.1.0 | 2026-12-25 | Always-on now lists `ai-response-navigation` and this standard; the source of the domain mappings is this standard, not `manifest.json` |
| 1.0.0 | 2026-03-16 | Initial standard definition |

---

## License

This standard is released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
