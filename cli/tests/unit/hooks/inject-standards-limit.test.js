// inject-standards.mjs as Claude Code runs it (UserPromptSubmit, JSON on stdin, plain stdout added to the context).
// Claude Code replaces hook output over 10,000 characters by a file path and a short preview (code.claude.com/docs/en/hooks,
// read 2026-12-29), so a long list would lose most of its lines without a word. The hook shortens its own list instead.
// Cut that makes the second test red: in scripts/hooks/inject-standards.mjs, output every matched standard again.

import { it, expect, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HOOK = join(import.meta.dirname, '..', '..', '..', '..', 'scripts', 'hooks', 'inject-standards.mjs');
const temps = [];
afterEach(() => { while (temps.length) rmSync(temps.pop(), { recursive: true, force: true }); });

function inject(standards) {
  const cwd = mkdtempSync(join(tmpdir(), 'uds-inject-'));
  temps.push(cwd);
  mkdirSync(join(cwd, '.standards'));
  writeFileSync(join(cwd, '.standards', 'manifest.json'), JSON.stringify({ domains: { testing: standards } }));
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt: 'add a test', cwd }), encoding: 'utf8' });
  expect(r.status).toBe(0);
  return r.stdout;
}

it('a short list is printed whole and unchanged', () => {
  expect(inject(['ai/standards/a.ai.yaml', 'ai/standards/b.ai.yaml'])).toBe(
    '[UDS Context-Aware Loading] Matched standards for this prompt:\n  - ai/standards/a.ai.yaml\n  - ai/standards/b.ai.yaml\n\nLoad these standards if not already in context.');
});

it('a long list stays under the host limit: the first ones are kept in order and the number left out is said', () => {
  const all = Array.from({ length: 400 }, (_, i) => `ai/standards/a-rather-long-standard-name-number-${String(i).padStart(3, '0')}.ai.yaml`);
  const text = inject(all);
  expect(text.length).toBeLessThanOrEqual(9_500);
  const listed = text.split('\n').filter((l) => l.startsWith('  - ')).map((l) => l.slice(4));
  expect(listed.length).toBeGreaterThan(100);
  expect(listed).toEqual(all.slice(0, listed.length));
  expect(text).toContain(`${400 - listed.length} more matched and are not listed`);
  expect(text.endsWith('Load these standards if not already in context.')).toBe(true);
});
