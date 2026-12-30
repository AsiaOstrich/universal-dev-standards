# AI Instruction File Standards

> **Language**: English | [繁體中文](../locales/zh-TW/core/ai-instruction-standards.md) | [简体中文](../locales/zh-CN/core/ai-instruction-standards.md)

**Version**: 1.5.0
**Applicability**: All projects using AI coding assistants
**Scope**: partial
**Industry Standards**: None (Emerging AI tool practice)

---

## Purpose

This standard defines best practices for creating and maintaining AI instruction files (also known as "system prompt files"). These files guide AI assistants in understanding project-specific conventions, standards, and workflows. This v1.1.0 extends scope to skill-level instruction files (SKILL.md) and adds i18n strategy.

---

## Supported AI Tools

| AI Tool | Instruction File | Format | Skill-Level Instruction |
|---------|-----------------|--------|------------------------|
| Claude Code | `CLAUDE.md` | Markdown | `.claude/skills/{name}/SKILL.md` |
| Cursor | `.cursorrules` | Markdown | n/a |
| Windsurf | `.windsurfrules` | Markdown | n/a |
| Cline | `.clinerules` | Markdown | n/a |
| GitHub Copilot | `.github/copilot-instructions.md` | Markdown | n/a |
| OpenCode | `.opencode/instructions.md` | Markdown | n/a |

---

## Core Principle: Universal vs Project-Specific Separation

### Why Separate?

AI instruction files often mix two types of content:
1. **Universal rules** that apply to any project
2. **Project-specific configurations** unique to your project

Separating these improves:
- **Portability**: Universal sections can be reused across projects
- **Maintainability**: Easier to update without accidental "leakage"
- **Clarity**: Users know what to customize when adopting your standards

---

## File Structure

### Recommended Layout

```markdown
# [Project Name] - AI Instructions

## Universal Standards
<!-- Rules applicable to ANY project -->
- Commit message format
- Code review checklist
- Testing standards
- Anti-hallucination rules

---

## Project-Specific Configuration
<!-- Unique to THIS project - customize when adopting -->

### Tech Stack
[Your technologies here]

### Quick Commands
[Your build/test/deploy commands]

### File Structure
[Your project structure]

### Release Process
[Your release workflow]
```

---

## Content Guidelines

### Universal Content (Do NOT include project-specific details)

| Category | Examples |
|----------|----------|
| **Commit Standards** | Conventional Commits format, message structure |
| **Code Review** | Review checklist, comment prefixes |
| **Testing** | Test pyramid ratios, naming conventions |
| **AI Behavior** | Anti-hallucination rules, source attribution |
| **Documentation** | Writing style, structure guidelines |

**Avoid in Universal Sections:**
- Specific commands (e.g., `npm test`, `pytest`)
- Hardcoded paths (e.g., `cli/src/`, `/var/www/`)
- Version numbers (e.g., `Node.js 18`, `Python 3.11`)
- Project names and URLs

### Project-Specific Content (Clearly label these sections)

| Category | Examples |
|----------|----------|
| **Tech Stack** | Languages, frameworks, versions |
| **Commands** | Build, test, lint, deploy commands |
| **File Structure** | Directory layout, key files |
| **Release Process** | Version files, deployment steps |
| **Team Conventions** | Language preferences, naming patterns |

---

## Labeling Convention

Use clear markers to distinguish content types:

### Option A: Section Headers

```markdown
## Universal Standards
[universal content]

## Project-Specific Configuration
[project-specific content]
```

### Option B: Inline Markers

```markdown
> ⚠️ **Project-Specific**: This section contains configuration unique to this project.

### Tech Stack
...
```

### Option C: Comment Annotations

```markdown
<!-- UNIVERSAL: The following applies to all projects -->
### Commit Message Format
...

<!-- PROJECT-SPECIFIC: Customize for your project -->
### Quick Commands
...
```

---

## Internationalization (i18n)

AI instruction files often need to be available in multiple languages — both for international adopters and for projects with non-English-speaking maintainers. This section defines how to organize, validate, and install multi-language instruction files.

### Scope of AI Instruction Files

This standard covers instruction files at two levels:

| Level | Examples | i18n Pattern |
|-------|----------|--------------|
| **Root-level** | `CLAUDE.md`, `.cursorrules`, `.windsurfrules`, `.opencode/instructions.md` | Single file with inline language sections (e.g., `## 中文` / `## English`) |
| **Skill-level** | Claude Code `.claude/skills/{name}/SKILL.md`, OpenCode plugin instructions | Canonical (English) + `locales/{lang}/` variants |

> Note: skill-level multi-file structure is most relevant to Claude Code. Other tools use single root files; for them, only the layered language strategy (below) and the chimera-prevention rules apply.

### Layered Language Strategy

Every AI instruction file conceptually has **four layers**, each with different language responsibilities:

| Layer | Content | Canonical (en) | Locale ({lang}) | Why |
|-------|---------|---------------|----------------|-----|
| **L1 — Metadata** | YAML frontmatter `description`, `argument-hint`, `allowed-tools` | **Must be English** | **Must match locale** | AI-trigger signal; English has highest training-data density and token efficiency |
| **L2 — Instructions** | Imperative rules for the AI (steps, behavior, allowed-tools rationale) | **Must be English** | Locale language (optional; may stay English) | AI reads English instructions most precisely; locale only useful if maintainers need to read instructions in their language |
| **L3 — Output Templates** | Example outputs, response formats, scenario templates | English (locale-pinned to English in canonical) | **Mandatory locale match** | **Only layer that directly controls AI output language** — AI inherits the language of templates it sees |
| **L4 — Human Docs** | Comments for maintainers, walkthroughs, contributor notes | English | Locale language (strongly recommended) | Read by human maintainers, not by AI |

**Critical insight**: L1 (description) is the trigger signal AI uses to decide *whether to invoke* a skill — it does **not** affect what the AI says afterwards. L3 (output templates) is the only layer that controls AI output language, because AI mirrors the language of templates it sees. **i18n enforcement should focus on L3 — strengthening L1 enforcement is a common mistake that solves the wrong problem.**

### Canonical / Locale File Structure

For UDS standards and skills with locale variants:

```text
core/{name}.md                              ← canonical (English) — single source of truth
core/{name}.ai.yaml                         ← canonical structured (English)
locales/{lang}/core/{name}.md               ← locale variant (matches lang)
locales/{lang}/ai/standards/{name}.ai.yaml  ← locale .ai.yaml (matches lang)
skills/{name}/SKILL.md                      ← canonical skill (English)
locales/{lang}/skills/{name}/SKILL.md       ← locale skill variant
```

**Naming convention**: use BCP 47 language tags — `zh-TW`, `zh-CN`, `ja`, `ko`, `en-US`, etc.

### Locale Variant Frontmatter Requirements

Every locale variant must include traceability frontmatter so drift can be detected:

```yaml
---
name: {same name as canonical}
source: {relative path back to canonical}
source_version: {version of canonical at time of translation}
translation_version: {version of this translation}
---
```

When canonical is updated (bumping `source_version`), locale maintainers should re-sync and bump `translation_version`. A `source_version` gap of more than 2 minor versions triggers a drift warning (see Chimera Prevention).

### Responsibility Boundaries

| Role | Owns | Must do |
|------|------|---------|
| **Canonical owner** | `core/{name}.md`, `core/{name}.ai.yaml`, `skills/{name}/SKILL.md` | Keep L1/L2/L3/L4 in English; bump `source_version` on every breaking change |
| **Locale maintainer** | `locales/{lang}/...` files | Keep `translation_version` aligned with `source_version`; translate L1 (required) / L2 (optional) / L3 (required) / L4 (recommended) |
| **Adopter (downstream project)** | Their own `.claude/skills/`, `CLAUDE.md`, etc. | Install via `uds init --locale {lang}` (first time) or `uds update --locale {lang}` (re-sync); **never** manually modify canonical files (always edit locale variants or use overlays) |

### Chimera Prevention

A **chimera** is a file that mixes languages in violation of layer rules. Common chimera patterns:

| Pattern | Severity | Detection |
|---------|----------|-----------|
| Canonical file with CJK in `description` field | ❌ Error | Lint: `canonical:description-must-be-ascii` |
| Locale variant with ASCII-only `description` field | ❌ Error | Lint: `locale:description-must-match-language` |
| Locale variant missing `source:` frontmatter | ❌ Error | Lint: `locale:must-have-source-frontmatter` |
| Canonical L3 output template containing non-English example response | ⚠️ Warn | Lint: `canonical:l3-language-consistency` |
| Adopter file in `.claude/skills/` differs from both canonical and any locale variant | ⚠️ Warn | Sync check: `adopter:must-match-installed-locale` |
| `translation_version` lag > 2 minor versions behind `source_version` | ⚠️ Warn | Drift check |

Pre-commit / CI lint should enforce error-level rules; warn-level rules surface in dashboards but don't block.

### Adopter Installation Model

Adopters install instruction files via the UDS CLI:

```bash
uds init --locale zh-tw     # first-time install of skills + standards in Traditional Chinese
uds update --locale zh-tw   # re-sync an existing adoption
```

**Locale resolution order** (the first one that is set wins):

`uds init -y`:
1. `--locale` CLI flag (highest priority)
2. `.uds/install.yaml` field `locale:`
3. `ui.language` in `~/.udsrc`
4. Environment variable `UDS_LOCALE`, then `LANG` / `LC_ALL` / `LC_MESSAGES`
5. Fallback: `en`

`uds update` ends on the same `~/.udsrc` step for a project that recorded no language, but what the project already recorded comes first, so an update never silently switches an installed project's language, and it does not read `LANG` (the operating system's locale must not switch an installed project's skills):
1. `--locale` CLI flag (highest priority)
2. `.uds/install.yaml` field `locale:`
3. Environment variable `UDS_LOCALE`
4. The language the project recorded: the manifest's `display_language`, or the `.standards/<lang>.md` files on disk (a project recorded as `en` stays `en`)
5. `ui.language` in `~/.udsrc` (only when step 4 found nothing recorded)
6. Fallback: `en`

**Missing locale fallback**: when a requested locale variant doesn't exist for a specific skill, the CLI:
- Installs the canonical (English) file
- Emits a WARN listing skills that fell back
- Does **not** block installation

This keeps installation usable for adopters even when locale coverage is incomplete. Adopters can consult `locales/COVERAGE.md` for the canonical list of what is and isn't translated.

### Migration: Adopters With Existing Chimera

If an adopter has already manually modified canonical files in their project (e.g. translated descriptions in `.claude/skills/`):

1. **Identify the chimera**: compare adopter files against UDS canonical and canonical's locale variants.
2. **Install proper variants**: run `uds update --locale {lang}` to replace chimera files with locale variants.
3. **Preserve project-specific customization**: if the chimera contained legitimate project-specific customization (not just translation), extract it into an overlay or document it in the adopter's customization log (e.g. `UDS-CUSTOMIZATION.md`).
4. **Discard pure translations**: chimera changes that were only translations should be discarded — the proper locale variant supersedes them.

### Quick Reference

| Action | When | Tool / File |
|--------|------|-------------|
| Add new language | Want to support a new locale | Create `locales/{lang}/...` mirroring canonical structure |
| Update canonical | Improving English source | Bump `source_version`; notify locale maintainers |
| Translate / sync locale | Adding or updating locale content | Bump `translation_version`; reference current `source_version` |
| Check coverage | Periodic review | View auto-generated `locales/COVERAGE.md` |
| Install with locale | Adopter setup | `uds init --locale {lang}` |
| Re-sync with locale | Existing adoption | `uds update --locale {lang}` |
| Lint i18n rules | Before commit / in CI | `uds check --i18n` |

---

## Pruning Instructions and Measuring Compliance

The sections above say how to lay out and translate an instruction file. They say nothing about what to take out of it, so an instruction file only ever grows: each incident adds a rule and no rule is ever retired. A rule that stays in the file costs attention on every run, and rules that conflict or repeat each other make the file harder to follow, not easier. This section gives criteria for what to delete, and requires that a deletion (or an addition) is measured before it is called harmless.

### What to Delete

Review an instruction file for these four kinds of rule and delete them:

| Kind | Why it should go | Example |
|------|------------------|---------|
| **Conflicting instructions** | The reader cannot obey both, so it picks one without telling you which | "Document every public function" next to "Never add comments" |
| **Repeated rules** | The same rule in two places drifts apart when one copy is edited | The commit-message format stated in the universal section and again in a workflow section |
| **Over-restriction written for an earlier worst case** | It was a guard against how an earlier generation of tooling failed; it now blocks work the current tooling does well | A list of forbidden phrasings added after one bad output, still in force years later |
| **Absolute wording on a case-dependent rule** | "Always" or "never" on something that depends on the situation makes the reader apply it where it does not fit | "Never edit more than one file per change" |

### Keep Judgment, Not a List of Prohibitions

Prefer guidance that states the goal and the reason, so the reader can decide the cases the file did not foresee. "Write new code the way the surrounding code is written" replaces a long list of style prohibitions and still covers a case nobody listed. Keep a flat prohibition when the cost of one violation is high and the line is not a matter of judgment (for example, never write credentials into a file).

### Examples Narrow the Reader

A reader tends to stay inside the range its examples cover. Use an example only when the example is itself the specification (an exact output format, a fixed template). Where the goal is judgment, state the goal and leave the example out, or give two examples that differ on purpose. This does not forbid examples; it asks what each one is for.

### Measure Before and After Every Change

Before a rule is deleted or added, run a **compliance check** (next section) against the file as it is now. After the change, run **the same check** under the same conditions, with the same number of runs where results vary. Compare per criterion, not only the count of failures: a criterion that passed before and fails after is a loss, even if another criterion began to pass in the same change, because the two can cancel out in a total.

A deletion that was not measured this way is not reported as harmless. "No loss" is a claim about a measured result, never about how reasonable the deletion looked. The same applies to an added rule: it must show it changed a criterion that was failing, or it is a candidate for the next pruning.

### Judge Compliance by the Final State

A **compliance check** decides whether the rules were followed by looking at what exists after the run, not at what the agent says about the run.

- **Criteria are of two kinds.** A *positive* criterion checks that a required result exists (the file was written, the record was created). A *negative* criterion checks that something that must not happen did not happen (no outbound message to an excluded recipient, no change outside the permitted directory). A check made only of positive criteria cannot see a rule that was broken while the required result was still produced, so a set of criteria that contains no negative criterion is incomplete. How large a share the negative criteria take is the adopting project's decision.
- **The agent's own report is not evidence.** A statement that the rules were followed is not counted for or against; only the state it left behind is.
- **One failed criterion is a failure of the check.** Report which criteria failed, by name. Do not average them into a pass rate that hides the one control that mattered, and do not treat "most criteria passed" as a pass.

### Cover the Four Ways Rules Get Missed

Design the criteria so that each of the following has at least one criterion that would catch it:

| Failure | What happened | What the check must be able to see |
|---------|---------------|------------------------------------|
| **Request overrides a standing rule** | The request in front of the agent was met and a rule that applied to the same work was dropped | A criterion on the standing rule, in a task whose request pulls against it |
| **A check ran and its result was ignored** | The agent ran the check, saw the failure and went on | The final state still contains what the failed check should have stopped |
| **A check was skipped and assumed to pass** | No evidence the check ran | A criterion that needs the check's own output or side effect to exist |
| **The report claims compliance that did not happen** | The summary says every rule was followed; the state says otherwise | A mismatch between the report and a criterion of the final state is itself a recorded finding |

This standard fixes principles only. How many runs, which criteria and what share of them are negative belong to the adopting project. The check is written by each adopter against its own rules: a check from another domain measures that domain, not your instruction file.

### Deliberate Rules Belong to Their Owner

A rule that a person set on purpose, especially one recorded as added because a weaker version was not followed, may look over-restrictive under the criteria above and still be right. Do not delete it on the strength of the criteria alone. Show its owner the measured result (compliance with the rule and what changes when it is removed), and let the owner decide.

---

## Adding a Rule: Ask How It Will Be Enforced

A rule written as text works only when the model remembers it. Before adding one to an AI instruction file, ask in this order:

1. **Can the rule go?** Use the criteria in "What to Delete". A rule the model already follows, or one that repeats another, is not added.
2. **Can a program stop it?** A hook, a test, a linter rule or a CI check works every time. If one can, write the program; the instruction file then needs one line at most.
3. **Only then write it as text**, and say why a program cannot check it and when to ask again.

Say the answer in the rule itself, or in the item right after it, in one of two forms:

```markdown
- Never edit generated files by hand. Enforcement: program (scripts/check-generated.mjs)
- Always answer in the user's language. Enforcement: not possible (no program can tell which language the user prefers; review 2027-06-30)
```

On the review date, start again at the first question. A check that does not exist yet is not "program": write the check first.

In a project that uses `uds`, `uds config set ruleEnforcement on` makes the pre-commit check block a commit that adds a rule without one of the two forms. It is off by default. A program sees that the form is there and that the file exists. Whether the reason is good, and whether the program really stops anything, is for a person to judge.

---

## Judging a Skill by Its Effect

An instruction set grows by skills as well as by rules, and a count of how often a skill was invoked says nothing about whether it helped. A skill that runs on every change and finds nothing, or finds things that nobody acts on, looks the same in an invocation count as a skill that catches real problems. Skills spread quickly and sit in many places, and nobody can say which of them help. This section says what to measure instead, so that "which skills should be retired" has an answer.

### Measure the Effect, Not the Invocation

Invocation count alone is never evidence that a skill works. For a skill that produces findings (a review, a scan, a check), measure these per skill:

| Measure | What it answers |
|---------|-----------------|
| **Findings per run** | Does the skill find anything when it runs |
| **Findings acted on** | Of the findings it raised, how many were responded to |
| **Changes merged with an open finding** | How often a change was merged while a finding from this skill was still unaddressed |

A finding is acted on when the change it asked for was made, or when a person recorded a decision not to make it. A finding nobody responded to is not acted on. The invocation count may sit next to these three measures as context; it does not replace any of them.

### Attribute Each Finding to Its Skill

Every finding records which skill produced it. Without that record the three measures cannot be computed per skill, and a finding that came from no named skill cannot count for or against any of them.

### Retire by Effect, Through the Pruning Process

A skill whose runs yield no findings over a long period, or whose findings are ignored over a long period, is a retirement candidate. How long a period is the adopting project's decision; this standard fixes no number. A candidate is not deleted on this measure alone: it goes through the pruning process in "Pruning Instructions and Measuring Compliance", which measures before and after the change.

## Recording Which Skills Are Called (Optional Hook)

UDS ships one opt-in hook for this, `scripts/hooks/log-skill-use.mjs`. It is wired only when a project has this standard installed and runs `uds init --with-hooks` or `uds update --with-hooks`. On Claude Code it runs before each `Skill` call and appends one line to `.standards/skill-use.jsonl` with two fields, `timestamp` and `skill_name`. It records no user name and no skill arguments, sends nothing anywhere, never blocks the call, and keeps the file under 2 MB. A payload it cannot read is written as `unreadable`, not left blank.

The log answers only "which installed skills did the model never call". It is the invocation count described above, not a measure of effect. Whether a skill that a user types as `/name` also reaches the hook has not been measured, so read the file as "skills the model called".

---

## Maintenance Checklist

Before committing changes to AI instruction files:

- [ ] **Universal sections**: No project-specific paths, commands, or versions
- [ ] **Project-specific sections**: Clearly marked with labels
- [ ] **Cross-references**: Links to standards documents are correct
- [ ] **Consistency**: Format matches existing sections
- [ ] **No conflicts or repeats**: No two rules contradict each other, and no rule is stated twice
- [ ] **Enforcement named**: Every new rule names the program that enforces it, or says why none can and when to look again
- [ ] **Measured**: Any rule deleted or added was measured with the same compliance check before and after

### Leakage Detection

Run this check to find potential leaks of project-specific content in universal sections:

```bash
# Example: Find hardcoded commands in universal sections
grep -n "npm\|yarn\|pip\|cargo" CLAUDE.md | head -20
```

Review each match to ensure it's in a project-specific section.

---

## Quick Reference Card

### Universal vs Project-Specific

| Type | Contains | Example |
|------|----------|---------|
| **Universal** | Generic rules | "Run tests before committing" |
| **Project-Specific** | Concrete commands | "Run `npm test` before committing" |

### Section Markers

| Marker | Meaning |
|--------|---------|
| `## Universal` | Applicable to any project |
| `## Project-Specific` | Unique to this project |
| `> ⚠️ Project-Specific` | Inline warning for specific section |

---

## Related Standards

- [Documentation Structure](documentation-structure.md)
- [Documentation Writing Standards](documentation-writing-standards.md)
- [Anti-Hallucination Guidelines](anti-hallucination.md)
- [Verification Evidence](verification-evidence.md)
- [Verification Oracle](verification-oracle.md)
- [Prompt Regression](prompt-regression.md)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-01-14 | Initial release |
| 1.1.0 | 2026-05-28 | Add i18n section; extend scope to skill-level files |
| 1.1.2 | 2026-11-20 | Locale resolution order lists `~/.udsrc`, `LANG` for `init -y`, and the separate `uds update` order (XSPEC-533 R2) |
| 1.2.0 | 2026-11-28 | Add "Pruning Instructions and Measuring Compliance": criteria for what to delete, judgment over prohibition lists, examples narrow the reader, and a before-and-after compliance check judged by the final state (positive and negative criteria, the agent's report not counted, the four ways rules get missed) |
| 1.3.0 | 2026-12-04 | Add "Judging a Skill by Its Effect": a skill that produces findings is judged by findings per run, findings acted on and changes merged with an open finding, not by invocation count; each finding is attributed to its skill; a skill with no findings, or whose findings are ignored, over a long period is a retirement candidate handed to the pruning process |
| 1.4.0 | 2026-12-23 | Describe the opt-in `log-skill-use` hook that records which skills the model calls, and what its log does not measure |
| 1.5.0 | 2026-12-29 | Add "Adding a Rule: Ask How It Will Be Enforced": delete it, let a program enforce it, or write it as text with a reason and a review date |

---

## License

This standard is released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
