/**
 * Capability layers for skills (XSPEC-500 R1, R3, R4).
 *
 * A skill is one shared BODY (`skills/<name>/SKILL.md`) plus, optionally, one overlay per CAPABILITY TIER
 * (`skills/<name>/tiers/fast.md`, `standard.md`, `capable.md`). The three tiers are the ones in
 * `core/model-selection.md`; the key is the tier, never a vendor or a model name. An overlay that is not there is
 * an empty overlay, and a skill with no overlay installs byte for byte as it did before this module existed.
 *
 * What an install writes is  body + tier overlay + local overlay, in that order:
 *
 *   body           the skill's SKILL.md (locale file where there is one, the English one otherwise)
 *   tier overlay   `tiers/<tier>.md` beside it (locale pack first, English otherwise); UDS ships it
 *   local overlay  the adopter's own rewrite, `.uds/skill-overlays/<skill>.md`; the installer (`uds init`, `uds update`) NEVER replaces or deletes it. Only `uds skill-rewrite` writes it, when the adopter runs it, and not over a file that is there without `--replace`
 *
 * Why the local overlay lives under `.uds/` and not in the installed skill folder: the installer prunes every
 * top-level file in an installed skill folder it does not ship (`installSingleSkill`), so a file kept there would be
 * deleted by the next `uds update`.
 *
 * Both kinds of overlay file may start with a YAML front matter block. It is metadata for tooling (the measurement
 * evidence of R4/R5, see `OVERLAY_EVIDENCE_FIELDS`), is never sent to the model, and is cut off before composing.
 *
 * This module imports Node built-ins and `js-yaml` only, so the installer, the planner and the tests can all reach it.
 */

import { existsSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import * as yaml from 'js-yaml';

/** The three tiers of `core/model-selection.md`, weakest first. */
export const CAPABILITY_TIERS = Object.freeze(['fast', 'standard', 'capable']);

/** The tier of a project that never chose one. Its overlays are empty unless a skill ships a `tiers/standard.md`. */
export const DEFAULT_CAPABILITY_TIER = 'standard';

/** Where the adopter's own overlays live, relative to a `.uds` folder. */
export const LOCAL_OVERLAY_SUBDIR = 'skill-overlays';

/** The folder inside a skill that holds its tier overlays. */
export const TIER_OVERLAY_DIR = 'tiers';

/**
 * The fields one piece of measurement evidence carries in an overlay's front matter (`evidence:` list). The
 * command that writes them (R4) and the guard that reads them (R5) are not part of this release; the fields are
 * fixed here so overlays written now stay readable by them. `null` means "not measured yet".
 *
 *   section      which part of the overlay this entry vouches for (a heading or an id the author chose)
 *   tier         the tier the measurement was made on
 *   model        the model identification the calibration label carried
 *   before       calibration score without the section (0..1), or null
 *   after        calibration score with the section (0..1), or null
 *   measured_at  ISO date of the measurement, or null
 */
export const OVERLAY_EVIDENCE_FIELDS = Object.freeze(['section', 'tier', 'model', 'before', 'after', 'measured_at']);

/**
 * Turn what a person typed into a tier, or null.
 * @param {unknown} value
 * @returns {'fast'|'standard'|'capable'|null}
 */
export function parseCapabilityTier(value) {
  if (typeof value !== 'string') return null;
  const tier = value.trim().toLowerCase();
  return CAPABILITY_TIERS.includes(tier) ? tier : null;
}

/**
 * The tier a manifest records. A manifest written before this feature records none: that reads as the default.
 * @param {Object|null|undefined} manifest
 * @returns {'fast'|'standard'|'capable'}
 */
export function capabilityTierOfManifest(manifest) {
  return parseCapabilityTier(manifest?.skills?.capabilityTier) || DEFAULT_CAPABILITY_TIER;
}

/**
 * A copy of `manifest` with the capability tier recorded (the same shape as `withAddedStandards`: plan and apply
 * both work from this copy, and the executor writes it back after it has taken its backup). Returns the manifest
 * itself when there is nothing to change, so a project that never chose a tier keeps a manifest with no new keys.
 *
 * @param {Object} manifest
 * @param {string|null|undefined} tier - null/undefined = leave as is
 * @param {string} [source] - where the choice came from (`flag`, `install-yaml`, `calibration`, `asked`, `default`)
 * @returns {Object}
 */
export function withCapabilityTier(manifest, tier, source) {
  const wanted = parseCapabilityTier(tier);
  if (!manifest || !wanted) return manifest;
  const recorded = parseCapabilityTier(manifest.skills?.capabilityTier);
  if (recorded === wanted || (!recorded && wanted === DEFAULT_CAPABILITY_TIER)) return manifest;
  return {
    ...manifest,
    skills: {
      ...manifest.skills,
      capabilityTier: wanted,
      ...(source ? { capabilityTierSource: source } : {})
    }
  };
}

/**
 * Cut an optional front matter block off a layer file.
 *
 * @param {string} raw - file content
 * @returns {{ body: string, meta: Object|null, metaError: string|null }}
 *   `meta` is the parsed front matter (null when there is none, or it is not valid YAML; `metaError` says which).
 */
export function splitLayerFile(raw) {
  const whole = String(raw ?? '');
  const text = whole.charCodeAt(0) === 0xfeff ? whole.slice(1) : whole;
  const match = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  if (!match) return { body: text, meta: null, metaError: null };
  try {
    const meta = yaml.load(match[1]);
    return { body: match[2], meta: meta && typeof meta === 'object' ? meta : null, metaError: null };
  } catch (error) {
    return { body: match[2], meta: null, metaError: error.message };
  }
}

/**
 * Read one overlay file. A missing file, an unreadable one and one that holds only white space all read as
 * "empty", which is what an overlay is by default.
 *
 * @param {string|null} filePath
 * @returns {{ text: string, meta: Object|null, metaError: string|null }}
 */
export function readLayerFile(filePath) {
  const empty = { text: '', meta: null, metaError: null };
  if (!filePath || !existsSync(filePath)) return empty;
  try {
    if (!statSync(filePath).isFile()) return empty;
    const { body, meta, metaError } = splitLayerFile(readFileSync(filePath, 'utf-8'));
    return { text: body.trim(), meta, metaError };
  } catch {
    return empty;
  }
}

/**
 * The tier overlay of one skill: the locale pack's file where it has one, the English one otherwise (per file,
 * the way every other skill file falls back).
 *
 * @param {string} tier
 * @param {string[]} sourceDirs - skill folders to look in, most specific first (locale pack, then English)
 * @returns {string} overlay text, '' when none is shipped
 */
export function readTierOverlay(tier, sourceDirs) {
  const wanted = parseCapabilityTier(tier);
  if (!wanted) return '';
  for (const dir of sourceDirs) {
    const { text } = readLayerFile(join(dir, TIER_OVERLAY_DIR, `${wanted}.md`));
    if (text) return text;
  }
  return '';
}

/**
 * Where the adopter's own overlays are kept for an install.
 *   project-level install -> `<project>/.uds`
 *   user-level install    -> `~/.uds`
 *
 * @param {Object} args
 * @param {string|null} [args.projectPath]
 * @param {string} [args.level] - 'project' | 'user'
 * @param {string} [args.home]
 * @returns {string|null} the `.uds` folder, or null when the install has no place for one
 */
export function localOverlayRoot({ projectPath = null, level = 'project', home = homedir() } = {}) {
  if (level === 'user') return home ? join(home, '.uds') : null;
  return projectPath ? join(projectPath, '.uds') : null;
}

/** The path of one skill's local overlay under a `.uds` folder. `skillName` is the skill's FOLDER name. */
export function localOverlayPath(udsRoot, skillName) {
  return udsRoot ? join(udsRoot, LOCAL_OVERLAY_SUBDIR, `${skillName}.md`) : null;
}

/**
 * Read one skill's local overlay.
 * @param {string|null} udsRoot
 * @param {string} skillName - folder name
 * @returns {{ text: string, meta: Object|null, metaError: string|null, path: string|null }}
 */
export function readLocalOverlay(udsRoot, skillName) {
  const path = localOverlayPath(udsRoot, skillName);
  return { ...readLayerFile(path), path };
}

/**
 * Append overlays to a skill body. With nothing to append the body is returned untouched, which is the whole
 * "a skill without overlays installs exactly as before" guarantee.
 *
 * Each overlay is introduced by an HTML comment naming where it came from, so a reader of the installed file (and
 * `uds check`) can tell which text is UDS's body, which is a tier overlay and which is the adopter's own.
 *
 * @param {string} body - the SKILL.md content
 * @param {Array<{ label: string, text: string }>} layers - in order; empty texts are skipped
 * @returns {string}
 */
export function composeSkillText(body, layers) {
  const present = (layers || []).filter((layer) => layer && typeof layer.text === 'string' && layer.text.trim() !== '');
  if (present.length === 0) return body;
  let out = body.replace(/\s+$/, '') + '\n';
  for (const layer of present) {
    out += `\n<!-- uds:${layer.label} -->\n${layer.text.trim()}\n`;
  }
  return out;
}
