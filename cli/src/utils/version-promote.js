/**
 * Version Promote Utilities
 * SPEC-RELEASE-01: Manual Deployment Release Mode
 * AC-2: RC Version Lifecycle, AC-3: RC Promotion to Stable
 */

const RC_VERSION_REGEX = /^v?(\d+)\.(\d+)\.(\d+)-rc\.(\d+)$/;
const SEMVER_REGEX = /^v?(\d+)\.(\d+)\.(\d+)(-[a-zA-Z]+\.\d+)?$/;
const STABLE_VERSION_REGEX = /^v?(\d+)\.(\d+)\.(\d+)$/;

/**
 * True if `version` is a valid stable semver (X.Y.Z, optional leading v),
 * with no pre-release suffix. Used to validate `uds release promote` targets.
 */
export function isStableVersion(version) {
  return typeof version === 'string' && STABLE_VERSION_REGEX.test(version);
}

/**
 * Parse an RC version string into its components.
 * Returns null for valid non-RC semver, throws for invalid format.
 */
export function parseRCVersion(version) {
  const rcMatch = version.match(RC_VERSION_REGEX);
  if (rcMatch) {
    return {
      major: Number(rcMatch[1]),
      minor: Number(rcMatch[2]),
      patch: Number(rcMatch[3]),
      preRelease: 'rc',
      preReleaseNumber: Number(rcMatch[4]),
    };
  }

  // Valid semver but not RC → return null
  if (SEMVER_REGEX.test(version)) {
    return null;
  }

  throw new Error(`Invalid version format: ${version}`);
}

/**
 * Format a version string as a Git tag (add v prefix).
 */
export function formatGitTag(version) {
  if (version.startsWith('v')) return version;
  return `v${version}`;
}

