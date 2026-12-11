/**
 * Quickstart Command - Interactive workflow guide
 *
 * Reduces cognitive load by guiding users to common workflow paths.
 *
 * ⚠️ Every `cmd` that starts with `uds ` MUST be a command this CLI actually
 * registers, with flags it actually accepts. This is the one place whose entire
 * job is "find the right commands quickly", so a wrong entry here does the exact
 * opposite of what the command exists for.
 *
 * 2026-08-19: four entries pointed at things that do not exist — `uds lint`
 * (twice), `uds sync` (twice, one of them the sole content of a whole
 * workflow), `uds check --spec-size`, and `uds spec create --boost`. Verify with
 * `uds <cmd> --definitely-not-a-real-flag` and look for "unknown command";
 * `uds <cmd> --help` is NOT a valid check — commander prints the general help
 * for an unknown command instead of erroring, so --help reports every name as
 * valid.
 *
 * @module commands/quickstart
 */

import chalk from 'chalk';
import { select } from '@inquirer/prompts';
import { isPromptClosed } from '../utils/prompt-closed.js';
import { messages, t } from '../i18n/messages.js';

/**
 * What each workflow runs, in order. A string is a command UDS really registers and is shown as written in every language;
 * `null` is a step that is guidance rather than a command (it prints as a shell comment) and takes its words from the
 * message table. Everything a person reads (names, descriptions, what a step is for, the tip) is in
 * `commands.quickstart` of src/i18n/messages.js, in each display language (issue #344).
 */
const WORKFLOW_COMMANDS = {
  microSpec: ['uds spec create "your feature"', 'uds spec confirm SPEC-XXX', null, 'uds spec archive SPEC-XXX'],
  fullSdd: [null, 'uds spec create "your feature" --scope fullstack', 'uds spec confirm SPEC-XXX', null],
  tdd: [null, null, null, null],
  health: ['uds check', 'uds check --i18n', 'uds audit'],
};

/** The workflows written in the language of `text` (a `commands.quickstart` table): `{ name, description, steps: [{ cmd, desc }] }`. */
function buildWorkflows(text) {
  return Object.entries(WORKFLOW_COMMANDS).map(([id, commands]) => ({
    id,
    name: text.workflows[id].name,
    description: text.workflows[id].description,
    steps: commands.map((cmd, i) => {
      const step = text.workflows[id].steps[i];
      return { cmd: cmd ?? `# ${step.comment}`, desc: step.desc };
    }),
  }));
}

/** The workflows in English (the language the commands were written in). */
export const WORKFLOWS = buildWorkflows(messages.en.commands.quickstart);

/** Print one workflow: its name, what it is for, and its numbered commands. */
function printWorkflow(workflow) {
  console.log(chalk.bold(`\n${workflow.name}\n`));
  console.log(chalk.gray(`${workflow.description}\n`));

  for (let i = 0; i < workflow.steps.length; i++) {
    const step = workflow.steps[i];
    console.log(`  ${chalk.cyan(`${i + 1}.`)} ${chalk.yellow(step.cmd)}`);
    console.log(`     ${chalk.gray(step.desc)}\n`);
  }
}

/**
 * Execute the quickstart command
 */
export async function quickstartCommand() {
  const text = t().commands.quickstart; // wire:quickstart-follows-ui-language
  const workflows = buildWorkflows(text);

  console.log(chalk.bold(`\n${text.title}\n`));
  console.log(chalk.gray(`${text.intro}\n`));

  const choices = workflows.map((w, i) => ({
    name: `${w.name}`,
    value: i,
    description: w.description,
  }));

  let selected;
  try {
    selected = await select({
      message: text.prompt,
      choices,
    });
  } catch (promptError) {
    if (!isPromptClosed(promptError)) throw promptError;
    // Nothing can answer (not a terminal: an AI assistant, CI, a pipe). The guide's whole job is to show the commands, so show all of them
    // rather than a stack trace and an exit code of 0.
    console.log(chalk.gray(text.notATerminal));
    for (const workflow of workflows) printWorkflow(workflow);
    console.log(chalk.gray(`${text.tipAll}\n`));
    return;
  }

  printWorkflow(workflows[selected]);

  console.log(chalk.gray(`${text.tipOne}\n`));
}
