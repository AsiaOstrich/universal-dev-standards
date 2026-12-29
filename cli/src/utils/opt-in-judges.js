/**
 * XSPEC-537 R1: how a project's state is judged for each row of `opt-in-features.json`.
 *
 * The registry is a JSON file and cannot hold code, so each row names its judging function (`judge`) and this table
 * holds the functions. `scripts/check-opt-in-registry.mjs` (pre-release-check) goes red for a row whose `judge` is not
 * a key here: a row nothing can judge is a row that never prints.
 *
 * A judge says one of
 *   'on'              the project has the feature (nothing is printed)
 *   'off'             the project does not have it and could turn it on (the row is printed, unless the project said
 *                     "do not ask again")
 *   'not-applicable'  there is nothing to turn on here (not a git repository, somebody else owns the hook ...); the
 *                     feature has its own messages for those states, so this says nothing
 * A judge only READS the project. `legacyDismissed(manifest)` is for a feature that recorded "the project does not want
 * it" before the registry existed: that old record counts as "do not ask again" and is not copied anywhere.
 */

import { ensureCommitMsgHook, gitHooksDisabled } from './commit-msg-hook.js';
import { layerChoices } from './layer-choice.js';
import { planLayerTwo } from './layer-install.js';

export const JUDGES = {
  // dev-platform #225 (decision 659甲, 680乙): `uds init` installs git's commit-msg hook; `uds update` does not.
  // Asks the hook installer itself, in plan mode (it writes nothing), so "off" means exactly "update would have said: not installed".
  'commit-msg-hook': {
    judge(projectPath, manifest) {
      const result = ensureCommitMsgHook(projectPath, { manifest, plan: true, installIfMissing: false });
      if (result.state === 'not-installed') return 'off';
      if (['current', 'would-update', 'would-install', 'installed', 'updated'].includes(result.state)) return 'on';
      return 'not-applicable';
    },
    legacyDismissed: (manifest) => gitHooksDisabled(manifest)
  },
  // `uds init` turns static analysis on; `uds update` only names it. A layer the user turned off is not asked about again.
  'layer-2': {
    judge(projectPath) {
      if (layerChoices(projectPath)[2] === true) return 'on';
      return planLayerTwo(projectPath).does ? 'off' : 'not-applicable';
    }
  }
};
