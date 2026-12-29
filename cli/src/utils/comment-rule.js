/**
 * `uds config set commentRule on`: warn about comments this change adds. Off by default, because some projects want them.
 *
 * Only comments that fill whole lines, in JavaScript, TypeScript and Python, and only lines this change adds. Left out:
 * instructions to tools (`eslint-disable`, `noqa`), licence notices, and documentation (JSDoc blocks, `///`, docstrings).
 * It warns and never blocks.
 */
import { execFileSync } from 'child_process';
import chalk from 'chalk';
import { readFileSync } from 'fs';
import { join } from 'path';
import { t, fill } from '../i18n/messages.js';
import { readSettings, writeSettings } from './project-settings.js';

export const COMMENT_KEY = 'commentRule';
const MOST_SHOWN = 20;
const C_LIKE = /\.([cm]?[jt]sx?)$/i;
const PYTHON = /\.pyi?$/i;
const TO_TOOLS = /^(!|eslint\b|globals? \w+|(prettier|biome|oxlint|tslint|jshint|jslint|cspell|spell-checker|webpack\w*|vite|pyright|mypy|ruff|pylint|flake8|fmt|yapf|isort|type|coding)[-:=]|(istanbul|c8|v8) ignore|@(ts-|jsx|jest|vitest|vite|type)|<reference|[#@]? *sourceMappingURL|[#@]__PURE__|noqa\b|nosec\b|noinspection\b|pragma\b|#?(end)?region\b|falls? ?through\b|-\*-)/i;
const LICENCE = /copyright|licen[sc]e|SPDX-|\(c\) ?\d{4}/i;

/**
 * The comments of a file that this rule is about.
 * @returns {{start: number, end: number, text: string}[]} line numbers from 1
 */
export function findComments(text, file) {
  const python = PYTHON.test(file);
  if (!python && !C_LIKE.test(file)) return [];
  const found = [];
  let run = null;
  let block = null;
  let inString = null;
  const close = (c) => { if (c && !c.exempt && !LICENCE.test(c.all)) found.push({ start: c.start, end: c.end, text: c.text }); };
  text.split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1;
    const line = raw.trim();
    if (block) {
      block.all += `\n${line}`;
      block.end = n;
      if (line.includes('*/')) { close(block); block = null; }
      return;
    }
    const marker = python ? '#' : '//';
    if (!inString && line.startsWith(marker)) {
      const body = line.slice(marker.length);
      const words = body.trim();
      const exempt = (n === 1 && line.startsWith('#!')) || (!python && body.startsWith('/')) || TO_TOOLS.test(words);
      if (exempt) { close(run); run = null; return; }
      if (words === '' && !run) return;
      if (run) { run.end = n; run.all += `\n${words}`; } else run = { start: n, end: n, text: words, all: words };
      return;
    }
    close(run);
    run = null;
    if (!inString && !python && line.startsWith('/*')) {
      const words = line.replace(/^\/\*+/, '').replace(/\*\/.*$/, '').trim();
      const after = line.includes('*/') ? line.slice(line.indexOf('*/') + 2).trim() : null;
      const comment = { start: n, end: n, text: words, all: line, exempt: line.startsWith('/**') || TO_TOOLS.test(words) };
      if (after === null) block = comment;
      else if (after === '') close(comment);
      return;
    }
    // a line inside a template literal or a triple-quoted string is text, not a comment
    for (const mark of python ? raw.match(/"""|'''/g) || [] : raw.replace(/\\./g, '').match(/`/g) || []) {
      if (inString === null) inString = mark;
      else if (inString === mark) inString = null;
    }
  });
  close(run);
  return found;
}

const git = (cwd, args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });

/** `Map<file, Set<line>>`: the lines this change adds. A commit looks at what is staged, a run by hand at everything since HEAD. */
function addedLines(projectPath, commit) {
  const diff = git(projectPath, ['diff', ...(commit ? ['--cached'] : ['HEAD']), '--relative', '-U0', '-M', '--no-color', '--no-ext-diff', '--src-prefix=a/', '--dst-prefix=b/']);
  const added = new Map();
  let lines = null;
  let left = 0;
  for (const line of diff.split('\n')) {
    if (left > 0 && /^[+-]/.test(line)) { left--; continue; }
    if (line.startsWith('+++ ')) {
      const file = line.startsWith('+++ b/') ? line.slice(6).replace(/\t$/, '') : null;
      lines = file ? new Set() : null;
      if (file) added.set(file, lines);
    }
    const hunk = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!hunk) continue;
    const count = hunk[3] === undefined ? 1 : Number(hunk[3]);
    left = (hunk[1] === undefined ? 1 : Number(hunk[1])) + count;
    for (let i = 0; i < count; i++) lines?.add(Number(hunk[2]) + i);
  }
  return added;
}

/** @returns {{on: boolean, comments?: {file: string, line: number, text: string}[], notChecked?: string}|null} null when the rule is not on */
export function runCommentRule(projectPath, { commit = false, log = console.log, warn = () => {} } = {}) {
  let on = false;
  try { on = readSettings(projectPath)[COMMENT_KEY] === true; } catch { /* `uds check` reports nothing for a file it cannot read, as for the other settings in it */ }
  if (!on) return null;
  const m = t().commands.commentRule;
  const say = t().commands.commitOutput;
  let byFile;
  try {
    byFile = [...addedLines(projectPath, commit)].map(([file, lines]) => {
      if (!C_LIKE.test(file) && !PYTHON.test(file)) return [file, []];
      const text = commit ? git(projectPath, ['show', `:./${file}`]) : readFileSync(join(projectPath, file), 'utf-8');
      return [file, findComments(text, file).filter((c) => { for (let n = c.start; n <= c.end; n++) if (lines.has(n)) return true; return false; })];
    }).filter(([, comments]) => comments.length > 0);
  } catch (error) {
    const why = String(error.stderr || error.message).trim().split('\n')[0];
    log(chalk.yellow(`  ⚠ [comment] ${fill(m.notChecked, { why })}`));
    warn({ check: 'comment', where: 'git', what: fill(say.notChecked, { why }), fix: say.fixGit });
    log();
    return { on: true, notChecked: why };
  }
  const comments = byFile.flatMap(([file, list]) => list.map((c) => ({ file, line: c.start, text: c.text })));
  if (comments.length === 0) log(chalk.gray(`  ✓ [comment] ${m.clean}`));
  else {
    log(chalk.yellow(`  ⚠ [comment] ${fill(m.found, { count: comments.length })}`));
    for (const c of comments.slice(0, MOST_SHOWN)) log(chalk.gray(`      ${c.file}:${c.line}  ${c.text.slice(0, 80)}`));
    if (comments.length > MOST_SHOWN) log(chalk.gray(`      ${fill(say.andMore, { count: comments.length - MOST_SHOWN })}`));
    log(chalk.gray(`      → ${m.fix}`));
    for (const [file, list] of byFile) warn({ check: 'comment', where: `${file}:${list[0].start}`, what: fill(m.inFile, { count: list.length }), fix: m.fix });
  }
  log();
  return { on: true, comments };
}

/** `uds config get commentRule` */
export function showCommentRule(projectPath) {
  try { console.log(readSettings(projectPath)[COMMENT_KEY] === true ? 'on' : 'off'); } catch { console.log('off'); }
}

/** `uds config set commentRule on|off` */
export function setCommentRule(projectPath, value) {
  const m = t().commands.commentRule;
  const on = { on: true, true: true, off: false, false: false }[String(value).toLowerCase()];
  const refuse = (text) => { console.error(chalk.red(text)); process.exitCode = 1; };
  if (on === undefined) return refuse(m.badValue);
  try {
    writeSettings(projectPath, { ...readSettings(projectPath), [COMMENT_KEY]: on });
  } catch (error) {
    return refuse(t().endingTable.unreadable.replace('{why}', () => error.message));
  }
  console.log(chalk.green(on ? m.turnedOn : m.turnedOff));
}
