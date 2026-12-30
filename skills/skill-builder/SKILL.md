---
name: skill-builder
scope: universal
description: |
  [UDS] Turn a repeated manual process into a properly scoped Skill, with the right amount of process along the way.
  Use when: the same multi-step sequence has been done manually three or more times, formalising an ad-hoc Skill, deciding where a Skill belongs.
  Not for: recording historical facts or project state — that belongs in memory, not a Skill; one-off tasks that will not recur.
  Keywords: skill, skill builder, process knowledge, repeated process, automation, 技能建立, 流程知識, 自動化.
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
argument-hint: "[process description | 流程描述]"
---

# Process-to-Skill Assistant

> **Language**: English | [繁體中文](../../locales/zh-TW/skills/skill-builder/SKILL.md) | [简体中文](../../locales/zh-CN/skills/skill-builder/SKILL.md)

Guides you from "I keep doing this manually" to a properly built Skill,
with the right amount of process along the way.

## When to Use

- You've done the same multi-step sequence ≥ 3 times manually
- A teammate asks "how do we do X again?" for the 3rd time
- You built a Skill ad-hoc and want to formalize it

## Core Principle

> A Skill records **process knowledge**. Memory records historical facts.
> When you notice yourself executing the same steps repeatedly, that's a Skill candidate.

## Decision Tree

```
New Skill needed?
├── Modifying existing Skill?
│     → Delta path: append ## MODIFIED / ## ADDED to existing SKILL.md
│                   update version field → done
│
├── Answer these 4 questions (any "yes" → Complex):
│     1. More than 7 steps?
│     2. Branching logic between steps (if/else)?
│     3. Requires knowledge from 3+ separate standards/decisions?
│     4. Output directly affects sub-project source code?
│
├── All "no" → Simple path
│     → Fill Skill Brief (templates/SKILL-BRIEF-TEMPLATE.md)
│     → Create SKILL.md directly (no XSPEC needed)
│
└── Any "yes" → Complex path
      → Create XSPEC first → run /sdd
      → Return here after XSPEC Approved

Deprecating a Skill?
  → Add to SKILL.md frontmatter:
      status: deprecated
      deprecated_at: YYYY-MM-DD
      deprecated_reason: "..."
      superseded_by: "/new-skill"   (if applicable)
  → Mark archived in SKILL-CANDIDATES.md
```

## Placement Decision

Before creating SKILL.md, decide where it belongs:

| Condition | Placement |
|-----------|-----------|
| Steps reference project-specific paths (e.g. TECH-RADAR.md, DEC-*.md) | Project: `{project}/.claude/skills/` |
| Steps are universal (no project-specific paths) | UDS: `skills/{name}/` + zh-TW locale |

## Gotchas Section

Every new Skill skeleton carries a `## Gotchas` section (zh-TW: `## 常見陷阱`, zh-CN: `## 常见陷阱`). It **ships empty**: do not pre-fill "mistakes the model might make". A guessed mistake is a claim nobody observed; an empty section is honest, and every entry that later appears is evidence.

**Entry rule**: an entry is added only from a failure that was actually observed. Every entry cites all four fields:

| Field | What to write |
|-------|---------------|
| **Date** | The day the failure was observed (YYYY-MM-DD) |
| **Situation** | The prompt or situation that triggered it |
| **What the model did** | The wrong behavior, as it actually happened |
| **Correct behavior** | What the model should have done instead |

An entry that cannot cite an original failure is not accepted.

**Admission bar**:
- Do not write what the model already does right without being told.
- An entry states a fact or a constraint, not a sequence of steps. Steps belong in the workflow.

## Workflow

### Step 1 — Describe the Process

Capture the repeated sequence:
- What steps, in what order?
- How many times done manually so far?
- What tools or files does it touch?

### Step 2 — Update SKILL-CANDIDATES.md

Open your project's `SKILL-CANDIDATES.md` (copy from `templates/SKILL-CANDIDATES.md` if first time):
- Not yet recorded → add row, fill current count
- Already recorded → increment count
- Count reached 3 → mark trigger ✅, proceed

### Step 3 — Choose Path (Simple / Complex / Delta)

Answer the 4 judgment questions. Determine: Simple, Complex, or Delta.

### Step 4a — Simple: Fill Skill Brief

Use `templates/SKILL-BRIEF-TEMPLATE.md`:
- Trigger context (when would you use this?)
- Core steps (3–7, ordered)
- Acceptance Criteria (2–3 items)
- Out of scope (explicit boundaries)
- Gotchas section (left empty; see [Gotchas Section](#gotchas-section))

### Step 4b — Complex: Create XSPEC

Run `/sdd` to create XSPEC. Return to Step 5 after XSPEC is Approved.

### Step 4c — Delta: Identify Change Scope

Identify which sections of the existing SKILL.md change.
Add `## MODIFIED Requirements` or `## ADDED Requirements` at the end.

**Misuse rule**: when an existing Skill is misused once, write that failure up as one entry in its `## Gotchas` section (see [Gotchas Section](#gotchas-section)). Add the section first if the Skill has none; it starts with that one observed entry, never with invented ones.

### Step 5 — Create / Update SKILL.md

Generate SKILL.md from the Brief or XSPEC:
- Verify frontmatter: `name`, `scope`, `description`, `allowed-tools`
- New Skill: include a `## Gotchas` section and leave it empty
- For UDS skills: create zh-TW locale version too
- For project skills: place in `{project}/.claude/skills/{name}/SKILL.md`

**How to write it** (a skill is read in full every time it is opened, so every line costs):
- Keep `SKILL.md` under 500 lines. Move detail that only some uses need to files beside it, and say when to read each.
- Give the reason for a step instead of adding "MUST" or "ALWAYS". A model that knows why can handle the case you did not think of.
- A step that is the same every time (convert, check, count) goes into a script next to `SKILL.md`. Run the script; do not describe it.
- In the description, say what it is for and when to use it, in the words users really type.

### Step 6 — Try It, Then Show the User

1. Write down two or three sentences a user would really type. One of them should not name the skill.
2. Ask each in a new session, without explaining the skill. Note whether the skill was opened and what came back.
3. Show the user the answers next to the sentences, and ask whether they are right. Opened is not the same as right.
4. **Changing an existing skill?** Ask the same sentences with the old version too (`git worktree add ../before HEAD`) and show both. If you cannot tell which is better, say so.
5. A sentence that goes equally well without the skill, or equally badly with it, tells you nothing. Replace it.

### Step 7 — Update SKILL-CANDIDATES.md

Mark the candidate row: trigger ✅, Skill column filled.

### Step 8 — Commit

```
feat(skills): Add /{skill-name} skill. 新增 /{skill-name} Skill。

{English description, 1-2 lines}

{Chinese description, 1-2 lines}

Co-Authored-By: {the model that wrote it} <noreply@anthropic.com>
```

## Output Checklist

After completing all steps, verify:

- [ ] `SKILL-CANDIDATES.md` updated (trigger ✅, Skill name filled)
- [ ] `SKILL.md` created with complete frontmatter (`name`/`scope`/`description`/`allowed-tools`)
- [ ] Simple path: Skill Brief referenced or preserved
- [ ] New Skill: `## Gotchas` section present and empty (no invented entries)
- [ ] `SKILL.md` under 500 lines; repeated steps are scripts
- [ ] Tried on 2–3 real sentences in new sessions, and the user saw the answers (modified Skill: next to those of the old version)
- [ ] Modified Skill: any observed misuse is written up as a Gotchas entry with date, situation, what the model did, correct behavior
- [ ] Complex path: XSPEC ID noted in SKILL.md header comment
- [ ] UDS skill: zh-TW locale file created
- [ ] Deprecated: `status: deprecated` in frontmatter
- [ ] git commit completed

## References

- Skill Brief template: [templates/SKILL-BRIEF-TEMPLATE.md](../../templates/SKILL-BRIEF-TEMPLATE.md)
- Candidate tracking: [templates/SKILL-CANDIDATES.md](../../templates/SKILL-CANDIDATES.md) (copy to your project)
- ADR standards: [core/adr-standards.md](../../core/adr-standards.md)
