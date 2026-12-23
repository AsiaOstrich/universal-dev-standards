/**
 * `uds skill-rewrite <skill> --candidate <file> --measurements <file>` (XSPEC-500 R4, R5).
 *
 * Adopts a rewritten skill as the adopter's local overlay, or refuses it. The rules are in
 * `../utils/skill-rewrite.js`; this only reads the two files, names the skill, prints the verdict and sets the
 * exit code: 0 adopted (or, with --dry-run, would be), 1 rejected, 2 the command could not decide (bad input).
 * `process.exitCode` is set rather than calling `process.exit()`, so commander's post-action hook still runs.
 *
 * It calls no model. Producing the candidate and the scores is the adopter's own measurement (see
 * docs/SKILL-CAPABILITY-LAYERS.md section 5).
 *
 * @module commands/skill-rewrite
 */

import chalk from 'chalk';
import { homedir } from 'os';
import { basename, relative } from 'path';
import { getAvailableSkillNames } from '../utils/skills-installer.js';
import { resolveSkillName } from '../utils/skill-selection.js';
import { localOverlayPath, localOverlayRoot, parseCapabilityTier } from '../utils/capability-layers.js';
import { resolveCapabilityTier } from '../utils/capability-tier-source.js';
import { adoptRewrite, describeReason, percent, readTextFile, DEFAULT_MIN_GAIN } from '../utils/skill-rewrite.js';

/**
 * @param {string} skill - the skill's name or folder name
 * @param {Object} options
 * @param {string} options.candidate - path of the candidate overlay (Markdown, `## ` sections)
 * @param {string} options.measurements - path of the measurement file (JSON or YAML)
 * @param {boolean} [options.user] - write to ~/.uds instead of the project's .uds
 * @param {boolean} [options.replace]
 * @param {boolean} [options.dryRun]
 * @param {string} [options.minGain]
 */
export function skillRewriteCommand(skill, options = {}) {
  const fail = (message) => {
    console.error(chalk.red(`error: ${message}`));
    process.exitCode = 2;
  };

  if (!options.candidate) return fail('--candidate <file> is required (the rewritten passages, one "## " section each)');
  if (!options.measurements) return fail('--measurements <file> is required (the calibration scores of the original, the whole candidate and each section)');

  const shipped = getAvailableSkillNames();
  const resolved = resolveSkillName(skill, shipped);
  if (resolved.error) {
    return fail(`${resolved.error === 'ambiguous' ? 'more than one skill matches' : 'no skill called'} "${skill}". Skills this UDS ships: ${resolved.available.join(', ')}`);
  }
  const folder = resolved.folder;

  let minGain = DEFAULT_MIN_GAIN;
  if (options.minGain !== undefined) {
    minGain = Number(options.minGain);
    if (!Number.isFinite(minGain) || minGain < 0 || minGain >= 1) return fail('--min-gain must be a number from 0 up to (not including) 1');
  }

  const candidateText = readTextFile(options.candidate);
  if (candidateText === null) return fail(`cannot read the candidate file ${options.candidate}`);
  const measurementsText = readTextFile(options.measurements);
  if (measurementsText === null) return fail(`cannot read the measurement file ${options.measurements}`);

  const projectPath = process.cwd();
  const level = options.user ? 'user' : 'project';
  const udsRoot = localOverlayRoot({ projectPath, level, home: homedir() });

  const result = adoptRewrite({
    skill: folder,
    candidateText,
    measurementsText,
    udsRoot,
    replace: Boolean(options.replace),
    dryRun: Boolean(options.dryRun),
    minGain
  });

  // the name of the file this command writes and of the installed skill folder (`tdd-assistant`, not `tdd`)
  const name = basename(localOverlayPath(udsRoot, folder), '.md'); // wire:rewrite-names-skill-folder
  if (result.status === 'invalid') {
    console.error(chalk.red(`Cannot judge the rewrite of ${name}:`));
    for (const e of result.errors) console.error(chalk.red(`  - ${e}`));
    process.exitCode = 2;
    return;
  }

  // the measurement names a skill: it has to be the one being rewritten, or it describes something else
  const named = result.measurements?.skill;
  if (named) {
    const again = resolveSkillName(named, shipped);
    if (again.folder !== folder) {
      return fail(`the measurement file is for "${named}", not for ${name}: a score measured on another skill says nothing about this one`);
    }
  }

  if (result.status === 'rejected') {
    console.log(chalk.red(`Rewrite of ${name} rejected. Nothing was written${result.reasons.some((r) => r.code === 'worse') ? '; the original is kept' : ''}.`));
    if (result.measurements) {
      console.log(`  original ${percent(result.measurements.original)}, rewritten ${percent(result.measurements.rewritten)}`);
    }
    for (const reason of result.reasons) console.log(`  - ${describeReason(reason)}`);
    process.exitCode = 1;
    return;
  }

  const { tier, model, measuredAt } = result.measurements;
  const where = relative(projectPath, result.path) || result.path;
  console.log(chalk.green(`Rewrite of ${name} ${result.status === 'adopted' ? 'adopted' : 'would adopt'}: ${result.sections.length} section(s), ${percent(result.measurements.original)} -> ${percent(result.measurements.rewritten)} on the calibration questions.`));
  console.log(`  ${result.status === 'adopted' ? 'written to' : 'would write to'} ${where}`);
  for (const id of result.sections) console.log(`  - ${id}`);
  console.log(`  measured on "${model}" (layer ${tier}) on ${measuredAt}`);
  if (result.backup) console.log(`  your previous overlay was copied to ${relative(projectPath, result.backup) || result.backup}`);

  // a measurement made on another layer than the one this project is composed for may not carry over
  const decided = resolveCapabilityTier({ projectPath, home: homedir() });
  if (decided.tier && parseCapabilityTier(decided.tier) !== tier) {
    console.log(chalk.yellow(`  note: this project's layer is ${decided.tier} but the measurement was made on layer ${tier}; measure again on the model you install for.`));
  }
  if (result.status === 'adopted') {
    console.log('Run `uds update --apply` to write it into the installed skill.');
  }
}
