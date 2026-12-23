// The server security standard told adopters to open their outbound firewall to a host under a domain
// nobody here has registered, and the plugin marketplace gave a contact address there. Whoever registers
// the domain gets that allowed way out, and that mail. Changelogs may name such a domain as history.

import { it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const UNOWNED = /\b(?:asiaostrich|vibeops)\.(?:com|dev|io|app)\b/i;
const SKIPPED = /(^|\/)CHANGELOG(\.md$|-|\/)|^cli\/tests\/unit\/standards\/no-unowned-domains\.test\.js$/;
const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\0')
  .filter((f) => /\.(md|ya?ml|json|js|mjs|cjs|sh|ps1|toml|txt)$/.test(f) && !SKIPPED.test(f));

it('no file of the repository points at a domain we do not own', () => {
  expect(files).toContain('core/server-ops-security.md');
  expect(files).toContain('.claude-plugin/marketplace.json');
  expect(files.filter((f) => UNOWNED.test(readFileSync(join(ROOT, f), 'utf8')))).toEqual([]);
});

it('the sample outbound allowlist names only a reserved host as the place for your own endpoint', () => {
  for (const f of ['core/server-ops-security.md', 'locales/zh-TW/core/server-ops-security.md', 'locales/zh-CN/core/server-ops-security.md']) {
    const hosts = [...readFileSync(join(ROOT, f), 'utf8').matchAll(/^ALLOW (\S+):443/gm)].map((m) => m[1]);
    expect(hosts).toEqual(['api.openai.com', 'registry.npmjs.org', 'api.github.com', 'telemetry.example.com']);
  }
});
