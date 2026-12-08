/**
 * `uds calibrate --results <rows.jsonl>` (XSPEC-500 R2).
 *
 * Turns the result rows of the calibration questions into `.uds/model-calibration.yaml`, the label `uds init` and
 * `uds update` read to choose the capability layer. The rules are in `../utils/model-calibration.js`. It calls no
 * model: the rows come from `eval:ablation --calibration`, which is the part that does.
 *
 * Exit 0 labelled (or, with --dry-run, would be), 1 refused (a run could not be decided), 2 the command could not
 * decide (bad input). `process.exitCode` is set rather than calling `process.exit()`.
 *
 * @module commands/calibrate
 */

import chalk from 'chalk';
import { homedir } from 'os';
import { relative } from 'path';
import { localOverlayRoot } from '../utils/capability-layers.js';
import { DEFAULT_CAPABLE_AT, DEFAULT_FAST_BELOW, calibrateFromRows, readRowsFile } from '../utils/model-calibration.js';

const pct = (n) => `${Math.round(n * 1000) / 10}%`;

/**
 * @param {Object} options
 * @param {string} options.results - the rows file (JSONL)
 * @param {string} [options.model]
 * @param {string} [options.date] - YYYY-MM-DD; default today
 * @param {boolean} [options.user] - write to ~/.uds instead of the project's .uds
 * @param {boolean} [options.dryRun]
 * @param {string} [options.fastBelow]
 * @param {string} [options.capableAt]
 */
export function calibrateCommand(options = {}) {
  const fail = (message) => {
    console.error(chalk.red(`error: ${message}`));
    process.exitCode = 2;
  };
  if (!options.results) return fail('--results <file> is required (the rows `eval:ablation --calibration --results` wrote)');
  const rowsText = readRowsFile(options.results);
  if (rowsText === null) return fail(`cannot read the results file ${options.results}`);

  const toNumber = (name, value, fallback) => {
    if (value === undefined) return fallback;
    const n = Number(value);
    if (!Number.isFinite(n)) throw new Error(`--${name} must be a number`);
    return n;
  };
  let fastBelow;
  let capableAt;
  try {
    fastBelow = toNumber('fast-below', options.fastBelow, DEFAULT_FAST_BELOW);
    capableAt = toNumber('capable-at', options.capableAt, DEFAULT_CAPABLE_AT);
  } catch (error) {
    return fail(error.message);
  }

  const projectPath = process.cwd();
  const udsRoot = localOverlayRoot({ projectPath, level: options.user ? 'user' : 'project', home: homedir() });
  const date = options.date ?? new Date().toISOString().slice(0, 10);

  const result = calibrateFromRows({
    rowsText,
    model: options.model ?? null,
    date,
    udsRoot,
    fastBelow,
    capableAt,
    dryRun: Boolean(options.dryRun)
  });

  if (result.status === 'invalid') {
    for (const e of result.errors) console.error(chalk.red(`error: ${e}`));
    process.exitCode = 2;
    return;
  }
  if (result.status === 'refused') {
    for (const e of result.errors) console.error(chalk.red(`refused: ${e}`));
    process.exitCode = 1;
    return;
  }

  const where = relative(projectPath, result.path) || result.path;
  const verb = result.status === 'labelled' ? 'labelled' : 'would label';
  console.log(chalk.green(`Calibration of "${result.model}": ${result.passes} of ${result.runs} runs passed (${pct(result.score)}), so ${verb} it ${result.tier}.`));
  console.log(`  layer ${result.tier}: below ${pct(fastBelow)} is fast, ${pct(capableAt)} and above is capable, in between is standard (initial thresholds, not calibrated; change them with --fast-below and --capable-at)`);
  console.log(`  ${result.status === 'labelled' ? 'written to' : 'would write to'} ${where}`);
  if (result.status === 'labelled') console.log('Run `uds update --plan` to see which skills change, then `uds update --apply`.');
}
