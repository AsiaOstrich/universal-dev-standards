/**
 * What `uds check --ci` prints when git runs it from the pre-commit hook.
 *
 * The full report is about sixty lines, and the lines about this commit sat in the middle of it, above a conclusion that
 * said all was well. On a commit the parts about the project shrink to one line plus the lines that carry a warning sign,
 * what the checks found in this commit stays in full, and every warning is listed once more at the very end, one line
 * each. A commit that is blocked, or a run that stops half way, still gets the whole report.
 *
 * Only what is printed changes. What is checked, what blocks and the exit code are decided in commands/check.js.
 */
import { stripVTControlCharacters } from 'util';
import chalk from 'chalk';
import { t, fill } from '../i18n/messages.js';

/** Most lines listed for one check; the rest are counted, and the check's own section above names them or says how to. */
const MOST_PER_CHECK = 10;
const MOST_NOTICES = 8;

/**
 * True when git started this run for a commit. git sets GIT_INDEX_FILE for the pre-commit hook, and `--ci` is what the UDS
 * hook passes, so hooks that are already installed in a project need no change. `--json` keeps its one document.
 */
export function isCommitRun(options, env = process.env) {
  return Boolean(options.ci && !options.json && env.GIT_INDEX_FILE);
}

/** "a, b, c and 4 more", for a warning that is about several files at once. */
export function nameFiles(files, most = 3) {
  const shown = files.slice(0, most).join(', ');
  return files.length > most ? fill(t().commands.commitOutput.moreFiles, { files: shown, count: files.length - most }) : shown;
}

/**
 * Collects what a check run prints and what it warns about.
 * `warn({ check, where, what, fix })` is handed to each check of this commit; they are not looked for in the printed text.
 */
export function createCommitOutput() {
  const warnings = [];
  const lines = [];
  let aboutCommit = false;
  let done = false;
  return {
    warnings,
    warn(warning) {
      const same = (w) => w.check === warning.check && w.where === warning.where && w.what === warning.what;
      if (!warnings.some(same)) warnings.push(warning);
    },
    capture(text) { for (const line of text.split('\n')) lines.push({ line, aboutCommit }); },
    aboutThisCommit() { aboutCommit = true; },
    aboutTheProject() { aboutCommit = false; },
    concluded() { done = true; },

    /** @param {{version: string, files: number, verdict: string, blocked: boolean}|null} end  null: the run did not reach its end */
    print(end, log = console.log) {
      const m = t().commands.commitOutput;
      if (!done || !end || end.blocked) {
        for (const { line } of lines) log(line);
      } else {
        log(chalk.gray(fill(m.head, { version: end.version, files: end.files })));
        const notices = lines.filter((l) => !l.aboutCommit).map((l) => l.line.trim()).filter((l) => /^[^\p{L}]*?[⚠✗]/u.test(stripVTControlCharacters(l)));
        if (notices.length > 0) {
          log(chalk.gray(`  ${m.notices}`));
          for (const line of notices.slice(0, MOST_NOTICES)) log(`    ${line}`);
          if (notices.length > MOST_NOTICES) log(chalk.gray(`    ${fill(m.andMore, { count: notices.length - MOST_NOTICES })}`));
        }
        log();
        for (const { line } of lines.filter((l) => l.aboutCommit)) log(line);
      }
      if (!done || !end) return;
      if (warnings.length > 0) {
        log(chalk.yellow(fill(m.warningsHead, { count: warnings.length })));
        const perCheck = {};
        for (const w of warnings) {
          perCheck[w.check] = (perCheck[w.check] || 0) + 1;
          if (perCheck[w.check] <= MOST_PER_CHECK) log(chalk.yellow(`  - ${fill(m.item, w)}`));
        }
        for (const [check, count] of Object.entries(perCheck)) {
          if (count > MOST_PER_CHECK) log(chalk.yellow(`  - [${check}] ${fill(m.andMore, { count: count - MOST_PER_CHECK })}`));
        }
        log();
      }
      if (end.blocked) log(chalk.yellow(end.verdict));
      else if (warnings.length > 0) log(chalk.yellow(fill(m.verdictWithWarnings, { count: warnings.length })));
      else log(chalk.green(end.verdict));
      log();
    }
  };
}

/** Run `check` with everything it prints to stdout held back for `output`. What was held back is never lost: a throw prints it too. */
export async function holdBack(output, check) {
  const realWrite = process.stdout.write;
  const saved = { log: console.log, info: console.info, warn: console.warn };
  const hold = (...args) => output.capture(args.map(String).join(' '));
  const release = () => {
    process.stdout.write = realWrite;
    Object.assign(console, saved);
  };
  let end = null;
  try {
    process.stdout.write = (chunk) => { output.capture(String(chunk).replace(/\n$/, '')); return true; };
    console.log = console.info = console.warn = hold;
    end = await check();
  } finally {
    release();
    output.print(end);
  }
}
