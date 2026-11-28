/**
 * Shared helpers for the skill trigger evaluation (DEC-132, dev-platform
 * cross-project/decisions/DEC-132-skill-trigger-eval-mongodb-agent-skills.md).
 *
 * Used by:
 *   - cli/scripts/skill-trigger-eval.mjs      (L1: recall / false-trigger report)
 *   - cli/scripts/check-trigger-eval-echo.mjs (L2: co-movement check)
 *
 * About `extractDescription`: it is a JavaScript port of `extractDescription`
 * in scripts/check-skill-trigger-surface.ts (the calibrated extractor DEC-132
 * says to reuse). That file cannot be imported from here: it runs `main()` and
 * calls `process.exit()` when loaded, and `cli/` scripts must run under plain
 * `node` without `tsx`. The port was compared against the TypeScript original
 * over every `skills/*\/SKILL.md` when it was written (see the commit message);
 * if the original's frontmatter handling changes, change this one with it.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

/** Fixture keys a question may carry. Anything else is a defect (the source repo's `prompt`/`query` drift). */
export const QUESTION_KEYS = ['id', 'prompt', 'should_trigger', 'ambiguity', 'acceptable'];
export const AMBIGUITY_LEVELS = ['low', 'medium', 'high'];

/** The fixed disclaimer line DEC-132 D1 item 4 requires in every report. */
export const REPORT_DISCLAIMER =
  '本報告量的是可選中性，不是技能有效性（DEC-114 D1）。 This report measures selectability, not skill effectiveness (DEC-114 D1).';

/**
 * Pull the frontmatter `description:` value out of a SKILL.md.
 * Returns '' when there is no frontmatter or no description.
 */
export function extractDescription(content) {
  const lines = content.split('\n');
  if (lines[0]?.trim() !== '---') return '';

  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      end = i;
      break;
    }
  }
  if (end === -1) return '';

  const fm = lines.slice(1, end);
  for (let i = 0; i < fm.length; i++) {
    const m = fm[i].match(/^description:\s*(.*)$/);
    if (!m) continue;

    const inline = m[1].trim();
    if (inline && inline !== '|' && inline !== '>' && inline !== '|-' && inline !== '>-') {
      return inline;
    }
    const out = [];
    for (let j = i + 1; j < fm.length; j++) {
      const line = fm[j];
      if (line.trim() === '') {
        out.push('');
        continue;
      }
      if (/^\s/.test(line)) out.push(line.trim());
      else break;
    }
    return out.join('\n').trim();
  }
  return '';
}

/** Frontmatter `name:` value, or '' when absent. */
export function extractName(content) {
  const lines = content.split('\n');
  if (lines[0]?.trim() !== '---') return '';
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') break;
    const m = lines[i].match(/^name:\s*(.*)$/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

/**
 * Remove the `Use when:` and `Keywords:` lines (the trigger wording) from a
 * description. Line-based, case-insensitive on the label, like the surface
 * checker's own label scan.
 */
export function stripTriggerLines(description) {
  return description
    .split('\n')
    .filter((line) => {
      const t = line.trim().toLowerCase();
      return !(t.startsWith('use when:') || t.startsWith('keywords:'));
    })
    .join('\n')
    .trim();
}

/**
 * Read every `<skillsDir>/<dir>/SKILL.md` that has a description.
 * The skill's key is its frontmatter `name` (what a model is told), falling
 * back to the directory name; `dir` is kept so a fixture may use either.
 *
 * @returns {{key: string, dir: string, description: string}[]} sorted by key
 */
export function loadSkills(skillsDir) {
  if (!existsSync(skillsDir)) {
    throw new Error(`skills directory not found: ${skillsDir}`);
  }
  const skills = [];
  for (const entry of readdirSync(skillsDir).sort()) {
    const dirPath = join(skillsDir, entry);
    if (!statSync(dirPath).isDirectory()) continue;
    const file = join(dirPath, 'SKILL.md');
    if (!existsSync(file)) continue;
    const content = readFileSync(file, 'utf8');
    const description = extractDescription(content);
    if (!description) continue;
    skills.push({ key: extractName(content) || entry, dir: entry, description });
  }
  return skills.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

/**
 * Load and validate the labelled question fixtures (`<fixturesDir>/*.json`).
 *
 * File shape: `{ "skill": "<name>", "questions": [ {id, prompt, should_trigger,
 * ambiguity, acceptable?} ] }`.
 *
 * @returns {{questions: object[], errors: string[], files: string[]}}
 */
export function loadFixtures(fixturesDir, skills) {
  const errors = [];
  const questions = [];
  const files = [];
  if (!existsSync(fixturesDir)) {
    return { questions, errors: [`fixtures directory not found: ${fixturesDir}`], files };
  }
  const byName = new Map();
  for (const s of skills) {
    byName.set(s.key, s.key);
    if (!byName.has(s.dir)) byName.set(s.dir, s.key);
  }
  const seenIds = new Map();

  for (const name of readdirSync(fixturesDir).sort()) {
    if (!name.endsWith('.json')) continue;
    files.push(name);
    let data;
    try {
      data = JSON.parse(readFileSync(join(fixturesDir, name), 'utf8'));
    } catch (e) {
      errors.push(`${name}: not valid JSON (${e.message})`);
      continue;
    }
    const skillKey = typeof data?.skill === 'string' ? byName.get(data.skill) : undefined;
    if (!skillKey) {
      errors.push(`${name}: "skill" is missing or names no skill (${JSON.stringify(data?.skill)})`);
      continue;
    }
    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      errors.push(`${name}: "questions" must be a non-empty array`);
      continue;
    }
    data.questions.forEach((q, i) => {
      const where = `${name}[${i}]`;
      if (typeof q !== 'object' || q === null || Array.isArray(q)) {
        errors.push(`${where}: question must be an object`);
        return;
      }
      for (const k of Object.keys(q)) {
        if (!QUESTION_KEYS.includes(k)) {
          errors.push(`${where}: unknown field "${k}" (allowed: ${QUESTION_KEYS.join(', ')})`);
        }
      }
      if (typeof q.id !== 'string' || q.id === '') {
        errors.push(`${where}: "id" must be a non-empty string`);
      } else if (seenIds.has(q.id)) {
        errors.push(`${where}: duplicate id "${q.id}" (also in ${seenIds.get(q.id)})`);
      } else {
        seenIds.set(q.id, where);
      }
      if (typeof q.prompt !== 'string' || q.prompt.trim() === '') {
        errors.push(`${where}: "prompt" must be a non-empty string`);
      }
      if (typeof q.should_trigger !== 'boolean') {
        errors.push(`${where}: "should_trigger" must be true or false`);
      }
      if (!AMBIGUITY_LEVELS.includes(q.ambiguity)) {
        errors.push(`${where}: "ambiguity" must be one of ${AMBIGUITY_LEVELS.join('/')}`);
      }
      let acceptable = [];
      if (q.acceptable !== undefined) {
        if (!Array.isArray(q.acceptable)) {
          errors.push(`${where}: "acceptable" must be an array of skill names`);
        } else {
          for (const a of q.acceptable) {
            const resolved = typeof a === 'string' ? byName.get(a) : undefined;
            if (!resolved) errors.push(`${where}: "acceptable" names an unknown skill (${JSON.stringify(a)})`);
            else acceptable.push(resolved);
          }
        }
      }
      questions.push({
        id: q.id,
        skill: skillKey,
        prompt: q.prompt,
        should_trigger: q.should_trigger,
        ambiguity: q.ambiguity,
        acceptable,
      });
    });
  }
  return { questions, errors, files };
}
