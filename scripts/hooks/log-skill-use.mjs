#!/usr/bin/env node
/**
 * UDS Hook: Skill Use Log
 *
 * PreToolUse, matcher `Skill`. Each time the model calls a skill, this appends one line to
 * `.standards/skill-use.jsonl`:
 *
 *     {"timestamp":"2026-12-15T10:00:00.000Z","skill_name":"commit-standards"}
 *
 * It exists so a later report can list the installed skills that were never called (dev-platform DEC-161 D2;
 * `skill_name` is the field name XSPEC-210 section 5 uses).
 *
 * What it does NOT record (a line that carried either would be a leak, so there is no field for them):
 *   - the user's name
 *   - the skill's arguments (`tool_input.args`), which can hold paths or secrets
 *
 * Unreadable input: when the payload is not JSON, carries no skill name, or carries a "name" that is not a
 * plain skill identifier (for example one with spaces, which could be an argument string), the line is written
 * with `skill_name` = "unreadable" (UNREADABLE_SKILL_NAME). It is never written blank: a blank name would
 * count a broken payload as a normal call.
 *
 * Never blocks: always exits 0, whatever happens, including a failed write (one line on stderr says so).
 * The file is cut to its newer half above 2MB by the shared writer in telemetry-wrapper.mjs
 * (`appendJsonlCapped`), the same cap and append the local telemetry record uses. Local only: nothing is sent.
 *
 * Opt-in: wired only when the project installed `ai-instruction-standards` and ran `uds update --with-hooks`
 * (or `uds init --with-hooks`); see the `enforcement:` block in ai/standards/ai-instruction-standards.ai.yaml.
 *
 * [UNKNOWN] whether Claude Code fires PreToolUse for `Skill` when the USER types `/name` directly. Not
 * measured. Until it is, read this file as "skills the model called", not "skills used".
 *
 * Usage: echo '{"tool_name":"Skill","tool_input":{"skill":"commit-standards"}}' | node log-skill-use.mjs
 */

export const SKILL_USE_FILE = '.standards/skill-use.jsonl';
export const UNREADABLE_SKILL_NAME = 'unreadable';

// A skill identifier: letters, digits, and . _ - : / (plugin prefix "plugin:skill"). No spaces, so an
// argument string cannot pass for a name.
const SKILL_NAME = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,99}$/;

/**
 * The skill name in a PreToolUse payload, or UNREADABLE_SKILL_NAME. Reads `tool_input.skill` only.
 * @param {string} raw - stdin text
 * @returns {string}
 */
export function skillNameFromInput(raw) {
  try {
    const payload = JSON.parse(raw);
    const name = payload?.tool_input?.skill;
    if (typeof name !== 'string') return UNREADABLE_SKILL_NAME;
    const bare = name.trim().replace(/^\//, '');
    return SKILL_NAME.test(bare) ? bare : UNREADABLE_SKILL_NAME;
  } catch {
    return UNREADABLE_SKILL_NAME;
  }
}

async function logSkillUse(raw) {
  try {
    const { appendJsonlCapped } = await import('./telemetry-wrapper.mjs');
    const record = { timestamp: new Date().toISOString(), skill_name: skillNameFromInput(raw) };
    appendJsonlCapped(process.cwd(), SKILL_USE_FILE, record); // wire:hook-writes-skill-use-log
  } catch (err) {
    try {
      process.stderr.write(`[uds] could not write ${SKILL_USE_FILE}; this skill call is missing from the log: ${err.message}\n`);
    } catch { /* stderr itself is gone: nothing more to do */ }
  }
}

// CLI mode
if (process.argv[1] && process.argv[1].endsWith('log-skill-use.mjs')) {
  if (process.argv[2] === '--languages') {
    // `uds init --with-hooks` asks every installed hook this question. It reads no prose, so it has no
    // language limit to declare, and answering it is not a skill call: nothing is logged.
    process.exit(0);
  }
  let data = '';
  let finished = false;
  const finish = async () => {
    if (finished) return;
    finished = true;
    await logSkillUse(data);
    process.exit(0);
  };
  process.stdin.setEncoding('utf-8');
  process.stdin.on('data', (chunk) => { data += chunk; });
  process.stdin.on('end', finish);
  process.stdin.on('error', finish); // a broken stdin is logged as unreadable input
}
