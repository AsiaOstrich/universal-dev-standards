---
name: skill-builder
source: ../../../../skills/skill-builder/SKILL.md
source_version: 1.0.0
translation_version: 1.1.0
last_synced: 2026-12-29
source_hash: 04da5dc3da7f
status: current
translation_status: current
scope: universal
description: |
  [UDS] 把重复的手动流程转成范围界定得宜的 Skill，过程中拿捏恰当的流程分量。
  Use when: 同一段多步骤流程已经手动做过三次以上、把临时凑出来的 Skill 正式化、决定某个 Skill 该放在哪一层。
  Not for: 记录历史事实或项目状态——那属于记忆，不是 Skill；不会再发生的一次性任务。
  Keywords: skill, skill builder, process knowledge, repeated process, automation, 技能建立, 流程知识, 自动化, 重复流程.
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
argument-hint: "[process description | 流程描述]"
---

# 流程转 Skill 助手

> **语言**: [English](../../../../skills/skill-builder/SKILL.md) | 简体中文

引导你从「我一直在手动做这件事」走到「拥有一个正确构建的 Skill」，并在这一过程中保持适量的流程治理。

## 何时使用

- 你已经用同样的多步骤流程手动执行 ≥ 3 次
- 同事第 3 次问你「我们是怎么做 X 的？」
- 你临时建了一个 Skill，现在想把它正式化

## 核心原则

> Skill 记录的是**流程知识**。Memory 记录的是历史事实。
> 当你注意到自己重复执行相同的步骤时，那就是一个 Skill 候选。

## 决策树

```
New Skill needed?
├── Modifying existing Skill?
│     → Delta path: append ## MODIFIED / ## ADDED to existing SKILL.md
│                   update version field → done
│
├── Answer these 4 questions (any "yes" → Complex):
│     1. More than 7 steps?
│     2. Branching logic between steps (if/else)?
│     3. Requires knowledge from 3+ separate standards/decisions?
│     4. Output directly affects sub-project source code?
│
├── All "no" → Simple path
│     → Fill Skill Brief (templates/SKILL-BRIEF-TEMPLATE.md)
│     → Create SKILL.md directly (no XSPEC needed)
│
└── Any "yes" → Complex path
      → Create XSPEC first → run /sdd
      → Return here after XSPEC Approved

Deprecating a Skill?
  → Add to SKILL.md frontmatter:
      status: deprecated
      deprecated_at: YYYY-MM-DD
      deprecated_reason: "..."
      superseded_by: "/new-skill"   (if applicable)
  → Mark archived in SKILL-CANDIDATES.md
```

## 摆放位置决策

在创建 SKILL.md 前，先决定它应该放在哪里：

| 条件 | 摆放位置 |
|-----------|-----------|
| 步骤引用项目特定路径（如 TECH-RADAR.md、DEC-*.md） | 项目：`{project}/.claude/skills/` |
| 步骤为通用流程（无项目特定路径） | UDS：`skills/{name}/` + zh-TW locale |

## 常见陷阱段（Gotchas）

每个新 Skill 的骨架都带一个 `## Gotchas` 段（zh-TW 写作 `## 常見陷阱`，zh-CN 写作 `## 常见陷阱`），而且**出厂是空的**：不得预先填「模型可能会犯的错」。猜出来的错是没人观察过的主张；空段是诚实的，之后出现的每一条才是证据。

**条目规则**：条目只能来自实际观察到的失败，且每条都要附上四个字段：

| 字段 | 要写什么 |
|------|----------|
| **日期（Date）** | 观察到失败的那一天（YYYY-MM-DD） |
| **情境（Situation）** | 触发失败的提示或情境 |
| **模型做了什么（What the model did）** | 实际发生的错误行为 |
| **正确做法（Correct behavior）** | 模型本来应该怎么做 |

写不出原始失败的条目不收。

**收录门槛**：
- 模型不用教本来就会做对的事，不写。
- 条目写事实与约束，不写步骤。步骤属于工作流程。

## 工作流程

### Step 1 — 描述流程

捕捉重复的步骤序列：
- 哪些步骤？按什么顺序？
- 目前手动执行过几次？
- 触及哪些工具或文件？

### Step 2 — 更新 SKILL-CANDIDATES.md

打开你项目的 `SKILL-CANDIDATES.md`（首次请从 `templates/SKILL-CANDIDATES.md` 复制）：
- 尚未记录 → 新增一行，填入当前次数
- 已记录 → 增加次数
- 次数达到 3 → 标记 trigger ✅，继续执行

### Step 3 — 选择路径（Simple / Complex / Delta）

回答这 4 个判断问题。确定：Simple、Complex 或 Delta。

### Step 4a — Simple：填写 Skill Brief

使用 `templates/SKILL-BRIEF-TEMPLATE.md`：
- 触发情境（何时会用到？）
- 核心步骤（3 ~ 7 个，有顺序）
- 验收条件（2 ~ 3 条）
- 范围外（明确边界）
- 常见陷阱段（留空；见[常见陷阱段](#常见陷阱段gotchas)）

### Step 4b — Complex：创建 XSPEC

执行 `/sdd` 创建 XSPEC。XSPEC Approved 之后回到 Step 5。

### Step 4c — Delta：识别变更范围

识别现有 SKILL.md 中哪些区段需要变更。
在文件末尾加入 `## MODIFIED Requirements` 或 `## ADDED Requirements`。

**误用规则**：既有 Skill 被用错一次，就把那次失败写成它的 `## Gotchas` 段里的一条（见[常见陷阱段](#常见陷阱段gotchas)）。Skill 还没有这一段就先补上；这一段从那一条观察到的条目开始，不得先写臆想的条目。

### Step 5 — 创建 / 更新 SKILL.md

依据 Brief 或 XSPEC 生成 SKILL.md：
- 确认 frontmatter：`name`、`scope`、`description`、`allowed-tools`
- 新 Skill：加上 `## Gotchas` 段并保持留空
- UDS 通用 Skill：同步创建 zh-TW locale 版本
- 项目 Skill：放在 `{project}/.claude/skills/{name}/SKILL.md`

**怎么写**（技能每次被打开都会整份读进去，每一行都有代价）：
- `SKILL.md` 控制在 500 行内。只有部分情况用得到的细节移到旁边的文件，并写明何时读哪一份。
- 写出步骤的理由，不要堆「必须」「一律」。模型知道原因，才处理得了你没想到的情况。
- 每次都一样的步骤（转换、检查、计数）做成放在 `SKILL.md` 旁边的脚本。直接运行，不要用文字描述。
- description 写明用途与使用时机，用用户真的会打的字。

### Step 6 — 先试跑，再给用户看

1. 写下两三个用户真的会打的句子，其中一句不要提到技能名称。
2. 每句都开新的会话问，不要解释这个技能。记下技能有没有被打开、回了什么。
3. 把句子和回答并排给用户看，请用户判断对不对。有打开不等于答对。
4. **修改既有技能？** 同样的句子也用旧版问一次（`git worktree add ../before HEAD`），两份都给用户看。看不出哪个好，就照实说。
5. 没有技能也一样好，或有技能也一样差的句子，看不出任何差别，换一句。

### Step 7 — 更新 SKILL-CANDIDATES.md

将候选行标记为：trigger ✅、Skill 列填写完成。

### Step 8 — Commit

```
feat(skills): Add /{skill-name} skill. 新增 /{skill-name} Skill。

{English description, 1-2 lines}

{Chinese description, 1-2 lines}

Co-Authored-By: {撰写的模型} <noreply@anthropic.com>
```

## 输出检查清单

完成所有步骤后，请确认：

- [ ] `SKILL-CANDIDATES.md` 已更新（trigger ✅、Skill 名称已填）
- [ ] `SKILL.md` 已创建并具备完整 frontmatter（`name` / `scope` / `description` / `allowed-tools`）
- [ ] Simple 路径：Skill Brief 已引用或保留
- [ ] 新 Skill：`## Gotchas` 段已存在且为空（没有臆想的条目）
- [ ] `SKILL.md` 在 500 行内；重复的步骤已做成脚本
- [ ] 已在新的会话用 2～3 个真实句子试跑，用户看过回答（被修改的 Skill：与旧版的回答并排）
- [ ] 被修改的 Skill：观察到的误用已写成一条陷阱，附日期、情境、模型做了什么、正确做法
- [ ] Complex 路径：XSPEC ID 已记录在 SKILL.md header comment 中
- [ ] UDS skill：已创建 zh-TW locale 文件
- [ ] 棄用（Deprecated）：frontmatter 含 `status: deprecated`
- [ ] git commit 已完成

## 参考

- Skill Brief 模板：[templates/SKILL-BRIEF-TEMPLATE.md](../../../../templates/SKILL-BRIEF-TEMPLATE.md)
- 候选追踪：[templates/SKILL-CANDIDATES.md](../../../../templates/SKILL-CANDIDATES.md)（请复制到你的项目）
- ADR 标准：[core/adr-standards.md](../../core/adr-standards.md)
