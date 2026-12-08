#!/usr/bin/env node
/**
 * Checks, with a program, that every key fact of the calibration questions comes from where `facts.mjs` says it does.
 *
 *   node verify-source.mjs --repo <a pydantic checkout>
 *
 * For each `source` of each fact and each forbidden claim: the checkout must be at the pinned commit, the file must exist,
 * and the literal `anchor` must be in the cited lines. Exit 0 when all hold, 1 when any does not (each one is named),
 * 2 when the checkout cannot be used. It reads files and runs `git rev-parse`; it calls no model.
 */

import { spawnSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { COMMIT, QUESTIONS } from './facts.mjs';

/** @returns {{ exitCode: number, lines: string[] }} */
export function verifySource(repoDir, { commit = COMMIT, questions = QUESTIONS } = {}) {
  const lines = [];
  const head = spawnSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  if (head.error || head.status !== 0) return { exitCode: 2, lines: [`cannot read the commit of ${repoDir}: ${head.error?.message ?? head.stderr.trim()}`] };
  if (head.stdout.trim() !== commit) {
    return { exitCode: 2, lines: [`${repoDir} is at ${head.stdout.trim()}, the questions are pinned to ${commit}: facts read from another commit prove nothing`] };
  }
  const cache = new Map();
  const fileLines = (file) => {
    if (!cache.has(file)) {
      const path = join(repoDir, ...file.split('/'));
      cache.set(file, existsSync(path) ? readFileSync(path, 'utf8').split(/\r?\n/) : null);
    }
    return cache.get(file);
  };
  let checked = 0;
  let wrong = 0;
  for (const q of questions) {
    for (const item of [...q.facts, ...q.forbidden]) {
      for (const src of item.source) {
        checked += 1;
        const all = fileLines(src.file);
        const [first, last] = src.lines;
        if (all === null) {
          wrong += 1;
          lines.push(`${q.id} ${item.id}: ${src.file} does not exist at ${commit}`);
        } else if (!all.slice(first - 1, last).join('\n').includes(src.anchor)) {
          wrong += 1;
          lines.push(`${q.id} ${item.id}: "${src.anchor}" is not in ${src.file}:${first}-${last}`);
        }
      }
    }
  }
  lines.push(wrong === 0 ? `all ${checked} source references hold at ${commit}` : `${wrong} of ${checked} source references do not hold`);
  return { exitCode: wrong === 0 ? 0 : 1, lines };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const at = process.argv.indexOf('--repo');
  if (at === -1 || !process.argv[at + 1]) {
    console.error('usage: node verify-source.mjs --repo <a pydantic checkout at the pinned commit>');
    process.exit(2);
  }
  const { exitCode, lines } = verifySource(resolve(process.argv[at + 1]));
  console.log(lines.join('\n'));
  process.exit(exitCode);
}
