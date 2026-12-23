/**
 * `uds init --no-agents-md`: the project's root AGENTS.md is the adopter's, and UDS neither creates nor rewrites it.
 *
 * The choice is recorded as `agentsMd: "off"` in `.standards/manifest.json`, so it holds for `uds update`,
 * `uds config` and the other commands that regenerate integration files. It is about the ROOT file only:
 * `.agents/AGENTS.md` (Antigravity's instruction file) is a different file.
 *
 * @module utils/agents-md-choice
 */

import { readFileSync } from 'fs';
import { join } from 'path';

export const ROOT_AGENTS_MD = 'AGENTS.md';

/**
 * @param {string} projectPath
 * @param {{agentsMdOff?: boolean}} [config] - `uds init` passes it: the manifest is not written yet at that point
 * @returns {boolean} true when the root AGENTS.md must be left alone
 */
export function agentsMdOff(projectPath, config = {}) {
  if (config.agentsMdOff) return true;
  try {
    return JSON.parse(readFileSync(join(projectPath, '.standards', 'manifest.json'), 'utf-8')).agentsMd === 'off';
  } catch {
    return false; // no manifest, or one that cannot be read: nothing was chosen
  }
}
