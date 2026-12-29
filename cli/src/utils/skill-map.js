/**
 * One line in Claude Code's instruction file saying which skill is for which kind of work.
 *
 * It is the last line of the UDS block, and the one line there that is the adopter's to change: the block is rewritten
 * whole by an update, so what stands in the file is read first and carried over. The line holds a fingerprint of its
 * own text, which is how an edited one is told from the one UDS wrote; a deleted one leaves an "off" mark behind.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const TOOL = 'claude-code';
const OFF = '<!-- uds:skill-map off -->';
const LINE = /^(.*?) ?<!-- uds:skill-map (off|[0-9a-f]{8})\b[^\r\n]*?-->[^\S\r\n]*(?=\r?$)/m;

/** The skills this line was measured with, less the one UDS does not ship. */
const WORK = [
  ['commit-standards', { en: 'commit message', 'zh-tw': '寫提交訊息', 'zh-cn': '写提交信息' }],
  ['checkin-assistant', { en: 'check before a commit', 'zh-tw': '提交前檢查', 'zh-cn': '提交前检查' }],
  ['plan', { en: 'task plan', 'zh-tw': '任務計畫', 'zh-cn': '任务计划' }],
  ['sweep', { en: 'leftover debug code', 'zh-tw': '清除除錯殘留', 'zh-cn': '清除调试残留' }],
  ['spec-driven-dev', { en: 'spec', 'zh-tw': '規格', 'zh-cn': '规格' }]
];
const FRAME = {
  en: ['Which skill for which work: ', '; ', '.', 'effect not measured; you may edit or delete this line'],
  'zh-tw': ['技能對照：', '；', '。', '效果未量測；這一行可以自己改或刪'],
  'zh-cn': ['技能对照：', '；', '。', '效果未测量；这一行可以自己改或删']
};

const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 8);

/** The line for these installed skills, or '' when it would name none. */
export function skillMapLine(installed, language) {
  const lang = FRAME[language] ? language : 'en';
  const [head, separator, end, note] = FRAME[lang];
  const pairs = WORK.filter(([id]) => installed.includes(id)).map(([id, name]) => `${name[lang]}→${id}`);
  if (pairs.length === 0) return '';
  const text = head + pairs.join(separator) + end;
  return `${text} <!-- uds:skill-map ${fingerprint(text)} (${note}) -->`;
}

/** The block without this line, or null when it has none: what `uds check` compares, so that an edit of it is no damage. */
export function withoutSkillMap(block) {
  return LINE.test(block) ? block.replace(LINE, '').replace(/\n{3,}/g, '\n\n').trim() : null;
}

/** The file with this as its line ('' for none), and everything else as it was. */
export function placeSkillMap(content, line, blockEnd) {
  const found = LINE.exec(content);
  if (found && line) return content.replace(LINE, () => line);
  if (found) return content.slice(0, found.index).replace(/\r?\n\r?\n$/, '') + content.slice(found.index + found[0].length);
  const at = content.lastIndexOf(blockEnd);
  if (!line || at < 0) return content;
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  return `${content.slice(0, at).trimEnd()}${eol}${eol}${line}${eol}${content.slice(at)}`;
}

/** Skills UDS installed into this project for Claude Code. A home folder's are not everybody's. */
function projectSkills(manifest) {
  const here = (manifest.skills?.installations || []).some((i) => i.agent === TOOL && i.level === 'project');
  return here ? manifest.skills.names || [] : [];
}

/**
 * The line the block of this file should end with ('' for none), given what stands there now.
 * @param {string} tool
 * @param {string} rel - the tool's instruction file
 * @param {string} language
 * @param {string} projectPath
 */
export function nextSkillMap(tool, rel, language, projectPath) {
  if (tool !== TOOL || !projectPath) return '';
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(projectPath, '.standards', 'manifest.json'), 'utf8'));
  } catch {
    return ''; // `uds init` writes this file before it installs skills; its last step comes back here
  }
  let current = '';
  try {
    current = readFileSync(join(projectPath, rel), 'utf8');
  } catch {
    // no file yet
  }
  const found = LINE.exec(current);
  if (found) {
    const [line, text, mark] = found;
    if (mark === 'off' || fingerprint(text) !== mark) return line.trimEnd(); // the adopter's
  } else if (current && manifest.integrationBlockHashes?.[rel]?.withoutSkillMap) {
    return OFF; // it was there and the adopter deleted it
  }
  return skillMapLine(projectSkills(manifest), language);
}
