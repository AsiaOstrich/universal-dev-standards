---
source: ../../../docs/SKILL-CAPABILITY-LAYERS.md
source_version: 1.2.1
translation_version: 1.2.1
last_synced: 2026-12-29
source_hash: c015966a1d13
status: current
---

# Skill 能力层

> **Language**: [English](../../../docs/SKILL-CAPABILITY-LAYERS.md) | [繁體中文](../../zh-TW/docs/SKILL-CAPABILITY-LAYERS.md) | 简体中文
>
> **版本**: 1.2.1
> **最后更新**: 2026-12-17
> **适用于**: UDS 7.0 及之后（dev-platform XSPEC-500 的 R1、R2、R3、R4、R5、R7、R8；UDS issue #278）。`uds skill-rewrite`、`uds calibrate`、验证戳与 `uds check --now` 随 7.1.0 推出

为“照字面执行的模型”写的 skill（编号步骤、不留任何判断空间），对上限高的模型是噪音；反过来，写成目标与约束的 skill，会让照字面执行的模型自己乱猜。`core/model-selection.md` 对“派工”说过这件事。这一页讲的是 **skill** 怎么承载它：一份共同本体，加上每个**能力层**各一份可有可无的覆盖层，在 `uds init` 或 `uds update` 安装时组合起来。

## 1. 格式

```
skills/<skill>/
├── SKILL.md            本体：目的、输入输出契约、下游闸门要什么、每条约束的理由
└── tiers/              可选
    ├── fast.md         接在本体后面，给需要把步骤写出来的模型
    ├── standard.md     接在本体后面，给默认层
    └── capable.md      接在本体后面，给给目标比给步骤做得更好的模型
```

- **键是能力层，不是型号。** 三层就是 `core/model-selection.md` 的三个 tier。新的小模型可能比去年的大模型强，本地模型更没有厂商名称，所以型号说不出该用哪一层。
- **不存在的覆盖层就是空的覆盖层。** UDS 目前出货的每个 skill 都没有 `tiers/` 文件夹；没有覆盖层的 skill 安装结果与以前逐字节相同：任何一层都不会多加内容。
- **只有量到失败才加覆盖层。** 某一层在某题失败、加了一段后转好，这一段才放进该层的覆盖层。没有这个量测，覆盖层就留空。
- 覆盖层是接在 `SKILL.md` 后面的纯 Markdown，所以链接要按写在 `SKILL.md` 里的方式写。语言包安装时，语言包有覆盖层就用语言包的，没有就用英文的，逐文件退回。
- 覆盖层文件开头可以有一段 YAML front matter。它给工具用，**不会**送给模型，组合时会被切掉。见[第 5 节](#5-为你的模型改写-skill以及守门)。

## 2. 安装写出什么

安装后的 `SKILL.md` 依次是：

1. 本体，
2. 项目所在能力层的覆盖层（`<!-- uds:capability-layer fast -->` 加上正文），
3. 采用者自己的覆盖层（`<!-- uds:local-overlay -->` 加上正文；见[第 4 节](#4-你自己的覆盖层)）。

只有 `SKILL.md` 会被组合；skill 的其他文件不变。注释会标明哪段文字来自哪里。

## 3. 挑选能力层

`uds init` 与 `uds update` 按这个顺序决定能力层，第一个有说话的就算数：

| 顺序 | 来源 | 位置 |
|---|---|---|
| 1 | 你明确指定 | `--capability-tier fast\|standard\|capable` |
| 2 | 你声明的设置 | `.uds/install.yaml` 的 `capability_tier:` |
| 3 | 校准标签 | 项目的 `.uds/model-calibration.yaml`，其次是 `~/.uds/model-calibration.yaml` |
| 4 | 都没说 | `uds init` 询问（交互模式），或用 `standard` 并印一行说明（`-y`）；`uds update` 维持项目记录的那一层，从没记录过的项目就是 `standard` |

**型号从不决定能力层。** UDS 只从你可能在用的工具设置中读两个键，那些文件的其他内容一概不读：

| 工具 | 文件 | 键 |
|---|---|---|
| Claude Code | `~/.claude/settings.json` | `model` |
| Gemini CLI | `~/.gemini/settings.json` | `model.name` |

读到的内容在 `uds init` 询问时当作背景信息显示，并与校准标签里的模型标识比对（标签是在别的模型上量的，而你的工具设的是另一个，就会标示出来）。它从不挑层：只有校准量得出一个模型能做什么。项目级设置或环境变量可以盖过那些文件，所以显示的是提示，不是事实。

### 校准标签

```yaml
# .uds/model-calibration.yaml
tier: fast                  # fast | standard | capable
model: my-local-model-7b    # 能识别被量测模型的任何字符串，自由文本
calibrated_at: 2026-12-06   # 量测日期
```

标签是一个文件。`uds calibrate` 依量测结果写出它（[第 6 节](#6-量测模型uds-calibrate)）；你也可以依自己的量测结果手写。超过 90 天的标签仍会采用，并多印一行提醒你重新量测。文件在但不可用（缺字段、不是日期、不认得的层）会被点名并不采用。

### 改变已安装项目的能力层

```
uds update --plan --capability-tier capable      # 列出变更，不写任何东西
uds update --apply --capability-tier capable     # 确认后改写
```

计划会列出变更，以及哪些 skill 的内容会改变：

```
Capability layer: fast → capable  (from --capability-tier)
  Will rewrite 2 skill(s): commit-standards, tdd-assistant
  Your own overlays in .uds/skill-overlays/ are kept and added last.
```

两层之间没有任何 skill 出货不同的覆盖层时，计划会说“No skill text changes”，`--apply` 只把这个选择记进 `.standards/manifest.json`（`skills.capabilityTier`）。来自 `install.yaml` 或校准标签的变更不需要旗标：`uds update --plan` 会列出，`uds update --apply` 会应用。单纯的 `uds update` 从不执行计划，所以它只会告诉你有一项变更在等。

## 4. 你自己的覆盖层

要把 skill 调成适合你的模型，把你的文字放在：

```
<project>/.uds/skill-overlays/<skill 文件夹名称>.md        # 装在项目里的 skill
~/.uds/skill-overlays/<skill 文件夹名称>.md                 # 装在用户级别的 skill
```

- UDS 安装 skill 时**读**这个文件，**绝不替换或删除它**。唯一会写它的是 `uds skill-rewrite`（[第 5 节](#5-为你的模型改写-skill以及守门)），只在你执行时才写，而且除非加 `--replace`，不会盖掉已存在的文件。它刻意放在已安装的 skill 文件夹之外：安装器会删掉已安装 skill 文件夹里所有 UDS 没出货的文件，放在那里的文件撑不过 `uds update`。
- 它的文字**排在最后**，接在该层覆盖层之后，UDS 的链接改写不会动它。
- 编辑文件后执行 `uds update --apply`：计划会把该 skill 列为有变动并重新写入。

## 5. 为你的模型改写 skill，以及守门

`uds skill-rewrite` 把某个 skill 的改写版采用为你自己的覆盖层，或拒绝它。**它不调用任何模型**：它是「改写版」与「为它作证的量测」之间的关卡。写出改写版、并在你的模型上量测，是你自己的工作（校准题组已在仓库里，但还没有任何东西去问真的模型，见第 6 节）；指令需要的是量测结果。

```
uds skill-rewrite tdd-assistant --candidate my-rewrite.md --measurements my-scores.json
```

**候选文件**是 Markdown。每个 `## ` 标题开始一个你为自己的模型加的段落；第一个标题之前的文字会被拒绝，因为证据是逐段记录的。

**量测文件**是 JSON 或 YAML：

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

`original` 是 UDS 出货的 skill 的校准分数，`rewritten` 是加上整份候选后的分数，每一段的 `before` 与 `after` 是没有它与有它时的分数。分数都介于 0 到 1。

**它怎么判定。** 全有或全无，因为写出去的必须正是被量过的：

| 它发现 | 结果 |
|---|---|
| 改写版分数**低于**原版（85% 对 90%） | 拒绝，保留原版，列出两个分数 |
| 改写版分数**相同** | 拒绝：覆盖层只为量到的进步而存在 |
| 某段在量测文件里**没有记录** | 拒绝，并点名该段：没有证据的段落不采用 |
| 某段的 `after` 没有高于 `before` | 拒绝，并点名该段 |
| 覆盖层文件已经存在 | 拒绝，除非加 `--replace`（会保留 `.bak` 副本） |

结束码 0 表示采用，1 表示拒绝，2 表示指令无法判定（读不到文件或字段有误）。`--dry-run` 只判定、不写入；`--min-gain <n>` 让进步要大于 `n`（0 到小于 1）才算；`--user` 写到 `~/.uds` 而不是项目。采用时文件是 `.uds/skill-overlays/<skill 文件夹名称>.md`，再由 `uds update --apply` 写进已安装的 skill。

**证据**放在写出文件的 front matter，每段一笔。front matter 给工具用，文字送给模型之前会被切掉：

```yaml
---
evidence:
  - section: two-sentence-answers   # 这一笔为覆盖层的哪个部分作证
    tier: fast                      # 在哪一层量的
    model: my-local-model-7b        # 校准标签上的模型识别
    before: 0.61                    # 没有这一段时的校准分数（0..1），或 null
    after: 0.83                     # 有这一段时的校准分数（0..1），或 null
    measured_at: 2026-12-02         # 量测日期，或 null
---
```

安装时不会检查这些字段：你手写、没有证据的覆盖层，仍然和 7.0 一样会安装。只有 `uds skill-rewrite` 要求它们。

## 6. 量测模型：`uds calibrate`

校准题用与其他 skill 评测相同的机制执行（`npm run eval:ablation`，同一种题组格式、同一种结果列），所以只有一套机制，不是两套：

```
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3   # 干跑：只算调用次数，不启动任何东西
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3 --run --executor my-executor.mjs --max-runs 18 --results rows.jsonl
uds calibrate --results rows.jsonl --model my-local-model-7b
```

`--calibration` 让每题在**不带任何 skill** 的情况下执行（只跑 without-skill 这一臂），所以 6 题乘 3 次是 18 次调用（决策 839甲）。`uds calibrate` 用程序为结果列计分（各次执行自己的验证指令通过的比例；不用模型评模型），并写出 `.uds/model-calibration.yaml`，内含能力层、模型、日期、分数与所用门槛。**能力层只看分数**：低于 0.95 为 `fast`，0.99 以上为 `capable`，其间为 `standard`。模型的名称或厂商不决定任何事。这两个数字是**初始判断、尚未校准**（背后只有 XSPEC-499 附录 H 的量测）；可用 `--fast-below` 与 `--capable-at` 调整。若有任何一次执行无法判定（坏的是环境，不是模型），`uds calibrate` 会拒绝：用比预定少的执行次数做出的标签，看起来和完整的一样确定。之后用 `uds update --plan` 列出能力层的变更。

### 仓库里的题集

六道题在仓库的 `cli/tests/fixtures/calibration/pydantic-26693b2a/questions.json`（测试数据：不在 npm 包里）。它们就是 XSPEC-499 附录 D 的六道题（H1 到 H6），针对 pydantic 库的 `26693b2a` 这个 commit，逐字照抄，用上面那种题集格式，所以 `eval:ablation --calibration --tasks <该文件>` 算出 18 次调用。XSPEC-499 原本由两个模型评每份答案，这里改由**程序**检查：

- 每题有关键事实（函数名称、文件、行为），取自固定的那个 commit，另有几条具体的错误说法（例如“多模型的 JSON Schema 函数会调用 `generate`”）；
- 一次执行只有在答案含有每一条关键事实、而且不含任何错误说法时才通过：全有或全无。名称只有以完整标识符出现才算（`_generate_schema_inner` 不是 `generate_schema`），不分大小写、不受 markdown 影响；
- `node cli/tests/fixtures/calibration/pydantic-26693b2a/verify-source.mjs --repo <位于 26693b2a 的 pydantic checkout>` 会重新读每条事实所在的文件与行数，读错的事实由程序找出来；
- `questions.json` 由 `build.mjs` 从 `facts.mjs` 与 `check-answer.mjs` 生成；不要手动编辑。

执行器要把那个 commit 的 pydantic 源码放进工作区，并把模型的最终答案写到工作区的 `answer.txt`，验证命令就是从那里读答案。`cli/scripts/lib/calibration-executor.mjs` 做了除了“问模型”以外的全部事情（`createAnswerFileExecutor({ ask })` 与 `pinnedRepoWorkspace`）；测试用替身代替模型。**这些题目没有附会问模型的 `ask`**（第 8 节）。

真正校准之前有两件事需要裁决。第一，计分是全有或全无，所以 18 次里错一次就是 17／18 = 94.4%，低于 0.95：用默认阈值，18 次执行只可能得到 `fast` 或 `capable`，不可能是 `standard`。第二，XSPEC-499 计的是找到的事实比例，所以 0.95 与 0.99 这两个阈值并不是对照这种计分订的。

## 7. 验证戳

一个 skill 只有在模型带它比不带它做得更好时，才值得带；而模型变强会让 skill 变多余。**验证戳**记录某个 skill 在某一层上的模型、日期，以及带与不带该 skill 的通过率，来源是 `eval:ablation` 的报告：

```
node cli/scripts/skill-verification-stamps.mjs record --report report.json --tier fast --date 2026-12-04 --file .uds/skill-verification-stamps.json
node cli/scripts/skill-verification-stamps.mjs check --file .uds/skill-verification-stamps.json
```

`uds check` 读 `.uds/skill-verification-stamps.json`，逾 90 天的戳各印一行（91 天算过期，90 天不算）；没有该文件的项目，文字与 `--json` 的输出与以前完全相同。判定结果显示「带了也没有比不带好」的戳，会被脚本的 `check` 标为**可精简**；要精简或关闭该 skill 由人决定，可精简不是把戳判为过期的理由。`uds check --now YYYY-MM-DD` 为测试与 CI 固定「今天」；不是真实日期的值会被拒绝，退出码 1。

## 8. 这个版本的限制

- **没做**：「何时该用」指引（R6，它属于 EngramGraph 的工具说明）、会拿校准题去问模型的执行器（7.3 起 `--executor claude-code` 会用真的会话比较技能，但它不会放好 pydantic 源码，也不会写 `answer.txt`；校准题从未在真的模型上跑过，所以没有任何量到的分数）、云端调度与接手它结果的一切（R8），以及 R3 的 VibeOps 部分。目前没有任何 skill 有覆盖层，也还没有记录任何验证戳。`uds skill-rewrite` 不产生候选文件、也不量测：候选文件与分数都来自你。
- 透过 **Claude Code 插件市集**安装的 skill，`uds init` 与 `uds update` 不会组合它：只拿到本体。
- `UDS_SKILLS_SOURCE_DIR` 让 UDS 改用另一棵 skill 目录来安装。它存在是为了让测试与维护者能试覆盖层，而不必把覆盖层放进 `skills/`；其他情况请不要设。
