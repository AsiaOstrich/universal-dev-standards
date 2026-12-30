// guard-memory-secrets.mjs through the product entry.
//
// Every test does what an adopter does: the real CLI wires the hook (`uds update --with-hooks` in a project that has the
// developer-memory standard), the command is read back from `.claude/settings.json`, and THAT command is run with the
// stdin payload Claude Code sends after a tool call. What is asserted is the memory file on disk.
//
// Wires that make these red when cut (cut the line, the named tests fail):
//   ai/standards/developer-memory.ai.yaml   the top-level `enforcement:` block (nothing is wired)
//   scripts/hooks/guard-memory-secrets.mjs  writeFileSync(path, after);                        // wire:memory-file-masked
//   scripts/hooks/guard-memory-secrets.mjs  if (session && output) remember(session, output);  // wire:output-remembered
//
// Credentials are built at run time, so this file holds no string that looks like one.

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const CLI_ROOT = join(import.meta.dirname, '..', '..', '..');
const STANDARD = join(CLI_ROOT, '..', 'ai', 'standards', 'developer-memory.ai.yaml');
const HOOK = 'node scripts/hooks/guard-memory-secrets.mjs';

const AWS = ['AKIA', 'ABCDEFGHIJKLMNOP'].join('');
const GITHUB = ['ghp', 'aBcD1234567890abcdefGHIJ567890abcdef'].join('_');
const KEY_HEAD = ['-----BEGIN RSA', 'PRIVATE KEY-----'].join(' ');
const KEY_BODY = 'MIIEowIBAAKCAQEA7bq0example0000000000';

let root;
let command;
let session = 0;
const put = (rel, text) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
};
const read = (rel) => readFileSync(join(root, rel), 'utf8');

/** Run the installed command as Claude Code does after a tool call. TMPDIR keeps the hashes inside this test's folder. */
const hook = (stdin) => spawnSync(process.execPath, command.split(' ').slice(1), {
  cwd: root, input: stdin, encoding: 'utf8', timeout: 20_000, env: { ...process.env, TMPDIR: root, TEMP: root, TMP: root },
});
const after = (tool_name, tool_input, tool_response = {}) => hook(JSON.stringify({
  hook_event_name: 'PostToolUse', session_id: `s-${session}`, cwd: root, tool_name, tool_input, tool_response,
}));
const wrote = (rel) => after('Write', { file_path: join(root, rel) });
const ran = (cmd, stdout = '', stderr = '') => after('Bash', { command: cmd }, { stdout, stderr, interrupted: false, isImage: false });

beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'uds-memory-guard-test-')));
  put('.standards/manifest.json', JSON.stringify({
    version: '3.3.0',
    upstream: { repo: 'AsiaOstrich/universal-dev-standards', version: '6.13.1', installed: '2026-09-01T00:00:00.000Z' },
    format: 'ai', standardsScope: 'minimal', contentMode: 'index',
    standards: ['ai/standards/developer-memory.ai.yaml'], integrations: [], options: {}, aiTools: ['claude-code'],
    skills: { installed: false, location: null, names: [], version: null },
  }));
  copyFileSync(STANDARD, join(root, '.standards', 'developer-memory.ai.yaml'));
  const run = spawnSync(process.execPath, [join(CLI_ROOT, 'bin', 'uds.js'), 'update', '--offline', '--yes', '--with-hooks', '--ai-tool', 'claude-code'], {
    cwd: root, encoding: 'utf8', timeout: 120_000, env: { ...process.env, CI: 'true' },
  });
  expect(run.status, run.stdout + run.stderr).toBe(0);
  const wired = (JSON.parse(read('.claude/settings.json')).hooks.PostToolUse ?? []).filter((e) => e.hooks.some((h) => h.command === HOOK));
  expect(wired, 'the developer-memory standard wires one PostToolUse hook').toHaveLength(1);
  expect(wired[0].matcher).toBe('Bash|Write|Edit|MultiEdit');
  command = wired[0].hooks[0].command;
}, 180_000);
afterAll(() => rmSync(root, { recursive: true, force: true }));
beforeEach(() => { session++; });

describe('a credential written to a memory file is masked on disk', () => {
  it('masks known key shapes and named passwords, keeps the rest of the line, and never repeats the value', () => {
    put('.memory/pitfall.yaml', [
      `insight: use ${AWS} with ${GITHUB} here`, 'password: hunter2horse9', 'url: postgres://bob:s3cretpw@db/x', '密碼：Abc12345!', 'last: line stays', '',
    ].join('\n'));
    const r = wrote('.memory/pitfall.yaml');
    expect(read('.memory/pitfall.yaml')).toBe([
      'insight: use [REDACTED:aws-key] with [REDACTED:github-token] here', 'password: [REDACTED:password]',
      'url: postgres://bob:[REDACTED:password]@db/x', '密碼：[REDACTED:password]', 'last: line stays', '',
    ].join('\n'));
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('line 1: aws-key');
    expect(r.stderr).toContain('line 2: password');
    for (const value of [AWS, GITHUB, 'hunter2horse9', 's3cretpw', 'Abc12345!']) expect(r.stdout + r.stderr).not.toContain(value);
  });

  it('a cut-off private key does not take the notes after it with it', () => {
    put('.memory/key.md', `before\n${KEY_HEAD}\n${KEY_BODY}\n\nnext note stays\n- item\n`);
    expect(wrote('.memory/key.md').status).toBe(2);
    expect(read('.memory/key.md')).toBe('before\n[REDACTED:private-key]\n\n\nnext note stays\n- item\n');
  });

  it('leaves ordinary notes, references to secrets and a mention of a key header alone', () => {
    const text = [
      'the token budget is 4000 tokens per run', 'password policy: at least twelve characters', 'token: $TOKEN', 'api_key: ${API_KEY}',
      'secret_name: my-database-password', 'function hash(password: string): string', 'NOPASSWD: /usr/bin/systemctl', `look for \`${KEY_HEAD}\` in files`, '',
    ].join('\n');
    put('.memory/plain.md', text);
    const r = wrote('.memory/plain.md');
    expect(read('.memory/plain.md')).toBe(text);
    expect(r.status).toBe(0);
    expect(r.stdout + r.stderr).toBe('');
  });

  it('covers Claude Code auto memory and a shell redirect, and does not touch a file that is not memory', () => {
    const auto = 'home/.claude/projects/-work-app/memory/notes.md';
    put(auto, `${AWS}\n`);
    put('.project-context/a.md', `${AWS}\n`);
    put('src/config.md', `${AWS}\n`);
    expect(after('Edit', { file_path: join(root, auto) }).status).toBe(2);
    expect(ran('echo x >> .project-context/a.md').status).toBe(2);
    expect(wrote('src/config.md').status).toBe(0);
    expect(read(auto)).toBe('[REDACTED:aws-key]\n');
    expect(read('.project-context/a.md')).toBe('[REDACTED:aws-key]\n');
    expect(read('src/config.md')).toBe(`${AWS}\n`);
  });
});

describe('the output of a command that prints credentials does not reach memory', () => {
  const OUTPUT = 'DB_HOST=db.internal.example\nDB_PASS=correct horse battery\nREGION=eu\n';

  it('masks a whole output line, and the secret value on its own, in a later write', () => {
    expect(ran('cat .env', OUTPUT).status).toBe(0);
    put('.memory/db.md', 'the host line was:\n- `DB_HOST=db.internal.example`\nit is correct horse battery.\nkept\n');
    expect(wrote('.memory/db.md').status).toBe(2);
    expect(read('.memory/db.md')).toBe('the host line was:\n- `[REDACTED:credential-output]`\nit is [REDACTED:credential-output].\nkept\n');
  });

  it('does the same when the output came on stderr, and only in the session that saw it', () => {
    expect(ran('gh auth token', '', 'plainlookingvalue\n').status).toBe(0);
    put('.memory/a.md', 'plainlookingvalue\n');
    expect(wrote('.memory/a.md').status).toBe(2);
    expect(read('.memory/a.md')).toBe('[REDACTED:credential-output]\n');
    session++;
    put('.memory/a.md', 'plainlookingvalue\n');
    expect(wrote('.memory/a.md').status).toBe(0);
  });

  it('keeps only hashes of what it saw', () => {
    ran('printenv', OUTPUT);
    const kept = spawnSync(process.execPath, ['-e', 'const fs=require("fs"),p=require("path");for(const d of fs.readdirSync(".").filter(x=>x.startsWith("uds-memory-guard-")))for(const f of fs.readdirSync(d))console.log(fs.readFileSync(p.join(d,f),"utf8"))'], { cwd: root, encoding: 'utf8' }).stdout;
    expect(kept).toContain('"salt"');
    for (const value of ['db.internal.example', 'correct', 'horse']) expect(kept).not.toContain(value);
  });

  it.each([
    ['env | grep TOKEN', true], ['sudo cat /etc/app/server.pem', true], ['X=$(gh auth token) deploy', true],
    ['aws --profile p secretsmanager get-secret-value --secret-id s', true], ['kubectl get secret s -o yaml', true],
    ['npm test', false], ['cat .env.example', false], ['env NODE_ENV=test npm test', false], ['cat docs/key.md', false], ['gh auth status', false],
  ])('%s -> output remembered: %s', (cmd, remembered) => {
    ran(cmd, 'some ordinary looking output line\n');
    put('.memory/c.md', 'some ordinary looking output line\n');
    wrote('.memory/c.md');
    expect(read('.memory/c.md')).toBe(remembered ? '[REDACTED:credential-output]\n' : 'some ordinary looking output line\n');
  });
});

describe('a check that did not happen is said, not passed', () => {
  it.each([['{bad json with s3cretvalue'], ['null'], ['{"tool_name":"Write"}']])('unreadable input %s', (raw) => {
    const r = hook(raw);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('NOT checked');
    expect(r.stderr).not.toContain('s3cretvalue');
  });

  it('a memory file over 5 MB', () => {
    put('.memory/big.md', 'a line of notes\n'.repeat(400_000));
    const r = wrote('.memory/big.md');
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('NOT checked');
  });

  it('text built to be slow to match is finished quickly', () => {
    put('.memory/slow.md', ['secret', 'token_', 'x.', '://a'].map((u) => u.repeat(60_000)).join('\n'));
    const start = Date.now();
    expect(wrote('.memory/slow.md').status).toBe(0);
    expect(Date.now() - start).toBeLessThan(5_000);
  });
});
