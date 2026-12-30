// The page check of the comprehension-ladder skill, from the product entry.
//
// The real CLI installs the skill (`uds init --skills-location project`, in English and in a localized project), and the
// program is run from the folder the install wrote. The pages are written the way SKILL.md says; the citations point into
// a real Git repository.
//
// Wires that make these red when cut:
//   cli/src/utils/skills-installer.js            writeFileSync(join(targetDir, file.name), file.content, 'utf-8');
//   skills/comprehension-ladder/check-explainer.mjs   checkOrder(html, tags); / checkOffline(html, tags);
//                                                     const cited = checkCitations(tags, root); / the credential scan inside it
//                                                     const seen = checkLayout(html);
//                                                     args.unshift('--use-mock-keychain');
//
// The layout tests need a real browser. Without one they are skipped, and the skip is visible in the count; what the
// program says when there is no browser is tested everywhere.

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI_ROOT = join(import.meta.dirname, '..', '..');
const REPO = join(CLI_ROOT, '..');
const temps = [];
afterAll(() => { for (const d of temps) rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); });
const tmp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'uds-explainer-test-'))); temps.push(d); return d; };

const run = (cmd, args, cwd, env = {}) => {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 120_000, env: { ...process.env, ...env } });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
function install(locale) {
  const dir = tmp();
  mkdirSync(join(dir, '.claude'));
  const r = run(process.execPath, [join(CLI_ROOT, 'bin', 'uds.js'), 'init', '--yes', '--skills-location', 'project', ...(locale ? ['--locale', locale] : [])], dir, { CI: 'true', UDS_NO_UPDATE_CHECK: '1' });
  expect(r.code, r.out).toBe(0);
  return join(dir, '.claude', 'skills', 'comprehension-ladder');
}

let skill;
let repo;
let commit;
let program;
beforeAll(() => {
  skill = install();
  program = join(skill, 'check-explainer.mjs');
  repo = tmp();
  writeFileSync(join(repo, 'pay.js'), 'function pay() {\n  if (cache.old) retry("a < b");\n}\n');
  writeFileSync(join(repo, 'config.py'), `debug = True\npassword = "${['hunter2', 'horse9'].join('')}"\n`);
  const git = (...a) => run('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...a], repo);
  git('init', '-q');
  git('add', '-A');
  expect(git('commit', '-q', '--no-verify', '-m', 'x').code).toBe(0);
  commit = git('rev-parse', '--short=10', 'HEAD').out.trim();
  writeFileSync(join(repo, 'later.js'), 'not committed\n');
}, 240_000);

const CONCLUSION = '<section id="conclusion" data-items="O2">The cause might be an old cache.</section>';
const cite = (source, quote) => `<span data-source="${source}" data-quote="${quote}">code</span>`;
const page = ({ top = '', conclusion = CONCLUSION, css = '', body = '' } = {}) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title>
<style>body{font:16px/1.6 sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem}.card{border:1px solid;padding:1rem;margin:1rem 0}${css}</style></head>
<body><h1>Explainer</h1>${top}${conclusion}
<section class="card" id="O1">Orders sometimes fail.</section>
<section class="card" id="O2">The cause might be a cache. ${cite(`pay.js:2@${commit}`, 'retry(&quot;a &lt; b&quot;)')}${body}</section></body></html>`;
function check(options, env = { UDS_BROWSER: '' }) {
  const file = join(repo, 'page.html');
  writeFileSync(file, typeof options === 'string' ? options : page(options));
  return run(process.execPath, [program, 'page', file, '--root', repo], tmpdir(), env);
}
const problems = (r) => r.out.split('\n').filter((l) => l.startsWith('PROBLEM: ')).map((l) => l.slice(9));

it('a localized install gets the program too, the same file', () => {
  expect(readFileSync(join(install('zh-tw'), 'check-explainer.mjs'), 'utf8')).toBe(readFileSync(program, 'utf8'));
}, 120_000);

it('without a browser a good page exits 3 and says the layout was not checked', () => {
  const r = check();
  expect(problems(r)).toEqual([]);
  expect(r.code).toBe(3);
  expect(r.out).toContain('NOT CHECKED: layout');
  expect(r.out).toContain('1 code citation(s)');
  expect(r.out).not.toContain('OK:');
});

describe('the conclusion comes first', () => {
  it.each([
    ['none', { conclusion: '' }, 'there is no element with id="conclusion"'],
    ['below a diagram', { top: '<svg width="9" height="9"></svg>' }, 'the conclusion does not come first'],
    ['naming an item that is not there', { conclusion: CONCLUSION.replace('O2', 'O7') }, 'the conclusion names O7'],
    ['empty', { conclusion: '<section id="conclusion" data-items=""><b> </b></section>' }, 'the conclusion is empty'],
  ])('%s', (_name, options, expected) => {
    const r = check(options);
    expect(r.code).toBe(1);
    expect(problems(r)).toHaveLength(1);
    expect(problems(r)[0]).toContain(expected);
  });
});

describe('a pointer to code is compared with its commit', () => {
  it.each([
    ['a line past the end', () => cite(`pay.js:9@${commit}`, 'x'), 'the file has 3 lines in that commit'],
    ['a quote from another line', () => cite(`pay.js:1@${commit}`, 'retry'), 'the quote is not on those lines'],
    ['no quote', () => `<span data-source="pay.js:1@${commit}">x</span>`, 'no data-quote'],
    ['a commit that does not exist', () => cite('pay.js:1@deadbeef', 'x'), 'commit deadbeef is not in this repository'],
    ['a file that is not committed', () => cite(`later.js:1@${commit}`, 'not committed'), 'later.js is not in commit'],
    ['no commit', () => cite('pay.js:1', 'function'), 'write it as path:line@commit'],
    ['a path out of the repository', () => cite(`../pay.js:1@${commit}`, 'function'), 'write it as path:line@commit'],
  ])('%s', (_name, body, expected) => {
    const r = check({ body: body() });
    expect(r.code).toBe(1);
    expect(problems(r)).toHaveLength(1);
    expect(problems(r)[0]).toContain(expected);
  });

  it('outside a repository it says it could not check', () => {
    const file = join(tmp(), 'page.html');
    writeFileSync(file, page());
    const r = run(process.execPath, [program, 'page', file, '--root', join(file, '..')], tmpdir(), { UDS_BROWSER: '', GIT_CEILING_DIRECTORIES: tmpdir() });
    expect(r.code).toBe(2);
    expect(r.out).toContain('COULD NOT CHECK');
  });
});

describe('credentials', () => {
  const SECRET = ['hunter2', 'horse9'].join('');
  it('a credential elsewhere in a cited file refuses the page, and the value is not printed', () => {
    const r = check({ body: cite(`config.py:1@${commit}`, 'debug = True') });
    expect(r.code).toBe(1);
    expect(problems(r)).toEqual([`credential in config.py@${commit}, line 2: password`]);
    expect(r.out).not.toContain(SECRET);
  });

  it('scan reads whole files before a page is made', () => {
    expect(run(process.execPath, [program, 'scan', 'pay.js'], repo).code).toBe(0);
    const r = run(process.execPath, [program, 'scan', 'pay.js', 'config.py'], repo);
    expect(r.code).toBe(1);
    expect(r.out).toContain('config.py, line 2: password');
    expect(r.out).not.toContain(SECRET);
    expect(run(process.execPath, [program, 'scan', 'nothing.js'], repo).code).toBe(2);
  });

  it('knows the same shapes as the hook that guards memory files', () => {
    const block = (text) => text.slice(text.indexOf('const KNOWN = ['), text.indexOf('\n// ', text.indexOf('export function maskPatterns') < 0 ? text.indexOf('function maskPatterns') : text.indexOf('export function maskPatterns'))).replace('export function', 'function').trim();
    const hook = block(readFileSync(join(REPO, 'scripts', 'hooks', 'guard-memory-secrets.mjs'), 'utf8'));
    expect(hook.length).toBeGreaterThan(2_000);
    expect(block(readFileSync(join(REPO, 'skills', 'comprehension-ladder', 'check-explainer.mjs'), 'utf8'))).toBe(hook);
  });
});

it.each([
  ['<img src="https://example.com/a.png">', '<img src='],
  ['<a href="//example.com">x</a>', '<a href='],
  ['<link rel="stylesheet" href="a.css">', '<link> is not allowed'],
  ['<script>fetch("a")</script>', 'the script uses fetch'],
  ['<style>@import "a.css";</style>', '@import'],
  ['<p style="background:url(http://example.com/a.png)">x</p>', 'the style loads'],
])('the page may not load anything: %s', (body, expected) => {
  const r = check({ body });
  expect(r.code).toBe(1);
  expect(problems(r).join('\n')).toContain(expected);
});

// The installed skeleton is what people copy, so it has to pass its own check.
const skeleton = () => /```html\n([\s\S]*?)```/.exec(readFileSync(join(skill, 'SKILL.md'), 'utf8'))[1];
it('the skeleton in the installed SKILL.md passes', () => {
  const r = check(skeleton());
  expect(problems(r)).toEqual([]);
  expect(r.code).toBe(3);
});

const BROWSER = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].filter(Boolean).flatMap((b) => [join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'), join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]),
].find((p) => p && existsSync(p));

describe('how the browser is started, on every system', () => {
  // Windows cannot start a script as a program, so on every system the start of UDS_BROWSER is handed to node with the stand-in.
  function stagedBrowser(body) {
    const dir = tmp();
    const [browser, script, preload, log] = ['stand-in-browser', 'browser.cjs', 'preload.cjs', 'args.json'].map((f) => join(dir, f));
    writeFileSync(browser, '');
    writeFileSync(script, `require('fs').writeFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)));\n${body}`);
    writeFileSync(preload, `const cp = require('child_process');
const real = cp.execFileSync;
cp.execFileSync = (file, args, options) => (file === ${JSON.stringify(browser)} ? real(process.execPath, [${JSON.stringify(script)}, ...args], options) : real(file, args, options));
require('module').syncBuiltinESMExports();`);
    const file = join(repo, 'page.html');
    writeFileSync(file, page());
    const r = run(process.execPath, ['--require', preload, program, 'page', file, '--root', repo], tmpdir(), { UDS_BROWSER: browser });
    return { ...r, dir, args: JSON.parse(readFileSync(log, 'utf8')) };
  }

  it('the browser is told not to use the keychain of the person at the computer', () => {
    const r = stagedBrowser('console.log(\'<pre id="uds-layout">[]</pre>\');');
    expect(r.code, r.out).toBe(0);
    expect(r.args).toContain('--use-mock-keychain');
    expect(r.args).toContain('--headless');
  });

  it('a browser that fails is named with its exit code and its last words, without the paths of this computer', () => {
    const secret = join(homedir(), 'profile', 'State');
    const r = stagedBrowser(`console.log('<pre id="uds-layout">[]</pre>');
for (let i = 1; i <= 8; i++) console.error('line ' + i);
console.error(${JSON.stringify(`cannot open ${secret}`)});
console.error(${JSON.stringify('of /home/ann lee/x/y.txt, C:\\Users\\Bob Ray\\z')});
console.error('Teardown watchdog expired; terminating.');
process.exitCode = 2;`);
    expect(r.code, r.out).toBe(3);
    expect(r.out).toContain('NOT CHECKED: layout. stand-in-browser did not finish (exit code 2).');
    expect(r.out).toContain('browser: Teardown watchdog expired; terminating.');
    expect(r.out).toContain('browser: line 8');
    expect(r.out).not.toContain('line 5');
    expect(r.out).toContain('browser: cannot open');
    expect(r.out).not.toContain(homedir());
    expect(r.out).not.toContain(r.dir);
    expect(r.out).not.toMatch(/ann lee|Bob|Ray/);
  });
});

describe.skipIf(!BROWSER)('the layout, in a real browser', () => {
  const see = (options) => check(options, { UDS_BROWSER: BROWSER });
  it('a good page passes everything', () => {
    for (const p of [page(), skeleton()]) {
      const r = see(p);
      expect(r.code, r.out).toBe(0);
      expect(r.out).toContain('OK: order, citations, credentials, offline rules and layout.');
    }
  }, 120_000);

  it.each([
    ['too wide for a phone', '.card{width:900px}', '390 pixels wide: the page scrolls sideways', 1],
    ['overlapping cards', '#O2{margin-top:-60px}', '#O1 and #O2 overlap', 2],
    ['text cut off', '#O1{height:10px;overflow:hidden}', 'text in #O1 is cut off', 2],
    ['a hidden card', '#O1{display:none}', '#O1 is not visible', 2],
  ])('%s', (_name, css, expected, count) => {
    const r = see({ css });
    expect(r.code, r.out).toBe(1);
    expect(problems(r).filter((p) => p.includes(expected))).toHaveLength(count);
  }, 120_000);
});
