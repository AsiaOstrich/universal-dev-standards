# Skill Capability Layers

> **Language**: English | [繁體中文](../locales/zh-TW/docs/SKILL-CAPABILITY-LAYERS.md) | [简体中文](../locales/zh-CN/docs/SKILL-CAPABILITY-LAYERS.md)
>
> **Version**: 1.2.1
> **Last Updated**: 2026-12-17
> **Applies to**: UDS 7.0 and later (dev-platform XSPEC-500 R1, R2, R3, R4, R5, R7, R8; UDS issue #278). `uds skill-rewrite`, `uds calibrate`, the stamps and `uds check --now` arrive in 7.1.0

A skill written for a model that follows instructions literally (numbered steps, nothing left to judgment) reads as clutter to a model with a high ceiling, and the other way round a skill written as goals and constraints leaves a literal model guessing. `core/model-selection.md` says so for dispatching work. This page is how a **skill** carries that: one shared body, plus an optional overlay for each **capability layer**, composed when `uds init` or `uds update` installs it.

## 1. The format

```
skills/<skill>/
├── SKILL.md            the body: purpose, input and output contract, what downstream gates need, the reason for each constraint
└── tiers/              optional
    ├── fast.md         added after the body for a model that needs the steps written out
    ├── standard.md     added after the body for the default layer
    └── capable.md      added after the body for a model that does better with goals than with steps
```

- **The key is the layer, never a model name.** The three layers are the three tiers of `core/model-selection.md`. A new small model can beat last year's large one, and a local model has no vendor name at all, so a model name cannot say which layer applies.
- **An overlay that is not there is an empty overlay.** Every skill UDS ships today has no `tiers/` folder, and a skill with no overlay installs byte for byte as it did before: nothing is added, at any layer.
- **An overlay is added only for a failure that was measured.** If a layer fails a task and adding a passage turned it around, the passage goes in that layer's overlay. Without that measurement, leave the overlay empty.
- An overlay is plain Markdown appended to `SKILL.md`, so write its links the way you would write them in `SKILL.md`. In a localized install the locale pack's overlay is used where it exists and the English one otherwise, file by file.
- An overlay file may start with a YAML front matter block. It is for tooling, is **not** sent to the model, and is cut off when the skill is composed. See [section 5](#5-rewriting-a-skill-for-your-model-and-the-guard).

## 2. What an install writes

`SKILL.md` as installed is, in this order:

1. the body,
2. the tier overlay for the project's layer (`<!-- uds:capability-layer fast -->` and the text),
3. the adopter's own overlay (`<!-- uds:local-overlay -->` and the text; see [section 4](#4-your-own-overlay)).

Only `SKILL.md` is composed; the other files of the skill are unchanged. The comments say which text came from where.

## 3. Choosing the layer

`uds init` and `uds update` decide the layer in this order. The first that says something wins:

| Order | Source | Where |
|---|---|---|
| 1 | what you said | `--capability-tier fast\|standard\|capable` |
| 2 | what you declared | `capability_tier:` in `.uds/install.yaml` |
| 3 | a calibration label | `.uds/model-calibration.yaml` in the project, then `~/.uds/model-calibration.yaml` |
| 4 | nothing says | `uds init` asks (interactive) or uses `standard` and prints a line saying so (`-y`); `uds update` keeps the layer the project recorded, and a project that never recorded one is `standard` |

**A model name never decides the layer.** UDS reads two keys from the settings of the tools you may use, and nothing else in those files:

| Tool | File | Key |
|---|---|---|
| Claude Code | `~/.claude/settings.json` | `model` |
| Gemini CLI | `~/.gemini/settings.json` | `model.name` |

What it reads is shown as context when `uds init` asks, and is compared with the model name in a calibration label (a label measured on another model than your tool is set to is flagged). It never picks a layer: only a calibration measures what a model can do. A project-level setting or an environment variable can override those files, so what is shown is a hint, not a fact.

### The calibration label

```yaml
# .uds/model-calibration.yaml
tier: fast                  # fast | standard | capable
model: my-local-model-7b    # whatever identifies the model that was measured; free text
calibrated_at: 2026-12-06   # date of the measurement
```

The label is a file. `uds calibrate` writes it from measured results ([section 6](#6-measuring-a-model-uds-calibrate)); you can also write it by hand from your own measurement. A label older than 90 days is still used, with a line telling you to measure again. A file that is there but unusable (missing field, not a date, unknown layer) is named and not used.

### Changing the layer of a project that is already installed

```
uds update --plan --capability-tier capable      # lists the change, writes nothing
uds update --apply --capability-tier capable     # asks, then rewrites
```

The plan names the change and the skills whose text changes:

```
Capability layer: fast → capable  (from --capability-tier)
  Will rewrite 2 skill(s): commit-standards, tdd-assistant
  Your own overlays in .uds/skill-overlays/ are kept and added last.
```

When no skill ships an overlay that differs between the two layers, the plan says "No skill text changes" and `--apply` only records the choice in `.standards/manifest.json` (`skills.capabilityTier`). A change that comes from `install.yaml` or a calibration label needs no flag: `uds update --plan` lists it and `uds update --apply` applies it. A plain `uds update` never executes a plan, so it only says that a change is waiting.

## 4. Your own overlay

To adapt a skill to your model, put your text in:

```
<project>/.uds/skill-overlays/<skill folder name>.md        # for skills installed in the project
~/.uds/skill-overlays/<skill folder name>.md                 # for skills installed at the user level
```

- UDS **reads** this file when it installs the skill and **never replaces or deletes it**. The one thing that writes it is `uds skill-rewrite` ([section 5](#5-rewriting-a-skill-for-your-model-and-the-guard)), only when you run it, and never over a file that is already there unless you pass `--replace`. It is outside the installed skill folder on purpose: the installer removes every file in an installed skill folder that UDS does not ship, so a file kept there would not survive `uds update`.
- Its text is added **last**, after the layer's overlay, and is not touched by UDS's link rewriting.
- After you edit the file, run `uds update --apply`: the plan shows the skill as changed and rewrites it.

## 5. Rewriting a skill for your model, and the guard

`uds skill-rewrite` adopts a rewrite of a skill as your own overlay, or refuses it. **It calls no model**: it is the gate between a rewrite and the measurement that vouches for it. Writing the rewrite and measuring it on your model is your own work (the calibration questions are in the repository but nothing asks a real model yet, see section 6); what the command needs is the result.

```
uds skill-rewrite tdd-assistant --candidate my-rewrite.md --measurements my-scores.json
```

**The candidate** is Markdown. Each `## ` heading starts one passage you added for your model; text before the first heading is refused, because evidence is kept per section.

**The measurement file** is JSON or YAML:

```json
{
  "skill": "tdd-assistant",
  "tier": "fast",
  "model": "my-local-model-7b",
  "measured_at": "2026-12-02",
  "original": 0.61,
  "rewritten": 0.83,
  "sections": {
    "two-sentence-answers": { "before": 0.61, "after": 0.7 },
    "name-the-file-first":  { "before": 0.61, "after": 0.72 }
  }
}
```

`original` is the calibration score of the skill as UDS ships it, `rewritten` the score with the whole candidate added, and for each section `before` and `after` are the scores without and with it. All scores are between 0 and 1.

**What it decides.** All or nothing, because what is written has to be exactly what was measured:

| What it finds | What happens |
|---|---|
| the rewritten version scores **lower** than the original (85% against 90%) | rejected, the original is kept, both scores are listed |
| the rewritten version scores the **same** | rejected: an overlay is only for a measured improvement |
| a section has **no record** in the measurement file | rejected, the section is named: a section without evidence is not adopted |
| a section whose `after` is not above its `before` | rejected, the section is named |
| an overlay file is already there | rejected unless you pass `--replace`, which keeps a `.bak` copy |

Exit code 0 means adopted, 1 rejected, 2 the command could not decide (a file it cannot read or a field that is wrong). `--dry-run` decides and writes nothing; `--min-gain <n>` makes a gain count only above `n` (0 to under 1); `--user` writes to `~/.uds` instead of the project. When it adopts, the file is `.uds/skill-overlays/<skill folder name>.md`, and `uds update --apply` writes it into the installed skill.

**The evidence** is kept in the front matter of the written file, one entry per section. The front matter is for tooling and is cut off before the text reaches the model:

```yaml
---
evidence:
  - section: two-sentence-answers   # which part of this overlay the entry vouches for
    tier: fast                      # the layer it was measured on
    model: my-local-model-7b        # the model identification from the calibration label
    before: 0.61                    # calibration score without the section (0..1), or null
    after: 0.83                     # calibration score with the section (0..1), or null
    measured_at: 2026-12-02         # date of the measurement, or null
---
```

Installing does not check these fields: an overlay you wrote by hand, without evidence, still installs as it did in 7.0. Only `uds skill-rewrite` requires them.

## 6. Measuring a model: `uds calibrate`

The calibration questions are run with the same machinery as every other skill evaluation (`npm run eval:ablation`, same question-set format, same result rows), so there is one mechanism and not two:

```
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3   # a dry run: counts the calls, starts nothing
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3 --run --executor my-executor.mjs --max-runs 18 --results rows.jsonl
uds calibrate --results rows.jsonl --model my-local-model-7b
```

`--calibration` runs each question with **no skill** (the without-skill arm only), so 6 questions times 3 repeats is 18 calls (decision 839甲). `uds calibrate` scores the rows with a program (the share of runs whose own verification command passed; no model judges a model) and writes `.uds/model-calibration.yaml` with the layer, the model, the date, the score and the thresholds used. **The layer comes from the score alone**: below 0.95 is `fast`, 0.99 and above is `capable`, in between is `standard`. A model's name or vendor decides nothing. These two numbers are an **initial judgment, not calibrated** (the only measurements behind them are XSPEC-499 appendix H); move them with `--fast-below` and `--capable-at`. If any run could not be decided (the environment broke, not the model), `uds calibrate` refuses: a label made from fewer runs than were meant looks as sure as a full one. Then `uds update --plan` lists the layer change.

### The question set in the repository

The six questions are in the repository, in `cli/tests/fixtures/calibration/pydantic-26693b2a/questions.json` (test data: they are not part of the npm package). They are the six questions of XSPEC-499 appendix D (H1 to H6) about the library pydantic at commit `26693b2a`, word for word, in the question-set format above, so `eval:ablation --calibration --tasks <that file>` counts 18 calls. Where XSPEC-499 had two models judge each answer, **a program** checks it:

- each question has key facts (a function name, a file, a behaviour) taken from the pinned commit, and a few specific wrong claims (for example "the multi-model JSON Schema functions call `generate`");
- a run passes only when every key fact is in the answer and no wrong claim is: all or nothing. A name counts only as a whole identifier (`_generate_schema_inner` is not `generate_schema`), without regard to case or markdown;
- `node cli/tests/fixtures/calibration/pydantic-26693b2a/verify-source.mjs --repo <a pydantic checkout at 26693b2a>` re-reads the file and lines each fact comes from, so a misread fact is found by a program;
- `questions.json` is generated by `build.mjs` from `facts.mjs` and `check-answer.mjs`; do not edit it by hand.

An executor puts the pydantic source at that commit into the workspace and writes the model's final answer to `answer.txt` there, which is where the verifier reads it. `cli/scripts/lib/calibration-executor.mjs` does all of that except asking the model (`createAnswerFileExecutor({ ask })` and `pinnedRepoWorkspace`); the tests use a stub in place of the model. **No `ask` that calls a model ships for these questions** (section 8).

Two things need a ruling before a real calibration. First, grading is all or nothing, so one wrong run in 18 is 17 of 18 = 94.4%, which is below 0.95: with the default thresholds 18 runs can only give `fast` or `capable`, never `standard`. Second, XSPEC-499 graded the share of facts found, so the 0.95 and 0.99 thresholds were not set against this scoring.

## 7. Verification stamps

A skill is worth carrying only if the model does better with it than without it, and a model that gets stronger can make a skill redundant. A **stamp** records, for one skill on one layer, the model, the date and the pass rate with and without the skill, taken from an `eval:ablation` report:

```
node cli/scripts/skill-verification-stamps.mjs record --report report.json --tier fast --date 2026-12-04 --file .uds/skill-verification-stamps.json
node cli/scripts/skill-verification-stamps.mjs check --file .uds/skill-verification-stamps.json
```

`uds check` reads `.uds/skill-verification-stamps.json` and prints one line for each stamp older than 90 days (91 days is stale, 90 is not); a project without that file sees exactly what it saw before, in the text and in `--json`. A stamp whose verdict says the skill was no better than leaving it out is marked **slimmable** by the script's `check`; a person decides whether to slim or close the skill, and slimmable is not a reason to call a stamp stale. `uds check --now YYYY-MM-DD` fixes "today" for tests and CI; a value that is not a real day is refused with exit code 1.

## 8. Limits of this release

- **Not done**: the "when to use" guidance (R6, which belongs in the EngramGraph tool descriptions), an executor that asks a model the calibration questions (`--executor claude-code` runs real sessions for skill comparisons since 7.3, but it does not put the pydantic source in place or write `answer.txt`; the calibration questions have never been run on a real model, so no measured score exists), the cloud schedule and everything that picks up its results (R8), and the VibeOps side of R3. No skill has an overlay and no stamp is recorded yet. `uds skill-rewrite` does not produce a candidate and does not measure one: the candidate and the scores come from you.
- A skill installed through the **Claude Code plugin marketplace** is not composed by `uds init` or `uds update`: it gets the body only.
- `UDS_SKILLS_SOURCE_DIR` points UDS at another tree of skills to install. It exists so tests and maintainers can try overlays without putting them into `skills/`; leave it unset otherwise.
