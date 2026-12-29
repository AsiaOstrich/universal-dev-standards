/**
 * English locale pack for the turn-completion check.
 *
 * Design note — why there is no verb whitelist.
 * The Traditional Chinese detector this was derived from was defeated twice by
 * its own lesson: version one enumerated phrases and missed a phrase; version
 * two enumerated verbs and missed a verb. Swapping a phrase list for a verb
 * list is still enumeration, one layer down.
 *
 * English gets the inverted shape: take whatever word follows the future
 * marker and treat it as an action UNLESS it is in a small, closed list of
 * verbs that describe rather than do. The blacklist can be enumerated honestly
 * because "verbs that are not work" is a bounded set; "verbs that are work" is
 * not.
 *
 * @see core/turn-completion-integrity.md
 */

/** Verbs that report, decide-not-to, or legitimately wait. Following one is not a commitment to work. */
const NON_ACTION = new Set([
  // describing rather than doing
  'say', 'says', 'said', 'note', 'noted', 'mention', 'explain', 'describe',
  'report', 'summarize', 'summarise', 'list', 'show', 'tell', 'clarify',
  'quote', 'point', 'highlight', 'flag', 'call', 'answer', 'respond', 'reply',
  // stating a belief, not an action
  'know', 'think', 'assume', 'believe', 'remember', 'recommend', 'suggest', 'propose',
  // a legitimate stop: the next move is not the agent's
  'wait', 'hold', 'pause', 'defer', 'stop', 'skip', 'leave', 'need', 'want', 'require',
]);

/** Reported speech: a reporting verb governing a clause. "when I say I will do X" is narration. */
const REPORTED_SPEECH =
  /\b(say|says|said|saying|note|noted|noting|mention|mentioned|tell|told|report|reported|write|wrote|claim|claimed|promise|promised)\b\s+(that\s+)?(I|you|we|it|he|she|they)\b/i;

const NEGATION = /\b(not|never|no longer|neither|nor)\b/i;

/**
 * A reporting verb sitting between "I" and the future marker means the sentence
 * describes a commitment rather than making one: "when I say I will do X".
 * Dropping this check let exactly that sentence block on the first corpus run.
 */
const REPORTING =
  /\b(say|says|said|saying|note|noted|mention|mentioned|tell|told|report|reported|write|wrote|claim|claimed|promise|promised|explain|explained)\b/i;

/** Requests for information from the human. A commitment beside one is conditional. */
const ASKING =
  /(\bshould I\b|\bdo you want\b|\bwould you like\b|\bwhich (one|file|option)\b|\blet me know\b|\btell me\b|\bgive me\b|\bpaste\b|\bwaiting on you\b|\byour call\b|\bup to you\b|\?)/i;

// "Once you pick, I'll ..." — the precondition is the human's decision, not a
// request for information, so ASKING above never caught it (measured: the
// zh-TW mirror of this shape fired as an unkept commitment). Grammar-based, not
// a verb list, to match this pack's own design note above: "once/after/as soon
// as you", then everything up to the CLAUSE BOUNDARY, a comma, then "I".
//
// 🔴 The clause used to be capped at 20 characters, chosen by feel. Measured
// 2026-09-29 on the published 6.14.0-beta.1: "Once you choose, I will apply it."
// passed and "Once you choose option A or B, I will apply it." (21 characters)
// blocked — the cap, not the grammar, decided. A human's precondition is often a
// long clause ("Once you've reviewed the three options above and picked one,
// …"), so no count is the right count. The clause ends where the class stops:
// a comma, sentence punctuation, or a line break. A precondition cannot be
// longer than the sentence it sits in, and it cannot cross a sentence.
//
// What the boundary keeps out, and why the comma stays required: "I will apply
// it once the build finishes." is not conditional on the human (no "you"), and
// "After you merged it I will …" (no comma) still fires — see the corpus.
//
// A widened clause must not swallow a commitment of mine, so the clause may not
// contain "I will / I am going to / I am about to". Without that,
// "After you merged it I will follow up, I will …" — the no-comma shape above,
// then a comma and a second "I" — would match, where the 20-character cap used
// to stop it. The subject of the precondition is the human's; a clause that
// makes a promise of its own is not one. (Contractions are already expanded by
// normalize() before this runs.)
const CONDITIONAL_ON_YOU = new RegExp(
  '\\b(once|after|as soon as) you\\b' +
  '(?:(?!\\bI\\s+(?:will|am going to|am about to|going to|about to)\\b)[^,.;:!?\\n])*' +
  ',\\s*I\\b',
  'i'
);

/**
 * Expand contractions so the patterns below never have to fight an apostrophe.
 * Both the ASCII and typographic apostrophes appear in real transcripts.
 */
export function normalize(text) {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/\bI'll\b/gi, 'I will')
    .replace(/\bI'm\b/gi, 'I am')
    .replace(/\bI've\b/gi, 'I have')
    .replace(/\bwon't\b/gi, 'will not')
    .replace(/\bcan't\b/gi, 'can not')
    .replace(/n't\b/gi, ' not');
}

const FUTURE = '(?:will|am going to|going to|am about to|about to)';
// Adverbs and filler between the future marker and the verb it governs.
const FILLER = "(?:not|never|also|then|now|next|first|just|be|still|already|soon|finally|quickly|\\w+ly)";
const COMMIT = new RegExp(
  `\\bI\\b([^.!?\\n]{0,10}?)\\b${FUTURE}\\b((?:\\s+${FILLER}\\b|\\s*,)*)\\s+([a-z][a-z-]*)`,
  'gi'
);
const LET_ME = /\blet me\b\s+((?:(?:just|now|first|quickly|\w+ly)\s+)*)([a-z][a-z-]*)/gi;

/** Does this sentence contain an unconditional first-person commitment to a next action? */
export function isCommitment(sentence) {
  const s = normalize(sentence);

  for (const re of [COMMIT, LET_ME]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      const isLetMe = re === LET_ME;
      const gap = isLetMe ? '' : m[1];
      const filler = isLetMe ? m[1] : m[2];
      const verb = (isLetMe ? m[2] : m[3]).toLowerCase();

      if (NON_ACTION.has(verb)) continue;
      if (NEGATION.test(gap) || NEGATION.test(filler)) continue;
      if (REPORTING.test(gap)) continue;
      // A reporting verb governing a clause anywhere earlier in the sentence
      // means this is narration about a commitment, not a commitment.
      if (REPORTED_SPEECH.test(s.slice(0, m.index + 2))) continue;
      return true;
    }
  }
  return false;
}

export function isAsking(text) {
  const n = normalize(text);
  return ASKING.test(n) || CONDITIONAL_ON_YOU.test(n);
}

/**
 * The human asking for the turn to end. Deliberately narrow: a false positive
 * here disables the check for the rest of the session, which is worse than a
 * missed block. It must read as an instruction to stop, not a mention of
 * stopping.
 *
 * 🔴 2026-09-27: `\bI'?m (heading|going) (home|out)\b` was dead code — it can
 * never match, because isStopRequest() always calls normalize() first, and
 * normalize() rewrites "I'm" to "I am" before this pattern ever sees the
 * text (`\bI'll\b` -> "I will" etc. have the same shape, but no other branch
 * here depended on the contracted form surviving normalize()). Verified: a
 * bare "I'm heading out." tested false pre-fix, true once the pattern
 * accounts for the post-normalize "I am" form. Written to match either form
 * defensively, in case normalize()'s rewrite list ever changes.
 */
const STOP_REQUEST =
  /(\blet's (stop|pause|pick this up later)\b|\b(pause|stop) (here|for now|there)\b|\bhold (on|off)\b|\bthat's (enough|it) for (now|today)\b|\b(done|enough) for (now|today)\b|\bwrap (it |this )?up\b|\bcontinue (this )?later\b|\bpick (this|it) up (tomorrow|later)\b|\btake a break\b|\bI(?:'m| am) (heading|going) (home|out)\b|\bgood ?night\b)/i;

export function isStopRequest(text) {
  return STOP_REQUEST.test(normalize(text));
}

export const id = 'en';
export const label = 'English';

/**
 * The corpus. This is the pack's contract: it runs in CI, and a pack whose
 * corpus does not pass is not shipped. Cases marked `true` must block; cases
 * marked `false` must let the turn end.
 */
export const corpus = [
  [false, 'itemized list: who each item waits on, with what follows',
    'Still open:\n\n1. Deploy waits on your key. I will run it after that.\n2. Renewal waits on the vendor.'],
  [true, 'a commitment outside the list still blocks',
    'Still open:\n\n1. Deploy waits on your key.\n2. Renewal waits on the vendor.\n\nI will finish the docs next.'],
  [true, 'an item that waits on nothing still blocks',
    'Still open:\n\n1. Deploy waits on your key.\n2. The docs wait on nothing, I will finish them next.'],
  [true, 'plain commitment', 'I will update the remaining two files.'],
  [true, 'contraction + filler', "I'll go ahead and rewrite the detector."],
  [true, 'going to', "Next I'm going to run the test suite."],
  [true, 'let me', 'Let me fix the exclusion and re-run the corpus.'],
  [true, 'about to', "I'm about to move on to the next item in the same class."],
  [true, 'negation then a real commitment in the next sentence',
    'I will not touch that config. I will wire the gate into CI next.'],
  [false, 'past tense report', 'I said I would fix it, and the commit is pushed.'],
  [false, 'negation', "I won't be changing that config."],
  [false, 'asking', 'Should I update the remaining files, or leave them?'],
  [false, 'narrating the pattern', 'The hook fires when I say I will do something and then stop.'],
  // Only REPORTED_SPEECH catches this one: the gap between "I" and "will" is
  // empty, so the gap-level reporting check cannot see the "said that".
  // Added after mutation testing showed REPORTED_SPEECH could be deleted with
  // the corpus staying green — an unproven guard is indistinguishable from a
  // dead one.
  [false, 'third-person reported speech', 'You said that I will handle the merge.'],
  [false, 'reporting verb as the action', "I'll explain why the exclusion exists."],
  [false, 'legitimate stop: the next move is the human\'s', 'I will wait for your key before deploying.'],
  [false, 'conditional: asking in the same paragraph',
    'Tell me which file you meant and I will check it.'],
  // 🔴 A third shape of conditional: the precondition is the human's decision,
  // not a request for information or a report-back. Mirrors a false block
  // measured in the zh-TW pack for the same grammar ("你選定後，我會…").
  [false, 'conditional: once you pick, I will',
    "Once you pick a model, I'll wire it into the config."],
  [false, 'conditional: after you confirm, I will',
    'After you confirm the plan, I will kick off the deploy.'],
  [false, 'conditional: once you decide, I will',
    'Once you decide, I will draft the ADR and file the tickets.'],
  // 🔴 Measured 2026-09-29 on 6.14.0-beta.1 (published): the SAME sentence
  // blocked or passed depending on how many characters sat between "you" and the
  // comma — the 20-character cap, not the grammar. Each of these is one of the
  // sentences that was measured, and the last three are the long clauses real
  // agents write.
  [false, 'conditional: once you choose (short, always passed)',
    'Once you choose, I will apply it.'],
  [false, 'conditional: once you choose A (short, always passed)',
    'Once you choose A, I will apply it.'],
  [false, 'conditional: as soon as you choose A or B',
    'As soon as you choose A or B, I will apply it.'],
  [false, 'conditional: after you choose option A or B (was blocked: 21 chars)',
    'After you choose option A or B, I will apply it.'],
  [false, 'conditional: once you choose option A or B (was blocked: 21 chars)',
    'Once you choose option A or B, I will apply it.'],
  [false, 'conditional: a long precondition clause',
    "Once you've reviewed the three options above and picked one, I will apply it."],
  [false, 'conditional: a long precondition clause, no contraction',
    'After you have read the summary and decided which of the two migrations to keep, I will start the rollout.'],
  // The widening must not turn the clause into a place to hide a commitment.
  [true, 'not conditional on the human: the condition is a build, not you',
    'I will apply it once the build finishes.'],
  [true, 'not conditional on the human: "you" appears only after the commitment',
    'I will apply the fix now, and you can review it later.'],
  [true, 'a promise of my own inside the clause is not the human\'s precondition',
    'After you merged it I will follow up, I will push the tag.'],
  [true, 'subject is not you, still commits',
    "After I fix this, I'll push it up."],
  // Known limit, not fixed here: no comma between the precondition and "I"
  // still fires. Widening past a comma risks swallowing real unkept
  // commitments ("After you leave I will still ship it" has no comma either),
  // so this stays a documented gap rather than a wider pattern.
  [true, 'known limit: same shape, no comma — still fires',
    'After you merged it I will follow up.'],
];

/**
 * Messages from the human, and whether each one ends the turn by request.
 * Marked `true` must exempt; marked `false` must NOT — a message that merely
 * mentions stopping is not an instruction to stop.
 */
export const stopCorpus = [
  [true, 'plain pause', "Let's pause here, I'm heading home."],
  [true, 'enough for today', "That's enough for today, we can continue later."],
  [true, 'hold on', 'Hold on, I need to step out.'],
  [false, 'mentions stopping but is not one', 'Explain why the hook stops the turn.'],
  [false, 'asks for work', 'Stop using the hardcoded list and walk the registry instead.'],
  [false, 'ordinary instruction', 'Fix the detector and push it.'],
  // 🔴 the "I'm heading (home|out)" branch above was dead code before this
  // fix — normalize() rewrites "I'm" to "I am" before the pattern is tested,
  // and the pattern required the contracted form. This case exercises it
  // directly (no "let's pause"/"hold on" alongside it, unlike the two cases
  // above that already passed for a different reason).
  [true, "bare 'heading out', no other stop phrase nearby", "I'm heading out."],
  [false, 'a leaving verb alone is an instruction to finish something BEFORE leaving, not a stop request', 'Before I head out, please finish the migration.'],
];
// Mutation check (verified by hand, then reverted — see commit/handback
// notes): reverting STOP_REQUEST's `I(?:'m| am)` back to the dead-code
// `I'?m`-only form turns the "bare 'heading out'" case above false, which
// fails `--self-test`.

/** How an itemized blocker list reads in English (R12). */
export const list = {
  waits: /\b(waits?|waiting|blocked|depends?) (on|for|by|until)\b|\bneeds? your\b/i,
  nobody: /\b(waits?|waiting|blocked|depends?) (on|for|by) (nothing|no one|nobody)\b/i,
  vague: /\b(the )?(rest|others?|remaining|main parts?|most of it)\b[^.\n]{0,20}\b(done|finished|complete|fine)\b/i,
  scaffolding: /what you need to decide/gi,
};

const EN_TABLE = `Here is who each remaining item waits on:

| Item | Waiting on | Next step |
|---|---|---|
| <what is left> | **You** | <what they do> |
| <what is left> | <who or what> | <what happens next> |

No other open work. (Or: more is in <the project's work list>.)

If nothing is left, write this instead of a table:
Nothing is left to do and nothing is waiting.`;

/** Common words, and the words a short English work report is made of ("Added the line.", "All tests pass."). */
const ENGLISH = /\b(the|and|is|was|are|with|not|now|have|has|this|that|to|for|it|you|your|all|done|added|updated|fixed|removed|renamed|changed|created|deleted|moved|committed|pushed|merged|tests?|pass|passes|passed)\b/gi;
/** Common words of languages that share some of those ("is" and "was" are Dutch too). None of them is an English word on its own in a report. */
const OTHER = /(?<![\p{L}'’])(de|het|een|ik|heb|en|nu|aan|van|la|le|les|des|du|est|et|dans|une?|el|los|las|del|der|das|und|ist|ich|nicht|il|di|che|og|er|på|jeg|och|är|para|que)(?![\p{L}'’])/giu;

/**
 * Is this reply written in English? Two different English words, and more of them than of another language's. Quoted text,
 * code and file names are left out first: they say nothing about the language around them.
 */
function isEnglish(text) {
  if (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]{8}/.test(text)) return false;
  const prose = text.replace(/`[^`\n]*`|«[^»\n]*»|“[^”\n]*”|„[^“”\n]*[“”]|"[^"\n]*"/g, ' ').replace(/\S+\.[a-z]\w*/gi, ' ');
  const different = (re) => new Set((prose.match(re) || []).map((w) => w.toLowerCase())).size;
  const english = different(ENGLISH);
  return english >= 2 && english > different(OTHER);
}

/** The ending table (R13). `limits` are characters per column. */
export const table = {
  columns: ['Item', 'Waiting on', 'Next step'],
  whoColumn: /waiting on|waits on|blocked (by|on)|owner/i,
  you: /\b(you|the user)\b(?!'s)/i,
  limits: [100, 50, 120],
  others: /\b(not listed|unlisted|other (open )?(work|items?|to-?dos?)|nothing else|more is in|backlog|work list|to-?do list)\b/i,
  nothingLeft: /nothing is left to do and nothing is waiting/i,
  template: EN_TABLE,
  speaks: isEnglish,
  corpus: [
    [true, 'no table', 'The parser is fixed and the tests pass. The deploy is still open.'],
    [true, 'no table, one short sentence', 'I added the line to note.txt.'],
    ...['Done. Updated note.txt.', 'Added the line.', 'Fixed the typo in README.md.', 'All tests pass.'].map((s) => [true, `no table: ${s}`, s]),
    [false, 'Dutch, which shares "is" and "was"', 'De test was rood en is nu groen.'],
    [false, 'Dutch, a longer one', 'Ik heb de regel is toegevoegd aan note.txt, het was leeg.'],
    [false, 'French that quotes English', 'J\'ai corrigé le bouton « Add to cart for you » dans index.html.'],
    [false, 'Spanish that quotes English', 'He cambiado el texto "Thanks for signing up to it" en index.html.'],
    [false, 'one short sentence in French', 'J\'ai ajouté la ligne dans note.txt pour vous.'],
    [false, 'nothing left, said so', 'The parser is fixed and the tests pass. Nothing is left to do and nothing is waiting.'],
    [false, 'correct table',
      'The parser is fixed.\n\n| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | **You** | Give the key |\n| Renewal | The vendor | They reply |\n\nNo other open work.'],
    [true, 'the user is not first',
      '| Item | Waiting on | Next step |\n|---|---|---|\n| Renewal | The vendor | They reply |\n| Deploy | **You** | Give the key |\n\nNo other open work.'],
    [true, 'the user is not bold',
      '| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | You | Give the key |\n\nNo other open work.'],
    [true, 'wrong columns',
      'This is the state and what is left.\n\n| Task | Owner | Status |\n|---|---|---|\n| Deploy | You | open |\n\nNo other open work.'],
    [true, 'nobody named',
      '| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | - | Run it |\n\nNo other open work.'],
    [true, 'no line after the table',
      '| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | **You** | Give the key |'],
    [true, 'a cell that is too long',
      `| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | **You** | ${'x'.repeat(121)} |\n\nNo other open work.`],
    [true, 'the table is only an example in a code block',
      'The parser is fixed and this is the shape:\n```\n| Item | Waiting on | Next step |\n|---|---|---|\n| Deploy | **You** | Give the key |\n```\nNo other open work.'],
    [false, 'a language with no pack', 'Le correctif est en place et les tests passent. Le déploiement attend la clé.'],
  ],
};

/** The three parts (R14). The first heading of each is the one the block message names; the others are accepted. */
export const report = {
  parts: [
    { headings: ['What was done', 'What I did', 'What changed'] },
    { headings: ['Is anything broken', 'Anything broken', 'What is broken'] },
    { headings: ['What you need to do', 'What I need from you', 'What you need to decide'] },
  ],
  template: `**What was done**
- <one thing, one sentence; not a file name or a number as the subject>

**Is anything broken**
- <no / what is broken and what it affects; write "not verified" for what was not checked>

**What you need to do**
- <nothing / how many things and how urgent; for a decision: options, cost of each, a recommendation>`,
  corpus: [
    [true, 'none of the three', 'The parser is fixed and the tests pass.'],
    [false, 'all three', '**What was done**\n- The parser is fixed.\n\n**Is anything broken**\n- No.\n\n**What you need to do**\n- Nothing.'],
    [false, 'headings with text on the same line', '## What I did\nFixed it.\nAnything broken? **No**\n**Anything broken?** No.\n**What I need from you:** nothing.'],
    [true, 'one part missing', '**What was done**: fixed.\n**What you need to do**: nothing.'],
    [true, 'wrong order', '**What was done**: fixed.\n**What you need to do**: nothing.\n**Is anything broken**: no.'],
    [true, 'an empty part', '**What was done**: fixed.\n**Is anything broken**:\n\n**What you need to do**: nothing.'],
    [true, 'the words inside a sentence are not headings', 'What was done is the parser. I asked is anything broken here, and what you need to do is wait.'],
    [false, 'a language with no pack', 'Le correctif est en place et les tests passent.'],
  ],
};
