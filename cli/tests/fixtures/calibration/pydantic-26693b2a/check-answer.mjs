#!/usr/bin/env node
/**
 * Verifier of one calibration question (XSPEC-500 R2). No model is called: a program compares the answer to key facts.
 *
 *   node check-answer.mjs <workdir>
 *
 * Reads `<workdir>/answer.txt` (the answer the model gave: the executor writes it there) and `facts.json` beside this
 * file (the key facts of this one question, see `facts.mjs` for what they mean).
 *
 * Exit codes, as `eval:ablation` reads them: 0 pass, 1 fail, 3 cannot decide (no answer file, or the facts cannot be
 * read: the environment broke, not the model). An empty answer is a fail, not a break.
 *
 * Self-contained on purpose: this file is copied into the question set as text (`build.mjs`), so it imports only
 * from node.
 */

import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const UNDECIDABLE = 3;

function undecidable(message) {
  console.error(`cannot decide: ${message}`);
  process.exit(UNDECIDABLE);
}

let spec;
try {
  spec = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'facts.json'), 'utf8'));
} catch (e) {
  undecidable(`facts.json cannot be read (${e.message})`);
}
if (!Array.isArray(spec.facts) || spec.facts.length === 0) undecidable('facts.json has no facts');

const answerFile = join(process.argv[2] ?? '', 'answer.txt');
if (!process.argv[2] || !existsSync(answerFile)) undecidable(`no answer file at ${answerFile}`);

/** Backticks and `*` are markdown, not content: `_apply_annotations` and **_apply_annotations** are the same answer. */
const answer = readFileSync(answerFile, 'utf8').replace(/[`*]/g, '');

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A plain string matches only as a whole identifier, so `generate_schema` is not found inside `_generate_schema_inner`. */
const asRegExp = (alt) => (typeof alt === 'string' ? new RegExp(`(?<![A-Za-z0-9_])${escape(alt)}(?![A-Za-z0-9_])`, 'i') : new RegExp(alt.re, 'i'));

const missing = spec.facts.filter((fact) => !fact.any.some((alt) => asRegExp(alt).test(answer)));
const present = (spec.forbidden ?? []).filter((claim) => new RegExp(claim.re, 'i').test(answer));

for (const fact of missing) console.log(`missing ${fact.id}: ${fact.says}`);
for (const claim of present) console.log(`forbidden ${claim.id}: ${claim.says}`);
if (missing.length === 0 && present.length === 0) console.log(`pass: all ${spec.facts.length} key facts found, no forbidden claim`);

process.exit(missing.length === 0 && present.length === 0 ? 0 : 1); // wire:calibration-answer-verdict
