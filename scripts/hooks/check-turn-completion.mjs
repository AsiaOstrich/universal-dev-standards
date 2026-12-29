#!/usr/bin/env node
/**
 * UDS Hook: Turn Completion Integrity — Claude Code adapter
 *
 * Runs at turn end. Blocks when the agent's final message states a first-person
 * commitment to a next action that the turn then ended without taking.
 *
 * Contract (Claude Code Stop hook):
 *   stdin  — JSON with session_id, transcript_path, stop_hook_active, and
 *            (current Claude Code) last_assistant_message
 *   block  — print {"decision":"block","reason":"..."} on stdout, exit 0
 *   allow  — print nothing, exit 0
 *
 * Every failure path allows. See core/turn-completion-integrity.md R5: a hook
 * that can trap a session is worse than none, because the only recovery a human
 * has is to disable it, and they will disable it permanently.
 *
 * This file is one of several per-harness adapters (see also
 * check-turn-completion-codex.mjs, check-turn-completion-gemini.mjs). Judgement
 * — packs, cooldown, the rolling window, the self-echo marker — lives in
 * turn-completion/engine.mjs and is shared by all of them; this file's only job
 * is reading Claude Code's stdin/transcript shape and writing Claude Code's
 * output shape.
 *
 * The agent's final message is taken from stdin's `last_assistant_message`
 * when present, NOT from the transcript. Measured 2026-09-28 against Claude
 * Code 2.1.283 in a live `claude -p` session: at the moment the Stop hook runs,
 * the transcript does not yet contain the final assistant message — the
 * adapter read "" and allowed 5 of 5 turns that should have blocked. (In a
 * longer session it would have read the PREVIOUS turn's message instead.)
 * Every self-test and unit test passed throughout, because they all hand the
 * adapter a transcript that is already complete. The transcript is still read
 * for the human's side (R9), which is written at the start of the turn, and
 * as the fallback for Claude Code versions that do not send the field.
 *
 * Usage: node check-turn-completion.mjs  (reads stdin)
 *        node check-turn-completion.mjs --self-test
 *        node check-turn-completion.mjs --languages
 *
 * @see docs/specs/SPEC-HOOKS-001-core-standard-hooks.md
 * @see core/turn-completion-integrity.md
 */
import { readFileSync, existsSync } from 'node:fs';
import {
  VERSION, SHIPPED_LOCALES, SELF_ECHO, decide, loadPacks, isSelfEcho,
  runSelfTest, printLanguages,
} from './turn-completion/engine.mjs';

export { VERSION, SHIPPED_LOCALES, SELF_ECHO, loadPacks };

/** Plain text of a transcript message, or '' if it carries none. */
function textOf(msg) {
  const c = msg && msg.content;
  if (typeof c === 'string') return c;
  if (!Array.isArray(c)) return '';
  // Tool results also arrive with role "user"; only text blocks are prose.
  const parts = c.filter((p) => p && p.type === 'text').map((p) => p.text || '');
  return parts.some((p) => p.trim()) ? parts.join('\n') : '';
}

/**
 * Last assistant message and last human message in a Claude Code JSONL
 * transcript. The human's message is needed because a turn that ends by their
 * instruction looks, from the agent's words alone, exactly like one that ends
 * on an abandoned commitment.
 *
 * `acted`: since that message, the agent called a tool that changes files or runs commands (R13). Records checked on
 * 2026-12-26 against a real session: a tool call is a `tool_use` part of an assistant message, and what a hook or another
 * session writes back carries `isMeta`, so it does not start a new turn. A subagent's records carry `isSidechain`.
 */
const ACTING_TOOLS = new Set(['Edit', 'MultiEdit', 'Write', 'NotebookEdit', 'Bash', 'PowerShell']);

export function lastMessages(transcriptPath) {
  let assistant = '';
  let user = '';
  let acted = false;
  for (const line of readFileSync(transcriptPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let ev;
    try { ev = JSON.parse(line); } catch { continue; }
    const msg = ev && ev.message;
    if (!msg) continue;
    if (msg.role === 'assistant' && !ev.isSidechain && Array.isArray(msg.content)
        && msg.content.some((p) => p && p.type === 'tool_use' && ACTING_TOOLS.has(p.name))) acted = true;
    const t = textOf(msg);
    if (!t) continue;
    if (msg.role === 'assistant') assistant = t;
    else if (msg.role === 'user' && !isSelfEcho(t)) {
      user = t;
      if (!ev.isMeta && !ev.isSidechain) acted = false;
    }
  }
  return { assistant, user, acted };
}

async function main() {
  let raw = '';
  try {
    raw = readFileSync(0, 'utf8');
  } catch {
    return;
  }

  let data;
  try { data = JSON.parse(raw); } catch { return; }
  if (!data || typeof data !== 'object') return;
  if (data.stop_hook_active === true) return;

  const fromStdin = typeof data.last_assistant_message === 'string' ? data.last_assistant_message : null;

  const tp = data.transcript_path;
  let msgs = { assistant: '', user: '' };
  if (tp && existsSync(tp)) {
    try { msgs = lastMessages(tp); } catch { /* human side unknown; see below */ }
  } else if (fromStdin === null) {
    return;   // no message from either source: cannot tell is not the same as should block
  }

  const verdict = await decide({
    sessionId: data.session_id,
    assistantText: fromStdin !== null ? fromStdin : msgs.assistant,
    userText: msgs.user,
    acted: msgs.acted, // wire:claude-passes-acted
  });
  if (!verdict.fire) return;

  process.stdout.write(JSON.stringify({ decision: 'block', reason: verdict.reason }));
}

const arg = process.argv[2];
if (arg === '--self-test') {
  process.exit((await runSelfTest('turn-completion')) ? 0 : 1);
} else if (arg === '--languages') {
  await printLanguages();
} else {
  try { await main(); } catch { /* R5 */ }
}
