/**
 * "This change makes a check looser" — the part of `uds check` that names every deleted, skipped or weakened check and
 * whether somebody other than the author approved it.
 *
 * Where it compares:
 *   - a pull request on GitHub Actions: the pull request's base commit against HEAD. The settings come from the BASE
 *     commit, so a change cannot switch off the check that looks at it. The only place that can fail.
 *   - another CI: the same, with the base commit in UDS_BASE_REF (GitLab's own variable is read too). The approval
 *     cannot be read there and is said to be unknown.
 *   - otherwise (the pre-commit hook, a developer's machine): what is staged against HEAD. A reminder, never a block.
 *
 * What it does not decide: whether a reason is good. It asks for a request on record and for somebody else's approval.
 */

import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { pathToFileURL } from 'url';
import chalk from 'chalk';
import { getRepoRoot } from './copier.js';
import { parseNameStatusZ } from './test-change-check.js';
import { nameFiles } from './commit-output.js';
import { loadPolicy, classifyPath, POLICY_FILE } from './test-policy.js';
import { compareTests, compareSnapshot, compareConfig, compareCommands, comparePackageJson, testSections } from './loosened-checks-parse.js';
import { settingsToolOf, compareSettings, comparePackageSettings } from './loosened-checks-lint.js';
import { pullRequestFromEnv, readApproval } from './pull-request-approval.js';
import { t, fill } from '../i18n/messages.js';

export const REQUESTS_FILE = '.standards/loosened-checks.json';
const MODES = ['off', 'warn', 'block'];
const MAX_BYTES = 2 * 1024 * 1024;
const SHOWN = 160;

const SNAPSHOT = /\.snap$|(?:^|\/)__snapshots__\//;
const CONFIG = /(?:^|\/)(?:(?:vitest|vite|jest|playwright|cypress|karma)\.(?:config|conf|workspace|setup)[^/]*\.[cm]?[jt]s(?:on)?|\.(?:mocharc|nycrc|c8rc)[^/]*|pytest\.ini|\.coveragerc|\.standards\/test-policy\.json)$/;
const SECTIONED = /(?:^|\/)(?:pyproject\.toml|setup\.cfg|tox\.ini)$/;
const COMMANDS = /^\.github\/workflows\/[^/]+\.ya?ml$|(?:^|\/)(?:\.gitlab-ci\.yml|azure-pipelines\.yml|Jenkinsfile|Makefile|\.pre-commit-config\.yaml|lefthook\.yml|\.husky\/[^/]+|\.circleci\/config\.yml)$/;

const git = (cwd, args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
const tryGit = (cwd, args) => { try { return git(cwd, args); } catch { return null; } };

/** One line, short, and still telling two long texts apart. This is also what a request on record must repeat. */
export function brief(text) {
  const one = String(text ?? '').replace(/\s+/g, ' ').trim();
  return one.length <= SHOWN ? one : `${one.slice(0, SHOWN)}… #${createHash('sha256').update(one).digest('hex').slice(0, 8)}`;
}

/** What to compare: `{ from, to, pr, enforced }` ('' as `to` = the index), `{ missingBase }`, or null when there is nothing to judge. */
function comparison(cwd, env) {
  if (tryGit(cwd, ['rev-parse', '--git-dir']) === null) return null;
  const pr = pullRequestFromEnv(env);
  const base = pr?.base || env.UDS_BASE_REF || env.CI_MERGE_REQUEST_DIFF_BASE_SHA;
  if (!base) {
    const head = tryGit(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD^{commit}']);
    return head ? { from: 'HEAD', to: '', settings: null, pr: null, enforced: false } : null;
  }
  const settings = tryGit(cwd, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${base}^{commit}`])?.trim();
  const from = settings && tryGit(cwd, ['merge-base', settings, 'HEAD'])?.trim();
  return from ? { from, to: 'HEAD', settings, pr, enforced: true } : { missingBase: base };
}

/** The policy as it stands at `ref` ('' = the working folder's own file). */
function policyAt(cwd, projectPath, ref) {
  const raw = (dir) => { try { return JSON.parse(readFileSync(join(dir, POLICY_FILE), 'utf-8').replace(/^\uFEFF/, '')); } catch { return null; } };
  if (!ref) return { ...loadPolicy(projectPath), raw: raw(projectPath) };
  // loadPolicy reads a folder, and it is shared word for word with the gate scripts UDS ships: give it a folder.
  const dir = mkdtempSync(join(tmpdir(), 'uds-policy-'));
  try {
    const text = tryGit(cwd, ['show', `${ref}:./${POLICY_FILE}`]);
    if (text !== null) {
      mkdirSync(dirname(join(dir, POLICY_FILE)), { recursive: true });
      writeFileSync(join(dir, POLICY_FILE), text);
    }
    return { ...loadPolicy(dir), raw: raw(dir) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function modeOf(raw, problems) {
  const mode = raw?.loosenedChecks?.mode;
  if (mode === undefined) return 'warn';
  if (MODES.includes(mode)) return mode;
  problems.push(`${POLICY_FILE}: "loosenedChecks.mode" must be "off", "warn" or "block", got ${JSON.stringify(mode)}; "warn" is in effect`);
  return 'warn';
}

/** Every looser check between two states, and the test files nobody looked into. */
function findLoosened(cwd, { from, to }, policy, engine) {
  const range = to ? [from, to] : ['--cached', from];
  const changes = parseNameStatusZ(git(cwd, ['diff', '--name-status', '-M', '-z', ...range]));
  const items = [];
  const notLooked = [];
  const pairs = [];
  const text = (ref, path) => {
    const s = git(cwd, ['show', `${ref}:${path}`]);
    return s.length > MAX_BYTES || s.includes('\0') ? undefined : s;
  };
  // A project's first test setup is not a loosened one.
  let hadTests;
  const testedBefore = () => (hadTests ??= git(cwd, ['ls-tree', '-r', '--name-only', '-z', from]).split('\0').some((f) => f && classifyPath(f, policy).kind === 'test'));

  for (const ch of changes) {
    const oldPath = ch.oldPath && ch.status === 'R' ? ch.oldPath : ch.path;
    const isTest = (p) => classifyPath(p, policy).kind === 'test' && !SNAPSHOT.test(p) && !CONFIG.test(p);
    // Settings of a linter, a formatter or the type checker; one that is renamed to something its tool does not read is gone.
    const settings = ch.status !== 'A' && ch.status !== 'C' && settingsToolOf(oldPath); // wire:loosened-reads-linter-settings
    if (settings || settingsToolOf(ch.path)) {
      if (!settings) continue; // a first settings file is not a looser one
      const gone = ch.status === 'D' || settingsToolOf(ch.path) !== settings;
      const [was, now] = [text(from, oldPath), gone ? null : text(to, ch.path)];
      if (was === undefined || now === undefined) notLooked.push(ch.path);
      else items.push(...compareSettings({ file: gone ? oldPath : ch.path, oldFile: oldPath, before: was, after: now }, engine));
      continue;
    }
    const known = [ch.path, oldPath].some((p) => isTest(p) || SNAPSHOT.test(p) || CONFIG.test(p) || SECTIONED.test(p) || COMMANDS.test(p) || /(?:^|\/)package\.json$/.test(p));
    if (!known) continue;
    const added = ch.status === 'A' || ch.status === 'C';
    const before = added ? null : text(from, oldPath);
    const after = ch.status === 'D' ? null : text(to, ch.path);
    if (before === undefined || after === undefined) { notLooked.push(ch.path); continue; }
    if (before === after && oldPath === ch.path) continue;
    const file = ch.status === 'D' ? oldPath : ch.path;

    if (SNAPSHOT.test(file)) { if (before !== null) items.push(...compareSnapshot(file, before, after)); continue; }
    if (/(?:^|\/)package\.json$/.test(file)) {
      const found = comparePackageJson(file, before, after, engine, comparePackageSettings);
      if (found) items.push(...found); else notLooked.push(file);
      continue;
    }
    if (CONFIG.test(file) || SECTIONED.test(file)) {
      if (before === null && !testedBefore()) continue;
      const part = SECTIONED.test(file) ? testSections : (s) => s;
      items.push(...compareConfig(file, part(before), part(after), engine));
      continue;
    }
    if (COMMANDS.test(file)) { items.push(...compareCommands(file, before, after, engine)); continue; }

    const wasTest = isTest(oldPath) && !added;
    const isNow = isTest(file) && after !== null;
    const family = engine.FAMILY_BY_EXT[engine.extOfPath(wasTest ? oldPath : file)];
    if (family === 'js' || family === 'python') {
      pairs.push({ file: isNow ? file : oldPath, family, oldText: wasTest ? before : null, newText: isNow ? after : null });
    } else if (wasTest && !isNow) {
      items.push({ kind: 'test-file-deleted', file: oldPath, test: '', before: oldPath, after: '' });
    } else if (wasTest && before !== after) {
      notLooked.push(file);
    }
  }
  const tests = compareTests(pairs, engine);
  const all = [...tests.items, ...items].map((i) => ({ ...i, before: brief(i.before), after: brief(i.after) }));
  return { items: all, notLooked: [...new Set([...notLooked, ...tests.unparsed])], changed: changes.length };
}

const requestOf = (i, spec) => ({ file: i.file, kind: i.kind, test: i.test, before: i.before, after: i.after, spec });

/** The requests on record in this change. A request that does not say which requirement it rests on is not one. */
function readRequests(cwd, projectPath, to) {
  const text = tryGit(cwd, ['show', `${to}:./${REQUESTS_FILE}`]);
  if (text === null) return { requests: [], problem: null };
  try {
    const list = JSON.parse(text.replace(/^\uFEFF/, '')).requests;
    if (!Array.isArray(list)) throw new Error('"requests" is not a list');
    return { requests: list, problem: null };
  } catch (e) {
    return { requests: [], problem: e.message };
  }
}

const onRecord = (item, requests) => requests.some((r) => r && ['file', 'kind', 'test', 'before', 'after'].every((k) => String(r[k] ?? '') === item[k])
  && typeof r.spec === 'string' && r.spec.trim() !== '');

/**
 * Run the check and print its report. In a pull request with mode "block", a looser check nobody else approved fails the run.
 * @returns {Promise<{ ran: boolean, mode: string|null, comparedWith: string|null, items: object[], notLooked: string[], approval: object|null, blocked: boolean }>}
 */
export async function runLoosenedChecks(projectPath, { log = console.log, env = process.env, offline = false, warn = () => {} } = {}) {
  const text = t().commands.loosenedChecks;
  const say = t().commands.commitOutput;
  const tell = (where, what, fix) => warn({ check: 'loosened-checks', where, what, fix });
  const result = { ran: false, mode: null, comparedWith: null, items: [], notLooked: [], approval: null, blocked: false };
  const fail = (line, where, what, fix) => {
    // Not being able to look is not a pass. The base's settings are out of reach, so the project's own word decides.
    const { raw } = policyAt(projectPath, projectPath, '');
    result.mode = modeOf(raw, []);
    result.blocked = result.mode === 'block' && result.error !== 'staged';
    log((result.blocked ? chalk.red : chalk.yellow)(`  ${line}`));
    log();
    if (result.blocked) process.exitCode = 1;
    else tell(where, what, fix);
    return result;
  };

  const scope = comparison(projectPath, env);
  if (!scope) return result;
  if (scope.missingBase) return fail(fill(text.noBase, { base: scope.missingBase }), 'git', fill(say.notChecked, { why: scope.missingBase }), say.fixHistory);

  const { policy, problems, raw } = policyAt(projectPath, projectPath, scope.settings); // wire:loosened-settings-from-base
  result.mode = modeOf(raw, problems);
  result.comparedWith = scope.from;
  for (const p of problems) if (p.includes('loosenedChecks') || scope.enforced) log(chalk.yellow(`  ⚠ [loosened-checks] ${p}`)); // the test-change check has already listed it as a warning
  if (result.mode === 'off') return result;

  let found;
  try {
    const engine = await import(pathToFileURL(join(getRepoRoot(), 'templates', 'gates', 'check-anti-fake-tests.mjs')).href);
    found = findLoosened(projectPath, scope, policy, engine);
  } catch (e) {
    if (!scope.enforced) result.error = 'staged';
    const why = String(e.stderr || e.message || e).trim().split('\n')[0];
    return fail(fill(text.couldNotLook, { error: why }), 'git', fill(say.notChecked, { why }), say.fixGit);
  }
  Object.assign(result, { ran: true, items: found.items, notLooked: found.notLooked });
  if (scope.enforced && found.items.length === 0) log(chalk.gray(`  ${fill(text.none, { count: found.changed, base: scope.from.slice(0, 8) })}`));

  if (found.items.length > 0) {
    const { requests, problem } = readRequests(projectPath, projectPath, scope.to);
    if (problem) {
      log(chalk.yellow(`  ${fill(text.badRequests, { file: REQUESTS_FILE, error: problem })}`));
      tell(REQUESTS_FILE, fill(say.notChecked, { why: problem }), say.fixRequests);
    }
    result.approval = !scope.enforced ? { state: 'local', by: [] }
      : !scope.pr ? { state: 'unknown', by: [], error: text.notGitHub }
        : offline ? { state: 'unknown', by: [], error: '--offline' }
          : await readApproval(scope.pr, env); // wire:loosened-asks-github
    for (const i of result.items) {
      i.requested = onRecord(i, requests);
      i.status = !i.requested ? 'no-request' : result.approval.state;
    }
    const open = result.items.filter((i) => i.status !== 'approved');
    result.blocked = scope.enforced && result.mode === 'block' && open.length > 0;
    report(result, open, text, log);
    if (result.blocked) process.exitCode = 1;
    else for (const i of open) tell(`${i.file}${i.test ? ` › ${i.test}` : ''}`, text.kinds[i.kind], i.requested ? say.fixLoosenedOnRecord : fill(say.fixLoosened, { file: REQUESTS_FILE }));
  }
  if (found.notLooked.length > 0) {
    log(chalk.yellow(`  ${fill(text.notLooked, { count: found.notLooked.length })}`));
    for (const f of found.notLooked.slice(0, 12)) log(chalk.gray(`      - ${f}`));
    tell(nameFiles(found.notLooked), say.notLookedInto, say.fixNotLookedInto);
    if (found.notLooked.length > 12) log(chalk.gray(`      ${fill(text.andMore, { count: found.notLooked.length - 12 })}`));
  }
  if (found.items.length + found.notLooked.length > 0 || scope.enforced) log();
  return result;
}

function report(result, open, text, log) {
  const { items, approval } = result;
  const local = approval.state === 'local';
  // "Looser" is said only of what is known to be looser; a settings change with no visible direction has its own line.
  const unclear = (i) => i.kind === 'settings-changed';
  for (const [some, line, lineLocal] of [[(i) => !unclear(i), text.head, text.headLocal], [unclear, text.headSettings, text.headSettingsLocal]]) {
    const count = items.filter(some).length;
    if (count === 0) continue;
    const head = fill(local ? lineLocal : line, { count, open: open.filter(some).length });
    log(result.blocked ? chalk.red(`  ✗ ${head}`) : open.length === 0 ? chalk.gray(`  ℹ ${head}`) : chalk.yellow(`  ⚠ ${head}`));
  }
  const statusText = {
    'no-request': text.statusNoRequest,
    'not-approved': text[`why_${approval.why}`],
    unknown: fill(text.statusUnknown, { error: approval.error || '' }),
    approved: fill(text.statusApproved, { by: approval.by.join(', ') }),
    local: text.statusLocal
  };
  const none = text.nothing;
  items.slice(0, 20).forEach((i, n) => {
    log(chalk.gray(`    ${n + 1}. ${i.file}${i.test ? ` › ${i.test}` : ''} — ${text.kinds[i.kind]}`));
    log(chalk.gray(`         ${text.before}: ${i.before || none}`));
    log(chalk.gray(`         ${text.after}: ${i.after || none}`));
    log(chalk.gray(`         ${statusText[i.status]}`));
  });
  if (items.length > 20) log(chalk.gray(`    ${fill(text.andMore, { count: items.length - 20 })}`));
  const missing = items.filter((i) => !i.requested);
  if (missing.length > 0) {
    log(chalk.gray(`    ${fill(text.howToRequest, { file: REQUESTS_FILE })}`));
    for (const line of JSON.stringify({ requests: missing.slice(0, 20).map((i) => requestOf(i, '')) }, null, 2).split('\n')) log(chalk.gray(`      ${line}`));
  }
  if (open.length > 0) log(chalk.gray(`    ${text.whoApproves}`));
  if (open.length > 0 && result.mode === 'warn' && !local) log(chalk.gray(`    ${fill(text.makeBlock, { file: POLICY_FILE })}`));
}
