/**
 * Read a linter's, a formatter's or the type checker's settings before and after a change, and say what became looser.
 *
 * Pure: text in, findings out. "Looser" is said only where the direction can be told: a rule turned down, a longer
 * ignore list, a strict type option switched off. Any other change is `settings-changed`: something changed, and a
 * person has to say which way. A stricter setting, a first settings file and a reformatted one are not findings.
 *
 * `engine` is the lexer in templates/gates/check-anti-fake-tests.mjs, as in loosened-checks-parse.js.
 */
import { load as loadYaml } from 'js-yaml';
import { canon, minus, topLevelArgs } from './loosened-checks-parse.js';

const FILES = [
  ['ignore', /^\.(?:eslint|prettier|stylelint|markdownlint)ignore$/i],
  ['eslint', /^(?:\.eslintrc(?:\.[^/]*)?|eslint\.config\.[^/]*)$/i],
  ['stylelint', /^(?:\.stylelintrc(?:\.[^/]*)?|stylelint\.config\.[^/]*)$/i],
  ['markdownlint', /^\.markdownlint(?:rc|-cli2)?(?:\.[^/]*)?$/i],
  ['prettier', /^(?:\.prettierrc(?:\.[^/]*)?|prettier\.config\.[^/]*)$/i],
  ['types', /^(?:ts|js)config[^/]*\.json$/i]
];
const baseName = (path) => path.split('/').pop();

/** Which tool a file sets up, or null. Upper and lower case are the same file on Windows and macOS. */
export const settingsToolOf = (path) => FILES.find(([, re]) => re.test(baseName(path)))?.[0] ?? null;

const STRICT = /^(?:strict\w*|noImplicit\w+|noUnused\w+|noUnchecked\w+|noFallthroughCasesInSwitch|noPropertyAccessFromIndexSignature|useUnknownInCatchVariables|alwaysStrict|exactOptionalPropertyTypes|checkJs|noEmitOnError)$/;
const LENIENT = /^(?:skipLibCheck|skipDefaultLibCheck|allowUnreachableCode|allowUnusedLabels|noCheck|noStrictGenericChecks|suppress\w+Errors)$/; // true = looser
/** These say where the output goes and what it looks like; they check nothing. */
const OUTPUT = /^(?:outDir|outFile|declarationDir|declarationMap|sourceMap|inlineSourceMap|inlineSources|sourceRoot|mapRoot|removeComments|newLine|tsBuildInfoFile|incremental|emitBOM|importHelpers)$/;
const IGNORES = /ignore(?:s|d|Patterns|Files)?$/i;
const LEVELS = ['off', 'warn', 'error'];

/** 0 off, 1 warn, 2 error, null when the text does not say. `first` and `rest` are canonical code. */
function levelOf(tool, first, rest) {
  if (tool === 'eslint') return { '"off"': 0, 0: 0, '"warn"': 1, 1: 1, '"error"': 2, 2: 2 }[first] ?? null;
  if (/^[A-Za-z_$]/.test(first) && !/^(?:true|false|null)$/.test(first)) return null; // a name or an expression
  if (first === 'null' || first === 'false') return 0;
  return first === '"warning"' || /["']?severity["']?:"warning"/.test(rest) ? 1 : 2;
}

const optionsOf = (tool, first, rest) => (tool === 'eslint' || /^(?:true|false|null|"error"|"warning")$/.test(first) ? rest : `${first}${rest}`);

/** What one state of a settings file says: `{ rules, ignores, options, rest }`; `rest` is all that has no direction. */
function readData(tool, data) {
  const found = { rules: [], ignores: [], options: new Map(), rest: '' };
  const rule = (name, value) => {
    const list = tool !== 'markdownlint' && Array.isArray(value) ? value : [value];
    const first = JSON.stringify(list[0] ?? null);
    const rest = list.length > 1 ? JSON.stringify(list.slice(1)) : '';
    const level = levelOf(tool, first, rest);
    if (level !== null) found.rules.push({ name, level, options: optionsOf(tool, first, rest) });
    return level !== null;
  };
  const isRules = (key, path) => (tool === 'markdownlint' ? key === 'config' : key === 'rules') && !path.includes('rules');
  const walk = (value, path) => {
    if (Array.isArray(value)) return value.map((v) => walk(v, path)).filter((v) => v !== undefined);
    if (!value || typeof value !== 'object') return value;
    const left = {};
    for (const key of Object.keys(value).sort()) {
      const v = value[key];
      if (key === '$schema') continue;
      if (['eslint', 'stylelint', 'markdownlint'].includes(tool) && isRules(key, path) && v && typeof v === 'object' && !Array.isArray(v)) {
        const odd = Object.entries(v).filter(([name, x]) => (name === 'extends' || name === '$schema') || !rule(name, x));
        if (odd.length > 0) left[key] = Object.fromEntries(odd);
        continue;
      }
      if (tool === 'types' ? key === 'exclude' && path.length === 0 : IGNORES.test(key)) {
        if (typeof v === 'string' || Array.isArray(v)) { found.ignores.push(...[v].flat().map((x) => (typeof x === 'string' ? x : JSON.stringify(x)))); continue; }
      }
      if (tool === 'types' && path.at(-1) === 'compilerOptions') {
        if (OUTPUT.test(key)) continue;
        if ((STRICT.test(key) || LENIENT.test(key)) && typeof v === 'boolean') { found.options.set(key, v); continue; }
      }
      const inner = walk(v, [...path, key]);
      if (inner !== undefined) left[key] = inner;
    }
    return Object.keys(left).length > 0 || Object.keys(value).length === 0 ? left : undefined;
  };
  // A markdownlint file is its rules, except the -cli2 one, which has them under "config".
  const rest = walk(data, []);
  found.rest = rest === undefined ? '' : JSON.stringify(rest, null, 2);
  return found;
}

/** The same, from JavaScript or TypeScript text: `rules: {...}` blocks and ignore lists are taken out, the rest is left. */
function readCode(tool, text, engine) {
  const { noComments: nc, noStrings: ns } = engine.maskSource(text, 'js');
  const found = { rules: [], ignores: [], options: new Map(), rest: '' };
  const gone = [];
  const taken = (i) => gone.some(([a, b]) => i >= a && i < b);
  const blocks = (re, open, visit) => {
    for (const m of nc.matchAll(re)) {
      const from = m.index + m[0].length - 1;
      if (ns[from] !== open || taken(from)) continue; // inside a string, or inside a block already read
      const to = engine.matchClose(ns, from);
      if (to !== -1) visit(from, to);
    }
  };
  const code = (a, b) => canon(nc.slice(a, b), ns.slice(a, b)).trim();
  const drop = (a, b) => gone.push([a, ns[b] === ',' ? b + 1 : b]);
  if (tool !== 'prettier') {
    blocks(tool === 'markdownlint' ? /config["']?\s*[:=]\s*\{/gi : /rules["']?\s*[:=]\s*\{/gi, '{', (from, to) => {
      for (const [a, b] of topLevelArgs(ns, from, to, engine)) {
        const colon = ns.slice(a, b).indexOf(':');
        const name = colon === -1 ? '' : code(a, a + colon).replace(/^(["'`])(.*)\1$/, '$2');
        if (!name || name.startsWith('[')) continue;
        let start = a + colon + 1;
        while (/\s/.test(ns[start] ?? '')) start++;
        let first = code(start, b);
        let rest = '';
        if (ns[start] === '[' && tool !== 'markdownlint') {
          const args = topLevelArgs(ns, start, engine.matchClose(ns, start), engine);
          first = code(...args[0]);
          rest = args.slice(1).map((x) => code(...x)).filter(Boolean).join(',');
        }
        const level = levelOf(tool, first, rest);
        if (level === null) continue;
        found.rules.push({ name, level, options: optionsOf(tool, first, rest) });
        drop(a, b);
      }
    });
  }
  blocks(/ignore(?:s|d|Patterns|Files)?["']?\s*[:=(]\s*\[/gi, '[', (from, to) => {
    for (const [a, b] of topLevelArgs(ns, from, to, engine)) {
      const entry = code(a, b).replace(/^(["'`])(.*)\1$/, '$2');
      if (!entry) continue;
      found.ignores.push(entry);
      drop(a, b);
    }
  });
  let out = '';
  for (let i = 0; i < nc.length; i++) out += taken(i) && nc[i] !== '\n' ? ' ' : nc[i];
  found.rest = out;
  return found;
}

/** Settings emptied by taking the rules out must not read as a change: `{ rules: {} }` says nothing. */
function sameRest(a, b, engine, isCode) {
  if (!isCode) return a === b;
  const bare = (s) => {
    let now = canon(s, engine.maskSource(s, 'js').noStrings);
    for (let was = ''; was !== now;) {
      was = now;
      now = now.replace(/["']?[\w$]*(?:rules|config|ignore(?:s|d|Patterns|Files)?)["']?:(?:\{\}|\[\])/gi, '').replace(/,{2,}/g, ',').replace(/([[{(]),/g, '$1').replace(/,([\]})])/g, '$1').replace(/([[,])\{\}(?=[\],])/g, '$1');
    }
    return now;
  };
  return bare(a) === bare(b);
}

/** Comments and trailing commas out: .eslintrc.json, tsconfig.json and .markdownlint.jsonc may hold both. */
function parseJson(text, engine) {
  const { noComments: nc, noStrings: ns } = engine.maskSource(text.replace(/^\uFEFF/, ' '), 'js');
  const chars = nc.split('');
  for (const m of ns.matchAll(/,(?=\s*[}\]])/g)) chars[m.index] = ' ';
  return JSON.parse(chars.join(''));
}

function readSettings(tool, file, text, engine) {
  if (/\.[cm]?[jt]s$/i.test(file)) return readCode(tool, text, engine);
  let data;
  try { data = parseJson(text, engine); } catch { data = /\.jsonc?$/i.test(file) ? undefined : loadYaml(text.replace(/^\uFEFF/, '')); }
  if (!data || typeof data !== 'object') throw new Error('not settings');
  return readData(tool, tool === 'markdownlint' && !/-cli2/i.test(baseName(file)) ? { config: data } : data);
}

function readIgnoreFile(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  return { rules: [], ignores: lines, options: new Map(), rest: '' };
}

const linesOf = (s) => s.split('\n').map((l) => l.trim()).filter((l) => /[^\s{}[\](),;]/.test(l));

function compare(file, was, now, engine, isCode) {
  const items = [];
  const add = (kind, before, after, test = '') => items.push({ kind, file, test, before, after });
  const unclear = { before: [], after: [] };

  const text = (r) => (r ? `${LEVELS[r.level]}${r.options ? ` ${r.options}` : ''}` : '');
  const id = (r) => `${r.name}\0${r.level}\0${r.options}`;
  const less = minus(was.rules, now.rules, id);
  const more = minus(now.rules, was.rules, id);
  for (const name of new Set([...less, ...more].map((r) => r.name))) {
    const a = less.filter((r) => r.name === name);
    const b = more.filter((r) => r.name === name);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const [x, y] = [a[i], b[i]];
      // A new "off" can only take away; a rule that is gone falls back to a preset nobody can see from here.
      if (y && (x ? y.level < x.level : y.level === 0)) add('rule-turned-down', text(x), text(y), name);
      else if (x && y ? x.options !== y.options && x.level > 0 : x ? x.level > 0 : y.level === 1) {
        if (x) unclear.before.push(`${name}: ${text(x)}`);
        if (y) unclear.after.push(`${name}: ${text(y)}`);
      }
    }
  }

  const out = minus(was.ignores, now.ignores);
  const into = minus(now.ignores, was.ignores);
  const back = (x) => x.startsWith('!'); // "!path" takes a file back out of the ignored ones
  const before = out.filter(back);
  const after = into.filter((x) => !back(x));
  if (before.length + after.length > 0) add('ignored-more', before.join('\n'), after.join('\n'));
  else if (out.length + into.length === 0 && was.ignores.some(back) && was.ignores.join('\n') !== now.ignores.join('\n')) add('settings-changed', was.ignores.join('\n'), now.ignores.join('\n')); // the last match wins

  for (const key of new Set([...was.options.keys(), ...now.options.keys()])) {
    const [x, y] = [was.options.get(key), now.options.get(key)];
    if (x === y) continue;
    const loose = LENIENT.test(key);
    if (y === loose) add('type-check-off', x === undefined ? '' : `${key}: ${x}`, `${key}: ${y}`);
    else if (y === undefined && x !== loose) unclear.before.push(`${key}: ${x}`);
  }

  if (!sameRest(was.rest, now.rest, engine, isCode)) {
    const [a, b] = [linesOf(was.rest), linesOf(now.rest)];
    unclear.before.push(...minus(a, b));
    unclear.after.push(...minus(b, a));
    if (unclear.before.length + unclear.after.length === 0) { unclear.before.push(...a); unclear.after.push(...b); } // the same lines in another order
  }
  if (unclear.before.length + unclear.after.length > 0) add('settings-changed', unclear.before.join('\n'), unclear.after.join('\n'));
  return items;
}

/**
 * @param {{ file: string, oldFile?: string, before: string, after: string|null }} change `after` null = the file is gone.
 * @returns {object[]} findings of the kinds rule-turned-down, ignored-more, type-check-off and settings-changed
 */
export function compareSettings({ file, oldFile = file, before, after }, engine) {
  const tool = settingsToolOf(oldFile);
  const changed = (a, b) => ({ kind: 'settings-changed', file, test: '', before: a, after: b });
  if (after === null && tool !== 'ignore') return [changed(before, '')];
  const items = baseName(oldFile).toLowerCase() === baseName(file).toLowerCase() ? [] : [changed(baseName(oldFile), baseName(file))]; // the tool finds its settings by name
  if (before === after) return items;
  if (tool === 'ignore') return [...items, ...compare(file, readIgnoreFile(before), readIgnoreFile(after ?? ''), engine, false)];
  const isCode = (f) => /\.[cm]?[jt]s$/i.test(f);
  try {
    if (isCode(oldFile) !== isCode(file)) return [changed(before, after)];
    return [...items, ...compare(file, readSettings(tool, oldFile, before, engine), readSettings(tool, file, after, engine), engine, isCode(file))];
  } catch {
    return [...items, changed(before, after)]; // not readable as settings: say that it changed, never that it is fine
  }
}

/** The same settings inside package.json. A tool set up for the first time is not a finding. */
export function comparePackageSettings(file, was, now, engine) {
  const items = [];
  for (const [key, tool] of [['eslintConfig', 'eslint'], ['stylelint', 'stylelint'], ['prettier', 'prettier']]) {
    if (was[key] === undefined || JSON.stringify(was[key]) === JSON.stringify(now[key])) continue;
    if ([was[key], now[key]].some((v) => !v || typeof v !== 'object')) items.push({ kind: 'settings-changed', file, test: key, before: JSON.stringify(was[key]), after: now[key] === undefined ? '' : JSON.stringify(now[key]) });
    else items.push(...compare(file, readData(tool, was[key]), readData(tool, now[key]), engine, false));
  }
  if (Array.isArray(was.eslintIgnore)) items.push(...compare(file, { ...readIgnoreFile(''), ignores: was.eslintIgnore.map(String) }, { ...readIgnoreFile(''), ignores: [now.eslintIgnore ?? []].flat().map(String) }, engine, false));
  return items;
}
