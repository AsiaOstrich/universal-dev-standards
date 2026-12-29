/**
 * UDS-SPEC-004 and UDS-SPEC-007: a turn that did work says what was done, whether anything is broken and what the user
 * needs to do, then ends with a table of who each remaining item waits on.
 *
 * Entry: the real CLI sets up the project (init, add the standard, wire the hooks), then the hook command written in
 * `.claude/settings.json` is run the way Claude Code runs it, with a Stop payload and a transcript in the shape read from
 * a real session on 2026-12-26. What is read back is the JSON the harness acts on.
 *
 * Wires that turn this red when cut: `wire:engine-checks-ending-table`, `wire:ending-table-reads-the-choice`,
 * `wire:claude-passes-acted`, `wire:engine-checks-three-parts`, `wire:three-parts-read-the-choice` (scripts/hooks), `wire:config-sets-ending-table`, `wire:update-says-ending-table` (cli/src).
 */
import { it, expect, beforeAll, afterAll, describe } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHarness } from '../utils/staged-cli-harness.js';

const h = createHarness('ending-table');
const OLD_SCRIPTS = resolve(import.meta.dirname, '..', 'fixtures', 'turn-completion-v7.2.0');
const out = (r) => `${r.stdout}\n${r.stderr}`;
let project;
let session = 0;

beforeAll(async () => {
  project = h.makeDir('project');
  spawnSync('git', ['init', '-q'], { cwd: project });
  mkdirSync(join(project, '.claude'));
  for (const args of [
    ['init', '-y', '--skills-location', 'none', '--with-hooks'],
    ['update', '--apply', '-y', '--offline', '--add-standard', 'turn-completion-integrity'],
  ]) {
    const r = await h.runCli(args, project);
    expect(r.code, out(r)).toBe(0);
  }
  const wired = await h.runCli(['update', '--offline', '--with-hooks', '--ai-tool', 'claude-code,codex'], project);
  expect(wired.code, out(wired)).toBe(0);
  expect(out(wired)).toContain('Turn it off: uds config set blockerTable off');
}, 240_000);
afterAll(() => h.cleanup());

const human = (text) => ({ type: 'user', message: { role: 'user', content: text } });
const tool = (name, extra = {}) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name, input: {} }] }, ...extra });
const toolResult = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } };
const WORKED = [human('fix the parser'), tool('Edit'), toolResult, tool('Bash'), toolResult];

/** Run the Stop hook that the CLI wired, as the harness would. */
function endTurn(text, { records = WORKED, raw, extra = {}, dir = project } = {}) {
  const command = JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8')).hooks.Stop[0].hooks[0].command;
  const n = ++session;
  const transcript = join(dir, `transcript-${n}.jsonl`);
  writeFileSync(transcript, records.map((r) => JSON.stringify(r)).join('\n'));
  const payload = { session_id: `s${n}`, transcript_path: transcript, stop_hook_active: false, last_assistant_message: text, ...extra };
  const r = spawnSync(process.execPath, command.split(' ').slice(1), {
    cwd: dir, input: raw ?? JSON.stringify(payload), encoding: 'utf8',
    env: { ...process.env, UDS_TURN_COMPLETION_STATE_DIR: join(dir, 'state') },
  });
  expect(r.status, r.stderr).toBe(0);
  return r.stdout ? JSON.parse(r.stdout) : {};
}

const head = '| Item | Waiting on | Next step |\n|---|---|---|\n';
const PARTS = '**What was done**: the parser is fixed.\n**Is anything broken**: no, the tests pass.\n**What you need to do**: give the key.';
const ZH_PARTS = '**做了什麼**：修好了。\n**有沒有壞掉**：沒有。\n**要你做什麼**：給金鑰。';
const GOOD = `${PARTS}\n\n${head}| Deploy | **You** | Give the key |\n| Renewal | The vendor | They reply |\n\nNo other open work.`;
const NO_TABLE = `${PARTS}\n\nThe deploy is still open.`;
const NO_PARTS = GOOD.replace(PARTS, 'The parser is fixed and the tests pass.');

describe('a turn that did work', () => {
  it.each([
    ['no table', NO_TABLE, 'there is no table saying who each remaining item waits on'],
    ['wrong columns', GOOD.replace('Next step', 'Status'), 'the columns are "Item | Waiting on | Status"'],
    ['the user is not first', GOOD.replace(/(\| Deploy.*\n)(\| Renewal.*\n)/, '$2$1'), 'row 2 ("Deploy") waits on the user but is below'],
    ['the user is not bold', GOOD.replace('**You**', 'You'), 'make "Waiting on" bold'],
    ['nobody named', GOOD.replace('The vendor', ' '), 'row 2 ("Renewal") does not say who it waits on'],
    ['nothing after the table', GOOD.replace('No other open work.', ''), 'no line after the table'],
    ['繁中沒有表', `${ZH_PARTS}\n部署還沒做。`, '| 項目 | 卡在誰 | 下一動 |'],
  ])('is blocked and told what is missing: %s', (_, text, wanted) => {
    const verdict = endTurn(text);
    expect(verdict.decision).toBe('block');
    expect(verdict.reason).toContain(wanted);
    expect(verdict.reason).toContain('uds config set blockerTable off');
  });

  it.each([
    ['a correct table', GOOD],
    ['nothing left, said in the fixed sentence', `${PARTS}\n\nNothing is left to do and nothing is waiting.`],
    ['繁中正確的表', `${ZH_PARTS}\n\n| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | 給金鑰 |\n\n沒有其他待辦。`],
    ['a language with no pack', 'Le correctif est en place et les tests passent.'],
  ])('ends when it has %s', (_, text) => expect(endTurn(text)).toEqual({}));

  it.each([
    ['no parts', NO_PARTS, 'there is no part "What was done"'],
    ['one part missing', GOOD.replace(/\*\*Is anything.*\n/, ''), 'there is no part "Is anything broken"'],
    ['wrong order', GOOD.replace(/(\*\*What was.*\n)(\*\*Is any.*\n)/, '$2$1'), 'the parts are not in this order'],
    ['an empty part', GOOD.replace('no, the tests pass.', ''), '"Is anything broken" says nothing'],
    ['繁中少一段', '**做了什麼**：修好了。\n\n沒有待辦，也沒有卡住的項目。', '沒查過的寫「沒驗證」'],
  ])('is blocked for the three parts alone: %s', (_, text, wanted) => {
    const verdict = endTurn(text);
    expect(verdict.decision).toBe('block');
    expect(verdict.reason).toContain(wanted);
    expect(verdict.reason).toContain('uds config set threePartReport off');
    expect(verdict.reason).not.toContain('blockerTable');
  });

  it('is blocked once, with every reason, when all of it is missing', () => {
    const { reason } = endTurn('The parser is fixed and the tests pass. I will update the docs next.');
    expect(reason).toContain('stated a next action');
    expect(reason).toContain('there is no part');
    expect(reason).toContain('there is no table');
    expect(reason.indexOf('**What was done**')).toBeLessThan(reason.indexOf('| Item | Waiting on | Next step |'));
  });
});

describe('a turn that is not asked for the table', () => {
  it.each([
    ['only answered a question', { records: [human('what is this?'), tool('Read'), toolResult] }],
    ['worked in an earlier turn only', { records: [...WORKED, human('thanks, what is this?')] }],
    ['only a subagent worked', { records: [human('look'), tool('Bash', { isSidechain: true })] }],
    ['the human asked to stop', { records: [human('fix it'), tool('Edit'), toolResult, human("let's stop here"), tool('Bash')] }],
    ['the harness says a stop hook is already running', { extra: { stop_hook_active: true } }],
    ['an input that is not JSON', { raw: '{"session_id": ' }],
  ])('%s', (_, options) => expect(endTurn('The parser is fixed and the tests pass.', options)).toEqual({}));

  it('a message written back by a hook does not start a new turn', () => {
    const records = [...WORKED, { ...human('Stop hook feedback: x'), isMeta: true }];
    expect(endTurn(NO_TABLE, { records }).decision).toBe('block');
  });
});

it('Codex: the table is asked for after the one tool record a real rollout showed', () => {
  const run = (records) => {
    const n = ++session;
    const transcript = join(project, `codex-${n}.jsonl`);
    writeFileSync(transcript, records.map((payload) => JSON.stringify({ type: 'response_item', payload })).join('\n'));
    const r = spawnSync(process.execPath, ['scripts/hooks/check-turn-completion-codex.mjs'], {
      cwd: project, encoding: 'utf8', env: { ...process.env, UDS_TURN_COMPLETION_STATE_DIR: join(project, 'state') },
      input: JSON.stringify({ session_id: `c${n}`, transcript_path: transcript, last_assistant_message: NO_TABLE }),
    });
    return JSON.parse(r.stdout);
  };
  const asked = { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'fix the parser' }] };
  expect(run([asked, { type: 'custom_tool_call', name: 'x' }]).decision).toBe('block');
  expect(run([asked, { type: 'reasoning' }])).toEqual({});
  expect(run([{ type: 'custom_tool_call', name: 'x' }, asked])).toEqual({});
});

describe('the choice', () => {
  const set = (value, dir = project) => h.runCli(['config', 'set', 'blockerTable', value], dir);
  const config = join('.uds', 'config.json');

  it('off stops this check only, on brings it back, and other settings stay', async () => {
    mkdirSync(join(project, '.uds'), { recursive: true });
    writeFileSync(join(project, config), '{"hookStats": true}');
    try {
      expect((await set('off')).code).toBe(0);
      expect(JSON.parse(readFileSync(join(project, config), 'utf8'))).toEqual({ hookStats: true, blockerTable: false });
      expect(endTurn(NO_TABLE)).toEqual({});
      const { reason } = endTurn(`${PARTS}\n\nI will update the docs next.`);
      expect(reason).toContain('stated a next action');
      expect(reason).not.toContain('no table');
      // Off: a list that names who each item waits on is a proper ending (R12), and what follows in an item is not a promise.
      expect(endTurn(`${PARTS}\n\nStill open:\n\n1. Deploy waits on your key. I will run it after that.\n2. Renewal waits on the vendor.`)).toEqual({});
      expect((await set('on')).code).toBe(0);
      expect(endTurn(NO_TABLE).decision).toBe('block');
    } finally {
      rmSync(join(project, '.uds'), { recursive: true, force: true });
    }
  }, 60_000);

  it('the three parts have their own switch, and neither changes the other', async () => {
    const report = (...args) => h.runCli(['config', ...args], project);
    try {
      expect((await report('set', 'threePartReport', 'off')).code).toBe(0);
      expect(JSON.parse(readFileSync(join(project, config), 'utf8'))).toEqual({ threePartReport: false });
      expect((await report('get', 'threePartReport')).stdout.trim()).toBe('off');
      expect((await report('get', 'blockerTable')).stdout.trim()).toBe('on');
      expect(endTurn(NO_PARTS)).toEqual({});
      expect(endTurn(NO_TABLE).reason).toContain('there is no table');
      await set('off');
      await report('set', 'threePartReport', 'on');
      expect(endTurn(NO_PARTS).reason).toContain('there is no part');
      expect(endTurn(NO_TABLE)).toEqual({});
    } finally {
      rmSync(join(project, '.uds'), { recursive: true, force: true });
    }
  }, 60_000);

  it('a value it does not know changes nothing, and a settings file it cannot read counts as off', async () => {
    expect((await set('maybe')).code).toBe(1);
    expect(existsSync(join(project, config))).toBe(false);
    mkdirSync(join(project, '.uds'));
    writeFileSync(join(project, config), '{"blockerTable": ');
    try {
      expect(endTurn(NO_TABLE)).toEqual({});
      expect((await set('on')).code).toBe(1);
      expect(readFileSync(join(project, config), 'utf8')).toBe('{"blockerTable": ');
    } finally {
      rmSync(join(project, '.uds'), { recursive: true, force: true });
    }
  }, 60_000);

  it('an update turns it on in a project that never chose, says how to turn it off, and keeps an "off"', async () => {
    for (const chosen of [false, true]) {
      const dir = h.makeDir(`updated-${chosen}`);
      cpSync(project, dir, { recursive: true });
      cpSync(OLD_SCRIPTS, join(dir, 'scripts', 'hooks'), { recursive: true });
      expect(endTurn(NO_TABLE, { dir }), 'the 7.2.0 hook does not know the table').toEqual({});
      if (chosen) expect((await set('off', dir)).code).toBe(0);

      const plan = await h.runCli(['update', '--plan', '--offline'], dir);
      const applied = await h.runCli(['update', '--apply', '-y', '--offline'], dir);
      expect(applied.code, out(applied)).toBe(0);
      for (const r of [plan, applied]) {
        const said = out(r).includes('Turn it off: uds config set blockerTable off');
        expect(said, out(r)).toBe(!chosen);
        expect(out(r)).toContain('Turn it off: uds config set threePartReport off');
      }
      expect(endTurn(NO_TABLE, { dir }).decision).toBe(chosen ? undefined : 'block');
    }
  }, 180_000);
});
