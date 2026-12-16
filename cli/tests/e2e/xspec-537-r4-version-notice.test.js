/**
 * E2E: the 24-hour "a new version is out" notice says how many opt-in features the new version has (dev-platform XSPEC-537 R4).
 *
 * Runs the real `uds` as a child process. The only thing faked is the answer of the npm registry: a preload (`--require`)
 * replaces `https.get`, serves the package data a test wrote to a file, and logs every request, so "no extra request" is
 * something the test reads back. The same preload makes stdout look like a terminal (the notice is never printed to a pipe)
 * and the tests clear `CI` and `UDS_NO_UPDATE_CHECK`, which the harness sets so that no other test ever shows a notice.
 *
 * Wires that make these red when cut (each is also run here as a twin build):
 *   cli/src/utils/npm-registry.js   ...optInFeatureField(pkg.versions?.[...])   (reads the field of the newest release)
 *   cli/src/utils/update-checker.js ... // wire:update-notice-says-new-features   (prints the sentence)
 */

import { it, expect, afterAll } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { out } from '../utils/xspec-482.js';

const h = createHarness('xspec537-r4');
const cuts = [];
afterAll(() => { h.cleanup(); cuts.forEach((c) => c.cleanup()); });

const LOCAL = JSON.parse(readFileSync(join(REAL_CLI_DIR, 'package.json'), 'utf-8')).version; // 7.0.0 at the time of writing
const LOCAL_CODES = JSON.parse(readFileSync(join(REAL_CLI_DIR, 'opt-in-features.json'), 'utf-8')).features.map((f) => f.code);
const NEWER = '99.0.0';

const PRELOAD = `
const https = require('https');
const fs = require('fs');
const { EventEmitter } = require('events');
Object.defineProperty(process.stdout, 'isTTY', { value: true, configurable: true });
https.get = function (url, options, callback) {
  fs.appendFileSync(process.env.UDS_TEST_REQUEST_LOG, String(url) + '\\n');
  const req = new EventEmitter();
  req.destroy = () => req;
  setImmediate(() => {
    const file = process.env.UDS_TEST_PACKUMENT;
    if (!file) { req.emit('error', Object.assign(new Error('registry unreachable (the test says so)'), { code: 'ENOTFOUND' })); return; }
    const res = new EventEmitter();
    res.statusCode = 200;
    callback(res);
    res.emit('data', fs.readFileSync(file, 'utf8'));
    res.emit('end');
  });
  return req;
};
`;

let fixtures = null;
function setup() {
  if (!fixtures) {
    const dir = h.makeDir('r4');
    const preload = join(dir, 'registry-preload.cjs');
    writeFileSync(preload, PRELOAD);
    fixtures = { dir, preload, n: 0 };
  }
  return fixtures;
}

/** The data the registry answers with: the newest release `NEWER`, carrying `versionData` (which may lack the field). */
function packument(versionData) {
  const { dir } = setup();
  const file = join(dir, `packument-${++fixtures.n}.json`);
  writeFileSync(file, JSON.stringify({
    name: 'universal-dev-standards',
    'dist-tags': { latest: NEWER },
    versions: { [LOCAL]: { name: 'universal-dev-standards', version: LOCAL }, [NEWER]: { name: 'universal-dev-standards', version: NEWER, ...versionData } }
  }));
  return file;
}

/** One `uds list` (the notice is printed after any command but `update`, `simulate`, `fix`). */
async function run(harness, { file = null, home = null, ui = 'en', env = {} } = {}) {
  const { dir, preload } = setup();
  const log = join(dir, `requests-${++fixtures.n}.log`);
  writeFileSync(log, '');
  const result = await harness.runCli(['list'], dir, {
    ui,
    home,
    preloads: [preload],
    env: { VITEST: '', CI: '', CONTINUOUS_INTEGRATION: '', UDS_NO_UPDATE_CHECK: '', UDS_TEST_REQUEST_LOG: log, ...(file ? { UDS_TEST_PACKUMENT: file } : {}), ...env }
  });
  return { result, requests: readFileSync(log, 'utf-8').split('\n').filter(Boolean) };
}

const NOTICE = `${LOCAL} → ${NEWER}`;
const SENTENCE_EN = (n) => `The new version has ${n} new opt-in feature(s); after upgrading, run \`uds check\` to see them`;

it('a newer version whose package data lists two codes this version does not know: the notice says 2, from the one request that was made (XSPEC-537 R4)', async () => {
  const file = packument({ udsOptInFeatures: [...LOCAL_CODES, 'brand-new-one', 'brand-new-two'] });
  const { result, requests } = await run(h, { file });
  expect(result.code, out(result)).toBe(0);
  expect(out(result), 'fixture: the notice itself is printed').toContain(NOTICE);
  expect(out(result)).toContain(SENTENCE_EN(2));
  expect(requests, 'the list came with the version data the notice needs anyway: one request').toHaveLength(1);
  expect(requests[0]).toContain('registry.npmjs.org/universal-dev-standards');
}, 200000);

it('the same notice served from the 24-hour record still says 2, with no new request, and the record holds the list (XSPEC-537 R4)', async () => {
  const file = packument({ udsOptInFeatures: [...LOCAL_CODES, 'brand-new-one', 'brand-new-two'] });
  const home = h.makeDir('home-cache');
  const first = await run(h, { file, home });
  expect(out(first.result)).toContain(SENTENCE_EN(2));
  const record = JSON.parse(readFileSync(join(home, '.uds', 'update-check.json'), 'utf-8'));
  expect(record.latestOptInFeatures, 'the record keeps the list it was told').toEqual([...LOCAL_CODES, 'brand-new-one', 'brand-new-two']);

  const second = await run(h, { file, home });
  expect(second.requests, 'inside the 24 hours: no request').toHaveLength(0);
  expect(out(second.result), 'fixture: and the notice is still printed').toContain(NOTICE);
  expect(out(second.result)).toContain(SENTENCE_EN(2));
}, 300000);

it('the number is how many codes are new, not how many there are: a list that adds one and drops one says 1; a list of known codes says nothing (XSPEC-537 R4)', async () => {
  const one = await run(h, { file: packument({ udsOptInFeatures: ['only-new-one'] }) });
  expect(out(one.result)).toContain(SENTENCE_EN(1));
  const known = await run(h, { file: packument({ udsOptInFeatures: [...LOCAL_CODES] }) });
  expect(out(known.result), 'fixture: the notice is printed').toContain(NOTICE);
  expect(out(known.result), 'no new code: no sentence, not "0"').not.toContain('opt-in feature');
}, 300000);

it('a newer version whose package data has no such field (or a field that is not a list of strings): the notice is printed and no number is, not even a guess (XSPEC-537 R4)', async () => {
  for (const versionData of [{}, { udsOptInFeatures: 'commit-msg-hook' }, { udsOptInFeatures: [1, 2] }]) {
    const { result } = await run(h, { file: packument(versionData) });
    expect(result.code, out(result)).toBe(0);
    expect(out(result), `fixture: the notice is printed for ${JSON.stringify(versionData)}`).toContain(NOTICE);
    expect(out(result)).not.toContain('opt-in feature');
    expect(out(result)).not.toContain('新功能');
  }
}, 300000);

it('the registry cannot be read: no notice, no error, exit 0, as before (XSPEC-537 R4)', async () => {
  const { result, requests } = await run(h, { file: null });
  expect(result.code, out(result)).toBe(0);
  expect(requests, 'fixture: it did try to ask').toHaveLength(1);
  expect(out(result)).not.toContain('opt-in feature');
  expect(out(result)).not.toContain(NOTICE);
  expect(result.stderr).not.toMatch(/at .*\.js:\d+/); // no stack trace
}, 200000);

it('UDS_NO_UPDATE_CHECK=1 still turns all of it off: no request, no notice (XSPEC-537 R4)', async () => {
  const file = packument({ udsOptInFeatures: ['brand-new-one'] });
  const { result, requests } = await run(h, { file, env: { UDS_NO_UPDATE_CHECK: '1' } });
  expect(result.code, out(result)).toBe(0);
  expect(requests).toHaveLength(0);
  expect(out(result)).not.toContain(NOTICE);
  expect(out(result)).not.toContain('opt-in feature');
}, 200000);

it('the sentence is in the UI language (XSPEC-537 R4)', async () => {
  const file = packument({ udsOptInFeatures: [...LOCAL_CODES, 'a', 'b'] });
  expect(out((await run(h, { file, ui: 'zh-tw' })).result)).toContain('新版有 2 項新功能可開，升級後執行 `uds check` 查看');
  expect(out((await run(h, { file, ui: 'zh-cn' })).result)).toContain('新版有 2 项新功能可开，升级后运行 `uds check` 查看');
}, 300000);

// ── the cuts ───────────────────────────────────────────────────────────────────────────────────────────────────────

const read = (rel) => readFileSync(join(REAL_CLI_DIR, rel), 'utf-8');
const swapOnce = (text, from, to) => {
  expect(text.split(from).length - 1, `the cut anchor must match exactly once: ${from}`).toBe(1);
  return text.replace(from, () => to);
};

it('CUT npm-registry.js does not read the field of the newest release: the sentence is gone, so the first test goes red', async () => {
  const anchor = '...optInFeatureField(pkg.versions?.[pkg[\'dist-tags\']?.latest])';
  const cut = createHarness('xspec537-r4-cut-read', { overrides: { 'src/utils/npm-registry.js': swapOnce(read('src/utils/npm-registry.js'), anchor, '/* cut */') } });
  cuts.push(cut);
  const file = packument({ udsOptInFeatures: [...LOCAL_CODES, 'brand-new-one', 'brand-new-two'] });
  const dead = await run(cut, { file });
  expect(out(dead.result), 'fixture: the cut build still prints the notice').toContain(NOTICE);
  expect(out(dead.result)).not.toContain('opt-in feature');
}, 200000);

it('CUT update-checker.js wire:update-notice-says-new-features: the notice is printed without the sentence', async () => {
  const src = read('src/utils/update-checker.js');
  const anchor = src.split('\n').find((l) => l.includes('// wire:update-notice-says-new-features'));
  expect(anchor, 'the wire comment is in update-checker.js').toBeTruthy();
  const cut = createHarness('xspec537-r4-cut-print', { overrides: { 'src/utils/update-checker.js': swapOnce(src, anchor, '  const line4 = null; // cut') } });
  cuts.push(cut);
  const file = packument({ udsOptInFeatures: [...LOCAL_CODES, 'brand-new-one', 'brand-new-two'] });
  const dead = await run(cut, { file });
  expect(out(dead.result)).toContain(NOTICE);
  expect(out(dead.result)).not.toContain('opt-in feature');
}, 200000);

it('the notice fixture is the real entry: the staged CLI has the registry file and the bin that prints the notice', () => {
  expect(existsSync(join(REAL_CLI_DIR, 'opt-in-features.json'))).toBe(true);
  expect(existsSync(join(REAL_CLI_DIR, 'bin/uds.js'))).toBe(true);
});
