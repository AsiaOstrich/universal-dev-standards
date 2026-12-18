/**
 * Examples in the standards must not carry a copyleft license header.
 *
 * Why: an adopter copies a code example into their own project. If the example
 * opens with `// SPDX-License-Identifier: AGPL-3.0-only`, the copy drags that
 * header (and the claim it makes about the adopter's code) along with it. UDS is
 * a standards library: examples are license-neutral. Three smoke / replay /
 * prompt-regression examples shipped with such a header and were fixed in the
 * same change as this test.
 *
 * What is checked: every SPDX line in the shipped standards text (core/, the
 * zh-TW and zh-CN mirrors, ai/standards/, skills/) that names a copyleft family
 * license (AGPL, GPL, LGPL, SSPL, BUSL). Prose that merely MENTIONS AGPL (the
 * license-compliance block-list, supply-chain tables) has no SPDX tag and is not
 * a violation, so it is deliberately not matched.
 *
 * Two proofs that the scanner works, so "no hits" cannot mean "scanner broken":
 *   1. the pattern is run on hand-written strings, one of which must hit;
 *   2. the real scan must have walked a large file set and must have seen at
 *      least one SPDX line of a permissive license (known to exist in
 *      core/sast-advanced.md).
 *
 * Single test per concern, sets up everything itself, so it can run alone with -t.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join, relative, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const SCAN_DIRS = ['core', 'locales', join('ai', 'standards'), 'skills'];
const TEXT_EXT = /\.(md|ya?ml)$/;

const SPDX_LINE = /SPDX-License-Identifier:\s*([A-Za-z0-9.+-]+)/;
const COPYLEFT = /^(?:A|L)?GPL|^SSPL|^BUSL/i;

function spdxTag(line) {
  const m = SPDX_LINE.exec(line);
  return m ? m[1] : null;
}

function isCopyleftTag(tag) {
  return tag !== null && COPYLEFT.test(tag);
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) yield* walk(full);
    else if (TEXT_EXT.test(name)) yield full;
  }
}

function scan() {
  const files = [];
  const tags = [];
  const violations = [];
  for (const d of SCAN_DIRS) {
    for (const file of walk(join(ROOT, d))) {
      files.push(file);
      const lines = readFileSync(file, 'utf-8').split(/\r?\n/);
      lines.forEach((line, i) => {
        const tag = spdxTag(line);
        if (tag === null) return;
        const where = `${relative(ROOT, file).split(sep).join('/')}:${i + 1}`;
        tags.push({ where, tag });
        if (isCopyleftTag(tag)) violations.push(`${where}  ${line.trim()}`);
      });
    }
  }
  return { files, tags, violations };
}

describe('example license headers', () => {
  it('the copyleft-header pattern recognises AGPL/GPL tags and lets permissive ones through', () => {
    const hit = [
      '// SPDX-License-Identifier: AGPL-3.0-only',
      '# SPDX-License-Identifier: AGPL-3.0-or-later',
      '# SPDX-License-Identifier: GPL-3.0-only',
      '/* SPDX-License-Identifier: SSPL-1.0 */',
    ];
    const pass = [
      '# SPDX-License-Identifier: MIT',
      '// SPDX-License-Identifier: Apache-2.0',
      '| PROHIBITED | GPL-2.0/3.0, AGPL-3.0, SSPL-1.0 | Block PR immediately |',
    ];
    expect(hit.map((l) => isCopyleftTag(spdxTag(l)))).toEqual([true, true, true, true]);
    expect(pass.map((l) => isCopyleftTag(spdxTag(l)))).toEqual([false, false, false]);
  });

  it('no standard, translation, ai.yaml or skill example carries a copyleft SPDX header', () => {
    const { files, tags, violations } = scan();

    // Scanner liveness: a walk that saw almost nothing proves nothing.
    expect(files.length).toBeGreaterThan(300);
    // Control: core/sast-advanced.md is known to hold `SPDX-License-Identifier: MIT`.
    expect(tags.some((t) => t.where.startsWith('core/sast-advanced.md') && t.tag === 'MIT')).toBe(true);

    expect(violations).toEqual([]);
  });
});
