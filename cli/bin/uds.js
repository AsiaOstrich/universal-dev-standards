#!/usr/bin/env node

import { createRequire } from 'node:module';
import { program } from 'commander';
import { listCommand } from '../src/commands/list.js';
import { initCommand } from '../src/commands/init.js';
import { checkCommand } from '../src/commands/check.js';
import { lintCommand } from '../src/commands/lint.js';
import { simulateCommand } from '../src/commands/simulate.js';
import { fixCommand } from '../src/commands/fix.js';
import { updateCommand } from '../src/commands/update.js';
import { configureCommand } from '../src/commands/configure.js';
import { configCommand } from '../src/commands/config.js';
import { hitlCommand } from '../src/commands/hitl.js';
import { skillsCommand } from '../src/commands/skills.js';
import { skillRewriteCommand } from '../src/commands/skill-rewrite.js';
import { calibrateCommand } from '../src/commands/calibrate.js';
import { agentListCommand, agentInstallCommand, agentInfoCommand } from '../src/commands/agent.js';
import { aiContextInitCommand, aiContextValidateCommand, aiContextGraphCommand } from '../src/commands/ai-context.js';
import { auditCommand } from '../src/commands/audit.js';
import { depsCommand } from '../src/commands/deps.js';
import { uninstallCommand } from '../src/commands/uninstall.js';
import { specCreateCommand, specListCommand, specShowCommand, specConfirmCommand, specArchiveCommand, specDeleteCommand, specSearchCommand } from '../src/commands/spec.js';
import { quickstartCommand } from '../src/commands/quickstart.js';
import { specSplitCommand } from '../src/commands/spec-split.js';
import { releaseCommand } from '../src/commands/release.js';
import { compileStandards } from '../src/commands/compile.js';
import { generateReport, generateSkillUsageReport, formatSkillUsage } from '../src/commands/report.js';
import { mcpCommand } from '../src/commands/mcp.js';
import { runIntentCommand } from '../src/commands/run-intent.js';
import { securityCheckFindingsCommand } from '../src/commands/security-findings.js';
import { openWorkNextActionCommand, openWorkRevisionCommand, openWorkSeparationCommand, openWorkWaitingCommand, openWorkObservationsCommand, openWorkTriageCommand, openWorkSelfTestCommand } from '../src/commands/open-work.js';
import { setLanguage, setLanguageExplicit, t } from '../src/i18n/messages.js';
import { resolveLanguage } from '../src/i18n/resolve-language.js';
import { maybeCheckForUpdates, formatUpdateNotice, shouldCheckUpdateForCommand } from '../src/utils/update-checker.js';
import { readManifest, isInitialized } from '../src/utils/copier.js';
import { isCommitRun } from '../src/utils/commit-output.js';
import { isPersonalInstall, trackPersonalInstall, PERSONAL_COMMANDS } from '../src/utils/personal-install.js';
import { guardConsole } from '../src/utils/safe-console.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

// Names read from the project are printed below; none of them may drive the terminal (CWE-150)
guardConsole();

// Non-UTF-8 Windows consoles (e.g. CP950/Big5 on zh-TW systems) render UTF-8
// output as mojibake — switch the active code page before any output (#125)
if (process.platform === 'win32') {
  try {
    const { execSync } = await import('node:child_process');
    execSync('chcp 65001', { stdio: 'ignore' });
  } catch {
    // Best effort — cosmetic only, never block the CLI
  }
}

/**
 * Perform update check and print notice if a newer version is available.
 * Resolves silently on error so it never breaks CLI flow.
 */
async function printUpdateNoticeIfAvailable() {
  try {
    const result = await maybeCheckForUpdates(pkg.version);
    if (result?.shouldNotify) {
      console.log(formatUpdateNotice(result, t()));
    }
  } catch {
    // Silent failure — update check should never break CLI
  }
}

program
  .name('uds')
  .description('CLI tool for adopting Universal Development Standards')
  .version(pkg.version)
  .configureOutput({
    outputVersion: (str) => {
      process.stdout.write(str);
      // Intercept version output to append update notice before exit
      printUpdateNoticeIfAvailable().finally(() => process.exit(0));
    }
  })
  .option('--ui-lang <lang>', 'UI language (en, zh-tw, auto) [default: auto]')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    const uiLang = opts.uiLang || 'auto';
    if (uiLang !== 'auto') {
      // Explicit --ui-lang flag: highest priority, mark as explicitly set
      setLanguageExplicit(uiLang);
      return;
    }

    // Auto-detect priority chain (one function, shared with `uds init -y`; see src/i18n/resolve-language.js):
    // 1. Project manifest options.display_language
    // 2. ~/.udsrc ui.language
    // 3. OS env UDS_LOCALE / LANG / LC_ALL
    // 4. Default 'en'
    const projectPath = process.cwd();
    const manifest = isInitialized(projectPath) ? readManifest(projectPath) : null;
    setLanguage(resolveLanguage({ project: manifest?.options?.display_language })); // wire:ui-language-uses-shared-chain
  })
  .hook('preAction', (_program, actionCommand) => {
    const projectPath = process.cwd();
    if (PERSONAL_COMMANDS.includes(actionCommand.name()) && isPersonalInstall(projectPath)) trackPersonalInstall(projectPath); // wire:personal-follows-later-commands
  })
  .hook('postAction', async (thisCommand, actionCommand) => {
    const cmd = thisCommand.name();
    if (!shouldCheckUpdateForCommand(cmd)) return;
    // XSPEC-454 R3: --offline promises no network. This hook runs after every command and
    // asks the npm registry for the latest version; it ignored the flag, so `check --offline`
    // and `audit --offline` still made that request (whenever the terminal was interactive).
    if (actionCommand?.opts?.().offline) return;
    // `check --commit-msg` is what the git commit-msg hook runs on every commit: no network, no notice in its output.
    if (actionCommand?.opts?.().commitMsg) return;
    // Nor when git runs `check --ci` for a commit: the warnings about the commit are the last thing it prints.
    if (actionCommand?.name() === 'check' && isCommitRun(actionCommand.opts())) return;
    await printUpdateNoticeIfAvailable();
  });

program
  .command('list')
  .description('List available standards')
  .option('-c, --category <category>', 'Filter by category (skill, reference, extension, integration, template)')
  .action(listCommand);

program
  .command('init')
  .description('Initialize standards in current project')
  .option('-m, --mode <mode>', 'Installation mode (skills, full)')
  .option('-f, --format <format>', 'Standards format (ai, human, both)')
  .option('--workflow <workflow>', 'Git workflow (github-flow, gitflow, trunk-based)')
  .option('--merge-strategy <strategy>', 'Merge strategy (squash, merge-commit, rebase-ff)')
  .option('--output-lang <lang>', 'Output language (english, traditional-chinese, bilingual)')
  .option('--test-levels <levels>', 'Test levels, comma-separated (unit-testing,integration-testing,...)')
  .option('--lang <language>', 'Language extension (csharp, php)')
  .option('--framework <framework>', 'Framework extension (fat-free)')
  .option('--locale <locale>', 'Locale extension (zh-tw)')
  .option('--skills-location <location>', 'Skills location (project, user, marketplace, none) [default: project]')
  .option('--capability-tier <tier>', 'Capability layer the installed skills are composed for: fast, standard or capable. Without it: .uds/install.yaml capability_tier, a calibration label in .uds/model-calibration.yaml, then a question (interactive) or standard')
  // No double quotes in this description: generate-usage-docs.mjs parses the
  // option table out of this file and truncates at the first one, which turned
  // the retirement note into a dangling semicolon in three locales.
  .option('--content-mode <mode>', 'Content mode for integration files (minimal, index) [default: index]; full is retired and resolves to index')
  .option('--agents-md', 'Generate AGENTS.md universal summary')
  .option('--no-agents-md', 'Do not create or change the root AGENTS.md, now or in later updates (Codex and OpenCode read that file, so they get no UDS instructions)')
  .option('--with-hooks', 'Install enforcement hooks declared by the installed standards')
  .option('--no-git-hooks', 'Do not install any git hook: neither the commit-msg hook (refuses a malformed commit message for every AI tool) nor the pre-commit check, and leave core.hooksPath and package.json alone. Both are installed by default. The choice is recorded, so later updates do not install them')
  .option('--content-layout <layout>', 'Content layout (flat, layered) [default: flat]')
  .option('--claude-target <target>', 'Claude Code integration target: project (default, writes CLAUDE.md) or local (writes CLAUDE.local.md — not committed to git; gitignore it yourself)')
  .option('--personal', 'Use UDS in a team repository for yourself only: hide every file UDS creates through .git/info/exclude, write CLAUDE.local.md instead of CLAUDE.md, install no git hook, and leave files the team has committed alone. Recorded, so later updates do the same')
  .option('--no-layer <number>', 'Do not set up this layer of checks (1-5, repeatable). Without it a Node project gets ESLint with a small eslint.config.mjs, a Python project that has Ruff gets ruff.toml, and uds check warns about new problems; a project that has its own tool keeps it', (value, previous) => [...previous, value], [])
  .option('-y, --yes', 'Use defaults, skip interactive prompts')
  .option('-E, --experimental', 'Enable experimental features (methodology)')
  .option('--force', 'Bypass UDS source-repo self-adoption guard (DEC-044 / XSPEC-071)')
  .action(initCommand);

program
  .command('config [action] [key] [value]')
  .description('Manage UDS configuration and project settings')
  .option('-g, --global', 'Use global configuration')
  .option('--vibe-mode', 'Initialize vibe coding mode (use with init action)')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('-t, --type <type>', 'Option type to configure (format, workflow, merge_strategy, output_language, test_levels, skills, commands, all)')
  .option('--ai-tool <tool>', 'Specific AI tool to configure (claude-code, opencode, copilot, etc.)')
  .option('--skills-location <location>', 'Skills installation location (project, user)')
  .option('-E, --experimental', 'Enable experimental features (methodology)')
  .option('--allow-downgrade', 'Let this uds write over a project a NEWER UDS installed (without it, project changes refuse and exit 1)')
  .action(configCommand);

program
  .command('hitl')
  .description('Human-in-the-Loop controls')
  .command('check')
  .description('Check if an operation is allowed')
  .option('--op <operation>', 'Operation description')
  .action(hitlCommand);

program
  .command('configure')
  .description('Alias for "uds config" — Modify project settings')
  .option('-t, --type <type>', 'Option type to configure (format, workflow, merge_strategy, output_language, test_levels, skills, commands, all)')
  .option('--ai-tool <tool>', 'Specific AI tool to configure (claude-code, opencode, copilot, etc.)')
  .option('--skills-location <location>', 'Skills installation location (project, user)')
  .option('-y, --yes', 'Apply changes immediately without prompting')
  .option('-E, --experimental', 'Enable experimental features (methodology)')
  .option('--allow-downgrade', 'Let this uds write over a project a NEWER UDS installed (without it, project changes refuse and exit 1)')
  .action(configureCommand);

program
  .command('check')
  .description('Check file integrity and adoption status (quick validation). For deep health diagnosis, use "uds audit"')
  .option('-s, --standard <id>', 'Validate against a specific standard physical spec')
  .option('--json', 'Output result in JSON format')
  .option('--summary', 'Show compact status summary (for use by other commands)')
  .option('--diff', 'Show diff for modified files')
  .option('--restore', 'Restore all modified and missing files')
  .option('--restore-missing', 'Restore only missing files')
  .option('--no-interactive', 'Disable interactive mode')
  .option('--ci', 'CI mode: disable interactive prompts and set exit code on issues')
  .option('--migrate', 'Migrate legacy manifest to hash-based tracking')
  .option('--offline', 'Skip npm registry check for CLI updates')
  .option('--force', 'Bypass UDS source-repo self-adoption guard (DEC-044 / XSPEC-071)')
  .option('--allow-downgrade', 'With --restore, --restore-missing or --migrate: let this uds write over a project a NEWER UDS installed (without it they refuse and exit 1)')
  .option('--i18n', 'Run i18n lint rules (XSPEC-239) across canonical + locale variants')
  .option('--layers', 'Take stock of the seven layers of checks: which tools the project has, and whether the pre-commit hook or CI runs them. Reads files only, starts none of the project\'s tools, and always exits 0. With --json it prints JSON')
  .option('--commit-msg <file>', 'Judge the commit message in <file> against the commit-message standard (the entry the git commit-msg hook runs); exit 1 when it is malformed')
  .option('--now <date>', 'Treat this date (YYYY-MM-DD) as today when judging how old the skill verification stamps in .uds/skill-verification-stamps.json are (a stamp older than 90 days is reported); for tests and CI that must not depend on the day they run. A value that is not a real YYYY-MM-DD day is refused (exit 1)')
  .action(checkCommand);

program
  .command('lint')
  .description('Check spec dependency validity and size against installed specs (specs/*.md)')
  .option('--json', 'Output result in JSON format')
  .action(lintCommand);

program
  .command('simulate')
  .description('Simulate a standard check with input (Predictive Validation). Exit 0 = passes, 1 = does not comply, 2 = no verdict (cannot simulate; not a pass). Only commit-message defines a simulator today')
  .option('-s, --standard <id>', 'Standard to simulate against')
  .option('-i, --input <string>', 'Input string to test')
  .option('--json', 'Output result in JSON format')
  .action(simulateCommand);

program
  .command('fix')
  .description('Auto-fix standard violations (Self-Healing)')
  .option('-s, --standard <id>', 'Standard to fix')
  .option('--json', 'Output result in JSON format')
  .action(fixCommand);

program
  .command('update')
  .description('Update standards to latest version')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('--sync-refs', 'Sync integration file references with manifest standards')
  .option('--integrations-only', 'Only regenerate integration files (CLAUDE.md, etc.)')
  .option('--standards-only', 'Only update standards, skip integration files')
  .option('--offline', 'Skip npm registry check for CLI updates')
  .option('--beta', 'Check for beta version updates')
  .option('--skills', 'Install/update Skills for configured AI tools')
  .option('--commands', 'Install/update slash commands for configured AI tools')
  .option('--debug', 'Show debug output for Skills/Commands detection')
  .option('--plan', 'Show reconciliation plan without executing (like terraform plan); combines with --skills/--commands to plan just that scope, still writing nothing')
  .option('--apply', 'Apply exactly the plan --plan prints (plain `uds update` does not); with --skills/--commands it does the reconciliation AND that scope, not only the scope. Also replaces hook scripts in scripts/hooks/ that are unmodified copies of an older UDS (copied to .uds-backups/ first; edited ones are kept), as plain `uds update` does')
  .option('--force', 'Force update all files, ignoring hash comparison')
  .option('--allow-downgrade', 'Let this uds write over a project that a NEWER UDS installed (without it, every writing form refuses and exits 1; --plan still runs and warns). The recorded versions then move back to this uds')
  .option('--prune', 'Delete .standards/ files UDS wrote but no longer ships (listed without this flag; never touches files UDS did not write)')
  .option('--rollback', 'Rollback to the most recent backup (with the series of updates that follow from it)')
  .option('--from <backup>', 'With --rollback: restore this one backup instead of the most recent series (the id --rollback prints, or its folder name); use it for a backup an older UDS made')
  .option('--add-standard <id>', 'With --plan or --apply: also install this standard UDS ships and the project lacks, and record it in the manifest (repeatable; `uds update --plan` lists what is available)', (value, previous) => [...previous, value], [])
  .option('--add-skill <name>', 'Add one skill to every AI tool folder this project has, and record it so updates keep it (repeatable). Takes the skill name (open-work) or its folder name (open-work-assistant). Optional skills such as open-work are installed only this way; combine with --apply/--skills to run that too, with --plan to preview', (value, previous) => [...previous, value], [])
  .option('--remove-skill <name>', 'Remove one skill from every AI tool folder this project has, and record it so no update installs it again (repeatable; any skill, not only optional ones). Undo with --add-skill. Combine with --apply/--skills to run that too, with --plan to preview', (value, previous) => [...previous, value], [])
  .option('--claude-target <target>', 'Switch an existing install to a different Claude Code integration target: project (CLAUDE.md) or local (CLAUDE.local.md) — moves the UDS block, keeps your content, no reinstall')
  .option('--capability-tier <tier>', 'With --plan or --apply: move the installed skills to this capability layer (fast, standard, capable); the plan lists which skills are rewritten. Without it: .uds/install.yaml capability_tier, then a calibration label in .uds/model-calibration.yaml, else the layer the project recorded')
  .option('--locale <locale>', 'Override locale for skills install (zh-tw, zh-cn, en). Without it: .uds/install.yaml, UDS_LOCALE env, the language the project recorded, then ~/.udsrc ui.language (update never switches a project that recorded a language, and does not read LANG)')
  .option('--with-hooks', 'Install the enforcement hooks that are missing from this already-initialized project (only the hooks of standards this project has installed; re-detects tools; hooks already there and your own hooks are not touched or removed; a hook script that is an unmodified copy from an older UDS is replaced, an edited one is kept; with --plan, writes nothing; --force also overwrites edited hook scripts; every script it rewrites is copied to .uds-backups/ first, and `uds update --rollback` puts it back)')
  .option('--ai-tool <tools>', 'With --with-hooks: comma-separated tools to install hooks for (claude-code, codex, gemini-cli, antigravity) instead of detecting them')
  .option('--git-hooks', 'Turn the git hooks back on for this project (clears the --no-git-hooks choice): installs the commit-msg hook, and the pre-commit check if --no-git-hooks had turned it off')
  .option('--no-git-hooks', 'Turn every git hook UDS installed off for this project: removes the commit-msg hook (if untouched) and the pre-commit check (your own lines in that file stay), unsets core.hooksPath when .husky is left empty, and records the choice so later updates do not install them again')
  .option('--layers', 'Set up the layers of checks uds init sets up in a new project: today static analysis with ESLint (Node) or Ruff (Python). With --plan it only says what it would do')
  .option('--dismiss-hint <code>', 'Stop `uds update` and `uds check` from asking you to turn on one opt-in feature this project has not turned on (the code is the one the line names); recorded in .standards/manifest.json, cleared when the feature is turned on; with --plan, writes nothing. For commit-msg-hook, `uds check` still says in one line that commit messages are not checked')
  .action(updateCommand);

program
  .command('skills')
  .description('List installed Claude Code skills')
  .action(skillsCommand);

// XSPEC-500 R2: the calibration result rows become the model's capability-layer label. Calls no model.
program
  .command('calibrate')
  .description('Turn the result rows of the calibration questions (eval:ablation --calibration --results) into .uds/model-calibration.yaml, the label uds init and uds update read to choose the capability layer. The layer comes from the score alone, never from the model name. Exit 0 labelled, 1 refused (a run could not be decided), 2 cannot decide (bad input). It calls no model')
  .option('--results <file>', 'Required. Result rows, one JSON object per line, as eval:ablation --results writes them')
  .option('--model <name>', 'Which model the label is for; may be left out when the rows hold exactly one')
  .option('--date <date>', 'Date of the measurement (YYYY-MM-DD); default today')
  .option('--user', 'Write to ~/.uds instead of the .uds folder of this project')
  .option('--dry-run', 'Score and say the layer; write nothing')
  .option('--fast-below <n>', 'A score below this is fast (default 0.95; an initial judgment, not calibrated)')
  .option('--capable-at <n>', 'A score at or above this is capable (default 0.99; an initial judgment, not calibrated)')
  .action(calibrateCommand); // wire:cli-calibrate

// XSPEC-500 R4, R5: adopt a rewritten skill as the local overlay, or refuse it. Calls no model: the scores are a file.
program
  .command('skill-rewrite <skill>')
  .description('Adopt a rewritten skill as your local overlay (.uds/skill-overlays/<skill>.md, which uds update never replaces), only when the calibration scores show it beat the original: it is rejected when the rewrite scores lower than the original (or the same), or when a section has no measurement record. Exit 0 adopted, 1 rejected, 2 cannot judge (bad input). It calls no model: the scores come from --measurements')
  .option('--candidate <file>', 'Required. The rewritten passages: Markdown whose "## " sections are the passages added for your model')
  .option('--measurements <file>', 'Required. Calibration scores as JSON or YAML: tier, model, measured_at, original, rewritten, and sections: { "<heading>": { before, after } } (see docs/SKILL-CAPABILITY-LAYERS.md)')
  .option('--user', 'Write to ~/.uds (skills installed at the user level) instead of the .uds folder of this project')
  .option('--replace', 'Replace the overlay that is already there (a .bak copy is kept); without it an existing overlay is never touched')
  .option('--dry-run', 'Judge and say what would be written; write nothing')
  .option('--min-gain <n>', 'A gain has to be larger than this (0 to under 1, default 0) for the whole rewrite and for each section')
  .action(skillRewriteCommand); // wire:cli-skill-rewrite

program
  .command('audit')
  .description('Deep health diagnosis with pattern detection and feedback (strategic). For quick file check, use "uds check"')
  .option('--health', 'Health check only')
  .option('--patterns', 'Pattern detection only')
  .option('--friction', 'Friction detection only')
  .option('--report', 'Interactive feedback submission')
  .option('--yes', 'Submit all findings without interactive selection (CI / non-TTY)')
  .option('--dry-run', 'Preview report without submitting')
  .option('--gh', 'Force gh CLI for submission')
  .option('--format <format>', 'Output format (json)')
  .option('--quiet', 'Summary only')
  // XSPEC-454 R3: `check` and `update` already take --offline; `audit` rejected it with "unknown option".
  .option('--offline', 'No network access at all: no CLI version check, and --report does not submit')
  .option('--score', 'Run multi-dimensional health score analysis')
  .option('--self', 'Self mode: analyze UDS repo itself (use with --score)')
  .option('--save', 'Save score snapshot for trend tracking (use with --score)')
  .option('--trend', 'Show historical score trend (use with --score)')
  .option('--ci', 'CI mode: output score only, exit 1 if below threshold (use with --score)')
  .option('--threshold <n>', 'Score threshold for CI mode (default: 75)', '75')
  // XSPEC-383 R8 — static effect boundary gate. Exits 0 clean / 1 findings /
  // 2 cannot measure. Attached to `audit` rather than a new top-level command
  // because `audit` already means "walk the code looking for a shape", and a new
  // command is surface every adopter has to learn.
  .option('--effects', 'Static effect boundary gate: do the implementations of each declared effect interface reach anything outside this process')
  .option('--effects-config <path>', 'Path to the effect-family config (default: .uds/effect-boundary.json)')
  .action(auditCommand);

program
  .command('deps')
  .description('Compare the versions you test against the versions your declared ranges resolve to')
  .option('--path <dir>', 'Directory containing package.json (default: cwd)')
  .option('--json', 'Output raw JSON')
  .option('--concurrency <n>', 'Parallel registry lookups (default: 8)')
  .option('--if-present', 'Exit 0 and say that nothing was checked when there is no package.json or no runtime dependency (default: exit 1)')
  .action(depsCommand);

program
  .command('uninstall')
  .description('Remove UDS standards, integrations, skills, and hooks')
  .option('--all', 'Remove everything including user-level installations')
  .option('--standards-only', 'Remove only .standards/ directory')
  .option('--skills-only', 'Remove only skills and commands')
  .option('--integrations-only', 'Remove only UDS blocks from integration files')
  .option('--dry-run', 'Preview mode, no files modified')
  .option('-y, --yes', 'Skip confirmation prompts')
  .action(uninstallCommand);

program
  .command('compile')
  .description('Compile enforcement standards into hook configurations')
  .option('--target <target>', 'Target platform (claude-code)', 'claude-code')
  .option('--dry-run', 'Preview output without writing files')
  .action((options) => {
    const result = compileStandards(process.cwd(), {
      target: options.target,
      dryRun: options.dryRun,
    });
    if (!result.success) {
      console.error(result.error);
      process.exit(1);
    }
    // What was left out goes to stderr in a dry run, so stdout stays the JSON it has always been.
    const note = result.dryRun ? console.error : console.log;
    if (result.dryRun) {
      console.log(JSON.stringify(result.config, null, 2));
    } else {
      console.log(`Compiled ${result.compiledCount} enforcement standard(s) for ${options.target}`);
    }
    for (const s of result.skipped || []) note(`  Skipped ${s.id}: ${s.why}`);
    if ((result.skipped || []).length > 0) {
      note('  Install the hook scripts with \'uds update --with-hooks\' (or \'uds init --with-hooks\'), then compile again.');
    }
  });

program
  .command('report')
  .description('Analyze hook telemetry and show adoption report, plus how often the model called each installed skill')
  .option('--since <date>', 'Count skill calls recorded on or after this day (YYYY-MM-DD, UTC); default: every recorded call')
  .action((options) => {
    if (options.since !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(options.since)) {
      console.error(`error: --since expects YYYY-MM-DD, got "${options.since}"`);
      process.exitCode = 1;
      return;
    }
    const report = generateReport(process.cwd());
    if (report.noData) {
      console.log('No telemetry data available. Run hooks to generate data.');
    } else {
      console.log('\nUDS Hook Telemetry Report');
      console.log('═'.repeat(50));
      console.log(`Total executions: ${report.totalExecutions}\n`);
      console.log('Standard'.padEnd(25) + 'Executions  Pass Rate  Avg Duration');
      console.log('─'.repeat(50));
      for (const s of report.standards) {
        console.log(
          s.id.padEnd(25) +
          String(s.executions).padEnd(12) +
          `${s.passRate.toFixed(1)}%`.padEnd(11) +
          `${s.avgDuration}ms`
        );
      }
    }
    // The skills section prints whether or not hook telemetry exists: they are separate logs.
    for (const line of formatSkillUsage(generateSkillUsageReport(process.cwd(), { since: options.since }))) { // wire:report-prints-skill-usage
      console.log(line);
    }
  });

// Release command with subcommands (Manual Deployment Mode)
program
  .command('release [subcommand] [args]')
  .description('Manage release process (promote, deploy, manifest, verify)')
  .option('--result <result>', 'Test result for deploy command (passed/failed)')
  .option('--checksum <hash>', 'Package checksum for manifest command')
  .option('--artifact <path>', 'Artefact file to verify against the manifest checksum (verify command)')
  .action(releaseCommand);

// Spec command with subcommands (Vibe Coding)
const specCommand = program
  .command('spec')
  .description('Manage lightweight micro-specs for vibe coding. For full spec lifecycle with review, use "/sdd"');

specCommand
  .command('create <intent>')
  .alias('new')
  .description('Create a micro-spec from natural language intent')
  .option('-s, --scope <scope>', 'Scope (frontend, backend, fullstack)')
  .option('-o, --output <path>', 'Output directory (default: specs/)')
  .option('-y, --yes', 'Auto-confirm without prompting')
  .action(specCreateCommand);

specCommand
  .command('list')
  .alias('ls')
  .description('List all micro-specs')
  .option('--status <status>', 'Filter by status (draft, confirmed, archived)')
  .option('-o, --output <path>', 'Specs directory (default: specs/)')
  .action(specListCommand);

specCommand
  .command('show <id>')
  .description('Show a specific micro-spec')
  .option('-o, --output <path>', 'Specs directory (default: specs/)')
  .action(specShowCommand);

specCommand
  .command('confirm <id>')
  .description('Confirm a micro-spec for implementation')
  .option('-o, --output <path>', 'Specs directory (default: specs/)')
  .action(specConfirmCommand);

specCommand
  .command('archive <id>')
  .description('Archive a completed micro-spec')
  .option('-o, --output <path>', 'Specs directory (default: specs/)')
  .action(specArchiveCommand);

specCommand
  .command('delete <id>')
  .alias('rm')
  .description('Delete a micro-spec')
  .option('-y, --yes', 'Skip confirmation')
  .option('-o, --output <path>', 'Specs directory (default: specs/)')
  .action(specDeleteCommand);

specCommand
  .command('search <query>')
  .description('Search specs by title or content')
  .option('--archived', 'Search only archived specs')
  .option('-o, --output <dir>', 'Specs directory')
  .action(specSearchCommand);

specCommand
  .command('split <id>')
  .description('Split a large spec into two with mutual depends_on references')
  .option('-o, --output <dir>', 'Specs directory')
  .action(specSplitCommand);

// Quickstart command
program
  .command('quickstart')
  .description('Interactive workflow guide — find the right commands quickly')
  .action(quickstartCommand);

// Agent command with subcommands
const agentCommand = program
  .command('agent')
  .description('Manage UDS agents for AI tools');

agentCommand
  .command('list')
  .description('List available and installed agents')
  .option('--installed', 'Show installation status for all AI tools')
  .action(agentListCommand);

agentCommand
  .command('install [agent-name]')
  .description('Install agents (specify name or "all" for all agents)')
  .option('-t, --tool <tool>', 'Target AI tool (default: claude-code)')
  .option('-g, --global', 'Install to user level instead of project level')
  .option('-y, --yes', 'Skip confirmation prompts')
  .action(agentInstallCommand);

agentCommand
  .command('info <agent-name>')
  .description('Show detailed information about an agent')
  .action(agentInfoCommand);

// AI Context command with subcommands
const aiContextCommand = program
  .command('ai-context')
  .description('Manage .ai-context.yaml configuration for AI-friendly architecture');

aiContextCommand
  .command('init')
  .description('Generate .ai-context.yaml configuration file')
  .option('-f, --force', 'Overwrite existing configuration')
  .option('-y, --yes', 'Use defaults, skip interactive prompts')
  .action(aiContextInitCommand);

aiContextCommand
  .command('validate')
  .description('Validate .ai-context.yaml configuration')
  .option('-v, --verbose', 'Show full configuration')
  .action(aiContextValidateCommand);

aiContextCommand
  .command('graph')
  .description('Show module dependency graph')
  .option('-m, --mermaid', 'Output Mermaid diagram format')
  .action(aiContextGraphCommand);

// MCP command for AI tool integration
mcpCommand(program);

// Open-work-tracking reference checks (OWT-017 … OWT-028). A group of its own, not
// a flag on `check`: `check` validates the installed standards and has its own
// --ci/--json meaning, while these are five checks with different arguments and
// an exit-code contract in which 2 ("cannot decide") is not a pass.
// commander keeps the last value of a repeated option; these options repeat and every value counts
const collectOption = (value, previous) => previous.concat([value]);
const openWorkCommand = program
  .command('open-work')
  .description('Reference checks for open-work-tracking (OWT-017 to OWT-028) and the triage summary. Exit 0 no violation, 1 violation, 2 cannot decide (not a pass)');

openWorkCommand
  .command('next-action [files...]')
  .description('OWT-019: every "next action" field names a file path, test name, command or requirement identifier; a row that is asked-awaiting and complete under OWT-022 is waiting-on-reply and is listed apart')
  .option('--root <dir>', 'Directory relative paths are resolved against (default: cwd)')
  .option('--id-pattern <regex>', 'Your own requirement-identifier pattern (the default is an uncalibrated initial judgment)')
  .option('--now <date>', 'Treat this day (YYYY-MM-DD) as today, so the age of a waiting-on-reply row does not drift with the date')
  .option('--stale-after <days>', 'A waiting-on-reply row asked more than this many days ago is marked STALE (default 7, an uncalibrated initial judgment)')
  .option('--next-action-word <word>', 'A word that means "next action" in your carriers, as plain text; repeatable (also open_work.next_action_words in uds.project.yaml)', collectOption, [])
  .option('--command-word <word>', 'A program name to read as a command, for example kubectl; repeatable (also open_work.command_words in uds.project.yaml)', collectOption, [])
  .option('--asked-at-word <word>', 'A word that heads your "when was it asked" column, as plain text; repeatable (also open_work.asked_at_words in uds.project.yaml)', collectOption, [])
  .option('--waiting-for-word <word>', 'A word that heads your "what is it waiting for" column, as plain text; repeatable (also open_work.waiting_for_words in uds.project.yaml)', collectOption, [])
  .action(openWorkNextActionCommand);

openWorkCommand
  .command('revision')
  .description('OWT-018: a change to acceptance/goal/constraint sections needs a new, complete revision record')
  .option('--file <path>', 'Carrier file (with --base)')
  .option('--base <rev>', 'Git revision to compare --file against')
  .option('--before <file>', 'Earlier version of the carrier (with --after)')
  .option('--after <file>', 'Later version of the carrier (with --before)')
  .action(openWorkRevisionCommand);

openWorkCommand
  .command('separation [files...]')
  .description('OWT-017: no single carrier holds both an intent section and a progress/next-action section')
  .option('--next-action-word <word>', 'A word that means "next action" in your carriers, as plain text; repeatable (also open_work.next_action_words in uds.project.yaml)', collectOption, [])
  .action(openWorkSeparationCommand);

openWorkCommand
  .command('waiting [files...]')
  .description('OWT-020/021/022: a waiting item says whether it was asked; not-yet-asked names its draft; asked-awaiting has asked-at, what it waits for and its release. OWT-027/028: a release condition may name an object in another project, which is looked up on this machine only')
  .option('--root <dir>', 'Directory relative paths are resolved against (default: cwd); repeat as --root <name>=<dir> to say where another project lives (also open_work.projects in uds.project.yaml)', collectOption, [])
  .option('--id-pattern <regex>', 'Your own requirement-identifier pattern (the default is an uncalibrated initial judgment)')
  .option('--now <date>', 'Treat this day (YYYY-MM-DD) as today, so a result does not drift with the date')
  .option('--command-word <word>', 'A program name to read as a command, for example kubectl; repeatable (also open_work.command_words in uds.project.yaml)', collectOption, [])
  .option('--asked-at-word <word>', 'A word that heads your "when was it asked" column, as plain text; repeatable (also open_work.asked_at_words in uds.project.yaml)', collectOption, [])
  .option('--waiting-for-word <word>', 'A word that heads your "what is it waiting for" column, as plain text; repeatable (also open_work.waiting_for_words in uds.project.yaml)', collectOption, [])
  .action(openWorkWaitingCommand);

openWorkCommand
  .command('observations [files...]')
  .description('OWT-023/024/025/026: a hand-written fact the assistant cannot observe carries observed-by, observed-at and yes/no/unknown; unknown and stale are counted apart')
  .option('--now <date>', 'Treat this day (YYYY-MM-DD) as today, so a result does not drift with the date')
  .option('--stale-after <days>', 'Days after which an observation is reported as stale (default 7, an uncalibrated initial judgment)')
  .action(openWorkObservationsCommand);

openWorkCommand
  .command('triage [files...]')
  .description('XSPEC-528: sort every open item into exactly one of workable (its turn, nothing unmet), decide (waits for a ruling) or blocked (waits for someone else or an unmet dependency). A due date only orders the list and marks OVERDUE; a release condition it cannot read is listed under CANNOT-JUDGE and stays workable')
  .option('--root <dir>', 'The project this runs in, where a bare version such as v1.2.0 is looked up as a tag (default: cwd); repeat as --root <name>=<dir> to say where another project lives (also open_work.projects in uds.project.yaml)', collectOption, [])
  .option('--id-pattern <regex>', 'Your own requirement-identifier pattern (the default is an uncalibrated initial judgment)')
  .option('--now <date>', 'Treat this day (YYYY-MM-DD) as today, so a result does not drift with the date')
  .action(openWorkTriageCommand);

openWorkCommand
  .command('self-test')
  .description('Run the checker\'s own self-test arms (a checker that fails them decides nothing)')
  .action(openWorkSelfTestCommand);

// Security-review findings check (XSPEC-432 R2). A group of its own, like `open-work`: it
// checks the structured report the /security skill writes, not the installed standards.
// Exit 0 the report keeps the contract, 1 it does not, 2 cannot decide (not a pass).
const securityCommand = program
  .command('security')
  .description('Checks for the /security skill. Exit 0 no violation, 1 violation, 2 cannot decide (not a pass)');

securityCommand
  .command('check-findings <file>')
  .description('XSPEC-432 R2: check the /security report keeps its field contract: only a confirmed finding carries a severity, a refuted one keeps its reason, and the review ends all_verified or incomplete with a reason. Pass - to read standard input. It judges the shape of the report, not whether a finding is true')
  .action(securityCheckFindingsCommand);

// uds run <intent> — language-agnostic command proxy (XSPEC-029)
program
  .command('run <intent>')
  .description('Run a project command by intent (test/lint/build/security) via uds.project.yaml')
  .option('--dry-run', 'Show resolved command without executing')
  .action(runIntentCommand);

program.parse();
