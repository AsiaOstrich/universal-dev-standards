/**
 * Unit: detectUserFlow decides whether a project has a screen or a multi-step user flow (XSPEC-498 R7).
 * The entry test (`uds init --yes`, tests/e2e/xspec-498-r7-init-release-gate-by-project-type.test.js) proves the
 * decision reaches the install; this file pins each rule and, as much, each thing that is NOT evidence.
 * Fixtures are literal files; expected values are written out, not derived.
 */

import { describe, it, expect, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { detectUserFlow, detectAll } from '../../../src/utils/detector.js';

const made = [];
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

function project(files) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'uds-userflow-')));
  made.push(dir);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

describe('detectUserFlow: evidence of a screen or a user flow', () => {
  it.each([
    ['react in dependencies', { 'package.json': '{"dependencies":{"react":"^19"}}' }, 'package.json dependency: react'],
    ['express in dependencies (an API users go through)', { 'package.json': '{"dependencies":{"express":"^5"}}' }, 'package.json dependency: express'],
    ['index.html at the root', { 'index.html': '<html></html>' }, 'index.html'],
    ['index.html under public/', { 'public/index.html': '<html></html>' }, 'public/index.html'],
    ['django in requirements.txt', { 'requirements.txt': 'Django>=5.0\n' }, 'requirements.txt: django'],
    ['fastapi in pyproject.toml', { 'pyproject.toml': '[project]\ndependencies = ["fastapi>=0.110"]\n' }, 'pyproject.toml: fastapi'],
    ['a PHP web framework in composer.json require', { 'composer.json': '{"require":{"laravel/framework":"^11"}}' }, 'composer.json require: laravel/framework'],
    ['a .csproj using the Web SDK, one folder down', { 'src/Web.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>' }, 'Web.csproj: Microsoft.NET.Sdk.Web'],
    ['a Flutter app', { 'pubspec.yaml': 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n' }, 'pubspec.yaml: flutter']
  ])('%s -> yes, naming the evidence', (_label, files, evidence) => {
    const r = detectUserFlow(project(files));
    expect(r.hasUserFlow).toBe(true);
    expect(r.signals).toContain(evidence);
  });
});

describe('detectUserFlow: what is not evidence', () => {
  it.each([
    ['an empty folder', {}],
    ['a language alone (TypeScript + tsconfig)', { 'tsconfig.json': '{}', 'src/a.ts': 'export {};' }],
    ['react only as a devDependency and a peerDependency (a component library)', { 'package.json': '{"main":"index.js","peerDependencies":{"react":">=18"},"devDependencies":{"react":"^19"}}' }],
    ['a CLI (bin) with no UI or server dependency', { 'package.json': '{"bin":{"tool":"cli.js"},"dependencies":{"commander":"^12"}}' }],
    ['a .csproj of a class library', { 'Lib.csproj': '<Project Sdk="Microsoft.NET.Sdk"></Project>' }],
    ['a Python project with only test and data libraries', { 'requirements.txt': 'pytest\nnumpy\n' }],
    ['a package.json that is not JSON', { 'package.json': 'not json' }],
    ['a word that merely contains a framework name', { 'requirements.txt': 'flasky-utils==1.0\n' }]
  ])('%s -> no', (_label, files) => {
    const r = detectUserFlow(project(files));
    expect(r.hasUserFlow).toBe(false);
    expect(r.signals).toEqual([]);
  });

  it('detectAll carries the verdict next to languages, frameworks and AI tools', () => {
    const dir = project({ 'package.json': '{"dependencies":{"vue":"^3"}}' });
    expect(detectAll(dir).userFlow).toEqual({ hasUserFlow: true, signals: ['package.json dependency: vue'] });
  });
});
