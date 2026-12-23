/**
 * Agent definitions that pin a concrete model — the Markdown half of check-model-pin-freshness.ts.
 *
 * The YAML walk of that script cannot see `agents/*.md`, and their frontmatter `model:` is the one
 * model line a host actually executes: all five shipped agents once named a model that was later
 * retired, and every call to an installed agent failed.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import yaml from 'js-yaml';

export interface Finding {
  kind: 'STALE' | 'VENDOR' | 'AGENT_PIN';
  file: string;
  modelId: string;
  field: string;
  value: string;
  ageDays?: number;
}

export interface Skipped {
  file: string;
  modelId: string;
  field: string;
  value: string;
  reason: string;
}

export interface Clock {
  now: Date;
  thresholdDays: number;
}

/**
 * Where agent definitions live. Separate from the YAML roots because these are Markdown, and only
 * files directly inside a directory named `agents` count.
 */
const AGENT_ROOTS = ['skills', 'locales', 'integrations', '.claude/agents', '.claude/skills/agents', '.gemini/skills/agents'];

/** `model:` values that are not a pin: the host resolves them to whatever is current. */
const MODEL_ALIASES = new Set([
  'inherit', 'default', 'best', 'opusplan', 'sonnet', 'opus', 'haiku', 'fable', 'sonnet[1m]', 'opus[1m]',
]);

/**
 * `integrations/` is the one tree where a concrete vendor model ID is the *required* form, not a
 * defect (XSPEC-362 R5): the standards stay vendor-neutral and the host layer is where the real
 * identifiers live. So VENDOR is suppressed there, and recorded in `skipped` rather than dropped.
 *
 * STALE is **not** suppressed, and that is the whole point of scanning the tree at all: a concrete
 * ID here is correct; a concrete ID here that is 91 days old is not.
 */
export function vendorIdsBelongHere(file: string): boolean {
  return file === '<host-fixture>' || file.split(/[/\\]/)[0] === 'integrations';
}

/** A placeholder is any value wrapped in angle brackets: `<provider>/<model-name>`, `<YYYY-MM-DD>`. */
export function isPlaceholder(value: string): boolean {
  return /<[^>]+>/.test(value);
}

/** ISO date → age in whole days, or null when the string is not an ISO date. */
export function ageInDays(value: string, now: Date): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const then = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(then)) return null;
  return Math.floor((now.getTime() - then) / 86_400_000);
}

/** Judge the frontmatter of one agent definition. */
export function inspectAgent(
  frontmatter: unknown,
  file: string,
  clock: Clock,
  findings: Finding[],
  skipped: Skipped[],
): void {
  if (typeof frontmatter !== 'object' || frontmatter === null) return;
  const { model, pin_date: pinned } = frontmatter as Record<string, unknown>;
  if (typeof model !== 'string' || MODEL_ALIASES.has(model) || isPlaceholder(model)) return;

  // js-yaml may hand back a Date for an unquoted YYYY-MM-DD.
  const pinDate = pinned instanceof Date ? pinned.toISOString().slice(0, 10) : String(pinned ?? '');
  const age = ageInDays(pinDate, clock.now);

  if (!vendorIdsBelongHere(file) || age === null) {
    findings.push({ kind: 'AGENT_PIN', file, modelId: model, field: 'model', value: model });
    return;
  }
  if (age > clock.thresholdDays) {
    findings.push({ kind: 'STALE', file, modelId: model, field: 'pin_date', value: pinDate, ageDays: age });
  } else {
    skipped.push({ file, modelId: model, field: 'model', value: model, reason: 'host-layer pin with a fresh pin_date' });
  }
}

function walk(dir: string, acc: Set<string>): void {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'worktrees') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (basename(dir) === 'agents' && name.endsWith('.md') && name !== 'README.md') acc.add(full);
  }
}

/**
 * Read every agent definition under `rootDir` and append what it finds.
 *
 * @returns how many agent definitions were read
 * @throws when a frontmatter block will not parse — a file that cannot be read is not a clean file
 */
export function inspectAgentDefinitions(
  rootDir: string,
  clock: Clock,
  findings: Finding[],
  skipped: Skipped[],
): number {
  const files = new Set<string>();
  for (const root of AGENT_ROOTS) {
    const full = join(rootDir, root);
    if (existsSync(full)) walk(full, files);
  }
  for (const file of files) {
    const rel = relative(rootDir, file);
    const block = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!block) continue;
    let frontmatter: unknown;
    try {
      frontmatter = yaml.load(block[1]);
    } catch (err) {
      throw new Error(`Could not parse ${rel}: ${(err as Error).message}`);
    }
    inspectAgent(frontmatter, rel, clock, findings, skipped);
  }
  return files.size;
}
