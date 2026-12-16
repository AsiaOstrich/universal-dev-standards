#!/usr/bin/env node
/**
 * The opt-in feature registry must be complete and must say what the package says (dev-platform XSPEC-537 R6, R5).
 * // implements XSPEC-537 R6
 *
 * **Why this exists.** `uds update` and `uds check` list the features a project has not turned on, from
 * `cli/opt-in-features.json`. A feature that changes how an adopting project behaves and has no row there is invisible to
 * every project that already exists: nobody is told, so nobody turns it on. Nothing but a person remembering would add the
 * row, and a person remembering is what the registry replaces. This check is the part that does not depend on that.
 *
 * What it reads, and what turns it red:
 *   1. the registry itself: every row complete, three UI languages written, no code twice, and every row's `judge` has a
 *      function in `cli/src/utils/opt-in-judges.js` (a row nothing can judge never prints);
 *   2. `cli/package.json`: `udsOptInFeatures` is exactly the registry's codes (the list `uds` reads from the npm package data
 *      to say "the new version has N new features", R4) and `files` ships the registry;
 *   3. `cli/bin/uds.js`: every switch of `uds init` and `uds update` is either one a registry row names in `flags`, or is
 *      in `scripts/opt-in-flag-baseline.json` (the switches that existed when this check was written, and the ones a person
 *      has since looked at and written down as "does not change how an adopting project behaves"). A NEW switch is in
 *      neither, so the release goes red until somebody decides which it is. A row's `flags` must exist too;
 *   4. `CHANGELOG.md`, the newest section (`[Unreleased]`, or the latest release when that is empty): each entry under
 *      "### Default behavior changes" names a registered code as `opt-in: <code>`; each row that announces a default-on
 *      version (R5, `defaultOnForExistingFrom`) has an entry under "### Upcoming default behavior changes" in the SAME
 *      section, and this package is still at least one minor version before that version.
 *
 * Usage: node scripts/check-opt-in-registry.mjs [--self-test] [--write]
 *   --self-test   first prove each rule above goes red on a copy broken in that one way, then run the real check
 *   --write       rewrite `udsOptInFeatures` in cli/package.json from the registry (what a release does), then check
 *   --registry <file> --package <file> --bin <file> --baseline <file> --changelog <file> --judges <module>
 *                 read that file instead of the repo's own (for the tests of this script)
 *
 * Exit: 0 = nothing wrong; 1 = a problem (listed); 2 = the check could not look (a file is missing, the self-test failed).
 * A check whose "nothing wrong" and "could not look" read the same turns an unknown into a reassurance.
 */

import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'cli');
const REGISTRY_FILE = 'opt-in-features.json';

const DEFAULT_BEHAVIOR_HEADING = /^###\s+Default behavio?r changes\b/i;
const UPCOMING_HEADING = /^###\s+Upcoming default behavio?r changes\b/i;

// ── pure rules ─────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Every long switch of `uds init` and `uds update` in the text of bin/uds.js, by command.
 * @returns {{init: string[], update: string[]}}
 */
export function extractInitUpdateSwitches(binText) {
  const result = { init: [], update: [] };
  const starts = [...binText.matchAll(/^program\s*\n\s*\.command\('(init|update)'\)/gm)];
  for (const m of starts) {
    const from = m.index;
    const to = binText.indexOf('.action(', from);
    const block = binText.slice(from, to === -1 ? undefined : to);
    for (const option of block.matchAll(/\.option\('([^']+)'/g)) {
      const long = option[1].match(/--[a-z0-9][a-z0-9-]*/);
      if (long) result[m[1]].push(long[0]);
    }
  }
  return result;
}

/** The newest section of a CHANGELOG: `[Unreleased]` when it has anything, else the first dated release. */
export function newestChangelogSection(changelogText) {
  const lines = changelogText.split('\n');
  const sections = [];
  let current = null;
  for (const line of lines) {
    if (/^## \[/.test(line)) { current = { title: line, body: [] }; sections.push(current); } else if (current) current.body.push(line);
  }
  const unreleased = sections.find((s) => /^## \[Unreleased\]/i.test(s.title));
  if (unreleased && unreleased.body.some((l) => l.trim() !== '')) return unreleased;
  return sections.find((s) => !/^## \[Unreleased\]/i.test(s.title)) ?? null;
}

/** The entries (top-level bullets, each with its continuation lines) under one `###` heading of a section. */
function entriesUnder(section, headingPattern) {
  let inside = false;
  let found = false;
  const entries = [];
  for (const line of section.body) {
    if (/^###\s/.test(line)) { inside = headingPattern.test(line); found = found || inside; continue; }
    if (!inside) continue;
    if (/^[-*]\s/.test(line)) entries.push(line);
    else if (entries.length > 0 && /^\s+\S/.test(line)) entries[entries.length - 1] += `\n${line}`;
  }
  return { found, entries };
}

const minorOf = (version) => version.split('.').slice(0, 2).map(Number);
const lessMinor = (a, b) => (a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1]);

/**
 * All the rules. Pure: takes what was read, returns the problems.
 * @param {{registry: object, judges: object, validate: Function, packageJson: object, binText: string, baseline: object, changelogText: string}} input
 * @returns {string[]}
 */
export function checkOptInRegistry({ registry, judges, validate, packageJson, binText, baseline, changelogText }) {
  const problems = [];

  // 1. the registry
  for (const p of validate(registry, { judges })) problems.push(`registry: ${p}`);
  const rows = Array.isArray(registry?.features) ? registry.features : [];
  const codes = rows.map((r) => r?.code).filter((c) => typeof c === 'string');

  // 2. package.json
  const listed = packageJson.udsOptInFeatures;
  if (!Array.isArray(listed)) problems.push('cli/package.json has no "udsOptInFeatures" list (the version notice reads it from the published package data: R4)');
  else if (JSON.stringify([...listed].sort()) !== JSON.stringify([...codes].sort())) {
    problems.push(`cli/package.json "udsOptInFeatures" [${listed.join(', ')}] is not the registry's codes [${codes.join(', ')}] (run: node scripts/check-opt-in-registry.mjs --write)`);
  }
  if (!Array.isArray(packageJson.files) || !packageJson.files.includes(REGISTRY_FILE)) problems.push(`cli/package.json "files" does not ship ${REGISTRY_FILE}: the installed CLI would have nothing to list`);

  // 3. the switches of init and update
  const switches = extractInitUpdateSwitches(binText);
  const all = new Set([...switches.init, ...switches.update]);
  if (switches.init.length === 0 || switches.update.length === 0) problems.push('could not find the options of `uds init` or `uds update` in cli/bin/uds.js (the check cannot see new switches)');
  const owned = new Set(rows.flatMap((r) => (Array.isArray(r?.flags) ? r.flags : [])));
  const known = (cmd) => new Set(baseline?.[cmd] ?? []);
  for (const cmd of ['init', 'update']) {
    for (const flag of switches[cmd]) {
      if (owned.has(flag) || known(cmd).has(flag)) continue;
      problems.push(`\`uds ${cmd}\` has a switch ${flag} that is in neither the registry (a row's "flags") nor scripts/opt-in-flag-baseline.json: if it changes how an adopting project behaves, add a row to cli/opt-in-features.json; if not, add it to "${cmd}" in the baseline`);
    }
  }
  for (const flag of owned) if (!all.has(flag)) problems.push(`the registry names the switch ${flag} but neither \`uds init\` nor \`uds update\` has it`);

  // 4. the CHANGELOG, and R5's notice
  const section = newestChangelogSection(changelogText);
  if (!section) {
    problems.push('CHANGELOG.md has no version section to read');
  } else {
    const changes = entriesUnder(section, DEFAULT_BEHAVIOR_HEADING);
    for (const entry of changes.entries) {
      const named = [...entry.matchAll(/opt-in:\s*([a-z0-9-]+)/g)].map((m) => m[1]);
      if (named.length === 0) problems.push(`CHANGELOG ${section.title.trim()}: a "Default behavior changes" entry does not name a registered feature as "opt-in: <code>": ${entry.split('\n')[0].slice(0, 90)}`);
      for (const code of named) if (!codes.includes(code)) problems.push(`CHANGELOG ${section.title.trim()}: "Default behavior changes" names opt-in: ${code}, which is not a row in the registry`);
    }
    const upcoming = entriesUnder(section, UPCOMING_HEADING);
    const announced = rows.filter((r) => r?.defaultOnForExistingFrom);
    for (const row of announced) {
      if (!upcoming.entries.some((e) => new RegExp(`opt-in:\\s*${row.code}\\b`).test(e))) {
        problems.push(`the registry says "${row.code}" will be on for existing projects from ${row.defaultOnForExistingFrom}, but ${section.title.trim()} has no "### Upcoming default behavior changes" entry "opt-in: ${row.code}" (R5: announce it first)`);
      }
      if (typeof packageJson.version === 'string' && !lessMinor(minorOf(packageJson.version), minorOf(row.defaultOnForExistingFrom))) {
        problems.push(`"${row.code}" is announced for ${row.defaultOnForExistingFrom}, but this package is already ${packageJson.version}: the announcement must come at least one minor version earlier (R5)`);
      }
    }
    for (const entry of upcoming.entries) {
      for (const m of entry.matchAll(/opt-in:\s*([a-z0-9-]+)/g)) if (!codes.includes(m[1])) problems.push(`CHANGELOG ${section.title.trim()}: "Upcoming default behavior changes" names opt-in: ${m[1]}, which is not a row in the registry`);
    }
  }
  return problems;
}

// ── the self-test: each rule, broken in that one way, must be seen ──────────────────────────────────────────────────

const SELF_TEST_BIN = `program
  .command('init')
  .option('--yes', 'x')
  .option('--git-hooks', 'x')
  .action(a);

program
  .command('update')
  .option('--plan', 'x')
  .option('--git-hooks', 'x')
  .action(b);
`;
const SELF_TEST_ROW = {
  code: 'sample', judge: 'sample', addedIn: '1.0.0', newProjectDefault: 'on',
  description: { en: 'a', 'zh-tw': 'b', 'zh-cn': 'c' }, enableCommand: 'uds x', dismissCommand: 'uds y', flags: ['--git-hooks'], defaultOnForExistingFrom: null
};
const SELF_TEST_BASE = () => ({
  registry: { features: [{ ...SELF_TEST_ROW }] },
  judges: { sample: { judge: () => 'off' } },
  validate: null, // set by the caller
  packageJson: { version: '1.2.0', files: [REGISTRY_FILE], udsOptInFeatures: ['sample'] },
  binText: SELF_TEST_BIN,
  baseline: { init: ['--yes'], update: ['--plan'] },
  changelogText: '# Changelog\n\n## [Unreleased]\n\n### Added\n\n- something\n'
});

/** Each case: what is broken, and a fragment the problem must carry. Returns the cases that were NOT seen. */
export function runSelfTest(validate) {
  const clean = { ...SELF_TEST_BASE(), validate };
  const cases = [
    ['the clean copy', (x) => x, null],
    ['a row whose judge has no function', (x) => ({ ...x, judges: {} }), 'has no function'],
    ['package.json lists a code the registry does not have', (x) => ({ ...x, packageJson: { ...x.packageJson, udsOptInFeatures: ['sample', 'ghost'] } }), 'udsOptInFeatures'],
    ['package.json lacks the list', (x) => ({ ...x, packageJson: { version: '1.2.0', files: [REGISTRY_FILE] } }), 'no "udsOptInFeatures"'],
    ['package.json does not ship the registry', (x) => ({ ...x, packageJson: { ...x.packageJson, files: [] } }), 'does not ship'],
    ['the registry lost its row (the new switch has no owner)', (x) => ({ ...x, registry: { features: [] }, packageJson: { ...x.packageJson, udsOptInFeatures: [] } }), 'is in neither the registry'],
    ['a new switch of uds update in neither registry nor baseline', (x) => ({ ...x, binText: x.binText.replace("  .option('--plan', 'x')", "  .option('--plan', 'x')\n  .option('--turn-it-on', 'x')") }), '--turn-it-on'],
    ['a row names a switch the CLI does not have', (x) => ({ ...x, registry: { features: [{ ...SELF_TEST_ROW, flags: ['--git-hooks', '--vanished'] }] } }), '--vanished'],
    ['a default-behavior entry that names no registered feature', (x) => ({ ...x, changelogText: `${x.changelogText}\n### Default behavior changes\n\n- Something now happens by default.\n` }), 'does not name a registered feature'],
    ['a default-behavior entry that names a code the registry lacks', (x) => ({ ...x, changelogText: `${x.changelogText}\n### Default behavior changes\n\n- X (opt-in: ghost).\n` }), 'not a row in the registry'],
    ['an announced default with no CHANGELOG notice', (x) => ({ ...x, registry: { features: [{ ...SELF_TEST_ROW, defaultOnForExistingFrom: '1.4' }] } }), 'no "### Upcoming default behavior changes"'],
    ['an announced default that this package has already reached', (x) => ({ ...x, registry: { features: [{ ...SELF_TEST_ROW, defaultOnForExistingFrom: '1.2' }] }, changelogText: `${x.changelogText}\n### Upcoming default behavior changes\n\n- X (opt-in: sample).\n` }), 'at least one minor version earlier']
  ];
  const unseen = [];
  for (const [label, mutate, fragment] of cases) {
    const problems = checkOptInRegistry(mutate(clean));
    const seen = fragment === null ? problems.length === 0 : problems.some((p) => p.includes(fragment));
    if (!seen) unseen.push(`${label}: expected ${fragment === null ? 'no problem' : `a problem containing "${fragment}"`}, got ${JSON.stringify(problems)}`);
  }
  return unseen;
}

// ── the command ────────────────────────────────────────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = { selfTest: false, write: false, files: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--self-test') args.selfTest = true;
    else if (a === '--write') args.write = true;
    else if (['--registry', '--package', '--bin', '--baseline', '--changelog', '--judges'].includes(a)) args.files[a.slice(2)] = resolve(argv[++i] ?? '');
    else { console.error(`unknown argument: ${a}`); process.exit(2); }
  }
  return args;
}

async function main(argv) {
  const args = parseArgs(argv);
  const paths = {
    registry: args.files.registry ?? join(CLI, REGISTRY_FILE),
    package: args.files.package ?? join(CLI, 'package.json'),
    bin: args.files.bin ?? join(CLI, 'bin', 'uds.js'),
    baseline: args.files.baseline ?? join(ROOT, 'scripts', 'opt-in-flag-baseline.json'),
    changelog: args.files.changelog ?? join(ROOT, 'CHANGELOG.md'),
    judges: args.files.judges ?? join(CLI, 'src', 'utils', 'opt-in-judges.js')
  };
  for (const [name, path] of Object.entries(paths)) {
    if (!existsSync(path)) { console.error(`cannot look: ${name} file not found: ${path}`); return 2; }
  }

  let validate;
  let judges;
  try {
    ({ validateOptInRegistry: validate } = await import(pathToFileURL(join(CLI, 'src', 'utils', 'opt-in-registry.js')).href));
    ({ JUDGES: judges } = await import(pathToFileURL(paths.judges).href));
  } catch (error) {
    console.error(`cannot look: the CLI's own modules did not load (${error.message}). Is cli/node_modules installed?`);
    return 2;
  }

  if (args.selfTest) {
    const unseen = runSelfTest(validate);
    if (unseen.length > 0) {
      console.error('self-test FAILED: a rule that cannot go red proves nothing.');
      for (const u of unseen) console.error(`  - ${u}`);
      return 2;
    }
  }

  const readJson = (path) => JSON.parse(readFileSync(path, 'utf-8'));
  let registry; let packageJson; let baseline;
  try {
    registry = readJson(paths.registry);
    packageJson = readJson(paths.package);
    baseline = readJson(paths.baseline);
  } catch (error) {
    console.error(`cannot look: ${error.message}`);
    return 2;
  }

  if (args.write) {
    const codes = (registry.features ?? []).map((r) => r.code).sort();
    packageJson.udsOptInFeatures = codes;
    writeFileSync(paths.package, `${JSON.stringify(packageJson, null, 2)}\n`);
    console.log(`wrote udsOptInFeatures [${codes.join(', ')}] to ${paths.package}`);
  }

  const problems = checkOptInRegistry({
    registry, judges, validate, packageJson, baseline,
    binText: readFileSync(paths.bin, 'utf-8'),
    changelogText: readFileSync(paths.changelog, 'utf-8')
  });
  if (problems.length > 0) {
    console.error(`opt-in feature registry: ${problems.length} problem(s)`);
    for (const p of problems) console.error(`  - ${p}`);
    return 1;
  }
  console.log(`opt-in feature registry OK: ${(registry.features ?? []).length} row(s), package list matches, no unregistered init/update switch, CHANGELOG notices in order`);
  return 0;
}

// realpath on both sides: a temp directory on macOS is reached through a link, and a script that never runs `main` exits 0 in silence
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await main(process.argv.slice(2));
}
