/**
 * `--now <YYYY-MM-DD>` stands in for today (how old the skill verification stamps are). A value that is not a real day
 * used to be dropped without a word and today used instead, with exit 0: the caller believed it had pinned the date.
 *
 * @module utils/now-option
 */

/**
 * @param {string|undefined} now - the option as typed; undefined when it was not given
 * @returns {boolean} true when the value was refused (the message is printed and the exit code set)
 */
export function rejectBadNow(now) {
  if (now === undefined) return false;
  const time = /^\d{4}-\d{2}-\d{2}$/.test(now) ? Date.parse(`${now}T00:00:00Z`) : NaN;
  // Date.parse rolls 2026-02-30 over into March, so the day has to come back as it was written.
  if (!Number.isNaN(time) && new Date(time).toISOString().startsWith(now)) return false;
  console.error(`error: --now expects YYYY-MM-DD, got "${now}"`);
  process.exitCode = 1;
  return true;
}
