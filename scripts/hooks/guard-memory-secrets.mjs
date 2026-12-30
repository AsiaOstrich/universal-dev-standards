#!/usr/bin/env node
/**
 * UDS Hook: keep credentials out of memory files
 *
 * Claude Code PostToolUse, matcher `Bash|Write|Edit|MultiEdit`.
 *
 *   - After a tool wrote a memory file: every credential in it is replaced ON DISK by `[REDACTED:<kind>]`.
 *   - After a command whose purpose is to print credentials (`printenv`, `cat .env`, `gh auth token`): the output is
 *     remembered as salted hashes for this session, and any line of it that later reaches a memory file is replaced too.
 *
 * Why after the write and not before: the file is what counts, and changing it works the same for every tool. Changing a
 * tool's input before it runs would also need a decision about the user's permission prompt.
 *
 * Exit code: 0 = nothing to say; 2 = something was masked, or could not be checked. For PostToolUse, exit 2 hands stderr to
 * the model; the tool has already run. The message names the kind and the line, never the value.
 *
 * Not covered: memory kept by an MCP server, the session transcript, a credential in a form no pattern knows, the output of
 * a command this file does not list, a secret file copied or redirected straight into a memory file (the output is never seen;
 * only the patterns apply), a value reworded or split. The hashes are salted, not encrypted: a short value can be guessed by
 * someone who can read this user's temp folder.
 *
 * Usage: echo '{"tool_name":"Write","tool_input":{"file_path":".memory/a.yaml"},"cwd":"..."}' | node guard-memory-secrets.mjs
 *
 * @see core/developer-memory.md (3.1, De-identification)
 */

import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const TELL_MODEL = 2;
const MAX_BYTES = 5 * 1024 * 1024;
const KEEP_DAYS = 7;

/** Where AI tools and the UDS memory standards keep memory. */
const MEMORY_PATHS = [
  /(?:^|\/)\.memory\//,
  /(?:^|\/)\.project-context\//,
  /\/projects\/[^/]+\/memory\//,
  /(?:^|\/)\.claude\/agent-memory(?:-local)?\//,
  /(?:^|\/)MEMORY\.md$/,
];
export const isMemoryFile = (path) => MEMORY_PATHS.some((re) => re.test(path.replace(/\\/g, '/')));

const KNOWN = [
  // The header and the key material after it. Never "everything up to the end of the file": a note that only mentions the
  // header, or holds a cut-off key, must keep its other lines.
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----(?:(?:\\r|\\n|\s)+(?:[A-Za-z-]+: [^\n\\]+|[A-Za-z0-9+/=]{16,}))+(?:(?:(?:\\r|\\n|\s)+[A-Za-z0-9+/=]{1,15})?(?:\\r|\\n|\s)*-----END [A-Z ]*PRIVATE KEY(?: BLOCK)?-----)?/g],
  ['aws-key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g],
  ['gitlab-token', /\bglpat-[A-Za-z0-9_-]{20,}/g],
  ['slack-token', /\bxox[abeprs]-[A-Za-z0-9-]{10,}/g],
  ['api-key', /\b(?:sk|rk)[-_](?:ant-|proj-|live_|test_)?[A-Za-z0-9_-]{20,}/g],
  ['google-key', /\bAIza[0-9A-Za-z_-]{35}|\bya29\.[0-9A-Za-z_-]{20,}/g],
  ['npm-token', /\bnpm_[A-Za-z0-9]{36}/g],
  ['jwt', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g],
];
// Only the captured value is replaced; the name in front of it stays readable.
const NAMED = [
  ['password', /:\/\/[^\s:/@]{1,200}:([^\s/@]{3,200})@/g, () => true],
  ['token', /\bBearer\s+([A-Za-z0-9._~+/=-]{16,})/g, (v) => /\d/.test(v)],
  ['password', /(?:pass(?:word|wd|phrase)|密碼|密码)["'`]?\s*[:=：＝]\s*["'`]?([^\s"'`，。]{8,})/gi, (v) => !v.startsWith('/') && /[^a-z.,;:_-]/.test(v.replace(/[()[\]{},;:]+$/, ''))],
  ['secret', /(?:api[_-]?key|access[_-]?key|secret|token|credential)[A-Za-z0-9_-]{0,40}["'`]?\s*[:=]\s*["'`]?([A-Za-z0-9._~+/=-]{12,})/gi, (v) => /\d/.test(v) && /[A-Za-z]/.test(v)],
];
/** A reference to a secret is not a secret: `$TOKEN`, `${TOKEN}`, `<token>`, `process.env.X`, an earlier mask. */
const PLACEHOLDER = /^(?:[$<{[*%]|process\.env|os\.environ|x{4,}|your[-_])/i;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Replace every credential a pattern knows. `found` gets {kind, line}; never the value. */
export function maskPatterns(text, found = []) {
  let out = text;
  for (const [kind, re] of KNOWN) {
    out = out.replace(re, (match, ...rest) => {
      const at = rest.findLast((x) => typeof x === 'number');
      found.push({ kind, line: lineOf(out, at) });
      return `[REDACTED:${kind}]${'\n'.repeat(match.split('\n').length - 1)}`;
    });
  }
  for (const [kind, re, looksReal] of NAMED) {
    out = out.replace(re, (match, value, at) => {
      if (PLACEHOLDER.test(value) || !looksReal(value)) return match;
      found.push({ kind, line: lineOf(out, at) });
      const start = match.lastIndexOf(value);
      return `${match.slice(0, start)}[REDACTED:${kind}]${match.slice(start + value.length)}`;
    });
  }
  return out;
}

// ── Commands that print credentials ─────────────────────────────────────────────────────────────────────────────────

const SECRET_FILE = /(?:^|[/\\])(?:\.env(?:\.(?!example|sample|template|dist)[\w.-]+)?|\.netrc|\.pgpass|\.npmrc|\.pypirc|credentials(?:\.json)?|id_(?:rsa|dsa|ecdsa|ed25519)|[\w.-]+\.(?:pem|key|p12|pfx))$/i;
const READERS = new Set(['cat', 'bat', 'less', 'more', 'head', 'tail', 'grep', 'rg', 'sed', 'awk', 'strings', 'type', 'Get-Content', 'gc', 'jq', 'yq', 'base64']);
const PRINTERS = [
  /^printenv\b/, /^export\s+-p\b/, /^(?:set|export)$/, /^env(?:\s+(?:-\S+|\w+=\S*))*$/,
  /^gh\s+auth\s+(?:token\b|status\b.*(?:-t\b|--show-token))/,
  /^aws\s+.*\b(?:configure\s+(?:get|export-credentials)|get-secret-value|get-session-token|assume-role\S*|--with-decryption)\b/,
  /^aws\s+.*--with-decryption\b/,
  /^gcloud\s+.*\b(?:print-access-token|print-identity-token|versions\s+access)\b/,
  /^az\s+(?:account\s+get-access-token|keyvault\s+secret\s+show)\b/,
  /^vault\s+(?:read|kv\s+get|token\s+create)\b/, /^op\s+(?:read|item\s+get)\b/, /^pass\s+(?:show\b|[\w-]+\/)/,
  /^kubectl\s+.*\bget\s+secrets?\b.*(?:-o|--output)/, /^security\s+find-\S+-password\b/, /^heroku\s+config\b/, /^doppler\s+secrets\b/,
];

/** Does any part of this command line exist to print a credential? */
export function printsCredentials(command) {
  return command.split(/&&|\|\||[;|\n]|\$\(|`/).some((part) => {
    const text = part.trim().replace(/^(?:sudo\s+|\w+=\S*\s+)+/, '').replace(/\)+$/, '').replace(/\s*\d?>+\s*\S+$/, '').trim();
    if (PRINTERS.some((re) => re.test(text))) return true;
    const words = text.split(/\s+/).map((w) => w.replace(/^["'<]+|["']+$/g, ''));
    return READERS.has(words[0]) && words.slice(1).some((w) => SECRET_FILE.test(w));
  });
}

const bare = (line) => line.trim().replace(/^(?:[-*>+]\s+|\d+\.\s+)+/, '').replace(/^[`"']+|[`"',;]+$/g, '').trim();
const SECRET_NAME = /pass|secret|token|key|credential|auth|private/i;
const looksRandom = (v) => /^[\w+/=.~-]{16,}$/.test(v) && /\d/.test(v) && /[A-Za-z]/.test(v) && !/^[/.~]/.test(v);
const words = (line) => line.split(/[\s"'`,;()<>]+/).flatMap((w) => [w, w.replace(/^[^=:]*[=:]/, '')]).map((w) => w.replace(/[.。，:]+$/, '')).filter((w) => w.length >= 8);

/** What to remember of an output: each whole line, and the values in it that look like the credential itself. */
function fragments(output) {
  const lines = output.split(/\r?\n/).map(bare).filter((l) => l.length >= 8 && /[A-Za-z0-9]{4}/.test(l));
  const values = lines.flatMap((line) => {
    const named = /^(?:export\s+)?["']?([\w.-]+)["']?\s*[=:]\s*["']?(.+?)["',]*$/.exec(line);
    if (named && SECRET_NAME.test(named[1])) return [named[2].trim()].filter((v) => v.length >= 8);
    return words(line).filter(looksRandom);
  });
  return { lines, values };
}

/** `a b c` with size 2 -> `a b`, `b c`: a remembered value can hold spaces. */
function phrases(line, size) {
  const parts = line.split(' ');
  return parts.slice(size - 1).map((_, i) => parts.slice(i, i + size).join(' ').replace(/^["'`(]+|["'`).,;。，]+$/g, ''));
}

const storeDir = () => join(tmpdir(), `uds-memory-guard-${process.getuid?.() ?? 'user'}`);
const storeFile = (session) => join(storeDir(), `${createHash('sha256').update(session).digest('hex').slice(0, 32)}.json`);
const digest = (salt, text) => createHash('sha256').update(salt).update(text).digest('base64url');

function loadStore(session) {
  if (!session || !existsSync(storeFile(session))) return { salt: randomBytes(16).toString('hex'), lines: [], values: [], sizes: [] };
  return JSON.parse(readFileSync(storeFile(session), 'utf8'));
}

function remember(session, output) {
  const store = loadStore(session);
  const { lines, values } = fragments(output);
  store.lines = [...new Set([...store.lines, ...lines.map((l) => digest(store.salt, l))])];
  store.values = [...new Set([...store.values, ...values.map((v) => digest(store.salt, v))])];
  store.sizes = [...new Set([...store.sizes, ...values.map((v) => v.split(' ').length)])];
  mkdirSync(storeDir(), { recursive: true, mode: 0o700 });
  if (process.getuid && statSync(storeDir()).uid !== process.getuid()) throw new Error('the store belongs to another user');
  for (const name of readdirSync(storeDir())) {
    const path = join(storeDir(), name);
    if (Date.now() - statSync(path).mtimeMs > KEEP_DAYS * 86400e3) rmSync(path, { force: true });
  }
  writeFileSync(storeFile(session), JSON.stringify(store), { mode: 0o600 });
}

/** Replace every line, and every credential value, that came from an output remembered in this session. */
function maskRemembered(text, store, found) {
  if (store.lines.length === 0 && store.values.length === 0) return text;
  const lines = new Set(store.lines);
  const values = new Set(store.values);
  return text.split('\n').map((line, i) => {
    const core = bare(line);
    if (core && lines.has(digest(store.salt, core))) {
      found.push({ kind: 'credential-output', line: i + 1 });
      return line.replace(core, '[REDACTED:credential-output]');
    }
    let out = line;
    const candidates = [...words(line), ...store.sizes.filter((n) => n > 1).flatMap((n) => phrases(line, n))];
    for (const word of new Set(candidates)) {
      if (!values.has(digest(store.salt, word))) continue;
      found.push({ kind: 'credential-output', line: i + 1 });
      out = out.split(word).join('[REDACTED:credential-output]');
    }
    return out;
  }).join('\n');
}

// ── The hook ────────────────────────────────────────────────────────────────────────────────────────────────────────

const say = [];
const tell = (text) => say.push(`[UDS memory guard] ${text}`);

/** Mask one memory file in place. */
function guardFile(path, session) {
  if (!existsSync(path) || !statSync(path).isFile()) return;
  if (statSync(path).size > MAX_BYTES) {
    tell(`${path} is over 5 MB and was NOT checked for credentials.`);
    return;
  }
  const before = readFileSync(path, 'utf8');
  const found = [];
  const after = maskPatterns(maskRemembered(before, loadStore(session), found), found);
  if (after === before) return;
  writeFileSync(path, after); // wire:memory-file-masked
  const list = [...new Set(found.map((f) => `line ${f.line}: ${f.kind}`))].join('; ');
  tell(`Masked in ${path} (${list}). The file on disk has changed: read it again before editing, and do not write the value back. If it was a real credential, tell the user to replace it: it may still be in the session transcript. If the masked text was not a credential, tell the user which line it was.`);
}

/** Existing memory files a shell command names. */
function memoryFilesIn(command, cwd) {
  const paths = command.split(/[\s;|&<>()]+/).map((w) => w.replace(/^["']+|["']+$/g, '').replace(/^(?:~|\$HOME|\$\{HOME\})(?=\/)/, homedir()));
  return [...new Set(paths.filter((w) => w && isMemoryFile(w)).map((w) => resolve(cwd, w)))];
}

export function runHook(raw) {
  if (!raw.trim()) return;
  let payload = null;
  try {
    payload = JSON.parse(raw);
  } catch { /* reported below; the parser's own message can quote the input, so it is not repeated */ }
  if (typeof payload?.tool_name !== 'string' || typeof payload.tool_input !== 'object' || payload.tool_input === null) {
    tell('The hook input could not be read, so memory files were NOT checked for credentials.');
    return;
  }
  const { tool_input: input, session_id: session } = payload;
  const cwd = payload.cwd || process.cwd();
  if (payload.tool_name !== 'Bash') {
    if (typeof input.file_path === 'string' && isMemoryFile(input.file_path)) guardFile(resolve(cwd, input.file_path), session);
    return;
  }
  const command = typeof input.command === 'string' ? input.command : '';
  if (printsCredentials(command)) {
    const response = payload.tool_response;
    const output = typeof response === 'string' ? response : [response?.stdout, response?.stderr].filter((x) => typeof x === 'string').join('\n');
    if (session && output) remember(session, output); // wire:output-remembered
    else if (output) tell('This command prints credentials and the hook input has no session id, so its output cannot be recognised later. Do not save any of it to memory.');
  }
  for (const path of memoryFilesIn(command, cwd)) guardFile(path, session);
}

if (process.argv[1]?.endsWith('guard-memory-secrets.mjs')) {
  try {
    runHook(readFileSync(0, 'utf8'));
  } catch (error) {
    tell(`The check stopped (${error.code || error.name}), so memory files were NOT fully checked for credentials.`);
  }
  if (say.length > 0) {
    console.error(say.join('\n'));
    process.exit(TELL_MODEL);
  }
}
