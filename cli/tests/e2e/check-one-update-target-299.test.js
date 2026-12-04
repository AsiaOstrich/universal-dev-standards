/**
 * E2E: one `uds check` report names ONE update target for the standards and for the Skills/Commands (UDS #299).
 *
 * Reported on 6.15.0-beta.1: the standards line was compared with npm `latest` (6.14.0 -> 6.14.1) and the Skills line with
 * the running CLI (v6.14.0 -> v6.15.0-beta.1), so one report named two targets and did not say which one `uds update`
 * installs. `uds update` installs what the running uds ships (`repoInfo.standards.version` / `repoInfo.skills.version`,
 * both from the bundled registry), so both lines now use that, the report prints it, and a newer CLI on npm is its own line.
 *
 * What is read back: the text `uds check` prints in a real project made by `uds init`, whose manifest and Skills version
 * file are set back to an older release, with npm answered by a preload (the harness blocks the network; the preload in
 * this file answers only the npm registry URL, with the dist-tags the test names).
 *
 * The expected version is read from cli/package.json, not from the code under test.
 *
 * Wires that make these red when cut:
 *   cli/src/commands/check.js   `const target = updateTargetVersion(repoInfo); // wire:check-standards-vs-update-target`
 *   cli/src/commands/check.js   `... updateTargetVersion(getRepositoryInfo())); // wire:check-skills-vs-update-target`
 *   cli/src/commands/check.js   `console.log(chalk.cyan(newCliLine)); // wire:check-new-cli-line`
 *
 * Each `it` builds what it needs through the harness (lazily), so each also passes when selected on its own.
 * No describe wrapper: the full test name is the it() title.
 */

import { it, expect, afterAll } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { createHarness, REAL_CLI_DIR } from '../utils/staged-cli-harness.js';
import { out, readManifest, writeManifest } from '../utils/xspec-482.js';

const h = createHarness('check-target-299');
afterAll(() => h.cleanup());

const CLI_VERSION = JSON.parse(readFileSync(join(REAL_CLI_DIR, 'package.json'), 'utf8')).version;
const OLD = '6.14.0';

/** Answers the npm registry URL with these dist-tags; every other request stays blocked by the harness. */
const FAKE_NPM = `
const https = require('https');
const { EventEmitter } = require('events');
const blockedGet = https.get;
https.get = function (url, ...rest) {
  const target = typeof url === 'string' ? url : (url && (url.href || url.hostname)) || '';
  if (!target.includes('registry.npmjs.org/universal-dev-standards') || !process.env.UDS_TEST_NPM_TAGS) return blockedGet.call(this, url, ...rest);
  const cb = rest.find((a) => typeof a === 'function');
  const req = new EventEmitter();
  req.end = () => req; req.destroy = () => req; req.setTimeout = () => req; req.write = () => true;
  setImmediate(() => {
    const res = new EventEmitter();
    res.statusCode = 200;
    cb(res);
    res.emit('data', JSON.stringify({ 'dist-tags': JSON.parse(process.env.UDS_TEST_NPM_TAGS) }));
    res.emit('end');
  });
  return req;
};
`;

let preload = null;
const fakeNpm = () => {
  if (!preload) {
    preload = join(h.makeDir('fake-npm'), 'fake-npm.cjs');
    writeFileSync(preload, FAKE_NPM);
  }
  return preload;
};

/** A real `uds init` project (Claude Code Skills at project level) whose standards, Skills and Commands records say `version`. */
async function projectAt(version) {
  const dir = await h.newProject();
  const m = readManifest(dir);
  m.upstream.version = version;
  m.skills.version = version;
  if (m.commands?.installed) m.commands.version = version;
  writeManifest(dir, m);
  const skillsRecord = join(dir, '.claude', 'skills', '.manifest.json');
  if (!existsSync(skillsRecord)) throw new Error('fixture: uds init left no Skills version record where this test sets it');
  writeFileSync(skillsRecord, JSON.stringify({ ...JSON.parse(readFileSync(skillsRecord, 'utf8')), version }));
  return dir;
}

/** `uds check` with the npm registry answering `tags` (null: the network stays blocked, as offline). */
async function check(dir, tags) {
  const env = { UDS_NO_UPDATE_CHECK: '0' };
  if (tags) env.UDS_TEST_NPM_TAGS = JSON.stringify(tags);
  const run = await h.runCli(['check', '--no-interactive'], dir, { env, preloads: [fakeNpm()] });
  return { run, text: out(run), lines: out(run).split('\n') };
}

/** The version after the arrow on the first line that matches `where` and has `X -> Y`. */
const targetOnLine = (lines, where) => {
  const line = lines.find((l) => where.test(l));
  if (!line) return { line: null, target: null };
  const m = line.match(/→\s*v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/);
  return { line, target: m ? m[1] : null };
};

it('uds check names one target for the standards and the Skills when npm latest differs from this uds (UDS #299)', async () => {
  const dir = await projectAt(OLD);
  const { run, text, lines } = await check(dir, { latest: '6.14.1' }); // npm latest is OLDER than this uds, the reported case
  expect(run.code, text).toBe(0);

  const standards = targetOnLine(lines, /standards are behind/);
  const skills = targetOnLine(lines, /Skills v\d/);
  expect(standards.line, text).not.toBeNull();
  expect(skills.line, text).not.toBeNull();
  expect(standards.target, standards.line).toBe(CLI_VERSION);
  expect(skills.target, skills.line).toBe(CLI_VERSION);

  // The report says which version that is, and it is not the npm one.
  expect(text).toContain(`this CLI ships it): ${CLI_VERSION}`);
  expect(text).not.toContain('6.14.1');
  expect(text).not.toMatch(/New CLI available/);
});

it('uds check prints a separate one-line notice when npm latest is newer than this uds, and leaves the standards target alone (UDS #299)', async () => {
  const dir = await projectAt(OLD);
  const { run, text, lines } = await check(dir, { latest: '99.0.0' });
  expect(run.code, text).toBe(0);

  const notice = lines.filter((l) => /New CLI available/.test(l));
  expect(notice, text).toHaveLength(1);
  expect(notice[0]).toContain(`99.0.0 (this CLI is ${CLI_VERSION})`);

  // Not mixed into the standards judgement: the standards line still points at this uds, not at 99.0.0.
  const standards = targetOnLine(lines, /standards are behind/);
  expect(standards.target, text).toBe(CLI_VERSION);
  expect(standards.line).not.toContain('99.0.0');
  expect(targetOnLine(lines, /Skills v\d/).target, text).toBe(CLI_VERSION);
  expect(notice[0]).not.toBe(standards.line);
});

it('uds check offline neither claims the CLI is up to date nor loses the update target (UDS #299)', async () => {
  const dir = await projectAt(OLD);
  const { run, text, lines } = await check(dir, null); // the harness refuses the registry request
  expect(run.code, text).toBe(0);

  expect(text).toContain('Could not check for CLI updates');
  expect(text).not.toMatch(/New CLI available/);
  // The comparison is local, so it still runs and still names this uds's version.
  expect(targetOnLine(lines, /standards are behind/).target, text).toBe(CLI_VERSION);
  expect(targetOnLine(lines, /Skills v\d/).target, text).toBe(CLI_VERSION);
});

it('uds check reports no "behind" line when the project is at the update target (UDS #299)', async () => {
  const dir = await projectAt(CLI_VERSION);
  const { run, text } = await check(dir, { latest: CLI_VERSION });
  expect(run.code, text).toBe(0);
  expect(text).toContain(`this CLI ships it): ${CLI_VERSION}`);
  expect(text).not.toMatch(/standards are behind/);
  expect(text).not.toMatch(/Skills v\d+\.\d+\.\d+ →/);
  expect(text).not.toMatch(/New CLI available/);
});

// A beta CLI must look for a newer beta, not only a newer stable. `checkCliVersion` passed `includeBeta`, an option
// `checkForUpdates` does not read (it reads `checkBeta`), so a beta CLI was only ever compared with npm `latest` and
// never told about a newer beta. The staged twin below ships a beta version so the real `uds check` takes that path.
const BETA = '6.99.0-beta.1';
const NEWER_BETA = '6.99.0-beta.2';
// The staged copy holds cli/src but not the registry file, so the twin overrides the one function that reads its version.
const betaRegistrySource = () => {
  const src = readFileSync(join(REAL_CLI_DIR, 'src', 'utils', 'registry.js'), 'utf8');
  const from = 'export function getRepositoryInfo() {\n  const registry = loadRegistry();\n  return registry.repositories;\n}';
  if (!src.includes(from)) throw new Error('fixture: getRepositoryInfo changed shape; update the beta twin');
  return src.replace(from, `export function getRepositoryInfo() {\n  const r = loadRegistry().repositories;\n  return { ...r, standards: { ...r.standards, version: '${BETA}' }, skills: { ...r.skills, version: '${BETA}' } };\n}`);
};
let hb = null;
const betaHarness = () => (hb ??= createHarness('check-target-299-beta', { overrides: { 'src/utils/registry.js': betaRegistrySource() } }));
afterAll(() => hb?.cleanup());

it('a beta uds check names a newer beta on npm as a new CLI (UDS #299)', async () => {
  const b = betaHarness();
  const dir = await b.newProject();
  const run = await b.runCli(['check', '--no-interactive'], dir, {
    env: { UDS_NO_UPDATE_CHECK: '0', UDS_TEST_NPM_TAGS: JSON.stringify({ latest: '6.16.1', beta: NEWER_BETA }) },
    preloads: [fakeNpm()],
  });
  const text = out(run);
  expect(run.code, text).toBe(0);
  expect(text, 'the staged twin does not run as a beta: the test would prove nothing').toContain(`this CLI ships it): ${BETA}`);
  expect(text).toMatch(new RegExp(`New CLI available: ${NEWER_BETA.replace(/\./g, '\\.')}`));
});
