---
source: ../../../docs/SKILL-CAPABILITY-LAYERS.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-12-06
source_hash: 70b067131c37
status: current
---

# Skill 能力层

> **Language**: [English](../../../docs/SKILL-CAPABILITY-LAYERS.md) | [繁體中文](../../zh-TW/docs/SKILL-CAPABILITY-LAYERS.md) | 简体中文
>
> **版本**: 1.0.0
> **最后更新**: 2026-12-06
> **适用于**: UDS 7.0 及之后（dev-platform XSPEC-500 的 R1、R3，以及 R4 的存储部分；UDS issue #278）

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
- 覆盖层文件开头可以有一段 YAML front matter。它给工具用，**不会**送给模型，组合时会被切掉。见[第 5 节](#5-量测证据字段)。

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
| 4 | 都没说 | `uds init` 询问（交互模式），或用 `standard` 并打印一行说明（`-y`）；`uds update` 维持项目记录的那一层，从没记录过的项目就是 `standard` |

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

标签是你（或之后版本的校准命令）放进去的文件。超过 90 天的标签仍会采用，并多打印一行提醒你重新量测。文件在但不可用（缺字段、不是日期、不认识的层）会被点名并不采用。**校准题集与写出这个文件的命令不在这个版本**；目前请按自己的量测结果自行写这个文件。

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

- UDS 安装 skill 时**读**这个文件，**绝不写入、替换或删除它**。它刻意放在已安装的 skill 文件夹之外：安装器会删掉已安装 skill 文件夹里所有 UDS 没出货的文件，放在那里的文件撑不过 `uds update`。
- 它的文字**排在最后**，接在该层覆盖层之后，UDS 的链接改写不会动它。
- 编辑文件后执行 `uds update --apply`：计划会把该 skill 列为有变动并重新写入。

## 5. 量测证据字段

依量测结果写出本地覆盖层的命令，以及拒绝“分数比原版低的覆盖层”的守门，是 XSPEC-500 之后的部分（R4、R5），不在这个版本。它们的证据放哪里现在先定下来，让今天写的覆盖层之后仍读得进去。在层级覆盖层或你自己覆盖层的 front matter 里：

```yaml
---
evidence:
  - section: two-sentence-answers   # 这一条为覆盖层的哪个部分作证
    tier: fast                      # 在哪一层量的
    model: my-local-model-7b        # 校准标签上的模型标识
    before: 0.61                    # 没有这一段时的校准分数（0..1），或 null
    after: 0.83                     # 有这一段时的校准分数（0..1），或 null
    measured_at: 2026-12-02         # 量测日期，或 null
---
```

`null` 表示“还没量”。这个版本没有任何东西读取或强制这些字段。

## 6. 这个版本的限制

- **没做**：校准题集（R2）、按你的模型改写 skill 的命令（R4）、拒绝较差改写的守门（R5）、“何时该用”指引（R6）、与其他评测共用题集（R7）、定期验证循环（R8），以及 R3 的 VibeOps 部分。目前没有任何 skill 有覆盖层。
- 通过 **Claude Code 插件市场**安装的 skill，`uds init` 与 `uds update` 不会组合它：只拿到本体。
- `UDS_SKILLS_SOURCE_DIR` 让 UDS 改用另一棵 skill 目录来安装。它存在是为了让测试与维护者能试覆盖层，而不必把覆盖层放进 `skills/`；其他情况请不要设。
