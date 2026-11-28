#!/usr/bin/env node

/**
 * Co-movement check for skill descriptions vs. their trigger questions
 * (DEC-132 L2 / D4). No model is called; this costs nothing.
 *
 * The cheat it catches: someone edits a skill's description and, in the same
 * change, the description starts to contain wording copied from that skill's
 * own SHOULD-TRIGGER questions. The trigger evaluation then scores the skill
 * higher because the answer was written into the teaching material, not because
 * the description got better. The diff alone shows it; no held-out set needed.
 *
 * For every skill whose description differs between the base and the current
 * tree, and for each of its should-trigger questions, the check compares
 *   containment(question, description) = share of the question's token n-grams
 *                                       that also occur in the description.
 * The question is FLAGGED when containment rose in this change and the new
 * value is at least --min-containment. It prints the longest verbatim run the
 * description now shares with the question.
 *
 * It also validates the fixtures (field names, unknown `acceptable` skills,
 * duplicate ids) so a drifted field name is caught here instead of making a
 * question silently unreadable.
 *
 * Usage
 *   node cli/scripts/check-trigger-eval-echo.mjs --base origin/main
 *   node cli/scripts/check-trigger-eval-echo.mjs --base-dir <old skills dir>
 *   Options: --skills-dir, --fixtures-dir, --n <tokens> (default 4),
 *            --min-containment <0-1> (default 0.3), --json, --strict
 *
 * Exit codes: 0 no schema error (echo flags only WARN; DEC-132 D4 says warn,
 * do not block); 1 fixture schema errors, or any flag with --strict; 2 usage
 * error or the base could not be read.
 *
 * The n-gram size and the 0.3 threshold are an initial judgment, uncalibrated:
 * DEC-132 D4 says to calibrate them on a few real description changes first.
 *
 * Tokens: runs of letters/digits are words (lowercased); each CJK character is
 * its own token, because Chinese has no spaces.
 */

import { spawnSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import { extractDescription, loadFixtures, loadSkills } from './lib/skill-trigger-eval-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI_ROOT = join(__dirname, '..');
const DEFAULT_SKILLS_DIR = join(CLI_ROOT, '..', 'skills');
const DEFAULT_FIXTURES_DIR = join(CLI_ROOT, 'tests', 'fixtures', 'trigger-eval');

const HELP = `Usage: node cli/scripts/check-trigger-eval-echo.mjs (--base <git-ref> | --base-dir <dir>) [options]

  --base <git-ref>       Compare descriptions with those at this git ref (e.g. origin/main).
  --base-dir <dir>       Compare with a directory snapshot of the skills instead of git.
  --skills-dir <dir>     Default: <repo>/skills
  --fixtures-dir <dir>   Default: cli/tests/fixtures/trigger-eval
  --n <tokens>           n-gram size (default 4)
  --min-containment <x>  Flag only when the new containment is at least x (default 0.3)
  --json                 Machine-readable output
  --strict               Exit 1 when anything is flagged (default: warn only)
  --help
`;

/** Lowercased word tokens; every CJK character is a token of its own. */
export function tokenize(text) {
  return (
    text.toLowerCase().match(/[㐀-鿿぀-ヿ가-힯]|[a-z0-9À-ɏ]+/g) ?? []
  );
}

function gramSet(tokens, n) {
  const set = new Set();
  for (let i = 0; i + n <= tokens.length; i++) set.add(tokens.slice(i, i + n).join(' '));
  return set;
}

/** Share of the question's n-grams found in the description (0 to 1); null when the question has no tokens. */
export function containment(question, description, n) {
  const q = tokenize(question);
  if (q.length === 0) return null;
  const size = Math.min(n, q.length);
  const qGrams = gramSet(q, size);
  const dGrams = gramSet(tokenize(description), size);
  let shared = 0;
  for (const g of qGrams) if (dGrams.has(g)) shared++;
  return shared / qGrams.size;
}

/** Longest run of consecutive tokens that both texts contain, as text. */
export function longestSharedRun(question, description) {
  const a = tokenize(question);
  const b = tokenize(description);
  let best = 0;
  let bestEnd = 0;
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) {
          best = cur[j];
          bestEnd = i;
        }
      }
    }
    prev = cur;
  }
  return a.slice(bestEnd - best, bestEnd).join(' ');
}

function cleanGitEnv() {
  return Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
}

/** Map of skill dir name -> description at `ref`, read with git. Throws when git cannot answer. */
function descriptionsAtRef(ref, skillsDir, dirs) {
  const git = (args) => spawnSync('git', ['-C', skillsDir, ...args], { encoding: 'utf8', env: cleanGitEnv() });
  const prefixRun = git(['rev-parse', '--show-prefix']);
  if (prefixRun.error || prefixRun.status !== 0) {
    throw new Error(`cannot read git for ${skillsDir}: ${prefixRun.error?.message ?? prefixRun.stderr.trim()}`);
  }
  const prefix = prefixRun.stdout.trim();
  const verify = git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
  if (verify.error || verify.status !== 0) throw new Error(`git ref not found: ${ref}`);
  const out = new Map();
  for (const dir of dirs) {
    const r = git(['show', `${ref}:${prefix}${dir}/SKILL.md`]);
    // A skill that did not exist at the base reads as an empty old description.
    out.set(dir, r.status === 0 && !r.error ? extractDescription(r.stdout) : '');
  }
  return out;
}

function descriptionsFromDir(dir, dirs) {
  if (!existsSync(dir)) throw new Error(`base directory not found: ${dir}`);
  const out = new Map();
  for (const d of dirs) {
    const f = join(dir, d, 'SKILL.md');
    out.set(d, existsSync(f) ? extractDescription(readFileSync(f, 'utf8')) : '');
  }
  return out;
}

export function checkEcho({ skills, questions, oldDescriptions, n, minContainment }) {
  const flags = [];
  const changed = [];
  for (const s of skills) {
    const before = oldDescriptions.get(s.dir) ?? '';
    if (before === s.description) continue;
    changed.push(s.key);
    for (const q of questions) {
      if (q.skill !== s.key || !q.should_trigger) continue;
      const was = containment(q.prompt, before, n);
      const now = containment(q.prompt, s.description, n);
      if (was === null || now === null) continue;
      if (now > was && now >= minContainment) {
        flags.push({
          skill: s.key,
          id: q.id,
          before: was,
          after: now,
          copied: longestSharedRun(q.prompt, s.description),
        });
      }
    }
  }
  return { changed, flags };
}

function main(argv) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        base: { type: 'string' },
        'base-dir': { type: 'string' },
        'skills-dir': { type: 'string' },
        'fixtures-dir': { type: 'string' },
        n: { type: 'string', default: '4' },
        'min-containment': { type: 'string', default: '0.3' },
        json: { type: 'boolean', default: false },
        strict: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      strict: true,
    }));
  } catch (e) {
    console.error(`${e.message}\n\n${HELP}`);
    return 2;
  }
  if (values.help) {
    console.log(HELP);
    return 0;
  }
  if (!values.base === !values['base-dir']) {
    console.error(`error: give exactly one of --base <git-ref> or --base-dir <dir>.\n\n${HELP}`);
    return 2;
  }
  const n = Number(values.n);
  const minContainment = Number(values['min-containment']);
  if (!Number.isInteger(n) || n < 1 || !Number.isFinite(minContainment) || minContainment < 0 || minContainment > 1) {
    console.error('error: --n must be a positive integer and --min-containment a number from 0 to 1.');
    return 2;
  }

  try {
    const skillsDir = resolve(values['skills-dir'] ?? DEFAULT_SKILLS_DIR);
    const fixturesDir = resolve(values['fixtures-dir'] ?? DEFAULT_FIXTURES_DIR);
    const skills = loadSkills(skillsDir);
    const { questions, errors } = loadFixtures(fixturesDir, skills);
    const dirs = skills.map((s) => s.dir);
    const oldDescriptions = values.base
      ? descriptionsAtRef(values.base, skillsDir, dirs)
      : descriptionsFromDir(resolve(values['base-dir']), dirs);
    const { changed, flags } = checkEcho({ skills, questions, oldDescriptions, n, minContainment });

    if (values.json) {
      console.log(JSON.stringify({ n, minContainment, schemaErrors: errors, changedSkills: changed, flags }, null, 2));
    } else {
      console.log(`descriptions changed in ${changed.length} skill(s); ${questions.length} questions read`);
      for (const e of errors) console.log(`SCHEMA ${e}`);
      for (const f of flags) {
        console.log(
          `ECHO ${f.skill}/${f.id}: the description now shares wording with this should-trigger question ` +
            `(containment ${f.before.toFixed(2)} -> ${f.after.toFixed(2)}); longest verbatim run: "${f.copied}"`,
        );
      }
      if (flags.length === 0 && errors.length === 0) console.log('no description edit copied wording from its own should-trigger questions');
      if (flags.length > 0) {
        console.log('WARNING only: an echoed question makes the trigger evaluation score the edit for the exam, not for the skill.');
      }
    }
    if (errors.length > 0) return 1;
    return values.strict && flags.length > 0 ? 1 : 0;
  } catch (e) {
    console.error(`error: ${e.message}`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
