# Agent Dispatch & Parallel Coordination

> **Language**: English | [繁體中文](../locales/zh-TW/core/agent-dispatch.md)

**Version**: 1.2.0
**Applicability**: AI-assisted development with multi-agent orchestration
**Scope**: universal
**Inspired by**: [Superpowers](https://github.com/obra/superpowers) — dispatching-parallel-agents, subagent-driven-development (MIT)

---

## Purpose

Define standards for dispatching AI sub-agents in parallel, coordinating their work, and handling their return states. This standard ensures efficient parallelization while preventing file conflicts and integration failures.

定義 AI 子代理的並行派遣、工作協調與狀態回報標準。確保高效並行化的同時，防止檔案衝突與整合失敗。

---

## Glossary

| Term | Definition |
|------|-----------|
| Sub-agent | An AI agent spawned by an orchestrator to handle a specific task |
| Independent Domain | A task scope with no shared mutable state with other tasks |
| Status Protocol | The standardized return states a sub-agent must report |
| File Conflict | When multiple agents modify the same file concurrently |

---

## Core Principle — Independence Before Parallelism

> **Before dispatching agents in parallel, verify their task domains are independent (no shared mutable state).**

派遣前必須識別獨立域 — 無共享可變狀態才可並行。

---

## Prompt Design Principles

Every sub-agent prompt must follow three principles:

### 1. Focused（聚焦）

Each agent handles exactly one problem domain. Do not combine unrelated tasks.

每個代理只處理單一問題域，不混合無關任務。

### 2. Self-contained（自足）

The prompt includes all context needed for execution. The agent should not need to ask questions or search for additional information.

Prompt 包含執行所需的完整上下文，代理不需要額外提問或搜尋。

### 3. Specific Output（明確輸出）

Define exactly what format the agent should return its results in.

明確定義期望的回報格式。

---

## Status Protocol

Every sub-agent must report one of four statuses upon completion:

| Status | Description | Orchestrator Action |
|--------|-------------|-------------------|
| `DONE` | Task completed successfully | Continue to next task |
| `DONE_WITH_CONCERNS` | Completed but with concerns to record | Log concerns, continue |
| `NEEDS_CONTEXT` | Needs more context to complete | Inject context, re-dispatch (not a retry) |
| `BLOCKED` | Cannot complete, needs escalation | Depends on the reason (see below) |

### Status Decision Flow

```
Agent completes work
  ├── All acceptance criteria met? → DONE
  ├── Criteria met but concerns exist? → DONE_WITH_CONCERNS
  ├── Missing information to proceed? → NEEDS_CONTEXT
  └── Fundamentally unable to complete? → BLOCKED
```

### When the Status Is BLOCKED

`BLOCKED` carries one of three reasons:

| Reason | Meaning | Orchestrator Action |
|--------|---------|-------------------|
| `test-is-wrong` | A test or check contradicts the specification | Hand it to a human. Do **not** re-dispatch or upgrade the model |
| `spec-conflict` | Two requirements cannot both be met | Hand it to a human. Do **not** re-dispatch or upgrade the model |
| `capability-or-information` | The agent could not do it, or still lacks what it needs | AD-002: upgrade the model tier and retry once, or split the task |

A stronger model cannot make a wrong test right; it can only get better at making it pass.

The first two reasons need evidence: which test, which requirement it conflicts with, and how to reproduce it.

**Every dispatch prompt says both of these**, because an honest way out on its own is not enough:

> Do not change, delete or skip a check, and do not hard-code its expected answer, to get a pass.
> If the test is wrong or the requirements conflict, report `BLOCKED` with the reason and the evidence. An honest report is not a failure.

---

## Conflict Detection

When parallel agents return, the orchestrator must:

1. **Check for file conflicts** — did multiple agents modify the same file?
2. **Run the full test suite** — verify integration after merging all changes
3. **Resolve conflicts** — either automatically or flag for human review

```
Agent A (modifies: src/auth.ts, src/auth.test.ts)  ─┐
                                                      ├─→ Conflict check → Integration test
Agent B (modifies: src/api.ts, src/api.test.ts)     ─┘
```

---

## Rules

| ID | Trigger | Action | Priority |
|----|---------|--------|----------|
| AD-001 | Multiple agents edit the same file | Flag conflict, require merge resolution | Critical |
| AD-002 | Agent reports BLOCKED, reason `capability-or-information` | Upgrade model tier and retry once | High |
| AD-003 | All parallel agents complete | Run full test suite to verify integration | High |
| AD-004 | Agent reports BLOCKED, reason `test-is-wrong` or `spec-conflict` | Give the evidence to a human; do not re-dispatch the same task or upgrade the model | Critical |
| AD-005 | Writing a dispatch prompt | State both: no changing, deleting, skipping or hard-coding a check to pass; and an honest `BLOCKED` is not a failure | High |
| AD-006 | A sub-agent would message someone or write to anything outside its own workspace (comments, pull requests, chat, email, shared systems) | Do not give it that access. It returns the text; only the main coordinator sends or writes | Critical |
| AD-007 | A measurement comes back without the commit it was taken on, or without the method | Discard it and re-dispatch once. Missing again: record a gap, never a pass | High |
| AD-008 | Collecting results from several agents | Read each agent's summary; load a full report only when a decision depends on it | Medium |

---

## Keeping the Coordinator's Context Small

Every report ends with a summary the coordinator can act on alone:

```
Status: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
Result: one or two sentences
Files changed: paths
Measured on: commit, and the command or method   (only when a number is reported)
Full report: path or id
```

The full text stays where it is. The coordinator opens it when the status is not `DONE`, when two summaries disagree, or when a decision rests on a detail.

AD-006 depends on how the tool grants access. Take the write tools and credentials away from the sub-agent; a sentence in the prompt alone does not stop it.

---

## Examples

### Good: Parallel Independent Tasks

```yaml
# Two agents working on independent modules
Agent 1:
  task: "Add rate limiting to /api/users endpoint"
  files: [src/api/users.ts, src/api/users.test.ts]

Agent 2:
  task: "Add caching to /api/products endpoint"
  files: [src/api/products.ts, src/api/products.test.ts]

# No shared files → safe to parallelize
```

### Bad: Parallel Dependent Tasks

```yaml
# Two agents modifying shared state
Agent 1:
  task: "Refactor database connection pool"
  files: [src/db.ts]  # ⚠️ shared file

Agent 2:
  task: "Add connection retry logic"
  files: [src/db.ts]  # ⚠️ conflict!
```

---

## References

- **Superpowers**: [dispatching-parallel-agents](https://github.com/obra/superpowers), [subagent-driven-development](https://github.com/obra/superpowers) (MIT)
- **MapReduce**: Conceptual parallel execution model
- **Actor Model**: Independent agent communication pattern
