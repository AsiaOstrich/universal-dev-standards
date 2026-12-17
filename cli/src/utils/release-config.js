/**
 * Release Config Utilities
 * SPEC-RELEASE-01: Manual Deployment Release Mode
 * AC-1: Release Mode Configuration, AC-7: Backward Compat, AC-8: Default
 */

export const VALID_MODES = ['ci-cd', 'manual', 'hybrid'];

export const RELEASE_MODE_LABELS = { 'ci-cd': 'CI/CD', manual: 'Manual (RC)', hybrid: 'Hybrid' };

const MANUAL_MODES = ['manual', 'hybrid'];

/**
 * Generate a release config object suitable for YAML serialization.
 */
export function generateReleaseConfig(mode) {
  const config = {
    release: {
      mode,
      versioning: 'semver',
    },
  };

  if (MANUAL_MODES.includes(mode)) {
    config.release.pre_release_tag = 'rc';
    config.release.manual = {
      manifest: true,
      manifest_path: 'build-manifest.json',
      deployment_log: 'deployments.yaml',
    };
    config.release.environments = [
      { name: 'staging', type: 'testing', approval_required: false },
      { name: 'production', type: 'production', approval_required: true, requires_staging_pass: true },
    ];
  }

  return config;
}

/**
 * Resolve which release workflow features are available based on config.
 */
export function resolveReleaseWorkflow(config) {
  const mode = config?.release?.mode || 'ci-cd';
  const isManual = MANUAL_MODES.includes(mode);

  return {
    type: mode,
    hasPromote: isManual,
    hasDeploy: isManual,
    hasManifest: isManual,
  };
}
