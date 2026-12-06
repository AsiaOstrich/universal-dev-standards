/**
 * What `uds update --plan` / `--apply` say about a change of capability tier (XSPEC-500 R3).
 *
 * "The tier goes from X to Y and these skills are rewritten" is answered here from the same function the
 * installer writes with (`resolveSkillFiles`), asked twice: once for the old tier and once for the new one. A skill
 * is on the list exactly when its installed text differs between the two, so the list cannot promise a rewrite the
 * install will not do (or miss one it will).
 */

import chalk from 'chalk';
import { resolveSkillFiles, computeSkillContentHash, getAvailableSkillNames } from './skills-installer.js';
import { selectSkillNames } from './skill-selection.js';
import { localOverlayRoot } from './capability-layers.js';
import { CALIBRATION_MAX_AGE_DAYS } from './capability-tier-source.js';
import { t } from '../i18n/messages.js';

/**
 * Names of the skills whose installed text differs between two tiers.
 *
 * @param {Object} args
 * @param {Object} args.manifest - the manifest the run works from (the one that already carries the new tier)
 * @param {string} args.projectPath
 * @param {string} args.from
 * @param {string} args.to
 * @returns {string[]} skill folder names, sorted
 */
export function skillsAffectedByTierChange({ manifest, projectPath, from, to }) {
  const skills = manifest?.skills;
  if (!skills?.installed || skills.location === 'marketplace') return [];
  const locale = skills.locale || 'en';
  const shipped = getAvailableSkillNames();
  const affected = new Set();
  for (const { agent, level } of skills.installations || []) {
    const root = localOverlayRoot({ projectPath, level });
    for (const name of selectSkillNames({ shipped, manifest, projectPath, agent, level })) {
      const hashAt = (tier) => {
        const resolved = resolveSkillFiles(name, locale, { capabilityTier: tier, localOverlayRoot: root });
        return resolved.error ? null : computeSkillContentHash(resolved.files);
      };
      if (hashAt(from) !== hashAt(to)) affected.add(name);
    }
  }
  return [...affected].sort();
}

const fill = (template, values) => Object.entries(values).reduce(
  (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
  template
);

/** The adopter-facing name of a tier source (`flag`, `install-yaml`, `calibration`, `asked`, `default`). */
export function describeTierSource(source) {
  const msg = t().commands.capabilityTier;
  return msg.sources[source] || source || msg.sources.default;
}

/**
 * The lines for notes that come with a resolved tier (a stale label, a label measured on another model, a label that
 * could not be read, the model a tool says it uses).
 *
 * @param {Array<Object>} notes - from `resolveCapabilityTier`
 * @returns {string[]} plain lines, no colour
 */
export function describeTierNotes(notes) {
  const msg = t().commands.capabilityTier;
  const lines = [];
  for (const note of notes || []) {
    if (note.code === 'label-stale') {
      lines.push(fill(msg.labelStale, { file: note.file, days: note.days, model: note.model, max: CALIBRATION_MAX_AGE_DAYS }));
    } else if (note.code === 'label-model-mismatch') {
      lines.push(fill(msg.labelMismatch, { file: note.file, labelModel: note.labelModel, tool: note.tool, model: note.model }));
    } else if (note.code === 'label-invalid') {
      lines.push(fill(msg.labelInvalid, { file: note.file, reason: note.reason }));
    }
  }
  return lines;
}

/**
 * Print the capability-tier section of a plan.
 *
 * @param {{from: string, to: string, source: string|null}} change
 * @param {string[]} affected - from `skillsAffectedByTierChange`
 * @param {Array<Object>} [notes]
 */
export function printCapabilityTierPlan(change, affected, notes = []) {
  const msg = t().commands.capabilityTier;
  console.log(chalk.cyan(fill(msg.planHeader, { from: change.from, to: change.to, source: describeTierSource(change.source) })));
  if (affected.length > 0) {
    console.log(chalk.cyan(fill(msg.planRewrites, { count: affected.length, skills: affected.join(', ') })));
  } else {
    console.log(chalk.gray(fill(msg.planRewritesNone, { to: change.to })));
  }
  console.log(chalk.gray(msg.planLocalKept));
  for (const line of describeTierNotes(notes)) console.log(chalk.yellow(`  ${line}`));
  console.log();
}
