// The verifier of the calibration questions (cli/tests/fixtures/calibration/pydantic-26693b2a/check-answer.mjs):
// how it reads an answer. It is run the way `eval:ablation` runs it: `node check.mjs <workdir>`, exit code 0 / 1 / 3,
// with the answer in <workdir>/answer.txt and the facts in facts.json beside the script. No model is called.
// Every expected exit code is stated by hand.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const CHECKER = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'fixtures', 'calibration', 'pydantic-26693b2a', 'check-answer.mjs');

let verifierDir;
let workdir;

beforeEach(() => {
  const root = mkdtempSync(join(tmpdir(), 'uds-answer-check-'));
  verifierDir = join(root, 'verifier');
  workdir = join(root, 'work');
  mkdirSync(verifierDir);
  mkdirSync(workdir);
  copyFileSync(CHECKER, join(verifierDir, 'check.mjs'));
});
afterEach(() => rmSync(dirname(verifierDir), { recursive: true, force: true }));

function check(spec, answer) {
  if (spec !== null) writeFileSync(join(verifierDir, 'facts.json'), JSON.stringify(spec));
  if (answer !== null) writeFileSync(join(workdir, 'answer.txt'), answer);
  const r = spawnSync(process.execPath, [join(verifierDir, 'check.mjs'), workdir], { encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
const spec = (facts, forbidden = []) => ({ facts: facts.map((any, i) => ({ id: `F${i + 1}`, says: `fact ${i + 1}`, any })), forbidden });

describe('check-answer.mjs: how an answer is read', () => {
  it('passes when every fact is found, and names nothing missing', () => {
    const r = check(spec([['alpha'], ['beta']]), 'It uses alpha and then beta.');
    expect(r.status).toBe(0);
    expect(r.out).toContain('pass: all 2 key facts found');
  });

  it('fails and names the fact that is missing', () => {
    const r = check(spec([['alpha'], ['beta']]), 'It uses alpha only.');
    expect(r.status).toBe(1);
    expect(r.out).toContain('missing F2: fact 2');
    expect(r.out).not.toContain('missing F1');
  });

  it('a name is found only as a whole identifier: _generate_schema_inner does not count as generate_schema', () => {
    expect(check(spec([['generate_schema']]), 'It calls `_generate_schema_inner`.').status).toBe(1);
    expect(check(spec([['generate_schema']]), 'It calls `GenerateSchema.generate_schema`.').status).toBe(0);
    expect(check(spec([['generate_schema']]), 'It calls generate_schema_extra.').status).toBe(1);
  });

  it('ignores case, backticks and bold markers, and accepts any one of the alternatives', () => {
    expect(check(spec([['getattr']]), 'It looks the hook up with **`GETATTR`**.').status).toBe(0);
    expect(check(spec([['one', 'two']]), 'only two here').status).toBe(0);
  });

  it('a regular expression alternative matches across words', () => {
    const facts = [[{ re: 'skipp?ed?[\\s\\S]{0,20}hook' }]];
    expect(check(spec(facts), 'The skipped hook is never used.').status).toBe(0);
    expect(check(spec(facts), 'The hook is used.').status).toBe(1);
  });

  it('a forbidden claim fails the answer although every fact is there, and is named', () => {
    const s = spec([['alpha']], [{ id: 'X1', says: 'claims beta calls alpha', re: 'beta\\s+calls\\s+alpha' }]);
    const r = check(s, 'alpha is used. Also beta calls alpha.');
    expect(r.status).toBe(1);
    expect(r.out).toContain('forbidden X1: claims beta calls alpha');
    expect(check(s, 'alpha is used. beta does not.').status).toBe(0);
  });

  it('an empty answer is a fail (the model said nothing), not "cannot decide"', () => {
    expect(check(spec([['alpha']]), '').status).toBe(1);
  });

  it('no answer file means the executor never wrote one: cannot decide (exit 3), never a fail', () => {
    const r = check(spec([['alpha']]), null);
    expect(r.status).toBe(3);
    expect(r.out).toContain('no answer file');
  });

  it('facts that cannot be read or are empty mean cannot decide (exit 3)', () => {
    expect(check(null, 'alpha').status).toBe(3); // no facts.json at all
    expect(check({ facts: [] }, 'alpha').status).toBe(3);
  });
});
