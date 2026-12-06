/**
 * E2E: `uds init` installs release-readiness-gate only for a project that has a screen or a multi-step user flow
 * (dev-platform XSPEC-498 R7, UDS issue #277).
 *
 * The gate asks "did the critical user journeys run and pass". A pure library has no user journey, so there it would
 * sit as a permanent "N/A"; a project with a screen did not get it at all, because `uds init` never installed anything
 * outside the reference and skill categories.
 *
 * Every test spawns the real CLI (`uds init --yes`) in a throwaway project with a throwaway HOME and reads back what
 * landed in `.standards/`, what the manifest lists, what was printed, and what the next `--plan` makes of it.
 * Fixtures are written out here as literal files; nothing is computed with the detector under test.
 *
 * Wires that make these red when cut (one line of CLI source each):
 *   cli/src/commands/init.js                     config.userFlow = detected.userFlow; // wire:init-passes-detected-user-flow
 *   cli/src/installers/standards-installer.js    (s.installWhen === 'user-flow' && config.userFlow?.hasUserFlow === true)
 *   cli/src/utils/detector.js                    return { hasUserFlow: signals.length > 0, signals };
 * Mutations done by hand (not a cut line), each seen red: the project-type decision always "no" (the screen
 * projects get nothing), and always "yes" (the library gets the gate).
 */

import { it, expect, afterAll, vi } from 'vitest';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { createHarness, REAL_REPO } from '../utils/staged-cli-harness.js';

vi.setConfig({ testTimeout: 120_000 });

const h = createHarness('xspec498-r7');
afterAll(() => h.cleanup());

const GATE_FILE = 'release-readiness-gate.ai.yaml';
const gatePath = (dir) => join(dir, '.standards', GATE_FILE);
const readManifest = (dir) => JSON.parse(readFileSync(join(dir, '.standards', 'manifest.json'), 'utf-8'));
const manifestListsGate = (dir) => readManifest(dir).standards.some((s) => s.endsWith(GATE_FILE) || s === 'release-readiness-gate');

/** A project folder holding exactly these files (path -> text). */
function project(name, files) {
  const dir = h.makeDir(name);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

const pkg = (fields) => JSON.stringify({ name: 'fixture', version: '1.0.0', ...fields }, null, 2);

it('uds init --yes in a project with a screen (react as a runtime dependency) installs release-readiness-gate, records it in the manifest, and the next --plan keeps it (XSPEC-498 R7)', async () => {
  const dir = project('screen-app', { 'package.json': pkg({ dependencies: { react: '^19.0.0' } }) });

  const init = await h.runCli(['init', '--yes'], dir);
  expect(init.code, init.stdout + init.stderr).toBe(0);

  expect(existsSync(gatePath(dir)), 'the gate file is in .standards/').toBe(true);
  expect(readFileSync(gatePath(dir)).equals(readFileSync(join(REAL_REPO, 'ai', 'standards', GATE_FILE))), 'and is what UDS ships').toBe(true);
  expect(manifestListsGate(dir), 'the manifest lists it, so a later update keeps it').toBe(true);
  expect(init.stdout, 'init says it installed it and why').toContain('installing release-readiness-gate');
  expect(init.stdout).toContain('package.json dependency: react');
  expect(init.stdout, 'and does not tell this project it is missing').not.toContain('release-readiness-gate is not installed');

  const plan = await h.runCli(['update', '--plan', '--offline'], dir);
  expect(plan.code, plan.stdout + plan.stderr).toBe(0);
  expect(plan.stdout, 'the plan has nothing to do: the reconciler does not treat the gate as surplus').toContain('No changes needed');
  expect(existsSync(gatePath(dir)), 'a plan writes nothing').toBe(true);
  const check = await h.runCli(['check', '--ci', '--offline'], dir);
  expect(check.code, check.stdout + check.stderr).toBe(0);
});

it('uds init --yes in a pure library (react only as a dev and peer dependency, no screen) does not install release-readiness-gate, says so, and the command it names installs it (XSPEC-498 R7)', async () => {
  const dir = project('pure-library', {
    'package.json': pkg({
      main: 'index.js',
      peerDependencies: { react: '>=18' },
      devDependencies: { react: '^19.0.0', vitest: '^4.0.0' }
    }),
    'index.js': 'export const add = (a, b) => a + b;\n'
  });

  const init = await h.runCli(['init', '--yes'], dir);
  expect(init.code, init.stdout + init.stderr).toBe(0);

  expect(existsSync(gatePath(dir)), 'no gate file').toBe(false);
  expect(manifestListsGate(dir), 'not in the manifest').toBe(false);
  expect(readManifest(dir).standards.length, 'but the other standards were installed (init ran)').toBeGreaterThan(10);
  expect(init.stdout, 'init says it was not installed').toContain('release-readiness-gate is not installed');
  expect(init.stdout, 'and how to add it').toContain('uds update --apply --add-standard release-readiness-gate');

  // The hint is true: running exactly that command installs it.
  const add = await h.runCli(['update', '--apply', '--yes', '--offline', '--add-standard', 'release-readiness-gate'], dir);
  expect(add.code, add.stdout + add.stderr).toBe(0);
  expect(existsSync(gatePath(dir)), 'the named command installs the gate').toBe(true);
  expect(manifestListsGate(dir)).toBe(true);
});

it('uds init --yes in a folder with no project file at all (nothing to decide from) does not install release-readiness-gate (XSPEC-498 R7 default)', async () => {
  const dir = h.makeDir('nothing-detectable');

  const init = await h.runCli(['init', '--yes'], dir);
  expect(init.code, init.stdout + init.stderr).toBe(0);

  expect(existsSync(gatePath(dir)), 'undetermined means not installed').toBe(false);
  expect(manifestListsGate(dir)).toBe(false);
  expect(init.stdout, 'and the adopter is told how to add it').toContain('uds update --apply --add-standard release-readiness-gate');
});

it('uds init --yes recognises a screen or an API outside npm: a Flask project, a static public/index.html site, a SvelteKit app (dev dependency), a workspace monorepo and a .NET solution (csproj two folders down) all get release-readiness-gate (XSPEC-498 R7)', async () => {
  const flask = project('flask-app', { 'requirements.txt': 'flask==3.0.0\npytest\n' });
  const site = project('static-site', { 'public/index.html': '<!doctype html><title>x</title>\n' });
  const kit = project('sveltekit-app', { 'package.json': pkg({ devDependencies: { '@sveltejs/kit': '^2.0.0' } }) });
  const monorepo = project('workspace-app', {
    'package.json': pkg({ private: true, workspaces: ['packages/*'] }),
    'packages/web/package.json': pkg({ name: 'web', dependencies: { react: '^19.0.0' } }),
    'packages/util/package.json': pkg({ name: 'util' })
  });
  const dotnet = project('dotnet-solution', { 'src/Shop/Shop.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>\n' });

  for (const [dir, evidence] of [
    [flask, 'requirements.txt: flask'],
    [site, 'public/index.html'],
    [kit, 'package.json devDependency: @sveltejs/kit'],
    [monorepo, 'packages/web/package.json dependency: react'],
    [dotnet, 'Shop.csproj: Microsoft.NET.Sdk.Web']
  ]) {
    const init = await h.runCli(['init', '--yes'], dir);
    expect(init.code, init.stdout + init.stderr).toBe(0);
    expect(existsSync(gatePath(dir)), `${evidence}: the gate file is installed`).toBe(true);
    expect(init.stdout, 'init names the evidence it used').toContain(evidence);
  }
});

it('uds init --yes does not mistake a library for an app: a Python library that only mentions flask in its description, and a library with a playground index.html, get no release-readiness-gate (XSPEC-498 R7)', async () => {
  const pyLib = project('python-library', { 'pyproject.toml': '[project]\nname = "flask-helpers"\ndescription = "Helpers for flask users"\ndependencies = ["requests"]\n' });
  const playground = project('playground-library', {
    'package.json': pkg({ main: 'dist/index.js', devDependencies: { vite: '^6.0.0' } }),
    'index.html': '<script type="module" src="/playground/main.ts"></script>\n'
  });

  for (const dir of [pyLib, playground]) {
    const init = await h.runCli(['init', '--yes'], dir);
    expect(init.code, init.stdout + init.stderr).toBe(0);
    expect(existsSync(gatePath(dir)), 'no gate file').toBe(false);
    expect(manifestListsGate(dir)).toBe(false);
  }
});
