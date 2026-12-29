# UDS Feature Reference

> Universal Development Standards - Complete Feature Documentation
> Auto-generated | Last updated: 2026-12-28

**Language**: English | [繁體中文](../../locales/zh-TW/docs/FEATURE-REFERENCE.md) | [简体中文](../../locales/zh-CN/docs/FEATURE-REFERENCE.md)

---

## Table of Contents

1. [CLI Commands](#cli-commands) (27)
2. [Slash Commands](#slash-commands) (51)
3. [Skills](#skills) (57)
4. [Agents](#agents) (5)
5. [Workflows](#workflows) (5)
6. [Core Standards](#core-standards) (154)
7. [Scripts](#scripts) (73)

**Total Features: 372**

---

## CLI Commands

### `uds list`

**Description**: List available standards

**Options**:
| Option | Description |
|--------|-------------|
| `-c, --category` | Filter by category (skill, reference, extension, integration, template) |

### `uds init`

**Description**: Initialize standards in current project

**Options**:
| Option | Description |
|--------|-------------|
| `-m, --mode` | Installation mode (skills, full) |
| `-f, --format` | Standards format (ai, human, both) |
| `--workflow` | Git workflow (github-flow, gitflow, trunk-based) |
| `--merge-strategy` | Merge strategy (squash, merge-commit, rebase-ff) |
| `--output-lang` | Output language (english, traditional-chinese, bilingual) |
| `--test-levels` | Test levels, comma-separated (unit-testing,integration-testing,...) |
| `--lang` | Language extension (csharp, php) |
| `--framework` | Framework extension (fat-free) |
| `--locale` | Locale extension (zh-tw) |
| `--skills-location` | Skills location (project, user, marketplace, none) [default: project] |
| `--capability-tier` | Capability layer the installed skills are composed for: fast, standard or capable. Without it: .uds/install.yaml capability_tier, a calibration label in .uds/model-calibration.yaml, then a question (interactive) or standard |
| `--content-mode` | Content mode for integration files (minimal, index) [default: index]; full is retired and resolves to index |
| `--agents-md` | Generate AGENTS.md universal summary |
| `--no-agents-md` | Do not create or change the root AGENTS.md, now or in later updates (Codex and OpenCode read that file, so they get no UDS instructions) |
| `--with-hooks` | Install enforcement hooks declared by the installed standards |
| `--no-git-hooks` | Do not install any git hook: neither the commit-msg hook (refuses a malformed commit message for every AI tool) nor the pre-commit check, and leave core.hooksPath and package.json alone. Both are installed by default. The choice is recorded, so later updates do not install them |
| `--content-layout` | Content layout (flat, layered) [default: flat] |
| `--claude-target` | Claude Code integration target: project (default, writes CLAUDE.md) or local (writes CLAUDE.local.md — not committed to git; gitignore it yourself) |
| `--personal` | Use UDS in a team repository for yourself only: hide every file UDS creates through .git/info/exclude, write CLAUDE.local.md instead of CLAUDE.md, install no git hook, and leave files the team has committed alone. Recorded, so later updates do the same |
| `--no-layer` | Do not set up this layer of checks (1-5, repeatable). Without it a Node project gets ESLint with a small eslint.config.mjs, a Python project that has Ruff gets ruff.toml, and uds check warns about new problems; a project that has its own tool keeps it |
| `-y, --yes` | Use defaults, skip interactive prompts |
| `-E, --experimental` | Enable experimental features (methodology) |
| `--force` | Bypass UDS source-repo self-adoption guard (DEC-044 / XSPEC-071) |

### `uds config`

**Description**: Manage UDS configuration and project settings

### `uds hitl`

**Description**: Human-in-the-Loop controls

**Options**:
| Option | Description |
|--------|-------------|
| `--op` | Operation description |

### `uds configure`

**Description**: Alias for "uds config" — Modify project settings

**Options**:
| Option | Description |
|--------|-------------|
| `-t, --type` | Option type to configure (format, workflow, merge_strategy, output_language, test_levels, skills, commands, all) |
| `--ai-tool` | Specific AI tool to configure (claude-code, opencode, copilot, etc.) |
| `--skills-location` | Skills installation location (project, user) |
| `-y, --yes` | Apply changes immediately without prompting |
| `-E, --experimental` | Enable experimental features (methodology) |
| `--allow-downgrade` | Let this uds write over a project a NEWER UDS installed (without it, project changes refuse and exit 1) |

### `uds check`

**Description**: Check file integrity and adoption status (quick validation). For deep health diagnosis, use "uds audit"

**Options**:
| Option | Description |
|--------|-------------|
| `-s, --standard` | Validate against a specific standard physical spec |
| `--json` | Output result in JSON format |
| `--summary` | Show compact status summary (for use by other commands) |
| `--diff` | Show diff for modified files |
| `--restore` | Restore all modified and missing files |
| `--restore-missing` | Restore only missing files |
| `--no-interactive` | Disable interactive mode |
| `--ci` | CI mode: disable interactive prompts and set exit code on issues |
| `--migrate` | Migrate legacy manifest to hash-based tracking |
| `--offline` | Skip npm registry check for CLI updates |
| `--force` | Bypass UDS source-repo self-adoption guard (DEC-044 / XSPEC-071) |
| `--allow-downgrade` | With --restore, --restore-missing or --migrate: let this uds write over a project a NEWER UDS installed (without it they refuse and exit 1) |
| `--i18n` | Run i18n lint rules (XSPEC-239) across canonical + locale variants |
| `--layers` | Take stock of the seven layers of checks: which tools the project has, and whether the pre-commit hook or CI runs them. Reads files only, starts none of the project\ |
| `--commit-msg` | Judge the commit message in <file> against the commit-message standard (the entry the git commit-msg hook runs); exit 1 when it is malformed |
| `--now` | Treat this date (YYYY-MM-DD) as today when judging how old the skill verification stamps in .uds/skill-verification-stamps.json are (a stamp older than 90 days is reported); for tests and CI that must not depend on the day they run. A value that is not a real YYYY-MM-DD day is refused (exit 1) |

### `uds lint`

**Description**: Check spec dependency validity and size against installed specs (specs/*.md)

**Options**:
| Option | Description |
|--------|-------------|
| `--json` | Output result in JSON format |

### `uds simulate`

**Description**: Simulate a standard check with input (Predictive Validation). Exit 0 = passes, 1 = does not comply, 2 = no verdict (cannot simulate; not a pass). Only commit-message defines a simulator today

**Options**:
| Option | Description |
|--------|-------------|
| `-s, --standard` | Standard to simulate against |
| `-i, --input` | Input string to test |
| `--json` | Output result in JSON format |

### `uds fix`

**Description**: Auto-fix standard violations (Self-Healing)

**Options**:
| Option | Description |
|--------|-------------|
| `-s, --standard` | Standard to fix |
| `--json` | Output result in JSON format |

### `uds update`

**Description**: Update standards to latest version

**Options**:
| Option | Description |
|--------|-------------|
| `-y, --yes` | Skip confirmation prompts |
| `--sync-refs` | Sync integration file references with manifest standards |
| `--integrations-only` | Only regenerate integration files (CLAUDE.md, etc.) |
| `--standards-only` | Only update standards, skip integration files |
| `--offline` | Skip npm registry check for CLI updates |
| `--beta` | Check for beta version updates |
| `--skills` | Install/update Skills for configured AI tools |
| `--commands` | Install/update slash commands for configured AI tools |
| `--debug` | Show debug output for Skills/Commands detection |
| `--plan` | Show reconciliation plan without executing (like terraform plan); combines with --skills/--commands to plan just that scope, still writing nothing |
| `--apply` | Apply exactly the plan --plan prints (plain `uds update` does not); with --skills/--commands it does the reconciliation AND that scope, not only the scope. Also replaces hook scripts in scripts/hooks/ that are unmodified copies of an older UDS (copied to .uds-backups/ first; edited ones are kept), as plain `uds update` does |
| `--force` | Force update all files, ignoring hash comparison |
| `--allow-downgrade` | Let this uds write over a project that a NEWER UDS installed (without it, every writing form refuses and exits 1; --plan still runs and warns). The recorded versions then move back to this uds |
| `--prune` | Delete .standards/ files UDS wrote but no longer ships (listed without this flag; never touches files UDS did not write) |
| `--rollback` | Rollback to the most recent backup (with the series of updates that follow from it) |
| `--from` | With --rollback: restore this one backup instead of the most recent series (the id --rollback prints, or its folder name); use it for a backup an older UDS made |
| `--add-standard` | With --plan or --apply: also install this standard UDS ships and the project lacks, and record it in the manifest (repeatable; `uds update --plan` lists what is available) |
| `--add-skill` | Add one skill to every AI tool folder this project has, and record it so updates keep it (repeatable). Takes the skill name (open-work) or its folder name (open-work-assistant). Optional skills such as open-work are installed only this way; combine with --apply/--skills to run that too, with --plan to preview |
| `--remove-skill` | Remove one skill from every AI tool folder this project has, and record it so no update installs it again (repeatable; any skill, not only optional ones). Undo with --add-skill. Combine with --apply/--skills to run that too, with --plan to preview |
| `--claude-target` | Switch an existing install to a different Claude Code integration target: project (CLAUDE.md) or local (CLAUDE.local.md) — moves the UDS block, keeps your content, no reinstall |
| `--capability-tier` | With --plan or --apply: move the installed skills to this capability layer (fast, standard, capable); the plan lists which skills are rewritten. Without it: .uds/install.yaml capability_tier, then a calibration label in .uds/model-calibration.yaml, else the layer the project recorded |
| `--locale` | Override locale for skills install (zh-tw, zh-cn, en). Without it: .uds/install.yaml, UDS_LOCALE env, the language the project recorded, then ~/.udsrc ui.language (update never switches a project that recorded a language, and does not read LANG) |
| `--with-hooks` | Install the enforcement hooks that are missing from this already-initialized project (only the hooks of standards this project has installed; re-detects tools; hooks already there and your own hooks are not touched or removed; a hook script that is an unmodified copy from an older UDS is replaced, an edited one is kept; with --plan, writes nothing; --force also overwrites edited hook scripts; every script it rewrites is copied to .uds-backups/ first, and `uds update --rollback` puts it back) |
| `--ai-tool` | With --with-hooks: comma-separated tools to install hooks for (claude-code, codex, gemini-cli, antigravity) instead of detecting them |
| `--git-hooks` | Turn the git hooks back on for this project (clears the --no-git-hooks choice): installs the commit-msg hook, and the pre-commit check if --no-git-hooks had turned it off |
| `--no-git-hooks` | Turn every git hook UDS installed off for this project: removes the commit-msg hook (if untouched) and the pre-commit check (your own lines in that file stay), unsets core.hooksPath when .husky is left empty, and records the choice so later updates do not install them again |
| `--layers` | Set up the layers of checks uds init sets up in a new project: today static analysis with ESLint (Node) or Ruff (Python). With --plan it only says what it would do |
| `--dismiss-hint` | Stop `uds update` and `uds check` from asking you to turn on one opt-in feature this project has not turned on (the code is the one the line names); recorded in .standards/manifest.json, cleared when the feature is turned on; with --plan, writes nothing. For commit-msg-hook, `uds check` still says in one line that commit messages are not checked |

### `uds skills`

**Description**: List installed Claude Code skills

### `uds calibrate`

**Description**: Turn the result rows of the calibration questions (eval:ablation --calibration --results) into .uds/model-calibration.yaml, the label uds init and uds update read to choose the capability layer. The layer comes from the score alone, never from the model name. Exit 0 labelled, 1 refused (a run could not be decided), 2 cannot decide (bad input). It calls no model

**Options**:
| Option | Description |
|--------|-------------|
| `--results` | Required. Result rows, one JSON object per line, as eval:ablation --results writes them |
| `--model` | Which model the label is for; may be left out when the rows hold exactly one |
| `--date` | Date of the measurement (YYYY-MM-DD); default today |
| `--user` | Write to ~/.uds instead of the .uds folder of this project |
| `--dry-run` | Score and say the layer; write nothing |
| `--fast-below` | A score below this is fast (default 0.95; an initial judgment, not calibrated) |
| `--capable-at` | A score at or above this is capable (default 0.99; an initial judgment, not calibrated) |

### `uds skill-rewrite`

**Description**: Adopt a rewritten skill as your local overlay (.uds/skill-overlays/<skill>.md, which uds update never replaces), only when the calibration scores show it beat the original: it is rejected when the rewrite scores lower than the original (or the same), or when a section has no measurement record. Exit 0 adopted, 1 rejected, 2 cannot judge (bad input). It calls no model: the scores come from --measurements

### `uds audit`

**Description**: Deep health diagnosis with pattern detection and feedback (strategic). For quick file check, use "uds check"

**Options**:
| Option | Description |
|--------|-------------|
| `--health` | Health check only |
| `--patterns` | Pattern detection only |
| `--friction` | Friction detection only |
| `--report` | Interactive feedback submission |
| `--yes` | Submit all findings without interactive selection (CI / non-TTY) |
| `--dry-run` | Preview report without submitting |
| `--gh` | Force gh CLI for submission |
| `--format` | Output format (json) |
| `--quiet` | Summary only |
| `--offline` | No network access at all: no CLI version check, and --report does not submit |
| `--score` | Run multi-dimensional health score analysis |
| `--self` | Self mode: analyze UDS repo itself (use with --score) |
| `--save` | Save score snapshot for trend tracking (use with --score) |
| `--trend` | Show historical score trend (use with --score) |
| `--ci` | CI mode: output score only, exit 1 if below threshold (use with --score) |
| `--threshold` | Score threshold for CI mode (default: 75) |
| `--effects` | Static effect boundary gate: do the implementations of each declared effect interface reach anything outside this process |
| `--effects-config` | Path to the effect-family config (default: .uds/effect-boundary.json) |

### `uds deps`

**Description**: Compare the versions you test against the versions your declared ranges resolve to

**Options**:
| Option | Description |
|--------|-------------|
| `--path` | Directory containing package.json (default: cwd) |
| `--json` | Output raw JSON |
| `--concurrency` | Parallel registry lookups (default: 8) |
| `--if-present` | Exit 0 and say that nothing was checked when there is no package.json or no runtime dependency (default: exit 1) |

### `uds uninstall`

**Description**: Remove UDS standards, integrations, skills, and hooks

**Options**:
| Option | Description |
|--------|-------------|
| `--all` | Remove everything including user-level installations |
| `--standards-only` | Remove only .standards/ directory |
| `--skills-only` | Remove only skills and commands |
| `--integrations-only` | Remove only UDS blocks from integration files |
| `--dry-run` | Preview mode, no files modified |
| `-y, --yes` | Skip confirmation prompts |

### `uds compile`

**Description**: Compile enforcement standards into hook configurations

**Options**:
| Option | Description |
|--------|-------------|
| `--target` | Target platform (claude-code) |
| `--dry-run` | Preview output without writing files |

### `uds report`

**Description**: Analyze hook telemetry and show adoption report, plus how often the model called each installed skill

**Options**:
| Option | Description |
|--------|-------------|
| `--since` | Count skill calls recorded on or after this day (YYYY-MM-DD, UTC); default: every recorded call |

### `uds release`

**Description**: Manage release process (promote, deploy, manifest, verify)

### `uds spec`

**Description**: Manage lightweight micro-specs for vibe coding. For full spec lifecycle with review, use "/sdd"

**Options**:
| Option | Description |
|--------|-------------|
| `-s, --scope` | Scope (frontend, backend, fullstack) |
| `-o, --output` | Output directory (default: specs/) |
| `-y, --yes` | Auto-confirm without prompting |
| `--status` | Filter by status (draft, confirmed, archived) |
| `-o, --output` | Specs directory (default: specs/) |
| `-o, --output` | Specs directory (default: specs/) |
| `-o, --output` | Specs directory (default: specs/) |
| `-o, --output` | Specs directory (default: specs/) |
| `-y, --yes` | Skip confirmation |
| `-o, --output` | Specs directory (default: specs/) |
| `--archived` | Search only archived specs |
| `-o, --output` | Specs directory |
| `-o, --output` | Specs directory |

### `uds quickstart`

**Description**: Interactive workflow guide — find the right commands quickly

### `uds agent`

**Description**: Manage UDS agents for AI tools

**Options**:
| Option | Description |
|--------|-------------|
| `--installed` | Show installation status for all AI tools |
| `-t, --tool` | Target AI tool (default: claude-code) |
| `-g, --global` | Install to user level instead of project level |
| `-y, --yes` | Skip confirmation prompts |

### `uds ai-context`

**Description**: Manage .ai-context.yaml configuration for AI-friendly architecture

### `uds mcp`

**Description**: MCP server commands for AI tool integration

### `uds open-work`

**Description**: Reference checks for open-work-tracking (OWT-017 to OWT-028) and the triage summary. Exit 0 no violation, 1 violation, 2 cannot decide (not a pass)

### `uds security`

**Description**: Checks for the /security skill. Exit 0 no violation, 1 violation, 2 cannot decide (not a pass)

### `uds run`

**Description**: Run a project command by intent (test/lint/build/security) via uds.project.yaml

---

## Slash Commands

| Command | Description |
|---------|-------------|
| `/ac-coverage` | "[UDS] Generate AC-to-test traceability matrix and coverage report" |
| `/api-design` | "[UDS] Guide API design following REST, GraphQL and gRPC best practices" |
| `/atdd` | [UDS] Guide through Acceptance Test-Driven Development workflow |
| `/audit` | "[UDS] UDS health check and feedback system, diagnose installation integrity and detect development patterns" |
| `/bdd` | [UDS] Guide through Behavior-Driven Development workflow |
| `/brainstorm` | "[UDS] Structured AI-assisted brainstorming before spec creation" |
| `/changelog` | "[UDS] Generate and maintain CHANGELOG.md entries" |
| `/check` | [UDS] Verify standards adoption status |
| `/checkin` | "[UDS] Pre-commit quality gates verification" |
| `/ci-cd` | "[UDS] Guide CI/CD pipeline design, configuration and optimization" |
| `/code-review` | [UDS] Perform systematic code review with checklist |
| `/commit` | [UDS] Generate commit messages following Conventional Commits standard |
| `/config` | [UDS] Configure project development standards |
| `/coverage` | [UDS] Analyze test coverage and provide recommendations |
| `/database` | "[UDS] Guide database design, migration planning and query optimization" |
| `/derive-all` | [UDS] Derive all test structures (BDD, TDD, ATDD) from SDD specification |
| `/derive-atdd` | [UDS] Derive ATDD acceptance tests from SDD specification |
| `/derive-bdd` | [UDS] Derive BDD Gherkin scenarios from SDD specification |
| `/derive-tdd` | [UDS] Derive TDD test skeletons from SDD specification |
| `/derive` | [UDS] Derive BDD scenarios, TDD skeletons, or ATDD tables from specifications. |
| `/dev-workflow` | "[UDS] Guide for mapping software development phases to UDS commands and features" |
| `/discover` | "[UDS] Assess project health, architecture, and risks before adding features" |
| `/docgen` | "[UDS] Generate usage documentation from project sources" |
| `/docs` | [UDS] Manage, guide, and generate documentation. |
| `/durable` | "[UDS] Guide workflow failure recovery with checkpoints, retries and rollback strategies" |
| `/e2e` | [UDS] Generate E2E test skeletons from BDD scenarios with framework detection |
| `/guide` | [UDS] Access Universal Development Standards guides and references. |
| `/incident` | "[UDS] Guide incident response, root cause analysis and post-mortem documentation" |
| `/init` | [UDS] Initialize development standards in current project |
| `/journey-test` | [UDS] Generate coherent user journey test plans (TESTPLAN) and E2E skeletons from a project description. |
| `/methodology` | [UDS] Manage development methodology workflow |
| `/metrics` | "[UDS] Track development metrics, code quality indicators and project health" |
| `/migrate` | "[UDS] Guide code migration, framework upgrades and technology modernization" |
| `/observability` | "[UDS] Guide observability setup, metrics design, alerting, and maturity assessment" |
| `/pr` | "[UDS] Guide Pull Request creation, review automation and merge strategies" |
| `/refactor` | [UDS] Guide refactoring decisions and strategy selection |
| `/release` | [UDS] Manage release process and changelogs. |
| `/requirement` | [UDS] Write user stories and requirements following INVEST criteria |
| `/reverse-bdd` | [UDS] Transform SDD acceptance criteria to BDD scenarios |
| `/reverse-sdd` | [UDS] Reverse engineer code into SDD specification document |
| `/reverse-tdd` | [UDS] Analyze BDD-TDD coverage gaps |
| `/reverse` | [UDS] Reverse engineer code to Specs, BDD, or TDD coverage. |
| `/runbook` | "[UDS] Guide runbook creation, maintenance, drills, and coverage reporting" |
| `/scan` | "[UDS] Guide automated security scanning, dependency auditing and secret detection" |
| `/sdd-retro` | [UDS] Create retroactive specs for untracked feat/fix commits |
| `/sdd` | [UDS] Create or review specification documents for Spec-Driven Development |
| `/security` | "[UDS] Guide security review and vulnerability assessment following OWASP standards" |
| `/skill-builder` | [UDS] Identify repeated processes and build Skills with the right development depth. |
| `/slo` | "[UDS] Guide SLI selection, SLO setting, and Error Budget management" |
| `/tdd` | [UDS] Guide through Test-Driven Development workflow |
| `/update` | [UDS] Update development standards to latest version |

---

## Skills

| Skill | Description |
|-------|-------------|
| `ac-coverage` | [UDS] Analyze AC-to-test traceability and generate requirement-level coverage reports. |
| `adr-assistant` | [UDS] Create, manage, and track Architecture Decision Records (ADR). |
| `ai-collaboration-standards` | Prevent AI hallucination and ensure evidence-based responses when analyzing code or making suggestions. |
| `ai-friendly-architecture` | Design AI-friendly architecture with explicit patterns, layered documentation, and semantic boundaries. |
| `ai-instruction-standards` | Create and maintain AI instruction files (CLAUDE.md, AGENTS.md, .cursor/rules/, etc.) with proper structure. |
| `api-design-assistant` | Guide API design following REST, GraphQL, and gRPC best practices. |
| `atdd-assistant` | [UDS] Reference for Acceptance Test-Driven Development: INVEST criteria, Gherkin AC format, and Three Amigos structure. |
| `audit-assistant` | [UDS] Diagnose UDS installation health and submit structured feedback upstream. |
| `bdd-assistant` | [UDS] Reference for Behavior-Driven Development: Gherkin Given-When-Then format and Three Amigos structure. |
| `brainstorm-assistant` | [UDS] Structured multi-persona brainstorming with a scored quality gate, run before a spec exists. |
| `changelog-guide` | [UDS] Generate and maintain CHANGELOG.md entries in Keep a Changelog format. |
| `checkin-assistant` | [UDS] Reference for pre-commit quality gates: gate definitions, checklist items, and never-commit rules. |
| `ci-cd-assistant` | Guide CI/CD pipeline design, configuration, and optimization. |
| `code-review-assistant` | [UDS] Reference for systematic code review: eight review categories and BLOCKING/IMPORTANT/SUGGESTION comment prefixes. |
| `commit-standards` | [UDS] Generate commit messages that follow Conventional Commits, including the bilingual format. |
| `comprehension-ladder` | [UDS] Turn one hard-to-follow AI output into easier forms: controlled text, a Mermaid diagram, a single-file HTML explainer. All forms come from one shared outline, so the form changes and the facts do not. |
| `contract-test-assistant` | [UDS] Guide contract testing strategy for APIs and microservices. |
| `database-assistant` | Guide database design, migration, and query optimization. |
| `deploy-assistant` | Guide reliable deployments without CI/CD platforms (GitHub Actions / GitLab CI). |
| `dev-methodology` | [UDS] Select and track the active development methodology (SDD, BDD, TDD) for a project. |
| `dev-workflow-guide` | [UDS] Map the current software development phase to the right UDS commands and skills. |
| `docs-generator` | [UDS] Generate usage documentation (cheatsheets, references, guides) from project sources. |
| `documentation-guide` | Guide documentation structure, content requirements, and project documentation best practices. |
| `durable-execution-assistant` | [UDS] Guide fault-tolerant workflow design with checkpoints, retry policies, and rollback plans. |
| `e2e-assistant` | [UDS] Generate E2E test skeletons from BDD .feature scenarios, with framework detection and coverage gap analysis. |
| `error-code-guide` | Design consistent error codes following the PREFIX_CATEGORY_NUMBER format. |
| `git-workflow-guide` | Guide Git branching strategies, branch naming, and merge operations. |
| `incident-response-assistant` | Guide incident response, root cause analysis, and post-mortem documentation. |
| `journey-test-assistant` | [UDS] Generate coherent user-journey test plans (TESTPLAN) and journey E2E skeletons from a project description. |
| `knowledge-graph` | [UDS] Trace impact chains across specs, decisions, and code via a knowledge graph, with a Markdown fallback when no engine is present. |
| `logging-guide` | Implement structured logging with proper log levels and sensitive data handling. |
| `metrics-dashboard-assistant` | [UDS] Track development metrics, code quality indicators, and technical debt over time. |
| `migration-assistant` | [UDS] Guide systematic code migration, framework upgrades, and technology modernization. |
| `observability-assistant` | Guide observability setup, metrics design, and alerting configuration. |
| `open-work-assistant` | [UDS] Optional help for work that stays open across sessions: a cheap capture point, a release condition for every wait, a next step that names something real. |
| `orchestrate` | Orchestrate multi-task execution plans using Claude's native Agent tool (DAG-based, no external engine). |
| `plan` | Generate plan.json from Spec documents, OpenSpec changes, or free-text requirements. |
| `pr-automation-assistant` | Guide pull request creation, review automation, and merge strategies. |
| `project-discovery` | [UDS] Assess project health, architecture, and risks before adding features to an existing codebase. |
| `project-structure-guide` | Guide for organizing project directories following language-specific best practices. |
| `push` | AI-assisted safety layer for git push operations with quality gates and collaboration guardrails. |
| `refactoring-assistant` | [UDS] Guide refactoring decisions and strategy selection, including the refactor-versus-rewrite call. |
| `release-standards` | [UDS] Guide the release process — semantic versioning, release modes, and the start/finish/promote/deploy sequence. |
| `requirement-assistant` | [UDS] Write user stories and requirements that satisfy the INVEST criteria. |
| `retrospective-assistant` | [UDS] Guide structured team retrospectives for Sprint and Release cycles. |
| `reverse-engineer` | [UDS] System archeology — reverse engineer an existing system across the Logic, Data, and Runtime dimensions. |
| `runbook-assistant` | Guide runbook creation, maintenance, and drill exercises. |
| `security-assistant` | Guide security review and vulnerability assessment following OWASP standards. |
| `security-scan-assistant` | Guide automated security scanning, dependency auditing, and secret detection. |
| `skill-builder` | [UDS] Turn a repeated manual process into a properly scoped Skill, with the right amount of process along the way. |
| `slo-assistant` | Guide SLI selection, SLO setting, and Error Budget management. |
| `spec-derivation` | [UDS] Derive BDD scenarios, TDD skeletons, integration and E2E tests, and ATDD tables from an approved specification. |
| `spec-driven-dev` | [UDS] Create and review specification documents before writing code — spec format, states, and delta operations. |
| `sweep` | Scan codebase for debug artifacts and code quality issues; optionally auto-fix safe patterns. |
| `tdd-assistant` | [UDS] Reference for Test-Driven Development: the Red-Green-Refactor cycle, FIRST principles, and Arrange-Act-Assert structure. |
| `test-coverage-assistant` | [UDS] Analyze code-level test coverage across the eight-dimension framework and recommend which gaps to close. |
| `testing-guide` | Testing pyramid and test writing standards for UT/IT/ST/E2E. |

---

## Agents

| Agent | Role | Description |
|-------|------|-------------|
| `code-architect` | specialist | Software architecture specialist for system design and technical planning. |
| `doc-writer` | specialist | Documentation specialist for technical writing, API docs, and user guides. |
| `reviewer` | reviewer | Code review specialist for quality assessment, security analysis, and best practices enforcement. |
| `spec-analyst` | specialist | Specification analysis specialist for requirement extraction and spec generation. |
| `test-specialist` | specialist | Testing strategy specialist for test design, coverage analysis, and quality assurance. |

---

## Workflows

| Workflow | Description |
|----------|-------------|
| `code-review` | Comprehensive code review workflow for PRs and code changes. |
| `feature-dev` | Standard feature development workflow from requirements to deployment. |
| `integrated-flow` | Complete development workflow integrating ATDD, SDD, BDD, and TDD methodologies. |
| `large-codebase-analysis` | RLM-enhanced workflow for analyzing large codebases with 50+ files. |
| `release` | Complete release workflow for software projects. |

---

## Core Standards

| Standard | Version | Description |
|----------|---------|-------------|
| `acceptance-criteria-traceability` | 1.2.0 |  |
| `acceptance-test-driven-development` | 1.1.0 |  |
| `accessibility-standards` | 1.1.0 | This standard defines comprehensive guidelines for creating accessible software  |
| `adr-standards` | 1.2.0 | Architecture Decision Records capture the context, options, and rationale behind |
| `adversarial-test` | - |  |
| `agent-behavior-discipline` | 1.0.0 | This standard defines four behavioral disciplines for AI agents that elevate per |
| `agent-communication-protocol` | 1.0.0 | Define a unified communication protocol for AI agents across the AsiaOstrich pro |
| `agent-dispatch` | 1.1.0 | Define standards for dispatching AI sub-agents in parallel, coordinating their w |
| `ai-agreement-standards` | 1.0.0 | This standard formalizes the interaction between Human (Acquirer) and AI (Suppli |
| `ai-command-behavior` | 1.0.0 | This standard defines a structure for specifying AI Agent runtime behavior in co |
| `ai-friendly-architecture` | 1.0.0 | This standard defines architecture and documentation practices that maximize the |
| `ai-instruction-standards` | 1.4.0 | This standard defines best practices for creating and maintaining AI instruction |
| `ai-response-navigation` | 1.4.0 | This standard defines navigation behavior for AI responses: every substantive AI |
| `alerting-standards` | 1.0.0 |  |
| `anti-hallucination` | 1.5.1 | This standard defines strict guidelines for AI assistants to prevent hallucinati |
| `anti-sycophancy-prompting` | 1.0.0 | This standard defines techniques and rules for designing prompts that elicit gen |
| `api-design-standards` | 1.1.0 | This standard defines comprehensive guidelines for designing, building, and main |
| `audit-trail` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `behavior-driven-development` | 1.1.0 |  |
| `behavior-snapshot` | - |  |
| `branch-completion` | 1.0.0 | Define a standardized workflow for completing development branches, including pr |
| `browser-compatibility-standards` | 1.0.2 | This standard defines supported browser and device matrices, testing automation  |
| `capability-declaration` | - |  |
| `cd-deployment-strategies` | - |  |
| `change-batching-standards` | - |  |
| `changelog-standards` | 1.0.2 | This standard defines how to write and maintain a CHANGELOG.md file to communica |
| `chaos-engineering-standards` | 1.0.0 |  |
| `chaos-injection-tests` | - |  |
| `checkin-standards` | 1.8.0 | This standard defines quality gates that MUST be passed before committing code t |
| `circuit-breaker` | - |  |
| `class-level-fix` | 1.1.0 | A defect is almost never alone. It is one member of a set — one flag in a dispat |
| `code-review-checklist` | 1.7.0 | This standard provides a comprehensive checklist for reviewing code changes, ens |
| `commit-message-guide` | 1.4.0 | Standardized commit messages improve code review efficiency, facilitate automate |
| `container-image-standards` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `container-security` | - |  |
| `containerization-standards` | 1.0.0 |  |
| `context-aware-loading` | 1.1.0 | This standard defines a protocol for AI tools to selectively load development st |
| `contract-testing-standards` | 1.0.0 | Contract testing verifies that a provider (API server) and its consumers (client |
| `cost-budget-test` | - |  |
| `cross-flow-regression` | 1.0.1 | This standard defines cross-flow regression testing — verifying that changes to  |
| `data-contract` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `data-migration-testing` | - |  |
| `data-pipeline` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `database-standards` | 1.0.0 | This standard defines guidelines for database design, querying, migration, and o |
| `deferred-item-exit` | 1.0.0 | Several standards require documents that **produce deferred items** — an ADR's a |
| `deployment-standards` | 1.1.0 | This standard defines guidelines for safely deploying software to production, co |
| `deprecation-standards` | 1.1.0 |  |
| `design-document-standards` | 1.0.0 |  |
| `developer-memory` | 1.2.1 | This standard defines a structured system for capturing, retrieving, and surfaci |
| `disaster-recovery-drill` | - |  |
| `documentation-lifecycle` | 1.0.0 | This standard defines **when** to update documentation, **when** to check it, an |
| `documentation-structure` | 1.5.0 | This standard defines a consistent documentation structure for software projects |
| `documentation-writing-standards` | 1.2.0 | This standard defines documentation requirements based on project types and prov |
| `dual-phase-output` | - |  |
| `environment-standards` | 1.0.0 |  |
| `error-code-standards` | 1.2.1 |  |
| `estimation-standards` | 1.0.0 |  |
| `execution-history` | 1.0.0 |  |
| `failure-source-taxonomy` | - |  |
| `feature-discovery-standards` | 1.1.0 | **Status**: Active | **Updated**: 2026-08-24 |  |
| `feature-flag-standards` | 1.0.0 |  |
| `feature-manifest-standard` | - |  |
| `flaky-test-management` | - |  |
| `flow-audit` | 1.0.0 | A process can fail in two ways that look different and are often checked as if t |
| `flow-based-testing` | 1.3.2 | This document defines a systematic methodology for testing multi-step processes. |
| `forward-derivation-standards` | 1.3.0 | This standard defines the principles and workflows for Forward Derivation—automa |
| `frontend-design-standards` | 1.2.0 | This standard defines a machine-readable frontend design specification format (D |
| `full-coverage-testing` | - |  |
| `git-workflow` | 1.4.0 | This standard defines Git branching strategies and workflows to ensure consisten |
| `git-worktree` | 1.1.0 | Define a lifecycle for using Git worktrees to isolate development work, ensuring |
| `governance-layer` | 1.1.0 | A governance layer provides a shared anchor for all agents and roles in a projec |
| `health-check-standards` | - |  |
| `iac-design-principles` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `immutability-first` | - |  |
| `incident-response` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `knowledge-graph-memory` | 1.0.0 | This standard defines a **relationship schema** so that specifications, decision |
| `knowledge-transfer-standards` | 1.0.0 |  |
| `license-compliance` | 2.1.1 | **Status**: Active | **Updated**: 2026-12-23 |  |
| `llm-output-validation` | - |  |
| `logging-standards` | 1.4.0 |  |
| `mock-boundary` | 1.3.0 | This document defines rules for what can and cannot be mocked in tests. Its goal |
| `model-provenance` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `model-selection` | 2.1.1 | Define how to choose **which model** and **how deeply it should think** — two in |
| `multi-environment-e2e-testing` | 1.0.0 | **Status**: Active | **Updated**: 2026-05-13 |  |
| `mutation-testing` | 1.1.0 | Mutation testing evaluates test suite effectiveness by injecting artificial bugs |
| `no-cicd-deployment` | - |  |
| `observability-standards` | 1.0.0 |  |
| `open-work-tracking` | 1.4.0 | The deferred-item-exit standard requires that a deferred item leave its document |
| `packaging-standards` | 1.1.0 | This standard defines a Recipe-based packaging framework that enables user proje |
| `performance-standards` | 1.2.0 | This standard defines comprehensive guidelines for software performance engineer |
| `pii-classification` | 1.1.0 | **Status**: Active | **Updated**: 2026-06-19 |  |
| `pipeline-integration-standards` | - |  |
| `pipeline-security-gates` | 1.1.0 |  |
| `policy-as-code-testing` | - |  |
| `postmortem-standards` | 1.0.0 |  |
| `prd-standards` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `privacy-standards` | 1.1.0 |  |
| `product-metrics-standards` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `project-context-memory` | 1.2.1 | This standard defines a structured system for capturing, retrieving, and enforci |
| `project-structure` | 1.2.0 | This standard defines conventions for project directory structure beyond documen |
| `prompt-regression` | - |  |
| `property-based-testing` | - |  |
| `push-standards` | 1.1.0 | **Status**: Active | **Updated**: 2026-07-09 |  |
| `recovery-recipe-registry` | - |  |
| `refactoring-standards` | 2.3.0 | This standard defines comprehensive guidelines for code refactoring, covering ev |
| `release-quality-manifest` | - |  |
| `release-readiness-gate` | 1.1.0 | This standard defines a **single, aggregated Release Readiness Gate** that unifi |
| `replay-test` | - |  |
| `requirement-engineering` | 1.1.0 |  |
| `resource-cost-boundary` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `retrospective-standards` | 1.1.0 | Retrospectives are structured team reflections that identify what worked well, w |
| `retry-standards` | - |  |
| `reverse-engineering-standards` | 1.3.0 | This standard defines the principles, workflows, and best practices for reverse  |
| `rollback-standards` | - |  |
| `runbook-standards` | 1.0.0 |  |
| `runbook` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `sast-advanced` | 1.0.0 | This standard defines Advanced Static Application Security Testing (SAST) practi |
| `schema-evolution` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `secret-management-standards` | 1.1.0 | **Status**: Active | **Updated**: 2026-10-12 |  |
| `secure-op` | - |  |
| `security-decision` | - |  |
| `security-standards` | 1.2.0 | This standard defines comprehensive security guidelines for software development |
| `security-testing` | 1.1.0 | This document defines the security testing methodology for software projects. It |
| `self-review-protocol` | 1.1.0 | This standard mandates a **self-review pass** on large markdown edits before com |
| `server-ops-security` | - |  |
| `skill-standard-alignment-check` | - |  |
| `slo-sli` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `slo-standards` | 1.0.0 |  |
| `smoke-test` | - |  |
| `spec-driven-development` | 2.5.0 |  |
| `standard-admission-criteria` | - |  |
| `standard-lifecycle-management` | - |  |
| `structured-task-definition` | 1.0.0 |  |
| `supply-chain-attestation` | - |  |
| `supply-chain-security-standards` | 1.1.0 |  |
| `systematic-debugging` | 1.0.0 | Define a structured, four-phase debugging workflow that prevents the common anti |
| `tech-debt-standards` | 1.1.0 |  |
| `test-completeness-dimensions` | 1.3.0 | This document defines a systematic framework for evaluating test completeness. I |
| `test-data-standards` | 1.0.0 |  |
| `test-driven-development` | 1.2.0 |  |
| `test-governance` | 1.3.0 |  |
| `testing-standards` | 3.4.0 | This standard defines actionable testing rules and conventions for AI agents and |
| `timeout-standards` | - |  |
| `token-budget` | - |  |
| `translation-lifecycle-standards` | 1.0.2 | Translation lifecycle standards: MISSING vs OUTDATED distinction, semver-aware s |
| `turn-completion-integrity` | 1.7.0 | An agent writes *"I'll do X next"* and then ends the turn without doing X. |
| `user-journey-testing` | - |  |
| `user-story-mapping` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `verification-evidence` | 1.4.0 | Establish an "Iron Law" that no task can be claimed as complete without verifica |
| `verification-oracle` | 1.0.0 | **Status**: Active | **Updated**: 2026-06-17 |  |
| `versioning` | 1.5.0 | This standard defines how to version software releases using Semantic Versioning |
| `virtual-organization-standards` | 1.0.0 | This standard treats the AI ecosystem as a "Virtual Organization." It defines ho |
| `workflow-enforcement` | - |  |
| `workflow-state-protocol` | 1.0.0 |  |

---

## Scripts

| Script | Description |
|--------|-------------|
| `add-industry-standards-metadata.mjs` | Add industry standards metadata to core/ |
| `aggregate-effectiveness.mjs` | Aggregate Standards Effectiveness Reports |
| `analyze-hook-stats.mjs` | Hook Statistics Analyzer (SPEC-SELFDIAG-001 REQ-7, AC-11) |
| `bump-version.mjs` | Build a platform-aware shell command for a .sh script. |
| `bump-version.sh` | Thin wrapper — scripts/bump-version.mjs is the only copy of the bump logic. |
| `check-ai-agent-sync.ps1` | Check Ai Agent Sync |
| `check-ai-agent-sync.sh` | AI Agent Sync Checker |
| `check-ai-yaml-parses.mjs` | Every shipped .ai.yaml must parse, and must parse into what it says. |
| `check-bats-assertions.mjs` | check-bats-assertions.mjs — find .bats assertions that can pass silently. |
| `check-bump-sync-roundtrip.mjs` | check-bump-sync-roundtrip — 測「跑完 bump 之後 check 必須通過」這個不變量。 |
| `check-cli-docs-sync.ps1` | Check Cli Docs Sync |
| `check-cli-docs-sync.sh` | CLI-to-Documentation Sync Checker |
| `check-commands-sync.ps1` | Check Commands Sync |
| `check-commands-sync.sh` | Commands Sync Checker |
| `check-commit-spec-reference.sh` | Thin wrapper — scripts/check-commit-spec-reference.ts is the only copy of |
| `check-docs-integrity.ps1` | Check Docs Integrity |
| `check-docs-integrity.sh` | Documentation Integrity Checker |
| `check-docs-sync.ps1` | Check Docs Sync |
| `check-docs-sync.sh` | Documentation Sync Checker |
| `check-error-exit.mjs` | 🔴 沒填就是沒設定，而沒設定會 exit 2， |
| `check-external-references.mjs` | External Reference Checker (SPEC-SELFDIAG-001 REQ-5, AC-7) |
| `check-home-untouched.mjs` | check-home-untouched — did this run write anywhere UDS writes under HOME? |
| `check-hook-entry-tests.mjs` | / |
| `check-no-handwritten-updated.mjs` | check-no-handwritten-updated.mjs |
| `check-open-work-tracking.mjs` | Open-work-tracking reference checks for OWT-017 to OWT-028 — repo entry point. |
| `check-opt-in-registry.mjs` | The opt-in feature registry must be complete and must say what the package says (dev-platform XSPEC-537 R6, R5). |
| `check-orphan-specs.ps1` | Check Orphan Specs |
| `check-orphan-specs.sh` | Orphan Spec Detection Script |
| `check-prompt-footprint.mjs` | Prompt Footprint Ratchet — DEC-117 D2/L2 |
| `check-scope-sync.ps1` | Check Scope Sync |
| `check-scope-sync.sh` | Scope Consistency Check Script |
| `check-skill-next-steps-sync.ps1` | Check Skill Next Steps Sync |
| `check-skill-next-steps-sync.sh` | Skill Next Steps Guidance Sync Checker |
| `check-spec-sync.ps1` | Core↔Skill Sync Check Script |
| `check-spec-sync.sh` | Core↔Skill Sync Check Script |
| `check-standards-reference-sync.ps1` | Check Standards Reference Sync |
| `check-standards-reference-sync.sh` | check-standards-reference-sync.sh |
| `check-standards-sync.ps1` | Check Standards Sync |
| `check-standards-sync.sh` | Standards Consistency Checker |
| `check-translation-hash-ratchet.sh` | XSPEC-392 R6 棘輪：新的翻譯必須帶 source_hash，既有的欠債冷凍為基線。 |
| `check-translation-sync.ps1` | Check Translation Sync |
| `check-translation-sync.sh` | Translation Sync Checker |
| `check-upgrade-fidelity.sh` | Upgrade Fidelity Checker |
| `check-usage-docs-sync.ps1` | Check that the generated usage documentation says what its sources say now |
| `check-usage-docs-sync.sh` | check-usage-docs-sync.sh |
| `check-version-sync.ps1` | Check Version Sync |
| `check-version-sync.sh` | Version Sync Checker |
| `check-workflow-compliance.sh` | Thin wrapper — scripts/check-workflow-compliance.ts is the only copy of the |
| `ci-vitest-summary.mjs` | ci-vitest-summary — say how many tests ran, passed, failed and were skipped (dev-platform XSPEC-469 R4). |
| `commitlint-bilingual-rule.mjs` | commitlint-bilingual-rule.mjs — custom commitlint rules enforcing the |
| `convert-md-to-yaml.mjs` | Markdown to AI-YAML Conversion Script |
| `fix-manifest-paths.ps1` | Fix Manifest Paths |
| `fix-manifest-paths.sh` | Manifest Path Fixer |
| `generate-adoption-skills.mjs` | Self-Adoption Skill Copy Generator and Drift Gate — XSPEC-385 |
| `generate-docs.mjs` | Look up the release date for `version` from CHANGELOG.md's own |
| `generate-hook-fingerprints.mjs` | Generate the table of hook script contents UDS has shipped (for telling an old UDS copy from an edit). |
| `generate-integration-matrix.mjs` | Writes (or checks) docs/reference/INTEGRATION-VERIFICATION-MATRIX.md from integrations/REGISTRY.json. |
| `generate-llms-txt.mjs` | llms.txt Generator and Drift Gate — XSPEC-385 |
| `generate-locale-coverage.mjs` | Locale Coverage Generator |
| `generate-standards-reference.mjs` | Keep docs/STANDARDS-REFERENCE.md (and its two translations) listing every core standard. |
| `generate-version-manifest.mjs` | Generate Version Manifest (SPEC-SELFDIAG-001 REQ-9, AC-14) |
| `install-hooks.mjs` | Install Hooks |
| `install-hooks.sh` | Thin wrapper — scripts/install-hooks.mjs is the only copy of the installer |
| `npm-pack-files.mjs` | @param {string} stdout @returns {string[]} package-relative file paths |
| `pre-commit.mjs` | Build a platform-aware shell command for a .sh script. |
| `pre-release-check.ps1` | Pre Release Check |
| `pre-release-check.sh` | Pre-release Check Script |
| `pre-release.ps1` | Pre-Release Preparation Script for Universal Development Standards |
| `pre-release.sh` | Pre-Release Preparation Script |
| `run-ci-checks-locally.mjs` | Run, on this machine, the pure checks that CI runs. |
| `setup-husky.mjs` | Cross-platform Husky Setup Script |
| `sync-manifest.mjs` | Extract top-level Commander command names registered directly on the |
| `watch-model-versions.sh` | Model / tool version watch — XSPEC-357 AC-6.2 |

---

## License

This documentation is released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

**Source**: [universal-dev-standards](https://github.com/AsiaOstrich/universal-dev-standards)
