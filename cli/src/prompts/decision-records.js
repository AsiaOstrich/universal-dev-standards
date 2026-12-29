import { select } from '@inquirer/prompts';
import { DECISION_LEVELS, DEFAULT_DECISION_LEVEL } from '../utils/decision-records-choice.js';
import { t } from '../i18n/messages.js';

/**
 * Ask how much an architecture decision record must say about being wrong.
 *
 * @param {string} [current] - the level in effect now, offered as the default answer
 * @returns {Promise<'off'|'hard-to-reverse'|'every'>}
 */
export async function promptDecisionLevel(current = DEFAULT_DECISION_LEVEL) {
  const msg = t().decisionRecords;
  return select({
    message: msg.askTitle,
    default: current,
    choices: DECISION_LEVELS.map((level) => ({ name: msg.levels[level], value: level }))
  });
}
