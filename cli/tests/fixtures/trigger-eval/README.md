# Skill trigger-evaluation fixtures

Labelled questions for `npm run eval:trigger` (`cli/scripts/skill-trigger-eval.mjs`) and the
co-movement check `npm run check:trigger-echo` (`cli/scripts/check-trigger-eval-echo.mjs`).
Source: DEC-132 (dev-platform), landing XSPEC-378 R3.

These are UDS's own test data. They live here, not in `skills/<name>/`, because `skills/` is
packaged into `cli/bundled/skills/` and shipped to adopters.

**Starter set (DEC-132 decision 751A):** five skills, 8 questions each (4 should-trigger, 4 near-neighbour
should-not-trigger), 40 questions in all: `commit`, `sdd`, `testing-guide`, `code-review`, `security`.
Each file is named by the skill's frontmatter `name` (`skills/commit-standards/` declares `name: commit`).
The other skills have no questions yet, so a dry run counts only these five.

## File format: one file per skill, `<skill>.json`

```json
{
  "skill": "commit",
  "questions": [
    {
      "id": "commit-01",
      "prompt": "Help me write a commit message for these staged changes.",
      "should_trigger": true,
      "ambiguity": "low"
    },
    {
      "id": "commit-07",
      "prompt": "Is this change ready to commit, or does it need more work?",
      "should_trigger": false,
      "ambiguity": "medium",
      "acceptable": []
    }
  ]
}
```

- `skill`: the skill's frontmatter `name` (the directory name is also accepted).
- `id`: unique across ALL files (the questions form one shared bank).
- `prompt`: what the user says. Include Chinese prompts: the main users write Traditional Chinese.
- `should_trigger`: `true` = the model should pick this skill; `false` = it should not.
  Take negatives mainly from the neighbouring skills that the skill's `Not for:` line points at.
- `ambiguity`: `low`, `medium` or `high`.
- `acceptable` (optional): names of other skills that also count as a correct pick for a
  should-trigger question.
- No other field is allowed. A drifted field name (`query` for `prompt`) is reported as a schema
  error by `check-trigger-eval-echo.mjs` instead of silently making a question unreadable.

## Running

```
cd cli
npm run eval:trigger                       # dry run: counts, no model call
npm run eval:trigger -- --run --model <model> --max-budget-usd <usd> --out report.json
npm run check:trigger-echo -- --base origin/main
```

A real run calls a model and costs money. It needs the model owner's agreement, an explicit
`--model` (there is no default) and a spending cap. The number of calls equals the number of
questions plus the should-trigger questions of the control sample (10 skills by default); the dry
run prints the exact number for the current fixtures. For 56 skills with 8 questions each that is
about 490 calls.

The report states recall and false-trigger rate separately for each skill and never combines them.
A call that fails or times out is "undeterminable" and is in no denominator; an empty denominator
prints "cannot judge", not 100%. The control arm re-asks a skill's should-trigger questions with
its `Use when:` and `Keywords:` lines removed; a skill whose recall does not drop is marked
"no discrimination". The report measures whether a model can pick a skill from descriptions, not
whether the skill is effective (DEC-114 D1).
