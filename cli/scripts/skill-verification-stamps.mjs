#!/usr/bin/env node

/**
 * Verification stamps of skills (dev-platform XSPEC-500 R8, points 3c and 4). Maintainer tool; no model is called.
 *
 *   node scripts/skill-verification-stamps.mjs record --report <ablation report.json> --tier <fast|standard|capable>
 *        --date <YYYY-MM-DD> [--file <stamps.json>] [--skill <name>]
 *       Turn the entries of an `eval:ablation --report` file into stamps (the layer and the date are what you say:
 *       the report does not know which layer its model stands for). Replaces the stamp of the same skill and layer.
 *
 *   node scripts/skill-verification-stamps.mjs check [--file <stamps.json>] [--now <YYYY-MM-DD>]
 *       Check the file's shape and list what is stale or slimmable. Exit 0 the file is fine (or there is none: no
 *       stamps is not an error), 1 the file is broken, 2 usage error. Stale and slimmable stamps are reported, and
 *       are not failures: a human decides what to do with them.
 *
 * The default file is `skills/verification-stamps.json` of this repository (the stamps of the skills UDS ships).
 * Adopters keep their own in `.uds/skill-verification-stamps.json`, which `uds check` reads.
 */

import { existsSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import {
  gapOf,
  isSlimmable,
  readStamps,
  staleLine,
  staleStamps,
  stampFromAblationEntry,
  withStamp,
  writeStamps
} from '../src/utils/skill-verification-stamps.js';
import { parseCapabilityTier } from '../src/utils/capability-layers.js';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_FILE = join(REPO_ROOT, 'skills', 'verification-stamps.json');

const HELP = `Usage:
  skill-verification-stamps.mjs record --report <file> --tier <fast|standard|capable> --date <YYYY-MM-DD> [--file <stamps.json>] [--skill <name>]
  skill-verification-stamps.mjs check [--file <stamps.json>] [--now <YYYY-MM-DD>]
Default --file: ${DEFAULT_FILE}
`;

const pp = (rate) => `${Math.round(rate * 1000) / 10}pp`;

/** @returns {number} the exit code */
export function main(argv, { stdout = (s) => console.log(s), stderr = (s) => console.error(s) } = {}) {
  let values;
  let positionals;
  try {
    ({ values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        report: { type: 'string' },
        tier: { type: 'string' },
        date: { type: 'string' },
        file: { type: 'string' },
        skill: { type: 'string' },
        now: { type: 'string' },
        help: { type: 'boolean', default: false }
      },
      strict: true
    }));
  } catch (e) {
    stderr(`${e.message}\n\n${HELP}`);
    return 2;
  }
  if (values.help) {
    stdout(HELP);
    return 0;
  }
  const command = positionals[0];
  const file = resolve(values.file ?? DEFAULT_FILE);

  if (command === 'record') {
    const tier = parseCapabilityTier(values.tier);
    if (!values.report || !tier || !values.date || !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      stderr(`record needs --report, --tier (fast, standard or capable) and --date (YYYY-MM-DD)\n\n${HELP}`);
      return 2;
    }
    let report;
    try {
      report = JSON.parse(readFileSync(resolve(values.report), 'utf-8'));
    } catch (e) {
      stderr(`error: cannot read the report ${values.report}: ${e.message}`);
      return 2;
    }
    const entries = (Array.isArray(report?.summary) ? report.summary : []).filter((e) => !values.skill || e.skill === values.skill);
    if (entries.length === 0) {
      stderr(`error: the report has no entry${values.skill ? ` for ${values.skill}` : ''} (expected the file \`eval:ablation --report\` writes: { plan, summary: [...] })`);
      return 2;
    }
    const current = readStamps(file);
    if (current.problems.length > 0) {
      stderr(`error: ${file} is broken, so nothing was added to it:\n  ${current.problems.join('\n  ')}`);
      return 1;
    }
    let stamps = current.stamps;
    try {
      for (const entry of entries) stamps = withStamp(stamps, stampFromAblationEntry(entry, { tier, verifiedAt: values.date }));
    } catch (e) {
      stderr(`error: ${e.message}`);
      return 1;
    }
    writeStamps(file, stamps);
    stdout(`recorded ${entries.length} stamp(s) on the ${tier} layer in ${file}`);
    return 0;
  }

  if (command === 'check') {
    let now;
    if (values.now !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values.now) || Number.isNaN(Date.parse(`${values.now}T00:00:00Z`))) {
        stderr('error: --now must be a date (YYYY-MM-DD)');
        return 2;
      }
      now = new Date(`${values.now}T00:00:00Z`);
    } else {
      now = new Date();
    }
    const { present, stamps, problems } = readStamps(file);
    if (!present) {
      stdout(`no stamps: ${file} does not exist yet`);
      return 0;
    }
    if (problems.length > 0) {
      stderr(`${file} is broken:\n  ${problems.join('\n  ')}`);
      return 1;
    }
    stdout(`${stamps.length} stamp(s) in ${file}`);
    for (const s of stamps) {
      stdout(`  ${s.skill} on ${s.tier} (${s.model}, ${s.verified_at}): gap ${pp(gapOf(s))}, verdict ${s.verdict}${isSlimmable(s) ? ', slimmable' : ''}`);
    }
    for (const stale of staleStamps(stamps, now)) stdout(`  stale: ${staleLine(stale)}`);
    return 0;
  }

  stderr(`${command ? `unknown command "${command}"` : 'a command is required'}\n\n${HELP}`);
  return 2;
}

if (process.argv[1] && existsSync(process.argv[1]) && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
