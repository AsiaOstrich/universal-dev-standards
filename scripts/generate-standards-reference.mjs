#!/usr/bin/env node
/**
 * Keep docs/STANDARDS-REFERENCE.md (and its two translations) listing every core standard.
 *
 * The detailed entries in those documents are written by hand and stay that way. Every core
 * standard that has no hand-written entry is listed in one generated block, from the standard's
 * own title and `**Industry Standards**:` line, and the "Core Standards" count is set to the
 * number of files in core/. check-standards-reference-sync.sh (run by CI) fails when either is off.
 *
 *   node scripts/generate-standards-reference.mjs          # write
 *   node scripts/generate-standards-reference.mjs --check  # exit 1 if a document is out of date
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const START = '<!-- GENERATED:OTHER-STANDARDS:START (node scripts/generate-standards-reference.mjs) -->';
const END = '<!-- GENERATED:OTHER-STANDARDS:END -->';
/** The hand-written section the generated block goes in front of. */
const AFTER = /^## (Standards Organizations Index|標準組織索引|标准组织索引)/m;

const DOCUMENTS = [
  {
    path: 'docs/STANDARDS-REFERENCE.md', core: 'core', heading: '### Other standards (generated) / 其他標準（自動產生）',
    note: 'Title and industry standards as each standard states them. The other counts in the overview cover the detailed entries above.',
    missing: 'Not stated in the standard'
  },
  {
    path: 'locales/zh-TW/docs/STANDARDS-REFERENCE.md', core: 'locales/zh-TW/core', heading: '### 其他標準（自動產生）',
    note: '標題與業界標準照各標準自己的寫法。總覽裡的其他數字只算上面的詳細條目。',
    missing: '標準未載明'
  },
  {
    path: 'locales/zh-CN/docs/STANDARDS-REFERENCE.md', core: 'locales/zh-CN/core', heading: '### 其他标准（自动产生）',
    note: '标题与业界标准照各标准自己的写法。总览里的其他数字只算上面的详细条目。',
    missing: '标准未载明'
  }
];

const coreFiles = readdirSync(join(ROOT, 'core')).filter((f) => f.endsWith('.md')).sort();

function describe(name, coreDir, missing) {
  const translated = join(ROOT, coreDir, name);
  const source = readFileSync(join(ROOT, 'core', name), 'utf8');
  const local = existsSync(translated) ? readFileSync(translated, 'utf8') : source;
  const title = local.match(/^# (.+?)\r?$/m)?.[1].trim() ?? name;
  const industry = source.match(/^\*\*Industry Standards\*\*:[ \t]*(.+?)\r?$/m)?.[1].trim() ?? missing;
  return { title, industry };
}

function render(text, doc) {
  const withoutBlock = text.includes(START)
    ? text.slice(0, text.indexOf(START)) + text.slice(text.indexOf(END) + END.length).replace(/^\n+/, '')
    : text;
  const byHand = new Set([...withoutBlock.matchAll(/^\*\*(?:File|檔案|文件)\*\*[:：] *`core\/([^`]+)`/gm)].map((m) => m[1]));
  const numbered = [...withoutBlock.matchAll(/^#### (\d+)\./gm)].map((m) => Number(m[1]));
  let number = Math.max(0, ...numbered);

  const entries = coreFiles.filter((name) => !byHand.has(name)).map((name) => {
    const { title, industry } = describe(name, doc.core, doc.missing);
    return `#### ${++number}. ${title}\n\`core/${name}\` · ${industry}\n`;
  });
  const block = `${START}\n${doc.heading}\n\n${doc.note}\n\n${entries.join('\n')}\n${END}\n\n`;

  const at = withoutBlock.search(AFTER);
  if (at === -1) throw new Error(`${doc.path}: no section to put the generated block in front of`);
  const counted = (withoutBlock.slice(0, at) + block + withoutBlock.slice(at))
    .replace(/^(\| *(?:Core Standards|核心標準|核心标准)[^|]*\| *)\d+( *\|)/m, `$1${coreFiles.length}$2`);
  return counted;
}

const checkOnly = process.argv.includes('--check');
let stale = 0;
for (const doc of DOCUMENTS) {
  const path = join(ROOT, doc.path);
  const current = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const wanted = render(current, doc);
  if (wanted === current) continue;
  stale += 1;
  if (checkOnly) console.error(`out of date: ${doc.path} (run: node scripts/generate-standards-reference.mjs)`);
  else {
    writeFileSync(path, wanted);
    console.log(`written: ${doc.path}`);
  }
}
if (checkOnly && stale > 0) process.exit(1);
if (stale === 0) console.log(`standards reference is current (${coreFiles.length} core standards)`);
