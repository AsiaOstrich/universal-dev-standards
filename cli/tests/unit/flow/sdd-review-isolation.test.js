// DEC-138 L1 + L2: spec review runs in an isolated reviewer context, and the review loop has a stop rule.
// Both tests read the files UDS actually ships (flows/sdd.flow.yaml, skills/spec-driven-dev/SKILL.md).
// This repo has no flow loader or executor (flows are run by the adoption layer), so L1 parses the shipped YAML
// with js-yaml and reads the `review` step back as data; L2 reads the Spec Review Loop section of the skill.
// Expected numbers (2 consecutive clean rounds, 5 rounds) are written here by hand, not derived from the shipped files.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { load as parseYaml } from 'js-yaml';

const REPO_ROOT = resolve(__dirname, '../../../..');
const FLOW_FILE = resolve(REPO_ROOT, 'flows/sdd.flow.yaml');
const SKILL_FILE = resolve(REPO_ROOT, 'skills/spec-driven-dev/SKILL.md');

function reviewStep() {
  const flow = parseYaml(readFileSync(FLOW_FILE, 'utf-8'));
  const matches = flow.phases.filter((p) => p.id === 'review');
  expect(matches).toHaveLength(1);
  return matches[0];
}

// The body of the "## Spec Review Loop" section: from its heading to the next level-2 heading.
function reviewLoopSection() {
  const lines = readFileSync(SKILL_FILE, 'utf-8').split(/\r?\n/);
  const start = lines.findIndex((l) => /^## Spec Review Loop\b/.test(l));
  expect(start).toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n');
}

describe('DEC-138: isolated spec review', () => {
  it('the sdd flow review step requires an isolated reviewer context, and a review run in the drafting context is reported as degraded, never as passed', () => {
    const review = reviewStep();
    const iso = review.isolation;

    // The review step must demand an isolated reviewer context.
    expect(iso).toBeDefined();
    expect(iso.required).toBe(true);
    expect(iso.reviewer_context).toBe('isolated');

    // The reviewer gets the spec and what it cites, and never the drafting conversation or the project instruction files.
    expect(iso.reviewer_receives).toEqual(['spec_document', 'files_cited_by_spec']);
    expect(iso.reviewer_must_not_receive).toEqual(
      expect.arrayContaining(['drafting_conversation', 'project_instruction_files'])
    );
    expect(iso.reviewer_receives).not.toContain('drafting_conversation');

    // First output is a restatement of what the spec proposes.
    expect(iso.first_output).toBe('restatement');

    // A review run in the drafting context is reported as degraded, and degraded is a state that can never pass.
    expect(iso.result_when.drafting_context).toBe('degraded');
    expect(iso.never_pass_states).toContain('degraded');
    // A reviewer that did not run is "not_executed", not zero findings.
    expect(iso.result_when.reviewer_did_not_run).toBe('not_executed');
    expect(iso.never_pass_states).toContain('not_executed');

    // Every condition other than a completed isolated review resolves to a state that is in never_pass_states.
    for (const [condition, state] of Object.entries(iso.result_when)) {
      if (condition === 'isolated_reviewer_completed') continue;
      expect(iso.never_pass_states, `condition ${condition} -> ${state}`).toContain(state);
    }

    // The human gate that follows the review says a degraded review is not a pass.
    expect(review.prompt).toMatch(/degraded/);
  });

  it('the spec review loop stops only after two consecutive clean rounds or five rounds, and an author rejection without evidence the reviewer can read does not settle a finding', () => {
    const section = reviewLoopSection();

    // Stop rule: two consecutive clean rounds, or five rounds; one clean round is not enough.
    expect(section).toMatch(/stops only after two consecutive clean rounds, or after five rounds/);
    expect(section).toMatch(/One clean round is not enough/);
    expect(section).not.toMatch(/stops after (one|a single) clean round/i);

    // Reaching the cap with open findings is not a pass.
    expect(section).toMatch(/five rounds with findings still open is not a pass/);

    // Rejecting a finding needs evidence the reviewer can read; "I did it on purpose" does not count,
    // and without such evidence the finding stays open and goes to a human.
    expect(section).toMatch(/reject a finding only by citing evidence the reviewer can read/);
    expect(section).toMatch(/"I did it on purpose"/);
    expect(section).toMatch(/the finding stays open and goes to a human to decide/);

    // A comprehension gap may not be rejected at all.
    expect(section).toMatch(/comprehension gap may not be rejected by the author/);
  });
});
