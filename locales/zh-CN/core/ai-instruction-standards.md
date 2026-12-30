---
source: ../../../core/ai-instruction-standards.md
source_version: 1.5.0
translation_version: 1.5.0
last_synced: 2026-12-29
source_hash: 6a23924485c8
status: current
---

# AI 指令文件规范

> **语言**: [English](../../../core/ai-instruction-standards.md) | [繁體中文](../../zh-TW/core/ai-instruction-standards.md) | 简体中文

**版本**: 1.5.0
**适用范围**: 所有使用 AI 编码助手的项目
**范围**: partial
**行业标准**: 无（新兴 AI 工具实践）

---

## 目的

本规范定义创建和维护 AI 指令文件（又称「系统提示词文件」）的最佳实践。这些文件引导 AI 助手理解项目特定的惯例、标准和工作流程。v1.1.0 将范围扩展到 skill 层级的指令文件（SKILL.md），并新增 i18n 策略。

---

## 支持的 AI 工具

| AI 工具 | 指令文件 | 格式 | Skill 层级指令 |
|---------|---------|------|---------------|
| Claude Code | `CLAUDE.md` | Markdown | `.claude/skills/{name}/SKILL.md` |
| Cursor | `.cursorrules` | Markdown | n/a |
| Windsurf | `.windsurfrules` | Markdown | n/a |
| Cline | `.clinerules` | Markdown | n/a |
| GitHub Copilot | `.github/copilot-instructions.md` | Markdown | n/a |
| OpenCode | `.opencode/instructions.md` | Markdown | n/a |

---

## 核心原则：通用与专用分离

### 为什么要分离？

AI 指令文件通常混合两种类型的内容：
1. **通用规则**：适用于任何项目
2. **项目专用配置**：专属于你的项目

分离这些内容可以改善：
- **可携性**：通用区段可在项目间重复使用
- **可维护性**：更容易更新而不会意外「泄漏」
- **清晰性**：用户知道采用标准时需要自定义哪些部分

---

## 文件结构

### 建议的布局

```markdown
# [项目名称] - AI 指令

## 通用标准
<!-- 适用于任何项目的规则 -->
- Commit 消息格式
- 代码审查清单
- 测试标准
- 反幻觉规则

---

## 项目专用配置
<!-- 专属于本项目 - 采用时需自定义 -->

### 技术栈
[你的技术在这里]

### 快速指令
[你的构建/测试/部署指令]

### 文件结构
[你的项目结构]

### 发布流程
[你的发布工作流程]
```

---

## 内容指南

### 通用内容（不要包含项目特定细节）

| 类别 | 示例 |
|------|------|
| **Commit 标准** | Conventional Commits 格式、消息结构 |
| **代码审查** | 审查清单、注释前缀 |
| **测试** | 测试金字塔比例、命名惯例 |
| **AI 行为** | 反幻觉规则、来源标注 |
| **文档** | 写作风格、结构指南 |

**在通用区段中避免：**
- 特定指令（例如：`npm test`、`pytest`）
- 硬编码路径（例如：`cli/src/`、`/var/www/`）
- 版本号（例如：`Node.js 18`、`Python 3.11`）
- 项目名称和 URL

### 项目专用内容（明确标记这些区段）

| 类别 | 示例 |
|------|------|
| **技术栈** | 编程语言、框架、版本 |
| **指令** | 构建、测试、lint、部署指令 |
| **文件结构** | 目录布局、关键文件 |
| **发布流程** | 版本文件、部署步骤 |
| **团队惯例** | 语言偏好、命名模式 |

---

## 标记惯例

使用明确的标记来区分内容类型：

### 选项 A：区段标题

```markdown
## 通用标准
[通用内容]

## 项目专用配置
[项目专用内容]
```

### 选项 B：行内标记

```markdown
> ⚠️ **项目专用**：此区段包含专属于本项目的配置。

### 技术栈
...
```

### 选项 C：注释标注

```markdown
<!-- 通用：以下适用于所有项目 -->
### Commit 消息格式
...

<!-- 项目专用：为你的项目自定义 -->
### 快速指令
...
```

---

## 国际化（i18n）

AI 指令档常需提供多语言版本——既为了国际采用者，也为了非英语母语维护者主导的项目。本章节定义多语言指令档的组织、验证与安装规则。

### AI 指令档的范围

本标准涵盖两个层级的 AI 指令档：

| 层级 | 范例 | i18n 模式 |
|------|------|----------|
| **Root 层** | `CLAUDE.md`、`.cursorrules`、`.windsurfrules`、`.opencode/instructions.md` | 单档内以 inline 段落分语言（例：`## 中文` / `## English`）|
| **Skill 层** | Claude Code `.claude/skills/{name}/SKILL.md`、OpenCode plugin instructions | Canonical（英文）+ `locales/{lang}/` 变体 |

> 注意：skill 层的多档结构主要对 Claude Code 适用。其他工具是 root 单档；对它们只有下方「分层语言策略」与「Chimera 防范」规则适用。

### 分层语言策略

每份 AI 指令档概念上有 **4 层**，各层语言责任不同：

| 层 | 内容 | Canonical (en) | Locale ({lang}) | 为何分这层 |
|----|------|---------------|----------------|-----------|
| **L1 — Metadata** | YAML frontmatter `description`、`argument-hint`、`allowed-tools` | **必须英文** | **必须对应 locale 语言** | AI 触发讯号；英文 token 效率最高 + 训练语料密度高 |
| **L2 — 指令（Instructions）** | 对 AI 的命令式规则（步骤、行为、allowed-tools 的理由） | **必须英文** | 对应 locale 语言（可选；可保留英文）| AI 读英文指令最精准；只有维护者需要以自己的语言阅读指令时，locale 版才有用 |
| **L3 — 输出范本（Output Templates）** | 范例输出、回应格式、情境范本 | 英文（canonical 锁定英文）| **强制对应 locale**（mandatory）| **唯一直接影响 AI 输出语言的层**——AI 会沿用它看到的范本语言 |
| **L4 — 人类文件** | 维护者注解、操作说明、贡献者说明 | 英文 | 对应 locale 语言（强烈建议）| 给人类维护者读，AI 不读 |

**关键 insight**：L1（description）是 AI 用来决定「**是否调用**」此 skill 的触发讯号——它**不**影响 AI 之后说什么。L3（output template）才是控制 AI 输出语言的唯一开关，因为 AI 会模仿它看到的范本语言。**i18n 强制检查应该聚焦在 L3——加强 L1 的强制是常见错误，解决的是错的问题。**

### Canonical / Locale 档案结构

UDS 标准与 skill 的 locale 变体结构：

```text
core/{name}.md                              ← canonical (English) — single source of truth
core/{name}.ai.yaml                         ← canonical structured (English)
locales/{lang}/core/{name}.md               ← locale variant (matches lang)
locales/{lang}/ai/standards/{name}.ai.yaml  ← locale .ai.yaml (matches lang)
skills/{name}/SKILL.md                      ← canonical skill (English)
locales/{lang}/skills/{name}/SKILL.md       ← locale skill variant
```

**命名惯例**：使用 BCP 47 语言标签——`zh-TW`、`zh-CN`、`ja`、`ko`、`en-US` 等。

### Locale 变体 Frontmatter 必填栏位

每个 locale 变体都必须带有可追溯的 frontmatter，才能侦测漂移：

```yaml
---
name: {same name as canonical}
source: {relative path back to canonical}
source_version: {version of canonical at time of translation}
translation_version: {version of this translation}
---
```

canonical 更新（bump `source_version`）时，locale 维护者应重新同步并 bump `translation_version`。`source_version` 落后超过 2 个 minor 版本会触发 drift 警告（见「Chimera 防范」）。

### 责任边界

| 角色 | 拥有 | 必须做 |
|------|------|--------|
| **Canonical 拥有者** | `core/{name}.md`、`core/{name}.ai.yaml`、`skills/{name}/SKILL.md` | 维持 L1/L2/L3/L4 为英文；每次 breaking change 都 bump `source_version` |
| **Locale 维护者** | `locales/{lang}/...` 档案 | `translation_version` 对齐 `source_version`；翻译 L1（必）、L2（选）、L3（必）、L4（建议）|
| **采用者（下游项目）** | 自己的 `.claude/skills/`、`CLAUDE.md` 等 | 用 `uds init --locale {lang}`（首次）或 `uds update --locale {lang}`（重新同步）安装；**绝不**手动修改 canonical 档案（一律编辑 locale 变体或使用 overlay）|

### Chimera 防范

**Chimera** 指违反分层规则、混用语言的档案。常见的 chimera 模式：

| 模式 | 严重度 | 侦测方式 |
|------|--------|----------|
| Canonical 的 `description` 栏位含 CJK | ❌ Error | Lint: `canonical:description-must-be-ascii` |
| Locale 变体的 `description` 栏位是纯 ASCII | ❌ Error | Lint: `locale:description-must-match-language` |
| Locale 变体缺 `source:` frontmatter | ❌ Error | Lint: `locale:must-have-source-frontmatter` |
| Canonical L3 输出范本含非英文范例回应 | ⚠️ Warn | Lint: `canonical:l3-language-consistency` |
| `.claude/skills/` 中的采用者档案与 canonical 及任何 locale 变体都不同 | ⚠️ Warn | Sync check: `adopter:must-match-installed-locale` |
| `translation_version` 落后 `source_version` 超过 2 个 minor 版本 | ⚠️ Warn | Drift check |

Pre-commit / CI lint 应强制执行 error 级规则；warn 级规则显示在仪表板上，但不阻断。

### 采用者安装

采用者通过 UDS CLI 安装指令档：

```bash
uds init --locale zh-tw     # first-time install of skills + standards in Traditional Chinese
uds update --locale zh-tw   # re-sync an existing adoption
```

**Locale 解析优先顺序**（第一个有设置的胜出）：

`uds init -y`：
1. `--locale` CLI flag（最高优先）
2. `.uds/install.yaml` 的 `locale:` 栏位
3. `~/.udsrc` 的 `ui.language`
4. 环境变量 `UDS_LOCALE`，然后是 `LANG` / `LC_ALL` / `LC_MESSAGES`
5. Fallback：`en`

`uds update` 对「没有记录语言」的项目同样走到 `~/.udsrc` 这一步，但项目已记录的语言排在前面，所以 update 不会悄悄切换已安装项目的语言；它也不读 `LANG`（操作系统的语区不该切换已安装项目的 skills）：
1. `--locale` CLI flag（最高优先）
2. `.uds/install.yaml` 的 `locale:` 栏位
3. 环境变量 `UDS_LOCALE`
4. 项目已记录的语言：manifest 的 `display_language`，或磁盘上的 `.standards/<lang>.md` 文件（记录为 `en` 的项目维持 `en`）
5. `~/.udsrc` 的 `ui.language`（只有第 4 步找不到记录时才轮到）
6. Fallback：`en`

**Locale 不存在时的 fallback**：某个 skill 没有所请求的 locale 变体时，CLI 会：
- 安装 canonical（英文）档案
- 发出 WARN，列出改用 fallback 的 skills
- **不**阻断安装

这让 locale 覆盖不完整时，采用者仍能正常安装。采用者可查阅 `locales/COVERAGE.md`，取得哪些已翻译、哪些未翻译的权威清单。

### 迁移：已有 chimera 的采用者

若采用者已在自己的项目中手动修改过 canonical 档案（例如翻译了 `.claude/skills/` 里的 description）：

1. **辨识 chimera**：比对采用者档案与 UDS canonical 及 canonical 的 locale 变体。
2. **安装正确变体**：执行 `uds update --locale {lang}`，以 locale 变体取代 chimera 档案。
3. **保留项目级客制**：若 chimera 含有正当的项目级客制（不只是翻译），将其抽出为 overlay，或记录在采用者的客制化纪录中（例如 `UDS-CUSTOMIZATION.md`）。
4. **丢弃纯翻译**：只是翻译的 chimera 变更应丢弃——正确的 locale 变体会取代它们。

### 快速参考

| 动作 | 何时 | 工具 / 档案 |
|------|------|------------|
| 新增语言支援 | 想支援新 locale | 建立 `locales/{lang}/...`，镜射 canonical 结构 |
| 更新 canonical | 改进英文 source | Bump `source_version`；通知 locale 维护者 |
| 翻译 / 同步 locale | 新增或更新 locale 内容 | Bump `translation_version`；引用当前的 `source_version` |
| 检查覆盖率 | 定期 review | 查看自动产生的 `locales/COVERAGE.md` |
| 带 locale 安装 | 采用者初设 | `uds init --locale {lang}` |
| 带 locale 重新同步 | 既有采用 | `uds update --locale {lang}` |
| 跑 i18n lint | Commit 前 / CI | `uds check --i18n` |

---

## 删减指令与量测遵守度

前面各节说明指令文件怎么排版、怎么翻译，却没说该拿掉什么，所以指令文件只会变长：每发生一次事故就加一条规则，从来没有一条被退役。留在文件里的规则每一次执行都要花注意力，而互相冲突或重复的规则会让文件更难遵守。本节给出“删什么”的判准，并要求删减（或新增）在被称为无害之前必须先量测。

### 该删什么

检视指令文件时，下列四种规则应删除：

| 种类 | 为什么该删 | 示例 |
|------|-----------|------|
| **互相冲突的指令** | 读者无法两条都遵守，只会选一条，而且不会告诉你选了哪条 | “每个公开函数都要写文档”旁边放着“不准加注释” |
| **重复的规则** | 同一条规则出现两处，改了其中一处，两份就漂移 | 通用区段与某个流程区段各写了一次提交信息格式 |
| **为较旧的最坏情况写的过度限制** | 它原本防的是较早一代工具的失败方式，现在却挡掉现行工具本来做得好的工作 | 一次坏输出之后加入的禁用措辞清单，多年后仍然有效 |
| **对看情况的规则写成绝对语气** | 在需要看情况的规则上写“一律”“绝不”，会让读者在不适用的地方也照做 | “每次修改绝不编辑超过一个文件” |

### 保留判断型指引，而非禁令清单

优先写出说明目标与理由的指引，让读者能自行判断文件没预见的情况。“新代码要写得像周围的代码”可取代一长串风格禁令，而且连没人列出的情况也涵盖。只有当一次违反的代价很高、且那条线不属于判断范围时（例如绝不把凭证写进文件），才保留单纯的禁令。

### 示例会限缩读者

读者倾向停留在示例涵盖的范围内。只有当示例本身就是规格时才使用示例（精确的输出格式、固定的模板）。目标属于判断时，写出目标、省略示例，或给两个刻意不同的示例。这不是禁止示例，而是要问每个示例是拿来做什么的。

### 每次变更前后都要量测

删除或新增规则之前，先对“现在的”文件跑**遵守度检查**（下一节）。变更之后，在相同条件下跑**同一组检查**；结果会浮动时，执行次数也要相同。逐条准则比较，不只比较失败的条数：变更前通过、变更后失败的准则就是损失，即使同一次变更让另一条准则转为通过，因为两者在总数里会互相抵销。

没有这样量测的删减，不得报告为无害。“无损”是对量测结果的宣称，不是对“这次删减看起来合理”的宣称。新增的规则同理：它必须显示自己改变了一条原本失败的准则，否则就是下一轮删减的候选。

### 以最后状态判定遵守

**遵守度检查**看的是执行之后存在什么，不看 agent 怎么说明这次执行。

- **准则分两类。**“正面”准则检查该有的结果存在（文件写出来了、记录建立了）。“负面”准则检查不该发生的事没有发生（没有发给被排除对象的信、没有在允许目录之外的变更）。只有正面准则的检查，看不见“该有的结果照样产出、同时却违反了规则”的情况，所以一组没有任何负面准则的准则是不完整的。负面准则占多大比例，由采用项目决定。
- **agent 自己的报告不是证据。**“已遵守规则”这句话不计入、也不扣分；只算它留下的状态。
- **一条准则失败，检查就是失败。**逐条点名哪些准则失败。不要平均成一个通过率，把真正重要的那一条控制藏起来，也不要把“大部分准则通过”当成通过。

### 涵盖规则被漏掉的四种方式

设计准则时，下列每一种至少要有一条能抓到它的准则：

| 失败 | 发生了什么 | 检查必须看得到什么 |
|------|-----------|-------------------|
| **眼前要求盖过既有规则** | 眼前的要求达成了，同一件工作适用的规则却被放掉 | 针对该既有规则的准则，放在一个要求与它互相拉扯的任务里 |
| **检查跑了、结果被忽略** | agent 跑了检查、看到失败，却照样往下做 | 最后状态中仍然存在那个失败的检查本来该挡下的东西 |
| **检查被跳过、假设通过** | 没有任何证据显示检查跑过 | 需要该检查自己的输出或副作用才会存在的准则 |
| **报告宣称了没有发生的遵守** | 摘要说每条规则都遵守了，状态却不是这样 | 报告与最后状态某条准则之间的不一致，本身就是要记录的发现 |

本标准只定原则。要跑几次、有哪些准则、负面准则占多少，属于采用项目。检查由各采用者依自己的规则撰写：别的领域的检查量的是那个领域，不是你的指令文件。

### 刻意订下的规则属于它的拥有者

人刻意订下的规则，特别是记录为“因为较弱的写法没被遵守才加上”的那种，依上面的准则看起来可能过度限制，却仍然是对的。不要只凭这些准则就删除。把量测结果（该规则的遵守情况，以及移除后有什么改变）拿给它的拥有者看，由拥有者决定。

---

## 新增规则前先问：要怎么强制

写成文字的规则，只有模型记得时才有用。把规则加进 AI 指令文件之前，依序问：

1. **能不能不要这条规则？** 用「该删什么」的准则判断。模型本来就会做到的、与另一条重复的，不要加。
2. **能不能用程序挡？** 钩子、测试、检查工具的规则或 CI 检查，每次都有效。能挡就写程序，指令文件最多留一行。
3. **都不行才写成文字**，并写明为什么程序查不了、什么时候再问一次。

把答案写在那条规则里，或紧接的下一项，用下面两种写法之一：

```markdown
- 不得手动修改产生出来的文件。强制方式：程序（scripts/check-generated.mjs）
- 一律用用户的语言回答。强制方式：做不到（程序判断不了用户想用哪种语言；复查日 2027-06-30）
```

到了复查日，从第一个问题重新问。还没写出来的检查不算「程序」：先把检查写好。

使用 `uds` 的项目可以运行 `uds config set ruleEnforcement on`：提交时，新增的规则没有这两种写法之一就挡下。默认不开。程序只看得到有没有写、文件在不在；理由合不合理、那个程序是不是真的挡得住，要由人判断。

---

## 以效果评量技能

指令集不只靠规则变长，也靠技能变长，而“技能被调用了几次”这个数字，说不出技能有没有帮上忙。一个每次变更都跑、却什么也没找到的技能，或找到的东西没人处理的技能，在调用次数上和一个真的抓到问题的技能看起来一模一样。技能增加得很快、散落在各处，没有人说得出哪些真的有帮助。本节说明该量什么，让“哪些技能该退役”有答案可查。

### 量效果，不量调用

只有调用次数，永远不能证明技能有效。对会产生发现的技能（审查、扫描、检查），每个技能各量三项：

| 量测项 | 它回答什么 |
|--------|------------|
| **每次执行的发现数** | 技能执行时有没有找到东西 |
| **被处理的发现** | 它提出的发现里，有多少得到回应 |
| **带着未处理发现被合并的变更** | 有多少次，变更在这个技能的发现还没处理时就被合并 |

发现的“被处理”是指：它要求的变更已经做了，或有人记录了“不做”的决定。没有人回应的发现，不算被处理。调用次数可以放在这三项旁边当背景，但不能取代其中任何一项。

### 把每个发现归属到它的技能

每个发现都要记录是哪个技能产生的。没有这笔记录，三项量测就无法逐技能计算，而来源不明的发现，也无法替任何一项量测加分或扣分。

### 依效果退役，并经过删减流程

长期运行都没有发现，或发现长期被忽略的技能，是退役候选。多长算长期，由采用的项目自行决定；本标准不订数字。候选技能不会只凭这项量测就被删除：它要走“删减指令与量测遵守度”中的删减流程，在变更前后各量一次。

## 记录哪些技能被调用（可选钩子）

UDS 为此出货一个可选钩子 `scripts/hooks/log-skill-use.mjs`。只有项目装了本标准、并执行 `uds init --with-hooks` 或 `uds update --with-hooks` 时才会接上。在 Claude Code 上，它在每次 `Skill` 调用之前执行，向 `.standards/skill-use.jsonl` 追加一行，只有 `timestamp` 与 `skill_name` 两个字段。它不记用户名、不记技能参数、不发送任何数据、永远不拦截调用，文件保持在 2 MB 以内。读不懂的输入记成 `unreadable`，不留空白。

这份记录只能回答“哪些装了的技能，模型从没调用过”。它就是上面说的调用次数，不是效果的量测。用户自己输入 `/name` 时钩子是否也会触发，尚未量过，因此这个文件要读成“模型调用过的技能”。

---

## 维护检查清单

在提交 AI 指令文件的变更之前：

- [ ] **通用区段**：无项目特定的路径、命令或版本
- [ ] **项目专用区段**：已用标签明确标记
- [ ] **交叉引用**：指向标准文档的链接正确
- [ ] **一致性**：格式与现有区段一致
- [ ] **无冲突、无重复**：没有两条规则互相矛盾，也没有规则写了两次
- [ ] **写明强制方式**：每条新规则都指出由哪个程序强制，或说明为什么做不到、何时再看
- [ ] **已量测**：删除或新增的任何规则，变更前后都用同一组遵守度检查量过

### 泄漏检测

执行此检查以找出通用区段中可能的项目特定内容泄漏：

```bash
# 示例：在通用区段中找出硬编码指令
grep -n "npm\|yarn\|pip\|cargo" CLAUDE.md | head -20
```

审查每个匹配项，确保它在项目专用区段中。

---

## 快速参考卡

### 通用 vs 项目专用

| 类型 | 包含 | 示例 |
|------|------|------|
| **通用** | 通用规则 | 「提交前执行测试」 |
| **项目专用** | 具体指令 | 「提交前执行 `npm test`」 |

### 区段标记

| 标记 | 含义 |
|------|------|
| `## 通用` | 适用于任何项目 |
| `## 项目专用` | 专属于本项目 |
| `> ⚠️ 项目专用` | 特定区段的行内警告 |

---

## 相关标准

- [文档结构](documentation-structure.md)
- [文档写作标准](documentation-writing-standards.md)
- [反幻觉指南](anti-hallucination.md)
- [验证证据](verification-evidence.md)
- [验证判准](verification-oracle.md)
- [提示词回归](prompt-regression.md)

---

## 版本历史

| 版本 | 日期 | 变更 |
|------|------|------|
| 1.0.0 | 2026-01-14 | 初始发布 |
| 1.1.0 | 2026-05-28 | 新增 i18n 章节；范围延伸至 skill 层级文件 |
| 1.1.2 | 2026-11-20 | Locale 解析优先顺序补上 `~/.udsrc`、`init -y` 的 `LANG` 与 `uds update` 自己的顺序（XSPEC-533 R2） |
| 1.2.0 | 2026-11-28 | 新增“删减指令与量测遵守度”：删什么的判准、判断型指引优先于禁令清单、示例会限缩读者，以及以最后状态判定、变更前后各跑一次的遵守度检查（正面与负面准则、不计 agent 自己的报告、规则被漏掉的四种方式） |
| 1.3.0 | 2026-12-04 | 新增“以效果评量技能”：会产生发现的技能，以每次执行的发现数、被处理的发现与带着未处理发现被合并的变更来评量，而不是调用次数；每个发现归属到它的技能；长期没有发现或发现被忽略的技能是退役候选，交给删减流程 |
| 1.4.0 | 2026-12-23 | 说明可选的 `log-skill-use` 钩子（记录模型调用了哪些技能），以及它的记录量不到什么 |
| 1.5.0 | 2026-12-29 | 新增「新增规则前先问：要怎么强制」：删掉它、让程序挡，或写成文字并附理由与复查日 |

---

## 许可证

本标准采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 发布。
