import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compareIntegrationBlockHash, computeIntegrationBlockHash } from '../../../src/utils/hasher.js';
import { nextSkillMap, skillMapLine } from '../../../src/utils/skill-map.js';

const PLAN = skillMapLine(['plan'], 'en');
const block = (line, eol = '\n') => ['# Mine', '', '<!-- UDS:STANDARDS:START -->', 'rules', '', line, '<!-- UDS:STANDARDS:END -->', ''].join(eol);
let dir;
const manifest = (extra = {}, level = 'project') => writeFileSync(join(dir, '.standards', 'manifest.json'),
  JSON.stringify({ skills: { names: ['plan', 'other'], installations: [{ agent: 'claude-code', level }] }, ...extra }));
const file = (text) => writeFileSync(join(dir, 'CLAUDE.md'), text);
const next = (tool = 'claude-code') => nextSkillMap(tool, 'CLAUDE.md', 'en', dir);

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'uds-skill-map-'));
  mkdirSync(join(dir, '.standards'));
  manifest();
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('nextSkillMap', () => {
  it('names the skills installed into the project, and replaces a line UDS wrote for other skills', () => {
    expect(next()).toBe(PLAN);
    file(block(skillMapLine(['plan', 'sweep'], 'en')));
    expect(next()).toBe(PLAN);
  });

  it('is nothing for another tool, for skills in the home folder, or before there is a manifest', () => {
    expect(next('gemini-cli')).toBe('');
    manifest({}, 'user');
    expect(next()).toBe('');
    rmSync(join(dir, '.standards'), { recursive: true });
    expect(next()).toBe('');
  });

  it.each(['\n', '\r\n'])('gives an edited line back as it is (line end %j)', (eol) => {
    const mine = PLAN.replace('→plan', '→my-planner');
    file(block(mine, eol));
    expect(next()).toBe(mine);
  });

  it('leaves an "off" mark for a deleted line, and keeps to it', () => {
    file(block(PLAN));
    manifest({ integrationBlockHashes: { 'CLAUDE.md': computeIntegrationBlockHash(join(dir, 'CLAUDE.md')) } });
    file(block(''));
    const off = next();
    expect(off).toBe('<!-- uds:skill-map off -->');
    manifest();
    file(block(off));
    expect(next()).toBe(off);
  });
});

describe('comparing a block', () => {
  it('an edited or deleted skill line is no damage; any other change is', () => {
    const path = join(dir, 'CLAUDE.md');
    file(block(PLAN));
    const stored = computeIntegrationBlockHash(path);
    const compare = (text) => {
      file(text);
      return compareIntegrationBlockHash(path, stored);
    };
    expect(compare(block(PLAN.replace('task plan', 'plans')))).toBe('unchanged');
    expect(compare(block(''))).toBe('unchanged');
    expect(compare(block(PLAN).replace('rules', 'no rules'))).toBe('modified');
    expect(compare(block('').replace('rules', 'no rules'))).toBe('modified');
  });
});
