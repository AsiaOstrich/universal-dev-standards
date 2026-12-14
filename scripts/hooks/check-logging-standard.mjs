#!/usr/bin/env node
/**
 * UDS Hook: Structured Logging Check
 *
 * Checks code for unstructured logging calls (console.log, console.warn, etc.)
 * and suggests using structured logging instead.
 * Exit code: 0 = pass, 2 = unstructured logging found
 *
 * Why 2 and not 1: Claude Code shows a PostToolUse hook's stderr to the model only on
 * exit 2. Any other non-zero code is a non-blocking hook error that the model never
 * sees, so the suggestion would reach nobody. (The Write has already happened, so
 * exit 2 here feeds the message back; it cannot undo anything.)
 *
 * Input, in order of preference:
 *   1. Claude Code PostToolUse payload on stdin: only the written text
 *      (`tool_input.content`, or `tool_input.new_string` for an Edit) is checked,
 *      never the other fields such as file_path.
 *   2. Raw code on stdin when stdin is not a JSON object.
 *   3. Code as argv[2].
 *
 * Usage: echo 'console.log("debug")' | node check-logging-standard.mjs
 *    or: node check-logging-standard.mjs 'console.log("debug")'
 *
 * Performance target: < 500ms
 *
 * @see docs/specs/SPEC-HOOKS-001-core-standard-hooks.md (REQ-3)
 */

const UNSTRUCTURED_PATTERNS = [
  /console\.log\(/,
  /console\.warn\(/,
  /console\.error\(/,
  /console\.info\(/,
  /console\.debug\(/,
];

/**
 * Check if code contains unstructured logging calls.
 * @param {string} code - The code to check
 * @returns {boolean} true if unstructured logging found
 */
export function hasUnstructuredLogging(code) {
  if (!code || typeof code !== 'string') return false;
  return UNSTRUCTURED_PATTERNS.some((p) => p.test(code));
}

/**
 * The code to check, from stdin text. A Claude Code payload yields only the written
 * text (null when it carries none); anything else is raw code.
 * @param {string} raw
 * @returns {string|null}
 */
export function codeFromInput(raw) {
  let payload;
  try { payload = JSON.parse(raw); } catch { return raw; }
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return raw;
  const text = payload.tool_input?.content ?? payload.tool_input?.new_string;
  return typeof text === 'string' ? text : null;
}

const FEEDBACK_EXIT_CODE = 2;

/**
 * Leave with the verdict. First the run is written to the project's local record
 * (.standards/telemetry.jsonl, what `uds report` reads; on by default, stays on the machine). Then, if the
 * project opted in to telemetry upload (.uds/config.json), the result is sent within a short time limit.
 * The exit code is the verdict whatever happens in either step, and a hook script that cannot load the
 * telemetry module still gives its verdict. Upload is off by default, in which case nothing is sent.
 * @param {number} exitCode
 * @param {number} startedAt - Date.now() when the hook started
 */
async function finish(exitCode, startedAt) {
  try {
    const { recordTelemetry, uploadTelemetry } = await import('./telemetry-wrapper.mjs');
    const entry = {
      standard_id: 'logging',
      hook_type: 'PostToolUse',
      exitCode,
      duration_ms: Date.now() - startedAt,
    };
    recordTelemetry(process.cwd(), entry); // wire:hook-records-local
    await uploadTelemetry(process.cwd(), entry); // wire:hook-calls-upload
  } catch { /* telemetry never changes the verdict */ }
  process.exit(exitCode);
}

function verdict(code, startedAt) {
  if (hasUnstructuredLogging(code)) {
    console.error('Unstructured logging detected. Use structured logging (e.g., JSON logger) instead.');
    return finish(FEEDBACK_EXIT_CODE, startedAt);
  }
  return finish(0, startedAt);
}

// CLI mode
if (process.argv[1] && process.argv[1].endsWith('check-logging-standard.mjs')) {
  const startedAt = Date.now();
  const input = process.argv[2];
  if (input === '--languages') {
    // `uds init --with-hooks` asks every installed hook this question (hooks-installer probeLanguageLimits).
    // The logging check reads no prose, so it has no language limit to declare. It is a question, not a run:
    // answering it must not be counted as a hook execution in the local record or the upload.
    process.exit(0);
  } else if (input) {
    verdict(input, startedAt);
  } else {
    let data = '';
    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => {
      const raw = data.trim();
      verdict(raw ? codeFromInput(raw) : null, startedAt);
    });
  }
}
