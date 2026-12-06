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
    ['a root index.html that loads its script from src/ (a Vite app)', { 'index.html': '<div id="root"></div><script type="module" src="/src/main.jsx"></script>' }, 'index.html (loads a script from src/)'],
    ['index.html under public/ (a CRA-style page)', { 'public/index.html': '<html></html>' }, 'public/index.html'],
    ['django in requirements.txt', { 'requirements.txt': 'Django>=5.0\n' }, 'requirements.txt: django'],
    ['django behind comments and options in requirements.txt', { 'requirements.txt': '# web\n-r base.txt\nDjango[argon2]>=5.0  # the app\n' }, 'requirements.txt: django'],
    ['fastapi in [project].dependencies of pyproject.toml', { 'pyproject.toml': '[project]\nname = "x"\ndependencies = [\n  "fastapi>=0.110",\n  "uvicorn[standard]>=0.30",\n]\n' }, 'pyproject.toml: fastapi'],
    ['flask in [project].dependencies written on the line after a "]" inside a string', { 'pyproject.toml': '[project]\ndependencies = ["uvicorn[standard]>=0.30", "flask>=3"]\n' }, 'pyproject.toml: flask'],
    ['flask in [tool.poetry.dependencies]', { 'pyproject.toml': '[tool.poetry.dependencies]\npython = "^3.12"\nFlask = "^3.0"\n' }, 'pyproject.toml: flask'],
    ['SvelteKit only in devDependencies (its build tool lives there)', { 'package.json': '{"devDependencies":{"@sveltejs/kit":"^2","svelte":"^5"}}' }, 'package.json devDependency: @sveltejs/kit'],
    ['Next only in devDependencies', { 'package.json': '{"devDependencies":{"next":"^15"}}' }, 'package.json devDependency: next'],
    ['a @remix-run package in devDependencies', { 'package.json': '{"devDependencies":{"@remix-run/dev":"^2"}}' }, 'package.json devDependency: @remix-run/dev'],
    ['react in the dependencies of a workspace package (packages/*)', { 'package.json': '{"private":true,"workspaces":["packages/*"]}', 'packages/web/package.json': '{"dependencies":{"react":"^19"}}', 'packages/util/package.json': '{"name":"util"}' }, 'packages/web/package.json dependency: react'],
    ['express in a workspace package listed by name, workspaces as an object', { 'package.json': '{"workspaces":{"packages":["apps/api"]}}', 'apps/api/package.json': '{"dependencies":{"express":"^5"}}' }, 'apps/api/package.json dependency: express'],
    ['a PHP web framework in composer.json require', { 'composer.json': '{"require":{"laravel/framework":"^11"}}' }, 'composer.json require: laravel/framework'],
    ['a .csproj using the Web SDK, one folder down', { 'src/Web.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>' }, 'Web.csproj: Microsoft.NET.Sdk.Web'],
    ['a .csproj using the Web SDK, two folders down (src/<Name>/)', { 'src/Shop/Shop.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>' }, 'Shop.csproj: Microsoft.NET.Sdk.Web'],
    ['a Blazor WebAssembly .csproj', { 'src/Client/Client.csproj': '<Project Sdk="Microsoft.NET.Sdk.BlazorWebAssembly"></Project>' }, 'Client.csproj: Microsoft.NET.Sdk.BlazorWebAssembly'],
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
    ['a word that merely contains a framework name', { 'requirements.txt': 'flasky-utils==1.0\n' }],
    ['a Python library whose DESCRIPTION mentions flask (pyproject.toml)', { 'pyproject.toml': '[project]\nname = "flask-helpers"\ndescription = "Helpers for flask and django users"\ndependencies = ["requests"]\n' }],
    ['flask only in optional-dependencies of pyproject.toml', { 'pyproject.toml': '[project]\nname = "x"\ndependencies = ["requests"]\n\n[project.optional-dependencies]\ndocs = ["flask>=3"]\n' }],
    ['flask only as a word in a requirements.txt comment', { 'requirements.txt': 'requests  # used by the flask example\n' }],
    ['a library playground index.html (inline script, or a script outside src/)', { 'index.html': '<script type="module" src="/playground/main.ts"></script><script>demo()</script>' }],
    ['a root index.html with no script at all', { 'index.html': '<html><body>docs</body></html>' }],
    ['a workspace of libraries (react only as a peer/dev dependency in each)', { 'package.json': '{"workspaces":["packages/*"]}', 'packages/ui/package.json': '{"peerDependencies":{"react":">=18"},"devDependencies":{"react":"^19"}}' }],
    ['a workspace pattern that climbs out of the project', { 'package.json': '{"workspaces":["../other/*"]}' }],
    ['a .csproj three folders down (deeper than the search goes)', { 'a/b/c/Web.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>' }],
    ['a .csproj inside node_modules or obj', { 'node_modules/x/Web.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>', 'obj/Web.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"></Project>' }]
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
