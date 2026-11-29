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

## Long runs: arms, repeats, progress, resume (decision 755A)

```
npm run eval:trigger -- --run --model <model> --max-budget-usd <usd> \
    --arms main,control,masked --repeats 2 --control-questions all --control-skills 10 \
    --out report.json
# interrupted (dead laptop, lost network, exit code 3)? continue the same file:
npm run eval:trigger -- <the same arguments> --resume report.json --out report.json
```

- `--arms main,control,masked` (default `main,control`). `masked` replaces every skill name by a code
  `skill-01`..`skill-NN` (codes are handed out in sha256(name) order, so they say nothing about the name
  order), also inside `/<skill name>` references in descriptions; the model's code answers are mapped back
  to real names before scoring. A name that appears as a plain word (for example in a `Keywords:` line,
  where 34 of the 57 skills at the time of writing list their own name) is NOT replaced: it stays in the prompt.
- `--repeats <n>` (default 1) asks every (arm, question) n times. Each answer has `rep` (0-based); the
  report lists, per arm, how many questions got different answers on different repeats (`armSummary`).
- `--control-questions should|all` (default `should`): `all` also asks the should-not-trigger questions of
  the sampled skills in the control arm, which gives the control arm a false-trigger rate.
- `paired` (report and table): for each arm other than `main`, questions are paired with main by
  (question, rep). `b` = main right and the arm wrong, `c` = main wrong and the arm right, `n = b + c`,
  `p` = two-sided exact sign test (binomial, p = 0.5); `p` is `null` when `n = 0`. "Right" = for a
  should-trigger question the skill or an `acceptable` one was selected, for a should-not-trigger question
  the skill was not selected. A pair where either side is undeterminable is not counted. Given for all
  pairs and separately for the should-trigger and should-not-trigger questions.
- With `--out` the report is rewritten after every call (temp file beside it, then rename) and has
  `complete: false` until the loop has run through every planned call. `complete: true` does not mean every
  call was answered: read `run.pendingCalls`.
- `--resume <report>` reuses the determined answers (key `<arm>:<question id>:<rep>`; no `rep` means 0) and
  continues the cost count: `--max-budget-usd` is the cap for all runs together. It is refused (exit code 2,
  with the item named) when the model, the questions (`fixtures.digest`), the skill descriptions
  (`descriptionSource.digest`: a hash of every skill key and description, which also sees uncommitted
  edits), the arms or the repeats differ. A field an older report never had is not judged.
- `--max-consecutive-errors <k>` (default 5): k call errors in a row (timeout, non-zero exit, unparseable
  answer; running out of budget does not count) stop the run, save progress and exit with code 3.

