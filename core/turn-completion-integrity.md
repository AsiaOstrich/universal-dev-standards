# Turn Completion Integrity

> **Language**: English | [繁體中文](../locales/zh-TW/core/turn-completion-integrity.md)

**Version**: 1.7.0
**Applicability**: Any harness where an agent ends a turn and hands control back to a human
**Scope**: universal
**Industry Standards**: none claimed — derived from observed failures, see Evidence

---

## Purpose

An agent writes *"I'll do X next"* and then ends the turn without doing X.

The human reads a sentence describing work that was never done. Nothing errors, no
check fails, and the transcript reads like progress. The next turn starts from a
state the human believes is further along than it is.

This is not a knowledge failure — the agent named the correct next step. It is a
**closure** failure: the turn ended at the point where the work should have started.

---

## The Rule

**R1.** If the agent's final message states a first-person commitment to a next
action, the turn MUST NOT end until that action is taken or the agent states what
blocks it.

**R2.** "What blocks it" means naming the person or input each remaining item waits
on. *"The main parts are done"* is not a blocker statement; *"the deploy waits on
your key, the doc waits on nothing and I am doing it now"* is.

**R3.** A rule written only in the agent's instructions is not enforcement. R1 MUST
be evaluated **at the moment the turn ends**, by something that is not the agent.

---

## Why R3 exists

The instruction form of this rule was written into a project's agent instructions and
violated inside the same session that read it. It was then written into a published
standard, marked optional, with no checker reading it; the same violation recurred
seven days later.

An instruction is an input. The failure happens at a decision point — *"I am about to
end this turn"* — and an input that is not consulted at that point is not in effect.
This is the general shape: **a documented requirement with no enforcement at its
decision point is a suggestion, and its compliance is unmeasured, not high.**

---

## What the check MUST NOT do

**R4. Do not block on work that is always outstanding.** A repository always has open
TODOs, a backlog always has items. A gate that is true on every turn is turned off,
and then it protects nothing. The check fires **only** on a commitment the agent made
in that message.

**R5. Fail open, always.** Any error — unreadable transcript, missing field, malformed
JSON, unexpected schema — MUST let the turn end. A hook that can trap a session is
worse than no hook, because the human's only recovery is to disable it, and they will
disable it permanently.

**R6. Bound the blocking.** The check MUST enforce
(a) a cooldown between blocks, and
(b) a cap on blocks within a **rolling time window**.

A cap counted per session with no reset is not a safety limit — it is an off switch on
a delay, and it disarms silently in exactly the long session where the rule matters
most.

---

## The human can end the turn, and the agent's words cannot say so

**R9.** The check MUST exempt a turn the human asked to end, and MUST determine
that from the human's own most recent message — not from the agent's.

This rule exists because its absence was measured, once, on the first real
firing after this standard shipped. The human wrote *"pause, I'm going home"*;
the agent acknowledged and listed what it would resume; the check read an
abandoned commitment and blocked.

The detector was not wrong about the pattern. **A turn ending by instruction and
a turn ending on an abandoned commitment produce the same words from the agent**,
because in both cases the agent names work it is not doing now. Nothing in the
final message separates them, so a check that reads only that message cannot.

**R10.** The stop-request pattern MUST be narrow, and its corpus MUST include
work instructions that merely contain a stopping word. A false exemption is not
one missed block: it silences the check for the rest of the session. During
implementation the pattern matched *"stop using the hardcoded list and walk the
registry instead"* — an instruction to do work, read as an instruction to stop.

**R11.** The check's own block message re-enters the transcript as a human turn.
It MUST be able to recognise its own output and skip it when looking for the
human's last message.

Without this, R9 works exactly once. The block message becomes "the human's most
recent message" on the next run, the real instruction to stop is hidden behind
it, and the exemption disappears — silently, and only in the situation it was
built for.

This is the same family as a detector matching the prose that documents it,
one step further along: **the check reads its own output.** Carry a fixed marker
string in the block message and skip any human turn containing it.

**R12.** The check MUST be able to recognise the ending R2 defines. A check that
enforces R2 but cannot see an itemized blocker list blocks the one ending the
standard asks for — it punishes correct behaviour, and that is a faster way to
get uninstalled than missing a violation.

Recognition needs three things, and dropping any one of them was measured to
break it:

| Requirement | Why |
|---|---|
| Two or more list items | One item with an attribution is a sentence, not an itemization |
| A blocker attribution in the item, or in the line that introduces the list | Real writing puts it in the preamble — *"the rest are all on you, itemized:"* — and requiring it per item missed the first real message it was tested against |
| No vague-completion phrase | *"the rest are done"* is the summary R2 rejects; a list that disposes of the remainder that way is a summary wearing a list's clothes |

🔴 **Exclude the check's own scaffolding from the attribution search.** The
heading *"what you need to decide"* contains the word *"you"*, so a list of work
already finished satisfied the attribution test by way of the heading above it.
The detector read its own structure — the same failure as R11, one layer down.

---

## The ending says whose turn it is

An agent that stops without saying who is up next leaves the human to work it out.

**R13.** A turn that changed files or ran commands MUST end with one line that says a
table of blockers follows, then this table, then one line saying whether there is other
open work that is not listed:

| Item | Waiting on | Next step |
|---|---|---|
| Deploy | **You** | Give the key |
| Renewal | The vendor | They reply |

- Rows that wait on the human come first, with "Waiting on" in bold.
- Check the current state of each item before listing it. The check sees the shape
  only; it cannot see that a row is out of date or names the wrong person.
- When nothing is left, write *"Nothing is left to do and nothing is waiting."* instead
  of an empty table.
- Point to a work list only if the project has one.
- The table is asked for only where the harness shows that the turn did work. A plain
  question and answer is never asked for it (R4). Where that cannot be read, the table
  is not asked for:

| Harness | How "did work" is read | Asked for |
|---|---|---|
| Claude Code | `tool_use` of a tool that edits files or runs commands, after the human's last message (read from a real session, 2026-12-26) | Yes |
| Codex | a `custom_tool_call` record after the human's last message; no other tool record has been seen in a real session | Yes, for that record only |
| Gemini CLI | no real session has been read | No |
| Antigravity CLI | only a turn without tool calls has been read | No |

- Column names and length limits belong to the locale pack. English and Traditional
  Chinese ship; a reply in another language is not blocked (R8).
- It is on by default and is the project's choice: `uds config set blockerTable off`
  (or `on`), stored as `blockerTable` in `.uds/config.json`, read at every turn end and
  not changed by `uds update`. Turning it off leaves R1 on.
- While it is on, the ending R2 and R12 describe must be this table. While it is off, an
  itemized list is enough.

**R14.** In a turn R13 applies to, the final message MUST also have these three parts, in
this order, before the table:

| Part | Says |
|---|---|
| What was done | One sentence for each thing; a file name or a number is not the subject |
| Is anything broken | What is broken and what it affects, or no; "not verified" for what was not checked |
| What you need to do | How many things and how urgent, or nothing; a decision comes with options, the cost of each and a recommendation |

- The check sees that each part is there, in order and not empty. It accepts a short
  closed list of headings per locale pack. It cannot see whether a part is true, or
  whether an option states its cost.
- It has its own choice, on by default: `uds config set threePartReport off` (or `on`).
  Neither choice changes the other.
- When the parts and the table are both missing, the turn is blocked once, with both named.

---

## Language coverage is a correctness property, not a translation task

The check reads prose written by the agent, so **its detector is language-specific**.
A detector carrying only one language's patterns, shipped to an adopter working in
another, produces a hook that is installed, runs on every turn, exits 0, and can never
fire. Every observable signal is identical to "the agent is behaving well".

**R7.** Each supported language MUST ship as a locale pack carrying **its own corpus**
of cases that must block and cases that must pass, and the pack's self-test MUST run
in CI. A locale pack whose corpus does not pass is not shipped.

**R8.** An adopter whose language has no pack MUST be told the check is inactive for
their language. Silence here reproduces the exact failure the standard exists to
prevent, one level up.

---

## Supported harnesses

The check is enforced only where a harness adapter exists and a hook is
actually wired into that harness's own config. As of v1.5.0:

| Harness | Event | Config file | Block contract |
|---|---|---|---|
| Claude Code | Stop | `.claude/settings.json` | stdout `{"decision":"block","reason":...}`, exit 0; silence allows |
| Codex | Stop | `.codex/hooks.json` | stdout `{"decision":"block","reason":...}`, exit 0 — plain text or empty stdout is documented as invalid for this event |
| Gemini CLI (legacy) | AfterAgent | `.gemini/settings.json` | stdout `{"decision":"deny","reason":...}`, exit 0 — the documented preferred path over exit code 2 |
| Antigravity CLI (`agy`) | Stop | `.agents/hooks.json` | stdout `{"decision":"continue","reason":...}`, exit 0; `{}` allows |

This table covers Stop-type events only. The signals a host reads for events that
stop a tool call or a prompt (PreToolUse, UserPromptSubmit, BeforeTool) are in the
"What each host reads as 'blocked'" table of [mock-boundary](mock-boundary.md), the
one place they are written down, together with the rule that a blocking hook must be
tested by running it as the host does. They are not repeated here.

Wired is not running on Codex. Codex skips a project hook until the project
is trusted **and** that exact hook definition has been trusted through `/hooks`
in an interactive Codex session; trust is recorded against the definition's
hash, so a changed definition needs trusting again. Under `codex exec` an
untrusted hook is skipped with no message at all (measured 2026-09-28,
codex-cli 0.155.1: the adapter was never invoked until the hook was trusted,
then blocked and allowed exactly as its tests say). `uds init --with-hooks`
prints this next to the install line.

Codex's R9 exemption is best-effort, not silent failure: Codex's Stop payload
gives the assistant's final message directly but not the human's, so reading
the human side requires parsing a transcript file. Confirmed against a real
codex-cli 0.156.1 installation (2026-09-26): a user message in
`~/.codex/sessions/**/*.jsonl` is a `{"type":"response_item","payload":
{"type":"message","role":"user","content":[{"type":"input_text","text":...}]}}`
record — the message lives under `payload`, not at the top level of the
line or under a `message` key, and a `role: "developer"` record on the same
shape is not a human message. The 6.13.0-beta.1 adapter read neither of the
two shapes it tried against this real one, so R9 never exempted a turn on
Codex; fixed for 6.13.0-beta.2. A failed parse (or an unrecognized record
shape) still leaves the human side empty rather than throwing — detection
still runs on the assistant's message, only the R9 exemption for that one
turn may be missed.

Gemini CLI is legacy. Google retired it for personal accounts on
2026-06-18 in favour of Antigravity CLI (`agy`); enterprise accounts keep
access to both. The adapter stays for those users, but it has never been
confirmed against a real Gemini CLI session; new adopters on Google's tooling
should use the Antigravity CLI adapter below.

Antigravity CLI is supported, on a contract observed in a real session
(2026-09-29, agy 1.2.12) rather than taken from its documentation alone. The
contract differs from every adapter above in the ways that matter:

- **Config** is `.agents/hooks.json`, keyed by hook name —
  `{"<name>": {"Stop": [{"type":"command","command":"...","timeout":N}]}}`,
  `timeout` in seconds. There is no `hooks` wrapper and no `hooks[]` nesting
  around the handler.
- **stdin carries neither the final reply nor the human's message**, only
  `transcriptPath` and metadata, so both are read from the transcript (JSONL,
  each record with `source`, `type`, `content`). The final reply is the last
  record with `source: MODEL`, `type: PLANNER_RESPONSE`. The human's message is
  the last record with `source: USER_EXPLICIT`, `type: USER_INPUT`, taken from
  inside `<USER_REQUEST>…</USER_REQUEST>` — the system blocks that follow it
  (`<ADDITIONAL_METADATA>` and others) are not the human's words.
- **`SYSTEM_MESSAGE` records MUST NOT be read as the human's message.** agy
  writes this hook's own `continue` reason back into the transcript as one
  (`source: SYSTEM`, `type: SYSTEM_MESSAGE`, "Stop hook blocked termination:
  …"). Reading "any record that is not the model" as the human takes the hook's
  own text for the human's words and voids the R9 exemption — the R11 failure
  in this transcript's own shape.
- **A block is `{"decision":"continue","reason":...}`**, not `block` or `deny`;
  `{}` allows.
- **The hook runs with `.agents/` as its working directory, not the project
  root** (measured 2026-09-29, agy 1.2.12). The installed command is therefore
  `node ../scripts/hooks/check-turn-completion-agy.mjs`; the project-root form
  `node scripts/hooks/...` resolved to `<project>/.agents/scripts/hooks/...`,
  failed with "Cannot find module", and **agy let the failed hook through
  silently** — no message, stdout unchanged, the turn simply ended. The path is
  relative on purpose (the file is meant to be committed and shared, and an
  absolute path is one machine's) and uses no shell syntax (`sh -c`, `$(...)`),
  because whether agy runs `command` through a shell has no evidence behind it.
- **Unlike Claude Code, the transcript already holds the final reply** when the
  hook runs.

Verified: agy 1.2.12, non-interactive `agy -p`, a **single turn with no tool
calls** — the hook was called with the final reply already in the transcript,
`continue` was honoured (the model produced a further turn), and no trust
prompt was encountered (unlike Codex). **Not verified**: multi-turn
conversations, turns that include tool calls (whether the last
`PLANNER_RESPONSE` is then the final reply, and whether it is already written
when the hook runs), `fullyIdle: false`, a non-empty `error`, interactive mode,
whether a project `.agents/hooks.json` is only honoured for a registered
Antigravity project (as `.agents/skills/` is), and whether the working
directory is always `.agents/` (it was measured for a project-level file only;
a user-level `~/.gemini/config/hooks.json` is not written by `uds init`). In an
unverified case the adapter may judge an earlier reply rather than the final
one; any failure to read still allows (R5). `uds init --with-hooks` prints the
verified range next to the install line.

Cursor was evaluated and is not supported: whether its stop hook can actually
block a turn in the way this standard requires was unresolved as of this
writing, and shipping an adapter against an unverified contract would repeat
the exact failure R3 exists to prevent — an enforcement mechanism nobody has
confirmed enforces anything.

On any harness not in the table above, the check is inactive — the same
silent-by-default failure as an unsupported language (R8). `uds init
--with-hooks` reports which harnesses it wired a hook into; it does not
enumerate the rest here, because that list is a citation waiting to go stale
the next time a harness is added or dropped.

---

## What the detector matches

The shape is: **a first-person future marker, then an action verb, in the same
sentence**, minus three exclusions.

| Element | Purpose | Failure if omitted |
|---|---|---|
| First-person + future marker | Distinguishes a commitment from a description | Matches the user's words quoted back |
| Action verb | Distinguishes doing from reporting | *"I'll explain why"* counts as work |
| Same-sentence scope | Keeps the two halves related | A negated clause and a later real commitment merge into one non-match |
| Exclude reporting verbs | *"I'll say / note / mention"* is not work | The check fires on its own summaries |
| Exclude negation | *"I won't change that"* is a decision, not a commitment | A refusal reads as a promise |
| Exclude quoted and tabular text | Examples of the pattern are not instances of it | The check fires on its own documentation |

Each exclusion above was added because its absence produced a false block in testing.
An implementation that drops one will reproduce that block.

---

## Evidence

Observed over one project, 2026-08 to 2026-09:

| Observation | Count |
|---|---|
| Same complaint raised by the human about stated-but-undone next steps | 5 |
| Times the instruction form was present and violated in the same session | ≥1 |
| Detector versions defeated by the pattern in their own source or examples | 5 |
| Detector false positives caught by a corpus before shipping | 3 |

The last row is the argument for R7. Three of the five detector defects were caught
only because a corpus existed; the two that shipped were the ones no case covered.

---

## Checklist

- [ ] A turn that did work ends with the table of R13, the human's rows first, and the project can turn it off
- [ ] The three parts of R14 come before that table, and the project can turn them off separately
- [ ] The check runs at turn end, not as an instruction to the agent
- [ ] Every failure path exits without blocking
- [ ] A cooldown and a rolling-window cap are both present
- [ ] Each shipped language has a corpus, and the corpus runs in CI
- [ ] Adopters in unsupported languages are told the check is inactive
- [ ] The check does not consult repository state (open TODOs, backlog)
- [ ] A turn the human asked to end is exempt, decided from the human's message
- [ ] The stop-request corpus includes work instructions containing a stopping word
- [ ] The check recognises its own block message and does not read it as the human's
- [ ] The check recognises the itemized blocker ending R2 defines, and does not block it
- [ ] The attribution search excludes the check's own headings and scaffolding
- [ ] Each supported harness's block contract (config file, event, output shape) is verified against that harness's own docs, not assumed from another harness
- [ ] The installer only writes a harness's hook config for a harness the adopter selected
- [ ] A harness whose transcript records system-written messages reads the human's message from the human's records only, never from "anything that is not the model"
- [ ] A harness contract is shipped only for the range observed against a real session, and the unobserved range is stated
