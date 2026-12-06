# Skill Capability Layers

> **Language**: English | [繁體中文](../locales/zh-TW/docs/SKILL-CAPABILITY-LAYERS.md) | [简体中文](../locales/zh-CN/docs/SKILL-CAPABILITY-LAYERS.md)
>
> **Version**: 1.0.0
> **Last Updated**: 2026-12-06
> **Applies to**: UDS 7.0 and later (dev-platform XSPEC-500 R1, R3, and the storage half of R4; UDS issue #278)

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
- An overlay file may start with a YAML front matter block. It is for tooling, is **not** sent to the model, and is cut off when the skill is composed. See [section 5](#5-the-evidence-fields).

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

The label is a file you (or, in a later release, the calibration command) put there. A label older than 90 days is still used, with a line telling you to measure again. A file that is there but unusable (missing field, not a date, unknown layer) is named and not used. **The calibration questions and the command that writes this file are not in this release**; today you write the file yourself from your own measurement.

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

- UDS **reads** this file when it installs the skill and **never writes, replaces or deletes it**. It is outside the installed skill folder on purpose: the installer removes every file in an installed skill folder that UDS does not ship, so a file kept there would not survive `uds update`.
- Its text is added **last**, after the layer's overlay, and is not touched by UDS's link rewriting.
- After you edit the file, run `uds update --apply`: the plan shows the skill as changed and rewrites it.

## 5. The evidence fields

The command that writes a local overlay from a measurement, and the guard that refuses an overlay that scored lower than the original, are later parts of XSPEC-500 (R4, R5) and are not in this release. The place for their evidence is fixed now, so an overlay written today stays readable by them. In the front matter of a tier overlay or of your own overlay:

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

`null` means "not measured yet". Nothing reads or enforces these fields in this release.

## 6. Limits of this release

- **Not done**: the calibration question set (R2), the command that rewrites a skill for your model (R4), the guard that rejects a worse rewrite (R5), the "when to use" guidance (R6), sharing the question set with the other evaluations (R7), the periodic verification loop (R8), and the VibeOps side of R3. No skill has an overlay yet.
- A skill installed through the **Claude Code plugin marketplace** is not composed by `uds init` or `uds update`: it gets the body only.
- `UDS_SKILLS_SOURCE_DIR` points UDS at another tree of skills to install. It exists so tests and maintainers can try overlays without putting them into `skills/`; leave it unset otherwise.
