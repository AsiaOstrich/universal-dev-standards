#!/usr/bin/env node
/**
 * check-no-handwritten-updated.mjs
 *
 * A shipped standard Markdown file must not carry a hand-typed "last updated"
 * line. The date a standard changed is a fact git already holds
 * (`git log -1 -- <file>`); a typed copy can only drift from it. On
 * 2026-12-08, 26 of the 98 files that carried one were up to 149 days older
 * than the file's last content change (dev-platform decision 972, XSPEC-392 R2).
 *
 * What it flags: in the first 40 lines of a standard (outside code fences) any
 * of these keys followed by a colon and a date (or the `YYYY-MM-DD` placeholder):
 *   Last Updated | 最後更新 | 最后更新 | 更新日期
 * in any layout — its own line, a `> ` quote line, or one segment of a
 * `版本 | 狀態 | 更新日期` header line.
 *
 * What it does not flag: a template shown inside a code fence (a standard that
 * teaches how to write a README header), prose that merely mentions the words,
 * or anything below line 40.
 *
 * Scope (relative to --root): core/, options/, locales/<lang>/core/,
 * locales/<lang>/options/ — *.md only.
 *
 * Usage:
 *   node scripts/check-no-handwritten-updated.mjs [--root <dir>]
 *
 * Exit codes — three states:
 *   0  no hand-typed date line found
 *   1  at least one found (each printed as file:line)
 *   2  could not judge: --root missing, or no standard Markdown found under it
 *      (a scan of zero files proves nothing)
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HEADER_LINES = 40;
const STAMP = /(Last Updated|最後更新|最后更新|更新日期)\s*\**\s*[:：]\s*\**\s*(\d{4}-\d{2}-\d{2}|YYYY-MM-DD)/i;
const FENCE = /^\s*(```|~~~)/;

/** Directories (relative to root) whose *.md files are shipped standards. */
function standardDirs(root) {
  const dirs = [];
  for (const name of ['core', 'options']) dirs.push(join(root, name));
  const localesDir = join(root, 'locales');
  if (existsSync(localesDir)) {
    for (const lang of readdirSync(localesDir)) {
      for (const name of ['core', 'options']) dirs.push(join(localesDir, lang, name));
    }
  }
  return dirs.filter((d) => existsSync(d) && statSync(d).isDirectory());
}

function* walkMarkdown(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walkMarkdown(full);
    else if (entry.name.endsWith('.md')) yield full;
  }
}

/** @returns {{line:number,text:string}[]} stamp lines found in the header of `content` */
export function findHandwrittenStamps(content) {
  const found = [];
  let inFence = false;
  const lines = content.split('\n');
  for (let i = 0; i < Math.min(lines.length, HEADER_LINES); i++) {
    if (FENCE.test(lines[i])) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && STAMP.test(lines[i])) found.push({ line: i + 1, text: lines[i].trim() });
  }
  return found;
}

function main(argv) {
  const rootFlag = argv.indexOf('--root');
  const here = dirname(fileURLToPath(import.meta.url));
  const root = resolve(rootFlag >= 0 ? argv[rootFlag + 1] ?? '' : join(here, '..'));
  if (!existsSync(root)) {
    console.error(`check-no-handwritten-updated: root does not exist: ${root}`);
    return 2;
  }

  let scanned = 0;
  const violations = [];
  for (const dir of standardDirs(root)) {
    for (const file of walkMarkdown(dir)) {
      scanned++;
      const rel = file.slice(root.length + 1).split('\\').join('/');
      for (const hit of findHandwrittenStamps(readFileSync(file, 'utf8'))) {
        violations.push(`${rel}:${hit.line}: ${hit.text}`);
      }
    }
  }

  if (scanned === 0) {
    console.error(`check-no-handwritten-updated: no standard Markdown found under ${root} — nothing was checked`);
    return 2;
  }
  if (violations.length > 0) {
    console.error(`check-no-handwritten-updated: ${violations.length} hand-typed date line(s) in ${scanned} files:`);
    for (const v of violations) console.error(`  ${v}`);
    console.error('The date a standard changed comes from git: git log -1 -- <file>. Delete the line.');
    return 1;
  }
  console.log(`check-no-handwritten-updated: ${scanned} standard files, no hand-typed date line`);
  return 0;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
