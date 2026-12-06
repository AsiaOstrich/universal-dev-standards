#!/usr/bin/env tsx
/**
 * Release Readiness Sign-off Checker
 * Release Readiness 簽核檢查器
 *
 * Cross-platform TypeScript implementation. Run with `tsx`.
 * Replaces check-release-readiness-signoff.sh.
 *
 * Verifies that a Release Readiness Sign-off document exists for the current release.
 * Part of UDS Release Readiness Gate (core/release-readiness-gate.md).
 *
 * Besides the FAIL / GO checks it reads the "Critical User Journeys" table
 * (XSPEC-498 R7): every journey must be PASS with an evidence link and the
 * screen or API it crossed; a SKIPPED journey is NOT a pass and is named.
 *
 * Usage: check-release-readiness-signoff.ts [--dir <sign-off directory>]
 *   (default: <repo>/.release-readiness)
 *
 * Exit codes:
 *   0 — sign-off found and appears complete
 *   1 — sign-off missing or incomplete (advisory warning in pre-release-check.sh)
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = dirname(__filename);
const REPO_ROOT = dirname(SCRIPT_DIR);

/** `--dir <path>` points the check at another sign-off directory (a test, or a project that keeps them elsewhere). */
function signoffDir(): string {
  const i = process.argv.indexOf('--dir');
  if (i === -1) return join(REPO_ROOT, '.release-readiness');
  const given = process.argv[i + 1];
  if (!given) {
    process.stdout.write('✗ --dir needs a directory\n');
    process.exit(2);
  }
  return given;
}
const SIGNOFF_DIR = signoffDir();

/** Recursively collect *.md files under a directory (mirrors `find -name '*.md' -type f`). */
function findMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry);
    let stats;
    try {
      stats = statSync(full);
    } catch {
      continue;
    }
    if (stats.isDirectory()) {
      out.push(...findMarkdownFiles(full));
    } else if (stats.isFile() && entry.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Version-aware compare similar to `sort -V`. Splits each string into a sequence
 * of numeric and non-numeric chunks; numeric chunks compare by value.
 */
function versionCompare(a: string, b: string): number {
  const splitter = /(\d+)|(\D+)/g;
  const ar = a.match(splitter) ?? [];
  const br = b.match(splitter) ?? [];
  const len = Math.max(ar.length, br.length);
  for (let i = 0; i < len; i += 1) {
    const ax = ar[i];
    const bx = br[i];
    if (ax === undefined) return -1;
    if (bx === undefined) return 1;
    const aNum = /^\d+$/.test(ax);
    const bNum = /^\d+$/.test(bx);
    if (aNum && bNum) {
      const an = Number(ax);
      const bn = Number(bx);
      if (an !== bn) return an - bn;
    } else if (aNum && !bNum) {
      return -1;
    } else if (!aNum && bNum) {
      return 1;
    } else if (ax !== bx) {
      return ax < bx ? -1 : 1;
    }
  }
  return 0;
}

function countMatches(content: string, pattern: RegExp): number {
  let count = 0;
  for (const line of content.split(/\r?\n/)) {
    if (pattern.test(line)) count += 1;
  }
  return count;
}

/** A cell that is empty, or still the template's `[placeholder]`, has not been filled in. */
function isBlankCell(cell: string): boolean {
  return cell === '' || /^\[.*\]$/.test(cell);
}

/**
 * Is the evidence cell a link or a path, not prose? `https://ci.example/run/7`, `[run 7](https://...)`,
 * `<https://...>`, `reports/journeys/T-001.log`, `./out/T-001.xml`, `T-001.log` are; `ok`, `CI green`, `done` are not.
 * (A reader must be able to open it; a word cannot be opened.)
 */
function looksLikeLinkOrPath(cell: string): boolean {
  const inner = /\]\(([^)\s]+)\)/.exec(cell)?.[1] ?? cell.replace(/^<|>$/g, '');
  return /^https?:\/\/\S+$/i.test(inner) || /^\S*[\\/]\S+$/.test(inner) || /^\S+\.[A-Za-z0-9]{1,8}$/.test(inner);
}

/** Status cell without markdown decoration: `**pass**` and `` `PASS` `` read as PASS. */
function normalizeStatus(cell: string): string {
  return cell.replace(/[`*_]/g, '').trim().toUpperCase();
}

/**
 * Problems in the "Critical User Journeys" table of a sign-off (XSPEC-498 R7).
 * Columns: Journey | Status | Executed at | Evidence / N/A reason | Human gate crossed via.
 * Returns one line per problem, each naming the journey; an empty list means every journey is accounted for.
 */
function journeyProblems(content: string): string[] {
  const lines = content.split(/\r?\n/);
  const start = lines.findIndex((l) => /^##\s+Critical User Journeys/i.test(l));
  if (start === -1) {
    return ['no "Critical User Journeys" section: there is no record that a critical journey ran and passed (a rule new in release-readiness-gate 1.1.0; a sign-off written from the older template has no such table)'];
  }
  const rows: string[][] = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i]!.trim();
    if (/^##\s/.test(line)) break;
    if (!line.startsWith('|')) continue;
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue; // the |---|---| rule
    rows.push(cells);
  }
  const body = rows.slice(1); // the first table row is the header
  if (body.length === 0) {
    return ['"Critical User Journeys" has no journey row (a project with no journey writes one N/A row with the reason)'];
  }
  const problems: string[] = [];
  for (const [name = '', rawStatus = '', executedAt = '', evidence = '', gate = ''] of body) {
    const status = normalizeStatus(rawStatus);
    if (status === 'SKIPPED') {
      problems.push(`${name}: SKIPPED — a skipped journey was not executed, so it is not a pass`);
    } else if (status === 'PASS') {
      if (isBlankCell(evidence)) problems.push(`${name}: PASS without an evidence link`);
      else if (!looksLikeLinkOrPath(evidence)) problems.push(`${name}: PASS but the evidence "${evidence}" is not a link or a file path`);
      else if (isBlankCell(executedAt)) problems.push(`${name}: PASS without the time it was executed ("Executed at")`);
      else if (isBlankCell(gate)) problems.push(`${name}: PASS without the screen or API it crossed (write "none" if there is no human gate)`);
    } else if (status === 'N/A') {
      if (isBlankCell(evidence)) problems.push(`${name}: N/A without a reason`);
    } else {
      problems.push(`${name}: status "${rawStatus}" is not PASS (the only statuses are PASS, FAIL, SKIPPED, N/A)`);
    }
  }
  return problems;
}

function main(): void {
  if (!existsSync(SIGNOFF_DIR)) {
    process.stdout.write('⚠ .release-readiness/ directory not found.\n');
    process.stdout.write(
      '  Create one sign-off per release: .release-readiness/<version>.md\n',
    );
    process.stdout.write(
      '  Template: core/release-readiness-gate.md §Release Readiness Sign-off Template\n',
    );
    process.exit(1);
  }

  const allMd = findMarkdownFiles(SIGNOFF_DIR);
  if (allMd.length === 0) {
    process.stdout.write('⚠ No sign-off file found in .release-readiness/\n');
    process.stdout.write('  Expected: .release-readiness/<version>.md\n');
    process.exit(1);
  }

  // Equivalent to `sort -V | tail -1`
  const sorted = [...allMd].sort(versionCompare);
  const latestSignoff = sorted[sorted.length - 1]!;

  const content = readFileSync(latestSignoff, 'utf8');

  // Count lines containing "| FAIL" (case-sensitive, mirrors grep -c)
  const tier1FailCount = countMatches(content, /\| FAIL/);
  // Count lines containing "[ ] **GO**"
  const uncheckedGo = countMatches(content, /\[ \] \*\*GO\*\*/);

  if (tier1FailCount > 0) {
    process.stdout.write(`⚠ Sign-off contains FAIL status: ${latestSignoff}\n`);
    process.stdout.write(
      '  FAIL gates must be resolved before production deployment.\n',
    );
    // Replicate `grep "| FAIL" "$latest_signoff" | head -5`
    const failLines: string[] = [];
    for (const line of content.split(/\r?\n/)) {
      if (line.includes('| FAIL')) {
        failLines.push(line);
        if (failLines.length === 5) break;
      }
    }
    for (const line of failLines) {
      process.stdout.write(`${line}\n`);
    }
    process.exit(1);
  }

  if (uncheckedGo > 0) {
    process.stdout.write(`⚠ Sign-off GO/NO-GO decision not yet made: ${latestSignoff}\n`);
    process.stdout.write('  Complete the Overall Decision section before deployment.\n');
    process.exit(1);
  }

  const journeyIssues = journeyProblems(content);
  if (journeyIssues.length > 0) {
    process.stdout.write(`⚠ Critical user journeys not all passed: ${latestSignoff}\n`);
    for (const issue of journeyIssues) {
      process.stdout.write(`  - ${issue}\n`);
    }
    process.exit(1);
  }

  process.stdout.write(
    `✓ Release readiness sign-off found: ${basename(latestSignoff)}\n`,
  );
  process.exit(0);
}

main();
