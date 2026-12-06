/**
 * Unit tests for the capability-layer rules (XSPEC-500 R1, R3 storage, R4 storage).
 *
 * The e2e file (`tests/e2e/xspec-500-capability-layers.test.js`) proves the product entry; these pin the rules of
 * the pieces: how a layer file is read, how the text is composed, which tier a manifest means, where an adopter's
 * overlay lives. Expected strings are written out by hand.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  CAPABILITY_TIERS,
  DEFAULT_CAPABILITY_TIER,
  OVERLAY_EVIDENCE_FIELDS,
  parseCapabilityTier,
  capabilityTierOfManifest,
  withCapabilityTier,
  splitLayerFile,
  readLayerFile,
  readTierOverlay,
  composeSkillText,
  localOverlayRoot,
  localOverlayPath,
  readLocalOverlay
} from '../../../src/utils/capability-layers.js';

let dir;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'uds-cap-layers-')); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

describe('tiers', () => {
  it('are the three of core/model-selection.md, weakest first, and the default is standard', () => {
    expect(CAPABILITY_TIERS).toEqual(['fast', 'standard', 'capable']);
    expect(DEFAULT_CAPABILITY_TIER).toBe('standard');
  });

  it('parseCapabilityTier accepts a tier in any case with spaces, and nothing else', () => {
    expect(parseCapabilityTier(' Fast ')).toBe('fast');
    expect(parseCapabilityTier('CAPABLE')).toBe('capable');
    for (const bad of ['turbo', '', 'very-high', 'claude-sonnet', null, undefined, 3, ['fast']]) {
      expect(parseCapabilityTier(bad)).toBeNull();
    }
  });

  it('a manifest that records no tier means the default; one that records a tier means it', () => {
    expect(capabilityTierOfManifest(null)).toBe('standard');
    expect(capabilityTierOfManifest({ skills: {} })).toBe('standard');
    expect(capabilityTierOfManifest({ skills: { capabilityTier: 'fast' } })).toBe('fast');
    expect(capabilityTierOfManifest({ skills: { capabilityTier: 'nonsense' } })).toBe('standard');
  });
});

describe('withCapabilityTier', () => {
  it('returns the very same manifest when nothing changes, so a project that never chose a tier gains no keys', () => {
    const manifest = { skills: { installed: true } };
    expect(withCapabilityTier(manifest, undefined)).toBe(manifest);
    expect(withCapabilityTier(manifest, 'standard')).toBe(manifest);
    const fast = { skills: { capabilityTier: 'fast' } };
    expect(withCapabilityTier(fast, 'fast')).toBe(fast);
  });

  it('returns a copy with the tier and where it came from, and leaves the original alone', () => {
    const manifest = { skills: { installed: true, locale: 'zh-TW' } };
    const next = withCapabilityTier(manifest, 'fast', 'flag');
    expect(next).toEqual({ skills: { installed: true, locale: 'zh-TW', capabilityTier: 'fast', capabilityTierSource: 'flag' } });
    expect(manifest.skills).toEqual({ installed: true, locale: 'zh-TW' });
  });
});

describe('layer files', () => {
  it('cut a front matter block off and parse it, without sending it on', () => {
    const { body, meta, metaError } = splitLayerFile('---\nevidence:\n  - section: a\n    before: 0.5\n    after: 0.75\n---\nthe text\n');
    expect(body).toBe('the text\n');
    expect(meta).toEqual({ evidence: [{ section: 'a', before: 0.5, after: 0.75 }] });
    expect(metaError).toBeNull();
  });

  it('cut front matter off a file saved with Windows line endings and a byte order mark', () => {
    const { body, meta } = splitLayerFile('\ufeff---\r\nevidence:\r\n  - section: a\r\n    before: 0.5\r\n---\r\nthe text\r\n');
    expect(body).toBe('the text\r\n');
    expect(meta).toEqual({ evidence: [{ section: 'a', before: 0.5 }] });
  });

  it('keep a file without front matter whole, and a horizontal rule inside the text is not front matter', () => {
    expect(splitLayerFile('plain\n')).toEqual({ body: 'plain\n', meta: null, metaError: null });
    const text = 'intro\n\n---\n\nafter the rule\n';
    expect(splitLayerFile(text).body).toBe(text);
  });

  it('report front matter that is not valid YAML but still drop it from the text', () => {
    const { body, meta, metaError } = splitLayerFile('---\nevidence: [unclosed\n---\nthe text\n');
    expect(body).toBe('the text\n');
    expect(meta).toBeNull();
    expect(metaError).toEqual(expect.any(String));
  });

  it('read as empty when the file is missing, is a folder, or holds only white space', () => {
    const empty = { text: '', meta: null, metaError: null };
    expect(readLayerFile(join(dir, 'nope.md'))).toEqual(empty);
    expect(readLayerFile(null)).toEqual(empty);
    mkdirSync(join(dir, 'folder'));
    expect(readLayerFile(join(dir, 'folder'))).toEqual(empty);
    writeFileSync(join(dir, 'blank.md'), '\n  \n');
    expect(readLayerFile(join(dir, 'blank.md'))).toEqual(empty);
  });

  it('fix the evidence fields R4 and R5 will read, so overlays written now stay readable', () => {
    expect(OVERLAY_EVIDENCE_FIELDS).toEqual(['section', 'tier', 'model', 'before', 'after', 'measured_at']);
  });
});

describe('readTierOverlay', () => {
  function skillDir(name, tierFiles) {
    const d = join(dir, name);
    mkdirSync(join(d, 'tiers'), { recursive: true });
    for (const [tier, text] of Object.entries(tierFiles)) writeFileSync(join(d, 'tiers', `${tier}.md`), text);
    return d;
  }

  it('is empty for a skill with no tiers folder (the default for every shipped skill)', () => {
    const bare = join(dir, 'bare');
    mkdirSync(bare);
    for (const tier of CAPABILITY_TIERS) expect(readTierOverlay(tier, [bare])).toBe('');
  });

  it('takes the locale pack file first and falls back to English per file', () => {
    const en = skillDir('en', { fast: 'EN FAST', capable: 'EN CAPABLE' });
    const loc = skillDir('loc', { fast: 'LOCALE FAST' });
    expect(readTierOverlay('fast', [loc, en])).toBe('LOCALE FAST');
    expect(readTierOverlay('capable', [loc, en])).toBe('EN CAPABLE');
    expect(readTierOverlay('standard', [loc, en])).toBe('');
  });

  it('is empty for something that is not a tier, rather than reading a file named after it', () => {
    const en = skillDir('en', { fast: 'EN FAST' });
    writeFileSync(join(en, 'tiers', 'turbo.md'), 'TURBO');
    expect(readTierOverlay('turbo', [en])).toBe('');
  });
});

describe('composeSkillText', () => {
  it('returns the body untouched when there is nothing to add', () => {
    const body = '---\nname: x\n---\n# X\n\nbody\n';
    expect(composeSkillText(body, [])).toBe(body);
    expect(composeSkillText(body, [{ label: 'capability-layer fast', text: '' }, { label: 'local-overlay', text: '  \n' }])).toBe(body);
    expect(composeSkillText(body, undefined)).toBe(body);
  });

  it('appends each layer under a comment that names it, in the order given', () => {
    const out = composeSkillText('# X\n\nbody\n\n\n', [
      { label: 'capability-layer fast', text: 'FAST\n' },
      { label: 'local-overlay', text: 'LOCAL' }
    ]);
    expect(out).toBe('# X\n\nbody\n\n<!-- uds:capability-layer fast -->\nFAST\n\n<!-- uds:local-overlay -->\nLOCAL\n');
  });

  it('skips an empty layer and keeps the others', () => {
    expect(composeSkillText('B\n', [{ label: 'capability-layer fast', text: '' }, { label: 'local-overlay', text: 'L' }]))
      .toBe('B\n\n<!-- uds:local-overlay -->\nL\n');
  });
});

describe('local overlay storage', () => {
  it('lives under .uds of the project for a project install and under the home .uds for a user install', () => {
    expect(localOverlayRoot({ projectPath: '/p', level: 'project', home: '/h' })).toBe(join('/p', '.uds'));
    expect(localOverlayRoot({ projectPath: '/p', level: 'user', home: '/h' })).toBe(join('/h', '.uds'));
    expect(localOverlayRoot({ projectPath: null, level: 'project', home: '/h' })).toBeNull();
  });

  it('is one file per skill folder name, outside the installed skill folder the installer prunes', () => {
    const path = localOverlayPath(join(dir, '.uds'), 'tdd-assistant');
    expect(path).toBe(join(dir, '.uds', 'skill-overlays', 'tdd-assistant.md'));
    expect(path).not.toContain('.claude');
    expect(localOverlayPath(null, 'tdd-assistant')).toBeNull();
  });

  it('reads the adopter\'s text and its evidence, and reads nothing when there is no file', () => {
    expect(readLocalOverlay(join(dir, '.uds'), 'tdd-assistant').text).toBe('');
    mkdirSync(join(dir, '.uds', 'skill-overlays'), { recursive: true });
    writeFileSync(
      join(dir, '.uds', 'skill-overlays', 'tdd-assistant.md'),
      '---\nevidence:\n  - section: s\n    tier: fast\n    model: my-model\n    before: 0.6\n    after: 0.8\n    measured_at: 2026-12-02\n---\nMine.\n'
    );
    const local = readLocalOverlay(join(dir, '.uds'), 'tdd-assistant');
    expect(local.text).toBe('Mine.');
    expect(local.meta.evidence[0]).toMatchObject({ section: 's', tier: 'fast', before: 0.6, after: 0.8 });
  });
});
