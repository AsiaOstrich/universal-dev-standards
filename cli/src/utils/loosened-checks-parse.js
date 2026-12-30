/**
 * Read a test file or a test configuration before and after a change, and say what became looser.
 *
 * Pure: text in, findings out. No git, no network, no file system. The caller (loosened-checks.js) finds the files.
 *
 * It names WHAT changed. It never says whether a change is justified: a stricter expected value is listed like a looser one,
 * because telling the two apart needs the specification, and that is the approver's job.
 *
 * `engine` is the lexer UDS already ships in templates/gates/check-anti-fake-tests.mjs (comments and strings blanked, same length).
 */

const JS_ASSERT = /(?<![.\w$])(?:expect|assert|expectTypeOf|assertType)\b|(?<![.\w$])t\.(?:is|not|like|equal|equals|deepEqual|notEqual|notDeepEqual|strictEqual|deepStrictEqual|same|ok|notOk|true|false|truthy|falsy|throws|throwsAsync|rejects|snapshot|regex|match)\b(?=\s*\()|\.should\b/g;
const PY_ASSERT = /(?<![.\w])assert\b|(?<![.\w])self\.(?:assert\w*|fail)\b(?=\s*\()|(?<![.\w])pytest\.(?:raises|warns)\b(?=\s*\()|(?<=\.)assert_\w+(?=\s*\()/g;
const LITERAL = /^(?:[-+]?\d|['"`[{]|true\b|false\b|null\b|undefined\b|True\b|False\b|None\b)/;

/** One spelling for the same code: a reformatted file must not read as a changed one. */
export function canon(code, blanked) {
  let out = '';
  for (let i = 0; i < code.length;) {
    const ch = code[i];
    if (ch === '\'' || ch === '"' || ch === '`') {
      // `blanked` has spaces where the inside of the string is, so its next quote is the closing one.
      let j = blanked.indexOf(ch, i + 1);
      if (blanked[i] !== ch || j === -1) j = i;
      const inside = code.slice(i + 1, j);
      const quote = ch === '\'' && !inside.includes('"') && !inside.includes('\\') ? '"' : ch;
      out += j === i ? ch : quote + inside + quote;
      i = j + 1;
      continue;
    }
    if (/\s/.test(ch)) {
      while (i < code.length && /\s/.test(code[i])) i++;
      if (/[\w$]$/.test(out) && /[\w$]/.test(code[i] || '')) out += ' ';
      continue;
    }
    if (/[)\]}]/.test(ch) && out.endsWith(',')) out = out.slice(0, -1);
    out += ch;
    i++;
  }
  return out;
}

const skipSpace = (s, i) => { while (/\s/.test(s[i] || '')) i++; return i; };

/** The end of `foo(...).bar(...)[0]` starting just after its first word. */
function chainEnd(ns, from, engine) {
  let end = from;
  let calls = 0;
  for (;;) {
    let i = skipSpace(ns, end);
    if (ns[i] === '(' || ns[i] === '[') {
      const c = engine.matchClose(ns, i);
      if (c === -1) return { end, calls, broken: true };
      if (ns[i] === '(') calls++;
      end = c + 1;
      continue;
    }
    const generic = calls === 0 ? /^<[^()`;]*>\s*(?=\()/.exec(ns.slice(i, i + 200)) : null; // expect<number>(x)
    if (generic) { end = i + generic[0].length; continue; }
    if (ns.startsWith('?.', i)) i++;
    const m = ns[i] === '.' ? /^\.\s*[\w$]+/.exec(ns.slice(i, i + 200)) : null;
    if (!m) return { end, calls };
    end = i + m[0].length;
  }
}

/** Split `(a, b, c)`'s inside at the commas that belong to it. */
export function topLevelArgs(ns, open, close, engine) {
  const cuts = [];
  let from = open + 1;
  for (let i = open + 1; i < close; i++) {
    if ('([{'.includes(ns[i])) {
      const c = engine.matchClose(ns, i);
      if (c === -1 || c > close) break;
      i = c;
    } else if (ns[i] === ',') { cuts.push([from, i]); from = i + 1; }
  }
  cuts.push([from, close]);
  return cuts;
}

function parseJs(text, engine) {
  const { noComments: nc, noStrings: ns } = engine.maskSource(text, 'js');
  const nodes = [];
  const bodySkips = [];
  let unparsed = 0;
  const re = /(?<![.\w$])([xf]?)(describe|context|suite|it|test|specify)((?:\s*\.\s*\w+)*)\s*(?:<[^()`;]*>\s*)?(?=[(`])/g; // `<...>`: TypeScript's it.each<Row>(...)
  let m;
  while ((m = re.exec(ns)) !== null) {
    const mods = m[3].split('.').map((s) => s.trim()).filter(Boolean);
    let pos = m.index + m[0].length;
    let table = '';
    let conditional = '';
    const twoCalls = mods.some((x) => ['each', 'for', 'skipIf', 'runIf'].includes(x));
    if (twoCalls) {
      const c = ns[pos] === '`' ? ns.indexOf('`', pos + 1) : engine.matchClose(ns, pos);
      if (c === -1) { unparsed++; continue; }
      const first = canon(nc.slice(pos, c + 1), ns.slice(pos, c + 1));
      if (mods.includes('skipIf') || mods.includes('runIf')) conditional = first; else table = first;
      pos = skipSpace(ns, c + 1);
    }
    if (ns[pos] !== '(') continue;
    const close = engine.matchClose(ns, pos);
    if (close === -1) { unparsed++; continue; }
    const args = topLevelArgs(ns, pos, close, engine);
    const firstArg = nc.slice(...args[0]).trim();
    if (!/^['"`]/.test(firstArg) && (mods.includes('skip') || mods.includes('fixme'))) { bodySkips.push(m.index); continue; } // test.skip(cond) inside a body
    if (args.length === 1 && !/^['"`]/.test(firstArg)) continue; // a function that happens to be called test()
    const options = args[1] && nc.slice(...args[1]).trim().startsWith('{') ? ns.slice(...args[1]) : '';
    const group = ['describe', 'context', 'suite'].includes(m[2]) || mods.includes('describe');
    const flags = {};
    if (m[1] === 'x' || mods.some((x) => ['skip', 'todo', 'fixme'].includes(x)) || /\b(?:skip|todo)\s*:\s*(?!false\b)/.test(options)) flags.skip = true;
    if (!group && args.length === 1) flags.skip = true;
    if (conditional) flags.conditional = true;
    if (mods.some((x) => ['fails', 'failing', 'fail'].includes(x)) || /\bfails?\s*:\s*true\b/.test(options)) flags.fails = true;
    if (m[1] === 'f' || mods.includes('only') || /\bonly\s*:\s*(?!false\b)/.test(options)) flags.only = true;
    nodes.push({ group, name: canon(firstArg, ns.slice(...args[0]).trim()).replace(/^(["'`])([\s\S]*)\1$/, '$2'), start: m.index, end: close, bodyStart: args.length > 1 ? args[1][0] : close, flags, table });
  }
  for (const hit of ns.matchAll(/(?<![.\w$])(?:this|t|ctx|context)\.(?:skip|todo)\s*\(/g)) bodySkips.push(hit.index);
  const asserts = [];
  JS_ASSERT.lastIndex = 0;
  while ((m = JS_ASSERT.exec(ns)) !== null) {
    let start = m.index;
    const { end, calls, broken } = chainEnd(ns, m.index + m[0].length, engine);
    if (broken) unparsed++;
    if (calls === 0) continue;
    if (m[0] === '.should') start = ns.lastIndexOf('\n', m.index) + 1;
    const open = ns.indexOf('(', m.index);
    const shut = engine.matchClose(ns, open);
    const isExpect = m[0].startsWith('expect');
    const args = topLevelArgs(ns, open, shut, engine);
    const rest = isExpect ? shut + 1 : args[0][1];
    asserts.push({
      start, text: canon(nc.slice(start, end), ns.slice(start, end)).trim(),
      subject: m[0] === '.should' ? canon(nc.slice(start, m.index), ns.slice(start, m.index)) : canon(nc.slice(...args[0]), ns.slice(...args[0])),
      names: identifiers(ns.slice(rest, end))
    });
    JS_ASSERT.lastIndex = end;
  }
  return finish({ nc, ns, nodes, asserts, bodySkips, unparsed, declare: (name) => new RegExp(`(?<![.\\w$])(?:const|let|var)\\s+${name}\\s*(?::[^=\\n]+)?=(?!=)\\s*`.replace(/\$/g, '\\$'), 'g'), engine });
}

const identifiers = (s) => [...new Set([...s.matchAll(/(?<![.\w$])[A-Za-z_][\w]*\b(?!\s*\()/g)].map((x) => x[0]))];

/** End of a Python logical line: brackets and a trailing backslash continue it. */
function logicalEnd(ns, from, engine) {
  let i = from;
  while (i < ns.length) {
    if ('([{'.includes(ns[i])) {
      const c = engine.matchClose(ns, i);
      if (c === -1) return -1;
      i = c + 1;
    } else if (ns[i] === '\\' && ns[i + 1] === '\n') i += 2;
    else if (ns[i] === '\n' || ns[i] === ';') return i;
    else i++;
  }
  return i;
}

function parsePython(text, engine) {
  const { noComments: nc, noStrings: ns } = engine.maskSource(text, 'python');
  const lines = ns.split('\n');
  const at = [0];
  for (const l of lines) at.push(at[at.length - 1] + l.length + 1);
  const lineOf = engine.lineIndex(ns);
  const nodes = [];
  let unparsed = 0;
  let marks = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (/^\s*@/.test(line)) {
      const end = logicalEnd(ns, at[i], engine);
      if (end === -1) { unparsed++; continue; }
      marks.push(canon(nc.slice(at[i], end), ns.slice(at[i], end)));
      i = lineOf(end) - 1;
      continue;
    }
    const m = /^(\s*)(?:(?:async\s+)?def\s+(test\w*)|class\s+(\w+))/.exec(line);
    if (m) {
      const end = logicalEnd(ns, at[i], engine);
      if (end === -1) { unparsed++; marks = []; continue; }
      const last = lineOf(end) - 1;
      const block = engine.indentBlock(lines, last, engine.indentOf(line));
      const all = marks.join(' ');
      const flags = {};
      if (/\b(?:mark\.skip|unittest\.skip|@skip)\b(?!If|Unless|if)/.test(all)) flags.skip = true;
      if (/\bskip(?:if|If|Unless)\b/.test(all)) flags.conditional = true;
      if (/\b(?:xfail|expectedFailure)\b/.test(all)) flags.fails = true;
      nodes.push({ group: !m[2], name: m[2] || m[3], start: at[i], end: at[Math.max(block.last, last) + 1] - 1, bodyStart: at[last], flags, table: marks.filter((x) => x.includes('parametrize')).join(' ') });
    }
    marks = [];
  }
  const bodySkips = [...ns.matchAll(/(?<![.\w])(?:pytest\.(?:skip|xfail)|self\.skipTest)\s*\(/g)].map((x) => x.index);
  const module = /^pytestmark\s*=.*\b(?:skip|xfail)/m.exec(ns);
  if (module) bodySkips.push(module.index);
  const asserts = [];
  let m;
  PY_ASSERT.lastIndex = 0;
  while ((m = PY_ASSERT.exec(ns)) !== null) {
    const statement = m[0] === 'assert';
    const start = m[0].startsWith('assert_') ? ns.lastIndexOf('\n', m.index) + 1 : m.index;
    const end = statement ? logicalEnd(ns, m.index, engine) : chainEnd(ns, m.index + m[0].length, engine).end;
    if (end === -1) { unparsed++; continue; }
    const text1 = canon(nc.slice(start, end), ns.slice(start, end)).trim();
    let subject = text1;
    let rest = start;
    if (statement) {
      const op = /==|!=|<=|>=|<|>|\bnot in\b|\bin\b|\bis\b/.exec(ns.slice(start, end));
      if (op) { rest = start + op.index; subject = canon(nc.slice(start + 6, rest), ns.slice(start + 6, rest)); }
    } else {
      const open = ns.indexOf('(', m.index);
      const args = topLevelArgs(ns, open, engine.matchClose(ns, open), engine);
      subject = m[0].startsWith('assert_') ? canon(nc.slice(start, m.index), ns.slice(start, m.index)) : canon(nc.slice(...args[0]), ns.slice(...args[0]));
      rest = args[0][1];
    }
    asserts.push({ start, text: text1, subject, names: identifiers(ns.slice(rest, end)) });
    PY_ASSERT.lastIndex = Math.max(end, m.index + 1);
  }
  return finish({ nc, ns, nodes, asserts, bodySkips, unparsed, declare: (name) => new RegExp(`(?<![.\\w])${name}\\s*(?::[^=\\n]+)?=(?!=)\\s*`, 'g'), engine });
}

/** Hang assertions and skips on the innermost test that holds them, and give every node its place. */
function finish({ nc, ns, nodes, asserts, bodySkips, unparsed, declare, engine }) {
  const rest = { group: false, outside: true, name: '', start: 0, end: ns.length, bodyStart: 0, flags: {}, table: '', parents: [], asserts: [] };
  for (const n of nodes) {
    n.asserts = [];
    n.parents = nodes.filter((p) => p !== n && p.start < n.start && p.end >= n.end);
  }
  const holder = (idx, wanted) => nodes.filter((n) => wanted(n) && n.start <= idx && idx <= n.end).pop() || rest;
  for (const a of asserts) holder(a.start, (n) => !n.group).asserts.push(a);
  for (const idx of bodySkips) holder(idx, () => true).flags.skip = true;
  const seen = new Map();
  for (const n of [...nodes, rest]) {
    const place = [...n.parents.map((p) => p.name), n.name].join(' > ');
    const count = (seen.get(`${n.group}${place}`) || 0) + 1;
    seen.set(`${n.group}${place}`, count);
    n.place = place;
    n.key = `${n.group ? 'g' : n.outside ? 'o' : 't'}|${place}|${count}`;
    n.body = n.outside ? '' : canon(nc.slice(n.bodyStart, n.end), ns.slice(n.bodyStart, n.end));
  }
  /** The literal a name stands for, looked up in the test first and then outside every test. */
  const literalOf = (name, node) => {
    const hits = [...ns.matchAll(declare(name))].map((x) => x.index + x[0].length);
    const own = hits.find((i) => !node.outside && i >= node.start && i <= node.end);
    const shared = hits.find((i) => holder(i, (n) => !n.group) === rest);
    const from = own ?? shared;
    if (from === undefined || !LITERAL.test(nc.slice(from, from + 12))) return null;
    let i = from;
    while (i < ns.length && !';\n,'.includes(ns[i])) {
      const c = '([{'.includes(ns[i]) ? engine.matchClose(ns, i) : -1;
      i = c === -1 ? i + 1 : c + 1;
    }
    return canon(nc.slice(from, i), ns.slice(from, i)).trim();
  };
  return { nodes: nodes, rest, unparsed, literalOf };
}

export const parseTests = (text, family, engine) => (family === 'python' ? parsePython : parseJs)(text, engine);

const EMPTY = { nodes: [], rest: { outside: true, asserts: [], flags: {}, parents: [], key: 'o||1', place: '', name: '' }, unparsed: 0, literalOf: () => null };

/** What is in `a` and not in `b`, counting repeats. */
export function minus(a, b, id = (x) => x) {
  const left = new Map();
  for (const x of b) left.set(id(x), (left.get(id(x)) || 0) + 1);
  return a.filter((x) => {
    const n = left.get(id(x)) || 0;
    if (n > 0) left.set(id(x), n - 1);
    return n === 0;
  });
}

function compareAsserts(before, after, file, push) {
  const label = before.outside ? '' : before.place;
  let removed = minus(before.asserts, after.asserts, (a) => a.text);
  let added = minus(after.asserts, before.asserts, (a) => a.text);
  const pair = (same) => {
    for (const r of [...removed]) {
      const a = added.find((x) => same(r, x));
      if (!a) continue;
      push({ kind: 'expectation-changed', file, test: label, before: r.text, after: a.text });
      removed = removed.filter((x) => x !== r);
      added = added.filter((x) => x !== a);
    }
  };
  pair((r, a) => r.subject === a.subject);
  if (!before.outside) pair(() => true);
  for (const r of removed) push({ kind: 'assertion-deleted', file, test: label, before: r.text, after: '' });
}

/**
 * Compare the test files of one change.
 * @param {{file:string, oldFile:string, family:string, oldText:string|null, newText:string|null}[]} pairs
 *   `newText` null = the file is gone (or is no longer named like a test); `oldText` null = the file is new.
 * @returns {{ items: object[], unparsed: string[] }}
 */
export function compareTests(pairs, engine) {
  const items = [];
  const push = (x) => items.push(x);
  const unparsed = [];
  const parsed = pairs.map((p) => {
    const was = p.oldText === null ? EMPTY : parseTests(p.oldText, p.family, engine);
    const now = p.newText === null ? EMPTY : parseTests(p.newText, p.family, engine);
    if (was.unparsed + now.unparsed > 0) unparsed.push(p.file);
    return { ...p, was, now, matches: [] };
  });

  const lost = [];
  const fresh = [];
  for (const p of parsed) {
    const byKey = new Map(p.now.nodes.map((n) => [n.key, n]));
    for (const n of p.was.nodes) {
      const hit = byKey.get(n.key);
      if (hit) { p.matches.push([n, hit]); byKey.delete(n.key); } else if (!n.group) lost.push({ p, n });
    }
    for (const n of byKey.values()) if (!n.group) fresh.push({ p, n });
  }
  // A test that moved or was renamed is not a deleted test. Same body = same test; same name with the same assertions too.
  const texts = (n) => n.asserts.map((a) => a.text).sort().join('\n');
  const moved = (same) => {
    for (const l of [...lost]) {
      const i = fresh.findIndex((f) => same(l.n, f.n));
      if (i === -1) continue;
      l.p.matches.push([l.n, fresh[i].n, fresh[i].p]);
      fresh.splice(i, 1);
      lost.splice(lost.indexOf(l), 1);
    }
  };
  moved((a, b) => a.body === b.body && a.name === b.name);
  moved((a, b) => a.name === b.name && a.asserts.length > 0 && texts(a) === texts(b));
  moved((a, b) => a.body === b.body && a.asserts.length > 0);

  for (const p of parsed) {
    const file = p.file;
    const gone = lost.filter((l) => l.p === p);
    const tests = p.was.nodes.filter((n) => !n.group).length;
    if (p.newText === null && p.oldText !== null && (tests === 0 || gone.length === tests)) {
      if (tests > 0 || p.was.rest.asserts.length > 0) push({ kind: 'test-file-deleted', file, test: '', before: `${tests} test(s)`, after: '' });
    } else {
      for (const { n } of gone) push({ kind: 'test-deleted', file, test: n.place, before: n.asserts.map((a) => a.text).join('; ') || n.name, after: '' });
    }

    const reported = new Set();
    for (const [was, now, target] of p.matches) {
      const place = target ? target.file : file;
      for (const flag of ['skip', 'conditional', 'fails']) {
        const has = (n) => [n, ...n.parents].find((x) => x.flags[flag]);
        const carrier = has(now);
        if (!carrier || has(was) || reported.has(carrier)) continue;
        reported.add(carrier);
        push({ kind: 'test-skipped', file: place, test: carrier.place, before: 'runs', after: { skip: 'skipped', conditional: 'runs only under a condition', fails: 'expected to fail' }[flag] });
      }
      if (was.group) continue;
      compareAsserts(was, now, place, push);
      if (was.table && now.table !== was.table && !now.table.startsWith(was.table.replace(/[\])},`]+$/, ''))) {
        push({ kind: 'expectation-changed', file: place, test: was.place, before: was.table, after: now.table });
      }
      compareLiterals(p.was, (target || p).now, was, now, place, push);
    }
    if (p.oldText !== null && p.newText !== null) {
      compareAsserts(p.was.rest, p.now.rest, file, push);
      if (p.now.rest.flags.skip && !p.was.rest.flags.skip) push({ kind: 'test-skipped', file, test: '', before: 'runs', after: 'skipped' });
    }
    const focus = (x) => x.nodes.filter((n) => n.flags.only);
    for (const n of minus(focus(p.now), focus(p.was), (x) => x.key)) push({ kind: 'test-only', file, test: n.place, before: 'every test runs', after: 'only this one runs' });
  }
  return { items, unparsed };
}

/** `expect(x).toBe(want)` did not change, but `const want = 3` became 4. */
function compareLiterals(wasFile, nowFile, was, now, file, push) {
  const same = new Set(now.asserts.map((a) => a.text));
  const names = new Set(was.asserts.filter((a) => same.has(a.text)).flatMap((a) => a.names));
  for (const name of names) {
    const before = wasFile.literalOf(name, was);
    const after = nowFile.literalOf(name, now);
    if (before !== null && after !== before) push({ kind: 'expectation-changed', file, test: was.place, before: `${name}=${before}`, after: after === null ? `${name}=(not a literal any more)` : `${name}=${after}` });
  }
}

/** Jest/Vitest `.snap` files entry by entry; any other snapshot as one piece. New entries are new assertions: not listed. */
export function compareSnapshot(file, oldText, newText) {
  const entries = (s) => new Map([...(s || '').matchAll(/^exports\[`((?:\\.|[^`\\])*)`\] = `((?:\\.|[^`\\])*)`;$/gm)].map((m) => [m[1], m[2].trim()]));
  const was = entries(oldText);
  if (was.size === 0) return oldText === newText ? [] : [{ kind: 'snapshot-changed', file, test: '', before: oldText, after: newText ?? '' }];
  const now = entries(newText);
  return [...was].filter(([k, v]) => now.get(k) !== v).map(([k, v]) => ({ kind: 'snapshot-changed', file, test: k, before: v, after: now.get(k) ?? '' }));
}

const THRESHOLD = /(["']?)(branches|functions|lines|statements|fail_under|fail-under|cov-fail-under|minimum_coverage)\1\s*[:=]\s*(-?\d+(?:\.\d+)?)/g;
const HASH_COMMENTS = /\.(?:toml|ini|cfg|ya?ml)$|(?:^|\/)(?:\.coveragerc|Makefile|\.husky\/[^/]+)$/;

function configLines(file, text, engine) {
  if (text === null) return [];
  const plain = HASH_COMMENTS.test(file) ? text.replace(/(^|\s)#.*$/gm, '$1') : /\.(?:[cm]?[jt]s)$/.test(file) ? engine.maskSource(text, 'js').noComments : text;
  return plain.split('\n').map((l) => l.trim().replace(/,$/, '')).filter(Boolean);
}

/** A test configuration: thresholds number by number, everything else as the lines that changed. */
export function compareConfig(file, oldText, newText, engine) {
  const items = [];
  const numbers = (lines) => [...lines.join('\n').matchAll(THRESHOLD)].map((m) => [m[2], Number(m[3])]);
  const was = configLines(file, oldText, engine);
  const now = configLines(file, newText, engine);
  const left = numbers(now);
  for (const [name, value] of numbers(was)) {
    const i = left.findIndex(([n]) => n === name);
    const next = i === -1 ? null : left.splice(i, 1)[0][1];
    if (next === null || next < value) items.push({ kind: 'threshold-lowered', file, test: '', before: `${name}: ${value}`, after: next === null ? '' : `${name}: ${next}` });
  }
  // The numbers were judged above, so a line that holds nothing else is not a second finding.
  const others = (lines) => lines.map((l) => l.replace(THRESHOLD, '').replace(/^[\s{},]+$/, '')).filter(Boolean);
  const removed = minus(others(was), others(now));
  const added = minus(others(now), others(was));
  if (removed.length + added.length > 0) items.push({ kind: 'config-changed', file, test: '', before: removed.join('\n'), after: added.join('\n') });
  return items;
}

const RUNS_CHECKS = /\b(?:tests?|pytest|unittest|vitest|jest|mocha|playwright|cypress|tox|nox|coverage|lint|eslint|uds|universal-dev-standards)\b/i;
const SWALLOWS = /continue-on-error\s*:\s*(?!false)|allow_failure\s*:\s*(?!false)|\|\|\s*(?:true|:|exit 0)|--no-verify|passWithNoTests|^-?\s*if\s*:/;

/** CI workflows, git hooks, Makefile: lines that ran a check and are gone, and new lines that let a failure through. */
export function compareCommands(file, oldText, newText, engine) {
  if (oldText === null) return [];
  const was = configLines(file, oldText, engine);
  const now = configLines(file, newText, engine);
  const removed = minus(was, now).filter((l) => RUNS_CHECKS.test(l) && !/^-?\s*uses:/.test(l));
  const added = minus(now, was).filter((l) => SWALLOWS.test(l) || (removed.length > 0 && RUNS_CHECKS.test(l)));
  return removed.length + added.length === 0 ? [] : [{ kind: 'command-changed', file, test: '', before: removed.join('\n'), after: added.join('\n') }];
}

const RUNNER_KEYS = ['jest', 'vitest', 'mocha', 'ava', 'nyc', 'c8', 'tap'];
const UDS_PACKAGE = 'universal-dev-standards';

/** package.json: the scripts that run checks, the runners' configuration, and which UDS does the checking. */
export function comparePackageJson(file, oldText, newText, engine, compareLinters = () => []) {
  if (oldText === null) return [];
  const read = (s) => { try { return JSON.parse(s ?? '{}') || {}; } catch { return null; } };
  const was = read(oldText);
  const now = read(newText);
  if (!was || !now) return null;
  const items = [];
  for (const [name, command] of Object.entries(was.scripts || {})) {
    const next = now.scripts?.[name];
    if (next === command || !(RUNS_CHECKS.test(name) || RUNS_CHECKS.test(command))) continue;
    items.push({ kind: 'command-changed', file, test: name, before: String(command), after: next === undefined ? '' : String(next) });
  }
  const pick = (o) => JSON.stringify(Object.fromEntries(RUNNER_KEYS.filter((k) => o[k] !== undefined).map((k) => [k, o[k]])), null, 2);
  items.push(...compareConfig(file, pick(was), pick(now), engine));
  items.push(...compareLinters(file, was, now, engine));
  const uds = (o) => o.dependencies?.[UDS_PACKAGE] ?? o.devDependencies?.[UDS_PACKAGE];
  if (uds(was) !== undefined && uds(was) !== uds(now)) items.push({ kind: 'command-changed', file, test: '', before: `${UDS_PACKAGE}@${uds(was)}`, after: uds(now) === undefined ? '' : `${UDS_PACKAGE}@${uds(now)}` });
  return items;
}

/** Only the sections of a shared file (pyproject.toml, setup.cfg, tox.ini) that configure tests or coverage. */
export function testSections(text) {
  if (text === null) return null;
  return text.split(/^(?=\[)/m).filter((s) => /^\[+(?:tool[.:])?(?:pytest|coverage|testenv|tox)/.test(s)).join('');
}
