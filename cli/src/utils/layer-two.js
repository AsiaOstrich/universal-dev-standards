/**
 * Layer 2, static analysis: `uds check` runs the project's own ESLint and Ruff and tells only the problems that are new.
 *
 * It runs when the project said `uds config set layers.2 on`. It warns and never blocks, never downloads a tool, and a tool
 * that could not run is reported as not checked, not as clean.
 *
 * What was there before is in `.uds/layer-2-baseline.json`: file, rule, a hash of the text of the line, and how many. There is
 * no line number in it, so a line added above does not turn an old problem into a new one. The record is written when the
 * check is turned on and by `uds check` run by hand. There it only shrinks. A commit and `--ci` never write it.
 */
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import chalk from 'chalk';
import { t, fill } from '../i18n/messages.js';
import { eslintFolders, takeInventory } from './layer-inventory.js';

export const BASELINE = '.uds/layer-2-baseline.json';
const MOST_SHOWN = 20;
/** Above this a commit scans everything and keeps what is about its files: a command line has a length limit on Windows. */
const MOST_ARGUMENTS = 200;
const TIMEOUT_MS = 180000;
const SYNTAX = 'syntax-error';

const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf-8', timeout: TIMEOUT_MS, maxBuffer: 256 * 1024 * 1024, windowsHide: true });
/** The first line that says something: ESLint starts an error with "Oops!" and its version. */
const firstLine = (text) => (text || '').split('\n').map((l) => l.trim()).find((l) => l && !/^(Oops!|ESLint: \d)/.test(l)) || '';
const posix = (path) => path.split('\\').join('/');

function jsonOf(r) {
  if (r.error) throw new Error(r.error.code === 'ETIMEDOUT' ? `no answer in ${TIMEOUT_MS / 1000} s` : r.error.message);
  try {
    const list = JSON.parse(r.stdout);
    if (Array.isArray(list)) return list;
  } catch { /* said below, in the tool's own words */ }
  throw new Error(firstLine(r.stderr) || firstLine(r.stdout) || `exit ${r.status}`);
}

/** The text of a line is what tells a problem apart, so read each file once. */
function lineReader() {
  const files = new Map();
  return (file, line) => {
    if (!files.has(file)) { try { files.set(file, readFileSync(file, 'utf-8').split(/\r?\n/)); } catch { files.set(file, []); } }
    return (files.get(file)[line - 1] || '').trim();
  };
}

/** The folder of the project's own ESLint, found the way node looks for a package. Not NODE_PATH: that is another program's. */
export function findEslint(projectPath) {
  for (let dir = projectPath; ; dir = dirname(dir)) {
    const eslint = join(dir, 'node_modules', 'eslint');
    if (existsSync(join(eslint, 'bin', 'eslint.js'))) return eslint;
    if (dir === dirname(dir)) return null;
  }
}

/** The Ruff to run: the one of the project's virtual environment, else the one on PATH; null when there is none. */
export function findRuff(projectPath) {
  const inVenv = ['.venv', 'venv'].flatMap((v) => [join(projectPath, v, 'bin', 'ruff'), join(projectPath, v, 'Scripts', 'ruff.exe')]).find(existsSync);
  return inVenv || (run('ruff', ['--version'], projectPath).status === 0 ? 'ruff' : null);
}

const TOOLS = {
  eslint: {
    name: 'ESLint',
    files: /\.([cm]?[jt]sx?|vue|svelte)$/i,
    scan(root, files, foundIn) {
      const folders = eslintFolders(root);
      if (folders.length === 0) folders.push(foundIn.includes('/') ? dirname(foundIn) : '');
      const inFolder = (dir) => files?.filter((f) => !dir || f.startsWith(`${dir}/`)).map((f) => (dir ? f.slice(dir.length + 1) : f));
      if (files && folders.every((dir) => inFolder(dir).length === 0)) return null;
      return folders.flatMap((dir) => {
        const cwd = join(root, dir);
        let mine = inFolder(dir);
        if (mine?.length === 0) return [];
        const eslint = findEslint(cwd);
        if (!eslint) throw new Error(t().commands.layerTwo.eslintNotInstalled);
        // before version 9 a file named on the command line is checked even when `eslint .` leaves it out
        if (parseInt(JSON.parse(readFileSync(join(eslint, 'package.json'), 'utf-8')).version, 10) < 9) mine = null;
        const r = run(process.execPath, [join(eslint, 'bin', 'eslint.js'), '--format', 'json', '--no-error-on-unmatched-pattern', '--', ...(mine || ['.'])], cwd);
        return jsonOf(r).flatMap(({ filePath, messages }) => messages
          .filter((m) => m.fatal || m.ruleId) // without a rule it is a remark about the run, such as "File ignored"
          .map((m) => ({ path: filePath, line: m.line || 0, column: m.column || 0, rule: m.fatal ? SYNTAX : m.ruleId, message: m.message })));
      });
    }
  },
  ruff: {
    name: 'Ruff',
    files: /\.(pyi?|ipynb)$/i,
    scan(root, files) {
      const args = ['check', '--no-cache', '--force-exclude', '--exit-zero', '--output-format', 'json', '--', ...(files || ['.'])];
      const ruff = findRuff(root);
      if (!ruff) throw new Error(t().commands.layerTwo.ruffNotInstalled);
      return jsonOf(run(ruff, args, root)).map((m) => ({
        path: m.filename, line: m.location?.row || 0, column: m.location?.column || 0, message: m.message,
        rule: !m.code || m.code === 'invalid-syntax' ? SYNTAX : m.code, cell: m.cell !== null && m.cell !== undefined
      }));
    }
  }
};

/** Which of the two the project uses, with every problem of the whole project, or of `files` alone. */
function scan(projectPath, files = null) {
  const root = realpathSync(projectPath);
  const used = takeInventory(root).layers[1].tools.filter((x) => x.foundIn);
  const textOf = lineReader();
  const results = [];
  for (const [key, tool] of Object.entries(TOOLS)) {
    const foundIn = used.find((x) => x.name === tool.name)?.foundIn;
    if (!foundIn) continue;
    const mine = files?.filter((f) => tool.files.test(f));
    if (mine?.length === 0) { results.push({ key, name: tool.name, nothingToScan: true }); continue; }
    try {
      const wanted = mine && new Set(mine);
      const seen = tool.scan(root, mine && mine.length <= MOST_ARGUMENTS ? mine : null, foundIn);
      if (seen === null) { results.push({ key, name: tool.name, nothingToScan: true }); continue; }
      const problems = seen
        .map((p) => ({ ...p, file: posix(relative(root, resolve(root, p.path))) }))
        .filter((p) => !wanted || wanted.has(p.file))
        .map(({ path, cell, ...p }) => ({ ...p, hash: createHash('sha256').update(cell ? p.message : textOf(path, p.line)).digest('hex').slice(0, 16) }));
      results.push({ key, name: tool.name, problems });
    } catch (error) {
      results.push({ key, name: tool.name, why: error.message });
    }
  }
  return results;
}

/** `{ tools: { eslint: [{ file, rule, hash, count }] } }`. Throws when the file is there and is not that. */
function readBaseline(projectPath) {
  const file = join(projectPath, BASELINE);
  if (!existsSync(file)) return { version: 1, tools: {} };
  const baseline = JSON.parse(readFileSync(file, 'utf-8'));
  const good = baseline?.version === 1 && baseline.tools && Object.values(baseline.tools).every((l) => Array.isArray(l) && l.every((e) => e?.file && e.rule && e.count > 0));
  if (!good) throw new Error('not a record UDS wrote');
  return baseline;
}

function writeBaseline(projectPath, baseline) {
  mkdirSync(join(projectPath, '.uds'), { recursive: true });
  writeFileSync(join(projectPath, BASELINE), `${JSON.stringify(baseline, null, 2)}\n`);
}

const total = (entries) => entries.reduce((sum, e) => sum + e.count, 0);

function entriesOf(problems) {
  const entries = new Map();
  for (const { file, rule, hash } of problems) {
    const id = JSON.stringify([file, rule, hash]);
    entries.set(id, { file, rule, hash, count: (entries.get(id)?.count || 0) + 1 });
  }
  return [...entries.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, e]) => e);
}

/**
 * Splits problems into the ones on record and the new ones. A record for a file that is gone also covers the same line in
 * another file, so moving a file does not bring its old problems back.
 */
export function compare(problems, recorded, fileExists) {
  const left = new Map();
  const add = (id, n) => left.set(id, (left.get(id) || 0) + n);
  for (const e of recorded) add(JSON.stringify(fileExists(e.file) ? [e.file, e.rule, e.hash] : [e.rule, e.hash]), e.count);
  const fresh = [];
  const old = [];
  for (const p of problems) {
    const id = [[p.file, p.rule, p.hash], [p.rule, p.hash]].map((x) => JSON.stringify(x)).find((x) => left.get(x) > 0);
    if (id) { left.set(id, left.get(id) - 1); old.push(p); } else fresh.push(p);
  }
  return { fresh, old };
}

/** What is on record after a scan of everything: old problems that are gone leave it. A file that no longer parses hides its problems, so its record stays. */
function shrunk(recorded, old, problems) {
  const unreadable = new Set(problems.filter((p) => p.rule === SYNTAX).map((p) => p.file));
  return [...entriesOf(old.filter((p) => !unreadable.has(p.file))), ...recorded.filter((e) => unreadable.has(e.file))]
    .sort((a, b) => (JSON.stringify([a.file, a.rule, a.hash]) < JSON.stringify([b.file, b.rule, b.hash]) ? -1 : 1));
}

/** The staged files that still exist, from the project folder. */
function stagedFiles(projectPath) {
  const r = spawnSync('git', ['diff', '--cached', '--name-only', '--relative', '--diff-filter=ACMR', '-z'], { cwd: projectPath, encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(firstLine(r.stderr) || r.error?.message || 'git diff failed');
  return r.stdout.split('\0').filter((f) => f && existsSync(join(projectPath, f)));
}

/** After `uds config set layers.2 on`: put what is there now on record. A record that exists is never made larger. */
export function recordLayerTwo(projectPath) {
  runLayerTwo(projectPath, { on: true, mayWrite: true });
}

/**
 * @param {string} projectPath
 * @param {{on: boolean, commit?: boolean, mayWrite?: boolean, log?: Function, warn?: Function}} opts
 *   commit: look at the staged files only. mayWrite: this run may write the record.
 * @returns {{on: boolean, checked: string[], notChecked: {tool: string, why: string}[], new: object[], old: number}|null} null when the layer is not on
 */
export function runLayerTwo(projectPath, { on, commit = false, mayWrite = false, log = console.log, warn = () => {} }) {
  if (!on) return null;
  const msg = t().commands.layerTwo;
  const say = t().commands.commitOutput;
  const report = { on: true, checked: [], notChecked: [], new: [], old: 0 };
  const cannot = (tool, why, fix) => {
    report.notChecked.push({ tool, why });
    log(chalk.yellow(`  ⚠ [layer-2] ${fill(msg.notChecked, { tool, why })}`));
    warn({ check: 'layer-2', where: tool, what: fill(say.notChecked, { why }), fix });
  };

  let baseline;
  let results;
  try {
    baseline = readBaseline(projectPath);
  } catch (error) {
    cannot(BASELINE, error.message, msg.fixBaseline);
    log();
    return report;
  }
  try {
    results = scan(projectPath, commit ? stagedFiles(projectPath) : null);
  } catch (error) {
    cannot('git', error.message, say.fixGit);
    log();
    return report;
  }
  if (results.length === 0) cannot('ESLint / Ruff', msg.noTool, msg.fixNoTool);

  let changed = false;
  for (const { key, name, problems, why, nothingToScan } of results) {
    const recorded = baseline.tools[key];
    if (nothingToScan) { log(chalk.gray(`  ○ [layer-2] ${fill(msg.nothingStaged, { tool: name })}`)); continue; }
    if (why) { cannot(name, why, fill(msg.fixTool, { tool: name })); continue; }
    if (!recorded) {
      if (!mayWrite) { cannot(name, msg.noRecord, msg.fixNoRecord); continue; }
      baseline.tools[key] = entriesOf(problems);
      changed = true;
      report.checked.push(name);
      report.old += problems.length;
      log(chalk.cyan(`  ℹ [layer-2] ${fill(msg.recorded, { tool: name, count: problems.length, file: BASELINE })}`));
      continue;
    }
    const { fresh, old } = compare(problems, recorded, (f) => existsSync(join(projectPath, f))); // wire:layer-2-reads-the-record
    report.checked.push(name);
    if (mayWrite && !commit) {
      const next = shrunk(recorded, old, problems);
      if (total(next) < total(recorded)) {
        baseline.tools[key] = next;
        changed = true;
        log(chalk.gray(`  ℹ [layer-2] ${fill(msg.shrunk, { tool: name, count: total(recorded) - total(next), file: BASELINE })}`));
      }
    }
    const onRecord = total(baseline.tools[key]);
    report.old += onRecord;
    if (fresh.length === 0) { log(chalk.gray(`  ✓ [layer-2] ${fill(msg.clean, { tool: name, old: onRecord })}`)); continue; }

    log(chalk.yellow(`  ⚠ [layer-2] ${fill(msg.found, { tool: name, count: fresh.length })}`));
    fresh.forEach((p, i) => {
      const where = `${p.file}:${p.line}:${p.column}`;
      const what = `${p.rule}: ${p.message.split('\n')[0]}`;
      const fix = msg.fixes[p.rule] || msg.fixOther; // wire:layer-2-says-how-to-fix
      report.new.push({ tool: name, file: p.file, line: p.line, column: p.column, rule: p.rule, message: p.message, fix });
      warn({ check: 'layer-2', where, what, fix });
      if (i < MOST_SHOWN) log(chalk.gray(`      ${where}  ${what}\n        → ${fix}`));
    });
    if (fresh.length > MOST_SHOWN) log(chalk.gray(`      ${fill(say.andMore, { count: fresh.length - MOST_SHOWN })}`));
    log(chalk.gray(`    ${fill(msg.older, { count: onRecord })}`));
  }
  if (changed) writeBaseline(projectPath, baseline);
  log();
  return report;
}
