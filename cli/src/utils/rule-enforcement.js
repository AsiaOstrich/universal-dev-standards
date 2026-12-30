/**
 * `ruleEnforcement`: a new rule in a file that AI tools load has to say how it is enforced. Off unless the project turned
 * it on (`uds init` asks, `uds config set ruleEnforcement on`); on, a new rule that does not say it blocks the commit.
 *
 * Two answers count: `Enforcement: program (path)`, where the file exists, and `Enforcement: not possible (reason; review
 * YYYY-MM-DD)`. Whether the reason is good, and whether the program stops anything, is for a person to judge.
 */
import { execFileSync } from 'child_process';
import chalk from 'chalk';
import { existsSync, readFileSync, statSync } from 'fs';
import { join, posix } from 'path';
import { t, fill } from '../i18n/messages.js';
import { readSettings, writeSettings } from './project-settings.js';

export const RULE_KEY = 'ruleEnforcement';
const MOST_SHOWN = 20;
const RULE_FILES = [
  /(^|\/)(CLAUDE|CLAUDE\.local|AGENTS|AGENTS\.override|GEMINI)\.md$/i,
  /(^|\/)\.(cursorrules|windsurfrules|clinerules)$/,
  /(^|\/)\.((cursor|claude|windsurf)\/rules|clinerules)\/.+\.mdc?$/,
  /(^|\/)\.github\/(copilot-instructions\.md|instructions\/.+\.md)$/,
  /(^|\/)\.opencode\/instructions\.md$/
];
const RULE_WORDS = /\b(must|never|always|shall|do not|don['’]t|mandatory|forbidden|prohibited)\b|必[須须]|不得|禁止|一律|[務务]必|[絕绝]不|不要|不准|[嚴严]禁|不可(?![靠能逆見见用信避分]|[變变]|[預预])/i;
const ANSWER = /(?:Enforcement|Enforced by|強制方式|强制方式)(?:\*\*|__)?\s*[:：](?:\*\*|__)?\s*([^|]*)/i;
const NOT_A_RULE = /<!--\s*not-a-rule\s*-->/i;
const LIST_ITEM = /^(\s*)(?:[-*+]|\d+[.)、])\s+/;

export const isRuleFile = (path) => RULE_FILES.some((re) => re.test(path));

const indentOf = (line) => line.replace(/\t/g, '    ').search(/\S/);
/** What identifies a rule: its words, without Markdown marks and without the enforcement note. */
const squash = (text) => text.replace(/(?:Enforcement|Enforced by|強制方式|强制方式)(?:\*\*|__)?\s*[:：].*$/gim, '').replace(/^\s*(?:[-*+]|\d+[.)、])\s+/gm, '').replace(/[\s*_`|]+/g, '').toLowerCase();

/**
 * The rules of a file: list items with everything indented below them, table rows, and paragraphs, that hold a rule word.
 * @returns {{line: number, text: string, id: string, answer: string|null}[]} `line` from 1
 */
export function findRules(source) {
  const lines = source.split(/\r?\n/);
  // Text UDS generated and code blocks are not the project's rules. Blank lines keep the numbers right.
  let fence = null;
  let generated = false;
  const kept = lines.map((line) => {
    if (/UDS:STANDARDS:START/.test(line) && !line.includes('`')) generated = true;
    const skip = generated;
    if (/UDS:STANDARDS:END/.test(line) && !line.includes('`')) generated = false;
    if (skip) return '';
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null;
      return '';
    }
    if (mark) { fence = mark; return ''; }
    return line;
  });

  const isHeading = (line) => /^\s{0,3}#{1,6}\s/.test(line);
  const isRow = (line) => /^\s*\|/.test(line);
  /** The first line after the block that starts at `i`. */
  const endOf = (i) => {
    if (isRow(kept[i])) return i + 1;
    const item = LIST_ITEM.exec(kept[i]);
    let end = i + 1;
    for (let j = i + 1; j < kept.length; j++) {
      const line = kept[j];
      if (line.trim() === '') { if (!item) break; continue; }
      if (isHeading(line) || isRow(line)) break;
      if (item ? indentOf(line) <= indentOf(kept[i]) && (LIST_ITEM.test(line) || kept[j - 1].trim() === '') : LIST_ITEM.test(line)) break;
      end = j + 1;
    }
    return end;
  };
  /** The words of the block itself, up to its first nested item. */
  const headOf = (i, end) => {
    let j = i + 1;
    while (j < end && kept[j].trim() !== '' && !LIST_ITEM.test(kept[j])) j++;
    return kept.slice(i, j).join('\n');
  };

  const rules = [];
  for (let i = 0; i < kept.length;) {
    if (kept[i].trim() === '' || isHeading(kept[i])) { i++; continue; }
    const end = endOf(i);
    const head = headOf(i, end);
    const own = head.replace(ANSWER, '');
    if (!RULE_WORDS.test(own) || /^\s*(?:[-*+]\s+)?(?:\*\*|__)?(?:Enforcement|Enforced by|強制方式|强制方式)/i.test(head)) {
      i += head.split('\n').length; // its nested items are looked at one by one
      continue;
    }
    const block = kept.slice(i, end).join('\n');
    // The note may also be the next block, as in "- a rule" followed by "- Enforcement: ...".
    let next = end;
    while (next < kept.length && kept[next].trim() === '') next++;
    const following = next < kept.length && !isHeading(kept[next]) && !isRow(kept[next]) ? headOf(next, endOf(next)) : '';
    const startsWithNote = /^\s*(?:[-*+]\s+)?(?:\*\*|__)?(?:Enforcement|Enforced by|強制方式|强制方式)/i.test(following);
    const answer = ANSWER.exec(block)?.[1] ?? (startsWithNote ? ANSWER.exec(following)?.[1] : undefined);
    if (!NOT_A_RULE.test(block)) rules.push({ line: i + 1, text: own.replace(LIST_ITEM, '').replace(/\s+/g, ' ').trim(), id: squash(own), answer: answer === undefined ? null : answer.trim() });
    i = end;
  }
  return rules;
}

/** Why an answer does not count, or null when it does. `today` is YYYY-MM-DD. */
export function judgeAnswer(answer, { projectPath, today }) {
  if (answer === null || answer === '') return { why: 'missing' };
  if (/^\W*(?:program|script|程式|程序)/i.test(answer)) {
    const path = (/`([^`]+)`/.exec(answer)?.[1] ?? /^\W*(?:program|script|程式|程序)\s*[（(:：]?\s*([^\s（）()，,；;。]+)/i.exec(answer)?.[1] ?? '').trim().replace(/\\/g, '/');
    if (!path) return { why: 'noPath' };
    const clean = posix.normalize(path);
    if (clean.startsWith('..') || clean.startsWith('/') || /^[A-Za-z]:/.test(clean)) return { why: 'outside', path };
    const full = join(projectPath, clean);
    return existsSync(full) && statSync(full).isFile() ? null : { why: 'noFile', path };
  }
  if (/^\W*(?:not possible|cannot|做不到)/i.test(answer)) {
    const date = /\d{4}-\d{2}-\d{2}/.exec(answer)?.[0];
    const reason = answer.replace(/^\W*(?:not possible|cannot|做不到)/i, '').replace(/(?:review(?: by| on)?|複查日?|复查日?)?\s*[:：]?\s*\d{4}-\d{2}-\d{2}/gi, '').replace(/[^\p{L}\p{N}]/gu, '');
    if (reason.length < 4) return { why: 'noReason' };
    if (!date || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) return { why: 'noDate' };
    return date < today ? { why: 'due', date } : null;
  }
  return { why: 'unreadable' };
}

/** How alike two texts are, 0 to 1, by the pairs of characters they share. */
function alike(a, b) {
  const pairs = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) ?? 0) + 1); return m; };
  const [x, y] = [pairs(a), pairs(b)];
  let shared = 0;
  for (const [pair, n] of x) shared += Math.min(n, y.get(pair) ?? 0);
  return (2 * shared) / Math.max(1, a.length + b.length - 2);
}

/** The rules of `now` that `before` did not have, and those that lost their answer. Moving a rule makes it neither. */
export function compareRules(now, before) {
  const left = [...before];
  const take = (index) => left.splice(index, 1)[0];
  const changed = now.filter((rule) => {
    const same = left.findIndex((old) => old.id === rule.id);
    if (same < 0) return true;
    rule.before = take(same);
    return false;
  });
  const added = [];
  for (const rule of changed) {
    let best = -1;
    let score = 0.6;
    left.forEach((old, i) => { const s = alike(old.id, rule.id); if (s >= score) { score = s; best = i; } });
    if (best >= 0) rule.before = take(best); else added.push(rule);
  }
  return { added, lost: now.filter((rule) => rule.before?.answer && rule.answer === null) };
}

const git = (cwd, args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
const list = (cwd, args) => git(cwd, args).split('\0').filter((path) => path && isRuleFile(path));
const resolves = (cwd, ref) => { try { git(cwd, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]); return true; } catch { return false; } };

/** @returns {{on: boolean, missing?: object[], stale?: object[], blocked: boolean, notChecked?: string}|null} null when it is off */
export function runRuleEnforcement(projectPath, { commit = false, now = new Date(), log = console.log, warn = () => {} } = {}) {
  const m = t().commands.ruleEnforcement;
  const say = t().commands.commitOutput;
  const notChecked = (why, fix) => {
    log(chalk.yellow(`  ⚠ [rules] ${fill(m.notChecked, { why })}`));
    log();
    warn({ check: 'rules', where: RULE_KEY, what: fill(say.notChecked, { why }), fix });
    return { on: true, blocked: false, notChecked: why };
  };
  let settings;
  try { settings = readSettings(projectPath); } catch (error) { return notChecked(`.uds/config.json: ${error.message}`, m.fixSettings); }
  if (settings[RULE_KEY] !== true) return null;

  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  let missing;
  let stale;
  try {
    git(projectPath, ['rev-parse', '--git-dir']);
    if (!resolves(projectPath, 'HEAD')) return notChecked(m.noCommitYet, m.fixFirstCommit);
    const files = [...new Set(commit ? list(projectPath, ['ls-files', '-z']) : list(projectPath, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']))];
    const rules = [];
    for (const file of files) {
      if (!commit && !existsSync(join(projectPath, file))) continue;
      const text = commit ? git(projectPath, ['show', `:./${file}`]) : readFileSync(join(projectPath, file), 'utf-8');
      for (const rule of findRules(text)) rules.push({ file, ...rule });
    }
    const before = [];
    // In a merge the other side's rules are not new either.
    for (const ref of ['HEAD', 'MERGE_HEAD'].filter((r) => r === 'HEAD' || resolves(projectPath, r))) {
      for (const file of list(projectPath, ['ls-tree', '-r', '-z', '--name-only', ref])) before.push(...findRules(git(projectPath, ['show', `${ref}:./${file}`])));
    }
    const { added, lost } = compareRules(rules, before);
    const judge = (rule) => ({ file: rule.file, line: rule.line, text: rule.text, ...judgeAnswer(rule.answer, { projectPath, today }) });
    missing = [...added, ...lost].map(judge).filter((r) => r.why);
    const fresh = new Set([...added, ...lost]);
    stale = rules.filter((rule) => !fresh.has(rule) && rule.answer).map(judge).filter((r) => ['due', 'noFile'].includes(r.why));
  } catch (error) {
    return notChecked(String(error.stderr || error.message).trim().split('\n')[0], say.fixGit);
  }

  const line = (r) => `${r.file}:${r.line}  ${r.text.length > 70 ? `${r.text.slice(0, 70)}…` : r.text}`;
  const reason = (r) => fill(m.why[r.why], { path: r.path ?? '', date: r.date ?? '' });
  const show = (rows, colour) => {
    for (const r of rows.slice(0, MOST_SHOWN)) log(chalk[colour](`      ${line(r)}\n        ${reason(r)}`));
    if (rows.length > MOST_SHOWN) log(chalk.gray(`      ${fill(say.andMore, { count: rows.length - MOST_SHOWN })}`));
  };
  if (missing.length > 0) {
    log(chalk.red(`  ✗ [rules] ${fill(m.found, { count: missing.length })}`));
    show(missing, 'red');
    log(chalk.gray(`      → ${m.fix.join('\n        ')}`));
  } else log(chalk.gray(`  ✓ [rules] ${m.clean}`));
  if (stale.length > 0) {
    log(chalk.yellow(`  ⚠ [rules] ${fill(m.stale, { count: stale.length })}`));
    show(stale, 'yellow');
    for (const r of stale) warn({ check: 'rules', where: `${r.file}:${r.line}`, what: reason(r), fix: m.fixStale });
  }
  log();
  return { on: true, missing, stale, blocked: missing.length > 0 };
}

/** Record the choice, keeping every other setting. */
export function recordRuleChoice(projectPath, on) {
  writeSettings(projectPath, { ...readSettings(projectPath), [RULE_KEY]: on });
}

/** `uds config get ruleEnforcement` */
export function showRuleEnforcement(projectPath) {
  try { console.log(readSettings(projectPath)[RULE_KEY] === true ? 'on' : 'off'); } catch { console.log('off'); }
}

/** `uds config set ruleEnforcement on|off` */
export function setRuleEnforcement(projectPath, value) {
  const m = t().commands.ruleEnforcement;
  const on = { on: true, true: true, off: false, false: false }[String(value).toLowerCase()];
  const refuse = (text) => { console.error(chalk.red(text)); process.exitCode = 1; };
  if (on === undefined) return refuse(m.badValue);
  try {
    recordRuleChoice(projectPath, on);
  } catch (error) {
    return refuse(t().endingTable.unreadable.replace('{why}', () => error.message));
  }
  console.log(chalk.green(on ? m.turnedOn : m.turnedOff));
}
