/**
 * Says so when the installed skills are more than Claude Code will describe to the model.
 *
 * Claude Code sends the model a list of every skill with its description, within a budget of 1% of the context window
 * (https://code.claude.com/docs/en/skills). Above it, it cuts the ends off descriptions; when there is no room for
 * that either, it lists names only. Measured on 2026-12-30 with Claude Code 2.1.358, from the request it sends: with a
 * context window of 1M tokens the budget was about 30,000 characters, its own skills took about 5,000, and 33 of the 56
 * English descriptions were cut; with 200K tokens all 56 were names only, in English and in Traditional Chinese.
 * On 2026-12-31, with 200K tokens, about 1,000 characters fitted. UDS cannot read the size of the window, so `uds init`
 * says that once and `uds check`, which runs often, does not.
 * Information only; nothing here throws.
 */
import chalk from 'chalk';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { t, fill } from '../i18n/messages.js';
import { parseFrontmatter } from './skill-frontmatter.js';

const ROOM = 25_000;
const ROOM_200K = 1_000;

/** The entry of one skill in the list, as Claude Code writes it. '' when the folder holds no skill it can read. */
function entry(folder, dir) {
  try {
    const { frontmatter } = parseFrontmatter(readFileSync(join(dir, folder, 'SKILL.md'), 'utf-8'));
    const name = String(frontmatter?.name ?? folder);
    return `- ${folder}${name === folder ? '' : ` (${name})`}: ${String(frontmatter?.description ?? '').replace(/\s+/g, ' ').trim()}\n`;
  } catch {
    return '';
  }
}

export function measureSkillListing(projectPath, home = homedir()) {
  const entries = new Map();
  for (const dir of [join(projectPath, '.claude', 'skills'), join(home, '.claude', 'skills')]) {
    if (!existsSync(dir)) continue;
    for (const folder of readdirSync(dir)) {
      const text = entry(folder, dir);
      if (text) entries.set(folder, text);
    }
  }
  return { skills: entries.size, characters: [...entries.values()].join('').length };
}

/** Somebody who set the budget has dealt with this. */
function budgetIsSet(projectPath, home) {
  if (process.env.SLASH_COMMAND_TOOL_CHAR_BUDGET) return true;
  return [join(projectPath, '.claude', 'settings.json'), join(projectPath, '.claude', 'settings.local.json'), join(home, '.claude', 'settings.json')].some((file) => {
    try { return JSON.parse(readFileSync(file, 'utf-8')).skillListingBudgetFraction !== undefined; } catch { return false; }
  });
}

/** @returns {boolean} whether it printed anything */
export function printSkillListingNotice(projectPath, { atInit = false, home = homedir() } = {}) {
  try {
    const { skills, characters } = measureSkillListing(projectPath, home);
    const long = characters > ROOM;
    const longFor200K = atInit && characters > ROOM_200K; // wire:small-window-notice
    if (!(long || longFor200K) || budgetIsSet(projectPath, home)) return false;
    const m = t().commands.skillListing;
    if (!long) {
      console.log(chalk.cyan(`ℹ ${fill(m.smallWindow, { skills })}`));
      console.log(chalk.gray(`    ${m.smallWindowWhatToDo}`));
      console.log();
      return true;
    }
    console.log(chalk.yellow(`⚠ ${fill(m.tooLong, { skills, characters: characters.toLocaleString('en-US') })}`));
    for (const line of m.whatToDo) console.log(chalk.gray(`    ${line}`));
    console.log();
    return true;
  } catch {
    return false;
  }
}
