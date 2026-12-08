/**
 * Saying what an enforcement hook is, and whether it is wired (dev-platform #310, items 2 and 3).
 *
 * A standard with an `enforcement:` block names a hook script. Installing the standard copies the text; the hook
 * only exists once `uds update --with-hooks` (or `uds init --with-hooks`) copies the script AND writes the tool's
 * hook config. Until then the standard is an instruction, which is what turn-completion-integrity R3 says is not
 * enforcement. Three places say so, all read-only, none of them part of a verdict or an exit code:
 *
 *   - `uds update --plan --with-hooks` (and the real run): one row per hook, with event, script, standard, severity.
 *   - `uds update --plan|--apply --add-standard <id>`: a hint when the standard declares a hook that is not wired.
 *   - `uds check`: one block listing installed standards whose hook is not wired.
 *
 * The rows come from describeHooks() in the installer, i.e. from the same walk of the shipped standards that decides
 * what is written, so this text cannot name a hook the installer would not install.
 *
 * @module utils/hook-wiring-report
 */

import chalk from 'chalk';
import { t } from '../i18n/messages.js';
import { installedStandardFileNames } from './available-standards.js';
import { describeHooks, hookEntryWired, resolveHookTools } from '../installers/hooks-installer.js';

/** The file each tool's hook config lives in, for the sentence "no such entry in <file>". */
const CONFIG_FILE = {
  'claude-code': '.claude/settings.json',
  codex: '.codex/hooks.json',
  'gemini-cli': '.gemini/settings.json',
  antigravity: '.agents/hooks.json',
};

function fill(template, values) {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

function entryValues(entry) {
  return {
    tool: entry.tool,
    event: entry.event,
    matcher: entry.matcher ? ` [${entry.matcher}]` : '',
    script: entry.scriptPath,
    standard: entry.standard,
    severity: entry.severity ?? t().hookWiring.severityUnknown,
  };
}

/** One hook as a single line: event, script, standard, severity. */
export function formatHookEntry(entry) {
  return fill(t().hookWiring.entryLine, entryValues(entry));
}

/** The same hook without the standard (the caller has already named it), with the tool in front. */
function formatHookShort(entry) {
  return fill(t().hookWiring.shortLine, entryValues(entry));
}

/**
 * The standards the manifest lists, as the name an `enforcement:` block is filed under (`logging`, not the registry id
 * `logging-standards`). A manifest holds either registry ids (what `uds init` writes) or source paths (what 6.11 wrote);
 * installedStandardFileNames reads both, and asking it for the `ai` format maps an id to its `.ai.yaml` file, which is
 * where the hook is declared whatever format the project's own copy is in.
 */
export function installedStandardIds(manifest) {
  const names = installedStandardFileNames({ ...(manifest ?? {}), format: 'ai' });
  return new Set([...names].map((name) => name.replace(/\.ai\.yaml$|\.md$/, '')));
}

/**
 * `uds update --with-hooks`: under a tool's result line, the hooks that go with it. With `plan` they are the ones that
 * WOULD be wired; without it, the ones that were. A hook already wired is marked and not counted as a change.
 * Hooks of standards the project has not installed are not wired; one line names those standards.
 *
 * @param {string} projectPath
 * @param {string} tool
 * @param {object|null} manifest
 * @param {{ plan: boolean }} opts
 */
export function printHookEntries(projectPath, tool, manifest, { plan }) {
  const msg = t().hookWiring;
  const installed = installedStandardIds(manifest);
  // dev-platform #545: only the hooks of installed standards are wired, so only those are listed as wired.
  // The others are named once below, so nobody wonders why a hook UDS ships is missing.
  const declared = describeHooks(tool);
  const entries = declared.filter((entry) => installed.has(entry.standard));
  const left = [...new Set(declared.filter((entry) => !installed.has(entry.standard)).map((entry) => entry.standard))];
  if (entries.length > 0) {
    console.log(chalk.bold(fill(plan ? msg.planTitle : msg.applyTitle, { count: entries.length })));
    for (const entry of entries) {
      const note = plan && hookEntryWired(projectPath, entry).wired ? msg.noteAlreadyWired : '';
      console.log(`      ${formatHookEntry(entry)}${chalk.gray(note)}`);
    }
  }
  if (left.length > 0) console.log(chalk.gray(fill(msg.notWiredStandards, { count: left.length, standards: left.join(', ') })));
}

/**
 * Hooks that installed standards declare and this project does not have wired, for the tools the project uses.
 * Only the tools `--with-hooks` would act on count, so the line it prints can always be cured by the command it names.
 *
 * @param {string} projectPath
 * @param {object|null} manifest
 * @param {{ only?: string[] }} [opts] - limit to these standard ids (`--add-standard`)
 * @returns {{ wired: number, unwired: Array<object> }}
 */
export function findUnwiredHooks(projectPath, manifest, { only } = {}) {
  const installed = installedStandardIds(manifest);
  const result = { wired: 0, unwired: [] };
  for (const tool of resolveHookTools(projectPath, manifest).tools) {
    for (const entry of describeHooks(tool)) {
      if (!installed.has(entry.standard)) continue;
      if (only && !only.includes(entry.standard)) continue;
      const state = hookEntryWired(projectPath, entry);
      if (state.wired) { result.wired++; continue; }
      result.unwired.push({ ...entry, configured: state.configured, scriptPresent: state.scriptPresent });
    }
  }
  return result;
}

function reasonOf(entry) {
  const msg = t().hookWiring;
  const values = { config: CONFIG_FILE[entry.tool] ?? '?', script: entry.scriptPath };
  if (!entry.configured && !entry.scriptPresent) return fill(msg.reasonBoth, values);
  return fill(entry.configured ? msg.reasonNoScript : msg.reasonNoConfig, values);
}

/**
 * `uds check`: one block. Information only: not part of `allGood`, so it changes neither the verdict nor the exit code.
 * Said out loud when everything is wired, because silence reads as "this step did not run".
 *
 * @returns {{ wired: number, unwired: Array<object> }} what it found, for the `--json` report
 */
export function printHookWiringCheck(projectPath, manifest) {
  const msg = t().hookWiring;
  const found = findUnwiredHooks(projectPath, manifest);
  if (found.unwired.length === 0) {
    if (found.wired > 0) console.log(chalk.gray(`  ${fill(msg.checkAllWired, { count: found.wired })}`));
    return found;
  }
  console.log(chalk.cyan(`  ${fill(msg.checkTitle, { count: new Set(found.unwired.map((e) => e.standard)).size })}`));
  for (const entry of found.unwired) {
    console.log(chalk.cyan(fill(msg.checkLine, { tool: entry.tool, line: formatHookEntry(entry), reason: reasonOf(entry) }).replace(/^/, '  ')));
  }
  console.log(chalk.gray(msg.checkFix.replace(/^/, '  ')));
  return found;
}

/**
 * `uds update --plan|--apply --add-standard <id>`: the standard file is all this installs. If a chosen standard declares
 * a hook that is not wired, say so right there, once per hook, with the command that wires it.
 *
 * @param {string} projectPath
 * @param {object|null} manifest - the manifest with the chosen standards already in it
 * @param {string[]} addStandards - the ids that were chosen
 */
export function printAddStandardHookHint(projectPath, manifest, addStandards) {
  if (!addStandards || addStandards.length === 0) return;
  const msg = t().hookWiring;
  const found = findUnwiredHooks(projectPath, manifest, { only: addStandards });
  // One line per standard: the same standard can declare a hook for more than one tool.
  const byStandard = new Map();
  for (const entry of found.unwired) byStandard.set(entry.standard, [...(byStandard.get(entry.standard) ?? []), entry]);
  for (const [standard, entries] of byStandard) {
    console.log(chalk.cyan(fill(msg.addHint, { standard, hooks: entries.map(formatHookShort).join('; ') })));
  }
  if (found.unwired.length > 0) console.log();
}
