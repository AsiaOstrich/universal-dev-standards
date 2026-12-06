import { select } from '@inquirer/prompts';
import { CAPABILITY_TIERS, DEFAULT_CAPABILITY_TIER } from '../utils/capability-layers.js';
import { t } from '../i18n/messages.js';

/**
 * Ask which capability layer matches the model the adopter uses (XSPEC-500 R3).
 *
 * Reached only when nothing else decided the tier (no flag, no `install.yaml` entry, no calibration label). The
 * model a tool's settings name is shown by the caller as context; it is never a default here, because a model name
 * does not say what the model can do.
 *
 * @returns {Promise<'fast'|'standard'|'capable'>}
 */
export async function promptCapabilityTier() {
  const msg = t().commands.capabilityTier;
  return select({
    message: msg.askTitle,
    default: DEFAULT_CAPABILITY_TIER,
    choices: CAPABILITY_TIERS.map((tier) => ({ name: msg.tierDescriptions[tier], value: tier }))
  });
}
