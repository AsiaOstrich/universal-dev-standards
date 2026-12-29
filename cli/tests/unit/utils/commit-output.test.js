/** What a commit prints when the run stops half way, when there are many warnings, and when git did not start it. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createCommitOutput, holdBack, isCommitRun, nameFiles } from '../../../src/utils/commit-output.js';
import { setLanguage } from '../../../src/i18n/messages.js';

const FINE = { version: '1.0.0', files: 3, verdict: 'fine', blocked: false };
const printed = (output, end) => {
  const lines = [];
  output.print(end, (line = '') => lines.push(line));
  return lines.join('\n');
};

describe('what a commit prints', () => {
  afterEach(() => { vi.restoreAllMocks(); setLanguage('en'); });

  it('should_be_a_commit_run_only_when_git_started_uds_check_ci', () => {
    const env = { GIT_INDEX_FILE: '.git/index' };
    expect(isCommitRun({ ci: true }, env)).toBe(true);
    expect(isCommitRun({ ci: true }, {})).toBe(false);
    expect(isCommitRun({}, env)).toBe(false);
    expect(isCommitRun({ ci: true, json: true }, env)).toBe(false);
  });

  it('should_print_everything_it_held_back_when_the_check_throws', async () => {
    const seen = [];
    vi.spyOn(console, 'log').mockImplementation((line) => seen.push(line));
    const run = holdBack(createCommitOutput(), async () => { console.log('half a report'); throw new Error('stopped'); });
    await expect(run).rejects.toThrow('stopped');
    expect(seen).toEqual(['half a report']);
  });

  it('should_print_everything_when_the_check_returns_before_its_conclusion', () => {
    const output = createCommitOutput();
    output.capture('could not read the manifest');
    expect(printed(output, undefined)).toBe('could not read the manifest');
  });

  it('should_keep_project_lines_with_a_warning_sign_and_drop_the_quiet_ones', () => {
    const output = createCommitOutput();
    output.capture('Coverage: 70\n  \u001b[33m⚠ commit messages are not checked\u001b[39m\n  ✓ all well');
    output.aboutThisCommit();
    output.capture('  ✓ this commit was scanned');
    output.concluded();
    const text = printed(output, FINE);
    expect(text).toContain('commit messages are not checked');
    expect(text).toContain('this commit was scanned');
    expect(text).not.toMatch(/Coverage|all well/);
    expect(text.trim().endsWith('fine')).toBe(true);
  });

  it('should_count_every_warning_and_list_ten_per_check_when_there_are_more', () => {
    const output = createCommitOutput();
    for (let i = 0; i < 13; i++) output.warn({ check: 'stub', where: `src/${i}.js`, what: 'empty', fix: 'write it' });
    output.warn({ check: 'stub', where: 'src/0.js', what: 'empty', fix: 'write it' }); // said twice, counted once
    output.concluded();
    const text = printed(output, FINE);
    expect(text).toContain('Warnings in this commit: 13');
    expect(text.match(/^ {2}- \[stub\] src/gm)).toHaveLength(10);
    expect(text).toContain('[stub] ... and 3 more');
    expect(text).toContain('with 13 warning(s)');
    expect(text).not.toContain('fine');
  });

  it('should_name_three_files_and_count_the_rest', () => {
    expect(nameFiles(['a', 'b'])).toBe('a, b');
    expect(nameFiles(['a', 'b', 'c', 'd', 'e'])).toBe('a, b, c and 2 more');
  });
});
