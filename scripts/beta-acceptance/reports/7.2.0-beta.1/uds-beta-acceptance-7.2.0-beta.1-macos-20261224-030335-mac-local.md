# UDS beta acceptance report | 測試版驗收報告

**Result | 結果：PASS (automated steps only; some manual items unconfirmed) — 自動步驟通過；有人工項目尚未確認**

| | |
|---|---|
| UDS version 版本 | `7.2.0-beta.1` (asked for 要求：`7.2.0-beta.1`) |
| Install source 安裝來源 | npm-registry (the published package 已發布的套件) |
| Label 標籤 | mac-local |
| OS 作業系統 | macos — Darwin 27.3.0 (arm64); Darwin Kernel Version 27.3.0: Sat Nov 14 16:56:10 PST 2026; root:xnu-13432.61.2~6/RELEASE_ARM64_T8132 |
| Shell 殼層 | zsh (SHELL variable) |
| Node / npm | v22.24.0 / 10.9.9 |
| Windows code page 編碼頁 | 不適用（非 Windows） |
| Started 開始 | 2026-12-24T02:59:34.749Z (240 s) |

**Counts 數量**：planned 491; passed 480; failed 0; skipped (other platform) 3; manual confirmed 0; **manual NOT confirmed 8** (not counted as passed 不計入通過)

## Steps | 各步驟

| # | step 步驟 | result 結果 | exit |
|---|---|---|---|
| 1 | `smoke-version` — The installed uds command starts and prints its version | pass 通過 | 0 |
| 2 | `smoke-shim` — The `uds` command that npm put on the path (uds.cmd on Windows) starts | pass 通過 | 0 |
| 3 | `available-init` — uds init sets up a project (the project the next steps use): the open-work-tracking standard is not installed, and neither is the optional open-work skill | pass 通過 | 0 |
| 4 | `init-screen-project-installs-release-gate` — uds init in a project with a screen (react as a runtime dependency) installs release-readiness-gate and says which evidence it used | pass 通過 | 0 |
| 5 | `init-library-project-skips-release-gate` — uds init in a pure library (react only as a dev and peer dependency) does not install release-readiness-gate, and prints the command that adds it | pass 通過 | 0 |
| 6 | `std-memory-boundary` — The installed developer-memory and project-context-memory standards carry the boundary section | pass 通過 | 0 |
| 7 | `error-exit-hint-init` — uds init --yes in a project with source code (prepares the error-exit hint steps) | pass 通過 | 0 |
| 8 | `error-exit-hint-in-english` — uds check in an English project says the missing error-exit gate in English, not Chinese | pass 通過 | 0 |
| 9 | `available-check-line` — uds check prints one line when UDS ships a standard the project does not have | pass 通過 | 0 |
| 10 | `available-audit-friction` — uds audit --friction lists the missing standard as one low-severity finding | pass 通過 | 0 |
| 11 | `available-audit-report-held-back` — uds audit --report does not send the missing-standard finding to the maintainers | pass 通過 | 0 |
| 12 | `available-plan` — uds update --plan ends with the standards available upstream and not installed | pass 通過 | 0 |
| 13 | `available-unknown-id` — uds update --add-standard with an unknown id exits 1 and offers the nearest ids | pass 通過 | 1 |
| 14 | `available-add-standard` — uds update --apply --add-standard installs the standard and records it in the manifest | pass 通過 | 0 |
| 15 | `available-clean-after-add` — uds check --ci then reports nothing left to install, and the standard survives the next apply | pass 通過 | 0 |
| 16 | `available-rollback` — One uds update --rollback takes the added standard out again | pass 通過 | 0 |
| 17 | `psg-add-standard` — pipeline-security-gates 1.1.0 installs with the scanner behaviours PSG-1 to PSG-3 | pass 通過 | 0 |
| 18 | `flow-audit-add-standard` — flow-audit 1.0.0 installs with --add-standard and carries the seven questions in two layers | pass 通過 | 0 |
| 19 | `legacy-update-init` — uds init sets up a project (the project the next step uses) | pass 通過 | 0 |
| 20 | `legacy-update-messages` — uds update on a project from an older UDS says "upstream has them, this project does not" (no "level"), and tells how to update skills | pass 通過 | 0 |
| 21 | `skills-two-ways` — uds skills ends with the two ways to install UDS skills side by side and calls neither deprecated | pass 通過 | 0 |
| 22 | `personal-skill-init` — uds init --skills-location project ends by naming a personal skill that covers a UDS skill | pass 通過 | 0 |
| 23 | `personal-skill-check` — uds check names the same collision, says how to fix it, and still reports the project as compliant | pass 通過 | 0 |
| 24 | `personal-skill-update` — uds update --apply --skills ends with the same warning | pass 通過 | 0 |
| 25 | `double-install-init` — uds init sets up a project with the UDS skills in it | pass 通過 | 0 |
| 26 | `double-install-check` — uds check warns that the UDS skills are installed twice (project and plugin) without changing the verdict | pass 通過 | 0 |
| 27 | `docs-install-skills` — The shipped Traditional Chinese getting-started guide has the "how to install skills" section | pass 通過 | 0 |
| 28 | `docs-personal-skill` — The shipped guide and the skill naming rules explain which skill runs when two share a name | pass 通過 | 0 |
| 29 | `owt-self-test` — uds open-work self-test passes (its own red and green samples) | pass 通過 | 0 |
| 30 | `owt-triage` — uds open-work triage puts each open item in exactly one of workable, decide and blocked, and a due date does not block | pass 通過 | 0 |
| 31 | `owt-triage-own-identifier` — uds open-work triage reads your own identifier pattern, so an item that waits for an open INC item is blocked and not read as free text | pass 通過 | 0 |
| 32 | `owt-waiting-states` — uds open-work waiting tells "not yet asked" from "asked, awaiting a reply" and shows the age | pass 通過 | 0 |
| 33 | `owt-waiting-violation` — uds open-work waiting exits 1 for a not-yet-asked item that names no draft | pass 通過 | 1 |
| 34 | `owt-observations` — uds open-work observations counts unknown apart, shows every age and marks an old observation stale | pass 通過 | 0 |
| 35 | `owt-cross-project-root` — uds open-work waiting --root NAME=DIR reads a wait on another project: released, or not yet released | pass 通過 | 0 |
| 36 | `owt-cross-project-config` — open_work.projects in uds.project.yaml says where the other project lives, without --root | pass 通過 | 0 |
| 37 | `owt-next-action-words` — uds open-work next-action reads the column headed 下一個動作 | pass 通過 | 0 |
| 38 | `owt-next-action-declared-word` — uds open-work next-action --next-action-word adds a word of your own | pass 通過 | 0 |
| 39 | `owt-next-action-exit-2-explains` — uds open-work next-action exits 2 and says why when no field was found | pass 通過 | 2 |
| 40 | `owt-next-action-glab` — uds open-work next-action reads `glab mr merge 486` as a command | pass 通過 | 0 |
| 41 | `owt-waiting-on-reply` — uds open-work next-action accepts a complete asked-awaiting row as waiting-on-reply and exits 0 | pass 通過 | 0 |
| 42 | `owt-blank-field-waiting` — uds open-work waiting does not read a blank release as filled by the Next action line under it | pass 通過 | 1 |
| 43 | `owt-blank-field-next-action` — The same list item is still a violation for uds open-work next-action (exit 1) | pass 通過 | 1 |
| 44 | `beta6-init` — uds init sets up a project (the project the next steps use) | pass 通過 | 0 |
| 45 | `beta6-simulate-no-verdict` — uds simulate -s anti-hallucination: no simulator, exit 2, and not called "Simulation Failed" | pass 通過 | 2 |
| 46 | `beta6-simulate-pass` — uds simulate -s commit-message on a compliant message exits 0 | pass 通過 | 0 |
| 47 | `beta6-simulate-fail` — uds simulate -s commit-message on a non-compliant message exits 1 and says what is wrong | pass 通過 | 1 |
| 48 | `beta6-skills-all` — uds skills lists every installed skill, and says the optional skill that is not installed is optional rather than missing | pass 通過 | 0 |
| 49 | `beta6-update-drops-ghost-names-when-current` — uds update --apply drops the names UDS cannot vouch for even when the project is current and the plan is empty (XSPEC-456 R4 kept through XSPEC-482 R6) | pass 通過 | 0 |
| 50 | `beta6-update-drops-ghost-names` — uds update --apply removes skill and command names UDS cannot vouch for from the manifest, and keeps its backup in the one .uds-backups folder (a standard file is removed first so the plan has an action and a backup is made: a project uds init just made is current, XSPEC-482 R6) | pass 通過 | 0 |
| 51 | `beta6-run-trailing-comment` — uds run test shows and runs the command without the trailing "# comment" of uds.project.yaml | pass 通過 | 0 |
| 52 | `beta6-run-dry-run` — uds run test --dry-run prints the command without the comment | pass 通過 | 0 |
| 53 | `beta6-spec-list-sdd` — uds spec list reads the status and title of an SDD spec instead of calling it a draft with an empty title | pass 通過 | 0 |
| 54 | `beta6-deps-needs-package-json` — uds deps with no package.json still exits 1 | pass 通過 | 1 |
| 55 | `beta6-deps-if-present` — uds deps --if-present exits 0 and says nothing was checked | pass 通過 | 0 |
| 56 | `commit-warning-init` — uds init sets up a project with the git pre-commit hook | pass 通過 | 0 |
| 57 | `commit-warning-hook` — A commit that changes code and no test prints the test-change warning from the git hook and still goes through | pass 通過 | 0 |
| 58 | `human-commit-warning-display` — The commit-time warning reads correctly in this shell (Git Bash on Windows: no garbled characters) | unconfirmed 待人確認（未確認） | 0 |
| 59 | `human-chinese-display` — Traditional Chinese text is readable in this console (no ???? or empty boxes) | unconfirmed 待人確認（未確認） | 0 |
| 60 | `init-default-skills-into-project` — uds init --yes installs the UDS skills into the project (.claude/skills) by default, with no word of the plugin as the way | pass 通過 | 0 |
| 61 | `init-default-skills-check` — uds check --ci finds the skill files that uds init --yes installed intact | pass 通過 | 0 |
| 62 | `init-plugin-writes-no-skill-files` — uds init --yes --skills-location marketplace writes no skill file and says the skills come from the plugin and how to move them into the project | pass 通過 | 0 |
| 63 | `init-chinese-skill-texts-no-tool-marker` — uds init --yes --locale zh-tw in a folder with no AI tool marker installs the Chinese skill texts from the package, with no locale warning | pass 通過 | 0 |
| 64 | `init-help-default-is-project` — uds init --help names the project as the default of --skills-location | pass 通過 | 0 |
| 65 | `init-locale-pack-missing-is-said` — A copy of UDS without the zh-TW skill texts installs English for --locale zh-tw and says so, names the fix, and does not blame the network | pass 通過 | 0 |
| 66 | `human-init-enter-installs-skills` — Run uds init in your own terminal and press Enter at every question: the skills end up in the project | unconfirmed 待人確認（未確認） | 0 |
| 67 | `human-init-keeps-open-work` — uds init that updates an existing uds.project.yaml keeps the open_work section exactly as it was | unconfirmed 待人確認（未確認） | 0 |
| 68 | `transient-lock-copy-retries` — uds init finishes when one file is locked for a moment (two EBUSY errors, then free): the copy is retried and the file lands intact | pass 通過 | 0 |
| 69 | `transient-lock-gives-up-in-plain-words` — uds init stops after a bounded number of tries (at most ten) when a file stays locked, rolls back, and names the file, the likely cause (antivirus) and what to do | pass 通過 | 1 |
| 70 | `permission-denied-is-not-called-a-lock` — uds init onto a file that is really read-only says permission denied and what to check; it does not call the file locked or send you to the antivirus | pass 通過 | 1 |
| 71 | `init-folder-permission-denied-macos` — uds init in a folder it cannot write into says permission denied for the folder it could not create and what to check; it does not call it locked or send you to the antivirus | pass 通過 | 1 |
| 72 | `init-folder-permission-denied-linux` — uds init in a folder it cannot write into says permission denied for the folder it could not create and what to check; it does not call it locked or send you to the antivirus | skip 略過 — step is for linux; this machine is macos | - |
| 73 | `perm77-init` — uds init sets up a Claude Code project for the uds update lock step | pass 通過 | 0 |
| 74 | `update-retries-a-locked-standard` — uds update --apply puts a missing standard back after two EBUSY errors on it (the plain copy now retries, like uds init) | pass 通過 | 0 |
| 75 | `lock-message-in-zh-tw` — uds --ui-lang zh-tw init says a file that stays locked in Traditional Chinese (which file, the likely cause, what to do) | pass 通過 | 1 |
| 76 | `tautology-init` — uds init sets up a project with the fake-test scanner in scripts/ | pass 通過 | 0 |
| 77 | `tautology-scan` — The scanner names a test whose expected value is the same call or is re-added from the same input, and leaves a hand-computed example alone | pass 通過 | 1 |
| 78 | `tautology-incomplete` — A scan that stops at its file limit says INCOMPLETE and exits 2, not a pass | pass 通過 | 2 |
| 79 | `tautology-exempt` — A test exempted with a written reason is listed and not reported; the same marker without a usable reason is still a finding | pass 通過 | 1 |
| 80 | `std-merge-danger` — The installed code-review standard asks for the merge danger (door and blast radius) and names the one-way door rule | pass 通過 | 0 |
| 81 | `audit-init` — a project set up for the audit steps | pass 通過 | 0 |
| 82 | `audit-health-only` — uds audit --health runs the health layer only and reports intact files | pass 通過 | 0 |
| 83 | `audit-format-json` — uds audit --format json prints the audit result as JSON | pass 通過 | 0 |
| 84 | `audit-quiet` — uds audit --quiet prints the one-line summary | pass 通過 | 0 |
| 85 | `audit-score` — uds audit --score prints the health score with its four dimensions | pass 通過 | 0 |
| 86 | `audit-score-self` — uds audit --score --self runs in self mode | pass 通過 | 0 |
| 87 | `audit-score-format-json` — uds audit --score --format json prints the score as JSON | pass 通過 | 0 |
| 88 | `audit-score-ci-threshold-met` — uds audit --score --ci --threshold 0 prints only the score and exits 0 | pass 通過 | 0 |
| 89 | `audit-score-ci-threshold-missed` — uds audit --score --ci --threshold 101 prints only the score and exits 1 (no score reaches it) | pass 通過 | 1 |
| 90 | `audit-score-save` — uds audit --score --save writes a score snapshot under .uds/health-scores | pass 通過 | 0 |
| 91 | `audit-score-trend` — uds audit --score --trend lists the saved snapshot with its date and score | pass 通過 | 0 |
| 92 | `audit-patterns-only` — uds audit --patterns names the standards a project's folders and files suggest | pass 通過 | 0 |
| 93 | `audit-effects-finding` — uds audit --effects --effects-config <file> exits 1 and names an implementation that reaches nothing outside the process | pass 通過 | 1 |
| 94 | `audit-effects-clean-json` — uds audit --effects --format json exits 0 with exitCode 0 in the JSON when every implementation reaches the outside | pass 通過 | 0 |
| 95 | `audit-effects-config-missing` — uds audit --effects --effects-config <missing file> exits 2 and names that file (not "clean") | pass 通過 | 2 |
| 96 | `audit-health-missing-file` — uds audit --health reports a standard file that the manifest lists and the folder lacks | pass 通過 | 0 |
| 97 | `config-set-project` — uds config set <key> <value> writes the project configuration file | pass 通過 | 0 |
| 98 | `config-get` — uds config get <key> reads the value a later process wrote | pass 通過 | 0 |
| 99 | `config-list` — uds config list prints the merged configuration as JSON | pass 通過 | 0 |
| 100 | `config-yes-shows-configuration` — uds config --yes (no action) prints the configuration without asking | pass 通過 | 0 |
| 101 | `config-set-global` — uds config set <key> <value> --global writes the user-level file, not the project file | pass 通過 | 0 |
| 102 | `config-get-reads-global` — uds config get finds the value that --global wrote in an earlier run | pass 通過 | 0 |
| 103 | `hitl-check-blocks-in-noninteractive` — uds hitl check denies an operation above the threshold when no one can answer (exit 1, not a crash with exit 0) | pass 通過 | 1 |
| 104 | `hitl-check-requires-op` — uds hitl check without --op says it is required and exits 2 (not 0) | pass 通過 | 2 |
| 105 | `hitl-config-raises-threshold` — uds config set hitl.threshold 4 --global is the setting uds hitl check reads next | pass 通過 | 0 |
| 106 | `hitl-check-approves-under-raised-threshold` — uds hitl check approves the same operation once the threshold is raised (exit 0) | pass 通過 | 0 |
| 107 | `config-init-vibe-mode` — uds config init --vibe-mode --yes applies the balanced preset to the project configuration | pass 通過 | 0 |
| 108 | `config-init-project` — a project whose skills are not installed yet (skills location none) | pass 通過 | 0 |
| 109 | `config-type-skills` — uds config --type skills --ai-tool claude-code --skills-location project --yes installs the skills into the project | pass 通過 | 0 |
| 110 | `config-experimental` — uds config -E shows the experimental methodology line of the current configuration | pass 通過 | 0 |
| 111 | `configure-init-project` — a project whose skills are not installed yet (for uds configure) | pass 通過 | 0 |
| 112 | `configure-type-skills` — uds configure --type skills --ai-tool claude-code --skills-location project --yes installs the skills into the project | pass 通過 | 0 |
| 113 | `configure-experimental` — uds configure -E shows the experimental methodology line of the current configuration | pass 通過 | 0 |
| 114 | `agent-list` — uds agent list names the five shipped agents with a description line and their expertise | pass 通過 | 0 |
| 115 | `agent-info` — uds agent info <name> shows the agent's description, expertise, tools and skills | pass 通過 | 0 |
| 116 | `agent-install-project` — uds agent install <name> --yes copies the agent into .claude/agents of the project | pass 通過 | 0 |
| 117 | `agent-install-tool` — uds agent install <name> --tool opencode --yes copies the agent to the folder that tool reads | pass 通過 | 0 |
| 118 | `agent-install-global` — uds agent install <name> --global --yes installs to the user level, not into the project | pass 通過 | 0 |
| 119 | `agent-list-installed` — uds agent list --installed counts the agents installed at project and user level for each tool | pass 通過 | 0 |
| 120 | `agent-install-no-pinned-model` — uds agent install all writes the five agents without a pinned model, so they run on the model in use | pass 通過 | 0 |
| 121 | `ai-context-init` — uds ai-context init --yes writes .ai-context.yaml with the modules found under src/ | pass 通過 | 0 |
| 122 | `ai-context-init-keeps-existing` — uds ai-context init --yes leaves an existing .ai-context.yaml alone | pass 通過 | 0 |
| 123 | `ai-context-init-force` — uds ai-context init --force --yes overwrites an existing .ai-context.yaml | pass 通過 | 0 |
| 124 | `ai-context-validate-valid` — uds ai-context validate accepts a configuration whose modules and documents exist | pass 通過 | 0 |
| 125 | `ai-context-validate-verbose` — uds ai-context validate --verbose also prints the whole configuration | pass 通過 | 0 |
| 126 | `ai-context-validate-invalid` — uds ai-context validate names what is wrong with a configuration | pass 通過 | 0 |
| 127 | `ai-context-graph` — uds ai-context graph lists the modules with their dependencies | pass 通過 | 0 |
| 128 | `ai-context-graph-mermaid` — uds ai-context graph --mermaid also prints a Mermaid diagram of the dependencies | pass 通過 | 0 |
| 129 | `release-help-manual` — uds release lists its subcommands in a project set to manual release mode (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 130 | `release-promote` — uds release promote <version> says it creates no promotion record and no tag, and lists the next steps for the person to run (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 131 | `release-promote-creates-no-tag` — After uds release promote, git tag --list in the project is still empty (the command creates no tag) | pass 通過 | 0 |
| 132 | `release-deploy-staging` — uds release deploy <env> records the deployment in deployments.yaml (config as uds generates it) (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 133 | `release-deploy-result` — uds release deploy <env> --result passed updates that deployment's recorded result (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 134 | `release-manifest-checksum` — uds release manifest --checksum <hash> writes build-manifest.json with the version, commit and checksum (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 135 | `release-verify-artifact` — uds release verify --artifact <file> checks the file against the recorded checksum and the commit, and shows the staging result (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 136 | `release-verify-wrong-artifact` — uds release verify --artifact <another file> reports the checksum mismatch and ends with exit code 1 (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 1 |
| 137 | `release-verify-missing-artifact` — uds release verify --artifact <a file that is not there> ends with exit code 2 (could not verify), not 0 (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 2 |
| 138 | `mcp-serve-answers-requests` — uds mcp serve starts, answers initialize, tools/list and the three design tools, and ends when its input ends | pass 通過 | 0 |
| 139 | `mcp-serve-root-option-is-refused` — uds mcp serve --root <path> is refused as an unknown option with exit code 1 (the option was removed) | pass 通過 | 1 |
| 140 | `list-every-counted-standard-is-shown` — The standards uds list shows add up to the Total it prints (it used to count 163 and show 81) | pass 通過 | 0 |
| 141 | `list-shows-every-category` — uds list has a heading for each of the ten categories, the five that used to be left out included | pass 通過 | 0 |
| 142 | `list-category-core` — uds list --category core lists the core standards (it used to refuse "core" as an unknown category) and nothing from the other categories | pass 通過 | 0 |
| 143 | `list-category-skill-filters` — uds list --category skill lists only the skill standards | pass 通過 | 0 |
| 144 | `list-category-unknown` — uds list --category with a name that is not a category exits 1 and names the valid ones, core included | pass 通過 | 1 |
| 145 | `lint-text-report` — uds lint names the spec with a broken depends_on and the spec that is too long, and exits 1 | pass 通過 | 1 |
| 146 | `lint-json-report` — uds lint --json prints the summary and one result per spec in the shape VibeOps reads | pass 通過 | 1 |
| 147 | `lint-no-specs-folder` — uds lint without a specs folder says nothing was scanned, in words | pass 通過 | 0 |
| 148 | `fix-standard-applies-fixer` — uds fix -s repairs a project that breaks a standard: the fixer's file appears and the standard then passes | pass 通過 | 0 |
| 149 | `fix-json-reports-fixed` — uds fix --json says "fixed" and the fixer's file is there | pass 通過 | 0 |
| 150 | `fix-needs-standard` — uds fix without --standard exits 1 and writes nothing | pass 通過 | 1 |
| 151 | `r4a-init` — uds init sets up a project (the project the simulate step uses) | pass 通過 | 0 |
| 152 | `simulate-json-pass` — uds simulate --json on a compliant commit message says success and exits 0 | pass 通過 | 0 |
| 153 | `simulate-json-fail` — uds simulate --json on a non-compliant commit message says what is wrong and exits 1 | pass 通過 | 1 |
| 154 | `report-adoption-table` — uds report turns hook telemetry into a per-standard table (executions, pass rate, average duration) and skips a damaged line | pass 通過 | 0 |
| 155 | `report-no-telemetry` — uds report with no telemetry file says there is no data instead of printing an empty table | pass 通過 | 0 |
| 156 | `deps-path-reports-drift` — uds deps --path reads another folder's package.json and names the dependency whose tested version is behind what its range resolves to | pass 通過 | 1 |
| 157 | `deps-json-output` — uds deps --json prints the measurement as JSON: examined, drifted (with locked and resolved) and clean | pass 通過 | 1 |
| 158 | `deps-concurrency-limits-lookups` — uds deps --concurrency 1 looks the dependencies up one at a time, not all at once | pass 通過 | 1 |
| 159 | `deps-default-looks-up-in-parallel` — uds deps without --concurrency looks the four dependencies up in parallel (the control for the step above) | pass 通過 | 1 |
| 160 | `spec-create-yes-confirms` — uds spec new (alias of create) --scope --output --yes writes a confirmed micro-spec with that scope into that folder | pass 通過 | 0 |
| 161 | `spec-list-status-filter` — uds spec ls --status draft --output lists only the draft micro-specs of that folder | pass 通過 | 0 |
| 162 | `spec-show-prints-spec` — uds spec show --output prints the micro-spec, and exits 1 for an id that is not there | pass 通過 | 0 |
| 163 | `spec-show-unknown-id` — uds spec show for an id that is not there exits 1 and names it | pass 通過 | 1 |
| 164 | `spec-confirm-marks-confirmed` — uds spec confirm --output turns a draft micro-spec into a confirmed one in its file | pass 通過 | 0 |
| 165 | `spec-archive-moves-to-archive` — uds spec archive --output moves the micro-spec into archive/ marked archived and records it in archive/index.json | pass 通過 | 0 |
| 166 | `spec-delete-yes-removes-file` — uds spec rm (alias of delete) --yes --output removes that micro-spec and leaves the other one | pass 通過 | 0 |
| 167 | `spec-delete-unknown-id` — uds spec delete --yes for an id that is not there exits 1 and deletes nothing | pass 通過 | 1 |
| 168 | `spec-delete-unknown-id-does-not-ask` — uds spec delete without --yes for an id that is not there says so and exits 1 without asking first | pass 通過 | 1 |
| 169 | `spec-search-finds-active-and-archived` — uds spec search --output finds the active micro-spec and the archived one by title and leaves the others out | pass 通過 | 0 |
| 170 | `spec-search-archived-only` — uds spec search --archived looks only in the archive | pass 通過 | 0 |
| 171 | `spec-split-too-few-criteria` — uds spec split --output refuses a micro-spec with fewer than two acceptance criteria and leaves it as it was | pass 通過 | 0 |
| 172 | `spec-split-unknown-id` — uds spec split --output for an id that is not there exits 1 | pass 通過 | 1 |
| 173 | `human-spec-split-in-a-terminal` — Split a micro-spec in your own terminal: choose which criteria move, and both specs end up pointing at each other | unconfirmed 待人確認（未確認） | 0 |
| 174 | `quickstart-without-terminal-shows-every-workflow` — uds quickstart with no terminal prints all four workflows with their commands (it used to end on a stack trace and exit 0) | pass 通過 | 0 |
| 175 | `spec-create-without-terminal-keeps-a-draft` — uds spec create without --yes and with no terminal leaves the spec as a draft and says how to confirm it | pass 通過 | 0 |
| 176 | `spec-delete-without-terminal-deletes-nothing` — uds spec delete without --yes and with no terminal deletes nothing, says why and exits 2 | pass 通過 | 2 |
| 177 | `spec-split-without-terminal-changes-nothing` — uds spec split with three criteria and no terminal changes nothing, says why and exits 2 | pass 通過 | 2 |
| 178 | `human-quickstart-pick-a-workflow` — Run uds quickstart in your own terminal and pick one workflow with the arrow keys: only that workflow is printed | unconfirmed 待人確認（未確認） | 0 |
| 179 | `human-spec-create-and-delete-prompts` — In your own terminal uds spec create asks what to do with the new spec, and uds spec delete asks before it deletes | unconfirmed 待人確認（未確認） | 0 |
| 180 | `open-work-next-action-root` — uds open-work next-action --root looks a named path up under that folder | pass 通過 | 0 |
| 181 | `open-work-next-action-without-root` — uds open-work next-action without --root looks that same path up under the current folder and does not find it (the control for the step above) | pass 通過 | 0 |
| 182 | `open-work-next-action-id-pattern` — uds open-work next-action --id-pattern lets a team's own ticket format count as a named next action | pass 通過 | 0 |
| 183 | `open-work-next-action-id-unrecognised` — uds open-work next-action without --id-pattern does not know that ticket format and exits 1 (the control for the step above) | pass 通過 | 1 |
| 184 | `open-work-next-action-command-word` — uds open-work next-action --command-word kubectl reads "kubectl rollout restart" as a command | pass 通過 | 0 |
| 185 | `open-work-next-action-command-unrecognised` — uds open-work next-action without --command-word does not know kubectl and exits 1 (the control for the step above) | pass 通過 | 1 |
| 186 | `open-work-next-action-stale-after` — uds open-work next-action --stale-after 2 marks a reply asked four days ago as STALE, where the default of seven days does not | pass 通過 | 0 |
| 187 | `open-work-next-action-default-not-stale` — uds open-work next-action with the default threshold does not call a four-day-old reply STALE (the control for the step above) | pass 通過 | 0 |
| 188 | `open-work-revision-before-after-violation` — uds open-work revision --before --after exits 1 when the acceptance section changed and no new revision record was added | pass 通過 | 1 |
| 189 | `open-work-revision-before-after-recorded` — uds open-work revision --before --after exits 0 when the same change comes with a new, complete revision record | pass 通過 | 0 |
| 190 | `open-work-revision-file-base` — uds open-work revision --file --base compares the file with its committed version | pass 通過 | 1 |
| 191 | `open-work-separation-default-words` — uds open-work separation exits 1 for a carrier that holds both a Goal section and a Next action section | pass 通過 | 1 |
| 192 | `open-work-separation-declared-word` — uds open-work separation --next-action-word Todo counts a "Todo" section as the progress section | pass 通過 | 1 |
| 193 | `open-work-separation-word-not-declared` — uds open-work separation without the word does not know "Todo" and exits 0 (the control for the step above) | pass 通過 | 0 |
| 194 | `open-work-waiting-id-pattern` — uds open-work waiting --id-pattern lets a not-yet-asked item name its draft by the team's own ticket format | pass 通過 | 0 |
| 195 | `open-work-waiting-id-unrecognised` — uds open-work waiting without --id-pattern finds no draft in that ticket format and exits 1 (the control for the step above) | pass 通過 | 1 |
| 196 | `open-work-waiting-command-word` — uds open-work waiting --command-word kubectl lets a not-yet-asked item name its action as a kubectl command | pass 通過 | 0 |
| 197 | `open-work-waiting-command-unrecognised` — uds open-work waiting without --command-word does not know kubectl and exits 1 (the control for the step above) | pass 通過 | 1 |
| 198 | `open-work-observations-stale-after` — uds open-work observations --stale-after 3 marks an observation made six days ago as stale and not confirmed | pass 通過 | 0 |
| 199 | `open-work-observations-default-threshold` — uds open-work observations with the default threshold keeps a six-day-old observation confirmed (the control for the step above) | pass 通過 | 0 |
| 200 | `r4b-init-standard-choices` — uds init --workflow --merge-strategy --output-lang --test-levels records the choices in the manifest and installs the matching option files, not the defaults | pass 通過 | 0 |
| 201 | `r4b-init-extensions` — uds init --lang --framework installs the language and framework extension files, and --no-agents-md writes no AGENTS.md | pass 通過 | 0 |
| 202 | `r4b-init-claude-local-index-agents` — uds init --claude-target local writes the Claude Code block to CLAUDE.local.md and not CLAUDE.md; --content-mode index and --agents-md are honoured | pass 通過 | 0 |
| 203 | `r4b-init-layered-with-hooks` — uds init --content-layout layered writes a CLAUDE.md in the matching sub-folder, and --with-hooks installs the enforcement hook scripts and wires them into .claude/settings.json | pass 通過 | 0 |
| 204 | `r4b-self-adoption-init-refused` — uds init in a folder that is the UDS source repository is refused: exit 1, says to use --force, and writes nothing | pass 通過 | 1 |
| 205 | `r4b-self-adoption-init-force` — uds init --force bypasses the self-adoption guard, warns, and installs | pass 通過 | 0 |
| 206 | `r4b-self-adoption-check-refused` — uds check in a folder that is the UDS source repository is refused: exit 1 and says to use --force | pass 通過 | 1 |
| 207 | `r4b-self-adoption-check-force` — uds check --force bypasses the self-adoption guard, warns, and runs the integrity check | pass 通過 | 0 |
| 208 | `r4b-compile-init` — uds init --with-hooks sets up a project with the hook scripts (uds compile compiles only a standard whose hook script is in the project, XSPEC-482 R4c) | pass 通過 | 0 |
| 209 | `r4b-compile-dry-run` — uds compile --dry-run prints the hook configuration it would write and writes nothing (init --with-hooks wrote a settings.json; it is removed first so "writes nothing" can be read back) | pass 通過 | 0 |
| 210 | `r4b-compile-target` — uds compile --target claude-code writes the hooks into .claude/settings.json and keeps the settings that were already there | pass 通過 | 0 |
| 211 | `r4b-compile-unknown-target` — uds compile --target with a platform it does not know exits 1 and names the supported one | pass 通過 | 1 |
| 212 | `r4b-check-standard-fails` — uds check --standard <id> validates the project against that standard's physical spec and fails, naming what is missing | pass 通過 | 1 |
| 213 | `r4b-check-standard-json-passes` — uds check --standard <id> --json prints the verdict as JSON and exits 0 when the project matches | pass 通過 | 0 |
| 214 | `r4b-check-i18n-reports-violation` — uds check --i18n reports a canonical skill whose description is not English and exits 1 | pass 通過 | 1 |
| 215 | `r4b-check-i18n-json` — uds check --i18n --json prints the findings and their counts as JSON, and exits 1 on an error | pass 通過 | 1 |
| 216 | `r4b-check-i18n-clean` — uds check --i18n finds no violation once the description is English, and exits 0 | pass 通過 | 0 |
| 217 | `r4b-check-drift-init` — uds init sets up a project whose standards the next steps change | pass 通過 | 0 |
| 218 | `r4b-check-migrate` — uds check --migrate rebuilds the file hashes of a manifest that has none (an old manifest) | pass 通過 | 0 |
| 219 | `r4b-check-summary` — uds check --summary prints the compact status and counts the standard file that was edited | pass 通過 | 0 |
| 220 | `r4b-check-diff` — uds check --diff shows the difference between the edited standard file and the original | pass 通過 | 0 |
| 221 | `r4b-check-no-interactive` — uds check --no-interactive lists the edited file and the ways to restore it, without asking | pass 通過 | 0 |
| 222 | `r4b-check-restore-missing` — uds check --restore-missing puts back a deleted standard file and leaves the edited one as it is | pass 通過 | 0 |
| 223 | `r4b-check-restore` — uds check --restore puts the edited standard file back to the original | pass 通過 | 0 |
| 224 | `r4b-check-shipped-standard-macos` — uds check --standard commit-message --json runs the physical spec of a shipped standard found through the manifest, and passes once the config file it asks for exists | pass 通過 | 0 |
| 225 | `r4b-check-shipped-standard-linux` — uds check --standard commit-message --json runs the physical spec of a shipped standard found through the manifest, and passes once the config file it asks for exists | skip 略過 — step is for linux; this machine is macos | - |
| 226 | `r4b-check-standard-without-spec` — uds check --standard names a shipped standard that has no physical spec and says validation was skipped | pass 通過 | 0 |
| 227 | `r4b-uninstall-partial-init` — uds init sets up a project that also holds the adopter's own files (README.md, text in CLAUDE.md, a skill of their own) | pass 通過 | 0 |
| 228 | `r4b-uninstall-dry-run` — uds uninstall --dry-run lists what it would remove and changes nothing | pass 通過 | 0 |
| 229 | `r4b-uninstall-skills-only` — uds uninstall --skills-only --yes removes the UDS skills, keeps the skill the adopter wrote and the UDS skill file they edited, and leaves the standards and the integration files | pass 通過 | 0 |
| 230 | `r4b-uninstall-integrations-only` — uds uninstall --integrations-only --yes removes the UDS block from CLAUDE.md and keeps the text around it, deletes the AGENTS.md UDS generated, and leaves the standards | pass 通過 | 0 |
| 231 | `r4b-uninstall-standards-only` — uds uninstall --standards-only --yes removes what UDS wrote into .standards/ and leaves the adopter's own files, the file they added there, and their skill | pass 通過 | 0 |
| 232 | `r4b-uninstall-all-init` — uds init --with-hooks sets up a project whose .claude/settings.json already holds a hook of the adopter's own | pass 通過 | 0 |
| 233 | `r4b-uninstall-yes-everything` — uds uninstall --yes removes everything UDS installed (standards, skills, hooks and their scripts, integration files) and keeps the adopter's own files, skill, hook and the notes file they put in .standards/ | pass 通過 | 0 |
| 234 | `r4b-uninstall-user-level-init` — uds init --skills-location user puts the skills in the user's home folder, not in the project | pass 通過 | 0 |
| 235 | `r4b-uninstall-user-level-present` — Control: the user-level skills are in the home folder before the uninstall | pass 通過 | 0 |
| 236 | `r4b-uninstall-user-level-skipped` — uds uninstall --skills-only --dry-run says the user-level skills are skipped without --all, and removes nothing | pass 通過 | 0 |
| 237 | `r4b-uninstall-all-flag` — uds uninstall --all --yes also removes the skills installed in the user's home folder | pass 通過 | 0 |
| 238 | `r4b-uninstall-user-level-gone` — The user-level skills are gone from the home folder after uds uninstall --all | pass 通過 | 0 |
| 239 | `r4b-update-init` — uds init sets up a Claude Code project (CLAUDE.md, AGENTS.md, skills) for the uds update steps | pass 通過 | 0 |
| 240 | `r4b-update-standards-only` — uds update --standards-only brings the standards up to the installed version and leaves the integration files alone | pass 通過 | 0 |
| 241 | `r4b-update-regenerates-integration` — Without --standards-only the same update also regenerates the UDS block in CLAUDE.md and keeps the text around it | pass 通過 | 0 |
| 242 | `r4b-update-integrations-only` — uds update --integrations-only regenerates the UDS block in CLAUDE.md and does not touch the standards | pass 通過 | 0 |
| 243 | `r4b-update-keeps-edited-standard` — A plain uds update on a project that is already up to date leaves an edited standard file as it is | pass 通過 | 0 |
| 244 | `r4b-update-force` — uds update --force overwrites the edited standard file with the shipped one, ignoring the hash comparison | pass 通過 | 0 |
| 245 | `r4b-update-sync-refs` — uds update --sync-refs rewrites the standards list in CLAUDE.md after a standard left the manifest | pass 通過 | 0 |
| 246 | `r4b-update-debug` — uds update --debug prints how it decided which skills and commands are missing or outdated | pass 通過 | 0 |
| 247 | `r4b-update-keeps-retired-standard` — uds update lists a standard file UDS wrote and no longer ships, and keeps it unless --prune is given | pass 通過 | 0 |
| 248 | `r4b-update-prune` — uds update --prune deletes the standard file UDS wrote and no longer ships | pass 通過 | 0 |
| 249 | `r4b-update-locale` — uds update --skills --locale zh-tw reinstalls the skills in Traditional Chinese and records the locale | pass 通過 | 0 |
| 250 | `r4b-update-add-turn-completion` — uds update --apply --add-standard turn-completion-integrity installs the standard that declares the Codex hook (a hook is wired only for an installed standard) | pass 通過 | 0 |
| 251 | `r4b-update-with-hooks-ai-tool` — uds update --with-hooks --ai-tool codex installs the hook for Codex only, not for the tool the project already uses | pass 通過 | 0 |
| 252 | `r4b-update-with-hooks` — uds update --with-hooks installs the hooks that are missing for the detected tool and leaves the one that is already there | pass 通過 | 0 |
| 253 | `r4b-update-claude-target-local` — uds update --claude-target local moves the UDS block from CLAUDE.md to CLAUDE.local.md and keeps the text around it | pass 通過 | 0 |
| 254 | `r4b-update-commands-init` — uds init in a Cursor project installs the slash commands next to the skills | pass 通過 | 0 |
| 255 | `r4b-update-commands` — uds update --commands puts back a deleted slash command and an edited one | pass 通過 | 0 |
| 256 | `r4b-update-beta-init` — uds init sets up a project for the uds update --beta steps | pass 通過 | 0 |
| 257 | `r4b-update-beta-ignored` — Control: without --beta, uds update ignores a newer beta on npm (the registry here says latest 6.0.0, beta 99.0.0-beta.1) | pass 通過 | 0 |
| 258 | `r4b-update-beta` — uds update --beta reports the newer beta that npm has | pass 通過 | 0 |
| 259 | `xspec475-tc-init` — uds init --output-lang traditional-chinese sets up a project for the commit-message steps of XSPEC-475 | pass 通過 | 0 |
| 260 | `xspec475-tc-option-english-types` — The installed traditional-chinese commit option lists English types with Chinese examples, not Chinese types | pass 通過 | 0 |
| 261 | `xspec475-tc-simulate-pass` — uds simulate -s commit-message passes an English type with a Chinese subject and a Chinese scope under the traditional-chinese option | pass 通過 | 0 |
| 262 | `xspec475-tc-simulate-chinese-type` — uds simulate -s commit-message fails a Chinese type under the traditional-chinese option and says the type must be English | pass 通過 | 1 |
| 263 | `xspec475-tc-simulate-scope-uppercase` — uds simulate -s commit-message still fails an uppercase scope under the traditional-chinese option | pass 通過 | 1 |
| 264 | `xspec475-simulate-option-file-chinese-type` — uds simulate -s commit-message accepts a Chinese type that an installed option file allows, with the option file's own example | pass 通過 | 0 |
| 265 | `xspec475-backups-init` — uds init sets up a Claude Code project for the backup steps of XSPEC-475 | pass 通過 | 0 |
| 266 | `xspec475-backups-legacy-kept` — uds update --apply leaves the four .uds-backup-* folders of an older UDS in place and lists them | pass 通過 | 0 |
| 267 | `xspec475-backups-removed-are-named` — uds update --apply names each backup the limit of five removes from .uds-backups/ (five already there, one made by the step before, one new: the two oldest go) | pass 通過 | 0 |
| 268 | `xspec475-waiting-field-not-found` — uds open-work waiting says no column was found, lists the headers it saw and how to declare a word | pass 通過 | 1 |
| 269 | `xspec475-waiting-declared-words` — uds open-work waiting --asked-at-word --waiting-for-word reads the project's own column names | pass 通過 | 0 |
| 270 | `xspec475-next-action-declared-words` — uds open-work next-action --asked-at-word --waiting-for-word counts the row as waiting-on-reply | pass 通過 | 0 |
| 271 | `xspec475-waiting-declared-in-project-yaml` — uds open-work waiting reads open_work.asked_at_words and waiting_for_words from uds.project.yaml | pass 通過 | 0 |
| 272 | `xspec475-release-manifest-mode` — uds release manifest runs in a project whose UDS manifest records release_mode manual and that has no release-config.yaml (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 273 | `xspec475-release-verify-manifest-mode` — uds release verify runs in manual mode taken from the manifest and verifies the artifact (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 0 |
| 274 | `xspec475-release-verify-says-why` — uds release verify refuses with exit 2 and says release-config.yaml is missing and the manifest records ci-cd (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b) | pass 通過 | 2 |
| 275 | `xspec475-spec-list-chinese-status` — uds spec list reads a status written as \| 狀態 \| Approved \| or 狀態: Draft | pass 通過 | 0 |
| 276 | `xspec475-next-action-slash-command` — uds open-work next-action counts /work as a command, not as a missing path | pass 通過 | 0 |
| 277 | `xspec475-run-warns-dropped-comment` — uds run --dry-run warns that YAML cut an unquoted command short inside a quote at a space and #, and does not print the dropped text | pass 通過 | 0 |
| 278 | `xspec475-run-comment-not-warned` — uds run --dry-run does not warn about a genuine trailing comment after a complete command, and the comment does not appear in the output | pass 通過 | 0 |
| 279 | `xspec475-uninstall-init` — uds init sets up a project whose .claude/ holds only what UDS wrote, for the uninstall step of XSPEC-475 | pass 通過 | 0 |
| 280 | `xspec475-uninstall-removes-empty-claude-dir` — uds uninstall leaves no empty .claude/ folder | pass 通過 | 0 |
| 281 | `xspec475-apply-records-init` — uds init in a Claude Code and Cursor project installs skills and slash commands, for the apply-records step of XSPEC-475 | pass 通過 | 0 |
| 282 | `xspec475-apply-records-skills-and-commands` — One uds update --apply leaves the manifest at the shipped skills and commands version with every name, and uds check no longer reports them as out of date | pass 通過 | 0 |
| 283 | `xspec475-stale-option-init` — uds init --output-lang traditional-chinese sets up a project for the stale-option steps of XSPEC-475 | pass 通過 | 0 |
| 284 | `xspec475-stale-option-judged-by-current-rules` — uds simulate with an installed option file older than the CLI's judges by the current rules and says to run uds update --apply | pass 通過 | 0 |
| 285 | `xspec475-spec-list-same-line-fields` — uds spec list reads a status written on the same line as another field, with a full-width or half-width bar | pass 通過 | 0 |
| 286 | `xspec475-recommended-init` — uds init sets up a project that lacks the recommended core standards, for the steps of XSPEC-475 R9 | pass 通過 | 0 |
| 287 | `xspec475-recommended-in-plan` — uds update --plan lists the recommended core standards one by one with their install commands | pass 通過 | 0 |
| 288 | `xspec475-recommended-in-check` — uds check names the recommended core standards that are not installed | pass 通過 | 0 |
| 289 | `xspec475-recommended-in-friction` — uds audit --friction has one LOW finding naming the recommended core standards with their install commands | pass 通過 | 0 |
| 290 | `xspec475-secret-management-points-at-psg` — The installed secret-management-standards is 1.1.0 and REQ-003 points at PSG-1 to PSG-3 of pipeline-security-gates | pass 通過 | 0 |
| 291 | `xspec482-relmode-init` — uds init sets up a project for the release-mode steps of XSPEC-482 | pass 通過 | 0 |
| 292 | `xspec482-config-release-manual` — uds config --type release_mode: choosing Manual succeeds and writes release-config.yaml | pass 通過 | 0 |
| 293 | `xspec482-init-interactive-manual` — Interactive uds init choosing Manual installs and writes release-config.yaml (a typed-answer driver stands in for the person) | pass 通過 | 0 |
| 294 | `xspec482-apply-init` — uds init sets up a project for the update --apply failure steps | pass 通過 | 0 |
| 295 | `xspec482-apply-standard-fails` — uds update --apply exits 1 and lists the file when a standard cannot be written | pass 通過 | 1 |
| 296 | `xspec482-apply-again-completes` — Running uds update --apply again, with nothing failing, puts the file back | pass 通過 | 0 |
| 297 | `xspec482-apply-skill-fails` — A skills batch that fails names the skill folder and the cause, not "Unknown error" | pass 通過 | 1 |
| 298 | `xspec482-hook-init` — uds init sets up a git project with the pre-commit hook for the hook steps of XSPEC-482 | pass 通過 | 0 |
| 299 | `xspec482-hook-blocks-edited-standard` — The pre-commit hook refuses a commit that edits an installed standard, says why, and git records nothing | pass 通過 | 0 |
| 300 | `xspec482-oldhook-init` — uds init sets up a git project, then the hook of UDS 6.11.0 is put in place | pass 通過 | 0 |
| 301 | `xspec482-oldhook-plan` — uds update --plan lists the swap of the always-pass hook and writes nothing | pass 通過 | 0 |
| 302 | `xspec482-oldhook-apply` — uds update --apply swaps the always-pass hook for the current one | pass 通過 | 0 |
| 303 | `xspec482-oldhook-edited-kept` — An edited old hook is left alone and the always-pass line is named | pass 通過 | 0 |
| 304 | `xspec482-uninstall-init` — uds init sets up a project that uses Gemini CLI and OpenCode commands, with the 6.11.0 hook | pass 通過 | 0 |
| 305 | `xspec482-uninstall-leaves-nothing` — uds uninstall removes the command folders and the empty tool folders above them, and the always-pass hook of an older UDS | pass 通過 | 0 |
| 306 | `xspec482-compile-init` — uds init --with-hooks sets up a project with hook scripts for the compile steps | pass 通過 | 0 |
| 307 | `xspec482-compile-keeps-user-hook` — uds compile keeps the user's own Edit hook and writes string matchers | pass 通過 | 0 |
| 308 | `xspec482-compile-no-scripts-init` — uds init without --with-hooks sets up a project that has no hook scripts | pass 通過 | 0 |
| 309 | `xspec482-compile-skips-missing-scripts` — uds compile writes no entry for a hook script that is not in the project, and says which were skipped | pass 通過 | 0 |
| 310 | `xspec482-fresh-init` — uds init sets up a project with Claude Code, Cursor, Gemini CLI and OpenCode for the preview steps | pass 通過 | 0 |
| 311 | `xspec482-fresh-plan-no-changes` — A project uds init just made previews as "No changes needed" (no block to migrate) | pass 通過 | 0 |
| 312 | `xspec482-fresh-plan-skills` — update --plan --skills calls the installation unchanged | pass 通過 | 0 |
| 313 | `xspec482-fresh-plan-commands` — update --plan --commands calls the installations unchanged, as the other two previews do | pass 通過 | 0 |
| 314 | `xspec482-rollback-init` — uds init sets up a project for the rollback steps | pass 通過 | 0 |
| 315 | `xspec482-rollback-newer-backup` — uds update --apply makes a backup next to the one an older UDS left | pass 通過 | 0 |
| 316 | `xspec482-rollback-names-older-backup` — uds update --rollback says the older backup cannot be joined to the series, lists it and names --from | pass 通過 | 0 |
| 317 | `xspec482-rollback-from-older-backup` — uds update --rollback --from restores the backup an older UDS made | pass 通過 | 0 |
| 318 | `xspec482-json-init` — uds init sets up a project for the check --json steps | pass 通過 | 0 |
| 319 | `xspec482-json-compliant` — uds check --json prints a JSON document that says the project is compliant | pass 通過 | 0 |
| 320 | `xspec482-json-edited` — uds check --json names the edited standard and says the project is not compliant | pass 通過 | 0 |
| 321 | `xspec482-types-init` — uds init --with-hooks sets up the commit hook for the commit-type steps | pass 通過 | 0 |
| 322 | `xspec482-types-hook-accepts-security` — The commit hook accepts security(auth): ... as uds simulate does | pass 通過 | 0 |
| 323 | `xspec482-types-simulate-accepts-security` — uds simulate -s commit-message accepts security(auth): ... (the other half of the pair) | pass 通過 | 0 |
| 324 | `xspec482-outputlang-rejects` — uds init --output-lang with a value no option file exists for exits 1, lists the values and installs nothing | pass 通過 | 1 |
| 325 | `xspec482-zhcn-bilingual` — A Simplified Chinese project with bilingual commits gets "English + 简体中文" and Simplified sentences | pass 通過 | 0 |
| 326 | `xspec482-release-head-wording` — uds release verify says it compared the current HEAD | pass 通過 | 1 |
| 327 | `xspec482-release-english` — uds release promote prints English under --ui-lang en | pass 通過 | 0 |
| 328 | `xspec482-release-zh-cn` — uds release promote prints Simplified Chinese under --ui-lang zh-cn | pass 通過 | 0 |
| 329 | `xspec482-mcp-ping-and-tool-error` — The MCP server answers ping and reports a failed tool as an isError result | pass 通過 | 0 |
| 330 | `xspec482-noupdatecheck-init` — uds init sets up a project for the update-check steps | pass 通過 | 0 |
| 331 | `xspec482-noupdatecheck-asks-nothing` — uds check with UDS_NO_UPDATE_CHECK=1 makes no request to the npm registry | pass 通過 | 0 |
| 332 | `xspec482-noupdatecheck-control` — Without UDS_NO_UPDATE_CHECK the same check does ask the registry (control: the request log works) | pass 通過 | 0 |
| 333 | `xspec482-auditask-init` — uds init sets up a project for the audit --report step | pass 通過 | 0 |
| 334 | `xspec482-human-audit-report-asks` — uds audit --report shows the whole report and asks before sending (answer n: nothing is sent) | unconfirmed 待人確認（未確認） | 0 |
| 335 | `xspec483-both-init` — uds init --format both installs the human and the AI copy of every standard (XSPEC-483) | pass 通過 | 0 |
| 336 | `std-md-carries-no-handwritten-date` — The human (.md) copy of an installed standard has its version line and no hand-typed Last Updated line (dev-platform decision 972) | pass 通過 | 0 |
| 337 | `xspec483-both-plan-no-changes` — A project uds init --format both just made previews as "No changes needed", with no deletion of the AI copies (XSPEC-483 R1, R2) | pass 通過 | 0 |
| 338 | `xspec483-both-plan-restores-missing-copies` — update --plan on a --format both project plans to create a missing AI copy and a missing human copy, and deletes nothing (XSPEC-483 R1) | pass 通過 | 0 |
| 339 | `xspec483-both-apply-keeps-both-copies` — update --apply on a --format both project writes the missing copies back and keeps every .md and .ai.yaml (XSPEC-483 R3) | pass 通過 | 0 |
| 340 | `xspec483-both-plan-clean-after-apply` — After that apply the --format both project previews as "No changes needed" again (XSPEC-483 R2) | pass 通過 | 0 |
| 341 | `xspec483-both-plan-follows-format-change` — Only a real change of format removes files: with the manifest saying ai, the plan lists the .md copies for deletion and keeps the .ai.yaml copies (XSPEC-483 R1) | pass 通過 | 0 |
| 342 | `xspec486-yes-user-level-leaves-antigravity-out` — uds init --yes --skills-location user in an Antigravity project says Antigravity has no user-level skills folder, installs nothing for it and exits 0 (XSPEC-486 R2) | pass 通過 | 0 |
| 343 | `xspec486-config-antigravity-user-level-says-so` — uds config --type skills --ai-tool antigravity --skills-location user names the missing user-level folder and installs nothing (XSPEC-486 R2) | pass 通過 | 0 |
| 344 | `xspec486-config-antigravity-project-level-installs` — uds config --type skills --ai-tool antigravity --skills-location project installs the skills into .agents/skills (XSPEC-486 R1) | pass 通過 | 0 |
| 345 | `xspec486-rel-init` — uds init --yes in a Claude Code + Gemini CLI project (the project the next step uses) | pass 通過 | 0 |
| 346 | `xspec486-plan-names-files-with-slash` — update --plan names a deleted skill folder and a deleted command file with / between the parts, as it does the standards (XSPEC-486 R4; this is the step that fails on Windows without the fix) | pass 通過 | 0 |
| 347 | `hook-exit-codes-init` — uds init --with-hooks installs the dangerous-command and structured-logging hook scripts for the hook exit-code steps | pass 通過 | 0 |
| 348 | `hook-dangerous-cmd-blocks-with-exit-2` — The installed dangerous-command hook exits 2 on rm -rf /, exits 0 on rm -rf /tmp/x, and ignores a dangerous string in the description field | pass 通過 | 0 |
| 349 | `hook-logging-standard-exit-2` — The installed structured-logging hook exits 2 with its suggestion on stderr when the written content has console.log, and 0 when it has none | pass 通過 | 0 |
| 350 | `commit-msg-hook-forms-init` — uds init --with-hooks installs the commit-message hook script for the message-form steps | pass 通過 | 0 |
| 351 | `commit-msg-hook-checks-combined-flags` — The installed commit-message hook exits 2 on git commit -am wip and on --message=wip, and exits 0 on a message with a semicolon inside quotes and on -F | pass 通過 | 0 |
| 352 | `update-both-scopes-init` — uds init in a Cursor project installs the skills and the slash commands for the --skills --commands steps | pass 通過 | 0 |
| 353 | `update-both-scopes-apply` — uds update --apply --yes --skills --commands --offline updates the Skills and the commands (both recorded versions move off 6.11.0, a deleted skill file and a deleted command come back) | pass 通過 | 0 |
| 354 | `update-both-scopes-apply-swapped` — The same with the flags in the other order, --commands --skills | pass 通過 | 0 |
| 355 | `update-both-scopes-no-apply` — uds update --skills --commands --offline (no --apply) updates the Skills and the commands too | pass 通過 | 0 |
| 356 | `std-hook-entry-test-rule` — The installed mock-boundary standard requires a blocking hook to be tested through the host's own entry and carries the per-host block signals | pass 通過 | 0 |
| 357 | `skills-prune-init` — uds init in a Cursor project installs the skills the prune and link steps read back | pass 通過 | 0 |
| 358 | `skills-prune-update-drops-record` — uds update --apply --yes --skills deletes a skill file the package no longer ships and drops its skillHashes record | pass 通過 | 0 |
| 359 | `skills-prune-check-reports-no-missing` — uds check after that update reports no missing skill file and does not name the deleted one | pass 通過 | 0 |
| 360 | `dev-workflow-guide-links-resolve` — The installed dev-workflow-guide skill links its sibling file relatively and the repository documents by their GitHub address | pass 通過 | 0 |
| 361 | `skills-installed-links-rewritten` — An installed skill points at repository documents by their GitHub address and at its sibling skills relatively | pass 通過 | 0 |
| 362 | `commands-installed-links-rewritten` — An installed slash command points at repository documents by their GitHub address and at the other commands relatively | pass 通過 | 0 |
| 363 | `commands-gemini-links-init` — uds init in a project with GEMINI.md installs the Gemini CLI commands the next step reads back | pass 通過 | 0 |
| 364 | `commands-gemini-links-rewritten` — An installed Gemini CLI command (TOML) has GitHub addresses for repository documents and for the other commands, and keeps its TOML shape | pass 通過 | 0 |
| 365 | `ghost-standard-init` — uds init --agents-md in a Cursor project writes AGENTS.md and a manifest whose standards all resolve | pass 通過 | 0 |
| 366 | `ghost-standard-control-ticks-synced` — Control: with every manifest entry resolvable, uds check ticks the AGENTS.md sync line | pass 通過 | 0 |
| 367 | `ghost-standard-named-not-ticked` — With a manifest entry no installed standard matches, uds check names it under a warning mark instead of ticking AGENTS.md synced | pass 通過 | 0 |
| 368 | `hook-scripts-update-init` — uds init --with-hooks installs the hook scripts the update steps then replace, roll back and keep | pass 通過 | 0 |
| 369 | `hook-scripts-update-apply-replaces` — uds update --apply --yes replaces the unmodified 6.14.0 dangerous-command script, says where the backup is, and the project's script now blocks | pass 通過 | 0 |
| 370 | `hook-scripts-update-backup-holds-original` — The backup that step took holds the original script byte for byte, and the replaced script exits 2 on rm -rf / | pass 通過 | 0 |
| 371 | `hook-scripts-update-rollback-restores` — uds update --rollback puts the original script back | pass 通過 | 0 |
| 372 | `hook-scripts-update-keeps-edited` — uds update --apply --yes keeps a script the adopter edited, names it, and does not touch it | pass 通過 | 0 |
| 373 | `hook-scripts-update-plain-replaces` — Plain uds update (no flags) replaces the unmodified old script too | pass 通過 | 0 |
| 374 | `hook-scripts-update-force-backs-up-edit` — uds update --with-hooks --force copies the edited script to .uds-backups/ before it overwrites it, and prints where | pass 通過 | 0 |
| 375 | `retired-standard-init` — A project that still holds the open-work-tracking standard (an older UDS installed it): set it up | pass 通過 | 0 |
| 376 | `retired-standard-apply-removes-it` — uds update --apply removes the open-work-tracking file, does not install the optional open-work skill, and leaves no name of the standard in the manifest or CLAUDE.md | pass 通過 | 0 |
| 377 | `retired-standard-check-clean` — uds check then has nothing to warn about: no entry that matches no installed standard | pass 通過 | 0 |
| 378 | `retired-standard-rollback-restores-it` — uds update --rollback brings the open-work-tracking file and its manifest entry back | pass 通過 | 0 |
| 379 | `init-shared-cause-printed-once-macos` — uds init in a folder it cannot write into prints the folder error once with the number of files it hit and the first three names, not once per file | pass 通過 | 1 |
| 380 | `init-shared-cause-printed-once-linux` — uds init in a folder it cannot write into prints the folder error once with the number of files it hit and the first three names, not once per file | skip 略過 — step is for linux; this machine is macos | - |
| 381 | `check-ci-refs-init` — uds init sets up a project whose CLAUDE.md points at the standards it installed (the project the next two steps use) | pass 通過 | 0 |
| 382 | `check-ci-refs-clean` — uds check --ci exits 0 while every file CLAUDE.md points at is on disk | pass 通過 | 0 |
| 383 | `check-ci-refs-broken` — uds check --ci exits 1 when CLAUDE.md points at a standard file that is not on disk, and names the path | pass 通過 | 1 |
| 384 | `check-ci-commands-init` — uds init installs the slash commands for the OpenCode agent (an opencode.json makes it appear) and records a hash for each (the project the next two steps use) | pass 通過 | 0 |
| 385 | `check-ci-commands-clean` — uds check --ci exits 0 while every installed command file is covered by a hash | pass 通過 | 0 |
| 386 | `check-ci-commands-untracked` — uds check --ci exits 1 when an installed command file is covered by no hash, and names the file | pass 通過 | 1 |
| 387 | `init-format-both-lists-options-under-options` — uds init --format both lists every option copy under .standards/options/ in CLAUDE.md, and uds check --ci then exits 0 | pass 通過 | 0 |
| 388 | `format-both-check-ci-exits-0` — uds check --ci exits 0 on a --format both project: every path CLAUDE.md lists is on disk | pass 通過 | 0 |
| 389 | `issue297-init` — uds init sets up a Claude Code project for the unclosed-marker steps | pass 通過 | 0 |
| 390 | `issue297-unclosed-refused` — uds update --apply refuses a CLAUDE.md whose UDS block has START but no END: exit 1, no second block, the unclosed line is named | pass 通過 | 1 |
| 391 | `optional-skills-init` — uds init installs the ordinary skills and leaves the optional open-work skill out (the project the next steps use) | pass 通過 | 0 |
| 392 | `optional-skills-plan-names-it` — uds update --plan does not plan the optional skill, and says it is optional and how to add it | pass 通過 | 0 |
| 393 | `optional-skills-add-skill` — uds update --add-skill open-work installs the skill into the project's tool folder now and records the choice in the manifest | pass 通過 | 0 |
| 394 | `optional-skills-add-survives-apply` — uds update --apply --yes --skills keeps the skill that was added | pass 通過 | 0 |
| 395 | `optional-skills-remove-skill` — uds update --remove-skill commit deletes that skill from the project's tool folder and records it as excluded; the other skills stay | pass 通過 | 0 |
| 396 | `optional-skills-remove-stays-removed` — uds update --apply --yes --skills does not bring the removed skill back, and --plan does not plan it | pass 通過 | 0 |
| 397 | `optional-skills-unknown-name` — uds update --add-skill with a name UDS does not ship exits 1 and lists the names that work | pass 通過 | 1 |
| 398 | `issue302-init` — uds init sets up a project (the project the next two steps use) | pass 通過 | 0 |
| 399 | `issue302-audit-retired` — uds audit on a project whose manifest still lists the retired open-work-tracking says it is no longer shipped, not that it is missing | pass 通過 | 0 |
| 400 | `issue302-check-zh-headings` — uds check in Traditional Chinese prints its headings in Chinese and calls the product Development standards | pass 通過 | 0 |
| 401 | `beta2-6161-init` — uds init sets up a project (the project the next steps use) | pass 通過 | 0 |
| 402 | `beta2-6161-retired-check` — uds check on a project whose manifest still lists the retired open-work-tracking calls it retired, names uds update --apply, and does not count it as a missing standard | pass 通過 | 0 |
| 403 | `beta2-6161-retired-removed` — the command uds check named, uds update --apply, removes the retired standard from the manifest and deletes its leftover file | pass 通過 | 0 |
| 404 | `beta2-6161-zh-check-body` — uds check in Traditional Chinese prints the body in Chinese: no English sentence under the headings, and the AGENTS.md line is ticked with the word synced | pass 通過 | 0 |
| 405 | `beta2-6161-hook-plan` — uds update --plan --skills lists the swap of the old pre-commit hook that lets every commit through, writes nothing, and ends with the command that does it | pass 通過 | 0 |
| 406 | `beta2-6161-hook-apply` — uds update --apply --yes --skills replaces the old hook with the one that runs check --ci | pass 通過 | 0 |
| 407 | `beta2-6161-older-cli-refuses` — uds update --apply in a project recorded as installed by UDS 99.0.0 (newer than this uds) exits 1, says which UDS installed it and how to upgrade, and writes nothing: a deleted standard is not restored and the recorded version stays | pass 通過 | 1 |
| 408 | `beta2-6161-older-cli-plan` — uds update --plan in that project still runs: it warns first, prints the plan and exits 0, and still writes nothing | pass 通過 | 0 |
| 409 | `beta2-6161-older-cli-check` — uds check in that project says this uds is the older one, and does not suggest --apply | pass 通過 | 0 |
| 410 | `beta2-6161-allow-downgrade` — uds update --apply --yes --allow-downgrade goes ahead in that project, restores the deleted standard and records this uds's version | pass 通過 | 0 |
| 411 | `beta2-6161-allow-downgrade-config` — uds config --type format --yes --allow-downgrade goes ahead in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on | pass 通過 | 0 |
| 412 | `beta2-6161-allow-downgrade-configure` — uds configure --type format --yes --allow-downgrade goes ahead in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on | pass 通過 | 0 |
| 413 | `beta2-6161-allow-downgrade-check-restore` — uds check --restore-missing --allow-downgrade restores a deleted standard in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on | pass 通過 | 0 |
| 414 | `git-commit-msg-hook-init` — uds init in a git project installs git's commit-msg hook (the project the next steps use) | pass 通過 | 0 |
| 415 | `git-commit-msg-hook-check-refuses-bad` — uds check --commit-msg exits 1 on a malformed message and names it | pass 通過 | 1 |
| 416 | `git-commit-msg-hook-judges` — uds check --commit-msg exits 0 on a well-formed message and on a merge subject git writes itself, and 1 on a malformed one | pass 通過 | 0 |
| 417 | `git-commit-msg-hook-update-off` — uds update --no-git-hooks removes the hook UDS installed and records that the project does not want it | pass 通過 | 0 |
| 418 | `git-commit-msg-hook-update-on` — uds update --git-hooks turns the hook back on and clears the record | pass 通過 | 0 |
| 419 | `git-commit-msg-hook-update-hint` — uds update does not install the commit-msg hook into a project that has none; it prints how to turn it on and how to stop being asked | pass 通過 | 0 |
| 420 | `git-commit-msg-hook-init-off` — uds init --no-git-hooks installs no commit-msg hook and records the choice in the manifest | pass 通過 | 0 |
| 421 | `sec-findings-ranks-confirmed-only` — uds security check-findings accepts a report whose only severity is on a confirmed finding, ranks that finding and keeps the refuted one apart | pass 通過 | 0 |
| 422 | `sec-findings-refuses-severity-on-unverified` — uds security check-findings refuses a severity on an unverified finding and names the finding | pass 通過 | 1 |
| 423 | `std-verification-evidence-non-author` — The shipped verification-evidence standard is 1.4.0 and carries the non-author rules VE-013 to VE-020 | pass 通過 | 0 |
| 424 | `std-test-governance-held-out` — The shipped test-governance standard is 1.3.0 and requires held-out tests split by behavior family when a generator sees tests | pass 通過 | 0 |
| 425 | `hooks-trust-boundary-init` — uds init --with-hooks tells you a project hook can be overridden by a mod you install and points to managed settings (DEC-129) | pass 通過 | 0 |
| 426 | `hooks-trust-boundary-update-init` — uds init without --with-hooks installs no hook and prints no trust-boundary notice (the project the next step adds hooks to) | pass 通過 | 0 |
| 427 | `hooks-trust-boundary-update` — uds update --with-hooks installs the Claude Code hook and tells you a project hook can be overridden by a mod you install (DEC-129) | pass 通過 | 0 |
| 428 | `hook-wiring-310-init` — uds init without --with-hooks wires no hook (the project the next steps look at) | pass 通過 | 0 |
| 429 | `hook-wiring-310-check-unwired` — uds check names every installed standard whose hook is not wired, as information and not as a failure | pass 通過 | 0 |
| 430 | `hook-wiring-310-plan` — uds update --plan --with-hooks lists each hook with event, script, source standard and severity, and writes nothing | pass 通過 | 0 |
| 431 | `hook-wiring-310-add-standard-hint` — uds update --plan --add-standard turn-completion-integrity says the standard brings a hook that is not installed, and how to install it | pass 通過 | 0 |
| 432 | `hook-wiring-310-wire` — uds update --with-hooks wires the hooks of the installed standards, lists them as wired, and names the standard that is not installed | pass 通過 | 0 |
| 433 | `hook-wiring-310-check-wired` — uds check then says the hooks of the installed standards are all wired and prints no hooks block | pass 通過 | 0 |
| 434 | `std-ai-instruction-pruning-compliance` — The shipped ai-instruction-standards keeps what 1.2.0 added: it says what to delete from an instruction file and requires a before-and-after compliance check judged by the final state | pass 通過 | 0 |
| 435 | `std-core-catches-up-with-ai-yaml` — The shipped test-completeness-dimensions is 1.3.0 with dimensions 9, 10 and 11, and testing-standards has migration testing and the test runner configuration check | pass 通過 | 0 |
| 436 | `std-testing-candidate-tools-by-platform` — The shipped testing-standards is 3.4.0 and lists candidate test tools by platform, including Appium and Maestro for mobile, as candidates and not as defaults | pass 通過 | 0 |
| 437 | `opt-e2e-testing-no-recommended-tool` — The shipped E2E testing option no longer marks Playwright as recommended, in the AI yaml and the zh-TW document | pass 通過 | 0 |
| 438 | `sdd-skill-spec-review-loop` — uds init installs the sdd skill with its Spec Review Loop section (isolated reviewer, degraded is never a pass) | pass 通過 | 0 |
| 439 | `std-refactoring-tests-unchanged` — The shipped refactoring-standards is 2.3.0 and says a refactor change leaves test files and test data unmodified and a diff touching them is flagged for human review | pass 通過 | 0 |
| 440 | `std-security-reachable-code` — The shipped security-standards is 1.2.0 and lists the three reachability passes and requires that a gate added for a finding leaves the project's tests and a black-box baseline unchanged | pass 通過 | 0 |
| 441 | `std-skill-effect-not-invocation` — The shipped ai-instruction-standards is 1.3.0 and says a skill is judged by findings acted on, not by how often it was invoked | pass 通過 | 0 |
| 442 | `std-behavior-snapshot-source-fingerprint` — The shipped behavior-snapshot standard has the optional recorded_from field and says a comparison fails when the source has changed | pass 通過 | 0 |
| 443 | `pkg-min-node-22` — The installed package declares Node 22.13 as the minimum, and ora in the dependency list is 10 | pass 通過 | 0 |
| 444 | `check-one-target-init` — uds init sets up a project for the one-update-target check | pass 通過 | 0 |
| 445 | `check-one-target-names-it` — uds check on a project at an older release names the update target, the version uds update installs, and compares the standards with it | pass 通過 | 0 |
| 446 | `capability-layer-init-fast` — uds init --capability-tier fast installs the skills for the fast layer and records the choice in the manifest | pass 通過 | 0 |
| 447 | `capability-layer-plan-change` — uds update --plan --capability-tier capable lists the change of layer, says no skill text changes, and writes nothing | pass 通過 | 0 |
| 448 | `capability-layer-unknown-tier` — uds update --capability-tier with a layer that does not exist exits 1 and names it | pass 通過 | 1 |
| 449 | `capability-layer-apply-change` — uds update --apply --capability-tier capable records the new layer in the manifest | pass 通過 | 0 |
| 450 | `capability-layer-local-overlay-kept` — your own overlay in .uds/skill-overlays/ is added last to the installed skill by uds update --apply, and the overlay file is left as written | pass 通過 | 0 |
| 451 | `skill-rewrite-adopt` — uds skill-rewrite adopts a candidate whose every section has a measured gain, and writes the overlay with the evidence per section | pass 通過 | 0 |
| 452 | `skill-rewrite-worse-rejected` — uds skill-rewrite rejects a rewrite that scores 85% against the original's 90%, keeps the original and lists both scores | pass 通過 | 1 |
| 453 | `skill-rewrite-existing-kept` — uds skill-rewrite never replaces an overlay that is already there unless --replace is given | pass 通過 | 1 |
| 454 | `skill-rewrite-replace-dry-run` — uds skill-rewrite --replace --dry-run says it would adopt and leaves the overlay as it is | pass 通過 | 0 |
| 455 | `skill-rewrite-user-level` — uds skill-rewrite --user --dry-run judges for the user-level overlay folder (~/.uds) and writes nothing | pass 通過 | 0 |
| 456 | `calibrate-fast-label` — uds calibrate labels a model that passed 14 of 18 calibration runs (77.8%) as fast, by the score and not by the name | pass 通過 | 0 |
| 457 | `calibrate-thresholds-dry-run` — uds calibrate --fast-below --capable-at move the thresholds, and --dry-run says the layer without writing the label | pass 通過 | 0 |
| 458 | `calibrate-user-level` — uds calibrate --user --dry-run judges for the user-level label (~/.uds) and writes nothing | pass 通過 | 0 |
| 459 | `skill-stamps-init` — uds init installs the skills in a project that will keep skill verification stamps | pass 通過 | 0 |
| 460 | `skill-stamps-stale-line` — uds check --now 2026-12-08 names a skill verification stamp 91 days old and not one that is 90 days old | pass 通過 | 0 |
| 461 | `telemetry-upload-init` — uds init --with-hooks installs the logging hook and the telemetry module it calls | pass 通過 | 0 |
| 462 | `telemetry-local-record-report` — After two runs of the installed logging hook (one fail, one pass) with no upload setting, uds report shows logging with 2 executions and a 50.0% pass rate | pass 通過 | 0 |
| 463 | `telemetry-upload-hook-sends` — With telemetryUpload on, the installed logging hook posts its result to /api/v1/ingest/telemetry on a local server with the API key, and keeps its exit code 2 | pass 通過 | 0 |
| 464 | `skill-use-log-hook` — After uds update --with-hooks, a Skill tool call through the installed PreToolUse hook appends one line with time and skill name only (no user name, no arguments), and an unreadable payload is logged as "unreadable" with exit code 0 | pass 通過 | 0 |
| 465 | `report-skill-usage` — uds report lists every installed skill with its model-initiated call count, marks installed skills with zero calls, prints the fixed 'counts are not evidence of effect' sentence in English and Chinese, and says No data (not zero) when the usage hook is not installed | pass 通過 | 0 |
| 466 | `report-skill-usage-since` — uds report --since counts only skill calls on or after that day: with a future day the two calls recorded by the previous step are left out and the skill is marked zero calls | pass 通過 | 0 |
| 467 | `init-skill-builder-gotchas-empty` — uds init installs skill-builder with a Gotchas section whose entries must cite an observed failure | pass 通過 | 0 |
| 468 | `skill-status-split-en` — uds init installs English skills that carry maturity: next to the legacy status: (decision 1155A) | pass 通過 | 0 |
| 469 | `skill-status-split-zh` — uds init --locale zh-tw installs translated skills that carry translation_status: and the source's maturity: next to the legacy status: (decision 1155A) | pass 通過 | 0 |
| 470 | `xspec537-dismiss-init` — uds init sets up the project for the --dismiss-hint step | pass 通過 | 0 |
| 471 | `xspec537-update-dismiss-hint` — uds update --dismiss-hint commit-msg-hook records "do not ask again" for that opt-in feature in .standards/manifest.json (XSPEC-537 R3) | pass 通過 | 0 |
| 472 | `terminal-control-characters-setup` — uds init sets up the project whose manifest the next step fills with an escape sequence | pass 通過 | 0 |
| 473 | `terminal-control-characters-check` — uds check shows an escape sequence held by the manifest as text, so it cannot clear the screen | pass 通過 | 0 |
| 474 | `b72-downgrade-init` — uds init sets up the project for the downgrade step | pass 通過 | 0 |
| 475 | `b72-downgrade-plain` — in a project recorded as installed by UDS 99.0.0, uds update --allow-downgrade without --apply or --force rewrites the project and records this uds's version | pass 通過 | 0 |
| 476 | `b72-unmeasured-init` — uds init sets up a project with no test file | pass 通過 | 0 |
| 477 | `b72-unmeasured-check` — uds check --ci in a project with no test or source file of its own says both scans were not measured, without a tick, and exits 0 | pass 通過 | 0 |
| 478 | `b72-opencode-agents-only` — uds init in a project that only has AGENTS.md installs nothing for OpenCode | pass 通過 | 0 |
| 479 | `b72-no-agents-md` — uds init --no-agents-md in a project with its own AGENTS.md leaves the file as it is and records the choice | pass 通過 | 0 |
| 480 | `b72-no-git-hooks-note` — uds init --no-git-hooks says the pre-commit check is installed all the same, and where | pass 通過 | 0 |
| 481 | `b72-license-init` — set up a project to add the license standard to | pass 通過 | 0 |
| 482 | `b72-license-allowlist` — the license standard UDS installs lists MIT-0 and 0BSD among the approved licenses | pass 通過 | 0 |
| 483 | `b72-uds-scripts-init` — set up a project with the scripts UDS writes | pass 通過 | 0 |
| 484 | `b72-uds-scripts-first-commit` — with everything staged for the first commit, the scripts UDS installed are not reported as code without a test | pass 通過 | 0 |
| 485 | `b72-check-now-bad-date` — a date that is not a real day is refused by uds check | pass 通過 | 1 |
| 486 | `b72-dismiss-init` — set up a git project to dismiss the commit-msg hint in | pass 通過 | 0 |
| 487 | `b72-dismiss-record` — remove the hook and ask not to be reminded | pass 通過 | 0 |
| 488 | `b72-dismiss-check` — uds check says the hook is absent without asking to turn it on | pass 通過 | 0 |
| 489 | `b72-rewrite-name` — uds skill-rewrite names the skill by the name of the file it writes | pass 通過 | 0 |
| 490 | `b72-optional-init` — set up a project with the default standards | pass 通過 | 0 |
| 491 | `b72-optional-check` — uds check calls the recommended standards optional and says what the none line counts | pass 通過 | 0 |

## Waiting for a person | 待人確認（尚未確認，不計入通過）

- `human-commit-warning-display` — Look at the warning printed above, the one that starts with "test-change". Is it readable, with the warning sign and the dash showing, not question marks or boxes? Run this in the shell you normally commit from (Git Bash on Windows). | 請看上面印出的警告（以 test-change 開頭的那一段）：警告符號與破折號是否正常顯示，而不是問號或方框？請在你平常提交用的殼層（Windows 上的 Git Bash）執行。
- `human-chinese-display` — Look at the text above. Is the Chinese readable (not ???? or boxes)? On a Traditional Chinese Windows console (code page 950) this is the line that breaks. | 請看上面的文字：中文是否正常顯示（不是 ???? 或方框）？繁體中文 Windows 主控台（字碼頁 950）最容易在這裡出問題。
- `human-init-enter-installs-skills` — In a NEW empty folder that has a .claude folder inside it (mkdir -p demo/.claude on macOS/Linux; md demo\.claude on Windows), run `uds init` in your own terminal and press Enter at every question. At the skills question the line "Claude Code - Project Level (.claude/skills/)" must already be ticked. When it ends, does demo/.claude/skills/ hold many folders (commit-standards, tdd-assistant, ...)? | 在一個全新的空資料夾（裡面有 .claude 資料夾；macOS/Linux：mkdir -p demo/.claude，Windows：md demo\.claude），於你自己的終端機執行 `uds init`，每一題都只按 Enter。技能那一題的「Claude Code - Project Level (.claude/skills/)」必須已經是勾選狀態。結束後，demo/.claude/skills/ 底下是否有很多資料夾（commit-standards、tdd-assistant……）？
- `human-init-keeps-open-work` — In a NEW empty folder with a .claude folder, create uds.project.yaml with exactly these lines: `version: "1"`, `open_work:`, `  roots:`, `    other: ../other   # sibling checkout`, `commands:`, `  test: old-test`. Run `uds init` and press Enter at every question, EXCEPT: answer "y" at "Update the commands (test, lint, build, security) in the existing uds.project.yaml?" (the question lists the sections that are kept; open_work must be one of them) and type `npm run my-test` for the test command. Afterwards: is `test: npm run my-test` there, and are the open_work lines (including the comment) unchanged? Also run `uds init` again in a copy of the file and answer Enter at that question: the file must not change. | 在一個全新、含 .claude 資料夾的空資料夾，建立 uds.project.yaml，內容恰好是這幾行：`version: "1"`、`open_work:`、`  roots:`、`    other: ../other   # sibling checkout`、`commands:`、`  test: old-test`。執行 `uds init`，每一題都按 Enter，只有兩處例外：「Update the commands (test, lint, build, security) in the existing uds.project.yaml?」答 y（問題必須寫出保留的區段名稱，包含 open_work），測試指令輸入 `npm run my-test`。結束後：`test: npm run my-test` 是否已寫入，open_work 的幾行（含註解）是否原封不動？另外在檔案的副本上再執行一次 `uds init`，那一題直接按 Enter：檔案不得有任何變動。
- `human-spec-split-in-a-terminal` — In a NEW empty folder, create specs/SPEC-001-big.md holding "## Micro-Spec: Big", "**Depends On**: none", "**Type**: feature" and three lines "- [ ] AC-1: first", "- [ ] AC-2: second", "- [ ] AC-3: third" (each on its own line). Run `uds spec split SPEC-001-big` in your own terminal, tick AC-3 with the space bar, press Enter, answer y. Afterwards: are there two spec files, does the original lack AC-3 and name the new spec after "Depends On", does the new one hold AC-3 and name SPEC-001-big, is there an empty line between AC-3 and "**Confirmed**" in the new spec, and is specs/.backup/SPEC-001-big-pre-split.md the untouched original? | 在一個全新的空資料夾建立 specs/SPEC-001-big.md，內容有「## Micro-Spec: Big」、「**Depends On**: none」、「**Type**: feature」，以及三行（各佔一行）「- [ ] AC-1: first」、「- [ ] AC-2: second」、「- [ ] AC-3: third」。在你自己的終端機執行 `uds spec split SPEC-001-big`，用空白鍵勾選 AC-3，按 Enter，回答 y。結束後：是否有兩份規格檔？原本那份是否已沒有 AC-3、且「Depends On」寫著新規格？新的那份是否有 AC-3、且指向 SPEC-001-big？新的那份裡 AC-3 與「**Confirmed**」之間是否有一行空行？specs/.backup/SPEC-001-big-pre-split.md 是否為未經改動的原檔？
- `human-quickstart-pick-a-workflow` — In your own terminal run `uds quickstart`, press the Down arrow once and Enter. Is only the second workflow ("Full SDD Spec Flow (Boost)") printed, with its four numbered commands, and no other workflow? | 在你自己的終端機執行 `uds quickstart`，按一次向下鍵再按 Enter。是否只印出第二個流程（「Full SDD Spec Flow (Boost)」）和它的四個編號指令，而沒有其他流程？
- `human-spec-create-and-delete-prompts` — In a NEW empty folder run `uds spec create "Add login page"` in your own terminal and choose "Confirm and proceed": is specs/SPEC-001-add-login-page.md written with "**Status**: confirmed"? Then run `uds spec delete SPEC-001-add-login-page`, answer n: is the file still there? Run it again and answer y: is it gone? | 在一個全新的空資料夾，於你自己的終端機執行 `uds spec create "Add login page"` 並選「Confirm and proceed」：specs/SPEC-001-add-login-page.md 是否寫出且有「**Status**: confirmed」？再執行 `uds spec delete SPEC-001-add-login-page` 並回答 n：檔案是否還在？再執行一次並回答 y：檔案是否已消失？
- `xspec482-human-audit-report-asks` — You were shown the whole report and then asked "Send this report as a public issue ...?". Select the findings, leave the comment empty, and answer n. Did it print "Not sent. Nothing was submitted." and create no issue? | 你應該先看到完整報告，接著被問「Send this report as a public issue ...?」。請選取項目、備註留空並回答 n。它是否印出「Not sent. Nothing was submitted.」且沒有建立任何 issue？

Answer with `--answers <file>` (JSON: `{"step-id": "yes"|"no"}`) or run in a terminal and answer when asked. 用 `--answers <檔案>` 回答，或在終端機直接執行並依提示回答。

<details><summary>Output of the passed steps | 通過步驟的輸出摘要</summary>

**smoke-version** — `uds --version`

```text
7.2.0-beta.1
```

**smoke-shim** — `uds --version`

```text
7.2.0-beta.1
```

**available-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/available/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/available/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**init-screen-project-installs-release-gate** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  Languages: javascript
  Frameworks: react
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  Screen or user flow detected (package.json dependency: react): installing release-readiness-gate
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: javascript
  Frameworks: react
  Content Mode: auto


- Copying standards...
✔ Copied 74 standard files
- Copying extensions...
✔ Copied 0 extension files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-screen-project-installs-release-gate/.claude/skills/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-screen-project-installs-release-gate/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook...
  ⚠ Added a missing #!/bin/sh shebang: without it, git cannot execute this hook on Windows.
  ✓ Adding uds check to pre-commit hook
  ✓ Pre-commit check is active for this clone (git core.hooksPath → .husky)
    Note: this is per-clone (git config is not committed) — teammates need to run `uds init` (or the fix above) in their own clone too.

  ✓ Installed the git commit-msg hook (.husky/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**init-library-project-skips-release-gate** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  Languages: javascript
  Frameworks: react
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: javascript
  Frameworks: react
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 0 extension files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-library-project-skips-release-gate/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-library-project-skips-release-gate/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook...
  ⚠ Added a missing #!/bin/sh shebang: without it, git cannot execute this hook on Windows.
  ✓ Adding uds check to pre-commit hook
  ✓ Pre-commit check is active for this clone (git core.hooksPath → .husky)
    Note: this is per-clone (git config is not committed) — teammates need to run `uds init` (or the fix above) in their own clone too.

  ✓ Installed the git commit-msg hook (.husky/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**std-memory-boundary** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**error-exit-hint-init** — `uds init --yes --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**error-exit-hint-in-english** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ○ Skills: Not installed

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info) — no such entry in .claude/settings.json, and scripts/hooks/log-skill-use.mjs is not installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-messa
... (784 characters omitted) ...
t] No single-exit check for error messages (scripts/check-error-exit.mjs).
    This gate stops every caller from turning an error response into its own human-readable string —
    the first one is the implementation; from the second on they drift apart, and the screen shows only "Bad Request".
    To install it: `uds update` shows its content and asks before writing it.

  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ✓ [stub] scripts/check-stubs.mjs: nothing found

✓ Project is compliant with standards

Tip: Run `uds update` to install missing Skills/Commands
```

**available-check-line** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 72 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ✗ CLAUDE.md:
    mentions paths that do not exist in this project:
      - .standards/self-review-protocol.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml
  ✗ AGENTS.md:
    mentions paths that do not exist in this project:
      - .standards/self-review-protocol.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ AGENTS.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - anti-hallucination.ai.yaml
      - checkin-standards.ai.yaml
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

  Run `uds update --sync-refs` to fix reference issues.

AI Tool Integration Status:
  ✓
... (1588 characters omitted) ...
 claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

⚠ Some issues detected. Review above for details.
```

**available-audit-friction** — `uds audit --friction --offline`

```text
UDS Audit Report
══════════════════════════════════════════════════

Friction Points (2)
────────────────────────────────────────
  [LOW] 1 available standard(s) not installed — Not-installed
         self-review-protocol
         Run `uds update --plan` to see them; install one with `uds update --apply --add-standard <id>`
  [LOW] 2 recommended core standard(s) not installed (optional) — Not-installed
         turn-completion-integrity, pipeline-security-gates
         uds update --apply --add-standard turn-completion-integrity; uds update --apply --add-standard pipeline-security-gates
```

**available-audit-report-held-back** — `uds audit --report --yes --dry-run --offline`

```text
UDS Audit Report
══════════════════════════════════════════════════

Health Check
────────────────────────────────────────
  ✓ All files intact

Friction Points (2)
────────────────────────────────────────
  [LOW] 1 available standard(s) not installed — Not-installed
         self-review-protocol
         Run `uds update --plan` to see them; install one with `uds update --apply --add-standard <id>`
  [LOW] 2 recommended core standard(s) not installed (optional) — Not-installed
         turn-completion-integrity, pipeline-security-gates
         uds update --apply --add-standard turn-completion-integrity; uds update --apply --add-standard pipeline-security-gates

Nothing to send: the "available standards" finding above is for you to act on, not feedback for the UDS maintainers.
```

**available-plan** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 0
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 128

Run `uds update --apply` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).


Available upstream, not installed (1)
  reference (1)
    self-review-protocol — Mandatory self-review pass on large markdown edits (>50 lines) before commit; catches 7 categories…
  Install one: uds update --apply --add-standard <id>   (repeat the flag for several; add --plan to preview first)
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**available-unknown-id** — `uds update --plan --offline --add-standard no-such-standard-xyz`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Unknown standard id "no-such-standard-xyz": it is not in the registry. Closest ids:
    push-standards
    logging-standards
    privacy-standards
    rollback-standards
    slo-standards
```

**available-add-standard** — `uds update --apply --yes --offline --add-standard self-review-protocol`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/self-review-protocol.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T02-59-50-491Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**available-clean-after-add** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/available/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info
... (543 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**available-rollback** — `uds update --rollback --yes`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Rolling back from: .uds-backups/2026-12-24T02-59-50-491Z-0001
  Created: 2026-12-24T02:59:50.503Z

.uds-backups/2026-12-24T02-59-50-491Z-0001 (reconcile)
  Restored 1 file(s), removed 1 file(s) the update had created.
  ← .standards/manifest.json
  ✕ .standards/self-review-protocol.ai.yaml

Rollback successful. Restored 1 file(s), removed 1.
```

**psg-add-standard** — `uds update --apply --yes --offline --add-standard pipeline-security-gates`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/pipeline-security-gates.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 128

- Applying reconciliation plan...
✔ Reconciliation complete: 3 succeeded
  Backup: .uds-backups/2026-12-24T02-59-53-158Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


1 standard(s) UDS ships are not installed in this project (no file was changed for them).
  See them: uds update --plan    Install one: uds update --apply --add-standard <id>
1 recommended core standard(s) are not installed (turn-completion-integrity); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**flow-audit-add-standard** — `uds update --apply --yes --offline --add-standard flow-audit`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/flow-audit.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 129

- Applying reconciliation plan...
✔ Reconciliation complete: 3 succeeded
  Backup: .uds-backups/2026-12-24T02-59-54-315Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


1 standard(s) UDS ships are not installed in this project (no file was changed for them).
  See them: uds update --plan    Install one: uds update --apply --add-standard <id>
1 recommended core standard(s) are not installed (turn-completion-integrity); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 93 more standard(s) in categories `uds init` never installs (core 57, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**legacy-update-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/legacy-update/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/legacy-update/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**legacy-update-messages** — `uds update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.0.0
Latest version:  7.2.0-beta.1

Update available: 6.0.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (1203 characters omitted) ...
 AGENTS.md

1 new standard(s) available (upstream has them, this project does not):
  + .standards/self-review-protocol.ai.yaml


- Updating standards...
✔ Updated 72 standard files
- Installing new standards...
✔ Installed 1 new standard(s)
- Syncing integration files...
✔ Synced 1 integration files

  .standards/ examined: 74 file(s) — 73 written by UDS, 0 not ours, 0 ownership unknown, 1 excluded
    excluded .standards/manifest.json (the manifest itself)
    first run with ownership tracking: files installed before this release cannot be attributed yet, so none will be removed.

✓ Standards updated successfully!
  Version: 6.0.0 → 7.2.0-beta.1
  Integration files synced: 1

Skills update available:
  Current: 0.0.1
  Latest: 7.2.0-beta.1

  Update them with: uds update --apply --skills
```

**skills-two-ways** — `uds skills`

```text
Universal Dev Standards - Installed Skills
──────────────────────────────────────────────────

No Universal Dev Standards skills installed.

Two ways to install UDS skills

  ● Into the project (the main path)
      uds init --skills-location project   (new project)
      uds update --apply --skills          (project already set up)
      - Works with many AI tools: Claude Code, OpenCode, Cursor, Codex, Copilot, Windsurf and more.
      - Has Traditional and Simplified Chinese skill texts (a missing one falls back to English with a warning).
      - Follows the UDS version you installed, beta releases included.
      - You update it yourself: run the same command again after upgrading UDS.

  ● Claude Code plugin marketplace (an alternative, with limits)
      /plugin marketplace add AsiaOstrich/universal-dev-standards
      /plugin install universal-dev-standards@asia-ostrich
      - Claude Code only.
      - English skill texts only: the plugin settings have no language choice.
      - Follows stable releases only, so a beta of UDS gets no beta skills.
      - Puts no files in the project, so `uds check` cannot compare them file by file.

  Installing both lists every skill twice in Claude Code (for example /commit and /universal-dev-standards:commit). Pick one; `uds check` warns when it finds both.
```

**personal-skill-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/personal-skill/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/personal-skill/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
⚠ 1 UDS skill(s) installed in this project share a name with a personal skill, and Claude Code runs the personal one without any error:
    /plan: your ~/.claude/skills/plan/ replaces the UDS skill .claude/skills/plan/
    Personal skills rank above project skills, so the UDS skil
... (24 characters omitted) ...
t name.
    Pick one:
      Keep both: rename your personal skill (its folder name, and `name:` in its SKILL.md).
      Keep yours only: delete the UDS skill folder under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).
    This check does not see skills your organization deploys at enterprise level (they rank above personal skills), or personal skills added after this run. No warning is not proof of no collision; `uds check` looks again every time.

Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**personal-skill-check** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

⚠ 1 UDS skill(s) installed in this project share a name with a personal skill, and Claude Code runs the personal one without any error:
    /plan: your ~/.claude/skills/plan/ replaces the UDS skill .claude/skills/plan/
    Personal skills rank above project skills, so the UDS skill is never run under that name.
    Pick one:
      Keep both: rename your personal skill (its folder name, and `name:` in its SKILL.md).
      Keep yours only: delete the UDS skill folder under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).
    This check does not see skills your organization deploys at enterprise level (they rank above personal skills), or personal skills added after this run. No warning is not proof of no collision; `uds check` looks again every time.

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook t
... (703 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**personal-skill-update** — `uds update --apply --yes --offline --skills`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

Updating Skills for all AI Agents...

Current Skills status:
  Claude Code (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T02-59-59-214Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

⚠ 1 UDS skill(s) installed in this project share a name with a personal skill, and Claude Code runs the personal one without any error:
    /plan: your ~/.claude/skills/plan/ replaces the UDS skill .claude/skills/plan/
    Personal skills rank above project skills, so the UDS skill is never run under that name.
    Pick one:
      Keep both: rename your personal skill (its folder name, and `name:` in its SKILL.md).
      Keep yours only: delete the UDS skill folder under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).
    This check does not see skills your organization deploys at enterprise level (they rank above personal skills), or personal skills added after this run. No warning is not proof of no collision; `uds check` looks again every time.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**double-install-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/double-install/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/double-install/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**double-install-check** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

⚠ UDS skills are installed twice: 56 in this project (.claude/skills/) and the plugin universal-dev-standards@asia-ostrich.
    Claude Code runs plugin skills as /<plugin>:<skill> and project skills as /<skill>, so each skill shows up twice (for example /commit and /universal-dev-standards:commit).
    Every skill's name and description is put into context on every turn, so the duplicate takes that space twice.
    Keep one:
      Keep the project copy: in Claude Code run /plugin uninstall universal-dev-standards@asia-ostrich
      Keep the plugin: delete the UDS skill folders under .claude/skills/ (`uds uninstall --skills-only` removes the skills and commands of every tool in this project).

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: 
... (583 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**docs-install-skills** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**docs-personal-skill** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**owt-self-test** — `uds open-work self-test`

```text
[owt] self-test: OK
```

**owt-triage** — `uds open-work triage w.md --now 2026-01-12`

```text
[owt] TRIAGE workable=1 decide=1 blocked=2 | visible open items: 4 | done, not counted: 0 | today 2026-01-12
[owt] UNSEEN (OWT-006, counted apart, never read as zero): table rows that could not be read=0, carriers with no readable open-work record=0
[owt] ## WORKABLE (1)
[owt]   w.md table row (line 3, row "a due ahead") | due 2026-02-01
[owt] ## DECIDE (1)
[owt]   w.md table row (line 4, row "b your call") | owner: you | no due date
[owt] ## BLOCKED (2)
[owt]   w.md table row (line 5, row "c waits on #2") | waits for #2, which is not done | no due date
[owt]   w.md table row (line 6, row "#2 d prerequisite") | owner: agent | no due date
[owt] ## CANNOT-JUDGE (0)
[owt] A due date orders the list and marks OVERDUE; it is never a start condition. Only an unmet dependency (an item, a version tag, a fixed date in the release condition) puts an item in BLOCKED.
[owt] COVERAGE UNKNOWN (OWT-011): whose turn it is, and a ruling that is pending, are read from field names and words (VOCAB_TRIAGE); an owner in other words is listed as not recognised. A dependency is read only as an item number, an identifier another item carries, a version tag, a date, or <project>:<object>.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-triage-own-identifier** — `uds open-work triage w.md --now 2026-01-12 --root . --id-pattern INC\d{7}`

```text
[owt] TRIAGE workable=0 decide=0 blocked=2 | visible open items: 2 | done, not counted: 0 | today 2026-01-12
[owt] UNSEEN (OWT-006, counted apart, never read as zero): table rows that could not be read=0, carriers with no readable open-work record=0
[owt] ## WORKABLE (0)
[owt] ## DECIDE (0)
[owt] ## BLOCKED (2)
[owt]   w.md table row (line 3, row "INC0000001 prerequisite") | owner: agent | no due date
[owt]   w.md table row (line 4, row "ship the fix") | waits for INC0000001, which is not done | no due date
[owt] ## CANNOT-JUDGE (0)
[owt] A due date orders the list and marks OVERDUE; it is never a start condition. Only an unmet dependency (an item, a version tag, a fixed date in the release condition) puts an item in BLOCKED.
[owt] COVERAGE UNKNOWN (OWT-011): whose turn it is, and a ruling that is pending, are read from field names and words (VOCAB_TRIAGE); an owner in other words is listed as not recognised. A dependency is read only as an item number, an identifier another item carries, a version tag, a date, or <project>:<object>.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-waiting-states** — `uds open-work waiting w.md --now 2026-01-12`

```text
[owt] OWT-020/021/022 walked 2 record(s) with a status field in 1 carrier(s) (today 2026-01-12); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=1 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   asked-awaiting       w.md table row (line 3, row "quote"): quote  (asked 2d ago)
[owt]   not-yet-asked        w.md table row (line 4, row "mail"): mail
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-waiting-violation** — `uds open-work waiting bad.md --now 2026-01-12`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-01-12); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   not-yet-asked        bad.md table row (line 3, row "mail"): mail
[owt] VIOLATION OWT-021: bad.md table row (line 3, row "mail") is not-yet-asked but names no draft or action: no file path, command, test name or requirement identifier
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-observations** — `uds open-work observations facts.md --now 2026-10-07`

```text
[owt] OWT-023/024/025/026 walked 4 observation(s) in 1 carrier(s) (today 2026-10-07); stale after 7 day(s) (default, UNCALIBRATED); 0 carrier(s) had none
[owt]   yes=2 no=1 unknown=1 invalid=0 | stale=1 | confirmed=1 (yes, well formed, not stale) | undecidable-table-rows=0
[owt]   value=yes age=2d by=albert at=2026-10-05  facts.md table row (line 5, row "mail sent"): mail sent
[owt]   value=yes age=36d by=albert at=2026-09-01  facts.md table row (line 6, row "legal replied"): legal replied
[owt]   value=unknown age=1d by=albert at=2026-10-06  facts.md table row (line 7, row "approved"): approved
[owt]   value=no age=3d by=albert at=2026-10-04  facts.md table row (line 8, row "quote accepted"): quote accepted
[owt] UNKNOWN (counted apart, never complete): facts.md table row (line 7, row "approved"): approved
[owt] STALE (observed 36d ago, older than 7d; counted apart, not confirmed): facts.md table row (line 6, row "legal replied"): legal replied
[owt] LIMIT: the check decides that the fields exist, are well formed, and how old the stamp is. It cannot decide that an observation is true, or that it is still true now (OWT-014): a stamp says who saw it and when, never that it still holds.
[owt] COVERAGE UNKNOWN (OWT-011): a table is read as an observation carrier only if it has an observed-by or observed-at column (or a list item such a label); the "derivable subject" test is a short word list. A clean pass does not mean no hand-written fact is unstamped or derivable.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-cross-project-root** — `uds open-work waiting w.md --now 2026-10-07 --root other={workPosix}/other`

```text
[owt] OWT-020/021/022 walked 2 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 waiting-cross-project=2 undecidable-table-rows=0
[owt]   waiting-cross-project w.md table row (line 3, row "wait a"): wait a
[owt]   waiting-cross-project w.md table row (line 4, row "wait b"): wait b
[owt] OWT-027/028 2 release condition(s) name an object in another project (looked up on this machine only; no network): released=1 not-yet-released=1 not-visible-from-here=0 needs-a-person=0
[owt]   RELEASED              other:docs/a.md (path, machine-observable) w.md table row (line 3, row "wait a"): the path exists there
[owt]   NOT YET RELEASED      other:docs/b.md (path, machine-observable) w.md table row (line 4, row "wait b"): the path does not exist there
[owt] RESOLUTION: project "other" is looked up under <sandbox>/work/owt-cross-project-root/other (from --root NAME=DIR or open_work.projects). Only a path or a version-control tag is looked up; nothing leaves this machine.
[owt] NOT VISIBLE FROM HERE is counted apart: it is not released and it is not zero. NEEDS A PERSON is counted apart and is never released. RELEASED says the object exists there now, never that it is the right object (OWT-014).
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-cross-project-config** — `uds open-work waiting w.md --now 2026-10-07`

```text
[owt] OWT-020/021/022 walked 2 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 waiting-cross-project=2 undecidable-table-rows=0
[owt]   waiting-cross-project w.md table row (line 3, row "wait a"): wait a
[owt]   waiting-cross-project w.md table row (line 4, row "wait b"): wait b
[owt] OWT-027/028 2 release condition(s) name an object in another project (looked up on this machine only; no network): released=1 not-yet-released=1 not-visible-from-here=0 needs-a-person=0
[owt]   RELEASED              other:docs/a.md (path, machine-observable) w.md table row (line 3, row "wait a"): the path exists there
[owt]   NOT YET RELEASED      other:docs/b.md (path, machine-observable) w.md table row (line 4, row "wait b"): the path does not exist there
[owt] RESOLUTION: project "other" is looked up under <sandbox>/work/owt-cross-project-config/other (from --root NAME=DIR or open_work.projects). Only a path or a version-control tag is looked up; nothing leaves this machine.
[owt] NOT VISIBLE FROM HERE is counted apart: it is not released and it is not zero. NEEDS A PERSON is counted apart and is never released. RELEASED says the object exists there now, never that it is the right object (OWT-014).
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-next-action-words** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=0 not-resolvable=1
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-next-action-words (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-next-action-words, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved n.md table column "下一個動作" (line 3, row "a"): run npm test  <- command:npm test
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**owt-next-action-declared-word** — `uds open-work next-action n.md --next-action-word 待辦`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=0 not-resolvable=1
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-next-action-declared-word (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-next-action-declared-word, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved n.md table column "待辦" (line 3, row "a"): run npm test  <- command:npm test
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**owt-next-action-exit-2-explains** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 0 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 1 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-next-action-exit-2-explains (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-next-action-exit-2-explains, not against where the file is; pass --root to say where its paths start
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
[owt] CANNOT DECIDE: no next-action field found in any carrier (walked 0). Exit 2 is not a pass.
[owt] WHY: no carrier had a next-action field. What each one showed:
[owt]   n.md: has 1 table(s), but no table header matches a recognised word; if one of them is your next-action column, declare its word
[owt]     table headers (2 distinct): "item", "待辦"
[owt] WORDS RECOGNISED (a heading, a table header or an inline "word: ..." label that contains one of these, any case): built in: next action, next step (also "next-action", "next steps") | 下一步 | 下一動 | 回來要做什麼 | 下一個動作 | 下一個步驟 | 接下來要做什麼
[owt]   declared by you: none
[owt] TO ADD A WORD: pass --next-action-word <word> (repeat it for several), or list it under open_work: next_action_words: in uds.project.yaml. It is plain text, not a pattern, and it is added to the same list for headings, table headers and labels.
```

**owt-next-action-glab** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=0 not-resolvable=1
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-next-action-glab (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-next-action-glab, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved n.md table column "Next action" (line 3, row "a"): glab mr merge 486  <- command:glab mr
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**owt-waiting-on-reply** — `uds open-work next-action w.md --now 2026-01-12`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=0 undecidable-table-rows=0 waiting-on-reply=1
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-waiting-on-reply (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: w.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-waiting-on-reply, not against where the file is; pass --root to say where its paths start
[owt]   waiting-on-reply w.md table column "Next action" (line 3, row "vendor quote"): wait for the vendor reply
[owt] WAITING-ON-REPLY 1 row(s) are asked-awaiting and carry everything OWT-022 asks for, so OWT-019 is not applied to them (counted apart: not named, not resolved, not complete; 0 older than 7 day(s), UNCALIBRATED):
[owt]   w.md table column "Next action" (line 3, row "vendor quote"): asked 2d ago (2026-01-10); waiting for: the quote; released by: the quote arrives
[owt] WAITING-ON-REPLY LIMIT: the check decides that asked-at, what is waited for and the release event are present and well formed (OWT-022). It cannot decide that the request was really sent or that it is still unanswered (OWT-014, as for OWT-023). A row without all of them is judged by OWT-019 as before.
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**owt-blank-field-waiting** — `uds open-work waiting bad.md --now 2026-01-12`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-01-12); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=1 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   asked-awaiting       bad.md list item (line 1, "vendor quote"): vendor quote  (asked 2d ago)
[owt] VIOLATION OWT-022: bad.md list item (line 1, "vendor quote") is asked-awaiting but does not state what event releases it (OWT-002)
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**owt-blank-field-next-action** — `uds open-work next-action bad.md --now 2026-01-12`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=1 undecidable-table-rows=0
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/owt-blank-field-next-action (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: bad.md is outside any git repository, so its paths are resolved against <sandbox>/work/owt-blank-field-next-action, not against where the file is; pass --root to say where its paths start
[owt]   unnamed          bad.md label (line 6): wait for the vendor reply
[owt] VIOLATION OWT-019: bad.md label (line 6) names no file path, test name, command or requirement identifier: "wait for the vendor reply"
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**beta6-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/beta6/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/beta6/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**beta6-simulate-no-verdict** — `uds simulate -s anti-hallucination -i test`

```text
Simulating compliance for: anti-hallucination
Input: test
──────────────────────────────────────────────────
⚠  Cannot simulate: no verdict was reached, so this is neither a pass nor a fail
   Standard 'anti-hallucination' does not support simulation (no 'simulator' spec defined).

Details:
Standards that can be simulated in this project: commit-message.
```

**beta6-simulate-pass** — `uds simulate -s commit-message -i "feat(api): add dept endpoint"`

```text
Simulating compliance for: commit-message
Input: feat(api): add dept endpoint
──────────────────────────────────────────────────
✓  Simulation Passed
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**beta6-simulate-fail** — `uds simulate -s commit-message -i "add new dept api"`

```text
Simulating compliance for: commit-message
Input: add new dept api
──────────────────────────────────────────────────
✗  Simulation Failed: the input does not comply

Details:
- The first line is not in the form <type>(<scope>): <subject> (scope is optional).
Checked: header format <type>(<scope>): <subject>; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**beta6-skills-all** — `uds skills`

```text
Universal Dev Standards - Installed Skills
──────────────────────────────────────────────────

● Project Level
  Version: 7.2.0-beta.1
  Path: <sandbox>/work/beta6/.claude/skills

  Skills (56):
    ✓ ac-coverage
    ✓ adr-assistant
    ✓ ai-collaboration-standards
    ✓ ai-friendly-architecture
    ✓ ai-instruction-standards
    ✓ api-design-assistant
    ✓ atdd-assistant
    ✓ audit-assistant
    ✓ bdd-assistant
    ✓ brainstorm-assistant
    ✓ changelog-guide
    ✓ checkin-assistant
    ✓ ci-cd-assistant
    ✓ code-review-assistant
    ✓ commit-standards
    ✓ comprehension-ladder
    ✓ contract-test-assistant
    ✓ database-assistant
    ✓ deploy-assistant
    ✓ dev-methodology
    ✓ dev-workflow-guide
    ✓ docs-generator
    ✓ documentation-guide
    ✓ durable-execution-assistant
    ✓ e2e-assistant
    ✓ error-code-guide
    ✓ git-workflow-guide
    ✓ incident-response-assistant
    ✓ journey-test-assistant
    ✓ knowledge-graph
    ✓ logging-guide
    ✓ metrics-dashboard-assistant
    ✓ migration-assistant
    ✓ observability-assistant
    ✓ orchestrate
    ✓ plan
    ✓ pr-automation-assistant
    ✓ project-discovery
    ✓ project-structure-guide
    ✓ push
    ✓ refactoring-assistant
    ✓ release-standards
    ✓ requirement-assistant
    ✓ retrospective-assistant
    ✓ reverse-engineer
    ✓ runbook-assistant
    ✓ security-assistant
    ✓ security-scan-assistant
    ✓ skill-builder
    ✓ slo-assistant
    ✓ spec-derivation
    ✓ spec-driven-dev
    ✓ sweep
    ✓ tdd-assistant
    ✓ test-coverage-assistant
    ✓ testing-guide

──────────────────────────────────────────────────
Total unique skills: 56 / 57
Optional, installed only when you ask: open-work. Add one with: uds update --add-skill <name>
`uds check` tracks 116 skill files for these skills (it counts files across every tool, not skills).

Two ways to install UDS skills

  ● Into the project (the main path)
      uds init --skills-location project   (new project)
      uds update --apply --skills  
... (220 characters omitted) ...
 English with a warning).
      - Follows the UDS version you installed, beta releases included.
      - You update it yourself: run the same command again after upgrading UDS.

  ● Claude Code plugin marketplace (an alternative, with limits)
      /plugin marketplace add AsiaOstrich/universal-dev-standards
      /plugin install universal-dev-standards@asia-ostrich
      - Claude Code only.
      - English skill texts only: the plugin settings have no language choice.
      - Follows stable releases only, so a beta of UDS gets no beta skills.
      - Puts no files in the project, so `uds check` cannot compare them file by file.

  Installing both lists every skill twice in Claude Code (for example /commit and /universal-dev-standards:commit). Pick one; `uds check` warns when it finds both.
```

**beta6-update-drops-ghost-names-when-current** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

Everything is up to date. No changes needed.
  Dropped 3 skill/command name(s) from the manifest that UDS does not ship or that are not installed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**beta6-update-drops-ghost-names** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/checkin-standards.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 129

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-00-13-477Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**beta6-run-trailing-comment** — `uds run test`

```text
uds run test  ← uds.project.yaml
$ node "<sandbox>/work/beta6-run-trailing-comment/probe.js" "<sandbox>/work/beta6-run-trailing-comment/received.json" Tests.csproj
```

**beta6-run-dry-run** — `uds run test --dry-run`

```text
uds run test  ← uds.project.yaml
$ node "<sandbox>/work/beta6-run-trailing-comment/probe.js" "<sandbox>/work/beta6-run-trailing-comment/received.json" Tests.csproj

(dry-run mode — 未實際執行)
```

**beta6-spec-list-sdd** — `uds spec list`

```text
Micro-Specs

──────────────────────────────────────────────────────────────────────
ID                                 Status      Type      Title
──────────────────────────────────────────────────────────────────────
SPEC-004-bare                      format: SDD (status not parsed) -         Bare Spec
SPEC-001-dept-api                  approved    -         Department API Specificat
──────────────────────────────────────────────────────────────────────
Total: 2
```

**beta6-deps-needs-package-json** — `uds deps`

```text
uds deps: no package.json at <sandbox>/work/beta6-deps-needs-package-json
```

**beta6-deps-if-present** — `uds deps --if-present`

```text
Not applicable: there is no package.json, so nothing was checked
```

**commit-warning-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/commit-warning/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/commit-warning/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**commit-warning-hook** — `git commit -m "feat: add app"`

```text
[master (root-commit) d991a47] feat: add app
 1 file changed, 1 insertion(+)
 create mode 100644 src/app.js

Running UDS pre-commit checks...

Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info) — no such entry in .claude/settings.json, and scripts/hooks/log-skill-use.mjs is not installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/validate-commit-msg.mjs is not installed
    - claude-code: PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning) — no such entry in .claude/settings.json, and scripts/hooks/check-logging
... (941 characters omitted) ...
[test-change] This commit changes 1 code file(s) and touches no test file (XSPEC-444 R2). Warning only — the commit is not blocked.
    code files changed without a test change:
      - src/app.js
    A change to behavior needs a test that fails without it. Not a behavior change (generated code, a rename with edits)?
    Record the exemption with its reason in .standards/test-policy.json:  "exempt": [{ "pattern": "<glob>", "reason": "<why>" }]
    To make this block the commit instead: set "mode": "block" in .standards/test-policy.json.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (none of the staged files is one this scan looks at)
  ✓ [stub] scripts/check-stubs.mjs: nothing found in the staged files

✓ Project is compliant with standards

Pre-commit checks passed
```

**init-default-skills-into-project** — `uds init --yes`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-default/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-default/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**init-default-skills-check** — `uds check --ci`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/init-default/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: i
... (575 characters omitted) ...
ToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**init-plugin-writes-no-skill-files** — `uds init --yes --skills-location marketplace`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: Plugin Marketplace (managed by Claude Code)
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Skills: Using Plugin Marketplace installation
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)

Skills: provided by the Claude Code plugin (no skill file was written to this project).
  Install the plugin in Claude Code: /plugin marketplace add AsiaOstrich/universal-dev-standards, then /plugin install universal-dev-standards@asia-ostrich
  The plugin works in Claude Code only, loads English skill texts only, follows stable releases only, and puts no files in the project.
  To put the skills into this project instead (many AI tools, Chinese texts): uds config --type skills --ai-tool claude-code --skills-location project --yes

  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**init-chinese-skill-texts-no-tool-marker** — `uds init --yes --locale zh-tw`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: 繁體中文
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 1 extension files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-zh-tw/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-zh-tw/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**init-help-default-is-project** — `uds init --help`

```text
Usage: uds init [options]

Initialize standards in current project

Options:
  -m, --mode <mode>             Installation mode (skills, full)
  -f, --format <format>         Standards format (ai, human, both)
  --workflow <workflow>         Git workflow (github-flow, gitflow, trunk-based)
  --merge-strategy <strategy>   Merge strategy (squash, merge-commit, rebase-ff)
  --output-lang <lang>          Output language (english, traditional-chinese,
                                bilingual)
  --test-levels <levels>        Test levels, comma-separated
                                (unit-testing,integration-testing,...)
  --lang <language>             Language extension (csharp, php)
  --framework <framework>       Framework extension (fat-free)
  --locale <locale>             Locale extension (zh-tw)
  --skills-location <location>  Skills location (project, user, marketplace,
                                none) [default: project]
  --capability-tier <tier>      Capability layer the installed skills are
                                composed for: fast, standard or capable. Without
                                it: .uds/install.yaml capability_tier, a
                                calibration label in
                                .uds/model-calibration.yaml, then a question
                                (interactive) or standard
  --content-mode <mode>         Content mode for integration files (minimal,
                                index) [default: index]; full is retired and
                                resolves to index
  --agents-md                   Generate AGENTS.md universal summary
  --no-agents-md                Do not create or change the root AGENTS.md, now
                                or in later updates (Codex and OpenCode read
                                that file, so they get no UDS instructions)
  --with-hooks                  Install enforcement hooks declared by the
                                installed standards
  --no-g
... (462 characters omitted) ...
                     delete its UDS Standard Check block from the
                                pre-commit file
  --content-layout <layout>     Content layout (flat, layered) [default: flat]
  --claude-target <target>      Claude Code integration target: project
                                (default, writes CLAUDE.md) or local (writes
                                CLAUDE.local.md — not committed to git;
                                gitignore it yourself)
  -y, --yes                     Use defaults, skip interactive prompts
  -E, --experimental            Enable experimental features (methodology)
  --force                       Bypass UDS source-repo self-adoption guard
                                (DEC-044 / XSPEC-071)
  -h, --help                    display help for command
```

**init-locale-pack-missing-is-said** — `{node} without-zh-tw.cjs {pkg} {work}`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: 繁體中文
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 1 extension files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...

⚠ The zh-TW skill texts are not in this copy of UDS, so the skills were installed in English.
    The Traditional and Simplified Chinese texts ship inside the UDS npm package (the locales/ folder), so this is not about your network: this copy of UDS is incomplete or damaged.
    To get the zh-TW texts, reinstall UDS (npm install -g universal-dev-standards), then run: uds update --apply --skills --locale zh-tw
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-no-pack/proj/.claude/skills/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-no-pack/proj/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.


CHINESE-SKILL-TEXT=false
```

**transient-lock-copy-retries** — `{node} --require {work}/lock-copy.cjs {bin} init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/transient-lock-copy-retries/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/transient-lock-copy-retries/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**transient-lock-gives-up-in-plain-words** — `{node} --require {work}/lock-copy.cjs {bin} init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 72 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/transient-lock-gives-up-in-plain-words/.claude/skills/)

Installation failed and was rolled back: Transaction verification failed for uds init
    ai/standards/error-codes.ai.yaml: Could not copy "<sandbox>/install/node_modules/universal-dev-standards/bundled/ai/standards/error-codes.ai.yaml" to "<sandbox>/work/transient-lock-gives-up-in-plain-words/.standards/error-codes.ai.yaml": the file is locked by another program (EBUSY). UDS tried 10 times over 2.3 s and the lock did not clear. Likely causes: antivirus real-time scanning, the Windows search indexer, a cloud-sync client (OneDrive, Dropbox) or an editor that has the file open. Close whatever is using the file or add the project folder to the antivirus exclusions, then run the command again. (Original error: EBUSY: resource busy or locked, copyfile)
```

**permission-denied-is-not-called-a-lock** — `{node} --require {work}/read-only-target.cjs {bin} init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 72 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/permission-denied-is-not-called-a-lock/.claude/skills/)

Installation failed and was rolled back: Transaction verification failed for uds init
    ai/standards/error-codes.ai.yaml: Could not copy "<sandbox>/install/node_modules/universal-dev-standards/bundled/ai/standards/error-codes.ai.yaml" to "<sandbox>/work/permission-denied-is-not-called-a-lock/.standards/error-codes.ai.yaml": permission denied (EACCES). This looks like a permission problem rather than a temporary file lock. Check: (1) the file is not marked read-only; (2) your account may read the source and write the file and its folder (owner and permissions; on Windows, the Security tab of the folder); (3) the folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, copyfile '<sandbox>/install/node_modules/universal-dev-standards/bundled/ai/standards/error-codes.ai.yaml' -> '<sandbox>/work/permission-denied-is-not-called-a-lock/.standards/error-codes.ai.yaml')
```

**init-folder-permission-denied-macos** — `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 0 standard files
- Generating integration files...
✔ Generated 0 integration files
- Generating AGENTS.md (universal summary)...
⚠ Could not generate AGENTS.md
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-folder-permission-denied-macos/.claude/skills/)

Installation failed and was rolled back: Transaction verification failed for uds init
    Could not create the folder "<sandbox>/work/init-folder-permission-denied-macos/.standards": permission denied (EACCES). This looks like a permission problem rather than a temporary file lock. Check: (1) the folder, or the folder above it, is not marked read-only; (2) your account may create folders in the parent folder (owner and permissions; on Windows, the Security tab of the parent folder); (3) the parent folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, mkdir '<sandbox>/work/init-folder-permission-denied-macos/.standards')
      -> 66 files affected, the first 3: 
... (267 characters omitted) ...
 like a permission problem rather than a temporary file lock. Check: (1) the folder, or the folder above it, is not marked read-only; (2) your account may create folders in the parent folder (owner and permissions; on Windows, the Security tab of the parent folder); (3) the parent folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, mkdir '<sandbox>/work/init-folder-permission-denied-macos/.standards/options')
      -> 7 files affected, the first 3: ai/options/commit-message/english.ai.yaml, ai/options/git-workflow/github-flow.ai.yaml, ai/options/git-workflow/squash-merge.ai.yaml
    claude-code: EACCES: permission denied, open '<sandbox>/work/init-folder-permission-denied-macos/CLAUDE.md'
```

**perm77-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/perm77/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/perm77/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**update-retries-a-locked-standard** — `{node} --require {work}/lock-copy.cjs {bin} update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/anti-hallucination.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-00-38-744Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**lock-message-in-zh-tw** — `{node} --require {work}/lock-copy.cjs {bin} --ui-lang zh-tw init --yes --skills-location project`

```text
通用開發標準 - 初始化
──────────────────────────────────────────────────
- 正在偵測專案特性...
✔ 專案分析完成
  AI 工具: claudeCode

  ℹ 能力層：standard（預設：沒有任何設定說要別的）。要選別的，用 --capability-tier <fast|standard|capable>，或在 .uds/model-calibration.yaml 放校準標籤。

  沒有偵測到畫面或多步驟使用者流程：不安裝 release-readiness-gate（需要時用 `uds update --apply --add-standard release-readiness-gate` 加入）
設定摘要：
  顯示語言: English
  AI 工具: Claude Code
  Skills: 安裝/更新到 project
  格式: 精簡
  Git 工作流程: GitHub Flow
  發布模式: CI/CD
  合併策略: Squash
  產出語言: English
  測試層級: 單元測試, 整合測試, 系統測試, E2E 測試
  程式語言: 無
  框架: 無
  內容模式: auto


- 複製標準中...
✔ 已複製 72 個標準檔案
- 產生整合檔案中...
✔ 已產生 1 個整合檔案
- 產生 AGENTS.md（通用摘要）中...
✔ 已產生 AGENTS.md（通用摘要）
- 安裝 Skills 中...
✔ 已安裝 56 個 Skills 到 Claude Code (<sandbox>/work/lock-message-in-zh-tw/.claude/skills/)

Installation failed and was rolled back: Transaction verification failed for uds init
    ai/standards/error-codes.ai.yaml: 無法複製「<sandbox>/install/node_modules/universal-dev-standards/bundled/ai/standards/error-codes.ai.yaml」到「<sandbox>/work/lock-message-in-zh-tw/.standards/error-codes.ai.yaml」：檔案被其他程式鎖住（EBUSY）。UDS 試了 10 次、共 2.3 秒，鎖都沒有解開。可能的原因：防毒軟體即時掃描、Windows 搜尋索引、雲端同步軟體（OneDrive、Dropbox），或正開著這個檔案的編輯器。請關掉正在使用它的程式，或把專案資料夾加入防毒軟體的排除清單，然後再執行一次指令。（原始錯誤：EBUSY: resource busy or locked, copyfile）
```

**tautology-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/tautology/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/tautology/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**tautology-scan** — `{node} scripts/check-anti-fake-tests.mjs`

```text
check-anti-fake-tests: scanned 1 test file(s), 3 test case(s) (whole project)
  ✗ tests/cart.test.js:1  tautology  "totals: one call written on both sides" — its only assertion(s) are not independent of the code under test: the expected value is the same call as the code under test (same function, same arguments) (see verification-oracle)
  ✗ tests/cart.test.js:4  tautology  "totals: the expected value re-adds the items" — its only assertion(s) are not independent of the code under test: the expected value is recomputed from the same input as the code under test (reduce/map/filter with a callback that uses only its own parameters), so it is not an independent oracle (see verification-oracle)
RESULT: 2 finding(s)
```

**tautology-incomplete** — `{node} scripts/check-anti-fake-tests.mjs --max-files 1`

```text
check-anti-fake-tests: scanned 0 test file(s), 0 test case(s) (whole project)
  · no test files found — nothing was measured
  ! INCOMPLETE — the walk stopped after 1 files and more were left unread. The files above are NOT the whole project; fake tests in the unread part would not be found.
RESULT: INCOMPLETE — the search did not cover everything it should have, so this is NOT a pass
```

**tautology-exempt** — `{node} scripts/check-anti-fake-tests.mjs --json`

```text
{
  "mode": "all",
  "problems": [],
  "incomplete": false,
  "truncated": false,
  "walkLimit": 200000,
  "unreadableDirs": [],
  "testFiles": 5,
  "cases": 8,
  "skippedCases": 0,
  "unparsed": 0,
  "findings": [
    {
      "file": "exempt-demo/tests/smoke.test.js",
      "rule": "no-assertion",
      "line": 5,
      "name": "no reason given",
      "detail": "the body contains nothing that can fail an assertion (an ANTI_FAKE_EXEMPT comment is there but gives no usable reason (at least 8 letters, digits or Chinese characters that are not a placeholder such as TODO), so it is not honored)"
    },
    {
      "file": "tests/cart.test.js",
      "rule": "tautology",
      "line": 1,
      "name": "totals: one call written on both sides",
      "detail": "its only assertion(s) are not independent of the code under test: the expected value is the same call as the code under test (same function, same arguments) (see verification-oracle)",
      "forms": [
        "same-call"
      ],
      "assertions": [
        {
          "line": 2,
          "form": "same-call"
        }
      ]
    },
    {
      "file": "tests/cart.test.js",
      "rule": "tautology",
      "line": 4,
      "name": "totals: the expected value re-adds the items",
      "detail": "its only assertion(s) are not independent of the code under test: the expected value is recomputed from the same input as the code under test (reduce/map/filter with a callback that uses only its own parameters), so it is not an independent oracle (see verification-oracle)",
      "forms": [
        "recomputed"
      ],
      "assertions": [
        {
          "line": 5,
          "form": "recomputed"
        }
      ]
    }
  ],
  "exempted": [
    {
      "file": "exempt-demo/tests/smoke.test.js",
      "rule": "no-assertion",
      "line": 2,
      "name": "hook runs",
      "reason": "the hook only has to not throw on this platform"
    }
  ],
  "unsupported": [],
  "unreadable": [],
  "readFailures": 0
}
```

**std-merge-danger** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**audit-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/r4c-audit/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/r4c-audit/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**audit-health-only** — `uds audit --health`

```text
UDS Audit Report
══════════════════════════════════════════════════

Health Check
────────────────────────────────────────
  ✓ All files intact

No issues found. Your UDS installation is healthy!
```

**audit-format-json** — `uds audit --format json`

```text
{
  "timestamp": "2026-12-24T03:00:45.695Z",
  "udsVersion": "7.2.0-beta.1",
  "nodeVersion": "v22.24.0",
  "health": {
    "status": "OK",
    "issues": [
      {
        "severity": "INFO",
        "component": ".standards/",
        "message": "73 files tracked: 73 intact, 0 modified, 0 missing"
      }
    ]
  },
  "patterns": [],
  "frictions": [
    {
      "standard": "2 recommended core standard(s) not installed (optional)",
      "type": "not-installed",
      "severity": "LOW",
      "diff": "turn-completion-integrity, pipeline-security-gates",
      "suggestion": "uds update --apply --add-standard turn-completion-integrity; uds update --apply --add-standard pipeline-security-gates"
    }
  ],
  "reportUrl": "https://github.com/AsiaOstrich/universal-dev-standards/issues/new?title=%5BAudit%5D+1+frictions&body=%23%23+UDS+Audit+Feedback+%7C+UDS+%E5%AF%A9%E8%A8%88%E5%9B%9E%E9%A5%8B%0A%0A**UDS+Version**%3A+7.2.0-beta.1%0A**Node+Version**%3A+v22.24.0%0A**OS**%3A+darwin+arm64%0A%0A%23%23%23+Friction+Reports%0A-+**2+recommended+core+standard%28s%29+not+installed+%28optional%29**+%E2%80%94+Not-installed%3A+turn-completion-integrity%2C+pipeline-security-gates%0A&labels=audit-friction"
}
```

**audit-quiet** — `uds audit --quiet`

```text
Health: OK | Patterns: 0 | Frictions: 1
```

**audit-score** — `uds audit --score`

```text
Standards Health Score
══════════════════════════════════════════════════

  Overall: 59/100
  Mode:    consumer

  Completeness: 77/100
  Freshness: 100/100
  Consistency: 50/100
  Coverage: 0/100
```

**audit-score-self** — `uds audit --score --self`

```text
Standards Health Score
══════════════════════════════════════════════════

  Overall: 59/100
  Mode:    self

  Completeness: 77/100
  Freshness: 100/100
  Consistency: 50/100
  Coverage: 0/100
```

**audit-score-format-json** — `uds audit --score --format json`

```text
{
  "score": 59,
  "mode": "consumer",
  "dimensions": {
    "completeness": {
      "score": 77,
      "details": {
        "ai_yaml": 56,
        "total": 73
      }
    },
    "freshness": {
      "score": 100,
      "details": {
        "recent_30d": 56,
        "aging_90d": 0,
        "stale_180d": 0,
        "outdated": 0,
        "outdated_list": []
      }
    },
    "consistency": {
      "score": 50,
      "details": {
        "manifest_valid": true,
        "declared": 73,
        "present": 0,
        "total_checkable": 73
      }
    },
    "coverage": {
      "score": 0,
      "details": {
        "has_check_script": 0,
        "total": 73
      }
    }
  },
  "timestamp": "2026-12-24T03:00:47.546Z"
}
```

**audit-score-ci-threshold-met** — `uds audit --score --ci --threshold 0`

```text
59
```

**audit-score-ci-threshold-missed** — `uds audit --score --ci --threshold 101`

```text
59
```

**audit-score-save** — `uds audit --score --save`

```text
Standards Health Score
══════════════════════════════════════════════════

  Overall: 59/100
  Mode:    consumer

  Completeness: 77/100
  Freshness: 100/100
  Consistency: 50/100
  Coverage: 0/100
```

**audit-score-trend** — `uds audit --score --trend`

```text
Standards Health Score
══════════════════════════════════════════════════

  Overall: 59/100
  Mode:    consumer

  Completeness: 77/100
  Freshness: 100/100
  Consistency: 50/100
  Coverage: 0/100

Trend
────────────────────────────────────────
  2026-12-24: 59
```

**audit-patterns-only** — `uds audit --patterns`

```text
UDS Audit Report
══════════════════════════════════════════════════

Patterns Detected (2)
────────────────────────────────────────
  [MEDIUM]   monitoring
           Evidence: monitoring/
           Suggested: New "monitoring" standard
  [MEDIUM]   containerization
           Evidence: Dockerfile
           Suggested: New "containerization" standard

Submit feedback: uds audit --report
```

**audit-effects-finding** — `uds audit --effects --effects-config effects.json`

```text
[effect-boundary] Boundary surface derived from this runtime (not a hand-written allowlist):
                 4 module form(s)  [process-spawn]  roots=child_process,cluster — starts another OS process — the clearest possible cross-process effect
                 4 module form(s)  [filesystem]  roots=fs — reads or writes state that outlives this process
                 6 module form(s)  [network-socket]  roots=net,dgram,tls — opens a socket to something outside this process
                 6 module form(s)  [network-protocol]  roots=http,https,http2 — HTTP family — the usual shape of "call the platform API"
                 4 module form(s)  [name-resolution]  roots=dns — a DNS lookup is itself a round trip out of the process
                 2 module form(s)  [thread-boundary]  roots=worker_threads — worker_threads crosses a scheduling boundary and can hold its own handles
               3 import-free global API(s) present in this runtime: fetch, WebSocket, process.dlopen
               1 global candidate(s) absent here, so not counted: EventSource
               native addon entry is not a builtin family; detected via: a specifier ending in .node / process.dlopen
               total: 26 boundary module forms out of 68 builtins
  ✓ control (positive): a known-real implementation reports 2 boundary hit(s)
  ✓ control (negative): a known-pure computation reports 0 boundary hit(s)
  ✓ control (type-only imports): 2/2 skipped, 0 boundary hit(s) counted
  ✓ control (domain extractor): known concatenated domains extracted 2/2 → *.api.probe-fixture.invalid, *.probe-fixture.invalid
  ✓ control (boundary surface): 26 module forms derived from 68 builtins; every family rule matched at least one
[effect-boundary] Walked 2 source file(s) under <sandbox>/work/r4c-audit-effects
[effect-boundary] 1 declared family/families → 2 member(s), 0 excluded by the families' own exclude globs
               family 'deploy-adapters': include=["src/adapters/*.adapter.js"] matched 2, exclud
... (34 characters omitted) ...
0.5
[effect-boundary] R7-c domain audit: NOT RUN — config declares no `ownedDomains` source.
               This is an opt-in gap, stated loudly on purpose: no domain in this codebase was checked against anything.

[effect-boundary] ✗ 1 effect implementation(s) reach nothing outside this process:
  ✗ [deploy-adapters] src/adapters/pure.adapter.js
      zero boundary hits across its whole reachable graph (1 file(s)) — and its family median is 0.5, so siblings in the same family do reach the outside world
      (corroboration: siblings in this family do reach the outside)

  Three ways out: implement the effect; make it fail honestly (see R7-b — a NOT_IMPLEMENTED
  marker with no success-shaped return is legal and needs no allowlist); or add a baseline row
  with an expiry date and a reason.
```

**audit-effects-clean-json** — `uds audit --effects --effects-config effects.json --format json`

```text
{
  "exitCode": 0,
  "report": [
    "[effect-boundary] Boundary surface derived from this runtime (not a hand-written allowlist):",
    "                 4 module form(s)  [process-spawn]  roots=child_process,cluster — starts another OS process — the clearest possible cross-process effect",
    "                 4 module form(s)  [filesystem]  roots=fs — reads or writes state that outlives this process",
    "                 6 module form(s)  [network-socket]  roots=net,dgram,tls — opens a socket to something outside this process",
    "                 6 module form(s)  [network-protocol]  roots=http,https,http2 — HTTP family — the usual shape of \"call the platform API\"",
    "                 4 module form(s)  [name-resolution]  roots=dns — a DNS lookup is itself a round trip out of the process",
    "                 2 module form(s)  [thread-boundary]  roots=worker_threads — worker_threads crosses a scheduling boundary and can hold its own handles",
    "               3 import-free global API(s) present in this runtime: fetch, WebSocket, process.dlopen",
    "               1 global candidate(s) absent here, so not counted: EventSource",
    "               native addon entry is not a builtin family; detected via: a specifier ending in .node / process.dlopen",
    "               total: 26 boundary module forms out of 68 builtins",
    "  ✓ control (positive): a known-real implementation reports 2 boundary hit(s)",
    "  ✓ control (negative): a known-pure computation reports 0 boundary hit(s)",
    "  ✓ control (type-only imports): 2/2 skipped, 0 boundary hit(s) counted",
    "  ✓ control (domain extractor): known concatenated domains extracted 2/2 → *.api.probe-fixture.invalid, *.probe-fixture.invalid",
    "  ✓ control (boundary surface): 26 module forms derived from 68 builtins; every family rule matched at least one",
    "[effect-boundary] Walked 1 source file(s) under <sandbox>/work/r4c-audit-effects-clean",
    "[effect-boundary] 1 declared family/f
... (4151 characters omitted) ...
        "declaresNotImplemented": false,
              "claimsSuccess": false
            },
            "domains": [
              {
                "host": "example.invalid",
                "registrable": "example.invalid",
                "decidable": true,
                "dynamic": false,
                "why": null,
                "file": "src/adapters/net.adapter.js"
              }
            ],
            "verdict": "GREEN",
            "reason": "1 boundary hit(s) across 1 file(s)"
          }
        ],
        "median": 1,
        "hasControlGroup": true
      }
    ],
    "domainAudit": {
      "requested": false,
      "owned": {
        "ok": false,
        "reason": "not-declared"
      },
      "extracted": 1,
      "violations": [],
      "undecidable": []
    }
  }
}
```

**audit-effects-config-missing** — `uds audit --effects --effects-config no-such-config.json`

```text
[effect-boundary] FATAL: no effect-family config at <sandbox>/work/r4c-audit-effects-missing/no-such-config.json
  This gate asks whether each implementation of an effect interface reaches
  anything outside this process. It cannot answer that without being told
  which implementations form a family.

  Declare them by glob in .uds/effect-boundary.json (or pass --effects-config <path>):
    { "families": [ { "name": "deploy-adapters",
                      "include": ["src/**/adapters/*.adapter.ts"] } ] }

  Declared by glob, not by a list of filenames: a glob keeps matching the
  adapter nobody has written yet, which is the one this gate exists to catch.

  Exiting 2 (cannot measure), not 0. A gate with nothing to check must not print a green tick.
```

**audit-health-missing-file** — `uds audit --health`

```text
UDS Audit Report
══════════════════════════════════════════════════

Health Check
────────────────────────────────────────
  ⚠ anti-hallucination.ai.yaml: Standard file listed in manifest but missing from .standards/
       Fix: Run `uds check --restore-missing` to restore
  ⚠ .standards/anti-hallucination.ai.yaml: File missing (tracked in manifest)
       Fix: Run `uds check --restore-missing` to restore

Submit feedback: uds audit --report
```

**config-set-project** — `uds config set demo.flag hello`

```text
Configuration updated (project): demo.flag = hello
```

**config-get** — `uds config get demo.flag`

```text
hello
```

**config-list** — `uds config list`

```text
Current Configuration:
{
  "ui": {
    "language": "en",
    "emoji": true
  },
  "hitl": {
    "threshold": 2
  },
  "vibe-coding": {
    "enabled": false
  },
  "updateCheck": {
    "enabled": true,
    "intervalMs": 86400000
  },
  "demo": {
    "flag": "hello"
  }
}
```

**config-yes-shows-configuration** — `uds config --yes`

```text
Current Configuration:
{
  "ui": {
    "language": "en",
    "emoji": true
  },
  "hitl": {
    "threshold": 2
  },
  "vibe-coding": {
    "enabled": false
  },
  "updateCheck": {
    "enabled": true,
    "intervalMs": 86400000
  },
  "demo": {
    "flag": "hello"
  }
}
```

**config-set-global** — `uds config set demo.scope from-global --global`

```text
Configuration updated (global): demo.scope = from-global
```

**config-get-reads-global** — `uds config get demo.scope`

```text
from-global
```

**hitl-check-blocks-in-noninteractive** — `uds hitl check --op "npm install left-pad"`

```text
HITL Checkpoint triggered in non-interactive mode.
   Operation: npm install left-pad
   Action: Blocked (Safety First)
❌ Denied
```

**hitl-check-requires-op** — `uds hitl check`

```text
Error: --op <operation> is required
```

**hitl-config-raises-threshold** — `uds config set hitl.threshold 4 --global`

```text
Configuration updated (global): hitl.threshold = 4
```

**hitl-check-approves-under-raised-threshold** — `uds hitl check --op "npm install left-pad"`

```text
✅ Approved
```

**config-init-vibe-mode** — `uds config init --vibe-mode --yes`

```text
Vibe Coding Configuration
Configure UDS for natural language-driven development


Applying preset: Balanced (Recommended)
──────────────────────────────────────────────────
  hitl.threshold: 2
  vibe-coding.enabled: true
  vibe-coding.micro-specs.require-confirmation: true
  vibe-coding.auto-sweep.enabled: true
  vibe-coding.auto-sweep.trigger: session-end
  vibe-coding.standards-injection.mode: soft
──────────────────────────────────────────────────

Vibe Coding mode enabled!

Next steps:
  • Generate specs: uds spec create "your idea"
  • Clean up code: /sweep (AI assistant skill)
  • Explore recipes: uds quickstart
```

**config-init-project** — `uds init -y --skills-location none --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**config-type-skills** — `uds config --type skills --ai-tool claude-code --skills-location project --yes`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: none
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

- Installing Skills for Claude Code (project level)...
Skills installed for Claude Code
```

**config-experimental** — `uds config --type skills --ai-tool claude-code --skills-location project --yes -E`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: none
  Methodology: TDD [Experimental]
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

- Installing Skills for Claude Code (project level)...
Skills installed for Claude Code
```

**configure-init-project** — `uds init -y --skills-location none --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**configure-type-skills** — `uds configure --type skills --ai-tool claude-code --skills-location project --yes`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: none
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

- Installing Skills for Claude Code (project level)...
Skills installed for Claude Code
```

**configure-experimental** — `uds configure --type skills --ai-tool claude-code --skills-location project --yes -E`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: none
  Methodology: TDD [Experimental]
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

- Installing Skills for Claude Code (project level)...
Skills installed for Claude Code
```

**agent-list** — `uds agent list`

```text
📦 UDS Agents
──────────────────────────────────────────────────

Available Agents:

  ● code-architect
    Software architecture specialist for system design and te...
    Expertise: system-design, api-design, database-modeling, design-patterns, scalability, microservices

  ● doc-writer
    Documentation specialist for technical writing, API docs,...
    Expertise: technical-writing, api-documentation, user-guides, readme-creation, changelog-writing, architecture-docs

  ◇ reviewer
    Code review specialist for quality assessment, security a...
    Expertise: code-review, security-analysis, best-practices, performance-review, maintainability

  ● spec-analyst
    Specification analysis specialist for requirement extract...
    Expertise: requirement-analysis, specification-writing, user-stories, acceptance-criteria, reverse-engineering, domain-modeling

  ● test-specialist
    Testing strategy specialist for test design, coverage ana...
    Expertise: test-strategy, tdd, bdd, unit-testing, integration-testing, e2e-testing, coverage-analysis

──────────────────────────────────────────────────
Supported AI Tools:

  ● Claude Code [task]
  ● OpenCode [task]
  ○ Cursor [inline]
  ○ Cline [inline]
  ● Roo Code [task]
  ○ OpenAI Codex [inline]
  ○ GitHub Copilot [inline]
  ○ Windsurf [inline]
  ○ Gemini CLI [inline]

Legend:
  ● Full Task tool support (subagent execution)
  ○ Inline mode (context injection)
```

**agent-info** — `uds agent info code-architect`

```text
📦 Agent: code-architect
──────────────────────────────────────────────────

Name: code-architect
Role: specialist
Version: 1.1.0

Description:
Software architecture specialist for system design and technical planning. Use when: designing systems, planning architecture, evaluating patterns, creating technical proposals. Keywords: architecture, system design, design patterns, technical design, API design, database modeling, 架構, 系統設計, 技術設計.

Expertise:
  • system-design
  • api-design
  • database-modeling
  • design-patterns
  • scalability
  • microservices

Allowed Tools:
  ✓ Read
  ✓ Glob
  ✓ Grep
  ✓ Bash(git:*)
  ✓ WebFetch
  ✓ WebSearch

Disallowed Tools:
  ✗ Write
  ✗ Edit

Skill Dependencies:
  • spec-driven-dev
  • project-structure-guide

Triggers:
  Keywords: architecture, system design, design pattern, scalability, API design, database schema, 架構設計, 系統設計
  Commands: /architect
```

**agent-install-project** — `uds agent install code-architect --yes`

```text
📦 Install UDS Agents
──────────────────────────────────────────────────

Installing agents for Claude Code...

✓ Installed 1 agent(s)
  ✓ code-architect

Location: <sandbox>/work/r4c-agent/.claude/agents/

Agents will be executed as subagents using Task tool.
```

**agent-install-tool** — `uds agent install test-specialist --tool opencode --yes`

```text
📦 Install UDS Agents
──────────────────────────────────────────────────

Installing agents for OpenCode...

✓ Installed 1 agent(s)
  ✓ test-specialist

Location: <sandbox>/work/r4c-agent/.opencode/agents/

Agents will be executed as subagents using Task tool.
```

**agent-install-global** — `uds agent install doc-writer --global --yes`

```text
📦 Install UDS Agents
──────────────────────────────────────────────────

Installing agents for Claude Code...

✓ Installed 1 agent(s)
  ✓ doc-writer

Location: <sandbox>/home/r4c-agent/.claude/agents

Agents will be executed as subagents using Task tool.
```

**agent-list-installed** — `uds agent list --installed`

```text
📦 UDS Agents
──────────────────────────────────────────────────

Available Agents:

  ● code-architect
    Software architecture specialist for system design and te...
    Expertise: system-design, api-design, database-modeling, design-patterns, scalability, microservices

  ● doc-writer
    Documentation specialist for technical writing, API docs,...
    Expertise: technical-writing, api-documentation, user-guides, readme-creation, changelog-writing, architecture-docs

  ◇ reviewer
    Code review specialist for quality assessment, security a...
    Expertise: code-review, security-analysis, best-practices, performance-review, maintainability

  ● spec-analyst
    Specification analysis specialist for requirement extract...
    Expertise: requirement-analysis, specification-writing, user-stories, acceptance-criteria, reverse-engineering, domain-modeling

  ● test-specialist
    Testing strategy specialist for test design, coverage ana...
    Expertise: test-strategy, tdd, bdd, unit-testing, integration-testing, e2e-testing, coverage-analysis

──────────────────────────────────────────────────
Installation Status:

  Claude Code [task]
    ✓ Project: 1 agents
    ✓ User: 1 agents

  OpenCode [task]
    ✓ Project: 1 agents

──────────────────────────────────────────────────
Supported AI Tools:

  ● Claude Code [task]
  ● OpenCode [task]
  ○ Cursor [inline]
  ○ Cline [inline]
  ● Roo Code [task]
  ○ OpenAI Codex [inline]
  ○ GitHub Copilot [inline]
  ○ Windsurf [inline]
  ○ Gemini CLI [inline]

Legend:
  ● Full Task tool support (subagent execution)
  ○ Inline mode (context injection)
```

**agent-install-no-pinned-model** — `uds agent install all --tool claude-code --yes`

```text
📦 Install UDS Agents
──────────────────────────────────────────────────

Installing agents for Claude Code...

✓ Installed 5 agent(s)
  ✓ code-architect
  ✓ doc-writer
  ✓ reviewer
  ✓ spec-analyst
  ✓ test-specialist

Location: <sandbox>/work/agent-no-pinned-model/.claude/agents/

Agents will be executed as subagents using Task tool.
```

**ai-context-init** — `uds ai-context init --yes`

```text
🤖 AI Context Configuration Generator
──────────────────────────────────────────────────


✅ Created .ai-context.yaml
   <sandbox>/work/r4c-ai-context-init/.ai-context.yaml

Configuration Summary:
  Project: r4c-ai-context-init
  Type: web-app
  Language: typescript
  Modules: 2 detected

Detected Modules:
  • api - src/api/
  • db - src/db/

Next steps:
  1. Review and customize .ai-context.yaml
  2. Add module descriptions
  3. Create QUICK-REF.md files for key modules
```

**ai-context-init-keeps-existing** — `uds ai-context init --yes`

```text
🤖 AI Context Configuration Generator
──────────────────────────────────────────────────

⚠️  .ai-context.yaml already exists.
   Use --force to overwrite.
```

**ai-context-init-force** — `uds ai-context init --force --yes`

```text
🤖 AI Context Configuration Generator
──────────────────────────────────────────────────


✅ Created .ai-context.yaml
   <sandbox>/work/r4c-ai-context-force/.ai-context.yaml

Configuration Summary:
  Project: r4c-ai-context-force
  Type: web-app
  Language: typescript
  Modules: 0 detected

Next steps:
  1. Review and customize .ai-context.yaml
  2. Add module descriptions
  3. Create QUICK-REF.md files for key modules
```

**ai-context-validate-valid** — `uds ai-context validate`

```text
🔍 Validating .ai-context.yaml
──────────────────────────────────────────────────

✅ Configuration is valid!
```

**ai-context-validate-verbose** — `uds ai-context validate --verbose`

```text
🔍 Validating .ai-context.yaml
──────────────────────────────────────────────────

✅ Configuration is valid!

Configuration:
version: 1.0.0
project:
  name: acme
  type: web-app
  primary-language: typescript
modules:
  - name: api
    path: src/api/
    description: HTTP layer
    dependencies:
      - db
    priority: high
  - name: db
    path: src/db/
    description: storage
    dependencies: []
    priority: low
documentation:
  quick-ref: QUICK-REF.md
context-strategy:
  max-chunk-size: 50000
  analysis-pattern: hierarchical
```

**ai-context-validate-invalid** — `uds ai-context validate`

```text
🔍 Validating .ai-context.yaml
──────────────────────────────────────────────────

❌ 3 error(s):
   • Missing project.name
   • Module 0: missing path
   • context-strategy.analysis-pattern must be one of: hierarchical, parallel, sequential
```

**ai-context-graph** — `uds ai-context graph`

```text
📊 Module Dependency Graph
──────────────────────────────────────────────────

Modules:
  ● api
    Path: src/api/
    Desc: HTTP layer
    Deps: db

  ● db
    Path: src/db/
    Desc: storage
```

**ai-context-graph-mermaid** — `uds ai-context graph --mermaid`

```text
📊 Module Dependency Graph
──────────────────────────────────────────────────

Modules:
  ● api
    Path: src/api/
    Desc: HTTP layer
    Deps: db

  ● db
    Path: src/db/
    Desc: storage

──────────────────────────────────────────────────
Mermaid Diagram:

'''mermaid
graph TD
    api[api] --> db[db]
    db[db]
'''
```

**release-help-manual** — `uds --ui-lang zh-tw release`

```text
uds release — 版本發布管理
────────────────────────────────────────
  目前模式: manual

  可用子命令:
    promote <version>     RC → Stable 晉升
    deploy <env>          記錄部署紀錄
    deploy <env> --result  更新測試結果
    manifest              產生 build-manifest.json
    verify [--artifact <path>]  驗證 manifest 一致性（含 checksum 比對）
```

**release-promote** — `uds --ui-lang zh-tw release promote 1.2.0`

```text
Release Promote: RC → Stable
────────────────────────────────────────
  目前版本: 1.2.0-rc.1
  晉升目標: 1.2.0

這個指令不會建立晉升紀錄，也不會建立 Git tag；它只列出下一步要執行的事。

下一步（由你執行）:
  1. 更新版本檔案為 1.2.0
  2. git tag v1.2.0
  3. 從此 commit 重新打包
  4. 執行 uds release deploy production 記錄部署
```

**release-promote-creates-no-tag** — `{node} tag-count.mjs`

```text
tags: 0
```

**release-deploy-staging** — `uds --ui-lang zh-tw release deploy staging`

```text
✓ 已記錄部署: 1.2.0-rc.1 → staging
  部署者: unknown
  時間: 2026-12-24T03:01:06.927Z

後續步驟:
  測試完成後執行:
  uds release deploy staging --result passed
```

**release-deploy-result** — `uds --ui-lang zh-tw release deploy staging --result passed`

```text
✓ 已更新 1.2.0-rc.1 在 staging 的結果: passed
```

**release-manifest-checksum** — `uds --ui-lang zh-tw release manifest --checksum e45f458d1f60c197d80e68c904a2bfe5ba90f7f439d01423977f72a458c8c5cb`

```text
✓ build-manifest.json 已產生
  版本: 1.2.0-rc.1
  Commit: f49fc38
  分支: master
  建置者: unknown
  時間: 2026-12-24T03:01:07.810Z
```

**release-verify-artifact** — `uds --ui-lang zh-tw release verify --artifact app.bin`

```text
✓ Manifest 驗證通過
  版本: 1.2.0-rc.1
  Commit: f49fc38 (一致)
  Checksum: e45f458d1f60c197d80e68c904a2bfe5ba90f7f439d01423977f72a458c8c5cb (一致)
  Staging: 已通過 ✓
```

**release-verify-wrong-artifact** — `uds --ui-lang zh-tw release verify --artifact other.bin`

```text
✗ Manifest 驗證失敗
  - checksum mismatch: manifest records "e45f458d1f60c197d80e68c904a2bfe5ba90f7f439d01423977f72a458c8c5cb", artefact computes to "2141a1a59aa3d27d0ee1df3c1bc8f13c9f838b3f64738df0b2809223d2414f44"
  Staging: 已通過 ✓
```

**release-verify-missing-artifact** — `uds --ui-lang zh-tw release verify --artifact not-there.bin`

```text
找不到 artifact：not-there.bin
```

**mcp-serve-answers-requests** — `uds mcp serve`

```text
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"uds-design-standards","version":"1.0.0"}}}
{"jsonrpc":"2.0","id":2,"result":{"tools":[{"name":"get_design_token","description":"Get the DESIGN.md content for a project, or return the UDS DESIGN.md template if not found","inputSchema":{"type":"object","properties":{"project_path":{"type":"string","description":"Absolute or relative path to the project root"}},"required":["project_path"]}},{"name":"get_design_standards","description":"Get the UDS frontend design standards (frontend-design-standards.ai.yaml)","inputSchema":{"type":"object","properties":{}}},{"name":"validate_design_token","description":"Validate a DESIGN.md file against UDS frontend design standards","inputSchema":{"type":"object","properties":{"design_md_path":{"type":"string","description":"Path to the DESIGN.md file to validate"}},"required":["design_md_path"]}}]}}
{"jsonrpc":"2.0","id":3,"result":{"content":[{"type":"text","text":"# Frontend Design Standards - AI Optimized\n# Source: core/frontend-design-standards.md\n# Based on: DEC-029 (awesome-design-md, MIT), DEC-030 (OpenAI Frontend Guide)\n# Inspired by: heydamir/unslop (CC BY 4.0), felipebasurto/unslop-ui (MIT) — mechanisms only, rule text is original\n# Version: 1.2.0\n\nid: frontend-design-standards\nmeta:\n  version: \"1.2.0\"\n  updated: \"2026-12-23\"\n  source: core/frontend-design-standards.md\n  description: |\n    DESIGN.md 前端設計標準：9 段結構、語義色彩 token、字體角色、\n    間距比例、UI 硬性約束與 anti-pattern 清單。\n    適用所有含前端介面的專案。\n    v1.1.0 新增選填擴充：YAML frontmatter token 註冊表 +\n    {category.token} 內插語法 + components 結構化綁定\n    （借鑑 DEC-029 上游演化，Trial，不影響既有 5-token 治理收斂）。\n    v1.2.0 新增「AI 味徵兆」(taste_signals)：8 條程式可偵測徵兆（T1–T8，附可 grep 樣式）、\n    5 條需人判斷徵兆（J1–J5）、真實狀態判準，以及 DESIGN.md 選用段落 taste_off。\n    僅為警告與建議，不是硬性失敗條件；誤判率尚未量測。\n\n# DESIGN.md 必填 9 段結構\ndesign_md_sections:\n  - id: visual-theme\n    name: Visual Theme & Mood\n    required: true\n 
... (20260 characters omitted) ...
 / sm：單欄佈局\n- md+：多欄佈局\n- 行動裝置觸控目標最小 **44×44px**\n- 導覽列在 sm 以下收合為漢堡選單或底部導覽列\n- [填入：其他專案特定的響應式規則]\n\n---\n\n## 9. Agent Prompt References\n\n<!-- FILL: AI Agent 快速讀取的設計意圖摘要。\nAI Agent 應優先讀取此段落作為生成 UI 的整體定向。\nStyle Summary 限 1–2 句，Key Constraints 使用條列式。 -->\n\n### Style Summary\n\n[填入 1–2 句描述整體設計意圖。例：\n「深色、簡約、以數據為核心的介面。專業美學，優先考慮資訊清晰度而非裝飾性。」]\n\n### Key Constraints for AI Generation\n\n- 所有顏色必須使用語義 token 名稱（background, surface, accent），禁止在元件中硬編碼 hex 值\n- 每頁只有 1 個 H1；區段數量 ≤ 6\n- `accent` 是唯一允許的強調色\n- [填入：其他最關鍵的設計約束]\n\n### Tone\n\n[填入設計應帶給使用者的感受。例：「沉穩、自信、技術感。類似 Linear 或 Vercel 的 Dashboard 美學。」]\n"}]}}
{"jsonrpc":"2.0","id":5,"result":{"content":[{"type":"text","text":"{\n  \"valid\": true,\n  \"missing_sections\": [],\n  \"warnings\": []\n}"}]}}

UDS MCP Design Standards Server started (stdio)
```

**mcp-serve-root-option-is-refused** — `uds mcp serve --root elsewhere`

```text
error: unknown option '--root'
```

**list-every-counted-standard-is-shown** — `{node} list-total.mjs {bin}`

```text
listed 163 of 163 standards
```

**list-shows-every-category** — `uds list`

```text
Universal Development Standards
──────────────────────────────────────────────────
Version: 7.2.0-beta.1

Skill (41)
  Anti-Hallucination Guidelines → ai-collaboration-standards
       core/anti-hallucination.md
  AI-Friendly Architecture → ai-friendly-architecture
       core/ai-friendly-architecture.md
  Commit Message Guide → commit-standards
       core/commit-message-guide.md
  Code Check-in Standards → checkin-assistant
       core/checkin-standards.md
  Spec-Driven Development → spec-driven-dev
       core/spec-driven-development.md
  Code Review Checklist → code-review-assistant
       core/code-review-checklist.md
  Git Workflow Guide → git-workflow-guide
       core/git-workflow.md
  Semantic Versioning → release-standards
       core/versioning.md
  Changelog Standards → release-standards
       core/changelog-standards.md
  Testing Standards → testing-guide
       core/testing-standards.md
  Full Coverage Testing Standards → testing-guide
       core/full-coverage-testing.md
  Documentation Structure → documentation-guide
       core/documentation-structure.md
  AI Instruction File Standards → ai-instruction-standards
       core/ai-instruction-standards.md
  Project Structure → project-structure-guide
       core/project-structure.md
  Error Code Standards → error-code-guide
       core/error-code-standards.md
  Logging Standards → logging-guide
       core/logging-standards.md
  Test Completeness Dimensions → test-coverage-assistant
       core/test-completeness-dimensions.md
  Flow-Based Testing → e2e-assistant
       core/flow-based-testing.md
  Mock Boundary Standards → testing-guide
       core/mock-boundary.md
  Security Testing Standards → security-scan-assistant
       core/security-testing.md
  Mutation Testing Standards → test-coverage-assistant
       core/mutation-testing.md
  Test-Driven Development → tdd-assistant
       core/test-driven-development.md
  Behavior-Driven Development → bdd-assistant
       core/behavior-driven-development.md
... (9470 characters omitted) ...
ructions
       integrations/github-copilot/copilot-instructions.md
  Cursor Rules
       integrations/cursor/.cursorrules
  Windsurf Rules
       integrations/windsurf/.windsurfrules
  Cline Rules
       integrations/cline/.clinerules
  Google Antigravity Instructions
       integrations/google-antigravity/AGENTS.md
  OpenSpec Integration
       integrations/openspec/
  Spec Kit Integration
       integrations/spec-kit/

Template (1)
  Migration Plan Template
       templates/migration-template.md
       Applies to: Migration projects

──────────────────────────────────────────────────
Total: 163 standards (37 with Skills, 126 reference-only)

Run `uds init` to adopt standards in your project.
See: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md
```

**list-category-core** — `uds list --category core`

```text
Universal Development Standards
──────────────────────────────────────────────────
Version: 7.2.0-beta.1

Category: Core Standard
Core development standards that apply across projects: governance, agent behavior, observability, workflow discipline. Not installed by uds init.

Core Standard (60)
  Governance Layer Standard
       core/governance-layer.md
  Anti-Sycophancy Prompting Standards
       core/anti-sycophancy-prompting.md
  Agent Behavior Discipline
       core/agent-behavior-discipline.md
  Turn Completion Integrity
       core/turn-completion-integrity.md
  Flow Audit Standard
       core/flow-audit.md
  Observability Standards
       core/observability-standards.md
  SLO Standards
       core/slo-standards.md
  Alerting Standards
       core/alerting-standards.md
  Runbook Standards
       core/runbook-standards.md
  Postmortem Standards
       core/postmortem-standards.md
  Tech Debt Management Standards
       core/tech-debt-standards.md
  Feature Flag Standards
       core/feature-flag-standards.md
  Environment Standards
       core/environment-standards.md
  Containerization Standards
       core/containerization-standards.md
  Deprecation & Sunset Standards
       core/deprecation-standards.md
  Knowledge Transfer Standards
       core/knowledge-transfer-standards.md
  Test Data Management Standards
       core/test-data-standards.md
  Chaos Engineering Standards
       core/chaos-engineering-standards.md
  Supply Chain Security Standards
       core/supply-chain-security-standards.md
  Estimation Standards
       core/estimation-standards.md
  Design Document Standards
       core/design-document-standards.md
  Privacy Standards
       core/privacy-standards.md
  Frontend Design Standards
       core/frontend-design-standards.md
  Dual-Phase LLM Output Standard
       core/dual-phase-output.md
  Circuit Breaker Standard
       core/circuit-breaker.md
  Token Budget Zone Standard
       core/token-budget.md
  Security Decision Standard
       core/
... (1736 characters omitted) ...
ontract.md
  Data Pipeline Standards
       core/data-pipeline.md
  Infrastructure as Code Design Principles
       core/iac-design-principles.md
  Container Image Build and Security Standards
       core/container-image-standards.md
  Secret Management and Credential Hygiene Standards
       core/secret-management-standards.md
  Product Requirements Document Standards
       core/prd-standards.md
  Product Metrics Framework Standards
       core/product-metrics-standards.md
  User Story Mapping Standards
       core/user-story-mapping.md

──────────────────────────────────────────────────
Total: 60 standards (0 with Skills, 60 reference-only)

Run `uds init` to adopt standards in your project.
See: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md
```

**list-category-skill-filters** — `uds list --category skill`

```text
Universal Development Standards
──────────────────────────────────────────────────
Version: 7.2.0-beta.1

Category: Skill
Standards implemented as Claude Code Skills. Install the skill for interactive AI assistance.

Skill (41)
  Anti-Hallucination Guidelines → ai-collaboration-standards
       core/anti-hallucination.md
  AI-Friendly Architecture → ai-friendly-architecture
       core/ai-friendly-architecture.md
  Commit Message Guide → commit-standards
       core/commit-message-guide.md
  Code Check-in Standards → checkin-assistant
       core/checkin-standards.md
  Spec-Driven Development → spec-driven-dev
       core/spec-driven-development.md
  Code Review Checklist → code-review-assistant
       core/code-review-checklist.md
  Git Workflow Guide → git-workflow-guide
       core/git-workflow.md
  Semantic Versioning → release-standards
       core/versioning.md
  Changelog Standards → release-standards
       core/changelog-standards.md
  Testing Standards → testing-guide
       core/testing-standards.md
  Full Coverage Testing Standards → testing-guide
       core/full-coverage-testing.md
  Documentation Structure → documentation-guide
       core/documentation-structure.md
  AI Instruction File Standards → ai-instruction-standards
       core/ai-instruction-standards.md
  Project Structure → project-structure-guide
       core/project-structure.md
  Error Code Standards → error-code-guide
       core/error-code-standards.md
  Logging Standards → logging-guide
       core/logging-standards.md
  Test Completeness Dimensions → test-coverage-assistant
       core/test-completeness-dimensions.md
  Flow-Based Testing → e2e-assistant
       core/flow-based-testing.md
  Mock Boundary Standards → testing-guide
       core/mock-boundary.md
  Security Testing Standards → security-scan-assistant
       core/security-testing.md
  Mutation Testing Standards → test-coverage-assistant
       core/mutation-testing.md
  Test-Driven Development → tdd-assistant
       core/test
... (1042 characters omitted) ...
 Debugging Workflow
       core/systematic-debugging.md
  AI Model Selection Strategy
       core/model-selection.md
  Agent Dispatch & Parallel Coordination
       core/agent-dispatch.md
  Class-Level Fix Standard
       core/class-level-fix.md
  Verification Evidence Standard
       core/verification-evidence.md
  Architecture Decision Records → adr-assistant
       core/adr-standards.md
  Retrospective Standards → retrospective-assistant
       core/retrospective-standards.md
  Git Push Safety Gates → push
       core/push-standards.md

──────────────────────────────────────────────────
Total: 41 standards (36 with Skills, 5 reference-only)

Run `uds init` to adopt standards in your project.
See: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md
```

**list-category-unknown** — `uds list --category no-such-category`

```text
Universal Development Standards
──────────────────────────────────────────────────
Version: 7.2.0-beta.1

Error: Unknown category 'no-such-category'
Valid categories: skill, reference, core, testing, security, deployment, operations, extension, integration, template
```

**lint-text-report** — `uds lint`

```text
Spec Lint
──────────────────────────────────────────────────
  掃描 3 份 spec（./specs/）

  ✓ SPEC-001-alpha: 17 effective lines (pass)
  ✗ SPEC-002-beta: 1 broken dependency: SPEC-999-missing; 17 effective lines (pass)
  ⚠ SPEC-003-long: 323 effective lines (warn)

  1 pass, 1 warn, 1 fail
```

**lint-json-report** — `uds lint --json`

```text
{
  "summary": {
    "pass": 1,
    "warn": 1,
    "fail": 1
  },
  "results": [
    {
      "specId": "SPEC-001-alpha",
      "status": "pass",
      "message": "17 effective lines (pass)"
    },
    {
      "specId": "SPEC-002-beta",
      "status": "fail",
      "message": "1 broken dependency: SPEC-999-missing; 17 effective lines (pass)"
    },
    {
      "specId": "SPEC-003-long",
      "status": "warn",
      "message": "323 effective lines (warn)"
    }
  ]
}
```

**lint-no-specs-folder** — `uds lint`

```text
Spec Lint
──────────────────────────────────────────────────
  查無 spec 目錄（./specs/ 不存在）
  沒有東西被掃描——這不代表沒有問題，代表沒有檢查。
```

**fix-standard-applies-fixer** — `uds fix -s demo-structure`

```text
Attempting to fix violations for: demo-structure
──────────────────────────────────────────────────
✓  Fix applied successfully!
```

**fix-json-reports-fixed** — `uds fix -s demo-structure --json`

```text
{
  "success": true,
  "message": "Fix applied and verified successfully.",
  "status": "fixed"
}
```

**fix-needs-standard** — `uds fix`

```text
Error: --standard is required
```

**r4a-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/r4a-simulate/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/r4a-simulate/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**simulate-json-pass** — `uds simulate -s commit-message -i "feat(api): add dept endpoint" --json`

```text
{
  "status": "pass",
  "success": true,
  "message": "Simulation passed",
  "details": "Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length\nNot checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option"
}
```

**simulate-json-fail** — `uds simulate -s commit-message -i "add new dept api" --json`

```text
{
  "status": "fail",
  "success": false,
  "message": "Simulation failed: the input does not comply",
  "details": "- The first line is not in the form <type>(<scope>): <subject> (scope is optional).\nChecked: header format <type>(<scope>): <subject>; rule subject-max-length\nNot checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option"
}
```

**report-adoption-table** — `uds report`

```text
UDS Hook Telemetry Report
══════════════════════════════════════════════════
Total executions: 3

Standard                 Executions  Pass Rate  Avg Duration
──────────────────────────────────────────────────
commit-message           2           50.0%      20ms
testing                  1           100.0%     100ms

Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數
══════════════════════════════════════════════════
No data / 沒有資料: the skill-use hook is not installed (uds update --with-hooks, with ai-instruction-standards installed).
```

**report-no-telemetry** — `uds report`

```text
No telemetry data available. Run hooks to generate data.

Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數
══════════════════════════════════════════════════
No data / 沒有資料: the skill-use hook is not installed (uds update --with-hooks, with ai-instruction-standards installed).
```

**deps-path-reports-drift** — `{node} stub-registry.mjs {bin} deps --path proj`

```text
demo — 4 runtime dependencies checked

  1 tested ≠ resolves:
    alpha  ^1.0.0  tested=1.0.0  resolves=1.2.0

  Your lockfile pins the tested column.
  If you publish this package, that column reaches nobody — a published
  package ships no lockfile, so consumers resolve the ranges themselves.
  If instead you ship the lockfile with the artifact (a container image,
  a deployed service), the third column is what the next lockfile
  regeneration pulls in — unreviewed, and by whoever happens to run it.

stand-in registry: most requests at once = 4
```

**deps-json-output** — `{node} stub-registry.mjs {bin} deps --path proj --json`

```text
{
  "root": "proj",
  "packageName": "demo",
  "hasLockfile": true,
  "workspaces": [],
  "examined": 4,
  "consistent": 3,
  "drifted": [
    {
      "name": "alpha",
      "range": "^1.0.0",
      "kind": "dependencies",
      "workspace": "demo",
      "workspaceDir": null,
      "locked": "1.0.0",
      "resolved": "1.2.0",
      "native": {
        "native": false,
        "reasons": []
      },
      "error": null
    }
  ],
  "unverifiable": [],
  "unpinnedNative": [],
  "foreignLockfile": null,
  "clean": false
}
stand-in registry: most requests at once = 4
```

**deps-concurrency-limits-lookups** — `{node} stub-registry.mjs {bin} deps --path proj --concurrency 1`

```text
demo — 4 runtime dependencies checked

  1 tested ≠ resolves:
    alpha  ^1.0.0  tested=1.0.0  resolves=1.2.0

  Your lockfile pins the tested column.
  If you publish this package, that column reaches nobody — a published
  package ships no lockfile, so consumers resolve the ranges themselves.
  If instead you ship the lockfile with the artifact (a container image,
  a deployed service), the third column is what the next lockfile
  regeneration pulls in — unreviewed, and by whoever happens to run it.

stand-in registry: most requests at once = 1
```

**deps-default-looks-up-in-parallel** — `{node} stub-registry.mjs {bin} deps --path proj`

```text
demo — 4 runtime dependencies checked

  1 tested ≠ resolves:
    alpha  ^1.0.0  tested=1.0.0  resolves=1.2.0

  Your lockfile pins the tested column.
  If you publish this package, that column reaches nobody — a published
  package ships no lockfile, so consumers resolve the ranges themselves.
  If instead you ship the lockfile with the artifact (a container image,
  a deployed service), the third column is what the next lockfile
  regeneration pulls in — unreviewed, and by whoever happens to run it.

stand-in registry: most requests at once = 4
```

**spec-create-yes-confirms** — `uds spec new "Add login page" --scope backend --output docs/specs --yes`

```text
Micro-Spec Generation
Analyzing your intent...

- Generating micro-spec...
✔ Micro-spec generated

──────────────────────────────────────────────────
## Micro-Spec: Add login page

**Status**: draft
**Created**: 2026-12-24
**Type**: feature
**Spec Mode**: standard
**Depends On**: none

**Intent**: Add login page

**Scope**: backend

**Acceptance**:
- [ ] Feature implemented as described
- [ ] No regressions introduced
- [ ] Add login page

**Confirmed**: No

──────────────────────────────────────────────────

Spec auto-confirmed.

Saved to: <sandbox>/work/spec-create-yes-confirms/docs/specs/SPEC-001-add-login-page.md
Spec ID: SPEC-001-add-login-page
```

**spec-list-status-filter** — `uds spec ls --status draft --output docs/specs`

```text
Micro-Specs

──────────────────────────────────────────────────────────────────────
ID                                 Status      Type      Title
──────────────────────────────────────────────────────────────────────
SPEC-001-login-page                draft       feature   Login page
──────────────────────────────────────────────────────────────────────
Total: 1
```

**spec-show-prints-spec** — `uds spec show SPEC-002-export-report --output docs/specs`

```text
## Micro-Spec: Export report

**Status**: confirmed
**Created**: 2026-10-01
**Type**: feature
**Spec Mode**: standard
**Depends On**: none

**Intent**: Export report

**Scope**: backend

**Acceptance**:

**Confirmed**: Yes
```

**spec-show-unknown-id** — `uds spec show SPEC-404-nothing --output docs/specs`

```text
Spec not found: SPEC-404-nothing
```

**spec-confirm-marks-confirmed** — `uds spec confirm SPEC-001-login-page --output docs/specs`

```text
Spec confirmed and ready for implementation!
Spec ID: SPEC-001-login-page
```

**spec-archive-moves-to-archive** — `uds spec archive SPEC-002-export-report --output docs/specs`

```text
Spec archived successfully.
```

**spec-delete-yes-removes-file** — `uds spec rm SPEC-001-login-page --yes --output docs/specs`

```text
Spec deleted.
```

**spec-delete-unknown-id** — `uds spec delete SPEC-404-nothing --yes --output docs/specs`

```text
Spec not found: SPEC-404-nothing
```

**spec-delete-unknown-id-does-not-ask** — `uds spec delete SPEC-404-nothing --output docs/specs`

```text
Spec not found: SPEC-404-nothing
```

**spec-search-finds-active-and-archived** — `uds spec search login --output docs/specs`

```text
Found 2 spec(s) matching "login":

  SPEC-000-old-login [archived] Old login flow
  SPEC-001-login-page [draft] Login page
```

**spec-search-archived-only** — `uds spec search login --archived --output docs/specs`

```text
Found 1 spec(s) matching "login":

  SPEC-000-old-login [archived] Old login flow
```

**spec-split-too-few-criteria** — `uds spec split SPEC-001-small --output docs/specs`

```text
Spec SPEC-001-small has 1 AC(s) — too few to split.
```

**spec-split-unknown-id** — `uds spec split SPEC-404-nothing --output docs/specs`

```text
Error: Spec SPEC-404-nothing not found
```

**quickstart-without-terminal-shows-every-workflow** — `uds quickstart`

```text
UDS Quickstart Guide

Select a workflow to see the recommended commands:

? Which workflow do you want to follow?
❯ Quick Spec → Implement (Micro-Spec)
  Full SDD Spec Flow (Boost)
  Test-Driven Development (TDD)
  Check Project Health

Lightweight spec for simple features/fixes
↑↓ navigate • ⏎ select[?25l[23G
[G[?25hNothing here can answer the question (not a terminal), so every workflow is shown.

Quick Spec → Implement (Micro-Spec)

Lightweight spec for simple features/fixes

  1. uds spec create "your feature"
     Create micro-spec from intent

  2. uds spec confirm SPEC-XXX
     Confirm spec for implementation

  3. # Implement in your editor
     Write code following the spec

  4. uds spec archive SPEC-XXX
     Archive completed spec


Full SDD Spec Flow (Boost)

Complete spec-driven development for complex features

  1. # Use the /sdd skill
     Full spec lifecycle with review (see `uds spec --help`)

  2. uds spec create "your feature" --scope fullstack
     Create the spec, scoped

  3. uds spec confirm SPEC-XXX
     Confirm after review

  4. # Implement with /derive → /tdd
     Use forward derivation and TDD


Test-Driven Development (TDD)

Red-Green-Refactor cycle

  1. # Drive TDD with the /tdd skill
     Red-Green-Refactor from your AI assistant

  2. # Write failing test (RED)
     Define expected behavior

  3. # Make it pass (GREEN)
     Minimal implementation

  4. # Improve (REFACTOR)
     Clean up without breaking tests


Check Project Health

Audit standards compliance and spec quality

  1. uds check
     Check standards file integrity

  2. uds check --i18n
     Run i18n lint rules across canonical + locale variants

  3. uds audit
     Deep health diagnosis

Tip: Run "uds quickstart" in a terminal to pick one workflow.
```

**spec-create-without-terminal-keeps-a-draft** — `uds spec create "Add login page" --output docs/specs`

```text
Micro-Spec Generation
Analyzing your intent...

- Generating micro-spec...
✔ Micro-spec generated

──────────────────────────────────────────────────
## Micro-Spec: Add login page

**Status**: draft
**Created**: 2026-12-24
**Type**: feature
**Spec Mode**: standard
**Depends On**: none

**Intent**: Add login page

**Scope**: frontend

**Acceptance**:
- [ ] Feature implemented as described
- [ ] No regressions introduced
- [ ] Add login page

**Confirmed**: No

──────────────────────────────────────────────────

? How would you like to proceed?
❯ Confirm and proceed
  Edit the spec
  Skip (keep as draft)
  Discard

↑↓ navigate • ⏎ select[?25l[23G
[G[?25h
Nothing here can answer the question, so the spec stays a draft.
Run `uds spec confirm <id>` to confirm it, or create it with --yes.
Spec saved as draft.

Saved to: <sandbox>/work/spec-create-without-terminal-keeps-a-draft/docs/specs/SPEC-001-add-login-page.md
Spec ID: SPEC-001-add-login-page
```

**spec-delete-without-terminal-deletes-nothing** — `uds spec delete SPEC-001-login-page --output docs/specs`

```text
? Are you sure you want to delete this spec? (y/N)[52G
[G[?25hCannot ask for confirmation: there is nothing attached to answer the prompt (non-interactive shell, CI, or a pipe).
Re-run with --yes to delete. Nothing has been deleted.
```

**spec-split-without-terminal-changes-nothing** — `uds spec split SPEC-001-big --output docs/specs`

```text
Splitting SPEC-001-big (3 ACs found):

  AC-1: first
  AC-2: second
  AC-3: third

? Select ACs to move to a NEW spec (remaining stay in original):
❯◯ AC-1: first
 ◯ AC-2: second
 ◯ AC-3: third

↑↓ navigate • space select • a all • i invert • ⏎ submit[?25l[57G
[G[?25h
Cannot ask which ACs to move: there is nothing attached to answer the prompt (non-interactive shell, CI, or a pipe).
  Run `uds spec split SPEC-001-big` in a terminal. Nothing has been changed.
```

**open-work-next-action-root** — `uds open-work next-action n.md --root proj`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=1 named-unresolved=0 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-root/proj (from --root). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt]   named-resolved   n.md table column "Next action" (line 3, row "a"): edit docs/plan.md  <- path:docs/plan.md
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-without-root** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=1 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-without-root (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-without-root, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved n.md table column "Next action" (line 3, row "a"): edit docs/plan.md  <- path:docs/plan.md
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-id-pattern** — `uds open-work next-action n.md --id-pattern INC\d{7}`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=0 not-resolvable=1
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-id-pattern (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-id-pattern, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved n.md table column "Next action" (line 3, row "a"): close INC0012345  <- id:INC0012345
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-id-unrecognised** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=1 undecidable-table-rows=0
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-id-unrecognised (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-id-unrecognised, not against where the file is; pass --root to say where its paths start
[owt]   unnamed          n.md table column "Next action" (line 3, row "a"): close INC0012345
[owt] VIOLATION OWT-019: n.md table column "Next action" (line 3, row "a") names no file path, test name, command or requirement identifier: "close INC0012345"
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-command-word** — `uds open-work next-action n.md --command-word kubectl`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=1 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (1): path-missing=0 not-resolvable=1
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-command-word (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-command-word, not against where the file is; pass --root to say where its paths start
[owt] RESOLUTION: read as commands in addition to the built-in list: kubectl
[owt]   named-unresolved n.md table column "Next action" (line 3, row "a"): kubectl rollout restart  <- command:kubectl rollout
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-command-unrecognised** — `uds open-work next-action n.md`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=1 undecidable-table-rows=0
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-command-unrecognised (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: n.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-command-unrecognised, not against where the file is; pass --root to say where its paths start
[owt]   unnamed          n.md table column "Next action" (line 3, row "a"): kubectl rollout restart
[owt] VIOLATION OWT-019: n.md table column "Next action" (line 3, row "a") names no file path, test name, command or requirement identifier: "kubectl rollout restart"
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-stale-after** — `uds open-work next-action w.md --now 2026-01-14 --stale-after 2`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=0 undecidable-table-rows=0 waiting-on-reply=1
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-stale-after (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: w.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-stale-after, not against where the file is; pass --root to say where its paths start
[owt]   waiting-on-reply w.md table column "Next action" (line 3, row "vendor quote"): wait for the vendor reply
[owt] WAITING-ON-REPLY 1 row(s) are asked-awaiting and carry everything OWT-022 asks for, so OWT-019 is not applied to them (counted apart: not named, not resolved, not complete; 1 older than 2 day(s), UNCALIBRATED):
[owt]   w.md table column "Next action" (line 3, row "vendor quote"): asked 4d ago (2026-01-10) STALE (older than 2d); waiting for: the quote; released by: the quote arrives
[owt] WAITING-ON-REPLY LIMIT: the check decides that asked-at, what is waited for and the release event are present and well formed (OWT-022). It cannot decide that the request was really sent or that it is still unanswered (OWT-014, as for OWT-023). A row without all of them is judged by OWT-019 as before.
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-next-action-default-not-stale** — `uds open-work next-action w.md --now 2026-01-14`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=0 undecidable-table-rows=0 waiting-on-reply=1
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/open-work-next-action-default-not-stale (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: w.md is outside any git repository, so its paths are resolved against <sandbox>/work/open-work-next-action-default-not-stale, not against where the file is; pass --root to say where its paths start
[owt]   waiting-on-reply w.md table column "Next action" (line 3, row "vendor quote"): wait for the vendor reply
[owt] WAITING-ON-REPLY 1 row(s) are asked-awaiting and carry everything OWT-022 asks for, so OWT-019 is not applied to them (counted apart: not named, not resolved, not complete; 0 older than 7 day(s), UNCALIBRATED):
[owt]   w.md table column "Next action" (line 3, row "vendor quote"): asked 4d ago (2026-01-10); waiting for: the quote; released by: the quote arrives
[owt] WAITING-ON-REPLY LIMIT: the check decides that asked-at, what is waited for and the release event are present and well formed (OWT-022). It cannot decide that the request was really sent or that it is still unanswered (OWT-014, as for OWT-023). A row without all of them is judged by OWT-019 as before.
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-revision-before-after-violation** — `uds open-work revision --before before.md --after after.md`

```text
[owt] OWT-018 after.md: changed-no-record (changed: Acceptance)
[owt] VIOLATION OWT-018: intent changed and no new revision record exists [Acceptance]
[owt] HAND-BACK (OWT-018 -> OWT-007) — list these when control returns to a human; this listing never blocks (OWT-008):
[owt]   edit to Acceptance in after.md: no approver: there is no revision record at all
[owt] LIMIT: the check decides that intent changed, that a NEW record exists, that it is complete and whether an approver is filled in. It cannot decide that the record describes the change honestly (OWT-014).
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-revision-before-after-recorded** — `uds open-work revision --before before.md --after after.md`

```text
[owt] OWT-018 after.md: changed-recorded (changed: Acceptance)
[owt] LIMIT: the check decides that intent changed, that a NEW record exists, that it is complete and whether an approver is filled in. It cannot decide that the record describes the change honestly (OWT-014).
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-revision-file-base** — `uds open-work revision --file spec.md --base HEAD`

```text
[owt] OWT-018 spec.md: changed-no-record (changed: Acceptance)
[owt] VIOLATION OWT-018: intent changed and no new revision record exists [Acceptance]
[owt] HAND-BACK (OWT-018 -> OWT-007) — list these when control returns to a human; this listing never blocks (OWT-008):
[owt]   edit to Acceptance in spec.md: no approver: there is no revision record at all
[owt] LIMIT: the check decides that intent changed, that a NEW record exists, that it is complete and whether an approver is filled in. It cannot decide that the record describes the change honestly (OWT-014).
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-separation-default-words** — `uds open-work separation plan.md`

```text
[owt] OWT-017 walked 1 carrier(s); 1 had a recognised intent or progress section
[owt] VIOLATION OWT-017: plan.md holds intent (Goal) and progress (Next action) in one carrier
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-separation-declared-word** — `uds open-work separation plan.md --next-action-word Todo`

```text
[owt] OWT-017 walked 1 carrier(s); 1 had a recognised intent or progress section
[owt] VIOLATION OWT-017: plan.md holds intent (Goal) and progress (Todo) in one carrier
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-separation-word-not-declared** — `uds open-work separation plan.md`

```text
[owt] OWT-017 walked 1 carrier(s); 1 had a recognised intent or progress section
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**open-work-waiting-id-pattern** — `uds open-work waiting w.md --now 2026-10-07 --id-pattern INC\d{7}`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   not-yet-asked        w.md table row (line 3, row "mail"): mail
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**open-work-waiting-id-unrecognised** — `uds open-work waiting w.md --now 2026-10-07`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   not-yet-asked        w.md table row (line 3, row "mail"): mail
[owt] VIOLATION OWT-021: w.md table row (line 3, row "mail") is not-yet-asked but names no draft or action: no file path, command, test name or requirement identifier
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**open-work-waiting-command-word** — `uds open-work waiting w.md --now 2026-10-07 --command-word kubectl`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   not-yet-asked        w.md table row (line 3, row "mail"): mail
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**open-work-waiting-command-unrecognised** — `uds open-work waiting w.md --now 2026-10-07`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-07); 0 carrier(s) had none
[owt]   not-yet-asked=1 asked-awaiting=0 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   not-yet-asked        w.md table row (line 3, row "mail"): mail
[owt] VIOLATION OWT-021: w.md table row (line 3, row "mail") is not-yet-asked but names no draft or action: no file path, command, test name or requirement identifier
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**open-work-observations-stale-after** — `uds open-work observations o.md --now 2026-10-07 --stale-after 3`

```text
[owt] OWT-023/024/025/026 walked 1 observation(s) in 1 carrier(s) (today 2026-10-07); stale after 3 day(s) (UNCALIBRATED); 0 carrier(s) had none
[owt]   yes=1 no=0 unknown=0 invalid=0 | stale=1 | confirmed=0 (yes, well formed, not stale) | undecidable-table-rows=0
[owt]   value=yes age=6d by=albert at=2026-10-01  o.md table row (line 5, row "mail sent"): mail sent
[owt] STALE (observed 6d ago, older than 3d; counted apart, not confirmed): o.md table row (line 5, row "mail sent"): mail sent
[owt] LIMIT: the check decides that the fields exist, are well formed, and how old the stamp is. It cannot decide that an observation is true, or that it is still true now (OWT-014): a stamp says who saw it and when, never that it still holds.
[owt] COVERAGE UNKNOWN (OWT-011): a table is read as an observation carrier only if it has an observed-by or observed-at column (or a list item such a label); the "derivable subject" test is a short word list. A clean pass does not mean no hand-written fact is unstamped or derivable.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**open-work-observations-default-threshold** — `uds open-work observations o.md --now 2026-10-07`

```text
[owt] OWT-023/024/025/026 walked 1 observation(s) in 1 carrier(s) (today 2026-10-07); stale after 7 day(s) (default, UNCALIBRATED); 0 carrier(s) had none
[owt]   yes=1 no=0 unknown=0 invalid=0 | stale=0 | confirmed=1 (yes, well formed, not stale) | undecidable-table-rows=0
[owt]   value=yes age=6d by=albert at=2026-10-01  o.md table row (line 5, row "mail sent"): mail sent
[owt] LIMIT: the check decides that the fields exist, are well formed, and how old the stamp is. It cannot decide that an observation is true, or that it is still true now (OWT-014): a stamp says who saw it and when, never that it still holds.
[owt] COVERAGE UNKNOWN (OWT-011): a table is read as an observation carrier only if it has an observed-by or observed-at column (or a list item such a label); the "derivable subject" test is a short word list. A clean pass does not mean no hand-written fact is unstamped or derivable.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**r4b-init-standard-choices** — `uds init -y --skills-location none --workflow gitflow --merge-strategy rebase-ff --output-lang bilingual --test-levels unit-testing,e2e-testing`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: Gitflow
  Release Mode: CI/CD
  Merge Strategy: Rebase + FF
  Output Language: Bilingual
  Test Levels: unit-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 71 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  72 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-init-extensions** — `uds init -y --skills-location none --lang php --framework fat-free --content-mode minimal --no-agents-md`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: php
  Frameworks: fat-free
  Content Mode: Minimal


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 2 extension files

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-init-claude-local-index-agents** — `uds init -y --skills-location none --claude-target local --content-mode index --agents-md`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: Standard


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-init-layered-with-hooks** — `uds init -y --skills-location none --content-layout layered --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ Layered CLAUDE.md generated (2 files)
  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-self-adoption-init-refused** — `uds init -y --skills-location none`

```text
偵測到 UDS source repo。此指令（uds init）僅供採用專案使用。
Source repo 維護請使用 scripts/bump-version.sh 或 npm run docs:sync。
詳見 DEC-044。

Detected UDS source repo. This command (uds init) is for
adopter projects only. For source-repo maintenance use
scripts/bump-version.sh or npm run docs:sync. See DEC-044.

Override with --force if you know what you are doing
（若確定要執行可加上 --force 旗標繞過）.
Matched signals: .uds-source-repo
```

**r4b-self-adoption-init-force** — `uds init -y --skills-location none --force`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.


警告：偵測到 UDS source repo，但 --force 已指定，繼續執行 uds init。
Warning: UDS source repo detected; --force was passed, continuing uds init.
若非預期操作，請立即 Ctrl+C 並改用 scripts/bump-version.sh。
If unintended, abort now (Ctrl+C) and use scripts/bump-version.sh.
Matched signals: .uds-source-repo
```

**r4b-self-adoption-check-refused** — `uds check --offline`

```text
偵測到 UDS source repo。此指令（uds check）僅供採用專案使用。
Source repo 維護請使用 scripts/bump-version.sh 或 npm run docs:sync。
詳見 DEC-044。

Detected UDS source repo. This command (uds check) is for
adopter projects only. For source-repo maintenance use
scripts/bump-version.sh or npm run docs:sync. See DEC-044.

Override with --force if you know what you are doing
（若確定要執行可加上 --force 旗標繞過）.
Matched signals: .uds-source-repo
```

**r4b-self-adoption-check-force** — `uds check --offline --force`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards


警告：偵測到 UDS source repo，但 --force 已指定，繼續執行 uds check。
Warning: UDS source repo detected; --force was passed, continuing uds check.
若非預期操作，請立即 Ctrl+C 並改用 scripts/bump-version.sh。
If unintended, abort now (Ctrl+C) and use scripts/bump-version.sh.
Matched signals: .uds-source-repo
```

**r4b-compile-init** — `uds init -y --skills-location none --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-compile-dry-run** — `uds compile --dry-run`

```text
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Skill",
        "hooks": [
          {
            "type": "command",
            "command": "node scripts/hooks/log-skill-use.mjs"
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node scripts/hooks/validate-commit-msg.mjs"
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node scripts/hooks/check-dangerous-cmd.mjs"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write",
        "hooks": [
          {
            "type": "command",
            "command": "node scripts/hooks/check-logging-standard.mjs"
          }
        ]
      }
    ]
  }
}
```

**r4b-compile-target** — `uds compile --target claude-code`

```text
Compiled 4 enforcement standard(s) for claude-code
```

**r4b-compile-unknown-target** — `uds compile --target no-such-platform`

```text
Unknown target: no-such-platform. Supported: claude-code
```

**r4b-check-standard-fails** — `uds check --standard proj-layout`

```text
Checking compliance with standard: proj-layout
──────────────────────────────────────────────────
✗  Validation Failed
   Missing required directories: src, docs
```

**r4b-check-standard-json-passes** — `uds check --standard proj-layout --json`

```text
{
  "success": true,
  "message": "Project structure matches required schema."
}
```

**r4b-check-i18n-reports-violation** — `uds check --i18n`

```text
UDS i18n Lint (XSPEC-239)
──────────────────────────────────────────────────

  ✗ [canonical:description-must-be-ascii]
    <sandbox>/work/r4b-check-i18n/skills/demo/SKILL.md:3
    Canonical `description` must be ASCII-only (English). Found non-ASCII characters; move translation to locale variant.

──────────────────────────────────────────────────
  Errors: 1    Warnings: 0    Info: 0
```

**r4b-check-i18n-json** — `uds check --i18n --json`

```text
{
  "summary": {
    "errors": 1,
    "warnings": 0,
    "infos": 0
  },
  "findings": [
    {
      "rule": "canonical:description-must-be-ascii",
      "severity": "error",
      "line": 3,
      "file": "<sandbox>/work/r4b-check-i18n/skills/demo/SKILL.md",
      "message": "Canonical `description` must be ASCII-only (English). Found non-ASCII characters; move translation to locale variant."
    }
  ]
}
```

**r4b-check-i18n-clean** — `uds check --i18n`

```text
UDS i18n Lint (XSPEC-239)
──────────────────────────────────────────────────

  ✓ No i18n violations found.
```

**r4b-check-drift-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-check-migrate** — `uds check --offline --migrate`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

Migrating to hash-based integrity checking...

✓ Migrated 74 files to hash-based tracking
  Manifest version upgraded to 3.1.0
```

**r4b-check-summary** — `uds check --offline --summary`

```text
UDS Status Summary
──────────────────────────────────────────────────
  Version: 7.2.0-beta.1 ✓
  Files: 72 ✓ | 1 modified | 0 missing
  Workflow: No active workflows ✓
──────────────────────────────────────────────────
```

**r4b-check-diff** — `uds check --offline --diff`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:
  ⚠ .standards/anti-hallucination.ai.yaml (modified)

  Summary: 72 unchanged, 1 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

Comparing against the original files in the installed UDS package (version 7.2.0-beta.1); no network is used. To see what UDS itself changed since, run `uds update --plan`.

Diff for: .standards/anti-hallucination.ai.yaml
──────────────────────────────────────────────────

--- Original
+++ Current

-1: # AI Collaboration Anti-Hallucination Standards - AI Optimized
+1: # tampered by the acceptance step
-2: # Source: core/anti-hallucination.md
+2: 
-3: 
-4: id: anti-hallucination
-5: meta:
-6:   version: "1.4.0"
-7:   updated: "2026-12-08"
-8:   source: core/anti-hallucination.md
-9:   guide: core/guides/anti-hallucination-guide.md
-10:   description: Protocols to prevent AI hallucination through evidence-based analysis and strict verification tags
-11: 
-12: principles:
-13:   evidence_based:
-14:     rule: Only analyze and reference content that has been explicitly provided or read
-15:     do:
-16:       - Analyze code files that have been read using file reading tools
-17:       - Reference documentation that has been fetched
-18:       - Cite configuration files that have been inspected
-19:     do_not:
-20:       - Speculate about APIs, functions, or configurations not seen
-21:       - Assume framework behavior without verification
... (diff truncated, showing first 20 changes)
```

**r4b-check-no-interactive** — `uds check --offline --no-interactive`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:
  ⚠ .standards/anti-hallucination.ai.yaml (modified)

  Summary: 72 unchanged, 1 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

Actions available:
  • Run `uds check --restore` to restore all modified/missing files
  • Run `uds check --diff` to view changes
  • Run `uds check` for file-by-file decisions (interactive by default)

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

⚠ Some issues detected. Review above for details.
```

**r4b-check-restore-missing** — `uds check --offline --restore-missing`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:
  ⚠ .standards/anti-hallucination.ai.yaml (modified)
  ✗ .standards/changelog.ai.yaml (missing)

  Summary: 71 unchanged, 1 modified, 1 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

Restoring files...
  ✓ .standards/changelog.ai.yaml: Restored

✓ Restored 1 file(s)
  Manifest updated.
```

**r4b-check-restore** — `uds check --offline --restore`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:
  ⚠ .standards/anti-hallucination.ai.yaml (modified)

  Summary: 72 unchanged, 1 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

Restoring files...
  ✓ .standards/anti-hallucination.ai.yaml: Restored

✓ Restored 1 file(s)
  Manifest updated.
```

**r4b-check-shipped-standard-macos** — `uds check --standard commit-message --json`

```text
{
  "success": true,
  "message": "Passed rule: commitlint_config_exists",
  "details": ""
}
```

**r4b-check-standard-without-spec** — `uds check --standard anti-hallucination --json`

```text
{
  "success": true,
  "message": "Standard 'anti-hallucination' does not have a Physical Spec defined. Skipped validation.",
  "skipped": true
}
```

**r4b-uninstall-partial-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/r4b-uninstall-partial/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/r4b-uninstall-partial/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-uninstall-dry-run** — `uds uninstall --dry-run`

```text
UDS Uninstall
──────────────────────────────────────────────────

  (dry-run mode — no files will be modified)

The following changes will be made:

  ✓ Remove: scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ Skip: .husky/pre-commit (not found)
  ✓ Remove: skills/claude-code [project] → <sandbox>/work/r4b-uninstall-partial/.claude/skills/ (116 file(s) UDS wrote)
  ✓ Remove: CLAUDE.md (remove UDS block, keep user content)
  ✓ Remove: AGENTS.md (delete file — everything outside the UDS block was generated by UDS)
  ⚠ Skip: CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ✓ Remove: .standards/ (74 file(s) UDS wrote; folder kept: it still holds files that are not UDS's)
  ⚠ Skip: .standards/ — kept 1 file(s) UDS did not write or that changed since: .standards/my-notes.md
  ✓ Remove: scripts/ (empty folder created by UDS, removed)

Dry-run complete. Run without --dry-run to apply.
```

**r4b-uninstall-skills-only** — `uds uninstall --skills-only --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: skills/claude-code [project] → <sandbox>/work/r4b-uninstall-partial/.claude/skills/ (115 file(s) UDS wrote)
  ⚠ Skip: skills/claude-code [project] — would keep 1 file(s) changed since UDS wrote them

  ✓ skills/claude-code [project] → <sandbox>/work/r4b-uninstall-partial/.claude/skills/ (115 file(s) UDS wrote; folder kept: it still holds files that are not UDS's)
  ⚠ skills/claude-code [project] — kept 1 file(s) changed since UDS wrote them

✓ Uninstall complete.
  Removed: 1  Skipped: 1  Errors: 0
```

**r4b-uninstall-integrations-only** — `uds uninstall --integrations-only --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: CLAUDE.md (remove UDS block, keep user content)
  ✓ Remove: AGENTS.md (delete file — everything outside the UDS block was generated by UDS)
  ⚠ Skip: CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)

  ✓ CLAUDE.md (UDS block removed)
  ✓ AGENTS.md (deleted — everything outside the UDS block was generated by UDS and is unchanged)
  ⚠ CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)

✓ Uninstall complete.
  Removed: 2  Skipped: 1  Errors: 0
```

**r4b-uninstall-standards-only** — `uds uninstall --standards-only --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: .standards/ (74 file(s) UDS wrote; folder kept: it still holds files that are not UDS's)
  ⚠ Skip: .standards/ — kept 1 file(s) UDS did not write or that changed since: .standards/my-notes.md

  ✓ .standards/ (74 file(s) UDS wrote; folder kept: it still holds files that are not UDS's)
  ⚠ .standards/ — kept 1 file(s) UDS did not write or that changed since: .standards/my-notes.md

✓ Uninstall complete.
  Removed: 1  Skipped: 1  Errors: 0
```

**r4b-uninstall-all-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/r4b-uninstall-everything/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/r4b-uninstall-everything/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-uninstall-yes-everything** — `uds uninstall --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: .claude/settings.json (4 UDS hook entries)
  ✓ Remove: scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-dangerous-cmd.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-logging-standard.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-turn-completion-agy.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-turn-completion-codex.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-turn-completion-gemini.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/check-turn-completion.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/inject-standards.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/log-skill-use.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/telemetry-wrapper.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/turn-completion/detect.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/turn-completion/engine.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/turn-completion/locales/en.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/turn-completion/locales/zh-TW.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/hooks/validate-commit-msg.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ Skip: .husky/pre-commit (not found)
  ✓ Remove: skills/claude-code [proj
... (2782 characters omitted) ...
's)
  ✓ CLAUDE.md (UDS block removed)
  ✓ AGENTS.md (deleted — everything outside the UDS block was generated by UDS and is unchanged)
  ⚠ CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ✓ .standards/ (74 file(s) UDS wrote; folder kept: it still holds files that are not UDS's)
  ⚠ .standards/ — kept 1 file(s) UDS did not write or that changed since: .standards/my-notes.md
  ✓ scripts/hooks/turn-completion/locales/ (empty folder created by UDS, removed)
  ✓ scripts/hooks/turn-completion/ (empty folder created by UDS, removed)
  ✓ scripts/hooks/ (empty folder created by UDS, removed)
  ✓ scripts/ (empty folder created by UDS, removed)

✓ Uninstall complete.
  Removed: 25  Skipped: 3  Errors: 0
```

**r4b-uninstall-user-level-init** — `uds init -y --skills-location user --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to user
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/home/r4b-uninstall-user-level/.claude/skills)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/home/r4b-uninstall-user-level/.claude/skills
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-uninstall-user-level-present** — `{node} -e "const fs=require('fs'),p=require('path');const d=p.join(process.env.HOME||process.env.USERPROFILE,'.claude','skills');console.log('USER-SKILLS-LEFT='+(fs.existsSync(d)?fs.readdirSync(d).length:0))"`

```text
USER-SKILLS-LEFT=57
```

**r4b-uninstall-user-level-skipped** — `uds uninstall --skills-only --dry-run`

```text
UDS Uninstall
──────────────────────────────────────────────────

  (dry-run mode — no files will be modified)

The following changes will be made:

  ⚠ Skip: skills/claude-code [user] (user-level, use --all to include)

Dry-run complete. Run without --dry-run to apply.
```

**r4b-uninstall-all-flag** — `uds uninstall --all --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ Skip: .husky/pre-commit (not found)
  ✓ Remove: skills/claude-code [user] → <sandbox>/home/r4b-uninstall-user-level/.claude/skills (116 file(s) UDS wrote)
  ✓ Remove: CLAUDE.md (delete file — everything outside the UDS block was generated by UDS)
  ✓ Remove: AGENTS.md (delete file — everything outside the UDS block was generated by UDS)
  ✓ Remove: .standards/ (74 file(s) UDS wrote)
  ✓ Remove: scripts/ (empty folder created by UDS, removed)

  ✓ scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ .husky/pre-commit (not found)
  ✓ skills/claude-code [user] → <sandbox>/home/r4b-uninstall-user-level/.claude/skills (116 file(s) UDS wrote)
  ✓ CLAUDE.md (deleted — everything outside the UDS block was generated by UDS and is unchanged)
  ✓ AGENTS.md (deleted — everything outside the UDS block was generated by UDS and is unchanged)
  ✓ .standards/ (74 file(s) UDS wrote)
  ✓ scripts/ (empty folder created by UDS, removed)

✓ Uninstall complete.
  Removed: 7  Skipped: 1  Errors: 0
```

**r4b-uninstall-user-level-gone** — `{node} -e "const fs=require('fs'),p=require('path');const d=p.join(process.env.HOME||process.env.USERPROFILE,'.claude','skills');console.log('USER-SKILLS-LEFT='+(fs.existsSync(d)?fs.readdirSync(d).length:0))"`

```text
USER-SKILLS-LEFT=0
```

**r4b-update-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/r4b-update/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/r4b-update/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-update-standards-only** — `uds update --standards-only --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.9.0
Latest version:  7.2.0-beta.1

Update available: 6.9.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (851 characters omitted) ...
ence.ai.yaml
  .standards/versioning.ai.yaml
  .standards/virtual-organization-standards.ai.yaml
  .standards/options/english.ai.yaml
  .standards/options/github-flow.ai.yaml
  .standards/options/squash-merge.ai.yaml
  .standards/options/unit-testing.ai.yaml
  .standards/options/integration-testing.ai.yaml
  .standards/options/system-testing.ai.yaml
  .standards/options/e2e-testing.ai.yaml


- Updating standards...
✔ Updated 73 standard files

  .standards/ examined: 74 file(s) — 73 written by UDS, 0 not ours, 0 ownership unknown, 1 excluded
    excluded .standards/manifest.json (the manifest itself)
    first run with ownership tracking: files installed before this release cannot be attributed yet, so none will be removed.

✓ Standards updated successfully!
  Version: 6.9.0 → 7.2.0-beta.1
```

**r4b-update-regenerates-integration** — `uds update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.9.0
Latest version:  7.2.0-beta.1

Update available: 6.9.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (839 characters omitted) ...
ication-evidence.ai.yaml
  .standards/versioning.ai.yaml
  .standards/virtual-organization-standards.ai.yaml
  .standards/options/english.ai.yaml
  .standards/options/github-flow.ai.yaml
  .standards/options/squash-merge.ai.yaml
  .standards/options/unit-testing.ai.yaml
  .standards/options/integration-testing.ai.yaml
  .standards/options/system-testing.ai.yaml
  .standards/options/e2e-testing.ai.yaml
  CLAUDE.md
  AGENTS.md


- Updating standards...
✔ Updated 73 standard files
- Syncing integration files...
✔ Synced 2 integration files

  .standards/ examined: 74 file(s) — 73 written by UDS, 0 not ours, 0 ownership unknown, 1 excluded
    excluded .standards/manifest.json (the manifest itself)

✓ Standards updated successfully!
  Version: 6.9.0 → 7.2.0-beta.1
  Integration files synced: 2
```

**r4b-update-integrations-only** — `uds update --integrations-only --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Updating integration files only...

- Regenerating integration files...
✔ Regenerated 2 integration files

✓ Integration files updated successfully!
  Files updated: CLAUDE.md, AGENTS.md
```

**r4b-update-keeps-edited-standard** — `uds update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**r4b-update-force** — `uds update --force --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation (force mode)...

=== Reconciliation Plan ===

~ Update (129):
  ~ .standards/acceptance-criteria-traceability.ai.yaml (forced update (--force))
  ~ .standards/acceptance-test-driven-development.ai.yaml (forced update (--force))
  ~ .standards/accessibility-standards.ai.yaml (forced update (--force))
  ~ .standards/adr-standards.ai.yaml (forced update (--force))
  ~ .standards/agent-dispatch.ai.yaml (forced update (--force))
  ~ .standards/ai-agreement-standards.ai.yaml (forced update (--force))
  ~ .standards/ai-command-behavior.ai.yaml (forced update (--force))
  ~ .standards/ai-friendly-architecture.ai.yaml (forced update (--force))
  ~ .standards/ai-instruction-standards.ai.yaml (forced update (--force))
  ~ .standards/ai-response-navigation.ai.yaml (forced update (--force))
  ~ .standards/anti-hallucination.ai.yaml (forced update (--force))
  ~ .standards/api-design-standards.ai.yaml (forced update (--force))
  ~ .standards/behavior-driven-development.ai.yaml (forced update (--force))
  ~ .standards/behavior-snapshot.ai.yaml (forced update (--force))
  ~ .standards/changelog.ai.yaml (forced update (--force))
  ~ .standards/checkin-standards.ai.yaml (forced update (--force))
  ~ .standards/class-level-fix.ai.yaml (forced update (--force))
  ~ .standards/code-review.ai.yaml (forced update (--force))
  ~ .standards/commit-message.ai.yaml (forced update (--force))
  ~ .standards/context-aware-loading.ai.yaml (forced update (--force))
  ~ .standards/database-standards.ai.yaml (forced update (--force))
  ~ .standards/deferred-item-exit.ai.yaml (forced update (--force))
  ~ .standards/deployment-standards.ai.yaml (forced update (--force))
  ~ .standards/developer-memory.ai.yaml (forced update (--force))
  ~ .standards/documentation-lifecycle.ai.yaml (forced update (--force))
  ~ .standards/documentation-structure.ai.yaml (forced update (-
... (7235 characters omitted) ...
tignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**r4b-update-sync-refs** — `uds update --sync-refs --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Syncing integration references...

Expected categories from manifest.standards:
  anti-hallucination, code-review, commit-standards, developer-memory, documentation, error-handling, git-workflow, project-context-memory, project-structure, refactoring, requirement, spec-driven-development, testing

  ✓ Updated CLAUDE.md
    Categories: anti-hallucination, code-review, commit-standards → anti-hallucination, code-review, commit-standards, developer-memory, documentation, error-handling, git-workflow, project-context-memory, project-structure, refactoring, requirement, spec-driven-development, testing

✓ Updated 1 integration file(s)
```

**r4b-update-debug** — `uds update --yes --offline --debug`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.9.0
Latest version:  7.2.0-beta.1

Update available: 6.9.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (1975 characters omitted) ...
ls: []
  declinedFeatures.commands: []
  manifest.skills.location: project

  Checking tool: claude-code
    config.supportsSkills: true
    config.skills: defined
    config.commands: null
    Skills check:
      projectInfo?.installed: true
      userInfo?.installed: false
      manifest.skills.location: project (may be stale)
      marketplaceInfo?.installed: false (actual status)
      usingMarketplace: false (only true if marketplace actually installed)
      hasSkills: true
      declinedSkills.includes('claude-code'): false
    - Skills already installed (hasSkills=true)
    Commands: not supported

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Result: 0 missing Skills, 0 outdated Skills, 0 missing Commands, 0 outdated Commands
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**r4b-update-keeps-retired-standard** — `{node} prune-case.cjs {bin} update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.9.0
Latest version:  7.2.0-beta.1

Update available: 6.9.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (1063 characters omitted) ...
yaml
  .standards/options/unit-testing.ai.yaml
  .standards/options/integration-testing.ai.yaml
  .standards/options/system-testing.ai.yaml
  .standards/options/e2e-testing.ai.yaml
  CLAUDE.md
  AGENTS.md


- Updating standards...
✔ Updated 73 standard files
- Syncing integration files...
✔ Synced 2 integration files

  .standards/ examined: 75 file(s) — 74 written by UDS, 0 not ours, 0 ownership unknown, 1 excluded
    excluded .standards/manifest.json (the manifest itself)

  1 file(s) are no longer shipped by UDS:
    - .standards/retired-by-uds.ai.yaml  (UDS-owned and no longer shipped by the registry)
    Not deleted. Re-run with --prune to remove them.

✓ Standards updated successfully!
  Version: 6.9.0 → 7.2.0-beta.1
  Integration files synced: 2



RETIRED-STANDARD-FILE-EXISTS=true
```

**r4b-update-prune** — `{node} prune-case.cjs {bin} update --yes --offline --prune`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 6.9.0
Latest version:  7.2.0-beta.1

Update available: 6.9.0 → 7.2.0-beta.1

Files to update:
  .standards/acceptance-criteria-traceability.ai.yaml
  .standards/acceptance-test-driven-development.ai.yaml
  .standards/accessibility-standards.ai.yaml
  .standards/adr-standards.ai.yaml
  .standards/agent-dispatch.ai.yaml
  .standards/ai-agreement-standards.ai.yaml
  .standards/ai-command-behavior.ai.yaml
  .standards/ai-friendly-architecture.ai.yaml
  .standards/ai-instruction-standards.ai.yaml
  .standards/ai-response-navigation.ai.yaml
  .standards/anti-hallucination.ai.yaml
  .standards/api-design-standards.ai.yaml
  .standards/behavior-driven-development.ai.yaml
  .standards/behavior-snapshot.ai.yaml
  .standards/changelog.ai.yaml
  .standards/checkin-standards.ai.yaml
  .standards/class-level-fix.ai.yaml
  .standards/code-review.ai.yaml
  .standards/commit-message.ai.yaml
  .standards/context-aware-loading.ai.yaml
  .standards/database-standards.ai.yaml
  .standards/deferred-item-exit.ai.yaml
  .standards/deployment-standards.ai.yaml
  .standards/developer-memory.ai.yaml
  .standards/documentation-lifecycle.ai.yaml
  .standards/documentation-structure.ai.yaml
  .standards/documentation-writing-standards.ai.yaml
  .standards/error-codes.ai.yaml
  .standards/feature-discovery-standards.ai.yaml
  .standards/feature-manifest-standard.ai.yaml
  .standards/flow-based-testing.ai.yaml
  .standards/forward-derivation-standards.ai.yaml
  .standards/full-coverage-testing.ai.yaml
  .standards/git-workflow.ai.yaml
  .standards/git-worktree.ai.yaml
  .standards/knowledge-graph-memory.ai.yaml
  .standards/logging.ai.yaml
  .standards/mock-boundary.ai.yaml
  .standards/model-selection.ai.yaml
  .standards/mutation-testing.ai.yaml
  .standards/packaging-standards.ai.yaml
  .standards/performance-standards.ai.yaml
  .standards/project-context-memory.ai.yaml
  .standards/proj
... (1102 characters omitted) ...
ai.yaml
  .standards/options/integration-testing.ai.yaml
  .standards/options/system-testing.ai.yaml
  .standards/options/e2e-testing.ai.yaml
  CLAUDE.md
  AGENTS.md


- Updating standards...
✔ Updated 73 standard files
- Syncing integration files...
✔ Synced 2 integration files

  .standards/ examined: 75 file(s) — 74 written by UDS, 0 not ours, 0 ownership unknown, 1 excluded
    excluded .standards/manifest.json (the manifest itself)

  1 file(s) are no longer shipped by UDS and will be removed:
    - .standards/retired-by-uds.ai.yaml  (UDS-owned and no longer shipped by the registry)
    Removing now (--prune). Files UDS did not write are never touched.

✓ Standards updated successfully!
  Version: 6.9.0 → 7.2.0-beta.1
  Integration files synced: 2



RETIRED-STANDARD-FILE-EXISTS=false
```

**r4b-update-locale** — `uds update --skills --locale zh-tw --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Updating Skills for all AI Agents...

Current Skills status:
  Claude Code (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-02-02-864Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**r4b-update-add-turn-completion** — `uds update --apply --yes --offline --add-standard turn-completion-integrity`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/turn-completion-integrity.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 129

- Applying reconciliation plan...
✔ Reconciliation complete: 3 succeeded
  Backup: .uds-backups/2026-12-24T03-02-03-369Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

ℹ turn-completion-integrity declares an enforcement hook: claude-code: Stop -> scripts/hooks/check-turn-completion.mjs, severity: warning; codex: Stop -> scripts/hooks/check-turn-completion-codex.mjs, severity: warning. --add-standard installs the standard file only; the hook is NOT installed, so until it is the standard is an instruction, not enforcement. Install it: uds update --with-hooks   (preview: uds update --plan --with-hooks)


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
1 recommended core standard(s) are not installed (pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**r4b-update-with-hooks-ai-tool** — `uds update --with-hooks --ai-tool codex --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks
  codex: --ai-tool
  ✓ codex: installed — .codex/hooks.json
    Hooks wired (1):
      Stop -> scripts/hooks/check-turn-completion-codex.mjs   (standard: turn-completion-integrity, severity: warning)
    ⚠ Codex will not run it until you trust it: open Codex in this project, trust the project, then run /hooks and trust this hook.
```

**r4b-update-with-hooks** — `uds update --with-hooks --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks
  claude-code: manifest, detected in the project
  codex: detected in the project
  ✓ claude-code: installed — .claude/settings.json
    Hooks wired (5):
      PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info)
      PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error)
      PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning)
      PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error)
      Stop -> scripts/hooks/check-turn-completion.mjs   (standard: turn-completion-integrity, severity: warning)
  · codex: already installed, not touched — .codex/hooks.json
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
```

**r4b-update-claude-target-local** — `uds update --claude-target local --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  Switching claude-code integration target: CLAUDE.md → CLAUDE.local.md
    CLAUDE.md: UDS block removed, your content kept
  ✓ claude-code now targets CLAUDE.local.md
```

**r4b-update-commands-init** — `uds init -y --skills-location project --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Cursor (<sandbox>/work/r4b-update-cmds/.cursor/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Cursor (<sandbox>/work/r4b-update-cmds/.cursor/commands/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/r4b-update-cmds/.cursor/skills/
  Commands (51): Cursor: <sandbox>/work/r4b-update-cmds/.cursor/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-update-commands** — `uds update --commands --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Updating slash commands for all AI Agents...

Current commands status:
  Cursor (project): 50 commands in <sandbox>/work/r4b-update-cmds/.cursor/commands/

- Installing commands...
✔ Updated 51 commands for 1 AI tool(s): Cursor (project): <sandbox>/work/r4b-update-cmds/.cursor/commands/
  Backup: .uds-backups/2026-12-24T03-02-05-442Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
```

**r4b-update-beta-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**r4b-update-beta-ignored** — `{node} --require {work}/fake-npm.cjs {bin} update --yes`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**r4b-update-beta** — `{node} --require {work}/fake-npm.cjs {bin} update --beta --yes`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚡ New CLI version available!
  Your bundled version: 7.2.0-beta.1
  Latest on npm: 99.0.0-beta.1
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**xspec475-tc-init** — `uds init -y --skills-location none --output-lang traditional-chinese`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: traditional-chinese
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-tc-option-english-types** — `uds simulate -s commit-message -i "feat(auth): 加入 OAuth2 登入"`

```text
Simulating compliance for: commit-message
Input: feat(auth): 加入 OAuth2 登入
──────────────────────────────────────────────────
✓  Simulation Passed
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-tc-simulate-pass** — `uds simulate -s commit-message -i "feat(認證): 新增部門端點"`

```text
Simulating compliance for: commit-message
Input: feat(認證): 新增部門端點
──────────────────────────────────────────────────
✓  Simulation Passed
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-tc-simulate-chinese-type** — `uds simulate -s commit-message -i "新增(認證): 加入 OAuth2 登入"`

```text
Simulating compliance for: commit-message
Input: 新增(認證): 加入 OAuth2 登入
──────────────────────────────────────────────────
✗  Simulation Failed: the input does not comply

Details:
- Type "新增" is not one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security. The type must be an English word from that list; only the subject may be Chinese (for example `feat(api): 新增部門端點`).
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-tc-simulate-scope-uppercase** — `uds simulate -s commit-message -i "feat(Auth): 加入登入"`

```text
Simulating compliance for: commit-message
Input: feat(Auth): 加入登入
──────────────────────────────────────────────────
✗  Simulation Failed: the input does not comply

Details:
- Scope "Auth" breaks rule scope-lowercase (use lowercase letters, digits and dashes, starting with a letter).
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-simulate-option-file-chinese-type** — `uds simulate -s commit-message -i "新增(認證): 加入 OAuth2 登入"`

```text
Simulating compliance for: commit-message
Input: 新增(認證): 加入 OAuth2 登入
──────────────────────────────────────────────────
✓  Simulation Passed
Checked: header format <type>(<scope>): <subject>; type is one of: 新增, feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-backups-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec475-backups/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec475-backups/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-backups-legacy-kept** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/checkin-standards.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-02-08-076Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  4 backup(s) from an older UDS are still in the project root and were NOT removed by the limit:
    - .uds-backup-2020-01-04T00-00-00-000Z-0004
    - .uds-backup-2020-01-03T00-00-00-000Z-0003
    - .uds-backup-2020-01-02T00-00-00-000Z-0002
    - .uds-backup-2020-01-01T00-00-00-000Z-0001
  UDS never deletes these. If you need them, move them out of the project yourself (for example, to a folder outside the repository).


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec475-backups-removed-are-named** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/checkin-standards.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-02-08-363Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  Removed 2 old backup(s) beyond the limit of 5 in .uds-backups/:
    ✕ .uds-backups/2020-02-02T00-00-00-000Z-0002
    ✕ .uds-backups/2020-02-01T00-00-00-000Z-0001
  4 backup(s) from an older UDS are still in the project root and were NOT removed by the limit:
    - .uds-backup-2020-01-04T00-00-00-000Z-0004
    - .uds-backup-2020-01-03T00-00-00-000Z-0003
    - .uds-backup-2020-01-02T00-00-00-000Z-0002
    - .uds-backup-2020-01-01T00-00-00-000Z-0001
  UDS never deletes these. If you need them, move them out of the project yourself (for example, to a folder outside the repository).


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec475-waiting-field-not-found** — `uds open-work waiting w.md --now 2026-10-05`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-05); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=1 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   asked-awaiting       w.md table row (line 3, row "問報價"): 問報價
[owt] VIOLATION OWT-022: w.md table row (line 3, row "問報價") is asked-awaiting but has no asked-at. No column or label of this record is read as asked-at (headers seen: "事項", "狀態", "何時問", "問什麼", "解除條件", "下一步"). Accepted: asked-at, asked on, asked date, 詢問時間, 詢問日期, 發問時間, 發問日期, 送出時間, 送出日期, 寄出時間, 寄出日期, 已問時間, 已問日期, 問於. To declare your own word: --asked-at-word <word>, or open_work.asked_at_words in uds.project.yaml.
[owt] VIOLATION OWT-022: w.md table row (line 3, row "問報價") is asked-awaiting but does not state what it waits for (OWT-002). No column or label of this record is read as what it waits for (headers seen: "事項", "狀態", "何時問", "問什麼", "解除條件", "下一步"). Accepted: waiting for, waiting on, awaiting, blocked on, 等什麼, 等待對象, 等待什麼, 等待內容, 等誰. To declare your own word: --waiting-for-word <word>, or open_work.waiting_for_words in uds.project.yaml.
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**xspec475-waiting-declared-words** — `uds open-work waiting w.md --now 2026-10-05 --asked-at-word 何時問 --waiting-for-word 問什麼`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-05); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=1 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   asked-awaiting       w.md table row (line 3, row "問報價"): 問報價  (asked 4d ago)
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**xspec475-next-action-declared-words** — `uds open-work next-action w.md --now 2026-10-05 --asked-at-word 何時問 --waiting-for-word 問什麼`

```text
[owt] OWT-019 walked 1 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=0 unnamed=0 undecidable-table-rows=0 waiting-on-reply=1
[owt]   of the named-unresolved (0): path-missing=0 not-resolvable=0
[owt] RESOLUTION: a path is looked up under <sandbox>/work/xspec475-next-action-declared-words (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: w.md is outside any git repository, so its paths are resolved against <sandbox>/work/xspec475-next-action-declared-words, not against where the file is; pass --root to say where its paths start
[owt]   waiting-on-reply w.md table column "下一步" (line 3, row "問報價"): 等對方回覆
[owt] WAITING-ON-REPLY 1 row(s) are asked-awaiting and carry everything OWT-022 asks for, so OWT-019 is not applied to them (counted apart: not named, not resolved, not complete; 0 older than 7 day(s), UNCALIBRATED):
[owt]   w.md table column "下一步" (line 3, row "問報價"): asked 4d ago (2026-10-01); waiting for: 報價單; released by: 對方回信
[owt] WAITING-ON-REPLY LIMIT: the check decides that asked-at, what is waited for and the release event are present and well formed (OWT-022). It cannot decide that the request was really sent or that it is still unanswered (OWT-014, as for OWT-023). A row without all of them is judged by OWT-019 as before.
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**xspec475-waiting-declared-in-project-yaml** — `uds open-work waiting w.md --now 2026-10-05`

```text
[owt] OWT-020/021/022 walked 1 record(s) with a status field in 1 carrier(s) (today 2026-10-05); 0 carrier(s) had none
[owt]   not-yet-asked=0 asked-awaiting=1 waiting-unspecified=0 done=0 other=0 undecidable-table-rows=0
[owt]   asked-awaiting       w.md table row (line 3, row "問報價"): 問報價  (asked 4d ago)
[owt] A waiting item that is neither not-yet-asked nor asked-awaiting is named above, one by one; it is never folded into a total and never counted as done.
[owt] COVERAGE UNKNOWN (OWT-011): state words and field names are matched by vocabulary. A waiting item written in words the vocabulary does not hold is read as "other", not as waiting. A clean pass does not mean nothing is waiting unasked.
[owt] UNCALIBRATED (OWT-016): the state words, field names (English and Chinese), the derivable-subject word list and the stale-after threshold are initial judgments, none measured against real usage.
```

**xspec475-release-manifest-mode** — `uds --ui-lang zh-tw release manifest --checksum 09aaab3e2dc189c016d6abe715bff440fff3a637e693d2d1c50b3200bf496a9d`

```text
找不到 .standards/release-config.yaml（或它無法解析）；模式 manual 取自 .standards/manifest.json 的 options.release_mode。
✓ build-manifest.json 已產生
  版本: 1.2.0-rc.1
  Commit: 908b59b
  分支: master
  建置者: unknown
  時間: 2026-12-24T03:02:09.498Z
```

**xspec475-release-verify-manifest-mode** — `uds --ui-lang zh-tw release verify --artifact app.bin`

```text
找不到 .standards/release-config.yaml（或它無法解析）；模式 manual 取自 .standards/manifest.json 的 options.release_mode。
✓ Manifest 驗證通過
  版本: 1.2.0-rc.1
  Commit: 908b59b (一致)
  Checksum: 09aaab3e2dc189c016d6abe715bff440fff3a637e693d2d1c50b3200bf496a9d (一致)
  Staging: 未通過或無紀錄
```

**xspec475-release-verify-says-why** — `uds --ui-lang zh-tw release verify`

```text
verify 子命令僅在 manual 或 hybrid 模式下可用。
  找不到 .standards/release-config.yaml（或它無法解析）；模式 ci-cd 取自 .standards/manifest.json 的 options.release_mode。
```

**xspec475-spec-list-chinese-status** — `uds spec list`

```text
Micro-Specs

──────────────────────────────────────────────────────────────────────
ID                                 Status      Type      Title
──────────────────────────────────────────────────────────────────────
SPEC-011-bold                      draft       -         [SPEC-011] 登入規格
SPEC-010-table                     approved    -         部門介面規格
──────────────────────────────────────────────────────────────────────
Total: 2
```

**xspec475-next-action-slash-command** — `uds open-work next-action w.md`

```text
[owt] OWT-019 walked 2 next-action field(s) in 1 carrier(s); 0 empty/done field(s) not evaluated; 0 carrier(s) had no next-action field
[owt]   named-resolved=0 named-unresolved=2 unnamed=0 undecidable-table-rows=0
[owt]   of the named-unresolved (2): path-missing=0 not-resolvable=2
[owt] RESOLUTION: a path is looked up under <sandbox>/work/xspec475-next-action-slash-command (the current directory: no --root was given). Only a PATH is looked up. A command, a test name or a requirement identifier is checked for being named and is never looked up, so it counts as not-resolvable, not as a missing path. path-missing is a path that was looked up and is not there.
[owt] RESOLUTION: w.md is outside any git repository, so its paths are resolved against <sandbox>/work/xspec475-next-action-slash-command, not against where the file is; pass --root to say where its paths start
[owt]   named-unresolved w.md table column "下一步" (line 3, row "看全部工作"): `/work`  <- command:/work
[owt]   named-unresolved w.md table column "下一步" (line 4, row "做規格"): `/sdd create login`  <- command:/sdd create login
[owt] COVERAGE UNKNOWN (OWT-011): recognising a path/command/test name/identifier is pattern matching; an unrecognised format is reported as unnamed. A clean pass does not mean every next action is specific.
[owt] UNCALIBRATED (OWT-016): heading vocabulary, command list, extension list and identifier pattern are initial judgments.
```

**xspec475-run-warns-dropped-comment** — `uds run build --dry-run`

```text
uds run build  ← uds.project.yaml
$ node -p "'quoted

⚠ uds.project.yaml 第 3 行：build 的值在「空白加 #」處被 YAML 截斷，留下的指令引號不成對。
  請用引號包住整個值（例如 '...' 或 "..."），讓 # 留在指令裡。

(dry-run mode — 未實際執行)
```

**xspec475-run-comment-not-warned** — `uds run test --dry-run`

```text
uds run test  ← uds.project.yaml
$ dotnet test Tests.csproj

(dry-run mode — 未實際執行)
```

**xspec475-uninstall-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec475-uninstall/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec475-uninstall/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-uninstall-removes-empty-claude-dir** — `{node} uninstall-case.cjs {bin} uninstall --yes`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ Remove: scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ Skip: .husky/pre-commit (not found)
  ✓ Remove: skills/claude-code [project] → <sandbox>/work/xspec475-uninstall/.claude/skills/ (116 file(s) UDS wrote)
  ✓ Remove: AGENTS.md (delete file — everything outside the UDS block was generated by UDS)
  ✓ Remove: .standards/ (74 file(s) UDS wrote)
  ✓ Remove: scripts/ (empty folder created by UDS, removed)

  ✓ scripts/check-anti-fake-tests.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ✓ scripts/check-stubs.mjs (deleted — installed by UDS, unchanged since UDS wrote it)
  ⚠ .husky/pre-commit (not found)
  ✓ skills/claude-code [project] → <sandbox>/work/xspec475-uninstall/.claude/skills/ (116 file(s) UDS wrote)
  ✓ AGENTS.md (deleted — everything outside the UDS block was generated by UDS and is unchanged)
  ✓ .standards/ (74 file(s) UDS wrote)
  ✓ scripts/ (empty folder created by UDS, removed)

✓ Uninstall complete.
  Removed: 6  Skipped: 1  Errors: 0

CLAUDE-DIR-EXISTS=false
```

**xspec475-apply-records-init** — `uds init -y --skills-location project --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor, claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor, Claude Code
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 2 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 112 Skills to Cursor (<sandbox>/work/xspec475-apply-records/.cursor/skills/), Claude Code (<sandbox>/work/xspec475-apply-records/.claude/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Cursor (<sandbox>/work/xspec475-apply-records/.cursor/commands/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/xspec475-apply-records/.cursor/skills/ and Claude Code: <sandbox>/work/xspec475-apply-records/.claude/skills/
  Commands (51): Cursor: <sandbox>/work/xspec475-apply-records/.cursor/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor / Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-apply-records-skills-and-commands** — `{node} apply-case.cjs {bin}`

```text
CHECK-BEFORE-REPORTS-OLD-VERSION=true
APPLY-RAN=true
SKILLS-VERSION-IS-SHIPPED=true
COMMANDS-VERSION-IS-SHIPPED=true
SKILLS-NAMES-HAVE-LADDER=true
COMMANDS-NAMES-HAVE-AUDIT=true
CHECK-AFTER-REPORTS-OUTDATED=false
```

**xspec475-stale-option-init** — `uds init -y --skills-location none --output-lang traditional-chinese`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: traditional-chinese
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-stale-option-judged-by-current-rules** — `uds simulate -s commit-message -i "feat(user): 新增部門端點"`

```text
Simulating compliance for: commit-message
Input: feat(user): 新增部門端點
──────────────────────────────────────────────────
✓  Simulation Passed
Note: The installed option file "traditional-chinese" is version 1.0.0, older than the 2.0.0 this CLI ships, so this message was judged by the CLI's current rules. Run `uds update --apply` to bring the installed option file up to date.
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options, with the CLI's current rules for the option file(s) listed as out of date); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec475-spec-list-same-line-fields** — `uds spec list`

```text
Micro-Specs

──────────────────────────────────────────────────────────────────────
ID                                 Status      Type      Title
──────────────────────────────────────────────────────────────────────
SPEC-003-halfwidth                 approved    -         半形分隔
SPEC-002-acceptance-tests          draft       -         [SPEC-002] 驗收測試
──────────────────────────────────────────────────────────────────────
Total: 2
```

**xspec475-recommended-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec475-recommended-in-plan** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec475-recommended-in-check** — `uds check`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ○ Skills: Not installed

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info) — no such entry in .claude/settings.json, and scripts/hooks/log-skill-use.mjs is not installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-messa
... (430 characters omitted) ...
(standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards

Tip: Run `uds update` to install missing Skills/Commands
```

**xspec475-recommended-in-friction** — `uds audit --friction`

```text
UDS Audit Report
══════════════════════════════════════════════════

Friction Points (1)
────────────────────────────────────────
  [LOW] 2 recommended core standard(s) not installed (optional) — Not-installed
         turn-completion-integrity, pipeline-security-gates
         uds update --apply --add-standard turn-completion-integrity; uds update --apply --add-standard pipeline-security-gates
```

**xspec475-secret-management-points-at-psg** — `uds update --apply --yes --offline --add-standard secret-management-standards`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/secret-management-standards.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 73

- Applying reconciliation plan...
✔ Reconciliation complete: 3 succeeded
  Backup: .uds-backups/2026-12-24T03-02-15-343Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.



Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 93 more standard(s) in categories `uds init` never installs (core 57, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec482-relmode-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-relmode/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-relmode/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-config-release-manual** — `{node} drive.cjs {bin} "[[\"Select release mode\", \"\\u001b[B\\r\"]]" config --type release_mode`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing


Release Mode:
  Choose release mode, affects how versions are published

? Select release mode:
❯ CI/CD (Recommended) - CI/CD automatic publishing (GitHub Actions, GitLab CI, e
tc.)
  Manual - Manual packaging and deployment (RC workflow)
  Hybrid - CI builds + manual deployment

↑↓ navigate • ⏎ select? Select release mode:
  CI/CD (Recommended) - CI/CD automatic publishing (GitHub Actions, GitLab CI, e
tc.)
❯ Manual - Manual packaging and deployment (RC workflow)
  Hybrid - CI builds + manual deployment

↑↓ navigate • ⏎ select✔ Select release mode: Manual - Manual packaging and deployment (RC workflow)

  → Package → deploy to staging → test → promote to production
  → Best for: on-premise, air-gapped environments, manual QA


New Configuration:
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code
  Git Workflow: github-flow
  Release Mode: Manual (RC)
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

? Apply these changes? (Y/n)✔ Apply these changes? Yes
- Updating configuration...
✔ Configuration updated

✓ Configuration updated successfully!

? Apply changes now? (regenerate integration files) (Y/n)✔ Apply changes now? (regenerate integration files) Yes
- Applying changes...
✔ Changes applied successfully


DRIVE-EXIT=0
```

**xspec482-init-interactive-manual** — `{node} drive.cjs {bin} "[[\"Select release mode\", \"\\u001b[B\\r\"]]" init`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode


Display Language
  Select the language for CLI messages and AI Agent instructions
  (Use arrow keys to select, Enter to confirm)

? Select display language:
❯ English (Default for international teams)
  繁體中文 (Traditional Chinese)
  简体中文 (Simplified Chinese)

↑↓ navigate • ⏎ select✔ Select display language: English (Default for international teams)

  → CLI messages and AI Agent instructions will be in English


AI Development Tools
  Select the AI coding assistants you use with this project
  (Space to select, A to toggle all, Enter to confirm)

? Which AI tools are you using?
❯◉ Claude Code (CLAUDE.md)
 ◯ Cursor (.cursorrules)
 ◯ Windsurf (.windsurfrules)
 ◯ Cline (.clinerules)
 ◯ GitHub Copilot (.github/copilot-instructions.md)
 ◯ Google Antigravity (.agents/AGENTS.md)
 ◯ OpenAI Codex (AGENTS.md)

↑↓ navigate • space select • a all • i invert • ⏎ submit? Which AI tools are you using?
❯◉ Claude Code (CLAUDE.md)
 ◯ Cursor (.cursorrules)
 ◯ Windsurf (.windsurfrules)
 ◯ Cline (.clinerules)
 ◯ GitHub Copilot (.github/copilot-instructions.md)
 ◯ Google Antigravity (.agents/AGENTS.md)
 ◯ OpenAI Codex (AGENTS.md)

↑↓ navigate • space select • a all • i invert • ⏎ submit? Which AI tools are you using?
❯◉ Claude Code (CLAUDE.md)
 ◯ Cursor (.cursorrules)
 ◯ Windsurf (.windsurfrules)
 ◯ Cline (.clinerules)
 ◯ GitHub Copilot (.github/copilot-instructions.md)
 ◯ Google Antigravity (.agents/AGENTS.md)
 ◯ OpenAI Codex (AGENTS.md)

↑↓ navigate • space select • a all • i invert • ⏎ submit✔ Which AI tools are you using? Claude Code (CLAUDE.md)

AGENTS.md (Universal Standard)
  AGENTS.md is an open standard (AAIF) supported by 60K+ open source projects.
  Generating it allows Copilot, Jules, Codex, and other tools to auto-read your project standards.

? Generate AGENTS.md as a universal standards su
... (5758 characters omitted) ...
 Claude Code (<sandbox>/work/xspec482-relmode-init/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-relmode-init/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.


DRIVE-EXIT=0
```

**xspec482-apply-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-apply/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-apply/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-apply-standard-fails** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
⚠ Reconciliation completed with errors: 1 failed
  Backup: .uds-backups/2026-12-24T03-02-33-026Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Errors (1):
  Could not copy "<sandbox>/install/node_modules/universal-dev-standards/bundled/ai/standards/testing.ai.yaml" to "<sandbox>/work/xspec482-apply/.standards/testing.ai.yaml": permission denied (EACCES). This looks like a permission problem rather than a temporary file lock. Check: (1) the file is not marked read-only; (2) your account may read the source and write the file and its folder (owner and permissions; on Windows, the Security tab of the folder); (3) the folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, open '<sandbox>/work/xspec482-apply/.standards/testing.ai.yaml')


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Not everything was applied. The overall version record did not advance, and a skills or commands batch that failed keeps its old version record; a batch that succeeded has already recorded its new version. Fix the cause, then run `uds update --apply` again: it completes what is left.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec482-apply-again-completes** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-02-33-241Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec482-apply-skill-fails** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .claude/skills/commit-standards (skill not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
⚠ Reconciliation completed with errors: 1 failed
  Backup: .uds-backups/2026-12-24T03-02-33-475Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Errors (1):
  .claude/skills/commit-standards: EACCES: permission denied, open '<sandbox>/work/xspec482-apply/.claude/skills/commit-standards/SKILL.md'


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Not everything was applied. The overall version record did not advance, and a skills or commands batch that failed keeps its old version record; a batch that succeeded has already recorded its new version. Fix the cause, then run `uds update --apply` again: it completes what is left.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec482-hook-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-hook/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-hook/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**xspec482-hook-blocks-edited-standard** — `{node} edit-and-commit.cjs`

```text
Running UDS pre-commit checks...

Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:
  ⚠ .standards/testing.ai.yaml (modified)

  Summary: 72 unchanged, 1 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Actions available:
  • Run `uds check --restore` to restore all modified/missing files
  • Run `uds check --diff` to view changes
  • Run `uds check` for file-by-file decisions (interactive by default)

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/xspec482-hook/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you 
... (1619 characters omitted) ...
t. Not a behavior change (generated code, a rename with edits)?
    Record the exemption with its reason in .standards/test-policy.json:  "exempt": [{ "pattern": "<glob>", "reason": "<why>" }]
    To make this block the commit instead: set "mode": "block" in .standards/test-policy.json.
  ℹ [test-change] not counted: 2 script(s) that UDS installed and nobody has changed since.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (none of the staged files is one this scan looks at)
  ✓ [stub] scripts/check-stubs.mjs: nothing found in the staged files

⚠ Some issues detected. Review above for details.

[UDS] This commit is blocked: the UDS check found the issues listed above.
[UDS] To put the standard files back, run the UDS CLI with: check --restore

COMMIT-EXIT=1
COMMITS=0
```

**xspec482-oldhook-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-oldhook/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-oldhook/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**xspec482-oldhook-plan** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  + .git/hooks/pre-commit: would replace the hook an older UDS wrote (UDS 5.x to 6.13.1: `uds check 2>/dev/null || true`) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.

- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec482-oldhook-apply** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ✓ .git/hooks/pre-commit: replaced the hook an older UDS wrote (UDS 5.x to 6.13.1: `uds check 2>/dev/null || true`) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.

Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec482-oldhook-edited-kept** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ⚠ .git/hooks/pre-commit line 17 ("uds check 2>/dev/null || true") runs the UDS check and lets the commit through whatever it finds. The file is not exactly what UDS wrote, so it was left alone. Change that line to "universal-dev-standards check --ci" — it needs the UDS CLI installed in this project or on PATH.

Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec482-uninstall-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode, codex, opencode, geminiCli

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code, OpenAI Codex, OpenCode, Gemini CLI
  Skills: install/update to project
  Slash Commands: 2 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 3 integration files
- Installing Skills...
✔ Installed 224 Skills to Claude Code (<sandbox>/work/xspec482-uninstall/.claude/skills/), OpenAI Codex (<sandbox>/work/xspec482-uninstall/.agents/skills/), OpenCode (<sandbox>/work/xspec482-uninstall/.opencode/skill/), Gemini CLI (<sandbox>/work/xspec482-uninstall/.gemini/skills/)
- Installing slash commands...
✔ Installed 102 commands to: OpenCode (<sandbox>/work/xspec482-uninstall/.opencode/command/), Gemini CLI (<sandbox>/work/xspec482-uninstall/.gemini/commands/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-uninstall/.claude/skills/ and OpenAI Codex: <sandbox>/work/xspec482-uninstall/.agents/skills/ and OpenCode: <sandbox>/work/xspec482-uninstall/.opencode/skill/ and Gemini CLI: <sandbox>/work/xspec482-uninstall/.gemini/skills/
  Commands (51): OpenCode: <sa
... (82 characters omitted) ...
spec482-uninstall/.gemini/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code / OpenAI Codex / OpenCode / Gemini CLI to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**xspec482-uninstall-leaves-nothing** — `{node} -e "const fs=require('fs');const cp=require('child_process');const r=cp.spawnSync(process.execPath,[process.argv[1],'uninstall','--yes'],{encoding:'utf8',env:process.env});process.stdout.write((r.stdout||'')+(r.stderr||'')+'\\nUNINSTALL-EXIT='+r.status+'\\nGEMINI-DIR='+fs.existsSync('.gemini')+'\\nOPENCODE-DIR='+fs.existsSync('.opencode')+'\\nHOOK='+fs.existsSync('.git/hooks/pre-commit')+'\\n');" {bin}`

```text
UDS Uninstall
──────────────────────────────────────────────────

The following changes will be made:

  ✓ Remove: .git/hooks/pre-commit (UDS native hook, file removed - its text is exactly what UDS writes, so nothing of yours is in it)
  ✓ Remove: .git/hooks/commit-msg (UDS commit-msg hook, file removed — its text is exactly what UDS writes)
  ⚠ Skip: .husky/pre-commit (not found)
  ✓ Remove: skills/claude-code [project] → <sandbox>/work/xspec482-uninstall/.claude/skills/ (116 file(s) UDS wrote)
  ✓ Remove: skills/codex [project] → <sandbox>/work/xspec482-uninstall/.agents/skills/ (116 file(s) UDS wrote)
  ✓ Remove: skills/opencode [project] → <sandbox>/work/xspec482-uninstall/.opencode/skill/ (116 file(s) UDS wrote)
  ✓ Remove: skills/gemini-cli [project] → <sandbox>/work/xspec482-uninstall/.gemini/skills/ (116 file(s) UDS wrote)
  ✓ Remove: commands/opencode [project] → <sandbox>/work/xspec482-uninstall/.opencode/command/ (51 file(s) UDS wrote)
  ✓ Remove: commands/gemini-cli [project] → <sandbox>/work/xspec482-uninstall/.gemini/commands/ (51 file(s) UDS wrote)
  ✓ Remove: CLAUDE.md (remove UDS block, keep user content)
  ✓ Remove: AGENTS.md (remove UDS block, keep user content)
  ✓ Remove: GEMINI.md (remove UDS block, keep user content)
  ⚠ Skip: CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ⚠ Skip: AGENTS.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ⚠ Skip: GEMINI.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ✓ Remove: .standards/ (74 file(s) UDS wrote)
  ⚠ Skip: scripts/ (kept: created by UDS but not empty — still holds check-anti-fake-tests.mjs, check-stubs.mjs, which UDS did not write)

  ✓ .git/hooks/pre-commit (UDS native hook, file removed - its text is exactly what U
... (870 characters omitted) ...
 (UDS block removed)
  ✓ GEMINI.md (UDS block removed)
  ⚠ CLAUDE.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ⚠ AGENTS.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ⚠ GEMINI.md (kept: the text outside the UDS block — no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this)
  ✓ .standards/ (74 file(s) UDS wrote)
  ⚠ scripts/ (kept: created by UDS but not empty — still holds check-anti-fake-tests.mjs, check-stubs.mjs, which UDS did not write)

✓ Uninstall complete.
  Removed: 12  Skipped: 5  Errors: 0

UNINSTALL-EXIT=0
GEMINI-DIR=false
OPENCODE-DIR=false
HOOK=false
```

**xspec482-compile-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-compile/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-compile/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-compile-keeps-user-hook** — `uds compile`

```text
Compiled 4 enforcement standard(s) for claude-code
```

**xspec482-compile-no-scripts-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-compile-bare/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-compile-bare/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-compile-skips-missing-scripts** — `uds compile`

```text
Compiled 0 enforcement standard(s) for claude-code
  Skipped ai-instruction-standards: hook script not found: scripts/hooks/log-skill-use.mjs
  Skipped commit-message: hook script not found: scripts/hooks/validate-commit-msg.mjs
  Skipped logging: hook script not found: scripts/hooks/check-logging-standard.mjs
  Skipped security: hook script not found: scripts/hooks/check-dangerous-cmd.mjs
  Install the hook scripts with 'uds update --with-hooks' (or 'uds init --with-hooks'), then compile again.
```

**xspec482-fresh-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor, claudeCode, codex, opencode, geminiCli

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor, Claude Code, OpenAI Codex, OpenCode, Gemini CLI
  Skills: install/update to project
  Slash Commands: 3 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 4 integration files
- Installing Skills...
✔ Installed 280 Skills to Cursor (<sandbox>/work/xspec482-fresh/.cursor/skills/), Claude Code (<sandbox>/work/xspec482-fresh/.claude/skills/), OpenAI Codex (<sandbox>/work/xspec482-fresh/.agents/skills/), OpenCode (<sandbox>/work/xspec482-fresh/.opencode/skill/), Gemini CLI (<sandbox>/work/xspec482-fresh/.gemini/skills/)
- Installing slash commands...
✔ Installed 153 commands to: Cursor (<sandbox>/work/xspec482-fresh/.cursor/commands/), OpenCode (<sandbox>/work/xspec482-fresh/.opencode/command/), Gemini CLI (<sandbox>/work/xspec482-fresh/.gemini/commands/)

✓ Standards initialized successfully!

  77 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/xspec482-fresh/.cursor/skills/ and Claude Code: <sandbox>/work/xspec482-fresh/.claude/skills/ and OpenAI Codex: <sandbox>/work/xspec482-fresh/.agents/skills/ and O
... (123 characters omitted) ...
mands (51): Cursor: <sandbox>/work/xspec482-fresh/.cursor/commands/ and OpenCode: <sandbox>/work/xspec482-fresh/.opencode/command/ and Gemini CLI: <sandbox>/work/xspec482-fresh/.gemini/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor / Claude Code / OpenAI Codex / OpenCode / Gemini CLI to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-fresh-plan-no-changes** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec482-fresh-plan-skills** — `uds update --plan --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
=== Skills Plan (dry run — nothing is written) ===
  = Cursor (project): v7.2.0-beta.1 — unchanged
  = Claude Code (project): v7.2.0-beta.1 — unchanged
  = OpenAI Codex (project): v7.2.0-beta.1 — unchanged
  = OpenCode (project): v7.2.0-beta.1 — unchanged
  = Gemini CLI (project): v7.2.0-beta.1 — unchanged

Summary: 0 installation(s) would be updated, 5 unchanged.
  Locale that would be used: en
  Run `uds update --apply --yes --skills` to apply.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec482-fresh-plan-commands** — `uds update --plan --commands --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
=== Commands Plan (dry run — nothing is written) ===
  = Cursor (project): 51 command(s) — unchanged
  = OpenCode (project): 51 command(s) — unchanged
  = Gemini CLI (project): 51 command(s) — unchanged

Summary: 0 installation(s) would be reinstalled, 3 unchanged.
  Locale that would be used: en
```

**xspec482-rollback-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-rollback/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-rollback/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-rollback-newer-backup** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-02-40-475Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  1 backup(s) from an older UDS are still in the project root and were NOT removed by the limit:
    - .uds-backup-2026-10-13T05-53-52-485Z-0001
  UDS never deletes these. If you need them, move them out of the project yourself (for example, to a folder outside the repository).


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec482-rollback-names-older-backup** — `uds update --rollback`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Rolling back from: .uds-backups/2026-12-24T03-02-40-475Z-0001
  Created: 2026-12-24T03:02:40.476Z

.uds-backups/2026-12-24T03-02-40-475Z-0001 (reconcile)
  Restored 1 file(s), removed 1 file(s) the update had created.
  ← .standards/manifest.json
  ✕ .standards/testing.ai.yaml

  1 older backup(s) are not part of that series (it was made by an older UDS, which did not record what links one backup to the next, so it cannot be joined to the series) and were left alone.
  To restore one of them on its own: `uds update --rollback --from <backup>`. They are:
    .uds-backup-2026-10-13T05-53-52-485Z-0001  (2026-10-13T05:53:52.485Z)
Rollback successful. Restored 1 file(s), removed 1.
```

**xspec482-rollback-from-older-backup** — `uds update --rollback --from .uds-backup-2026-10-13T05-53-52-485Z-0001`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Rolling back from: .uds-backup-2026-10-13T05-53-52-485Z-0001
  Created: 2026-10-13T05:53:52.485Z

.uds-backup-2026-10-13T05-53-52-485Z-0001
  Restored 1 file(s), removed 0 file(s) the update had created.
  ← CLAUDE.md

Not restored:
  ! .uds-backup-2026-10-13T05-53-52-485Z-0001 was made by an older UDS: files that update created, and .standards/manifest.json, were not recorded and are not restored from it.
Rollback finished for everything inside this project, except the items listed above.
```

**xspec482-json-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-json/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-json/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-json-compliant** — `uds check --json --offline`

```text
{
  "success": true,
  "initialized": true,
  "completed": true,
  "compliant": true,
  "version": "7.2.0-beta.1",
  "installed": "2026-12-24",
  "files": {
    "unchanged": 73,
    "modified": [],
    "missing": [],
    "retired": []
  },
  "skillIssues": 0,
  "commandIssues": 0,
  "integrationBlocks": {
    "modified": [],
    "missing": [],
    "noMarkers": [],
    "ambiguous": []
  },
  "testChangeBlocked": false,
  "testGatesBlocked": false,
  "hooks": {
    "wired": 0,
    "notWired": [
      {
        "tool": "claude-code",
        "standard": "ai-instruction-standards",
        "event": "PreToolUse",
        "matcher": "Skill",
        "script": "scripts/hooks/log-skill-use.mjs",
        "severity": "info",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "commit-message",
        "event": "PreToolUse",
        "matcher": "Bash",
        "script": "scripts/hooks/validate-commit-msg.mjs",
        "severity": "error",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "logging",
        "event": "PostToolUse",
        "matcher": "Write",
        "script": "scripts/hooks/check-logging-standard.mjs",
        "severity": "warning",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "security-standards",
        "event": "PreToolUse",
        "matcher": "Bash",
        "script": "scripts/hooks/check-dangerous-cmd.mjs",
        "severity": "error",
        "configured": false,
        "scriptPresent": false
      }
    ]
  }
}
```

**xspec482-json-edited** — `uds check --json --offline`

```text
{
  "success": false,
  "initialized": true,
  "completed": true,
  "compliant": false,
  "version": "7.2.0-beta.1",
  "installed": "2026-12-24",
  "files": {
    "unchanged": 72,
    "modified": [
      ".standards/testing.ai.yaml"
    ],
    "missing": [],
    "retired": []
  },
  "skillIssues": 0,
  "commandIssues": 0,
  "integrationBlocks": {
    "modified": [],
    "missing": [],
    "noMarkers": [],
    "ambiguous": []
  },
  "testChangeBlocked": false,
  "testGatesBlocked": false,
  "hooks": {
    "wired": 0,
    "notWired": [
      {
        "tool": "claude-code",
        "standard": "ai-instruction-standards",
        "event": "PreToolUse",
        "matcher": "Skill",
        "script": "scripts/hooks/log-skill-use.mjs",
        "severity": "info",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "commit-message",
        "event": "PreToolUse",
        "matcher": "Bash",
        "script": "scripts/hooks/validate-commit-msg.mjs",
        "severity": "error",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "logging",
        "event": "PostToolUse",
        "matcher": "Write",
        "script": "scripts/hooks/check-logging-standard.mjs",
        "severity": "warning",
        "configured": false,
        "scriptPresent": false
      },
      {
        "tool": "claude-code",
        "standard": "security-standards",
        "event": "PreToolUse",
        "matcher": "Bash",
        "script": "scripts/hooks/check-dangerous-cmd.mjs",
        "severity": "error",
        "configured": false,
        "scriptPresent": false
      }
    ]
  }
}
```

**xspec482-types-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-types/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-types/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-types-hook-accepts-security** — `{node} -e "const r=require('child_process').spawnSync(process.execPath,['scripts/hooks/validate-commit-msg.mjs','security(auth): rotate keys'],{encoding:'utf8'});process.stdout.write('HOOK-EXIT='+r.status+'\\n'+r.stderr);"`

```text
HOOK-EXIT=0
```

**xspec482-types-simulate-accepts-security** — `uds simulate -s commit-message -i "security(auth): rotate keys"`

```text
Simulating compliance for: commit-message
Input: security(auth): rotate keys
──────────────────────────────────────────────────
✓  Simulation Passed
Checked: header format <type>(<scope>): <subject>; type is one of: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security (from .standards/options); rule scope-lowercase; rule subject-max-length
Not checked: rule imperative-mood (the standard gives no machine-checkable pattern); rule no-mixed-changes and the commit language option
```

**xspec482-outputlang-rejects** — `uds init -y --output-lang klingon`

```text
Unsupported --output-lang "klingon". Supported: english, traditional-chinese, bilingual.
```

**xspec482-zhcn-bilingual** — `uds init -y --locale zh-cn --output-lang bilingual --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: 简体中文
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: Bilingual
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 1 extension files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-zhcn/.claude/skills/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-zhcn/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-release-head-wording** — `uds release verify`

```text
✗ Manifest verification failed
  - commit mismatch: manifest has "deadbee", the current HEAD is "unknown"
  Staging: not passed, or no record

fatal: not a git repository (or any of the parent directories): .git
```

**xspec482-release-english** — `uds --ui-lang en release promote 1.2.0`

```text
Release Promote: RC → Stable
────────────────────────────────────────
  Current version: 1.2.0-rc.1
  Promote to: 1.2.0

This command records no promotion and creates no Git tag; it only lists the next steps.

Next steps (you run them):
  1. Update the version files to 1.2.0
  2. git tag v1.2.0
  3. Package again from that commit
  4. Run uds release deploy production to record the deployment
```

**xspec482-release-zh-cn** — `uds --ui-lang zh-cn release promote 1.2.0`

```text
Release Promote: RC → Stable
────────────────────────────────────────
  当前版本: 1.2.0-rc.1
  晋升目标: 1.2.0

这个命令不会创建晋升记录，也不会创建 Git tag；它只列出下一步要执行的事。

下一步（由你执行）:
  1. 把版本文件更新为 1.2.0
  2. git tag v1.2.0
  3. 从此 commit 重新打包
  4. 执行 uds release deploy production 记录部署
```

**xspec482-mcp-ping-and-tool-error** — `uds mcp serve`

```text
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"uds-design-standards","version":"1.0.0"}}}
{"jsonrpc":"2.0","id":2,"result":{}}
{"jsonrpc":"2.0","id":3,"result":{"content":[{"type":"text","text":"ENOENT: no such file or directory, open '<sandbox>/work/xspec482-mcp/no-such-DESIGN.md'"}],"isError":true}}

UDS MCP Design Standards Server started (stdio)
```

**xspec482-noupdatecheck-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-noupdate/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-noupdate/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec482-noupdatecheck-asks-nothing** — `uds check`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/xspec482-noupdate/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severi
... (546 characters omitted) ...
t installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ✓ [stub] scripts/check-stubs.mjs: nothing found

✓ Project is compliant with standards
```

**xspec482-noupdatecheck-control** — `uds check`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

- Checking for CLI updates...
  ℹ Could not check for CLI updates (offline mode)

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/xspec482-noupdate/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill
... (628 characters omitted) ...
t installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ✓ [stub] scripts/check-stubs.mjs: nothing found

✓ Project is compliant with standards
```

**xspec482-auditask-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec482-auditask/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec482-auditask/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec483-both-init** — `uds init -y --skills-location project --format both`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Both
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 146 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/xspec483-both/.claude/skills/)

✓ Standards initialized successfully!

  148 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec483-both/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**std-md-carries-no-handwritten-date** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**xspec483-both-plan-no-changes** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec483-both-plan-restores-missing-copies** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

+ Create (2):
  + .standards/checkin-standards.ai.yaml (standard not found on disk)
  + .standards/code-review-checklist.md (standard not found on disk)

Summary:
  Create: 2
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 199

Run `uds update --apply` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec483-both-apply-keeps-both-copies** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (2):
  + .standards/checkin-standards.ai.yaml (standard not found on disk)
  + .standards/code-review-checklist.md (standard not found on disk)

Summary:
  Create: 2
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 199

- Applying reconciliation plan...
✔ Reconciliation complete: 2 succeeded
  Backup: .uds-backups/2026-12-24T03-02-48-732Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**xspec483-both-plan-clean-after-apply** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec483-both-plan-follows-format-change** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

- Delete (70):
  - .standards/acceptance-criteria-traceability.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/acceptance-test-driven-development.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/accessibility-standards.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/adr-standards.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/agent-dispatch.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/ai-agreement-standards.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/ai-command-behavior.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/ai-friendly-architecture.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/ai-instruction-standards.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/ai-response-navigation.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/anti-hallucination.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/api-design-standards.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/behavior-driven-development.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/behavior-snapshot.md (this project no longer selects it (UDS still ships it, so re-selecting restores it))
  - .standards/changelog-standards.md (this proj
... (7422 characters omitted) ...
integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**xspec486-yes-user-level-leaves-antigravity-out** — `uds init --yes --skills-location user`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode, antigravity

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code, Google Antigravity
  Skills: install/update to user
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 2 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
⚠ Google Antigravity: has no user-level skills folder (only the project one) — nothing was installed for it at the user level; run again with --skills-location project to install it into this project
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/home/xspec486-agy/.claude/skills)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/home/xspec486-agy/.claude/skills
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec486-config-antigravity-user-level-says-so** — `uds config --type skills --ai-tool antigravity --skills-location user`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code, antigravity
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

Google Antigravity has no user-level skills folder; nothing was installed.
  Use --skills-location project to install its Skills into this project.
```

**xspec486-config-antigravity-project-level-installs** — `uds config --type skills --ai-tool antigravity --skills-location project`

```text
Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code, antigravity
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing

- Installing Skills for Google Antigravity (project level)...
Skills installed for Google Antigravity
```

**xspec486-rel-init** — `uds init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode, codex, geminiCli

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code, OpenAI Codex, Gemini CLI
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 3 integration files
- Installing Skills...
✔ Installed 168 Skills to Claude Code (<sandbox>/work/xspec486-rel/.claude/skills/), OpenAI Codex (<sandbox>/work/xspec486-rel/.agents/skills/), Gemini CLI (<sandbox>/work/xspec486-rel/.gemini/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Gemini CLI (<sandbox>/work/xspec486-rel/.gemini/commands/)

✓ Standards initialized successfully!

  76 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/xspec486-rel/.claude/skills/ and OpenAI Codex: <sandbox>/work/xspec486-rel/.agents/skills/ and Gemini CLI: <sandbox>/work/xspec486-rel/.gemini/skills/
  Commands (51): Gemini CLI: <sandbox>/work/xspec486-rel/.gemini/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code / OpenAI Codex / Gemini CLI to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec486-plan-names-files-with-slash** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

+ Create (2):
  + .claude/skills/commit-standards (skill not found on disk)
  + .gemini/commands/ac-coverage.toml (command not found on disk)

Summary:
  Create: 2
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 293

Run `uds update --apply` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**hook-exit-codes-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/hook-exit-codes/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/hook-exit-codes/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**hook-dangerous-cmd-blocks-with-exit-2** — `{node} -e "const r=(c,e)=>require('child_process').spawnSync(process.execPath,['scripts/hooks/check-dangerous-cmd.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:Object.assign({command:c},e)}),encoding:'utf8'});const a=r('rm -rf /'),b=r('rm -rf /tmp/x'),c=r('ls -la',{description:'rm -rf /'});process.stdout.write('BLOCK-EXIT='+a.status+'\\nCLEANUP-EXIT='+b.status+'\\nDESCRIPTION-EXIT='+c.status+'\\n'+a.stderr);"`

```text
BLOCK-EXIT=2
CLEANUP-EXIT=0
DESCRIPTION-EXIT=0
Blocked by UDS security standard (rule: rm-recursive-root-or-home): rm -rf /
```

**hook-logging-standard-exit-2** — `{node} -e "const r=t=>require('child_process').spawnSync(process.execPath,['scripts/hooks/check-logging-standard.mjs'],{input:JSON.stringify({hook_event_name:'PostToolUse',tool_name:'Write',tool_input:{file_path:'src/a.ts',content:t}}),encoding:'utf8'});const a=r('console.log(1);'),b=r('const x = 1;');process.stdout.write('LOGGING-EXIT='+a.status+'\\nCLEAN-EXIT='+b.status+'\\n'+a.stderr);"`

```text
LOGGING-EXIT=2
CLEAN-EXIT=0
Unstructured logging detected. Use structured logging (e.g., JSON logger) instead.
```

**commit-msg-hook-forms-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/commit-msg-hook-forms/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/commit-msg-hook-forms/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**commit-msg-hook-checks-combined-flags** — `{node} -e "const q=String.fromCharCode(34),r=c=>require('child_process').spawnSync(process.execPath,['scripts/hooks/validate-commit-msg.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:{command:c}}),encoding:'utf8'});const a=r('git commit -am wip'),b=r('git commit --message=wip'),c=r('git commit -m '+q+'feat: a; b'+q),d=r('git commit -F msg.txt');process.stdout.write('COMBINED-EXIT='+a.status+'\\nLONG-EXIT='+b.status+'\\nSEMICOLON-EXIT='+c.status+'\\nFILE-EXIT='+d.status+'\\n'+a.stderr);"`

```text
COMBINED-EXIT=2
LONG-EXIT=2
SEMICOLON-EXIT=0
FILE-EXIT=0
❌ Invalid commit message format: "wip"
   Expected: <type>(<scope>): <subject>
   Valid types: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security
```

**update-both-scopes-init** — `uds init -y --skills-location project --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Cursor (<sandbox>/work/update-skills-and-commands/.cursor/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Cursor (<sandbox>/work/update-skills-and-commands/.cursor/commands/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/update-skills-and-commands/.cursor/skills/
  Commands (51): Cursor: <sandbox>/work/update-skills-and-commands/.cursor/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**update-both-scopes-apply** — `uds update --apply --yes --skills --commands --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .cursor/commands/audit.md (command not found on disk)

~ Update (1):
  ~ .cursor/skills/commit-standards (content changed (hash mismatch))

Summary:
  Create: 1
  Update: 1
  Migrate Block: 0
  Delete: 0
  Unchanged: 180

- Applying reconciliation plan...
✔ Reconciliation complete: 2 succeeded
  Backup: .uds-backups/2026-12-24T03-02-52-768Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Updating Skills for all AI Agents...

Current Skills status:
  Cursor (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-02-52-779Z-0002
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

Updating slash commands for all AI Agents...

Current commands status:
  Cursor (project): 51 commands in <sandbox>/work/update-skills-and-commands/.cursor/commands/

- Installing commands...
✔ Updated 51 commands for 1 AI tool(s): Cursor (project): <sandbox>/work/update-skills-and-commands/.cursor/commands/
  Backup: .uds-backups/2026-12-24T03-02-52-863Z-0003
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
```

**update-both-scopes-apply-swapped** — `uds update --apply --yes --commands --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .cursor/commands/audit.md (command not found on disk)

~ Update (1):
  ~ .cursor/skills/commit-standards (content changed (hash mismatch))

Summary:
  Create: 1
  Update: 1
  Migrate Block: 0
  Delete: 0
  Unchanged: 180

- Applying reconciliation plan...
✔ Reconciliation complete: 2 succeeded
  Backup: .uds-backups/2026-12-24T03-02-53-158Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Updating Skills for all AI Agents...

Current Skills status:
  Cursor (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-02-53-168Z-0002
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

Updating slash commands for all AI Agents...

Current commands status:
  Cursor (project): 51 commands in <sandbox>/work/update-skills-and-commands/.cursor/commands/

- Installing commands...
✔ Updated 51 commands for 1 AI tool(s): Cursor (project): <sandbox>/work/update-skills-and-commands/.cursor/commands/
  Backup: .uds-backups/2026-12-24T03-02-53-258Z-0003
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  Removed 1 old backup(s) beyond the limit of 5 in .uds-backups/:
    ✕ .uds-backups/2026-12-24T03-02-52-768Z-0001
```

**update-both-scopes-no-apply** — `uds update --skills --commands --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Updating Skills for all AI Agents...

Current Skills status:
  Cursor (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-02-53-461Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  Removed 1 old backup(s) beyond the limit of 5 in .uds-backups/:
    ✕ .uds-backups/2026-12-24T03-02-52-779Z-0002

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

Updating slash commands for all AI Agents...

Current commands status:
  Cursor (project): 50 commands in <sandbox>/work/update-skills-and-commands/.cursor/commands/

- Installing commands...
✔ Updated 51 commands for 1 AI tool(s): Cursor (project): <sandbox>/work/update-skills-and-commands/.cursor/commands/
  Backup: .uds-backups/2026-12-24T03-02-53-591Z-0002
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
  Removed 1 old backup(s) beyond the limit of 5 in .uds-backups/:
    ✕ .uds-backups/2026-12-24T03-02-52-863Z-0003
```

**std-hook-entry-test-rule** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**skills-prune-init** — `uds init -y --skills-location project --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Cursor (<sandbox>/work/skills-hash-prune/.cursor/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Cursor (<sandbox>/work/skills-hash-prune/.cursor/commands/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/skills-hash-prune/.cursor/skills/
  Commands (51): Cursor: <sandbox>/work/skills-hash-prune/.cursor/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**skills-prune-update-drops-record** — `uds update --apply --yes --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

~ Update (1):
  ~ .cursor/skills/commit-standards (content changed (hash mismatch))

Summary:
  Create: 0
  Update: 1
  Migrate Block: 0
  Delete: 0
  Unchanged: 181

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-02-54-263Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Updating Skills for all AI Agents...

Current Skills status:
  Cursor (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-02-54-275Z-0002
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**skills-prune-check-reports-no-missing** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Commands File Integrity
  ✓ All command files intact (51 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

AI Tool Integration Status:
  ✓ .cursorrules:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Cursor:
    ✓ Skills Installed:
      - Project: <sandbox>/work/skills-hash-prune/.cursor/skills/
        Version: 7.2.0-beta.1
    ✓ Commands: 51 installed
      Path: <sandbox>/work/skills-hash-prune/.cursor/commands/
      Version: 7.2.0-beta.1

  Tracked installations:
    - cursor: project
  Tracked command installations:
    - cursor: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ✓ [stub] scripts/check-stubs.mjs: nothing found
    · empty-function scan has no rule for: (no extension) (markers and "not implemented" bodies were still searched)

✓ Project is compliant with standards
```

**dev-workflow-guide-links-resolve** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**skills-installed-links-rewritten** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**commands-installed-links-rewritten** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**commands-gemini-links-init** — `uds init -y --skills-location none --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: geminiCli

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Gemini CLI
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing slash commands...
✔ Installed 51 commands to: Gemini CLI (<sandbox>/work/commands-gemini-links/.gemini/commands/)

✓ Standards initialized successfully!

  75 files copied to project
  Commands (51): Gemini CLI: <sandbox>/work/commands-gemini-links/.gemini/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**commands-gemini-links-rewritten** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**ghost-standard-init** — `uds init -y --skills-location project --format ai --agents-md`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: cursor

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Cursor
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Cursor (<sandbox>/work/check-ghost-standard/.cursor/skills/)
- Installing slash commands...
✔ Installed 51 commands to: Cursor (<sandbox>/work/check-ghost-standard/.cursor/commands/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Cursor: <sandbox>/work/check-ghost-standard/.cursor/skills/
  Commands (51): Cursor: <sandbox>/work/check-ghost-standard/.cursor/commands/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Cursor to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**ghost-standard-control-ticks-synced** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Commands File Integrity
  ✓ All command files intact (51 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

AI Tool Integration Status:
  ✓ .cursorrules:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Cursor:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ghost-standard/.cursor/skills/
        Version: 7.2.0-beta.1
    ✓ Commands: 51 installed
      Path: <sandbox>/work/check-ghost-standard/.cursor/commands/
      Version: 7.2.0-beta.1

  Tracked installations:
    - cursor: project
  Tracked command installations:
    - cursor: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**ghost-standard-named-not-ticked** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Commands File Integrity
  ✓ All command files intact (51 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

AI Tool Integration Status:
  ⚠ .cursorrules:
    Standards index present
    73/74 standards referenced
    Missing: ghost-standard-xyz

  To fix integration issues:
    • Run `uds update` to sync all integration files
    • Run `uds config --type ai_tools` to manage AI tools

AGENTS.md Standards Sync
  ⚠ AGENTS.md standards synced, with manifest entries not counted (70/70)
    Manifest entries that match no installed standard (1), not counted above: ghost-standard-xyz
    They were removed upstream or misspelled. `uds update` does not prune them: delete them from the "standards" list in .standards/manifest.json.

Skills Status:
  Cursor:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ghost-standard/.cursor/skills/
        Version: 7.2.0-beta.1
    ✓ Commands: 51 installed
      Path: <sandbox>/work/check-ghost-standard/.cursor/commands/
      Version: 7.2.0-beta.1

  Tracked installations:
    - cursor: project
  Tracked command installations:
    - cursor: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    74 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**hook-scripts-update-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/hook-scripts-update/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/hook-scripts-update/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**hook-scripts-update-apply-replaces** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

  ✓ replaced 1 out-of-date hook script(s) in scripts/hooks/: check-dangerous-cmd.mjs (unmodified copy from UDS v6.9.0)
  Backup: .uds-backups/2026-12-24T03-02-56-878Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Standards, skills and integrations are up to date; only hook scripts needed changes.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**hook-scripts-update-backup-holds-original** — `{node} -e "const fs=require('fs'),path=require('path'),cp=require('child_process');const root='.uds-backups';const ids=fs.existsSync(root)?fs.readdirSync(root).filter(n=>fs.existsSync(path.join(root,n,'backup-manifest.json'))):[];const hooks=ids.filter(n=>JSON.parse(fs.readFileSync(path.join(root,n,'backup-manifest.json'),'utf8')).label==='hooks');const f=hooks.length?path.join(root,hooks[0],'scripts','hooks','check-dangerous-cmd.mjs'):null;const old=f&&fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';const r=cp.spawnSync(process.execPath,['scripts/hooks/check-dangerous-cmd.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:{command:'rm -rf /'}}),encoding:'utf8'});process.stdout.write('HOOK-BACKUPS='+hooks.length+'\\nBACKUP-HAS-ORIGINAL='+old.includes('Exit code: 0 = safe, 1 = dangerous')+'\\nBLOCK-EXIT='+r.status+'\\n');"`

```text
HOOK-BACKUPS=1
BACKUP-HAS-ORIGINAL=true
BLOCK-EXIT=2
```

**hook-scripts-update-rollback-restores** — `uds update --rollback`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Rolling back from: .uds-backups/2026-12-24T03-02-56-878Z-0001
  Created: 2026-12-24T03:02:56.880Z

.uds-backups/2026-12-24T03-02-56-878Z-0001 (hooks)
  Restored 2 file(s), removed 0 file(s) the update had created.
  ← scripts/hooks/check-dangerous-cmd.mjs
  ← .standards/manifest.json

Rollback successful. Restored 2 file(s), removed 0.
```

**hook-scripts-update-keeps-edited** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

  ! 1 hook script(s) in scripts/hooks/ differ from this UDS version and were kept: check-dangerous-cmd.mjs
    They match no copy UDS ever shipped, so they look edited (or are not UDS's). An edited script does not receive fixes made to the shipped one.
    To overwrite them with the shipped versions (a backup is taken first): uds update --with-hooks --force

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**hook-scripts-update-plain-replaces** — `uds update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
  ✓ replaced 1 out-of-date hook script(s) in scripts/hooks/: check-dangerous-cmd.mjs (unmodified copy from UDS v6.9.0)
  Backup: .uds-backups/2026-12-24T03-02-57-580Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
```

**hook-scripts-update-force-backs-up-edit** — `uds update --with-hooks --force --ai-tool claude-code --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks
  claude-code: --ai-tool
  · claude-code: already installed, not touched — .claude/settings.json
  ! --force: overwrote 1 edited hook script(s) with the shipped version: check-dangerous-cmd.mjs
  Backup: .uds-backups/2026-12-24T03-02-57-778Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.
```

**retired-standard-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/retired-standard/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/retired-standard/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**retired-standard-apply-removes-it** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

~ Migrate Block (1):
  ~ CLAUDE.md (integration content differs from what would be generated)

- Delete (1):
  - .standards/open-work-tracking.ai.yaml (UDS no longer ships this file (re-selecting will not bring it back))

Summary:
  Create: 0
  Update: 0
  Migrate Block: 1
  Delete: 1
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 2 succeeded
  Backup: .uds-backups/2026-12-24T03-02-58-638Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**retired-standard-check-clean** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/retired-standard/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severit
... (550 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**retired-standard-rollback-restores-it** — `uds update --rollback --yes`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Rolling back from: .uds-backups/2026-12-24T03-02-58-638Z-0001
  Created: 2026-12-24T03:02:58.640Z

.uds-backups/2026-12-24T03-02-58-638Z-0001 (reconcile)
  Restored 3 file(s), removed 0 file(s) the update had created.
  ← .standards/open-work-tracking.ai.yaml
  ← CLAUDE.md
  ← .standards/manifest.json

Rollback successful. Restored 3 file(s), removed 0.
```

**init-shared-cause-printed-once-macos** — `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 0 standard files
- Generating integration files...
✔ Generated 0 integration files
- Generating AGENTS.md (universal summary)...
⚠ Could not generate AGENTS.md
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-shared-cause-printed-once-macos/.claude/skills/)

Installation failed and was rolled back: Transaction verification failed for uds init
    Could not create the folder "<sandbox>/work/init-shared-cause-printed-once-macos/.standards": permission denied (EACCES). This looks like a permission problem rather than a temporary file lock. Check: (1) the folder, or the folder above it, is not marked read-only; (2) your account may create folders in the parent folder (owner and permissions; on Windows, the Security tab of the parent folder); (3) the parent folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, mkdir '<sandbox>/work/init-shared-cause-printed-once-macos/.standards')
      -> 66 files affected, the first 
... (273 characters omitted) ...
ike a permission problem rather than a temporary file lock. Check: (1) the folder, or the folder above it, is not marked read-only; (2) your account may create folders in the parent folder (owner and permissions; on Windows, the Security tab of the parent folder); (3) the parent folder is not on a read-only drive or in a protected location. Fix the permission, then run the command again. (Original error: EACCES: permission denied, mkdir '<sandbox>/work/init-shared-cause-printed-once-macos/.standards/options')
      -> 7 files affected, the first 3: ai/options/commit-message/english.ai.yaml, ai/options/git-workflow/github-flow.ai.yaml, ai/options/git-workflow/squash-merge.ai.yaml
    claude-code: EACCES: permission denied, open '<sandbox>/work/init-shared-cause-printed-once-macos/CLAUDE.md'
```

**check-ci-refs-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/check-ci-refs/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/check-ci-refs/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**check-ci-refs-clean** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-refs/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: 
... (547 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**check-ci-refs-broken** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 72 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ✗ CLAUDE.md:
    mentions paths that do not exist in this project:
      - .standards/self-review-protocol.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml
  ✗ AGENTS.md:
    mentions paths that do not exist in this project:
      - .standards/self-review-protocol.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ AGENTS.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - anti-hallucination.ai.yaml
      - checkin-standards.ai.yaml
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

  Run `uds update --sync-refs` to fix reference issues.

AI Tool Integration Status:
  ✓
... (1592 characters omitted) ...
 claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

⚠ Some issues detected. Review above for details.
```

**check-ci-commands-init** — `uds init -y --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode, codex, opencode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code, OpenAI Codex, OpenCode
  Skills: install/update to project
  Slash Commands: 1 locations
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 2 integration files
- Installing Skills...
✔ Installed 168 Skills to Claude Code (<sandbox>/work/check-ci-commands/.claude/skills/), OpenAI Codex (<sandbox>/work/check-ci-commands/.agents/skills/), OpenCode (<sandbox>/work/check-ci-commands/.opencode/skill/)
- Installing slash commands...
✔ Installed 51 commands to: OpenCode (<sandbox>/work/check-ci-commands/.opencode/command/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/check-ci-commands/.claude/skills/ and OpenAI Codex: <sandbox>/work/check-ci-commands/.agents/skills/ and OpenCode: <sandbox>/work/check-ci-commands/.opencode/skill/
  Commands (51): OpenCode: <sandbox>/work/check-ci-commands/.opencode/command/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code / OpenAI Codex / OpenCode to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**check-ci-commands-clean** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (348 files)

Commands File Integrity
  ✓ All command files intact (51 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced
  ✓ AGENTS.md:
    Standards index present
    73/73 standards referenced

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.claude/skills/
        Version: 7.2.0-beta.1
  OpenAI Codex:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.agents/skills/
        Version: 7.2.0-beta.1
  OpenCode:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.opencode/skill/
        Version: 7.2.0-beta.1
    ✓ Commands: 51 installed
      Path: <sandbox>/work/check-ci-commands/.opencode/command/
      Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project
    - codex: project
    - opencode: project
  Tracked command installations:
    - opencode: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Sk
... (1117 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**check-ci-commands-untracked** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (348 files)

Commands File Integrity
  ⚠ 1 installed command file(s) are covered by no hash — integrity is not checked for them
      - opencode/uds-acceptance-extra.md
  Run `uds update --commands` to record them again.
  51 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced
  ✓ AGENTS.md:
    Standards index present
    73/73 standards referenced

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.claude/skills/
        Version: 7.2.0-beta.1
  OpenAI Codex:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.agents/skills/
        Version: 7.2.0-beta.1
  OpenCode:
    ✓ Skills Installed:
      - Project: <sandbox>/work/check-ci-commands/.opencode/skill/
        Version: 7.2.0-beta.1
    ✓ Commands: 52 installed
      Path: <sandbox>/work/check-ci-commands/.opencode/command/
      Version: 6.14.1

  Tracked installations:
    - claude-code: project
    - codex: project
    - opencode: project
  Tracked command installati
... (1305 characters omitted) ...
 claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

⚠ Some issues detected. Review above for details.
```

**init-format-both-lists-options-under-options** — `uds init -y --skills-location project --format both`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Both
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 146 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/format-both-options/.claude/skills/)

✓ Standards initialized successfully!

  148 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/format-both-options/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**format-both-check-ci-exits-0** — `uds check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 143 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - error-code-standards.md
      - logging-standards.md
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml
      - testing-standards.md

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    80/80 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (7/7)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/format-both-options/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    80 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolU
... (642 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**issue297-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/issue297-unclosed/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/issue297-unclosed/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**issue297-unclosed-refused** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

~ Migrate Block (1):
  ~ CLAUDE.md (UDS markers damaged, will not be written: Marker "<!-- UDS:STANDARDS:START -->" on line 4 has no matching "<!-- UDS:STANDARDS:END -->" — the UDS block is not closed. Refusing to write; add the END line where the block should stop (or delete the START line) and run again.)

Summary:
  Create: 0
  Update: 0
  Migrate Block: 1
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
⚠ Reconciliation completed with errors: 1 failed
  Backup: .uds-backups/2026-12-24T03-03-04-626Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Errors (1):
  Marker "<!-- UDS:STANDARDS:START -->" on line 4 has no matching "<!-- UDS:STANDARDS:END -->" — the UDS block is not closed. Refusing to write; add the END line where the block should stop (or delete the START line) and run again.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Not everything was applied. The overall version record did not advance, and a skills or commands batch that failed keeps its old version record; a batch that succeeded has already recorded its new version. Fix the cause, then run `uds update --apply` again: it completes what is left.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**optional-skills-init** — `uds init -y --skills-location project --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/optional-skills/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/optional-skills/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**optional-skills-plan-names-it** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**optional-skills-add-skill** — `uds update --add-skill open-work --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Skill choices
  + added open-work (open-work-assistant) to Claude Code (<sandbox>/work/optional-skills/.claude/skills/)
    recorded in the manifest (skills.extra); updates keep it. Undo: uds update --remove-skill open-work
  Backup: .uds-backups/2026-12-24T03-03-05-541Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work
```

**optional-skills-add-survives-apply** — `uds update --apply --yes --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work

Updating Skills for all AI Agents...

Current Skills status:
  Claude Code (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-03-05-887Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work
```

**optional-skills-remove-skill** — `uds update --remove-skill commit --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Skill choices
  - removed commit (commit-standards) from Claude Code (<sandbox>/work/optional-skills/.claude/skills/)
    recorded in the manifest (skills.excluded); no later update installs it. Undo: uds update --add-skill commit
  Backup: .uds-backups/2026-12-24T03-03-06-195Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work
  - commit (commit-standards): removed by this project (skills.excluded in the manifest), so no update installs it. Add it back: uds update --add-skill commit
```

**optional-skills-remove-stays-removed** — `uds update --apply --yes --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work
  - commit (commit-standards): removed by this project (skills.excluded in the manifest), so no update installs it. Add it back: uds update --add-skill commit

Updating Skills for all AI Agents...

Current Skills status:
  Claude Code (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-03-06-564Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): installed in Claude Code. Remove it: uds update --remove-skill open-work
  - commit (commit-standards): removed by this project (skills.excluded in the manifest), so no update installs it. Add it back: uds update --add-skill commit
```

**optional-skills-unknown-name** — `uds update --add-skill no-such-skill --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Unknown skill 'no-such-skill'. UDS does not ship a skill with that name.
  Skills you can name (skill name, with the folder name in brackets when it differs):
    ac-coverage, adr (adr-assistant), ai-collaboration-standards, ai-friendly-architecture, ai-instruction-standards, api-design (api-design-assistant), atdd (atdd-assistant), audit (audit-assistant), bdd (bdd-assistant), brainstorm (brainstorm-assistant), changelog (changelog-guide), checkin (checkin-assistant), ci-cd (ci-cd-assistant), code-review (code-review-assistant), commit (commit-standards), comprehend (comprehension-ladder), contract-test (contract-test-assistant), database (database-assistant), deploy (deploy-assistant), methodology (dev-methodology), dev-workflow (dev-workflow-guide), docgen (docs-generator), documentation-guide, durable (durable-execution-assistant), e2e (e2e-assistant), error-code-guide, git-workflow-guide, incident (incident-response-assistant), journey-test-assistant, knowledge-graph, logging-guide, metrics (metrics-dashboard-assistant), migrate (migration-assistant), observability (observability-assistant), open-work (open-work-assistant), orchestrate, plan, pr (pr-automation-assistant), discover (project-discovery), project-structure-guide, push, refactor (refactoring-assistant), release (release-standards), requirement (requirement-assistant), retrospective (retrospective-assistant), reverse (reverse-engineer), runbook (runbook-assistant), security (security-assistant), scan (security-scan-assistant), skill-builder, slo (slo-assistant), spec-derive (spec-derivation), sdd (spec-driven-dev), sweep, tdd (tdd-assistant), coverage (test-coverage-assistant), testing-guide
```

**issue302-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/issue302/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/issue302/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**issue302-audit-retired** — `uds audit --health --offline`

```text
UDS Audit Report
══════════════════════════════════════════════════

Health Check
────────────────────────────────────────
  ✓ All files intact
  ℹ open-work-tracking: Standard listed in manifest is no longer shipped by UDS (retired)
       Run `uds update` to remove it from the manifest

No issues found. Your UDS installation is healthy!
```

**issue302-check-zh-headings** — `uds --ui-lang zh-tw check --offline`

```text
通用開發標準 - 檢查
──────────────────────────────────────────────────
✓ 標準已初始化

採用狀態：
  已安裝: 2026-12-24
  版本: 7.2.0-beta.1
  更新目標版本（`uds update` 會裝的版本；由這個 uds 內附）：7.2.0-beta.1

檔案完整性：

  摘要：73 未變更，0 已修改，0 遺失

Skills 檔案完整性
  ✓ 所有 Skills 檔案完整 (116 個檔案)

整合檔 UDS 區塊完整性
  ✓ 所有 UDS 區塊完整 (2 個檔案)
    UDS 區塊以外的使用者自訂內容會被保留

參考同步狀態：
  ℹ CLAUDE.md:
    本檔案中沒有「Reference:」或「參考:」行提及的標準（選用）：
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI 工具整合狀態：
  ✓ CLAUDE.md:
    標準索引存在
    73/73 項標準已參考

AGENTS.md 標準同步
  ⚠ AGENTS.md 標準已同步，另有 manifest 條目未計入 (70/70)
    manifest 仍列著 1 個已退役的標準，上面的數字沒有算入：open-work-tracking
    UDS 已不再提供它們。執行 `uds update --apply` 會把它們從 manifest 移除，並刪除遺留的檔案。

Skills 狀態：
  Claude Code:
    ✓ Skills 已安裝:
      - 專案: <sandbox>/work/issue302/.claude/skills/
        版本: 7.2.0-beta.1

  已記錄的安裝:
    - claude-code: project

覆蓋率摘要：
  共 163 份標準
    37 項有 Skills（互動式 AI 輔助）
    126 項參考文件
  你的覆蓋率：
    37 項透過 Skills
    74 項透過複製的文件

上游有、專案沒裝的標準：沒有（只計 `uds init` 預設會裝的）
選用：有 2 個建議安裝的 core 標準未安裝（turn-completion-integrity, pipeline-security-gates）— `uds init` 預設不裝；需要的話執行 `uds update --plan` 看安裝指令
  ℹ [hooks] 有 4 個已安裝的標準宣告了強制掛鉤，但在這個專案沒有接上：
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   （標準：ai-instruction-standards，severity：info） — .claude/settings.json 裡沒有這一條，scripts/hooks/log-skill-use.mjs 也沒有安裝
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   （標準：commit-message，severity：error） — .claude/settings.json 裡沒有這一條，scripts/hooks/validate-commit-msg.mjs 也沒有安裝
    - claude-code: PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   （標準：logging，severity：warning） — .claude/settings.json 裡沒有這一條，scripts/hooks/check-logging-standard.mjs 也沒有安裝
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   （標準：security-standards，severity：error） — .claude/settings.json 裡沒有這一條，scripts/hooks/check-dangerous-cmd.mjs 也沒有安裝
    掛鉤沒跑之前，這個標準只是一段說明，不是強制。安裝：uds update --with-hooks（先預覽：uds update --plan --with-hooks）。這一行不影響合規判定。
  ✓ [commit-msg] git hook 運作中（.git/hooks/commit-msg）：格式不合的提交訊息會被擋下。

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: 未量測（沒有這項掃描要看的檔案）
    · 找不到測試檔——沒有量到任何東西
  ○ [stub] scripts/check-stubs.mjs: 未量測（沒有這項掃描要看的檔案）

✓ 專案符合標準
```

**beta2-6161-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/beta2-6161/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/beta2-6161/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**beta2-6161-retired-check** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ⚠ AGENTS.md standards synced, with manifest entries not counted (70/70)
    Retired standards still listed in the manifest (1), not counted above: open-work-tracking
    UDS no longer ships them. `uds update --apply` removes them from the manifest and deletes their leftover files.

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/beta2-6161/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    74 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows 
... (789 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**beta2-6161-retired-removed** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

~ Migrate Block (1):
  ~ CLAUDE.md (integration content differs from what would be generated)

- Delete (1):
  - .standards/open-work-tracking.ai.yaml (UDS no longer ships this file (re-selecting will not bring it back))

Summary:
  Create: 0
  Update: 0
  Migrate Block: 1
  Delete: 1
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 2 succeeded
  Backup: .uds-backups/2026-12-24T03-03-09-286Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**beta2-6161-zh-check-body** — `uds --ui-lang zh-tw check --offline`

```text
通用開發標準 - 檢查
──────────────────────────────────────────────────
✓ 標準已初始化

採用狀態：
  已安裝: 2026-12-24
  版本: 7.2.0-beta.1
  更新目標版本（`uds update` 會裝的版本；由這個 uds 內附）：7.2.0-beta.1

檔案完整性：

  摘要：73 未變更，0 已修改，0 遺失

Skills 檔案完整性
  ✓ 所有 Skills 檔案完整 (116 個檔案)

整合檔 UDS 區塊完整性
  ✓ 所有 UDS 區塊完整 (2 個檔案)
    UDS 區塊以外的使用者自訂內容會被保留

參考同步狀態：
  ℹ CLAUDE.md:
    本檔案中沒有「Reference:」或「參考:」行提及的標準（選用）：
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI 工具整合狀態：
  ✓ CLAUDE.md:
    標準索引存在
    73/73 項標準已參考

AGENTS.md 標準同步
  ✓ AGENTS.md 標準已同步 (70/70)

Skills 狀態：
  Claude Code:
    ✓ Skills 已安裝:
      - 專案: <sandbox>/work/beta2-6161/.claude/skills/
        版本: 7.2.0-beta.1

  已記錄的安裝:
    - claude-code: project

覆蓋率摘要：
  共 163 份標準
    37 項有 Skills（互動式 AI 輔助）
    126 項參考文件
  你的覆蓋率：
    37 項透過 Skills
    73 項透過複製的文件

上游有、專案沒裝的標準：沒有（只計 `uds init` 預設會裝的）
選用：有 2 個建議安裝的 core 標準未安裝（turn-completion-integrity, pipeline-security-gates）— `uds init` 預設不裝；需要的話執行 `uds update --plan` 看安裝指令
  ℹ [hooks] 有 4 個已安裝的標準宣告了強制掛鉤，但在這個專案沒有接上：
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   （標準：ai-instruction-standards，severity：info） — .claude/settings.json 裡沒有這一條，scripts/hooks/log-skill-use.mjs 也沒有安裝
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   （標準：commit-message，severity：error） — .claude/settings.json 裡沒有這一條，scripts/hooks/validate-commit-msg.mjs 也沒有安裝
    - claude-code: PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   （標準：logging，severity：warning） — .claude/settings.json 裡沒有這一條，scripts/hooks/check-logging-standard.mjs 也沒有安裝
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   （標準：security-standards，severity：error） — .claude/settings.json 裡沒有這一條，scripts/hooks/check-dangerous-cmd.mjs 也沒有安裝
    掛鉤沒跑之前，這個標準只是一段說明，不是強制。安裝：uds update --with-hooks（先預覽：uds update --plan --with-hooks）。這一行不影響合規判定。
  ✓ [commit-msg] git hook 運作中（.git/hooks/commit-msg）：格式不合的提交訊息會被擋下。

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: 未量測（沒有這項掃描要看的檔案）
    · 找不到測試檔——沒有量到任何東西
  ○ [stub] scripts/check-stubs.mjs: 未量測（沒有這項掃描要看的檔案）

✓ 專案符合標準
```

**beta2-6161-hook-plan** — `uds update --plan --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  + .git/hooks/pre-commit: would replace the hook an older UDS wrote (UDS 5.x to 6.13.1: `uds check 2>/dev/null || true`) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.

=== Skills Plan (dry run — nothing is written) ===
  = Claude Code (project): v7.2.0-beta.1 — unchanged

Summary: 0 installation(s) would be updated, 1 unchanged.
  Locale that would be used: en
  Run `uds update --apply --yes --skills` to apply.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**beta2-6161-hook-apply** — `uds update --apply --yes --skills --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ✓ .git/hooks/pre-commit: replaced the hook an older UDS wrote (UDS 5.x to 6.13.1: `uds check 2>/dev/null || true`) with the current one. The old one ran the check with its errors thrown away and let every commit through; the new one stops a commit when `check --ci` reports an issue.

Running declarative state reconciliation...

Everything is up to date. No changes needed.

Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work

Updating Skills for all AI Agents...

Current Skills status:
  Claude Code (project): v7.2.0-beta.1 ✓

- Installing Skills...
✔ Updated Skills for 1 AI tools
  Backup: .uds-backups/2026-12-24T03-03-10-405Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**beta2-6161-older-cli-refuses** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ✗ Nothing was written: this project was installed by UDS 99.0.0, and your `uds` is 7.2.0-beta.1 (older).
    Writing with the older `uds` would put older standards, skills and records over the newer ones.
    Upgrade uds with: npm i -g universal-dev-standards@99.0.0   (or run it once with: npx universal-dev-standards@99.0.0 update)
    To go back to the older version on purpose, add --allow-downgrade.
```

**beta2-6161-older-cli-plan** — `uds update --plan --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ! This project was installed by UDS 99.0.0, and your `uds` is 7.2.0-beta.1 (older). The plan below is what the older `uds` would do; --apply (and every other writing form) refuses unless you upgrade `uds` or add --allow-downgrade.
    Upgrade uds with: npm i -g universal-dev-standards@99.0.0   (or run it once with: npx universal-dev-standards@99.0.0 update)

- Calculating reconciliation plan...
=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

Run `uds update --apply` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**beta2-6161-older-cli-check** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 99.0.0
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

  ⚠ Your uds (7.2.0-beta.1) is older than the version this project uses (99.0.0). Upgrade uds (npm i -g universal-dev-standards@99.0.0) before running `uds update`; an older `uds` would overwrite newer files.

File Integrity:
  ✗ .standards/testing.ai.yaml (missing)

  Summary: 72 unchanged, 0 modified, 1 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Actions available:
  • Run `uds check --restore` to restore all modified/missing files
  • Run `uds check --diff` to view changes
  • Run `uds check` for file-by-file decisions (interactive by default)

Reference Sync Status:
  ✗ CLAUDE.md:
    mentions paths that do not exist in this project:
      - .standards/testing.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml
  ✗ AGENTS.md:
    mentions paths that do not exist in this project:
      - .standards/testing.ai.yaml
    These are usually outside the UDS block, left by an older install. UDS does not rewrite text it did not write — correct them by hand or delete the line.
  ℹ AGENTS.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - anti-hallucination.ai
... (2031 characters omitted) ...
 claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

⚠ Some issues detected. Review above for details.
```

**beta2-6161-allow-downgrade** — `uds update --apply --yes --allow-downgrade --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ! --allow-downgrade is on: this project was installed by UDS 99.0.0; your older uds 7.2.0-beta.1 will write over it and record 7.2.0-beta.1.

Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-03-11-820Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**beta2-6161-allow-downgrade-config** — `uds config --type format --yes --allow-downgrade`

```text
! --allow-downgrade is on: this project was installed by UDS 99.0.0; your older uds 7.2.0-beta.1 will write over it and record 7.2.0-beta.1.


Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing


Standards Format:
  Choose file format for standards, affects AI reading efficiency and human readability
  (Use arrow keys to select, Enter to confirm)

? Select standards format:
❯ Compact (Recommended) - YAML format, fewer tokens, faster AI parsing
  Detailed - Full Markdown with examples, best for team learning
  Both (Advanced) - Install both, AI uses YAML, humans use Markdown

↑↓ navigate • ⏎ select[?25l[23G
[G[?25h
file://<sandbox>/install/node_modules/@inquirer/core/dist/lib/create-prompt.js:108
                rejectPrompt(new ExitPromptError(`User force closed the prompt with ${code} ${signal}`));
                             ^

ExitPromptError: User force closed the prompt with 0 null
    at file://<sandbox>/install/node_modules/@inquirer/core/dist/lib/create-prompt.js:108:30
    at Emitter.emit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:67:19)
    at #processEmit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:236:27)
    at #process.emit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:187:37)
    at process.callbackTrampoline (node:internal/async_hooks:130:17)

Node.js v22.24.0
```

**beta2-6161-allow-downgrade-configure** — `uds configure --type format --yes --allow-downgrade`

```text
! --allow-downgrade is on: this project was installed by UDS 99.0.0; your older uds 7.2.0-beta.1 will write over it and record 7.2.0-beta.1.


Universal Development Standards - Configure
──────────────────────────────────────────────────

Current Configuration:
  Display Language: English
  Format: ai
  Content Mode: minimal
  AI Tools: claude-code
  Git Workflow: github-flow
  Release Mode: CI/CD
  Merge Strategy: squash
  Output Language: english
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing


Standards Format:
  Choose file format for standards, affects AI reading efficiency and human readability
  (Use arrow keys to select, Enter to confirm)

? Select standards format:
❯ Compact (Recommended) - YAML format, fewer tokens, faster AI parsing
  Detailed - Full Markdown with examples, best for team learning
  Both (Advanced) - Install both, AI uses YAML, humans use Markdown

↑↓ navigate • ⏎ select[?25l[23G
[G[?25h
file://<sandbox>/install/node_modules/@inquirer/core/dist/lib/create-prompt.js:108
                rejectPrompt(new ExitPromptError(`User force closed the prompt with ${code} ${signal}`));
                             ^

ExitPromptError: User force closed the prompt with 0 null
    at file://<sandbox>/install/node_modules/@inquirer/core/dist/lib/create-prompt.js:108:30
    at Emitter.emit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:67:19)
    at #processEmit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:236:27)
    at #process.emit (file://<sandbox>/install/node_modules/signal-exit/dist/mjs/index.js:187:37)
    at process.callbackTrampoline (node:internal/async_hooks:130:17)

Node.js v22.24.0
```

**beta2-6161-allow-downgrade-check-restore** — `uds check --restore-missing --allow-downgrade`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 99.0.0
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

  ⚠ Your uds (7.2.0-beta.1) is older than the version this project uses (99.0.0). Upgrade uds (npm i -g universal-dev-standards@99.0.0) before running `uds update`; an older `uds` would overwrite newer files.

  ! --allow-downgrade is on: this project was installed by UDS 99.0.0; your older uds 7.2.0-beta.1 will write over it and record 7.2.0-beta.1.

File Integrity:
  ✗ .standards/testing.ai.yaml (missing)

  Summary: 72 unchanged, 0 modified, 1 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Restoring files...
  ✓ .standards/testing.ai.yaml: Restored

✓ Restored 1 file(s)
  Manifest updated.
```

**git-commit-msg-hook-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/git-commit-msg-hook/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/git-commit-msg-hook/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**git-commit-msg-hook-check-refuses-bad** — `uds check --commit-msg MSG-BAD`

```text
[UDS] Invalid commit message format: "fixed stuff"
[UDS]   Expected: <type>(<scope>): <subject>
[UDS]   Valid types: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security
[UDS] The commit was not made. Fix the message and commit again (or skip once with --no-verify).
```

**git-commit-msg-hook-judges** — `{node} -e "const cp=require('child_process'),fs=require('fs'),bin=process.argv[1];const j=(t)=>{fs.writeFileSync('MSG',t);return cp.spawnSync(process.execPath,[bin,'check','--commit-msg','MSG'],{encoding:'utf8'});};const g=j('feat(auth): add token refresh\\n'),m=j('Merge branch side\\n'),b=j('fixed stuff\\n');process.stdout.write('GOOD-EXIT='+g.status+'\\nMERGE-EXIT='+m.status+'\\nBAD-EXIT='+b.status+'\\n'+b.stderr);" {bin}`

```text
GOOD-EXIT=0
MERGE-EXIT=0
BAD-EXIT=1
[UDS] Invalid commit message format: "fixed stuff"
[UDS]   Expected: <type>(<scope>): <subject>
[UDS]   Valid types: feat, fix, refactor, docs, style, test, perf, build, ci, chore, revert, security
[UDS] The commit was not made. Fix the message and commit again (or skip once with --no-verify).
```

**git-commit-msg-hook-update-off** — `uds update --no-git-hooks --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ✓ Removed the git commit-msg hook UDS had installed (.git/hooks/commit-msg); git hooks are now off for this project.

Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**git-commit-msg-hook-update-on** — `uds update --git-hooks --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.

Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**git-commit-msg-hook-update-hint** — `uds update --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ℹ This project has no git commit-msg hook. UDS can install one that refuses a commit whose message is not in the form <type>(<scope>): <subject>, whichever AI tool made it. Turn it on: uds update --git-hooks. Do not ask again: uds update --no-git-hooks (records the choice in the manifest).

Current version: 7.2.0-beta.1
Latest version:  7.2.0-beta.1

✓ Standards are up to date.
```

**git-commit-msg-hook-init-off** — `uds init -y --skills-location project --mode skills --format ai --no-git-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/git-commit-msg-hook-off/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/git-commit-msg-hook-off/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  git commit-msg hook: off (this project opted out). Turn it on again with `uds update --git-hooks`.
  --no-git-hooks turns off the commit-msg hook only: the pre-commit check is installed in .git/hooks/pre-commit. To turn it off, delete the lines from "# UDS Standard Check" to "# End UDS Standard Check" in that file (there is no option for this).
  That file also runs your language's linter (Python, Go, Rust); delete the whole file to remove that too.
```

**sec-findings-ranks-confirmed-only** — `uds security check-findings report.json`

```text
[security-findings] OK: 3 finding(s): 1 confirmed, 1 unverified, 1 refuted; review incomplete
RANKED (confirmed only):
  1. [high] F-1 SQL built by string concatenation (src/a.js:10)
UNVERIFIED (no severity; waiting for a verifier):
  F-2 Weak hash — no separate verifier
REFUTED (kept so it is not raised again):
  F-3 Reflected XSS — the template escapes this output
INCOMPLETE: F-2 had no separate verifier
Scope of this check: the shape of the report. It does not judge whether a finding is true, nor whether a verifier started with no knowledge of the discovery (SF-004 compares names only).
```

**sec-findings-refuses-severity-on-unverified** — `uds security check-findings report.json`

```text
[security-findings] 1 violation(s); this report is not ready to hand over:
  SF-002 F-2: a finding with status "unverified" must not carry a severity (only confirmed findings are ranked)
```

**std-verification-evidence-non-author** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-test-governance-held-out** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**hooks-trust-boundary-init** — `uds init -y --skills-location project --mode skills --format ai --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/hooks-trust-boundary-init/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/hooks-trust-boundary-init/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**hooks-trust-boundary-update-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/hooks-trust-boundary-update/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/hooks-trust-boundary-update/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**hooks-trust-boundary-update** — `uds update --with-hooks`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks
  claude-code: manifest, detected in the project
  codex: detected in the project
  ✓ claude-code: installed — .claude/settings.json
    Hooks wired (4):
      PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info)
      PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error)
      PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning)
      PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error)
    Not wired: 1 standard(s) that declare a hook are not installed in this project (turn-completion-integrity). Install one with: uds update --add-standard <id>
  · codex: not wired — none of the standards that declare a hook for codex is installed in this project (turn-completion-integrity). Install the standard first:  uds update --add-standard <id>
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
```

**hook-wiring-310-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/hook-wiring-310/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/hook-wiring-310/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**hook-wiring-310-check-unwired** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/hook-wiring-310/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity
... (578 characters omitted) ...
ToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**hook-wiring-310-plan** — `uds update --plan --with-hooks --ai-tool claude-code --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks — plan (nothing is written)
  claude-code: --ai-tool
  + claude-code: would install — .claude/settings.json
    Hooks that would be wired (4):
      PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info)
      PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error)
      PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning)
      PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error)
    Not wired: 1 standard(s) that declare a hook are not installed in this project (turn-completion-integrity). Install one with: uds update --add-standard <id>
```

**hook-wiring-310-add-standard-hint** — `uds update --plan --offline --add-standard turn-completion-integrity`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

+ Create (1):
  + .standards/turn-completion-integrity.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 129

Run `uds update --apply --add-standard turn-completion-integrity` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).

ℹ turn-completion-integrity declares an enforcement hook: claude-code: Stop -> scripts/hooks/check-turn-completion.mjs, severity: warning; codex: Stop -> scripts/hooks/check-turn-completion-codex.mjs, severity: warning. --add-standard installs the standard file only; the hook is NOT installed, so until it is the standard is an instruction, not enforcement. Install it: uds update --with-hooks   (preview: uds update --plan --with-hooks)


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (1) — optional: `uds init` does not install them by default
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**hook-wiring-310-wire** — `uds update --with-hooks --ai-tool claude-code --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Hooks
  claude-code: --ai-tool
  ✓ claude-code: installed — .claude/settings.json
    Hooks wired (4):
      PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info)
      PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error)
      PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning)
      PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error)
    Not wired: 1 standard(s) that declare a hook are not installed in this project (turn-completion-integrity). Install one with: uds update --add-standard <id>
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
```

**hook-wiring-310-check-wired** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/hook-wiring-310/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  Enforcement hooks declared by installed standards: all 4 wired
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**std-ai-instruction-pruning-compliance** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-core-catches-up-with-ai-yaml** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-testing-candidate-tools-by-platform** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**opt-e2e-testing-no-recommended-tool** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**sdd-skill-spec-review-loop** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/sdd-skill-spec-review-loop/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/sdd-skill-spec-review-loop/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**std-refactoring-tests-unchanged** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-security-reachable-code** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-skill-effect-not-invocation** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**std-behavior-snapshot-source-fingerprint** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**pkg-min-node-22** — `(read the files; no command | 讀檔，不執行指令)`

```text
(no output)
```

**check-one-target-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/check-one-target/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/check-one-target/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**check-one-target-names-it** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 6.0.0
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

⚠ Your installed standards are behind the update target: 6.0.0 → 7.2.0-beta.1
  Run `uds update` to bring standards, Skills and Commands to 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info) — no such entry in .claude/settings.json, and scripts/hooks/log-skill-use.mjs is not installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/validate-commit-msg.mjs is not installed
    - claude-code: PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning) — no such entry in .claude/settings.json, and scripts/hooks/check-log
... (57 characters omitted) ...
ToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**capability-layer-init-fast** — `uds init -y --skills-location project --mode skills --format ai --capability-tier fast`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  Capability layer: fast (--capability-tier)

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/capability-layer/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/capability-layer/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**capability-layer-plan-change** — `uds update --plan --offline --capability-tier capable`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
- Calculating reconciliation plan...
=== Reconciliation Plan ===

No changes needed. Everything is up to date.

Capability layer: fast → capable  (from --capability-tier)
  No skill text changes: no skill ships a different capable layer. Only the choice is recorded in the manifest.
  Your own overlays in .uds/skill-overlays/ are kept and added last.

Run `uds update --apply --capability-tier capable` to apply exactly these changes.
Run `uds update --force` to rewrite every managed file (a larger plan than the one above).


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
Recommended core standards, not installed (2) — optional: `uds init` does not install them by default
    turn-completion-integrity — An agent must not end a turn having stated a next action it did not take; enforced at turn end by a…
      uds update --apply --add-standard turn-completion-integrity
    pipeline-security-gates — Security checkpoints embedded in CI pipeline — SAST, DAST, SCA, secrets scan (including the scanner…
      uds update --apply --add-standard pipeline-security-gates
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.

Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work
```

**capability-layer-unknown-tier** — `uds update --plan --offline --capability-tier turbo`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
✗ Unknown capability layer "turbo" (from --capability-tier). Use one of: fast, standard, capable.
```

**capability-layer-apply-change** — `uds update --apply --yes --offline --capability-tier capable`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

Capability layer: fast → capable  (from --capability-tier)
  No skill text changes: no skill ships a different capable layer. Only the choice is recorded in the manifest.
  Your own overlays in .uds/skill-overlays/ are kept and added last.

- Applying reconciliation plan...
✔ Reconciliation complete: 0 succeeded


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**capability-layer-local-overlay-kept** — `uds update --apply --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

~ Update (1):
  ~ .claude/skills/tdd-assistant (content changed (hash mismatch))

Summary:
  Create: 0
  Update: 1
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-03-22-355Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**skill-rewrite-adopt** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json`

```text
Rewrite of tdd-assistant adopted: 2 section(s), 60% -> 80% on the calibration questions.
  written to .uds/skill-overlays/tdd-assistant.md
  - two-sentence-answers
  - name-the-file-first
  measured on "made-up-basement-7b" (layer fast) on 2026-12-02
Run `uds update --apply` to write it into the installed skill.
```

**skill-rewrite-worse-rejected** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements-worse.json --min-gain 0`

```text
Rewrite of tdd-assistant rejected. Nothing was written; the original is kept.
  original 90%, rewritten 85%
  - the rewritten version scores 85%, below the original's 90%: rejected, the original is kept
```

**skill-rewrite-existing-kept** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json`

```text
Rewrite of tdd-assistant rejected. Nothing was written.
  original 60%, rewritten 80%
  - <sandbox>/work/skill-rewrite/.uds/skill-overlays/tdd-assistant.md already exists: it is yours and is never replaced silently (pass --replace to replace it; a .bak copy is kept)
```

**skill-rewrite-replace-dry-run** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json --replace --dry-run`

```text
Rewrite of tdd-assistant would adopt: 2 section(s), 60% -> 80% on the calibration questions.
  would write to .uds/skill-overlays/tdd-assistant.md
  - two-sentence-answers
  - name-the-file-first
  measured on "made-up-basement-7b" (layer fast) on 2026-12-02
```

**skill-rewrite-user-level** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json --user --dry-run`

```text
Rewrite of tdd-assistant would adopt: 2 section(s), 60% -> 80% on the calibration questions.
  would write to ../../home/skill-rewrite/.uds/skill-overlays/tdd-assistant.md
  - two-sentence-answers
  - name-the-file-first
  measured on "made-up-basement-7b" (layer fast) on 2026-12-02
```

**calibrate-fast-label** — `uds calibrate --results rows.jsonl --model made-up-basement-7b --date 2026-12-08`

```text
Calibration of "made-up-basement-7b": 14 of 18 runs passed (77.8%), so labelled it fast.
  layer fast: below 95% is fast, 99% and above is capable, in between is standard (initial thresholds, not calibrated; change them with --fast-below and --capable-at)
  written to .uds/model-calibration.yaml
Run `uds update --plan` to see which skills change, then `uds update --apply`.
```

**calibrate-thresholds-dry-run** — `uds calibrate --results rows.jsonl --model made-up-basement-7b --date 2026-12-09 --fast-below 0.5 --capable-at 0.7 --dry-run`

```text
Calibration of "made-up-basement-7b": 14 of 18 runs passed (77.8%), so would label it capable.
  layer capable: below 50% is fast, 70% and above is capable, in between is standard (initial thresholds, not calibrated; change them with --fast-below and --capable-at)
  would write to .uds/model-calibration.yaml
```

**calibrate-user-level** — `uds calibrate --results rows.jsonl --user --date 2026-12-08 --dry-run`

```text
Calibration of "made-up-basement-7b": 14 of 18 runs passed (77.8%), so would label it fast.
  layer fast: below 95% is fast, 99% and above is capable, in between is standard (initial thresholds, not calibrated; change them with --fast-below and --capable-at)
  would write to ../../home/calibrate/.uds/model-calibration.yaml
```

**skill-stamps-init** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/skill-stamps/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/skill-stamps/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**skill-stamps-stale-line** — `uds check --offline --now 2026-12-08`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/skill-stamps/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

  ⚠ verification stamp of tdd-assistant on the fast layer is 91 days old (more than 90): verify it again with `npm run eval:ablation` and record the result
Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook th
... (702 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**telemetry-upload-init** — `uds init -y --skills-location none --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**telemetry-local-record-report** — `{node} local-record-driver.cjs {work} {bin}`

```text
RECORD-BEFORE-HOOKS=false
HOOK-EXITS=2,0

UDS Hook Telemetry Report
══════════════════════════════════════════════════
Total executions: 2

Standard                 Executions  Pass Rate  Avg Duration
──────────────────────────────────────────────────
logging                  2           50.0%      5ms

Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數
══════════════════════════════════════════════════
No data / 沒有資料: the skill-use hook is installed but no skill call has been recorded yet.
```

**telemetry-upload-hook-sends** — `{node} telemetry-driver.cjs {work}`

```text
HOOK-EXIT=2
REQUESTS=1
REQUEST-PATH=/api/v1/ingest/telemetry
API-KEY-HEADER=acceptance-key
FIELDS=duration_ms,event_type,pass,project,standard_id,user_id
STANDARD=logging EVENT=PostToolUse PASS=false
```

**skill-use-log-hook** — `{node} skill-use-driver.cjs {work} {bin}`

```text
INIT-EXIT=0 UPDATE-EXIT=0
SETTINGS-COMMAND=node scripts/hooks/log-skill-use.mjs
HOOK-EXITS=0,0
LOG-LINES=2
LINE1-KEYS=skill_name,timestamp
LINE1-SKILL=commit-standards
LINE2-SKILL=unreadable
LOG-HAS-USER-OR-ARGS=false
```

**report-skill-usage** — `{node} report-skill-usage-driver.cjs {work} {bin}`

```text
INIT-EXIT=0 BARE-INIT-EXIT=0
HOOK-INSTALLED-NOTHING-CALLED=true
REPORT-EXIT=0
TITLE=model-initiated
ROW-commit-standards=commit-standards 2
ROW-tdd-assistant=tdd-assistant 0 <- zero calls / 零呼叫
UNREADABLE-LINE=true
NOT-EVIDENCE-EN=true
NOT-EVIDENCE-ZH=true
SINCE-FUTURE-ROW=commit-standards 0 <- zero calls / 零呼叫
NO-HOOK-NO-DATA=true
NO-HOOK-HAS-ZERO-ROWS=false
```

**report-skill-usage-since** — `uds report --since 2999-01-01`

```text
No telemetry data available. Run hooks to generate data.

Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數
══════════════════════════════════════════════════
Window: calls recorded on or after 2999-01-01
Skill                              Calls
──────────────────────────────────────────────────
ac-coverage                        0   <- zero calls / 零呼叫
adr-assistant                      0   <- zero calls / 零呼叫
ai-collaboration-standards         0   <- zero calls / 零呼叫
ai-friendly-architecture           0   <- zero calls / 零呼叫
ai-instruction-standards           0   <- zero calls / 零呼叫
api-design-assistant               0   <- zero calls / 零呼叫
atdd-assistant                     0   <- zero calls / 零呼叫
audit-assistant                    0   <- zero calls / 零呼叫
bdd-assistant                      0   <- zero calls / 零呼叫
brainstorm-assistant               0   <- zero calls / 零呼叫
changelog-guide                    0   <- zero calls / 零呼叫
checkin-assistant                  0   <- zero calls / 零呼叫
ci-cd-assistant                    0   <- zero calls / 零呼叫
code-review-assistant              0   <- zero calls / 零呼叫
commit-standards                   0   <- zero calls / 零呼叫
comprehension-ladder               0   <- zero calls / 零呼叫
contract-test-assistant            0   <- zero calls / 零呼叫
database-assistant                 0   <- zero calls / 零呼叫
deploy-assistant                   0   <- zero calls / 零呼叫
dev-methodology                    0   <- zero calls / 零呼叫
dev-workflow-guide                 0   <- zero calls / 零呼叫
docs-generator                     0   <- zero calls / 零呼叫
documentation-guide                0   <- zero calls / 零呼叫
durable-execution-assistant        0   <- zero calls / 零呼叫
e2e-assistant                      0   <- zero calls / 零呼叫
error-code-guide                   0   <- zero calls / 零呼叫
git-workflow-guide                 0   <- zero calls / 零呼叫
incident-response-assistant        0   <- zero calls / 零呼叫
journey-test-assistant             0   <- ze
... (1251 characters omitted) ...
呼叫
spec-derivation                    0   <- zero calls / 零呼叫
spec-driven-dev                    0   <- zero calls / 零呼叫
sweep                              0   <- zero calls / 零呼叫
tdd-assistant                      0   <- zero calls / 零呼叫
test-coverage-assistant            0   <- zero calls / 零呼叫
testing-guide                      0   <- zero calls / 零呼叫
Zero-call installed skills / 零呼叫的已安裝技能: 56 of 56
Unreadable records (not counted as any skill) / 無法判讀的紀錄: 0
Calls to skills that are not in the installed list / 不在已安裝清單內的呼叫: 0

Counts are not evidence of effect (see ai-instruction-standards 'Judging a Skill by Its Effect'); for zero-call skills use the trigger eval to check whether they fail to trigger.
次數不代表有效（見 ai-instruction-standards〈Judging a Skill by Its Effect〉）；零呼叫的技能請用觸發評測確認是否叫不起來
```

**init-skill-builder-gotchas-empty** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/init-skill-builder-gotchas-empty/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/init-skill-builder-gotchas-empty/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**skill-status-split-en** — `uds init -y --skills-location project --mode skills --format ai`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/skill-status-split-en/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/skill-status-split-en/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**skill-status-split-zh** — `uds init -y --skills-location project --mode skills --format ai --locale zh-tw`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: 繁體中文
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Copying extensions...
✔ Copied 1 extension files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/skill-status-split-zh/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/skill-status-split-zh/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**xspec537-dismiss-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**xspec537-update-dismiss-hint** — `uds update --dismiss-hint commit-msg-hook --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  Recorded: this project will not be asked about "commit-msg-hook" again. Turn it on and the record goes away: uds update --git-hooks
```

**terminal-control-characters-setup** — `uds init -y`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/terminal-control-characters/.claude/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/terminal-control-characters/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**terminal-control-characters-check** — `uds check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 6.0.0\u001b[2JX
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

⚠ Your installed standards are behind the update target: 6.0.0\u001b[2JX → 7.2.0-beta.1
  Run `uds update` to bring standards, Skills and Commands to 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity: info) — no such entry in .claude/settings.json, and scripts/hooks/log-skill-use.mjs is not installed
    - claude-code: PreToolUse [Bash] -> scripts/hooks/validate-commit-msg.mjs   (standard: commit-message, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/validate-commit-msg.mjs is not installed
    - claude-code: PostToolUse [Write] -> scripts/hooks/check-logging-standard.mjs   (standard: logging, severity: warning) — no such entry in .claude/settings.json, and scr
... (48 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**b72-downgrade-init** — `uds init -y --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/b72-downgrade/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/b72-downgrade/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-downgrade-plain** — `uds update --allow-downgrade --yes --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  ! --allow-downgrade is on: this project was installed by UDS 99.0.0; your older uds 7.2.0-beta.1 will write over it and record 7.2.0-beta.1.

Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/testing.ai.yaml (standard not found on disk)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 0
  Delete: 0
  Unchanged: 130

- Applying reconciliation plan...
✔ Reconciliation complete: 1 succeeded
  Backup: .uds-backups/2026-12-24T03-03-30-455Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.


Optional skills
  UDS ships these but installs them only in a project that asks for them.
  - open-work (open-work-assistant): not installed. Add it: uds update --add-skill open-work


Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 94 more standard(s) in categories `uds init` never installs (core 58, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**b72-unmeasured-init** — `uds init -y --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)
- Installing Skills...
✔ Installed 56 Skills to Claude Code (<sandbox>/work/b72-unmeasured/.claude/skills/)

✓ Standards initialized successfully!

  75 files copied to project
  56 Skills installed to Claude Code: <sandbox>/work/b72-unmeasured/.claude/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart Claude Code to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-unmeasured-check** — `uds --ui-lang en check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Skills File Integrity
  ✓ All skill files intact (116 files)

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ✓ Skills Installed:
      - Project: <sandbox>/work/b72-unmeasured/.claude/skills/
        Version: 7.2.0-beta.1

  Tracked installations:
    - claude-code: project

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    37 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ℹ [hooks] 4 installed standard(s) declare an enforcement hook that is not wired in this project:
    - claude-code: PreToolUse [Skill] -> scripts/hooks/log-skill-use.mjs   (standard: ai-instruction-standards, severity:
... (548 characters omitted) ...
talled
    - claude-code: PreToolUse [Bash] -> scripts/hooks/check-dangerous-cmd.mjs   (standard: security-standards, severity: error) — no such entry in .claude/settings.json, and scripts/hooks/check-dangerous-cmd.mjs is not installed
    Until the hook runs, the standard is an instruction, not enforcement. Install: uds update --with-hooks   (preview: uds update --plan --with-hooks). This line does not change the verdict.
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**b72-opencode-agents-only** — `uds --ui-lang en init -y --skills-location project`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: codex

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: OpenAI Codex
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Installing Skills...
✔ Installed 56 Skills to OpenAI Codex (<sandbox>/work/b72-opencode/.agents/skills/)

✓ Standards initialized successfully!

  74 files copied to project
  56 Skills installed to OpenAI Codex: <sandbox>/work/b72-opencode/.agents/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart OpenAI Codex to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-no-agents-md** — `uds --ui-lang en init -y --skills-location project --no-agents-md`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: codex

  ℹ Capability layer: standard (the default: nothing says otherwise). Choose another with --capability-tier <fast|standard|capable>, or put a calibration label in .uds/model-calibration.yaml.

  AGENTS.md is left as it is (--no-agents-md): UDS writes no instructions there, so a tool that reads only that file gets none.
  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: OpenAI Codex
  Skills: install/update to project
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 0 integration files
- Installing Skills...
✔ Installed 56 Skills to OpenAI Codex (<sandbox>/work/b72-no-agents-md/.agents/skills/)

✓ Standards initialized successfully!

  73 files copied to project
  56 Skills installed to OpenAI Codex: <sandbox>/work/b72-no-agents-md/.agents/skills/
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Restart OpenAI Codex to load new Skills
  4. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-no-git-hooks-note** — `uds --ui-lang en init -y --skills-location none --no-git-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  git commit-msg hook: off (this project opted out). Turn it on again with `uds update --git-hooks`.
  --no-git-hooks turns off the commit-msg hook only: the pre-commit check is installed in .git/hooks/pre-commit. To turn it off, delete the lines from "# UDS Standard Check" to "# End UDS Standard Check" in that file (there is no option for this).
  That file also runs your language's linter (Python, Go, Rust); delete the whole file to remove that too.
```

**b72-license-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-license-allowlist** — `uds update --apply -y --offline --add-standard license-compliance`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
Running declarative state reconciliation...

=== Reconciliation Plan ===

+ Create (1):
  + .standards/license-compliance.ai.yaml (standard not found on disk)

~ Migrate Block (2):
  ~ CLAUDE.md (integration content differs from what would be generated)
  ~ AGENTS.md (integration content differs from what would be generated)

Summary:
  Create: 1
  Update: 0
  Migrate Block: 2
  Delete: 0
  Unchanged: 73

- Applying reconciliation plan...
✔ Reconciliation complete: 3 succeeded
  Backup: .uds-backups/2026-12-24T03-03-32-608Z-0001
  Use `uds update --rollback` to undo.
  Tools that do not read .gitignore (indexers, IDE search, grep): exclude `.uds-backups`.



Available upstream, not installed: none. Every standard UDS installs by default is already in this project.
2 recommended core standard(s) are not installed (turn-completion-integrity, pipeline-security-gates); they are optional (`uds init` does not install them by default). See them with uds update --plan.
Not listed above: 93 more standard(s) in categories `uds init` never installs (core 57, testing 15, integration 7, extension 5, security 5, deployment 2, operations 1, template 1). Any of them can still be installed by id with --add-standard.
```

**b72-uds-scripts-init** — `uds init -y --skills-location none --with-hooks`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete
  AI Tools: claudeCode

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: Claude Code
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating integration files...
✔ Generated 1 integration files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  75 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ Enforcement hooks installed (4 scripts, PreToolUse, PostToolUse)
    ⚠ These hooks stop a cooperating user or agent; they are not an enforcement boundary.
    A mod a user installs in Claude Code can allow a tool call that a hook in this project's .claude/settings.json blocked.
    For a block that holds, deploy the same hook in Claude Code managed settings (a managed PreToolUse hook runs before any mod, and its block is final), and consider allowManagedModsOnly.
    Details: https://github.com/AsiaOstrich/universal-dev-standards/blob/main/docs/CLI-INIT-OPTIONS.md#hook-trust-boundary
  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-uds-scripts-first-commit** — `uds --ui-lang en check --ci --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (2 files)
    User customizations outside UDS blocks are preserved

Reference Sync Status:
  ℹ CLAUDE.md:
    Standards with no "Reference:"/"參考:" line in this file (optional):
      - developer-memory.ai.yaml
      - documentation-structure.ai.yaml
      - git-workflow.ai.yaml
      - project-context-memory.ai.yaml
      - project-structure.ai.yaml
      - refactoring-standards.ai.yaml
      - requirement-engineering.ai.yaml
      - spec-driven-development.ai.yaml

AI Tool Integration Status:
  ✓ CLAUDE.md:
    Standards index present
    73/73 standards referenced

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  Claude Code:
    ○ Skills: Not installed

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  Enforcement hooks declared by installed standards: all 4 wired
  ✓ [commit-msg] git hook active (.git/hooks/commit-msg): a malformed commit message is refused.

  ℹ [test-change] not counted: 16 script(s) that UDS installed and nobody has changed since.

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (none of the staged files is one this scan looks at)
  ○ [stub] scripts/check-stubs.mjs: not measured (none of the staged files is one this scan looks at)

✓ Project is compliant with standards

Tip: Run `uds update` to install missing Skills/Commands
```

**b72-check-now-bad-date** — `uds check --offline --now 2026-9-1`

```text
error: --now expects YYYY-MM-DD, got "2026-9-1"
```

**b72-dismiss-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
Configuring Pre-commit Hook (native git hook)...
  ✓ Installed .git/hooks/pre-commit (native git hook)

  ✓ Installed the git commit-msg hook (.git/hooks/commit-msg): a malformed commit message is refused, whichever AI tool (or none) made the commit. Turn it off with --no-git-hooks.
```

**b72-dismiss-record** — `uds --ui-lang en update --dismiss-hint commit-msg-hook --offline`

```text
Universal Development Standards - Update
──────────────────────────────────────────────────
  Recorded: this project will not be asked about "commit-msg-hook" again. Turn it on and the record goes away: uds update --git-hooks
```

**b72-dismiss-check** — `uds --ui-lang en check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  · [commit-msg] this clone has no git commit-msg hook, so commit messages are NOT checked (you asked not to be reminded).

  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

**b72-rewrite-name** — `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json --dry-run`

```text
Rewrite of tdd-assistant would adopt: 1 section(s), 60% -> 80% on the calibration questions.
  would write to .uds/skill-overlays/tdd-assistant.md
  - answer-briefly
  measured on "made-up-local-7b" (layer fast) on 2026-12-02
```

**b72-optional-init** — `uds init -y --skills-location none`

```text
Universal Development Standards - Initialize
──────────────────────────────────────────────────
- Detecting project characteristics...
✔ Project analysis complete

  No screen or multi-step user flow detected: release-readiness-gate is not installed (add it with `uds update --apply --add-standard release-readiness-gate`)
Configuration Summary:
  Display Language: English
  AI Tools: none
  Format: Compact
  Git Workflow: GitHub Flow
  Release Mode: CI/CD
  Merge Strategy: Squash
  Output Language: English
  Test Levels: unit-testing, integration-testing, system-testing, e2e-testing
  Languages: none
  Frameworks: none
  Content Mode: auto


- Copying standards...
✔ Copied 73 standard files
- Generating AGENTS.md (universal summary)...
✔ Generated AGENTS.md (universal summary)

✓ Standards initialized successfully!

  74 files copied to project
  Manifest created at .standards/manifest.json

Next steps:
  1. Review .standards/ directory
  2. Add .standards/ to version control
  3. Run `uds check` to verify adoption status

  ✓ scripts/check-anti-fake-tests.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  ✓ scripts/check-stubs.mjs (fake-test / stub scanner — `uds check` runs it and warns; edit it freely)
  git commit-msg check skipped: this folder is not a git repository. Run `uds update --git-hooks` after `git init`.
```

**b72-optional-check** — `uds --ui-lang en check --offline`

```text
Universal Development Standards - Check
──────────────────────────────────────────────────
✓ Standards initialized

Adoption Status:
  Installed: 2026-12-24
  Version: 7.2.0-beta.1
  Update target (what `uds update` installs; this CLI ships it): 7.2.0-beta.1

File Integrity:

  Summary: 73 unchanged, 0 modified, 0 missing

Integration UDS Block Integrity
  ✓ All UDS blocks intact (1 files)
    User customizations outside UDS blocks are preserved

AGENTS.md Standards Sync
  ✓ AGENTS.md standards synced (70/70)

Skills Status:
  No AI tools configured

Coverage Summary:
  Total: 163 standards
    37 with Skills (interactive AI assistance)
    126 reference documents
  Your coverage:
    0 via Skills
    73 via copied documents

Upstream standards not installed: none (counting the standards `uds init` installs by default)
Optional: 2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates) — `uds init` does not install them by default; if you want them, `uds update --plan` shows the install commands
  ⚠ [test-change] could not read the staged changes (error: unknown option `cached'); the code-without-test check did not run.
  ○ [anti-fake-test] scripts/check-anti-fake-tests.mjs: not measured (this scan had no file to look at)
    · no test files found — nothing was measured
  ○ [stub] scripts/check-stubs.mjs: not measured (this scan had no file to look at)

✓ Project is compliant with standards
```

</details>
