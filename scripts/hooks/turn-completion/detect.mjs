/**
 * Shared text preparation and pack runner for the turn-completion check.
 *
 * The language-specific part lives in ./locales/<id>.js. This file holds only
 * what is true of every language, so that adding a language cannot accidentally
 * change the behaviour of the ones already shipped.
 *
 * @see core/turn-completion-integrity.md (R7)
 */

/**
 * Remove the parts of a message that quote a pattern rather than enact it.
 *
 * Every exclusion here was added because its absence produced a false block:
 * a detector reliably matches the text that documents it. Fenced code, inline
 * backticks and markdown table rows are all places where an example of a
 * commitment gets written down without anyone committing to anything.
 *
 * @param {string} text
 * @returns {string}
 */
export function stripNonProse(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('|'))
    .filter((line) => !line.trimStart().startsWith('>'))
    .join('\n')
    .replace(/`[^`\n]*`/g, ' ');
}

/** Split into paragraphs on blank lines. */
export function splitParagraphs(text) {
  return text.split(/\n\s*\n/).filter((p) => p.trim());
}

/**
 * Split into sentences.
 *
 * Judgement is made per sentence, never per paragraph: a negated clause
 * followed by a real commitment produces exactly one paragraph-level match,
 * and the negation swallows the commitment.
 */
export function splitSentences(text) {
  return text.split(/[.!?。！？\n]+/).filter((s) => s.trim());
}

/**
 * Did the human ask for the turn to end?
 *
 * 🔴 The check reads only the agent's final message, so a turn that ends
 * because the human said "pause, I'm going home" is indistinguishable from one
 * that ends on an abandoned commitment — the agent's words are the same in both.
 * Measured 2026-09-08: the first real firing after shipping was exactly this.
 *
 * A user-directed stop is the one legitimate ending the message-only design
 * cannot represent, so the check has to look at the other side of the exchange.
 *
 * @param {string} text - the human's most recent message
 * @param {Array<{isStopRequest: (t: string) => boolean}>} packs
 * @returns {boolean}
 */
export function userAskedToStop(text, packs) {
  if (!text || !text.trim()) return false;
  return packs.some((p) => typeof p.isStopRequest === 'function' && p.isStopRequest(text));
}

/**
 * Run every locale pack over one message.
 *
 * All packs run, and any one of them firing is enough. A bilingual transcript
 * is the normal case, not the exception, and asking the adopter to configure
 * which language they write in is a knob that will be set wrong.
 *
 * @param {string} text - the assistant's final message
 * @param {Array<{id: string, isCommitment: (s: string) => boolean, isAsking: (t: string) => boolean}>} packs
 * @returns {{ fired: boolean, packId: string|null, sentence: string|null }}
 */
export function detectCommitment(text, packs) {
  const body = stripNonProse(withoutBlockerList(text, packs)); // wire:commitment-skips-blocker-list

  for (const paragraph of splitParagraphs(body)) {
    // A commitment that shares a paragraph with a request for information is
    // conditional ("give me X and I will do Y"), not an unkept promise.
    // Stopping there is correct behaviour, and blocking it teaches the adopter
    // to uninstall the hook.
    const asking = packs.some((p) => p.isAsking(paragraph));
    if (asking) continue;

    for (const sentence of splitSentences(paragraph)) {
      for (const pack of packs) {
        if (pack.isCommitment(sentence)) {
          return { fired: true, packId: pack.id, sentence: sentence.trim().slice(0, 160) };
        }
      }
    }
  }
  return { fired: false, packId: null, sentence: null };
}

const BULLET = /^\s*(?:[-*+]|\d+[.)、])\s+\S/;

/**
 * Drop the items of an itemized blocker list (R12), so "deploy — waits on your key, then I will run it" is not read as
 * an unkept promise.
 *
 * An item is dropped only when its list has two or more items, the message has no "the rest is done" phrase, and the
 * item itself, or the paragraph that introduces the list, says who is waited on. An item that says it waits on nobody is
 * kept: a promise in it is work that can be done now.
 */
export function withoutBlockerList(text, packs) {
  const rules = packs.map((p) => p.list).filter(Boolean);
  const any = (key, s) => rules.some((r) => r[key].test(s));
  if (rules.length === 0 || any('vague', text)) return text;
  const lines = text.split('\n');
  const names = (s) => any('waits', rules.reduce((out, r) => out.replace(r.scaffolding, ' '), s));
  const drop = new Set();
  for (let i = 0; i < lines.length; i++) {
    if (!BULLET.test(lines[i])) continue;
    const items = [];
    let j = i;
    for (; j < lines.length && (BULLET.test(lines[j]) || !lines[j].trim()); j++) if (lines[j].trim()) items.push(j);
    let k = i - 1;
    while (k >= 0 && !lines[k].trim()) k--;
    const introduced = k >= 0 && names(lines[k]);
    if (items.length >= 2) {
      for (const n of items) if (!any('nobody', lines[n]) && (introduced || names(lines[n]))) drop.add(n);
    }
    i = j - 1;
  }
  return lines.filter((_, n) => !drop.has(n)).join('\n');
}

const plain = (cell) => cell.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`_]/g, '').trim();

/** Markdown tables outside code fences: header cells, data rows, and the index of the line after the table. */
function tablesIn(lines) {
  const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
  const isRow = (line) => (line ?? '').trim().startsWith('|');
  const tables = [];
  for (let i = 0; i < lines.length; i++) {
    if (!isRow(lines[i]) || !/^\|[\s:|-]*-[\s:|-]*$/.test((lines[i + 1] ?? '').trim())) continue;
    let end = i + 2;
    while (isRow(lines[end])) end++;
    tables.push({ header: cells(lines[i]).map(plain), rows: lines.slice(i + 2, end).map(cells), end });
    i = end - 1;
  }
  return tables;
}

/**
 * What is wrong with the way this message ends (R13), or null.
 *
 * It judges the shape only: whether a row is true, or still true, cannot be seen from here. A message in a language no
 * pack recognises has no problem, because the column names would be a guess.
 *
 * @returns {{ packId: string, problems: string[], template: string } | null}
 */
export function endingProblem(text, packs) {
  const able = packs.filter((p) => p.table);
  const lines = text.replace(/```[\s\S]*?```/g, ' ').split('\n');
  const prose = lines.join('\n');
  const tables = tablesIn(lines);
  const matches = (header, pack) => header.length === 3 && pack.table.columns.every((name, i) => header[i].toLowerCase() === name.toLowerCase());

  let table = null;
  let pack = null;
  for (const candidate of tables) {
    const owner = able.find((p) => matches(candidate.header, p));
    if (owner) { table = candidate; pack = owner; } // the last one: an ending is at the end
  }
  if (!table) {
    pack = able.find((p) => p.table.speaks(prose));
    if (!pack || able.some((p) => p.table.nothingLeft.test(prose))) return null;
    const near = tables.find((c) => c.header.some((h) => able.some((p) => p.table.whoColumn.test(h))));
    const want = pack.table.columns.join(' | ');
    return {
      packId: pack.id,
      template: pack.table.template,
      problems: [near
        ? `the columns are "${near.header.join(' | ')}"; they must be exactly "${want}"`
        : 'there is no table saying who each remaining item waits on'],
    };
  }

  const problems = [];
  const { you, limits, others, columns } = pack.table;
  if (table.rows.length === 0) problems.push('the table has no rows');
  let otherSeen = false;
  table.rows.forEach((row, i) => {
    const where = `row ${i + 1} ("${plain(row[0] ?? '').slice(0, 30)}")`;
    if (row.length !== 3) { problems.push(`${where} has ${row.length} cells, not 3`); return; }
    const who = plain(row[1]);
    if (!/[\p{L}\p{N}]/u.test(who)) problems.push(`${where} does not say who it waits on`);
    if (you.test(who)) {
      if (otherSeen) problems.push(`${where} waits on the user but is below a row that does not; move it to the top`);
      if (!row[1].includes('**')) problems.push(`${where} waits on the user; make "${columns[1]}" bold`);
    } else otherSeen = true;
    row.forEach((cell, c) => {
      const length = [...plain(cell)].length;
      if (length > limits[c]) problems.push(`${where}: "${columns[c]}" has ${length} characters, the limit is ${limits[c]}`);
    });
  });
  if (!others.test(lines.slice(table.end).join('\n'))) {
    problems.push('no line after the table says whether there is other open work that is not listed');
  }
  return problems.length > 0 ? { packId: pack.id, problems, template: pack.table.template } : null;
}

/** Matches a line that is, or starts with, one of these headings: `## X`, `**X**`, `**X:** text`, `X: text`, or X alone. */
function headingLine(names) {
  return new RegExp(`^\\s*(?:#{1,6}\\s+)?(?:(?:[-*+]|\\d+[.)、])\\s*)?(?:\\*\\*|__)?\\s*(?:${names.join('|')})\\s*[?？]?\\s*(?:[:：]|\\*\\*|__|$)(.*)$`, 'i');
}

/**
 * What is wrong with the three parts of this message (R14), or null: what was done, whether anything is broken, what the
 * user needs to do, in that order, and before the ending table when that is asked for.
 *
 * The headings are a closed list per language; nothing is guessed. Whether a part is true, or says enough, cannot be
 * seen from here. A message in a language no pack recognises has no problem.
 *
 * @returns {{ packId: string, problems: string[], template: string } | null}
 */
export function reportProblem(text, packs, { tableOn = true } = {}) {
  const able = packs.filter((p) => p.report && p.table);
  const lines = text.replace(/```[\s\S]*?```/g, ' ').split(/\r?\n/);
  const found = able.map((pack) => {
    const heads = pack.report.parts.map((part) => headingLine(part.headings));
    return { pack, at: heads.map((re) => lines.flatMap((line, i) => (re.test(line) ? [i] : []))), heads };
  });
  const score = (f) => f.at.filter((a) => a.length > 0).length;
  const best = found.reduce((a, b) => (score(b) > score(a) ? b : a), found[0]);
  const chosen = best && score(best) > 0 ? best : found.find((f) => f.pack.table.speaks(lines.join('\n')));
  if (!chosen) return null;

  const { pack, at, heads } = chosen;
  const { parts, template } = pack.report;
  const problem = (problems) => ({ packId: pack.id, problems, template });
  const missing = parts.filter((_, i) => at[i].length === 0);
  if (missing.length > 0) return problem(missing.map((part) => `there is no part "${part.headings[0]}"`));

  // The last complete set, read backwards: an ending is at the end.
  const start = [];
  let before = Infinity;
  for (let i = parts.length - 1; i >= 0; i--) {
    before = at[i].filter((n) => n < before).pop() ?? -1;
    start[i] = before;
  }
  const names = parts.map((part) => `"${part.headings[0]}"`).join(', ');
  if (start.includes(-1)) return problem([`the parts are not in this order: ${names}`]);

  const table = tablesIn(lines).filter((c) => able.some((p) => c.header.length === 3
    && p.table.columns.every((name, i) => name.toLowerCase() === c.header[i].toLowerCase()))).pop();
  const tableAt = table ? table.end - table.rows.length - 2 : -1;
  const problems = [];
  if (tableOn && table && tableAt < start.at(-1)) problems.push(`the table of who each item waits on must come after "${parts.at(-1).headings[0]}"`);
  parts.forEach((part, i) => {
    let end = start[i + 1] ?? (tableAt > start[i] ? tableAt : lines.length);
    if (end === tableAt) {
      // The line that introduces the table belongs to the table.
      let last = end - 1;
      while (last > start[i] && !lines[last].trim()) last--;
      if (last > start[i] && /[:：]\W*$/.test(lines[last])) end = last;
    }
    const body = [heads[i].exec(lines[start[i]])[1], ...lines.slice(start[i] + 1, end)].join('\n');
    if (!/[\p{L}\p{N}]/u.test(body)) problems.push(`"${part.headings[0]}" says nothing`);
  });
  return problems.length > 0 ? problem(problems) : null;
}
