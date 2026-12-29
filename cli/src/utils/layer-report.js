/** Prints what `takeInventory` found, for `uds check --layers`. */

import chalk from 'chalk';
import { t } from '../i18n/messages.js';
import { takeInventory } from './layer-inventory.js';

const COLOUR = { running: 'green', idle: 'yellow', missing: 'yellow', 'cannot-tell': 'gray' };
const MOST_REASONS = 3;

export function printLayerInventory(projectPath, { json = false } = {}) {
  const inventory = takeInventory(projectPath);
  if (json) {
    console.log(JSON.stringify(inventory, null, 2));
    return;
  }
  const m = t().commands.layers;
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  console.log();
  console.log(chalk.bold(m.title));
  for (const { layer, state, tools, reasons } of inventory.layers) {
    const optional = layer === 4 && state === 'missing';
    console.log(`  ${layer} ${m.names[layer - 1]}: ${chalk[optional ? 'gray' : COLOUR[state]](optional ? m.optional : m.states[state])}`);
    for (const tool of tools) {
      const how = tool.calledFrom.length > 0 && layer <= 5 ? fill(m.runBy, { where: tool.calledFrom.join(', ') }) : m.states[tool.state];
      console.log(chalk.gray(`      ${tool.name}: ${how}${tool.foundIn && tool.foundIn !== tool.name ? ` [${tool.foundIn}]` : ''}`));
    }
    for (const reason of reasons.slice(0, MOST_REASONS)) console.log(chalk.gray(`      ${fill(m.reasons[reason.kind], reason)}`));
    if (reasons.length > MOST_REASONS) console.log(chalk.gray(`      ${fill(m.andMore, { count: reasons.length - MOST_REASONS })}`));
  }
  if (inventory.notLookedAt.length > 0) console.log(chalk.gray(`  ${fill(m.notLookedAt, { what: inventory.notLookedAt.join(', ') })}`));
  console.log();
}
