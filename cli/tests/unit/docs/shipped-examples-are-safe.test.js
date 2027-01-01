/**
 * The commands UDS prints for people to copy, and the shell access its skills
 * ask for, checked by running them (where they can be run) or by one rule per
 * file (where they cannot).
 *
 * Every example is taken out of the shipped file at test time. Putting the old
 * text back in any one language turns the matching test red.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync, readlinkSync } from 'fs';
import { dirname, join } from 'path';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const LANGS = ['', 'locales/zh-TW/', 'locales/zh-CN/'];
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const posix = process.platform !== 'win32';

/** The one ```bash block of a file that contains `marker`. */
function block(rel, marker) {
  const found = [...read(rel).matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]).filter((b) => b.includes(marker));
  expect(found, `${rel}: bash blocks containing ${marker}`).toHaveLength(1);
  return found[0];
}

function* textFiles(dir) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) yield* textFiles(abs);
    else if (/\.(md|ya?ml)$/.test(name) && name !== 'CHANGELOG.md') yield abs;
  }
}

let work;
beforeEach(() => { work = mkdtempSync(join(tmpdir(), 'uds-examples-')); });
afterEach(() => { rmSync(work, { recursive: true, force: true }); });

/** Put a stand-in command on PATH. */
function stub(name, body) {
  mkdirSync(join(work, 'bin'), { recursive: true });
  writeFileSync(join(work, 'bin', name), `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(join(work, 'bin', name), 0o755);
}
const run = (script, env = {}) => spawnSync('bash', ['-c', script], {
  cwd: work, encoding: 'utf8', env: { ...process.env, PATH: `${join(work, 'bin')}:${process.env.PATH}`, ...env }
});

describe.skipIf(!posix)('release-quality-manifest: the generator reports the worst gate', () => {
  for (const lang of LANGS) {
    it.each([
      ['PASS', 85.4, 0, 'pass', 'pass'],
      ['WARN', 73.0, 0, 'warn', 'pass'],
      ['FAIL', 65.0, 0, 'fail', 'pass'],
      ['FAIL', 73.0, 2, 'warn', 'fail']
    ])(`${lang || 'en'}: overall %s for coverage %s and %s critical CVE(s)`, (overall, pct, cves, cov, cve) => {
      const script = block(`${lang}core/release-quality-manifest.md`, 'cat > quality-manifest.yaml');
      mkdirSync(join(work, 'coverage'));
      mkdirSync(join(work, 'reports/mutation'), { recursive: true });
      writeFileSync(join(work, 'coverage/coverage-summary.json'), JSON.stringify({ total: { lines: { pct } } }));
      writeFileSync(join(work, 'reports/mutation/mutation-testing-report.json'), JSON.stringify({ metrics: { mutationScore: 62 } }));
      stub('jq', `echo ${cves}`);
      const r = run(script, { RELEASE_TAG: 'v1', GITHUB_SHA: 'abc' });
      expect(r.stderr).toBe('');
      expect(r.status).toBe(0);
      const out = readFileSync(join(work, 'quality-manifest.yaml'), 'utf8');
      expect([...out.matchAll(/status: (\S*)/g)].map((m) => m[1])).toEqual([cov, cve]);
      expect(out).toMatch(new RegExp(`^overall: ${overall}$`, 'm'));
    });
  }
});

describe.skipIf(!posix)('deploy examples: uploading never removes the live version', () => {
  const files = LANGS.flatMap((l) => [`${l}skills/deploy-assistant/SKILL.md`, `${l}core/no-cicd-deployment.md`]);

  /** The upload step, with /app moved into the sandbox and ssh/rsync/nginx replaced by local stand-ins. */
  function upload(rel, app) {
    const step = block(rel, 'rsync -avz').split(/^echo "\[3\/4\].*$/m)[1].split(/^echo "\[4\/4\]/m)[0];
    stub('ssh', 'shift; exec bash -c "$*"');
    stub('nginx', 'exit 0');
    // What `rsync --delete src/ host:dest/` leaves behind: dest holds src and nothing else.
    stub('rsync', 'dest="${@: -1}"; dest="${dest#*:}"; find "$dest" -mindepth 1 -maxdepth 1 -exec rm -rf {} +; cp -R ./dist/. "$dest"');
    mkdirSync(join(work, 'dist'));
    writeFileSync(join(work, 'dist/version'), 'new');
    return run(`set -euo pipefail\n${step.replaceAll('{USER}@{SERVER}', 'u@s').replaceAll('/app', app)}`);
  }

  it.each(files)('%s: goes into the idle slot, then switches', (rel) => {
    const app = join(work, 'app');
    for (const s of ['blue', 'green']) {
      mkdirSync(join(app, s), { recursive: true });
      writeFileSync(join(app, s, 'version'), `old-${s}`);
    }
    symlinkSync(join(app, 'blue'), join(app, 'current'));
    const r = upload(rel, app);
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(app, 'blue/version'), 'utf8')).toBe('old-blue');
    expect(readFileSync(join(app, 'green/version'), 'utf8')).toBe('new');
    expect(readlinkSync(join(app, 'current'))).toBe(join(app, 'green'));
  });

  it.each(files)('%s: works on a server that has no version yet', (rel) => {
    const app = join(work, 'app');
    const r = upload(rel, app);
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(app, 'current/version'), 'utf8')).toBe('new');
  });

  it.each(files)('%s: rollback refuses a slot that does not exist', (rel) => {
    const app = join(work, 'app');
    mkdirSync(join(app, 'blue'), { recursive: true });
    symlinkSync(join(app, 'blue'), join(app, 'current'));
    stub('nginx', 'exit 0');
    const r = run(block(rel, '"event\\":\\"rollback').replaceAll('/app', app).replaceAll('/var/log', work));
    expect(r.status).toBe(1);
    expect(readlinkSync(join(app, 'current'))).toBe(join(app, 'blue'));
  });
});

describe.skipIf(!posix)('versioning: the rollback example', () => {
  const prepare = (lang) => {
    stub('sudo', '[ "$1" = systemctl ] && { echo "$*" >> calls; exit 0; }; exec "$@"');
    mkdirSync(join(work, 'app'));
    writeFileSync(join(work, 'app/v'), 'running');
    return block(`${lang}core/versioning.md`, 'BACKUP_PATH=').replaceAll('/path/to/', `${work}/`);
  };

  it.each(LANGS)('%s stops before touching anything when the backup is missing', (lang) => {
    const r = run(prepare(lang));
    expect(r.status).toBe(1);
    expect(readFileSync(join(work, 'app/v'), 'utf8')).toBe('running');
    expect(existsSync(join(work, 'calls'))).toBe(false);
  });

  it.each(LANGS)('%s restores the backup and keeps the failed version', (lang) => {
    const script = prepare(lang);
    mkdirSync(join(work, 'backup-YYYYMMDD'));
    writeFileSync(join(work, 'backup-YYYYMMDD/v'), 'backup');
    const r = run(script);
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(work, 'app/v'), 'utf8')).toBe('backup');
    const kept = readdirSync(work).filter((n) => n.startsWith('app-failed-'));
    expect(kept).toHaveLength(1);
    expect(readFileSync(join(work, kept[0], 'v'), 'utf8')).toBe('running');
    expect(existsSync(join(work, 'backup-YYYYMMDD/v'))).toBe(true);
  });
});

describe('what the shipped text tells people to do', () => {
  it.each(LANGS)('%s memory guide does not tell anyone to store credentials', (lang) => {
    const line = read(`${lang}docs/specs/system/memory-adoption-strategy.md`).split('\n').find((l) => /^- \*\*.*(Project Memory|memory)\*\*/i.test(l) && /Minimal|最小化/.test(l));
    expect(line).toMatch(/Never store the credential itself|不得儲存憑證本身|不得存储凭证本身/);
    expect(line).not.toMatch(/store credentials|儲存憑證、|存储凭证、/);
  });

  it.each(LANGS)('%s containerization quick check sends secrets to a mount only', (lang) => {
    const line = read(`${lang}core/containerization-standards.md`).split('\n').find((l) => l.startsWith('Contains secrets?'));
    expect(line).toMatch(/secrets mount/);
    expect(line).not.toMatch(/Use build args/);
  });

  it.each(LANGS)('%s Windows guide warns before git reset --hard', (lang) => {
    const b = block(`${lang}docs/WINDOWS-GUIDE.md`, '\ngit reset --hard');
    expect(b.indexOf('git stash -u')).toBeGreaterThan(-1);
    expect(b.indexOf('git stash -u')).toBeLessThan(b.indexOf('\ngit reset --hard'));
  });

  it.each(LANGS)('%s model selection asks before the content goes to another provider', (lang) => {
    const line = read(`${lang}core/model-selection.md`).split('\n').find((l) => /^3\. .*provider/.test(l));
    expect(line).toMatch(/consent first|必須先得到使用者同意|必须先得到用户同意/);
  });

  // Each of these npm names belongs to something other than the tool the text means.
  it('no shipped file runs an npm name that belongs to another package', () => {
    const wrong = /\bnpx\s+(?:-\S+\s+)*(?:spdx-tool|changeset|tauri)(?![\w@/-])/;
    const hits = ['skills', 'core', 'ai', 'locales', 'docs', 'templates', '.claude/skills', '.agents/skills', '.gemini/skills']
      .flatMap((d) => [...textFiles(join(ROOT, d))])
      .filter((f) => wrong.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
    expect(wrong.test('npx spdx-tool')).toBe(true);
    expect(wrong.test('npx @changesets/cli version')).toBe(false);
  });
});

describe('skills ask only for the shell commands they use', () => {
  const roots = ['skills', 'locales/zh-TW/skills', 'locales/zh-CN/skills', '.claude/skills', '.agents/skills', '.gemini/skills'];
  const files = roots.flatMap((r) => [...textFiles(join(ROOT, r))]).filter((f) => /SKILL\.md$|[\\/]commands[\\/]/.test(f));

  /** Commands that publish something under the user's account: no rule may cover them. */
  const publishes = ['uds audit --report', 'uds audit --report --yes', 'uds audit --yes --report', 'uds audit --health --report --yes'];

  /** Does one Bash(...) rule let this command run without asking? `:*` at the end is a prefix, `*` is any text. */
  function covers(rule, command) {
    if (rule.endsWith(':*')) {
      const prefix = rule.slice(0, -2);
      return command === prefix || command.startsWith(`${prefix} `);
    }
    const pattern = rule.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
    return new RegExp(`^${pattern}$`).test(command);
  }

  /** Why an allowed-tools value is refused, or null. */
  function problem(value) {
    if (/\bBash(?!\()/.test(value)) return 'every command, without asking';
    for (const [, rule] of value.matchAll(/\bBash\(([^)]*)\)/g)) {
      if (/^\s*:?\*\s*$/.test(rule)) return 'every command, without asking';
      if (/^npx\s*(:?\*|$)/.test(rule)) return 'any package on npm, without asking';
      if (publishes.some((c) => covers(rule.trim(), c))) return 'submitting feedback to a public repository, without asking';
      if (rule.includes(',')) return 'several commands in one Bash(), which matches none of them';
    }
    return null;
  }

  it('finds the files, and the rule refuses what it should', () => {
    expect(files.length).toBeGreaterThan(200);
    for (const bad of ['Read, Bash', 'Bash(*)', 'Bash(:*)', 'Bash(npx:*)', 'Bash(npx *)', 'Bash(npm:*, git:*)', 'Bash(uds:*)', 'Bash(uds audit:*)', 'Bash(uds audit *)', 'Bash(uds audit --health:*)', 'Bash(uds audit --report)']) expect(problem(bad), bad).not.toBeNull();
    for (const ok of ['Read', 'Bash(npm audit)', 'Bash(npx vitest:*)', 'Bash(git log:*), Bash(git diff:*)', 'Bash(uds audit), Bash(uds audit --health), Bash(uds audit --report --dry-run)']) expect(problem(ok), ok).toBeNull();
  });

  it('no skill or command is refused', () => {
    const bad = files.flatMap((f) => {
      const value = /^allowed-tools:(.*)$/m.exec(readFileSync(f, 'utf8'))?.[1];
      const why = value && problem(value);
      return why ? [`${f.slice(ROOT.length + 1)}: ${why}`] : [];
    });
    expect(bad).toEqual([]);
  });
});
