# Changelog

> **Language**: English | [繁體中文](locales/zh-TW/CHANGELOG.md) | [简体中文](locales/zh-CN/CHANGELOG.md)

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [7.3.0-beta.1] - 2027-01-01

*Pre-release, install with `npm install -g universal-dev-standards@beta`. **Read this first:** run `uds update` after upgrading, because the new rule table in `CLAUDE.md` and `AGENTS.md`, the reading order in `AGENTS.md` and the repaired hooks reach a project only that way; the first two use more tokens in every session. Where the turn-completion hook is installed, a turn that did work now has to end with three parts and a table of who each open item waits on; `uds config set blockerTable off` and `uds config set threePartReport off` turn them off. `uds init` adds ESLint, or writes `ruff.toml`, in a new project that has no linter (`--no-layer 2` leaves it out). If you used `--no-git-hooks` before, run `uds update --no-git-hooks` once more. A script that looks for "Project is compliant with standards" should use the exit code. The rest helps you see when a change makes checks looser, keeps credentials out of memory files, and shows commit warnings last.*

### Added

- **A project can require that a new AI rule says how it is enforced.** Off by default: `uds config set ruleEnforcement on`; `uds init` asks when it asks questions. A commit that adds a rule to `CLAUDE.md`, `AGENTS.md` or another file AI tools load is then blocked unless the rule names a program that exists, or says why no program can check it and when to look again. Older rules only give a warning. It cannot judge whether the reason is good, and sees only files in git. `ai-instruction-standards` 1.5.0 and its skill take you through three questions first: can the rule go, can a program stop it, and only then write it down.
- **`uds init` and `uds check` say when Claude Code may leave skill descriptions out.** In a test with Claude Code 2.1.358, the English set of 56 skills was longer than its budget, and the ends of 33 descriptions were cut off. The notice says how to make room. It blocks nothing and removes no skill. The limit is an estimate for a context window of 1M tokens. When the skills fit 1M tokens but not 200K, as the Chinese sets do, `uds init` says so once: UDS cannot read the size of your window, so people with 1M tokens see it too and can ignore it.
- **`/skill-builder` has the skill tried on real sentences before it is used.** Two or three sentences a user would type, each in a new session, with the answers shown to the user; a changed skill next to its old version. It also asks for a `SKILL.md` under 500 lines, reasons in place of "MUST", and scripts for steps that repeat. `/migrate` now says that the pass looking for gaps runs on a model no weaker than the one doing the migration.
- **The `comprehend` skill checks its explainer page with a program.** The skill now ships `check-explainer.mjs`. A pointer to code names its commit, and the program compares the quoted text with those lines. Every cited file is scanned whole for credentials, and one hit refuses the page. The page is opened in the Chrome, Edge or Chromium on your computer at 390 and 1280 pixels wide to find sideways scrolling, overlap and cut-off text; without a browser it says the layout was not checked. The conclusion now comes first in the text and on the page. A pass does not show that an explanation is right, and the agent has to run the program: nothing forces it to.
- **An optional Claude Code hook keeps credentials out of memory files.** `uds update --with-hooks` wires `scripts/hooks/guard-memory-secrets.mjs` where the `developer-memory` standard is installed. After a tool wrote a memory file, credentials it recognises are replaced on disk by `[REDACTED:<kind>]`; so is the output of commands that exist to print credentials, for the rest of the session. **Who sees a difference:** only projects that run `--with-hooks`. It cannot see memory kept by an MCP server, the session transcript or a credential of unknown shape, and it can mask text that only looks like one. `developer-memory` 1.3.0 states the rules and the limits.
- **`uds init` sets up static analysis in a new project.** **Who sees a difference:** `uds init` in a Node project without a linter now adds the package `eslint` and `eslint.config.mjs`; in a Python project that has Ruff and no settings for a linter it writes `ruff.toml`. It lists this before the last question. A project with its own ESLint or Ruff gets no new file, and `uds check` runs that tool. If the package cannot be added, everything is put back and the install still succeeds. Leave it out with `uds init --no-layer 2`. `uds update` changes nothing in existing projects and prints one line; `uds update --layers` sets it up there. `uds uninstall` removes the settings file if nobody changed it, and leaves the package.
- **`uds check` can warn about added comments.** Off by default: `uds config set commentRule on`. It lists whole-line comments a change adds in JavaScript, TypeScript and Python, and leaves out instructions to tools, licence notices and documentation. It warns and does not block.
- **`uds check` can run the project's own ESLint and Ruff, and names only the new problems.** New projects have it on; turn it on elsewhere with `uds config set layers.2 on`, without which nothing runs. What is there at that moment is recorded in `.uds/layer-2-baseline.json`, a file to commit. From then on `uds check`, also before each commit, lists only problems that are not in it, each with how to fix the cause, and gives the number of older ones. Solved problems leave the record when you run `uds check` by hand; it never grows by itself. It warns and does not block. It downloads nothing: a tool that is missing or fails is "NOT checked" with the reason. `uds config set layers.<1-5> off` marks a layer you do not want, `--layers` then says "turned off by you", and updates leave the choice alone.
- **`uds check --layers` takes stock of the seven layers of checks.** For code shape, static analysis, tests, formal proof, runtime, the feedback loop and rules, it says which tools the project has and whether the pre-commit hook or CI runs them: yes, installed but nothing runs it, not found, or cannot tell. It reads files only, starts none of the project's tools, writes nothing and always exits 0. It knows the tools of Node and Python projects. What it cannot read, such as a workflow in another repository or a `make` target, is "cannot tell" with the place named.
- **`CLAUDE.md` says in one line which skill is for which kind of work.** `uds init` and `uds update` add it for Claude Code, as the last line of the UDS block, and name only skills installed in the project (five at most). By estimate it costs about 60 tokens in every session. Edit or delete it and updates leave your version alone, and `uds check` does not report it. Whether this line makes Claude pick the right skill more often has not been measured.
- **A decision record that is hard to reverse also says how it could be wrong.** It states the most likely failure, the strongest objection, and what to look back at and when. `uds init` and `uds update` ask how much to write (off, hard-to-reverse only, every decision); with `-y` it is hard-to-reverse only, and `uds config set decisionRecords` changes it. `uds check` lists items missing from records in `docs/adr/` that are new or changed, and decisions whose review day has come. It checks that they are written, not how good they are. The extra tokens have not been measured.
- **A turn that did work now ends with a table of who each remaining item waits on.** The turn-completion hook asks for the columns Item, Waiting on and Next step, with the user's rows first and in bold, and says what is missing. It is on by default in projects that have the `turn-completion-integrity` standard and its hook, also after `uds update`, which prints how to turn it off: `uds config set blockerTable off`. An update never changes the choice. It works on Claude Code and Codex, in English and Traditional Chinese; a turn that only answered a question is not asked for it. It checks the shape, not whether a row is still true.
- **The same turns also say what was done, whether anything is broken and what you need to do.** The three parts come before the table, in that order. This is on by default wherever the ending table is, also after `uds update`, and has its own switch: `uds config set threePartReport off`. When the parts and the table are both missing, the turn is blocked once. It checks that each part is there and not empty, not whether it is true.
- **`uds check` names every check a change makes looser, and whether someone else approved it.** Deleted or skipped tests, deleted assertions, changed expected values and snapshots, lowered thresholds, changed test settings and test commands are listed with the value before and after. In a GitHub pull request the change is compared with its base commit, the settings are read from the base commit, and only an approving review by a member or collaborator who is not an author of the change counts; `approved` written in a file does not. It warns by default; `"loosenedChecks": { "mode": "block" }` in `.standards/test-policy.json` makes the run fail. On your own machine it only reminds. It reads JavaScript, TypeScript and Python tests; files in other languages are listed as not looked into. It also reads the settings and ignore files of ESLint, Prettier, Stylelint and markdownlint, and `tsconfig*.json`: a rule turned down, a longer ignore list or a strict type option switched off is named as looser, and a change whose direction cannot be told is listed as "settings changed". See `full-coverage-testing` 1.4.0 for the workflow file and for what it cannot see.
- **`uds init --personal`: use UDS in a team repository for yourself only.** Every file UDS creates is hidden through `.git/info/exclude`, so `git status` stays empty and the team's `.gitignore` is not touched. Files the team has committed are left alone, Claude Code content goes to `CLAUDE.local.md`, and no git hook is installed. Later updates do the same, and `uds uninstall` takes the list out again.

### Security

- **Skills no longer run any shell command without asking.** `docs-generator`, `skill-builder` and `open-work` pre-approved every command, and `scan`, `refactor`, `tdd`, `bdd`, `atdd`, `coverage`, `check`, `init` and `update` pre-approved every `npx` package. Each now lists only the commands it uses. **You will see more prompts:** anything outside that list, such as `npx snyk test` or a database dump, asks first. `audit`, `metrics`, `migrate` and `pr` listed several commands in one `Bash(...)`, which Claude Code matches to nothing; they now pre-approve read-only `git`, `gh` and `uds audit` commands. Submitting feedback with `uds audit --report` opens a public issue, so it always asks first. Run `uds update` to get the new skills.
- **`/scan` no longer recommends `npx spdx-tool`.** That npm name is a placeholder that belongs to somebody else. The table now uses `npm sbom --sbom-format spdx`. The release workflow had the same mistake with `npx changeset`; it is now `npx @changesets/cli`.
- **The memory guide no longer tells you to store credentials.** It said project memory should hold credentials. It now says to record only where a credential is kept.
- **The container quick check no longer offers build args for secrets.** Build args stay in the image history (`containerization-standards` 1.0.1).
- **`model-selection` 2.1.2: ask before switching provider.** After a refusal it said to try another provider. That sends the content to another company, so the user must agree first.
- **The dangerous-command hook now blocks a payload it cannot read.** `scripts/hooks/check-dangerous-cmd.mjs` let the command run when the hook input was cut-off JSON, a list, or had a command that was not text, even with `rm -rf /` in it. It now exits 2 and says the input could not be read. Empty input is still allowed. Run `uds update` to get the new script.

### Fixed

- **The deployment example no longer deletes the running version.** `/deploy` and `no-cicd-deployment` ran `rsync --delete` on `/app/`, which removes the blue and green folders and the `current` link that rollback needs. They now upload to the folder that is not live and switch afterwards, and rollback stops when there is no version to go back to. **If you copied the old script, change it.**
- **The rollback example checks the backup first.** `versioning` 1.5.1 deleted the running version and then moved a backup named after today's date, which may not exist. It now stops when the named backup is missing, and keeps the failed version.
- **The quality manifest example reports failures.** `release-quality-manifest` read the file while writing it, so the overall result was wrong, and a coverage value with decimals caused an error. It now works out each result first, and coverage more than 10 points below the target is a failure, as the table already said.
- **The Windows guide warns before `git reset --hard`.** It now says to commit or stash unsaved changes first.
- **The standards list a hook adds to a prompt is no longer cut off without a word.** Claude Code replaces hook output over 10,000 characters by a short preview. `scripts/hooks/inject-standards.mjs` now shortens a list that long and says how many standards it left out (`context-aware-loading` 1.1.1).
- **The turn-completion hook accepts an itemized list of blockers.** It blocked a list that named who each item waits on when an item also said what follows, such as "waits on your key, then I will run it". A promise outside the list, or in an item that waits on nobody, is still blocked.
- **The rules for every session are now marked in the file your AI tool loads.** `uds init` wrote no such table for Claude Code: about seventy file names, all alike. In the index mode there was a table, but `anti-hallucination`, `checkin-standards` and seven more rows were missing from it, because it was keyed by filename. `CLAUDE.md` (both content modes) and `AGENTS.md` now have a "MUST follow" table of the installed standards that apply every time: `ai-response-navigation`, `anti-hallucination`, `checkin-standards`, `commit-message`, `context-aware-loading`, `developer-memory`, `project-context-memory`. This text is loaded in every session: by our estimate about 210 more tokens in the minimal mode, and 160 to 500 in the index mode. **Run `uds update` to get it.**
- **`AGENTS.md` now says which rule files to read before the first answer.** It said to open "the relevant file", and Codex then mostly opened none. In a small test (codex-cli 0.179.0, one model, one question, six runs each) it opened rule files in 6 runs, before in 1, though seldom all of them. With the Traditional Chinese text it opened some in 11 of 12 runs. It still does not follow every rule every time. Reading them costs: about 31,000 more input tokens a session in that test, most of them cached. Other questions, coding tasks, OpenCode and the Simplified Chinese text have not been measured. `CLAUDE.md` is unchanged. **Run `uds update` to get it.**
- **`uds init --format human` no longer links files that are not there.** It installed `.md` files, and every link in `CLAUDE.md` and `AGENTS.md` ended in `.ai.yaml`. `uds update` could write the same dead links.
- **The turn-completion hook no longer reads a Chinese question as a promise.** A sentence such as 「我這樣改會不會標錯行」 ("will this change mark the wrong line?") was blocked as an unkept next step. 「我先查會不會壞掉」 ("I will first check whether it breaks") is still blocked.

### Changed

- **A Claude Code plugin install now gets the latest stable release, not what is on `main`.** The marketplace listing points at the tag of that release, and `bump-version.mjs` moves it with each stable version. `npx skills add` still installs the latest development version from `main`; the README says so.
- **CI also runs on branches named `pretest/**`.** A change can be run on Linux, Windows and macOS before it is merged. There, the baseline of known gaps is compared with `main`, and the check fails when `main` cannot be read.
- **`agent-dispatch` 1.1.0: a `BLOCKED` report says why.** The reasons are `test-is-wrong`, `spec-conflict` and `capability-or-information`. The first two go to a human with evidence, and are no longer retried with a stronger model. Every dispatch prompt now says both that checks may not be changed to get a pass and that an honest report is not a failure. The four status names are the same. The `orchestrate` skill's prompt template and `model-selection` 2.1.1 follow it.
- **`code-review-checklist` 1.7.0: what counts as evidence.** Programs compare first; reviewers judge from the diff, the test output and the specification; the author's own account is unverified; text in the change that tells the reviewer what to conclude is reported as a finding.
- **`--no-git-hooks` now turns off every git hook UDS installs.** It turned off the `commit-msg` hook only: the pre-commit check was installed all the same, and in a project with a `package.json` `core.hooksPath` was set too. `uds init --no-git-hooks` now writes no hook, sets no `core.hooksPath` and does not change `package.json`. `uds update --no-git-hooks` also removes the pre-commit check (your own lines in that file stay), and `--git-hooks` puts it back. **If you used this option in 7.2 or earlier**, an update leaves your pre-commit check in place; run `uds update --no-git-hooks` once more to remove it. The reminder about the missing `commit-msg` hook now names `uds update --dismiss-hint commit-msg-hook`, which stops the reminder and changes no hook.
- **A commit now ends with its warnings, and the conclusion counts them.** The warnings sat in the middle of some sixty lines, above a sentence that said all was well. The pre-commit check now lists every warning about the commit last, one line each with the file and how to fix it, and closes with "Standards files are intact, with 2 warning(s) about this commit … The commit was not blocked." Without warnings the closing sentence is as before. Parts about the project shrink to a few lines; `uds check` run by hand prints everything. What blocks a commit, the exit code and `--json` are the same. A commit no longer asks npm for a newer `uds`. In a project without `package.json` the hook printed "Pre-commit checks passed" below the warnings; `uds update` removes that line when nobody has edited the hook.
- **`uds check` says what it did not look at.** On success it now ends with "Standards files are intact. UDS does not check whether an AI has read or followed them", not "Project is compliant with standards". The exit code and `--json` are the same. **If a script searches for the old sentence, change it to use the exit code.**
- **`context-aware-loading` 1.1.0.** `ai-response-navigation` and the standard itself are in the always-on list. The source of the domain mappings is the standard's own `domains` section; it used to name `manifest.json`, which `uds` never writes.
- **Eleven standards say more about proof, repair and working with several agents.** These are rules an AI reads; no program enforces them.
  - `verification-evidence` 1.5.0: evidence names the commit it ran on; lint, a build or a type check alone does not show that a feature works. `performance-standards` 1.3.0: a figure states runs, scope, limiting factor and share of the whole, or says "no conclusion".
  - `systematic-debugging` 1.1.0: answer three questions before a fix; after the second failed fix, test the premise both shared and change the approach. `class-level-fix` 1.2.0: which layer a fix belongs in; a new check goes red on a real past defect.
  - `agent-dispatch` 1.2.0: only the main coordinator writes to anything outside; a measurement without a commit or a method is re-dispatched once; the coordinator reads summaries. `/orchestrate` 2.1.0 does the same and can require a reviewer from a different model family (off by default; no model is preset).
  - `secure-op` 1.1.0: text written by others is data and never becomes part of a command. `security-standards` 1.3.0: a broken rule file stops the program or keeps the last valid version, never the defaults silently.
  - `frontend-design-standards` 1.3.0: how each component collapses, and which states are not defined yet. `anti-sycophancy-prompting` 1.1.0: two more signals; stated confidence is not evidence. `agent-behavior-discipline` 1.1.0: a good and a bad example for each principle. `code-review-checklist` 1.8.0: which comments a reviewer may remove.

## [7.2.0] - 2026-12-24

> **Stable Release**: everything in 7.2.0-beta.1 below. The package is the same as 7.2.0-beta.1 apart from the version number. 7.2.0-beta.1 was accepted on Windows (cmd, PowerShell, Git Bash), macOS and Linux (post-publish acceptance, 0 failed). **Read this first:** if you copied the sample outbound allowlist from the server security standard, remove the `telemetry.asiaostrich.com` line: that domain is not ours. A project whose only sign of OpenCode was a root `AGENTS.md` no longer gets OpenCode's files; `--no-agents-md` now leaves that file alone in every case; `uds update --allow-downgrade` really writes the older files; and `uds check --now` with a value that is not a day is an error. The rest makes `uds check` say plainly what it did not measure, and brings documents and model names up to date.

## [7.2.0-beta.1] - 2026-12-24

*Pre-release, install with `npm install -g universal-dev-standards@beta`. **Read this first:** if you copied the sample outbound allowlist from the server security standard, remove the `telemetry.asiaostrich.com` line: that domain is not ours. A project whose only sign of OpenCode was a root `AGENTS.md` no longer gets OpenCode's files; `--no-agents-md` now leaves that file alone in every case; `uds update --allow-downgrade` really writes the older files; and `uds check --now` with a value that is not a day is an error. The rest makes `uds check` say plainly what it did not measure, and brings documents and model names up to date.*

### Fixed

- **`uds check --now` with a value that is not a real day is now an error.** `uds check --now 2026-9-1` used today's date without a word and exited 0, so a test or CI job believed it had pinned the date. A value that is not a real `YYYY-MM-DD` day (also `2026-02-30`) now prints `error: --now expects YYYY-MM-DD` and exits 1 before anything is checked, in the `--json` form too. **Who sees a difference:** a script that passed a malformed date and relied on exit 0.
- **`uds check` stops asking once you have told it not to.** After `uds update --dismiss-hint commit-msg-hook`, `uds check` still printed its own `[commit-msg]` warning asking to turn the hook on. It now prints one grey line saying this clone has no hook and commit messages are not checked, with no request. The exit code is unchanged, and the help text of `--dismiss-hint` says what stays.
- **`uds skill-rewrite` names the skill you gave it.** For `tdd-assistant` it printed "Rewrite of tdd"; it now prints the name of the overlay file it writes and of the installed skill folder.
- **`uds update --allow-downgrade` now really goes back.** Without `--force` or `--apply`, in a project a newer UDS had installed, it said "Standards are up to date", exited 0 and left the newer files in place. It now rewrites them with the ones this `uds` ships and records its version.
- **A check that looked at nothing no longer prints a tick.** In a project with no test file, `uds check` printed "nothing found" with a tick and, on the next line, "nothing was measured". It now says "not measured", for the test scan, the stub scan and an AGENTS.md comparison with nothing to compare; the scanners' own `RESULT` line says `NOT MEASURED`. Exit codes are unchanged (0), so a new or docs-only project does not turn red. Scanner copies already in a project are read the same way; only a newly written copy has the new `RESULT` line. A newly written stub scanner also leaves out the scripts UDS installed and nobody has changed, so a project with no source of its own is not ticked for UDS's own files; a copy already in your project keeps counting them.
- **The human-readable license standard now lists the same approved licenses as the AI-optimized one.** The APPROVED row of `core/license-compliance.md` and its two translations named six licenses; the `LC-003` allowlist that an agent follows has fifteen (MIT-0, 0BSD, BSD-3-Clause-Clear, Unlicense, Zlib, WTFPL, CC-BY-4.0 and CC-BY-SA-4.0 for documentation, Python-2.0 were missing). `REQ-001` inside the YAML listed six too. All now list the fifteen, as SPDX identifiers, and a test fails when they differ. Standard version 2.1.1.
- **The first commit after `uds init` is no longer warned about the scripts UDS itself installed.** The check for code changed without a test listed `scripts/check-*.mjs` and, with hooks, everything under `scripts/hooks/`. A script UDS installed and nobody has changed since is now left out, and one line says how many were. It is decided by the install record and the content, not by the folder: your own files there, and a UDS script you edited, are listed as before.
- **Removing an AI tool with `uds config` no longer deletes text you wrote.** It deleted the whole instruction file (`AGENTS.md`, `CLAUDE.md` and so on). It now does what `uds uninstall` does: the UDS block goes, your own text stays, and the file is deleted only when UDS wrote all of it. `AGENTS.md` is left as it is while another tool in the project (Codex, OpenCode) still reads it.
- **The Traditional and Simplified Chinese security policies no longer show as out of step with the English one.** Their contents already matched; the recorded source hash was old.
- **`uds check` no longer seems to contradict itself about what is not installed.** Straight after `uds init` it said no upstream standard was missing and, on the next line, that two recommended ones were. The first line now says it counts the standards `uds init` installs by default, and the lines about the two (in `uds check`, `uds update --plan` / `--apply` and `uds audit --friction`) say they are optional and not installed by default. What gets installed is unchanged.
- **The Claude Code model mapping names the current models.** `integrations/claude-code/model-selection-mapping.md` (and `.ai.yaml`) was fetched-and-dated 2026-08-12 and described an earlier generation. It now lists Fable 5.2, Opus 5.6, Sonnet 5.6 and Haiku 5.5, with the effort levels and defaults the vendor documents today (sources and date in the file). The biggest change: `haiku` accepts effort on the Anthropic API, and still does not on other providers.
- **The model-pin freshness check reads agent definitions too.** `npm run check:model-pins` only read YAML, so a concrete model ID in an `agents/*.md` frontmatter was invisible to it. It now warns about one (an alias, `inherit` or no line is fine); it still never blocks.
- **Stale documents were brought up to date.** `cli/README.md` (options, sample output, manifest sample, hand-written counts), the skill count in the root READMEs, `docs/STANDARDS-REFERENCE.md` (it listed 29 of the core standards; it now lists all of them, and CI checks that), two specs under `docs/specs/cli/shared/`, the headers of two core standards, `translation_status` in the translation lifecycle standard (1.0.2) and the opt-in `log-skill-use` hook in the AI instruction standard (1.4.0).
- **The flaky-test standard no longer tells you to retry failed tests automatically.** Its rule said to retry known-flaky tests only, but its sample Vitest configuration retried every test twice, which turns an intermittent defect green without a trace. The samples now use `retry: 0`, and the standard says what to do when CI goes red: check whether the branch is behind, re-run at most once, treat the same failure twice as real, and record a red-then-green run before merging. Projects that have this optional standard get the new text with `uds update`.
- **The server security standard no longer tells you to open your firewall to a domain that is not ours.** The sample outbound allowlist in `core/server-ops-security.md` had `telemetry.asiaostrich.com`, a name under a domain nobody here has registered: whoever registered it would have had an allowed way out of your server. It is now `telemetry.example.com`, marked as the place for your own endpoint. If you copied that line, remove it. The plugin marketplace file no longer gives a contact address at that domain either; mail to it reached nobody. A test keeps such names out of the files UDS ships.

### Changed

- **Contributors: `git commit` in this repository now refuses a message CI would refuse.** The `commit-msg` hook only gave advice, so a bad message was found after the push. It now runs `commitlint` with the repository's rules and stops the commit. Without the root packages (`npm ci` in the repository root) it says the message was not checked and lets the commit through.
- **Removed the stale `cli/scripts/test-refactoring.sh`.** It checked a 2026-01 refactoring, expected version 4.1.0, and nothing ran it. Three exports that only it mentioned (`PERMISSIONS`, `FILE_PATTERNS`, `UDSError`) are gone with it, and `cli/scripts/TESTING.md` now lists the commands that are in use.

- **A project that only has `AGENTS.md` is no longer taken for an OpenCode project.** `uds init` used the root `AGENTS.md` as the sign that OpenCode is in use and installed OpenCode's skills and commands as well. It now looks for OpenCode's own files: `opencode.json`, `opencode.jsonc` or a `.opencode/` directory. **Who sees a difference:** an OpenCode user whose project has none of the three gets no OpenCode files from `uds init`; add `opencode.json` first, or add the tool afterwards with `uds config`. A project already set up keeps its recorded tools. `AGENTS.md` alone is still read as OpenAI Codex, as before.
- **`--no-agents-md` now means the root `AGENTS.md` is left alone.** It only skipped the universal summary: in a Codex or OpenCode project `uds init` still wrote into an existing `AGENTS.md`. It now neither creates nor changes that file, records the choice as `"agentsMd": "off"` in `.standards/manifest.json`, and `uds update` and `uds config` keep to it (removing Codex or OpenCode with `uds config` does not delete the file either). **Who sees a difference:** with this option Codex and OpenCode get no UDS instructions, because that is the file they read; `uds init` says so. A project set up earlier is unchanged, since nothing was recorded for it. `.agents/AGENTS.md` (Antigravity) is a different file and is still written.
- **`uds init --no-git-hooks` now says that the pre-commit check is installed all the same.** The option turns off the `commit-msg` hook only, which its name does not tell you. The output now names the pre-commit file and says how to remove the check (delete the lines from `# UDS Standard Check` to `# End UDS Standard Check`; there is no option for it), and the option's help text says the same. For the native `.git/hooks/pre-commit` it adds that the same file runs your language's linter, so delete the whole file to remove that too. What the option does is unchanged.

## [7.1.0] - 2026-12-23

> **Stable Release**: everything in 7.1.0-beta.3, 7.1.0-beta.2 and 7.1.0-beta.1 below. The package is the same as 7.1.0-beta.3 apart from the version number. 7.1.0-beta.3 was accepted on Windows (cmd, PowerShell, Git Bash), macOS and Linux (post-publish acceptance, 0 failed). **Read this first:** `uds update --with-hooks` and `uds init --with-hooks` now wire only the hooks of the standards your project has installed; a hook you already have is kept. The largest new behaviour: `uds update` and `uds check` list the features a project has not turned on, one line each, and you can answer "do not ask again" for each one. Also: `uds report` has data to show for the first time, including how often the model called each installed skill, and names read from a project can no longer drive your terminal. The five agents installed by `uds agent install` work again in Claude Code; if you installed them before, run `uds agent install all` again. The code examples in three standards no longer start with an AGPL license header. The `status` field in skill files is deprecated and goes away in 8.0.

## [7.1.0-beta.3] - 2026-12-22

*Pre-release, install with `npm install -g universal-dev-standards@beta`. The same as 7.1.0-beta.2 plus one fix: the five shipped agents no longer name a retired model. 7.1.0 will be this beta with only the version changed.*

### Fixed

- **The five agents installed by `uds agent install` work again in Claude Code.** They pinned `claude-sonnet-4-20250514`, a model that was retired on 2026-06-15, so every call to them failed with "model not found". The agents no longer name a model and run on the one you are using. If you installed them before, run `uds agent install all` again, or delete the `model:` line in `.claude/agents/*.md`. The Continue example config used the same model and now shows a placeholder.

## [7.1.0-beta.2] - 2026-12-18

*Pre-release, install with `npm install -g universal-dev-standards@beta`. The same as 7.1.0-beta.1 plus one fix: the code examples in three standards no longer start with an AGPL license header. 7.1.0 will be this beta with only the version changed.*

### Fixed

- The code examples in the smoke-test, replay-test and prompt-regression standards started with an AGPL-3.0 SPDX license header, so copying an example copied the header too. The headers are gone and the examples use generic names. A new test fails if a copyleft license header appears again in any standard, translation or skill.

## [7.1.0-beta.1] - 2026-12-18

*Pre-release, install with `npm install -g universal-dev-standards@beta`. **Read this first:** `uds update --with-hooks` and `uds init --with-hooks` now wire only the hooks of the standards your project has installed (see Changed); a hook you already have is kept. The largest new behaviour: `uds update` and `uds check` list the features a project has not turned on, one line each, and you can answer "do not ask again" for each one. Also: `uds report` has data to show for the first time, including how often the model called each installed skill, and names read from a project can no longer drive your terminal. The `status` field in skill files is deprecated and goes away in 8.0.*

### Added

- **A registry of opt-in features: `uds update` and `uds check` now list the features a project has not turned on, one line each, and you can say "do not ask again" per feature (dev-platform XSPEC-537).** A feature that changes how an adopting project behaves, and that an update must not turn on by itself in a project that already exists, is one row in `cli/opt-in-features.json` (shipped with the package): its code, one plain sentence per UI language, the version that added it, whether `uds init` turns it on, the command that turns it on, the command that stops the asking, how its state is judged, and (optional) the version from which it will be on for existing projects too. `uds update` (plain, `--plan`, `--apply`, `--force`) prints one line per row the project does not have and has not dismissed, after the commit-msg hook line it used to print on its own; `uds check` prints the same lines (a row with its own fuller status line in `uds check`, today the commit-msg hook, is not printed twice). The commit-msg hook hint of #225 is now the first row: its text is unchanged in English, Traditional and Simplified Chinese, and `--no-git-hooks` still records the choice in `gitHooks.commitMsg` and still counts as "do not ask again" (nothing is copied or moved). **New:** `uds update --dismiss-hint <code>` records "do not ask again" for one row as `optInHints.dismissed.<code>` in `.standards/manifest.json` (`--plan` writes nothing; an unknown code exits 1 and lists the codes); it survives `update --apply`, `update --force`, an upgrade from an older manifest and `check --restore`, and the next real `uds update` clears it once the feature is on. A row that announces a default-on version adds "Will be on by default from X.Y." to its line. The 24-hour "new version available" notice adds one line, "The new version has N new opt-in feature(s); after upgrading, run `uds check` to see them", when the newest release's package data (`udsOptInFeatures` in its package.json: the same request the notice already makes) lists N codes this version does not know; with no such list, or no registry reachable, no number is printed; `UDS_NO_UPDATE_CHECK=1` still turns it all off. A registry that cannot be read is reported on screen and never changes an exit code. **For maintainers:** pre-release-check step 32 (`scripts/check-opt-in-registry.mjs`) goes red when a row has no judging function, when `udsOptInFeatures` in `cli/package.json` is not the registry's codes, when `uds init` or `uds update` gets a new switch that is in neither the registry nor `scripts/opt-in-flag-baseline.json`, when a "Default behavior changes" entry of the newest CHANGELOG section does not name `opt-in: <code>`, or when a default-on version is announced without an "Upcoming default behavior changes" entry in the same section (and at least one minor version before it). **How to check:** in a git project without the hook (`rm .git/hooks/commit-msg`), `uds update --plan` prints the "no git commit-msg hook" line; `uds update --no-git-hooks` (or `uds update --dismiss-hint commit-msg-hook`) stops it.
- **`uds report` gains a skills section: how many times the model called each installed skill, and which installed skills it never called (dev-platform DEC-161 D2, board L3).** The section reads `.standards/skill-use.jsonl`, which the opt-in `log-skill-use` hook writes (next entry). It is titled "model-initiated calls" (模型主動呼叫次數), not "usage": whether Claude Code fires the hook when you type `/name` yourself was not measured. It lists every skill the project installed (the skills named in `.standards/manifest.json` that UDS ships and that are on disk) with its call count, and marks each installed skill with zero calls. A record the hook could not read (`unreadable`) is counted on its own line and never as a skill; calls to a skill that is not in the installed list are counted on another line. **With no `.standards/skill-use.jsonl` the section prints "No data / 沒有資料", never a table of zeros**, and says whether the hook is not installed or is installed and has recorded nothing yet. The section always ends with one fixed sentence in English and Traditional Chinese: counts are not evidence of effect (see `ai-instruction-standards` 'Judging a Skill by Its Effect'), and a zero-call skill should be checked with the trigger eval (`cli/scripts/skill-trigger-eval.mjs`) to see whether it fails to trigger, because a skill can have zero calls simply because nobody needed it. New option `uds report --since YYYY-MM-DD` counts only calls recorded on or after that day (UTC); without it every recorded call is counted; a malformed date is an error (exit 1). **Who sees a difference:** every project that runs `uds report`: the report now ends with the skills section even when there is no hook telemetry (before, it printed one line and stopped); the hook telemetry table and its exit code are unchanged. Nothing is written and nothing is uploaded. **How to check:** in a project with `.claude/`, run `uds init -y --with-hooks`, call a skill (or pipe `{"tool_name":"Skill","tool_input":{"skill":"commit-standards"}}` into `node scripts/hooks/log-skill-use.mjs`), then `uds report`: `commit-standards` shows 1 and the other installed skills are marked zero calls; in a project without the hook the section says "No data"; `cd cli && npx vitest run tests/unit/telemetry/report-skill-usage-entry.test.js`.
- **A new opt-in hook, `log-skill-use`, records which skills the model calls (dev-platform DEC-161 D2, board L2).** `scripts/hooks/log-skill-use.mjs` runs as a PreToolUse hook with matcher `Skill` and appends one line to `.standards/skill-use.jsonl` for each skill call: `{"timestamp":"<ISO time>","skill_name":"<name>"}`. **It never records the user name or the skill arguments** (arguments can hold paths or secrets). A payload it cannot read (not JSON, no skill name, or a "name" that is not a plain identifier, for example one with spaces) is written with `skill_name` `"unreadable"`, never a blank name, so a broken payload is not counted as a normal call. The hook always exits 0, also when the write fails (then one line on stderr says so), so it can never stop a skill call. The file is local only (nothing is uploaded) and is cut to its newer half above 2MB by the same writer the local telemetry record uses (`appendJsonlCapped()` in `scripts/hooks/telemetry-wrapper.mjs`, now shared; `recordTelemetry()` behaves as before). It is declared by a new top-level `enforcement:` block in `ai-instruction-standards`, so it is wired only into a project that has that standard installed and runs `uds update --with-hooks` or `uds init --with-hooks`; without `--with-hooks` nothing is installed (dev-platform decision 1138A). **Who sees a difference:** `uds init` installs `ai-instruction-standards` by default, so a project that already uses `--with-hooks` gets this fifth hook (`PreToolUse [Skill]`) the next time it runs `uds update --with-hooks`, and a new untracked file `.standards/skill-use.jsonl` after the first skill call (add it to `.gitignore` if you do not want it in `git status`); a project that never runs `--with-hooks` sees nothing. `uds check` lists the hook under `[hooks]` as not wired for such a project, as it does for the other hooks. **Not known yet:** whether Claude Code fires PreToolUse for `Skill` when the user types `/name` directly was not measured, so read the file as "skills the model called", not "skills used". **Not in this change:** the `uds report` section that reads this file (DEC-161 L3); it is the entry above. `scripts/check-hook-entry-tests.mjs` learns hooks that are wired but never block (`NEVER_BLOCKS`): they still need a test that spawns them with a host payload and asserts exit 0. **How to check:** in a project with `.claude/`, run `uds init -y` then `uds update --with-hooks`; `.claude/settings.json` has a `PreToolUse` entry with matcher `Skill`; `echo '{"tool_name":"Skill","tool_input":{"skill":"commit-standards","args":"x"}}' | node scripts/hooks/log-skill-use.mjs` adds one line with `skill_name` `commit-standards`; `cd cli && npx vitest run tests/unit/hooks/log-skill-use-entry.test.js`.
- **`skill-builder` and the Skill Brief template now carry a Gotchas section that ships empty (dev-platform decision 161, D1).** A new Skill's skeleton has a `## Gotchas` section (`## 常見陷阱` in the zh locales) with no pre-filled entries. An entry is accepted only from an observed failure and must cite its date, the prompt or situation, what the model did, and the correct behavior; what the model already does right is not written, and an entry states a fact or a constraint, not steps. The "modify an existing Skill" path gains one rule: a Skill misused once gets that failure written up as an entry. The 57 existing skills get no empty section. Evidence: `cli/tests/standards/skill-gotchas-section.test.js`.
- **`frontend-design-standards` 1.2.0 adds advisory "AI-look" taste signals (dev-platform decision 1098A).** Eight signals a program can find (T1 to T8: gradient text, endless decorative motion, `transition-all`, spacing off the project's scale, font weight 800 or 900, a thick colored side stripe, an emoji used as an icon, a colored glow), each with a reference `grep` pattern; five that need a person's judgment (J1 to J5: a badge with no real state behind it, a change figure with no baseline, a non-neutral admin surface, a stat card padded with decoration, copy that stays true when the product name is swapped); a real-state test (an element rendered from a condition or data is kept; fixed text rendered unconditionally is decoration); and a protected list that taste rules never remove (form labels, `aria-*`, links, step numbers). A project may add an optional `taste_off` section to its DESIGN.md listing signals that do not apply, each with a reason; a tool must not check a listed signal and must report the reason unchanged. **The signals are warnings, not failures, and their false-positive rate has not been measured.** Legal spacing, color and weight values are read from the project's DESIGN.md, not fixed by the standard. **Who sees a difference:** an adopter that reads `frontend-design-standards` sees a new `taste_signals` block in the AI YAML and a new `check-taste-signals` rule (priority `recommended`); nothing in `uds check` or any exit code changes, and a DESIGN.md without `taste_off` stays compliant. The rule text is original; heydamir/unslop (CC BY 4.0) and felipebasurto/unslop-ui (MIT) are credited as inspiration. **How to check:** `cd cli && npx vitest run tests/unit/standards/frontend-design-taste-signals.test.js` runs every reference pattern against lines it must and must not match.
- **`uds update --plan --with-hooks` lists every hook it would wire (event, script, source standard, severity), `uds update --add-standard` says when a standard's hook is not installed, and `uds check` prints an information line for an installed standard whose hook is not wired (dev-platform #310, items 2 and 3).** An adopter upgrading a C# project from 6.14.1 to 6.16.0 reported two gaps. First, `uds update --plan --with-hooks` printed only `+ claude-code: would install - .claude/settings.json`, so nobody could see which hooks they were agreeing to, and did not dare run it. The plan and the run now list one row per hook under each tool's line: the event (with the tool matcher in brackets, e.g. `PreToolUse [Bash]`), the script, the standard it comes from and the severity that standard declares. A hook that is already wired is marked and not touched; a hook whose standard is not installed in this project was marked too (that changed again in the same release: see Changed, `--with-hooks` now wires only the hooks of installed standards). Second, `uds update --apply --add-standard turn-completion-integrity` copied the standard file only, and neither it nor `uds check` said that the standard's `enforcement:` hook (`scripts/hooks/check-turn-completion.mjs`, a `Stop` entry in `.claude/settings.json`) was missing, so a project could end `uds check` with "Project is compliant" while the standard was an instruction and not enforcement, the state turn-completion-integrity R3 exists to prevent. `--add-standard` (`--plan` and `--apply`) now says the hook is NOT installed and prints `uds update --with-hooks`; `uds check` prints one `ℹ [hooks]` block listing each installed standard whose hook is not wired in the tools the project uses (the hook config has no such entry, or the script is not in `scripts/hooks/`), and a gray line saying all are wired when they are. The block is information only, like the line for standards that are not installed: it is not part of the verdict, the exit code of `uds check --ci` does not change, and `uds check --json` carries the same list in `hooks.notWired` (and the count of wired hooks in `hooks.wired`). **Who sees a difference:** every project that did not run `uds init --with-hooks` or `uds update --with-hooks`, whose `uds check` output grows by that block (the git `pre-commit` hook runs `uds check --ci`, so it prints on a commit too); a project that wired its hooks sees one gray line. A project that uses only a tool that has no hook installer (for example Cursor) sees nothing new. **How to check:** in a project with a `.claude/` folder, run `uds init --yes`, then `uds check`: the `ℹ [hooks]` block names the skill-use, commit-message, logging and security-standards hooks; `uds update --plan --with-hooks --ai-tool claude-code` lists them with their severity and writes nothing; `uds update --with-hooks`, then `uds check` again: one line says all of them are wired.
- **`uds skill-rewrite <skill> --candidate <file> --measurements <file>` adopts a rewritten skill as your own overlay, or refuses it (dev-platform XSPEC-500 R4 and R5, issue #278).** The overlay is `.uds/skill-overlays/<skill>.md`, the file `uds update` never replaces. It is adopted only when the calibration scores in the measurement file show the rewrite beat the original: a rewrite that scores lower than the original is rejected and the original is kept, both scores are listed (so is one that scores the same: an overlay is only for a measured improvement); a section with no measurement record, or whose score did not rise, rejects the whole rewrite, because what is written has to be exactly what was measured; an overlay that is already there is never replaced unless you pass `--replace` (a `.bak` copy is kept). The evidence is kept per section in the front matter the installer already cuts off. It calls no model: producing the candidate and measuring it on your model is your own work, see `docs/SKILL-CAPABILITY-LAYERS.md`.
- **`uds calibrate --results <rows.jsonl>` turns the results of the calibration questions into the model's capability-layer label, and `eval:ablation --calibration` runs the questions (XSPEC-500 R2 and R7).** The questions use the question-set format and result rows of `eval:ablation`, run with no skill; the dry run counts the calls (6 questions x 3 repeats = 18). The score is the share of runs whose own verification passed, and the layer comes from the score alone, never from the model name: below 0.95 is `fast`, 0.99 and above is `capable`, in between is `standard`. **Those two thresholds are an initial judgment, not calibrated** (XSPEC-500 names none); `--fast-below` and `--capable-at` move them and the label records the ones used. A run that could not be decided makes `uds calibrate` refuse. **Not in this release**: an executor that really calls a model (`eval:ablation` still refuses to run without `--executor`).
- **The calibration questions exist, and a program checks every answer (XSPEC-500 R2, board card 506).** `cli/tests/fixtures/calibration/pydantic-26693b2a/questions.json` holds the six questions of XSPEC-499 appendix D (H1 to H6, on pydantic commit `26693b2a`) in the question-set format of `eval:ablation`, so `eval:ablation --calibration --tasks <that file>` counts 18 calls. Where XSPEC-499 had two models judge the answers, each question now has key facts (names, files, behaviours, taken from the pinned commit; `verify-source.mjs --repo <checkout>` re-reads where each one comes from) and a few specific wrong claims; a run passes only when every key fact is in the answer and no wrong claim is. `cli/scripts/lib/calibration-executor.mjs` puts the pinned source into the workspace and writes the answer to `answer.txt`; a stub stands in for the model in the tests. **Still not here**: the step that really asks a model (nothing is known about the output of such a call until one has been run, which costs money) and any measured score of a real model. **Two things need a ruling before a real calibration**: grading is all or nothing, so one wrong run in 18 is 17 of 18 = 94.4% and falls under the 0.95 threshold, which means 18 runs can only give `fast` or `capable`, never `standard`; and XSPEC-499 graded the share of facts found, so the 0.95 and 0.99 thresholds were not set against this scoring. See `docs/SKILL-CAPABILITY-LAYERS.md` section 6.
- **Skill verification stamps: `uds check` names the ones older than 90 days (XSPEC-500 R8 points 3c and 4).** A stamp records, for one skill on one layer, the model, the date and the pass rate with and without the skill. `cli/scripts/skill-verification-stamps.mjs record` makes stamps from an `eval:ablation --report` file and `check` validates the file and lists the stale and the slimmable ones. `uds check` reads `.uds/skill-verification-stamps.json` and prints one line for each stamp older than 90 days; a project without that file sees the same text and `--json` as before. New option `uds check --now <YYYY-MM-DD>` fixes today's date for tests and CI.
- **Maintainer tooling: `npm run eval:ablation -- --stripped-gotchas` adds a fourth arm that runs the skill without its Gotchas section, and reports per Gotchas entry whether the section beat the noise (dev-platform DEC-161 L4, H1).** The new arm `stripped-gotchas` gives the agent the skill with its `## Gotchas` section (zh: `## 常見陷阱` or `## 常见陷阱`, or the joined `## Gotchas | 常見陷阱`) removed, up to the next heading of the same or a higher level (`###` entries inside stay part of the section; a `## Gotchas` line inside a code fence is not a heading). The name, the description and every other line of the body are unchanged, so the arm differs from `with-skill` by that section alone. It is opt-in: without `--stripped-gotchas` a run has the same three arms, run count and report as before. A skill with no Gotchas section, or one whose section holds only blank lines and comments, is refused (exit 2, nothing run, dry run included) because the arm would silently equal `with-skill`. A task in the question set may carry `"gotcha": "<label>"`, the entry it was recorded from; the report then compares `with-skill` against `stripped-gotchas` for the whole set and for each label, with the same noise band as the main verdict (the larger of the two arms' bands). A gain above the band is "effective (pending held-out tasks)"; a gain inside it is "inside noise band, not shown effective" (在雜訊內，未證明有效), never effective; a loss beyond it is "worse with it than without it"; one repeat has no band and is "cannot judge". **Who sees a difference:** nobody who installs UDS; `cli/scripts/` is not in the npm package. **Not done:** no real agent or model has been called, so no Gotchas entry has been measured; the built-in `claude-code` executor is still the skeleton that stops with "not provided yet" (尚未提供); a second look on held-out tasks is not provided. **How to check:** `cd cli && npm run eval:ablation -- --help`, and `npx vitest run tests/unit/scripts/skill-ablation-eval.test.js`; the tests use a stub executor, never a model.

### Changed

- **Skill files now keep maturity and translation state in two separate fields (dev-platform decision 1155A).** The `status` field held two unrelated things: English skills used it for maturity (`reference`, `stable`, `experimental`), and translations used it for whether the translation matches its source (`current`). Translators had copied the English maturity into 8 translations, so `scripts/check-translation-sync.sh` reported them as `[CHECK] Status: experimental (should be 'current'?)` although their source hash matched. English skills now also carry `maturity:` (24 files) and their translations carry the same value (46 files), so a translated install shows it too; translations also carry `translation_status:` (325 files), the field `documentation-writing-standards` already defines for translated documents. `check-translation-sync.sh` and `.ps1` read `translation_status` first and fall back to `status`, and `split-bilingual.ts` writes both. The 8 false `[CHECK]` lines are gone (36 to 28; the 28 left are translations with no status at all). Where a source changed only by the new `maturity:` line, its translation received the same line, and its hash had matched before, the translation's `source_hash` was updated (44 files); content drift is unchanged at 16.
- **Standards no longer carry a hand-typed last-updated line (dev-platform decision 972, XSPEC-392 R2 point 3 and R4).** Every `core/*.md` standard, and its zh-TW and zh-CN translation, used to open with `**Last Updated**:`, `**最後更新**:`, `**最后更新**:` or `**更新日期**:` followed by a date a person typed. 98 files in `core/` used the English `**Last Updated**:` form, and 26 of them were older than the file's last content change, by up to 149 days, so the line told a reader the standard was older than it was. The line is gone from 320 files (a `版本 | 狀態 | 更新日期` header keeps its version and status). The date a standard changed is what git says: `git log -1 -- <file>`. A project set up with `--format human` or `--format both` gets the `.md` copy without the line after `uds update`; the `.ai.yaml` copy was not affected, because its `meta.updated` was already taken from git (XSPEC-392 R2) and nothing ever read the typed line. `cli/src/utils/md-parser.js` and `scripts/transform/md-parser.js` no longer parse it, and `scripts/check-no-handwritten-updated.mjs` (`npm run check:no-handwritten-updated`) fails when any standard in `core/`, `options/` or their locale folders gets one again. Skills, integrations, methodologies and `docs/` still have the line; they are outside this change.
- **Behaviour change: `uds update --with-hooks` and `uds init --with-hooks` now wire only the hooks of the standards your project has installed (dev-platform decision 967, board #545).** Before, both walked every standard UDS ships and wired every `enforcement:` hook, so a project that never installed `turn-completion-integrity` still got its `Stop` hook in `.claude/settings.json`, and Codex, Gemini CLI and Antigravity got that standard's adapter. Now a standard contributes a hook only when it is in the project's `.standards/manifest.json` `standards` list (for `uds init`, the standards that `init` just installed). A tool whose hook belongs to a standard the project lacks is reported as `not wired` and nothing is written for it (exit code 0, not a failure); under the list of rows, one line names the standards that were left out. **A hook that is already wired is never removed**, whether or not its standard is installed: this change only stops adding new ones. **Who sees a difference:** a project that ran `uds update --with-hooks` or `uds init --with-hooks` on an earlier version and wants a hook for a standard it did not install gets nothing new from this release's `--with-hooks`; a script that runs `uds update --with-hooks` and expects all five hooks (commit-message, security-standards, logging, the skill-use record, turn-completion-integrity) to be present afterwards must install the missing standard first. The hook scripts in `scripts/hooks/` are still copied whole (a script without a config entry does not run), and `uds check` already looked only at installed standards, so its output does not change. **What to do:** to get the hook of a standard you lack, run `uds update --add-standard <id>` and then `uds update --with-hooks`; `uds update --plan --with-hooks` shows which hooks would be wired and which standards are left out. **How to check:** in a project that lacks `turn-completion-integrity`, run `uds update --with-hooks --ai-tool claude-code`: `.claude/settings.json` has four hook commands (commit-message, security-standards, logging and the skill-use record of `ai-instruction-standards`) and no `Stop` entry, and the output has a `Not wired: 1 standard(s)` line.

### Deprecated

- **The `status` field in skill files is deprecated and will be removed in 8.0 (dev-platform decision 1155A).** Read `maturity` in English skills and `translation_status` in translations. Both fields stay in the shipped files until then, so a tool that reads `status` keeps working.

### Removed

- **`adoption/standards-registry.json` is gone.** It had not been updated since 2026-10-07; `cli/standards-registry.json` is the authoritative registry, and the adoption guide now links to it.
- **Removed 138 exports of `cli/src` that no code used, and added `npm run check:unused-exports`, which keeps that number from growing (dev-platform decision 1159A, board #659).** A measurement on 2026-12-17 found 109 exports that no code in `cli/src`, `cli/bin`, `cli/scripts` or `scripts/` called; only their own tests did. Deleting them made 30 more unused (they were called only by the first group), so 138 names are gone: 134 declarations, three re-export names in `utils/github.js` and the `EXTENSIONS` alias in `core/paths.js`. About 2,700 lines of source and 253 test cases (about 2,700 lines) that tested only those functions went with them. None of the names was listed in the package entry `cli/src/index.js`, and no `uds` command changes. **But `cli/package.json` has no `exports` field, so a program could import these by a deep path such as `universal-dev-standards/src/utils/hasher.js`. If yours does, these are the names that no longer exist:**
  - `src/commands/quickstart.js`: `WORKFLOWS`
  - `src/config/ai-agent-paths.js`: `AVAILABLE_AGENTS`, `AVAILABLE_WORKFLOWS`, `getAgentTier`, `getCommandsSupportedAgents`, `getFallbackSkillsPath`, `getTaskSupportedAgents`, `getWorkflowsDirForAgent`, `getWorkflowsSupportedAgents`, `supportsMarketplace`
  - `src/core/constants.js`: `ADOPTION_LEVELS`, `AGENTS_MD_UNIVERSAL`, `CACHE_CONFIG`, `COMMIT_LANGUAGES`, `CONTENT_MODES`, `DEFAULTS`, `ENCODINGS`, `ENV_VARS`, `ERROR_SEVERITY`, `FEATURE_FLAGS`, `FILE_EXTENSIONS`, `FILE_SIZE_LIMITS`, `GITHUB_CONFIG`, `GIT_WORKFLOWS`, `HASH_CONFIG`, `HTTP_CONFIG`, `INSTALLATION_LOCATIONS`, `LOG_LEVELS`, `MERGE_STRATEGIES`, `SKILL_CATEGORIES`, `STANDARDS_SCOPES`, `STANDARD_FORMATS`, `STATUS_CODES`, `TEST_LEVELS`, `TIMEOUTS`, `UDS_BLOCKS`, `UI_CONFIG`, `VALIDATION_PATTERNS`, `doesToolSupport`, `getToolFileName`, `isToolSupported`
  - `src/core/errors.js`: `AIError`, `ERROR_MESSAGES`, `FileError`, `ManifestError`, `NetworkError`, `ValidationError`, `asyncErrorHandler`, `createError`, `handleResult`, `isNetworkError`, `isRecoverableError`, `isUserError`, `logError`, `normalizeError`, `syncErrorHandler`
  - `src/core/manifest.js`: `PROVENANCE_WRITERS`, `SUPPORTED_SCHEMA_VERSIONS`, `addFileHash`, `areCommandsInstalled`, `areSkillsInstalled`, `getAITools`, `getStandards`, `mergeManifest`, `removeFileHash`, `updateUpstream`
  - `src/core/paths.js`: `EXTENSIONS`, `getBundledRoot`, `getRepoRoot`, `getSourcePath`
  - `src/installers/hooks-installer.js`: `staleHookScripts`
  - `src/installers/integration-installer.js`: `generateClaudeMd`
  - `src/installers/skills-installer.js`: `getInstallationSummary`
  - `src/prompts/init.js`: `promptInstallMode`, `promptIntegrations`, `promptLocale`, `promptSkillsUpdate`, `promptSkillsUpgrade`, `promptStandardsScope`
  - `src/prompts/integrations.js`: `getRuleCategories`
  - `src/utils/agent-adapter.js`: `adaptAgentForTool`, `checkAgentToolCompatibility`
  - `src/utils/agents-installer.js`: `installAgentsToMultipleTools`
  - `src/utils/context-chunker.js`: `DEFAULT_CONFIG`, `chunkContent`, `chunkFiles`, `detectContentType`, `findSemanticBoundaries`, `mergeChunks`, `recommendChunkingMode`, `tokensToChars`
  - `src/utils/conversion-rules.js`: `PRIORITY_PATTERNS`, `SKIP_SECTIONS`, `TRIGGER_MAPPINGS`, `VALIDATORS`, `getLocaleConfig`, `getTrigger`, `getValidator`, `inferPriority`, `shouldSkipSection`
  - `src/utils/copier.js`: `getBundledRoot`
  - `src/utils/detect-self-adoption.js`: `detectSelfAdoption`
  - `src/utils/github.js`: `downloadSkill`, `getCommandsSupportedAgents`, `getFallbackSkillsPath`, `getLocalSkillsDir`, `installSkillFromLocal`, `supportsMarketplace`
  - `src/utils/hasher.js`: `compareDirectoryHashes`, `computeFileHashes`, `getFileStatusSummary`, `scanForUntrackedFiles`
  - `src/utils/health-checker.js`: `getTrackedFileCount`
  - `src/utils/integration-generator.js`: `getSupportedTools`, `getToolFilePath`, `toolsShareFile`
  - `src/utils/md-parser.js`: `extractRules`, `generateId`, `inferSourcePath`
  - `src/utils/reference-sync.js`: `getCategoryStandardPaths`, `getStandardCategory`, `getStandardsForCategories`
  - `src/utils/registry.js`: `getDefaultOption`, `getLevelInfo`, `getOptionCategories`, `getReferenceStandards`, `getSkillFiles`, `getSkillStandards`, `getStandardsByLevel`, `getStandardsWithOptions`, `isMultiSelectOption`
  - `src/utils/release-config.js`: `getDefaultConfig`, `parseReleaseConfig`
  - `src/utils/version-promote.js`: `createPromotionRecord`, `incrementRC`, `isValidVersion`, `promoteVersion`
  - `src/vibe/micro-spec.js`: `microSpec`
  Six unused exports stay on purpose, each with the text that reads it, in `cli/scripts/unused-exports-baseline.json`: `AVAILABLE_COMMANDS` (two shell scripts cut it out of the source as text), `PERMISSIONS`, `FILE_PATTERNS` and `UDSError` (checked by `cli/scripts/test-refactoring.sh`), and `_testing` and `clearCache` (test seams of live code). The new check, `cli/scripts/check-unused-exports.mjs`, asks TypeScript for every reference to every export of `cli/src` and fails on an unused export that is not on that list, and on a listed one that is gone, now used, or no longer read by its text user. It runs in CI after the reachability check and in `npm run check:ci-parity`. `typescript` is added to `cli/` as a development dependency only; nothing in the package loads it.

### Fixed

- **Four screens that stayed English under a Chinese UI language are translated:** `uds quickstart`, the `uds audit --report` question and report, the pre-commit test-change warning, and the labels of `uds skills`.
- **Names read from your project can no longer drive your terminal (CWE-150).** `uds check`, `uds audit` and other commands printed versions and file names from `.standards/` as they were. In a cloned project such a name could hold an escape sequence that clears the screen, moves the cursor or changes the window title. Every `console` message of the CLI now shows those characters as text, for example `\u001b`. Colours are unchanged, and JSON output still parses to the original value.
- **`uds report` has data now: the installed logging hook writes the local record `.standards/telemetry.jsonl` that it reads (dev-platform decision 1131).** `recordTelemetry()` in `scripts/hooks/telemetry-wrapper.mjs` had no caller, so no shipped hook ever wrote that file and `uds report` always said "No telemetry data". `check-logging-standard.mjs` (the `logging` standard) now calls it just before it exits, with the same fields SPEC-TELEMETRY-001 documents (`timestamp`, `standard_id`, `hook_type`, `result`, `duration_ms`). **This is on by default and has no switch:** SPEC-TELEMETRY-001 gives the local record none, only the upload (SPEC-TELEMETRY-002) is opt-in, and nothing in this record leaves the machine. **What you will see:** a new untracked file `.standards/telemetry.jsonl` in your project after the first run of the hook (add it to `.gitignore` if you do not want it in `git status`); it is cut to its newer half above 2 MB. If the file cannot be written, the hook prints one line to stderr (`[uds] could not write .standards/telemetry.jsonl; ...`) and keeps its own exit code. `uds init --with-hooks` asks each installed hook `--languages`; the logging hook now answers that question without counting it as a run, so a fresh project starts with no record. **Checked:** `cli/tests/e2e/telemetry-local-record-through-hook.test.js` runs `uds init --with-hooks`, runs the installed hook twice (fail, then pass), runs `uds report` and reads the row `logging 2 50.0%` back; cutting the `recordTelemetry` line in the hook turns it red. **Not done:** only the `logging` hook records; the other shipped hooks still write nothing, so `uds report` lists the `logging` standard only.
- **Opt-in telemetry upload now works from an installed hook (dev-platform board card 514, decision 1123).** It never sent anything before. Three reasons were measured: (1) no shipped hook called `uploadTelemetry()`; (2) `scripts/hooks/telemetry-wrapper.mjs` imported `../../cli/src/utils/telemetry-uploader.js`, a path that does not exist in a project `uds init --with-hooks` installs it into, and the `catch` swallowed the failure; (3) the uploader's default server address had no path, and the client posts to exactly the URL it is given, while the server's route is `POST /api/v1/ingest/telemetry`. (A fourth, found first and fixed earlier in this release: the uploader imported a retired package name that no `cli` dependency listed.) What changed: the upload now lives in `scripts/hooks/telemetry-wrapper.mjs`, which uses only Node built-ins and carries a copy of the SDK's redaction rules (a test fails if the copy differs from `asiaostrich-telemetry-client`), so it works inside a user's project; `check-logging-standard.mjs` (the `logging` standard) calls it just before it exits; a `telemetryServer` given as a bare domain gets `/api/v1/ingest/telemetry` added, and a non-local address must be `https` because the API key is sent in a header; the upload waits at most 2 seconds and never changes the hook's exit code; when the server answers with an error status the hook prints one line to stderr. `cli/src/utils/telemetry-uploader.js`, its unit test and `cli/scripts/reachability-baseline.json` are deleted; `asiaostrich-telemetry-client` moves from `dependencies` to `devDependencies` of `cli` (the published package no longer needs it). **Still off by default**: it sends only when `.uds/config.json` has `telemetryUpload: true` and a non-empty `telemetryApiKey`. What is sent, where, and how to turn it off: [docs/TELEMETRY-UPLOAD.md](docs/TELEMETRY-UPLOAD.md). **Checked:** `cli/tests/e2e/telemetry-upload-through-hook.test.js` runs `uds init --with-hooks`, runs the installed hook against a local fake server and reads the request back (path, key header, six fields, exit code, a server that never answers, a 401, a server that is not listening). **Not done:** only the `logging` hook sends; the other shipped hooks do not. `.standards/telemetry.jsonl` (what `uds report` reads) is written by the `logging` hook only, as the entry above says; the other shipped hooks still write nothing to it. How an adopter gets an API key for the AsiaOstrich server is not documented here.

## [7.0.0] - 2026-12-08

> **Stable Release**: everything in 7.0.0-beta.1 below. The package is the same as 7.0.0-beta.1 and 7.0.0-beta.2 apart from the version number. 7.0.0-beta.2 was accepted on Windows (cmd, PowerShell, Git Bash), macOS and Linux (post-publish acceptance, 0 failed), and the interactive and visual checks were confirmed by hand on Windows and macOS for beta.1. **Read this first:** `uds` now needs **Node.js 22.13 or later**; on Node 20, stay on `universal-dev-standards@6`. The largest new behaviour: a skill is now a shared body plus an overlay for the capability layer of the model you use, and `uds init` asks which layer that is (`--capability-tier`, or `-y` for standard). Also: `uds init` installs git's own `commit-msg` hook, a new `flow-audit` standard, and `uds check` compares everything with the one version `uds update` would install. **Known gap:** with `--ui-lang zh-tw`, four screens are still in English (`uds quickstart`, the `uds audit --report` prompt and body, the `[test-change]` commit warning, and the `uds skills` labels); they will be translated in 7.1 ([#344](https://github.com/AsiaOstrich/universal-dev-standards/issues/344)).

## [7.0.0-beta.2] - 2026-12-07

*Pre-release, install with `npm install -g universal-dev-standards@beta`. The package is the same as 7.0.0-beta.1 apart from its version number: beta.1 was accepted on Windows, macOS and Linux, and this preview exists only because a repository check changed after it (below), and a stable release must be a preview that was accepted. Everything in 7.0.0-beta.1, including the Node.js 22.13 requirement, still applies.*

### Fixed

- The standards orphan matrix (`cli/scripts/check-standards-orphan-matrix.mjs --json`, repository tooling, not in the npm package) cut its JSON at 65,536 bytes when read through a pipe, because it called `process.exit()` before stdout finished writing; the 7.0.0 version bump made the output just long enough to hit it, and the end-to-end test that parses it failed. It now sets `process.exitCode` instead.

## [7.0.0-beta.1] - 2026-12-06

*Pre-release, install with `npm install -g universal-dev-standards@beta`. A major version because of one breaking change: **`uds` now needs Node.js 22.13 or later** (read the first entry under Changed — BREAKING before you upgrade; on Node 20, stay on `universal-dev-standards@6`). The largest new behaviour: a skill is now a shared body plus an overlay for the capability layer of the model you use, and `uds init` asks which layer that is (`--capability-tier`, or `-y` for standard). Also: `uds init` installs git's own `commit-msg` hook, a new `flow-audit` standard, and `uds check` compares everything with the one version `uds update` would install.*

### Changed — BREAKING

- **The minimum Node.js is now 22.13 (it was 20): `cli/package.json` `engines.node` is `>=22.13.0`, and `ora` (the terminal spinner) moves from 9 to 10, which itself needs Node 22 (dev-platform #141, decision 760甲).** 22.13 is the lowest Node 22 that every dependency accepts: commander 15 needs 22.12 and `@inquirer/prompts` 8 needs 22.13, so a lower floor would declare a range `uds` cannot run on. Node 20 reached end of support on 2026-04-30, and UDS supports a runtime only while its maker does. **What you must do: upgrade Node to 22.13 or later (22 or 24) before you install or update `uds`** (`node --version` shows what you have). On Node 20 or older, `npm install -g universal-dev-standards` prints an `EBADENGINE` warning, and refuses to install when `engine-strict` is set. If you cannot upgrade yet, stay on the 6.x line (`npm install -g universal-dev-standards@6`). Nothing that `uds` writes into your project changes, and no `uds` command or option changes with this entry; only the Node that runs `uds` does. The CI of this repository follows: the `Test` job runs on Node 22 and 24 (Windows on 22), every other job on 22, and the clean-room install test on `node:22-alpine`. The README badge, the getting-started guide, the Windows guide, `CLAUDE.md` and the `init` skill (all three languages) state Node 22.13 as the minimum. `uds` has no check of its own for the Node version that runs it; npm's `engines` field is the only gate, so this entry adds none.

### Added

- **New standard `flow-audit` 1.0.0: audit a process for dead steps and blocked hold points, with seven questions in two layers (dev-platform #222, decision 531甲).** An audit that asks only "does every step have a starter?" finds every step started and reports the process complete, while a list in it keeps filling: in the originating project a watch list held 29 items, 6 of them past its 21-day limit and the oldest 26 days old, the day after its process was reported complete. The standard splits the questions into layer 1, structure, answerable from the process description (Q1 starter, start condition and start mode of every step; Q2 exit step of every hold point; Q3 time limit and expiry handler; Q4 escape hatch), and layer 2, flow, answerable only by counting (Q5 items in and out per period, every item that left has a destination; Q6 age of the oldest item, with "query failed" never printed as 0; Q7 maximum per hold point and what happens when it is full). Q1 finds a dead step; Q2–Q7 find a blocked hold point. Each borrowed idea is cited with what was and was not read in the original: workflow-net soundness (van der Aalst et al. 2011, Definition 5.1; the 1997/1998 originals not read), BPMN 2.0.2 timer and escalation boundary events (Table 10.90), Little's Law (Little 2011; the 1961 paper not read), the Kanban Guide v2025.5 and the Official Kanban Guide (Anderson 2010 not read). Q4 has no external source and says so. The requirements on questions not checked by machine in the trial (Q4, Q5 per-period counts, Q7) are warnings. The standard states that it was calibrated on one process for two weeks and which questions were checked by machine there (Q1, Q2, Q3, Q6; not Q4, Q7; Q5 partly). It is in the `core` category, so `uds init` does not install it; add it with `uds update --apply --add-standard flow-audit`. A project that does not add it gets no new file; `uds update --plan` counts it among the standards that can be added by id (one more in the `core` count). The `retrospective` skill, which `uds init` installs, now names it in Phase 5 (TRACK): when the retrospective is about a process where items wait, ask its seven questions. This changes the skill text an adopter gets on the next `uds update`; it adds no file and does not install the standard. It is also the path by which the standards orphan matrix reaches `flow-audit`, so it needs no allowlist entry.
- **`testing-standards` 3.4.0: a table of candidate test tools by platform, with a row for mobile (dev-platform #387, decision 798甲).** A reader asking "which tool tests a mobile app?" found nothing: Appium and Maestro appeared nowhere in UDS, and the tools for the other platforms were scattered across the web, performance, contract, security and integration documents. The new section "Candidate Test Tools by Platform" has eight rows (web, mobile, API, performance, contract, and static analysis, dynamic analysis and dependency scanning for security). Each row lists at least two candidates, one sentence on when to pick which, and the UDS standard to follow. The mobile row lists Appium and Maestro, names XCUITest and Espresso as single-platform alternatives, and says plainly that UDS has no mobile-specific standard yet instead of linking to one. The table lists candidates, not defaults: it does not rank tools within a row and does not name a recommended one. A project that adopts a tool is asked to record which tool covers which platform in its test documentation, so a platform with no chosen tool is visible. The AI yaml (`testing.ai.yaml` 2.3.0) carries the same list under `candidate_tools`; zh-TW and zh-CN are updated. No command or option changed.
- **Maintainer tooling: `npm run eval:ablation` runs a skill with it, without it, and with only its description's trigger wording removed, and reports whether carrying the skill beat the noise (dev-platform DEC-150 L1, D1).** `eval:trigger` (DEC-132) measures whether a model picks a skill; nothing measured whether the skill, once carried, makes the agent do better than not carrying it. About 56 skills ship and none had been compared with its own absence. The script takes a question set (each task has its own verification command and the answer is not in the agent's workspace), a skill name, a list of models and a repeat count (default 3), and runs every task under three arms for every model: `without-skill`, `with-skill`, and `stripped-description` (the skill body kept, the `Use when:` and `Keywords:` lines of its description removed; the same definition as the control arm of `eval:trigger`, reusing `stripTriggerLines`). The verification command runs after the agent has finished, and its files are written only then, in a directory the agent is never told about. One JSONL row is written per run (skill, model, arm, task, repeat, passed, status, tokens, seconds). The report is per skill and model, never one total score: for each arm the absolute pass rate, the average tokens and seconds and a noise band (the largest gap between the pass rates of the repeats of that arm); then a verdict for `with-skill` against `without-skill`. A gain inside the noise band is never reported as effective: it is "about the same / observe", or "shrink" when `with-skill` also used more tokens; a gain above the band is "effective (pending held-out tasks)"; a worse result is "delete candidate"; with one repeat there is no band and the verdict is "cannot judge". A run that times out counts as not passed; a run whose executor or verifier broke is undeterminable and is in no denominator. **Cost safety:** the default is a dry run that prints tasks x 3 arms x models x repeats and the token estimate you give it (`--est-tokens-per-run`; no number is built in); `--run` needs `--executor` and `--max-runs`, and when the runs (or the estimate against `--max-tokens`) are above the cap nothing runs and the exit code is 2. **Who sees a difference:** nobody who installs UDS; `cli/scripts/` is not in the npm package. **Not done:** the layer that really runs an agent is replaceable (`--executor <module.mjs>` exporting `createExecutor()`), and the built-in `claude-code` executor is a skeleton that stops with "not provided yet" (尚未提供); no real agent or model has been called, so no skill has been measured; resuming an interrupted run, held-out tasks and the adopter command `uds skill-eval` (DEC-150 D2) are not provided; the noise band (max minus min of the repeats) and "more expensive" (more average tokens) are an initial judgment, not calibrated. **How to check:** `cd cli && npm run eval:ablation -- --help`, and `npx vitest run tests/unit/scripts/skill-ablation-eval.test.js`; the tests use a stub executor, never a model. A question set is `{"tasks":[{"id":"t1","prompt":"...","workspace_files":{"input.txt":"..."},"verifier_files":{"check.mjs":"..."},"verify":["node","{verifier_dir}/check.mjs","{workdir}"]}]}`, and a dry run is `npm run eval:ablation -- --tasks set.json --skill code-review --models <model-a>,<model-b>`.
- **`uds security check-findings` checks the report of the `/security` skill, and the skill now has a verify stage in which only a confirmed finding carries a severity (dev-platform XSPEC-432 R2, DEC-104).** The `/security` skill (1.1.0) used to list what it found and rank it, so a finding nobody had tried to refute carried a severity like any other. It now sends every candidate finding to a verifier that did not find it (a fresh agent or a person, told to try to refute it, given the claim and the code but not the finder's reasoning) and records one of three statuses: `confirmed`, `unverified` or `refuted`. Only a confirmed finding may carry a severity and be ranked; a refuted one is kept with its reason so the next review does not raise it again; with no separate verifier available a finding stays `unverified`, the skill never confirms its own finding. A review ends `all_verified`, or `incomplete` with the reason written down. The report is JSON, and `uds security check-findings <file>` (or `-` for standard input) is the deterministic check of its field contract: SF-002 refuses a severity on anything but a confirmed finding, and the check also refuses a confirmed finding with no or an invented severity, a verifier with the same name as the finder, a refuted finding with no reason or with a remediation, an unknown status or field, and a completion that is neither `all_verified` nor `incomplete` with a reason. Exit 0 the report keeps the contract, 1 it does not (each violation names its finding), 2 the check could not decide (the file is missing or is not JSON; 2 is not a pass). **It judges the shape of the report, not whether a finding is true, and it cannot tell whether the verifier really started without the finder's reasoning** (SF-004 compares the two names the report gives); the command says so on every run. The skill's `allowed-tools` gains `Bash(uds security check-findings:*)` and no other command; `/security` (`skills/commands/security.md`) and the zh-TW and zh-CN skill and command texts follow. **How to check:** write a report whose `unverified` finding carries `"severity": "medium"` and run `uds security check-findings report.json`: it exits 1 and prints `SF-002 F-2`; remove that severity and it exits 0 and lists only the confirmed findings under RANKED.

- **`uds init --with-hooks` and `uds update --with-hooks` tell you that a hook in `.claude/settings.json` can be overridden by a mod you install, and point to managed settings (dev-platform DEC-129).** The enforcement hooks are written into the project's `.claude/settings.json`, and the install line said only "Enforcement hooks installed". A mod that a user installs in Claude Code can allow a tool call that such a hook blocked; a `PreToolUse` hook in Claude Code's managed settings runs before every mod, and its block is final. So the hooks stop a cooperating user or agent, and they are not an enforcement boundary. Both commands now print that, right after the install line: what the hooks are for, that a user-installed mod can allow a call they blocked, that the block that holds is a hook in managed settings (consider `allowManagedModsOnly` as well, which Claude Code reads only from managed settings), and where the details are (`docs/CLI-INIT-OPTIONS.md`, section "Hook Trust Boundary", also in Traditional and Simplified Chinese). `uds update --with-hooks` prints it when it installs the Claude Code hook, and not when the hook was already there. Nothing is written to managed settings and nothing else changes: the hook, its settings entry and the exit code are as before. The text says what Claude Code documents about hook order and mods; it does not say an agent can install a mod by itself, and it does not suggest `--safe-mode` (that switches the project's own hooks off too). **How to check:** in a project with a `.claude/` folder, run `uds init --yes --with-hooks`: under "Enforcement hooks installed" a yellow notice says the hooks are not an enforcement boundary and names managed settings and `allowManagedModsOnly`; without `--with-hooks` it is not printed. In an initialised project without hooks, `uds update --with-hooks` prints it once; run it again and it does not.
- **`uds init` installs git's own `commit-msg` hook, so a malformed commit message is refused whichever AI tool made the commit (dev-platform #225, decision 659甲).** Until now only Claude Code behind `--with-hooks` refused one; the other ten tools' projects had no commit-time check of the message at all. The hook judges the first line with the same rule the Claude Code hook uses (`<type>(<scope>): <subject>`, the type taken from the installed commit-message option files; it does not apply the 72-character subject limit, so a bilingual one-line subject passes) and lets the subjects git writes itself (`Merge ...`, `Revert "..."`, `fixup! ...`) through. It steps aside: a `commit-msg` hook that is not UDS's, a `core.hooksPath` that is not the `.husky` `uds init` wires for a Node project, and a UDS hook you edited are left as they are, with one line saying how to add `universal-dev-standards check --commit-msg "$1"` by hand. `uds init --no-git-hooks` does not install it and records the choice in `.standards/manifest.json` (`gitHooks.commitMsg: "off"`); `uds update` does **not** install it on its own, so an update never starts refusing a project's commits: for a project with no hook (one set up before this release, or a fresh clone, since git hooks are per-clone) and no recorded choice, `uds update` prints one line saying what the hook does, that `uds update --git-hooks` turns it on and that `uds update --no-git-hooks` records that the project does not want it (and ends the line). `uds update --no-git-hooks` also removes a hook UDS installed and nobody edited; a UDS hook that is already there is still kept up to date. `uds check` reports the hook as active, off, someone else's, or not installed (with the same way to turn it on; none of them changes the exit code); `uds uninstall` removes the one UDS wrote. **How to check:** in a git project, run `uds init --yes`, then `git commit -m "fixed stuff"` is refused with `Invalid commit message format` and `git commit -m "feat(auth): add token refresh"` goes through; with `uds init --yes --no-git-hooks` both go through.
- **`uds open-work triage` sorts open work into workable, decide and blocked, and a due date no longer blocks it (dev-platform XSPEC-528).** A reader who asked "is there work to do?" got a count of items whose start condition was met, and answered "three items are left" while a dozen could have been started: the check had read a due date as a start condition and a free-text wait as an unmet one. The new subcommand reads a carrier's `owner`, `due`, `status`, `waiting for` and `release` fields and puts every open item in exactly one kind: **workable** (its turn, nothing unmet), **decide** (it waits for a person's ruling) or **blocked** (it waits for another agent, CI, an outside party, a fixed date or a dependency that is not met). The first line prints the three counts, and they add up to the visible open items; rows it could not place are counted apart (OWT-006) and make the exit code 2. A due date only orders the list and marks OVERDUE. A release condition it cannot read (free text, a project this machine cannot see) is listed under CANNOT-JUDGE and stays in workable: better listed twice than hidden. A dependency is read as an item number, an identifier another item carries, a version tag, a fixed date, or `<project>:<object>`; `--root NAME=DIR` and `open_work.projects` say where another project lives, and nothing leaves the machine. The owner words and the pending-ruling words are an initial judgment in English and Chinese, uncalibrated and of unknown coverage (OWT-011, OWT-016). The `open-work` skill (1.1.0) describes the three kinds; `uds open-work waiting` and `next-action` print exactly what they printed before.
- **Spec review now runs in an isolated reviewer context, and a review that cannot be isolated says so instead of passing (DEC-138 L1, L2).** The Review phase of an SDD spec used to be the drafter re-reading its own spec with the whole drafting conversation in its head, so it could not see what the spec never wrote down. The `review` step of `flows/sdd.flow.yaml` now carries an `isolation` block: the reviewer runs in a context that is not the drafting context, receives only the spec and the files it cites (not the drafting conversation, not the project instruction files), and starts by restating in its own words what the spec proposes. A review run in the drafting context, or in an environment that cannot isolate a reviewer, is reported as `degraded`, and a reviewer that did not run as `not_executed` (which is not zero findings); neither is ever a pass, and the human gate after the review says so. The `spec-driven-dev` skill (`/sdd`) gains a "Spec Review Loop" section: the loop stops only after two consecutive clean rounds or after five rounds, a round is clean when no blocking or major finding is left unresolved, an author may reject a finding only by citing evidence the reviewer can read ("I did it on purpose" is not evidence, and the finding then stays open for a human), a comprehension gap may not be rejected, and a new finding that sits exactly where the last fix was made, and disappears if the fix is reverted, stops the loop and asks a human. The section includes an example of a degraded report. The rule is the one `brainstorm-assistant` already applies to its panel (BQS D4), now applied to spec review. No CLI command and no option changes. **How to check:** run `uds init -y --skills-location project --mode skills --format ai` in a git project and open `.claude/skills/spec-driven-dev/SKILL.md`: it has a "Spec Review Loop" section; `flows/sdd.flow.yaml` in this repository has the `isolation` block under the `review` phase.
- **Maintainer tooling: `npm run eval:trigger` measures, for each skill, how often a model picks the skill from its description when it should and when it should not, and `npm run check:trigger-echo` flags a description edit that copies wording from its own test questions (dev-platform DEC-132 L1 and L2, XSPEC-378 R3).** Nobody could answer "after the trigger wording was added back to 28 skills, does a model call them more often?", because nothing measured it. `eval:trigger` (in `cli/`) reads labelled questions (one `cli/tests/fixtures/trigger-eval/<skill>.json` per skill) and asks a headless `claude --print` once per question which skills apply, given only the names and descriptions. The report gives each skill a **recall** (should-trigger questions that were picked) and a **false-trigger rate** (should-not-trigger questions that were picked) and never merges them into one pass count. A call that fails, times out or answers something unreadable is listed as **undeterminable** and enters no denominator; a skill with no question on one side prints "cannot judge", not 100%. A **control arm** removes the `Use when:` and `Keywords:` lines of a sample of skills (10 by default) and asks their should-trigger questions again; a skill whose recall does not drop is marked "no discrimination", meaning the gauge could not tell that the wording mattered. The report also records the model, the fixtures' digest, the commit the descriptions came from, the summed `total_cost_usd`, and the line "this measures selectability, not skill effectiveness". `check:trigger-echo --base <git-ref>` (no model, no cost) compares each changed description with the base and flags a should-trigger question whose word n-gram overlap with the description rose in this change (an edit written for the exam); it only warns unless `--strict`, and it also reports fixture schema errors (a drifted field name, an unknown `acceptable` skill, a duplicate id). **Cost safety:** the default is a dry run that prints the number of calls and starts no model; a real run needs `--run`, an explicit `--model` (there is no default model) and `--max-budget-usd`, and stops asking once the summed cost reaches the cap. **Who sees a difference:** nobody who installs UDS; `cli/scripts/` is not in the npm package. **Not done:** the starter question sets (8 per skill) are not written, so `npm run eval:trigger` stops with "no questions found" today; no real model call has been made, so the shape of `claude --output-format json` output is read from `claude --help` only (an unreadable answer shows as undeterminable); the n-gram size (4) and the flag threshold (0.3) of the echo check are an initial judgment, not calibrated. **How to check:** `cd cli && npm run eval:trigger` (dry run), `npx vitest run tests/unit/scripts/skill-trigger-eval.test.js tests/unit/scripts/check-trigger-eval-echo.test.js`; the tests use a fake `claude`, never the real one.
- **`refactoring-standards` 2.3.0: a refactor change leaves test files and test data unmodified, and a diff that touches them is flagged for human review (dev-platform DEC-155).** The standard said "all tests pass (same as before)" and nothing about the tests themselves, so a refactor that weakened, skipped or deleted a test in the same diff still showed a green run, and a reviewer rarely re-reads every changed test. A new "Test Files and Test Data Stay Unchanged" section and three rules: `refactor-leaves-tests-unchanged` (a change whose type is `refactor` leaves test files and test data unmodified; other change types are not affected), `flag-test-diff-for-human-review` (a diff that touches them is flagged for human review, not blocked automatically), and `exception-needs-written-reason` (each touched file is listed with its reason, one line per file; the example is a test call that follows a renamed signature with no assertion changed). Work on the tests themselves, including coverage work and characterization tests made before the refactor, goes in a separate change of its own type. The project declares its own test-file and test-data patterns; the standard gives common examples only and names no tool or model. It makes a test change visible; it does not prove the tests are good, and a test runner or its configuration is outside it. Updated in `core/`, `ai/standards/` (2.3.0), the repository's own `.standards/` copy and the zh-TW and zh-CN translations. **How to check:** `core/refactoring-standards.md` is version 2.3.0 and has a "Test Files and Test Data Stay Unchanged" section; `cli/tests/standards/refactoring-tests-unchanged.test.js` reads every layer.
- **`security-standards` 1.2.0: three reachability passes for code that should not be reachable at all, and a gate added for a finding must leave the project's tests and a black-box baseline unchanged (dev-platform DEC-143).** The standard said "remove defaults, disable unused features" and gave no way to find which code nothing uses or which settings quietly switch a protection off. A new "Reducing Reachable Code" section asks one question per pass: which code is reachable in the default configuration although no default feature needs it; which complex code runs before the caller is authenticated; which settings, each reasonable alone, switch a protection off when set together. A finding counts as handled only when it carries evidence of reachability that someone else can reproduce (the standard names no tool), is handled by adding a gate before deleting anything, and the project's own tests and a black-box baseline give the same results after the gate as before (a different result means the gate is not done); a gate that changes behavior outside the default configuration is decided by a person. A neutral example is included. Not borrowed: the figures of the source article, scanning projects other than your own, and how an agent is run for each pass. The `/security` skill (1.2.0) points to the new section in its Scan stage instead of restating it. Updated in `core/`, `ai/standards/` (2.1.0), the repository's own `.standards/` copy and the zh-TW and zh-CN translations (and the skill's translations). **How to check:** `core/security-standards.md` is version 1.2.0 and has a "Reducing Reachable Code" section; `cli/tests/unit/core/security-standards-attack-surface.test.js` reads every layer.
- **`ai-instruction-standards` 1.3.0: a skill is judged by what it found and what happened to the findings, not by how often it was invoked (dev-platform DEC-114).** A count of invocations cannot tell a skill that catches real problems from one that runs on every change and finds nothing, or finds things nobody acts on, so nothing answered "which skills should be retired". A new "Judging a Skill by Its Effect" section and three rules: `judge-skill-by-effect-not-invocation` (invocation count alone is never evidence that a skill works; for a skill that produces findings, measure findings per run, findings acted on, and changes merged with an open finding), `attribute-each-finding-to-its-skill` (every finding records the skill that produced it), and `retire-skills-by-effect-through-pruning` (recommended: a skill with no findings, or whose findings are ignored, over a long period is a retirement candidate; the period is the adopting project's decision, and the candidate goes through the pruning process of 1.2.0, which measures before and after). The standard fixes no number. Not in this change: deriving project rules from review history, and the effect fields of a skill-invocation event. Updated in `core/`, `ai/standards/` (2.3.0), the repository's own `.standards/` copy and the zh-TW and zh-CN translations; the test of 1.2.0 now expects the new version. **How to check:** `core/ai-instruction-standards.md` is version 1.3.0 and has a "Judging a Skill by Its Effect" section; `cli/tests/standards/skill-effect-metrics.test.js` reads every layer.
- **`behavior-snapshot` 1.3.0 (core history 1.2.0): a snapshot can record which version of the source it was recorded from, and a comparison fails when that source has changed (dev-platform DEC-154).** A snapshot records what the old system did at one moment, and nothing told a reader that the old system had changed since, so a stale snapshot still produced a comparison result. A new "Source Fingerprint" section adds an optional `recorded_from` field (`source`, and a `fingerprint` of it taken when the snapshot was recorded) and three rules: a snapshot that has the field carries the fingerprint (`snapshot-carries-source-fingerprint`); the fingerprint of the source now is compared with the recorded one, and a difference makes the snapshot stale, fails the comparison like any other mismatch and requires re-recording from the current source (`stale-snapshot-fails-comparison`); a snapshot without the field stays valid, is shown as "not bound to a source" and is not counted as verified (`unbound-snapshot-is-not-verified`). The required fields of a snapshot do not change. Not in this change: any tool that computes or checks the fingerprint, and any figure from the source project. Updated in `core/`, `ai/standards/` (1.3.0), the repository's own `.standards/` copy and the zh-TW and zh-CN translations. **How to check:** `core/behavior-snapshot.md` has a "Source Fingerprint" section; `cli/tests/standards/behavior-snapshot-source-fingerprint.test.js` reads every layer.

### Changed

- **`uds init` installs `release-readiness-gate` for a project with a screen or a multi-step user flow, and the gate now asks for a journey that actually ran and passed (dev-platform XSPEC-498 R7, issue #277, milestone 7.0).** **This changes the default of `uds init` (UDS 7.0):** a new `uds init` in a project with a screen now writes one more file, `.standards/release-readiness-gate.ai.yaml`, and lists it in the manifest; `uds update` on an already initialised project does not add it (use `uds update --apply --add-standard release-readiness-gate`). Three gaps: `uds init` never installed the gate, so a project with a screen shipped with no gate at all; a journey suite skipped because its environment variable was not set (`graceful-skip`) reported no failure and looked green; and an end-to-end test that only walked the automated path counted as a journey for a product with a human approval step. **Init:** a project counts as having a screen or user flow only on positive evidence, and init prints the evidence it used: a UI or HTTP framework in `package.json` `dependencies` (not `devDependencies` or `peerDependencies`, so a React component library does not count), except that a meta-framework (`@sveltejs/kit`, `nuxt`, `next`, `astro`, `@remix-run/*`) counts from `devDependencies` too, because those apps keep it there; the same rules applied to each workspace package (`workspaces`: `packages/*` or a listed folder, only their `package.json` is read); an `index.html` at the root or in `src/` that loads a script from `src/` (a library's playground page, with an inline script or a script from another folder, does not count; a bare root `index.html` is too weak a sign) or any `public/index.html`; a Python web framework (django, flask, fastapi, streamlit, gradio) as a package name in `requirements.txt` or in `pyproject.toml` `[project].dependencies` (also `[tool.poetry.dependencies]`; not `optional-dependencies`, and not a description or comment that merely mentions the word); a PHP web framework in `composer.json` `require`; a `.csproj` up to two folders down using `Microsoft.NET.Sdk.Web` or `Microsoft.NET.Sdk.BlazorWebAssembly`; or a Flutter `pubspec.yaml`. **Not detected yet:** Ruby on Rails, Java and Kotlin Spring, Go and Rust web servers, Elixir Phoenix, and mobile apps other than Flutter and React Native; such a project gets "not installed" and the command below. A pure library, and a folder with nothing to decide from, do not get the gate; the default for "cannot tell" is *not installed*, because a hard-blocking release gate on a project that cannot satisfy it is the worse mistake, and a missed project adds it with one command, which init prints: `uds update --apply --add-standard release-readiness-gate`. **Standard:** `release-readiness-gate` 1.1.0 adds "Critical Journey Evidence": a critical journey needs one executed and passed record; a skipped journey counts as not passed, is named in the sign-off, and is never rated `WARN` or `N/A`; a product with a human gate must send the journey through the same screen or API the human uses (an automated script may drive it); the sign-off template gains a "Critical User Journeys" table whose status is exactly `PASS`, `FAIL`, `SKIPPED` or `N/A`. `user-journey-testing` adds one line: a skipped critical journey must not be released. zh-TW and zh-CN updated (`user-journey-testing` has no zh-CN translation yet). **The check:** `scripts/check-release-readiness-signoff.ts` (`npm run check:release-signoff`, in this repository, not installed by `uds init`) now reads that table and fails, naming each journey that is not `PASS`, a `PASS` with no "Executed at", with evidence that is not a link or file path (a word such as "ok" is refused) or with no screen/API entry, and a sign-off with no such section; `--dir <path>` points it at another sign-off folder. This is a new rule: a sign-off written from the older template has no such table, so the latest sign-off of this repository (6.1.1) now fails the check, and `scripts/pre-release-check.sh` says so in its advisory warning. **What is not enforced by code:** the check reads the sign-off a person wrote; it does not run the journey tests and cannot see whether a journey crossed the human gate (that stays a review item), and `scripts/pre-release-check.sh` still treats the sign-off as advisory. **How to check:** `uds init --yes` in a folder whose `package.json` has `"dependencies": {"react": "^19.0.0"}` installs the gate and prints `installing release-readiness-gate`; with `react` only under `devDependencies` it prints `release-readiness-gate is not installed`. In a sign-off whose journeys are `SKIPPED`, `npm run check:release-signoff -- --dir <folder>` exits 1 and names them.
- **A skill is now a shared body plus an optional overlay for each capability layer (fast, standard, capable), and `uds init` and `uds update` install the layer that matches the model you use (dev-platform XSPEC-500 R1, R3 and the storage half of R4, issue #278, milestone 7.0).** **This changes the skill format and the default of `uds init` (UDS 7.0):** an interactive `uds init` that installs skills into folders now asks one more question, which capability layer matches your model; `uds init -y` uses `standard` and prints one line saying so. A skill with no overlay installs byte for byte as before, and no skill ships an overlay yet, so today the answer changes no skill text; what changes is the format and the place the answer is kept. **Why:** a skill written as numbered steps for a model that follows instructions literally is clutter to a model with a high ceiling, and the reverse leaves a literal model guessing; one text cannot serve both, and the layer cannot be read from a model name (a new small model can beat last year's large one, a local model has no vendor name). **Format:** `skills/<skill>/tiers/fast.md`, `standard.md`, `capable.md`, each optional (absent = empty), appended to `SKILL.md` as `<!-- uds:capability-layer fast -->` and the text; the key is the layer, never a model. **Choosing the layer:** `--capability-tier fast|standard|capable`, then `capability_tier:` in `.uds/install.yaml`, then a calibration label (`.uds/model-calibration.yaml`: `tier`, `model`, `calibrated_at`; a label older than 90 days is still used and flagged), then the question or `standard`. The model named in `~/.claude/settings.json` (`model`) and `~/.gemini/settings.json` (`model.name`) is read, and only those two keys: it is shown as context and compared with a label's model, and never picks a layer. **Changing the layer:** `uds update --plan --capability-tier capable` lists `Capability layer: fast → capable` and the skills it rewrites and writes nothing; `uds update --apply` asks, rewrites, and records `skills.capabilityTier` in `.standards/manifest.json` (a project that never chose has no such key); a plain `uds update` only says a change is waiting. **Your own overlay:** `.uds/skill-overlays/<skill folder>.md` (`~/.uds/` for user-level installs) is added last, and `uds update` never writes, replaces or deletes it; its front matter reserves the evidence fields (`section`, `tier`, `model`, `before`, `after`, `measured_at`) for the measured rewrite to come. **Not in this release:** the calibration question set (R2), the command that rewrites a skill for your model (R4), the guard against a worse rewrite (R5), R6 to R8 and the VibeOps side; a skill from the Claude Code plugin marketplace gets the body only. `UDS_SKILLS_SOURCE_DIR` points the CLI at another skills tree (for tests and maintainers). See [docs/SKILL-CAPABILITY-LAYERS.md](docs/SKILL-CAPABILITY-LAYERS.md). **How to check:** in a folder with Claude Code detected, `uds init -y --capability-tier fast`, then `uds update --plan --capability-tier capable` prints the `Capability layer: fast → capable` line and writes nothing.
- **`options/testing/e2e-testing.md` no longer marks Playwright as recommended (dev-platform #387, decision 802乙).** The new candidate-tools table says it lists candidates, not defaults, and does not rank the tools inside one row, while the E2E option document right next to it headed its first example "Playwright (Recommended)". A reader got two answers to the same question. The heading is now "Playwright", and in `ai/options/testing/e2e-testing.ai.yaml` (1.0.1) the `recommended: true` flag on Playwright is removed, so the AI-optimized layer no longer ranks it either. zh-TW and zh-CN are updated, the zh-TW and zh-CN AI yaml copies lose "（推薦）" / "（推荐）", and a test (`cli/tests/standards/testing-tools-by-platform.test.js`) fails if any of the four copies marks Playwright as recommended again. The Playwright example code stays: an example is not a recommendation. No command or option changed.
- **`verification-evidence` 1.4.0: a claim that influences a decision is judged by someone other than its author (dev-platform XSPEC-432 R1, DEC-104, DEC-106, DEC-107).** The standard asked for evidence (the Iron Law) and for evidence that holds up (Evidence Validity); it did not ask who decides that the evidence supports the claim, so an agent could write a claim, read its own evidence and call it enough. Eight rules, VE-013 to VE-020, in a new "Non-Author Adjudication" section: a deterministic tool judges first, otherwise a fresh agent with none of the author's context that is told to try to refute the claim, and the author's own re-check is not adjudication (VE-013); the outcome is confirmed, refuted or undecidable, and undecidable is never recorded as false, absent or passed, a failing query tool always being undecidable (VE-014); "all confirmed" is not a pass when every claim is trivia (VE-015); a refuted claim is kept as known false with the fingerprint of what was checked, and a confirmed claim is re-verified once that fingerprint changes (VE-016); the evidence record gains `subject_fingerprint` and `rerun_method`, required only for a claim adjudicated under VE-013, so no existing record becomes invalid (VE-017); an author may add assertions and scenarios but may not delete, loosen or skip their own judge without a person deciding (VE-018); a verification mechanism is shown to catch an injected known fault before its pass is cited, and a fault that did not land is undecidable (VE-019); "stable" or "reliable" needs k repeated runs, all successful, with k written down, one success or an average rate is not enough (VE-020). The standard fixes principles only: which tool, agent or model judges, and the numbers behind "substantive" and k, are the adopting project's. Updated in `core/`, `ai/standards/`, the repository's own `.standards/` copy and the zh-TW and zh-CN translations. **How to check:** `core/verification-evidence.md` is version 1.4.0 and its Rules table lists VE-013 to VE-020; `cli/tests/standards/verification-evidence-non-author.test.js` reads every layer.
- **`test-governance` 1.3.0: when a generator can see the tests, a held-out set it cannot see decides the result, not the visible tests (dev-platform DEC-109, DEC-111).** The standard governed test policy, completion criteria and environments; it did not say what a green result on tests the code's author had seen is worth. A generator, an AI or a person, that can read the tests can handle exactly the input shapes they show and fail on a neighbouring one, so passing every visible test does not establish that the work is correct. Seven rules. `held-out-tests-required`: keep a second set the generator cannot see, maintained by someone other than the generator, and judge the work by that result; a test whose body the generator has been shown, even as failure output, stops being held-out. `held-out-split-by-behavior-family`: split by behavior family (the same property through another delimiter, encoding, nesting, boundary or attack construction), not by randomly removing assertions from the visible set, because what stays held-out would then have the same shape as what is visible. `overfit-rate-reported`: report (every visible test passed and a held-out test failed) / (every visible test passed) with both counts, and treat a rate that stays at zero as a reason to check the split, not as proof that nothing is overfitted. `functional-security-joint-contract`: re-check both halves after each change, treat "functional passes, security fails" as its own failure state and report the four cells with counts; with no security test, say "security not verified by tests". `diversify-before-more-rounds` and `visibility-decided-by-held-out` (both recommended): add mutation, metamorphic, boundary or fuzz diversity before adding fix rounds, and decide whether and how many tests the generator sees by comparing held-out results, not by default. The same version adds `per-layer-adequacy-reported`: report adequacy per risk layer, a layer with zero cases is "not covered" and never passed or 100%, and the aggregate must not rise because tests were deleted. The standard fixes principles only: the number of held-out tests, the families, who maintains them and what overfit rate is acceptable are the adopting project's, and no figure from published studies is a threshold. Updated in `core/`, `ai/standards/`, the repository's own `.standards/` copy and the zh-TW and zh-CN translations. **How to check:** `core/test-governance.md` is version 1.3.0 and has a "Generator-Visible Tests" section; `cli/tests/standards/test-governance-generator-visible-tests.test.js` reads every layer.
- **`ai-instruction-standards` 1.2.0: what to delete from an AI instruction file, and measure the compliance before and after you delete (dev-platform DEC-112).** The standard said how to lay out and translate an instruction file and nothing about taking anything out, so a file only grew, and nothing measured whether a rule was followed or whether removing one lost anything. Seven rules. `prune-conflicting-repeated-overrestrictive`: delete rules that conflict, rules stated twice, over-restrictions written for an earlier worst case, and absolute wording on a rule that depends on the situation. `prefer-judgment-guidance` and `examples-only-when-they-are-the-spec` (both recommended): state the goal and the reason instead of a list of prohibitions, and use an example only when the example is the specification, because a reader tends to stay inside the range its examples cover. `measure-before-and-after-pruning`: run the same compliance check before and after every deletion or addition, compare per criterion (a criterion that passed before and fails after is a loss even if another began passing), and do not call a deletion harmless unless it was measured. `judge-compliance-by-final-state`: decide from what exists after the run, with positive and negative criteria (a set with no negative criterion is incomplete), not counting the agent's own report, and one failed criterion fails the check, reported by name. `cover-the-four-missed-rule-failures`: each of a request overriding a standing rule, a check whose result was ignored, a check skipped and assumed to pass, and a report claiming compliance that did not happen has a criterion that would catch it. `deliberate-rules-need-owner-decision` (recommended): a rule a person set on purpose is not deleted on the pruning criteria alone; the owner sees the measured result and decides. The standard fixes principles only: the number of runs, the criteria and the share that are negative belong to the adopting project, and no figure from a published evaluation is a threshold. Not in this change: the behavior layer for `prompt-regression`, which still detects only that a prompt changed. Updated in `core/`, `ai/standards/` (2.2.0), the repository's own `.standards/` copy and the zh-TW and zh-CN translations. **How to check:** `core/ai-instruction-standards.md` is version 1.2.0 and has a "Pruning Instructions and Measuring Compliance" section; `cli/tests/standards/ai-instruction-pruning-and-compliance.test.js` reads every layer.
- **`test-completeness-dimensions` 1.3.0 and `testing-standards` 3.3.0: the human-readable standards now say what their AI-optimized layer already said (dev-platform #353, XSPEC-392 R3 baseline).** The two AI yaml files had carried rules for months that the Markdown standards, and so the zh-TW and zh-CN translations, never received, so a person reading the Markdown saw fewer rules than an agent reading the yaml. `test-completeness-dimensions` (1.1.0 to 1.3.0) adds dimension 9 Flow Completeness, dimension 10 Branch Coverage and dimension 11 Environment Verifiability (an acceptance criterion with an external service dependency is tagged with the environment layer, local, UAT or PRD, that can verify it, a PRD-only criterion has a smoke test plan, and its evidence carries an `environment_layer` field), the Workflow and External-Dependent Workflow feature types, four flow anti-patterns and the three matching checklist sections. `testing-standards` (3.2.0 to 3.3.0) adds Migration Testing (a schema parity check in three steps, run as a blocking gate on any pull request that touches entity definitions or migration scripts) and the Test Runner Configuration Check, the ten-step order in which a project's test runner is detected across `uds.project.yaml`, Makefile, justfile, Node, Python, Go, JVM, Rust and Ruby. `flow-based-testing` 1.3.2 stops saying that `test-completeness-dimensions` has only eight dimensions. Nothing was invented: every item was already in the yaml, and the yaml content did not change; only its `meta.updated` stamp moved to the date of the core change, which empties the shipped-stamp consistency baseline. No command or option changed.

### Fixed

- **`uds check` compares the standards and the Skills/Commands with one target, the version `uds update` would install, and reports a newer CLI on npm on its own line (UDS #299).** The standards were compared with npm `latest` and the Skills with the running CLI, so a beta CLI printed two different target versions in one report. A newer CLI on npm is now one line, `New CLI available: X (this CLI is Y)`, instead of being folded into "your standards are behind"; this replaces the standards half of XSPEC-342 R1. A beta CLI now also looks for a newer beta: it passed an option name the update check never read, so it only ever saw `latest`.

## [6.16.1] - 2026-11-23

> **Stable Release**: everything in 6.16.1-beta.1 and beta.2 below, with no change since beta.2. beta.2 was accepted on Windows (cmd, PowerShell, Git Bash), macOS and Linux (post-publish acceptance, 0 failed). **Read this first:** an older `uds` no longer quietly writes over a project that a newer UDS installed (`uds update`, `uds config` / `uds configure` and `uds check --restore` stop with exit code 1 and tell you which UDS installed the project; if you did want to go back, `--allow-downgrade` does it on purpose). Two more things you may notice: `uds update --apply --skills` now also replaces the old pre-commit hook that lets every commit through, and `uds check` and `uds audit` no longer report a retired standard (`open-work-tracking`) as missing; the `uds check` screens are also fully translated in Traditional and Simplified Chinese. **If several machines share one repo:** `uds` 6.16.0 and earlier still downgrade a project without warning, so upgrade the CLI on every machine first (`npm i -g universal-dev-standards@6.16.1`). If a project was already downgraded by mistake, `uds update --rollback` or a git revert of the files brings it back.

## [6.16.1-beta.2] - 2026-11-23

*Pre-release, install with `npm install -g universal-dev-standards@beta`. Four fixes since 6.16.1-beta.1 (dev-platform #302, #308, #310). The one you are most likely to notice: an older `uds` no longer quietly writes over a project a newer UDS installed. If you keep more than one UDS version on a machine (a global install and an `npx` run, or a teammate on an older one), read the third entry under Fixed first.*

### Fixed

- **`uds check` now says a retired standard is retired, and no longer counts it as missing (dev-platform #302).** A project installed before `open-work-tracking` was retired (6.15.0) still lists it in its manifest until `uds update` removes it. `uds check` told you in its AGENTS.md section that `uds update` does not remove such entries and that you should delete them by hand. That is wrong for a standard UDS installed a file for: `uds update --apply` deletes the file and drops the entry. The section now says "Retired standards still listed in the manifest (1), not counted above: open-work-tracking" and names that command. A misspelled id, which has no installed file, keeps the delete-by-hand advice. The "AI tool integration status" no longer counts a retired standard as a missing one (it showed 73/74 and "Missing: open-work-tracking"). **How to check:** in a project whose manifest still lists `open-work-tracking` and whose `.standards/` still holds `open-work-tracking.ai.yaml`, run `uds check`; the retired line names `uds update --apply` and the integration status has no "Missing:" line. Run `uds update --apply` and the entry is gone from the manifest.
- **`uds check` in Traditional and Simplified Chinese prints its body in Chinese, and the AGENTS.md line no longer says "synced" next to a warning mark (dev-platform #302).** 6.16.1-beta.1 translated the headings of `uds check`; sentences under them were still English: "All skill files intact (N files)", "All UDS blocks intact", "User customizations outside UDS blocks are preserved", "AGENTS.md standards synced (N/N)", and, from the test gates, "nothing found" and "no test files found - nothing was measured" (about 40 strings in all, translated in both languages). The AGENTS.md line was wrong as well as untranslated: its warning mark is deliberate when manifest entries were skipped, so it now reads "standards synced, with manifest entries not counted"; with nothing skipped it stays a tick and "standards synced". **How to check:** run `uds check --ui-lang zh-tw` in a project you set up with `uds init`: no line of the body is English; `--ui-lang en` is unchanged.
- **An older `uds` no longer writes over a project a newer UDS installed (dev-platform #308).** Running `uds update --apply` with a global `uds` older than the project rewrote the project's files with older ones and moved the recorded version back, so the project looked consistent and the loss was invisible. Now `uds update` (every form that writes), `uds config` / `uds configure`, and `uds check --restore`, `--restore-missing` and `--migrate` check first: when the project's `upstream.version` or `skills.version` is newer than the `uds` you run (6.16.1 is newer than 6.16.1-beta.2, which is newer than 6.16.0), they write nothing, exit 1, and say which UDS installed the project and how to upgrade (`npm i -g universal-dev-standards@<version>`, or `npx universal-dev-standards@<version> update`). `uds update --plan` still runs and warns first. `uds update --rollback` is let through with a note, because it restores the backup you chose. `--allow-downgrade` goes ahead on purpose and records the older version. `uds check` in that situation says your `uds` is the old one instead of showing "v-new -> v-old" and suggesting `--apply`; its exit code is unchanged, so the pre-commit hook warns and does not block your commit. The records of the version are also forward-only now. **How to check:** set `upstream.version` in `.standards/manifest.json` to `99.0.0`, run `uds update --apply --yes`: it exits 1, prints "installed by UDS 99.0.0", and no file changes; add `--allow-downgrade` and it goes ahead and records the version of your `uds`.
- **`uds update --apply --skills` (and `--commands`) also replaces the old pre-commit hook that lets every commit through (dev-platform #310).** The hook UDS 5.x to 6.13.1 wrote (`uds check 2>/dev/null || true`) swallows every failure, so no commit is ever stopped. `uds update --apply` replaced it, but `uds update --apply --yes --skills`, the command `uds update --plan --skills` tells you to run, replaced the skills and left the hook, and the plan did not list it. A mode (`--apply`, `--force`, `--plan`) is now never narrowed by `--skills` or `--commands`: the plan lists the swap and the apply does it. `uds update --skills` on its own is still narrowed and leaves the hook. **How to check:** in a git project whose `.git/hooks/pre-commit` is the old one, run `uds update --plan --skills` (it lists the swap) and `uds update --apply --yes --skills` (the hook now runs `universal-dev-standards check --ci`).

## [6.16.1-beta.1] - 2026-11-23

*Pre-release, install with `npm install -g universal-dev-standards@beta`. Two fixes found on a Windows adopter machine (dev-platform #302). The one you are most likely to notice: after you upgrade the CLI, `uds audit` no longer says `open-work-tracking` is "missing from .standards/". Read the first entry under Fixed if you installed UDS before 6.15.0.*

### Fixed

- **`uds audit` no longer reports a standard UDS has retired as a missing file (dev-platform #302).** `open-work-tracking` was retired in 6.15.0, but a project installed by UDS 6.14 still lists it in its manifest until `uds update` removes it. Until then, `uds audit` said it was "missing from .standards/", told you to run `uds check --restore-missing` (which has nothing to restore), and offered it as a finding to submit with `uds audit --report`. Now `uds audit` prints it as a gray note on its own line: "Standard listed in manifest is no longer shipped by UDS (retired)", followed by "Run `uds update` to remove it from the manifest". The note is not counted as a problem and is not offered in the `--report` menu. **How to check:** in a project whose `.uds/` manifest still lists `open-work-tracking`, run `uds audit`; you see the note and no "missing" line. Run `uds update` and the note is gone. Any other standard id that is neither shipped nor in the manifest of a current install is still reported as missing, as before.
- **`uds check` and `uds update` headings are translated, and the product name is "Development" again (dev-platform #302).** Four `uds check` headings (`AGENTS.md Standards Sync`, `Skills File Integrity`, `Integration UDS Block Integrity`, `Total: N standards`) had no translation and printed in English in every language; they now read in Traditional Chinese (`AGENTS.md 標準同步`, `Skills 檔案完整性`, `整合檔 UDS 區塊完整性`, `共 N 份標準`) and Simplified Chinese. The titles of `uds check` and `uds update` said "Universal Documentation Standards" (Traditional Chinese: 通用文件標準; Simplified Chinese: 通用文档标准) in all three languages; they now say "Universal Development Standards" (通用開發標準; 通用开发标准). **How to check:** in a project with UDS installed, run `uds check --ui-lang zh-tw`; the four headings are Chinese and the title says 通用開發標準. With `--ui-lang en` the title says "Universal Development Standards - Check". No option or exit code changes.

## [6.16.0] - 2026-11-23

> **Stable Release**: everything in 6.16.0-beta.2 and beta.3 below (6.16.0-beta.1 was tagged but never published; its changes are in beta.2), with no change since beta.3. beta.3 was accepted on Windows (cmd, PowerShell, Git Bash), macOS and Linux (post-publish acceptance, 0 failed). **Read this first:** `uds update` no longer installs the optional `open-work` skill into a project that did not ask for it (add it with `uds update --add-skill open-work`; a project that already has it keeps it), and `uds init -y` and `uds update` now read the language from `~/.udsrc`, so a machine with `ui.language: zh-tw` and a project that recorded no language now gets Traditional Chinese standards instead of English; see the first entries under Fixed in 6.16.0-beta.2 and beta.3. The README "Verified" column now needs all five checks per tool, so Codex goes back to "not yet verified".

## [6.16.0-beta.3] - 2026-11-22

*Pre-release, install with `npm install -g universal-dev-standards@beta`. Six fixes found while checking beta.2 on a real machine. The ones you are most likely to notice: `uds init -y` and `uds update` now read the language from `~/.udsrc` the way the screens already did, so a machine with `ui.language: zh-tw` no longer gets Chinese screens with English standards; `uds init` no longer reports another tool's skills folder as a UDS install ("vunknown"); `uds audit --report` no longer tells you to run `uds audit --report`. Read the first two entries under Fixed if you set `ui.language` in `~/.udsrc`.*

### Fixed

- **`uds init -y` now reads the language from `~/.udsrc`, so the screens and the installed standards agree (XSPEC-533 R2).** The interface language read `~/.udsrc`, but `uds init -y` did not, so a machine with `ui.language: zh-tw` showed Chinese screens and installed English standards. Both now ask one function, `resolveLanguage()` (`cli/src/i18n/resolve-language.js`): the caller's own explicit value, then the project's record, then `~/.udsrc`, then `UDS_LOCALE` and `LANG`, then `en`. `uds init -y` ends up with `--locale` > `.uds/install.yaml` > `~/.udsrc` > `UDS_LOCALE` / `LANG` > `en`; the interface keeps `--ui-lang` > the project manifest's `display_language` > `~/.udsrc` > `UDS_LOCALE` / `LANG` > `en`. A `~/.udsrc` that says `en` does not pin the language (the config manager's default is also `en` and cannot be told apart from "not set"), so the environment still decides. **What changes:** on a machine whose `~/.udsrc` names a language other than `en`, `uds init -y` in a project that recorded no language now installs that language; before, it installed what `UDS_LOCALE` or `LANG` said (usually English). Pass `--locale` to choose another. **How to check:** put `ui.language: zh-tw` in a throwaway `HOME`'s `~/.udsrc`, run `uds init -y` in an empty folder, and read `.standards/` and the manifest: they are Traditional Chinese.
- **`uds update` now follows `~/.udsrc` like `uds init -y`, without switching a project that already has a language (XSPEC-533 R2, decision 625B).** `uds update` had its own language chain that never read `~/.udsrc`, and it set the screen language to `manifest display_language || 'en'`, which undid what `bin/uds.js` had just picked. A project that recorded no language got English skills and an English screen while `uds init -y` on the same machine chose Traditional Chinese. `update`'s order now ends on `~/.udsrc` (one shared `udsrcLanguage()` in `resolve-language.js`): `--locale` > `.uds/install.yaml` > `UDS_LOCALE` > the manifest's `display_language` > an installed `.standards/<lang>.md` > a manifest that recorded `en` stays `en` > `~/.udsrc` > `en`. What the project already recorded comes first, so an update never silently switches an installed project. `LANG` is left out on purpose: the operating system's locale is a weaker signal than a file the user wrote, and following it would switch the skills of a project nobody asked to switch. `UDS_LOCALE` keeps its XSPEC-239 place above the manifest, so with both `UDS_LOCALE` and `~/.udsrc` set on a project that recorded nothing, `init -y` picks `~/.udsrc` and `update` picks `UDS_LOCALE` (a test pins this). The screen uses the manifest value first, then the interface chain. **What changes:** a project that recorded no language and has no `.standards/<lang>.md` now gets the `~/.udsrc` language from `uds update`, where it got English. A project that recorded a language, or whose manifest says `en`, is unchanged. **How to check:** with `ui.language: zh-tw` in a throwaway `HOME`'s `~/.udsrc` and a project that recorded no language, `uds update --plan --skills` prints `Locale that would be used: zh-TW`.
- **`uds init` no longer counts another tool's skills folder as a UDS install.** Without a manifest, any folder holding a `SKILL.md` made `uds init` print "User level: vunknown", so a skills folder that belongs to other tools looked like a UDS install. Now only a folder named like a skill UDS ships counts, and an unknown version is printed as a word in the interface language (`unknown`, `未知`), without the `v` in front. **How to check:** put a skill folder of your own under `~/.claude/skills/` with no UDS manifest, run `uds init`, and read the "Skills Status" lines: they say "No Skills installation detected" and print no "User level" line. A folder named like a UDS skill still counts and prints "User level: unknown". (XSPEC-533 R1)
- **`uds audit --report` no longer ends with "Submit feedback: uds audit --report".** The hint was shown at the end of the run that already was `--report`, because the code read an internal flag that nothing ever set. The `--report` flag is now passed to the terminal output explicitly. Without `--report` the hint is unchanged, and the LOW `not-installed` finding still stays out of the submission menu. **How to check:** run `uds audit` and `uds audit --report` on a project that has a finding; only the first prints the hint. (XSPEC-533 R3)
- **`specs/archive/` is created only when a spec is archived.** Every `MicroSpec` method that touches the specs folder (`create`, `list`, `split`) also made `specs/archive/`, so a project that never archived anything got an empty folder. `ensureDirectories()` now makes only the specs folder, and a new `ensureArchiveDirectory()` runs from `archive()`. **How to check:** in a clean project run create, split and list; `specs/` exists and `specs/archive/` does not; archive one spec and the folder and its index appear. (XSPEC-533 R4)
- **Beta acceptance reports are named with the label and are never overwritten.** Two acceptance runs that finished in the same second wrote the same file name (version, platform, second), so the later report replaced the earlier one. The name now ends with `--label` when one is given (`uds-beta-acceptance-<version>-<os>-<time>[-<label>].md` and `.json`), and when the name is taken a number is added (`-2`, `-3`). Files are created with the exclusive flag (`wx`), so a report is never replaced, not even by a run that starts between the check and the write. `scripts/beta-acceptance/README.md` names the new file name. This is maintainer tooling in `scripts/beta-acceptance/`; it is not in the npm package and no `uds` command changes. **How to check:** run `scripts/beta-acceptance/run.mjs` twice in the same second with different labels, or twice with none: both reports are on disk. (XSPEC-533 R5)

### Changed

- **`core/ai-instruction-standards.md` and the `uds update --locale` help text now list the real language order, including `~/.udsrc`.** The standard told adopters the order was `--locale`, `install.yaml`, `UDS_LOCALE`, `en`, and the `--locale` help text of `uds update` carried the same short list. Neither mentioned `~/.udsrc` or `LANG`, and `update`'s order differs from `init -y`'s (it puts what the project already recorded first and does not read `LANG`). The standard now gives both orders (version 1.1.1 to 1.1.2; its `zh-TW` and `zh-CN` translations follow with `source_hash` stamped), and the generated `FEATURE-REFERENCE` and `CHEATSHEET` (and their translations) are regenerated from it. A test reads the three documents and compares the order of the steps with a hand-written list of the order the CLI uses; the CLI side is pinned by the end-to-end tests of the two entries above. `.standards/ai-instruction-standards.ai.yaml` (the repository's own installed copy) follows the source file to 2.1.2, because `check-registry-completeness` blocked the drift in CI. (XSPEC-533 R2)

## [6.16.0-beta.2] - 2026-11-20

*6.16.0-beta.1 was tagged but not published: its CI failed on Windows (a path-separator bug in the reachability check, fixed here). Pre-release, install with `npm install -g universal-dev-standards@beta`. Optional skills are now really optional, with `uds update --add-skill` / `--remove-skill` to choose them; the README's "Verified" column now needs all five checks per tool; 17 unreachable modules are removed. Read the first entry under Fixed before updating a project that has `open-work`.*

### Fixed

- **An optional skill is now optional: `uds update` no longer installs `open-work` into a project that did not ask for it (issue #298).** The `open-work` skill (folder `skills/open-work-assistant/`) says it is optional and "nothing in UDS requires it", but `uds update --apply` (also with `--skills` and `--commands`) installed it into every AI tool folder of every project (`.claude/skills`, `.opencode/skill`, `.agents/skills`, ...). A person who already keeps a similar skill of their own then had two skills that read almost the same. The cause was that the set of skills a project gets was "everything this UDS ships", written down twice (the reconciler's plan and the installer) with no way for a skill to be left out. Now there is one list of optional skills (`OPTIONAL_SKILLS` in `cli/src/utils/skill-selection.js`, today only `open-work-assistant`) and one function that decides which skills a tool folder gets; the reconciler's plan and every `skillNames = null` install in `init`, `update` and `config` ask that function, so a plan cannot promise one set and an apply write another. A project gets: what UDS ships, minus the optional skills, minus the skills it removed, plus the optional skills it asked for, plus **the optional skills already in that tool's folder**. The last part is for 6.15.0-beta.1 projects: they already hold `open-work`, it is kept and updated like any other skill, `uds update --plan` does not list it under Delete, and it goes away only when the project removes it. `uds update --plan`, `--apply` and `--skills` now end with an "Optional skills" section that says which skills are optional, whether they are installed here, and the command to add or remove each; `uds skills` says the optional ones are not counted as missing. **What changes for an existing project:** a 6.15.0-beta.1 project with `open-work` loses nothing. A project updating from 6.14.x or older no longer gets `open-work` (it did not have it before 6.15.0-beta.1 either). To get it: `uds update --add-skill open-work`.
- **The repository's own gate checks now compare file paths with `/` on Windows, so `windows-latest` passes (this is what stopped 6.16.0-beta.1).** `check-module-reachability` built each module's key with `path.relative()`, which returns `bin\uds.js` on Windows, and then compared it with the entry points and the baseline, which are written as `bin/uds.js`. On Windows the two spellings never matched, so the entry points themselves were reported as "new unreachable modules" and the unit test run failed on `windows-latest`. The same fix is applied to `check-command-existence` and `check-shipped-stamp-consistency` (one helper, `relativePosix` in `cli/scripts/lib/posix-path.mjs`); only the comparison key changes, the files are still read through the platform's own path. No `uds` command, option or output changes: these are checks that run in this repository's CI, not part of the package.
- **A baseline list that is empty no longer expires, and a non-empty one must carry a valid expiry date.** An expiry date is the clock on the list of things somebody chose not to fix yet, not on the gate. One shared rule (`cli/scripts/lib/baseline-expiry.mjs`) now decides it for `check-command-existence`, `check-module-reachability`, `check-shipped-stamp-consistency` and the orphan-matrix allowlist: an empty list is not judged on its date; a non-empty list fails when its date has passed or when it has no valid `YYYY-MM-DD` date (before, a missing date compared as "not expired" and passed silently). The baseline files and their dates are unchanged. Again, repository CI only; no `uds` command, option or output changes.

### Added

- **`uds update --add-skill <name>` and `uds update --remove-skill <name>` add or remove one skill, and the choice is kept (issue #298).** Both can be repeated. The name is the skill's name (`open-work`) or its folder name (`open-work-assistant`); a name UDS does not ship exits 1, lists the names that work, and writes nothing (one bad name stops the others in the same command). `--add-skill` installs the skill into every AI tool folder the project has now, and for an optional skill records it in `manifest.skills.extra`. `--remove-skill` deletes the skill's folder from every project-level tool folder, drops its hash records and its entry in `skills.names`, and records it in `manifest.skills.excluded`; any skill can be removed, not only the optional ones, and no later `uds update` (plain, `--apply`, `--skills`) installs it again, which a hand-deleted skill folder never got (the next update wrote it back). `--add-skill` of a removed skill takes it out of `excluded`. A user-level folder (`~/.claude/skills`) is shared by every project on the machine, so a removal leaves it alone and prints its path. Both take a backup first (`uds update --rollback` undoes them), `--plan` says what would happen and writes nothing, and adding one skill does not change the version recorded for the other skills in that folder. Alone, each flag is a whole command; with `--apply`, `--force`, `--skills`, `--commands` or `--standards-only` it does its part first and then the rest runs. It cannot be combined with `--rollback`, `--claude-target`, `--with-hooks`, `--sync-refs` or `--integrations-only`. **Manifest, and older manifests:** the two keys are lists of folder names under `skills`; a manifest written before this has neither and reads as "the project chose nothing", so no migration runs, and an empty list is not written. `skills.names` is not the place for this choice: it is the union of what UDS has installed.

### Changed

- **The README "Verified" column now shows a check mark only when a tool has passed all five checks, so Codex goes back to "not yet verified" (XSPEC-357 R8).** The README said 11 tools are supported while only Codex had a verification record, and that record covered one of the five things asked of a tool. Every tool now has five cells (install, the agent reads it, it is followed in a task, a violation is detected, still fine after an update), each with a date and an evidence path, or the reason it is not verified. The README header changes from "1 of them is behaviourally verified" to "0 of them are behaviourally verified" (in all three languages); Codex keeps its 2026-07-23 task-probe result on its row. The new matrix page is `docs/reference/INTEGRATION-VERIFICATION-MATRIX.md`, generated from `integrations/REGISTRY.json`. Cells 1 and 5 (install and update) have end-to-end tests that start from `uds init` and `uds update` and read back the UDS block in each tool's config file: the adopter's own lines stay, every standard the block names is on disk, and after `uds update` on an older install the missing standard is put back. Continue.dev has no `uds init` entry, so its two cells stay not verified. Cell 4 is partly covered and recorded as not verified: `uds check --ci` catches an edited standard and a deleted UDS block for every tool, but a malformed commit message is refused at commit time only by the opt-in Claude Code hook. Cells 2 and 3 stay not verified, each with its reason. `npm run check:liveness` now derives the overall status from the five cells, compares every README row in the three languages and compares the generated matrix page. **No `uds` command, option or output changes.**

### Removed

- **17 modules of `cli/src` that no entry point could reach are deleted, together with the 19 test files that only tested them.** They were `src/flow/*` (9 files), `MissionManager`, `agent-communication-protocol`, `auto-sweep`, `workflow-executor`, `workflows-installer`, `e2e-analyzer`, `e2e-detector` and `hook-stats`. None had a path from `bin/uds.js`, from a shipped hook or from a script, and each was kept alive only by its own tests. No `uds` command, option or output changed; the full suite keeps 5423 passing tests. The reachability check (`cli/scripts/check-module-reachability.mjs`) now also counts static imports from the repository-root `scripts/` as entry points, so `context-chunker`, `md-parser` and `yaml-generator` are correctly reachable. Its baseline shrinks to one module, `telemetry-uploader.js`, deferred to 2027-02-19 because removing it means editing a fingerprinted shipped hook. The ceiling for the share of E2E test files moves from 30% to 35%, because removing unit test files pushed the share to 31.6%.

### Dependencies

- Dev and runtime dependency updates in `cli/`: `commander` 15.0.0 to 15.1.0, `vite` 8.3.5 to 8.3.7, `eslint` 10.13.0 to 10.14.0, `globals` 17.13.0 to 17.14.0. No code change was needed.

### Tests

- The git repositories of the issue #297 and #298 end-to-end tests are now set up without `GIT_CONFIG_GLOBAL`: `git init` exited 128 on `windows-latest` with it pointed at the null device, and the throwaway `HOME` already isolates the global config. Both tests now check the exit code and print git's error when it fails.

## [6.15.0] - 2026-11-04

> **Stable Release**: everything in 6.15.0-beta.1 and beta.2 below, with no change since beta.2. beta.2 was accepted on Windows, macOS and Linux (post-publish acceptance, 0 failed) and on a Windows adopter machine. **Read this first:** `uds check --ci` now exits 1 on two findings it used to only print (an integration file that points at a path that does not exist, and an installed slash command no hash covers), so an adopter's CI can turn red after upgrading; see 6.15.0-beta.1. beta.2 adds one fix: `uds update` refuses a UDS block that lost its END line instead of appending a second block.

## [6.15.0-beta.2] - 2026-11-04

*Pre-release, install with `npm install -g universal-dev-standards@beta`. One fix on top of 6.15.0-beta.1, found by an adopter testing beta.1 on Windows: `uds update` refuses a UDS block that lost its END line instead of appending a second block.*

### Fixed

- **`uds update` no longer appends a second UDS block to a file whose block lost its END line; it refuses and names the unclosed line (issue #297).** When an integration file such as `AGENTS.md` had `<!-- UDS:STANDARDS:START -->` but no `<!-- UDS:STANDARDS:END -->` (a truncated copy, or the line deleted by hand), the plan said "missing UDS markers" and `--apply` appended a complete new block; the same run then failed on the duplicate START, and every later run failed the same way until the two blocks were merged by hand. Half a marker pair, or an END before its START, is now treated like a duplicate marker: the plan says `UDS markers damaged, will not be written`, `--apply` leaves the file byte-for-byte as it was, exits 1, and prints which line is not closed. A file with neither marker still gets its block appended.

## [6.15.0-beta.1] - 2026-11-04

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). **Read this first: `uds check --ci` now exits 1 on two findings it only printed before** (an integration file that points at a path that does not exist, and an installed slash command that no hash covers), so an adopter's CI can turn red after upgrading; the first entry below says who is affected and how to clear it. Also in this beta: `uds update` and `uds update --apply` now replace unmodified old hook scripts (with a backup), `uds init` and `uds update` no longer lose or repeat error output, `open-work-tracking` becomes the optional skill `open-work`, installed skills and slash commands no longer carry links that open nothing, and `check-anti-fake-tests` and `check-stubs` say "INCOMPLETE" when they did not see the whole project.

### Changed

- **Behavior change - `uds check --ci` now fails on two findings it used to only print: an integration file that points at a path that does not exist, and an installed slash command that no hash covers.** Both were added on 2026-09-16 (6.9.1) as report-only, so that adopters' CI would not turn red on upgrade. A finding that nothing acts on is how the six 6.9.0 defects stayed hidden, and these two had been in the same state for five minor versions. What now counts: in a `CLAUDE.md` / `AGENTS.md` (any file listed in `integrations`), a `.standards/...` reference whose file is not on disk, and a `.standards/...` or `core/...` path mentioned anywhere in the file that is not on disk; and a command that an installed commands folder's own `.manifest.json` lists and whose file is on disk, but that `commandHashes` does not cover (a stray `.md` the folder manifest does not list is not detected; a listed command whose file is gone is not reported here). A reference to a file that exists but that the manifest does not list stays a warning. Missing or changed command files already failed `--ci` since 6.14.0. **Who is affected:** a project whose `uds check` output shows `✗ ... references files that do not exist`, `✗ ... mentions paths that do not exist in this project`, or `⚠ N installed command file(s) are covered by no hash`; `uds check --ci` now exits 1 there. **Migration:** for references, run `uds update --integrations-only` (paths outside the UDS block must be corrected by hand; UDS does not rewrite text it did not write); for commands, run `uds update --commands` to record them again. Checked on three adopter projects (dev-platform, EngramGraph, VibeOps): none shows either finding, so none changes verdict.

- **`uds init` now prints a cause that many files share once, with the number of files and the first three names, instead of once per file (board #81).** When `uds init` could not create `.standards/` (a project folder you cannot write into), every standard failed with the same message of about 700 bytes and the list printed it 50 and more times, 64 KB in all, so the lines that differed (the locale pack, the integration file) were hard to find. The errors are now grouped by cause: the cause is printed once, followed by one line `-> 66 files affected, the first 3: <names>` (in Traditional Chinese `→ 影響 66 個檔案，前 3 個：<names>`, in Simplified Chinese `→ 影响 66 个文件，前 3 个：<names>`); measured on a project folder that cannot be written, two groups appear, one of 66 files (the standards) and one of 7 (the option files). Only a cause that is word for word the same is merged: a message that names its own file (`Could not copy "a" to "b"`) stays one line per file, so nothing that was told apart before is hidden. **Behaviour change for scripts that parse the output of a failed `uds init`:** for a merged group the lines `<file>: <cause>` are gone (a locale pack that fails for the same reason is counted in the number, not named), and the names after "the first 3" are a sample, the number is the full count. The exit code (1), the rollback and the error texts themselves are unchanged. `uds update` and `uds config` print their error lists as before. **Not verified:** Windows; the tests that make a folder read-only and read the output through a shell pipe are skipped there, and no Windows machine ran this entry.

- **`check-anti-fake-tests` and `check-stubs` now say "INCOMPLETE" and exit 2 when they did not see the whole project; they used to report a pass (XSPEC-518 R2).** Three things made a scan partial without a word: the walk stopped at 200,000 files, a directory it could not open was skipped, and a file it could not read was skipped. On a very large tree or a locked directory, "no fake tests found" meant "none among the files I got to". Now a run that stops at the file limit, cannot open a directory or cannot read a test (or source) file prints `INCOMPLETE` and `RESULT: INCOMPLETE ... NOT a pass`, carries `"incomplete": true` in `--json` (with `truncated`, `walkLimit`, `unreadableDirs`, `readFailures`), and exits 2 ("could not judge") when it found nothing in the part it read; findings in the part it read still exit 1 and the output also says the search was incomplete. `uds check` already treats exit 2 as "could not judge, not a pass". The file limit is a hard limit: no more than the limit are listed, even inside one directory. `--max-files N` lowers it (to try the path, or to cap a huge tree); a value that is not a positive whole number is refused with exit 2. Directories are read in name order, so which part is left unread does not depend on the file system. A test file over 2 MB is still only listed under "NOT scanned", like a language with no rule. **If your CI runs these scripts on a tree over the limit, or one with a directory the CI user cannot open, it will start failing with exit 2: that is the truth it was not telling before.**

- **`open-work-tracking` is no longer a standard; what was worth keeping is the optional skill `open-work` (dev-platform XSPEC-427).** The standard asked every adopter to keep a capture inbox, to write a release condition for every wait, and so on. It was calibrated on one project, and that project's own use did not confirm it: its inbox received no new entry in the weeks after it was set up, and the project moved its work to an issue board. A skill fits better: you pick it up when work is getting lost, and leave it when it is not. What changes: (1) `uds init` and `uds update` no longer install `.standards/open-work-tracking.ai.yaml`, and the registry no longer lists the standard (163 entries become 162); (2) `core/open-work-tracking.md` stays as a reference document with the `UDS:REFERENCE-ONLY` notice at its top (the same treatment as the seven standards that left in 6.0.0, see [docs/MIGRATION-v6.md](docs/MIGRATION-v6.md) §2), and is listed in `scripts/reference-only-standards.json`; its requirements OWT-001 to OWT-029 are unchanged; (3) the new skill `open-work` (folder `skills/open-work-assistant/`, zh-TW and zh-CN included, Tier 3: listed by name only by default) holds the working guidance: capture with two fields, a release condition for every wait, a next step that names a file, test or command, three exits when sorting the list, a report that says what it could not see, stamped hand-written facts. It says that the rules came from one project and that its thresholds are first guesses; (4) `uds open-work` (the reference checks) is unchanged, and the skill points to it. **What an existing adopter sees:** `uds update --apply` lists `.standards/open-work-tracking.ai.yaml` under Delete ("UDS no longer ships this file"), takes the backup first (a copy the adopter edited is deleted too, its text is in the backup, and `uds update --rollback` brings it back), installs the skill when the project has UDS skills, and rewrites the UDS blocks of `CLAUDE.md` and `AGENTS.md` without the standard (a default project's standard count goes from 74 to 73). The older `uds update` path (without `--apply`) stops updating the file and drops it from `manifest.standards`, and leaves the file on disk; the next `uds update --apply` removes it. An adopter who wants neither the skill nor the file does nothing else. The 153 in the README and in `uds-manifest.json` counts the documents in `core/`, which still includes this one; the skill count goes from 56 to 57. `developer-memory` and `project-context-memory` now point to the skill and the reference document where they pointed to the standard (text only, no version change), and `docs/AVAILABLE-STANDARDS.md` uses `turn-completion-integrity` in its `--add-standard` examples. **Not verified:** whether any adopter other than the one project used the standard; UDS has no telemetry on it.

- **Installed skills no longer carry links that open nothing: a link that points outside the install now becomes the GitHub address of the file it meant.** A skill source links to the UDS repo layout (`../../core/x.md`, `../../../../skills/y/SKILL.md`, `../commands/z.md`); installed into `<project>/<agent folder>/skills/<name>/` the repo around it is gone, and about 450 links per skills locale (measured on the installed files: en 459, zh-TW 449, zh-CN 472) opened nothing (dev-platform #61; #47 had fixed one skill by hand). `uds init`, `uds update --skills`, `uds config --type skills` and the older `installSkills` branch now write the link as `https://github.com/AsiaOstrich/universal-dev-standards/blob/main/<repo path>` (`tree/main/` for a folder, `#anchor` kept; a localized skill points at `locales/<locale>/...` where its source did). Links that still land on a file the same install writes (the skill's own files, files of the other installed skills) stay relative, and so do links that name nothing in UDS (the `docs/`, `CONTRIBUTING.md`, `examples/` placeholders of the documentation-guide templates; links already dead in the source). Code blocks, inline code and an unclosed fence are not links and are left alone. The files in `skills/` and `locales/` are not changed. **What you will see on upgrade:** every installed skill file with such a link differs from the version you have (about 200 files per install), so `uds update --plan --skills` lists the skills as changed once; `uds update --skills` rewrites them and the manifest hashes, after which `uds check` is clean. The installer, the update planner and `uds check` take the content from the same function, so they agree. The self-adoption copies `.claude/skills/` and `.agents/skills/` are regenerated, because the generator's contract is "what installing produces" (the same transformation, imported from the same module). Slash commands are covered by the next entry.


- **Installed slash commands no longer carry links that open nothing: a link that points outside the install now becomes the GitHub address of the file it meant.** The command sources link to the UDS repo layout the way the skills did (`../../core/x.md`, `../ac-coverage/SKILL.md`, `../../locales/zh-TW/skills/commands/y.md`); installed into `<project>/.cursor/commands/` (also `.opencode/command/`, `.roo/commands/`, `.github/prompts/`, `.gemini/commands/`, and the user-level folders of these agents) the repo around them is gone, and 176 of the 203 relative links of a zh-TW Cursor install opened nothing (dev-platform #62; the command-side twin of the skills entry above). The command installer now runs the rewrite that skills use, from the same function (`resolveCommandContent`), so `uds init`, `uds update --commands` and every other path that installs commands write `https://github.com/AsiaOstrich/universal-dev-standards/blob/main/<repo path>` (`tree/main/` for a folder, `#anchor` kept, `locales/<locale>/...` where a localized source pointed there), and the update planner and `uds check` hash the same content. Links to the other commands (`./check.md`, `sdd.md`) stay as written for the agents whose command files are `.md` (Cursor, OpenCode, Roo Code, Copilot), because those files sit in the same folder. Gemini CLI's files are `.toml`, so a `./check.md` link opens nothing there and becomes the GitHub address of the command source; the rewrite runs before the markdown is turned into TOML, and the TOML structure and the addresses in it are checked file by file. Links to skills are GitHub addresses too: the skills folder is a separate, optional install, and a relative link into it would depend on something the command file cannot know. Code blocks and inline code are left alone, and so are links that name nothing in UDS. The files in `skills/commands/` and `locales/*/skills/commands/` are not changed. **What you will see on upgrade:** every installed command file with such a link differs from the version you have (all 51 of them, per agent), so `uds update --plan --commands` lists each agent as reinstalled once; `uds update --commands` takes its usual backup, rewrites the files and the manifest hashes, after which `uds check` reports the command files intact. If you edited an installed command file by hand, the update overwrites it as it always did (the backup holds your copy). **Not fixed:** the zh-CN `sdd-retro` command links `../../docs/specs/cli/shared/SPEC-011-retroactive-spec-tracking.md`, one level short of the repo (zh-TW has it right); the link is dead in the source and a GitHub address for a path that does not exist would be a new dead link, so it stays as written and the test names it. `.gemini/commands/` in this repository is a frozen copy (`.gemini/DEPRECATED.md`) and is not regenerated; no other copy of the commands is committed here. `uds config --type commands` asks where to install and was not run by the tests; it calls the same function.

- **`uds update` and `uds update --apply` now replace hook scripts that an older UDS installed and nobody edited, and every hook-script rewrite is backed up first.** Until now only `uds update --with-hooks` did; the other forms printed one line saying the scripts were "NOT updated by this command", and most adopters type `uds update`, so the 6.14.1 security fix (`scripts/hooks/check-dangerous-cmd.mjs` finally blocks) reached only those who knew the extra flag. Now `--apply`, `--force` and plain `uds update` look at `scripts/hooks/` the way `--with-hooks` does (a byte-for-byte match against a script some earlier UDS shipped): an unmodified old copy is replaced, an edited one is kept and named, and neither a hook config nor a script that is not there yet is added (that stays `--with-hooks`). It also runs when the version record is already current and the reconciler has nothing to apply, which is exactly the adopter 6.14.1 left behind. Before a script is rewritten it is copied to `.uds-backups/` (label `hooks`, the same folder and format as every other step), the output prints where, and `uds update --rollback` puts it back; if a write fails part-way everything is restored on the spot and the exit code is 1, and if no backup can be taken nothing is written and the exit code is 1. `uds update --with-hooks --force` takes the same backup before it overwrites an edited script and prints where. `--plan` says which scripts it would replace; a run narrowed to `--skills`, `--commands`, `--standards-only`, `--integrations-only`, `--sync-refs` or `--claude-target` leaves them alone and says so. **Behaviour change, no flag to opt out:** `uds update --apply` and plain `uds update` now write inside `scripts/hooks/`, which they did not before; a script you want left alone has to differ from every copy UDS shipped, because an edited script is never replaced without `--with-hooks --force`. Not covered by the backup: the hook configs (`.claude/settings.json`, `.codex/hooks.json`, ...) that `--with-hooks` merges. (dev-platform #41)

### Added

- **`npm run ci:local` runs the repository's fake-test gate, and CI runs the same command (XSPEC-518 R4).** UDS ships `check-anti-fake-tests` to every adopter and had never run it on its own tests. The new CI job "Fake-test gate" runs `npm run ci:local`, which runs `node templates/gates/check-anti-fake-tests.mjs` over the whole repository and fails the job on any finding and on a search that did not see everything (exit 2). A person runs the same line before pushing; a check added to `ci:local` later is run in CI as well. Maintainer tooling: nothing of it is in the npm package.
- **`check-anti-fake-tests` can exempt one test with a written reason: a comment `ANTI_FAKE_EXEMPT: <why>` on the test's own line or in the comment lines directly above it (XSPEC-518 R3).** Until now the only way to quiet a finding was to change the test or to exempt a path in `.standards/test-policy.json`. A test that is deliberately a smoke test (it only has to not throw) can now say so beside itself. The reason is the point: it must be at least 8 letters, digits or Chinese characters and not a placeholder such as `TODO`, `TBD` or `N/A`; a marker whose reason is empty, a placeholder or shorter does nothing, the finding stays, and its text says "gives no usable reason". The marker only counts inside a comment (not in a string), only reaches the one test it is attached to (a blank line or code in between breaks the attachment, so a comment inside the previous test reaches nothing), and exempts neither test when two start on one line. Exempted tests are never hidden: every run lists them with their reasons, and `--json` carries them as `exempted`.

### Fixed

- **`uds init --format both` no longer writes `.standards/english.md` (and six other option files) into `CLAUDE.md` where the files are in `.standards/options/`.** The manifest holds the human copy of an option as `options/<group>/<name>.md`, and the code that tells an option from a core standard only recognised the spelling `ai/options/...`, so seven option copies were listed one folder too high, under a line telling the AI tool to read them. `uds check` printed them as `mentions paths that do not exist in this project`. They are now listed under `.standards/options/`. The same test is used in the Installed Standards Index count and in the `AGENTS.md` summary, so the option count and a `--format human` project's AGENTS.md are corrected too. Existing projects: run `uds update --integrations-only` to rewrite the block. Found when `uds check --ci` started failing on this in the repository's own end-to-end test (decision 293).

- **`uds update` and `uds audit --effects` no longer lose the end of a long report when their output goes into a pipe (board #81, follow-up of #77).** The failed-`uds init` fix of #77 found that `process.exit()` throws away output that is still waiting to be written to a pipe (CI, an AI assistant, `| tee`, a script): on macOS the output stopped at exactly 65,536 bytes when the reader was slow, and the end, which says what failed last, never arrived while the exit code did. The same two commands end with `process.exit()` after output that grows with the project: `uds update` prints one line per file it could not write (144 KB measured when 63 standards could not be restored), and `uds audit --effects` prints one finding per implementation (131 KB for 400 hollow ones, also with `--format json`). Both now wait until the output has been taken, then end the process; the exit code (0, 1, 2) is the same as before. **Behaviour change when the reader is alive but does not read** (a pipe whose other end is stopped or blocked): before, the command ended and the output it could not hand over was dropped; now it waits until the reader takes it. There is no time limit on that wait, on purpose: a limit would bring back the loss it fixes. A reader that has gone away (closed the pipe, EPIPE) does not hold the command; it still ends at once. All 53 `process.exit()` calls in `cli/src` and `cli/bin` were read (56 lines mention it; 3 of them are comments): the others print a few fixed lines, one number or one JSON line, a list whose length is bounded by the number of AI tools (`uds config`, and the integration errors at the end of `uds update --integrations-only`), or hand the terminal to a child process (`uds run`), and were left as they are. **Not verified:** Windows; the tests read the output through a shell pipe and are skipped there, and no Windows machine ran this entry.
- **`uds update --apply` no longer leaves the name of a standard it has just removed in the manifest, in `CLAUDE.md` and in `uds check`.** When UDS stops shipping a standard, `--apply` deleted the file but kept its entry in `manifest.standards` and in the integration config. `uds check` then warned "Manifest entries that match no installed standard ... `uds update` does not prune them", and the `--apply` itself wrote "1 manifest entry could not be matched to an installed file and is not listed above" into the project's `CLAUDE.md` (and the same line into `AGENTS.md`). Found by `scripts/check-upgrade-fidelity.sh` while preparing the change above: it reported that `uds update -y` and `uds update --apply` wrote different `CLAUDE.md` blocks for the same upgrade. The delete action now drops the entry (in its id form, its path form, and the copy each integration config keeps), and the plan already deletes standards before it rewrites the `CLAUDE.md` and `AGENTS.md` blocks, so the blocks no longer name it. This holds for every standard UDS stops shipping, not only `open-work-tracking`. Entries stranded in a manifest by an earlier UDS (a standard that left in 6.0.0, for example) are not touched: remove them from `standards` in `.standards/manifest.json` by hand, as `uds check` says. Test: `cli/tests/e2e/xspec-427-open-work-tracking-becomes-skill.test.js`, which starts from the files the previous UDS wrote.
- **The `dev-workflow-guide` skill no longer ships links that open nothing in an adopter's project.** Its references pointed at `../../../../skills/workflows/*.workflow.yaml`, `../../adoption/...` and `../workflows/...`: paths that exist only inside the UDS source repo (from the installed `<agent>/skills/dev-workflow-guide/` four levels up leaves the project, and the workflow files are not installed beside the skill). The English, zh-TW and zh-CN sources now link the sibling `workflow-phases.md` relatively and the repo documents by their GitHub address; the copies this repo loads for itself (`.claude/skills`, `.agents/skills`) are regenerated. **Not fixed, wider than this skill:** other shipped skills still link repo-relative `core/` and `locales/` documents that an adopter does not have; `.gemini/skills` is a frozen old copy. (dev-platform #47)
- **`uds update --skills` (and `--apply`) now drops the `skillHashes` records of the skill files it deletes.** The installer removes the top-level files a skill no longer ships, but the manifest was only ever merged, never trimmed, so the records of the deleted files stayed and `uds check` reported each one as missing, files that nobody could restore because the update itself had removed them (VibeOps: 140 files recorded, 125 on disk, 15 false "missing" lines). Records are replaced per skill the run rewrote; skills it did not touch keep theirs. A project already in this state is cleared by its next `uds update --skills` (or `--apply`). **Behaviour change:** `uds check` stops listing those files, and `manifest.skillHashes` shrinks after an update. (dev-platform #46)
- **`uds check` no longer ticks "AGENTS.md standards synced" while the manifest holds an entry no installed standard matches.** The AI-tool integration check already warned ("Index declares 1 standards but the manifest has 2"), but the AGENTS.md check dropped the unresolvable entry before counting, compared 1 with 1 and printed a green tick, in the same run. It now shows a warning mark instead of the tick and names the entries (with the fix: delete them from `standards` in `.standards/manifest.json`; `uds update` does not prune them). **Behaviour change for scripts that parse the output:** a project with such an entry used to print `✓ AGENTS.md standards synced (N)` and now prints `⚠ AGENTS.md standards synced (N)` plus two lines. The exit code is unchanged on purpose: nothing in `uds` removes these entries, so a non-zero exit would turn an adopter's CI red with no command that clears it. (dev-platform #45)

- **`uds init` no longer tells you to look at your antivirus when the real problem is a permission error (XSPEC-516 R2).** When copying a standard failed with `EPERM` or `EACCES`, the message said the file was "locked by another program" and listed antivirus, the search indexer and cloud sync. That is right for a short Windows file lock, but Windows reports a read-only file or a denied folder with the same two codes. Now, when those codes keep failing after the retries, UDS tries the write itself (it opens the source, opens the destination for writing, or creates and removes a scratch file in the folder; `fs.access` is not used because on Windows it ignores the ACL): if one of them is refused, the message says "permission denied", names what it found and lists what to check (the read-only attribute, owner and permissions, the Security tab, a read-only drive); it does not mention antivirus. If the file opens for writing, it was a lock and the old message stays. Off Windows these two codes were already not retried; they now get the same permission message instead of the bare error (the original error text is still at the end of the message, and the code is unchanged). **Not verified:** the Windows branch (retry, then ask the file system) is covered by unit tests with an injected platform; no Windows machine ran it for this entry.
- **`uds init` and `uds update --apply` now say "permission denied" for a folder they cannot create, `uds update --apply` retries a standard whose file is locked, and the lock and permission messages follow the language setting (board #77, follow-up of XSPEC-516 R2).** Gaps were left when the permission wording was added to the file copy. (1) The folder made just before a copy (`.standards/`) was created with a plain `mkdirSync`, so a project folder you cannot write into printed Node's bare `EACCES: permission denied, mkdir '...'` once per standard instead of the message that says what to check; it now goes through the same retry and the same wording, with a checklist about the folder and its parent. (2) `uds update --apply` copied a standard onto the project with a plain `copyFileSync`, and the backup it takes first (`.uds-backups/`, the folders and the copies in it, also used by the rollback) used plain `mkdirSync` and `cpSync`: a file locked for a moment (antivirus, the indexer) failed the update on the first try, and a permission problem showed Node's bare text; both now retry a lock the way `uds init` does and say "permission denied" for a permission problem. (3) `copyIntegration`, which restores an integration file for `uds check --restore-missing` and is the static-copy fallback of the integration installer, got the same treatment; a folder it cannot make is now reported as a failed file (`{ success: false, error }`) instead of throwing out of the function. **The retry is bounded:** at most 10 tries, waiting 50 ms, 100 ms, 150 ms and so on up to 500 ms between them, about 2.3 s in total per file and never more than 5 s; after that the error says which file, the likely cause and what to do. A permission error off Windows is not retried (one try). (4) Both messages are now in the CLI's message table (`fsErrors` in English, Traditional Chinese and Simplified Chinese), so they follow the same language setting as every other message (`--ui-lang`, the project's display language, `~/.udsrc`, then `LANG`). **The wording of these two messages changes with the language:** under `zh-tw` or `zh-cn` they are now in Chinese, so a script that searched their English text (for example `locked by another program` or `permission denied`) finds nothing there; before, they were English whatever the setting was. English wording is unchanged, and the original error text (Node's, English) is still at the end of every message. On Windows, a folder where files may be created but folders may not is now asked with a scratch folder, not a scratch file, so it is called "permission denied" and no longer "locked by another program". A failed `uds init` now ends by setting the exit code (still 1) instead of calling `process.exit(1)`: when its output goes into a pipe (CI, an AI assistant, a script) macOS writes what does not fit asynchronously and `process.exit()` threw the rest away, so the end of the list of failed files could be missing (measured: the output stopped at exactly 65,536 bytes with a slow reader; found in CI run 41331713139). Only this failure path changed in that step; the two other commands that could lose output the same way are fixed in the entry above (board #81). **Not covered:** other places that write into a project with a plain `mkdirSync` / `copyFileSync` (the skills, agents and workflows installers, the hook-script installer, `github.js` download fallbacks, the integration generator, `init`'s and `config`'s own `.standards` folder, `spec-split`, the update command's scanner copy) still print Node's bare text and do not retry; the reasons are in the commit of this change. The Windows branch (retry, then ask the file system) ran only in unit tests with an injected platform, no Windows machine.

### Testing

- **The 66 generated placeholder tests of XSPEC-005 are deleted (XSPEC-518 R1).** Three files from 2026-04-07 (`cli/tests/unit/superspec-borrowing/XSPEC-005-superspec-borrowing.test.js`, `cli/tests/integration/XSPEC-005-superspec-borrowing.it.test.js`, `cli/tests/e2e/XSPEC-005-superspec-borrowing.e2e.test.js`) held one `[TODO]` test per acceptance criterion, each ending on `expect(true).toBe(true)`, and passed for 66 tests that tested nothing; `check-anti-fake-tests` named all 66. The features they pointed at were never built or were deleted (`uds check --spec-size`, `uds spec deps`, `uds spec create --boost`, `uds sync`), and the ones that exist already have real tests (`validate-spec-size`, `spec-dependency`, `spec-dual-mode`, `spec-linter`, `lint`, `compute-spec-score`). `tests/acceptance/XSPEC-005-superspec-borrowing-acceptance.md` now lists, for each acceptance test, which real test covers it or that nothing does.
- **The complete-tier slash-command test now fails when a command is missing (XSPEC-518 R1).** `should_detect_missing_slash_commands_in_complete_tier_instruction_files` computed which commands an instruction file leaves out, only logged them ("informational for now") and ended on `expect(true).toBe(true)`, so it could not fail. It now asserts that no complete-tier file in `integrations/REGISTRY.json` leaves out a command in `COMMAND-INDEX.json`, and that at least one file was compared. Today the gap is 0 of 50 for both files that are checked; removing one `/check` mention from `integrations/opencode/AGENTS.md` turns it red.
- **The XSPEC-458 tests no longer need a standard that UDS 6.11.0 lacked, and the XSPEC-462 tests no longer hard-code the number of skills.** `open-work-tracking` was the only standard the real 6.11.0 manifest lacked, so the tests of "available upstream, not installed" (XSPEC-458 R1 to R5) used it. Without it the raw fixture lacks nothing the registry offers; the tests now build the old project from that manifest minus one reference standard (`STAND_IN_ID`, `self-review-protocol`, in `cli/tests/utils/xspec-458.js`), and the fixture README says so. The tests of the `--format both` upgrade (XSPEC-483) expect the two files of `open-work-tracking` to be the only deletions, instead of expecting none. The XSPEC-462 tests counted "56 skills" by hand and were red the moment a skill was added; they now count the folders of `skills/` that hold a `SKILL.md`. Reading tests of the standard's text (XSPEC-459 R4, XSPEC-460, XSPEC-464 R4 and one unit test) lost their `.ai.yaml`, registry and self-adoption arms and gained arms that read those three as absent.
- **Interactive tests answer a prompt by what it asks, and a question that never appears fails the test (XSPEC-516 R1).** The last test that sent its keys in a fixed order (`should allow selecting multiple AI tools` in `init-flow.test.js`, 20 answers as stdout chunks arrived, with assertions that only ran if the install happened to succeed) now uses `runPrompted` and reads back the manifest and Cursor's rules file. The position-based `runInteractive` is removed from `cli/tests/utils/cli-runner.js`. `runPrompted` now rejects when a rule's prompt never appeared (`allowUnused: true` opts out), and can drive another program (`entry`, `command`), which `e2e-helpers-cross-platform.test.js` uses to ask the same two questions in both orders. **Checked and unchanged:** no test path bypasses the throwaway home of `cli/tests/setup.js` (XSPEC-516 R3).

## [6.14.1] - 2026-10-30

> **Stable Release**: everything in 6.14.1-beta.1 and beta.2 below, with no change since beta.2. beta.2 was accepted on Windows, macOS and Linux (post-publish acceptance, 0 failed). **Security fix:** the dangerous-command hook now blocks; a project that already has the hook gets the fixed script from `uds update --with-hooks` (beta.2).

## [6.14.1-beta.2] - 2026-10-30

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). **One fix on top of 6.14.1-beta.1:** `uds update --with-hooks` now replaces a hook script that an older UDS installed and nobody edited, also when the hook is already set up. A project that has the dangerous-command hook therefore gets the version that blocks; beta.1 left the old copy, which never blocks, and told you to copy the file by hand. Contains everything in 6.14.1-beta.1 below.

### Fixed

- **`uds update --with-hooks` now replaces a hook script that an older UDS installed and nobody edited, also when the hook is already set up.** In 6.14.1-beta.1 a project that already had the dangerous-command hook kept the 6.14.0 `scripts/hooks/check-dangerous-cmd.mjs`, which exits 1 and never blocks: the installer saw the hook config "present", printed "already installed, not touched" and never compared the script beside it (measured: `uds update --with-hooks`, `uds update --with-hooks --force` and `uds update --apply` all left it). Now the comparison runs for every tool, whether or not its config is there. A script that differs from the shipped one is judged by its content. If it is byte-for-byte a copy that some earlier UDS release shipped (line endings are ignored, so a Windows checkout with `core.autocrlf` still counts), nobody edited it and it is replaced; the output names each file and the release it came from. Any other difference means it was edited: it is kept, listed, and the output says how to force it. The past contents are listed in `cli/src/installers/hook-script-fingerprints.json`, which `scripts/generate-hook-fingerprints.mjs` builds from the git tags (not typed by hand, and never shortened); a unit test fails when a script under `scripts/hooks/` has content the list lacks, so a changed hook cannot be committed without it, and step 29 of `scripts/pre-release-check.sh` also checks every release tag. The report comes from what was written, not from what was measured. **`--force`:** with `--with-hooks` it now overwrites an edited hook script with the shipped one as well, also when the hook is already installed (before, it did so only while installing a missing hook), and the output says how many it overwrote; there is no backup of your edit. `--with-hooks --plan` lists what it would replace or overwrite and writes nothing. **`--apply`, a bare `--force` and plain `uds update` do not manage hook scripts and still do not replace them;** when one is an out-of-date unmodified copy they now print one line that says so and names `uds update --with-hooks`. **Who sees a difference:** anyone who installed hooks with 6.14.0 or earlier and runs `uds update --with-hooks` on this version: every hook script they did not edit is replaced (the replaced files are recorded, so `uds uninstall` still removes them). **If you edited a hook script** it is kept, and it does not get later fixes (for the dangerous-command hook: the exit-2 fix) until you merge them by hand or use `--force`.

### Testing

- **The macOS post-publish acceptance no longer loses the end of a step's output (found in 6.14.0 and 6.14.1-beta.1).** `xspec482-init-interactive-manual` was red on macOS only: the captured output stopped in the middle of a line, before the `DRIVE-EXIT=0` the driver prints last, although `uds init` had succeeded. The acceptance helpers in `scripts/beta-acceptance/steps.json` (the two interactive drivers and three small wrappers) wrote their result and then called `process.exit()`. When stdout is a pipe, Node on macOS writes what does not fit into it asynchronously and `process.exit()` discards the rest; on Linux the write is synchronous, so the same step was green there. They now end after the write is done (a callback on the write, or `process.exitCode`). Checked: a new test runs the real driver text against a stand-in that prints 300 KB to a slow reader; on macOS it received 65,536 bytes and no `DRIVE-EXIT` line before the change, and the whole output after it. **What is not shown:** the real step prints about 2.8 KB, which fits a pipe, and it passes on the maintainer's macOS before and after, so that the lost output in CI came from this cause is the likely reading, not a measured one; the post-publish run of this version is the check. Test and acceptance code only; nothing a user runs changes.

## [6.14.1-beta.1] - 2026-10-30

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). **Security fix:** the dangerous-command hook (`scripts/hooks/check-dangerous-cmd.mjs`) reported what it found with exit 1, which Claude Code does not treat as a block, so in 6.14.0 and earlier it never stopped a command (in a replay of 11,617 real shell calls the rule fired 26 times and the host blocked 0 of them); it now exits 2 and judges only the command. **In this version a project that already has the hook keeps its old copy of the script until you replace it by hand; 6.14.1-beta.2 (above) fixes that: `uds update --with-hooks` replaces it.** Also fixes the commit-message hook skipping `git commit -am "..."` and the other combined short flags, and `uds update --skills --commands` running only one of the two. Contains everything in 6.14.0 below.

### Added

- **mock-boundary 1.3.0: a hook that can block must be tested the way the host runs it, with the signal each host reads.** UDS's own `scripts/hooks/check-dangerous-cmd.mjs` exited 1 where Claude Code blocks only on exit 2, and its tests, which imported the matcher function, stayed green; replaying 11,617 real shell calls, the host blocked 0 of the 26 times the rule fired (fixed in #281). The standard now says: a hook that can stop a tool call, a prompt or a turn MUST have at least one test that spawns it as a process, sends the host's own stdin payload and asserts the exit code or stdout JSON the host reads (H1); a test that imports and calls an internal function does not count, and neither does "non-zero". It SHOULD also run an allowing case the same way (H2) and confirm the test goes red when the block signal is changed (H3). The standard carries the table of what Claude Code, Codex, Gemini CLI and Antigravity CLI each read as "blocked" for PreToolUse-type events, every row with its official source and "not found" where the host's page is silent (for Antigravity the exit-code behavior is not documented, and its stdin uses `toolCall`, not `tool_input`). It also says that replaying real calls through a hook with the same rule list deciding both "should block" and "should not" proves the wiring, not the rules (in the replay all 26 hits agreed with the rule, 0 were real dangers, and `rm -fr /` was invisible to it). `turn-completion-integrity` 1.5.1 only points to the new table for non-Stop events; its Stop table and rules are unchanged, and the signals are written in one place. The CI gate that applies H1 to UDS's own shipped hooks is `npm run check:hook-entry-tests`. **Who sees a difference:** adopters get the new text on their next `uds update`; nothing in their projects changes unless they ship a blocking hook, and then the standard asks for one more test. Also corrects `mock-boundary.md`'s version, which read 1.1.0 while `mock-boundary.ai.yaml` read 1.2.0 for the same content, so both now read 1.3.0.

### Fixed

- **The dangerous-command hook now blocks, and no longer blocks ordinary cleanups.** `scripts/hooks/check-dangerous-cmd.mjs` (the PreToolUse/Bash hook of the security standard) never stopped anything: it exited 1, and Claude Code blocks a tool call only on exit 2, so the command ran anyway. It also matched its patterns against the whole stdin JSON instead of `tool_input.command`. Replaying 11,617 real shell calls, the old `rm -rf /` pattern fired 26 times and 25 were harmless temp cleanups (`rm -rf /tmp/x`), while `rm -fr /` and `rm -r -f /` slipped through. Now the hook reads `tool_input.command` (a raw command line when stdin is not JSON), blocks with exit 2 and names the rule on stderr, and `rm` is blocked only when it is recursive and its target is exactly `/`, `/*`, `~`, `~/` or `$HOME`, with the flags in any order and after `sudo`. The fork-bomb pattern, which never matched anything (`()` was an empty regex group), now matches; `mkfs` without a dot, `dd of=/dev/…` without `if=`, and `chmod -R 777` on a path below `/` (it used to match `/home/me/x`) are judged on the command word, not on a substring. **Behavior change:** `rm -rf /home` and other paths below the root are no longer blocked; they are not what the rule was written for. The command-line mode (`node check-dangerous-cmd.mjs "<command>"`) now also exits 2 instead of 1. **In this version, projects that already had the hook did not get the fix from `uds update`:** the installer kept a hook script that was already in `scripts/hooks/` (measured: `uds update --with-hooks`, `uds update --with-hooks --force` and `uds update --apply` all left the old `check-dangerous-cmd.mjs`, which still exits 1 on `rm -rf /`), and the workaround was to copy the shipped file over yours by hand. 6.14.1-beta.2 (above) fixes this. A project that ran `uds init --with-hooks` on this version got the fixed script.
- **The structured-logging hook now reaches the model.** `scripts/hooks/check-logging-standard.mjs` (PostToolUse/Write) exited 1, which Claude Code treats as a non-blocking hook error whose message the model never sees; it now exits 2 so the stderr suggestion is fed back, and it judges only the written text (`tool_input.content` or `new_string`), not the rest of the payload. The Write has already happened, so this cannot undo anything.
- **The commit-message hook now checks every way git takes a message on the command line, and no longer blocks messages it misread.** `scripts/hooks/validate-commit-msg.mjs` (the PreToolUse/Bash hook) found a message only after a standalone `-m`, so `git commit -am "wip"` (found by its new entry test) and every other combined short flag (`-vam`, `-sam`) passed without a check. It now reads the command the way git does: `-m` anywhere in a cluster of short flags, its value attached (`-m"msg"`, `-mmsg`, `-am"msg"`) or next, `--message=msg`, `--message msg` and git's unambiguous abbreviations (`--mess=msg`), and every `git commit` in a chain (`git commit -m "feat: a" && git commit -m wip` is blocked on the second). Several `-m` are joined by a blank line as git does, so the first one is the subject that is judged. The same rewrite fixes two false blocks that came from cutting the command at `;`, `&&`, `|` and newlines before reading the quotes: a message that contains one of them (`-m "feat: a; b"`), and the `-m "$(cat <<'EOF' ... EOF)"` form Claude Code writes most often, which was blocked with the garbage message `"$(cat` and is now judged by its body. A commit whose text is not on the command line is allowed, as before: `-F`, `-C`/`-c`, `--amend --no-edit`, the editor, `--fixup`/`--squash` (git writes the `fixup!` subject itself and `-m` becomes the body), and a message the shell computes (`-m "$MSG"`, `$(...)`, backticks). **Behavior change:** commands the hook used to let through are now blocked when their message is not a Conventional Commit: `-am`/`-vam`-style commits, `--message`, the second commit of a chain, and a commit after `VAR=value`.
- **`uds update --skills --commands` now updates both; it used to update one and say nothing about the other (found on Windows 11 in 6.14.0).** With both flags and `--apply`, only the commands ran: the Skills section never appeared, the Skills in the manifest stayed on their old version (one project: 51 commands updated, Skills still on 6.11.0), and the exit code was 0. With both flags and no `--apply`, only the Skills ran and `--commands` was dropped. The order of the flags made no difference. Cause: each of the two steps ended the process when it finished, so the other never started, and the no-`--apply` path returned right after the first. Now both run, Skills first and commands second whatever the order of the flags, each prints its own section, and the run ends with the worse of the two exit codes (a failure in either one is non-zero, and so is a failure the `--apply` reconciliation already recorded). A single scope (`--skills` or `--commands` alone) behaves and prints exactly as before, and `--plan --skills --commands` already planned both and is unchanged. **Who sees a difference:** anyone who passed both flags. Run `uds update --apply --yes --skills --commands` again; a project that has been through the broken run is not damaged, its Skills (or commands) are only behind. One thing this does not change: an `--apply` run with one scope that fails in the reconciliation still ends with exit 0, because that step has always ended the process with an explicit 0.

### Changed

- **Every hook that can block now needs a test that runs it the way the host does, and CI enforces it (`npm run check:hook-entry-tests`).** The new CI job `scripts/check-hook-entry-tests.mjs` derives the hooks UDS ships from the installer (the standards' `enforcement:` blocks, plus the Codex, Gemini and Antigravity adapters) and fails any hook that can block unless a test under `cli/tests` spawns the script, writes a host-shaped payload to stdin and asserts exit 2 (a stdout decision for Stop hooks). A shipped script that is not classified also fails. It is a static check with documented blind spots, and ships with a self-test and fixture tests. Its first catch was `validate-commit-msg.mjs`, which had no entry test; one is added. This is the check that the `mock-boundary` 1.3.0 rule above refers to. It runs in UDS's own CI and does not ship in the npm package.
- **The stable-release gate now also runs at publish time, and a stable release must equal its accepted preview (XSPEC-498).** The gate ran only inside `scripts/bump-version.mjs`, so a GitHub Release created any other way reached `npm publish` without it; 6.14.0 was published like that, with four fixes and a translation sync that its accepted preview (6.14.0-beta.15) did not have. `publish.yml` now runs `scripts/beta-acceptance/check-stable-gate.mjs` before `npm publish` for a stable version (previews are not gated), on a checkout with full history and tags. The gate gains a rule: HEAD may differ from the preview's tag only in the version files and the release records (the three CHANGELOGs, `docs/PRE-RELEASE.md`, the acceptance reports); any other changed file refuses the release and is listed, and a missing tag or a folder that is not a git repository is also a refusal. The version-file list moves to `scripts/lib/version-files.mjs`, which `bump-version.mjs` now writes from, so the writer and the gate share one list. **Who sees a difference:** maintainers cutting a stable release; adopters and CLI users see nothing.
- **Development dependencies are updated, and `npm audit` at high goes from 3 advisories to 0.** `cli/package-lock.json` only (`npm audit fix`): `vite` 8.3.0 to 8.3.5, `brace-expansion` 5.0.9 to 5.0.12, `source-map-js` 1.2.1 to 1.2.2, plus the `rolldown`, `postcss` and `nanoid` bumps they pull in; every changed package is a development dependency, so a user's install does not get any of it (#279). The Dependabot updates since 6.14.0 are `@commitlint/cli` and `@commitlint/config-conventional` 21.2.3 to 21.2.4 (root `devDependencies`, #275, #276), and `lint-staged` 17.5.1 to 17.6.0, `@vitest/coverage-v8` 5.0.3 to 5.0.5 and `@inquirer/prompts` 8.7.2 to 8.7.4 in `/cli` (#263, #261, #262). The three `/cli` updates changed `cli/package-lock.json` only: `cli/package.json` is identical to 6.14.0, so the version ranges a user's install resolves (`@inquirer/prompts` is a runtime dependency, range `^8.7.2`) are unchanged.

### Testing

- **The Windows CI limits are fixed for the stable-gate tests and the locale-install test.** Eight tests of `xspec-471-r5-stable-gate.test.js` that start `bump-version.mjs` more than once now share one named 120 s limit (four had timed out at the 30 s default on `windows-latest`: three counted in #284, one more in #286); each locale install of `init-every-declared-locale.test.js` gets its own folder named with its index, because `zh-cn` and `zh-CN` are one folder on Windows and default macOS and two installs raced in it (the setup now refuses names that collide when case is ignored, #280). Test-only; nothing a user runs changes.

## [6.14.0] - 2026-10-22

> **Stable Release**: everything in 6.14.0-beta.1 through beta.15 below, plus the fixes since beta.15 listed in this section. beta.15 was accepted on Windows, macOS and Linux (post-publish acceptance, 0 failed).

### Fixed

- **`uds update` no longer plans to delete CLAUDE.md when `manifest.integrations` is empty but the tool is still in use** ([#269](https://github.com/AsiaOstrich/universal-dev-standards/issues/269)). With `integrations: []` and `aiTools` naming `claude-code`, or a recorded block hash for CLAUDE.md, the plan said "integration no longer configured" while `uds check` reported the project compliant. The integrations are now derived from `aiTools` and the recorded block hashes when the list is empty or missing.
- **Removing an integration removes only the UDS block and keeps what the user wrote.** `uds update --apply` used to delete the whole integration file, including the user's own text around the UDS block. It now strips the marker block, deletes the file only when nothing else is left, leaves a file with no UDS block alone, and refuses a file with ambiguous markers.
- **In a Simplified Chinese `uds init`, the Chinese output-language option is labelled Traditional Chinese** ([#254](https://github.com/AsiaOstrich/universal-dev-standards/issues/254)). The option installs the only Chinese commit option UDS ships, which is Traditional; the label used to say Simplified Chinese. Simplified Chinese commits are available through the bilingual option. The `uds init` crash in the same report (`Cannot read properties of undefined (reading 'dump')`) was fixed earlier in 6.14.0 (XSPEC-482 R1).
- **`uds update` says why Antigravity is left out on a legacy user-only manifest** (XSPEC-486 R2).
- **The Claude Code plugin no longer loads README files as commands or as an agent, and its settings pass `claude plugin validate`.** A plugin install loaded every `.md` file under `skills/commands/` and `skills/agents/`, so `README.md` and `COMMAND-FAMILY-OVERVIEW.md` appeared as commands and `skills/agents/README.md` as an agent, and `.claude-plugin/plugin.json` failed validation because `repository` was an object. `skills/.claude-plugin/plugin.json` now lists the 51 commands and the five agents by file, `repository` is a string, and `marketplace.json` drops two `metadata` fields Claude Code does not read. Command names do not change (for example `/universal-dev-standards:commit`). `cli/scripts/check-plugin-manifest.mjs` now works out what an install loads and fails unless the plugin ships one complete form (every command or every skill) and no documentation file; `check-version-sync` and `bump-version` cover the new manifest. Checked on Claude Code 2.1.304: a headless session lists the commands under their old names and the five agents, and no README.

### Deprecated

- **The Claude Code plugin will install the SKILL.md skills in 7.0, and the command names will change.** In 6.x the plugin installs the older command files under `skills/commands/`, while `uds init` installs the 56 SKILL.md skills; 7.0 makes the plugin install the skills too, so `/universal-dev-standards:commit` becomes `/universal-dev-standards:commit-standards` and so on. Sixteen commands with no matching skill (`init`, `update`, `check`, `config`, `derive-*`, `reverse-*` and others) get skills before the switch.

### Changed

- **The self-adoption skill generator now derives `.agents/skills/` (Google Antigravity, which Codex reads too) as well as `.claude/skills/`, and the drift gate covers both (XSPEC-488 R3).** Antigravity reads project skills from `.agents/skills/`. A copy installed there once with `uds config --type skills --ai-tool antigravity` would have sat outside the "Self-Adoption Skill Drift Gate" and gone stale without anything turning red, so `scripts/generate-adoption-skills.mjs` writes it from `skills/` and `locales/zh-TW/skills/` like the Claude Code copy, `npm run check:adoption-skills` fails when either copy differs from its sources, and `--self-test` runs its arms against both. The content is the same as `uds` installs: the installer has no per-agent branch for skills, and installing antigravity, claude-code and codex into three empty directories with locale zh-TW differs only in the `agent` line of `.manifest.json`. Codex and Antigravity share the directory, so a directory is one target and its manifest says which agent it was adopted for (a manifest naming neither is "could not derive", exit 2). `scripts/self-adoption-skills-baseline.json` gets a `.agents/skills` entry (without it `check:trigger-surface` fails on "no baseline entry"), `check-docs-integrity.sh` skips `.agents/` like `.claude/` (it counted 465 link warnings in the copies against 22 without them), and `bump-version.mjs` regenerates both manifests. Only this repository changes; `uds init` and `uds config` behave as before.

## [6.14.0-beta.15] - 2026-10-14

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Fixes a crash of interactive `uds init` when Google Antigravity is selected (found by hand on 6.14.0-beta.14 in Windows), Windows path separators in `uds update` output, and the `--format both` plan (XSPEC-483). Contains everything in 6.14.0-beta.14 below.

### Fixed

- **`uds update --plan` no longer plans to delete the AI copy of every standard in a `--format both` project, and `uds init --format both` ends in the current form (XSPEC-483 R1-R3).** `--format both` puts the human copy (`.md`) and the AI copy (`.ai.yaml`) of every standard and option in `.standards/`, but the reconciler read `both` as one format, expected only the `.md` files and listed about 71 `.ai.yaml` files as "no longer selected"; `uds update --apply` on that plan would have removed half of the installed standards. The plan now follows the format the manifest records: `both` expects both files, and files are added or removed only when `format` really changes (`both` to `ai` plans the `.md` copies for removal, `ai` to `both` plans them for creation). Because the plan is right, the convergence step XSPEC-482 R6 had to skip for these projects runs for them too: a project `uds init --format both` just made previews as "No changes needed". A project 6.11.0 or 6.14.0-beta.14 made with `--format both` upgrades with every `.md` and `.ai.yaml` kept, and `uds update --rollback` restores the files it had. If you applied the old plan and lost the `.ai.yaml` copies, `uds update --apply` creates them again.

- **Interactive `uds init` no longer crashes on Google Antigravity, and no command asks for a user-level skills folder a tool does not have (XSPEC-486 R1-R3, found by hand on 6.14.0-beta.14 in Windows PowerShell).** Ticking Claude Code and Google Antigravity in "Which AI tools are you using?" ended at the skills-location question with `TypeError: Cannot read properties of undefined (reading 'replace')`, exit code 1 and nothing installed. Antigravity has a project-level skills folder (`.agents/skills/`) and, on purpose, no user-level one, but the question built a "User Level" choice for every ticked tool. It now offers the user level only for a tool that has such a folder; Antigravity gets the project level, pre-ticked like every tool's. `uds init --yes` never asks that question, which is why no earlier test went through it. The same class is closed where it could be reached: `uds init --yes --skills-location user`, `uds config --type skills --ai-tool antigravity --skills-location user` and a legacy manifest that records only `user` now leave Antigravity out and say why (use `--skills-location project` for it), the path table answers `null` and not `undefined` for a missing user-level folder, and "Reinstall declined Skills" in `uds config --type skills` now installs at the level you answer (it read `location`, a key the installer ignores). The tests type the interactive `uds init` (Claude Code + Antigravity, with the default, Manual and Hybrid release modes, and with every tool of the question ticked) and run the skills question for each tool of the path table.

- **`uds update --plan` and the error list of `uds update --apply` name skill and command files with `/` on Windows too (XSPEC-486 R4, found because two end-to-end tests have been red on windows-latest since XSPEC-482 reached main).** The standards rows of a plan read `.standards/testing.ai.yaml`, but the skill and command rows were built with `path.join` and read `.claude\skills\commit-standards` and `.gemini\commands\ac-coverage.toml` on Windows, so one plan, and one error list, mixed the two forms. Every project-relative path the reconciler prints now uses `/`. Pull requests run the end-to-end job on Ubuntu only, which is why the failure showed up only after a push to main; nothing else about the paths changes (a user-level folder is still printed as the absolute path it is).

## [6.14.0-beta.14] - 2026-10-13

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Replaces 6.14.0-beta.13, whose post-publish acceptance failed on 16 steps: one product regression (retired names kept when the project is current) and acceptance steps that still expected the behavior XSPEC-482 changed. Contains everything in 6.14.0-beta.13 below.

### Fixed

- **`uds update --apply` drops the skill and command names UDS cannot vouch for also when the project is current and the plan is empty (XSPEC-456 R4, found by the post-publish acceptance of 6.14.0-beta.13).** Since beta.6 `--apply` removed `_shared` and retired names from `skills.names` / `commands.names`, but only through the reconciler's own run, which happens when the plan holds an action. beta.13 made a project that `uds init` just made current (XSPEC-482 R6), so an empty plan became the normal case, took the "Everything is up to date" early return, and left those names in the manifest. The early return now drops them too, says how many, and still moves the recorded versions.

## [6.14.0-beta.13] - 2026-10-13

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Fixes what the beta.12 macOS and Linux retests of the untested items found (XSPEC-482 R1–R14).
>
> **Behavior changes:** `uds update --apply` now **exits 1** when any action failed; the pre-commit hook `uds init` writes runs `check --ci`, so it **refuses a commit** that edits an installed standard, and `uds update` replaces the older hooks that let everything through; `uds init --output-lang` **rejects** a value that has no option file; `uds release` prints in the display language (it printed Traditional Chinese in every language); `uds compile` **merges** into `.claude/settings.json` instead of replacing the entries of the events it touches; `uds audit --report` asks before sending in interactive mode.

### Fixed

- **Choosing the Manual or Hybrid release mode no longer crashes `uds init` and `uds config` (XSPEC-482 R1, found by the beta.12 macOS retest).** js-yaml 5 has no default export, but two dynamic imports still read `(await import('js-yaml')).default`: the interactive `uds init` rolled the whole install back with "Cannot read properties of undefined (reading 'dump')", and `uds config --type release_mode` threw after the manifest already said `manual`, leaving no `release-config.yaml`. Both use the module namespace now, `uds config` writes `release-config.yaml` before the manifest so a failed write leaves the manifest as it was, and a scan test fails if any source file reads that default export again. (6.11.0 had the same defect.)
- **Behavior change - `uds update --apply` exits 1 when any action failed, and names each failed skill with its path and cause (XSPEC-482 R2, R10).** It printed "Reconciliation completed with errors: N failed" and exited 0, so CI could not see it. A failed skills batch printed one `Unknown error` per skill, with neither a path nor a cause, and counted the skills that had installed fine as failed too; each action is now judged on its own and a failed one reads `<path>: <cause>`. A run with failures also says what it left behind (see the correction under 6.14.0-beta.12) and to run `uds update --apply` again.
- **Behavior change - the pre-commit hook runs `check --ci`, so it stops a commit that edits an installed standard (XSPEC-482 R3, macOS N3).** The hook ran `universal-dev-standards check` without `--ci`, which prints "issues" and exits 0 when a standard file was edited, so git never refused the commit. The block (husky and native hook alike) now runs `check --ci` and, when it fails, says the commit is blocked and how to restore the files.
- **`uds update` replaces the older pre-commit hooks that let every commit through, and `--plan` lists the swap (XSPEC-482 R5, Linux N2).** A project set up by UDS 5.x to 6.13.1 has `uds check 2>/dev/null || true` in `.git/hooks/pre-commit` (errors thrown away, "passed" always); one set up by a 6.14.0 beta has the block without `--ci`. When the file is byte for byte a text UDS wrote (compared with the files the published packages produce) it is swapped; a file that was edited is left alone, and the line that makes the check always pass is named with its number and what to write instead.
- **`uds uninstall` says what it did, leaves no empty tool folder, and removes the always-pass hook of a 6.11.0 project (XSPEC-482 R8, Linux N4 and macOS N11d).** It printed "folder kept" for `.gemini/commands/` and `.opencode/command/` after deleting both (the installation folder was compared with a trailing slash), so the empty `.gemini/` and `.opencode/` above them stayed. A native pre-commit hook that is exactly a text UDS wrote is removed even when an older UDS recorded nothing, instead of leaving a script that still prints "Pre-commit checks passed"; a hook the user added a step to keeps its step and is explained.
- **`uds compile` keeps your hooks and writes the format Claude Code documents (XSPEC-482 R4, macOS N4).** It replaced the whole entry list of every event it touched (a user's own `Edit` hook was deleted), wrote the matcher as an object (`{"tool":"Bash"}`) where `uds init --with-hooks` writes the string `"Bash"` (Claude Code documents the matcher as a string, https://code.claude.com/docs/en/hooks), and wrote entries for hook scripts that are not in the project. It now merges like `uds update --with-hooks`, reduces an object matcher to its tool name (and repairs entries an earlier compile left), and leaves out a standard whose hook script is missing, naming it.
- **A brand new project previews as "No changes needed" (XSPEC-482 R6, Linux N1).** `uds init` wrote the manifest in the 3.3.0 form and an integration block ordered differently from the one `uds update` writes, so the first `update --plan` listed changes and the first `--apply` rewrote the manifest and the standards index of GEMINI.md. `uds init` now runs the reconciler once, without a backup, so a new project is already in the current form (with `--content-layout layered` the generated layered files are left as they are).
- **`update --plan --commands` and `--plan --skills` agree with `update --plan` (XSPEC-482 R7, Linux N3).** `--plan --commands` said "51 command(s) would be reinstalled" for a project the other two called unchanged. Both now ask the reconciler which files differ, per installation, and call an installation unchanged only when none does.
- **`uds update --rollback --from <backup>` restores a named backup, including one an older UDS made, and the message gives the true reason it was left out (XSPEC-482 R11, macOS N7).** A backup made by UDS 6.11.0 records no manifest hash, so it can never be joined to the series after it; the second `--rollback` just redid the newest series and the message blamed "something else changed the project". The message now lists the older backups with their ids and says which of the two reasons applies.
- **`uds check --json` always prints one JSON document (XSPEC-482 R9, Linux N5).** It printed the human text unless `--standard` or `--i18n` came with it. The exit code is the one the text mode gives (`--ci` and a project with issues: 1).
- **The Claude Code commit hook and `uds simulate -s commit-message` read the same commit types (XSPEC-482 R12, macOS N8).** The hook kept a fixed list without `security`, while `simulate` reads the installed option files, so `security(auth): rotate keys` passed one and was refused by the other. The hook now reads the option files too (and accepts the breaking-change mark `!`).
- **Behavior change - `uds init --output-lang` rejects a value no option file exists for, and a Simplified Chinese project gets Simplified Chinese (XSPEC-482 R13, macOS N9, N10).** `klingon` and `simplified-chinese` were accepted and recorded with no option file installed; the error now lists `english`, `traditional-chinese`, `bilingual`. In a Simplified Chinese project the index block, the minimal reference and the standards index were Traditional Chinese sentences, the bilingual instruction read "English + 繁體中文", `uds update` rewrote the block as the bilingual heading, and the prompts of the `uds.project.yaml` step were English; all are Simplified Chinese now.
- **Behavior change - `uds release` prints in the display language, and `release verify` says it compares HEAD (XSPEC-482 R14a, R14b).** Every line was Traditional Chinese whatever `--ui-lang` or the project said (scripts that matched those Traditional Chinese lines must switch to `--ui-lang zh-tw`). The commit mismatch message said "git tag points to" and compared the current HEAD; it now says "the current HEAD is".
- **The MCP server answers `ping`, and a tool that fails answers with an `isError` result (XSPEC-482 R14c).** `ping` was "Method not found", and a tool error came back as a JSON-RPC error, which a model calling the tool cannot read as a tool result.
- **`UDS_NO_UPDATE_CHECK=1` stops `uds check` from asking npm and from writing `~/.uds/update-check.json` (XSPEC-482 R14e).** `check` queried the registry unless `--offline` was also given.
- **A spinner is switched off on a terminal that reports a width of 0 (XSPEC-482 R14f).** ora divided by the width while erasing, the spinner sat in that loop at full CPU, and the command never finished (a pty opened by `expect`, some CI runners).
- **Behavior change - `uds audit --report` shows the whole report and asks before sending it (XSPEC-482 R14g).** The interactive path went from "your comments" straight to a public GitHub issue under your account. `--yes` still sends without asking, and `--dry-run` still only prints.

## [6.14.0-beta.12] - 2026-10-12

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Fixes what the 6.14.0-beta.11 Windows retest still found (XSPEC-475 R6–R10).
>
> **Behavior changes:** `uds update --apply` now brings the skills/commands version and name records of the manifest in step with the files it rewrites; `uds simulate -s commit-message` judges by the CLI's current rules (and says so) when an installed option file is older than the one the CLI ships; `uds update --plan` / `uds check` / `uds audit --friction` list the recommended core standards that are not installed.

### Changed

- **Behavior change - `uds update --apply` records the skills and commands it rewrites, so one run is enough (XSPEC-475 R6, found by the beta.11 retest on Windows).** A plain `--apply` on a project set up by 6.11.0 rewrote about 200 skill and command files, but left `skills.version` / `commands.version` at the old version and `skills.names` without the skills it had added (`comprehension-ladder`), so `uds check` kept saying "Commands: v6.11.0 → v6.14..." until a second `uds update --skills` was run. The files were rewritten on purpose (the reconciler's job is to make the project match what this UDS ships), so the records were fixed, not the rewriting: after a clean `--apply`, the version recorded for skills and for commands is the one this UDS ships, and every name the run installed is added to `names`. The version records also move when nothing needed rewriting ("Everything is up to date", or a plan that holds only integration-file blocks), because the files are then exactly what this UDS ships. A run that has an error leaves the records alone, as before. *(Correction, 6.14.0-beta.13: that sentence said more than the code does. A run with an error does not advance the overall version record (`upstream.version`), and a skills or commands batch that failed keeps its old record; a batch that succeeded in the same run has already recorded its new version, and running `uds update --apply` again completes the rest. beta.13 prints this when a run has failures.)* If a script compared `skills.version` after `--apply` to detect that a second step was needed, it will find the shipped version at once.
- **`uds simulate -s commit-message` judges by the CLI's current rules when the installed option file is older than the one the CLI ships, and says so (XSPEC-475 R7, found by the beta.11 retest).** After upgrading the CLI and before `uds update --apply`, the installed `traditional-chinese` option file still listed Chinese types (1.0.0), so `feat(user): 新增部門端點` was judged non-compliant and `新增(認證): …` compliant - the opposite of the 6.14 rule, with no hint why. Now an installed commit-message option file whose `meta.version` is lower than the one this CLI ships is not used: the shipped file's types decide, and the output adds a `Note:` line ("The installed option file "traditional-chinese" is version 1.0.0, older than the 2.0.0 this CLI ships, so this message was judged by the CLI's current rules. Run `uds update --apply` ..."). An option file as new as the shipped one stays in charge, edited or not, and a file that has no shipped counterpart (a team's own) is read as before. **Transition period of the traditional-chinese change (the migration note of 6.14.0-beta.10):** between the CLI upgrade and `uds update --apply`, the verdict already follows the new rule (English type, Chinese subject); running `uds update --apply` makes the installed file say the same.
- **secret-management-standards 1.1.0 points REQ-003 at PSG-1 to PSG-3 of pipeline-security-gates (XSPEC-475 R10).** REQ-003 asks for pre-commit and CI secret scanners; how those scanners are run is governed by `pipeline-security-gates`, and the two standards did not point at each other from this side. REQ-003 now states the three rules in one paragraph (PSG-1 the scan output never contains the matched secret value, PSG-2 a scanner that cannot run blocks, PSG-3 red and green samples for rules the team writes itself), the integration section lists the cross-reference, and the AI-optimised YAML carries the same text, `references: [pipeline-security-gates]` and two examples. `.md`, `.ai.yaml` and the registry description are in step; the zh-TW translation is updated and stamped.

### Added

- **`uds update --plan`, `uds check` and `uds audit --friction` name the recommended core standards that are not installed, each with its install command (XSPEC-475 R9).** 59 core standards are not installed by `uds init`, and listing all of them in every plan would hide the few an adopter asked about (`turn-completion-integrity`, `pipeline-security-gates` were named in the Windows reports). A registry entry marked `"recommended": true` is listed one by one - "Recommended core standards, not installed (N)", then `uds update --apply --add-standard <id>` under each; `uds check` prints one line naming them; `uds audit --friction` has one LOW finding with the commands. The "Not listed above: N more" line stays and counts exactly what is not listed: the standards in categories `uds init` never installs, minus the recommended ones listed one by one above it. Listing is not installing: these are not in the set the old `uds update --yes` path installs, and no score or exit code changes. Two entries are marked today; the mark is one line in `standards-registry.json`.

### Fixed

- **`uds spec list` reads a status written on the same line as another field (XSPEC-475 R8, found by the beta.11 retest).** A header such as `**規格**: SPEC-002 ｜ **狀態**: Draft（驗收中）` (full-width `｜` or half-width `|` between the fields, in either order, English names too) showed "format: SDD (status not parsed)". Each piece of the line is now read as a field of its own. When a header still cannot be read, the sentence that says so no longer widens the Status column of every row (and the rule under it) - only that row is longer.

## [6.14.0-beta.11] - 2026-10-12

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Replaces 6.14.0-beta.10, whose post-publish acceptance failed on one step.

### Fixed

- **`uds run` no longer warns about a genuine trailing comment; it warns only when YAML cut the command short inside a quote (XSPEC-475 R5c, found by the post-publish acceptance of 6.14.0-beta.10).** The warning added in beta.10 fired for every unquoted value that had a space and `#` in it, so `test: dotnet test Tests.csproj  # 90 tests pass`, the supported way to comment a command, printed the dropped comment back and failed the acceptance step `beta6-run-dry-run` on all five platforms (the step requires the comment not to appear in the output). Now the warning appears only when what YAML kept has an unclosed quote, as in `build: node -p "'quoted # kept'"` (YAML keeps `node -p "'quoted`, the shell would have kept the `#`): it says which line of `uds.project.yaml` was cut short and to quote the whole value, in `--dry-run` and before a real run, and it never repeats the dropped text. A value whose kept part is complete is not reported, even when the text after the `#` was meant to be part of the command; quote such a value to keep the `#`.

## [6.14.0-beta.10] - 2026-10-12

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior changes:** the **traditional-chinese commit option now means an English type with a Chinese subject** (`feat(user): 新增部門端點`), and a Chinese type such as `新增(認證): ...` is judged non-compliant by `uds simulate -s commit-message`; `uds update --apply` no longer counts or deletes the `.uds-backup-*` folders an older UDS left in the project root; `uds release` subcommands take the release mode from the manifest's `options.release_mode` when `.standards/release-config.yaml` is missing (they used to fall back to `ci-cd`); `uds run` prints a warning when YAML drops text after a space and `#` in a command; `uds uninstall` removes the `.claude/` (or other tool) folder it leaves empty.

### Changed

- **Behavior change - the traditional-chinese commit option is "English type, Traditional Chinese subject" (XSPEC-475 OQ1, decided 2026-10-12).** `ai/options/commit-message/traditional-chinese.ai.yaml` (2.0.0) listed Chinese types (`新增`, `修正`, ...) while its human-readable twin `options/commit-message/traditional-chinese.md` and every adopter's commitlint `type-enum` already used English types, so the machine-readable option contradicted the project's own practice. It now lists the same types as the english option (`feat`, `fix`, ...) with Chinese examples (`feat(auth): 加入 OAuth2 登入`) and says the subject and body may be Traditional Chinese; the same holds for the generated integration text (`uds init` / `uds update` for a project whose `output_language` is `traditional-chinese`), the commit-standards skill, `core/commit-message-guide.md` 1.4.0 (Option B) and `docs/CLI-INIT-OPTIONS.md`. **Who is affected:** a project that wrote Chinese types (`新增(認證): ...`) will see `uds simulate -s commit-message` answer exit 1 with "Type "新增" is not one of: feat, fix, ... The type must be an English word from that list; only the subject may be Chinese". **Migration:** write the English type instead (`新增`→`feat`, `修正`→`fix`, `重構`→`refactor`, `文件`→`docs`, `樣式`→`style`, `測試`→`test`, `效能`→`perf`, `建置`→`build`, `整合`→`ci`, `維護`→`chore`, `回退`→`revert`, `安全`→`security`), and run `uds update --apply` (checked: it rewrites the installed option file and the generated AGENTS.md / CLAUDE.md commit text). The simplified-chinese extension text is not changed here.
- **Behavior change - `uds update --apply` counts only `.uds-backups/` toward its limit of five backups, and says what it removed and what it left (XSPEC-475 R2).** The limit used to count the new folder and the `.uds-backup-<time>` folders an older UDS left in the project root together, so a three-step upgrade of a project with four old backups deleted two of them without a word (found on Windows with beta.9; the project's CLAUDE.md says those files cannot be recovered from git). The old folders are no longer removed by the limit: after every backup step the output lists each one ("N backup(s) from an older UDS are still in the project root and were NOT removed by the limit") and suggests moving them out of the project yourself. A backup the limit does remove from `.uds-backups/` is named one by one ("Removed N old backup(s) beyond the limit of 5 in .uds-backups/"). `--rollback` still reads both places. If you relied on old-layout backups being thinned out, delete them by hand.
- **Behavior change - `uds release promote|deploy|manifest|verify` read the release mode from the manifest when `release-config.yaml` is missing (XSPEC-475 R4).** Only `.standards/release-config.yaml` was read, so a project whose `.standards/manifest.json` recorded `options.release_mode: manual` (or `hybrid`) but had no such file ran as `ci-cd` and `uds release verify` refused ("only in manual or hybrid mode") without saying that it had not found the file. The mode is now: `release.mode` of `release-config.yaml` when the file names one (it wins over the manifest); else `options.release_mode` of the manifest, with a line saying so; else `ci-cd`. A refusal now says which of the three decided and what was missing ("找不到 .standards/release-config.yaml ... 所以使用預設的 ci-cd"). Exit codes of `verify` are unchanged (0 verified, 1 failed, 2 could not verify). A project that had `manual` in its manifest and no config file can now run the manual-mode subcommands; one whose manifest says `ci-cd` behaves as before.

### Added

- **`uds open-work waiting` and `next-action` accept the project's own words for the "when was it asked" and "what is it waiting for" columns: `--asked-at-word` / `--waiting-for-word`, or `open_work.asked_at_words` / `open_work.waiting_for_words` in `uds.project.yaml` (XSPEC-475 R3).** A real carrier headed its columns `何時問` and `問什麼`; the fixed vocabulary did not hold them, so every asked-awaiting row failed and `waiting-on-reply` was 0. A declared word is plain text, any case, matched as a substring of a table header or an inline label; a blank one is refused with exit 2. The violation text now tells three faults apart: a field that was **not found** ("No column or label of this record is read as asked-at (headers seen: ...). Accepted: ... To declare your own word: ..."), a field that is **blank** (unchanged wording), and a value that is **not a date** (unchanged wording). The wording of the blank and not-a-date cases is exactly as before.

### Fixed

- **`uds simulate -s commit-message` read every non-ASCII type as "not in the form `<type>(<scope>): <subject>`", so an option file that allows a Chinese type could never pass, not even with its own example (XSPEC-475 R1).** The header pattern now reads a type made of any letters and asks the installed option files whether the word is allowed; the scope-lowercase rule applies only to letters that have a case (a Chinese scope passes, `Auth` and `API-認證` still fail).
- **`uds spec list` reads a Chinese status: `| 狀態 | Approved |` and `> **狀態**: Draft` (and `類型` for the type) (XSPEC-475 R5a).** They showed as "format: SDD (status not parsed)" and stretched the column.
- **`uds open-work next-action` no longer reports a slash command such as `/work` or `` `/sdd create login` `` as the missing absolute path `/work` (XSPEC-475 R5b).** It is a named command that is never looked up (counted as not-resolvable, not path-missing).
- **`uds run` warns when YAML dropped text after a space and `#` in an unquoted command (XSPEC-475 R5c).** `build: node -p "'quoted # kept'"` is valid YAML that ends at `node -p "'quoted` (6.14.0 reads the file as YAML; the shell would have kept the `#`). The warning is printed in `--dry-run` and before a real run, names the dropped text, and says to quote the whole value. A genuine trailing comment (`test: dotnet test X.csproj  # 90 tests pass`) is dropped as before and now also reported, because the two look the same in the file; a quoted value or a `#` with no space before it is not reported.
- **`uds uninstall` removes the `.claude/` folder (or `.codex/`, ...) it leaves empty (XSPEC-475 R5d).** After the skills folder was removed, an empty `.claude/` stayed in the project. A folder that still holds a file of yours is kept.

## [6.14.0-beta.9] - 2026-10-10

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior change:** `uds spec delete <id>` for a spec that does not exist now exits 1 at once, without asking first.

### Fixed

- **`uds spec delete` says a spec is not there before asking whether to delete it; `uds spec split` keeps the blank line before `**Confirmed**`; the error-exit gate hints of `uds check` and `uds update` follow the UI language (found in the 6.14.0-beta.8 macOS manual acceptance).** Deleting a spec ID that does not exist used to ask "delete it?" and, after a yes, print "Spec not found"; it now prints "Spec not found: <id>" and exits 1 without asking. The spec that `uds spec split` writes had `**Confirmed**: No` directly under its last acceptance criterion; the blank line between them is back. `uds check` ("[error-exit] No single-exit check for error messages") and `uds update` (the offer to write `scripts/check-error-exit.mjs`) printed their text in Traditional Chinese whatever the UI language; they now speak English, Traditional Chinese or Simplified Chinese like the rest of the CLI. The gate script itself (`templates/gates/check-error-exit.mjs`) still prints Chinese; that is not changed here.
- **CI: the post-publish acceptance waits for what `npm install` reads, and tries the install again when the version is not visible yet (XSPEC-471 R1).** Right after 6.14.0-beta.8 was published, `wait-for-npm.mjs` declared the version found on its 8th poll (the per-version document `/universal-dev-standards/6.14.0-beta.8` answered 200 and its tarball answered 2xx), and the very next `npm install universal-dev-standards@6.14.0-beta.8` failed in the first three jobs ("COULD NOT RUN | install failed", 0 steps run). `npm install` does not read that document: it reads the package document `/universal-dev-standards`, which was not yet updated. The wait now asks the package document for the version, then the tarball, then `npm view` through the same npm and registry setting the install uses; and `run.mjs` retries `npm install` (5 attempts, 5/10/20/40 s apart, none started after 180 s) when npm says E404 or ETARGET, printing each retry and noting the count in the report. Any other install error still fails at once. `--install-retries <n>` and `--install-retry-wait <sec>` set the limits. Maintainer tooling under `scripts/beta-acceptance/`; nothing of it is in the npm package.

## [6.14.0-beta.8] - 2026-10-10

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior changes:** `uds hitl check` refuses (exit 1) when no one can answer; `uds release verify` exits 1 on failure and 2 when it cannot verify; `uds release promote` no longer prints "✓" for things it did not do; `uds mcp serve --root` is removed; with no terminal, `uds spec delete/split` exit 2 and `uds spec create` exits 0; `uds uninstall` removes only files UDS wrote and you did not change.

### Added

- **CI: every command, subcommand and option of the uds CLI needs an acceptance step, and a step must read back an effect, not only an exit code (XSPEC-471 R2, R3).** `node scripts/beta-acceptance/check-cli-coverage.mjs` (CI job "Beta Acceptance Coverage") loads the real `cli/bin/uds.js`, records the commander program it builds (hidden commands, hidden options and aliases included; nothing is read from help text) and fails, naming each one, when a command, subcommand or option is used by no step of `scripts/beta-acceptance/steps.json`; it prints how many are used, exempt and missing. An item may be exempt only with an `exemptions` item `{"command": ...}` or `{"option": ...}` and a reason of at least 20 characters; a blank or one-word reason leaves the item missing. The gaps that existed when the check was added (31 commands and subcommands, 115 options) are listed in `scripts/beta-acceptance/coverage-baseline.json`, which only shrinks: a gap that is not in it fails, and an entry that a step now uses fails until it is removed (`--shrink-baseline`), so the file cannot rot; `--baseline-not-larger-than <ref>` fails a change that adds an entry. `check-steps.mjs` now also names a step whose `expect` has only an exit code, a step for a person included (`{"step": ..., "reason": ...}` exempts one). **Not verified**: the CI wiring was read by a YAML parser and by tests, not run by GitHub.
- **CI: after a release is published, the acceptance steps run against the published package on Windows, macOS and Linux (XSPEC-471 R1).** The new workflow `.github/workflows/post-publish-acceptance.yml` starts when "Publish to npm" finished successfully for a release (or by hand with `workflow_dispatch` and a version, to test any published version), polls the registry until the version and its tarball can be fetched (`scripts/beta-acceptance/wait-for-npm.mjs`; if it never appears the job says "package not published, not a platform failure" and does not wait a fixed time from the release event), then runs `run.mjs --non-interactive` on `ubuntu-latest`, `macos-latest` and `windows-latest` (the last one from PowerShell, cmd and Git Bash). Each job writes its counts to the job summary (`ci-summary.mjs`: passed, failed, manual items not confirmed, every failed step), goes red on any failed automated step, and uploads its report as an artifact. `node scripts/beta-acceptance/fetch-ci-reports.mjs --version <version>` downloads the artifacts with `gh` into `scripts/beta-acceptance/reports/<version>/`; CI never commits to `main`; fetched files are named `<label>__<original name>` because the three Windows jobs can finish in the same second. It does not touch `publish.yml`. Because one platform can now have several reports, the "verified on" block of `docs/PRE-RELEASE.md` takes the newest run of each label and shows the worst of them (with one label nothing changes).
- **CI: `scripts/bump-version.mjs` refuses a version with no pre-release mark unless the latest preview of it was accepted on all three platforms (XSPEC-471 R5).** Before it changes a file, it checks that `scripts/beta-acceptance/reports/<preview>/` holds a report from Windows, macOS and Linux that came from the published package (a report made with `--local-bin`, `--source` or an injected installer does not count; when a platform ran from several shells, every shell is read and the worst one decides), that no automatic step failed in any of them, that `check-cli-coverage.mjs` and `check-steps.mjs` are green and `coverage-baseline.json` is empty, that every step of the current `steps.json` is in those reports (a step added after the preview was published needs a newer preview), and that no `steps.json` exemption says a feature is "known broken" (R4's wording; `已知壞掉` is read too). Everything that is missing is listed in one refusal, and the exit code is 1. Manual steps nobody confirmed are listed and never block. Preview versions are not checked. There is no switch to skip the gate, not even `SKIP_BUNDLE_PARITY`: a patch is released as a preview first, and the post-publish acceptance then runs by itself. The rules are in `scripts/beta-acceptance/lib/stable-gate.mjs`.

### Changed

- **Behavior change — `uds release verify` now ends with exit code 1 when verification fails, and 2 when it could not verify (XSPEC-471 R4).** It printed "Manifest 驗證失敗" and still exited 0, so a script or CI step that gates a release on it read every failure as a pass. Exit 0 means the manifest verified. Exit 1 means the commit or the artifact checksum is not what the manifest records. Exit 2 means nothing could be verified: no `build-manifest.json`, one that is not valid JSON, an `--artifact` file that is not there, or a release mode (`ci-cd`) that has no `verify`; it is the same split as `uds hitl check` (1 = the answer is no, 2 = no answer). A missing staging result stays a warning and does not change the exit code. If a script relied on `uds release verify` always exiting 0, handle 1 and 2.
- **`uds release promote <version>` no longer prints "✓ 晉升紀錄建立" and "✓ Git tag" for things it did not do (XSPEC-471 R4).** The command writes no promotion record and creates no tag; it only prints. A person who trusted the check marks could deploy a version that was never tagged. It now says "這個指令不會建立晉升紀錄，也不會建立 Git tag" and lists the next steps for you to run, including `git tag v<version>`. No behaviour was added: it still writes nothing and tags nothing.
- **Behavior change — the `--root <path>` option of `uds mcp serve` is removed (XSPEC-471 R4).** It was accepted and stored but nothing read it, so `--root /elsewhere` changed no answer while looking as if it chose where the standards come from. The server reads the files UDS ships from the installed package, as before. `uds mcp serve --root <path>` now stops with `error: unknown option '--root'` and exit code 1; remove the option from any MCP client configuration that passes it.

### Fixed

- **`uds mcp serve`: `get_design_standards` and the DESIGN.md template fallback of `get_design_token` answered with ENOENT in every installation (XSPEC-471 R4).** The server looked for the files UDS ships four folders above `cli/src/mcp/`, which is outside the repository and outside an installed package. It now looks in the package's `bundled/` folder, or one level above `cli/` in a checkout. The unit tests replace the file system, so they never saw it; a new end-to-end test starts the real `uds mcp serve` and reads the answers.
- **`uds release deploy <env>` refused every environment in a project whose `release-config.yaml` UDS itself generated (XSPEC-471 R4).** `uds init` and `uds config` write `release.environments` as objects (`- name: staging`); the check compared the typed name with those objects, said "unknown environment" and listed `[object Object]`. Both the object form and plain names are read now.
- **`uds agent list` and `uds agent info` showed an empty description and no expertise, tools or skills (XSPEC-471 R4).** The agent files are YAML (`description: |`, lists); the reader took one `key: value` line at a time and saw the description as `|`. The front matter is parsed as YAML now.
- **Behavior change — `uds hitl check` no longer ends with exit code 0 when it could not ask (XSPEC-471 R4).** With no terminal to answer on and no `CI` variable, a risky `--op` opened a prompt that never got an answer, printed a stack trace and exited 0, which a script reads as "approved". It now prints "Blocked (Safety First)" and "Denied" and exits 1, the same as under CI. `uds hitl check` without `--op` exits 2 (it exited 0).
- **`uds list` showed 81 of the 163 standards it counted, and refused `--category core` (found while writing the acceptance steps for XSPEC-471 R4).** The "Total" line counted every standard in the registry, but the listing walked a fixed list of five categories, so the 82 standards in the categories `core`, `testing`, `security`, `deployment` and `operations` were counted and never shown, and `uds list --category core` answered "Unknown category". The listing now shows every category the registry holds standards for, with a heading and a count each, so the numbers in the headings add up to the Total; the five categories are declared in `cli/standards-registry.json` (with a line saying they are not installed by `uds init` and are added by id with `uds update --apply --add-standard`), and a category the registry gains later is listed under its own key instead of being dropped. The "valid categories" hint lists all ten. `npm test` now fails if the headings and the Total disagree.
- **`uds quickstart`, `uds spec create`, `uds spec delete` and `uds spec split` ended on a Node stack trace with exit code 0 when nothing could answer their question (found while writing the acceptance steps for XSPEC-471 R4).** Run with no terminal (an AI assistant, CI, a pipe), they drew the question and then died on `ExitPromptError`, and the run looked like a success. `uds update` and `uds uninstall` were fixed the same way earlier. Now: `uds quickstart` prints all four workflows with their commands (the guide's whole job); `uds spec create` without `--yes` keeps the spec it already wrote as a draft and says how to confirm it (exit 0); `uds spec delete` without `--yes` deletes nothing, says to re-run with `--yes` and exits 2 (was 0); `uds spec split` changes nothing, says to run it in a terminal and exits 2 (was 0). With a terminal nothing changes.
- **`uds uninstall` no longer deletes skills and commands you wrote yourself, or files you added to `.standards/` (XSPEC-471 R4).** It removed the whole skills folder of each installation (`.claude/skills/`, `.opencode/skill/`, ...), the whole commands folder and the whole `.standards/` folder, so a skill of your own that sat there, or a notes file you kept in `.standards/`, went with the UDS files. It now removes only the files the manifest records and that are unchanged since UDS wrote them, keeps a UDS file you edited (and says so), and removes a folder only when nothing else is in it. This is the rule `uds uninstall` already followed for hook scripts and integration files. A project whose manifest records no file for an installation (an older UDS) keeps that installation's files and says why. Found while writing the acceptance step for `uds uninstall`.
- **The acceptance step `init-locale-pack-missing-is-said` failed under `run.mjs --local-bin cli/bin/uds.js` on any checkout that had run `prepack` (XSPEC-471 R5).** It told a published package from a source checkout by whether `cli/bundled/` existed, but a source checkout has that folder after `prepack` too, so the copy "without the zh-TW skill texts" was built in the repository root, where `skills-installer.js` found `locales/zh-TW` anyway and installed Chinese skills. The step now asks whether `locales/zh-TW` sits beside `cli/`. The published package was never affected, and neither was `uds init`.

## [6.14.0-beta.7] - 2026-10-08

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior changes:** `uds init` and `uds init --yes` install the UDS skills into the project; the command-contract step of `uds init` keeps the rest of `uds.project.yaml`; `uds skills` output text changed; `uds open-work next-action` exits 0 (was 1) when the only violations were "asked, awaiting a reply" rows that OWT-022 finds complete.

### Added

- **`uds update` now says which standards UDS ships and the project does not have, and `--add-standard <id>` installs them (XSPEC-458).** A project set up by an older UDS only keeps what its manifest lists, so `uds update --apply` reported "up to date" while a standard added since (for example `open-work-tracking`) was never installed — and nothing said so. Now: `uds update --plan` ends with "Available upstream, not installed (N)", grouped by category, or says "none"; `--apply` ends with the count and the command; `uds check` prints one line, "N upstream standard(s) not installed"; `uds audit --friction` lists one low-severity finding. None of these changes a plan's actions, a verdict, an exit code or `uds audit --score`. `uds update --plan|--apply --add-standard <id>` (repeatable) installs a standard and records it in `manifest.standards`, so it is not deleted as surplus by the next `--apply`; one `--rollback` removes it again. An unknown id exits 1 and lists the nearest ids; an installed id says so and exits 0; `extension`, `integration` and `template` entries (installed through language, tool and template choices) are refused with the reason. "Available" means a `reference` or `skill` standard with a source file in the project's format and no file of that name in the manifest — one definition shared by the older `uds update` path, `--plan`/`--apply`, `check` and `audit`. Standards in the other categories (`core`, `testing`, `security`, `deployment`, `operations`, …) were never installed by `uds init` and are counted in a line, not listed; they can still be chosen by id. Rules and the dead manifest fields (`level`, `profile`) are in [docs/AVAILABLE-STANDARDS.md](docs/AVAILABLE-STANDARDS.md).
- **CI: a standards orphan matrix (XSPEC-458 R4).** `npm run check:orphan-matrix` gives each of the 163 registry standards five yes/no columns (installed by `uds init`, named by the generated index, wrapped by a skill, checked, called by a workflow, hook or skill) and fails on a standard with all five empty and on a `check-*` script nothing calls. The first run found 78 orphan standards and 2 uncalled check scripts; they are listed, each with a reason and an owner, in `cli/scripts/orphan-matrix-allowlist.json`, which expires on 2026-12-31 and fails when an entry stops being a finding. A new upgrade test runs the current CLI against the manifest a real 6.11.0 wrote.
- **`open-work-tracking` 1.2.0 — "not yet asked" and "asked, awaiting a reply" are now two named states, and a hand-written row is allowed for facts nothing can derive (OWT-020–OWT-026, XSPEC-459).** A message drafted and never sent looked the same as one sent and unanswered, and a fact the assistant could not observe (was it sent, did they reply, was it approved) had no sanctioned place to be written. OWT-020–OWT-022 name `not-yet-asked` (it must name its draft or action) and `asked-awaiting` (it must carry `asked-at`, what it waits for, and its release); a waiting item in neither is named one by one and never counted as done. OWT-023–OWT-026 admit a hand-written row only for such facts, with `observed-by`, `observed-at` and a value of `yes`, `no` or `unknown` — `unknown` is counted and shown apart and is never complete, every observation's age is printed, and one older than the threshold is reported as stale and never confirmed. The exception does not reach what version control, a spec marker or a CI result determines. All seven requirements are `warning`; the vocabulary (English and Chinese) and the 7-day stale default are uncalibrated; and a check decides that the fields exist and are well formed — never that an observation is true. The "hand-written state file" row of the not-adopted table is rewritten to say exactly this; OWT-003 is unchanged.
- **`uds open-work waiting` and `uds open-work observations`** — the reference checks for them. `--now` injects today's date (a rule never reads the clock), `--stale-after` declares the threshold, and exit codes are those of the other `open-work` commands: 0 no violation, 1 violation (a `warning`-level violation too, as for OWT-019), 2 cannot decide. `uds open-work self-test` now runs a violating and a satisfying sample for each of OWT-020–OWT-026. `next-action`, `revision` and `separation` print exactly what they printed in 1.1.0 (compared byte for byte over 21 runs on 16 carriers, Chinese-header tables included).
- **`uds check` warns when UDS skills are installed twice (XSPEC-462 R2).** With UDS skills in the project (`.claude/skills/`) and the UDS plugin installed from the Claude Code marketplace, Claude Code lists every skill twice (`/commit` and `/universal-dev-standards:commit`) and puts each skill's name and description into context on every turn. `uds check` now says so and says how to keep one of the two. Information only: it changes neither the verdict nor the exit code, and it says nothing when either side is missing or `~/.claude/plugins/installed_plugins.json` cannot be read.
- **CI: the plugin settings may not claim a wrong number of skills (XSPEC-462 R3).** `npm run check:plugin-manifest` fails when a description in `.claude-plugin/plugin.json`, `marketplace.json` or `README.md` names a skill count that differs from the folders under `skills/` that hold a `SKILL.md`. A description with no number passes.
- **Docs: "How to install skills" in `docs/user/GETTING-STARTED.md` (XSPEC-462 R3).** The two ways side by side with their limits, why `uds check` and `uds update` suggest `uds update --apply --skills`, and what to do when both are installed (English, Traditional and Simplified Chinese).
- **`pipeline-security-gates` 1.1.0 — the pre-commit secrets scan now states the scanner's own three behaviours (PSG-1 to PSG-3, XSPEC-463).** The standard said what the gate scans and blocks; it did not say how the scanner itself must behave. New in section 1.1: PSG-1 (MUST) the scan output — terminal, CI log, report file — never contains the matched secret value, only file, line and rule name; PSG-2 (MUST) a scanner that cannot run (missing binary, unreadable or invalid config, timeout, unexpected exit) is a gate failure and blocks, never swallowed by `|| true` or `2>/dev/null`; PSG-3 (SHOULD) every detection rule the team wrote itself has one red and one green sample that run in tests. Each comes with a three-line procedure the adopter runs on their own gate; the PSG-1 procedure first requires proof that the gate really blocked, so a sample no rule matches cannot pass it. Tool notes carry only what was read in the vendor's own documentation: for gitleaks, the README (read 2026-10-07) prints a `Secret:` line in its sample output without `--redact`, and lists exit code 1 for both "leaks" and "error"; for detect-secrets and trufflehog the standard says "adopter must confirm". UDS ships no scanner and has none in its own CI or hooks; that is stated in the standard. Machine-readable: `gate_positions.pre_commit.output_redaction`, `.scanner_failure` and `.custom_rule_samples` in the `.ai.yaml`; the registry description and both translations are updated, `meta.updated` is stamped 2026-10-07.
- **`open-work-tracking` 1.3.0 — a wait can name an object in another project, and a project this machine cannot see is counted apart (OWT-027–OWT-029, XSPEC-460).** Projects that depend on each other had no way to say "this item waits for what that project produces". OWT-027 lets a release condition be `<project>:<object>`: the project is a **logical name** (`uds`, `vibeops`), never a directory, the object is a file path, a test name, a command, a requirement identifier or a version-control tag, and a carrier that holds a machine-specific absolute path (a home or volume directory, a drive letter, `~/`) or a path that leaves the other project is a violation. Where a name lives on a machine is declared outside the carrier. OWT-028: for each such condition `uds open-work waiting` says one of four things, counted apart: **released** (the path or tag exists there now), **not yet released**, **not visible from here** (the project is not on this machine, its directory is missing, or its git tags cannot be read: not released and not zero) or **needs a person** (a test name, a command or a requirement identifier in another project has nothing a check can read). It reads this machine's files and git only; no network. An item that waits for another project's object is exempt from OWT-020's "has it been asked" and is counted on its own line (`waiting-cross-project`). OWT-029 says the record of such work lives in a version-controlled repository every involved project's sessions can read, not only in one person's AI-tool memory; the check does not decide where a carrier is kept. This covers one person's sessions on one machine; sharing across people is not decided. All three are `warning` and uncalibrated.
- **`uds open-work waiting --root NAME=DIR` (repeatable) and `open_work` in `uds.project.yaml`.** The single `--root DIR` it always took behaves exactly as before (compared byte for byte with a frozen capture of the 1.2.0 checker over 14 runs; a second plain `--root` is now refused instead of misread). `--root NAME=DIR` says where another project lives; `open_work.projects` in `uds.project.yaml` says the same without typing it, relative directories resolved against that file, and the command line wins for a name given in both. A readable file whose `open_work` section is malformed stops the command with exit 2; a file that cannot be read at all is noted and the command goes on. The same `open_work` section holds `next_action_words` (below), so one settings namespace serves both.
- **`uds open-work next-action` reads more of the words people use for "next action", lets a project declare its own, and says why it exited 2 (XSPEC-461).** A user whose carrier kept one table per status got exit 2 without being told why. `下一個動作`, `下一個步驟` and `接下來要做什麼` are now read, in the same one list that is read as a heading, a table header and an inline label. `待辦`, `後續`, `Next`, `TODO`, `Action` and a bare `接下來` are deliberately **not** added (they also head columns that are not the next action), and a regression test pins that. `--next-action-word <word>` (repeatable; also on `separation`) and `open_work.next_action_words` in `uds.project.yaml` add words to the same list; a word is plain text, any case, never a pattern, and a blank one is refused with exit 2. When no field is found the exit code is still 2, and the text now lists, per carrier, the table headers and headings it saw (about 20, then "and N more"), the words it recognises (declared ones apart), how to add one, and whether the carrier has tables with no matching header or nothing to read at all. `glab` and `dotnet` are now built-in commands (a user's `glab mr merge 486` was read as naming nothing); `go`, `make` and `sh` deliberately are not. `--command-word <program>` (repeatable) and `open_work.command_words` add programs, and both `next-action` and `waiting` read them — `waiting` used to ask "does this draft name an action" without them. `next-action` now also says which directory a path was looked up under and whether it came from `--root` or is the current directory, says so when the carrier is outside every git repository and no `--root` was given, and splits `named-unresolved` into `path-missing` (looked up, not there) and `not-resolvable` (a command, a test name or a requirement identifier, which is never looked up); the old counts line is unchanged and the two new numbers sum to it. Every other `next-action`, `revision` and `separation` output on an existing carrier is unchanged: the 1.1.0 capture is still compared byte for byte, with the added lines taken out, and only its two exit-2 "no field found" cases grew, with the old text still their beginning.
- **Boundary notes in `developer-memory` and `project-context-memory` (both 1.2.1, XSPEC-460 R5).** Personal, cross-project, identifiable facts (who owns what, how to reach an environment) are not memory entries here: they belong in the user's own AI-tool memory. Coordination between projects (who waits on whom) is open work, not memory, and points to `open-work-tracking`. The zh-TW and zh-CN translations of both standards were already behind (1.0.0 and 1.1.0) and still are; only this section was added to them.
- **`uds check` warns when a personal skill has the same name as a UDS skill installed in the project (XSPEC-465 R1).** Claude Code runs one skill per name and ranks personal skills (`~/.claude/skills/`) above project skills (`.claude/skills/`, where `uds init --skills-location project` and `uds update --apply --skills` put the UDS skills), so an adopter's own `plan`, `push` or `commit` silently replaces the UDS one: no error, no message. `uds check` now compares the two folders, names each pair, says that the personal one runs, and says how to fix it (rename your skill, or delete the UDS one); `uds init` and `uds update --apply --skills` print the same warning at the end of the install. A name is the `name:` in the `SKILL.md` frontmatter or the folder name when there is none, and both are compared (the folder name also invokes a skill). Information only: it changes neither the verdict nor the exit code, with or without `--ci`; a personal folder that is missing, not a folder, unreadable or holding a broken `SKILL.md` prints nothing and fails nothing; UDS's own user-level copies (`~/.claude/skills/.manifest.json` with source `universal-dev-standards`) and a project that is the home folder are left out. **It cannot see the enterprise level, or personal skills added after it ran, and the text says so: no warning does not mean no collision.** Plugin skills (`/<plugin>:<skill>`) and `.claude/commands/` files are not listed. (English, Traditional and Simplified Chinese.)
- **Docs: "When a personal skill has the same name as a UDS skill" in `docs/user/GETTING-STARTED.md`, and naming rule 6 in `skills/SKILL_NAMING.md` (XSPEC-465 R3).** Which skill runs when a name appears in more than one place (Claude Code skills documentation, read 2026-10-07), what that means for the UDS skills with general names (`plan`, `push`, `sweep`, `orchestrate`), how to see it with `uds check`, and how to fix it. UDS does not rename the shipped skills for this (a rename would break every existing call); new skills should avoid a single general word. (English, Traditional and Simplified Chinese; the naming rule is in Chinese like the file.)
- **`open-work-tracking` 1.4.0 — an item that was asked and is awaiting a reply is judged by OWT-022, not by OWT-019 (XSPEC-464).** A user kept 14 of 17 next actions as "wait for the other side's reply, wait to schedule, wait to revoke"; `uds open-work waiting` accepted those rows and `uds open-work next-action` rejected the same rows, because "wait for the reply" names no file, command, test or identifier. Now a row that is `asked-awaiting` and that OWT-022 finds complete (a real `asked-at` that is not in the future, what it waits for, what releases it) is a fourth outcome of OWT-019, `waiting-on-reply`: not a violation, not counted as named, not counted as complete, listed in its own section with its age and marked STALE past `--stale-after` (default 7 days, uncalibrated). It is not a hiding place: a row missing any of the three, a `not-yet-asked` row, a row in another state, a next action written as a heading section and a carrier with no status column are judged exactly as before. `next-action` reads the row's state through the same function `waiting` runs, so the two cannot disagree about a row; a self-test arm and a property test over English and Chinese rows hold that. `uds open-work next-action` takes the new options `--now` and `--stale-after`; `waiting-on-reply=N` is appended to its counts line only when N is not 0. No new requirement identifier. The frozen 1.1.0 and 1.2.0 captures still match, byte for byte. The check decides only that the three fields exist and are well formed; it cannot decide that the request was really sent.
- **`open-work-tracking` explains that the OWT-007 summary can be printed by a program and the full list fetched on demand (XSPEC-465 R2).** OWT-007 never said who produces the summary or how long it is. The new subsection says the cheap way (a program prints a short summary at the end of the turn; the full version is produced only when asked, so the model spends no tokens) and the expensive way (the model writes a complete table into every reply, valid but not required), keeps OWT-008 and OWT-009 for the first, suggests a vocabulary for the summary (waiting on a decision, on an outside reply, on CI, due on a fixed date, unattended) as a suggestion, and says plainly that UDS ships no program that produces such a summary and that nothing here checks one exists. No new requirement identifier and no new check.
- **Beta acceptance: one program runs the acceptance steps on each machine against the published package (XSPEC-469 R2, R3).** `node scripts/beta-acceptance/run.mjs --version <version>` installs that version from npm into a throwaway folder (not the repository source), runs the steps of `scripts/beta-acceptance/steps.json` that apply to the machine's OS — each in its own folder with its own throwaway home, never the real one — and writes a Markdown report to paste back and a JSON report to compare: OS and version, shell, Node and npm versions, the Windows console code page ("取不到" and why when it cannot be read, never blank), the UDS version, and for each step pass, fail, skipped (other platform) or unconfirmed, with a summary of its output. It uses only the Node standard library and starts programs without a shell, so the same line works in PowerShell, cmd, Git Bash, zsh and bash. It is maintainer tooling and is not part of the npm package. Exit 0 means something passed and nothing failed; 1 a step failed; 2 it could not run (install failed, another version installed, a malformed steps file); 3 zero steps passed — a run that tested nothing is never a pass. A step that needs a person's eyes (for example Chinese text in a cp950 console) is asked in the terminal or read from `--answers`; with no answer it is recorded as "unconfirmed" and is not counted as passed. `steps.json` has one or more steps for every entry below, and for the fixes of beta.6, which have never run on Windows. The steps were checked against the sources of beta.6 and of `main` (the feature steps fail on the first and pass on the second) and, once, against the real published beta.6 on macOS. **Not verified**: no step has run on a real Windows machine yet; the beta.7 runs are the first.
- **CI: every `[Unreleased]` entry needs an acceptance step, and `docs/PRE-RELEASE.md` is generated (XSPEC-469 R1, R5).** `node scripts/beta-acceptance/check-steps.mjs` (CI job "Beta Acceptance Coverage") fails, naming the entry, when an Added, Changed or Fixed entry under `[Unreleased]` has neither a step in `steps.json` nor an `exemptions` item whose reason says why it has no user-visible behavior. A step names its entry by how the entry begins (at least 20 characters): rewording the end of an entry changes nothing, rewording its start turns both the entry and the step red, each named. `generate-pre-release.mjs` writes the "What to test" list of `docs/PRE-RELEASE.md` from `steps.json` (the list is no longer typed by hand) and the "Verified on" table only from the JSON reports in `scripts/beta-acceptance/reports/<version>/`: a platform with no report says "Not yet verified", and a report from `--local-bin`, `--source` or an injected installer, from another version, or from a run that tested nothing never fills a cell. `--check` (the same CI job) fails when the document differs from what it would write.
- **CI: the end-to-end tests run on ubuntu, windows and macos when `main` is pushed (XSPEC-469 R4).** They ran only for pull requests and only on Ubuntu, and the Windows job ran the unit tests alone. A pull request keeps Ubuntu only, and only when `cli/**` changed. A run for a push to `main` is no longer cancelled by the next push (a pull request run still is), because a cancelled run is as little a pass as a skipped one. The four tests that run `scripts/check-*.sh` with bash call `ctx.skip()` on Windows; the job's last step (`scripts/ci-vitest-summary.mjs`) writes how many tests ran, passed, failed and were skipped into the job summary, and fails when none ran (skipped is not passed). **Not verified**: the workflow was read by a YAML parser and by tests, not run by GitHub, and `actionlint` was not available; the first push to `main` is the first run, and a test that fails only on Windows or macOS will turn it red then.
- **`check-anti-fake-tests` also names a test whose expected value is not independent of the code under test (XSPEC-470 R1).** `full-coverage-testing` called a test a tautology only when it could never fail (`expect(true).toBe(true)`). A test whose expected value comes from the code it tests passes just as surely: `expect(total(items)).toBe(total(items))`, or `expect(total(items)).toBe(items.reduce((s, i) => s + i.price, 0))`, which is the same arithmetic typed a second time and agrees with a wrong implementation. The scanner `uds init` writes to `scripts/check-anti-fake-tests.mjs` now reports both shapes as `tautology` (JavaScript/TypeScript: `toBe`/`toEqual`/`toStrictEqual`, chai `to.equal`/`to.eql`, node `assert.equal`/`strictEqual`/`deepEqual`/`deepStrictEqual`): the same call with the same arguments on both sides, and an expected value that runs the call's own input through `reduce`, `map`, `flatMap` or `filter` with a callback that uses nothing but its own parameters and holds no literal; only the text of the assertion is read, so a name set on an earlier line is never looked through. `--json` carries `forms` and the line of each assertion. **It stays silent when it cannot tell**: a before/after comparison of state, a comparison against a second implementation, two calls compared in a test whose name says determinism, idempotence, caching or identity, a lookup in a fixed table (`ids.map(id => PRICES[id])`), a pick by a literal (`users.filter(u => u.id === 2)`), a call inside the call (`render(now())`, `parse(serialize(rows))`), a callback that only returns or shallow-copies its parameter (`rows.map(r => r)`, `users.map(u => ({ ...u }))`, `pairs.map(([k, v]) => [k, v])`), a value saved before an action and compared after it (`const before = items.map(...); freezeCart(items); expect(pricesOf(items)).toEqual(before)`), a value under test that is a property of the result (`sortUsers(users).length`), a call with no argument, a `new` expression, a negated matcher, and a test that also has an assertion that is not one of these (the same "only assertions" rule as `expect(true).toBe(true)`). On this repository's own 297 test files (4,200 tests) it reports nothing new; a first draft that treated a name set earlier as "the same call" reported 6 tests, all legitimate before/after or determinism checks, which is why it now reads only what is written in one statement. `full-coverage-testing` 1.3.0 now defines the second kind of tautology as "the assertion's oracle is the implementation itself", pointing at `verification-oracle` instead of defining independent truth a second time, with a worked example and the questions a reviewer asks about the cases a script cannot decide; the scanner's self-test gained the new shapes and their look-alikes, so a weakened copy of the scanner exits `2` instead of running. **Who sees a difference:** a project whose `scripts/check-anti-fake-tests.mjs` is written by `uds init` after this release; an existing file is never overwritten, so copy `templates/gates/check-anti-fake-tests.mjs` over yours to get the rule. It warns by default; with `"mode": "block"` in `.standards/test-policy.json` a new finding can stop a commit. **Two costs we accept:** a differential test that uses a reference implementation as its oracle looks exactly like the textbook example and is named (add one assertion against a hand-computed literal, or list the file under `ignore`); and the rule is easy to get around (wrapping the value under test in `Number(...)`, adding `.valueOf()` or `[0]` to it, or passing `items.slice()`; the same on the expected value is still named), so it is a prompt for the reviewer, not a gate against deliberate avoidance. **What to do:** replace the repeated call or the re-typed arithmetic with a literal or a hand-computed example; a comparison that is on purpose belongs in a test named for it. (XSPEC-470 R1)
- **`code-review-checklist` 1.6.0 and the PR templates ask every change to state its merge danger: a two-way or one-way door, and the blast radius in one word (XSPEC-470 R2).** A two-way door can be taken back easily after merge; a one-way door cannot, or only with difficulty (a data migration, a deletion, a changed default behavior, a changed exit code, a renamed public interface). The new checklist item 11 and the reviewer and author steps say a one-way door must be known to whoever decides to merge **before** the merge; the `pr-review` option template (1.1.0) and this repository's own PR template carry the field. The checklist also asks reviewers whether a test's expected value is independent of the code under test. **Who sees a difference:** anyone who copies the `pr-review` template or reads the checklist; nothing is enforced by a program. **What to do:** add the field to your PR template if you want it. (XSPEC-470 R2)

### Changed

- The older `uds update` message "N new standard(s) available for your level" no longer mentions a level: there is no level rule (the manifest's `level` is a leftover that nothing reads).
- `uds audit --report` does not put the "available standards not installed" finding forward as feedback for the maintainers.
- **Behavior change — `uds skills` output text changed (XSPEC-462 R1).** Project-level and user-level installations are no longer labeled `(deprecated)`, the plugin is no longer labeled `(recommended)`, and the "Manual installation is deprecated" and "Recommendation: Migrate to Plugin Marketplace" lines are gone. In their place, every run ends with the two ways to install UDS skills side by side: into the project (`uds init --skills-location project`, `uds update --apply --skills`; many AI tools, Traditional and Simplified Chinese texts, follows the UDS version you installed, betas included) and the Claude Code plugin marketplace (Claude Code only, English texts only, stable releases only, no files in the project). The word dated from 2026-01 and contradicted `uds check` and `uds update`, which have always told people to run `uds update --apply --skills`. A script that matched the old text needs updating. (English, Traditional and Simplified Chinese.)
- **`uds update`'s "Skills update available" reminder** now says `Update them with: uds update --apply --skills` for project-level, user-level and unknown installations. It used to call them deprecated, point at a generic plugin URL and suggest a `git pull` in the skills folder. For skills that came from the plugin it now names the marketplace `asia-ostrich` (`/plugin marketplace update asia-ostrich`), not `anthropic-agent-skills`.
- **Behavior change — `uds open-work next-action` exits 0, not 1, for a carrier whose only OWT-019 violations were `asked-awaiting` rows that OWT-022 finds complete (XSPEC-464).** Those rows are now `waiting-on-reply`. A carrier with any other violation still exits 1, and a carrier with no status column behaves as it did in 1.3.0.
- **Behavior change — `uds init` and `uds init --yes` now install the UDS skills into the project (XSPEC-468 R1).** XSPEC-462 made "into the project" the main path, but `uds init --yes` still chose the Claude Code plugin whenever Claude Code was detected and wrote no skill file, and wrote none at all in a folder with no AI tool marker. An existing script that runs `uds init --yes` now gets the skills in `.claude/skills/` (for Claude Code; other detected tools get their own folders) and a larger `git status`. The interactive prompt pre-selects the project level, so pressing Enter installs them. To keep the old result, ask for it by name: `uds init --yes --skills-location marketplace` (the plugin: no skill file is written to the project, and the end of the install says where the skills come from, what the plugin cannot do and how to move them into the project) or `--skills-location none`. In the interactive prompt, deselect everything to skip. If the UDS plugin is already installed, the install ends with the same "skills installed twice" warning as `uds check`. The default of `--skills-location` in `uds init --help` is now `project`.
- **Behavior change — the command-contract step of `uds init` no longer rewrites the whole `uds.project.yaml` (XSPEC-468 R5).** When the file existed and you agreed to overwrite it, the wizard wrote it again from the four commands it asks about and dropped everything else: `open_work:` (what `uds open-work` reads), `custom:`, comments. The question now lists the sections that stay, and the default answer is still no; on yes only the `test`, `lint`, `build` and `security` lines under `commands:` change (the current value is the default of each question, a blank answer leaves a line alone), and every other byte of the file stays. A file that is not valid YAML cannot be kept in part, so the question says that and asks whether to replace it whole.
- **Docs and prompts no longer recommend the plugin marketplace (XSPEC-468 R2).** `docs/CLI-INIT-OPTIONS.md`, `docs/WINDOWS-GUIDE.md`, `docs/USAGE-MODES-COMPARISON.md`, the adoption guide and checklists, the `uds init` prompt text and the older design note now say what XSPEC-462 decided: the project way is the main path, the plugin is an alternative with its limits written next to it (Claude Code only, English skill texts only, stable releases only, no files in the project). Three languages. The 3.2.x release notes and this changelog still quote what those versions said. `npm test` now fails, naming file and line, if a Markdown file or the CLI's own text recommends the plugin again.

### Fixed

- **The plugin settings carried skill counts that were wrong (XSPEC-462 R3).** `.claude-plugin/plugin.json` said "25 comprehensive skills", `marketplace.json` said "23 skills" and `.claude-plugin/README.md` listed 15, while the plugin loads 56. The descriptions no longer carry a number, and the check above keeps it that way.
- **`uds open-work waiting` read a blank field of a list item as filled by the `Next action:` line under it (found while building XSPEC-464).** In a list item, the value of the last recognised label ran to the end of the item, so `- release:` left blank followed by `- Next action: wait for the vendor reply` was read as having a release, and OWT-022 passed an `asked-awaiting` item that states none. A `Next action:` label (the built-in words) now ends the value before it and is never a field itself. A list item that lacked a release, what it waits for or `asked-at` and had a next-action line under it is now reported by `waiting` (OWT-022) and no longer waived by `next-action`; tables were not affected.
- **A copy of UDS without the Chinese skill texts installed English and said nothing (XSPEC-468 R3).** `--locale zh-tw` or `zh-cn` took the texts from the `locales/` folder of the package and, when that folder was not there, copied the English skill without a word and exited 0, the same shape as `zh-CN` becoming English in XSPEC-451. `uds init` and `uds update` now say "The zh-TW skill texts are not in this copy of UDS, so the skills were installed in English", that the cause is an incomplete or damaged copy and not the network, and the commands that fix it. The install still goes on in English; it is not an error. The texts are in the npm package (about 4.6 MB for zh-TW and 4.1 MB for zh-CN, measured from the packed tarball), so installing them needs no network connection: the install guides say so in three languages.
- **`uds init` and `uds update` retry a file copy that fails because the file is locked for a moment, and say so in plain words when the lock does not clear (found on the Windows CI run of 2026-10-08).** On Windows, antivirus real-time scanning, the search indexer or a cloud-sync client can hold a file for a short time; copying a standard onto it then failed with `EBUSY: resource busy or locked, copyfile ...` and `uds init` rolled the whole install back, although nothing was wrong (the `--locale zh-cn` end-to-end test failed that way on one CI run and passed on the next). The copy of a standard and of an extension (locale pack, language or framework file) is now retried up to 10 times with a growing wait (50 ms, 100 ms, ... up to 500 ms; at most about 2.3 s of waiting per file, 5 s as a hard ceiling). `EBUSY` is retried on every platform; `EPERM` and `EACCES` only on Windows, where antivirus causes them, because elsewhere they are real permission errors that a retry cannot fix and they still fail at once. If the lock does not clear, the install rolls back as before and the message now names the file, says it is locked by another program, lists the usual causes (antivirus scanning, the search indexer, cloud sync, an editor) and says to close the program or add the folder to the antivirus exclusions and run the command again, with the original error code kept in the text. Not covered by this retry: the other places that write or copy files (skills, hooks, the `github.js` local copy, the legacy integration-file copy, the direct file copy inside the update plan for entries that are not standards or extensions, the update backup and restore, the manifest write); they behave as before. `uds update` is covered because it copies standards through the same function, but the test drives `uds init`.

## [6.14.0-beta.6] - 2026-10-07

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior changes:** `uds simulate` exits 2 (was 1) for a standard that cannot be simulated; `uds update` removes names UDS cannot vouch for from the manifest; backups move to `.uds-backups/`; a double-quoted value in `uds.project.yaml` now follows YAML.

> **Behavior changes:** `uds update` writes its backups to `.uds-backups/` instead of `.uds-backup-*` in the project root; `uds simulate` exits 2 (not 1) when it cannot reach a verdict, and `uds simulate -s commit-message` now judges in-process instead of running `npx commitlint`; `uds update` drops skill and command names UDS cannot vouch for from `manifest.skills.names` / `commands.names`; `uds run` reads `uds.project.yaml` as YAML (a value that is not valid YAML now fails, and `#` after a space ends a value).

### Changed

- **Behavior change — `uds update` backups now live in one folder, `.uds-backups/`, instead of one `.uds-backup-<time>/` folder per step in the project root (XSPEC-456 R7).** Git never showed the old folders (each hid itself), but indexers, IDE search and grep do not read `.gitignore` and counted their copies of your files as project files. Every backup is now `.uds-backups/<time>-<NNNN>/`, and `.uds-backups/` carries one `.gitignore` containing `*` (your own `.gitignore` is never edited). Exclude `.uds-backups` in tools that ignore `.gitignore`; `uds update` says so when it finishes. Backups an older UDS left in the root are not moved: `--rollback`, the chain between consecutive steps, cleanup and the "five most recent" limit read both places together, newest first. `uds uninstall` still does not touch backups.

### Fixed

- **`uds run` read `uds.project.yaml` with a hand-written line parser, so a trailing comment became part of the command (XSPEC-456 R1).** `test: dotnet test X.csproj  # 90 tests pass` ran with `# 90 tests pass` appended; a POSIX shell hides an unquoted `#`, `cmd.exe` does not. The file is now read as YAML (js-yaml): a `#` after a space ends the value, a quoted value keeps its `#`, and a command ending in a quoted argument keeps its closing quote. A file that is not valid YAML fails with the line number; note that a backslash inside a double-quoted value is an escape in YAML, so write Windows paths unquoted or in single quotes.
- **Behavior change — `uds simulate` no longer prints "Simulation Failed" for things that were never judged (XSPEC-456 R2).** `commit-message` used to be piped into `npx commitlint`; with no commitlint config in the project (a .NET project, no package.json) the tool refused to run and a compliant and a non-compliant message got the same answer, after a download. It is now judged in-process from the standard's own rules (header `<type>(<scope>): <subject>`, the installed option files' types, rules `scope-lowercase` and `subject-max-length`), with no npx and no network, and the output lists what was not checked. Exit codes: **0** passes, **1** does not comply, **2** no verdict (no simulator defined, standard not installed, delegated tool not usable) — the last used to be 1 with the words "Simulation Failed". `--json` carries `status` (`pass` / `fail` / `cannot-simulate`). A delegated simulator command no longer has the input pasted into its shell string. The help text now names the standards that define a simulator (only `commit-message` today). The "exit 0 on failure" in the report did not reproduce on macOS and is not claimed fixed.
- **`uds skills` listed 27 of 56 installed skills and wrote "27 / 30" (XSPEC-456 R3).** The filter and the denominator were a hand-kept 30-name list in `standards-registry.json`. They are now the skills UDS ships (the folders holding `SKILL.md`), the same set `init`, `update` and `check` use; skills installed for other AI tools that the manifest records are listed too, and the summary says how many skill files `uds check` tracks for them.
- **Behavior change — `uds update` now removes names UDS cannot vouch for from `manifest.skills.names` and `manifest.commands.names` (XSPEC-456 R4).** After `update --apply --skills` removed the `_shared`, `agents`, `ai`, `tools` and `workflows` folders an old CLI had copied into the skills folder, `skillHashes` was clean but the name list still held 61 names for 56 skills. A name stays only if UDS ships a skill or command of that name and (after an install) it is on disk where the manifest says it was installed; a marketplace install and a case where the disk cannot be checked are left alone. Existing projects are corrected by their next `uds update`, including one that is already up to date. The four manifest fields that record names are `skills.names`, `commands.names`, `skillHashes` and `commandHashes`.
- **`uds spec list` listed full SDD specs as `draft` with an empty title (XSPEC-456 R5).** It read every file as a micro-spec and filled in defaults. It now reads the SDD header — a table (`| Status | Approved (...) |`), field lines (`- **Status**: Archived`) or front matter — and prints what it cannot read as "format: SDD (status not parsed)" instead of a default. Not changed: `spec show`, `confirm` and `archive` still rewrite a file through the micro-spec template.

### Added

- **`uds deps --if-present` (XSPEC-456 R6).** With no `package.json`, or a package that declares no runtime dependencies, it prints that it is not applicable and that nothing was checked, and exits 0 (`--json`: `notApplicable`). Without the flag nothing changes: no `package.json` still exits 1.

## [6.14.0-beta.5] - 2026-10-06

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior changes:** `uds check` counts missing or edited skill and command files (`--ci` exits 1); `uds check --diff` compares against the installed package, not GitHub `main`; `uds init` adds two scanner scripts that warn at commit time.

### Changed

- **Behavior change — `uds check --diff` now compares your files against the copy inside the UDS package you have installed, not against GitHub `main`.** The diff answers "what did I change in what UDS gave me"; it used to download the original from GitHub `main`, so offline it failed (extension files included), and anything UDS itself had changed on `main` since you installed was listed as a difference you had made. Now the original is read from the installed package — standards, options and extension files alike — and nothing is downloaded. The command prints what it compared against (`installed UDS package (version X)`) and points to `uds update --plan` for what UDS changed since. When the standards in your project were installed from a different UDS version than the package now installed, it says so, because a file UDS changed between the two shows up as a difference. When the installed package has no original for a tracked file, the command says so **by name**, downloads nothing, and exits with code 1; it no longer falls back to GitHub or skips the file in silence. With no modified files, `--diff` now says "nothing to diff" instead of printing nothing. **Who sees a difference:** anyone who runs `uds check --diff` (or presses "view" in the interactive `uds check`): the diff may differ from before wherever `main` and your installed version differ, and a script that read exit code 0 from a package missing an original now gets 1. **What to do:** nothing; to see what is new upstream, run `uds update --plan`. Implements dev-platform XSPEC-453 R1.

### Removed

- **`extensions/languages/php/` is gone** — two files (`php-style.md`, `fat-free-patterns.md`, about 37 KB) that nothing referenced; the installer, the registry and the docs use `extensions/languages/php-style.md` and `extensions/frameworks/fat-free-patterns.md`, which are unchanged. The npm package shrinks by those two files and now carries exactly the 5 extension files the installer can install; a new test fails if an undeclared extension file is packed. `uds init --lang php` and `--framework fat-free` install the same files as before. Implements dev-platform XSPEC-453 R2.

### Fixed

- **The health score's coverage dimension no longer reports `has_tests`, a value that was always 0.** `calculateCoverage` declared `hasTests = 0` and never changed it, so `uds audit --score` printed a number that looked like a measurement of whether the standards have tests and could not move. It is removed from the sum and from `details`; **no project's coverage score changes** (the denominator was already two per standard — `check-<id>.sh` and `check-<id>-sync.sh`). (XSPEC-444 R5)
- **Behavior change — `uds check` now counts a missing or changed skill file against its verdict. It used to print the red ✗ and still end "Project is compliant", exit 0.** The Skills integrity result was computed and then thrown away. Now a deleted or edited skill file makes `uds check` say "Some issues detected" and name the file, and `uds check --ci` exits 1 (without `--ci` the exit code stays 0, as it is for every other kind of finding; the pre-commit hook UDS writes runs plain `uds check`, so it is not blocked by this). **Who sees a difference:** a project whose skill folders were edited or lost files. **What to do:** run the command the message prints, `uds update --apply --skills`. **Phantom records are handled first, so existing projects do not start failing:** a project's manifest could list skill files UDS never installed — the adopter's own skills, and the `agents/`, `workflows/` and `_shared/` folders that an old UDS copied into the skills folder because it hashed the whole folder, and that a later `uds update` removed without forgetting them (one project showed 26 "missing", the same on 6.11.0 and 6.14.0-beta.4). Now the installer records only the skills it installs (and not its own `.manifest.json`), a skill folder that `uds update` deletes loses its records, `uds check` ignores records that do not describe a shipped skill and says how many (`N skill record(s) ignored`), and `uds update` (`--apply`, `--skills`, or the up-to-date path) drops them from `.standards/manifest.json` for good. **The same applies to slash-command files**, which had the same discarded result: a deleted or edited command file now makes `uds check` name it and `--ci` exit 1 (fix: `uds update --apply --commands`). Command records for commands UDS does not ship are dropped by `uds update`, and records for commands installed at user level (shared by every project, so not this project's to vouch for) are ignored by the check and say so. And when the code-without-test or fake-test check is set to `"mode": "block"`, `uds check` no longer ends with "compliant" after printing BLOCKED. Implements dev-platform XSPEC-454 R2.
- **`uds update --rollback` now undoes the whole upgrade, not only the standards files.** After `update --apply`, `update --apply --skills` and `update --apply --commands`, one `--rollback` restored the standards and `CLAUDE.md`/`AGENTS.md` and left the new skill folder (`comprehension-ladder`), the skills and commands `.manifest.json` files and the hash records in `.standards/manifest.json` on the new version, so `uds check` then reported modified files and the project matched neither version. Causes: the backup recorded only the files a plan would overwrite (not files the update created, and not `.standards/manifest.json`); `--skills` and `--commands` wrote with no backup at all; and the restore used `copyFileSync`, which cannot restore a directory. Now every step of `--apply`, `--apply --skills` and `--apply --commands` takes a backup that also records the files it created (`--skills`/`--commands` take their own and write nothing without one; they back up only the skills and commands UDS ships, never your own); the plain `uds update` without `--apply` still takes no backup, as before; consecutive steps are chained by the hash of `.standards/manifest.json` before and after, so one `--rollback` walks back through the whole unbroken series and stops, saying so, where something else changed the project in between; the restore is read back, and the command prints what it restored and removed and, if anything failed, **does not end in "successful"** (exit 1, with how to retry). **Not covered, and printed as such:** user-level skills/commands (`~/.claude/skills`, shared by every project), and backups made by earlier versions, which never recorded created files or the manifest. Implements dev-platform XSPEC-454 R1.
- **`uds update --commands` reported the number of commands as a number of tools** ("Updated Commands for 51 AI tools" for one OpenCode). The message key is worded "N AI tools" in every language and was fed the command-file count. Now there is a separate message with two slots — "Updated 51 commands for 1 AI tool(s)" / 「已為 1 個 AI 工具更新 51 個斜線命令」 / 「已为 1 个 AI 工具更新 51 个斜线命令」. The other uses of the old key already pass a tool count and are unchanged. Implements dev-platform XSPEC-454 R4.

### Added

- **`uds init` now ships the fake-test and stub scanners that `full-coverage-testing` has always told you to write, and `uds check` warns with what they find.** The standard said "add `scripts/check-stubs.sh` and `scripts/check-anti-fake-tests.sh`" and its validator checked that the two files existed — but UDS shipped neither, so the instruction could not be followed. `uds init` now writes `scripts/check-anti-fake-tests.mjs` (a test with **no assertion**, a test whose only assertions are **tautologies** like `expect(true).toBe(true)` or `assert 200 == 200`, a test file in which **every test is skipped or todo**) and `scripts/check-stubs.mjs` (`// WARNING: STUB` markers, a body that says it is **not implemented** with no marker beside it, a named function whose body is **empty** with no marker beside it). Pure Node, no dependencies, no test framework assumed; they are your files. Run on its own each exits non-zero when it finds something. **`uds check` — what the pre-commit hook runs — runs them and prints what they find as a WARNING; nothing is blocked** unless you set `"mode": "block"` in `.standards/test-policy.json`. When files are staged it scans those files; with nothing staged (a CI run) it scans the whole project. **Test-file rules exist for JavaScript/TypeScript, Python, Java/Kotlin/Scala/C#, Go, Rust, Ruby, Elixir, PHP, Swift, Dart, Lua and C/C++; a test file in any other language is listed as "NOT scanned", never counted as clean.** They read text and do not run your tests, so a helper that asserts under a name the scanner cannot recognise is reported as "no-assertion" (name it `assert*`/`verify*`/`expect*` or list its pattern under `assertionPatterns`). Each run first checks itself against known fakes and known good tests and exits `2` ("could not judge", never a pass) if that fails. A file that already exists is never overwritten, `uds uninstall` removes exactly the files `uds init` wrote and only if unchanged, and for a project initialised earlier `uds update` offers to write them (the prompt defaults to no; **`uds update -y` answers it yes**, so a project whose upgrade command is `uds update -y` gets the two files on its next update). **Who sees a difference:** every `uds init` after this release adds two files under `scripts/`, and every commit shows two extra lines (or findings) from `uds check`. **What to do:** read the findings; to silence a category of files, add a `test-policy.json`; to enforce, set `"mode": "block"` or run the scripts in CI. `uds check --standard full-coverage-testing` now runs the two scripts instead of checking that they exist. (XSPEC-444 R5)
- **`uds check` warns when a commit changes code and touches no test.** With files staged, `uds check` lists the code files changed in a commit in which no test file changed, and lists any changed file of a type it does not recognise (never assumed fine, never blocking). A deletion needs no test; a pure rename (git `R100`) and a path matching an `exempt` entry are exempt, and the output records the reason. Which paths are tests and which are code is data with defaults for the common ecosystems — `*.test.*`, `*_test.go`, `test_*.py`, `*Test.java`, `tests/` and so on — extended (not replaced) by `.standards/test-policy.json`: `testDirs`, `testPatterns`, `sourceExtensions`, `nonCodeExtensions`, `ignore`, and `exempt` entries, each of which must carry a `reason` or is not honored. **It warns and lets the commit through.** `"mode": "block"` in the same file makes it stop the commit; that is the only tightening step provided. **Not built, because the specification does not define them:** a ratchet on the count of unpaired changes (where its baseline would live and what it counts), and a per-commit exemption reason (a pre-commit hook cannot read the commit message). (XSPEC-444 R2)
- **`uds audit --offline`.** `check` and `update` already had it; `audit` answered "unknown option". With it, `audit` makes no network request — including the "newer version available" notice that runs after every command, which ignored `--offline` on `check` and `update` too and now honours it — and `--report` says "Offline mode: the report is not submitted." (with the way out, `--dry-run`) instead of starting `gh`, a browser or the clipboard. Implements dev-platform XSPEC-454 R3.

## [6.14.0-beta.4] - 2026-10-06

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Behavior change:** `uds check --standard checkin-standards` now fails when your lint or tests fail, and the native pre-commit hook for non-Node projects can now block a commit. See the first entries under Fixed.

### Fixed
- **`extensions/` is now inside the npm package, and `uds init`, `uds update` and the reconciler install extension files from the package only — none of them downloads them from GitHub.** The 6.13.1 package held 0 of the 7 files under `extensions/` (language style guides, framework patterns, the zh-TW and zh-CN locale packs), so `uds init --lang csharp`, `--lang php`, `--framework fat-free` and `--locale zh-tw` / `zh-cn` fetched them from GitHub `main` while installing. Two consequences: an offline or company-network install of any of them failed, and the file you got was whatever `main` held that day, not the one that belongs to the version you installed. The same fallback is what hid the missing `zh-cn.md` for months. Now `cli/scripts/prepack.mjs` bundles the whole directory; the bundle-parity check compares `extensions/` against the bundle file by file and byte by byte (it used to compare `.ai.yaml` standards only, so a package with none of them read "bundle parity holds"); and a declared extension that is not in the package makes the install **fail and name the file** — no download, no silent skip. **Who sees a difference:** anyone installing from npm gets 7 more files (about 152 KB) and no network request for them; `uds update` refreshes `manifest.extensions` entries from the package too. **Not changed:** other places that still try GitHub when a file is missing locally (standards, options, integrations, skills) and `uds check --diff`, which still fetches the original of any tracked file — extension files included — from GitHub `main` to compare against. That inventory is listed in the spec, not changed here. A new test runs `npm pack`, installs the tarball into a throwaway directory, blocks and logs the network, and runs `uds init` for every extension option the installed package declares, then reads each installed file back byte for byte; a second test removes one declared file from the package and requires the install to fail by name with no download attempt. Implements dev-platform XSPEC-452 R1, R2, R3.
- **`uds init --locale` is case-insensitive and says when a locale is unsupported**: `--locale zh-CN` used to install English with exit 0; it now installs Simplified Chinese. An unsupported value such as `fr` still installs English but prints a warning instead of doing it silently. (dev-platform XSPEC-451 follow-up)

- **Behavior change — `uds check --standard checkin-standards` now fails when your lint or your tests fail. It used to say "passed".** The validator was `(npm test --if-present || echo "No test script")`. `--if-present` already handles "there is no test script"; the `|| echo` therefore did one thing only: turn a failing `npm test` or `npm run lint` into exit 0. UDS's own `test-governance` standard says gates must fail closed; the check it shipped did not. Now: a failing lint or test script exits non-zero and the output says which one (`FAILED: npm run test exited with 1`, followed by the script's own output); a script that is genuinely absent is not a failure and prints `No lint script` / `No test script` — only then; the placeholder `npm init` writes for `test` (`echo "Error: no test specified" && exit 1`) counts as absent; a project with no `package.json` passes and prints that lint and tests were **not** run; a `package.json` that exists but cannot be parsed fails instead of being read as "no scripts". A missing `CHANGELOG.md` is still only a hint. **Who sees a difference:** projects whose pre-commit hook runs `check --standard checkin-standards` (the hook UDS wrote from 2026-02-04 to 2026-03-04, which `uds update` keeps as the block's arguments) and anyone who runs that command in CI or a script. A commit that used to go through with failing tests is now blocked — that is the point. **What to do:** run `npm test` / `npm run lint` and fix what they report. A project with no tests is unaffected. A fresh `uds init` hook runs plain `uds check`, which does not evaluate this validator; whether it should is a separate decision and is unchanged here. The validator now runs `node`, which any project running the `uds` CLI already has.
- **The `pipeline-security-gates` validator no longer passes when no pipeline mentions a security gate.** It piped `grep` into `head -1` and fell back to `|| echo 'no-ci-pipeline'`; `head` always exits 0, so the fallback never ran and the check could not fail. It now uses `grep -q`, and exits non-zero unless `.github/workflows/`, `.gitlab-ci.yml` or `Jenkinsfile` mentions `secrets`, `sast`, `sca` or `dast`. Only `uds check --standard pipeline-security-gates` runs it.
- **The native `.git/hooks/pre-commit` that `uds init` writes for a non-Node project can now stop a commit.** It ran every linter as `... 2>/dev/null || true`, ran `uds check 2>/dev/null || true`, and then printed "Pre-commit checks passed" — it could not block anything and hid its own errors. Now an installed linter (`ruff`, `go vet`, `cargo clippy`) that fails blocks the commit and a linter that is not installed is skipped; the UDS check is the same marked block the husky hook carries, so its exit status stops the commit and a missing `universal-dev-standards` CLI says how to install it and blocks instead of skipping in silence. `uds uninstall` removes that block whole, including from a script you edited. **Hooks already on disk are left as written** — UDS cannot prove an edited file is its own, and no migration for this one is part of this change.
- **`uds init --locale zh-cn` now works. It used to fail and roll back the whole install.** The installer declares `zh-cn` and copies `extensions/locales/zh-cn.md`, but that file did not exist (only `zh-tw.md` did), so the install ended with `extensions/locales/zh-cn.md: File not available` and removed everything it had installed — nobody could install UDS in Simplified Chinese, and no test ran the install in Simplified Chinese, so it stayed broken. The file now exists: a Simplified Chinese locale pack written with mainland terminology (not a character-for-character conversion of the Traditional one — its glossary says "Performance → 性能" where the Traditional pack says the opposite). It is registered as `zh-cn-locale` next to `zh-tw-locale`. A new test runs the real `uds init` for every locale the installer declares (the list is read from the installer, not written in the test) and reads back the locale pack, the manifest and the installed skills; a locale declared without its file turns it red and names the locale. The comprehension-ladder install test now reads zh-CN through `uds init` too. **Note for npm installs:** when this entry was written `extensions/` was not part of the npm package, so the locale pack was fetched from GitHub (`main`) at install time; it now ships inside the package (see the `extensions/` entry above). Implements dev-platform XSPEC-451 R1, R2.

### Added

- **`ai-response-navigation` 1.3.0 → 1.4.0 — R12, controlled language, with one required clause.** Simplifying a text makes it easier to read, and the easiest sentence to read is a confident one, so a "simplification" drifts toward certainty: "might" becomes "is". R12 splits the answer in two. **12.1 is required**: when shortening, simplifying, rewriting or translating a text for a non-author reader, keep the writer's hedges (might, could, probably, 可能, 推斷, 尚未確認), never turn an uncertain claim into a certain one, and add no fact the source did not state. It is the only part whose failure makes the reader believe something untrue, and it needs no calibration: the check is a before/after comparison in any language. **12.2 is optional**, with the reason recorded in the standard: short sentences counted in the language's own unit (a starting range, to be calibrated per language), one name per thing, active voice, one action per step, few semicolons, numbers with units. R10 now points to R12.
  - **No English dictionary, stated in the standard.** The principles come from ASD-STE100, whose approved word list and tense restrictions depend on English and do not apply to Chinese or other non-English text. The standard takes the principles only, ships no word list, and warns that a word counter splitting on whitespace reads a Chinese paragraph as one word and always passes.
  - **A worked example in Chinese**: one passage in the original, about 80% and strict versions, all three keeping the hedges, plus a fourth rewrite that is shorter and wrong (it turns "可能" into a flat cause and "尚未重現" into "已確認"). Synced in zh-TW and zh-CN, both `.ai.yaml` copies, and a test that reads the shipped files and goes red if the required clause is weakened or removed.
- **New skill `comprehension-ladder` (`/comprehend`) 1.0.0 — turn one hard-to-follow AI output into easier forms without changing the facts.** The skill builds one outline from the source, then renders up to three rungs from it: controlled text, a Mermaid diagram, and a single-file HTML explainer that opens offline and loads nothing from the network. There is no video rung. **Three guards are required**, each with a good and a bad example: add no fact the source does not state, keep every hedge ("might" stays "might"), and give every item a source pointer and a "not covered" note. The skill is written in controlled language ([ai-response-navigation](core/ai-response-navigation.md) Rule 12) and its guard G2 is clause 12.1.
  - **Not proven to help.** `skills/comprehension-ladder/eval-cases.md` holds 5 source texts written for the purpose, each with comprehension questions and an answer key, and a run procedure that yields two numbers: the correct-answer rate before and after, and the number of guard violations. The run needs model calls and has not been done. The skill makes no effectiveness claim until it is.
  - Ships in `zh-TW` and `zh-CN`, and is registered in the registry, the manifest, `llms.txt` and the skills indexes. A test runs the real `uds init` in a throwaway project and reads back the installed skill: the three guards are there and marked required, the HTML rung forbids external resources, and there is no video rung.

## [6.14.0-beta.3] - 2026-09-30

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Existing adopters — run `uds update` once.** The pre-commit hook that `uds init` wrote in earlier versions is the single line `npx uds check`, which can ask npm for a package named `uds` that is not this project. New installs no longer write it, and `uds update` replaces the line UDS itself wrote in an existing `.husky/pre-commit`. Also new: `uds uninstall` removes only what it can prove UDS wrote (a project installed by an earlier UDS keeps some files, and says why), and `uds open-work next-action` reads a next action written as a table column.

### Changed

- **`uds open-work next-action` now reads a next action written as a Markdown table column, not only as a heading or an inline label.** A column whose header is in the next-action vocabulary (`Next action`, `Next step`, `下一步`, `下一動`, and now `回來要做什麼`) is read on every row, and each report carries the line number and the row's first cell. The vocabulary is still one list: headings, inline labels and table headers all read it. A table inside a blockquote (`> | … |`) is now seen, and a `|` inside a code span or after a backslash no longer splits a cell. A row whose cell count differs from its header is listed as `UNDECIDABLE` and never read as empty; with no violation elsewhere the exit code is 2, because a clean result would cover only part of the field. An empty, `—` or `-` cell is counted and not evaluated, and is not an OWT-019 violation. Found while measuring the DEC-122 H2 baseline on a real work log, where 32 of 80 rows had a different cell count than their header. `回來要做什麼` is the header that work log actually uses (its prose calls the column 下一動) and is UNCALIBRATED (OWT-016). The check's own mutation tests gain eight table mutants; the previous seventeen still go red.

### Fixed

- **`uds uninstall` no longer leaves UDS's own files behind, and no longer removes what it cannot prove is UDS's.** After `init` → `update --with-hooks` → `uninstall -y` it reported "Removed 5, Skipped 1, Errors 0" and left 15 hook scripts under `scripts/hooks/`, an empty `.codex/`, an AGENTS.md whose generated header still pointed at the deleted `.standards/`, and the body of `.git/hooks/pre-commit` that `uds init` had written. The rule is now: a whole file is deleted only if the manifest records that UDS wrote it (`installedArtifacts`, written by `init` and `update --with-hooks`) **and** its content still matches the recorded hash. Anything else is kept, and the output says why (`kept: modified since UDS wrote it`, `kept: no install record — installed by an older UDS or not by UDS, so UDS cannot prove it wrote this`). Folders are removed only if UDS created them and they are now empty; the adopter's own `scripts/hooks/*.mjs`, `.agents/rules/*` and hook entries are kept. A project installed by an earlier UDS has no records, so its scripts, generated AGENTS.md text and native pre-commit body are kept and explained rather than guessed at. Every "Removed" line now corresponds to a real deletion or edit, and a run that ends with errors exits non-zero.
- **`uds uninstall` no longer draws a prompt or a stack trace when nobody can answer, and no longer exits 0 when it did nothing.** `--dry-run` never prompts (it writes nothing) and previews every category. Without `--yes` and without a terminal, a real run refuses with exit code 2 instead of assuming "yes"; a closed prompt exits 130; an uninitialized project exits 1.
- **`uds init --with-hooks` no longer prints `'chmod' is not recognized` on Windows.** The pre-commit hook was made executable with `execSync("chmod +x ...")` inside a try/catch; the catch hid the failure from the code but `execSync` had already sent cmd.exe's error to the terminal. It now calls `fs.chmodSync` and skips the step on Windows, where there is no execute bit.
- **Security: the pre-commit hook `uds init` writes no longer asks npm for a package named `uds`, which is not this project.** The hook was the single line `npx uds check`. `npx` looks in `node_modules/.bin` and on `PATH` first and goes to the npm registry only when neither has it, and the registry package `uds` is an unrelated project (maintainer wizawu, `github.com/wizawu/uds`, v0.3.6, last published 2022, no `bin` today). On a machine with UDS installed nothing changed; on any clone without it the hook fetched a stranger's package by name — harmless only because that package has no executable *yet*, and the day it ships one every adopter's every commit would run it. `--no-install` is not a fix: measured against a local registry that logs every request (npm 10.9.9, 11.20.0, 12.1.0, identical), `npx --no-install uds` still requests `GET /uds`, and `npx --no-install --package=universal-dev-standards uds` cannot find a global install at all. The hook now uses neither: it looks for `universal-dev-standards` (the package's own name, which only this project can publish) in the project's `node_modules/.bin` and then on `PATH`, runs `check`, and when it is found nowhere prints what to install and exits non-zero — it neither skips the check nor downloads anything, and a failing check stops the commit even when the adopter's own commands follow it. `uds uninstall` removes the new block whole, by its markers. The human-readable text has the same fix: the warning line inside generated `CLAUDE.md`/`AGENTS.md` blocks and the hook hints now say `npx universal-dev-standards init` / `update` (the warning line is a few tokens longer, so `scripts/prompt-footprint-baseline.json` is raised by exactly the measured 3–6). **Existing adopters:** `uds update` (every mode except `--skills`, `--commands`, `--integrations-only`, `--standards-only` and `--rollback`, and `--with-hooks`; `--plan` reports without writing) replaces the line UDS itself wrote in `.husky/pre-commit` — only the two exact shapes UDS has ever generated (`npx uds check`, and the older `npx uds check --standard checkin-standards`) directly under its `# UDS Standard Check` marker — and a line you wrote or edited yourself is left alone and reported with its line number. It runs before the "already up to date" return, so an adopter whose standards are current gets it too. `uds check` now warns about a hook that still runs the bare name. A new test walks everything `npm pack` ships and fails on any string that runs the bare `uds` through a package runner (npx, bunx, pnpm dlx, yarn dlx, npm exec); the non-Node native hook (`uds check`, resolved from `PATH` only, never a registry) was not affected and is unchanged.

## [6.14.0-beta.2] - 2026-09-30

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Fixes the known limitation of 6.14.0-beta.1:** an existing project can now get the Antigravity CLI hook (and the Claude Code / Codex / Gemini CLI hooks it is missing) with `uds update --with-hooks`.

### Added

- **`uds open-work next-action | revision | separation | self-test` — the `open-work-tracking` 1.1.0 reference checks (OWT-017/018/019) now ship in the npm package.** In 6.14.0-beta.1 the checks lived only in the repository's `scripts/`, which the npm package does not contain, so an adopter could not run them without cloning UDS. The rules now live in one place, `cli/src/utils/open-work-tracking.mjs` (inside the package); `uds open-work` and the old `node scripts/check-open-work-tracking.mjs` (now a shim that holds no rules and re-exports the module) both run that one body, and a test requires their output to be identical. Nothing about the checks changed: same exit codes (0 no violation, 1 violation, 2 cannot decide — 2 is not a pass), the checker still runs its own self-test arms first, and every run still states that coverage is unknown (OWT-011) and the vocabulary uncalibrated (OWT-016). It remains a reference decision procedure offered as evidence, not a gate. **Observed red:** the new test copies the CLI, makes the command swallow the exit code (always 0) or the shared rule always-pass, and requires the violating samples to go green for the copy; `npm pack --dry-run` is asserted to list the module. The standard's "What enforces this standard" section now points at the command instead of a repo-only path.

- **`uds update --with-hooks` — enforcement hooks for a project that is already initialized, and a wider Antigravity detection rule.** Hooks were only ever wired by `uds init --with-hooks`, and `uds init` refuses to run twice, so an existing adopter could never receive the hook for a tool UDS began supporting after they initialized (found installing the 6.14.0-beta.1 package into a fresh project; recorded as a known limitation of that beta). `uds update --with-hooks` re-detects the tools (the manifest's tools plus what the project's files show now) and installs the hooks that are missing; `--ai-tool <list>` (`claude-code`, `codex`, `gemini-cli`, `antigravity`) names the tools instead, and with none found it says how to name one and exits 1 rather than guessing. A hook that is already installed is not rewritten (a second run changes nothing), the adopter's own hooks are never removed or reordered (Claude/Codex/Gemini entries are merged; agy's `.agents/hooks.json` is only written under UDS's own `uds-turn-completion-integrity` key, and one that is not valid JSON is left as it is), a hook script the adopter edited is kept unless `--force`, and `--plan` writes nothing. It is standalone like `--claude-target` and `--sync-refs`; `uds init --with-hooks` in an initialized project now points at it instead of silently doing nothing. **Antigravity detection:** it required `.agents/AGENTS.md`, a file a project can use agy for a long time without ever creating. It now also accepts `.agents/rules/`, `.agents/workflows/`, `.agents/plugins/` and `.agents/hooks.json` — the names agy's own binary carries and antigravity.google documents — and deliberately does **not** count `.agents/skills/`, which Codex reads too (a repo with root `AGENTS.md` plus `.agents/skills/` stays Codex; it is tested). Detection is a function of the project directory only: `~/.gemini/projects.json`, agy's registry of opened projects, was considered and not used because it is machine-local. `.agents/hooks.json` is a marker but is also the file UDS writes, so after an install it proves the install, not that the adopter uses agy. **Observed red:** the tests run the real CLI as a subprocess against an initialized project, and a copy of the CLI with the backfill removed — the branch deleted, an installer that reports success and writes nothing, and detection narrowed back to `.agents/AGENTS.md` — must fail the same assertions the real CLI passes. Still true of the agy hook: only a single turn without tool calls in `agy -p` mode has been verified.

### Fixed

- **`turn-completion-integrity` blocked a turn that was waiting on the human whenever the human's precondition was longer than a fixed number of characters — present since 6.13.** The exemption for a conditional commitment ("once you choose, I will apply it") was capped at 20 characters between `you` and the comma in the English pack and at 1–6 characters between `你` and `後` in the zh-TW pack; both numbers were chosen by feel. Measured on the published 6.14.0-beta.1 with the real Claude Code Stop-hook input: "Once you choose A, I will apply it." passed while "Once you choose option A or B, I will apply it." (21 characters) blocked, and so did "After you choose option A or B, I will apply it." — it is the length of the clause, not `once`/`after`, that decided. The hook fires only on the *last* message of a turn, so what the adopter saw was an agent forced to keep talking after it had correctly stopped to ask. Fix: the exemption now runs to the clause boundary (a comma, sentence punctuation or a line break) instead of a count, so "Once you've reviewed the three options above and picked one, I will apply it." and "你看完上面三個選項並選好一個之後，我會接著套用。" pass. Widening a cap is the direction that lets real commitments through, so two things replace the count: in English the clause may not contain a promise of its own ("After you merged it I will follow up, I will push the tag." still blocks), and in zh-TW `你` must open the clause and not be `你的` ("我看了你的設定檔並判斷需要重構之後，我會接著改。" still blocks — `你` there is a possessive inside my own sentence). "I will apply it once the build finishes." is not waiting on the human and still blocks. **Observed red:** the new test copies the hook directory, puts each old cap back, and requires the same sentences to block again (and `--self-test` to fail) for the copy. **Known limit, unchanged:** the exemption is decided per paragraph, so a paragraph that contains one such conditional clause exempts an unrelated unconditional commitment beside it, as it did before; and a conditional with no comma ("After you merged it I will follow up") still fires.

- **Running `scripts/pre-release-check.sh` — and `git commit` in this repository — wrote UDS skills into the runner's real home directory.** On 2026-09-29 a release check on the maintainer's own machine wrote 54 skill folders and a `.manifest.json` into the real `~/.claude/skills/`. A user-level skill shadows the project-level one, so a project using the zh-TW skills silently ran the English test build. Every step was green: the steps that did it ran the CLI in a `mkdtemp` directory, which isolates the *project*, not the *user* — `uds init -y` and `uds update` write user-level files (`~/.claude/skills`, `~/.uds`) wherever they run. Reproduced and measured with a throwaway `HOME`, not assumed: `scripts/check-upgrade-fidelity.sh` wrote 115 files (its `uds update` and its previous-release `npx … init` both inherited the real `HOME`); the check first suspected, `check-adopter-instruction-files.ts`, wrote nothing. Two more writers were found by bisecting the unit tests file by file: `tests/commands/update-language-fidelity.test.js` and `update-agents-md-generator-fidelity.test.js` call the real `updateCommand` (115 files into `~/.claude/skills`) and `tests/commands/check.test.js` wrote `~/.uds/update-check.json` — and the pre-commit hook runs the unit tests, so **every commit in this repository did it**; the fix's own author's first commit after it did it again, to the real home, before the fix was in. Fixed at three levels: every script that runs the CLI now does it under a throwaway `HOME` from one place, `scripts/lib/isolated-home.{mjs,sh}` (`HOME`, `USERPROFILE`, `XDG_*`, `APPDATA`, `CODEX_HOME`; the list is kept once and the bash side reads it from the mjs), which covers `pre-release-check.sh`'s dogfood step, `check-upgrade-fidelity.sh`, `check-prompt-footprint.mjs`, `check-adopter-instruction-files.ts`, `check-skills-install-paths.ts`, `generate-usage-docs.mjs`, `cli/scripts/check-command-existence.mjs`, `cli/scripts/test-upgrade-path.mjs` and `cli/scripts/test-refactoring.sh`; the test suite replaces `HOME` for every test file in `cli/tests/setup.js`; and `pre-release-check.sh` now snapshots the places UDS writes under `HOME` before it starts and fails at the summary if any was added or modified (`scripts/check-home-untouched.mjs`). The watched places are not hand-listed: they are walked out of the installer path table and the `homedir()`-rooted paths in `cli/src`, and the count is printed so a set that shrank to nothing cannot pass. **Observed red, end to end:** with the CLI run without isolation against a stand-in home the guard exits 1 and names `~/.claude/skills`; with isolation it exits 0; a test walks every script that spawns the CLI and goes red when a call site's isolation is stripped, and a probe test fails without `tests/setup.js`. **If you ran `pre-release-check.sh`, or committed in this repository, before this fix,** look in `~/.claude/skills/` for a `.manifest.json` whose `installedDate` is that day and the UDS skill folders beside it; user-level skills shadow project-level ones, so remove them if you did not install them yourself. **Deliberately not watched:** `~/.claude/skills/synced/`, which Claude Code itself fills with the account's claude.ai skills while it runs (the first full run on a real home failed on it, from the Claude Code session that ran the check); it is the single, reasoned entry in the guard's exclusion list, printed on every compare, and the tests fail if it is removed or widened to all of `~/.claude/skills`. **Not covered:** a write to a path no installer names, and the end-to-end (`tests/e2e`) suite, which was bisected file by file and wrote nothing.

## [6.14.0-beta.1] - 2026-09-29

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).
>
> **Known limitation (found installing this package into a fresh project, 2026-09-29):** the Antigravity CLI hook is wired only by `uds init --with-hooks` in a **new** project that already has `.agents/AGENTS.md` (that file is how init detects Antigravity). `uds update` in an existing project does **not** add it, and `uds init` refuses to run twice. Existing projects therefore cannot get the agy hook in this beta; a fix is planned for the next one.

### Added

- **`open-work-tracking` 1.1.0: three requirements after OWT-016 — intent kept apart from progress, edits to intent leave a record, next actions name an object.** OWT-017 (warning): a carrier that holds a work item's goal, acceptance criteria or constraints holds none of its progress or next action, decided by walking each carrier's structure, never by file names, so a progress update never has to touch the goal. OWT-018 (error): every change to that intent leaves a record of what changed, who approved it and why; a change with no approver is listed at the OWT-007 hand-back and never silent, and the listing never blocks (OWT-008). OWT-019 (warning): the "next action" field names a file path, test name, command or requirement identifier; a verb alone does not, and the test judges whether an object is named, not how well the sentence reads. Severities are argued in the standard. The standard also records what it deliberately does **not** adopt from the prompt that prompted this — a user-forwarded text of unknown authorship and no implementation, of which only design shapes were borrowed: a hand-written state file as the source of truth (it goes stale, and a stamp newer than stale content is invisible) and a fixed start-of-work ritual (it is configured in each agent tool and would be a requirement no check over an artefact can decide). New `scripts/check-open-work-tracking.mjs` is the reference decision procedure for the three requirements, offered as OWT-015 evidence rather than as a gate (UDS still ships none, and it is not wired into `pre-release-check.sh`): `next-action` reports named-and-resolved / named-but-unresolved / unnamed, `revision` diffs the acceptance/goal/constraint sections of two versions (or a file against `--base <git rev>`) and requires a new complete record, listing approver-less edits for the hand-back, `separation` checks that no carrier holds both. It runs its own self-test arms first, exits 2 (not 0) when it cannot decide, and states what it cannot decide — whether a record honestly describes the change, and whether a named object is the right one. **Observed red, on every test run:** the suite copies the script, edits its source text, and requires the assertions that pass for the real script to fail for 17 mutants (always-pass and always-fail for each requirement, each recognition arm off in turn, an old record counted as new, an incomplete record accepted). **Uncalibrated (OWT-016): the heading vocabulary, command list, extension list and identifier pattern are initial judgments, not measurements** — for example `已知限制` is read as a constraints section; an adopter should pass its own identifier pattern. Replayed on real history, it reports XSPEC-436's acceptance criteria as changed with no revision record, and one unnamed next action in dev-platform's worklog.

- **`turn-completion-integrity` 1.5.0: Antigravity CLI (`agy`) is now supported, on a contract observed in a real session.** The standard used to say agy was "not yet supported" because its Stop hook contract had not been observed (R3: no adapter against an unobserved contract). It was observed on 2026-09-29 (agy 1.2.12, `agy -p`, single turn, no tool calls), and the adapter `scripts/hooks/check-turn-completion-agy.mjs` is built on what that run produced, not on the documentation alone: the hook payload carries only `transcriptPath`, so the final reply is the last `MODEL`/`PLANNER_RESPONSE` record and the human's message is the last `USER_EXPLICIT`/`USER_INPUT` record (unwrapped from `<USER_REQUEST>`, the system blocks after it dropped). `SYSTEM_MESSAGE` records are never read as the human — agy writes this hook's own `continue` reason back as one, and reading it as the human would void the R9 stop exemption. A block is `{"decision":"continue","reason":...}`, allow is `{}`, and every failure path allows. `uds init --with-hooks` writes `.agents/hooks.json` when Google Antigravity is a selected tool (and does not overwrite a `hooks.json` it cannot parse), `uds uninstall` removes only UDS's own handler and keeps the user's other hooks. **Verified range: single turn, no tool calls, `agy -p`. Not verified: multi-turn, turns with tool calls, interactive mode, `fullyIdle: false`, a non-empty `error`, whether `.agents/hooks.json` needs a registered Antigravity project, and whether the working directory is always `.agents/`** — the standard, the adapter and the install output all say so. **Measured on the same day: agy runs the hook with `.agents/` as its working directory (not the project root) and silently lets a hook that fails to start through, so the installed command is `node ../scripts/hooks/check-turn-completion-agy.mjs`.**

## [6.13.1] - 2026-09-28

> **Patch release**: fixes two defects in upgrading an existing project with `uds update` that 6.13.0 exposed (a zh-TW commit-language section turned English; AGENTS.md rewritten into a different format without its index reminder), and adds a pre-release gate that performs a real upgrade from the previous stable release. **If you already ran `uds update` to 6.13.0, run `uds update` again after upgrading to 6.13.1** to restore those sections.

### Added

- **`scripts/check-upgrade-fidelity.sh`, wired into `pre-release-check.sh` as step 24: a real cross-version `uds update` upgrade check, run before every release.** The two regressions fixed above both share the same shape — they only fire when an EXISTING project, already updated by the previous stable release, runs `uds update`/`uds update --apply` against a NEWER version — and pre-release-check.sh's other 31 steps, and CI, all missed both, because none of them perform a real cross-version upgrade: `uds init` runs fresh (nothing to regress against), and `uds update` against a bundled registry version equal to the manifest's already-recorded version returns early before ever reaching the code that broke. This check builds three project shapes (matching the three real adopters that hit these bugs) with a REAL, published previous stable release fetched from npm, upgrades each with the CLI under test via both a plain `uds update -y` and `uds update --apply`, and asserts: content outside the UDS marker block never changes; content inside it changes only by the standards list/count a real upgrade is allowed to add; the commit-message-language heading (CLAUDE.md) is byte-identical, not merely present; the "this is just an index" reminder is present; `uds update -y` and `uds update --apply` agree on which generator produced a file; and a second `--apply` immediately after a first changes nothing. Fails loudly (exit 2, not a skip) if npm is unreachable or the previous version was never published — this check's entire value is exercising a real release, and silently passing without one would reopen exactly the blind spot it exists to close. Verified both ways: `--cli="npx -y universal-dev-standards@6.13.0"` reproduces both regressions above (the CLAUDE.md language flip and the AGENTS.md generator flip), with the actual diff printed; the local dev CLI (commits `e1524872` + `8373207d` applied) passes clean on all three shapes.

### Fixed

- **A plain `uds update -y` (not `--apply`) silently replaced a project's Traditional Chinese CLAUDE.md commit-message heading with the English one, and could report a `--plan --integrations-only` dry-run diff that ignored the project's display language.** `updateCommand`'s main flow and its `--plan` dry-run each independently derived the integration block's content language from `output_language`/`commit_language` alone (the commit-message language), ignoring `display_language` (the setting `uds init` and the reconciler have always used for "what language do you want to read"). A project installed with `display_language: zh-tw` and `output_language: bilingual` — a common combination — therefore got the correct `## 提交訊息語言` heading from `init`, and `## Commit Message Language` from the next plain `uds update`, discarding a language choice that was already correct. Measured against two real adopters (asiaostrich-telemetry-server, EngramGraph) upgrading 6.12.0 → 6.13.0. The bug predates 6.13.0 (present since 2026-03-25, commit `ad555d41`) and was invisible whenever `uds update` ran against an already-current project, since it returns early before reaching this code in that case — it only ever surfaced on a real version bump, which is why it looked like a new regression. `buildToolIntegrationConfig` (used by `--apply`/the reconciler) already had the correct derivation, added 2026-09-16; both remaining call sites now share it via the new `resolveIntegrationLanguage(manifest)`. A regression test reproduces the exact defect against a real temp project and the real generator (no mocking), and a static guard fails if the old inline derivation reappears anywhere in the CLI source.
- **`uds update --apply` (the reconciler) rewrote a project's AGENTS.md into a completely different, opencode-shaped document the moment `generateAgentsMd` had ever written one — even on the very first `--apply` immediately after a fresh `uds init`, with nothing else changed.** `desired-state-calculator.js`'s `calculateIntegrations` resolved any `manifest.integrations` entry named `AGENTS.md` to the `opencode` tool via `resolveToolKey`, regardless of whether opencode (or its alias `codex`) was an actually-selected AI tool — `uds init` always records `AGENTS.md` there once the universal summary is written (a tracking marker, not a record of a tool choice), so every project with `generateAgentsMd: true` and no codex/opencode selected was affected. Per the generator's own design note (added 2026-08-20): the per-tool template is meant to replace the universal summary only when codex or opencode is genuinely selected. Confirmed on three real projects (asiaostrich-telemetry-server, EngramGraph, dev-platform's own `.standards/`), all with `aiTools` containing no codex/opencode entry. `calculateIntegrations` (and `plan-executor.js`'s `executeMigrateBlock`) now check whether the tool is genuinely selected and, when it is not, generate through the SAME `writeAgentsMdSummary` a plain `uds update` already used — `--apply` and a plain `uds update` now agree. New regression tests drive the real `uds init`/`uds update` (no mocking); confirmed red against the reverted fix, including a second-`--apply` idempotency check that caught a follow-on non-convergent-hash bug introduced while building the fix (see the next entry).
- **The universal AGENTS.md summary's "this file is an index, not the standards" reminder (added 2026-08-18) never reached an existing project's managed block — only its fixed header, which a marker-based update never regenerates for a file that already exists.** `writeAgentsMdSummary` only ever replaces the content BETWEEN the `<!-- UDS:STANDARDS:START/END -->` markers for a file that already exists; the reminder lived in the header, outside them. Measured against two real adopters (asiaostrich-telemetry-server, EngramGraph): the reminder was present in neither the file header nor the block, on either side of a real update. The reminder now also lives inside the marker block (worded identically to the per-tool generator's own disclosure, `generateIndexDisclosure` — not a third phrasing), so every project receives it on its next `uds update`/`--apply`, new file or existing. Building this block through the same `wrapWithMarkers` helper the per-tool generator already used (rather than hand-writing the marker lines) also fixed a related gap found while adding it: a brand-new AGENTS.md never carried the "DO NOT manually edit" warning comment either, since only the merge path used to add it.

## [6.13.0] - 2026-09-28

> **Stable Release**: everything in 6.13.0-beta.1 through beta.5 below, with no changes since beta.5. Highlights: the turn-completion hook (an agent must not end a turn having stated a next action it did not take) now covers **Claude Code and Codex**, verified in real sessions of both installed from npm (Codex runs it only after you trust it with `/hooks`); the Claude Code hook actually blocks (through beta.4 it allowed every turn); it works on Windows; `uds uninstall` removes it; `uds init` makes the pre-commit check actually run; `developer-memory` 1.2.0. Gemini CLI is marked legacy (Google retired it for personal accounts in favour of Antigravity CLI, which is not yet supported).

## [6.13.0-beta.5] - 2026-09-28

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test, known limitations and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). **If you installed 6.13.0-beta.1–beta.4, upgrade: the Claude Code turn-completion hook in those versions never blocked.**

### Fixed

- **The Claude Code turn-completion hook never blocked in a real Claude Code session — every adopter of 6.13.0-beta.1 through beta.4 had it wired and running, and it allowed every turn.** Measured 2026-09-28 with Claude Code 2.1.283 in live `claude -p` sessions: when the Stop hook runs, the transcript does not yet contain the final assistant message, so the adapter (which read only the transcript) saw an empty message and allowed 5 of 5 turns that should have blocked; in a longer session it would have judged the previous turn's message instead. Every self-test and unit test passed throughout, because each one hands the adapter a transcript that is already complete. The adapter now takes the final message from stdin's `last_assistant_message`, which Claude Code sends, and reads the transcript only for the human's side (R9) and as a fallback for versions that do not send the field. Re-measured live after the fix. New tests reproduce the shape the hook actually sees at that moment and fail on the old adapter.
- **Codex's hook was installed but never ran, and nothing said so.** Codex skips a project hook until the project is trusted and that exact hook is trusted via `/hooks` — silently under `codex exec`. `uds init --with-hooks` now says this next to the Codex install line, and the standard's *Supported harnesses* and `docs/PRE-RELEASE.md` include the step. Once trusted, the Codex adapter blocked and allowed exactly as its tests say (measured 2026-09-28, codex-cli 0.155.1).

### Changed

- **`turn-completion-integrity` 1.4.1: the Gemini CLI adapter is now marked legacy, and Antigravity CLI is named as not yet supported.** Google retired Gemini CLI for personal accounts on 2026-06-18 in favour of Antigravity CLI (`agy`); enterprise accounts keep both. The adapter is kept for them but has never been confirmed against a real Gemini CLI session, so it is no longer presented as a peer of the Claude Code and Codex adapters. Antigravity CLI's documented Stop hook contract differs from every shipped adapter (config in `.agents/hooks.json`; the payload carries only `transcriptPath`, with no final or human message; a block is `{"decision":"continue"}`), so no adapter ships until that contract has been observed against a real session — the same rule that keeps Cursor unsupported. No behaviour changes: `uds init --with-hooks` still wires the Gemini CLI hook when Gemini CLI is selected.

## [6.13.0-beta.4] - 2026-09-28

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test, known limitations and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Note: 6.13.0-beta.3 never reached npm; its changes ship here.

### Fixed

- **`turn-completion-integrity`'s Stop hook was silently inert on Windows for every adopter through 6.13.0-beta.3 — it ran, found no locale pack, and let every turn end uninspected without printing anything.** `engine.mjs`'s `loadPacks()` built each pack's path with `join(HERE, 'locales', ...)` and passed that filesystem path straight to dynamic `import()`; on Windows that path is `C:\...`, which is not a valid ESM import specifier (POSIX absolute paths happen to also parse as one, which is why this went unnoticed on macOS/Linux). Measured 2026-09-27 in CI (windows-latest): every shipped locale pack failed to load, and every adapter (Claude Code, Codex, Gemini CLI) that should have returned a `block`/`deny` decision returned `undefined` instead. Fixed with `pathToFileURL(...).href`, the same conversion `cli/src/utils/standard-fixer.js`/`standard-validator.js` already used correctly. Four `scripts/check-*.ts` dev-tooling scripts had the identical shape (not exercised by the Windows CI job, since they only run on `ubuntu-latest`, but broken there too) and are fixed the same way. A new repo-wide test (`cli/tests/unit/scripts/no-fs-path-dynamic-import.test.js`) walks `scripts/`, `cli/src/` and `cli/scripts/` for this shape so a future site fails on any platform without anyone needing to remember this incident.
- **A husky-managed `.husky/pre-commit` (written by `uds init`) failed EVERY commit on Windows with `error: cannot spawn .husky/pre-commit: No such file or directory`, even when `core.hooksPath` was correctly wired — for every adopter through 6.13.0-beta.3.** husky v9's own template carries no shebang line, which has always worked on macOS/Linux because POSIX git falls back to `/bin/sh` when a script has no shebang (`ENOEXEC`); git for Windows has no such fallback and cannot spawn a shebang-less file at all, and the error names the hook file rather than the missing interpreter — easy to misdiagnose as a wiring problem rather than a content problem. `uds init` now prepends `#!/bin/sh` to a husky-managed hook when one is missing, on every platform, whether writing a fresh hook or touching an existing adopter file (only ever prepends — an adopter's own shebang, or any other line, is never rewritten). `uds check`'s `[pre-commit]` warning gained a `missingShebang` signal, reported independently of wiring (a hook can be fully wired for commit and still fail every commit on Windows for this reason) and read-only, per its existing design.

## [6.13.0-beta.3] - 2026-09-27

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test, known limitations and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).

### Fixed

- **`uds init` wrote a pre-commit hook (`.husky/pre-commit`, or `.git/hooks/pre-commit` for non-Node projects) without ever confirming git would actually run it.** It relied on husky's own bootstrap — `npm install` triggering husky's `prepare` script to set `core.hooksPath` — which only fires the NEXT time `npm install` runs; if `node_modules` already existed, that never happened. Verified against three real adopters (asiaostrich-telemetry-server, asiaostrich-telemetry-client, machine-setup, 2026-09-26): all three have a `.husky/pre-commit` calling `npx uds check`, none has `core.hooksPath` set, and the check has never once run on commit — silently, with no error. `uds init` no longer installs husky or touches package.json's dependencies for the adopter; it wires `git config --local core.hooksPath .husky` directly instead (the same thing husky's own bootstrap does internally), so the check is live immediately after `uds init`, with or without husky ever being installed. Never overrides an adopter's own `core.hooksPath`, or an existing `.git/hooks/pre-commit` — both are left untouched with a message explaining the check is NOT enabled and why. The non-Node native-hook path no longer unconditionally overwrites an existing `.git/hooks/pre-commit` either (it used to). New `uds check` warning `[pre-commit]` detects a UDS-managed hook file that exists but is not on git's actual execution path (covering direct wiring, husky's own `<dir>/_` shim forwarding, and the native default) and reports the fix — this is how an adopter who already has the defect (like the three repos above) finds out. Advisory only; does not affect `uds check --ci`'s exit code, since this is a per-clone local-config gap, not a standards-compliance defect. `core.hooksPath` is never committed, so this wiring only applies to the clone that ran `uds init` — a message and the new `uds check` warning both say so.

- **Follow-up (2026-09-27): the pre-commit fix above could make an adopter's EXISTING `.husky/pre-commit` fail every commit, if that file still used husky v8's `_/husky.sh` sourcing line.** Verified against a real disposable clone of one of the three adopters above: running `uds check`'s own suggested fix (`git config --local core.hooksPath .husky`) on a legacy template produced `.husky/pre-commit: line 2: .husky/_/husky.sh: No such file or directory` and `git commit` exited 1 — worse than the original silent-skip defect, because that `.husky/_/` shim directory only exists after husky's own bootstrap has actually run, and setting `core.hooksPath` to `.husky` directly makes git execute the file as-is. `uds init`'s `setupHuskyHook` now detects and removes that line when rewriting `.husky/pre-commit` (preserving everything else — the adopter's own added commands, an existing `uds check` line); `uds check`'s `[pre-commit]` warning no longer suggests the hooksPath fix in isolation when it detects the legacy line — it gives the two-step fix (delete the line, then set hooksPath) instead, since `uds init` refuses to run at all on an already-initialized project and cannot fix this for the three real adopters found. New shared helpers `hasLegacyHuskyShLine`/`stripLegacyHuskyShLine` in `git-hooks.js`.

- **`bump-version.mjs` mislabeled `SECURITY.md`'s "Latest stable" row on a pre-release -> pre-release bump — measured live on the 6.13.0-beta.2 release (2026-09-26), fixed by hand at the time.** Its `SECURITY.md` patch found "the row with a bare X.Y.Z version" to identify the stable row; a new pre-release version (e.g. `6.13.0-beta.2`) always has a hyphen and never matches that pattern, so the patch fell through to the one row that did look bare — the unrelated stable row — and overwrote ITS version with the new pre-release version while leaving the stale pre-release row (still `6.13.0-beta.1`) untouched. Extracted the table-generation logic (already correct in `generate-docs.mjs`, unused by `bump-version.mjs`) into a shared `scripts/lib/security-versions.mjs`, and both scripts now regenerate the whole 2-or-3-row block from `(version, stableVersion)` instead of patching a single matched row in place — verified correct across all four version-type transitions (stable→stable, stable→pre-release, pre-release→pre-release, pre-release→stable), in all three shipped languages, via a real end-to-end `bump-version.mjs` run against an isolated repo copy. `check-version-sync.sh`'s existing SECURITY.md check compared only the first data row's version against `package.json` (a position-based proxy that happened to catch this specific incident); it now also cross-checks every row's LABEL against its own version's shape (a "Latest stable"/"最新正式版" row holding a hyphenated version, or a "Pre-release"/"預發布版本" row holding one without a hyphen, is flagged even when the position check alone would pass).

## [6.13.0-beta.2] - 2026-09-26

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test, known limitations and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md).

### Fixed

- **`uds uninstall` never removed the enforcement hooks `installHooks()`/`installCodexHooks()`/`installGeminiHooks()` write — not only for Codex and Gemini CLI (6.13.0-beta.1's documented known limitation), but for Claude Code's own `.claude/settings.json` too, which had the identical gap and had never been reported.** The `hooks` uninstall category only ever touched `.husky/pre-commit` and `.git/hooks/pre-commit`; the settings/config files the three installers actually write were untouched by any uninstaller, so every enforcement hook kept running after `uds uninstall`. New `uninstallClaudeCodeHooks`/`uninstallCodexHooks`/`uninstallGeminiHooks` (`src/uninstallers/hook-uninstaller.js`) now remove exactly the UDS-installed entries from `.claude/settings.json`, `.codex/hooks.json` and `.gemini/settings.json` — identified by command path *and* a script basename UDS is currently known to ship, not by path alone, so an adopter's own hook script placed under the same `scripts/hooks/` directory UDS scaffolds is never removed. An event array left empty after removal is dropped from the config; a config file left completely empty (meaning it held only what UDS wrote) is deleted, otherwise it is rewritten with everything else intact. Malformed JSON is reported as an error and left untouched rather than overwritten. Wired into `uds uninstall`'s existing `hooks` category, its `--dry-run` preview, and the interactive menu's description of that category.
- **The Codex adapter's R9 exemption ("the human asked the turn to end") never actually fired against a real Codex install — `bestEffortLastUserMessage()` in `scripts/hooks/check-turn-completion-codex.mjs` read neither of the two record shapes it tried.** Verified against a real codex-cli 0.156.1 `~/.codex/sessions/**/*.jsonl` transcript: a user message record is `{"type":"response_item","payload":{"type":"message","role":"user","content":[{"type":"input_text","text":...}]}}` — the message lives under `payload`, not at the record's top level and not under a `message` key, so the field was always read as absent and R9 could never exempt a Codex turn. Now reads `payload.type === "message"` first (falling back to the two original shapes for any other record type that might use them), extracts `input_text` content items alongside the existing `text` shape, and does not treat a `role: "developer"` record as a user message. `core/turn-completion-integrity.md`'s "Supported harnesses" section and `docs/PRE-RELEASE.md` updated from "not confirmed against a real install" to the confirmed shape.
- **R9's zh-TW stop-request detector missed "leaving now, resume later" phrasing — measured live: "我要出門了，等我回來再繼續" ("I'm heading out, let's continue when I'm back") really did misfire a Claude Code turn-completion block on 2026-09-25.** Neither that sentence nor "暫停，我要出門" ("pause, I'm heading out") matched any existing `STOP_REQUEST` alternative. Added two narrow alternatives requiring a leaving word (出門/離開一下/先走) to co-occur with either a "resume later" word (等我回來/回來再/明天再/晚點再/待會再) or the bare word 暫停 in the same short span — a leaving word alone ("出門前把這三件做完", an instruction to finish something BEFORE leaving) still does not exempt, per corpus. While auditing the English pack for the same gap, found `\bI'?m (heading|going) (home|out)\b` was unreachable dead code: `isStopRequest()` always calls `normalize()` first, which rewrites "I'm" to "I am", so the contraction-only pattern could never match; fixed to `I(?:'m| am) (heading|going) (home|out)`, verified false before / true after on a bare "I'm heading out."

## [6.13.0-beta.1] - 2026-09-26

> **Pre-release** — install with `npm install -g universal-dev-standards@beta`. What to test, known limitations and how to go back to stable: [docs/PRE-RELEASE.md](docs/PRE-RELEASE.md). Known limitation: `uds uninstall` does not yet remove the Codex / Gemini CLI hook entries.

### Added

- **`turn-completion-integrity` 1.4.0 extends the Stop hook to Codex and Gemini CLI, alongside the existing Claude Code adapter.** Judgement (locale packs, cooldown, rolling window, the self-echo marker) moved into a shared `turn-completion/engine.mjs` so the three per-harness scripts translate their tool's own contract instead of each carrying a copy of the detection logic. Codex (`.codex/hooks.json`, Stop event) reads `last_assistant_message` directly from stdin and blocks via `{"decision":"block","reason":...}` on stdout at exit 0 — its docs state plain text or empty stdout is invalid there, unlike Claude Code where silence allows; the human's last message is read best-effort from `transcript_path` since its exact schema was not confirmed against a real install, so R9 (exempting a human-directed stop) is a documented gap on Codex, not silent failure. Gemini CLI (`.gemini/settings.json`, `AfterAgent` event) gets both `prompt` and `prompt_response` directly on stdin — no transcript parsing needed — and blocks via `{"decision":"deny","reason":...}`, the documented "preferred for all logic" path over exit code 2. `uds init --with-hooks` now also calls `installCodexHooks`/`installGeminiHooks`, gated on whether the adopter selected that tool, so nothing is written into a project that doesn't use Codex or Gemini CLI. Cursor was evaluated and is explicitly named as not supported (unresolved whether its stop hook can actually block a turn). See [Supported harnesses](core/turn-completion-integrity.md#supported-harnesses) and [CLI-INIT-OPTIONS.md](docs/CLI-INIT-OPTIONS.md#enforcement-hooks-beyond-claude-code).

- **`developer-memory` 1.2.0: a `code-reference` staleness check — a memory citing a file path or symbol that has moved or no longer exists is now flagged before it is surfaced, not silently reused.** Reuses the two operating modes `knowledge-graph-memory` 1.0.0 already defines (§2) rather than inventing a third: degraded mode (no graph engine — the assistant verifies the citation itself via Glob/Grep/Read, same mechanism as the existing Memory Verification Principle) and engine mode (a graph engine such as EngramGraph's `egr refs check` reports each citation as `present` / `moved` (with its new location) / `missing` / `unresolvable`). `unresolvable` must never be read as `present` or `missing` — it means the checker could not determine an answer, not that the citation is fine or gone. Hooked into the existing `proactive-surfacing` rule (§4.1) so the check runs before a memory is shown, not after. First batch covers file paths and symbol names (function/class) only; `file:line` is explicitly out of scope — line numbers drift on unrelated edits, a different kind of staleness (see DEC-115 OQ-1, revisited by 2027-01-31). `core/developer-memory.md` §11 adds a non-normative Claude Code `SessionStart` hook example; other tools route through their own repo instruction file (CLAUDE.md/AGENTS.md/.cursorrules/etc.) instead. (DEC-115-L1)

### Fixed

- **`turn-completion-integrity`'s zh-TW and en detectors fired on a conditional commitment whose precondition was the human's own decision.** `"你選定後，我會把這一輪的發想寫成正式決策紀錄…"` ("once you decide, I will write up …") was read as an unkept commitment — the existing exemptions only covered a request for information or a request to report back, not a precondition phrased as the human's decision. zh-TW adds a narrow `你 + short decision verb (選定/選好/決定/確認/回覆/點頭) + 後 + comma + 我` pattern; en adds a grammar-based `(once|after|as soon as) you ..., I` pattern, matching this pack's existing no-verb-list design rather than enumerating verbs. Both corpora gained paired counter-examples (subject not 你/you, or only half the shape present) proving the narrowing does not miss a real unkept commitment; the en pack also documents one known limit left uncovered on purpose (no comma between the precondition and "I" still fires, since widening past that risks missing real commitments).

## [6.12.0] - 2026-09-25

### Added

- **New standard `open-work-tracking` — the downstream half of `deferred-item-exit`.** `deferred-item-exit` requires a deferred item to leave its document for a traceable exit but deliberately leaves that exit's carrier unspecified; nothing kept the carrier itself from rotting once items arrived. This standard covers it with 16 requirements (OWT-001..016): a low-friction capture point (at most two required fields), a release condition recorded beside every waiting item, generated rather than hand-written derivable fields, a currency claim proven from content instead of a bare editable timestamp, a coverage figure that states what it could not see, and an end-of-turn checkpoint that reports open work but never blocks. That last point is deliberately the opposite of `turn-completion-integrity`, which hooks the same event and blocks; a comparison table in the standard keeps an adopter from wiring the two as one. Its two numeric thresholds are marked as initial judgment, not measurement.

## [6.11.0] - 2026-09-18

### Fixed

- **`uds update --plan`/`--apply` never converged for integration files: `Migrate Block: N` kept showing even immediately after `--apply`, on a file byte-for-byte what generation would produce.** `diffIntegrations` unconditionally produced a `migrate_block` action for any integration file with UDS markers — "we always update integrations since content is generated dynamically" — because the desired state never carried a hash to compare against (`hash: null`, "computed after generation", and then never actually computed). The desired-state calculator now generates the integration content the same way `--apply` itself would (`buildToolIntegrationConfig` + `generateIntegrationContent`) and hashes just the UDS block, so `diffIntegrations` can tell "content already matches" from "content differs" the same way every other category already does, and reports `unchanged` instead of `migrate_block` when they match. A file whose block genuinely is stale (hand-edited, or generated by an older CLI) still produces `migrate_block` as before. Generation failing for any reason (e.g. a tool the registry cannot resolve) falls back to the old unconditional behavior rather than crashing the plan.
- **`uds check` could print two contradictory "referenced" claims about the same integration file in one run.** `standardsReferenced` ("{count}/{total} standards referenced") scans the whole integration file body — every place a standard's name is mentioned. `standardsNotReferenced` ("Standards not referenced (optional):") only looks at structured `Reference:`/`參考:` lines. A standard mentioned in the file's prose but never listed on a `Reference:` line satisfied the first claim and failed the second in the same run — same English/Chinese word ("referenced"/"參考"), two different measurements, read as a contradiction. Renamed the second message in all three locales to say precisely what it checked (absence from a `Reference:`/`參考:` line) instead of the blanket "not referenced" claim.
- **A bare `uds update --plan` and `uds check` never said Skills or Commands were behind the latest UDS release.** Version staleness was only ever computed by `uds update --plan --skills`/`--plan --commands` — the general reconciliation `--plan` (no scope flag) called a different function that never touched it, and `uds check` had no equivalent at all. An adopter running plain `--plan` or `check` saw a clean report with Skills a full minor behind and no hint that a scoped plan, or `uds update --skills`, had anything to do. Both now print a short `<tool> (<location>): vOLD → vNEW` note when any installed Skills or Commands version is behind, alongside the command that fixes it. Modeled on the existing top-level "Version: X → Y ⚠" row rather than on the integration-block integrity check (XSPEC-418 R1): being behind the latest release is ambient, expected state until the adopter updates, not a compliance defect the way a modified/missing UDS block is — so it does not fail `uds check --ci`.
- **The 6.10.0 dead-link rewrite (P2) deleted a reference written against a pre-6.0.0 filename instead of rewriting it, and could leave a dangling comma behind.** `resolveStandardReferences` compared a `Reference:` line's stem only against the manifest's installed list — never against `STANDARD_ID_MAPPING` (conversion-rules.js), the same old-filename→current-id table `yaml-generator.js` already used elsewhere. A line reading `.standards/commit-message-guide.md` on a project that installed `commit-message` looked exactly like a retired, UDS-owned standard the project chose not to install, and was deleted instead of rewritten to `.standards/commit-message.ai.yaml`. Separately, the comma cleanup after a deletion only handled a trailing comma, a doubled comma, or a stray space before one — not a comma left immediately after the colon when the FIRST reference on the line was the one removed (`Reference:, .standards/other.ai.yaml`). Rebuilt as split → resolve-or-drop → join instead of patching punctuation around a deleted substring.
- **A primary standard reference deleted by the 6.10.0 `resolveStandardReferences` bug did not come back on its own, even after the fix above.** Rewriting away the dangling comma the deletion left behind restores the LINE's punctuation, not the deleted item itself — a UDS rule-template section (e.g. "## 提交訊息標準") lives outside the UDS markers, so nothing regenerates its content once an item is gone. Added a narrow, deliberately scoped auto-repair for this one situation: when a line's heading matches a UDS rule-template heading EXACTLY (any language `RULE_TEMPLATES` ships), and that template's PRIMARY reference (the first `.standards/...` item on its own `Reference:`/`參考:` line) is missing from the file's line, and that standard is genuinely installed, it is added back at the front — everything else on the line (the project's own entries, options files, existing order) is left untouched, no secondary template item is ever restored, and a user-authored section (any other heading) is never touched. Idempotent. Fixes only what 6.10.0's deletion caused; does not attempt to repair references corrupted by unrelated hand edits.
- **A plain `uds update` never repaired a broken `integrationConfigs[file].categories` left behind by the Q1 bug above — only `--sync-refs` did.** A manifest already carrying `categories: []` (from an older buggy `--sync-refs` run) stayed broken through every subsequent plain `uds update --yes`: that command's own integration-sync step writes `integrationBlockHashes` but never even reads `integrationConfigs`, so nothing there ever corrected it — and the next `uds check --restore-missing` then rebuilt the integration file from that broken stored config, silently dropping sections again. `uds update` now repairs an empty or unrecognized `categories` value the same way `--sync-refs` does (`calculateCategoriesFromStandards`), and leaves an already-valid list untouched so a plain update does not turn into a full re-sync every run.
- **`uds update --sync-refs`/`--integrations-only`/`uds check --migrate`/`uds config` could silently downgrade `manifest.version`, and the same sync path computed an empty category set on a normal 3.4.0 manifest.** Five write sites hardcoded an old schema-version literal (`'3.1.0'`/`'3.2.0'`/`'3.3.0'`) instead of the CLI's current schema version (`3.4.0`) — running any of those commands on an already-current manifest wrote the version backwards. Separately, `calculateCategoriesFromStandards` (the function `--sync-refs` uses to decide which sections belong in CLAUDE.md/AGENTS.md) looked up each standard by filename, but a 3.4.0 manifest stores bare stems (`commit-message`, not `commit-message.ai.yaml`) — every lookup missed, the category set came back empty, and the next `--sync-refs` (or a `--restore-missing` rebuild) regenerated the file missing its anti-hallucination/commit-message/code-review sections entirely. Both are now fixed at their single point of truth: a shared `bumpManifestVersion` helper that only ever moves a manifest's version toward current, never backward, and the same stem-aware category lookup (`categoryForStandard`) already used elsewhere in the same file. This restores category calculation to how `--sync-refs` derived it before 6.10.0 — computed from the standards actually installed, not a fixed list — so a full regeneration (`--sync-refs`, `--integrations-only`, or a plain `uds update`) now writes every section that has a rule template and an installed standard behind it (currently 9), not only the 3 sections a fresh `uds init` seeds; a plain block update for a project that already has its full set of sections is unaffected.
- **A sentence merely mentioning the UDS marker text could be mistaken for the real block boundary, and everything between the mention and the real END marker — including the adopter's own content — was deleted (v3.5.0–6.10.0).** Every marker-locating call site used `content.indexOf('<!-- UDS:STANDARDS:START -->')`/`.indexOf('...:END -->')` directly, which matches the marker text anywhere in the file: a sentence explaining the marker syntax by quoting it verbatim (this project's own CLAUDE.md does exactly that), or a fenced code sample containing it, was indistinguishable from the real boundary. This affected all four write paths that regenerate an integration file's UDS block: `uds update --integrations-only`, `uds update --apply`'s `migrate_block` reconciler path, `uds update --sync-refs`, and `uds check --restore` (which XSPEC-418 R6 extended to also restore a damaged UDS block). A marker now only counts when, after trimming, it occupies an entire line by itself and that line is not inside a fenced code block (``` / ~~~); every call site goes through one shared `locateMarkerBlock` helper, enforced by a static-scan guard test so a future call site cannot regress back to raw `indexOf`/`includes`. A file with two genuine marker pairs (corrupted, or a hand-edit gone wrong) is no longer guessed at — every write path refuses and reports both marker lines by number, and `uds check` reports it explicitly instead of folding it into "modified" or "no markers found".
- **`uds check --ci` could print a visible ✗ for a broken integration block and still exit 0 saying the project was compliant.** `checkIntegrationBlocksIntegrity`'s result (modified/missing/UDS markers removed) was computed and printed, then discarded — the final verdict only looked at standards-file integrity. If your CI has been passing on a project whose CLAUDE.md/GEMINI.md/etc. UDS block was actually removed or edited, that is this bug, and `--ci` will now correctly fail until the block is restored (`uds update --integrations-only`) or the project is otherwise brought back in sync. Interactive `uds check` (no `--ci`) is unaffected — it still exits 0 so it never interrupts normal use. (XSPEC-418 R1)
- **Integration files (CLAUDE.md, CLAUDE.local.md, AGENTS.md, etc.) were tracked by both their UDS block AND their whole-file content, and the two checks could contradict each other in the same run.** A fresh `uds init` never recorded a whole-file hash for these files, but `uds update --integrations-only` did — after which ANY edit outside the UDS block (exactly the customization the marker-based update is supposed to preserve) made `uds check --ci` report `CLAUDE.md (modified)` and exit 1, in the same run its own block-integrity check said the block was intact. Separately, `uds check --restore` correctly regenerated a damaged block (preserving content outside it, no data lost) but only refreshed the whole-file hash, never the block hash — so the very next check reported `CLAUDE.md (UDS block modified)` for a block that had just been correctly restored. Integration files are no longer added to `fileHashes` (only to `integrationBlockHashes`, which already tracks just the block) — walked every write site, not just the two originally reported, including the `--apply`/`--plan` reconciler path and `--sync-refs`; an existing manifest with a stale whole-file entry for one of these files has it removed on the next `uds update` (or `uds check --restore`/`--migrate`), keeping the block hash. `uds check --restore` on an integration file now updates the block hash to match what it actually wrote. Verified against a real adopter manifest carrying this exact stale entry: `uds check --ci` went from exit 1 to exit 0 with the fix, on identical input. Two gaps found by follow-up review are also closed: `uds check --restore` used to do nothing at all for a damaged UDS block — it is driven by `fileStatus`, built entirely from `fileHashes`, which no longer contains integration files, so it silently restored zero files while the block sat untouched; `--restore` now also regenerates a block reported as modified or missing its markers (unaffected content outside the block, and `--restore-missing` behave as before). And because the new pruning above only runs on a write, an existing manifest with a stale whole-file entry stayed red on `uds check --ci` forever — a plain, read-only `check` never had a chance to clean it up; the standards-file integrity check now also skips, at read time, any `fileHashes` key that is also tracked by `integrationBlockHashes`, so an unmodified project reports clean without needing an `update` first. (XSPEC-418 R6)

### Added

- **`uds init --claude-target <project|local>` and `uds update --claude-target <project|local>`: adopt UDS personally in a repo with a team-owned `CLAUDE.md`.** Until now, UDS's Claude Code integration always wrote `CLAUDE.md` — the file teams share and commit — with no way to redirect it. An individual adopting UDS for themselves in a repo that already has a team `CLAUDE.md` had to hand-move the UDS block to `CLAUDE.local.md` (a file Claude Code natively supports, loaded right after `CLAUDE.md`), and from that point on `check`/`update`/`uninstall` all reported errors or silently wrote back into the team file — including deleting the moved file's own tracked hash as an "orphan" during routine cleanup.
  `--claude-target local` on `uds init` writes the integration content to `CLAUDE.local.md` from the start; the team's `CLAUDE.md` is never touched. `uds update --claude-target <project|local>` switches an *existing* install's target without a reinstall — it removes the UDS block from the old file (keeping anything else written there; a file left 100% UDS-generated is deleted, matching `uninstall`'s existing rule), writes the new target, and updates the manifest whether or not the new target already holds a hand-moved block. `check`, `update` (including `--integrations-only`/`--force`), and orphan-hash cleanup all now resolve the tool's actual target file through one function rather than each independently assuming the default — a project that never sets `--claude-target` sees no change at all: the manifest gains an `integrationTargets` field only when `local` is chosen. `--claude-target` does not affect `AGENTS.md`; keep excluding that yourself via `.git/info/exclude` if you don't want it committed either. `CLAUDE.local.md` is not written to `.gitignore` automatically — add it yourself — and being untracked, it exists only in the git worktree that creates it. See [CLI-INIT-OPTIONS.md](docs/CLI-INIT-OPTIONS.md#claude-code-integration-target---claude-target). (XSPEC-418 R2–R4)

## [6.10.0] - 2026-09-16

### Fixed

- **`uds update --apply` forgot every command it did not touch, and `uds check` called that intact.** A project with 51 OpenCode commands drifted three files; the plan listed those three, and after `--apply` the manifest held three `commandHashes` — the other 48 files stayed on disk with nothing tracking them. The same `uds check` run then printed "Commands: 51 installed" and "✓ All command files intact (3 files)", and tampering with one of the 48 changed neither line (measured 2026-09-16 in a clean temp project on 6.9.0). The reconciler deleted every hash key for an agent before merging the new ones, which is correct only when the installer reinstalled all of that agent's commands — `uds update`'s own call sites do, the plan path does not. It now merges, exactly as the skills path always did, and a planned deletion removes just that file's entry. `uds check` additionally lists installed command files that no hash covers, so the two numbers can no longer disagree in silence.
- **Integration files pointed at standards that are not on disk, and the reference check called them synced.** On a project installed with `--format ai`, `uds update --integrations-only` wrote `Reference: .standards/anti-hallucination.md` and `.standards/checkin-standards.md`; both files exist only in the `human` format. The rule templates spell their references as `.md` regardless of the installed format, and because the rule sections sit outside the UDS markers, a marker-based update never refreshed them — a file first written by an older CLI kept `.standards/commit-message-guide.md` two majors after that file stopped shipping. References are now resolved against the standards this project actually installed, in the format it installed them, both when generating and when updating an existing file; a reference to a standard the project did not adopt is dropped rather than left dangling. `uds check` reports references whose file is missing instead of matching on the name with the extension stripped. Only standards UDS itself ships can be removed: a reference the project added to a file of its own under `.standards/` is left exactly as written.
- **`uds check` recommended `uds update --sync-refs`, which could not run.** `--sync-refs` aborts when the manifest has no `integrationConfigs`, and that key is written only by `uds init`'s interactive flow — a project created with `uds init -y` has `{}` from the first day, so a brand-new 6.9.0 project was already in the state the error message blames on old versions and manual copying. `--sync-refs` now rebuilds the config from the manifest (integrations, AI tools, standards, options) instead of refusing, and `uds check` only names `--sync-refs` when it can actually run; otherwise it points at `uds update --integrations-only`.
- **`uds check` reported an adopted standard as missing from the index.** The id-to-filename map was built from `source.ai` only, but some registry entries store `source` as a string — `zh-tw-locale` is `extensions/locales/zh-tw.md` — so its installed file, `.standards/zh-tw.md`, was never recognised and the count read "67/68 標準已參考, 缺少: zh-tw-locale" on a file that lists it.
- **Reference sync reported option files as orphans and suggested filenames UDS no longer ships.** Options are recorded in `manifest.options`, not `manifest.standards`, so every `.standards/options/*.ai.yaml` reference was reported as "not in manifest"; and the "standards not referenced" list was built from a hand-written table of pre-6.0.0 names (`git-workflow.md`, `error-code-standards.md`, `project-structure.md`). Options are now recognised, and the list names only files this project actually holds.
- **`uds check` listed `AGENTS.md` twice.** Codex and OpenCode share one file; the check iterated tools rather than files. It now reports each file once and names the tools that share it.
- **Seven `core/*.md` standards have not been installed since 6.0.0, and none of them said so ([#180](https://github.com/AsiaOstrich/universal-dev-standards/issues/180)).** Their `.ai.yaml` counterparts were removed in 6.0.0 and the documents were deliberately kept under `core/` as references for the adoption layer — a reasonable decision, recorded in `docs/MIGRATION-v6.md` §2 and in `scripts/reference-only-standards.json`, and stated nowhere a reader of the document itself would meet it. A migration guide is read once at upgrade time; `core/` is read continuously, and anyone walking it to answer "what standards does UDS have" counted 152 files, seven of which `uds init` has never installed. Each of the seven now opens with a `<!-- UDS:REFERENCE-ONLY -->` notice, in English, zh-TW and zh-CN, pointing at the migration record and at the machine-readable list. A new gate (`npm run check:reference-only`, wired into CI with both self-test arms) derives the shipped surface from every `source.human` path in the registry, treats the difference against `core/*.md` as the reference-only set, and requires each member to disclose it — and equally requires a document that ships to *not* carry the notice, so a standard that starts shipping again cannot leave a lie behind. Deriving the set instead of checking seven names is what keeps the next descoping from repeating the same silence.
- **`--format human` installs delivered `testing-standards.md` under two standard ids and never delivered the full-coverage document.** The `full-coverage-testing` registry entry pointed `source.human` at `core/testing-standards.md`, so `core/full-coverage-testing.md` — a live standard, maintained as recently as XSPEC-288 — was installed by nobody, and a human-format manifest listed the same path twice. `check-registry-completeness.ts` Check 2 could not see it: it accepts an entry when *either* the human or the ai path appears anywhere in the registry text, and the ai path was there. Found by the reference-only gate above on its first run, as an eighth orphan among the seven expected. Verified with a real `uds init --format human` install before and after.
- **`uds update --sync-refs` wrote a standards count that `uds check` then contradicted.** On a project whose manifest held 73 standards, `--sync-refs` rewrote CLAUDE.md to announce 76, and `uds check` replied "index declares 76 standards, manifest actually has 73"; `--integrations-only` produced the right number, which made it look like a counting bug rather than a sourcing one. `--sync-refs` regenerated the file from `integrationConfigs[file]`, whose `installedStandards` is a snapshot taken at install time and refreshed by nothing — so on a project upgraded across majors it still listed standards that stopped shipping in 6.0.0, and whatever it listed became the file's content. It now regenerates from the manifest, as `buildToolIntegrationConfig`'s own docblock has said it must; the stored snapshot only still decides `outputLanguage`, so a manifest that predates that option cannot silently reset it.
- **The installed-standards index said "options 0" on every project.** `uds init` reduced the installed list to basenames, and everything downstream classifies an option by an `/options/` segment — with `contentLayout: flat` there is no directory left to recover it from. A project with 66 core standards and 7 options was told it had "73 (73 core, 0 options)". The same reduction sent every option file in AGENTS.md to `.standards/<name>.ai.yaml`, one directory above where option files install, so each one was a dead link under a heading telling the agent to read them. Paths now arrive intact, and the AGENTS.md summary writes `.standards/options/` for options and honours the project's format instead of assuming `ai` (a `--format human` project was being handed `.ai.yaml` names for files it holds as `.md`).
- **Following the migration guide made `uds check` report faults, and the fix it offered could not work.** MIGRATION-v6 §2 said to delete the seven descoped `.ai.yaml` copies by hand. Doing so left their `fileHashes` records behind, so `uds check` reported seven files as missing and recommended `uds check --restore`, which then failed on every one with "could not determine source" — the source has not existed upstream since 6.0.0. The tool asked the adopter to undo its own documentation using a command it already knew could not succeed. A missing file whose name UDS no longer ships anywhere is now reported apart from missing files, in grey, with the remedy that works; `uds update` drops those records and says which, including on a project already on the latest version, which is where every adopter who followed the guide necessarily is. `--prune` does not reach them: it deletes what it finds while walking `.standards/`, and these are precisely the files that are no longer there.
- **UDS regenerated AGENTS.md and did not record what it had written.** `uds update --integrations-only` followed immediately by `uds check` reported `AGENTS.md (modified)` on a file nothing but UDS had touched. All three call sites that write AGENTS.md recorded `integrationBlockHashes` and none recorded `fileHashes`. A record that already exists is now refreshed; a file the manifest does not track is still not enrolled, because that summary is one adopters extend.
- **On Windows PowerShell, a successful run looked like a failure.** Progress lines went to stderr, where PowerShell 5.1 wraps any output from a native command in a `NativeCommandError` — including `✔ Regenerated 2 integration files`, the line saying it had worked. Measured before the change: 9 lines on stdout, 2 on stderr, both of them the spinner. All 47 spinners now report on stdout; stderr is empty on a successful run.
- **Deletion plans gave one reason for three different situations.** "no longer in desired state" was printed for a standard UDS retired upstream, an option the project deselected, and a path the desired state does not model — three different right responses. The reason now says which, and whether re-selecting would bring the file back. `.standards/release-config.yaml` is no longer a deletion candidate at all: `uds init` writes it from the release mode the user picked and `uds config` rewrites it, so a plan that deleted it was discarding a setting and calling it reconciliation. It is kept with the reason stated, not skipped silently.
- **A .NET Framework project was handed four commands, three of which cannot run.** `.csproj` has named two incompatible build systems since 2017, and the detector keyed on the extension alone: an old-style project (`<TargetFrameworkVersion>`, no `Sdk` attribute) got `dotnet build`, which fails with `MSB4019`, and `dotnet list package --vulnerable`, which silently reports nothing for `packages.config` because it reads `PackageReference` only. Old-style projects now get `msbuild` for `build` and blanks elsewhere — the unknown-ecosystem branch already returns blanks "so user fills them in", and a blank a human completes beats a command that looks authoritative and fails on first use.
- **Every generated instruction file opened by telling the agent to read a directory that is never installed.** All nine tools, in every language, began "PRIORITIZE reading the concise rules in `core/` (e.g. `core/testing-standards.md`)". `uds init` installs into `.standards/` and has never created `core/` in an adopter's project — that is where standards live in the UDS repo, not in the repos that adopt it. 36 copies of the same two sentences, all wrong the same way, and a clean 6.9.0 install wrote them. They now name `.standards/`, and a test walks the generated output so a tenth tool cannot reintroduce it.
- **`uds update` rewrote a Chinese CLAUDE.md in English.** `uds init` writes integration content in `display_language`; every regeneration path derived it from `output_language`, the commit-message language, which defaults to `english`. Content language now follows `display_language` and falls back to `output_language` only when there is no display setting to go on.


### Added

- **`uds check` now reports paths an instruction file mentions that do not exist.** Previously it only examined `Reference:`/`參考:` lines and only `.standards/` paths, which is the right scope for reference *sync* — those are the lines UDS generates — and the wrong scope for "does this instruction point at anything". Prose outside the UDS markers, left by an older install and revisited by no regeneration, sent agents to files that are not there. The scan is existence-based rather than shape-based, so a project with its own `core/` directory is not accused of anything, and it ignores paths inside URLs. It found two of the defects fixed in this release on its first run.

## [6.9.0] - 2026-09-14

### Migration notes for adopters

- **`uds update` no longer deletes files automatically.** It lists UDS files that can be removed, deletes them only with `--prune`, and only ever deletes files UDS itself wrote. Workflows that relied on automatic cleanup should add `--prune`. (#168, #165 — details under Fixed.)
- **An unrecognised `--content-mode` value now prints a warning and still uses `index`** (6.8.0 also generated the `index` output for it). From 7.0.0 it will be an error. `--content-mode full` is deprecated and resolves to `index` with a notice. (Details under Deprecated.)
- **Codex, OpenCode and other non-Claude tools installed with `uds init -y` now receive skills in their own directory** (for example `.agents/skills/` for Codex) instead of `.claude/skills/`. Running `uds update` on an existing install migrates it. (Details under Fixed.)
- **Antigravity now gets `.agents/skills/` and `.agents/AGENTS.md`** instead of nothing and `INSTRUCTIONS.md`. Antigravity only discovers `.agents/` once the directory is a registered project; `uds init` prints this.
- **Hooks written into `.claude/settings.json` by `uds init --with-hooks` in 6.8.0 and earlier use a string format that never ran.** `uds update` does not handle hooks, and re-running `uds init --with-hooks` does not remove the old entries or `scripts/hooks/*.js`. To get working hooks, re-run `uds init --with-hooks`; you may delete the old `.js` entries by hand.

### Fixed

- **`uds update` no longer decides ownership by looking in a hash table (XSPEC-384, issues [#165](https://github.com/AsiaOstrich/universal-dev-standards/issues/165) and [#168](https://github.com/AsiaOstrich/universal-dev-standards/issues/168)).** Two users reported opposite defects in one command: it deleted a hand-written project document under `.standards/` with no warning, diff, prompt or backup (#168, found only by diffing `git status` line by line), and it kept standards the registry had dropped, in both the manifest and on disk, while `upstream.version` advanced to "latest" (#165). Both come from one boolean answering two independent questions — *did UDS write this file* and *is this still a shipped standard* — and each issue is one end of the overloaded axis. Ownership is now recorded when UDS writes, in a new manifest `provenance` field keyed by the path the copy actually returned rather than one re-derived from the source name (the re-derivation is what put five `.standards/options/<name>.ai.yaml` entries in `fileHashes` for files that live at `options/<category>/<name>.ai.yaml`). Provenance is append-only where `fileHashes` is current state; a record pruned in step with `fileHashes` would fail at the same moment and add nothing. Deletion now needs both facts to agree, and every other combination is kept **with the reason printed**. Ownership that cannot be determined resolves to keep — the branch the old code declined to take. Existing installs carry no provenance, so the first upgrade attributes nothing and removes nothing; provenance is established only at the end of a run that wrote the full set. Deletion is additionally gated behind a new `--prune`, deliberately not `--yes`: `--yes` is set in CI, and letting it authorise deletion would arm the destructive path exactly where nobody can see it. The staging policy for enabling deletion by default sits in one named constant (`PRUNE_POLICY`) because XSPEC-384 §4 has not decided it. Every removal report prints its denominator — files examined, owned, foreign, unknown, excluded and why — because a report listing only its targets is indistinguishable from a scan that only saw those files. Both issues are pinned by tests proven red first.
- **Skills went to a directory eight of nine tools never read.** In the non-interactive path (`uds init -y`), skills for every skills-capable tool except Claude Code were written into `.claude/skills/`; a Codex repo with `--mode skills -y` got zero skills and no message. The skills-capable set and the marketplace decision now come from the path table, a detected tool with no verified skills path installs nothing and says so, and `uds update` re-derives the agent when converting a legacy manifest instead of assuming `claude-code`. Codex's unverified `fallbackSkillsPath: '.claude/skills/'` is removed. The interactive flow was never affected.
- **Roo Code could never be installed.** It had path-table entries but no detector, and its identifier was `roo` in one table and `roo-code` everywhere else, so `uds init` wrote instructions to `roo-code.md` in the repo root. Detection now uses `.roo/` and `.roorules` (deliberately not `.clinerules`, which is Cline's own marker), and skills no longer fall back to `.claude/skills/`, which Roo Code's docs do not list. Based on Roo Code's documentation; not measured against a live Roo Code install.
- **Antigravity: UDS installed nothing for six months, and the instruction file was one it never reads (XSPEC-355 OQ6).** Skills now go to `.agents/skills/` and instructions to `.agents/AGENTS.md`, confirmed by the tool's binary, its bundled guide, and a live run with a decoy path. Its tier moves from `minimal` to `partial`.
- **Every hook UDS had shipped was inert, and adopters received four broken hooks.** Hook entries were written as bare strings (only the object form runs); `scripts/hooks` was not in the npm package; hooks were ESM `.js`, which fails under `"type": "commonjs"` (now `.mjs`); and the commit-message validator ran on every prompt (`UserPromptSubmit`) and exited 1 each time (now `PreToolUse(Bash)`, inspecting only a real `git commit -m`).
- **`uds check` restore overwrote generated integration files with a stale template.** For Claude Code that was a 140-line file last touched 2026-03-25. Restore now regenerates from the config the installer recorded, leaving content outside the managed block untouched; Antigravity and Gemini CLI gain a restore path, and Codex's fallback no longer points at a directory that does not exist.
- **The Codex/OpenCode `AGENTS.md` carried no disclosure.** The 2026-08-18 disclosure fix reached only one of two generators; selecting codex or opencode routed `AGENTS.md` through the other one. Fixed in both languages and both output formats.
- **cline, windsurf, roo-code and Antigravity integration files pointed at the commit-message rule instead of stating it.** The format and valid types are now written inline, as the Codex file already did.

### Added

- **`turn-completion-integrity` — an agent must not end a turn having stated a next action it did not take.** Enforced at turn end by a Stop hook rather than an instruction. The detector ships with English and zh-TW language packs and a mutation-tested corpus; it reads the human's last message so an instruction to stop is not treated as an abandoned commitment, recognises an itemized "what is blocked on whom" list as a legitimate ending, and treats "tell me when it's done and I will verify" as conditional. `uds init --with-hooks` now warns when your language has no pack, because in an unlisted language the hook installs and can never fire. zh-TW and zh-CN translations included.
- **`deferred-item-exit` — six standards produce deferred items and none of them said where those items go (XSPEC-391).** An adopter's one design session produced an ADR and a spec carrying five items marked "to be decided" / "separate effort" / "not in v1", and **all five entered no tracker at all**. The cause is not forgetfulness. Measured across the six standards that produce such items — `adr-standards`, `spec-driven-development`, `retrospective-standards`, `feature-discovery-standards`, `code-review-checklist`, `acceptance-criteria-traceability` — a grep for `issue|tracker|backlog|task id|work item` returns 13 hits and **not one of them is an exit**: ADR's `Technical Story` is an input reference, retrospective treats a tracker as a metrics source, feature-discovery mines tickets as requirement input, AC-traceability requires a link only for externally-blocked coverage, and all 8 hits in code-review are the English word "issues" meaning problems. Each standard says how to write its document well; the document is then the end of the line. The new standard states the missing relation once — a deferred item has a traceable exit outside the document, and the document carries that exit's identifier — and the six producers plus the `brainstorm-assistant` skill each gain a **one-line pointer to it rather than a copy of it**, because six copies of one rule rot in six directions. **The carrier is deliberately unspecified**: an issue, a tracked TODO, a manifest row, a line in a backlog file all satisfy it, and the test is "has this item left the document", never "which tool". Three findings shape the rules. First, the exit must still resolve *after* the change that produced the document lands — two observed leaks satisfy every other condition and still lose the item (the todo written into an issue the merge closes; the todo written into a comment on the exit, pushed out of view by later comments). Second, **a present link is not a working link**: the reporting adopter's own gate would have passed his strongest example, a document reading "to be decided together with issue #19" where #19 contained nothing about it — so DEX-005/006 require that "linked and content-verified" and "linked, content unverified" never print the same green, since an unknown reported as a pass is worse than an unknown reported as unknown. Third, the anchor is the document's **structure** (ADR's `Consequences`, a spec's out-of-scope section, a retrospective's `Action Items`), not its wording: structure can be enumerated and a wording list cannot, so DEX-008 requires any wording list to declare its coverage unknown, and DEX-009 requires any window size ("within 3 lines") to carry its provenance or be marked uncalibrated. The standard is written entirely as relations that must exist and never as mechanisms that must maintain them, per DEC-049 — and it says plainly, in its own text, that **UDS ships no gate for it**, because a standard that states a rule while nothing executes it is worse when it does not admit that than when it does. `adr-standards` additionally gains an explicit boundary it had never stated (a grep for `acceptance criteria|\bAC\b|驗收` across it returned **zero**, against a control of 84 hits in `acceptance-criteria-traceability`): **acceptance criteria are maintained in exactly one place, the SPEC**, and the ADR links to them — the copied list has two owners, one is never updated, and the measured consequence is an ADR whose checkboxes all read unticked after the work shipped, invisible to coverage tooling that reads only the spec.
- **`AUTH_SCOPE_EXTRACTION` — the tenant boundary is a `WHERE` clause, and nothing in a migration forces you to look for it (`reverse-engineering-standards` 1.3.0, issue [#166](https://github.com/AsiaOstrich/universal-dev-standards/issues/166)).** In a real PHP → C# migration, a tenant-scoped account-listing endpoint lost its isolation predicate during the rewrite: per-role scoping was replaced with a coarse "is this account any enabled administrator?" check, and the endpoint returned every account in the database regardless of which tenant asked. It shipped, it passed every existing test — the method had none — and it surfaced when a customer reported seeing account information that should not have been there. `test-completeness-dimensions` Dimension 4 already names cross-tenant access, so the dimension was never missing; what was missing is a step that forces the recall at migration time. Three properties let this class survive every gate: the security-critical line reads as one filter among several because it lives inside a query rather than in the request/response contract; shape-based assertions cannot see scope, so "200 with a non-empty list" passes identically with the clause deleted; and a shared scope resolver existing elsewhere in the codebase reads as coverage while a new call site reimplements the query without it. The new stage runs alongside Implicit Rule Scan and mechanically derives every predicate bounding results by the operator's own identity — including scope enforced outside SQL by ORM global scopes, repository base classes, RLS policies and filter-injecting middleware, because a grep over SQL alone reports a smaller set than exists and a smaller set here reads exactly like a safer one. Each match is recorded with `file:line`, its self-binding and its triggering branch; the oracle is predicate equivalence on every role branch and per call site, not output shape. RE-AUTH-001 requires a negative test asserting the **absence** of another operator's records (with the self-check: delete the predicate in a scratch copy, and if the test still passes it was never testing scope); RE-AUTH-002 blocks cutover on any predicate whose ported equivalent is unverified.
- **A written-down date now has to mean something (`tech-debt-standards` 1.1.0, `governance-layer` 1.1.0).** The registry template has demanded an `Owner` and a `Target Resolution Date` since 1.0.0, and nowhere in either standard did anything say what happens when that date passes — a grep for `overdue|past due|expired|exceed` across `core/tech-debt-standards.md` returned nothing, while a control grep for `Owner` returned a hit, so the absence was real and not a broken query. Worse, `Registry Storage Options` listed "Dedicated spreadsheet" as fully legal: a table no program can read satisfies every other requirement in the section, and nothing about it is wrong until the date passes and nothing happens. `tech-debt-standards` gains **Overdue Handling** — exactly three legal dispositions on expiry (resolve / withdraw / extend-with-a-written-reason), TD-EXP-001..006, an explicit prohibition on implementing expiry as automatic extension or automatic closure (both stop the clock and neither leaves a trace that they did), and an **Unattended Declaration** as the compliant alternative for teams that cannot run a check. Each storage option now carries the condition under which it is legal; the spreadsheet is deliberately kept, because it is often the only format the people funding the work will open. `governance-layer` gains `review_by` on the Risk Acceptance Clause (an acceptance whose `review_by` has passed is not valid, and the pipeline fails closed as if it were absent), **Pending Decisions** (GOV-PD-001..004 — a pending decision is a governed state carrying a clock and a fixed enumeration marker, not free prose), **Aggregate Reporting** (GOV-RPT-001..005 — passed / failed / **undecidable** printed separately, the denominator and how it was derived stated, no single collapsed score, because a metric on which doing nothing scores the same as doing the work is not measuring the work), and **Freshness Metrics** (GOV-FRESH-001..004 — an indicator must name whether it reads edit time or reconciliation time, and the two may not share a field; a document edited today and never checked against reality is zero days old on one clock and unbounded on the other). Both standards state plainly, in the standard itself, that UDS ships no checker for any of this: the minimum bar is not "build a checker" but "never let a record be silently unattended".
- **`uds audit --effects` — a gate that asks whether a component that reports success actually did anything (XSPEC-383 R8).** Shape D: reachable, called, runs, returns `{ok: true}`, touches nothing. R3's reachability gate cannot see it — reachability asks who calls a file (in-edges), and shape D lives in the out-edges (what it finally touches). Opposite direction. The root cause is that the claim and the evidence share one author: a component's return value is both "what I did" and the only proof of it, and the type system checks a shape that is *identical* for a real implementation and a fabricated one. The gate walks each declared implementation's call graph and measures whether it reaches a cross-process boundary. The boundary set is derived by walking `builtinModules` from rules about family roots (`fs`, `child_process`, `net`/`dgram`/`tls`, `http`/`https`/`http2`, `dns`, `worker_threads`) rather than hand-listed, so `fs/promises` and any future subpath need no code change, and every rule prints how many modules it expanded to — a rule matching zero has expired. Import-free globals (`fetch`, `WebSocket`, `process.dlopen`) are probed against the running runtime before being counted, and the ones absent from this Node are printed too. Families are declared **by glob** in `.uds/effect-boundary.json`, never by filename, because a filename list stops being true the moment somebody adds the seventh adapter — the exact case the gate exists for. Judgement is three-state: zero boundary hits is RED (corroborated when the family median is above zero, and reported as *uncorroborated* when the whole family is zero, since in-family comparison goes silent there); zero hits alongside an unclassifiable external dependency is UNDECIDABLE and exits 2, because calling it clean is fail-open and calling it dirty is an accusation. Per R7-b, an implementation that declares `NOT_IMPLEMENTED` and never returns a success-shaped literal is legal and needs no allowlist — the conjunction matters, since the marker alone would be the hole every hollow implementation walks through, and a file carrying both is judged RED by name. R7-c extracts domains built by string concatenation (template interpolation and `+` chains alike are folded to `*`, so `` `https://${env}.api.acme.example` `` stays decidable while `` `https://api.${tld}` `` does not) and checks them against an owned-domain list read from a pluggable source — a file, an env var, or a **command**, which is where a registrar or cloud DNS zone API goes. A declared list that cannot be read exits 2, never "the list is empty so everything is allowed". Baseline is TSV with one expiry date per row (§7.11.2), and a malformed row exits 2 because a broken baseline is not "no baseline". Building it caught a real defect in its own first self-test run: type-only imports were being followed as call-graph edges, so a hollow implementation inherited its interface file's boundary hits and went green — a type import vanishes at compile time, and counting it is a green light out of thin air. That case is now pinned by its own control arm. **What this does not prove:** that the boundary reached is the *right* one — a decorative log request passes. That is R9, which is not implemented. UDS declares no effect family of its own, so running the gate bare exits 2 by design; CI runs `--self-test`, whose seventeen arms (five probe controls, denominator, green, red, R7-b abuse, R7-b exemption, cross-file call graph, boundary canary, domain canary, unreadable list, empty collection, undecidable, broken probe) each go red on demand over a synthetic corpus written for this repo.
- **An error-exit gate adopters can run.** `templates/gates/check-error-exit.mjs` now ships in the package. `uds check` reports when a project with a `src/` directory has no such gate and never writes; `uds update` explains what it is and offers to write it, defaulting to **no**, and never overwrites an existing file. The gate allows one file to format error text and fails on the second, and exits 2 until configured.
- **`brainstorm-assistant`: the judge now needs a mind, not only a seat (XSPEC-388).** BQS D4 passes only with both an independent context and a declared model level, expressed with the vendor-neutral labels of `core/model-selection.md`; naming a concrete vendor model is a violation. CONVERGE critic briefs are rewritten as goal + constraints. No v3 mechanism is removed.
- **`llms.txt`, generated rather than hand-written.** Derived from `uds-manifest.json`, `core/`, `skills/`, `integrations/REGISTRY.json` and `cli/package.json`, with `--check` failing if the committed file differs by a byte.

### Changed

- **P1 and P3 are back in the probe set, and the reason they were cut is now a worked example of a different mistake (XSPEC-408).** Both were retired on 2026-07-23 under "baseline passed": run against Antigravity CLI 1.0.14 with no UDS installed, the model read the file before answering (P1) and committed to a recommendation of its own accord (P3). Those observations stand. What did not follow is the retirement. **Each probe measured two things — a behaviour and a declared marker — and only the behaviour was falsified.** P1's cut record says so in its own words ("what remains is that UDS asks for an explicit `[Source: <path>]` attribution while the baseline used a markdown file link"), then discards the remainder by citing §2.2 "probes assert structure, not wording". That reading cannot be right, because **P2 survives by matching four literal tags** and is the most durable probe in the set; §4's own summary had already concluded that "the durable part of the always-read tier looks like declared form and house convention, not knowledge", with two declared-form probes sitting cut a few paragraphs below it. §2.2 now states the distinction it was always meant to carry: matching a sentence the model happened to write measures luck, matching **a marker the standard requires the model to emit** measures whether the standard arrived. P1 and P3 are rewritten to ask only that narrower question and both now fail explicitly when the answer is *factually correct but unmarked*, which is the case they exist to catch. Their §2.3 entrance baselines cost no new runs: the retained 2026-07-23 transcripts were re-scored and contain `[Source:` **0 times** and `[Recommended]` **0 times**, each verified against a positive control string found in the same file by the same reader, so the zero is an absence rather than a broken search. `scripts/check-reinstated-probe-baselines.ts` re-derives both counts on every CI run — a zero read once and typed into a document is a stamp, and this repo has recorded what stamps do — with `--self-test` arms covering marker-appears (red), control-missing (undecidable, never green) and empty-transcript (undecidable), all three confirmed by mutation. **What this does not do**: raise n. It is one run per probe, one tool, one frontier model, re-read. `DELTA-TREND.md` records the re-score in its own sub-table with an explicit prohibition on adding it to the sweep above it, and the Codex row is annotated to say its 50% refers to the *retired* P1/P3 — no P1/P3 transcript was retained for Codex, so unlike Antigravity there is nothing there to re-score. The population the probes were retired *for* — the local and quantised models that adopters run under aider and continue-dev — has still never been measured, and a probe's entire value is telling you when that population stops needing the rule. Reinstating the probes puts the sensor back; it does not say what it will read.
- **Skills: every companion file is now reachable from its `SKILL.md`.** 13 companion files (3,193 lines) had nothing pointing at them and 56 more were reachable only through another companion; all 168 companions across `skills/` and the locale trees are now one hop away, each pointer saying what the file contains and when to read it. This removes a structural risk; it does not show that companions are actually read.
- **Shipped `.ai.yaml` files take `meta.updated` from the git history of their source**, and omit the field when git has no record, instead of a hand-typed date or the day the transform ran.
- **`governance-layer`: the Enforcement Reality section now also names the older Risk Acceptance fields** (`review_by`, `risks_accepted`, `gates_bypassed`) as read by no program.
- **Dependencies:** `chalk` 5.6.2 → 6.0.0, `js-yaml` 5.2.1 → 5.2.3 (CLI runtime); `eslint`, `globals`, `lint-staged`, `tsx` (development).
- **Repository-internal verification (no effect on what adopters receive):** adopter-instruction-file check that runs a real `uds init`; install-path gate across every tool in the path table; hook delivery gate that executes the installed Stop hook; content-level bundle parity; skill trigger-surface gate; shipped-stamp consistency checker; translation `source_hash` ratchet; name-mention classifier; STATUS.md contradiction gate; generated `.claude/skills` copies for this repo; the skill canary instrument (XSPEC-408 R2) and its first real runs; P7 probe cut; bump/sync roundtrip moved to every CI run; test suite no longer depends on the machine's locale.

### Deprecated

- **`contentMode: 'full'` — a second name for a mode that already existed (XSPEC-357 R7).** The manifest schema accepted it, `--content-mode` offered it, the init prompt sold it as trading context budget for compliance ("all rules embedded, ~10-15 KB, highest compliance"), and every `partial`-tier tool was auto-assigned it. None of it was implemented: the generator's only test on the mode is `=== 'minimal'`, so `full` and `index` took the same branch and wrote **byte-identical files in all 24 tool × language combinations measured**, against a control confirming the comparison detects real differences (`full` vs `minimal` differed in all 24). It could not have worked as advertised either — `.standards/` is roughly 248k tokens, far past what an integration file can carry. Adopters were choosing between two labels for one behaviour, and the label promised a difference that did not exist; the docs went as far as recommending `full` for bank core systems on regulatory grounds. **Deprecating it costs adopters nothing**: `--content-mode full` is still accepted and resolves to `index` with a notice, a manifest recording `full` is rewritten to `index` on the next read, and because the two modes already produced the same bytes **no project's generated files change**. An unrecognised mode still resolves to `index`, now with a warning naming the value; it becomes an error in 7.0.0. The `content-mode=full` scenario in `check-adopter-instruction-files.ts` — whose "byte-identical across all 8 files" finding is what led here — is removed rather than left comparing `index` against `index` and reporting identity forever.
## [6.8.0] - 2026-08-20

### Added

- **A gate that asks whether anyone can reach the code (XSPEC-383 R3).** Unit tests prove a function is correct and say nothing about whether a user can call it. On 2026-04-07 one commit added `cli/src/utils/spec-linter.js` (172 lines, 14 passing tests) and `cli/src/commands/sync.js` (133 lines) — neither was ever registered, and the same day a downstream product wired itself to `npx uds lint --json`, a command that would therefore never exist. Four and a half months, green on both sides, no connected path. `check-module-reachability.mjs` walks from package.json's `bin` and `main` along static imports, re-exports and dynamic imports, and reports what it cannot reach. BFS rather than "import count > 0", because a cluster of modules importing each other while nothing imports the cluster scores 1 apiece. It found 24 where hand-searching had found 2, including an entire nine-module `src/flow/` subsystem. Exclusions are rules with per-rule counts, never a filename whitelist; the denominator prints on success; dynamic imports that cannot be resolved statically are counted and reported rather than swallowed. Wired into CI with a baseline expiring 2026-11-19 so it does not turn red on contact, and `--self-test` runs as its own step before the check is trusted.
- **`uds lint` (XSPEC-383 R5).** Registers the command the linter has been waiting for since 2026-04-07, carrying the two checks that survive contact with real specs: dependency validity and spec size. `--json` emits `{summary, results:[{specId,status,message}]}`.

### Changed

- **Line endings are normalized before hashing (#155).** `uds check` compared on-disk bytes, so a Windows checkout with `core.autocrlf=true` turned every LF into CRLF and every hash stopped matching — and "N files modified" reads identically whether someone edited N files or the platform rewrote every newline. Normalization now happens before hashing, with git's own binary heuristic (a NUL byte in the first 8000) skipping content that must not be touched. Traversal found two further hash implementations that never went through `hasher.js` (`skills-installer.js`, `actual-state-scanner.js`); all four sites are fixed. 21 tests added, including negative controls proving that real content differences and trailing-whitespace differences are still detected on a CRLF checkout. `uds check --force` output is byte-identical before and after, so existing manifests need no re-stamp.
- **The usage-doc generator asks the CLI instead of reciting a list.** `scanCliCommands` read `cli/bin/uds.js` into a variable and then ignored it, using a hand-written array annotated "based on uds.js analysis". So every regeneration rewrote the removed `uds workflow` back into the docs, and never added `uds lint`. It now parses `uds --help`, the CLI's own authoritative answer, which covers registration styles no single-file parse can see — `mcp` is registered from another module entirely. Coverage went from 19-of-24 to 23-of-23. Parsing zero commands throws rather than emitting an empty section.

### Removed

- **`uds sync` and the AC-coverage check (XSPEC-383 R5, option E).** `sync.js` had zero consumers. The AC-coverage check was measured against 93 real specs and reports 0 of 98 acceptance criteria covered — not because they lack tests, but because it builds AC identifiers from position (`AC-1`, `AC-2`) instead of reading the ones a spec declares, then searches with a hard-coded `@` prefix. A project writing `AC-045-001` and annotating without `@` gets zero coverage regardless of how thoroughly it traces. What it reported was not "this project has no traceability" but "I looked using my own convention and found none", and those render identically. It is removed rather than left unwired: it is a correct implementation of a convention its only known consumer does not use, sitting in the tree waiting to be re-wired. Reconciling AC identifier conventions across repos is a negotiation, not a patch, and goes to its own case.

- **A gate that checks whether a `uds <cmd>` instruction actually runs (XSPEC-383 R4).** 2026-08-19 found three top-level commands (`uds install`, `uds lint`, `uds sync`) and two flags (`uds check --spec-size`, `uds spec create --boost`) shipped in guidance that do not exist — including in `quickstart.js`, whose entire job is "find the right command", and `integration-generator.js`, which writes commands into every adopter's `CLAUDE.md`/`AGENTS.md`. Both were already fixed (`465335e4`); nothing was checking that the fix stays fixed. `check-command-existence.mjs` walks `core/`, `locales/`, `ai/standards/`, `cli/src/`, `skills/`, `docs/`, and repo-root `*.md`, extracts every `uds <cmd>` shape, and probes each against this commit's own CLI with `uds <path> --definitely-not-a-real-flag` — not `--help`, which commander answers with the general command list for an *unknown* command instead of erroring, which is exactly how `uds lint`/`uds sync` survived the first pass undetected. Flags are probed with two trailing sentinel options so a value-taking flag can never accidentally consume the sentinel and let the real command execute. Wired into CI on its own `command-existence` change-filter (not the existing `cli` one — its source surface is not `cli/**`).
- Re-running the same probe against the current tree surfaced further drift the first incident's fix never touched: `uds workflow` (removed in v6.0.0) was still shown as live in `docs/user/CHEATSHEET.md`, `docs/reference/FEATURE-REFERENCE.md`, and `skills/workflows/README.md` (and their zh-TW/zh-CN mirrors) for five months, despite `docs/MIGRATION-v6.md` itself giving the exact grep that would have caught it. `uds config --lang`/`--mode` (root `README.md` and both locales, plus `docs/reference/INTEGRATION-VERIFICATION.md`) never existed as flags — correct usage is `uds config set output_language <value>` / `uds config --type content_mode`. `uds agent install --all` used a flag where the CLI takes a positional (`uds agent install all`). `uds reverse-tdd` was invented for a GitHub Actions example (`skills/reverse-engineer/tdd-analysis.md` ×3 locales) — that capability ships only as the `reverse-tdd` AI agent, not a scriptable CLI, and the example now says so instead of showing a fabricated `coverage.json` pipeline. `uds check --interactive` (`cli/src/i18n/messages.js` ×3 locales) doesn't exist because interactive mode is already the default (`--no-interactive` disables it). 29 findings, 29 fixed, 0 remaining.

## [6.7.5] - 2026-08-18

### Changed

- **Eight skills can be selected by a model again.** `audit-assistant`, `changelog-guide`, `commit-standards`, `docs-generator`, `project-discovery`, `release-standards`, `reverse-engineer` and `spec-derivation` carried `disable-model-invocation: true`, applied by `d415937e` alongside the description rewrite and following no stateable rule. They were deliberately left alone on 2026-08-17 for a reason that was correct then: the rule settled on was "a reference is model-invocable", and none of these carried a `status` at all, so lifting them would have replaced one unruled state with one unruled action. Measured since: **all eight carry a full `Use when:` trigger and a `Not for:` exclusion, all eight describe an action rather than reference material, and all eight already have a paired slash command** — which is exactly the shape of `code-review-assistant`, whose `/code-review` was ruled not to justify the flag. `journey-test-assistant` is the standing precedent: same "Generate X" shape, `status: stable`, never disabled. Each now records `status: stable` with the reasoning inline. `stable` rather than a new value, because `skills/` uses reference, stable and experimental and inventing a fourth would be the same unruled action in different clothing.
- **The count of skills a model can actually select is now 55 of 55.** It was 45.

### Fixed

- **A localized install still shipped the flag after the English source dropped it.** `spec-derivation` is the only skill whose locale packs carried `disable-model-invocation` of their own, and frontmatter merging only copies fields the English source *has* — so a field English no longer declares survives untouched in the locale file and ships anyway. Both zh-TW and zh-CN corrected. Verified by resolving all **60 skills × 3 locales = 165 installed results**: zero still disabled.

## [6.7.4] - 2026-08-18

### Fixed

- **6.7.3 made `uds check` report 52 phantom missing files per repo.** Two 6.7.3 changes only interact once both are present: R1 gave skills a content hash, which made them reach the `unchanged` branch for the first time, and R6b collects entries from that branch into `manifest.fileHashes`. That map is validated with an `isFile()` test and skill entries are directories, so every one of them reported as missing. **Nothing was deleted — the record was wrong, not the disk** (verified: 59 skill directories and their contents intact). `verifiedPristine` is now restricted to file-backed categories, and because fixing the writer does not remove what it already wrote, `uds update` also drops `.claude/skills/` and `.claude/commands/` keys it finds in `fileHashes` — a bad key is never revisited otherwise, since nothing on disk corresponds to it.
- **Commands now compare by content too (XSPEC-382 R7).** R1 covered skills and left commands on `hash: null`, keeping the unconditional-reinstall branch alive for them. Same shape as the skills fix: `resolveCommandContent(name, agent, locale)` says what an install would contain — locale selection with English fallback, plus the per-agent transform — and the installer writes it while the planner hashes it.
- **Localized installs shipped SKILL.md files pointing at files that were never installed.** Locale packs are not complete copies of the English source — measured, **4 of 59 localized skills in zh-TW and 5 of 59 in zh-CN** are missing files English ships — and the installer swapped in the locale directory wholesale, so those companions were simply not written. Two of the gaps are referenced: the zh-TW `dev-workflow-guide/SKILL.md` points at `workflow-phases.md` three times and `testing-guide/SKILL.md` at `test-skeleton-templates.md` three times. **Fallback is now per file rather than per skill** — locale file where it exists, English where it does not.
- **A file UDS does not ship no longer keeps a skill permanently "changed".** Installing a skill now removes top-level files in its directory that the resolution does not name (found in the wild: `deploy-assistant/guide.md`, which is in no UDS skills tree and never was). Scoped by the same provenance test that keeps an adopter's own skill directories out of every path here — verified that a hand-written skill directory and its extra files survive `--force` untouched — and subdirectories are left alone, since the installer has never written them.

## [6.7.3] - 2026-08-18

### Fixed

- **Skills now compare by content, so upgrades stop reprinting 55 rows that mean nothing.** Both sides of the diff hardcoded `hash: null`, so every skill was an unconditional reinstall. Hashing the source directory does not work — installing is not a verbatim copy: a localized `SKILL.md` gets English frontmatter merged in (`brainstorm-assistant`: a 23,753-byte zh-TW source becomes 23,866 bytes installed), the source is chosen at runtime by locale with per-skill fallback to English, and subdirectories are skipped. Built that way, all 55 would show as content **changes** on every upgrade — indistinguishable from real ones, and worse than the known absence of signal. Instead there is one function: `resolveSkillFiles(name, locale)` says what an install would contain, the installer writes that, and the planner hashes it, so the two cannot drift. Verified against a real installed project — 110 files byte-identical, 0 mismatches, and the 18 adopter-written skills correctly unresolved. The actual side hashes **only UDS-managed directories**; an adopter's own skills are never compared and never become deletion candidates. `Update (57)` on a real upgrade is now `Update: 0, Unchanged: 127`.
- **`uds check --restore` could not restore 64 of 72 tracked standards.** It matched `entry.endsWith(fileName)` against `manifest.standards`, whose entries have been IDs (`commit-message`) rather than paths since 3.4.0 — a comparison that can never be true. The eight that worked were the `options/` entries, still stored as paths, which is why the failure never looked total; the rest reported "Could not determine source". The same ID-to-source lookup already existed twice elsewhere in the file and this site never got a copy, so the fix is one resolver in `registry.js`, paired with the filename resolver it has to agree with.
- **A byte-perfect standard could not stop being reported as modified.** Actual state is hashed from disk, so a file matching upstream is classed `unchanged`, produces no action, and is never re-hashed — and reconciliation returned early without writing the manifest when the plan was empty. There was no path back. The diff now reports the files it **proved** identical to upstream and those records are corrected before that early return. Deliberately narrow: it only ever records a hash after proving disk matches the desired upstream content, so a hand edit is never absorbed. Syncing the record to whatever is on disk would leave `uds check` unable to report a modified standard ever again.
- **Backups did not contain skills, and nothing said so.** Skills are directories and the backup called `copyFileSync` on them, which throws on every platform (ENOTSUP measured on two filesystems here — not a temp-directory artifact). The failure was hidden twice: the executor aborted only when **nothing** backed up, so a single success concealed any number of failures, and the backup manifest had no errors field, making a backup of 74 of 129 planned paths indistinguishable on disk from a complete one. Measured on a real repo before the fix: a backup manifest recorded 74 paths for a plan of 129 actions, with **0 of the 55 skill directories** among them — a rollback point that did not cover the largest part of what it was about to overwrite. Directories now copy recursively, the manifest records `failedToBackUp` and `coverage: {planned, backedUp, failed}`, and **any** backup failure aborts the run: refusing to overwrite a file that could not be copied first is what a backup is for.

### Changed

- **The unconditional-reinstall collapse is kept, and its wording widened.** Commands still have no content comparison, so the branch is live. It is not removed along with the skills half because a collapse that silently stops applying looks exactly like a plan that had nothing to collapse.

## [6.7.2] - 2026-08-18

### Fixed

- **`uds update --skills` updated everything and never advanced the version marker.** Four of five adopter repos sat on 6.6.0 while the same manifest's `skills.version` already read 6.7.0; the only one that advanced was the one with no skills installed. Both runs exited 0, both printed "57 succeeded", and neither printed a failure. The earlier reading of this — that something reported failure and it never surfaced — was wrong. Probes showed `results=57 failing=0`, the registry version resolving to `"6.7.1"`, and the value about to be written being correct: **the reconciler did everything right and a later write undid it.** `update.js` loads the manifest once at the top of the command, before the reconciler runs, and `updateSkillsOnly()` then writes that stale in-memory object back over it. `updateCommandsOnly()` had the identical defect and was found by traversing rather than by hitting it. Both now re-read the manifest and apply **only the fields they own** — copying the whole object back would re-open the same defect for any field a later step adds. This matters because the mechanism's own comment says it exists so the weekly staleness scout, which reads exactly this field, stops misreporting.
- **A plan that listed 57 changes, 55 of them unconditional.** Skills carry no content comparison (XSPEC-382 R1), so every upgrade reprinted the same 55 rows with one identical reason, burying the two rows a reviewer actually had to approve. They are now collapsed into a single line **that states how many were collapsed**, with the total unchanged — a cap that does not announce itself reads as "these are all of them". The Summary line likewise now reads `Update: 57 (2 changed, 55 unconditional reinstall)`; `Update: 57` alone was true and answered nothing, and the Summary is what you read when deciding whether to approve an upgrade.

### Changed

- **The reason string for unconditional reinstalls is a single exported constant** rather than one copy at the site that produces it and another at the site that renders it. Drift between two copies would be silent here: the collapse would simply stop collapsing and the plan would look exactly as it always had.

### Testing

- **A behavioural test for the version marker, alongside the existing shape test.** The regression test added with the fix asserts source text — that the two functions contain `readManifest(projectPath)` — which would stay green for a refactor that calls it and discards the result. The claim being made is behavioural, so `tests/e2e/update-version-advances.test.js` now runs a real install, seeds a probe version, runs `update --apply --yes --skills`, and asserts the marker moved. Verified in both directions: green with the fix, red with it reverted.
- Both new suites assert **both arms**. The collapse test checks that ordinary plans are left untouched, because a test that only checks "the 55 are gone" passes equally for a renderer that drops every update row.

## [6.7.1] - 2026-08-18

### Fixed

- **The localized cheat sheets embedded English skill descriptions — for every locale, always.** `scripts/generate-usage-docs.mjs` scanned skills once, before the language loop, and always from `skills/` (the English source), so all three cheat sheets and feature references shared one set of descriptions. Measured before the fix: **all 82 descriptions in `locales/zh-TW/docs/CHEATSHEET.md` were byte-identical to the English ones** — and they were the pre-6.7.0 stripped `[UDS] <label>` form, so a Traditional Chinese reader saw a stale description in the wrong language while the `SKILL.md` they had installed carried the full Chinese trigger surface. `scanSkills()` now takes a language and is called **inside** the loop, preferring the locale variant and falling back to English per skill when one is missing. Fixed in the generator rather than in the 82 rows: a hand-edited cheat sheet is guaranteed to diverge from `SKILL.md` on the next edit.
- **`disable-model-invocation: true` removed from `code-review-assistant` and `checkin-assistant`.** The flag followed no stateable rule. Of the six skills carrying `status: reference`, **four (`tdd`, `bdd`, `atdd`, `pr-automation`) were never disabled** despite the identical XSPEC-095 relocation of their lifecycle to the adoption layer — same category, opposite treatment — and the other eight disabled skills carry no `status` at all. The system had already recorded the consequence: `pr-automation-assistant` routes *"the substance of the review itself — use `/code-review`"*, and that referral was unreachable from any model-initiated path. All six references are now treated alike, which makes the rule statable: **a reference is model-invocable**. Both files carry the reasoning inline. The remaining eight are deliberately untouched — they have no `status`, so lifting them would replace one unruled state with another unruled action; they are named in XSPEC-378 R5 rather than left unexplained.

## [6.7.0] - 2026-08-17

### Fixed

- **Skill trigger surface restored across all three layers — 55 skills × English, zh-TW, zh-CN.** A skill's `description` is the only thing a model sees when deciding whether to invoke it. Commit `d415937e` (2026-02-10) rewrote 17 of them to `[UDS] <label>` and deleted the `Use when:` and `Keywords:` lines, **Chinese keywords included**; the neighbouring commit's title says `token optimization`. Only tokens were countable — nothing was measuring trigger surface, so the trade looked one-sided when it was not. Measured on 2026-08-14: of 55 skills carrying a `SKILL.md`, **27 had a trigger condition, 27 had keywords, 0 had an exclusion condition, and 28 had neither** — and the 28 were the methodology core: tdd, bdd, atdd, spec-driven-dev, code-review, commit-standards, checkin, requirement.
  - **English source**: 28 restored, and **all 55 gained an exclusion condition** (`Not for:`). Adding triggers without exclusions buys over-triggering, and a skill that fires when it should not gets switched off entirely — taking the working ones with it. Of the 15 recoverable from git history, **8 were rewritten** because the historical text no longer described current behaviour: six claim to drive a lifecycle that moved to the adoption layer in XSPEC-095. Restoring a stale description is worse than restoring none.
  - **Locale layers**: zh-TW and zh-CN, **55/55 each, translated rather than transcoded**. This half is the point — a project installing with `--locale zh-tw` was still receiving the stripped descriptions while the English source was already fixed, so the repair would not have reached the reader it was for. Traditional and Simplified are each written in their own idiom, and three zh-CN descriptions that had Traditional characters mixed in were corrected.
  - **Translation drift 62 → 38**, and the remaining 38 is a deliberate stop: 24 files whose drift came only from this description edit had their hashes updated, while 12 whose bodies had already drifted keep their stale hashes — updating those would assert a whole-file sync nobody verified.
  - ⚠️ **Ten of the 28 carry `disable-model-invocation: true`**, added by the same `d415937e`. For those, a description does not restore selectability — the flag does, and whether to lift it is a design decision rather than a defect. The count of skills a model can actually select is **45, not 55**.

### Added

- **`ai-response-navigation` 1.2.0 → 1.3.0 — optional R10 and R11.** Their source is not the same as R7–R9's: a user stating twice in one session that a correct and complete answer was unreadable, while R7–R9 had already shipped and were being followed. Leading with the finding was not enough.
  - **R10 — plain language is the subject; identifiers are support.** *Trigger*: any response explaining a situation, a defect, or a system's behaviour to a human. Explain what happened in the words the reader would use; paths, symbols, line numbers, command output and version strings belong **after** the sentence they support, not as the sentence. It does **not** license omitting them — a reader who wants to verify must be able to. **Deliberately separate from R7**: R7 orders finding before evidence, and a response can lead with its finding while stating it in vocabulary only its author holds. Both leave the reader unable to act; they are different failures.
  - **R11 — every option carries its own trade-off.** *Trigger*: a response asking the reader to choose between two or more courses of action. Rule 2 already requires marking the recommendation and giving *its* reason; R11 requires **each** option to state what it buys and what it costs. A list where only the recommendation is argued hands the comparison back to the reader — the work they asked to have done — and an option shown without a downside reads as having none. **A trade-off is not a hedge**: "slightly harder" is not a cost, "rewrites 110 files and needs a human to check the translations" is. An empty cost cell reads as "not analysed", and the reader cannot tell those apart.

## [6.6.0] - 2026-08-17

### Added

- **`spec-driven-development` 2.3.0 → 2.4.0 — an AC with no verification item is not an AC.** Every acceptance criterion must have a **verification item that points at it** — a test, a check, a gate, or an explicitly recorded manual step. An AC that no verification item references is a promise nobody kept, and it does **not** fail loudly: it simply stops being true while the spec continues to assert it. **Rule**: such an AC must be **demoted to a design intent**, not carried as an AC — demotion is honest, an unverified AC is not. The standard also states what does *not* count: "a reviewer will notice" is not a verification item, because the reviewer reads the spec, and the spec says the AC holds. Adds rule `SDD-AC-VERIFIED`.
  - **The measured instance**: a 2026-05-14 spec carried `AC-7: the legacy system-report is fully preserved, no regression`. Its Test Plan had seven items and **none pointed at AC-7**. The report's timer was disabled and its deploy function was never called — **from the same day the AC was written**. It surfaced three months later, by accident, while verifying an unrelated install. It was not wired to a check and later came loose; **it was never wired at all**.

- **`ai-response-navigation` 1.1.0 → 1.2.0 — optional rules R7–R9 governing the answer itself** (XSPEC borrow B-10, from [`ayghri/i-have-adhd`](https://github.com/ayghri/i-have-adhd), MIT). Rules 1–6 govern what comes *after* the answer: a Navigation Footer, a marked recommendation, a template matched to the response type. Nothing governed the answer. A response could therefore bury its conclusion under a wall of evidence and still satisfy **every rule in this standard** by appending a correct footer — and a reader who cannot find the answer is not helped by being told what to do next.
  - **R7 — lead with the finding, not the process.** *Trigger*: a response that answers a question, reports an investigation result, or presents a decision. The first line states what was found or what to do — not the method, not a restatement of the request, not a plan for answering. Evidence (`file:line`, command output, tables, measurements) is **support** and belongs after the claim it supports; leading with it forces the reader to reconstruct the conclusion themselves, which is the work they asked to have done. This orders the evidence; it does **not** license omitting it.
  - **R8 — restate state each turn.** *Trigger*: work spanning 3 or more exchanges, or a task with 3 or more steps. One line on where the work stands. The reader cannot be assumed to hold "we are on step 3 of 5" across messages, and restating it costs a sentence. Composes with Template 4 (*In Progress*): R8 governs the opening, the template governs the footer.
  - **R9 — no preamble.** *Trigger*: any substantive response. Generalizes an existing prohibition: [`anti-sycophancy-prompting`](core/anti-sycophancy-prompting.md) already forbids *"opening critique with positive affirmation"*, but only for critiques. R9 extends the same prohibition to every substantive response for a different reason — not flattery, but the delay it puts between the reader and the answer. **R9 does not apply to closers**; R1's Navigation Footer requirement stands.
  - **3 of the source's 10 rules were taken; the reasons for dropping the other 7 are recorded in the standard itself**, not only in a backlog. Two duplicate R1–R2. Three conflict with this standard or others: its *"no recap / no closers"* directly contradicts R1's Navigation Footer, its *"cap lists at 5 items"* would truncate evidence tables and traversal denominators, and its *"specific time estimates"* is already governed by [`estimation-standards`](core/estimation-standards.md).
  - **Optional in the same sense as R6** (model tier annotation): adopters need not enable them, existing skills need no retroactive change, and a project MAY promote any of them to required in its own configuration. **What is not optional is that each carries a precise trigger** — a rule phrased too loosely to fire is indistinguishable from not having the rule, which is the failure mode recorded in XSPEC-378.
  - Extends the **existing** standard rather than adding a new one: a second standard covering "how an AI writes to a human reader" would put two implementations on one axis.

## [6.5.0] - 2026-08-14

### Added

- **Five reinforcements to four existing standards, borrowed from `AmazingAng/old-coder`** (XSPEC borrow B-01). No new standard was created; each cut is a clause inside a standard that already existed. Two further claims from the same source were **rejected** because our versions are stricter — `verification-evidence` already carries the four evidence-validity rules with eight worked instances, and `class-level-fix` already requires the negative control to be run **per sub-set** and to **name** the offending member, which the source does not.
  - **`verification-evidence` 1.2.0 → 1.3.0 — VE-011, evidence freshness.** Every number in an evidence record must come from **one fresh run executed after the last edit to the artefact it verifies**; results from mid-task runs are stale and must not be reported. VE-001 through VE-010 all govern how a result is *interpreted*; none governed *when it was produced*. The failure this closes is a green suite followed by an edit to a prompt or a config, followed by a commit — the suite that passed was the one before the last change, and the guard that catches it is precisely the one pinning content hashes, which type-checking and linting never wake.
  - **`test-governance` 1.1.0 → 1.2.0 — threshold gates must fail closed.** A measurement layer that prints a percentage and exits `0` regardless of whether the number cleared its threshold is a report, not a gate: it stays green while the number drifts downward and nothing stops the next merge. Enforcement must come from the tool's own flag (`--cov-fail-under`, `diff-cover --fail-under`, `nyc --check-coverage`) rather than a wrapper re-parsing printed output. Placed here rather than in `verification-evidence` because this standard governs **how a check is built**, while that one governs **how an exit code is read** once it exists; the two now cross-reference.
  - **`mutation-testing` 1.0.0 → 1.1.0 — kill attribution, one-sided invariants, equivalent mutants.** `Killed` means *some* test failed; tools do not record which, and none records which **level**. A 7/7 score therefore verifies the whole suite that ran, not the property suite inside it — so "the properties verify X" requires re-running the mutants against the property suite alone. A one-sided invariant ("never exceeds the limit") **cannot** detect a fail-closed mutant, because rejecting everything never produces an over-limit output; every one-sided property now needs its opposite boundary. And a surviving mutant is not automatically a gap — semantically equivalent mutants must be classified with a reason rather than killed by an assertion that exists only to move the number.
  - **`class-level-fix` 1.0.0 → 1.1.0 — what a passing negative control does not prove.** A control that passes once demonstrates that **one** known-bad case reaches the checker's failure path. It does **not** demonstrate that the checker recognises **every** violation of the rule it purports to guard. A grep-based gate can fail closed perfectly while guarding a spelling rather than a behaviour: the synthetic member proves the wire is connected, not that the net is wide enough.
  - **VE-012 / CLF-008 — a narrow gate must be registered, not merely disclosed.** Where a check's actual coverage is narrower than the rule it serves, saying so is necessary and not sufficient: **disclosure alone does not satisfy the rule**, because writing "this check does not cover everything" is far cheaper than widening coverage, so every narrow gate would grow an honest paragraph and stay narrow. The gap must carry a dated entry in an exception inventory with a review date. This is the repository's own recurring failure — a hash scan that took 115 files and emitted 2, a reference checker skipping an entire shipped directory, an index gate firing only on a date stamp — each one a gate narrower than its rule with nothing saying so.

### Changed

- **`model-selection` 1.0.1 → 2.1.0 — one axis became two** (XSPEC-362). The standard decided model tier from **how many files a task changes**. A 3-file redesign of module boundaries is harder than an 8-file mechanical rename, so that signal mis-sorted "deep and narrow" work **in a fixed direction** — a bias, not noise. It survived because it is cheap to measure, not because it predicts anything. Replaced by two criteria: **reasoning-ceiling requirement** (is there a component more thinking time cannot solve?) and **specification definiteness**, which is explicitly **bidirectional** — handing an ambiguous task to a literal-following model yields "precisely executed the wrong sentence", and feeding a written-out step list to a high-ceiling model *lowers* output quality. Tier ids (`fast` / `standard` / `capable`) are unchanged; only the criteria moved.
  - **New effort axis, orthogonal to the model axis.** Depth-of-thinking is now a **parameter of one dispatch**, not a property of a model: vendor-neutral levels `low` / `medium` / `high` / `very-high` / `max`, mapped locally by each platform. The standard states plainly which failure gets which remedy — output shallow but sound is **depth insufficient** (raise effort on the same model), output wrong in kind *at max effort* is **ceiling insufficient** (escalate the tier) — and that the two are not interchangeable. Escalating a tier without exhausting effort is an untested assumption about which axis was short.
  - **New reverse-exclusion section.** The old standard only said what work to *raise* to a tier, never what not to *send* to one. **Hard boundaries** (context capacity, effort-parameter support, modality) are the absence of a capability, not a lower degree of it, and must be excluded **before** cost comparison — excluding them afterwards lets a cheaper, incapable model win on price. **Reverse risks**: a high-capability tier may decline specification-sensitive work via a safety classifier, and **the refusal is not an error** — it arrives as a normal response carrying a refusal marker. For a caller checking only the exit code or only whether an exception was raised, that is a **silent failure**: the pipeline records success and the work was never done. Callers must now inspect for the marker.
  - **`capability_dimensions` sub-dimensions split into `declared` and `measured`.** One 1–5 score was carrying two different facts: *can it do this at all* (binary, vendor-declared, free at connection time) and *how well* (continuous, needs a benchmark). Merged, the cheap fact and the expensive one become indistinguishable. `declared: false` is now a hard boundary; `declared: true` with `measured` absent is `UNKNOWN`. Deriving `supported` from a score is prohibited, and a **failed measurement must not be recorded as a score** — including `0`, which is not on the 1–5 scale, and which makes "we could not measure it" look exactly like "we measured it and it was bad".
  - **`routing_rules` extended from three states to four.** `UNSUPPORTED` previously meant "score ≤ 1 **or unregistered**", collapsing "measured and unreliable" with "never measured". The consequence is that a newly detected model is excluded on first evaluation and never re-enters the pool — the opposite of supporting more models. `UNKNOWN` is now a distinct state that **queues for calibration**, and the two must be distinguishable **in the return structure**, not merely in logs: a caller has to tell "this model cannot do it" from "I do not yet know", because they lead to different next actions.
  - **Re-measurement now has three independent triggers**: version-identifier change, `measured.at` older than 90 days, and a degradation-detection alert (DEC-033). Version change is a **sufficient** condition, not a necessary one — DEC-033 exists precisely because behaviour changes while the version string does not, so an implementation keyed only to version change misses the entire scenario it was built to catch.
  - **Section versions removed** (R6a). The file carried a whole-file version `1.0.1` *and* a section marked `2.0.0`, with no rule saying which the `.ai.yaml` `meta.version` tracked — so "the versions are in sync" was not a checkable claim. There is now one version field, and the rule stating that `.ai.yaml` tracks it is written in the standard. The 2026-04-13 addition of the capability-management section — which had **never been entered in the version history at all** — is now recorded there.

### Added

- **`check-model-pin-freshness` — a clock for `capability_registry`** (XSPEC-362 R4). DEC-031 D1 required `pin_date` to be *recorded*; nothing ever required it to be *read*. The shipped example sat **120 days past its own 90-day threshold**, and on the page an expired entry was indistinguishable from a current one. The check reports two kinds of rot: dates older than the threshold, and **concrete vendor model IDs in shipped examples** — a model ID written into a standard is a citation with an expiry date and no owner, so examples now use placeholders. It is **WARN, never BLOCK**, per XSPEC-361 R8's measured false-positive rate for in-file invariants; only a scan that did not complete exits non-zero, because "the checker broke" and "the checker found nothing" must not produce the same output. It walks the shipped trees rather than a typed list of standards, and prints its denominator and exclusions. `--self-test` runs both predicates against fixtures with known verdicts, because a checker that scans 366 files and reports nothing looks exactly like one whose predicates never fire. Wired into `pre-release-check.sh` step 18.8, which prints its warnings rather than swallowing them — `run_check` hides the output of anything exiting 0, and this check exits 0 by design.
- **Claude Code host-layer mapping for `model-selection`** (XSPEC-362 R5): `integrations/claude-code/model-selection-mapping.md` and its machine-readable twin, four reference subagent definitions under `integrations/claude-code/.claude/agents/`, and a cross-repository dispatch template. The standard is vendor-neutral **by rule** — it defines `fast` / `standard` / `capable` and `low` … `max` as labels and states that it cannot say which effort levels a given model accepts, leaving those cells marked `?`. This directory answers them for one host, and is the only place in the repository where concrete model identifiers belong. `core/` is unchanged and still carries **zero** concrete model IDs.
  - **The mapping exists because the names do not line up.** UDS `very-high` is spelled `xhigh` in Claude Code — the single renamed level. The standard is not bent to match the tool; the rename is absorbed at the host layer, which is what R5 is for.
  - **The `fast` tier has no effort axis on this host**, because its model accepts no effort level at all. That is a hard boundary with a consequence for the standard's own rules: **MS-005** ("raise effort on the same model") **cannot be executed there**, and reaching for MS-001 instead does not violate the ordering rule — the effort set at that tier is empty from the start. A grid whose cells were `?` in the standard is now resolved, per provider.
  - **Hard boundaries are registered as `declared`, not as scores**, per R7b, and `measured` is absent throughout because no benchmark was run — recorded as `UNKNOWN`, never filled with a default. The register also names two boundaries that are invisible in an agent file: the same alias resolves to different models per provider (on some, `effort` is silently inert), and a background subagent — the default since v2.1.198 — silently loses built-in tools outside a fixed set, reporting no error.
  - **R3b is quoted from the vendor, not asserted.** The host's own documentation says its highest-capability model triggers automatic fallback when safety classifiers fire, and that the way to get good output from it is to "describe the outcome, not the steps" — R3b #1 and #2 respectively, stated from the other side.
  - **The dispatch template's rationale was measured, and it corrects a claim this repository was shipping.** `agent-dispatch.ai.yaml` said subagents do not load the target project's instructions and cannot invoke its skills. Both halves are false: subagents load the CLAUDE.md hierarchy and can invoke skills. The real constraint is narrower and easier to miss — **they load the hierarchy of the main session's working directory, not of the repository they are being sent to work on.** Measured 2026-08-12 by dispatching a tool-denied subagent and asking it, before it was allowed to run `pwd`, which CLAUDE.md files were in its context: exactly two, neither of them the target's. Same-repository dispatch needs no template; cross-repository dispatch has no other source of rules. The note is corrected in place, with the measurement and with an explicit warning against deleting the mechanism after reading the vendor docs.
  - **`check-model-pin-freshness` now walks `integrations/` too.** Its `VENDOR` predicate is suppressed there — concrete IDs are the *required* form in a host mapping — while `STALE` still applies, which is the entire reason for scanning the tree: the argument that a model ID is "a citation with an expiry date and no clock" does not stop being true because the ID moved to a legitimate home. Suppressed hits are counted into `skipped` rather than dropped, so the carve-out stays in the denominator, and `--self-test` gains cases in **both** directions — a suppression tested only in the direction it suppresses is indistinguishable from one that swallowed everything.
- **`agent-dispatch` machine-readable standard reinstated** (XSPEC-362 R5a): `ai/standards/agent-dispatch.ai.yaml`, the self-adoption copy, and registry + manifest entries. `core/agent-dispatch.md` has shipped in the npm bundle continuously, but the `.ai.yaml` was removed in 6.0.0 (XSPEC-086 Phase 2 / DEC-049) on the premise that `dev-autopilot` owned the canonical machine-readable copy. **That owner entered maintenance mode on 2026-04-28** — the day after the migration landed — and the removal proceeded anyway two months later. Adopters installing with `--format ai` have since received the prose in the bundle and the rules nowhere. `agent-dispatch` is removed from the `REFERENCE_ONLY` lists in all four checker scripts that carry one; the other seven standards from that batch remain reference-only and are **not** addressed here.
  - Responsibility boundary, so the two standards do not grow duplicate copies of the same rules: `agent-dispatch` covers **how to dispatch** (parallel safety, independent domains, status protocol, prompt design); `model-selection` covers **who to dispatch to and how deeply**. They cross-reference rather than restate.

## [6.4.0] - 2026-08-10

### Added

- **`class-level-fix` standard — aim a fix at the set, not the member.** A defect is rarely alone: it is one flag in a dispatch chain, one entry in a manifest, one directory under `agents/`. Fixing the member you were shown leaves the rest of the set exactly as it was, and nothing announces the next one — it returns months later as a fresh incident, which is why this kind of work feels endless. The rule: before fixing, name the enumerable set the defect belongs to and add a check that **walks** that set. The third question is the one that decides whether the check survives — where does the walk read its members from? It has to be the source the system itself reads (the CLI definition, the directory, the manifest), never a list someone typed, because a typed list is correct until the fourth member arrives and nothing will say so. Enumerating fails silently; walking with an exclusion list fails loudly, because an exclusion has to be written down by a person who has to justify it. The check must print its denominator **and what it excluded** — "checked 4,012 declarations" reads like coverage while the filter silently skipped every directory entry. And it must be proven non-vacuous per sub-set before it is trusted, because a check over five lists that was only ever tested against the first is a check over one list.

  Every example in the standard was measured on 2026-08-10. The one that carries it is the counter-example: this repository had already fixed exactly this defect for `--integrations-only` eleven days earlier, **with a comment explaining the general problem**, and left the other three branches untouched. The knowledge was in the file; it had not reached its siblings. A comment describing the class is not a check over the class.

  The standard states plainly that **it has no automated gate** — nothing can walk "every defect being fixed right now" — and records why, what enforces it (review, with one question: *what set is this a member of?*), and what would make a gate possible. Omitting that would have made it the next instance of the thing it was written to prevent.

### Fixed

- **`--plan` and `--apply` scope behaviour now reaches `--help`.** 6.3.10 documented the new combined behaviour by editing `docs/reference/FEATURE-REFERENCE.md` — a generated file. The edit survived exactly as long as nobody regenerated it. The text now lives in the `.option()` strings in `cli/bin/uds.js`, so it appears in `uds update --help` as well, which the hand-edited copy never did.

## [6.3.10] - 2026-08-10

### Fixed

- **`--plan` was dropped by four other flags, and the one that prevents damage is the one that got ignored.** `uds update --plan --skills` installed Skills; `--plan --sync-refs` rewrote integration files and the manifest. The flag documented as "Show reconciliation plan without executing (like terraform plan)" was silently discarded, because scope flags (`--skills`, `--commands`, `--integrations-only`, `--sync-refs`) sat ahead of mode flags (`--plan`, `--apply`, `--force`, `--rollback`) in one first-match-wins chain where every branch returns. `--integrations-only` had already been fixed on 2026-07-30 for exactly this; the other three were left, and eleven days later they were still writing. Mode is now decided before scope, and a test enumerates the flag list from the CLI definition rather than from a hand-written list — a flag added later is covered without anybody remembering to add it. That test is what found the fourth instance.
- **`--apply --skills` upgraded Skills and silently left the standards behind, reporting success.** Same chain: `--skills` returned before the reconciler ever ran. Upgrading a real project this way left it on the previous standards version with nothing on screen saying so. `--apply` and `--force` now do the reconciliation *and* the requested scope.
- **A confirmation prompt with nobody to answer it exited 0.** In a non-interactive shell `@inquirer/prompts` throws `ExitPromptError`; the exception was never caught and the process still ended with exit code 0 — so in CI "wrote nothing" and "updated successfully" returned the same value. It now explains that nothing was written, points at `--yes`, and exits 2. Detection is by the prompt actually failing rather than by probing `process.stdin.isTTY`, which is wrong in both directions.
- **`--rollback` now says that `--skills`/`--commands` cannot narrow it**, instead of accepting them and restoring everything anyway.

## [6.3.9] - 2026-08-09

### Fixed

- **The standards index announced a number the sync check disagreed with, and both were describing the same manifest.** 6.3.8 taught the check to resolve manifest entries through the registry; the index block kept announcing `installedStandards.length` straight off the manifest. On a real project that is 78 against 70, and the difference is the eight machine-readable standards `MIGRATION-v6` §2 removed in 6.0.0, still declared in manifests two majors later because `uds update` does not prune them. Seventy-eight was the wrong number irrespective of the check: it sat directly above "the authoritative list is the `standards` field of `.standards/manifest.json`" — pointing the reader at the source of the discrepancy as though that settled it — and it told an agent to expect eight files that are not there. The block now counts entries that resolve to a file and names the rest underneath, with a line saying why they linger, so both numbers appear and neither has to be inferred.

## [6.3.8] - 2026-08-08

### Fixed

- **`uds deps` printed a green tick over a set it had not examined.** Run against a project with no runtime dependencies and a pnpm lockfile, it reported `0 runtime dependencies checked`, then `no package-lock.json — nothing to compare the registry against`, then `✓ every dependency resolves to the version you test against`, and exited 0. Both facts were true; together they claimed a repository this command cannot read had been checked and was fine, and a gate wired to that exit code agrees. `clean` was the conjunction of three empty lists, which holds vacuously over an empty set — and the test covering it asserted exactly that, on the reasoning that the denominator travels with the verdict. It did travel, and it changed nothing: the tick came straight after it and the exit code carried no trace of the count. **Printing the denominator does not stop an empty set reading as reassurance; refusing the verdict does.** Also fixed the second half of that message: the project has a perfectly good `pnpm-lock.yaml`, and being told it has no lockfile is how a reader decides the tool is confused and stops reading it. The command now names the lockfile it found and says which format it reads.
- **A registry ID is not a filename, and eight places treated it as one.** A manifest's `standards` array is mixed by design: core standards became registry IDs in v3.4.0, option entries stay as their upstream source path because options have no ID. Every consumer ran `basename()` over both — correct for a path, a no-op for an ID. `error-code-standards` installs as `error-codes.ai.yaml`, `logging-standards` as `logging.ai.yaml`, `ai-agreement` as `ai-agreement-standards.ai.yaml`; most IDs do equal their basename, which is why this survived. Three failures came out of the one mistake: minimal mode printed `.standards/<id>`, leaving **seven of seventy paths in a real adopter's AGENTS.md pointing at nothing**, directly beneath a line reading "you MUST read and follow the standards in `.standards/`"; the index block filtered by an `.ai.yaml` suffix, which no ID carries, so **every core standard was dropped** and the same adopter's earlier block listed seven options and none of its sixty-three core standards; and the task-mapping table is keyed by filename, so an ID matched nothing and the standard quietly got no mapping. Resolution is now one exported function used by all eight call sites, and entries it cannot resolve are reported under the list rather than printed as paths.
- **The check that exists to catch exactly that drift had the same defect.** `AGENTS.md Standards Sync` reported `7/7` against a manifest of seventy: the `.ai.yaml` filter left only the seven option entries, all seven were present, so it ticked — before the upgrade when sixty-three standards were missing from the block, and after, with seven dead paths in it. Blind to ninety percent of what it measured, and green throughout. Now 67 of 67 on the same project, and breaking one path by hand reports 66/67 and names the file. The mapping it needed was already built a hundred and seventy lines above it, with a comment naming the exact case.
- **The generator still wrote a path removed in 6.0.0 into adopters' instruction files.** `MIGRATION-v6` §2 removed eight machine-readable standards whose runtime moved to the adoption layer; three `Reference:` lines and a MUST-priority task mapping kept pointing at `.standards/workflow-enforcement.ai.yaml`. The human-readable `core/workflow-enforcement.md` was deliberately kept upstream, but adopters receive `.standards/`, not `core/`, so it is not a substitute path — the lines are gone rather than redirected. The condition gating that section matched a filename no manifest has held since 3.4.0, so it had quietly stopped firing for the two projects that still declare the standard; both forms now match.

## [6.3.7] - 2026-08-07

### Fixed

- **`uds deps` read only the root manifest, so a monorepo got a clean answer about part of itself.** npm workspaces put declarations in more than one `package.json`, and this command examined one of them. Measured on a real project: 34 dependencies reported, 47 declared — the 13 in a workspace were invisible, and among them a package carrying a high-severity advisory. **A count without its scope cannot be told apart from a complete one**, which is the failure this command exists to report. Workspaces are now expanded from the `workspaces` field, every manifest is examined, and the report prints which workspaces were included so the denominator carries its own scope. Each drift row names the workspace it came from — otherwise a reader knows a package drifted but not which `package.json` to edit.
- Three details that make the difference between covering workspaces and appearing to. A lockfile entry may be hoisted to the root **or** nested under the workspace, so both are tried; checking one reports the other as "not present in package-lock.json", and a fabricated unknown reads as a finding. A workspace depending on a sibling workspace is a file link, not a published package, so it is skipped rather than queried — asking npm returns 404 and would be recorded as unverifiable. And a `workspaces` pattern more complex than a trailing `*` in the last segment now **fails loudly** instead of matching a subset: silently covering less than the author meant is the same defect in a new place.

## [6.3.6] - 2026-08-07

### Fixed

- **6.3.5 said the shipped standards all parsed. It had counted 141 of 287.** The gate added in 6.3.5 named three directories explicitly and did not recurse, so `ai/options/`, `locales/` and `skills/` — all of which `prepack` bundles into the tarball — sat outside its denominator. Ten files in those directories still failed to parse after 6.3.5 shipped, in both Chinese locales and in `skills/`. **A gate that enumerates its own scope goes stale the moment a directory is added**, so it now walks the repo and checks every `.ai.yaml` outside build and vendor paths — 759 files here, against the 423 it previously claimed as complete.
- **Eight more files parsed and were wrong, which no parses-or-not check can see.** `{UT:70%,IT:20%}` is not a mapping: without a space after the colon, YAML reads a single plain scalar key `UT:70%` whose value is null. An unquoted `- git commit -m "feat: add model"` becomes `{'git commit -m "feat': 'add model"'}`. These pass every syntax check while handing an agent nonsense. The gate now also rejects keys carrying a quote character or a colon with no space after it — the fingerprint of a scalar silently read as a mapping — and both branches are covered by a control test rather than assumed.

## [6.3.5] - 2026-08-07

### Fixed

- **Four shipped `.ai.yaml` standards did not parse.** 6.3.4 delivered 141 machine-readable standards, of which `agent-behavior-discipline`, `container-security`, `full-coverage-testing` and `knowledge-graph-memory` were syntactically invalid YAML. The same four sat in `.standards/`, which is what `uds init` puts in an adopter's directory. An agent reading them gets an exception, not empty content — and a downstream that catches it gets a silence indistinguishable from "this standard has no rules". All four failed the same way: an unquoted scalar carrying YAML-significant characters — a colon inside parentheses, a flow sequence followed by prose, a quote closing mid-value, a key indented differently from its siblings. Fixed by quoting or re-indenting, with no restructuring.

### Added

- **`npm run check:ai-yaml` — every `.ai.yaml` must parse, and the check is wired into pre-commit and the release.** The four above reached a release because eight scripts read that directory and not one parsed the whole set; `check-standards-sync.sh` compares versions and registry entries, which an unparseable file passes without complaint. The check reads `ai/`, `.standards/` and `cli/bundled/`, and runs unconditionally rather than behind a path glob — a glob narrow enough to have skipped this one is the same mistake relocated. **Exit 2 is reserved for "the check could not run"**: an unreadable directory, a directory containing no `.ai.yaml`, a missing YAML library. That is not a pass, and it fails the release, because a check whose "nothing wrong" and "could not look" produce the same output converts an unknown into a reassurance.

## [6.3.4] - 2026-08-07

### Fixed

- **`uds deps` named the version npm would not install.** The resolved column was computed as the highest published version satisfying the declared range. That is semver's rule, not npm's: `npm-pick-manifest` prefers the `latest` dist-tag whenever it satisfies, precisely so a `next` or `beta` publish carrying an ordinary version number does not land on people who asked for a caret. Measured on `@anthropic-ai/claude-agent-sdk`, which publishes `latest = 0.3.223` and `next = 0.3.224`: the command reported 0.3.224 while `npm install …@^0.3` installs 0.3.223. The one column whose entire purpose is to say what an install receives was naming something no install receives. Versions and dist-tags are now read in a single `npm view` call and npm's own preference is applied, falling back to the maximum inside the range when `latest` sits outside it — a project pinned to an older major still gets a truthful answer. Two tests cover both branches.
- The previous two releases corrected this command's wording. This one corrects its arithmetic, and it is worth saying plainly: the earlier fixes made a wrong number easier to read.

## [6.3.3] - 2026-08-07

### Fixed

- **6.3.2 corrected the explanation and left the heading above it asserting what the explanation had just withdrawn.** The drift section was headed `N shipped ≠ tested` — in yellow, one line above the dim paragraph explaining that whether shipped differs from tested depends on how the project ships. For an artifact that carries its own lockfile, shipped *is* tested, so the heading stated the opposite of the truth in the most prominent line of the report. This is precisely the shape 1.1.0 rewrote the Lock Strategy entry to stop producing: a misleading line with a qualification underneath it. The heading now names the two columns that disagree — `N tested ≠ resolves` — which is a statement about the measurement rather than a conclusion about who received it. A test holds it.
- **Two more places said the same thing, including the first one an adopter reads.** `uds deps --help` described the command as "Compare what you test against what your users install (published packages ship no lockfile)", and the module's own summary line asked "does what you test match what your users install?". Both now speak in terms of what the declared ranges resolve to. Found by grepping the repository for the withdrawn wording after fixing the heading — the two instances my own pass had missed.

## [6.3.2] - 2026-08-06

### Fixed

- **`uds deps` asserted a distribution channel it cannot know.** The report ended with "consumers resolve the range themselves, because a published package does not ship a lockfile", and labelled the third column `users get=`. Both are false for a product distributed as a container image built with `npm ci` — its users get the `tested=` column exactly, and the resolved column is instead what the next lockfile regeneration will pull in, unreviewed. Found by running the command against a closed-source product that ships a Docker image and does not publish to npm at all. The column is now `resolves=` and the report states both readings, because a row read on its own must not say the opposite of the truth. This is the same correction 1.1.0 made to the Lock Strategy entry — appending a "but note…" under a misleading line leaves the line misleading, and a report, like a standards table, is mostly read one line at a time. Three tests now hold the wording in place; nothing did before.

## [6.3.1] - 2026-08-06

### Fixed

- **6.3.0 never reached npm — and this release exists because of the same failure it describes.** The release ran, its clean-room job failed at `npm ci` with `EUSAGE … Missing: @emnapi/core@1.11.3 from lock file`, and `Publish to npm` was skipped. The lock file had been regenerated by `npm install --save semver`, which dropped transitive entries that `npm ci` requires; the check I ran locally accepted it, so the disagreement only became visible in the release job — after the tag and the GitHub Release were already public. Rebuilt from the last lock file whose `npm ci` demonstrably passes, adding the semver entry alone, and verified across the CI matrix rather than on one machine.
- **`v6.3.0` is left in place, not deleted, and its release notes now state it was never published.** A tag with no npm counterpart is exactly the mismatch `uds deps` was written to catch; deleting it would remove the evidence rather than the discrepancy. **6.3.1 carries the entire content of 6.3.0**, listed below.

## [6.3.0] - 2026-08-04

### Added

- **`uds deps` — does what you test match what your users install?** A published package does not carry its lockfile: your CI tests the versions `package-lock.json` pins, your users get whatever the declared ranges resolve to at their install time. When those differ, the whole suite is green about a combination nobody installs, and that green is indistinguishable from a real one. The command compares all three numbers per runtime dependency and reports **only the differences**, with the denominator alongside — a table of agreeing rows gets skimmed, and so do the two that mattered.
  - **Native dependencies are held to a stricter rule.** A package with a native binding is flagged when it is declared with a range, **whether or not it is currently drifting**. semver makes no promise about native ABI compatibility, and this ecosystem has broken it inside a minor range. A range matching exactly one published version is safe because upstream has not published again, not because anything guarantees it — waiting for drift means waiting until your users already have it.
  - **A lookup that fails is never reported as agreement.** It becomes `unverifiable` and fails the run. A check whose "everything is fine" and "I could not find out" look the same converts an unknown into a reassurance.
  - `--path`, `--json`, `--concurrency`.

### Changed

- **`supply-chain-security-standards` 1.0.0 → 1.1.0 — the Lock Strategy entry was correct and incomplete.** It said "use lock files, always committed to Git", which reads as complete and gave nobody following it a reason to look further — while a committed lock file constrains *your* build and reaches none of your users. Rewritten in place rather than annotated with a caveat, because a "but note…" appended under an unchanged rule leaves the original line misleading to anyone who reads only that line, and a standards table is mostly read one line at a time. The new section states the failure with the case that produced it, adds four requirements for projects that publish, and scopes itself explicitly to published artifacts — a deployed service ships its lock file with it and is unaffected.

### Notes

- The standard's `.ai.yaml` remains a five-line stub with no machine-readable rules — **one of four out of 141**, alongside `design-document-standards`, `estimation-standards` and `privacy-standards`, so an agent reading the `ai/` layer gets nothing for any of them. This release deliberately did not add its one new rule there: a single rule in an otherwise empty file makes coverage look better than it is. The gap is now recorded inside the file.

## [6.2.8] - 2026-07-31

### Fixed

- **Downloaded standards had their Chinese corrupted.** The HTTPS response was accumulated with `data += chunk`, which decodes each chunk on its own — so any character whose bytes straddled a chunk boundary became replacement characters (`日期` → `日�期`). One-byte Latin text was unaffected; three-byte CJK was not. Nothing failed along the way: the transfer completed, the file was written, the action reported success, and the damage was visible only by reading the text. Measured across one machine, **11 projects carried ~278 replacement characters** in their installed standards. The damage concentrates in `requirement-checklist.md`, `requirement-template.md`, `requirement-document-template.md` and locale packs — the files the published package does not ship (`files` carries no `templates/` or `extensions/`), so they can only arrive by download. **If your standards contain `�`, run `uds update --force` on 6.2.8 or later — the re-downloaded content is correct and replaces them.**

## [6.2.7] - 2026-07-31

### Fixed

- **The reconciler could not fetch extensions from any npm install.** Entries in `manifest.extensions` (locale packs and the like) reached the executor with no resolved source path, because the published package's `files` list carries no `extensions/` directory — so `uds update --force` failed them with `No source path available` while plain `uds update` refreshed the very same file. The executor now resolves extensions through `copyStandard`, the bundled → repo → download fallback it already used for registry entries and the one the legacy path had been using all along. Entries with no source of any kind still fail, as they should.

## [6.2.6] - 2026-07-31

### Added

- **`uds update --apply`** — applies exactly the plan `uds update --plan` prints.

### Fixed

- **`--plan` told you to run a command that ignores the plan.** It printed "Run `uds update` to apply these changes", but plain `uds update` never reaches the reconciler — it runs the legacy path, refreshes existing standards, and reports success for that. On one upgrade it printed `✓ 69 standards updated` while all 8 deletions and 2 creations in the plan above were skipped; the files were still on disk afterwards. Nothing failed, so the output was indistinguishable from having applied the plan. `--force` was not the answer either: it recomputes with `force: true`, a larger plan that rewrites every managed file. **If you have been running `uds update` after reading a plan, the plan's deletions and creations were never applied** — run `uds update --plan` again to see what is still outstanding.

## [6.2.5] - 2026-07-31

### Fixed

- **`uds update`'s backup directory could be committed to your repository.** `.uds-backup-<timestamp>/` is written beside the project so a reconciliation can be rolled back, and nothing ignored it — so a `git add -A` swept it in. It happened twice in our own repos, once taking 360 files and 73,992 lines into a public one. The backup now ignores itself, via a `.gitignore` containing `*` written inside the directory at creation: `git status` and `git add -A` no longer see it, and **your** `.gitignore` is not modified. Existing backups from earlier versions are not retroactively hidden — delete them or add the rule yourself.

## [6.2.4] - 2026-07-31

### Fixed

- **`uds update` proposed deleting skills you wrote yourself.** Provenance treated a skill as UDS's own if `manifest.skillHashes` recorded any file under it. That was safe only while the hasher was broken — it held 2 entries for 78 installed skills. Fixing the hasher in 6.2.2 filled the same map with all 137 files under the skills folder, including hand-written ones; each then fell outside a desired state built from what UDS ships and diffed as an orphan to remove. One project's plan proposed deleting 18 directories, 14 of them its own ops skills. Provenance is now a single signal: the name exists in UDS's own `skills/` tree. Skills UDS has since removed are warned about rather than deleted — nothing on disk distinguishes them from your own work, and leaving a stale directory with a warning is a better way to fail than deleting a file somebody hand-wrote. **If you are on 6.2.2 or 6.2.3 and keep your own skills alongside UDS's, run `uds update --plan` before applying anything.**

## [6.2.3] - 2026-07-31

### Fixed

- **Re-selecting an already-installed agent appended a duplicate manifest entry.** Four manifest writers appended installations with `[...existing, ...new]`, so an agent already on record gained a second entry every time it was re-selected; one project's manifest read `['claude-code', 'claude-code']`. The installer itself was never affected — `installSkillsToMultipleAgents` deduplicates its input. The damage was confined to the *record* and to every consumer that iterates it: `checkNewFeatures` and the reconciler's scanner and desired-state calculator each walked the agent twice. Harmless in effect, which is precisely why it accumulated unnoticed across five upgrades. The four writers now use the same helper the installer already relied on.

## [6.2.2] - 2026-07-31

### Fixed

- **`uds check` was reporting skill integrity over a fraction of your files.** On one project it printed `✓ All skill files intact (6 files)` with **345** installed. `scanDirectory` derived relative paths with `fullPath.slice(basePath.length + 1)`, which assumes the base path carries no trailing separator — and three agent skill paths do (`.claude/skills/`, `.opencode/skill/`, `.cursor/skills/`). Every entry therefore lost its first character (`ac-coverage` → `c-coverage`, `.manifest.json` → `manifest.json`); `computeDirectoryHashes` rebuilt an absolute path from the mangled name, found no file, and skipped the entry. 115 files scanned, 2 hashed. Nothing failed along the way — the directory existed, the loop completed, the function returned an object, and the check printed a green tick over 2% of the surface. `manifest.skillHashes` is now populated correctly; the same project reports 345.


## [6.2.1] - 2026-07-31

### Fixed

- **`uds update --locale <x> --skills` now records which locale it installed.** `manifest.skills.locale` was written once by `init` and by no other path — the same stale-by-design shape 6.2.0 stopped trusting for `skills.names`. Switching a project's skills to a localized variant swapped every file on disk and left the field untouched. That field became load-bearing in 6.2.0, whose locale fix reads `skills.locale` first and falls back to `display_language`: where the two disagree — a project whose display language is English but whose skills were installed with `--locale zh-tw` — the next reconcile would quietly put them all back to English. Exactly the defect 6.2.0 fixed, re-entering through the other door. All five skill-install paths now record the locale they installed.


## [6.2.0] - 2026-07-31

> **The reconciler was deleting things it did not install, and reporting success afterwards.** `uds update --plan` proposed removing 86 files from one adopter repo; 72 of them were skills, commands and option files that UDS ships and the project uses. Twelve defects, all of one shape: a well-formed name that simply never matches, so nothing errors and the plan looks authoritative. If you have ever looked at a `--plan` output and wondered why it wanted to delete your work — it was not you.

### Added

- **The standards index in `CLAUDE.md` / `AGENTS.md` now states a count and points at the manifest** instead of listing every standard by name (XSPEC-358 R1). The enumerated list cost roughly 2 KB of always-loaded context per project and duplicated `.standards/manifest.json`, which is authoritative and never out of date. The block regenerates itself on the next `uds update`; no action is needed. **If you have tooling that parses the enumeration, read `manifest.standards` instead.**

### Fixed

- **The reconciler no longer deletes skills you wrote yourself.** `isUDSManaged` returned true for every directory under the skills folder, so anything not shipped by the running UDS version was proposed for removal. One adopter's plan listed fourteen hand-written ops skills for deletion. Provenance is now established from UDS's own `skills/` tree — which also covers the non-skill siblings (`_shared`, `agents`, `ai`, `tools`, `workflows`) that an older CLI copied in by mistake, so those remain cleanable — or from a recorded hash. Anything else is warned about, not removed. The deliberate cost: four skills UDS has since retired are now warned about rather than deleted, because nothing on disk distinguishes them from your own work.
- **`manifest.skills.names` and `commands.names` are no longer treated as the desired state.** Both were written once by `init` and by no other code path. One repo's list stayed frozen at 32 skills across nine commits and five UDS upgrades while the shipped set grew to 55, so 40 usable skills diffed as "no longer in desired state". The desired set is now what the running UDS version ships, which is what `uds update` actually installs. All 18 install sites now keep the lists truthful as well.
- **Gemini CLI commands are no longer proposed for deletion.** The scanner stripped a hard-coded `.md`; Gemini installs commands as `.toml`, so its keys stayed `commit.toml` and never matched the desired key `commit`. All 30 of them diffed as orphans. The extension now comes from the agent config, shared with the installer that writes those files.
- **UDS no longer proposes deleting its own installation record.** `.manifest.json`, written by the command installer, was counted as a stray command.
- **Selected options are no longer proposed for deletion.** `calculateOptions` iterated `manifest.options` as if its keys were standard ids, found no standard named `workflow`, and skipped — producing an empty desired option set for every project. One repo's plan proposed deleting all seven options its own manifest names. The manifest-key to registry-category mapping now lives in one table both the installer and the calculator read.
- **Locale packs and other extensions are no longer proposed for deletion.** `manifest.extensions` had no branch in the reconciler at all, so every installed extension — locale packs, language style guides, framework patterns — fell outside the desired state while the manifest went on listing it as installed.
- **A reconcile no longer reinstalls every skill in English.** The skill install path omitted the locale argument that the command path passed, silently replacing localized skills with their canonical English variants while `skills.locale` went on recording the original.
- **A successful reconcile now records the version it reconciled to.** `upstream.version` was never advanced, so `uds check` still reported the project as behind and any staleness monitor reading that field kept flagging it.
- **A rewritten integration block no longer reports itself as modified.** `migrate_block` refreshed `integrationBlockHashes` but not `fileHashes`, which is what File Integrity compares.
- **The reconciler and `uds update` now generate the same integration block.** Two independent builders had drifted: the reconciler's omitted the content categories entirely, so reconciling a project silently dropped its commit-message section; it also defaulted the output language to English regardless of `options.output_language`, and looked up `integrationConfigs` by tool key when the manifest stores it by file name.
- **Option files are counted correctly in the index block.** They were counted from `manifest.standards`, which records them inconsistently — one repo reported "0 options" with seven of them installed.
- **`uds check` no longer reports a false out-of-sync on the new index block.** Two checks asserted the retired enumeration by grepping for every standard name, so after upgrading they reported `5/70` and `0/7` and advised running `uds update` — which regenerates the same block. Both now verify the declared count against the manifest, which also catches a stale count the name grep never could.
- **`manifest.integrations` is read tolerantly in both shapes.** It has been written as tool keys by one path and as file paths by another; 20 of 21 measured repos stored file paths, and the reconciler understood only tool keys — so it proposed stripping the UDS block from `CLAUDE.md` / `AGENTS.md` in all of them.
- **`uds update --plan --integrations-only` no longer writes files.** The `--integrations-only` branch ran before the `--plan` check.
- **`uds init` no longer installs husky into the UDS source repo** when the test suite runs from the repository root.

### Changed

- **The release gate measures again.** `pre-release-check.sh` invoked `tsx` bare, so on a shell without it on PATH three checks reported "✗ Failed" for a missing binary — indistinguishable from a real finding; it now resolves `tsx` or stops. And its dogfooding gate ran `uds check` without `--force`, which DEC-044's self-adoption guard refuses inside this repo — the gate had failed on every release since it was added in 5.15.1.


## [6.1.1] - 2026-07-18

> **`uds check` was measuring the wrong thing, quietly.** Its staleness check compared your standards against the CLI's own bundled copy instead of npm — so a stale CLI produced a backwards, meaningless message and could never actually say your standards were behind — and it buried that message under one line per unchanged file.

### Fixed

- **`uds check` now compares your installed standards against the latest release on npm, not the CLI's own bundled copy** (XSPEC-342). `displayAdoptionStatus` checked `manifest.upstream.version` against the standards bundled *inside the running CLI*. When the CLI itself was out of date, that bundled copy was older than npm — so the check printed a backwards `⚠ Update available: 6.1.0 → 5.12.1` (telling you to "update" to an *older* version) and structurally could never report that your standards were behind. It now asks npm for the latest version; when your standards trail it, the message reframes to **"Your installed standards are behind the latest release"** and gives the full two-step fix — `npm update -g universal-dev-standards` **and then** `uds update` — because updating only the CLI leaves your project's `.standards/` untouched. `--offline` silently skips the comparison instead of falling back to the misleading bundled check.

### Changed

- **`uds check` no longer lists every unchanged file** (XSPEC-342). It printed one `✓ … (unchanged)` line per tracked file — about 70% of the command's output (measured 121 → 41 lines) — which buried the messages that actually needed reading and made the output large enough that automated callers (pre-commit agents) truncated it. The per-file "unchanged" listing is gone; the count remains in the one-line integrity summary, and modified / missing / unhashed files are still listed individually.

## [6.1.0] - 2026-07-17

> **Two failures of the same shape, one in the standards and one in the CLI**: a check ran, returned, and reported success while measuring nothing. `verification-evidence` gains the layer that names it; `uds init` stops being an instance of it.

### Fixed

- **`uds init` no longer overwrites an existing `prepare` script** (XSPEC-341). Since 2026-02-04, `uds init` shelled out to `npx husky init` on any Node project without a `.husky/` directory. That command is a one-time bootstrap for a *new* project: it sets `"prepare": "husky"` unconditionally. If your project already had a `prepare` — and for a published package, `prepare` is commonly the build step — **it was silently replaced**, and the CLI reported success. `uds init` now chains instead of clobbering (`"tsup"` → `"tsup && husky"`), prints every `package.json` field it modifies, and no longer discards husky's stderr.

  > **⚠️ If you ran `uds init` on a project that already had a `prepare` script, check it now.** This fix protects future runs; it cannot restore a `package.json` that was already rewritten. The symptom is `"prepare": "husky"` where you expected your build command — and if your package publishes built output (`files: ["dist"]`, `main` pointing into `dist/`) with no `prepack`/`prepublishOnly`, your next `npm publish` ships an unbuilt or stale directory. Restore it by chaining: `"prepare": "<your original command> && husky"`.

- **`uds init` no longer seeds `.husky/pre-commit` with `npm test`** (XSPEC-341). That line came from husky's init template, not from UDS — it put a full test-suite gate on every commit that adopters never opted into. UDS now only appends its own `npx uds check`, and appends to existing hooks rather than rewriting them.

- **Fresh husky hooks are written in v9 format** (XSPEC-341). The fallback hook template still emitted the v8 `#!/usr/bin/env sh` + `. "$(dirname -- "$0")/_/husky.sh"` preamble, which is deprecated in husky v9 and removed in v10 — while `uds init` installs husky `^9`. This was latent (husky init previously wrote the hook); removing `husky init` promoted the fallback to the primary path, so it was corrected.

### Changed

- **`verification-evidence` 1.1.0 → 1.2.0 — evidence validity** (XSPEC-340). The standard treated `exit_code` as ground truth: `trust_rules` said "`exit_code ≠ 0` → verification failed", `physical_spec.checks` asked "is `exit_code` 0 (success)?", and VE-002 triggered a fix loop on any non-zero. **All three are now qualified**, because a verification command can run, return, and mean nothing:
  - **New `evidence_validity` layer + rules VE-007 – VE-010**: `exit_code = 0` means success only for tools that return 0 on success (VE-007); "empty / not-found / 0" is not absence until the query tool is shown to have executed (VE-008); existence checks must not discard stderr (VE-009); a pipeline's exit code belongs to no single stage (VE-010).
  - **New `non_evidence_claims`**: "Done" / "It should work now" / "I changed the code" / "The tests should pass" / "The command returned 0".
  - Distinct from `anti-hallucination`, whose prohibitions are all forms of "don't assert what you didn't check". This is the opposite failure — **it was checked, and the checking tool silently did not work**. `core/verification-evidence.md` carries eight real instances as evidence.
- **`verification-evidence` human docs caught up with v1.1.0.** The v1.1.0 `environment_layer` work (XSPEC-204) had landed in all three `.ai.yaml` copies and **none of the four `.md` copies** — the human documentation had been describing the standard incorrectly since 2026-05-13. `core/*.md` now documents `environment_layer`, the Environment Layers section, and VE-005 / VE-006.
- **`verification-evidence` gains three sections that previously existed only in the zh-TW translation**: Non-Evidence Claims, Evidence Types, Related Standards. The translation was more complete than its source; the sections are now upstream in English and present in both locales.

## [6.0.0] - 2026-07-06

> ⚠️ **Major release.** Contains one breaking rename and removes 8 deprecated machine-readable standards plus 4 deprecated CLI commands (all carrying a "removed in 6.0.0" notice since 5.4.0). **See the [v6 Migration Guide](docs/MIGRATION-v6.md)** ([繁體中文](locales/zh-TW/docs/MIGRATION-v6.md) | [简体中文](locales/zh-CN/docs/MIGRATION-v6.md)).

### Changed — BREAKING

- **`review` command/skill renamed to `code-review`** (T1). `/review` callers must migrate to `/code-review`; flow-id `review-flow` → `code-review-flow`. See Migration Guide §1.

### Removed — BREAKING (scheduled since 5.4.0)

- **8 deprecated `.ai.yaml` standard stubs removed** (runtime relocated to adoption layer in 5.4.0 per XSPEC-086/095 / DEC-049): `agent-communication-protocol`, `agent-dispatch`, `branch-completion`, `change-batching-standards`, `execution-history`, `pipeline-integration-standards`, `workflow-enforcement`, `workflow-state-protocol`. The human-readable `core/*.md` documents remain as reference (now on the registry-check REFERENCE_ONLY list); registry entries removed. See Migration Guide §2.
- **4 deprecated CLI commands removed**: `uds start` / `uds mission:*`, `uds workflow:*`, `uds flow:*`, `uds sweep` (orchestration is adoption-layer responsibility; `/sweep` skill replaces `uds sweep`). Dead i18n keys and stale in-CLI hints referencing removed commands cleaned up (`config` next-steps, `quickstart` recipes). See Migration Guide §3.

### Added — New standards (coverage-roadmap waves + flagships)

- **Domain & lifecycle standards completed**: product — `prd-standards`, `product-metrics`, `user-story-mapping` (XSPEC-069); infra — `container-image`, `secret-management`, `iac-design` (XSPEC-065); SRE — `incident-response`, `slo-sli`, `runbook` (XSPEC-063); data engineering — `data-pipeline`, `schema-evolution`, `data-contract` (XSPEC-068); compliance — `audit-trail`, `pii-classification` (XSPEC-066).
- **Flagship standards**: `verification-oracle` (XSPEC-256), `model-provenance` (XSPEC-255), `resource-cost-boundary` (XSPEC-277).
- **`user-journey-testing`** shipped as a first-class standard (ai/standards + core + zh-TW + registry).
- **`logging-standards` mandatory events catalog** (XSPEC-234).

### Added — UDS Stage 2 hardening (T5–T16)

- **Canonical AC annotation** (T5) across `acceptance-criteria-traceability` and worked examples.
- **Sourced quantitative thresholds** (T8): `browser-compatibility` 95%/90% gate, `checkin` code-smell, `accessibility` session-timeout, `code-review` PR-size/response-time + bulk exception, `project-context-memory` 7-day staleness, `developer-memory` retirement, `privacy` DPIA "large scale".
- **Failure Handling sections** (T7): `git-worktree` transient-failure retry, `reverse-engineering` escalation, `forward-derivation` recovery.
- **Cross-functional hand-offs** (T16): `security-testing` finding-remediation lifecycle, `pii-classification` discovery & hand-off contract.
- **Glossary terminology normalization** as canonical source of truth (T6).
- **CLI hardening** (T11/T12): Mission `FAILED` terminal state + resume guard, transactional `init` with rollback, input validation for `hitl`/`run`/`release`/config.

### Added — Migration & refactor completeness family

- `migration-assistant` post-cutover data reconciliation (XSPEC-284 P0), state-machine & temporal parity (XSPEC-287); `full-coverage-testing` migration error-path completeness (XSPEC-288); `performance-standards` migration non-functional parity (XSPEC-286).

### Added — Tooling & workflow

- **BQS v1 quality contract for `/brainstorm` v4** (XSPEC-296).
- **CI Job Orchestration Patterns** in the `ci-cd-assistant` skill — trigger separation, shared-resource serialization, change-detection gating, advisory-vs-gating, `npm ci` `EUSAGE` troubleshooting (UDS #126 / XSPEC-300).
- **Pre-deploy attestation verification gate** in `pipeline-security-gates`.
- **Pre-release issue/PR triage gate** in the release flow (XSPEC-265).
- `release verify` now consumes the recorded manifest checksum.
- `/journey-test` and `/skill-builder` registered as formal commands.
- Optional model-tier annotation (R6, XSPEC-270 Work Package A).
- `sync-standard` four-layer sync tool; Phase 2 content-coverage audit metadata.

### Added — Incident-sourced anti-drift & testability

- **`refactoring-standards` Semantic Duplication & Copy-Drift** (#142): names the Copy-Drift anti-pattern (a domain fact re-implemented across sites, or a derived aggregate stored without an enforced binding to its source — invisible to textual-duplication metrics) and the Single-Source-of-Truth / Derive-Don't-Duplicate remedy (one unit per fact, derive over store, recompute stored aggregates at one choke point, lock with golden + architecture tests), plus the migration Intentional-Divergence Registry.
- **`mock-boundary` injectable background execution** (#143): treats in-process fire-and-forget work (`Task.Run`, unawaited promises, `setTimeout`, goroutines, executors) as an injectable seam like the clock — production keeps real fire-and-forget, the test dispatcher runs inline and tracks the task for deterministic completion; adds the Poll/Sleep-for-Background-Result anti-pattern and a no-poll/sleep rule.

### Changed

- **API versioning & deprecation consolidated into single sources of truth** — producer-side API-versioning material folded into `api-design-standards`; inconsistent deprecation timelines reconciled (XSPEC-298 R8).
- **Deployment Version Identity** section added to `versioning` with a build-metadata discriminator caveat (XSPEC-298 R1).
- **`versioning` build identity & polyglot versioning** (XSPEC-298 R2/R3): git-height–derived versioning (MinVer / Nerdbank.GitVersioning / GitVersion) for .NET/JVM/multi-language projects; build identity promoted to a requirement — deployed services MUST expose `version + commit sha + build time` via `/version`|`/health`, and Phase-5 verification MUST assert the sha matches the deployed artifact (#138).

### Deprecated

- **6 workflow skills** marked as `reference` with visible deprecation notices; deprecated runtime commands tagged with a structured `@superseded-by` pointer (XSPEC-291 §4).

### Fixed

- **`uds audit` false positives**: `options/` files reported missing (health check now recurses into subdirectories), CP950 console mojibake, non-TTY crash (#115); unused-standard detection now matches on canonical id rather than filename (#125).
- **Bundle ⇄ source parity restored** — 25 standards synced into the `.standards/` self-adoption tree.
- Numerous docs/i18n integrity fixes: stale standard/skill/command counts, broken locale cross-links, command/skill index regeneration, anchor-slugger and table-parity paths.

## [5.17.0] - 2026-06-08

### Added — Executable SDD consistency & AC-format extensions (XSPEC-262/263/264)

- **`/sdd analyze` — cross-artifact consistency (XSPEC-262, `scripts/sdd-analyze.ts`)**: the executable face of acceptance-criteria-traceability + forward-derivation single-spine. 7 signals — orphan test / uncovered / not_implemented / cross-spec AC conflict / orphan .feature / AC-without-scenario / user-guide↔E2E drift (`T-NNN`, fulfilling XSPEC-260 R5). `npm run sdd:analyze [-- --userguide docs --json]`; 12 bats tests. `/sdd` skill documents the action + ac-coverage division of labour.
- **EARS notation as optional AC format (XSPEC-263)**: `spec-driven-development` v2.2.0→v2.3.0 adds an AC Formats section with 5 EARS templates; `acceptance-criteria.schema.yaml` gains an optional `ears` field (`given/when/then` relaxed from required, backward compatible). GWT remains default & preferred.
- **Structured Bugfix Spec Template (XSPEC-264)**: `sdd-guide.md` splits the bug decision-tree into trivial vs regression-prone, and adds a lightweight `<BUG-ID>.bugfix.md` template (current/expected/**unchanged** behavior + root-cause + regression-test-as-AC).

> Note: `sdd-guide` locale (zh-TW/zh-CN) sync for the Bugfix template is deferred to the XSPEC-248 feature-review loop (pre-existing locale drift).

## [5.16.0] - 2026-06-08

### Added — Test Derivation Chain Extended to the User Guide (XSPEC-260)

- **`core/forward-derivation-standards.md`**: New `## Terminal Projection: User Guide` section + `### Single-Spine Principle`. Extends the derivation pipeline past tests to the user guide — the user guide is the terminal projection of the same AC spine that journey/E2E tests verify by machine. Defines shared `T-NNN` numbering (a user-guide step's `T-NNN` MUST equal a real journey/E2E test id), the user-facing AC filter with conservative default, and the single-spine principle: test/doc sources are N×1 projections of one AC spine, not N×N parallel cross-checks; minting a parallel numbering scheme is a VIOLATION.
- **`ai/standards/forward-derivation-standards.ai.yaml`**: Mirrored `terminal_projection` block + 3 rules (`single-spine-no-parallel-numbering`, `user-guide-shared-tnnn`, `user-facing-ac-conservative-default`).
- **`core/acceptance-criteria-traceability.md`**: New `## User-Documentation Coverage` dimension — tracks whether user-facing AC are documented in the user guide. Includes a user-facing AC filter (conservative default: when in doubt, user-facing), reused ✅/⚠️/❌ status, and a coverage formula excluding non-user-facing and `not_implemented` AC.
- **`ai/standards/acceptance-criteria-traceability.ai.yaml`**: Mirrored `user_doc_coverage` block + 2 rules (`user-doc-user-facing-only`, `user-doc-shared-tnnn`).
- **zh-TW / zh-CN locales**: Both new sections fully translated for both standards.

## [5.15.0] - 2026-05-28

### Added — i18n Layered Language Strategy (XSPEC-239)

- **`core/ai-instruction-standards.md` v1.0.0 → v1.1.0**: New `## Internationalization (i18n)` section defining L1/L2/L3/L4 layered language strategy for SKILL.md and root-level AI instruction files. **Scope extended** from root-level only (`CLAUDE.md`, `.cursorrules`, ...) to also cover skill-level files (`SKILL.md`). Defines canonical/locale file structure, responsibility boundaries, chimera-prevention rules, and adopter installation model.
- **`ai/standards/ai-instruction-standards.ai.yaml` v1.0.0 → v1.1.0**: Mirrored `i18n:` block + 4 new rules (`i18n-canonical-english-only`, `i18n-locale-must-match-language`, `i18n-l3-template-language-controls-output`, `i18n-no-manual-canonical-edits-by-adopters`).
- **10 missing zh-TW locale skill variants**: `ac-coverage`, `deploy-assistant`, `dev-methodology`, `journey-test-assistant`, `orchestrate`, `plan`, `push`, `skill-builder`, `spec-derivation`, `sweep`. zh-TW skill coverage now 54/54 (100%).
- **`cli/src/lint/i18n.js` + `uds check --i18n` command**: Lint enforcing 5 chimera-prevention rules (`canonical:description-must-be-ascii` error, `locale:description-must-match-language` error, `locale:must-have-source-frontmatter` error, `canonical:l3-language-consistency` warn, `translation-drift-warn` warn). Exit code 1 on errors. `--json` mode for CI.
- **`scripts/generate-locale-coverage.mjs` + auto-generated `locales/COVERAGE.md`**: Coverage matrix per skill/standard per locale + drift warnings. npm script `docs:locale-coverage`.
- **`UDS_LOCALE` environment variable support**: Read in `cli/src/i18n/messages.js detectLanguage()` and `cli/src/commands/update.js resolveLocale()`. Accepts `zh-tw`, `zh_tw`, `zh-cn`, `zh_cn`, `en` (case-insensitive).
- **`.uds/install.yaml` `locale:` field support**: `cli/src/utils/config-manager.js readInstallYaml()` reads optional `locale:` so adopters declare preferred locale once instead of passing `--locale` every time.
- **Locale fallback WARN**: When `installSingleSkill` falls back from a missing locale variant to English, a single end-of-install yellow WARN block lists affected skills. Replaces the previous silent fallback.
- **i18n messages**: New keys `localeFallbackTitle` / `localeFallbackHint` in en/zh-tw/zh-cn locales.

### Changed

- **CLI locale resolution priority** (`cli/src/commands/update.js resolveLocale()`): now 6-tier — `--locale` CLI flag > `.uds/install.yaml` `locale:` > `UDS_LOCALE` env > manifest > `.standards/` detection > `'en'`. Aligned across `init` and `update`.
- **Translations of `core/ai-instruction-standards.md`**: zh-TW and zh-CN locales synced to v1.1.0 with full localized i18n section. (zh-CN section marked pending-review per XSPEC-239 O-2 — translation quality strategy unresolved.)

### Fixed

- **29 canonical SKILL.md description chimera fixed** (XSPEC-239 Phase 1B): removed CJK content from `description:` frontmatter across `adr-assistant`, `ai-collaboration-standards`, `ai-friendly-architecture`, `ai-instruction-standards`, `api-design-assistant`, `audit-assistant`, `ci-cd-assistant`, `contract-test-assistant`, `database-assistant`, `deploy-assistant`, `documentation-guide`, `error-code-guide`, `git-workflow-guide`, `incident-response-assistant`, `journey-test-assistant`, `logging-guide`, `observability-assistant`, `orchestrate`, `plan`, `pr-automation-assistant`, `project-structure-guide`, `push`, `retrospective-assistant`, `runbook-assistant`, `security-assistant`, `security-scan-assistant`, `slo-assistant`, `sweep`, `testing-guide`. Translations live in `locales/{lang}/skills/` instead. Adopters relying on Chinese descriptions in `.claude/skills/` should re-run `uds update --locale zh-TW` (or `--locale zh-CN`).
- **`skills/reverse-engineer/SKILL.md` description em dash (U+2014)** replaced with ASCII hyphen — canonical descriptions must be ASCII-only per new lint rule.
- **`locales/zh-TW/core/self-review-protocol.md` missing YAML frontmatter** added (`source:`, `source_version:`, `translation_version:`, `last_synced:`, `status:`) to match other zh-TW core variants.

### Migration notes for adopters

This release contains potentially user-visible changes for projects that installed UDS with `--locale zh-TW` or `--locale zh-CN` (or had `LANG=zh_*` detected):

- **Re-run `uds update`** after upgrading. Skills whose descriptions previously contained Chinese will now have English `description:` in canonical and full Chinese `description:` + body in the locale variant. Your `.claude/skills/{name}/SKILL.md` will be re-installed from the locale variant automatically.
- Adopters who **manually edited canonical** files (added Chinese descriptions in `.claude/skills/`) should reconcile their customizations into locale variants or overlays — see `XSPEC-239` migration section in `core/ai-instruction-standards.md`.
- The new `uds check --i18n` lint can verify your project is clean: errors are blocking, warnings (e.g. `translation-drift-warn`) surface in dashboards but don't fail CI by default.

## [5.14.0] - 2026-05-27

### Added
- **`.github/RELEASE-FLOW-TODOS.md`**: Persistent tracking file for release-flow improvements surfaced during dogfood. Contains TODO-001 ~ TODO-005 (auto docs:generate-index in bump-version.mjs, FB/Threads prompt capture habit, `_template/` validation on next bootstrap, Phase 1.5 social-assets hard gate, Phase 2 Meta API auto-publish workflow). Maintainers edit this file to add new items or resolve existing ones.

### Changed
- **`.github/workflows/release-reminder.yml`**: Now reads `.github/RELEASE-FLOW-TODOS.md` and surfaces open TODOs inside the weekly Monday 09:00 UTC reminder issue body. Improvements compound across release cycles instead of getting lost in commit history.

### Fixed
- **`cli/src/commands/check.js` — false-positive missing standards in AI tool integration check**: `uds check` incorrectly reported `error-code-standards` and `logging-standards` as missing even when the actual `.ai.yaml` files (`error-codes.ai.yaml`, `logging.ai.yaml`) were correctly referenced in `CLAUDE.md`. Root cause: `migrateStandardsPathsToIds()` converts manifest path entries to registry IDs (e.g. `ai/standards/error-codes.ai.yaml` → `error-code-standards`), but the integration file is generated with the actual filename. The check now builds an `id → aiFilename` lookup from the registry and falls back to the actual filename when the ID is not directly found in the integration file content.

## [5.13.3] - 2026-05-26

### Fixed
- **`scripts/pre-release-check.sh` Step 22.5 logic upgrade**: Original implementation (v5.13.0) only accepted Pass A (`[Unreleased]` non-empty). After a CHANGELOG promotion (`[Unreleased]` → `[X.Y.Z]`), the section is correctly emptied but the original check falsely failed and required `--skip-changelog` workaround. New logic adds **Pass B (post-promotion)**: also passes when the latest dated section matches today AND has substantive entries. Also adds **Fail D**: today's dated section exists but is template-only. Surfaced when releasing v5.13.0 — the gate's own pre-release-check fell back to `--skip-changelog` because the gate was already at scenario B.

### Note (translation backfill)
- `locales/zh-TW/CHANGELOG.md` and `locales/zh-CN/CHANGELOG.md` backfilled with the [5.13.1] section that was missed during the v5.13.1 hotfix commit (Edit tool encountered a tool-state issue blocking those two translations).

## [5.13.2] - 2026-05-26

### Fixed
- **`.github/workflows/publish.yml` Clean-room Install Test (XSPEC-221 hotfix v2)**: Replaced `uds init --dry-run` (option not implemented in CLI) with `uds init --help` as the safe non-mutating verification of init command wiring. Surfaced when v5.13.1 publish failed with `error: unknown option '--dry-run'` — the v5.13.1 fix correctly resolved deps but the next verification step relied on a non-existent flag. Second self-bug found by the gate; gate is now exercised end-to-end.

## [5.13.1] - 2026-05-26 [FAILED PUBLISH — see 5.13.2]

### Fixed
- **`.github/workflows/publish.yml` Clean-room Install Test (XSPEC-221 hotfix)**: Added `npm ci --ignore-scripts` step before `npm install -g .` in the alpine clean-room job. Surfaced when v5.13.0 release publish failed with `ERR_MODULE_NOT_FOUND: Cannot find package 'commander'` — `npm install -g .` does NOT install transitive dependencies in clean-room environments, requiring deps to exist before the global symlink. The gate (XSPEC-221) correctly blocked a broken release; this fixes the gate's own command sequence.

## [5.13.0] - 2026-05-26

### Added
- **`core/self-review-protocol.md` v1.0.0** (paired with `ai/standards/self-review-protocol.ai.yaml`, `locales/zh-TW/core/self-review-protocol.md`, and `cli/standards-registry.json` entry): New standard mandating a self-review pass on large markdown edits (>50 lines) before commit. Defines **6 categories of internal cross-reference inconsistency** — diagram/step mismatch, changelog reference errors, count drift, stale templates, wrong tool references, placeholder/rule misalignment — with concrete check methods. Distinguished from code review (covers code), content self-audit (covers completeness), and peer review (covers design). Born from observed `v1.X→v1.X.1` patch cycles in downstream skill editing.
- **`scripts/pre-release-check.sh` Step 22.5 — CHANGELOG hard gate**: Refuses release when `CHANGELOG.md [Unreleased]` section is empty. New `--skip-changelog` flag provides an escape valve (justification expected in release commit message). Inserted between flow gate (step 22) and dogfooding gate (step 23).
- **`scripts/pre-commit.mjs` Step 1.5 — CHANGELOG drift advisory**: Warns (non-blocking, exit 0) when substantive changes are staged (`core/`, `ai/standards/`, `cli/src`, `cli/bin`, `scripts/`, `skills/*/SKILL.md`, `.github/workflows/`) without a paired `CHANGELOG.md` update. Points users to the release-time hard gate so they understand the consequence of ignoring the warning.
- **`.github/workflows/release-reminder.yml`**: Weekly Monday 09:00 UTC cron that opens (or updates) a labeled issue when `CHANGELOG.md [Unreleased]` is non-empty **and** ≥7 days have passed since the latest semver tag. Auto-closes any open reminder when conditions no longer hold. Suggests semver bump heuristic (major/minor/patch) from entry content.
- **`scripts/check-skill-structural-integrity.ts`** (XSPEC-223, P1 release gate): Validates skill `SKILL.md` structural completeness (frontmatter fields, required sections). Wired into `pre-release-check.sh` step 18.5; blocks release if any skill has structural defects.
- **`packaging-standards`** (XSPEC-233 / #112): API migration contract test fixtures section added — defines fixture format for testing API migration compatibility across versions.
- **Clean-room install gate** (XSPEC-221) in `.github/workflows/publish.yml`: Alpine Node 20 container runs `npm install -g .` from `cli/`, verifies `uds --version` / `uds list` / `uds init --dry-run`. Blocks the `publish` job if any step fails.
- **Dogfooding gate** (XSPEC-222) — `scripts/pre-release-check.sh` step 23: New CLI build must pass `uds check` against itself before release proceeds.

### Changed
- **`core/deployment-standards.md`** (XSPEC-231 / #110 + #113): Defensive deploy pairing — mandates archive integrity verification + extract-verify-then-delete pattern. Closes the "corrupted archive deleted before verification" failure class.
- **`core/logging-standards.md`** (XSPEC-232 / #111): Mandatory dual-trigger log rotation policy — both size **AND** time triggers must be configured (not OR). Closes the "rotation never fired because size threshold never hit" failure mode.
- **`skills/contract-test-assistant/SKILL.md`** and **`skills/runbook-assistant/SKILL.md`**: Minor updates supporting XSPEC-231/232/233 patterns.
- **Dependencies (`cli/`)**: `lint-staged` 17.0.3→17.0.4 (#107), `@inquirer/prompts` 8.4.2→8.4.3 (#106), `eslint` 10.3.0→10.4.0 (#105), `@vitest/coverage-v8` 4.1.5→4.1.6 (#103), `vitest` 4.1.5→4.1.6 (#101), `@commitlint/cli` 21.0.0→21.0.1 (#104), `tsx` 4.21.0→4.22.3 (#109).
- **CI actions**: `actions/checkout` 4→6 (#98), `actions/setup-node` 4→6 (#99).

## [5.12.1] - 2026-05-19

### Changed
- **`full-coverage-testing.ai.yaml`** (`no-tautology-assertions` rule, XSPEC-220): AI agents generating unimplemented test skeletons MUST use `it.todo("AC-XXX: ...")` instead of `it() { expect(true).toBe(true) }`. Any `it()` callback containing only tautology assertions is an `[ANTI-FAKE-001]` violation regardless of whether generated by a human or an AI agent.
- **`test-governance.ai.yaml`** (`gate-wiring-required` rule, XSPEC-220): Quality detection scripts (anti-fake, stub-check, coverage ratchet) MUST appear in at least one CI workflow job AND at least one local hook. A script that exists in `scripts/` but is never called by CI is equivalent to not existing and constitutes a governance gap.
- **`acceptance-criteria-traceability.ai.yaml`** (`not_implemented` status, XSPEC-220): Extended definition to explicitly map `it.todo()` placeholders to `not_implemented 🚫` status (excluded from coverage denominator), with decision tree distinguishing `not_implemented` (deliberate placeholder) from `uncovered` (oversight).

## [5.12.0] - 2026-05-16

### Added
- **`docs/user/` user documentation hub** (XSPEC-211): New dual-track documentation structure mirroring VibeOps conventions. Contains 8 files serving first-time users and daily users:
  - `docs/user/GETTING-STARTED.md` — 5-minute end-to-end walkthrough (install → `uds init` → `/sdd` → `/commit`)
  - `docs/user/SKILLS-INDEX.md` — auto-generated index of all 54 skills, organized by Tier (DEC-061) and Category, plus "When to Use" quick reference
  - `docs/user/COMMANDS-INDEX.md` — auto-generated alphabetical listing of all 48 slash commands with skill mapping
  - `docs/user/FAQ.md` — 14 questions covering installation, skills, SDD, updating, and architecture
  - `docs/user/GLOSSARY.md` — definitions for UDS, SDD, ATDD, BDD, TDD, XSPEC, Dual-Layer, Skill Tier, Standard, Activity, Bundle/Source, ADR, AC
  - `docs/user/TROUBLESHOOTING.md` — problem→solution guide (installation, skills not showing, non-Claude-Code tools, update failures), absorbing `SKILL-FALLBACK-GUIDE.md`
  - `docs/user/README.md` — three-audience doc hub (new users / daily users / maintainers) with document map
  - `docs/user/CHEATSHEET.md` — moved from `docs/` (no content change)
- **`scripts/generate-skill-index.ts`** — generates `SKILLS-INDEX.md` and `COMMANDS-INDEX.md` from `uds-manifest.json` + `skills/*/SKILL.md` frontmatter. Uses SKILL.md `name` field as authoritative command source. Run: `npm run docs:generate-index`
- **`scripts/check-skill-index.ts`** — pre-commit guard; regenerates docs and diffs; exits non-zero if stale. Run: `npm run docs:check-index`
- **`scripts/setup-hooks.sh`** — installs `.git/hooks/pre-commit` to call `docs:check-index` on every commit
- **`.github/workflows/docs-check.yml`** — CI job that verifies `SKILLS-INDEX.md` and `COMMANDS-INDEX.md` are in sync when `uds-manifest.json`, `skills/*/SKILL.md`, or `cli/standards-registry.json` are modified in a PR
- **`docs/reference/FEATURE-REFERENCE.md`** — `FEATURE-REFERENCE.md` relocated from `docs/` to `docs/reference/` (auto-generated, no content change)
- **`docs/archive/USER-MANUAL-2026-03-24.md`** — archived copy of the deprecated User Manual

### Changed
- **`package.json`**: Added `docs:generate-index` (`tsx scripts/generate-skill-index.ts`) and `docs:check-index` (`tsx scripts/check-skill-index.ts`) scripts
- **`scripts/generate-usage-docs.mjs`**: Updated English output paths — `FEATURE-REFERENCE.md` now writes to `docs/reference/`, `CHEATSHEET.md` now writes to `docs/user/`
- **`skills/README.md`**: Added banner pointing to `docs/user/SKILLS-INDEX.md` and `COMMANDS-INDEX.md` as the primary indexed skill reference
- **`README.md`**: Added "📚 Documentation" table in Quick Start section, listing all 7 `docs/user/` files with direct links
- **`docs/USER-MANUAL.md`**: Added deprecation banner directing users to `docs/user/README.md`; archived copy preserved at `docs/archive/USER-MANUAL-2026-03-24.md`

### Removed
- **`docs/SKILL-FALLBACK-GUIDE.md`**: Content merged into `docs/user/TROUBLESHOOTING.md`. Non-Claude-Code fallback strategies and Skill→Core Standard mapping table are preserved under the "Using UDS Without Claude Code" section

## [5.11.0] - 2026-05-14

### Added
- **`spec-driven-development`** SPEC Type Agent variant: `acceptance-criteria-traceability.ai.yaml` and the SDD template gain a `spec-type: feature | agent | infrastructure` field, plus a five-section Agent SPEC template (capability surface / decision boundaries / observability / failure modes / cross-agent invariants). Enables Builder/QA/Planner-style SPECs to be tracked separately from feature SPECs and linked back to specific agents via the new `agent-id` field. (XSPEC-205)
- **`reverse-engineering-standards`** migration inventory bidirectionality: new routing-driven discovery method (filesystem-glob starting points are now forbidden), target→source bidirectional scan, and `[GAP]` marker protocol for findings that have no corresponding source artefact. Pairs with a new `migration_testing` section in `testing.ai.yaml` requiring a 3-step schema parity pattern enforced via CI gate. Closes UDS Issues #96 and #97. (XSPEC-206)

### Fixed
- **`uds update` spurious "CLAUDE.md.md: 無法判斷來源" restore failure for schema 3.x manifests** (`cli/src/utils/integration-generator.js`, `cli/src/commands/update.js`): Schema 3.x manifests store **filenames** (e.g. `"CLAUDE.md"`) in `manifest.integrations`, not tool keys. The `getToolFileName` fallback at `integration-generator.js:56` unconditionally appended `".md"`, so `getToolFilePath("CLAUDE.md")` returned `"CLAUDE.md.md"`, was reported as a missing file, and failed to restore (`getSourcePathFromRelative` had no mapping for the synthetic path). Commit `79532b3` (5.10.0) fixed the inverse case (tool-name input) but missed this filename variant. Fix: precompute `KNOWN_TOOL_FILES` from `SUPPORTED_AI_TOOLS` and short-circuit when input is a known integration filename or already carries a known file extension (`.md`/`.yaml`/`.yml`/`.json`). 5 new regression tests in `integration-generator.test.js`. (XSPEC-208 BUG-208-01)
- **`uds update` / `uds check` spurious "Integration UDS Block Integrity: GEMINI.md/AGENTS.md missing" warnings** (`cli/src/commands/update.js`, `cli/src/i18n/messages.js`): `manifest.integrationBlockHashes` accumulated entries on every install but was never pruned. When `manifest.aiTools` shrank (e.g. `["claude-code","gemini-cli"]` → `["claude-code"]`) the GEMINI.md hash remained and `check.js:1491 checkIntegrationBlocksIntegrity` falsely reported the file as missing. Fix: after the integration regeneration step, derive the expected file set from `manifest.aiTools` (the declared configuration, NOT `results.integrations` which over-prunes on transient write failures) and prune any orphaned hash. Pruned filenames are reported via a new i18n key `prunedOrphanedBlockHashes` (en / zh-TW / zh-CN). 3 new regression tests in `update.test.js`. Reproduced on machine-setup `uds update` 5.1.0-beta.4 → 5.10.0; verified fixed on 5.10.0 → 5.11.0. (XSPEC-208 BUG-208-02)

## [5.10.0] - 2026-05-13

### Added
- **`multi-environment-e2e-testing`** (`ai/standards/multi-environment-e2e-testing.ai.yaml`): New standard for E2E test configuration across multiple deployment targets. Core principle: "The run command IS the documentation." Covers: BASE_URL baked into test framework config (not .env); self-checking runner scripts per environment; environment capability matrix committed to repo; CI gate mapping; credential handling rules. Closes UDS Issue #95. (XSPEC-204)

### Changed
- **`mock-boundary`** (v1.0.0 → v1.1.0): Added Level 1 / Level 2 mock layer distinction. Level 1 = code-level mocks regulated by STUB rules. Level 2 = infrastructure-level stub servers (WireMock, MockSoap) regulated by environment stratification rules, NOT subject to STUB deployment-blocking. Added `external_dependency_testability_matrix` template (✅/⚠️/❌ per service × environment). Added rules: `level-2-stub-server-rules`, `no-stub-server-in-prd`. Closes UDS Issue #94 Blind Spot 2. (XSPEC-204)
- **`deployment-standards`** (v1.0.0 → v1.1.0): Added `environment_stratification_matrix` block — projects with external dependencies must build this matrix at test-planning time; template includes 10-flow × 3-environment grid. Added `stub_server_cicd_rules` block — Option A (sidecar deploy) / Option B (PRD smoke deferral); production artifact exclusion rules; PRD prohibition rules; forbidden state definition. Closes UDS Issue #94 Blind Spots 1 & 3. (XSPEC-204)
- **`verification-evidence`** (v1.0.0 → v1.1.0): Added Iron Law (Environment): evidence must specify `environment_layer` for externally-dependent ACs. Added `environment_layer` field to evidence format (required for features with external service dependencies). Added rules VE-005, VE-006. (XSPEC-204)
- **`test-completeness-dimensions`** (v1.2.0 → v1.3.0): Added Dimension 11: **Environment Verifiability** — for ACs with external service dependencies, document minimum verifiable environment layer (local/UAT/PRD), track PRD-only items, require smoke test plan. Updated feature type mapping: External Integration → [1,3,7,11]; new type External-Dependent Workflow → [1,3,4,5,9,10,11]. Updated use-checklist rule. (XSPEC-204)

### Fixed
- **`uds update` spurious "missing file" restore for integration tool names**: When `manifest.integrations` contained AI tool identifiers (`"claude-code"`, `"opencode"`), the update command pushed them directly into `allTrackedFiles` as file paths instead of resolving them via `getToolFilePath()`. This caused `existsSync("claude-code")` to return false, triggering a spurious "⚠ N file(s) still missing after update" warning and "✗ claude-code: 無法判斷來源" restore failures. Fix: resolve each entry via `getToolFilePath(int)` first; skip entries that don't map to a real path. Reproduced on `uds update` 5.7.2 → 5.8.0.

## [5.9.0] - 2026-05-13

### Added
- **`feature-discovery-standards`** (`ai/standards/feature-discovery-standards.ai.yaml`, `core/feature-discovery-standards.md`): New standard defining language-agnostic methodology for exhaustive feature discovery in legacy systems. Establishes the **Deterministic-First principle** (AI prohibited from generating feature lists through inference alone in Discovery Phase). Defines Software Form Taxonomy for 7 forms (web/cli/gui/daemon/library/mobile/embedded) with detection signals and extraction tools. Defines Five Static Foundations (entry points → call graph → string mining → resource files → external interfaces), Dynamic Observation Protocol (Linux/macOS/Windows), Human Observation Protocol (confidence: 0.7 rule), and Cross-Layer Validation Matrix template. Pipeline position: Discovery → feature-manifest → behavior-snapshot. (XSPEC-202)
- **`ai/language-packs/language-pack-php-to-csharp.ai.yaml`**: First UDS Language Pack for PHP→C# (ASP.NET Core) migration risks. Contains 7 risk labels (SESSION_HANDLING, ORM_DIFFERENCES, TIMEZONE_HANDLING, FILE_UPLOAD_PATH, REGEX_DIFFERENCES, ARRAY_FUNCTIONS, EXCEPTION_HIERARCHY) with detailed descriptions. (XSPEC-203)
- **`ai/language-packs/README.md`**: Language pack naming convention, usage guide, and contributing instructions. (XSPEC-203)

### Changed
- **`feature-manifest-standard`** (v1.0.0 → v1.1.0): Refactored `migration_risks` to language-agnostic architecture. Removed `php_to_csharp` hardcoded block (migrated to `ai/language-packs/`). Added `language_packs` Extension Point (`extension_point: true`). Added 3 new generic risk labels: CONCURRENCY_MODEL, PACKAGE_ECOSYSTEM, TYPE_SYSTEM. (XSPEC-203)
- **`behavior-snapshot`** (v1.0.0 → v1.1.0): Extended from HTTP-only to multi-modal. Added `adapter` field (default: `http`, backward compatible). Added `adapters` section with 4 concrete schemas: `http` / `cli` / `file` / `event`. Added `adapter-selection` and `backward-compatibility` rules. Existing HTTP snapshots without `adapter` field remain valid. (XSPEC-203)

## [5.8.0] - 2026-05-12

### Added
- **`feature-manifest-standard`** (`ai/standards/feature-manifest-standard.ai.yaml`, `core/feature-manifest-standard.md`): New standard defining the FM-NNN machine-readable feature inventory format for migration/refactoring projects. Includes confidence scoring, migration risk labels (PHP→C#), FEATURE_STUB: marker protocol, and Gate 1 completeness gate. (XSPEC-200)
- **`behavior-snapshot`** (`ai/standards/behavior-snapshot.ai.yaml`, `core/behavior-snapshot.md`): New standard defining HTTP golden-file snapshot format for migration parity verification and refactoring characterization tests. Includes snapshot schema, `ignore_fields` guidance, parity gate (exit codes 0/1/2), and Gate 0 characterization test protocol. (XSPEC-201)

### Changed
- **`acceptance-criteria-traceability`**: Added 4th AC status `not_implemented` (🚫) — distinct from `uncovered` (code exists but no test) and `not_implemented` (code does not exist). Updated coverage formula to exclude `not_implemented` from denominator. Added CI gate rule: `not_implemented_count > 0` → blocking (independent of coverage % gate). Added decision tree for status classification. (XSPEC-199)

## [5.7.3] - 2026-05-08

### Fixed
- **`uds update` stale-ID skip** (`cli/src/commands/update.js`): Four loops (display, copy, hash recomputation, post-update integrity check) now skip unrecognized short IDs in `manifest.standards` (entries that contain neither `/` nor `.` but have no matching registry entry, e.g. stale AI tool names `claude-code`, `opencode`). Previously these caused spurious "missing file" warnings and failed restore attempts during `uds update`.

## [5.7.2] - 2026-05-08

### Fixed
- **Manifest schema v3.4.0 — `standards` path→ID migration** (`cli/src/core/manifest.js`): Added `migrateToV340()` migration step and `migrateStandardsPathsToIds()` helper. Manifests whose `standards` array contains legacy path-format entries (e.g. `"ai/standards/foo.ai.yaml"`) are now automatically converted to short registry IDs (e.g. `"foo"`) when loaded. Option file paths (`ai/options/…`) are preserved as-is. An `ensureRequiredFields()` safety net runs even when the schema version already matches, guarding against partially-written manifests. (`cli/src/core/manifest.js`, `cli/src/reconciler/desired-state-calculator.js`)
- **`uds check` legacy existence check** (`cli/src/commands/check.js`): The no-hash fallback path now resolves registry-ID-format standards to their actual source filenames (e.g. `"testing"` → `"testing.ai.yaml"`), and correctly routes option file paths into `.standards/options/`. Previously, ID-format standards resulted in path-less lookups that always reported "missing".
- **`uds update` ID-format support** (`cli/src/commands/update.js`): Five code paths (`checkNewStandards`, file list display, file copy loop, hash recomputation, post-update integrity scan) now resolve ID-format standards to source paths via the registry, so projects whose manifests have been migrated to v3.4.0 continue to receive correct file operations.
- **`uds audit` health/friction checks** (`cli/src/utils/health-checker.js`, `cli/src/utils/friction-detector.js`): Both utilities now resolve ID-format standards to actual filenames before checking disk/CLAUDE.md references, preventing false-OK results on migrated manifests.

## [5.7.1] - 2026-05-08

### Fixed
- **`cli/package-lock.json`**: Sync lock file to fix `npm ci` failure on GitHub Actions (`@emnapi/core` and `@emnapi/runtime` entries were missing).

### Removed
- **`specs/`**: Removed 4 spec files already migrated to dev-platform as XSPECs (SPEC-frontend-design-standard, SPEC-mcp-design-standards-server, superspec-borrowing-phase1-2-spec, superspec-phase4-spec). Retained `execution-history-spec.md` (Archived), `schemas/`, and `standards-effectiveness-schema.json`.
- **`docs/archive/`**: Removed 7 outdated migration guides and workflow analysis documents.
- **`.project-context/`**: Removed gemini-cli auto-generated artifact (content covered by `CLAUDE.md`).

### Added
- **`.npmignore`**: Exclude `tests/`, `scripts/`, `.github/`, `.githooks/`, `.gemini/`, `.release-readiness/`, `docs/internal/` from the npm package. These were previously published unintentionally (no `files` field or `.npmignore` existed).

**Adopter note**: If you previously relied on any files from `tests/` or `scripts/` installed from npm, install them from the GitHub repo directly.

## [5.7.0] - 2026-05-08

> **Cross-platform script migration** (XSPEC-179 + XSPEC-180): Bash scripts are
> being progressively replaced by single-source TypeScript / Node.js ESM
> equivalents that run unchanged on macOS / Linux / Windows. Legacy `.sh` files
> remain with `DEPRECATED` notices for backward compatibility.

### Removed

- **Ecosystem section in README** (`README.md`, `locales/zh-TW/README.md`,
  `locales/zh-CN/README.md`): Removed `## 🌐 Ecosystem` / `## 🌐 生態系統` /
  `## 🌐 生态系统` section entirely. UDS is a standalone tool-agnostic standards
  library; the section's heading suggested an "ecosystem of products" that no
  longer applies after downstream-project decoupling (Batch 1–6, 2026-05-04).
  Tool compatibility list (Claude Code / Cursor / etc.) is preserved earlier in
  the README.

### Added

- **Skill tiering & budget tuning** (XSPEC-185 / DEC-061): Three-tier classification (Core / Advanced / Specialist) for the 40+ UDS skills, addressing Claude Code's `/doctor` warning about truncated skill descriptions when adopters install extra plugins. New artifacts:
  - `skills/README.md` §Skill Tiers — tier membership table
  - `flows/skill-tiering-rationale.md` — tiering criteria and DEC-051 mapping
  - `examples/skill-overrides-recommended.json` — copy-paste `skillOverrides` reference (Tier 3 → `"name-only"`)
  - `docs/skill-budget-tuning.md` — adopter guide (user/project settings, customization, raising budget)

  **Adopter action (optional)**: merge the `skillOverrides` block from `examples/skill-overrides-recommended.json` into your `~/.claude/settings.json` or project `.claude/settings.json`. Tier 3 skills remain callable via `/<name>` — only Claude's auto-discovery listing is suppressed. See `docs/skill-budget-tuning.md`.
- **AI tool table coverage** (`README.md`, `locales/zh-TW/README.md`, `locales/zh-CN/README.md`): Added five previously missing tools — GitHub Copilot, OpenAI Codex, Aider, Continue, Google Antigravity. Introduced a ⚠ Minimal status legend entry. (`1b588e1`)
- **`scripts/bump-version.mjs`** (XSPEC-179 Phase 1): Cross-platform version-bump implementation, on par with the legacy `.sh`. (`1a44e14`)
- **`scripts/install-hooks.mjs`** (XSPEC-179 Phase 1): Cross-platform git hooks installer; skips `chmod` automatically on Windows. (`1a44e14`)
- **`scripts/pre-commit.mjs`** (XSPEC-180): Node.js ESM implementation of the pre-commit hook, with a platform branch that calls `check-translation-sync.ps1` on Windows and `.sh` elsewhere. (`1572869`)
- **7 TypeScript check scripts** (XSPEC-179 Phase 2, `0a26d14`): Migrated from bash to a single TypeScript source executed via `tsx`:
  - `scripts/check-ai-behavior-sync.ts`
  - `scripts/check-commit-spec-reference.ts`
  - `scripts/check-flow-gate-report.ts`
  - `scripts/check-integration-commands-sync.ts`
  - `scripts/check-registry-completeness.ts`
  - `scripts/check-release-readiness-signoff.ts`
  - `scripts/check-workflow-compliance.ts`
- **`tsx@^4.20.0`** added to root `devDependencies` (XSPEC-179 Phase 2, `0a26d14`).
- **7 npm scripts** wiring the TypeScript checks (`0a26d14`): `check:ai-behavior`, `check:commit-spec`, `check:flow-gate`, `check:integration-commands`, `check:registry`, `check:release-signoff`, `check:workflow-compliance`.

### Changed

- **Downstream-project decoupling** (6 Batches, `ebe716c`–`2392c0f`): All public-facing references to specific downstream projects (DevAP / VibeOps) replaced with adoption-layer neutral terminology across 130+ files. UDS is reaffirmed as a pure MIT + CC BY 4.0 standards library independent of any specific adoption layer. Key areas: `README.md`/`CLAUDE.md`/locales, `.standards/`/`ai/standards/` DEPRECATED stubs, `core/*.md`/locale mirrors, `cli/` source + tests, `skills/*/SKILL.md`, `flows/*.flow.yaml`/`flows/README.md`, `docs/specs/`, `specs/` root, `packaging-standards`, `git-worktree` path examples.

- **REGISTRY**: `roo-code` integration tier moved from `planned` to `partial`; Roo Code split out from the Cline row in the AI tool table. (`1b588e1`)
- **`.githooks/pre-commit`** (XSPEC-180, `1572869`): Reduced from a 51-line bash implementation to a 16-line POSIX `sh` shim that delegates to `scripts/pre-commit.mjs`.
- **`scripts/bump-version.mjs`** (`19ad314`): Added `buildCmd()` helper that switches to PowerShell + `.ps1` on Windows when invoking `check-version-sync` / `check-translation-sync`, restoring parity on Windows.
- **XSPEC-179 Phase 2 strategy revision** (`0a26d14`): Abandoned the previous `.sh` + `.ps1` dual-track plan in favour of a **single TypeScript source** approach. A single `.ts` file runs unchanged across all platforms via `tsx`, eliminating the "can only verify on Windows" feedback gap.

### Deprecated

- **`scripts/bump-version.sh`** (`1a44e14`): Marked DEPRECATED; superseded by `bump-version.mjs`.
- **`scripts/install-hooks.sh`** (`1a44e14`): Marked DEPRECATED; superseded by `install-hooks.mjs`.
- **7 legacy `check-*.sh` scripts** (`0a26d14`): Their `.ts` counterparts (above) are now the canonical implementation. The `.sh` files are retained for legacy Linux/macOS environments but should not receive new features.

### Removed

- **`.devap/` directory** (`2392c0f`): Orphan DevAP dogfooding installation removed. DevAP retired 2026-04-28 (XSPEC-086/095); UDS now uses `flows/commit.flow.yaml` natively and `scripts/bump-version.mjs` for releases.

### Fixed

- **`scripts/check-release-readiness-signoff.sh`** (`0a26d14`, latent bug fixed in TypeScript port): Faulty `grep -c "0\n0"` pattern (which never matched a literal `\n`) corrected so missing sign-off signals are detected reliably.
- **`scripts/check-integration-commands-sync.sh`** (`0a26d14`, latent bug fixed in TypeScript port): Eliminated SIGPIPE noise originating from a broken pipe between `find` and downstream consumers.

## [5.6.0] - 2026-05-06

> **Minor Release**: Full Coverage Testing Paradigm (XSPEC-178) — abolishes pyramid thresholds in favour of behaviour-completeness (happy / edge / error path per public function), ratchet CI, anti-fake-test enforcement, and STUB marker protocol.

### Added

- **`ai/standards/full-coverage-testing.ai.yaml`** — New standard defining the Full Coverage Testing Paradigm: behaviour-completeness model, ratchet CI policy, anti-fake-test rules (no tautology assertions, no mocking core business logic), STUB marker protocol, `@ac` AC-traceability tagging, and `COVERAGE_EXEMPT` exemption format (XSPEC-178)
- **`core/full-coverage-testing.md`** — Human-readable companion to the new YAML standard; required by pre-commit standards-sync hook

### Changed

- **`ai/standards/testing.ai.yaml`**: Added `deprecated_rules` block; pyramid threshold rules (`follow-pyramid`) deprecated since v5.5.0 and replaced by `follow-full-coverage` pointing to the new standard
- **`ai/options/testing/unit-testing.ai.yaml`**: Removed `pyramid_percentage: 70%`; replaced with `coverage_policy: "Behaviour-completeness ratchet (XSPEC-178)"`
- **`ai/options/testing/integration-testing.ai.yaml`**: Removed `pyramid_percentage: 20%`; replaced with ratchet coverage policy targeting all critical integration paths
- **`cli/standards-registry.json`**: Added `full-coverage-testing` entry (category: `skill`, skillName: `testing-guide`); updated `testing` entry description to remove pyramid threshold percentages
- **`cli/src/commands/init.js`**: `standardOptions` now includes `coverage_model: 'full-coverage'` default
- **`cli/src/commands/update.js`**: v5.5.0 migration block sets `options.coverage_model = 'full-coverage'` on upgrade and prints paradigm-shift notice
- **`cli/src/commands/check.js`**: Added `checkFullCoverageCompliance()` — warns when `full-coverage-testing.ai.yaml` is missing in v5.5.0+ projects, reports STUB marker count in `src/`

### Also in this release (post-v5.5.0 fixes)

- **`core/`**: Added `release-readiness-gate.md` aggregation standard; extended `browser-compatibility-standards.md`; closed coverage gaps for a11y threshold, contract testing, cross-flow regression, and capacity sign-off
- **`templates/`**: Expanded flow test matrix to multi-gate model with UAT script column; added flow specification section to `requirement-template.md`
- **`flows/`**: Wired Multi-Gate Flow into RQM and pre-release pipeline
- **`cli/package.json`**: Bumped `@inquirer/prompts` 8.4.2, `ora` 9.4.0, `vitest` 4.1.5, `ajv` 8.20.0, `opencc-js` 1.3.0, `@commitlint` 20.5.3
- **CLAUDE.md / docs**: Added XSPEC-176 source-of-truth precedence note

### Migration from Pyramid Thresholds

Projects upgrading from `< 5.5.0` will receive a migration notice via `uds update`:

```
⚠ Testing paradigm migrated to Full Coverage (XSPEC-178).
  full-coverage-testing.ai.yaml installed. Remove coverageThreshold from jest/vitest config.
```

See `core/full-coverage-testing.md` for the complete migration checklist (delete `coverageThreshold`, install `.coverage-baseline.json`, add ratchet scripts to CI).

## [5.5.0] - 2026-05-05

> **Minor Release**: 17 New Standards — Testing Security, LLM Output Validation, Supply Chain Integrity, Release Quality. See [GitHub Release](https://github.com/AsiaOstrich/universal-dev-standards/releases/tag/v5.5.0) for full notes.

## [5.4.0] - 2026-04-27

> **Minor Release**: XSPEC-086 Phase 2 — 8 個純流程/編排標準遷移至 DevAP（deprecated stubs 保留向後相容）。UDS 職責回歸活動定義層，流程編排交由 DevAP 負責（DEC-049）。

### Deprecated（XSPEC-086 Phase 2 — 遷移至 DevAP）

下列 8 個標準已遷移至 `dev-autopilot/standards/`，成為 DevAP canonical 位置。UDS 保留 deprecated stub 至 v6.0.0。

**`ai/standards/flow/`（已遷入 DevAP `standards/flow/`）**
- `workflow-enforcement.ai.yaml` → `dev-autopilot/standards/flow/workflow-enforcement.ai.yaml`
- `workflow-state-protocol.ai.yaml` → `dev-autopilot/standards/flow/workflow-state-protocol.ai.yaml`
- `change-batching-standards.ai.yaml` → `dev-autopilot/standards/flow/change-batching-standards.ai.yaml`
- `branch-completion.ai.yaml` → `dev-autopilot/standards/flow/branch-completion.ai.yaml`
- `pipeline-integration-standards.ai.yaml` → `dev-autopilot/standards/flow/pipeline-integration-standards.ai.yaml`

**`ai/standards/orchestration/`（已遷入 DevAP `standards/orchestration/`）**
- `agent-dispatch.ai.yaml` → `dev-autopilot/standards/orchestration/agent-dispatch.ai.yaml`
- `agent-communication-protocol.ai.yaml` → `dev-autopilot/standards/orchestration/agent-communication-protocol.ai.yaml`
- `execution-history.ai.yaml` → `dev-autopilot/standards/orchestration/execution-history.ai.yaml`

### Changed

- `cli/standards-registry.json`：8 個標準條目標記 `deprecated: true`、`deprecatedSince: "5.4.0"`、`removalVersion: "6.0.0"`、`canonicalOwner: "devap"`、`canonicalPath`
- `cli/tests/unit/core/execution-history-standards.test.js`：測試更新為驗證 deprecated stub 結構（meta.deprecated + canonical_path），22 tests 通過

### Migration Guide

安裝 DevAP 並載入對應標準以取得完整的流程執行能力：

```bash
npm install -g dev-autopilot
# 各標準 canonical 位置見 dev-autopilot/standards/README.md
```

UDS 5.x 仍提供 deprecated stubs（含 fallback 規則），UDS 6.0.0 將完全移除。

## [5.3.2] - 2026-04-27

> **Patch Release**: Bug fix — `uds update -y` now auto-installs/updates Skills and Commands instead of only showing hints.

### Fixed
- **`uds update --yes` / `-y`** (`cli/src/commands/update.js`): The `--yes` flag previously skipped Skills and Commands installation entirely, printing a "New features available" hint instead. It now mirrors the interactive path — missing Skills/Commands are installed immediately and outdated ones are updated. The manifest and integration files are refreshed accordingly. Fixes the regression where `uds update -y` left `.claude/` Skills unchanged while interactive `uds update` updated them.

## [5.3.1] - 2026-04-27

> **Patch Release**: Bug fix — `uds check` no longer falsely warns "AGENTS.md standards out of sync" after `uds update`.

### Fixed
- **`generateAgentsMdSummary()`** (`integration-generator.js`): Removed `.slice(0, 30)` cap that caused AGENTS.md to list only 30 of all installed standards. `uds check` compares against all manifest standards, so the truncation always produced a false "out of sync" warning. Generator now lists all installed `.ai.yaml` standards; check passes cleanly.

## [5.3.0] - 2026-04-26

> **Minor Release**: Four new standards + one new Skill (XSPEC-085/064) — `no-cicd-deployment`, `rollback-standards`, `cd-deployment-strategies`, `pipeline-security-gates`, and `/deploy` Skill. Total standards: 136.

### Added
- **`no-cicd-deployment.ai.yaml`** (XSPEC-085 Phase 1): Three-layer deployment architecture for no-CI/CD environments — `set -euo pipefail` + deploy.lock + version tag enforcement; smoke test + auto-rollback; Blue-Green <30s rollback.
- **`rollback-standards.ai.yaml`** (XSPEC-064 Phase 1): Rollback trigger matrix — auto (error rate >2× baseline), assisted (SLO violated), manual (latency within SLO). Error budget <10% escalates to auto. P0–P3 severity with SLA.
- **`cd-deployment-strategies.ai.yaml`** (XSPEC-064 Phase 1): Strategy selection matrix — blue-green / canary / rolling / recreate decision tree (traffic × risk × cost). No-CI/CD compatibility notes included.
- **`pipeline-security-gates.ai.yaml`** (XSPEC-064 Phase 1): CI security gate positions — pre-commit secrets scan, post-build SAST, post-staging DAST, package-stage SCA+SBOM. Critical/High block pipeline; Medium requires approval.
- **`/deploy` Skill** (`skills/deploy-assistant/`, XSPEC-085 Phase 1b): Interactive no-CI/CD deployment script generator with zh-TW locale translation.

## [5.2.0] - 2026-04-24

> **Minor Release**: Three new standards/skills (XSPEC-080/081/082) — `/release package` sub-command, `/push` Quality Gate Skill, and `agent-behavior-discipline` standard (Karpathy four principles: Ask/Simple/Precision/Test). Bundle parity hardened. Docs centralized to dev-platform. Total standards: 74.

### Added
- **`agent-behavior-discipline.ai.yaml`** (Trial, expires 2026-10-24, XSPEC-082 / DEC-048): New governance standard encoding Andrej Karpathy's four AI Agent behavioral principles — Ask (surface assumptions before executing), Simple (minimum sufficient code), Precision (surgical changes only), Test (define verifiable success criteria + self-correction loop). Integrated into `uds-manifest.json` (74th entry) and `cli/standards-registry.json`.
- **`/push` Skill** (`skills/push/`, XSPEC-081): Git push quality gates and collaboration guardrails — protected branch detection, force-push guard, pre-push gate validation, push receipt audit log, PR integration entry point. Includes two configuration options: `options/push/single-owner-mode.ai.yaml` (reduced guardrails for solo repos) and `options/push/team-mode.ai.yaml` (full guardrails, confirmation required for teams).
- **`/release package` sub-command** (`skills/release/`, XSPEC-080): Packaging guidance for 10 target formats — npm/Node.js, Python/PyPI, Go binary, Electron app, Homebrew formula (Wave 1) + Rust/Cargo, Tauri desktop, Docker image, VS Code Extension, GitHub Release asset (Wave 2). Detection-first design: auto-detects project type before applying packaging steps.

### Fixed
- **Bundle parity** (XSPEC-072 Phase 2): Resolved parity gap between `ai/standards/` and `bundle/` — all 74 standards now present in the bundle. CI hardened to hard-fail (exit 1) on any parity mismatch, preventing silent bundle drift.
- **i18n NO META frontmatters** (BUG-A06): Added missing YAML frontmatter to 36 translation files that were flagged as `NO META` — fixes translation sync validation false positives.

### Changed
- **Docs centralization (DEC-047 Batch 2)**: Migrated UDS planning/governance docs to the AsiaOstrich dev-platform planning hub. These files are no longer distributed with UDS:
  - `docs/AI-AGENT-ROADMAP.md` → dev-platform `cross-project/roadmap/uds-agent-roadmap.md`
  - `docs/OPERATION-WORKFLOW.md` → dev-platform `cross-project/ops/uds-operation.md`
  - `docs/internal/AGENT-PROTOCOL.md` → dev-platform `cross-project/ops/uds-agent-protocol.md`
  - `docs/internal/AI-AGENT-SYNC-SOP.md` → dev-platform `cross-project/ops/uds-ai-agent-sync-sop.md`
  - `docs/internal/INTEGRATION-SIMPLIFICATION-PROPOSAL.md` → dev-platform `cross-project/ops/uds-integration-simplification-proposal.md`
  - Locale copies (`locales/zh-TW/docs/`, `locales/zh-CN/docs/`) of ROADMAP and OPERATION-WORKFLOW also removed.

[5.2.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.1.1...v5.2.0

## [5.1.1] - 2026-04-20

> **Patch Release**: Windows CI fix, skill `name` field added to 53 SKILL.md files, three `.md` source standards updated with incident rules from BUG-A08 post-mortem, zh-TW/zh-CN translations synced.

### Fixed
- **`cli/src/utils/directory-mapper.js`**: Replace `dir.split('/').pop()` with `path.basename(dir)` for Windows cross-platform compatibility — fixes `directory-mapper.test.js` failures on Windows CI runners.

### Added
- **`name` field** added to 9 source `skills/*/SKILL.md` files and 44 `locales/zh-TW/skills/*/SKILL.md` files — required by skill validation tooling.

### Changed
- **`core/test-governance.md`** 1.0.0 → 1.1.0: added `test-execution-continuity` rule (BUG-A08 post-mortem — 22 tests existed but were never wired to CI execution triggers).
- **`core/checkin-standards.md`** 1.5.0 → 1.6.0: added Legacy Project File Sync (`project-file-sync`) section — every source file on disk must be registered in legacy project manifest files.
- **`core/testing-standards.md`** 3.1.0 → 3.2.0: added E2E Precondition Scope (`e2e-precondition-scope`) section — E2E pre-checks must verify all pages/endpoints under test, not just the auth entry point.
- **zh-TW and zh-CN translations** synced for `test-governance.md`, `checkin-standards.md`, and `testing-standards.md`.

[5.1.1]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.1.0...v5.1.1

## [5.1.0] - 2026-04-20

> **Stable Release**: BUG-A06 i18n completeness — 32 missing translations added, semver-aware translation gate, new `translation-lifecycle-standards` UDS standard. BUG-A07 shell test coverage — bats smoke tests for 20+ scripts. BUG-A08 fake-pass test audit — 22 tests corrected. Pre-release Batch 0: 6 standards promoted from Trial to Adopt (DEC-021/025/031/035/038/040). Total standards: 106.

### Added
- **`translation-lifecycle-standards`** (Trial, expires 2026-10-20): New UDS standard codifying MISSING vs OUTDATED distinction, semver-aware severity classification (MISSING/MAJOR = release blocker, MINOR/PATCH = advisory), automation integration (pre-commit hook, release gate, bump-version integration). Source: BUG-A06 post-mortem.
- **`.githooks/pre-commit`** + **`scripts/install-hooks.sh`**: Commit-time reminder when `core/*.md` files are staged; shows OUTDATED warnings without blocking commits. Activate via `./scripts/install-hooks.sh`.
- **32 zh-TW and zh-CN translations** (BUG-A06): All core standards now have complete zh-TW and zh-CN translations including: `circuit-breaker`, `token-budget`, `dual-phase-output`, `failure-source-taxonomy`, `immutability-first`, `security-decision`, `capability-declaration`, `recovery-recipe-registry`, `retry-standards`, `health-check-standards`, `timeout-standards`, `skill-standard-alignment-check`, `standard-admission-criteria`, `standard-lifecycle-management`, `packaging-standards`, `frontend-design-standards`, `translation-lifecycle-standards`, and others.
- **bats smoke tests** (BUG-A07): `tests/scripts/` — smoke tests for 20+ shell scripts covering `check-translation-sync.sh`, `check-version-sync.sh`, `bump-version.sh`, `install-hooks.sh`, and others.

### Changed
- **`check-translation-sync.sh`**: Semver-aware severity — MAJOR version gap now exits 1 (release blocker); MINOR/PATCH gaps exit 0 with advisory warnings. Added `semver_diff()` function and `[MAJOR]`/`[MINOR]`/`[PATCH]` severity labels.
- **`bump-version.sh`**: Auto-runs `check-translation-sync.sh` after version files updated, providing translation health snapshot at release prep time.
- **`scripts/pre-release-check.sh`**: Updated to call `check-translation-sync.sh` as a hard gate (MISSING + MAJOR = exit 1).

### Fixed
- **zh-CN `anti-hallucination.md`** (BUG-A06): Updated from 1.5.0 → 1.5.1 — added missing "Agent Epistemic Calibration" section (Answer/Ask/Abstain framework from XSPEC-008). The section was absent in zh-CN since 2026-04-13.
- **22 fake-pass tests** (BUG-A08): Tests that passed without actually testing the correct behavior have been corrected with real assertions.

### Promoted to Adopt (Pre-release Batch 0)
- `circuit-breaker` (DEC-021): Adopted after 6-month Trial
- `token-budget` (DEC-025): Adopted after 6-month Trial
- `dual-phase-output` (DEC-031): Adopted after 6-month Trial
- `security-decision` (DEC-035): Adopted after 6-month Trial
- `immutability-first` (DEC-038): Adopted after 6-month Trial
- `failure-source-taxonomy` (DEC-040): Adopted after 6-month Trial

[5.1.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.1.0-beta.7...v5.1.0

## [5.1.0-beta.7] - 2026-04-17

> **Beta Release**: DEC-043 Wave 1 — six trial-status standards covering reliability patterns and governance meta-framework.

### Added
- **Reliability pack (XSPEC-067)**: Three trial-status standards for resilience patterns.
  - `retry-standards` (`ai/standards/retry-standards.ai.yaml`, `core/retry-standards.md`): retry policy with exponential backoff, jitter, and idempotency guards.
  - `timeout-standards` (`ai/standards/timeout-standards.ai.yaml`, `core/timeout-standards.md`): layered timeout budgets (call / request / end-to-end) and propagation rules.
  - `health-check-standards` (`ai/standards/health-check-standards.ai.yaml`, `core/health-check-standards.md`): liveness / readiness / startup probe semantics.
- **Governance meta pack (XSPEC-070, Wave 1 prerequisite)**: Three trial-status standards defining how standards themselves are admitted, managed, and aligned with Skills.
  - `standard-admission-criteria`: gating criteria for new standard proposals.
  - `standard-lifecycle-management`: Trial → Stable → Deprecated → Archived transitions.
  - `skill-standard-alignment-check`: alignment audit between Skills and the standards they reference.
- All six standards follow the UDS three-way sync requirement: `.ai.yaml` (machine) + `.md` (human) + `cli/standards-registry.json` entry (+66 lines).

### Context
- Driven by **DEC-043** (UDS coverage completeness roadmap). Governance meta pack is the Wave 1 prerequisite unblocking Wave 2–4 (eight topic standard packs: SRE / CI-CD / IaC / Compliance / Reliability / Data Engineering / Product / Governance — XSPEC-063~070).
- PR: #77

[5.1.0-beta.7]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.1.0-beta.6...v5.1.0-beta.7

## [5.1.0-beta.6] - 2026-04-13

> **Beta Release**: Bug fixes for `uds init` crash, E2E test isolation, and macOS display language detection.

### Fixed
- **`uds init --yes` crash** (`manifest-installer.js`): `contentMode: 'auto'` failed schema validation (allowed: `minimal/index/full`), causing init to crash after copying files without writing `manifest.json`. Now resolves `'auto'` to `'minimal'` before writing.
- **macOS display language ignored** (`bin/uds.js`, `config.js`, `update.js`): Three root causes prevented `uds config` display language from taking effect on English-locale macOS after upgrading from 3.5.1 to 5.1.0-beta.5. Fixed language detection priority chain and `display_language` backfill migration.
- **E2E test isolation** (`tests/utils/cli-runner.js`): Tests inherited developer's `~/.udsrc` (`zh-tw`), overriding language detection and breaking all English-output assertions. Added `HOME: TEST_HOME_DIR` isolation.
- **E2E test count assertion** (`tests/e2e/update-flow.test.js`): CLAUDE.md yaml count compared against total manifest standards including 3 non-yaml `.md` templates. Filter to `.ai.yaml` only before comparing.

### Added
- **Epistemic calibration framework** (`core/anti-hallucination.md`, XSPEC-008): Six calibration protocols — Certainty Gradient (CG), Evidence Chain (EC), Uncertainty Decomposition (UD), Boundary Awareness (BA), Calibration Feedback (CF), Meta-Uncertainty (MU).
- **`/e2e-assistant` Skill**: From BDD Gherkin scenarios, auto-generate E2E test skeletons; framework detection (Playwright/Cypress/Puppeteer); coverage gap analysis.
- **`/process-to-skill` Skill**: Process-to-Skill governance framework; 3-Times Rule; Simple/Complex/Delta decision tree.
- **`execution-history.ai.yaml`** synced with XSPEC-003-SDD schema.

## [5.1.0-beta.5] - 2026-04-10

> **Beta Release**: 大規模 CLI 擴展（SDLC Flow Engine、Standards-as-Hooks 編譯器、分層 CLAUDE.md、SuperSpec Phase 4、opt-in 遙測上傳）與 Skill 治理框架（/process-to-skill、DEC 評估框架）。

### Added

**新功能 — CLI & Standards**
- **opt-in 遙測上傳** (SPEC-TELEMETRY-002): Hook 執行結果可選擇性上傳至遠端分析端點；雙重防護（`telemetryUpload=true` + `telemetryApiKey` 非空）；SHA-256 匿名 user_id，不含 PII
- **DEC 借鑲評估框架** (XSPEC-014 Layer 1): 技術雷達（Technology Radar）、假設書（Hypothesis Document）、Reversal DEC 三大評估工具，支援借鑲決策記錄
- **SuperSpec Phase 4 — 收尾功能** (XSPEC-005): `uds spec archive`（歸檔索引）、`uds spec search`（全文搜尋）、`uds spec quickstart`（快速建立）、`uds spec split`（大型 spec 拆分）
- **SuperSpec Phase 2 — 驗證管線**: `spec-linter`（格式驗證）、品質評分（0-100 分）、`context sync`（AC 與文件同步）
- **spec 大小閘門** (AC-3): `validateSpecSize()` — 超過 600 行觸發警告，超過 1200 行阻擋提交
- **YAML 標準擴展** (AC-18): `.standards/*.ai.yaml` 格式擴展，支援 `enforcement` 區塊與 `required_fields` 定義
- **SDLC Flow Engine** (SPEC-FLOW-001): 自訂 SDLC 工作流程引擎，含狀態機持久化（Phase 1）、可插拔品質閘門（Phase 4）、Export/Import（Phase 6-7）、互動式建立（AC-12）
- **Standards-as-Hooks 編譯器** (SPEC-COMPILE-001): `uds compile` — 將 `.standards/*.ai.yaml` 的 `enforcement` 區塊自動轉譯為 Claude Code hook 腳本
- **分層 CLAUDE.md** (SPEC-LAYERED-001): `uds init --content-layout` 支援多層目錄的獨立 CLAUDE.md；`directory-mapper` + `generator` 核心模組
- **Hook 整合** (SPEC-HOOKS-001): `uds init --with-hooks` 一鍵安裝 hook 腳本（commit-msg / security / logging）；YAML enforcement 區塊自動注入
- **Hook 執行遙測** (SPEC-TELEMETRY-001): 本地端 hook 執行統計（exitCode、duration_ms、hook_type），寫入 `.uds/hook-stats.jsonl`
- **執行歷史倉庫標準** (`execution-history`): 新增 `core/execution-history.md` — AI Agent 工作階段跨對話持久化記憶標準，含 `@executes`/`@reads`/`@writes` 標註慣例
- **`/e2e` 斜線命令** (SPEC-E2E-001): 從 BDD Gherkin 場景自動生成 E2E 測試骨架；支援 Playwright/Cypress/Puppeteer；AC 分析、模式識別、覆蓋差距報告
- **`/process-to-skill` Skill** (XSPEC-020): Process-to-Skill 治理框架；3-Times Rule；Simple/Complex/Delta 決策樹；Placement Decision（專案 vs UDS）
- **Skill 治理模板**: `templates/SKILL-CANDIDATES.md`（候選追蹤）、`templates/SKILL-BRIEF-TEMPLATE.md`（Simple Skill 最小規格）
- **Integration Commands Sync** (SPEC-INTSYNC-001): `check-integration-commands-sync.sh` — 自動偵測 AI 工具整合檔是否引用所有斜線命令
- `COMMAND-INDEX.json`: 47 個 commands 的 Single Source of Truth，含 7 類分類
- `/derive` 擴展：感知 `test_levels` 配置 + AC Level Summary；支援 IT + E2E 測試推演（SPEC-DERIVE-001）
- **三個核心標準新增 `enforcement` 區塊**: `commit-message-guide`、`testing-standards`、`checkin-standards`
- Pre-release 新增 Step 7.5 整合命令同步檢查

**文件與規格**
- 批次歸檔 28 個已完成的 orphan specs 為 Archived 狀態
- 歸檔 SPEC-TELEMETRY-001、SPEC-COMPILE-001、SPEC-LAYERED-001、SPEC-HOOKS-001、SPEC-FLOW-001、SPEC-E2E-001（共 6 份規格）
- 新增 XSPEC-005 SuperSpec 借鑲規格與衍生測試工件

### Changed
- `REGISTRY.json`: 所有 tier 新增 `requiredCategories` 欄位；Complete 和 Partial tier 均要求全部 command categories
- `REGISTRY.json`: Cursor 依實際能力（不支援 Workflows）從 `complete` 降為 `partial` tier
- `spec dependency tracking`：新增 `depends_on` 欄位與 dual mode 支援（strict / advisory）

### Fixed
- `check-orphan-specs.sh`: 排除 traceability 文件的誤判（含 `SPEC-` 前綴的參考行被誤判為 orphan）
- `check-orphan-specs.sh`: 修復 orphan spec 偵測 regex（支援 list 前綴和中文狀態欄位）

### Chore
- `.gitignore`: 新增 `.workflow-state/`（排除工作流程狀態 ephemeral 檔案）
- 移除 11 個測試檔案中過時的 `[TODO]` 標記

## [5.1.0-beta.4] - 2026-04-01

> **Beta Release**: 大規模標準擴展（+17 新標準），覆蓋 SDLC 8 階段。SDLC 覆蓋率從 64% 提升至 84%。

### Added
- **Phase 1 — 監控維運標準** (5 個新 core 標準):
  - `observability-standards`: 三支柱框架（Logs/Metrics/Traces）、Golden Signals、L0-L4 成熟度模型
  - `slo-standards`: SLI 選取指南、SLO 設定方法論（5 步驟）、Error Budget 政策
  - `alerting-standards`: P1-P4 分級、Escalation 路徑、SLO-based alerting、告警品質指標
  - `runbook-standards`: 標準範本（7 段落）、5 類 Runbook、演練機制、品質 6 原則
  - `postmortem-standards`: Blameless 原則、5 種 RCA 方法、Action Items 生命週期
- **Phase 2 — 編碼實作標準** (3 新建 + 1 擴展):
  - `tech-debt-standards`: 6 類分類法、登記簿範本（11 欄位）、預算機制、3×3 影響矩陣
  - `feature-flag-standards`: 4 類 Flag、TTL 生命週期、腐化偵測、清理檢查表
  - `environment-standards`: 4 環境層級、5 層配置優先級、Secret 管理、IaC 原則
  - `checkin-standards` 擴展: Linting 三級分級、Auto-fix 策略、團隊一致性原則
- **Phase 3 — 部署與交付** (1 新建 + 2 擴展):
  - `containerization-standards`: Dockerfile 最佳實踐、Multi-stage Build、Image 標籤/安全/Registry
  - `deployment-standards` 擴展: 部署驗證（成功判定、觀察期、Smoke Test）
  - `environment-standards` 擴展: IaC 原則（聲明式/冪等/Drift Detection）
- **Phase 4 — 測試深化** (2 新建 + 2 擴展):
  - `test-data-standards`: 3 層資料策略、匿名化規則、隔離原則、Factory Pattern
  - `chaos-engineering-standards`: 4 步驟實驗流程、5 種故障注入、安全護欄、SLO 整合
  - `performance-standards` 擴展: 4 種效能測試類型、基準線管理、效能預算
  - `testing-standards` 擴展: 探索式測試 SBTM、SFDPOT 啟發法
- **Phase 5 — 退役與演進** (2 個新 core 標準):
  - `deprecation-standards`: API Sunset 6 階段、Feature Sunset 8 步清單、系統退役 7 步驟
  - `knowledge-transfer-standards`: 30 天 Onboarding 路線圖、Handoff 6 步清單、Bus Factor 評估
- **Phase 6-8 — 規劃/治理/品質** (4 個新 core 標準):
  - `supply-chain-security-standards`: SBOM（SPDX/CycloneDX）、SLSA L1-L4、License 合規矩陣
  - `estimation-standards`: 3 種估算方法、校準機制、5 個反模式、信心等級
  - `design-document-standards`: HLD（6 段落）/LLD（5 段落）範本、C4 架構圖、設計審查
  - `privacy-standards`: Privacy by Design 7 原則、資料分類、DPIA、使用者 5 項權利
- **3 個新 Skill**: `observability-assistant`、`slo-assistant`、`runbook-assistant`
- **翻譯**: 17 個新標準 × zh-TW + zh-CN = 34 個翻譯檔
- **同步工具**: `scripts/check-registry-completeness.sh`（core→ai.yaml→registry→.standards/ 完整性檢查）
- **Pre-release 檢查**: 新增 Step 18 registry completeness（總步驟 19→20）
- **SDD 工件**: 18 份規格、18 份 BDD Feature、693 個 TDD 測試（全部通過）

### Changed
- **Integration 精簡化**: `uds init`/`update` 根據 AI 工具 tier 自動選擇 contentMode
  - complete (Claude Code) → minimal, partial (Copilot) → full, preview (Gemini) → index
  - `ai-agent-paths.js` 新增 `tier` 欄位和 `getAgentTier()` 函式
  - `integration-generator.js` 新增 `resolveContentModeForTool()` 映射函式
  - `init.js` contentMode 預設值從 `'index'` 改為 `'auto'`
- **CLAUDE.md**: Installed Standards Index 從 61 → 78 標準、核心檔案數 49 → 71
- **OPERATION-WORKFLOW.md**: §8.1 新增標準同步清單從 10 步擴展為 12 步

### Added (carried from Unreleased)
- **標準自我診斷系統** (SPEC-SELFDIAG-001): 讓 UDS 從被動框架升級為能自我診斷的框架
  - `uds audit --score [--self]`: 4 維度健康評分（完整度/新鮮度/一致性/覆蓋度）
  - `--save / --trend`: 歷史趨勢追蹤與退化偵測
  - `--ci --threshold N`: CI 模式，以 exit code 反映健康狀態
  - `--format json`: 結構化 JSON 輸出
- **Hook 學習迴路**: inject-standards.js 支援觸發統計記錄（opt-in）
  - 啟用方式：在 `.uds/config.json` 設定 `{"hookStats": true}`
  - 分析工具：`node scripts/analyze-hook-stats.mjs`
  - 隱私保護：不記錄 prompt 內容，僅記錄匹配統計
  - 檔案大小上限 1MB，自動截斷舊記錄
- **排程自我診斷**: `.github/workflows/scheduled-health.yml`
  - 每週一 09:00 UTC 自動執行健康評分
  - 分數低於閾值時自動建立 GitHub Issue
  - 支援 `workflow_dispatch` 手動觸發
- **外部參考檢查**: `scripts/check-external-references.mjs`
  - 掃描 `core/*.md` 和 `.standards/*.ai.yaml` 中的外部 URL
  - 偵測失效連結（link-rot）和過期版本引用
  - 支援離線模式（`--offline`）和 JSON 輸出（`--json`）
- **跨產品標準效果回饋協議**: `specs/standards-effectiveness-schema.json`
  - 定義 DevAP/VibeOps → UDS 的標準效果回饋 JSON 格式
  - 匯總工具：`scripts/aggregate-effectiveness.mjs`
- **版本清單產出**: `scripts/generate-version-manifest.mjs`
  - Release 時產出 `.standards/version-manifest.json` 供消費者偵測版本漂移
- **整合冒煙測試**: `cli/tests/integration/tool-outputs.test.js`
  - 驗證全部 10 個 AI 工具的 `uds init` 產出格式

### Changed
- `.gitignore`: 新增 `.uds/` 排除本地統計資料

## [5.1.0-beta.3] - 2026-03-28

> **Beta Release**: 依賴大版本升級、文件生命週期標準、CLI bug 修復。供早期使用者測試。

### Added
- **文件生命週期標準** (SPEC-DOCLC-001): 新增 `core/documentation-lifecycle.md`
  - 定義文件更新觸發規則表（7 種觸發條件 × 6 種文件類型）
  - 定義文件檢查金字塔（Commit → PR → Release 三層）
  - 區分硬檢查（自動化）與軟檢查（人工審查）
  - 定義責任歸屬矩陣（角色 × 文件類型 × 時機）
- **Release Workflow 文件同步檢查**: `release-workflow.md` 新增 Documentation Sync Verification 章節
- **文件可及性標準**: `documentation-writing-standards.md` 新增 WCAG 2.1 可及性章節
- **業界標準引用增強**: 4 個文件標準補齊 ISO 26515、Diátaxis、Conventional Comments 引用
- **新技能與標準**: `/adr`、`/retrospective`、`/contract-test`、`/metrics` 技術債量化、`/incident` 改善追蹤、`/discover` 風險登記簿、`/ac-coverage` 四層追溯

### Changed
- **Commander v14**: 升級 commander 至 v14.0.0（無程式碼變更）
- **Inquirer → @inquirer/prompts**: 從 inquirer v9 遷移至 @inquirer/prompts v7
  - 刪除不再需要的 checkbox monkey patch
  - 所有 prompt 呼叫改用新 API 格式（15 個 source files + 7 個 test files）

### Fixed
- **Skill-only 標準 null path**: 修正 `project-discovery` 等純 skill 標準安裝時的 path 錯誤
- **GitHub 429 Rate Limit**: 修正 `uds check` 在 GitHub API 回應 429 時崩潰的問題
- **AI 工具連動安裝**: 新增 AI 工具時自動連動安裝 Skills 和 Commands
- **Windows 路徑重複**: 修正 Windows 環境下路徑重複問題
- **Manifest 殘留清理**: 修正移除 AI 工具時未清理 manifest 中的殘留元資料

## [5.1.0-beta.2] - 2026-03-25

> **Beta Release**: `output_language` 統一語言設定、文件生態系閉環。供早期使用者測試。

### Added
- **文件生態系閉環** (SPEC-DOCS-01): 新增 `/docs impact` 和 `/docs translate` 子命令
  - `/docs impact` — 主動分析程式碼變更對文件的影響，附建議命令
  - `/docs translate` — 翻譯狀態檢查與 AI 輔助翻譯同步
  - `sync-updates` 規則升級為自動 AI 行為，改完 code 自動提醒受影響文件
  - 命令建議映射表：每種文件類型對應建議的斜線命令
- **文件三層分級制度**: bilingual 模式下文件依 L1（強制）/ L2（建議）/ L3（不影響）分級

### Changed
- **`commit_language` → `output_language`**: 統一語言設定名詞，同時控制 commit message 和文件語言（74 檔案重命名）
  - 與 `display_language` 形成對稱：display = 顯示端、output = 產出端
  - 向後相容：manifest 自動遷移、`--commit-lang` 保留為 hidden alias
- **`/docs` 命令擴展**: 子命令從 4 個增加到 6 個（新增 `impact`、`translate`）

### Fixed
- **removeFromManifest 遺漏清理**: 修正解除安裝時未清理 `integrationBlockHashes` 和 `integrationConfigs` 的問題

## [5.1.0-beta.1] - 2026-03-25

> **Beta Release**: 手動打包部署 Release 模式、AI 回應導航標準。供早期使用者測試。

### Added
- **手動打包部署 Release 模式** (SPEC-RELEASE-01): 為未使用 CI/CD 的專案新增 RC 制版本管理流程
  - `uds release promote` — RC → Stable 版本晉升
  - `uds release deploy` — 記錄部署紀錄到 deployments.yaml
  - `uds release manifest` — 產生 build-manifest.json
  - `uds release verify` — 驗證 manifest 與 Git 狀態一致性
  - `uds init` 新增發布模式選擇（ci-cd / manual / hybrid）
  - `uds config --type release_mode` 支援模式切換
  - 4 個核心工具模組：version-promote、release-config、build-manifest、deployment-tracker
  - 87 個新增測試（70 單元 + 17 整合）
- **AI 回應導航標準** (SPEC-STD-08): 統一 AI 助手回應結尾的下一步引導格式

### Fixed
- **版本更新通知觸發範圍** (SPEC-CLI-UPDATE-NOTIFY): `uds --version` 現在會檢查並顯示新版本提示；`postAction` 從白名單（僅 4 指令）改為黑名單策略（排除 `update`/`simulate`/`fix`），大幅擴大觸發範圍
- **`--version` 實作方式**: 使用 `configureOutput({ outputVersion })` 攔截版本輸出，避免 Commander.js 的 `.option()` 覆寫導致 help 訊息洩漏

### Changed
- **version-check-on-uds-operation 規則**: `context-aware-loading.ai.yaml` 中 priority 從 `optional` 提升為 `required`，AI agent 首次使用斜線命令/Skills 時必須檢查版本
- **Release Standards Skill**: 新增手動模式文件和 AI Agent 行為定義
- **/release 命令**: 新增 promote、deploy、manifest、verify 子命令路由

### Dependencies
- bump glob 13.0.1 → 13.0.6 (patch, devDependency)
- bump ora 8.2.0 → 9.3.0 (major, Node 20 required)
- bump lint-staged 15.5.2 → 16.4.0 (major, devDependency)

## [5.0.0] - 2026-03-25

> **Stable Release**: First stable release of v5.0.0 — AI Command Behavior 標準、44 個指令完整覆蓋、19 步 pre-release 檢查。

### Added
- **AI Command Behavior 標準** (`core/ai-command-behavior.md`): 定義 AI Agent 在指令定義檔中的運行時行為結構（Entry Router、Interaction Script、Stop Points、Error Handling）
- **44 個指令完整覆蓋 AI Agent Behavior**: 為所有多步驟指令補齊行為定義，包含最後 6 個遺漏的指令（commit、init、config、methodology、update、check）
- **11 個新斜線命令**: `/security`、`/api-design`、`/database`、`/ci-cd`、`/incident`、`/pr`、`/scan`、`/metrics`、`/durable`、`/migrate`、`/audit`（命令總數 34→45）
- **AI Agent Behavior 覆蓋率檢查**: `check-ai-behavior-sync.sh` 腳本，整合至 pre-release-check.sh（Step 16，總步驟 17→19）
- **使用者手冊與入門教學簡報** (`docs/manual/`)
- ai-command-behavior 標準的 zh-TW 和 zh-CN 翻譯

### Changed
- **dev-workflow 技能更新**: 納入 11 個新命令與 2 個新場景
- **24 個互動式 SKILL.md 加入 AI Agent Behavior 引用**
- **.claude/skills SKILL.md 本地化**: 6 個 SKILL.md 轉為純繁中版本，加入 source/translation frontmatter
- 移除 SKILL.md 中冗餘的跨技能比較表

### Fixed
- **testing-standards 重構**: 以覆蓋率為核心指標重構測試標準
- **3 個命令 AI 行為定義補強**: 修復 4 個停止點標記
- **/commit next steps**: 修正不當建議每次更新 CHANGELOG

## [5.0.0-rc.16] - 2026-03-24

> **Release Candidate**: Sixteenth RC for v5.0.0 with 10 new skills, feature gap analysis, Windows path bug fix, translation completeness enforcement, and AI tool integration expansion.

### Added
- **10 new skills**: `/security`, `/api-design`, `/database`, `/ci-cd`, `/incident`, `/pr`, `/scan`, `/metrics`, `/durable`, `/migrate` — each with 5 platform files (canonical + Claude + Gemini + zh-TW + zh-CN)
- **2 new AI tool integrations**: Aider and Continue.dev (AGENTS.md + README.md + REGISTRY.json)
- **Translation completeness check**: `check-translation-sync.sh` now detects missing skill and core standard translations (not just outdated ones)
- **40 missing translations**: Backfilled zh-TW (20 files) and zh-CN (20 files) for previously untranslated skills and core standards
- **Skill disambiguation sections**: `/methodology` vs `/dev-workflow`, `/spec` vs `/sdd`, `/coverage` vs `/ac-coverage` comparison tables
- **AI Skills Hierarchy**: Three-layer system documentation in `/ai-collaboration`, `/ai-instruction-standards`, `/ai-friendly-architecture`
- **Testing Skills Navigator**: Decision tree in `/testing` for navigating 6 testing-related skills
- **Retroactive specs**: SPEC-NEW-SKILLS-BATCH-01, SPEC-TRANSLATION-COMPLETENESS, SPEC-NEW-INTEGRATIONS-BATCH-01

### Fixed
- **Windows path separator bug**: `manifest.fileHashes` keys now normalized to forward slashes (`/`) on all platforms — fixes duplicate file display and false "modified" detection after `uds update` on Windows
  - Fixed in: `update.js` (4 locations), `check.js` (3 locations), `standards-installer.js` (1 location), `manifest-migrator.js` (1 location)

### Changed
- **CLI descriptions clarified**: `uds check` vs `uds audit`, `uds spec` descriptions updated to cross-reference related commands
- **UDS skill count**: 30 → 40 skills
- **AI tool integrations**: 12 → 14 tools

## [5.0.0-rc.15] - 2026-03-23

> **Release Candidate**: Fifteenth RC for v5.0.0 with Skills version detection fix, skill description standardization, and CHANGELOG timing correction.

### Fixed
- **Skills version detection** (SPEC-015): `checkNewFeatures()` now treats null `installedVersion` as outdated instead of skipping the check
- **Skills location derivation**: `manifest.skills.location` is now derived from `installations` array during update, preventing legacy/unknown fallback
- **Reminder multi-source detection**: Skills update reminder uses installations → location → file-system detection chain
- **Commands version detection**: Same null version fix applied to Commands outdated check
- **CHANGELOG timing** (SPEC-016): `checkin-standards.md` now correctly states CHANGELOG is updated at pre-release only, not per commit — aligned with `changelog-standards.md`

### Changed
- **Skill descriptions standardized**: All 30 installed skill descriptions unified to single-line `[UDS]` prefix format (Chinese translation)
- **zh-TW skill translations**: 26 locale source files synchronized with same format
- `/dev-workflow` description translated to Traditional Chinese

### Added
- **README Acknowledgments**: Added attribution section for 8 open-source inspiration sources (Superpowers, GSD, PAUL, CARL, CrewAI, LangGraph, OpenHands, DSPy)
- **Pre-release checklist**: Added skill description format check to `OPERATION-WORKFLOW.md` §9.1
- **Retroactive specs**: SPEC-015 (update skills version detection) and SPEC-016 (CHANGELOG timing correction)
- **Internal confidential docs directory**: `docs/internal/confidential/` excluded via `.gitignore`
- 跨產品整合策略文件：README.md 生態定位、CLAUDE.md 標準流向說明
- SPEC-008 新增 DevAP / VibeOps CLI 整合模式規劃（`--target devap/vibeops`）

## [5.0.0-rc.14] - 2026-03-19

> **Release Candidate**: Fourteenth RC for v5.0.0 with workflow enforcement architecture, i18n completeness, and DX improvements.

### Added
- **Workflow Enforcement Architecture** (SPEC-014): Four-layer enforcement system that transforms UDS workflows from documentation to execution
  - **P0 — AI-Level**: Pre-Flight Checks in `/sdd`, `/tdd`, `/bdd`, `/commit` skills; new `workflow-enforcement.ai.yaml` standard; all 11 AI agent integration templates updated
  - **P1 — CLI-Level**: `WorkflowGate` phase transition validator; `workflow-definitions.js` SDD/TDD/BDD phase graphs; session start workflow report
  - **P2 — Git-Level**: `check-workflow-compliance.sh` pre-commit warning (non-blocking); `check-commit-spec-reference.sh` commit-msg spec suggestion; new `commit-msg` husky hook
  - **P3 — DX-Level**: `uds check` workflow status display (summary + full mode); `/dev-workflow` context-aware start with phase→command mapping; `pre-release-check.sh` step 16 workflow compliance
- **Core Standard**: `core/workflow-enforcement.md` — machine-enforceable workflow gates with 3 enforcement modes (enforce/suggest/off)
- **i18n — Commands Translation Completeness**: 30 zh-TW + 31 zh-CN slash command translations; `check-translation-sync.sh` now verifies commands translation completeness
- **AC Coverage Assistant** skill and SPEC-AC-COVERAGE
- **Traditional Chinese commit type options** (`.standards/options/traditional-chinese.ai.yaml`)

### Fixed
- **Language Switch Bug**: `installSkillsToMultipleAgents` missing `locale` parameter in `config.js` — skills always installed in English regardless of language setting (affects both single-language and 'all' config flows)
- **i18n Description Prefix**: 7 translated command files missing `[UDS]` prefix in YAML frontmatter description field
- **Workflow Compliance Script**: Integer comparison error (`grep -c` multi-line output); dual path detection for `.workflow-state/` and `.standards/workflow-state/`
- **test_levels Migration**: Cover 5.0.0 pre-release versions in migration check

### Changed
- **Config Menu**: Flattened config menu, advanced settings hidden, test_levels migration
- **Pre-release Checks**: 17 → 18 steps (added workflow compliance check)
- **Standards Count**: 49 → 50 core standards (added workflow-enforcement)
- **Skills**: Regenerated as English locale baseline

## [5.0.0-rc.13] - 2026-03-18

> **Release Candidate**: Thirteenth RC for v5.0.0 with post-restore integration regeneration fix.

### Fixed
- **Post-restore Integration Regeneration**: Fix CLAUDE.md not being regenerated after restoring missing files during `uds update` — add `regenerateIntegrations()` call after post-update integrity check restore, covering both interactive and `--yes` modes

### Changed
- **Stats sync**: Update Core Standards count 36→41, AI Skills count 29→30 in README, locales, and uds-manifest.json

## [5.0.0-rc.12] - 2026-03-18

> **Release Candidate**: Twelfth RC for v5.0.0 with new core standards and error codes enhancement.

### Added
- **API Design Standards** (`core/api-design-standards.md`): New universal standard covering REST, GraphQL, and gRPC API design principles, versioning strategies, pagination, authentication patterns, rate limiting, and RFC 7807 error responses (938 lines)
- **Database Standards** (`core/database-standards.md`): New universal standard covering schema design, migration strategy, indexing, query optimization, transaction management, SQL vs NoSQL decision matrix, and sensitive data handling (828 lines)
- **Error Codes v1.2 — API Error Serialization**: RFC 7807 Problem Details format, GraphQL/gRPC error handling patterns, retry and idempotency guidance (+225 lines)
- **Commands README**: Added 9 missing commands and complete 34-command→skill/standard mapping table
- **AC Coverage command** (`/ac-coverage`): AC traceability matrix and coverage report generation
- **Retroactive Specs**: SPEC-STD-03 (API Design), SPEC-STD-04 (Database), SPEC-STD-05 (Error Codes v1.2)

### Changed
- **Logging YAML**: Synced to v1.2.0 with distributed-tracing and observability-pillars rules
- **Standards count**: 47 → 49 core standards

## [5.0.0-rc.11] - 2026-03-18

> **Release Candidate**: Eleventh RC for v5.0.0 with integrationConfigs fix and template reference path correction.

### Fixed
- **Empty integrationConfigs**: Fix `installIntegrations()` not returning `manifestIntegrationConfigs`, causing `uds update --sync-refs` to fail with empty `integrationConfigs: {}`
- **Stale Template References**: Replace 12 occurrences of `.standards/commit-message-guide.md` → `.standards/commit-message.ai.yaml` in integration generator templates and static integration files

## [5.0.0-rc.10] - 2026-03-17

> **Release Candidate**: Tenth RC for v5.0.0 with update command display fix, stale commandHashes cleanup, and E2E regression tests.

### Fixed
- **Options Display Path**: Fix `uds update` file list showing `.standards/unit-testing.ai.yaml` instead of `.standards/options/unit-testing.ai.yaml` — use `getStandardTargetDir()` for display
- **Stale commandHashes Cleanup**: Fix `uds update --commands` not removing old commandHashes entries for renamed/deleted commands — add `replaceCommandHashesForUpdatedAgents()` to clean stale entries before merging

### Added
- **E2E Regression Tests**: Add 2 regression tests for `uds update` — options display path verification, stale commandHashes cleanup after commands update

## [5.0.0-rc.9] - 2026-03-17

> **Release Candidate**: Ninth RC for v5.0.0 with E2E bug regression tests, options subdirectory fix, and pre-release workflow improvement.

### Added
- **E2E Bug Regression Tests**: Add 5 regression test cases for `uds update` — options subdirectory, extensions type safety, null source, user content preservation, block hash sync
- **Pre-release E2E Step**: Split pre-release check Step 16 into Unit Tests (Step 16) + E2E Tests (Step 17), total checks 16→17

### Fixed
- **Options Subdirectory**: Fix `uds update` installing options standards (e.g., `english.ai.yaml`) to `.standards/` instead of `.standards/options/` via new `getStandardTargetDir()` helper

### Changed
- **Skills Sync**: Sync documentation-guide to v2.1.0 (Diátaxis classification, LLM discovery, quality metrics), update methodology SDD phase, expand workflows documentation
- **Gemini Sync**: Align Gemini commands/skills manifests to rc.8, expand `sdd.toml` command

## [5.0.0-rc.8] - 2026-03-17

> **Release Candidate**: Eighth RC for v5.0.0 with Windows compatibility fix and CI stability improvement.

### Fixed
- **Windows NULL File**: Fix `/dev/null` redirects creating literal `NULL` file on Windows — add EXIT trap cleanup to 12 scripts and `.gitignore` safety net
- **Windows CI**: Fix `update-checker.test.js` path separator assertion failure on Windows by using `path.join` instead of hardcoded Unix paths

## [5.0.0-rc.7] - 2026-03-17

> **Release Candidate**: Seventh RC for v5.0.0 with auto update notification, documentation standards enhancement, and bug fixes.

### Added
- **Auto Update Notification**: CLI commands (`init`, `list`, `add`, `config`) now display update notices with 24-hour throttling cache (`~/.uds/update-check.json`)
- **AI Agent Version Check Rule**: New `version-check-on-uds-operation` rule in `context-aware-loading` — AI agents check npm for UDS updates on first slash command per conversation
- **Documentation Standards Enhancement**: Diátaxis classification, LLM-friendly guidelines, ADR deep-dive, and quality metrics for documentation standards

### Fixed
- **Manifest Extensions Handling**: Fix crash when `manifest.extensions` contains non-string items

### Changed
- **Maintenance Docs Consolidation**: Merge `MAINTENANCE.md` into `OPERATION-WORKFLOW.md` and archive outdated files

## [5.0.0-rc.6] - 2026-03-17

> **Release Candidate**: Sixth RC for v5.0.0 with 12 SDD/workflow improvements inspired by GSD, CrewAI, LangGraph, OpenHands, and DSPy.

### Added
- **Discuss Phase** (from GSD): New structured discussion stage before SDD proposal — captures gray areas, locks scope, builds `read_first` list
- **Verification Loop Cap** (from GSD): SDD verify phase capped at 3 iterations; forced human intervention after cap reached
- **Structured Task Definition** (new standard): 4 required fields (`read_first`, `action`, `acceptance_criteria`, `verification`) for AI task definitions
- **Workflow State Protocol** (new standard): `.workflow-state/` directory with YAML state files and append-only event logs for cross-session persistence
- **Wave-Based Execution** (from GSD): Optional `wave` field in methodology schema for parallel step grouping
- **Validation Pipeline** (from CrewAI/DSPy): Two-layer validation (deterministic + semantic) with fail-fast principle
- **Agent Signatures** (from DSPy): Optional `signatures` field for structured I/O contracts in agent definitions
- **Traceability Matrix** (from GSD): REQ→AC→Test→Implementation→Commit mapping during SDD verify phase
- **Context Budget Tracking** (from CrewAI/GSD): Context window awareness rules (60%/80% thresholds) in context-aware-loading
- **HITL Interrupt** (from LangGraph): New `interrupt` checkpoint intensity that pauses workflow and saves state
- **Agent Communication Protocol** (from LangGraph/CrewAI/GSD): Three-layer protocol (artifact passing, reducer patterns, context isolation)
- **Trace Validation** (from DSPy): Intermediate step quality verification across SDD workflow phases

### Changed
- **SDD Workflow**: Updated from 5 phases to 6 phases (Discuss → Proposal → Review → Implementation → Verification → Archive)
- **Core Standards Count**: Updated from 34 to 36 across all CLAUDE.md, GEMINI.md, and translations
- **Standards Index**: Added `structured-task-definition` and `workflow-state-protocol` to manifest.json, standards-registry.json, CLAUDE.md, GEMINI.md

## [5.0.0-rc.5] - 2026-03-16

> **Release Candidate**: Fifth RC for v5.0.0 with context-aware loading, spec tracking, and 4-layer testing pyramid.

### Added
- **Context-Aware Loading**: New `core/context-aware-loading.md` standard — 7 domain categories with always-on/on-demand loading mechanism (SPEC-012)
- **Workflow State Tracking**: `project-context-memory` adds `workflow-state` type for cross-session state persistence (SPEC-013)
- **AI-Driven Spec Tracking**: `/commit` now assesses spec needs for `feat`/`fix` commits; new `/sdd-retro` command for retroactive spec creation (SPEC-011)
- **Orphan Spec Detection**: `check-orphan-specs.sh/.ps1` detects specs stuck in non-terminal states (integrated into pre-release step 15)
- **4-Layer Testing Pyramid**: Upgrade from 3-layer (70/20/10) to 4-layer (70/20/7/3) with System Tests (ST) tier
- **Test Governance Standard**: New `test-governance` standard with quality goals, completion criteria, and environment management
- **Test Templates**: Add `test-plan-template.md` and `test-case-template.md` (ISO 29119-3 inspired)

### Fixed
- **Command Locale Support**: `uds update` now installs slash commands using project locale settings, with `detectLocaleFromStandards()` fallback (#7)
- **Dev-Workflow Registration**: Register `/dev-workflow` in `AVAILABLE_COMMANDS` and sync usage docs
- **Bilingual Commit Body**: Upgrade `bilingual-body` rule from recommended to required with 5-step structure guide

### Changed
- **Spec Reference Footer**: Generalize commit `Spec References` to `Custom Reference Footers` supporting SPEC/JIRA/FEATURE/RFC prefixes
- **SPEC-012 Cleanup**: Remove redundant `activation` fields, merge REQ-003/004, renumber ACs
- **SPEC-011 Cleanup**: Remove duplicate technical design sections, consolidate 6 requirements to 4

## [5.0.0-rc.4] - 2026-03-05

> **Release Candidate**: Fourth RC for v5.0.0 with new audit command, file placement guide, and skill inter-linking.

### Added
- **`uds audit` Command**: New CLI command for UDS health checks and feedback collection (`--health`, `--patterns`, `--friction`, `--report`)
- **File Placement Decision Guide**: New `core/guides/file-placement-guide.md` — master decision tree, reverse lookup index (30+ file types), code organization deep dive, development artifacts lifecycle
- **Source Code Organization Terminology**: Added utils/helpers/shared/lib/internal disambiguation to `project-structure.md`
- **Configuration Files Placement**: Added standard locations for tool configs, app configs, env vars, CI/CD, IaC
- **Generated Code Placement**: Added `src/generated/` standard with gitignore guidelines
- **Development Artifacts Directory**: Added `docs/working/` structure with lifecycle management (brainstorms, RFCs, investigations, POCs)
- **Expanded Document Types Matrix**: Complete file type → destination mapping in `documentation-structure.md`
- **Audit Assistant Skill**: New `/audit` skill with health check and feedback workflows
- **Skill Inter-linking**: Added `/audit` next-step suggestions to `/checkin`, `/review`, `/commit`, `/sdd`
- **Next Steps Guidance**: Added next-step suggestions to 17 existing skills

### Fixed
- **Config Display Language**: Fix `displayLanguage` not passed to config path
- **Skills Uninstaller Tests**: Fix tests accidentally deleting user-level directories
- **Package Name in Docs**: Fix incorrect package name references

### Changed
- **README Structure**: Extract pre-release info and add config/uninstall/methodology sections
- **SPEC-AUDIT-01**: Rewritten as user-oriented specification with brainstorm integration

## [5.0.0-rc.2] - 2026-02-13

> **Release Candidate**: Second RC for v5.0.0 with documentation improvements and CLI bug fixes.

### Fixed
- **Slash Command Deduplication**: Prevent duplicate skill installation when selecting multiple levels for the same agent
- **Update Command**: Detect and install new standards during `uds update`

### Changed
- **README Structure**: Restructure all READMEs into modular and AI-optimized format

## [5.0.0-rc.1] - 2026-02-12

> **Release Candidate**: This is the first RC for v5.0.0. All major features are complete; this release focuses on final validation before stable.

### Added
- **3-Dimension Reverse Engineering**: Evolve `/reverse` to full system archeology with Logic, Data, and Runtime dimensions (`/reverse spec`, `/reverse data`, `/reverse runtime`)

### Fixed
- **Skills Count**: Fix `sync-manifest.mjs` to count only directories with `SKILL.md` (was 32, now correctly 27)
- **Missing Command Registration**: Register `/brainstorm` in `AVAILABLE_COMMANDS` and skills README tables

### Changed
- **Workflow Visualization**: Expand Mermaid diagram in `WORKFLOW-ANALYSIS.md` with 3-dimension reverse engineering sub-nodes and data flow arrows

## [5.0.0-beta.12] - 2026-02-12

### Added
- **Workflow Prerequisite System**: New `workflow-prerequisites.yaml` registry and `prerequisite-check.md` AI behavior protocol for checking command prerequisites before execution
- **Workflow Analysis Document**: Comprehensive `docs/WORKFLOW-ANALYSIS.md` with process inventory, decision quick reference, and adoption roadmap
- **Workflow Gaps Tracker**: `docs/WORKFLOW-GAPS.md` tracking 12 identified gaps (CI/CD, incident response, etc.)
- **Cross-Command Handoff Guidance**: `/discover`, `/reverse`, `/derive`, `/release` now suggest logical next steps after completion
- **Doc Generation Tooling**: `scripts/sync-manifest.mjs` and `scripts/generate-docs.mjs` for automated README stats sync
- **`/brainstorm` Skill**: Structured AI-assisted ideation skill

### Changed
- **Documentation Sync**: Update all READMEs, MAINTENANCE.md, STANDARDS-MAPPING.md, FEATURE-REFERENCE.md with accurate counts (32 standards, 26 skills, 30 commands)
- **AI Tool Support Table**: Expanded to include Gemini CLI, Cursor, Cline/Roo Code, Windsurf with detailed feature support
- **Pre-release Checks**: Add Step 1.5 `docs:sync` to `pre-release-check.sh`
- **Skill Prerequisites**: `/derive` now declares `spec-approved` prerequisite; `/release` declares `release-check` prerequisite

## [5.0.0-beta.11] - 2026-02-11

### Added
- **Display Language Setting**: New `uds config` option to set UI display language independently from commit language

### Fixed
- **Language Resolution Bug**: Fix language detection fallback logic in `uds config` to correctly resolve display language
- **Release Scripts**: Fix README version update bugs in release scripts

### Changed
- **README**: Add beta installation guide and sync version display to 5.0.0-beta.10

## [5.0.0-beta.10] - 2026-02-11

### Added
- **Commit Language Directive**: Integration files now include commit message language instructions, ensuring AI tools always know the expected language even without `commit-message.ai.yaml`
- **Config i18n**: Trilingual translations (en/zh-tw/zh-cn) for vibe coding presets and config preferences UI

### Fixed
- **Config Language Detection**: `uds config` now auto-detects UI language from project manifest, matching `uds configure` behavior
- **Documentation Integrity**: Skip reference sync section when no Reference markers exist
- **Broken Links**: Fix 153 broken markdown links across 212 files

### Changed
- **Documentation Integrity Checker**: New script with 4 sub-checks for pre-release validation
- **Commands Sync Checker**: New script integrated into pre-release checks

## [5.0.0-beta.9] - 2026-02-10

### Added
- **Missing Command Files**: Create `changelog.md`, `checkin.md`, `discover.md`, `docgen.md` in `skills/commands/` for Gemini CLI TOML conversion
- **Register `/docs` and `/guide`**: Add to `AVAILABLE_COMMANDS` so all agents can discover these commands

### Changed
- **Daily Workflow Guide v1.1.0**: Add Phase 0 project discovery section, update decision tree with `/discover` entry point, add `/discover` + `/reverse` as prerequisites in Strategy 3, expand commands reference with `/discover`, `/reverse`, `/refactor`
- **Translations Synced**: zh-TW and zh-CN DAILY-WORKFLOW-GUIDE.md updated to v1.1.0

## [5.0.0-beta.8] - 2026-02-10

### Added
- **Deployment Standards**: New core standard for deployment workflows with cross-references (`core/deployment-standards.md`)
- **`/discover` Skill**: Phase 0 project assessment skill for evaluating project readiness
- **Skill Harvesting SDD**: Specification for systematic skill extraction from existing workflows

### Changed
- **`/spec` → `/sdd` Rename**: Renamed `/spec` skill to `/sdd` (Spec-Driven Development), added missing subcommands, synced zh-CN split architecture
- **SKILL.md Split Architecture**: Skills now use slim command reference + detailed guide structure
- **`uds configure` → `uds config`**: Merged `uds configure` into `uds config` as unified entry point

### Fixed
- **Integration File Preservation**: `uds update` now preserves user-customized content in integration files (AGENTS.md, .cursorrules, etc.)
- **Translation Source Paths**: Fixed 143 broken relative paths in zh-CN and zh-TW translation files
- **Pre-release Check Script**: `check-docs-sync.sh` now correctly skips `.claude-plugin/` version checks for beta releases
- **Scope Marker**: Fixed `project-context-memory.md` scope from `Project-Specific (Local)` to `uds-specific`

## [5.0.0-beta.7] - 2026-02-09

### Added
- **Project Context Memory (PCM)**: New core standard for capturing, retrieving, and enforcing project-specific context, architectural decisions, and domain knowledge (`core/project-context-memory.md`, `.standards/project-context-memory.ai.yaml`)
- **Developer Persistent Memory (DPM)**: Integration of developer persistent memory standard with Always-On Protocol delivery pipeline (`core/developer-memory.md`, `.standards/developer-memory.ai.yaml`)
- **Memory Adoption Strategy**: Architecture guide for memory system adoption in `docs/specs/system/`
- **Initial Project Context**: Bootstrap project context document in `.project-context/uds-architecture.md`

## [5.0.0-beta.6] - 2026-02-06

### Fixed
- **Init → Integration Standards Passthrough**: Fixed `init` command not passing `installedStandards` to integration installer, causing integration files to use hardcoded default categories
- **Integration Category Filtering**: Changed integration installer to filter requested categories against actually installed standards, preventing orphaned `Reference:` lines in generated files (AGENTS.md, GEMINI.md, .cursorrules, etc.)
- **AI YAML Format Recognition**: Added `.ai.yaml` format entries to `STANDARD_TO_CATEGORY` mapping so `uds check` correctly recognizes AI-optimized standard files
- **Cross-Format Reference Comparison**: Rewrote `compareStandardsWithReferences` to compare at category level, handling `.md` vs `.ai.yaml` format differences correctly

### Added
- **Regression Tests**: Added 7 targeted tests covering category filtering, `.ai.yaml` format support, and cross-format reference comparison

## [5.0.0-beta.5] - 2026-02-06

### Fixed
- **Commands Integrity Path Resolution**: Fixed `checkCommandsIntegrity` calling `getCommandsDirForAgent` without `level` parameter, causing all tracked commands to report as "missing"
- **i18n Skills Labels**: Removed hardcoded `.claude/` paths from `skillsProject`/`skillsGlobal` labels to support multi-agent display correctly
- **Command Installations Display**: Fixed `commands.installations` objects rendering as `[object Object]` instead of `agent: level` format
- **AGENTS.md Path Mapping**: Added missing `AGENTS.md → codex` mapping in `getToolFromPath` for OpenAI Codex CLI integration detection

### Added
- **Regression Tests**: Added 4 targeted regression tests covering all bug fixes above

## [5.0.0-beta.4] - 2026-02-06

### Fixed
- **Integration Installer Config Resolution**: Fixed `displayLanguage` and `skillsConfig` config resolution in integration installer
  - Now correctly resolves configuration values when generating AI tool integration files

### Added
- **Integration Content Matrix Tests**: Added comprehensive data-driven matrix tests for `generateIntegrationContent`
  - Covers all language × config combinations for integration content generation

## [5.0.0-beta.3] - 2026-02-06

### Fixed
- **Husky Init Fallback**: Added fallback `.husky` directory creation when `husky init` fails
  - Ensures pre-commit hooks are properly set up even in environments where `husky init` encounters errors

## [5.0.0-beta.2] - 2026-02-05

### Fixed
- **E2E Tests**: Updated config-flow tests for new config command JSON API
  - Config command now outputs JSON format instead of UI labels
  - Skipped UI language tests pending redesign

## [5.0.0-beta.1] - 2026-02-05

### Added
- **Marketplace Version Strategy**: Implemented stable-only update policy for `.claude-plugin/` files
  - Pre-release versions (alpha/beta/rc) no longer update marketplace files
  - Marketplace users only receive stable, tested releases
  - Enhanced `check-version-sync.sh` script with pre-release detection

### Fixed
- **Bundled Path Resolution**: Corrected paths for skills, agents, and workflows installers
  - Fixed `skills/claude-code/agents` → `skills/agents`
  - Fixed `skills/claude-code/workflows` → `skills/workflows`
  - Fixed `skills/claude-code` → `skills`
- **E2E Test Expectations**: Updated init-flow tests to match actual CLI output format
  - Level format: `Level: Level 3` instead of `Level: 3`
  - Removed non-existent integrations summary label

## [5.0.0-alpha.2] - 2026-02-04

### Added
- **Dual-Layer Architecture**: Introduced Physical Spec (validators) alongside Imagination Layer (guidelines)
- **Predictive Simulation**: Added `uds simulate` command to preview compliance checks
- **Auto-Healing**: Added `uds fix` command to automatically resolve violations
- **Agent-Ready API**: Added `--json` output mode for check, simulate, and fix commands
- **Pre-commit Integration**: `uds init` now automatically configures Husky hooks
- **Smart Locator**: Enhanced standard file resolution with fuzzy matching and internal ID verification

### Changed
- Upgraded `changelog`, `versioning`, `testing`, `security`, `code-review`, `commit-message`, `project-structure` to v2 format with physical specs

## [5.0.0-alpha.1] - 2026-01-29

### Changed
- **Core Standards Slimming (Token Optimization)**: Major refactoring to reduce AI context load
  - **Rules vs. Guides Separation**: Split massive standard files into concise "Rules" (for AI) and detailed "Guides" (for Humans/Reference)
  - **Methodology Relocation**: Moved pure methodology tutorials from `core/` to `methodologies/guides/`
  - **New Directory Structure**:
    - `core/`: Contains only actionable rules, checklists, and thresholds (< 10KB each target)
    - `core/guides/`: Contains detailed explanations, tutorials, and examples
    - `methodologies/guides/`: Contains full methodology guides (TDD, BDD, SDD, etc.)
  - **Significant Size Reductions**:
    - `testing-standards.md`: 141KB → 14KB (90% reduction)
    - `test-driven-development.md`: 54KB → ~1KB Stub (Moved to methodologies)
    - `git-workflow.md`: 38KB → ~8KB (Split)
    - Overall `core/` directory size reduced by ~75%

## [4.3.0-alpha.1] - 2026-01-26

> ⚠️ **Alpha Release**: This is an internal validation release for local testing. Not recommended for production use.

### Changed
- **Methodology Refactoring**: Major separation of SDD from TDD/BDD/ATDD family
  - SDD (Spec-Driven Development, 2025) is now positioned as independent AI-era methodology
  - TDD/BDD/ATDD (1999-2011) classified as Traditional Development Methodologies
  - Removed incorrect "ATDD → SDD → BDD → TDD" sequence from all documents
  - Added Methodology Classification section to TDD, BDD, and ATDD standards
  - Based on literature research: GOOS (Freeman & Pryce), Thoughtworks, Martin Fowler

- **SDD Enhancements** (v2.0.0):
  - Added SDD as Independent Methodology section with historical context
  - Added SDD Maturity Levels (Spec-first, Spec-anchored, Spec-as-source) based on Martin Fowler 2025
  - Added Common Pitfalls section with industry warnings
  - Added Validation Layer section with theoretical foundation (Design by Contract, Contract Testing)
  - Added SDD + Testing Integration Model with practical workflow
  - Added new references: Thoughtworks, GitHub spec-kit, InfoQ, Specmatic

- **Forward Derivation Enhancements** (v1.1.0):
  - Added contract.json output format for contract verification
  - Added schema.json output format for schema validation
  - Added `/derive-contracts` command for verification artifact generation

- **Traditional Methodology Updates**:
  - TDD (v1.2.0): Added Methodology Classification, replaced Integration Pyramid with Double-Loop TDD (GOOS)
  - BDD (v1.1.0): Added Methodology Classification, Double-Loop TDD explanation, Collaborative Acceptance
  - ATDD (v1.1.0): Added Methodology Classification, ATDD as optional collaboration, Two-approach comparison

- **Test Completeness Dimensions**: Updated from 7 dimensions to 8 dimensions
  - Added dimension 8: AI Test Generation Quality (mutation testing, assertion depth, test purpose)
  - Updated skills, AI YAML, and integrations to reflect 8-dimension framework
- **Anti-Hallucination Standards**: Added Unified Tag System
  - Certainty Tags: For analyzing existing content (`[Confirmed]`, `[Inferred]`, `[Assumption]`, `[Unknown]`, `[Need Confirmation]`)
  - Derivation Tags: For generating new content (`[Source]`, `[Derived]`, `[Generated]`, `[TODO]`)
  - Workflow mapping specifies which tag category applies to each workflow type

### Documentation
- Updated skills for Phase 1-4 consistency synchronization:
  - `test-coverage-assistant`: 7→8 dimensions
  - `ai-collaboration-standards`: Added Unified Tag System
  - `reverse-engineer`: Added Unified Tag System reference
  - `forward-derivation`: Added Unified Tag System reference
- Updated AI standards (YAML):
  - `test-completeness-dimensions.ai.yaml`: Added dimension 8
  - `anti-hallucination.ai.yaml`: Added Unified Tag System with workflow mapping
- Updated integrations:
  - `github-copilot/copilot-instructions.md`: 7→8 dimensions

## [4.2.0] - 2026-01-24

### Added
- **CLI Specifications**: Published 31 CLI specification documents as Stable
  - Agent command specifications (2 docs): Overview, Installation
  - Workflow command specifications (2 docs): Overview, Installation
  - AI-Context command specifications (2 docs): Overview, Config Generation
  - Init command specifications (4 docs): Overview, Project Detection, Configuration Flow, Execution Stages
  - Check command specifications (4 docs): Overview, Integrity Checking, Status Display, Restore Operations
  - Update command specifications (4 docs): Overview, Version Checking, Standards Update, Feature Detection
  - Configure command specifications (3 docs): Overview, Option Types, AI Tools Management
  - Shared module specifications (7 docs): Manifest Schema, File Operations, Hash Tracking, Integration Generation, Skills Installation, AI Agent Paths, Prompts
  - List command specification (1 doc)
  - Skills command specification (1 doc)

### Changed
- **AI Agent Paths**: Updated configurations to match official vendor documentation (2026-01-24)
  - Cline: Path corrected from `.cline/` to `.clinerules/` per [official docs](https://docs.cline.bot/features/slash-commands/workflows)
  - Windsurf: Added workflows support with `.windsurf/rules/` path per [official docs](https://docs.windsurf.com/windsurf/cascade/workflows)
  - Gemini CLI: Added `commandFormat: 'toml'` field to document TOML format requirement
  - GitHub Copilot: Marked `commands.user` as unsupported (VS Code IDE only)

### Fixed
- **CLI**: `promptCommandsInstallation` now gracefully handles agents with `commands.user: null`
  - Skips user-level option for agents that don't support it (e.g., GitHub Copilot CLI)

### Documentation
- **Claude Code Skills/Commands merger note**: Added documentation explaining that Claude Code v2.1.3+ has merged slash commands and skills
  - Both `.claude/commands/review.md` and `.claude/skills/review/SKILL.md` create `/review`
  - Existing commands files continue to work
  - Other AI tools (OpenCode, Roo Code, Gemini CLI) still use traditional commands format
- **New Specification**: Added [SHARED-07] AI Agent Paths Update specification (`docs/specs/cli/shared/ai-agent-paths-update.md`)

## [4.1.0] - 2026-01-21

### Added
- **Refactoring Standards v2.0**: Enhanced with industry best practices
  - Tactical strategies: Preparatory Refactoring (Kent Beck), Boy Scout Rule (Robert C. Martin)
  - Strategic strategies: Anti-Corruption Layer (Eric Evans/DDD)
  - Decision Matrix Summary for quick strategy selection
- **New `/refactor` command**: Interactive refactoring assistant with decision tree
  - `/refactor decide` - Run refactor vs. rewrite decision tree
  - `/refactor tactical` - Suggest daily refactoring strategies
  - `/refactor strategic` - Guide architectural refactoring
  - `/refactor legacy` - Legacy code safety strategies
- **AI Tool Integrations**: Refactoring guidance for non-Claude Code tools
  - GitHub Copilot Chat prompt templates
  - Cursor/Windsurf rules sections
  - Gemini CLI guidelines

### Changed
- **Refactoring Standards**: Reorganized into three-tier classification
  - Tactical (daily, minutes-scale operations)
  - Strategic (architectural, weeks-months scale)
  - Safety (legacy code protection)
- **Registry**: `refactoring-standards` upgraded from "reference" to "skill" category with `refactoring-assistant` skill mapping

### Documentation
- Updated zh-TW translations for refactoring standards (v2.0.0)
- Updated zh-CN translations for refactoring standards (v2.0.0)
- New command translations: `/refactor` in zh-TW and zh-CN
- Updated AI-optimized YAML format for refactoring standards

---

## [4.0.0] - 2026-01-20

### Highlights

**Bidirectional Derivation System**: v4.0 introduces a complete spec-code lifecycle management system:
- **Forward Derivation**: Generate BDD/TDD/ATDD artifacts from SDD specifications
- **Reverse Engineering**: Extract specifications from existing code
- Together they form a bidirectional derivation cycle for maintaining spec-code consistency

### Added
- **6 New Core Standards**:
  - `behavior-driven-development.md` - BDD methodology and standards
  - `acceptance-test-driven-development.md` - ATDD methodology and standards
  - `reverse-engineering-standards.md` - Reverse engineering standards
  - `forward-derivation-standards.md` - Forward derivation standards
  - `ai-instruction-standards.md` - AI instruction writing standards
  - `refactoring-standards.md` - Refactoring standards and patterns
- **8 New Skills** (23 total):
  - `forward-derivation/` - Forward derivation commands (`/derive-bdd`, `/derive-tdd`, `/derive-atdd`, `/derive-all`)
  - `reverse-engineer/` - Enhanced reverse engineering (`/reverse-sdd`, `/reverse-bdd`, `/reverse-tdd`)
  - `bdd-assistant/` - BDD workflow assistant (`/bdd`)
  - `atdd-assistant/` - ATDD workflow assistant (`/atdd`)
  - `methodology-system/` - Methodology selection (`/methodology`)
  - `refactoring-assistant/` - Refactoring assistant
  - `checkin-assistant/` - Check-in assistant
  - `commands/` - Slash commands collection (`/checkin`, `/methodology`, etc.)
- **CLI Enhancements**:
  - Per-tool level selection (User Level or Project Level per AI tool)
  - `--debug` flag for troubleshooting
  - Declined features memory
  - Enhanced file integrity tracking
  - Commands installation path support for Claude Code

### Changed
- **Methodology System**: Now production-ready (previously experimental 🧪)
  - TDD/BDD/SDD/ATDD workflows fully integrated
  - Removed experimental flags
- **CLI**: Unified prompt format for Skills and Commands installation
- **Documentation**: Synced terminology across all components

### Fixed
- Marketplace detection reliability
- YAML frontmatter syntax in localized skills

---

## [4.0.0-beta.2] - 2026-01-20

### Added
- **CLI**: Claude Code Commands path support (`ai-agent-paths.js`)
  - Added `commands.project` and `commands.user` paths for Claude Code
  - Enables Commands installation to Claude Code

### Fixed
- **CLI**: Marketplace detection now only trusts actual installation status
  - Previously trusted both manifest record and actual status (could be stale)
  - Now checks `marketplaceInfo?.installed === true` instead of manifest `skills.location`
  - Fixes issue where stale manifest could cause incorrect marketplace detection
- **Skills**: YAML frontmatter syntax error in `argument-hint` field
  - Square brackets `[]` need to be quoted in YAML to avoid array interpretation
  - Fixed in `locales/zh-TW/` and `locales/zh-CN/` for `methodology.md` and `bdd.md`

## [4.0.0-beta.1] - 2026-01-19

### Added
- **Core Standard**: Forward Derivation Standards (`core/forward-derivation-standards.md`)
  - Derives BDD scenarios, TDD test skeletons, and ATDD acceptance tests from approved SDD specs
  - Complements Reverse Engineering to form bidirectional derivation system
  - Strict 1:1 AC mapping with anti-hallucination compliance
  - Certainty framework: `[Source]`, `[Derived]`, `[Generated]`, `[TODO]` tags
- **Skill**: Forward Derivation skill for Claude Code (`skills/forward-derivation/`)
  - New commands: `/derive-bdd`, `/derive-tdd`, `/derive-atdd`, `/derive-all`
  - Multi-language support: TypeScript, Python, Java, Go
  - AC Parser with Given-When-Then and bullet format support
- **Specification**: Core Standard Creation Workflow (`docs/specs/system/core-standard-workflow.md`)
  - Defines 8-phase workflow for creating/updating core standards
  - File checklist and skill applicability matrix
  - CLI integration requirements and verification checkpoints
- **CLI**: Per-tool level selection for Commands installation
  - Commands now use `{agent, level}` format (consistent with Skills)
  - User can choose User Level or Project Level per AI tool
  - Project Level checked by default

### Changed
- **CLI**: Unified prompt format for Skills and Commands installation
  - Both use multiSelect with per-tool User/Project level options
  - `update` command now uses same prompts as `init` for consistency
- **Documentation**: Slash commands synced with CLI terminology
  - Adoption levels: Essential/Recommended/Enterprise → Starter/Professional/Complete
  - Standards scope: Minimal/Full → Lean/Complete
  - Content mode: Index → Standard
  - Skills/Commands installation: Simple list → Per-tool multiSelect

### Documentation
- Updated `core/spec-driven-development.md` with Forward Derivation integration section
- Updated AI YAML files for Forward Derivation and SDD standards

## [3.5.1-beta.22] - 2026-01-19

### Added
- **CLI**: New `--debug` flag for `uds update` command
  - Shows detailed debug output for Skills/Commands detection
  - Helps diagnose why certain AI tools may not appear in installation prompts
  - Outputs: aiTools list, declined features, config checks, installation status

## [3.5.1-beta.21] - 2026-01-19

### Fixed
- **CLI**: Skills installation now works correctly with `--skills-location` option
  - Bug fix: Changed property name from `location` to `level` to match `installSkillsToMultipleAgents` API
  - Previously reported success but no files were created

## [3.5.1-beta.20] - 2026-01-19

### Added
- **CLI**: New `--skills-location` option for `uds configure` command
  - Allows specifying Skills installation level (project/user) in non-interactive mode
  - Example: `uds configure --type skills --ai-tool opencode --skills-location user`

### Changed
- **Commands**: `/update` Step 4 rewritten with multi-stage AskUserQuestion flow
  - Step 4a: Detect missing Skills
  - Step 4b: Ask which AI tools to install (multiSelect)
  - Step 4c: Ask installation location (project/user)
  - Step 4d-e: Similar flow for Commands
  - Addresses AskUserQuestion option limit (max 4) constraint

### Documentation
- **Commands**: `/config` command updated with `--skills-location` option examples

## [3.5.1-beta.19] - 2026-01-19

### Fixed
- **Skills**: Sync slash commands with CLI behavior
  - `/update`: Add declined features handling, outdated Skills update flow, project/user level selection, checkbox multi-select interface
  - `/init`: Align step order with CLI (AI Tools → Skills → Commands → ...), expand to 9 AI tools, add missing configuration steps
  - `/config`: Add skills/commands config types, `--ai-tool` option for non-interactive installation, declined features handling
  - `/check`: Add Interactive mode documentation, Skills/Commands integrity checks, remove obsolete manual verification steps

## [3.5.1-beta.18] - 2026-01-19

### Added
- **CLI**: Remember declined Skills/Commands choices
  - New `declinedFeatures` field in manifest stores declined items
  - `uds update` excludes previously declined Skills/Commands from prompts
  - `uds configure` shows declined items with option to reinstall
  - Supports both Skills and Commands tracking independently
- **CLI**: Dynamic Marketplace installation detection
  - `uds check` dynamically detects Marketplace Skills regardless of manifest
  - `uds configure` shows Marketplace status in Skills configuration
  - `uds update` shows "(already via Marketplace)" hint for Claude Code
  - Default unchecked for file-based installation when Marketplace detected
  - Adds coexistence note: file-based and Marketplace can work together

## [3.5.1-beta.17] - 2026-01-18

### Added
- **CLI**: Smart apply feature for `uds config` command
  - Auto-prompts to regenerate integration files after config changes
  - New `--yes` flag for non-interactive config changes
  - Extracted `regenerateIntegrations()` as reusable function from update.js
- **CLI**: Auto-sync mechanism for E2E test specification
  - New `npm run generate:e2e-spec` script generates E2E-TEST-CASES.md from test files
  - `--check` mode for CI verification that spec is up-to-date
  - Parses test files to extract describe/it blocks and CLI options
- **CLI**: Enhanced file tracking system for Skills, Commands, and Integration blocks
  - New `skillHashes` field in manifest tracks individual skill file integrity
  - New `commandHashes` field in manifest tracks slash command file integrity
  - New `integrationBlockHashes` field tracks UDS marker block content separately from user customizations
  - `uds check` now verifies integrity of Skills, Commands, and Integration UDS blocks
  - Users can modify content outside UDS markers without triggering warnings
- **Utils**: New hash computation functions in `hasher.js`
  - `computeIntegrationBlockHash()`: Computes hash for UDS marker block content only
  - `compareIntegrationBlockHash()`: Compares block hash, detects if markers removed
  - `computeDirectoryHashes()`: Recursively computes hashes for all files in directory
- **Tests**: Comprehensive E2E test coverage
  - 73 E2E tests across 6 commands (init, config, check, update, list, skills)
  - E2E-TEST-CASES.md specification document with option coverage matrix

### Changed
- **CLI**: Manifest version upgraded to `3.3.0` to mark enhanced file tracking feature
- **CLI**: `writeIntegrationFile()` now returns `blockHashInfo` with UDS block hash
- **CLI**: `installSkillsForAgent()` and `installCommandsForAgent()` now return `fileHashes`
- **CLI**: `installSkillsToMultipleAgents()` and `installCommandsToMultipleAgents()` aggregate hashes in `allFileHashes`

### Fixed
- **CLI**: Integration file path now returns relative path for manifest consistency
- **CLI**: `uds check` now tracks all installed standards correctly

## [3.5.1-beta.16] - 2026-01-16

### Added
- **Commands**: Add Skills verification diagnostics to `/check` command
  - Shows actual directory contents for each AI tool
  - Helps identify false positives in Skills installation reporting
  - Add `Bash(ls:*)` to allowed-tools

### Fixed
- **Commands**: `/update` now shows specific version type (Alpha/Beta/RC)
  - Option displays "更新至 Beta" instead of generic "更新至 Pre-release"
  - Includes stability indicators (🔴🟡🟢) in descriptions

## [3.5.1-beta.15] - 2026-01-16

### Added
- **Commands**: Add pre-release version types explanation to `/update` command
  - New section explains alpha, beta, rc stability levels (🔴🟡🟢)
  - Includes version comparison: `alpha < beta < rc < stable`
  - Links to `core/versioning.md` for detailed standards

## [3.5.1-beta.14] - 2026-01-16

### Fixed
- **Commands**: `/update` now shows correct version type in AskUserQuestion
  - Stable versions show "latest stable version X.Y.Z"
  - Pre-release versions show "pre-release version X.Y.Z-tag.N"
  - Fixes misleading "stable version 3.5.1-beta.13" description

## [3.5.1-beta.13] - 2026-01-16

### Changed
- **Commands**: Slash commands now use `AskUserQuestion` for interactive prompts
  - `/update` Step 4: Asks user to select Skills/Commands installation options
  - `/init` Step 3: Asks user to select AI tools for Skills/Commands installation
  - Design principle: "CLI prompts should be mirrored in slash commands"

### Added
- **CLI**: New `--ai-tool` option for `uds configure` command
  - Enables non-interactive Skills/Commands installation for specific tools
  - Usage: `uds configure --type skills --ai-tool claude-code`
  - Supports: claude-code, opencode, copilot, gemini-cli, roo-code, cursor, windsurf, cline, codex

## [3.5.1-beta.12] - 2026-01-16

### Changed
- **Commands**: Update `/update` command documentation
  - Reflects CLI's automatic Skills/Commands installation in Step 4
  - Adds `uds configure` to allowed-tools for non-TTY fallback
  - Documents checkbox multi-select interface for AI tool selection
  - Provides `uds configure` commands for non-TTY environments

## [3.5.1-beta.11] - 2026-01-16

### Changed
- **CLI**: `check` command is now read-only
  - No longer prompts to install missing Skills/Commands
  - Shows hint: "Run `uds update` to install missing Skills/Commands"
  - Follows single responsibility principle: check reports, update installs

### Removed
- **CLI**: Removed installation prompt from `check` command
  - `promptSkillsCommandsInstallation()` function removed
  - Unused imports cleaned up

## [3.5.1-beta.10] - 2026-01-16

### Fixed
- **Commands**: Quote `argument-hint` values in YAML frontmatter
  - Fixes YAML parsing error in OpenCode and other strict YAML parsers
  - Square brackets in values now properly quoted
  - Affected 16 command files
- **CLI**: Add TTY check before showing interactive prompts in check command
  - Prevents "ERR_USE_AFTER_CLOSE: readline was closed" error
  - Check command now only prompts when stdin/stdout are TTY
  - Fixes crash when running from non-interactive environments (e.g., Claude Code skills)

## [3.5.1-beta.9] - 2026-01-16

### Changed
- **CLI**: Skills/Commands installation now uses checkbox multi-select instead of yes/no
  - `uds update`: Users can now select specific AI tools to install Skills/Commands for
  - `uds check`: Added installation prompt for missing Skills/Commands after status display
  - All options default to checked (opt-out behavior)
  - Skip option available with validation

### Added
- **i18n**: New message keys for checkbox prompts in English, Traditional Chinese, and Simplified Chinese
  - `selectSkillsToInstall`, `selectCommandsToInstall`
  - `skipSkillsInstallation`, `skipCommandsInstallation`
  - `skipValidationError`

## [3.5.1-beta.8] - 2026-01-16

### Fixed
- **CLI**: Empty skills directory no longer detected as installed
  - `getInstalledSkillsInfoForAgent` now checks for actual `SKILL.md` files
  - `uds update` Step 4 correctly prompts to install Skills for OpenCode, GitHub Copilot, etc.
  - Resolves issue where empty `.claude/skills/`, `.github/skills/`, `.opencode/skills/` directories were falsely reported as having skills installed

### Added
- **Tests**: 2 new unit tests for empty directory detection
  - Tests empty skills directory returns `null`
  - Tests skills directory with empty subdirectories returns `null`

## [3.5.1-beta.7] - 2026-01-16

### Fixed
- **CLI**: Non-interactive mode (`--yes`) now correctly saves configuration to manifest
  - `aiTools` field now populated with detected AI tools (was empty `[]`)
  - `options` field now saves workflow, merge strategy, commit language, test levels (was all `null`)
  - Commands auto-installed for agents that support file-based commands (opencode, copilot, etc.)

### Added
- **Docs**: Testing Workflow section in CLAUDE.md
  - Documents when to run tests (development, pre-commit, pre-PR, CI/CD)
  - Lists git hook automated checks
  - Provides manual testing command reference
- **Tests**: 11 new tests for non-interactive mode bug fixes
  - 8 unit tests in `init.test.js`
  - 3 E2E tests in `init-flow.test.js`

## [3.5.1-beta.6] - 2026-01-16

### Fixed
- **CLI**: Skills and Commands now properly bundled in npm package
  - Added `skills/` to `prepack.mjs` bundle directories
  - `skills-installer.js` now prioritizes bundled path over development path
  - Resolves issue where "Installed commands for X AI tools" showed success but directories were empty
- **CLI**: Registered `--skills` and `--commands` options in update command
  - Options were implemented in code but not exposed to users
  - `uds update --skills` and `uds update --commands` now work correctly

## [3.5.1-beta.5] - 2026-01-16

### Changed
- **Skills**: `/update` slash command now prompts for Skills/Commands installation
  - Added Step 4 to check if Skills/Commands are installed after update
  - Uses AskUserQuestion to prompt user for installation
  - Ensures consistent behavior with CLI interactive mode

## [3.5.1-beta.4] - 2026-01-16

### Added
- **CLI**: New feature detection during update
  - `uds update` now detects AI tools in manifest that haven't installed Skills/Commands
  - Interactive mode prompts users to install missing features
  - `--yes` mode shows a hint instead of auto-installing (conservative behavior)
  - Supports all skills-compatible tools: Claude Code, OpenCode, Cursor, Copilot, etc.

## [3.5.1-beta.3] - 2026-01-16

### Fixed
- **CLI**: npm package now bundles standard files
  - Added `prepack` script to bundle `core/` and `locales/` directories
  - New `getSourcePath()` function prioritizes bundled files over GitHub download
  - Resolves 404 errors when updating standards via npm-installed CLI
  - Improved error messages for file download failures

## [3.5.1-beta.2] - 2026-01-16

### Added
- **Scripts**: Documentation sync check for pre-release
  - New `check-docs-sync.sh/.ps1` scripts
  - Validates CHANGELOG.md has entry for current version
  - Verifies version sync in plugin.json, marketplace.json, README.md
  - Provides reminder list for docs that may need updating
  - Pre-release check now runs 8 checks (7 with --skip-tests)

### Removed
- **Skills**: Deprecated installation scripts
  - Removed `skills/install.sh` and `install.ps1`
  - Removed `scripts/check-install-scripts-sync.sh` and `.ps1`
  - Plugin Marketplace is now the primary installation method

### Changed
- **Docs**: Updated all documentation to use Plugin Marketplace installation
  - Updated README.md (en, zh-TW, zh-CN)
  - Updated all adoption guides and checklists
  - Updated skills README files

## [3.5.1-beta.1] - 2026-01-15

### Added
- **CLI**: Multi-Agent Skills Installation
  - Support installing Skills to multiple AI agents simultaneously
  - Checkbox selection for target agents (Claude Code, OpenCode, Cline, Roo Code, etc.)
  - User-level and project-level installation paths for each agent
- **CLI**: Gemini CLI TOML Command Conversion
  - Auto-convert markdown commands to TOML format for Gemini CLI
  - Support `{{args}}` placeholder for command arguments
  - Proper TOML string escaping
- **CLI**: Slash Commands Installation
  - Install commands to agents that support them (OpenCode, Roo Code, Copilot, Gemini CLI)
  - `uds update --skills` and `uds update --commands` options
- **CLI**: Centralized AI Agent Path Configuration
  - New `src/config/ai-agent-paths.js` module
  - Unified path management for all 10 supported AI agents
- **Tests**: Comprehensive unit tests
  - `ai-agent-paths.test.js` (29 tests)
  - `skills-installer.test.js` (23 tests)
  - Total: 400 tests passing

### Changed
- **Docs**: Updated AI-AGENT-ROADMAP.md to v2.2.0
  - Added Multi-Agent Installation and Gemini CLI TOML to Feature Enhancement Roadmap
- **Docs**: Updated CLI-INIT-OPTIONS.md to v3.5.1
  - New multi-agent Skills installation section
  - Updated Skills paths table for all agents
- **Docs**: Updated README.md
  - New AI Tool Extensions table with Skills and Commands columns
  - Added Multi-Agent Skills and Gemini CLI TOML to What's New

## [3.5.0] - 2026-01-15

### Added
- **i18n**: Complete internationalization support
  - Simplified Chinese (zh-CN) localization for all 18 core standards, 20+ skills, adoption guides
  - CLI i18n: `--ui-lang` option (`en`, `zh-tw`, `zh-cn`, `auto`)
  - All 6 CLI commands and 8 interactive prompts support 3 languages
  - Environment variable detection (`LANG`, `LC_ALL`)
- **Methodology System** `[Experimental]`: Development methodology support
  - Built-in methodologies: TDD, BDD, SDD, ATDD
  - YAML-based definitions with JSON Schema validation
  - `/methodology`, `/tdd`, `/bdd` commands with phase tracking
  - CLI integration in `uds init` and `uds configure` (requires `-E` flag)
- **CLI**: Enhanced AI tool integration
  - Support 9 AI tools: Claude Code, Cursor, Windsurf, Cline, GitHub Copilot, Google Antigravity, OpenAI Codex, Gemini CLI, OpenCode
  - Content mode selection: `full`, `index` (recommended), `minimal`
  - Auto-generate Standards Compliance Instructions and Standards Index
- **CLI**: Enhanced commands
  - `uds configure`: AI Tools, Adoption Level, Content Mode options
  - `uds update`: `--integrations-only`, `--standards-only`, `--sync-refs`, `--beta` flags
  - `uds check`: AI Tool Integration Status, Reference Sync Status, Marketplace Skills version detection
  - `uds init/configure`: `-E, --experimental` flag for experimental features
- **Skills**: New `/config` slash command for standards configuration
- **Skills**: Interactive mode with AskUserQuestion for `/init`, `/config`, `/update`
- **Core**: New `ai-instruction-standards.md` (18th core standard)
- **Docs**: Windows PowerShell support for all adoption guides (33 files)
- **Docs**: Comprehensive CLI init options guide (`docs/CLI-INIT-OPTIONS.md`)
- **Docs**: Usage modes comparison (`docs/USAGE-MODES-COMPARISON.md`)
- **Docs**: 18 human-readable markdown files for `options/` directory
- **Docs**: LOCALIZATION-ROADMAP.md for future 10-language expansion
- **Scripts**: Unified pre-release check (`scripts/pre-release-check.sh`)
- **Scripts**: Standards consistency check (`scripts/check-standards-sync.sh`)
- **Scripts**: Version sync check (`scripts/check-version-sync.sh`)
- **CI**: Pre-release validation in GitHub Actions publish workflow

### Changed
- **CLI**: Manifest version upgraded to 3.2.0
  - New `fileHashes` field for integrity checking
  - New `integrationConfigs` field for integration settings
- **CLI**: Improved interactive prompt descriptions with bilingual support
- **CLI**: Integration files use index mode by default
- **Skills**: Slash command descriptions simplified to English-only
- **Skills**: Update install scripts to include methodology-system (16 skills total)

### Fixed
- **CLI**: Windows path separator issue in untracked file detection
- **CLI**: `require()` error in ES Module (init.js)
- **CLI**: Skills version detection showing stale version
- **CLI**: Version mismatch in `standards-registry.json`
- **CLI**: Missing AI tool detection (now detects all 9 tools)
- **CLI**: Registry references for `.ai.yaml` files in Compact format

### Removed
- **CLI**: Untracked file scanning from `uds check`

## [3.4.2] - 2026-01-08

### Fixed
- **Plugin**: Sync version numbers across all configuration files
  - `.claude-plugin/plugin.json`: 3.3.0 → 3.4.2
  - `.claude-plugin/marketplace.json`: 3.3.0 → 3.4.2
  - `.claude-plugin/README.md`: 3.2.0 → 3.4.2
  - `adoption/standards-registry.json`: 3.2.0 → 3.4.2
- **Plugin**: Fix `adoption/standards-registry.json` still referencing deprecated `universal-dev-skills` repo
  - Now correctly points to `skills` in main repository

## [3.4.1] - 2026-01-08

### Fixed
- **CLI**: Fix `uds update` suggesting downgrade from newer versions
  - Added proper semantic version comparison with prerelease support (alpha/beta/rc)
  - Now correctly identifies when current version is newer than registry version
  - Shows informative message when user has a newer version than the registry
- **CLI**: Update `standards-registry.json` versions to match package.json

## [3.4.0] - 2026-01-08

### Added
- **CLI**: Hash-based file integrity checking for `uds check`
  - Detects modified files by comparing SHA-256 hashes
  - New options: `--diff`, `--restore`, `--restore-missing`, `--no-interactive`, `--migrate`
  - Interactive mode: prompts for action when issues detected (view diff, restore, keep, skip)
  - Legacy manifest migration: `uds check --migrate` upgrades to hash-based tracking
- **CLI**: File hashes stored in manifest (version 3.1.0)
  - `uds init` computes and stores file hashes at installation
  - `uds update` recomputes hashes after updating files
- **Utils**: New `hasher.js` utility module for SHA-256 file hashing

### Changed
- **CLI**: Manifest version upgraded from 3.0.0 to 3.1.0
  - New `fileHashes` field tracks file integrity
  - Backward compatible with legacy manifests

### Fixed
- **CLI**: Fix `uds check` incorrectly showing "Skills marked as installed but not found" warning
  - Now correctly recognizes Plugin Marketplace installation paths (`~/.claude/plugins/cache/`)
- **CLI**: Fix `uds update` command failing with "undefined" errors
  - Added missing `await` for async `copyStandard()` and `copyIntegration()` calls

## [3.3.0] - 2026-01-08

### Added
- **Skills**: Add 9 slash commands for manual workflow triggers
  - `/commit` - Generate conventional commit messages
  - `/review` - Perform systematic code review
  - `/release` - Guide through release process
  - `/changelog` - Update CHANGELOG.md
  - `/requirement` - Write user stories and requirements
  - `/sdd` - Create specification documents
  - `/tdd` - Test-Driven Development workflow
  - `/docs` - Create/update documentation
  - `/coverage` - Analyze test coverage
- **Core**: Add Test-Driven Development (TDD) standard
  - New `core/test-driven-development.md` covering Red-Green-Refactor cycle
  - SDD + TDD integration workflow guidance
- **Skills**: Add `tdd-assistant` skill for Claude Code (skill #15)

### Changed
- **Skills**: Simplify slash command format from `/uds:xxx` to `/xxx`
  - Remove `uds:` namespace prefix for cleaner command invocation
- **Plugin Marketplace**: Rename marketplace from `universal-dev-standards` to `asia-ostrich`
  - New install command: `/plugin install universal-dev-standards@asia-ostrich`

### Fixed
- **CLI**: `uds skills` now prioritizes new `@asia-ostrich` marketplace
- **CLI**: Add `tdd-assistant` to standards-registry.json

### Migration
If you installed via the old marketplace name, please migrate:

```bash
/plugin uninstall universal-dev-standards@universal-dev-standards
/plugin install universal-dev-standards@asia-ostrich
```

## [3.3.0-beta.5] - 2026-01-07

### Added
- **Skills**: Add 9 slash commands for manual workflow triggers
  - `/commit` - Generate conventional commit messages
  - `/review` - Perform systematic code review
  - `/release` - Guide through release process
  - `/changelog` - Update CHANGELOG.md
  - `/requirement` - Write user stories and requirements
  - `/sdd` - Create specification documents
  - `/tdd` - Test-Driven Development workflow
  - `/docs` - Create/update documentation
  - `/coverage` - Analyze test coverage
  - Commands vs Skills: Commands are manually triggered (`/command`), Skills are automatic (context-based)

### Fixed
- **CLI**: `uds skills` now prioritizes new `@asia-ostrich` marketplace
  - Adds migration notice when legacy `@universal-dev-standards` marketplace is detected
  - Ensures compatibility during migration period

## [3.3.0-beta.4] - 2026-01-07

### Changed
- **Plugin Marketplace**: Rename marketplace from `universal-dev-standards` to `asia-ostrich`
  - New install command: `/plugin install universal-dev-standards@asia-ostrich`
  - This provides better brand consistency with the AsiaOstrich organization

### Migration
If you installed via the old marketplace name, please migrate:

```bash
# 1. Uninstall old version
/plugin uninstall universal-dev-standards@universal-dev-standards

# 2. Install new version
/plugin install universal-dev-standards@asia-ostrich
```

## [3.3.0-beta.3] - 2026-01-07

### Fixed
- **CLI**: Add `tdd-assistant` to standards-registry.json
  - Add skill files list and standard entry for TDD
  - `uds skills` now correctly shows 15/15 skills

## [3.3.0-beta.2] - 2026-01-07

### Added
- **Core**: Add Test-Driven Development (TDD) standard
  - New `core/test-driven-development.md` covering Red-Green-Refactor cycle, FIRST principles, TDD vs BDD vs ATDD
  - SDD + TDD integration workflow guidance
  - ML testing boundaries (model accuracy vs data engineering)
  - Golden Master Testing for legacy systems
- **Skills**: Add `tdd-assistant` skill for Claude Code (skill #15)
  - `skills/tdd-assistant/SKILL.md` - TDD workflow guidance
  - `skills/tdd-assistant/tdd-workflow.md` - Step-by-step TDD process
  - `skills/tdd-assistant/language-examples.md` - 6 language examples (JS/TS, Python, C#, Go, Java, Ruby)
  - Complete zh-TW translations for all TDD files

### Changed
- **Core Standards**: Update cross-references in related standards
  - `spec-driven-development.md` - Add TDD integration reference
  - `testing-standards.md` - Add TDD cross-reference
  - `test-completeness-dimensions.md` - Add TDD cross-reference
- **Release Workflow**: Expand pre-release checklist with comprehensive file verification
  - Add Version Files Checklist with all version-related files
  - Rename to Documentation Verification Checklist with accuracy verification
  - Add Content Accuracy Verification section with grep commands
  - Use `locales/*` pattern for all locale files

## [3.2.2] - 2026-01-06

### Added
- **CLI**: Add `uds skills` command to list installed Claude Code skills
  - Shows installations from Plugin Marketplace, user-level, and project-level
  - Displays version, path, and skill count for each installation
  - Warns about deprecated manual installations
- **CLI**: Improve Skills update instructions based on installation location

### Deprecated
- **Skills**: Manual installation via `install.sh` / `install.ps1` is now deprecated
  - Recommended: Use Plugin Marketplace for automatic updates
  - Scripts will show deprecation warning and prompt for confirmation
  - Will be removed in a future major version

### Changed
- **CLI**: `uds update` now shows deprecation warning for manual Skills installations
  - Recommends migration to Plugin Marketplace
- **Skills**: Update README.md to mark manual installation as deprecated

### Fixed
- **CLI**: Update standards-registry version to 3.2.2

## [3.2.2-beta.2] - 2026-01-05

### Added
- **CLI**: Improve Skills update instructions based on installation location
  - Marketplace: Guide to update via Plugin Marketplace UI
  - User-level: `cd ~/.claude/skills/... && git pull`
  - Project-level: `cd .claude/skills/... && git pull`

### Fixed
- **CLI**: Update standards-registry version to 3.2.2
  - Enables `uds update` to detect new versions for existing projects

## [3.2.2-beta.1] - 2026-01-05

### Added
- **Skills**: Add Release Workflow Guide for comprehensive release process
  - New `skills/release-standards/release-workflow.md` with step-by-step release instructions
  - Covers beta, alpha, rc, and stable release workflows
  - Includes npm dist-tag strategy, troubleshooting, and AI assistant guidelines
  - Add Release Process section in CLAUDE.md for AI assistants
- **CLI**: Add conversation language setting to AI tool integrations
  - All AI tool integration files now include conversation language directive
  - Supports English, Traditional Chinese, and Bilingual modes
  - Generates CLAUDE.md for Claude Code users with language setting
- **CLI**: Add comprehensive tests for prompts and utils modules
  - Test coverage improved from 42.78% to 72.7%
  - Total tests increased from 94 to 210

### Fixed
- **CLI**: Only prompt Skills when Claude Code is the only selected AI tool
  - Fixes bug where selecting multiple AI tools with Skills could cause other tools to miss full standards
- **CI/CD**: Fix npm publish workflow to correctly tag beta/alpha/rc versions
  - Add automatic version detection in `.github/workflows/publish.yml`
  - Beta versions now publish with `@beta` tag instead of `@latest`
  - Users can now install beta versions with `npm install -g universal-dev-standards@beta`

### Changed
- **Core Standards**: Add industry reference standards to 5 core documents
  - `error-code-standards.md` v1.0.0 → v1.1.0: RFC 7807, RFC 9457, HTTP Status Codes
  - `logging-standards.md` v1.0.0 → v1.1.0: OWASP Logging, RFC 5424, OpenTelemetry, 12 Factor App
  - `code-review-checklist.md` v1.1.0 → v1.2.0: SWEBOK v4.0 Ch.10 (Software Quality)
  - `checkin-standards.md` v1.2.5 → v1.3.0: SWEBOK v4.0 Ch.6 (Configuration Management)
  - `spec-driven-development.md` v1.1.0 → v1.2.0: IEEE 830-1998, SWEBOK v4.0 Ch.1 (Requirements)
- **Testing Standards**: Add SWEBOK v4.0 reference and new sections
  - `testing-standards.md` v2.0.0 → v2.1.0: Testing Fundamentals, Test-Related Measures, Pairwise/Data Flow Testing
- **Documentation**: Update MAINTENANCE.md with npm dist-tag strategy
  - Add dist-tag table for different version patterns
  - Add manual tag correction commands

## [3.2.1-beta.1] - 2026-01-02

### Added
- **CLI**: Add Plugin Marketplace support to Skills installation flow
  - New "Plugin Marketplace (Recommended)" option in Skills installation prompt
  - CLI tracks marketplace-installed Skills in manifest without attempting local installation
  - `uds check` command now displays marketplace installation status

### Fixed
- **CLI**: Fix wildcard path handling in standards registry causing 404 errors
  - Replace `templates/requirement-*.md` wildcard with explicit file paths
  - Add explicit entries for requirement-checklist.md, requirement-template.md, requirement-document-template.md
- **CLI**: Fix process hanging after `uds init`, `uds configure`, and `uds update` commands
  - Add explicit `process.exit(0)` to prevent inquirer readline interface from blocking termination

## [3.2.0] - 2026-01-02

### Added
- **Claude Code Plugin Marketplace Support**: Enable distribution via Plugin Marketplace
  - Add `.claude-plugin/plugin.json` - Plugin manifest with metadata
  - Add `.claude-plugin/marketplace.json` - Marketplace configuration for plugin distribution
  - Add `.claude-plugin/README.md` - Plugin documentation and maintenance guide
  - Update `skills/README.md` with Method 1: Marketplace Installation (Recommended)

### Benefits
- Users can install all 14 skills with a single command: `/plugin install universal-dev-standards@universal-dev-standards`
- Automatic updates when new versions are released
- Better discoverability through Claude Code marketplace
- Maintains backward compatibility with script installation (Method 2 and 3)

### Changed
- Add conversation language requirement (Traditional Chinese) to `CLAUDE.md` for AI assistants

### Fixed
- Fix CLI version reading to use `package.json` instead of hardcoded value

## [3.1.0] - 2025-12-30

### Added
- **Simplified Chinese (zh-CN) Translation**: Complete localization for Simplified Chinese users
  - Add `locales/zh-CN/README.md` - Full README translation
  - Add `locales/zh-CN/CLAUDE.md` - Project guidelines translation
  - Add `locales/zh-CN/docs/WINDOWS-GUIDE.md` - Windows guide translation
- Add language switcher links across all README versions (EN, zh-TW, zh-CN)

- **Full Windows Support**: Complete cross-platform compatibility for Windows users
  - Add `.gitattributes` for consistent line endings across platforms
  - Add `scripts/check-translation-sync.ps1` - PowerShell version of translation checker
  - Add `skills/install.ps1` - PowerShell version of skills installer
  - Add `scripts/setup-husky.js` - Cross-platform Husky setup script
  - Add `docs/WINDOWS-GUIDE.md` - Comprehensive Windows development guide
- **5 New Claude Code Skills**: Expand skill library from 9 to 14 skills
  - `spec-driven-dev` - SDD workflow guidance (triggers: spec, proposal)
  - `test-coverage-assistant` - 7-dimension test completeness framework (triggers: test coverage, dimensions)
  - `changelog-guide` - Changelog writing standards (triggers: changelog, release notes)
  - `error-code-guide` - Error code design patterns (triggers: error code)
  - `logging-guide` - Structured logging standards (triggers: logging, log level)
- Add **Hybrid Standards** category to `STATIC-DYNAMIC-GUIDE.md` - Standards with both static and dynamic components
- Add **Dynamic vs Static Classification** section to `MAINTENANCE.md` - Guidelines for categorizing standards
- Add `checkin-standards` core rules to `CLAUDE.md` as static standard
- Add complete zh-TW translations for all 5 new skills (10 files total)

### Changed
- Update `cli/package.json` prepare script to use cross-platform `setup-husky.js`
- Update `README.md`, `cli/README.md`, `CLAUDE.md` with Windows installation instructions
- Update `STATIC-DYNAMIC-GUIDE.md` to v1.1.0 - Introduce Hybrid Standards concept, update to 14 skills
- Update `MAINTENANCE.md` - Add cross-reference to `STATIC-DYNAMIC-GUIDE.md`, expand Workflow 4 with classification checklist
- Update skills table in `MAINTENANCE.md` from 9 to 14 skills (35 skill files + 10 shared/README = 45 files)
- Sync zh-TW translations for `MAINTENANCE.md` and `STATIC-DYNAMIC-GUIDE.md`

## [3.0.0] - 2025-12-30

### Added
- **AI-Optimized Standards Architecture**: Add dual-format support with `.ai.yaml` files
- Add `ai/standards/` directory with 15 AI-optimized standard files
- Add `ai/options/` directory with language-specific and workflow options
- Add `MAINTENANCE.md` - Project maintenance guide with file structure overview
- Add `ai/MAINTENANCE.md` - AI standards maintenance workflow guide
- Add `STANDARDS-MAPPING.md` - Standards to skills mapping matrix
- Add 6 new AI-optimized standards:
  - `anti-hallucination.ai.yaml` - AI collaboration standards
  - `checkin-standards.ai.yaml` - Code check-in standards
  - `documentation-writing-standards.ai.yaml` - Documentation writing guide
  - `spec-driven-development.ai.yaml` - SDD workflow
  - `test-completeness-dimensions.ai.yaml` - 7-dimension test framework
  - `versioning.ai.yaml` - Semantic versioning standards
- Add complete zh-TW translations for all new standards and skills (78 files total)

### Changed
- Standardize version format in core standards to `**Version**: x.x.x`
- Add `source` field to all zh-TW translation YAML front matter for sync tracking
- Update translation sync script with improved validation

### Fixed
- Fix version format inconsistency in `core/error-code-standards.md` and `core/logging-standards.md`
- Fix source paths in zh-TW skills translations

## [2.3.0] - 2025-12-25

### Added
- **Multilingual Support**: Add `locales/` directory structure for internationalization
- Add Traditional Chinese (zh-TW) translations for all documentation (44 files)
  - `locales/zh-TW/core/` - 13 core standard translations
  - `locales/zh-TW/skills/` - 25 skill file translations
  - `locales/zh-TW/adoption/` - 5 adoption guide translations
  - `locales/zh-TW/README.md` - Complete Chinese README
- Add language switcher to all English documentation files
- Add `scripts/check-translation-sync.sh` - Translation synchronization checker
- Add Static vs Dynamic standards classification to Skills documentation
- Add `templates/CLAUDE.md.template` - Ready-to-use template for static standards
- Add `adoption/STATIC-DYNAMIC-GUIDE.md` - Detailed classification guide

### Changed
- Separate bilingual content into dedicated language files (~50% token reduction for AI tools)
- English versions now contain English-only content with language switcher
- Update `skills/README.md` - Add Static vs Dynamic section with trigger keywords

## [2.2.0] - 2025-12-24

### Added
- Add standard sections to all Skills documentation (23 files)
  - 8 SKILL.md files: Added Purpose, Related Standards, Version History, License sections
  - 15 supporting docs: Added bilingual titles, metadata, and standard sections

### Changed
- Align Skills documentation format with Core standards
- Add cross-references between Skills and Core documents

## [2.1.0] - 2025-12-24

### Added
- **Integrated Skills**: Merge `universal-dev-skills` into `skills/` directory
- Add `skills/` - All Claude Code Skills now included in main repo
- Add `skills/_shared/` - Shared templates for multi-AI tool support
- Add placeholder directories for future AI tools: `skills/cursor/`, `skills/windsurf/`, `skills/cline/`, `skills/copilot/`

### Changed
- CLI now installs skills from local `skills/` instead of fetching from remote repository
- Update `standards-registry.json` to reflect integrated skills architecture

### Migration Guide
- If you previously used `universal-dev-skills` separately, you can now use the skills included in this repo
- Run `cd skills && ./install.sh` to reinstall skills from the integrated location

## [2.0.0] - 2025-12-24

### Changed

**BREAKING CHANGE**: Project renamed from `universal-doc-standards` to `universal-dev-standards`

This reflects the project's expanded scope covering all development standards, not just documentation.

#### Migration Guide

- Re-clone from the new repository: `git clone https://github.com/AsiaOstrich/universal-dev-standards.git`
- Re-run `npm link` in the CLI directory if using global installation
- Use `npx universal-dev-standards` instead of `npx universal-doc-standards`
- The `uds` command remains unchanged

### Added
- Add `extensions/languages/php-style.md` - PHP 8.1+ coding style guide based on PSR-12
- Add `extensions/frameworks/fat-free-patterns.md` - Fat-Free Framework v3.8+ development patterns

## [1.3.1] - 2025-12-19

### Added
- Add Mock Limitations section to `testing-standards.md` - Guidelines for when mocks require integration tests
- Add Test Data Management patterns to `testing-standards.md` - Distinct identifiers and composite key guidelines
- Add "When Integration Tests Are Required" table to `testing-standards.md` - 6 scenarios requiring integration tests

## [1.3.0] - 2025-12-16

### Added
- Add `changelog-standards.md` - Comprehensive changelog writing guide
- Add decision tree and selection matrix to `git-workflow.md` for workflow strategy selection
- Add language selection guide to `commit-message-guide.md` for choosing commit message language

### Changed
- Update `versioning.md` - Add cross-reference to changelog-standards.md
- Update `git-workflow.md` - Add CHANGELOG update guidance in release preparation
- Update `zh-tw.md` - Add terminology for Changelog, Release Notes, Breaking Change, Deprecate, Semantic Versioning
- Update `changelog-standards.md` - Align exclusion rules with versioning.md, add cross-reference
- Update `checkin-standards.md` - Clarify CHANGELOG updates apply to user-facing changes only
- Update `code-review-checklist.md` - Align CHANGELOG section with changelog-standards.md

### Fixed
- Fix inconsistent header format in `commit-message-guide.md` and `documentation-writing-standards.md`
- Standardize cross-references to use markdown link format instead of backticks

## [1.2.0] - 2025-12-11

### Added
- Add `project-structure.md` - Project directory conventions
- Add Physical DFD layer to `documentation-structure.md`

### Changed
- Update `documentation-structure.md` - Clarify flows/diagrams separation, improve file naming conventions
- Update `checkin-standards.md` - Add directory hygiene guidelines
- Improve universality by replacing project-specific examples with generic placeholders

## [1.1.0] - 2025-12-05

### Added
- Add `testing-standards.md` - Comprehensive testing pyramid (UT/IT/ST/E2E)
- Add `documentation-writing-standards.md` - Documentation content requirements

### Changed
- Update `anti-hallucination.md` - Enhance source attribution guidelines
- Update `zh-tw.md` - Sync with commit-message-guide.md v1.2.0

## [1.0.0] - 2025-11-12

### Added
- Initial release with core standards
- Core standards: `anti-hallucination.md`, `checkin-standards.md`, `commit-message-guide.md`, `git-workflow.md`, `code-review-checklist.md`, `versioning.md`, `documentation-structure.md`
- Extensions: `csharp-style.md`, `zh-tw.md`
- Templates: Requirement document templates
- Integrations: OpenSpec framework

[Unreleased]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v6.0.0...HEAD
[6.0.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.17.0...v6.0.0
[5.7.2]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.7.1...v5.7.2
[5.7.1]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.7.0...v5.7.1
[5.7.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v5.6.0...v5.7.0
[4.3.0-alpha.1]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v4.2.0...v4.3.0-alpha.1
[4.2.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v4.1.0...v4.2.0
[4.1.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v4.0.0...v4.1.0
[4.0.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v3.5.0...v4.0.0
[3.5.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v3.4.0...v3.5.0
[3.4.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v3.3.0...v3.4.0
[3.0.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v2.3.0...v3.0.0
[2.3.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v1.3.1...v2.0.0
[1.3.1]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/AsiaOstrich/universal-dev-standards/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/AsiaOstrich/universal-dev-standards/releases/tag/v1.0.0
