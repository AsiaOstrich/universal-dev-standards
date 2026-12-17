import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock @inquirer/prompts
vi.mock('@inquirer/prompts', () => ({
  select: vi.fn(),
}));

// Mock chalk to pass through
vi.mock('chalk', () => {
  const passthrough = (s) => s;
  passthrough.red = passthrough;
  passthrough.green = passthrough;
  passthrough.yellow = passthrough;
  passthrough.cyan = passthrough;
  passthrough.gray = passthrough;
  passthrough.bold = passthrough;
  return { default: passthrough };
});

import { select } from '@inquirer/prompts';
import { quickstartCommand } from '../../src/commands/quickstart.js';
import { messages } from '../../src/i18n/messages.js';

describe('quickstartCommand', () => {
  let consoleSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('should display interactive menu and show selected workflow steps', async () => {
    // Arrange — user selects first workflow
    select.mockResolvedValue(0);

    // Act
    await quickstartCommand();

    // Assert — select was called with choices
    expect(select).toHaveBeenCalledTimes(1);
    const selectArg = select.mock.calls[0][0];
    expect(selectArg.choices.length).toBeGreaterThanOrEqual(3);

    // Assert — workflow steps are printed
    const output = consoleSpy.mock.calls.map(c => c.join(' ')).join('\n');
    expect(output).toContain(messages.en.commands.quickstart.workflows.microSpec.name);
    // Should contain step commands
    for (const cmd of ['uds spec create "your feature"', 'uds spec confirm SPEC-XXX', 'uds spec archive SPEC-XXX']) {
      expect(output).toContain(cmd);
    }
  });

  it('should display steps for each selectable workflow', async () => {
    // Test second workflow
    select.mockResolvedValue(1);

    await quickstartCommand();

    const output = consoleSpy.mock.calls.map(c => c.join(' ')).join('\n');
    expect(output).toContain(messages.en.commands.quickstart.workflows.fullSdd.name);
    for (const cmd of ['uds spec create "your feature" --scope fullstack', 'uds spec confirm SPEC-XXX']) {
      expect(output).toContain(cmd);
    }
  });

  it('should show step numbers', async () => {
    // Arrange
    select.mockResolvedValue(0);

    // Act
    await quickstartCommand();

    // Assert — step numbers (1., 2., etc.) are present
    const output = consoleSpy.mock.calls.map(c => c.join(' ')).join('\n');
    expect(output).toContain('1.');
    expect(output).toContain('2.');
  });
});
