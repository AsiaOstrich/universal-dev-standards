// frontend-design-standards v1.2.0: the "AI-look taste signals" section (decision 1098A).
// The shipped standard an adopter receives must carry the signal list, the real-state test, the
// protected elements and the `taste_off` rules, and every grep pattern it hands out must really
// find what it says it finds. Nothing here is fixture data about the standard: the test finds the
// shipped files through cli/standards-registry.json (the way the package does), loads the real
// YAML and Markdown, and reads each requirement back.
//
// The expected ids, the strings that must hit and the strings that must not hit are typed in
// below from the decision text, not computed from the file. Deleting a signal, weakening a
// pattern, or dropping the reason requirement makes a test here red.

import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const fromRoot = (rel) => join(ROOT, ...rel.split('/'));

const PROGRAM_IDS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
const JUDGMENT_IDS = ['J1', 'J2', 'J3', 'J4', 'J5'];

// For each program-detectable signal: lines that must be reported as candidates, and lines that
// must not. Written by hand from the signal's meaning, independent of the pattern text.
const SAMPLES = {
  T1: {
    hit: ['<h1 class="bg-gradient-to-r from-pink-500 bg-clip-text text-transparent">', 'background-clip: text;'],
    miss: ['<h1 class="text-primary">', 'background-color: red;']
  },
  T2: {
    hit: ['<span class="animate-pulse">', '<i class="animate-bounce"/>', 'animation: glow 2s ease infinite;'],
    miss: ['<span class="animate-spin">', 'transition-opacity duration-200', 'animation: fade 2s ease 1;']
  },
  T3: {
    hit: ['<div class="transition-all duration-300">', 'transition: all 0.3s ease;'],
    miss: ['<div class="transition-colors">', 'transition: opacity 0.3s;']
  },
  T4: {
    hit: ['<div class="mt-[13px]">', '<div class="md:px-[7px]">', '<div class="gap-x-[5px]">', '<div class="-mt-[3px]">'],
    miss: ['<div class="top-[13px]">', '<div class="mt-4">', '<div class="w-[13px]">', '<div class="text-[13px]">']
  },
  T5: {
    hit: ['<b class="font-black">', '<b class="font-extrabold">', 'font-weight: 800;', 'font-weight: 900;'],
    miss: ['<b class="font-bold">', '<b class="font-semibold">', 'font-weight: 700;']
  },
  T6: {
    hit: ['<div class="border-l-4 border-blue-500">', '<div class="border-r-8">', 'border-left: 4px solid blue;'],
    miss: ['<div class="border-l">', '<div class="border-l-2">', '<div class="border-b-4">', 'border-left: 1px solid gray;']
  },
  T7: {
    hit: ['<button>🚀 Launch</button>', '<li>✨ Smart</li>', '<h2>⚡ Fast</h2>', '<span>✅ Done</span>'],
    miss: ['<button>Launch</button>', '<span>✓ saved</span>', '<a>Next →</a>']
  },
  T8: {
    hit: ['<div class="shadow-lg shadow-indigo-500/50">', '<div class="shadow-emerald-400">', 'box-shadow: 0 0 24px rgba(99,102,241,.6);'],
    miss: ['<div class="shadow-md">', '<div class="shadow-sm">', 'box-shadow: 0 1px 2px rgba(0,0,0,.4);']
  }
};

function shippedStandard() {
  const registry = JSON.parse(readFileSync(fromRoot('cli/standards-registry.json'), 'utf8'));
  const entry = registry.standards.find((s) => s.id === 'frontend-design-standards');
  expect(entry, 'standards-registry.json lists frontend-design-standards').toBeDefined();
  const doc = load(readFileSync(fromRoot(entry.source.ai), 'utf8'));
  const human = readFileSync(fromRoot(entry.source.human), 'utf8');
  return { doc, human };
}

// `pcre` patterns are written with \x{HEX}; JavaScript spells that \u{HEX} and needs the u flag.
function compile(signal) {
  if (signal.flavor === 'pcre') {
    return new RegExp(signal.pattern.replace(/\\x\{([0-9A-Fa-f]+)\}/g, '\\u{$1}'), 'u');
  }
  expect(signal.flavor, `${signal.id} names its pattern flavor`).toBe('ere');
  return new RegExp(signal.pattern);
}

it('the shipped standard lists the eight program-detectable signals T1-T8 and the five judgment signals J1-J5 with stable ids', () => {
  const { doc, human } = shippedStandard();
  const ts = doc.taste_signals;
  expect(ts, 'ai.yaml carries a taste_signals block').toBeDefined();
  expect(ts.programmatic.map((s) => s.id), 'program-detectable ids are exactly T1..T8 in order').toEqual(PROGRAM_IDS);
  expect(ts.judgment.map((s) => s.id), 'judgment ids are exactly J1..J5 in order').toEqual(JUDGMENT_IDS);
  for (const id of [...PROGRAM_IDS, ...JUDGMENT_IDS]) {
    expect(human, `core text names ${id}`).toMatch(new RegExp(`\\| ${id} \\|`));
  }
  // the human table and the AI yaml hand out the same patterns (the table escapes | as \|)
  for (const sig of ts.programmatic) {
    expect(human, `core text carries the ${sig.id} pattern unchanged`).toContain('`' + sig.pattern.replace(/\|/g, '\\|') + '`');
  }
});

it('every reference pattern finds what its signal describes and leaves ordinary code alone', () => {
  const { doc } = shippedStandard();
  for (const sig of doc.taste_signals.programmatic) {
    const re = compile(sig);
    const { hit, miss } = SAMPLES[sig.id];
    for (const line of hit) expect(re.test(line), `${sig.id} must report: ${line}`).toBe(true);
    for (const line of miss) expect(re.test(line), `${sig.id} must stay quiet on: ${line}`).toBe(false);
  }
});

it('the signals are advisory warnings, the real-state test keeps conditional elements, and protected elements are never removed', () => {
  const { doc, human } = shippedStandard();
  const ts = doc.taste_signals;
  expect(ts.status).toBe('advisory');
  expect(ts.severity).toBe('warning');
  expect(ts.blocks_delivery, 'no signal blocks delivery').toBe(false);
  expect(ts.false_positive_rate, 'the standard does not claim a measured false-positive rate').toBe('unmeasured');
  expect(human, 'core text says warnings, not hard failures').toMatch(/warnings and suggestions, not hard failures/);
  expect(human, 'core text says the false-positive rate is unmeasured').toMatch(/false-positive rate has not been measured/);

  expect(ts.real_state_test.keep, 'conditional rendering is kept').toContain('isLive &&');
  expect(ts.real_state_test.keep).toContain('status === "online"');
  expect(ts.real_state_test.protected_elements, 'protected elements are exactly the four named').toEqual([
    '表單標籤',
    'aria-* 屬性與可及名稱',
    '連結與其目標',
    '多步驟流程的步驟編號'
  ]);
  expect(ts.reporting.unreadable_source, 'unreadable source is "not run", never "passed"').toBe('not_run');

  const rule = doc.rules.find((r) => r.id === 'check-taste-signals');
  expect(rule, 'an AI rule makes an agent apply the signals').toBeDefined();
  expect(rule.priority, 'the rule is recommended, not required').toBe('recommended');
  expect(rule.instruction).toContain('不得以單一徵兆阻擋建置');
});

it('taste_off is optional, needs a reason on every entry, is never checked by tools, and its reason is echoed back verbatim', () => {
  const { doc, human } = shippedStandard();
  const off = doc.taste_signals.taste_off;
  expect(off.optional).toBe(true);
  expect(off.per_entry_reason_required, 'every entry needs a reason').toBe(true);
  expect(off.tool_must_not_check_listed_ids).toBe(true);
  expect(off.tool_must_echo_reason_verbatim).toBe(true);
  expect(off.never_relaxes, 'taste_off never loosens anti-patterns, hard constraints, protected elements or accessibility').toEqual([
    'anti_patterns',
    'ui_hard_constraints',
    'protected_elements',
    'accessibility'
  ]);
  expect(human).toContain('## taste_off');
  expect(human, 'core text: an entry without a reason is invalid').toMatch(/An entry with an empty reason is invalid/);
  expect(human, 'core text: a tool must not check a listed signal').toMatch(/A tool \*\*must not check\*\* a signal listed in `taste_off`/);
  expect(human, 'core text: the reason is reported verbatim').toMatch(/report the stated reason verbatim/);
});

it('the standard is versioned 1.2.0 in both files and credits the two inspirations without copying a source', () => {
  const { doc, human } = shippedStandard();
  expect(doc.meta.version).toBe('1.2.0');
  expect(human).toMatch(/\*\*Version\*\*: 1\.2\.0/);
  expect(human).toContain('heydamir/unslop');
  expect(human).toContain('CC BY 4.0');
  expect(human).toContain('felipebasurto/unslop-ui');
  expect(human).toContain('MIT');
});
