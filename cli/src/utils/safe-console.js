/**
 * Make terminal control characters in printed text visible instead of letting the terminal obey them.
 *
 * UDS prints names it did not write: file names found in `.standards/`, versions and paths read from a
 * manifest, agent names from front matter. In a cloned project any of them can hold an escape sequence,
 * and printed raw it clears the screen, moves the cursor, or changes the window title (CWE-150).
 *
 * The guard sits at the one exit every command shares, `console.*`, so a new command cannot forget it.
 * Two kinds of output do not pass through it: prompts and spinners, which draw with control codes of
 * their own, and the MCP server, which writes JSON (JSON already escapes these characters).
 */

// A colour or style code: what chalk writes. It stays as it is.
const COLOUR = '\\u001b\\[[0-9;]*m';
// Everything else a terminal may act on: C0 except tab and line endings, DEL, and C1. A carriage return
// on its own counts, because it lets the next characters overwrite the line.
const CONTROL = '\\r(?!\\n)|[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\u007f-\\u009f]';
const COLOUR_OR_CONTROL = new RegExp(`${COLOUR}|${CONTROL}`, 'g');

/**
 * Replace each control character with its `\uXXXX` form. That form is valid inside a JSON string, so
 * output that is JSON still parses to the original value.
 * @param {string} text
 * @returns {string}
 */
export function showControlCharacters(text) {
  return text.replace(COLOUR_OR_CONTROL, (match) => (
    match.length > 1 ? match : `\\u${match.charCodeAt(0).toString(16).padStart(4, '0')}`
  ));
}

/**
 * Wrap the text methods of a console. Values that are not strings are left to `console` itself, which
 * already escapes control characters inside objects.
 * @param {Console} [target]
 */
export function guardConsole(target = console) {
  for (const method of ['log', 'info', 'warn', 'error']) {
    const print = target[method].bind(target);
    target[method] = (...values) => print(...values.map((value) => (
      typeof value === 'string' ? showControlCharacters(value) : value
    )));
  }
}
