/**
 * UDS Report Command
 *
 * Analyzes telemetry.jsonl and produces a standard adoption report.
 *
 * @module commands/report
 * @see docs/specs/SPEC-TELEMETRY-001-hook-telemetry.md (REQ-2)
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { readManifest, MARKETPLACE_NAMES_SENTINEL } from '../core/manifest.js';
import { pruneForeignSkillNames } from '../utils/installed-names-ownership.js';

const TELEMETRY_FILE = '.standards/telemetry.jsonl';

// Written by scripts/hooks/log-skill-use.mjs (SKILL_USE_FILE there), a script that is copied into the adopter's
// project, not importable from the CLI, so the two names are kept equal by the entry test, not by an import.
const SKILL_USE_FILE = '.standards/skill-use.jsonl';
const UNREADABLE_SKILL_NAME = 'unreadable';
const SKILL_HOOK_SCRIPT = 'log-skill-use';

export const SKILL_USAGE_NOT_EVIDENCE_EN =
  "Counts are not evidence of effect (see ai-instruction-standards 'Judging a Skill by Its Effect'); " +
  'for zero-call skills use the trigger eval to check whether they fail to trigger.';
export const SKILL_USAGE_NOT_EVIDENCE_ZH =
  '次數不代表有效（見 ai-instruction-standards〈Judging a Skill by Its Effect〉）；零呼叫的技能請用觸發評測確認是否叫不起來';

/**
 * Generate a telemetry report from telemetry.jsonl.
 * @param {string} projectPath
 * @returns {{ success: boolean, totalExecutions: number, noData?: boolean, standards?: Array }}
 */
export function generateReport(projectPath) {
  const telPath = join(projectPath, TELEMETRY_FILE);

  if (!existsSync(telPath)) {
    return { success: true, totalExecutions: 0, noData: true, standards: [] };
  }

  const content = readFileSync(telPath, 'utf-8').trim();
  if (!content) {
    return { success: true, totalExecutions: 0, noData: true, standards: [] };
  }

  const entries = content.split('\n').map((line) => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean);

  if (entries.length === 0) {
    return { success: true, totalExecutions: 0, noData: true, standards: [] };
  }

  // Aggregate by standard_id
  const statsMap = {};
  for (const entry of entries) {
    const id = entry.standard_id;
    if (!statsMap[id]) {
      statsMap[id] = { id, executions: 0, passes: 0, totalDuration: 0 };
    }
    statsMap[id].executions++;
    if (entry.result === 'pass') statsMap[id].passes++;
    statsMap[id].totalDuration += (entry.duration_ms || 0);
  }

  const standards = Object.values(statsMap).map((s) => ({
    id: s.id,
    executions: s.executions,
    passRate: s.executions > 0 ? (s.passes / s.executions) * 100 : 0,
    avgDuration: s.executions > 0 ? Math.round(s.totalDuration / s.executions) : 0,
  })).sort((a, b) => b.executions - a.executions);

  return {
    success: true,
    totalExecutions: entries.length,
    standards,
  };
}

/**
 * Is the skill-use hook wired into this project's Claude Code settings (PreToolUse, matcher Skill)?
 * @param {string} projectPath
 * @returns {boolean}
 */
function skillHookWired(projectPath) {
  const settingsPath = join(projectPath, '.claude', 'settings.json');
  if (!existsSync(settingsPath)) return false;
  try {
    const settings = JSON.parse(readFileSync(settingsPath, 'utf-8'));
    return (settings.hooks?.PreToolUse ?? []).some((entry) =>
      entry?.matcher === 'Skill' &&
      (entry.hooks ?? []).some((h) => typeof h?.command === 'string' && h.command.includes(SKILL_HOOK_SCRIPT)));
  } catch {
    return false;
  }
}

/**
 * The skills this project installed, by name. Same ownership rule `uds update` applies to the manifest's list:
 * a name stays only if UDS ships that skill and it is on disk where it was installed.
 * @param {string} projectPath
 * @returns {{ names: string[], marketplace: boolean }}
 */
function installedSkillNames(projectPath) {
  const manifest = readManifest(projectPath);
  const names = manifest?.skills?.names;
  if (!Array.isArray(names)) return { names: [], marketplace: false };
  if (names.includes(MARKETPLACE_NAMES_SENTINEL)) return { names: [], marketplace: true };
  const copy = { ...manifest, skills: { ...manifest.skills, names: [...names] } };
  pruneForeignSkillNames(copy, projectPath, { checkDisk: true });
  return { names: [...copy.skills.names].sort(), marketplace: false };
}

/**
 * Model-initiated skill calls over a window, per installed skill (DEC-161 D2).
 *
 * `noData` is true when nothing was ever recorded: no `.standards/skill-use.jsonl`. That is not "zero calls":
 * without the hook nothing is counted, so every skill would look unused. `hookWired` says which of the two
 * reasons applies (hook not installed, or installed and nothing called yet).
 *
 * @param {string} projectPath
 * @param {{ since?: string }} [options] - since: YYYY-MM-DD; only calls at or after that day (UTC) are counted
 * @returns {{ noData: boolean, hookWired: boolean, since: string|null, marketplace: boolean,
 *   skills: Array<{ name: string, calls: number }>, unreadable: number, otherCalls: number }}
 */
export function generateSkillUsageReport(projectPath, options = {}) {
  const hookWired = skillHookWired(projectPath);
  const since = options.since ?? null;
  const logPath = join(projectPath, SKILL_USE_FILE);
  const { names, marketplace } = installedSkillNames(projectPath);

  if (!existsSync(logPath)) { // wire:no-log-is-no-data-not-zero
    return { noData: true, hookWired, since, marketplace, skills: [], unreadable: 0, otherCalls: 0 };
  }

  const sinceMs = since ? Date.parse(`${since}T00:00:00Z`) : -Infinity;
  const counts = new Map(names.map((n) => [n, 0]));
  let unreadable = 0;
  let otherCalls = 0;
  for (const line of readFileSync(logPath, 'utf-8').split('\n')) {
    if (!line.trim()) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    if (Date.parse(rec?.timestamp) < sinceMs) continue; // an unparseable time is NaN: kept, not silently dropped
    if (rec?.skill_name === UNREADABLE_SKILL_NAME) unreadable++;
    else if (counts.has(rec?.skill_name)) counts.set(rec.skill_name, counts.get(rec.skill_name) + 1);
    else otherCalls++;
  }

  const skills = [...counts].map(([name, calls]) => ({ name, calls }))
    .sort((a, b) => b.calls - a.calls || a.name.localeCompare(b.name));
  return { noData: false, hookWired, since, marketplace, skills, unreadable, otherCalls };
}

/**
 * Lines of the skills section of `uds report`. Pure text, so the CLI only prints them.
 * @param {ReturnType<typeof generateSkillUsageReport>} usage
 * @returns {string[]}
 */
export function formatSkillUsage(usage) {
  const lines = [
    '',
    'Installed skills: model-initiated calls / 已安裝技能：模型主動呼叫次數',
    '═'.repeat(50),
  ];
  if (usage.noData) {
    lines.push(usage.hookWired
      ? 'No data / 沒有資料: the skill-use hook is installed but no skill call has been recorded yet.'
      : 'No data / 沒有資料: the skill-use hook is not installed (uds update --with-hooks, with ai-instruction-standards installed).');
    return lines;
  }
  lines.push(usage.since
    ? `Window: calls recorded on or after ${usage.since}`
    : 'Window: every call in .standards/skill-use.jsonl');
  if (usage.marketplace) {
    lines.push('Installed skills come from the plugin marketplace; this project does not list them by name.');
  }
  lines.push('Skill'.padEnd(35) + 'Calls');
  lines.push('─'.repeat(50));
  for (const s of usage.skills) {
    lines.push(s.name.padEnd(35) + String(s.calls) + (s.calls === 0 ? '   <- zero calls / 零呼叫' : '')); // wire:zero-call-marking
  }
  const zero = usage.skills.filter((s) => s.calls === 0).length;
  lines.push(`Zero-call installed skills / 零呼叫的已安裝技能: ${zero} of ${usage.skills.length}`);
  lines.push(`Unreadable records (not counted as any skill) / 無法判讀的紀錄: ${usage.unreadable}`);
  lines.push(`Calls to skills that are not in the installed list / 不在已安裝清單內的呼叫: ${usage.otherCalls}`);
  lines.push('', SKILL_USAGE_NOT_EVIDENCE_EN, SKILL_USAGE_NOT_EVIDENCE_ZH);
  return lines;
}
