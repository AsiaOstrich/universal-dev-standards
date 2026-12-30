/**
 * Says so when the installed skills are more than Claude Code will describe to the model.
 *
 * Claude Code sends the model a list of every skill with its description, within a budget of 1% of the context window
 * (https://code.claude.com/docs/en/skills). Above it, some skills are listed by name only, and the model has less to pick
 * them by. Measured on 2026-12-29 with Claude Code 2.1.358 and a model with a context window of 1M tokens: the budget was
 * 30,000 characters, and its own skills took about 5,000. Information only; nothing here throws.
 */
import chalk from 'chalk';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { t, fill } from '../i18n/messages.js';
import { parseFrontmatter } from './skill-frontmatter.js';

const ROOM = 25_000;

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
export function printSkillListingNotice(projectPath, home = homedir()) {
  try {
    const { skills, characters } = measureSkillListing(projectPath, home);
    if (characters <= ROOM || budgetIsSet(projectPath, home)) return false;
    const m = t().commands.skillListing;
    console.log(chalk.yellow(`⚠ ${fill(m.tooLong, { skills, characters: characters.toLocaleString('en-US') })}`));
    for (const line of m.whatToDo) console.log(chalk.gray(`    ${line}`));
    console.log();
    return true;
  } catch {
    return false;
  }
}
