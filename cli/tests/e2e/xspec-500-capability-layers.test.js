/**
 * E2E: skills are a shared body plus a capability-layer overlay, chosen at `uds init` / `uds update`
 * (dev-platform XSPEC-500 R1, R3 and the storage half of R4; UDS issue #278, milestone 7.0).
 *
 * These run the real CLI (`bin/uds.js init` / `update`) in throwaway git projects and read the effect back from
 * the files the CLI wrote: the installed `SKILL.md`, `.standards/manifest.json`, and the adopter's own overlay.
 * HOME points at a throwaway place, so the settings files of the AI tools are the ones the tests write.
 *
 * The skills come from a COPY of this repo's `skills/` with overlays added (`UDS_SKILLS_SOURCE_DIR`): the shipped
 * skills have no overlay yet, and nothing here puts overlay text into `skills/`. Model names in the tests are made
 * up on purpose; no real vendor model name decides anything.
 *
 * The expected values are written down in this file (marker strings, the lines the output must say); none is
 * computed with the code under test.
 *
 * Cut points (each makes a specific test below go red when the line is removed; see the report):
 *   cli/src/utils/skills-installer.js               ... // wire:install-composes-layers
 *   cli/src/utils/skills-installer.js               ... // wire:local-overlay-composed
 *   cli/src/reconciler/desired-state-calculator.js  ... // wire:plan-composes-layers
 *   cli/src/reconciler/plan-executor.js             ... // wire:executor-passes-tier
 *   cli/src/reconciler/index.js                     ... // wire:tier-change-recorded
 *   cli/src/installers/skills-installer.js          ... // wire:init-passes-tier
 *   cli/src/commands/init.js                        ... // wire:init-decides-tier
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir, devNull } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedHome } from '../../../scripts/lib/isolated-home.mjs';
import { stripAnsi } from '../utils/cli-runner.js';

const CLI = resolve(import.meta.dirname, '../../bin/uds.js');
const REAL_SKILLS = resolve(import.meta.dirname, '../../../skills');
const MANIFEST = join('.standards', 'manifest.json');

const TDD = 'tdd-assistant'; // gets a `fast` overlay in the fixture
const COMMIT = 'commit-standards'; // gets a `capable` overlay in the fixture
const PLAIN = 'checkin-assistant'; // gets no overlay at all

const FAST_TDD = 'FAST-LAYER-STEPS-FOR-TDD: step one, then step two, then step three.';
const CAPABLE_COMMIT = 'CAPABLE-LAYER-GOAL-FOR-COMMIT: state the goal and the constraints only.';
const FAST_MARK = '<!-- uds:capability-layer fast -->';
const CAPABLE_MARK = '<!-- uds:capability-layer capable -->';
const LOCAL_MARK = '<!-- uds:local-overlay -->';
const LOCAL_TEXT = 'MY-OWN-RULE-FOR-MY-MODEL: always answer in two sentences.';

let root;
let home;
let fixtureSkills;

function run(args, cwd, { skills = fixtureSkills, extraEnv = {} } = {}) {
  const env = { ...home.env, FORCE_COLOR: '0', NO_COLOR: '1', GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1', ...extraEnv };
  if (skills) env.UDS_SKILLS_SOURCE_DIR = skills;
  else delete env.UDS_SKILLS_SOURCE_DIR;
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', timeout: 180000, env });
  return { status: r.status, text: stripAnsi(`${r.stdout}\n${r.stderr}`) };
}

const manifestOf = (dir) => JSON.parse(readFileSync(join(dir, MANIFEST), 'utf8'));
const skillMd = (dir, name = TDD) => readFileSync(join(dir, '.claude', 'skills', name, 'SKILL.md'), 'utf8');
const localOverlayFile = (dir, name = TDD) => join(dir, '.uds', 'skill-overlays', `${name}.md`);

/** A bare git project that Claude Code is detected in. */
function bareProject(name) {
  const dir = join(root, name);
  mkdirSync(join(dir, '.claude'), { recursive: true });
  const gitInit = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8', env: { ...home.env, GIT_CONFIG_NOSYSTEM: '1' } });
  expect(gitInit.status, `git init failed: ${gitInit.stderr}`).toBe(0);
  writeFileSync(join(dir, 'CLAUDE.md'), '# my own Claude instructions\n');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `fixture-${name}`, version: '1.0.0' }));
  return dir;
}

/** A project initialised at the given tier from the fixture skills (or, with `skills: null`, the shipped ones). */
function initialised(name, tierArgs, { skills = fixtureSkills } = {}) {
  const dir = bareProject(name);
  const r = run(['init', '-y', '--skills-location', 'project', '--format', 'ai', ...tierArgs], dir, { skills });
  expect(r.status, r.text).toBe(0);
  return dir;
}

/** Every file under a directory, as { relative path -> content }, for comparing two installs. */
function treeOf(dir, base = dir, out = {}) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) treeOf(full, base, out);
    else out[full.slice(base.length + 1).split('\\').join('/')] = readFileSync(full, 'utf8');
  }
  return out;
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'uds-test-xspec500-'));
  home = isolatedHome({ prefix: 'uds-test-xspec500-home-' });

  fixtureSkills = join(root, 'fixture-skills');
  cpSync(REAL_SKILLS, fixtureSkills, { recursive: true });
  mkdirSync(join(fixtureSkills, TDD, 'tiers'), { recursive: true });
  writeFileSync(join(fixtureSkills, TDD, 'tiers', 'fast.md'), `${FAST_TDD}\n`);
  mkdirSync(join(fixtureSkills, COMMIT, 'tiers'), { recursive: true });
  writeFileSync(join(fixtureSkills, COMMIT, 'tiers', 'capable.md'), `---\nevidence:\n  - section: goal\n    before: null\n    after: null\n---\n${CAPABLE_COMMIT}\n`);
}, 120000);

afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  home?.cleanup();
});

describe('XSPEC-500 R1/R3: init composes body + tier overlay', () => {
  it('init --capability-tier fast installs the body plus the fast layer', () => {
    const dir = initialised('init-fast', ['--capability-tier', 'fast']);
    const text = skillMd(dir, TDD);
    expect(text).toContain(FAST_MARK);
    expect(text).toContain(FAST_TDD);
    // the fast layer comes after the body, which is still there
    expect(text.indexOf(FAST_TDD)).toBeGreaterThan(text.indexOf('# '));
    // the commit skill has only a capable layer: at fast it is the body alone
    expect(skillMd(dir, COMMIT)).not.toContain('CAPABLE-LAYER');
    expect(skillMd(dir, COMMIT)).not.toContain('uds:capability-layer');
    // the choice is on record
    expect(manifestOf(dir).skills.capabilityTier).toBe('fast');
    expect(manifestOf(dir).skills.capabilityTierSource).toBe('flag');
  });

  it('init --capability-tier capable installs only the body for a skill whose capable layer is empty', () => {
    const dir = initialised('init-capable', ['--capability-tier', 'capable']);
    const text = skillMd(dir, TDD);
    expect(text).not.toContain('FAST-LAYER');
    expect(text).not.toContain('uds:capability-layer');
    // and the skill that has a capable layer gets it, front matter of the layer file cut off
    const commit = skillMd(dir, COMMIT);
    expect(commit).toContain(CAPABLE_MARK);
    expect(commit).toContain(CAPABLE_COMMIT);
    expect(commit).not.toContain('evidence:');
    expect(manifestOf(dir).skills.capabilityTier).toBe('capable');
  });

  it('init -y without a tier uses standard, says so, and records no tier', () => {
    const dir = bareProject('init-default');
    const r = run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('Capability layer: standard (the default');
    expect(skillMd(dir, TDD)).not.toContain('uds:capability-layer');
    expect(manifestOf(dir).skills).not.toHaveProperty('capabilityTier');
    expect(manifestOf(dir).skills).not.toHaveProperty('capabilityTierSource');
  });

  it('init refuses an unknown tier before writing anything', () => {
    const dir = bareProject('init-bad-tier');
    const r = run(['init', '-y', '--skills-location', 'project', '--capability-tier', 'turbo'], dir);
    expect(r.status).toBe(1);
    expect(r.text).toContain('Unknown capability layer "turbo"');
    expect(existsSync(join(dir, '.standards'))).toBe(false);
    expect(existsSync(join(dir, '.claude', 'skills'))).toBe(false);
  });

  it('init takes the tier from capability_tier in .uds/install.yaml', () => {
    const dir = bareProject('init-install-yaml');
    mkdirSync(join(dir, '.uds'), { recursive: true });
    writeFileSync(join(dir, '.uds', 'install.yaml'), 'capability_tier: fast\n');
    const r = run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], dir);
    expect(r.status, r.text).toBe(0);
    expect(skillMd(dir, TDD)).toContain(FAST_TDD);
    expect(manifestOf(dir).skills.capabilityTierSource).toBe('install-yaml');
  });

  it('init takes the tier from a calibration label whatever the model is called, and a model setting alone decides nothing', () => {
    // A tool's settings name a model; with no label that name must not pick a tier.
    mkdirSync(join(home.home, '.claude'), { recursive: true });
    writeFileSync(join(home.home, '.claude', 'settings.json'), JSON.stringify({ model: 'made-up-vendor-giant-9', env: { SECRET_TOKEN: 'must-not-appear' } }));
    try {
      const without = bareProject('init-model-only');
      const r1 = run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], without);
      expect(r1.status, r1.text).toBe(0);
      expect(skillMd(without, TDD)).not.toContain(FAST_TDD);
      expect(r1.text).not.toContain('must-not-appear');

      // With a label measured on a local model nobody has heard of, the label decides.
      const labelled = bareProject('init-label');
      mkdirSync(join(labelled, '.uds'), { recursive: true });
      writeFileSync(join(labelled, '.uds', 'model-calibration.yaml'), 'tier: fast\nmodel: my-basement-model-7b\ncalibrated_at: 2026-12-01\n');
      const r2 = run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], labelled);
      expect(r2.status, r2.text).toBe(0);
      expect(skillMd(labelled, TDD)).toContain(FAST_TDD);
      expect(manifestOf(labelled).skills.capabilityTierSource).toBe('calibration');
    } finally {
      rmSync(join(home.home, '.claude'), { recursive: true, force: true });
    }
  });

  it('a skill with no overlay installs identically at every tier, and the shipped skills have no overlay yet', () => {
    // The shipped tree: no skill carries a `tiers/` folder (overlays are empty by default).
    const shippedWithTiers = readdirSync(REAL_SKILLS, { withFileTypes: true })
      .filter((e) => e.isDirectory() && existsSync(join(REAL_SKILLS, e.name, 'tiers')));
    expect(shippedWithTiers.map((e) => e.name)).toEqual([]);

    const trees = ['fast', 'standard', 'capable'].map((tier) => {
      const dir = initialised(`identical-${tier}`, ['--capability-tier', tier], { skills: null });
      return treeOf(join(dir, '.claude', 'skills'));
    });
    const names = Object.keys(trees[0]).filter((f) => !f.endsWith('.manifest.json'));
    expect(names.length).toBeGreaterThan(100); // the harness really compared skill files
    for (const other of trees.slice(1)) {
      for (const f of names) expect(other[f], f).toBe(trees[0][f]);
    }
    // ...and with the fixture tree, the skill that has no overlay is the same at fast and capable
    const fast = initialised('identical-fixture-fast', ['--capability-tier', 'fast']);
    const capable = initialised('identical-fixture-capable', ['--capability-tier', 'capable']);
    expect(skillMd(fast, PLAIN)).toBe(skillMd(capable, PLAIN));
  });
});

describe('XSPEC-500 R3: update --plan lists a change of tier, --apply applies it', () => {
  it('update --plan lists the tier change and the skills it rewrites, and writes nothing', () => {
    const dir = initialised('plan-fast', ['--capability-tier', 'fast']);
    const before = { md: skillMd(dir, TDD), manifest: readFileSync(join(dir, MANIFEST), 'utf8') };
    const r = run(['update', '--plan', '--capability-tier', 'capable'], dir);
    expect(r.status, r.text).toBe(0);
    expect(r.text).toContain('Capability layer: fast → capable  (from --capability-tier)');
    expect(r.text).toContain(`Will rewrite 2 skill(s): ${COMMIT}, ${TDD}`);
    // the command it prints applies exactly this plan
    expect(r.text).toContain('uds update --apply --capability-tier capable');
    // nothing was written
    expect(skillMd(dir, TDD)).toBe(before.md);
    expect(readFileSync(join(dir, MANIFEST), 'utf8')).toBe(before.manifest);
  });

  it('update --apply moves the installed skills to the new tier and records it', () => {
    const dir = initialised('apply-fast-to-capable', ['--capability-tier', 'fast']);
    expect(skillMd(dir, TDD)).toContain(FAST_TDD);
    const r = run(['update', '--apply', '--yes', '--capability-tier', 'capable'], dir);
    expect(r.status, r.text).toBe(0);
    expect(skillMd(dir, TDD)).not.toContain('FAST-LAYER');
    expect(skillMd(dir, COMMIT)).toContain(CAPABLE_COMMIT);
    expect(manifestOf(dir).skills.capabilityTier).toBe('capable');
    // the plan is now empty: what the planner hashes is what the installer wrote
    const replan = run(['update', '--plan'], dir);
    expect(replan.text).toContain('No changes needed. Everything is up to date.');
    // and what `uds check` compares against is what was written
    const check = run(['check'], dir);
    expect(check.text).toContain('All skill files intact');
    expect(check.text).toContain('Project is compliant with standards');
  });

  it('update --apply records a change of tier even when no skill text changes', () => {
    // The shipped skills have no overlay, so fast -> capable rewrites nothing; the choice must still be kept.
    const dir = initialised('apply-no-rewrite', ['--capability-tier', 'fast'], { skills: null });
    const plan = run(['update', '--plan', '--capability-tier', 'capable'], dir, { skills: null });
    expect(plan.text).toContain('Capability layer: fast → capable');
    expect(plan.text).toContain('No skill text changes');
    const r = run(['update', '--apply', '--yes', '--capability-tier', 'capable'], dir, { skills: null });
    expect(r.status, r.text).toBe(0);
    expect(manifestOf(dir).skills.capabilityTier).toBe('capable');
    // asked again, there is nothing left to change
    const again = run(['update', '--plan', '--capability-tier', 'capable'], dir, { skills: null });
    expect(again.text).not.toContain('Capability layer: fast');
  });

  it('a new calibration label is a pending change that --plan lists and plain update only names', () => {
    const dir = initialised('label-after-init', ['--capability-tier', 'capable']);
    mkdirSync(join(dir, '.uds'), { recursive: true });
    writeFileSync(join(dir, '.uds', 'model-calibration.yaml'), 'tier: fast\nmodel: my-basement-model-7b\ncalibrated_at: 2020-01-01\n');
    const plan = run(['update', '--plan'], dir);
    expect(plan.text).toContain('Capability layer: capable → fast  (from calibration label)');
    expect(plan.text).toContain(TDD);
    expect(plan.text).toMatch(/calibration label .* is \d+ days old \(model: my-basement-model-7b\)/);
    // a plain update does not execute a plan; it says there is one waiting, and changes nothing
    const plain = run(['update', '--offline', '--yes'], dir);
    expect(plain.text).toContain('Capability layer change pending: capable → fast');
    expect(skillMd(dir, TDD)).not.toContain(FAST_TDD);
    // --apply takes it
    const apply = run(['update', '--apply', '--yes'], dir);
    expect(apply.status, apply.text).toBe(0);
    expect(skillMd(dir, TDD)).toContain(FAST_TDD);
  });

  it('a calibration label measured on another model than the tool is set to is flagged in the plan', () => {
    mkdirSync(join(home.home, '.gemini'), { recursive: true });
    writeFileSync(join(home.home, '.gemini', 'settings.json'), JSON.stringify({ model: { name: 'made-up-gemini-like-3' }, theme: 'dark' }));
    try {
      const dir = initialised('label-mismatch', ['--capability-tier', 'capable']);
      mkdirSync(join(dir, '.uds'), { recursive: true });
      writeFileSync(join(dir, '.uds', 'model-calibration.yaml'), 'tier: fast\nmodel: my-basement-model-7b\ncalibrated_at: 2026-12-01\n');
      const plan = run(['update', '--plan'], dir);
      expect(plan.text).toContain('was measured on "my-basement-model-7b", but gemini-cli is set to "made-up-gemini-like-3"');
    } finally {
      rmSync(join(home.home, '.gemini'), { recursive: true, force: true });
    }
  });

  it('update rejects an unknown tier, and ignores --capability-tier when it is not planning or applying', () => {
    const dir = initialised('update-bad-tier', ['--capability-tier', 'fast']);
    const bad = run(['update', '--plan', '--capability-tier', 'turbo'], dir);
    expect(bad.status).toBe(1);
    expect(bad.text).toContain('Unknown capability layer "turbo"');
    const ignored = run(['update', '--offline', '--yes', '--capability-tier', 'capable'], dir);
    expect(ignored.text).toContain('--capability-tier only takes effect with --plan or --apply');
    expect(manifestOf(dir).skills.capabilityTier).toBe('fast');
  });

  it('a project that never chose a tier gets a plan with nothing about tiers in it', () => {
    const dir = bareProject('no-tier-plan');
    expect(run(['init', '-y', '--skills-location', 'project', '--format', 'ai'], dir).status).toBe(0);
    const plan = run(['update', '--plan'], dir);
    expect(plan.status, plan.text).toBe(0);
    expect(plan.text).not.toMatch(/capability layer/i);
  });
});

describe('XSPEC-500 R4 (storage): the adopter\'s own overlay is never overwritten by an update', () => {
  const LOCAL_FILE = `---\nevidence:\n  - section: two-sentences\n    tier: fast\n    model: my-basement-model-7b\n    before: 0.61\n    after: 0.83\n    measured_at: 2026-12-02\n---\n${LOCAL_TEXT}\n`;

  /** A project at `tier` with the adopter's overlay for the tdd skill, and the exact bytes written. */
  function withLocalOverlay(name, tier) {
    const dir = initialised(name, ['--capability-tier', tier]);
    mkdirSync(join(dir, '.uds', 'skill-overlays'), { recursive: true });
    writeFileSync(localOverlayFile(dir), LOCAL_FILE);
    return dir;
  }

  it('init composes nothing from a local overlay that is not there yet, and a later --apply adds body + tier + local in that order', () => {
    const dir = withLocalOverlay('local-apply-order', 'fast');
    expect(skillMd(dir, TDD)).not.toContain(LOCAL_TEXT); // written after init: not installed until an update
    const r = run(['update', '--apply', '--yes'], dir);
    expect(r.status, r.text).toBe(0);
    const text = skillMd(dir, TDD);
    expect(text).toContain(LOCAL_MARK);
    expect(text).toContain(LOCAL_TEXT);
    expect(text).not.toContain('evidence:'); // metadata is not sent to the model
    expect(text.indexOf(FAST_TDD)).toBeGreaterThan(0);
    expect(text.indexOf(LOCAL_TEXT)).toBeGreaterThan(text.indexOf(FAST_TDD)); // local comes last
    // the plan hashes what the installer wrote: asked again, it has nothing to rewrite
    const replan = run(['update', '--plan'], dir);
    expect(replan.status, replan.text).toBe(0);
    expect(replan.text).toContain('No changes needed. Everything is up to date.');
  });

  const paths = [
    ['update --apply', ['update', '--apply', '--yes']],
    ['update --force', ['update', '--force', '--yes']],
    ['update --apply --skills', ['update', '--apply', '--skills', '--yes']],
    ['update --skills after an older skills version was recorded', ['update', '--skills', '--yes', '--offline']]
  ];
  for (const [label, args] of paths) {
    it(`the local overlay file and its text in the installed skill survive ${label}`, () => {
      const dir = withLocalOverlay(`local-survives-${label.replace(/\W+/g, '-')}`, 'fast');
      // make the installed skill drift so the update has something to rewrite
      writeFileSync(join(dir, '.claude', 'skills', TDD, 'SKILL.md'), 'edited by hand\n');
      if (label.includes('older skills version')) {
        const m = manifestOf(dir);
        m.skills.version = '6.0.0';
        writeFileSync(join(dir, MANIFEST), JSON.stringify(m, null, 2));
        const sm = join(dir, '.claude', 'skills', '.manifest.json');
        writeFileSync(sm, JSON.stringify({ ...JSON.parse(readFileSync(sm, 'utf8')), version: '6.0.0' }));
      }
      const r = run(args, dir);
      expect(r.status, r.text).toBe(0);
      // the adopter's file is byte for byte what they wrote
      expect(readFileSync(localOverlayFile(dir), 'utf8')).toBe(LOCAL_FILE);
      // and the skill that was rewritten carries it
      const text = skillMd(dir, TDD);
      expect(text).not.toBe('edited by hand\n');
      expect(text).toContain(LOCAL_TEXT);
      expect(text).toContain(FAST_TDD);
    });
  }

  it('a skill added back with update --add-skill (an install path outside the reconciler) is composed with the tier layer and the local overlay', () => {
    const dir = withLocalOverlay('local-add-skill', 'fast');
    expect(run(['update', '--remove-skill', TDD, '--yes'], dir).status).toBe(0);
    expect(existsSync(join(dir, '.claude', 'skills', TDD, 'SKILL.md'))).toBe(false);
    const r = run(['update', '--add-skill', TDD, '--yes'], dir);
    expect(r.status, r.text).toBe(0);
    const text = skillMd(dir, TDD);
    expect(text).toContain(FAST_TDD);
    expect(text).toContain(LOCAL_TEXT);
    expect(text.indexOf(LOCAL_TEXT)).toBeGreaterThan(text.indexOf(FAST_TDD));
    expect(readFileSync(localOverlayFile(dir), 'utf8')).toBe(LOCAL_FILE);
  });

  it('a tier change keeps the local overlay and still puts it last', () => {
    const dir = withLocalOverlay('local-with-tier-change', 'fast');
    expect(run(['update', '--apply', '--yes'], dir).status).toBe(0);
    const r = run(['update', '--apply', '--yes', '--capability-tier', 'capable'], dir);
    expect(r.status, r.text).toBe(0);
    const text = skillMd(dir, TDD);
    expect(text).not.toContain('FAST-LAYER');
    expect(text).toContain(LOCAL_TEXT);
    expect(readFileSync(localOverlayFile(dir), 'utf8')).toBe(LOCAL_FILE);
    // the plan for that change said the local overlay is kept
    const dir2 = withLocalOverlay('local-plan-note', 'fast');
    expect(run(['update', '--plan', '--capability-tier', 'capable'], dir2).text).toContain('Your own overlays in .uds/skill-overlays/ are kept');
  });
});
