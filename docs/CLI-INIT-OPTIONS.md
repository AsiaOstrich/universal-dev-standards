# UDS CLI Init Options Complete Guide

> **Language**: English | [繁體中文](../locales/zh-TW/docs/CLI-INIT-OPTIONS.md) | [简体中文](../locales/zh-CN/docs/CLI-INIT-OPTIONS.md)
>
> **Version**: 3.11.0
> **Last Updated**: 2026-12-18

This document provides detailed explanations for every option in the `uds init` command, including use cases, effects, and recommended choices.

---

## Table of Contents

1. [AI Tools Selection](#1-ai-tools-selection)
2. [Skills Installation Location](#2-skills-installation-location)
3. [Standards Scope](#3-standards-scope)
4. [Format](#4-format)
5. [Standard Options](#5-standard-options)
6. [Extensions](#6-extensions)
7. [Integration Configuration](#7-integration-configuration)
8. [Content Mode](#8-content-mode)
9. [Methodology (Experimental)](#9-methodology-experimental)
10. [CLI Parameter Reference](#10-cli-parameter-reference)

---

## 1. AI Tools Selection

### Interactive Prompt

```
? Which AI tools are you using?
  ── Dynamic Skills ──
❯ ◉ Claude Code (推薦) - Anthropic CLI with dynamic Skills
  ── Static Rule Files ──
  ◯ Cursor (.cursorrules)
  ◯ Windsurf (.windsurfrules)
  ◯ Cline (.clinerules)
  ◯ GitHub Copilot (.github/copilot-instructions.md)
  ◯ Google Antigravity (.agents/AGENTS.md) - Gemini Agent
  ── AGENTS.md Tools ──
  ◯ OpenAI Codex (AGENTS.md) - OpenAI Codex CLI
  ◯ OpenCode (AGENTS.md) - Open-source AI coding agent
  ── Gemini Tools ──
  ◯ Gemini CLI (GEMINI.md) - Google Gemini CLI
  ──────────────
  ◯ None / Skip
```

### Description

Select the AI coding assistants you use in your project. The CLI will generate corresponding integration files based on your selection.

### Supported Tools

| Tool | Generated File | Format | Description |
|------|----------------|--------|-------------|
| **Claude Code** | `CLAUDE.md` | Markdown | Anthropic CLI with dynamic Skills support |
| **Cursor** | `.cursorrules` | Plaintext | Cursor IDE rules file |
| **Windsurf** | `.windsurfrules` | Plaintext | Windsurf IDE rules file |
| **Cline** | `.clinerules` | Plaintext | Cline extension rules file |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Markdown | Copilot custom instructions |
| **Google Antigravity** | `.agents/AGENTS.md` | Markdown | Gemini Agent system instructions |
| **OpenAI Codex** | `AGENTS.md` | Markdown | OpenAI Codex CLI |
| **OpenCode** | `AGENTS.md` | Markdown | Open-source AI coding agent (shares file with Codex) |
| **Gemini CLI** | `GEMINI.md` | Markdown | Google Gemini CLI |

### Categories

```
── Dynamic Skills ──
  Claude Code (Recommended) - Supports dynamic Skills loading

── Static Rule Files ──
  Cursor, Windsurf, Cline, GitHub Copilot, Google Antigravity

── AGENTS.md Tools ──
  OpenAI Codex, OpenCode (share AGENTS.md)

── Gemini Tools ──
  Gemini CLI
```

### Use Cases

| Scenario | Recommended Choice |
|----------|-------------------|
| Primarily using Claude Code | Select only Claude Code |
| Team members use different tools | Select all tools used by the team |
| Want the most complete rule coverage | Select Claude Code + other tools |

### Notes

- **Codex + OpenCode**: Both share `AGENTS.md`, only one file will be generated
- **`AGENTS.md` asks for reading first**: its UDS block tells the tool to read the rules that hold for every answer before the first answer. That uses more input tokens in every session
- **Claude Code only**: Will trigger Skills installation location prompt
- **Multiple tools selected**: Will use shared integration configuration

---

## 2. Skills Installation Location

### Interactive Prompt (Multi-Agent Selection)

```
? Select AI agents to install Skills for:
  ── Claude Code ──
  ◯ Claude Code (User Level) - ~/.claude/skills/
❯ ◉ Claude Code (Project Level) - .claude/skills/   (pre-selected: the main path)
  ── OpenCode ──
  ◯ OpenCode (User Level) - ~/.config/opencode/skill/
  ◯ OpenCode (Project Level) - .opencode/skill/
  ── Cline ──
  ◯ Cline (User Level) - ~/.cline/skills/
  ◯ Cline (Project Level) - .cline/skills/
  ── Other Agents ──
  ◯ Roo Code, Codex, Copilot, Windsurf, Gemini CLI...
  ──────────────
  ◯ Skip Skills Installation
```

### Description

Select which AI agents to install Skills for. **v3.5.0 supports installing Skills to multiple agents simultaneously**. Each agent has its own skills directory path.

### Options

| Agent | User Level Path | Project Level Path | Notes |
|-------|-----------------|-------------------|-------|
| **Claude Code** | `~/.claude/skills/` | `.claude/skills/` | Also supports Plugin Marketplace |
| **OpenCode** | `~/.config/opencode/skill/` | `.opencode/skill/` | Full SKILL.md support |
| **Cline** | `~/.cline/skills/` | `.cline/skills/` | Uses Claude skills path |
| **Roo Code** | `~/.roo/skills/` | `.roo/skills/` | Mode-specific: `.roo/skills-{mode}/` |
| **OpenAI Codex** | `~/.codex/skills/` | `.codex/skills/` | Full SKILL.md support |
| **GitHub Copilot** | `~/.copilot/skills/` | `.github/skills/` | Full SKILL.md support |
| **Windsurf** | `~/.codeium/windsurf/skills/` | `.windsurf/skills/` | Skills since Jan 2026 |
| **Gemini CLI** | `~/.gemini/skills/` | `.gemini/skills/` | Preview support |

> **Note**: Cursor does not support SKILL.md format yet (uses `.mdc` rules format).

### Detailed Explanation

#### Plugin Marketplace (an alternative, with limits)

Not a choice in the prompt. It is Claude Code's own plugin system; to use it, deselect everything in the prompt (or pass `--skills-location marketplace`) and run this inside Claude Code:

```bash
/plugin marketplace add AsiaOstrich/universal-dev-standards
/plugin install universal-dev-standards@asia-ostrich
```

**Pros**:
- Claude Code updates it; no command to run
- Puts no files in the project

**Limits**:
- Claude Code only
- English skill texts only (the plugin has no language choice)
- Follows stable releases only: a beta of UDS gets no beta skills, and you cannot lock a specific version
- Requires a network connection
- `uds check` cannot compare its skill files one by one
- With the skills also in the project, Claude Code lists every skill twice; `uds check` warns

#### User Level

```
~/.claude/skills/
├── universal-dev-standards/
│   ├── ai-collaboration-standards/
│   ├── commit-standards/
│   └── ...
```

**Pros**:
- Shared across all projects
- Works offline
- Manual version control

**Cons**:
- Requires manual updates
- Not version controlled with project

#### Project Level (the main path, and the default of `uds init --yes`)

The Traditional and Simplified Chinese skill texts are part of the npm package (`--locale zh-tw` or `zh-cn`), so installing them needs no network. If a copy of UDS lacks them, UDS says so and installs the English texts.


```
your-project/
├── .claude/
│   └── skills/
│       └── universal-dev-standards/
│           ├── ai-collaboration-standards/
│           └── ...
```

**Pros**:
- Can be added to Git version control
- Team members share the same version
- Project independent, doesn't affect other projects

**Cons**:
- Increases project size
- Requires manual updates
- Consider adding to `.gitignore` (depending on needs)

### Decision Flow

```
Which AI tools do you use?
    │
    ├─ Any tool that reads SKILL.md (Claude Code, OpenCode, Codex, Copilot, ...)
    │     → Project Level (the main path, pre-selected)
    │         └─ Want the skills in every project on this machine too? → add User Level
    │
    └─ Claude Code only, and English texts, stable releases only and
       no files in the project are fine?
          → Plugin Marketplace (--skills-location marketplace)
```

---

## 3. Standards Scope

> **This is not a choice any more.** `uds init` does not ask which standards to copy, and it has no option for it. An earlier version of this guide described a prompt ("How should standards be installed? Lean / Complete") that chose between copying only the Reference standards and copying the Reference and Skill standards. That prompt is not in the `uds init` flow: the function behind it, `promptStandardsScope()`, has not been called since 5.0 (the release that made `uds init` install every standard), and it was removed in 7.1.

`uds init` still stores a scope value (`minimal` when it installs skills, `full` with `--skills-location none`), but nothing reads it. `uds init -y --skills-location project` and `uds init -y --skills-location none` copy the same standards into `.standards/` (73 of them when this was measured on 2026-12-17).

To see which standards a project has, read `standards` in `.standards/manifest.json`. To add one that `uds init` did not install, use `uds update --add-standard <id>`.

---

## 4. Format

### Interactive Prompt

```
? Select standards format:
❯ Compact (推薦) - YAML format, optimized for AI reading
  Detailed - Full Markdown, best for human reading
  Both (進階) - Include both formats
```

### Description

Determines the format of copied standard files.

### Options

| Format | File Type | Token Usage | Use Case |
|--------|-----------|-------------|----------|
| **Compact** (Recommended) | `.ai.yaml` | ~31% smaller<sup>†</sup> | AI assistants, automation |
| **Detailed** | `.md` | Standard | Human reading, team training |
| **Both** | Both formats | Higher | Need both purposes |

<sup>†</sup> Measured 2026-07-23 across the 135 standards that ship in both forms:
872,380 bytes of `.ai.yaml` against 1,271,471 bytes of `.md`. Reproduce with the commands in
[Content Architecture §7](reference/CONTENT-ARCHITECTURE.md#7-how-to-re-measure).
This figure previously read "~80% reduction", which no measurement supports —
pick this option for structured machine parsing, not for a large token saving.

### Detailed Explanation

#### Compact (Recommended)

```yaml
# commit-message.ai.yaml
format: "<type>(<scope>): <subject>"
types:
  feat: New feature
  fix: Bug fix
  docs: Documentation
rules:
  - subject_max_length: 72
  - use_imperative_mood: true
```

**Characteristics**:
- Structured YAML format — deterministic to parse
- Suitable for AI parsing
- ~31% smaller than the Markdown form (measured; see the note above)

#### Detailed

```markdown
# Commit Message Guide

## Format
<type>(<scope>): <subject>

## Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation

## Rules
- Subject line maximum 72 characters
- Use imperative mood: "add" not "added"
```

**Characteristics**:
- Easy for human reading
- Detailed explanations and examples
- Suitable for team training

#### Both

Copies both formats, suitable when you need:
- AI automated processing
- Human reference reading

---

## 5. Standard Options

### Description

Configuration options for specific standards.

### 5.1 Git Workflow

#### Interactive Prompt

```
? Select Git branching strategy:
❯ GitHub Flow (推薦) - Simple, continuous deployment
  GitFlow - Structured releases with develop/release branches
  Trunk-Based - Direct commits to main, feature flags
```

Determines the team's Git branching strategy.

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **GitHub Flow** (Recommended) | Simple, continuous deployment | Small teams, web apps, continuous deployment |
| **GitFlow** | Structured, has develop/release branches | Large teams, periodic releases, multi-version maintenance |
| **Trunk-Based** | Direct commits to main, feature flags | Highly automated, mature CI/CD |

#### GitHub Flow

```
main ──────────────────────────────>
       \         /
        feature ─
```

- Only `main` branch
- Feature branch → PR → Merge
- Suitable for continuous deployment

#### GitFlow

```
main    ─────────────────────────────>
              \         /
develop ───────────────────────────>
           \   /     \   /
         feature   release
```

- `main` + `develop` branches
- Feature → develop → release → main
- Suitable for planned releases

#### Trunk-Based

```
main ─────────────────────────────>
       │   │   │
       ↑   ↑   ↑
     Direct commits or very short PRs
```

- Everyone commits directly to main
- Uses feature flags
- Requires highly automated testing

### 5.2 Merge Strategy

#### Interactive Prompt

```
? Select merge strategy:
❯ Squash Merge (推薦) - Clean history, one commit per PR
  Merge Commit - Preserve full branch history
  Rebase + Fast-Forward - Linear history, advanced
```

Determines PR merge method.

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **Squash Merge** (Recommended) | Compress to single commit | Clean history, most projects |
| **Merge Commit** | Preserve complete branch history | Need detailed history tracking |
| **Rebase + Fast-Forward** | Linear history, advanced | Pursuit of perfect linear history |

### 5.3 Commit Language

#### Interactive Prompt

```
? Select commit message language:
❯ English (推薦) - Standard international format
  Traditional Chinese (繁體中文) - For Chinese-speaking teams
  Bilingual (雙語) - Both English and Chinese
```

Determines commit message language.

| Language | Example | Use Case |
|----------|---------|----------|
| **English** (Recommended) | `feat(auth): add OAuth2 support` | International teams, open source projects |
| **Traditional Chinese** | `feat(auth): 實作 OAuth2 支援` | Traditional Chinese teams (English type, Chinese subject) |
| **Bilingual** | `feat(auth): add OAuth2 / 新增 OAuth2` | Bilingual environments |

### 5.4 Test Levels

#### Interactive Prompt

```
? Select test levels to include:
❯ ◉ Unit Testing (70% pyramid base)
  ◉ Integration Testing (20%)
  ◯ System Testing (7%)
  ◯ E2E Testing (3% pyramid top)
```

Select test levels to include.

| Level | Coverage Recommendation | Description |
|-------|------------------------|-------------|
| **Unit Testing** | 70% | Unit tests (default selected) |
| **Integration Testing** | 20% | Integration tests (default selected) |
| **System Testing** | 7% | System tests |
| **E2E Testing** | 3% | End-to-end tests |

---

## 6. Extensions

### Description

Based on project language, framework, and locale settings, copy corresponding extension standards.

### 6.1 Language Extensions

#### Interactive Prompt

```
? Detected language(s). Select style guides to include:
❯ ◉ C# Style Guide
  ◉ PHP Style Guide (PSR-12)
```

> Note: This prompt only appears when languages are detected in the project.

| Extension | File | Detection Method |
|-----------|------|-----------------|
| **C#** | `csharp-style.md` | `.cs` files, `.csproj` |
| **PHP** | `php-style.md` | `.php` files, `composer.json` |

### 6.2 Framework Extensions

#### Interactive Prompt

```
? Detected framework(s). Select patterns to include:
❯ ◉ Fat-Free Framework Patterns
```

> Note: This prompt only appears when frameworks are detected in the project.

| Extension | File | Detection Method |
|-----------|------|-----------------|
| **Fat-Free** | `fat-free-patterns.md` | Fat-Free Framework related files |

### 6.3 Locale Extensions

#### How It Is Chosen

There is no separate locale question. The first question of `uds init` is the display language (English, 繁體中文 or 简体中文), and the locale extension is installed to match it. An earlier version of this guide showed a "Use Traditional Chinese locale? (y/N)" prompt; the function behind it, `promptLocale()`, has not been called since 5.0 and was removed in 7.1. Without a prompt (`-y`), `--locale zh-tw` (or `zh-cn`, `en`) sets it.

| Extension | File | Description |
|-----------|------|-------------|
| **zh-TW** | `zh-tw.md` | Traditional Chinese localization guidelines |

### Auto-Detection

CLI automatically detects project characteristics and pre-selects relevant extensions:

```bash
uds init
# Detecting project characteristics...
# Languages: javascript, typescript
# Frameworks: react
# AI Tools: cursor
```

---

## 7. Integration Configuration

### Description

Integration file configuration for non-Claude Code tools (Cursor, Windsurf, Cline, etc.).

### Configuration Items

#### Rule Categories

Select rule categories to embed:

| Category | Description |
|----------|-------------|
| `anti-hallucination` | Anti-hallucination protocol |
| `commit-standards` | Commit message standards |
| `code-review` | Code review checklist |
| `testing` | Testing standards |
| `git-workflow` | Git workflow |
| `documentation` | Documentation standards |
| `error-handling` | Error handling |
| `project-structure` | Project structure |
| `spec-driven-development` | Spec-driven development |

#### Detail Level

| Level | Description | File Size |
|-------|-------------|-----------|
| **Minimal** | Most concise rules | Smallest |
| **Standard** (Default) | Standard detail level | Medium |
| **Comprehensive** | Complete detailed explanation | Larger |

#### Existing File Handling

If integration file already exists:

| Strategy | Description |
|----------|-------------|
| **Overwrite** | Complete overwrite |
| **Merge** | Merge (avoid duplicate sections) |
| **Append** | Append to existing content |
| **Keep** | Keep existing file |

### Shared Configuration

When selecting multiple AI tools, all tools share the same configuration:

```
Selection: Cursor + Windsurf + Cline
     ↓
Shared configuration prompt (set once)
     ↓
Generate three files with same rules
```

---

## 8. Content Mode

### Interactive Prompt

```
? Select content level:
❯ Standard (推薦) - Summary + links to full docs
  Minimal - Core rules only (smallest)
```

### Description

Determines how much standards content to embed in AI tool integration files.

> **A third mode, `full` ("Full Embed"), was removed in UDS 6.9.0.**
> It never generated different files from `index` — the generator branches on
> `minimal` only, so the two produced byte-identical output in all 24 tool ×
> language combinations measured. `--content-mode full` is still accepted and
> resolves to `index`, and a manifest recording `full` is rewritten to `index`
> on the next run. **No project's generated files change**, because the two
> modes were already producing the same bytes. See XSPEC-357 R7.

### Options

| Mode | Content | Use Case |
|------|---------|----------|
| **Standard** (`index`, recommended) | Standards index + MUST/SHOULD task mapping | Most projects |
| **Minimal** (`minimal`) | File references only | Projects relying on Skills for guidance |

### Detailed Explanation

#### Minimal Mode

**Generated Content**: Simple standards reference list

```markdown
## Standards Reference

**IMPORTANT**: When performing related tasks, you MUST read and follow the standards in `.standards/`:

**Core Standards:**
- `.standards/anti-hallucination.md`
- `.standards/commit-message.ai.yaml`
- `.standards/checkin-standards.md`

**Options:**
- `.standards/options/github-flow.ai.yaml`
```

**Characteristics**:
- Only lists file paths
- AI needs to proactively read `.standards/`
- Smallest file size

**Use Cases**:
- ✅ Legacy project migration, don't want major changes
- ✅ Small projects / prototypes
- ✅ File size sensitive
- ⚠️ Risk: AI may not proactively read files

#### Standard Mode (Recommended)

**Generated Content**: Compliance instructions + standards index

```markdown
## Standards Compliance Instructions

**MUST follow** (always required):
| Task | Standard | When |
|------|----------|------|
| AI collaboration | anti-hallucination.md | Always |
| Writing commits | commit-message.ai.yaml | Every commit |
| Committing code | checkin-standards.md | Every commit |

**SHOULD follow** (when relevant):
| Task | Standard | When |
|------|----------|------|
| Adding logging | logging-standards.md | When writing logs |
| Writing tests | testing.ai.yaml | When creating tests |

## Installed Standards Index

All standards are located in `.standards/`:

### Core (6 standards)
- `anti-hallucination.md` - AI collaboration anti-hallucination
- `commit-message.ai.yaml` - Commit message format
...
```

**Characteristics**:
- **MUST / SHOULD** priority classification
- Task mapping table (Task → Standard → When)
- Tells AI **when** to read which standard
- Balances file size and visibility

**Use Cases**:
- ✅ Most projects
- ✅ Want AI to follow standards but don't want large files
- ✅ AI tools will read project files

#### Full Embed Mode (removed)

This section used to document a mode that embedded complete rule bodies into
the integration file, "guaranteeing" the AI saw every standard and producing a
file "3-5x larger than Index mode".

**None of that was implemented.** `full` shared the `index` code path and wrote
identical bytes. It could not have worked as described: `.standards/` is roughly
248k tokens, far past what any integration file can carry. The mode was removed
in UDS 6.9.0 (XSPEC-357 R7) and now resolves to `index`.

If you selected it for compliance reasons, you were already receiving `index`
output, and nothing about your generated files changes.

### Decision Flow

```
Start choosing content mode
        │
        ▼
  ┌─────────────────────────────┐
  │ Are Skills installed and    │
  │ providing task guidance?    │
  └─────────────────────────────┘
        │
    ┌───┴───┐
    │       │
   Yes      No
    │       │
    ▼       ▼
 Minimal  Index
```

### Use Case Examples

| Scenario | Recommended Mode | Reason |
|----------|------------------|--------|
| Startup team's SaaS project | **Index** | Balance efficiency and standards |
| Bank core system | **Index** | The index names every applicable standard and when it applies |
| Personal side project | **Minimal** | Lightweight is fine |
| Open source project | **Index** | Let contributor AIs know the standards |
| Migration from old setup | **Minimal** | Preserve existing settings |
| Traditional enterprise adopting AI | **Index** | Same output the retired `full` mode produced |

---

## 9. Methodology (Experimental)

### Interactive Prompt

```
? Which development methodology do you want to use?
❯ TDD - Test-Driven Development (Red → Green → Refactor)
  BDD - Behavior-Driven Development (Given-When-Then)
  SDD - Spec-Driven Development (Spec First, Code Second)
  ATDD - Acceptance Test-Driven Development
  ──────────────
  None - No specific methodology
```

> **⚠️ Experimental**: This feature requires the `-E` or `--experimental` flag to enable. It will be redesigned in v4.0.

### Description

Select a development methodology to guide your project's workflow. This option only appears when the `--experimental` flag is used.

### Options

| Methodology | Full Name | Description |
|-------------|-----------|-------------|
| **TDD** | Test-Driven Development | Red → Green → Refactor cycle |
| **BDD** | Behavior-Driven Development | Given-When-Then scenarios |
| **SDD** | Spec-Driven Development | Spec First, Code Second |
| **ATDD** | Acceptance Test-Driven Development | Acceptance criteria focus |
| **None** | - | No specific methodology |

### Enabling Experimental Features

```bash
# Enable experimental features
uds init -E

# Or use the long form
uds init --experimental
```

---

## 10. CLI Parameter Reference

### Interactive Mode vs Non-Interactive Mode

| Option | Interactive Prompt | CLI Parameter | Default |
|--------|-------------------|---------------|---------|
| AI Tools | `promptAITools()` | - (detected) | Auto-detect |
| Skills Location | `promptSkillsInstallLocation()` | `--skills-location` | `project` |
| Standards Scope | - (not asked; see [Standards Scope](#3-standards-scope)) | - | - |
| Format | `promptFormat()` | `-f, --format` | `ai` |
| Git Workflow | `promptGitWorkflow()` | `--workflow` | `github-flow` |
| Merge Strategy | `promptMergeStrategy()` | `--merge-strategy` | `squash` |
| Output Language | `promptOutputLanguage()` | `--output-lang` | `english` |
| Test Levels | `promptTestLevels()` | `--test-levels` | `unit,integration` |
| Language | `promptLanguage()` | `--lang` | Auto-detect |
| Framework | `promptFramework()` | `--framework` | Auto-detect |
| Display language and locale | `promptDisplayLanguage()` (the first prompt; the locale is installed to match) | `--locale` | `.uds/install.yaml`, `~/.udsrc`, `UDS_LOCALE`, then `LANG`; otherwise `en` |
| Content Mode | `promptContentMode()` | `--content-mode` | `index` |
| Capability layer | `promptCapabilityTier()` | `--capability-tier` | `standard` (asked when nothing says; see [Skill Capability Layers](SKILL-CAPABILITY-LAYERS.md)) |
| Methodology | `promptMethodology()` | - | `null` (requires `-E`) |

### Control Flags

| Flag | CLI Parameter | Description |
|------|---------------|-------------|
| Non-interactive | `-y, --yes` | Skip interactive prompts, use default values |
| Experimental | `-E, --experimental` | Enable experimental features (methodology selection) |
| AGENTS.md | `--agents-md` | Generate AGENTS.md universal summary (default: yes if no codex/opencode) |
| No AGENTS.md | `--no-agents-md` | Do not create or change the root `AGENTS.md`, at init or in later updates; Codex and OpenCode read that file, so they get no UDS instructions |
| Enforcement Hooks | `--with-hooks` | Install the enforcement hooks declared by the installed standards (commit-message, security, logging, the skill-use record, credentials in memory files, and turn-completion when that standard is installed) |
| No git hooks | `--no-git-hooks` | Do not install any git hook: neither the [pre-commit check](#pre-commit-standards-check-git-hook-wiring) nor the [commit-msg hook](#commit-message-check-git-commit-msg-hook) (both are installed by default) |
| Content Layout | `--content-layout` | Content layout (`flat`, `layered`) - default: `flat` |
| Claude Code target | `--claude-target` | Where the Claude Code integration content is written: `project` (`CLAUDE.md`, default) or `local` (`CLAUDE.local.md`) |
| Personal install | `--personal` | Use UDS in a team repository for yourself only; see [Personal install](#personal-install---personal) |
| Leave out a layer of checks | `--no-layer` `<1-5>` | Do not set up this layer (repeatable); see [static analysis](#static-analysis-in-uds-check-layer-2) |
| UI Language | `--ui-lang` | UI language for prompts (`en`, `zh-tw`, `auto`) - default: `auto` |
| Mode (deprecated) | `-m, --mode` | Installation mode (skills, full) - use `--skills-location` instead |
| Force overwrite | `-f, --force` | Overwrite existing configuration (used by `uds ai-context init`) |

### Pre-commit Standards Check (git hook wiring)

`uds init` sets up a `uds check` call on `git commit`, unless the project is not
a git repository or you pass `--no-git-hooks`. It writes into
`.husky/pre-commit` for a Node.js project (detected by `package.json`) or
`.git/hooks/pre-commit` otherwise, and then makes sure git will actually run
it by setting `git config --local core.hooksPath .husky` (or leaving the
native `.git/hooks` default alone for a non-Node project) — the same thing
husky's own `npx husky` bootstrap does internally, done directly so the check
is live immediately, whether or not husky ever ends up installed.

Two things this deliberately never does:

- **Install husky, or touch `package.json`'s dependencies.** Whether husky is
  a dependency is your call; the wiring above works with or without it. If
  husky is already a dependency, `uds init` also chains its `prepare` script
  (`"prepare": "existing && husky"`) so a future `npm install` keeps husky's
  own bootstrap in sync too — belt-and-suspenders, not load-bearing.
- **Override your own git hook setup.** If `core.hooksPath` is already set to
  something else, or `.git/hooks/pre-commit` already exists, `uds init`
  leaves both untouched and prints that the check is **not enabled**, with
  the reason and the manual fix.

`git config core.hooksPath` is **local, per-clone configuration — it is never
committed.** Running `uds init` wires it for the clone you ran it in only;
anyone else who clones the repository needs to run `uds init` again (or the
one-line fix `uds check` prints) in their own clone. `uds check` detects a
`.husky/pre-commit`/`.git/hooks/pre-commit` that exists but is not on git's
actual execution path — including a project that adopted UDS before this
fix — and reports it under `[pre-commit]` with the same remedy; this warning
does not affect `uds check --ci`'s exit code.

### Commit Message Check (git commit-msg hook)

`uds init` also installs git's own `commit-msg` hook, so a malformed commit message is refused whichever AI tool (or none) made the commit. Before this, only Claude Code got that check, and only with `--with-hooks` (a PreToolUse hook on its Bash tool). It is on by default; `--no-git-hooks` turns it off, together with the pre-commit check:

```bash
uds init --no-git-hooks                  # install no git hook, and record that choice for this project
uds update --git-hooks                   # install it into a project that has none (a plain update never does)
uds update --no-git-hooks                # turn them off later: removes what UDS installed, records the choice
uds check                                # reports the hook's state under [commit-msg]
```

- **What it judges.** The same rule as the Claude Code hook (`scripts/hooks/validate-commit-msg.mjs`): the first line must be `<type>(<scope>): <subject>`, with a type from the commit-message option files installed in `.standards/options/` (the Conventional Commits set when there are none). It does not apply the standard's 72-character `subject-max-length` rule, which `uds simulate -s commit-message` does: a bilingual one-line subject (`<English>. <中文>.`) is routinely longer. Subjects git writes itself (`Merge ...`, `Revert "..."`, `fixup! ...`, `squash! ...`, `amend! ...`) are not judged, and comment lines in the message file are ignored.
- **Where it goes.** `.git/hooks/commit-msg`, or `.husky/commit-msg` when `uds init` pointed `core.hooksPath` at `.husky` for a Node project (see above). It runs `universal-dev-standards check --commit-msg "$1"` from this project's `node_modules/.bin` or from `PATH`, never through `npx`. When the CLI cannot be found the hook says so and stops the commit, the same rule as the pre-commit hook; `git commit --no-verify` skips it once.
- **What it never touches.** A `commit-msg` hook that is not UDS's, a `core.hooksPath` other than the `.husky` that `uds init` wired itself (`.githooks`, husky 9's `.husky/_`, a global one), and a UDS hook you edited. In each case `uds init` and `uds update` print one line saying how to add the check by hand: `universal-dev-standards check --commit-msg "$1"`. Delete the marker line (`# UDS commit-msg hook`) from a hook of yours to keep it for good.
- **Turning them off sticks.** `--no-git-hooks` turns off every git hook UDS installs. It records `gitHooks.commitMsg: "off"` and `gitHooks.preCommit: "off"` in `.standards/manifest.json`, so `uds update` installs neither again, on your clone or a teammate's. `uds init --no-git-hooks` writes no hook file, sets no `core.hooksPath` and does not change `package.json`. `uds update --no-git-hooks` removes the pre-commit check by the same rule as `uds uninstall`: a file that is wholly UDS's is deleted, and in a file with your own commands only the UDS block goes. It unsets `core.hooksPath` only when it points at `.husky` and nothing is left there. A `prepare` script that `uds init` chained is not changed back. `uds update --git-hooks` puts both back.
- **Changed in 7.3.** Up to 7.2 the option turned off the commit-msg hook only. A project that used it then keeps its pre-commit check after an update; run `uds update --no-git-hooks` once more to remove it. To go without the commit-msg hook only, delete that file and run `uds update --dismiss-hint commit-msg-hook`.
- **`uds update` does not install it on its own.** Git hooks are per-clone, so a project set up before this hook existed, and a fresh clone, have none. A plain `uds update` (and `--plan`) installs nothing and, when there is no hook and no recorded opt-out, prints one line: what the hook does, `uds update --git-hooks` to turn it on, `uds update --dismiss-hint commit-msg-hook` to stop being asked. Only `--git-hooks` installs it (`--git-hooks --plan` says what it would do and writes nothing). A UDS hook that is already there and untouched is still brought up to date by a plain update.
- **`uds check`** reports one of four states under `[commit-msg]`: active, off (opted out), someone else's hook that does not run the UDS check, or no hook in this clone. Only "active" reads as checked, and none of them changes the exit code of `uds check --ci`.
- **`uds uninstall`** removes the hook UDS wrote when it is untouched, and keeps an edited one.

### Features You Have Not Turned On (`uds update`, `uds check`)

Some features change how a project behaves, and `uds update` never turns them on by itself in a project that already exists. They are listed in a registry that ships with the package (`cli/opt-in-features.json`). `uds update` (plain, `--plan`, `--apply` and `--force`) prints one line for each feature that the project has not turned on and has not asked to stop hearing about, and `uds check` prints the same lines. Today the registry has one feature, the git `commit-msg` hook (code `commit-msg-hook`, see above); `uds check` has its own, fuller `[commit-msg]` line for it, so it is not printed twice.

```bash
uds update --dismiss-hint commit-msg-hook      # stop `uds update` and `uds check` from asking about this feature in this project
uds update --plan --dismiss-hint commit-msg-hook   # says what it would record, writes nothing
```

- `--dismiss-hint <code>` records `optInHints.dismissed.<code>` in `.standards/manifest.json`. An unknown code exits 1 and lists the codes there are. The record survives `update --apply`, `update --force`, an upgrade from an older manifest and `check --restore`; the next real `uds update` removes it once the feature is on.
- For the commit-msg hook, `--no-git-hooks` also stops the asking, but it turns off every git hook UDS installs, the pre-commit check included; `uds check` then reports the hook as off (opted out). `--dismiss-hint commit-msg-hook` stops the asking in both: `uds update` no longer prints the line, and `uds check` keeps one grey `[commit-msg]` line that says commit messages are not checked in this clone, without asking you to turn the hook on. (A `core.hooksPath` warning is a different message and stays.)
- A feature that will be on by default for existing projects from some version says so in its line ("Will be on by default from X.Y.").
- The 24-hour "new version available" notice adds a line when the newest release lists opt-in features that your version does not know. `UDS_NO_UPDATE_CHECK=1` turns the notice off.
- A registry that cannot be read is reported on screen and never changes an exit code.

### The Skill-Use Record (`log-skill-use`)

`ai-instruction-standards` declares a hook, `scripts/hooks/log-skill-use.mjs`, that records which skills the model calls. It is installed by `--with-hooks` like the other hooks (so only in a project that has `ai-instruction-standards`, which `uds init` installs by default), as a `PreToolUse` entry with the matcher `Skill`.

- It appends one line, `{"timestamp":"<ISO time>","skill_name":"<name>"}`, to `.standards/skill-use.jsonl` for each skill call. It never records the user name or the skill arguments. A payload it cannot read is written with `skill_name` `"unreadable"`.
- The file stays on your machine, nothing is uploaded, and it is cut to its newer half above 2 MB. The hook always exits 0, so it can never stop a skill call. Add `.standards/skill-use.jsonl` to `.gitignore` if you do not want it in `git status`.
- `uds report` reads the file and lists how many times the model called each installed skill, and which installed skills it never called (`uds report --since YYYY-MM-DD` counts from that day, in UTC). It counts calls the model made. Whether Claude Code also runs the hook when you type `/name` yourself has not been measured, so a count is not "skills you used", and a count says nothing about whether a skill helped.

### Credentials in Memory Files (`guard-memory-secrets`)

`developer-memory` declares a hook, `scripts/hooks/guard-memory-secrets.mjs`, installed by `--with-hooks` as a `PostToolUse` entry with the matcher `Bash|Write|Edit|MultiEdit`.

- After a tool wrote a memory file (`.memory/`, `.project-context/`, `~/.claude/projects/<project>/memory/`, `.claude/agent-memory/`, `MEMORY.md`), credentials it recognises are replaced on disk by `[REDACTED:<kind>]`. The model is told the line and the kind, never the value. Other files are not touched.
- After a command that exists to print credentials (`printenv`, `cat .env`, `gh auth token` and the like), its output is masked too when it reaches a memory file in the same session. For this it keeps salted hashes in the system's temporary folder, readable by you only, and removes them after 7 days.
- When it cannot read its input, or a memory file is over 5 MB, it says that nothing was checked.
- It does not cover memory kept by an MCP server, the session transcript, a credential of unknown shape, or a value that was reworded. It can mask text that only looks like a credential. The full list is in `core/developer-memory.md`, section 3.1.

### Enforcement Hooks Beyond Claude Code

`--with-hooks` always installs into `.claude/settings.json`. One of the six
hook-backed standards — `turn-completion-integrity` (see CHANGELOG,
6.13.0 and 6.14.0) — is also installed for **Codex**, **Gemini CLI** (legacy) and
**Antigravity CLI** (`agy`), gated on
whether you selected that tool in
[AI Tools Selection](#1-ai-tools-selection) (or passed it via the
non-interactive tools flag):

| Tool | Config file written | What triggers it |
|------|---------------------|-------------------|
| Codex | `.codex/hooks.json` | Selecting **OpenAI Codex** |
| Gemini CLI | `.gemini/settings.json` | Selecting **Gemini CLI** |
| Antigravity CLI | `.agents/hooks.json` | Selecting **Google Antigravity** |

Nothing is written for a tool you did not select — `uds init` does not create
a `.codex/`, `.gemini/` or `.agents/` directory in a project that doesn't use them. The
other four hook-backed standards (commit-message validation, logging,
security, and the skill-use record of `ai-instruction-standards`) are still wired for Claude Code only (commit-message validation also
has the git `commit-msg` hook above, which does not depend on a tool); see
[Supported harnesses](../core/turn-completion-integrity.md#supported-harnesses)
for why turn-completion-integrity is the one extended so far, and for Cursor's
status (evaluated, not supported).

### Which skill for which work: one line in `CLAUDE.md`

For Claude Code, `uds init` and `uds update` add one line at the end of the UDS block, such as `Which skill for which work: commit message→commit-standards; task plan→plan.` It names only skills that are in the project's `.claude/skills/`, five at most, and nothing is written when there is none. Skills in your home folder or from the plugin are not named.

It is the one line in that block that is yours to change: once you edit or delete it, updates leave your version alone and `uds check` does not report it. Keep the comment at the end of the line, which is how UDS recognises it. Its effect has not been measured.

### Decision records: how much to write about being wrong

`uds init` and `uds update` ask this once. With `-y` it is `hard-to-reverse`, and one line says how to change it. With no terminal and no `-y`, `uds update` asks nothing and records nothing.

| Setting | What an architecture decision record states |
|---------|---------------------------------------------|
| `off` | Nothing extra |
| `hard-to-reverse` (default) | Whether it is easy or hard to reverse; a hard one also states how it could fail, the strongest objection, and what to look back at and when |
| `every` | All of that, in every record |

```bash
uds config set decisionRecords off   # or hard-to-reverse, every
uds config get decisionRecords
```

`uds check` then lists the items missing from records in `docs/adr/` that were added or changed since the setting was turned on, and the decisions whose review day has come. It checks that the items are written, not how good they are, and it does not change the exit code. The choice is kept in `.standards/manifest.json`; a later update does not ask again unless the options themselves change. The extra tokens have not been measured.

### The ending table: on by default, off with one command

Once the `turn-completion-integrity` standard and its hook are installed, a turn that changed files or ran commands must end with a table of who each remaining item waits on. It is asked for on Claude Code and Codex, in English and Traditional Chinese.

```bash
uds config set blockerTable off   # stop asking for it in this project
uds config set blockerTable on    # ask again
uds config get blockerTable
```

The choice is kept in `.uds/config.json`, works from the next turn, and is never changed by `uds update`. It checks the shape only: it cannot see that a row is out of date.

### The three-part report: on by default, its own switch

The same turns must also say, before the table and in this order: what was done, whether anything is broken, what you need to do.

```bash
uds config set threePartReport off   # keep the table, stop asking for the three parts
uds config set threePartReport on    # ask again
uds config get threePartReport
```

It checks that each part is there, in order and not empty. It cannot see whether what a part says is true.

### Adding Hooks to an Already-Initialized Project (`uds update --with-hooks`)

`uds init` refuses to run twice, so `--with-hooks` cannot reach a project that is
already initialized — including a project that initialized **before** UDS supported
a tool (or before its detection found it). `uds update --with-hooks` is that door:

```bash
uds update --with-hooks --plan                   # what would be installed; writes nothing
uds update --with-hooks                          # install the hooks that are missing
uds update --with-hooks --ai-tool antigravity    # name the tool(s) instead of detecting
```

- **Which tools.** The tools in `.standards/manifest.json` plus what the project's files
  show now (Claude Code: `.claude/` or `CLAUDE.md`; Codex: root `AGENTS.md`; Gemini CLI:
  `GEMINI.md`; Antigravity: `.agents/AGENTS.md`, `.agents/rules/`, `.agents/workflows/`,
  `.agents/plugins/` or `.agents/hooks.json`). **`.agents/skills/` is not an Antigravity
  marker** — Codex reads project skills from the same directory, so it cannot say which
  tool is in use. `--ai-tool <list>` (`claude-code`, `codex`, `gemini-cli`,
  `antigravity`, comma-separated) replaces detection. When no tool can be found it says
  so, prints how to name one, and exits 1.
- **What it will not touch.** A hook that is already installed is not rewritten. Your own
  hooks are never removed or reordered: Claude, Codex and Gemini entries are merged, and
  Antigravity's `.agents/hooks.json` is only written under the `uds-turn-completion-integrity`
  key (a `hooks.json` that is not valid JSON is left as it is and reported). A hook script
  in `scripts/hooks/` that differs from the shipped one is kept and reported; add `--force`
  to overwrite it. Every script it rewrites (an unmodified old copy, or with `--force` an
  edited one) is copied to `.uds-backups/` first and the output prints where;
  `uds update --rollback` puts it back.
- **The other `uds update` forms.** Plain `uds update` and `uds update --apply` (also with
  `--force`) replace a hook script that is an unmodified copy from an older UDS, with the same
  backup first, and keep an edited one (they never add a hook that is not installed and never
  use `--force`'s overwrite; that stays here). `--plan` says which scripts it would replace.
  A run narrowed to `--skills`, `--commands`, `--standards-only`, `--integrations-only`,
  `--sync-refs` or `--claude-target` leaves them alone and says so.
- **What the plan lists.** `--plan` (and the run itself) prints, under each tool's line, one row
  per hook: the event (with the tool matcher in brackets, e.g. `PreToolUse [Bash]`), the script,
  the standard it comes from and the severity that standard declares. A hook that is already
  wired is marked and not touched. Only the hooks of standards this project has installed (the
  `standards` list of `.standards/manifest.json`) are wired and listed; one line under the rows
  names the standards that declare a hook but are not installed, and a tool whose hook belongs
  to such a standard is reported as not wired (exit code 0). A hook that is already wired is
  never removed, whether or not its standard is installed. `uds init --with-hooks` follows the
  same rule for the standards that `init` installed. To get the hook of a standard you lack,
  install the standard first (`uds update --add-standard <id>`), then run `--with-hooks`.
  Codex, Gemini CLI and Antigravity each get one row for their adapter of the
  `turn-completion-integrity` check.
- **A standard is text until its hook is wired.** `uds update --apply --add-standard <id>` installs the
  standard file only; when that standard declares a hook (an `enforcement:` block), `--plan` and
  `--apply` say the hook is NOT installed and print `uds update --with-hooks`. `uds check` prints one
  information line (`ℹ [hooks]`) for every installed standard whose hook is not wired in the tools the
  project uses (the hook config has no such entry, or the script is not in `scripts/hooks/`); it does not
  change the verdict or the exit code of `uds check --ci`, and `uds check --json` carries the same
  list in `hooks.notWired`.
- **What it does not do.** It does not update standards, skills or integration files (that
  is plain `uds update`) and it does not add a tool to the manifest. It does not compose with
  `--skills`, `--commands` and the other update modes, and says so if you combine them.

### Hook Trust Boundary

`uds init --with-hooks` and `uds update --with-hooks` write the enforcement hooks into the project's `.claude/settings.json`, and both print a warning about what that guarantees. In plain words:

- **What the hooks do.** They stop a cooperating user or agent from making a tool call the standards forbid (for example a commit with a malformed message).
- **What they are not.** An enforcement boundary. A mod that a user installs in Claude Code can allow a tool call that a hook in the project's settings blocked. A mod is installed by the user (or an organization), not written into your project by UDS.
- **How to make a block hold.** Deploy the same hook in Claude Code's **managed settings**. Claude Code runs a managed `PreToolUse` hook before every mod, and when it blocks, that is final. Consider `allowManagedModsOnly` as well; Claude Code reads that setting only from managed settings, and the same key in a project or user settings file has no effect. UDS does not write managed settings; they belong to the machine's administrator or to your organization's Claude Code deployment.

This describes how Claude Code's hook order and mods work as documented by Claude Code; check Claude Code's own documentation for the version you run.

### Optional Skills, and Adding or Removing One Skill (`uds update --add-skill` / `--remove-skill`)

UDS ships every skill under `skills/`, but a skill that calls itself optional is installed only in a
project that asks for it. Today that is `open-work` (folder `open-work-assistant`). `uds init` and
`uds update` leave it out; a project that already holds it (6.15.0-beta.1 installed it everywhere) keeps it
and gets it updated. `uds update --plan`, `--apply` and `--skills` end with an "Optional skills" section that
says which skills are optional here and the command for each.

```bash
uds update --add-skill open-work            # install it into every AI tool folder this project has, and keep it
uds update --remove-skill commit            # delete one skill (any skill) from those folders; no update brings it back
uds update --add-skill commit               # put a removed skill back
uds update --remove-skill tdd --plan        # say what would happen; writes nothing
```

- The name is the skill's name (`open-work`) or its folder name (`open-work-assistant`). A name UDS does not
  ship exits 1 and lists the names that work; one bad name stops the others in the same command.
- The choice is kept in `.standards/manifest.json` under `skills`: `extra` (optional skills the project asked
  for) and `excluded` (skills the project removed). A manifest without them means "no choice made".
- A user-level skills folder (`~/.claude/skills`) is shared by every project on the machine, so a removal
  leaves it alone and prints its path.
- Both flags take a backup first (`uds update --rollback` undoes them). Alone they are a whole command; with
  `--apply`, `--force`, `--skills`, `--commands` or `--standards-only` they run first and the rest follows.

### Personal install (`--personal`)

Use UDS in a team repository without your teammates seeing it:

```bash
uds init --personal
```

- **Nothing shows up in `git status`.** Every file UDS creates is added to `.git/info/exclude`, git's own ignore list for this clone, and listed on screen. The team's `.gitignore` is not touched. Files you create yourself still show, also inside `.claude/`.
- **Files the team has committed are not changed.** Claude Code content goes to `CLAUDE.local.md`. If the team has committed a file another tool reads, such as `AGENTS.md`, UDS leaves it alone and says so; that tool then gets no UDS instructions.
- **No git hook is installed**, so your commits follow the team's rules. Run `uds check` yourself when you want the check.
- **It is remembered.** `uds update` and `uds config` hide what they add, and name any committed file they changed. `uds uninstall` takes the list out of `.git/info/exclude`.

It needs a git repository, and cannot be combined with `--claude-target project` or `--content-layout layered`. A file you create while a UDS command is still running is hidden too; the list on screen shows it. All worktrees of a repository share `.git/info/exclude`, but UDS itself has to be installed in each one.

### Claude Code Integration Target (`--claude-target`)

By default, UDS writes its Claude Code content into `CLAUDE.md` — the file the
whole team shares and commits. If you are adopting UDS **for yourself** in a
repo that already has a team-owned `CLAUDE.md`, use `--claude-target local`
instead: UDS then writes into `CLAUDE.local.md`, a file
[Claude Code natively supports](https://code.claude.com/docs/en/memory.md) and
loads right after `CLAUDE.md`, and never touches the team file.

```bash
# Personal adoption in a repo with a team CLAUDE.md
uds init -y --claude-target local
```

Three things to know before you use it:

1. **You must gitignore it yourself** (or use [`--personal`](#personal-install---personal),
   which does it for you). With this option alone UDS does not write to `.gitignore` or
   `.git/info/exclude` — add `CLAUDE.local.md` to one of them, or it will be
   committed like any other new file.
2. **It only exists in the worktree that creates it.** Because it is
   (once you gitignore it) untracked, a `CLAUDE.local.md` created in one
   `git worktree` is not visible from another worktree of the same repo —
   each worktree has its own working directory, and untracked files are not
   shared between them. If you use multiple worktrees, you need to run
   `uds init --claude-target local` (or `uds update --claude-target local`,
   below) in each one.
3. **`AGENTS.md` is unaffected.** `--claude-target` only changes where the
   Claude Code content goes. If `--agents-md` generated a universal
   `AGENTS.md` summary, it is still written to `AGENTS.md` as usual; keep
   excluding it yourself (e.g. via `.git/info/exclude`) if you don't want it
   committed either.

Already installed with the default target and want to switch without
reinstalling? `uds update` takes the same flag:

```bash
# Move an existing install's Claude Code content from CLAUDE.md to CLAUDE.local.md
uds update --claude-target local

# Move it back
uds update --claude-target project
```

This removes the UDS block from the old file (keeping anything else you wrote
there), writes it into the new one, and updates the manifest — `uds check`
then validates the new target, not the old one.

### Complete CLI Examples

```bash
# Fully interactive
uds init

# Non-interactive with defaults
uds init -y

# Specify all options
uds init -y \
  --format ai \
  --skills-location project \
  --workflow github-flow \
  --merge-strategy squash \
  --output-lang english \
  --test-levels unit,integration \
  --content-mode index

# Minimal integration files (rely on Skills for task guidance)
uds init -y --content-mode minimal

# Generate AGENTS.md universal summary (default in --yes mode)
uds init -y --agents-md

# Leave the root AGENTS.md alone
uds init -y --no-agents-md

# Install with enforcement hooks
uds init -y --with-hooks

# Layered CLAUDE.md (subdirectory context-aware loading)
uds init -y --content-layout layered

# Traditional Chinese team
uds init -y --output-lang traditional-chinese --locale zh-tw

# Force English prompts
uds init --ui-lang en

# Force Traditional Chinese prompts
uds init --ui-lang zh-tw

# PHP project
uds init -y --lang php --framework fat-free

# Personal adoption in a repo with a team CLAUDE.md
uds init -y --claude-target local

# Switch an existing install to CLAUDE.local.md later, without reinstalling
uds update --claude-target local
```

### Taking stock of the checks a project has (`uds check --layers`)

```bash
uds check --layers          # or: uds check --layers --json
```

It lists seven layers: code shape, static analysis, tests, formal proof, runtime, the feedback loop (pre-commit hook and CI), and rules and skills. Each gets one answer:

| Answer | Meaning |
|--------|---------|
| yes | A tool of the layer is called by the pre-commit hook git really uses, or by CI |
| installed, nothing runs it | The tool is there, and neither of the two calls it |
| not found | No tool UDS knows was found. For formal proof this is not a gap |
| cannot tell | What runs is decided somewhere UDS cannot read; the lines below it name the place |
| turned off by you | `uds config set layers.<1-5> off` was used; it is not counted as missing |

It reads files only, starts none of the project's tools, writes nothing and always exits 0. It follows package scripts, `lint-staged`, the pre-commit framework, lefthook, shell scripts, GitHub Actions and GitLab CI. It does not follow `make` and other task runners, programs started with `node` or `python`, workflows in another repository, or other CI systems. It knows the tools of Node and Python projects. "Yes" means that the tool is called, not that its settings are strict.

### Static analysis in `uds check` (layer 2)

`uds init` sets this up in a new project, and lists what it will write and add before the last question:

| The project | What `uds init` does |
|-------------|----------------------|
| Has ESLint or Ruff | Changes no file; `uds check` runs your own tool with your settings |
| Node, no such tool | Adds `eslint` with the project's package manager and writes `eslint.config.mjs` with 14 rules, for JavaScript only |
| Python, Ruff found | Writes `ruff.toml` with 10 rules |
| Python, no Ruff | Prints how to install it; UDS does not choose for you |
| Has Biome, oxlint, `tsc`, Flake8, Pylint, mypy or Pyright | Leaves it as it is and adds nothing |
| Yarn Plug'n'Play | Adds nothing: `uds check` cannot find ESLint there |

When the package cannot be added, `package.json` and the lock file are put back, the reason is printed and the rest of the install goes on. `uds init --no-layer 2` leaves it out, and `--personal` never adds it.

A project that was already set up is not changed by `uds update`; it prints one line. To set it up there:

```bash
uds update --layers --plan     # what it would do; writes nothing
uds update --layers
```

`uds uninstall` removes the settings file when nobody changed it, and names the package it added without removing it.

```bash
uds config set layers.2 on     # run the project's own ESLint and Ruff in uds check
uds config set layers.2 off    # stop, and show the layer as turned off by you
uds config get layers.2
```

`uds check`, also before each commit, then lists the new problems, each with how to fix the cause. It warns only: the exit code does not change.

- **Old problems.** Those found when you turn it on are recorded in `.uds/layer-2-baseline.json` (file, rule, a hash of the line's text, count). Commit that file. They are counted, not listed. Solved ones leave the record when you run `uds check` by hand; a commit, `--ci` and `--json` never write it, and it never grows by itself. To accept today's problems as old, delete the file and run `uds check`.
- **What it runs.** ESLint from the project's `node_modules`, and Ruff from `.venv`, `venv` or PATH, when the project has settings or a dependency for them, with those settings. It downloads nothing. A tool that is missing or fails is reported as "NOT checked" with the reason.
- **What a commit looks at.** Only the staged files, as they are on disk: with a partly staged file, lines you did not stage count too.
- **What counts as the same problem.** Same file, rule and line text. If you change a line that has an old problem, that problem is new again.

The choice is kept in `.uds/config.json`; no update changes it.

### Warn about added comments (`commentRule`): off by default

```bash
uds config set commentRule on    # or off
uds config get commentRule
```

`uds check` then lists the comments a change adds: before a commit those that are staged, by hand everything since the last commit. It warns only. It looks at whole-line comments in JavaScript, TypeScript and Python, and leaves out instructions to tools, licence notices and documentation comments.

### Ask how a new rule is enforced (`ruleEnforcement`): off by default

```bash
uds config set ruleEnforcement on    # or off
uds config get ruleEnforcement
```

`uds init` also asks for it when it asks questions; `-y` leaves it off. Turned on, the pre-commit check blocks a commit that adds a rule to a file AI tools load (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursor/rules/` and others) without saying, in that rule or the item right after it, one of:

- `Enforcement: program (path/to/check)`: the file has to exist.
- `Enforcement: not possible (why; review YYYY-MM-DD)`: a reason, and a date that has not passed.

Rules that were there before are not asked about. An edited or moved rule is not new, but one that loses its answer is stopped. A rule whose review date has passed, or whose program is gone, gives a warning. For a sentence that is no rule, add `<!-- not-a-rule -->`.

**What it cannot do:**

- It does not judge whether a reason is good or whether the program really stops anything. A person has to.
- It knows a rule by words such as "must", "never", "always", 必須, 不得. A rule without them is missed; a plain sentence with them can be taken for a rule.
- It sees only what goes through git: not an ignored `CLAUDE.local.md`, not the rules in your home folder, not settings kept online.
- `git commit --no-verify`, or a computer without the pre-commit hook, skips it. CI does not block on it either: there it cannot tell which rules are new.

`uds update` keeps the choice; `uds uninstall` removes it.

### When Claude Code may leave skill descriptions out

Claude Code tells the model about every installed skill, within a budget. Above it, Claude Code cuts the ends off descriptions; with even less room it lists names only. The model then has less to pick a skill by. `uds init` and `uds check` print a notice when the skills in the project and in your home folder come close to the budget of a context window of 1M tokens. Nothing is blocked. Measured on 2026-12-30 with Claude Code 2.1.358 and the 56 skills that `uds init` installs:

| Context window | English set | Traditional Chinese set |
|---|---|---|
| 1M tokens | 23 in full, 33 cut to about 400 characters | all in full |
| 200K tokens | names only | names only |

UDS cannot read the size of your window. When the skills fit 1M tokens but not 200K, `uds init` says so once, and `uds check` does not repeat it. With 200K tokens about 1,000 characters fitted in our test: the descriptions of two or three skills.

To make room, delete the skill folders you do not use, or set `"skillListingBudgetFraction"` in `.claude/settings.json`, which costs some context in every session: `0.02` listed the English set in full with 1M tokens, and `0.05` with 200K. Listing everything in full did not make the model open the right skill more often in our test (17 of 60 sessions, 21 of 60 without it; one model, five skills). `/doctor` in Claude Code shows the real numbers.

---

## Related Documents

- [CLI README](../cli/README.md) - CLI basic usage
- [ADOPTION-GUIDE.md](../adoption/ADOPTION-GUIDE.md) - Adoption guide
- [CLAUDE.md](../CLAUDE.md) - Project development guidelines
- [CHANGELOG.md](../CHANGELOG.md) - Version history

---

**Maintained by Universal Dev Standards Team**
