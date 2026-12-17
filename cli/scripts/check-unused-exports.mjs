#!/usr/bin/env node
/**
 * check-unused-exports — the count of exports nobody uses may only go down.
 * 沒有任何程式在用的匯出：數量只能變少。
 *
 * Why this exists / 為什麼存在
 *   `check-module-reachability` asks "can anyone reach this FILE". It cannot see a file that is
 *   reached for one function while its other nine exports are never called. On 2026-12-17 a
 *   measurement found 114 of 915 exports in cli/src that no code uses (only tests did); they were
 *   removed in the same change that added this gate, and this gate keeps them from coming back.
 *   可達性閘門問的是「檔案有沒有人碰得到」，看不到「檔案被用了一個函式、其餘九個匯出沒人叫」。
 *   2026-12-17 量到 cli/src 915 個匯出裡 114 個沒有任何程式在用，與本閘門同一次改動刪除；本閘門防它們長回來。
 *
 * What it measures / 量什麼
 *   For every export of every non-test file under cli/src, the TypeScript language service's
 *   "find all references" over cli/src, cli/bin, cli/scripts and scripts. A reference counts as a
 *   use unless it is: the declaration itself, an import line, an export list, a use inside the
 *   export's own declaration (recursion), or a test file (a test proves the function is right, not
 *   that anyone calls it). An export re-exported by the package entry (cli/src/index.js, the
 *   package.json `main`) counts as used: that is the public API.
 *   An export that is used only inside its own file is NOT reported (it only should not be exported).
 *
 * Known limit, said plainly / 已知限制
 *   If A is unused and A calls B, B still counts as used. So the count is a lower bound; deleting A
 *   can make B show up on the next run, and the gate then asks for B's removal in turn.
 *
 * The baseline / 基線
 *   cli/scripts/unused-exports-baseline.json lists the exports allowed to stay unused, each with a
 *   reason and the files that use it as TEXT (a shell script that greps the name out of the source).
 *   The gate is red when an unused export is NOT on the list, and red when a listed one is gone or
 *   is used by code now (take it off the list), and red when a listed `textUsers` file no longer
 *   mentions the name. So the list can only shrink. There is deliberately no expiry date here (the repo's
 *   baseline-expiry rule, lib/baseline-expiry.mjs, is for lists of things "not fixed yet"): these entries are
 *   kept on purpose, and the clock on each is its evidence. When the script that reads the name changes or goes
 *   away, the entry goes red on its own; a date would only turn CI red on a day when nothing changed.
 *
 * Usage / 用法
 *   node cli/scripts/check-unused-exports.mjs                  check
 *   node cli/scripts/check-unused-exports.mjs --json           machine-readable
 *   node cli/scripts/check-unused-exports.mjs --self-test      prove it can go red and green
 *   --root <dir>      measure another repo root (tests use this)
 *   --baseline <file> use another baseline file (tests use this)
 *
 * Exit codes / 結束碼
 *   0  measured, nothing outside the baseline
 *   1  measured, found an unlisted unused export, or the baseline is stale or expired
 *   2  could not measure: typescript missing, scan root empty, zero exports, control group wrong,
 *      or an implausible result. **Not a pass.**
 *
 * `typescript` is a devDependency of cli/ only; nothing at runtime loads it.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toPosix } from './lib/posix-path.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REAL_ROOT = resolve(HERE, '..', '..');

/** Directories whose code counts as a user of an export. Relative to the repo root. */
export const SCAN_DIRS = ['cli/src', 'cli/bin', 'cli/scripts', 'scripts'];
/** Exports are measured for the files under this directory only. */
export const MEASURED_DIR = 'cli/src';
/** The package entry (package.json `main`): an export listed there is public, so it is used. */
export const PUBLIC_ENTRY = 'cli/src/index.js';
/** More unused than this share of all exports means the measurement itself is broken, not the code. */
export const IMPLAUSIBLE_SHARE = 0.5;

const SKIP_DIRS = new Set(['node_modules', 'tests', '__tests__', 'fixtures', 'bundled']);
const SOURCE_FILE = /\.(m?js|cjs|ts)$/;
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]s$/;

// ═══════════════════════════════════════════════════════════════════════════
// Reading the tree
// ═══════════════════════════════════════════════════════════════════════════

/** @returns {Map<string,string>} repo-relative posix path -> text, for the scanned directories. */
export function readTree(root) {
  const files = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(rel);
      } else if (SOURCE_FILE.test(entry.name) && !TEST_FILE.test(entry.name)) {
        files.set(rel, readFileSync(join(root, rel), 'utf8'));
      }
    }
  };
  for (const dir of SCAN_DIRS) if (existsSync(join(root, dir))) walk(dir);
  return files;
}

async function loadTypescript() {
  try {
    return (await import('typescript')).default;
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// The measurement
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @param {*} ts the typescript module
 * @param {Map<string,string>} tree repo-relative path -> text
 * @returns {{file:string,name:string,line:number,external:number,own:number}[]} one row per export of cli/src
 */
export function measure(ts, tree) {
  const root = '/repo';
  const abs = (rel) => `${root}/${rel}`;
  const rel = (path) => path.slice(root.length + 1);
  const text = new Map([...tree].map(([r, t]) => [abs(r), t]));
  const dirs = new Set([root]);
  for (const path of text.keys()) for (let d = dirname(path); d.length > root.length && !dirs.has(d); d = dirname(d)) dirs.add(d);
  const names = [...text.keys()];
  const options = {
    allowJs: true, checkJs: false, noEmit: true, lib: ['lib.es2022.d.ts'], types: [], skipLibCheck: true,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ESNext,
  };
  // The tree is in memory; only TypeScript's own lib files come from disk (without Promise, `await import()` is `any`
  // and a use through a dynamic import is invisible).
  const libDir = toPosix(dirname(ts.getDefaultLibFilePath(options)));
  const read = (f) => text.get(f) ?? (f.startsWith(`${libDir}/`) ? ts.sys.readFile(f) : undefined);
  const host = {
    getScriptFileNames: () => names,
    getScriptVersion: () => '1',
    getScriptSnapshot: (f) => { const t = read(f); return t === undefined ? undefined : ts.ScriptSnapshot.fromString(t); },
    getCurrentDirectory: () => root,
    getCompilationSettings: () => options,
    getDefaultLibFileName: (o) => toPosix(ts.getDefaultLibFilePath(o)),
    fileExists: (f) => read(f) !== undefined,
    readFile: read,
    directoryExists: (d) => dirs.has(d),
    getDirectories: () => [],
    readDirectory: () => [],
  };
  const service = ts.createLanguageService(host);
  const program = service.getProgram();
  const checker = program.getTypeChecker();

  const innermost = (sf, pos) => {
    let found;
    const visit = (n) => { if (pos >= n.getStart(sf) && pos < n.end) { found = n; ts.forEachChild(n, visit); } };
    visit(sf);
    return found;
  };
  const inExportList = (n) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isExportSpecifier(p) || ts.isExportAssignment(p)) return true;
      if (ts.isStatement(p)) return false;
    }
    return false;
  };
  const inImport = (n) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isImportDeclaration(p)) return true;
    return false;
  };

  const rows = [];
  for (const path of names) {
    if (!rel(path).startsWith(`${MEASURED_DIR}/`)) continue;
    const sf = program.getSourceFile(path);
    const moduleSymbol = sf && checker.getSymbolAtLocation(sf);
    if (!moduleSymbol) continue;
    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      if (exported.name === 'default') continue;
      const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const decl = (symbol.declarations || [])[0];
      if (!decl || decl.getSourceFile() !== sf) continue; // a re-export: measured where it is declared
      if (ts.isJSDocTypedefTag(decl) || ts.isJSDocCallbackTag(decl)) continue; // a JSDoc type, not a runtime export
      const nameNode = decl.name || decl;
      const declStart = nameNode.getStart(sf);
      let external = 0;
      let own = 0;
      for (const group of service.findReferences(path, declStart) || []) {
        for (const ref of group.references) {
          const refFile = program.getSourceFile(ref.fileName);
          const node = innermost(refFile, ref.textSpan.start);
          if (!node) continue;
          const same = ref.fileName === path;
          if (same && ref.textSpan.start === declStart) continue; // the declaration itself
          if (inExportList(node)) {
            if (rel(ref.fileName) === PUBLIC_ENTRY) external++; // listed by the package entry: public API
            continue;
          }
          if (inImport(node)) continue; // an import line is not a use
          if (same) {
            if (node.pos >= decl.pos && node.end <= decl.end) continue; // recursion inside its own declaration
            own++;
          } else {
            external++;
          }
        }
      }
      rows.push({ file: rel(path), name: exported.name, line: sf.getLineAndCharacterOfPosition(declStart).line + 1, external, own });
    }
  }
  return rows;
}

/** Exports that no code uses, anywhere (an export used only inside its own file is not in here). */
export const unusedOf = (rows) => rows.filter((r) => !r.external && !r.own);

// ═══════════════════════════════════════════════════════════════════════════
// The control group: a tiny tree whose right answers are known
// 對照組：答案已知的小型樹
// ═══════════════════════════════════════════════════════════════════════════

const CONTROL_TREE = new Map([
  ['cli/src/index.js', "export { publicApi } from './pub.js';\n"],
  ['cli/src/pub.js', 'export function publicApi() {}\n'],
  ['cli/src/a.js', [
    'export function used() {}',
    'export function dead() {}',
    'export function importedNeverCalled() {}',
    'export function selfOnly() {}',
    'export function callsSelfOnly() { return selfOnly(); }',
    'export function recursesOnly() { return recursesOnly(); }',
    '/** @typedef {Object} DocumentedShape */',
    'function localName() {}',
    'export { localName as renamedExport };',
    '',
  ].join('\n')],
  ['cli/src/dup1.js', 'export function shared() {}\n'],
  ['cli/src/dup2.js', 'export function shared() {}\n'],
  ['cli/src/dyn.js', 'export function viaDynamicImport() {}\nexport function dynamicDead() {}\n'],
  ['cli/src/ns.js', 'export function viaNamespace() {}\nexport function namespaceDead() {}\n'],
  ['cli/bin/main.js', [
    "import { used, callsSelfOnly, importedNeverCalled } from '../src/a.js';",
    "import { shared } from '../src/dup1.js';",
    "import * as ns from '../src/ns.js';",
    "import { renamedExport } from '../src/a.js';",
    'used(); callsSelfOnly(); shared(); ns.viaNamespace(); renamedExport();',
    "const { viaDynamicImport } = await import('../src/dyn.js');",
    'viaDynamicImport();',
    '',
  ].join('\n')],
]);

/** `file:name` -> expected unused? (true = nobody uses it) */
const CONTROL_EXPECTED = {
  'cli/src/pub.js:publicApi': false,
  'cli/src/a.js:used': false,
  'cli/src/a.js:dead': true,
  'cli/src/a.js:importedNeverCalled': true,
  'cli/src/a.js:selfOnly': false,
  'cli/src/a.js:callsSelfOnly': false,
  'cli/src/a.js:recursesOnly': true,
  'cli/src/a.js:renamedExport': false,
  'cli/src/dup1.js:shared': false,
  'cli/src/dup2.js:shared': true,
  'cli/src/dyn.js:viaDynamicImport': false,
  'cli/src/dyn.js:dynamicDead': true,
  'cli/src/ns.js:viaNamespace': false,
  'cli/src/ns.js:namespaceDead': true,
};

/** @returns {string[]} what the measurement got wrong on the control tree; empty = it works */
export function runControlGroup(ts, tree = CONTROL_TREE) {
  const rows = measure(ts, tree);
  const got = Object.fromEntries(rows.map((r) => [`${r.file}:${r.name}`, !r.external && !r.own]));
  const wrong = [];
  for (const [key, expected] of Object.entries(CONTROL_EXPECTED)) {
    if (!(key in got)) wrong.push(`${key}: not found by the measurement`);
    else if (got[key] !== expected) wrong.push(`${key}: expected ${expected ? 'unused' : 'used'}, measured ${got[key] ? 'unused' : 'used'}`);
  }
  // an unexported name and a JSDoc typedef are not runtime exports; they must not appear at all
  for (const key of ['cli/src/a.js:localName', 'cli/src/a.js:DocumentedShape']) {
    if (key in got) wrong.push(`${key}: reported as an export, but it is not a runtime export`);
  }
  return wrong;
}

// ═══════════════════════════════════════════════════════════════════════════
// The verdict
// ═══════════════════════════════════════════════════════════════════════════

const keyOf = (r) => `${r.file}:${r.name}`;

/**
 * @param {{ts:*, tree:Map<string,string>, baseline:{entries?:any[]}}} input
 * @returns {{code:0|1|2, lines:string[], unused:any[], measured:number, files:number}}
 */
export function evaluate({ ts, tree, baseline }) {
  const fail = (code, ...lines) => ({ code, lines, unused: [], measured: 0, files: tree.size });
  const sourceFiles = [...tree.keys()].filter((f) => f.startsWith(`${MEASURED_DIR}/`));
  if (sourceFiles.length === 0) return fail(2, `could not measure: no source files under ${MEASURED_DIR} (scan root empty or wrong). 0 files scanned is not a pass.`);
  const wrong = runControlGroup(ts);
  if (wrong.length) return fail(2, 'could not measure: the control group came out wrong, so the measurement cannot be trusted:', ...wrong.map((w) => `  ${w}`));
  const rows = measure(ts, tree);
  if (rows.length === 0) return fail(2, `could not measure: ${sourceFiles.length} files under ${MEASURED_DIR} but zero exports found. 0 exports is not a pass.`);
  const unused = unusedOf(rows);
  if (unused.length > rows.length * IMPLAUSIBLE_SHARE) {
    return fail(2, `could not measure: ${unused.length} of ${rows.length} exports unused is implausible; the module resolution is probably broken.`);
  }

  const lines = [];
  const entries = Array.isArray(baseline.entries) ? baseline.entries : [];
  const listed = new Map(entries.map((e) => [`${e.file}:${e.name}`, e]));
  const unusedKeys = new Set(unused.map(keyOf));
  let bad = false;

  for (const r of unused) {
    if (listed.has(keyOf(r))) continue;
    bad = true;
    lines.push(`UNUSED  ${r.file}:${r.line}  ${r.name}  — no code uses this export. Delete it, or stop exporting it if its own file uses it.`);
  }
  for (const e of entries) {
    const key = `${e.file}:${e.name}`;
    if (!unusedKeys.has(key)) {
      bad = true;
      const now = rows.find((r) => keyOf(r) === key);
      lines.push(`STALE   ${key}  — on the baseline but ${now ? 'now used by code' : 'no longer exported'}. Remove it from cli/scripts/unused-exports-baseline.json.`);
      continue;
    }
    if (!e.reason || !Array.isArray(e.textUsers) || e.textUsers.length === 0) {
      bad = true;
      lines.push(`BASELINE ${key}  — an entry needs a \`reason\` and at least one \`textUsers\` file that reads the name as text.`);
      continue;
    }
    for (const user of e.textUsers) {
      const content = tree.get(user) ?? readOutside(user);
      if (content === undefined || !new RegExp(`\\b${e.name}\\b`).test(content)) {
        bad = true;
        lines.push(`STALE   ${key}  — \`textUsers\` file ${user} no longer mentions ${e.name}; the reason for keeping it is gone.`);
      }
    }
  }
  return { code: bad ? 1 : 0, lines, unused, measured: rows.length, files: tree.size };
}

/** Files outside the scanned directories (shell scripts); injected so the self-test needs no disk. */
let outsideReader = () => undefined;
const readOutside = (rel) => outsideReader(rel);

// ═══════════════════════════════════════════════════════════════════════════
// Self-test: red and green, with in-memory trees
// ═══════════════════════════════════════════════════════════════════════════

export function selfTest(ts) {
  const problems = [];
  const expect = (label, got, want) => { if (got !== want) problems.push(`${label}: expected ${want}, got ${got}`); };

  const wrong = runControlGroup(ts);
  expect('control group', wrong.length, 0);
  problems.push(...wrong);

  // the control tree has known unused exports; a baseline listing exactly them is the green arm
  const rows = measure(ts, CONTROL_TREE);
  const unused = unusedOf(rows);
  const baselineOf = (list) => ({ entries: list.map((r) => ({ file: r.file, name: r.name, reason: 'self-test', textUsers: ['x.sh'] })) });
  outsideReader = (f) => (f === 'x.sh' ? unused.map((r) => r.name).join(' ') : undefined);
  const run = (tree, baseline) => evaluate({ ts, tree, baseline });
  const green = run(CONTROL_TREE, baselineOf(unused));
  expect('green arm (baseline lists exactly the unused)', green.code, 0);

  const withExtra = new Map(CONTROL_TREE).set('cli/src/extra.js', 'export function addedButUnused() {}\n');
  const red1 = run(withExtra, baselineOf(unused));
  expect('red: a new unused export', red1.code, 1);
  expect('red: it is named', red1.lines.some((l) => l.includes('addedButUnused')), true);

  const red2 = run(CONTROL_TREE, baselineOf(unused.filter((r) => r.name !== 'dead')));
  expect('red: an unused export missing from the baseline', red2.code, 1);

  const used = rows.find((r) => r.name === 'used');
  const red3 = run(CONTROL_TREE, baselineOf([...unused, used]));
  expect('red: a baseline entry that is now used', red3.code, 1);
  const red3b = run(CONTROL_TREE, baselineOf([...unused, { file: 'cli/src/a.js', name: 'goneName' }]));
  expect('red: a baseline entry that no longer exists', red3b.code, 1);

  outsideReader = () => undefined;
  expect('red: textUsers file gone', run(CONTROL_TREE, baselineOf(unused)).code, 1);
  outsideReader = (f) => (f === 'x.sh' ? unused.map((r) => r.name).join(' ') : undefined);
  const noReason = baselineOf(unused);
  delete noReason.entries[0].reason;
  expect('red: entry without a reason', run(CONTROL_TREE, noReason).code, 1);

  expect('exit 2: scan root empty', run(new Map(), baselineOf([])).code, 2);
  expect('exit 2: files but zero exports', run(new Map([['cli/src/none.js', 'const x = 1;\n']]), baselineOf([])).code, 2);
  const allDead = new Map([['cli/src/x.js', 'export function a() {}\nexport function b() {}\n']]);
  expect('exit 2: implausible share of unused', run(allDead, baselineOf([])).code, 2);
  outsideReader = () => undefined;

  return problems;
}

// ═══════════════════════════════════════════════════════════════════════════
// Main
// ═══════════════════════════════════════════════════════════════════════════

async function main() {
  const args = process.argv.slice(2);
  const flag = (name) => { const i = args.indexOf(name); return i === -1 ? undefined : args[i + 1]; };
  const json = args.includes('--json');
  const started = Date.now();

  const ts = await loadTypescript();
  if (!ts) {
    console.error('check-unused-exports: could not load `typescript` (a devDependency of cli/). Run `npm ci` in cli/. Exit 2 = could not measure, not a pass.');
    process.exit(2);
  }

  if (args.includes('--self-test')) {
    const problems = selfTest(ts);
    if (problems.length) {
      console.error(`check-unused-exports --self-test: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join('\n')}`);
      process.exit(1);
    }
    console.log(`check-unused-exports --self-test: every arm behaved (control group, green, 7 red, 3 exit-2) in ${Date.now() - started} ms`);
    return;
  }

  const root = resolve(flag('--root') ?? REAL_ROOT);
  const baselinePath = resolve(flag('--baseline') ?? join(HERE, 'unused-exports-baseline.json'));
  let baseline;
  try {
    baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
  } catch (e) {
    console.error(`check-unused-exports: could not read the baseline ${toPosix(baselinePath)}: ${e.message}. Exit 2 = could not measure.`);
    process.exit(2);
  }
  const tree = readTree(root);
  outsideReader = (rel) => { try { return readFileSync(join(root, rel), 'utf8'); } catch { return undefined; } };
  const result = evaluate({ ts, tree, baseline });
  const ms = Date.now() - started;

  if (json) {
    console.log(JSON.stringify({ code: result.code, files: result.files, exports: result.measured, unused: result.unused.length, lines: result.lines, ms }, null, 2));
  } else {
    console.log(`check-unused-exports: scanned ${result.files} files, ${result.measured} exports in ${MEASURED_DIR}, ${result.unused.length} unused, ${(baseline.entries ?? []).length} on the baseline, ${ms} ms`);
    for (const line of result.lines) console.log(line);
    if (result.code === 0) console.log('check-unused-exports: OK — no unused export outside the baseline.');
  }
  process.exit(result.code);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`check-unused-exports: crashed: ${e.stack}`);
    process.exit(2);
  });
}
