/**
 * Reads the architecture decision records in `docs/adr/` and says which required items are not written, and which decisions
 * are due for a look back. adr-standards has the template these labels come from.
 *
 * It judges presence only. Whether a stated objection is a strong one is for a reader.
 */

import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { t } from '../i18n/messages.js';

export const RECORD_DIR = 'docs/adr';

/** The labels of the template: English, Traditional Chinese, Simplified Chinese. */
const LABELS = {
  reversibility: ['reversibility', '能不能回頭', '能不能回头'],
  cause: ['most likely cause of failure', '最可能的失敗原因', '最可能的失败原因'],
  leadsTo: ['what that leads to', '接著會引起什麼', '接着会引起什么'],
  objection: ['strongest objection', '最強的反對意見', '最强的反对意见'],
  whyStill: ['why we still choose this', '為什麼仍然這樣選', '为什么仍然这样选'],
  assumptions: ['assumptions', '靠哪些假設', '靠哪些假设'],
  expected: ['expected result', '預期結果', '预期结果'],
  reviewOn: ['review on', '回頭看的日期', '回头看的日期'],
  actual: ['actual result', '實際結果', '实际结果'],
  verdict: ['verdict', '判斷檢討', '判断检讨'],
  status: ['status', '狀態', '状态']
};
const REQUIRED = ['cause', 'leadsTo', 'objection', 'whyStill', 'assumptions', 'expected', 'reviewOn'];
const KEY_OF = new Map(Object.entries(LABELS).flatMap(([key, names]) => names.map((name) => [name, key])));

const HARD = /\b(hard|difficult|irreversible|one-way|cannot|can't|not)\b|不容易|不能|不可|難|难|無法|无法|單向|单向/i;
const EASY = /\b(easy|easily|reversible|two-way)\b|不難|不难|容易|可以|雙向|双向/i;
const HARD_TO_UNDO = /\b(?:delet(?:e[sd]?|ing|ion)|drop(?:s|ped|ping)?\s+(?:the\s+)?(?:table|column|database)|migrat(?:e[sd]?|ing|ions?)|public\s+(?:api|interface|endpoint)s?)\b|刪除|删除|遷移|迁移|公開介面|公开接口/i;
const VERDICT = /wrong call|right call|as expected|判斷錯|判断错|判斷沒錯|判断没错|符合預期|符合预期/i;
const RETIRED = /^(?:deprecated|superseded|已棄用|已弃用|已取代|被取代|已被)/i;

const plain = (text) => text.replace(/[*_`]/g, '').trim();
/** Not an answer: empty, the template's own `[placeholder]`, or a word that says it is still to be written. */
const unwritten = (text) => !text || /^(?:\[[^\]]*\][\s–—-]*)+$/.test(text) || /^(?:tbd|todo|n\/a|none|-+|待定|待補|待补|無|无)\W*$/i.test(text);

const endsValue = (line, indent) => !line.trim() || (/^\s*[-*+]\s/.test(line) && line.search(/\S/) <= indent);

/**
 * The labelled values of one record. A label is a `- **Label**: value` line, or a heading. Once a value has begun it ends
 * at a blank line or at the next item of the same list, so the text after it is not read as part of the answer.
 * Code fences and HTML comments are not part of the record.
 */
export function readFields(markdown) {
  const text = markdown.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^ {0,3}(```|~~~)[\s\S]*?^ {0,3}\1.*$/gm, '');
  const fields = {};
  let open = null;
  let indent = 0;
  for (const line of text.split('\n')) {
    const heading = line.match(/^#{1,6}\s+(.*?)\s*#*$/);
    const label = heading ? null : line.match(/^\s*(?:[-*+]\s+)?([^:：]{1,60}?)\s*[:：](.*)$/);
    const key = KEY_OF.get(plain((heading ?? label)?.[1] ?? '').toLowerCase());
    if (key && !(key in fields)) {
      open = key;
      indent = line.search(/\S/);
      fields[key] = heading ? '' : plain(label[2]);
    } else if (heading || key || (open && fields[open] && endsValue(line, indent))) {
      open = null;
    } else if (open) {
      fields[open] = `${fields[open]} ${plain(line.replace(/^\s*[-*+]\s+/, ''))}`.trim();
    }
  }
  return { fields, text };
}

/** `hard`, `easy`, or null when it says neither. Only the answer counts, not the explanation behind the dash or comma. */
function reversibilityOf(value) {
  const answer = value.split(/\s[-–—]\s|[—–,，。;；(（.]/)[0];
  if (/不難|不难/.test(answer)) return 'easy';
  if (HARD.test(answer)) return 'hard';
  return EASY.test(answer) ? 'easy' : null;
}

/** The day a value starts with, or null when that is not a day of the calendar. */
function dayOf(value) {
  const day = value.match(/^\d{4}-\d{2}-\d{2}(?!\d)/)?.[0];
  if (!day) return null;
  const parsed = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(day) ? day : null;
}

/**
 * What one record leaves out at this level.
 * @returns {{missing: string[], badDate: string|null, confirm: string|null}} `confirm` is the word that makes "easy" doubtful
 */
export function judgeRecord(markdown, level) {
  const { fields, text } = readFields(markdown);
  const none = { missing: [], badDate: null, confirm: null };
  if (RETIRED.test(fields.status ?? '')) return none;
  const said = unwritten(fields.reversibility ?? '') ? null : reversibilityOf(fields.reversibility);
  const missing = said ? [] : ['reversibility'];
  if (said === 'hard' || level === 'every') missing.push(...REQUIRED.filter((key) => unwritten(fields[key] ?? '')));
  const reviewOn = fields.reviewOn ?? '';
  const word = said === 'easy' ? text.match(HARD_TO_UNDO)?.[0] : null;
  return {
    missing,
    badDate: !unwritten(reviewOn) && !dayOf(reviewOn) ? reviewOn : null,
    // Named in the answer itself ("Easy - the migration has a tested way back"): the author has already thought about it.
    confirm: word && !HARD_TO_UNDO.test(fields.reversibility) ? word : null
  };
}

/** A decision whose look-back date has come, or whose result is written without saying what it shows. */
export function lookBack(markdown, today) {
  const { fields } = readFields(markdown);
  if (RETIRED.test(fields.status ?? '')) return null;
  if (!unwritten(fields.actual ?? '')) return !unwritten(fields.verdict ?? '') && VERDICT.test(fields.verdict) ? null : { kind: 'verdict' };
  const on = dayOf(fields.reviewOn ?? '');
  if (!on || on > today) return null;
  return { kind: 'due', on, expected: unwritten(fields.expected ?? '') ? '-' : fields.expected };
}

/** The records of a project, sorted: every Markdown file under `docs/adr/` except the index and templates. */
function readRecords(projectPath) {
  const root = join(projectPath, RECORD_DIR);
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.md$/i.test(e.name) && !/^(?:readme|index|.*template.*)\.md$/i.test(e.name))
    .map((e) => join(e.parentPath, e.name))
    .map((file) => ({ path: file.slice(projectPath.length + 1).replace(/\\/g, '/'), content: readFileSync(file, 'utf-8') }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

const fingerprint = (content) => createHash('sha256').update(content.replace(/\r\n?/g, '\n')).digest('hex').slice(0, 16);

export function fingerprintRecords(projectPath) {
  return Object.fromEntries(readRecords(projectPath).map((r) => [r.path, fingerprint(r.content)]));
}

const localDay = (now) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/**
 * The lines `uds check` prints. Information only: no verdict, no exit code. Silent when the switch is off or was never
 * recorded, and when there is nothing to judge and nothing due.
 */
export function printDecisionRecords(projectPath, choice, now = new Date(), { warn = () => {} } = {}) {
  if (!choice || choice.level === 'off') return;
  const msg = t().decisionRecords;
  const say = t().commands.commitOutput;
  let records;
  try {
    records = readRecords(projectPath);
  } catch (error) {
    console.log(chalk.yellow(msg.couldNotLook.replace('{why}', error.message)));
    warn({ check: 'decision-records', where: 'docs/adr', what: say.notChecked.replace('{why}', () => error.message), fix: say.fixRead });
    return;
  }
  const judged = records.filter((r) => choice.existing?.[r.path] !== fingerprint(r.content));
  const problems = judged.flatMap(({ path, content }) => {
    const { missing, badDate, confirm } = judgeRecord(content, choice.level);
    return [
      ...(missing.length ? [msg.missing.replace('{file}', path).replace('{items}', missing.map((key) => msg.items[key]).join(msg.comma))] : []),
      ...(badDate ? [msg.badDate.replace('{file}', path).replace('{value}', badDate)] : []),
      ...(confirm ? [msg.confirm.replace('{file}', path).replace('{word}', confirm)] : [])
    ];
  });
  const today = localDay(now);
  const reviews = records.flatMap(({ path, content }) => {
    const back = lookBack(content, today); // wire:decision-look-back
    if (!back) return [];
    return [(back.kind === 'due' ? msg.due.replace('{on}', back.on).replace('{expected}', back.expected) : msg.noVerdict).replace('{file}', path)];
  });
  if (judged.length === 0 && reviews.length === 0) return;
  const paint = problems.length || reviews.length ? chalk.yellow : chalk.gray;
  if (judged.length) console.log(paint(msg.head.replace('{count}', judged.length).replace('{open}', problems.length)));
  for (const line of [...problems, ...reviews]) console.log(chalk.yellow(`  - ${line}`));
  if (reviews.length) console.log(chalk.gray(`  ${msg.howToReview}`));
  for (const line of problems) {
    const { path } = judged.find((r) => line.startsWith(r.path)); // every message starts with the file
    warn({ check: 'decision-records', where: path, what: line.slice(path.length).replace(/^\s*[:：]\s*/, ''), fix: say.fixRecord });
  }
  console.log();
}
