#!/usr/bin/env node
/**
 * Checks for the comprehension-ladder skill. Node built-ins only; it ships next to SKILL.md.
 *
 *   node check-explainer.mjs scan <file...>            before you write a page: is there a credential in a file you will cite?
 *   node check-explainer.mjs page <page.html> [--root <repository>]      before you deliver the page
 *
 * `page` checks: the conclusion comes first; every code citation (`data-source="path:line[-line]@commit"` with `data-quote`)
 * names a commit, a file and lines that exist, and the quote is on those lines; no credential is in the page or anywhere in a
 * cited file; nothing is loaded from the network; and, in the browser on this computer with the page's own script off, at
 * 390 and 1280 pixels wide, nothing scrolls sideways, overlaps, is cut off or is hidden.
 *
 * Exit code: 0 all checked and good; 1 a problem; 2 could not read something; 3 the rest is good, the layout was NOT checked.
 *
 * Not proven by a pass: that the explanation of a quoted line is right, or that a pointer into a chat text is right.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir, userInfo } from 'node:os';
import { basename, delimiter, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const problems = [];
const problem = (text) => problems.push(text);
class CannotCheck extends Error {}

// The patterns are the same text as in UDS's scripts/hooks/guard-memory-secrets.mjs; a test keeps the two equal.
// shared:secret-patterns
const KNOWN = [
  // The header and the key material after it. Never "everything up to the end of the file": a note that only mentions the
  // header, or holds a cut-off key, must keep its other lines.
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----(?:(?:\\r|\\n|\s)+(?:[A-Za-z-]+: [^\n\\]+|[A-Za-z0-9+/=]{16,}))+(?:(?:(?:\\r|\\n|\s)+[A-Za-z0-9+/=]{1,15})?(?:\\r|\\n|\s)*-----END [A-Z ]*PRIVATE KEY(?: BLOCK)?-----)?/g],
  ['aws-key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g],
  ['gitlab-token', /\bglpat-[A-Za-z0-9_-]{20,}/g],
  ['slack-token', /\bxox[abeprs]-[A-Za-z0-9-]{10,}/g],
  ['api-key', /\b(?:sk|rk)[-_](?:ant-|proj-|live_|test_)?[A-Za-z0-9_-]{20,}/g],
  ['google-key', /\bAIza[0-9A-Za-z_-]{35}|\bya29\.[0-9A-Za-z_-]{20,}/g],
  ['npm-token', /\bnpm_[A-Za-z0-9]{36}/g],
  ['jwt', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g],
];
// Only the captured value is replaced; the name in front of it stays readable.
const NAMED = [
  ['password', /:\/\/[^\s:/@]{1,200}:([^\s/@]{3,200})@/g, () => true],
  ['token', /\bBearer\s+([A-Za-z0-9._~+/=-]{16,})/g, (v) => /\d/.test(v)],
  ['password', /(?:pass(?:word|wd|phrase)|密碼|密码)["'`]?\s*[:=：＝]\s*["'`]?([^\s"'`，。]{8,})/gi, (v) => !v.startsWith('/') && /[^a-z.,;:_-]/.test(v.replace(/[()[\]{},;:]+$/, ''))],
  ['secret', /(?:api[_-]?key|access[_-]?key|secret|token|credential)[A-Za-z0-9_-]{0,40}["'`]?\s*[:=]\s*["'`]?([A-Za-z0-9._~+/=-]{12,})/gi, (v) => /\d/.test(v) && /[A-Za-z]/.test(v)],
];
/** A reference to a secret is not a secret: `$TOKEN`, `${TOKEN}`, `<token>`, `process.env.X`, an earlier mask. */
const PLACEHOLDER = /^(?:[$<{[*%]|process\.env|os\.environ|x{4,}|your[-_])/i;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Replace every credential a pattern knows. `found` gets {kind, line}; never the value. */
function maskPatterns(text, found = []) {
  let out = text;
  for (const [kind, re] of KNOWN) {
    out = out.replace(re, (match, ...rest) => {
      const at = rest.findLast((x) => typeof x === 'number');
      found.push({ kind, line: lineOf(out, at) });
      return `[REDACTED:${kind}]${'\n'.repeat(match.split('\n').length - 1)}`;
    });
  }
  for (const [kind, re, looksReal] of NAMED) {
    out = out.replace(re, (match, value, at) => {
      if (PLACEHOLDER.test(value) || !looksReal(value)) return match;
      found.push({ kind, line: lineOf(out, at) });
      const start = match.lastIndexOf(value);
      return `${match.slice(0, start)}[REDACTED:${kind}]${match.slice(start + value.length)}`;
    });
  }
  return out;
}
// end shared:secret-patterns

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    throw new CannotCheck(`${path} could not be read (${error.code})`);
  }
}

function scanText(name, text) {
  const found = [];
  maskPatterns(text, found);
  for (const hit of new Set(found.map((f) => `line ${f.line}: ${f.kind}`))) problem(`credential in ${name}, ${hit}`);
}

// ── Citations ───────────────────────────────────────────────────────────────────────────────────────────────────────

const ENTITIES = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&', nbsp: ' ' };
const decode = (text) => text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => {
  if (name) return ENTITIES[name.toLowerCase()] ?? all;
  const code = parseInt(hex ?? dec, hex ? 16 : 10);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});
const squash = (text) => text.replace(/\s+/g, ' ').trim();

/** Every start tag of the page with its attributes; comments, styles and scripts are left out. */
function tagsOf(html) {
  const text = html.replace(/<!--[\s\S]*?-->|<(style|script)\b[\s\S]*?<\/\1\s*>/gi, (m) => ' '.repeat(m.length));
  return [...text.matchAll(/<([a-z][\w-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/gi)].map((m) => ({
    name: m[1].toLowerCase(),
    at: m.index,
    end: m.index + m[0].length,
    attrs: Object.fromEntries([...m[2].matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)].map((a) => [a[1].toLowerCase(), decode(a[2] ?? a[3] ?? a[4] ?? '')])),
  }));
}

function git(root, args) {
  return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
}

/** The cited file as it was in that commit, or null after saying what is wrong. */
function citedText(root, where, path, commit) {
  try {
    git(root, ['cat-file', '-e', `${commit}^{commit}`]);
  } catch {
    problem(`${where}: commit ${commit} is not in this repository`);
    return null;
  }
  try {
    return git(root, ['show', `${commit}:./${path}`]);
  } catch {
    problem(`${where}: ${path} is not in commit ${commit}`);
    return null;
  }
}

function checkCitations(tags, root) {
  const cited = tags.filter((t) => 'data-source' in t.attrs);
  const texts = new Map();
  if (cited.length > 0) {
    try {
      git(root, ['rev-parse', '--git-dir']);
    } catch {
      throw new CannotCheck(`${root} is not a Git repository, or git is not installed: the code citations cannot be checked`);
    }
  }
  for (const { attrs } of cited) {
    const where = `citation "${attrs['data-source']}"`;
    const m = /^([^:@\\]+):(\d+)(?:-(\d+))?@([0-9a-f]{7,40})$/.exec(attrs['data-source'].trim());
    if (!m || m[1].startsWith('/') || m[1].split('/').includes('..')) {
      problem(`${where}: write it as path:line@commit or path:first-last@commit, with a commit id of 7 to 40 characters`);
      continue;
    }
    const [, path, first, last = first, commit] = m;
    const key = `${path}@${commit}`;
    if (!texts.has(key)) texts.set(key, citedText(root, where, path, commit));
    const text = texts.get(key);
    if (text === null) continue;
    const lines = text.replace(/\r?\n$/, '').split(/\r?\n/);
    if (+first < 1 || +last < +first || +last > lines.length) {
      problem(`${where}: the file has ${lines.length} lines in that commit`);
      continue;
    }
    const quote = squash(attrs['data-quote'] ?? '');
    if (!quote) problem(`${where}: no data-quote`);
    else if (!squash(lines.slice(first - 1, +last).join(' ')).includes(quote)) problem(`${where}: the quote is not on those lines: "${quote}"`);
  }
  // The whole file, not only the cited lines: a reader who opens the citation sees all of it.
  for (const [name, text] of texts) if (text !== null) scanText(name, text);
  return cited.length;
}

// ── The page ────────────────────────────────────────────────────────────────────────────────────────────────────────

const hasClass = (tag, name) => (tag.attrs.class ?? '').split(/\s+/).includes(name);

function checkOrder(html, tags) {
  const cards = tags.filter((t) => hasClass(t, 'card'));
  if (cards.length === 0) problem('the page has no element with class "card": one card for each outline item');
  const ids = new Set(cards.map((c) => c.attrs.id).filter(Boolean));
  if (ids.size !== cards.length) problem('every card needs its own id, the id of its outline item');
  const conclusion = tags.find((t) => t.attrs.id === 'conclusion');
  if (!conclusion) {
    problem('there is no element with id="conclusion"');
    return;
  }
  if (cards.some((c) => c.at < conclusion.at) || tags.some((t) => ['svg', 'pre', 'table'].includes(t.name) && t.at < conclusion.at)) {
    problem('the conclusion does not come first: something else is above it');
  }
  const items = (conclusion.attrs['data-items'] ?? '').split(/[\s,]+/).filter(Boolean);
  if (!('data-items' in conclusion.attrs)) problem('the conclusion does not say which items it is from: add data-items="O3 O5", or data-items="" when the source states none');
  for (const id of items) if (!ids.has(id)) problem(`the conclusion names ${id}, and there is no such card`);
  const close = html.toLowerCase().indexOf(`</${conclusion.name}`, conclusion.end);
  if (!squash(html.slice(conclusion.end, close < 0 ? undefined : close).replace(/<[^>]*>/g, ''))) problem('the conclusion is empty');
}

function checkOffline(html, tags) {
  const remote = /^\s*(?:[a-z][a-z0-9+.-]*:)?\/\//i;
  for (const { name, attrs } of tags) {
    if (['link', 'iframe', 'object', 'embed', 'base'].includes(name)) problem(`<${name}> is not allowed in the page`);
    if (name === 'meta' && /refresh/i.test(attrs['http-equiv'] ?? '')) problem('a meta refresh is not allowed in the page');
    for (const key of ['src', 'srcset', 'href', 'xlink:href', 'action', 'formaction', 'poster', 'data', 'background']) {
      const value = attrs[key];
      if (value === undefined || value.trim() === '' || value.trim().startsWith('#')) continue;
      if (remote.test(value) || !/^\s*data:/i.test(value)) problem(`<${name} ${key}="${value.slice(0, 60)}"> loads or opens something outside the page`);
    }
  }
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map((m) => m[1]).concat(tags.map((t) => t.attrs.style ?? '')).join('\n');
  if (/@import/i.test(css)) problem('the style uses @import');
  for (const m of css.matchAll(/url\(\s*["']?([^"')]*)/gi)) if (!/^\s*(?:data:|#)/i.test(m[1])) problem(`the style loads ${m[1].slice(0, 60)}`);
  const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map((m) => m[1]).join('\n');
  const call = /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b|\bimport\s*\(/.exec(script);
  if (call) problem(`the script uses ${call[0]}`);
}

// ── Layout, in a real browser ───────────────────────────────────────────────────────────────────────────────────────

function findBrowser() {
  const { env, platform } = process;
  if (env.UDS_BROWSER !== undefined) return existsSync(env.UDS_BROWSER) ? env.UDS_BROWSER : null;
  const places = [env.CHROME_PATH];
  if (platform === 'darwin') {
    for (const app of ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser']) places.push(`/Applications/${app}.app/Contents/MacOS/${app}`);
  } else if (platform === 'win32') {
    for (const base of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean)) {
      places.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
  } else {
    for (const dir of (env.PATH ?? '').split(delimiter).filter(Boolean)) {
      for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) places.push(join(dir, name));
    }
  }
  return places.find((p) => p && existsSync(p)) ?? null;
}

/** Runs inside the browser, in the page that holds the explainer in one frame per width. */
function measure() {
  const out = [];
  for (const frame of document.querySelectorAll('iframe')) {
    const say = (text) => out.push(`${frame.width} pixels wide: ${text}`);
    const doc = frame.contentDocument;
    const view = frame.contentWindow;
    const name = (el) => (el.id ? `#${el.id}` : `<${el.localName}> "${el.textContent.trim().slice(0, 30)}"`);
    const root = doc.documentElement;
    if (root.scrollWidth > root.clientWidth + 1) {
      const wide = [...doc.body.querySelectorAll('*')].find((el) => el.getBoundingClientRect().right > root.clientWidth + 1);
      say(`the page scrolls sideways (${root.scrollWidth} pixels)${wide ? `, first because of ${name(wide)}` : ''}`);
    }
    const blocks = [...doc.querySelectorAll('#conclusion, .card')];
    const boxes = blocks.map((el) => el.getBoundingClientRect());
    blocks.forEach((el, i) => {
      const style = view.getComputedStyle(el);
      if (boxes[i].width < 1 || boxes[i].height < 1 || style.visibility !== 'visible' || +style.opacity < 0.1) say(`${name(el)} is not visible`);
      for (let j = i + 1; j < blocks.length; j++) {
        if (el.contains(blocks[j])) continue;
        const across = Math.min(boxes[i].right, boxes[j].right) - Math.max(boxes[i].left, boxes[j].left);
        const down = Math.min(boxes[i].bottom, boxes[j].bottom) - Math.max(boxes[i].top, boxes[j].top);
        if (across > 2 && down > 2) say(`${name(el)} and ${name(blocks[j])} overlap`);
      }
    });
    for (const el of doc.body.querySelectorAll('*')) {
      if (el.closest('svg') || !el.textContent.trim()) continue;
      const style = view.getComputedStyle(el);
      if (style.display === 'inline') continue;
      const cutX = ['hidden', 'clip'].includes(style.overflowX) && el.scrollWidth > el.clientWidth + 1;
      const cutY = ['hidden', 'clip'].includes(style.overflowY) && el.scrollHeight > el.clientHeight + 1;
      if (cutX || cutY) say(`text in ${name(el)} is cut off`);
    }
  }
  document.body.innerHTML = '';
  const result = document.createElement('pre');
  result.id = 'uds-layout';
  result.textContent = `[${[...new Set(out)].map((t) => encodeURIComponent(t)).join(' ')}]`;
  document.body.append(result);
}

/** Text for the screen without where things are on this computer: a path keeps its last part only. */
function withoutPaths(text) {
  let now = text;
  for (const known of [homedir(), userInfo().homedir, tmpdir()]) { // first, because a user name may hold a space
    if (known.length > 1) for (const form of [known, known.replaceAll('\\', '/'), encodeURI(known.replaceAll('\\', '/'))]) now = now.replaceAll(form, '~');
  }
  now = now.replace(/(?:\b[A-Za-z]:)?[\\/]+(?:Users|home)[\\/]+[^\\/:"'<>|]+/gi, '~'); // somebody else's home, the name with it
  return now.replace(/(?:~|\b[A-Za-z]:)?(?:[\\/]+[^\s\\/:"'<>|]+){2,}/g, (path) => path.split(/[\\/]/).at(-1));
}

/** Why the browser failed: its exit code and the end of what it wrote to stderr. */
function browserFailure(error) {
  const why = error.code ?? (error.status === undefined ? error.message : error.status === null ? `ended by ${error.signal}` : `exit code ${error.status}`);
  const said = String(error.stderr ?? '').split(/\r?\n/).filter((l) => l.trim()).slice(-5).map((l) => `\n  browser: ${withoutPaths(l.trim()).slice(0, 300)}`);
  return `(${why}).${said.join('')}`;
}

/** True when the layout was checked. */
function checkLayout(html) {
  const browser = findBrowser();
  if (!browser) {
    console.error('NOT CHECKED: layout. No Chrome, Edge or Chromium was found; name one in UDS_BROWSER.');
    return false;
  }
  const dir = mkdtempSync(join(tmpdir(), 'uds-explainer-'));
  try {
    const srcdoc = html.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const frame = (width) => `<iframe width="${width}" height="800" sandbox="allow-same-origin" srcdoc="${srcdoc}"></iframe>`;
    // No network for the page under test, whatever it asks for.
    const policy = "default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'";
    writeFileSync(join(dir, 'harness.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><body>${frame(390)}${frame(1280)}<script>addEventListener('load', ${measure})</script></body>`);
    const args = ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--window-size=1400,1000',
      `--user-data-dir=${join(dir, 'profile')}`, '--dump-dom', pathToFileURL(join(dir, 'harness.html')).href];
    args.unshift('--use-mock-keychain'); // macOS: with no keychain at hand Chrome shows a dialog and ends with an error; nothing is stored here
    if (process.getuid?.() === 0) args.unshift('--no-sandbox'); // Chrome refuses to start as root without it
    const dom = execFileSync(browser, args, { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
    const result = /<pre id="uds-layout">\[([^\]]*)\]<\/pre>/.exec(dom);
    if (!result) throw new Error('the browser gave no result');
    for (const text of result[1].split(' ').filter(Boolean)) problem(`layout, ${decodeURIComponent(text)}`);
    return true;
  } catch (error) {
    console.error(`NOT CHECKED: layout. ${basename(browser)} did not finish ${browserFailure(error)}`);
    return false;
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// ── Entry ───────────────────────────────────────────────────────────────────────────────────────────────────────────

function main([mode, ...rest]) {
  if (mode === 'scan' && rest.length > 0) {
    for (const path of rest) scanText(path, readText(path));
    if (problems.length > 0) return 1;
    console.log(`OK: no credential recognised in ${rest.length} file(s). Only known shapes are recognised.`);
    return 0;
  }
  const at = rest.indexOf('--root');
  const root = resolve(at < 0 ? '.' : rest[at + 1] ?? '.');
  const files = at < 0 ? rest : rest.toSpliced(at, 2);
  if (mode !== 'page' || files.length !== 1) throw new CannotCheck('usage: check-explainer.mjs scan <file...> | page <page.html> [--root <repository>]');
  const html = readText(files[0]);
  const tags = tagsOf(html);
  scanText(files[0], html);
  checkOrder(html, tags);
  checkOffline(html, tags);
  const cited = checkCitations(tags, root);
  const seen = checkLayout(html);
  const cards = tags.filter((t) => hasClass(t, 'card')).length;
  console.log(`${cards} card(s); ${cited} code citation(s) compared with their commit. Pointers into a text without data-source were not compared.`);
  if (problems.length > 0) return 1;
  if (!seen) return 3;
  console.log('OK: order, citations, credentials, offline rules and layout.');
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof CannotCheck)) throw error;
  console.error(`COULD NOT CHECK: ${error.message}`);
  process.exitCode = 2;
}
for (const text of problems) console.error(`PROBLEM: ${text}`);
