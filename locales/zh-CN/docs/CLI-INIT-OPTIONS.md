---
source: ../../../docs/CLI-INIT-OPTIONS.md
source_version: 3.11.0
translation_version: 3.11.0
last_synced: 2026-12-29
source_hash: fb542c3f912d
status: current
---

# UDS CLI Init 选项完整指南

> **语言**: [English](../../../docs/CLI-INIT-OPTIONS.md) | [繁體中文](../../zh-TW/docs/CLI-INIT-OPTIONS.md) | 简体中文
>
> **版本**: 3.11.0
> **最后更新**: 2026-12-18

本文档详细说明 `uds init` 命令的每一个选项，包含使用情境、影响范围和建议选择。

---

## 目录

1. [AI 工具选择](#1-ai-工具选择)
2. [Skills 安装位置](#2-skills-安装位置)
3. [Standards Scope（标准范围）](#3-standards-scope标准范围)
4. [Format（标准格式）](#4-format标准格式)
5. [Standard Options（标准选项）](#5-standard-options标准选项)
6. [Extensions（扩展）](#6-extensions扩展)
7. [Integration Configuration（集成配置）](#7-integration-configuration集成配置)
8. [Content Mode（内容模式）](#8-content-mode内容模式)
9. [Methodology（开发方法论，实验性）](#9-methodology开发方法论实验性)
10. [CLI 参数对照表](#10-cli-参数对照表)

---

## 1. AI 工具选择

### 交互式提示

```
? Which AI tools are you using?
  ── Dynamic Skills ──
❯ ◉ Claude Code (推荐) - Anthropic CLI with dynamic Skills
  ── Static Rule Files ──
  ◯ Cursor (.cursorrules)
  ◯ Windsurf (.windsurfrules)
  ◯ Cline (.clinerules)
  ◯ GitHub Copilot (.github/copilot-instructions.md)
  ◯ Google Antigravity (.agents/AGENTS.md) - Gemini Agent
  ── AGENTS.md Tools ──
  ◯ OpenAI Codex (AGENTS.md) - OpenAI Codex CLI
  ◯ OpenCode (AGENTS.md) - Open-source AI coding agent
  ── Gemini Tools ──
  ◯ Gemini CLI (GEMINI.md) - Google Gemini CLI
  ──────────────
  ◯ None / Skip
```

### 说明

选择你在项目中使用的 AI 编码助手。CLI 会根据选择生成对应的集成文件。

### 支持的工具

| 工具 | 生成文件 | 格式 | 说明 |
|------|----------|------|------|
| **Claude Code** | `CLAUDE.md` | Markdown | Anthropic CLI，支持动态 Skills |
| **Cursor** | `.cursorrules` | Plaintext | Cursor IDE 规则文件 |
| **Windsurf** | `.windsurfrules` | Plaintext | Windsurf IDE 规则文件 |
| **Cline** | `.clinerules` | Plaintext | Cline 扩展规则文件 |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Markdown | Copilot 自定义指示 |
| **Google Antigravity** | `.agents/AGENTS.md` | Markdown | Gemini Agent 系统指令 |
| **OpenAI Codex** | `AGENTS.md` | Markdown | OpenAI Codex CLI |
| **OpenCode** | `AGENTS.md` | Markdown | 开源 AI 编码 Agent（与 Codex 共用文件） |
| **Gemini CLI** | `GEMINI.md` | Markdown | Google Gemini CLI |

### 分类

```
── Dynamic Skills ──
  Claude Code (推荐) - 支持动态 Skills 加载

── Static Rule Files ──
  Cursor, Windsurf, Cline, GitHub Copilot, Google Antigravity

── AGENTS.md Tools ──
  OpenAI Codex, OpenCode (共用 AGENTS.md)

── Gemini Tools ──
  Gemini CLI
```

### 使用情境

| 情境 | 建议选择 |
|------|----------|
| 主要使用 Claude Code | 只选 Claude Code |
| 团队成员使用不同工具 | 选择所有团队使用的工具 |
| 想要最完整的规则覆盖 | 选择 Claude Code + 其他工具 |

### 注意事项

- **Codex + OpenCode**：两者共用 `AGENTS.md`，只会生成一份文件
- **`AGENTS.md` 会要求先读规则**：UDS 区块请工具在第一次回答之前，先读每次回答都适用的规则。每个会话会多用一些输入 token
- **只选 Claude Code**：会触发 Skills 安装位置提示
- **选择多个工具**：会统一使用相同的集成配置

---

## 2. Skills 安装位置

### 交互式提示（多 Agent 选择）

```
? Select AI agents to install Skills for:
  ── Claude Code ──
  ◯ Claude Code (User Level) - ~/.claude/skills/
❯ ◉ Claude Code (Project Level) - .claude/skills/   （预先勾选：主要路径）
  ── OpenCode ──
  ◯ OpenCode (User Level) - ~/.config/opencode/skill/
  ◯ OpenCode (Project Level) - .opencode/skill/
  ── Cline ──
  ◯ Cline (User Level) - ~/.cline/skills/
  ◯ Cline (Project Level) - .cline/skills/
  ── 其他 Agents ──
  ◯ Roo Code, Codex, Copilot, Windsurf, Gemini CLI...
  ──────────────
  ◯ Skip Skills Installation
```

### 说明

选择要安装 Skills 的 AI agents。**v3.5.0 支持同时安装 Skills 到多个 agents**。每个 agent 有自己的 skills 目录路径。

### 选项

| Agent | User Level 路径 | Project Level 路径 | 备注 |
|-------|-----------------|-------------------|------|
| **Claude Code** | `~/.claude/skills/` | `.claude/skills/` | 也支持 Plugin Marketplace |
| **OpenCode** | `~/.config/opencode/skill/` | `.opencode/skill/` | 完整 SKILL.md 支持 |
| **Cline** | `~/.cline/skills/` | `.cline/skills/` | 使用 Claude skills 路径 |
| **Roo Code** | `~/.roo/skills/` | `.roo/skills/` | 模式特定: `.roo/skills-{mode}/` |
| **OpenAI Codex** | `~/.codex/skills/` | `.codex/skills/` | 完整 SKILL.md 支持 |
| **GitHub Copilot** | `~/.copilot/skills/` | `.github/skills/` | 完整 SKILL.md 支持 |
| **Windsurf** | `~/.codeium/windsurf/skills/` | `.windsurf/skills/` | 2026/01 起支持 Skills |
| **Gemini CLI** | `~/.gemini/skills/` | `.gemini/skills/` | 预览支持 |

> **注意**: Cursor 尚不支持 SKILL.md 格式（使用 `.mdc` rules 格式）。

### 详细说明

#### Plugin Marketplace（替代方式，有限制）

它不是提示里的选项，而是 Claude Code 自己的插件系统。要用它，请取消提示中的所有勾选（或加 `--skills-location marketplace`），再在 Claude Code 内执行：

```bash
/plugin marketplace add AsiaOstrich/universal-dev-standards
/plugin install universal-dev-standards@asia-ostrich
```

**优点**：
- 由 Claude Code 更新，不用自己下命令
- 项目内不放文件

**限制**：
- 只支持 Claude Code
- 只有英文技能文本（插件设置没有语言选择）
- 只跟正式版：UDS 的测试版不会有测试版技能，也无法锁定特定版本
- 需要网络连接
- `uds check` 无法逐文件比对它的技能文件
- 项目内也装了技能时，Claude Code 会把每个技能列两次；`uds check` 会警告

#### User Level

```
~/.claude/skills/
├── universal-dev-standards/
│   ├── ai-collaboration-standards/
│   ├── commit-standards/
│   └── ...
```

**优点**：
- 所有项目共用
- 可离线使用
- 可手动控制版本

**缺点**：
- 需要手动更新
- 不会随项目版本控制

#### Project Level（主要路径，也是 `uds init --yes` 的默认）

繁体与简体中文技能文本都放在 npm 包内（`--locale zh-tw` 或 `zh-cn`），所以安装它们不需要网络。如果某份 UDS 缺少这些文本，UDS 会明说，并改装英文版。


```
your-project/
├── .claude/
│   └── skills/
│       └── universal-dev-standards/
│           ├── ai-collaboration-standards/
│           └── ...
```

**优点**：
- 可加入 Git 版本控制
- 团队成员共享相同版本
- 项目独立，不影响其他项目

**缺点**：
- 增加项目大小
- 需要手动更新
- 建议加入 `.gitignore`（视需求）

### 决策流程

```
你用哪些 AI 工具？
    │
    ├─ 任何读 SKILL.md 的工具（Claude Code、OpenCode、Codex、Copilot……）
    │     → Project Level（主要路径，预先勾选）
    │         └─ 也想让这台机器上每个项目都有技能？ → 再加 User Level
    │
    └─ 只用 Claude Code，且英文文本、只跟正式版、
       项目内不放文件都可以？
          → Plugin Marketplace（--skills-location marketplace）
```

---

## 3. Standards Scope（标准范围）

> **这已经不是一个选项了。** `uds init` 不会问要复制哪些标准，也没有对应的选项。本指南先前描述过一个提示（“How should standards be installed? Lean / Complete”），用来在“只复制 Reference 标准”与“复制 Reference 加 Skill 标准”之间选择。`uds init` 的流程里没有这个提示：它背后的函数 `promptStandardsScope()` 自 5.0（让 `uds init` 安装所有标准的那个版本）起就没有被调用过，并已在 7.1 移除。

`uds init` 内部仍会存一个范围值（安装 Skills 时是 `minimal`，`--skills-location none` 时是 `full`），但没有任何代码读它。`uds init -y --skills-location project` 与 `uds init -y --skills-location none` 会把同一批标准复制到 `.standards/`（2026-12-17 实测是 73 份）。

要看项目有哪些标准，读 `.standards/manifest.json` 的 `standards`。要补装 `uds init` 没装的标准，用 `uds update --add-standard <id>`。

---

## 4. Format（标准格式）

### 交互式提示

```
? Select standards format:
❯ Compact (推荐) - YAML format, optimized for AI reading
  Detailed - Full Markdown, best for human reading
  Both (进阶) - Include both formats
```

### 说明

决定复制的标准文件格式。

### 选项

| 格式 | 文件类型 | Token 使用量 | 适用情境 |
|------|----------|--------------|----------|
| **Compact** (推荐) | `.ai.yaml` | 约小 31%<sup>†</sup> | AI 助手使用、自动化 |
| **Detailed** | `.md` | 标准 | 人工阅读、团队培训 |
| **Both** | 两种都有 | 较高 | 需要两种用途 |

<sup>†</sup> 2026-07-23 实测，涵盖同时具备两种形式的 135 份标准：
`.ai.yaml` 872,380 bytes，`.md` 1,271,471 bytes。重现指令见
[Content Architecture §7](../../../docs/reference/CONTENT-ARCHITECTURE.md#7-how-to-re-measure)。
此数字原本写「约减少 80%」，**没有任何量测支持**——
选这个选项的理由应是「结构化、机器好解析」，不是「省很多 token」。

### 详细说明

#### Compact (推荐)

```yaml
# commit-message.ai.yaml
format: "<type>(<scope>): <subject>"
types:
  feat: New feature
  fix: Bug fix
  docs: Documentation
rules:
  - subject_max_length: 72
  - use_imperative_mood: true
```

**特点**：
- 结构化 YAML 格式——解析结果确定
- 适合 AI 解析
- 体积约为 Markdown 版的 69%（约小 31%，实测；见上方注）

#### Detailed

```markdown
# Commit Message Guide

## Format
<type>(<scope>): <subject>

## Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation

## Rules
- Subject line maximum 72 characters
- Use imperative mood: "add" not "added"
```

**特点**：
- 易于人工阅读
- 详细说明和示例
- 适合团队培训

#### Both

同时复制两种格式，适合需要：
- AI 自动化处理
- 人工参考阅读

---

## 5. Standard Options（标准选项）

### 说明

针对特定标准的配置选项。

### 5.1 Git Workflow

#### 交互式提示

```
? Select Git branching strategy:
❯ GitHub Flow (推荐) - Simple, continuous deployment
  GitFlow - Structured releases with develop/release branches
  Trunk-Based - Direct commits to main, feature flags
```

决定团队的 Git 分支策略。

| 策略 | 说明 | 适用情境 |
|------|------|----------|
| **GitHub Flow** (推荐) | 简单，持续部署 | 小团队、Web 应用、持续部署 |
| **GitFlow** | 结构化，有 develop/release 分支 | 大团队、定期发布、多版本维护 |
| **Trunk-Based** | 直接提交 main，feature flags | 高度自动化、成熟 CI/CD |

#### GitHub Flow

```
main ──────────────────────────────>
       \         /
        feature ─
```

- 只有 `main` 分支
- Feature branch → PR → Merge
- 适合持续部署

#### GitFlow

```
main    ─────────────────────────────>
              \         /
develop ───────────────────────────>
           \   /     \   /
         feature   release
```

- `main` + `develop` 分支
- Feature → develop → release → main
- 适合计划性发布

#### Trunk-Based

```
main ─────────────────────────────>
       │   │   │
       ↑   ↑   ↑
     直接提交或极短 PR
```

- 所有人直接提交 main
- 使用 feature flags
- 需要高度自动化测试

### 5.2 Merge Strategy

#### 交互式提示

```
? Select merge strategy:
❯ Squash Merge (推荐) - Clean history, one commit per PR
  Merge Commit - Preserve full branch history
  Rebase + Fast-Forward - Linear history, advanced
```

决定 PR 合并方式。

| 策略 | 说明 | 适用情境 |
|------|------|----------|
| **Squash Merge** (推荐) | 压缩为单一 commit | 干净历史、大多数项目 |
| **Merge Commit** | 保留完整分支历史 | 需要追踪详细历史 |
| **Rebase + Fast-Forward** | 线性历史，进阶 | 追求完美线性历史 |

### 5.3 Commit Language

#### 交互式提示

```
? Select commit message language:
❯ English (推荐) - Standard international format
  Traditional Chinese (繁体中文) - For Chinese-speaking teams
  Bilingual (双语) - Both English and Chinese
```

决定提交信息的语言。

| 语言 | 示例 | 适用情境 |
|------|------|----------|
| **English** (推荐) | `feat(auth): add OAuth2 support` | 国际团队、开源项目 |
| **Traditional Chinese** | `feat(auth): 实作 OAuth2 支援` | 繁体中文团队（英文类型，中文主旨） |
| **Bilingual** | `feat(auth): add OAuth2 / 新增 OAuth2` | 双语环境 |

### 5.4 Test Levels

#### 交互式提示

```
? Select test levels to include:
❯ ◉ Unit Testing (70% pyramid base)
  ◉ Integration Testing (20%)
  ◯ System Testing (7%)
  ◯ E2E Testing (3% pyramid top)
```

选择要包含的测试层级。

| 层级 | 覆盖率建议 | 说明 |
|------|------------|------|
| **Unit Testing** | 70% | 单元测试（默认选中）|
| **Integration Testing** | 20% | 集成测试（默认选中）|
| **System Testing** | 7% | 系统测试 |
| **E2E Testing** | 3% | 端到端测试 |

---

## 6. Extensions（扩展）

### 说明

根据项目的语言、框架、地区设置，复制对应的扩展标准。

### 6.1 Language Extensions（语言扩展）

#### 交互式提示

```
? Detected language(s). Select style guides to include:
❯ ◉ C# Style Guide
  ◉ PHP Style Guide (PSR-12)
```

> 注意：此提示仅在项目中检测到相关语言时才会显示。

| 扩展 | 文件 | 检测方式 |
|------|------|----------|
| **C#** | `csharp-style.md` | `.cs` 文件、`.csproj` |
| **PHP** | `php-style.md` | `.php` 文件、`composer.json` |

### 6.2 Framework Extensions（框架扩展）

#### 交互式提示

```
? Detected framework(s). Select patterns to include:
❯ ◉ Fat-Free Framework Patterns
```

> 注意：此提示仅在项目中检测到相关框架时才会显示。

| 扩展 | 文件 | 检测方式 |
|------|------|----------|
| **Fat-Free** | `fat-free-patterns.md` | Fat-Free Framework 相关文件 |

### 6.3 Locale Extensions（地区扩展）

#### 如何决定

没有独立的地区问题。`uds init` 的第一个问题是显示语言（English、繁体中文或简体中文），地区扩展会跟着安装。本指南先前画过一个“Use Traditional Chinese locale? (y/N)”提示；它背后的函数 `promptLocale()` 自 5.0 起就没有被调用过，并已在 7.1 移除。非交互模式（`-y`）用 `--locale zh-tw`（或 `zh-cn`、`en`）设置。

| 扩展 | 文件 | 说明 |
|------|------|------|
| **zh-TW** | `zh-tw.md` | 繁体中文本地化指引 |

### 自动检测

CLI 会自动检测项目特征并预选相关扩展：

```bash
uds init
# Detecting project characteristics...
# Languages: javascript, typescript
# Frameworks: react
# AI Tools: cursor
```

---

## 7. Integration Configuration（集成配置）

### 说明

针对非 Claude Code 工具（Cursor、Windsurf、Cline 等）的集成文件配置。

### 配置项目

#### 规则类别

选择要嵌入的规则类别：

| 类别 | 说明 |
|------|------|
| `anti-hallucination` | 反幻觉协议 |
| `commit-standards` | 提交信息标准 |
| `code-review` | 代码审查清单 |
| `testing` | 测试标准 |
| `git-workflow` | Git 工作流程 |
| `documentation` | 文档标准 |
| `error-handling` | 错误处理 |
| `project-structure` | 项目结构 |
| `spec-driven-development` | 规格驱动开发 |

#### Detail Level（详细程度）

| 程度 | 说明 | 文件大小 |
|------|------|----------|
| **Minimal** | 最精简的规则 | 最小 |
| **Standard** (默认) | 标准详细度 | 中等 |
| **Comprehensive** | 完整详细说明 | 较大 |

#### 现有文件处理

如果集成文件已存在：

| 策略 | 说明 |
|------|------|
| **Overwrite** | 完全覆写 |
| **Merge** | 合并（避免重复区段）|
| **Append** | 附加到现有内容 |
| **Keep** | 保留现有文件 |

### 共享配置

当选择多个 AI 工具时，所有工具会共享相同的配置：

```
选择: Cursor + Windsurf + Cline
     ↓
共享配置提示（一次设定）
     ↓
生成三个文件，使用相同规则
```

---

## 8. Content Mode（内容模式）

### 交互式提示

```
? Select content level:
❯ Standard (推荐) - Summary + links to full docs
  Minimal - Core rules only (smallest)
```

### 说明

决定 AI 工具集成文件中嵌入多少标准内容。

> **第三个模式 `full`（Full Embed）已于 UDS 6.9.0 移除。**
> 它从来没有产生过与 `index` 不同的文件——生成器只在 `minimal` 上分支，
> 因此两者在实测的 24 组（工具 × 语言）组合中输出逐位相同。
> `--content-mode full` 仍然接受，并解析为 `index`；manifest 中记录的 `full`
> 会在下一次执行时改写为 `index`。**任何项目拿到的文件都不会改变**，
> 因为两个模式本来就产生相同的字节。详见 XSPEC-357 R7。

### 选项

| 模式 | 内容 | 适用情境 |
|------|------|----------|
| **Standard**（`index`，推荐） | 标准索引 + MUST/SHOULD 任务对照表 | 大多数项目 |
| **Minimal**（`minimal`） | 仅文件引用 | 由 Skills 提供任务指引的项目 |

### 详细说明

#### Minimal 模式

**生成内容**：简单的标准参考列表

```markdown
## 规范文档参考

**重要**：执行相关任务时，务必读取并遵循 `.standards/` 目录下的对应规范：

**核心规范：**
- `.standards/anti-hallucination.md`
- `.standards/commit-message.ai.yaml`
- `.standards/checkin-standards.md`

**选项：**
- `.standards/options/github-flow.ai.yaml`
```

**特点**：
- 只列出文件路径
- AI 需要主动读取 `.standards/`
- 最小文件大小

**适用情境**：
- ✅ 旧项目迁移，不想大幅改动
- ✅ 小型项目 / 原型
- ✅ 文件大小敏感
- ⚠️ 风险：AI 可能不会主动读取

#### Standard 模式 (推荐)

**生成内容**：合规指示 + 标准索引

```markdown
## Standards Compliance Instructions

**MUST follow** (每次都要遵守):
| Task | Standard | When |
|------|----------|------|
| AI collaboration | anti-hallucination.md | Always |
| Writing commits | commit-message.ai.yaml | Every commit |
| Committing code | checkin-standards.md | Every commit |

**SHOULD follow** (相关任务时参考):
| Task | Standard | When |
|------|----------|------|
| Adding logging | logging-standards.md | When writing logs |
| Writing tests | testing.ai.yaml | When creating tests |

## Installed Standards Index

所有规范位于 `.standards/`：

### Core (6 standards)
- `anti-hallucination.md` - AI 协作防幻觉规范
- `commit-message.ai.yaml` - 提交信息格式
...
```

**特点**：
- **MUST / SHOULD** 优先级分类
- 任务对应表（Task → Standard → When）
- 告诉 AI **何时**该读取哪个标准
- 平衡文件大小与可见性

**适用情境**：
- ✅ 大多数项目
- ✅ 希望 AI 遵守规范但不想文件太大
- ✅ AI 工具会读取项目文件

#### Full Embed 模式（已移除）

这一节原本描述一个把完整规则正文嵌入集成文件的模式，声称能「**保证**」AI
看到所有标准，并产生「比 Index 大 3-5 倍」的文件。

**这些从来都没有被实现。** `full` 与 `index` 走同一条代码路径、写出相同的字节。
它也不可能按描述运作：`.standards/` 约 248k token，远超过任何集成文件装得下的量。
该模式已于 UDS 6.9.0 移除（XSPEC-357 R7），现在解析为 `index`。

若你当初是为了合规理由选择它，你拿到的一直都是 `index` 的输出，
因此产生的文件不会有任何改变。

### 决策流程

```
开始选择内容模式
        │
        ▼
  ┌─────────────────────────────┐
  │ 是否已安装 Skills 并由它     │
  │ 提供任务指引？               │
  └─────────────────────────────┘
        │
    ┌───┴───┐
    │       │
   是       否
    │       │
    ▼       ▼
Minimal  Index
```

### 使用案例

| 案例 | 推荐模式 | 理由 |
|------|----------|------|
| 创业团队的 SaaS 项目 | **Index** | 平衡效率与规范 |
| 银行核心系统 | **Index** | 索引会列出每一条适用标准与适用时机 |
| 个人 side project | **Minimal** | 轻量就好 |
| 开源项目 | **Index** | 让贡献者 AI 知道规范 |
| 从旧设置迁移 | **Minimal** | 保留现有设置 |
| 新导入 AI 的传统企业 | **Index** | 与已移除的 `full` 模式产出相同 |

---

## 9. Methodology（开发方法论，实验性）

### 交互式提示

```
? Which development methodology do you want to use?
❯ TDD - Test-Driven Development (Red → Green → Refactor)
  BDD - Behavior-Driven Development (Given-When-Then)
  SDD - Spec-Driven Development (Spec First, Code Second)
  ATDD - Acceptance Test-Driven Development
  ──────────────
  None - No specific methodology
```

> **⚠️ 实验性功能**：此功能需要使用 `-E` 或 `--experimental` 标志才能启用。将在 v4.0 重新设计。

### 说明

选择开发方法论来指导项目的工作流程。此选项仅在使用 `--experimental` 标志时才会出现。

### 选项

| 方法论 | 全名 | 说明 |
|--------|------|------|
| **TDD** | Test-Driven Development | Red → Green → Refactor 循环 |
| **BDD** | Behavior-Driven Development | Given-When-Then 情境 |
| **SDD** | Spec-Driven Development | Spec First, Code Second |
| **ATDD** | Acceptance Test-Driven Development | 以验收标准为焦点 |
| **None** | - | 不使用特定方法论 |

### 启用实验性功能

```bash
# 启用实验性功能
uds init -E

# 或使用完整形式
uds init --experimental
```

---

## 10. CLI 参数对照表

### 交互模式 vs 非交互模式

| 选项 | 交互式提示 | CLI 参数 | 默认值 |
|------|------------|----------|--------|
| AI Tools | `promptAITools()` | - (检测) | 自动检测 |
| Skills Location | `promptSkillsInstallLocation()` | `--skills-location` | `project` |
| Standards Scope | -（不会询问；见[标准范围](#3-standards-scope标准范围)） | - | - |
| Format | `promptFormat()` | `-f, --format` | `ai` |
| Git Workflow | `promptGitWorkflow()` | `--workflow` | `github-flow` |
| Merge Strategy | `promptMergeStrategy()` | `--merge-strategy` | `squash` |
| Output Language | `promptOutputLanguage()` | `--output-lang` | `english` |
| Test Levels | `promptTestLevels()` | `--test-levels` | `unit,integration` |
| Language | `promptLanguage()` | `--lang` | 自动检测 |
| Framework | `promptFramework()` | `--framework` | 自动检测 |
| 显示语言与地区 | `promptDisplayLanguage()`（第一个问题；地区扩展跟着安装） | `--locale` | 依次为 `.uds/install.yaml`、`~/.udsrc`、`UDS_LOCALE`、`LANG`；都没有就是 `en` |
| Content Mode | `promptContentMode()` | `--content-mode` | `index` |
| Capability layer（能力层） | `promptCapabilityTier()` | `--capability-tier` | `standard`（没有任何设置时询问；见 [Skill 能力层](SKILL-CAPABILITY-LAYERS.md)） |
| Methodology | `promptMethodology()` | - | `null` (需 `-E`) |

### 控制标志

| 标志 | CLI 参数 | 说明 |
|------|----------|------|
| 非交互模式 | `-y, --yes` | 跳过交互提示，使用默认值 |
| 实验性功能 | `-E, --experimental` | 启用实验性功能（开发方法论选择） |
| AGENTS.md | `--agents-md` | 生成 AGENTS.md 通用摘要（默认：未选 codex/opencode 时自动生成） |
| 不生成 AGENTS.md | `--no-agents-md` | 不建立也不改写根目录的 `AGENTS.md`（init 与之后的更新都一样）；Codex 与 OpenCode 读这个文件，所以它们拿不到 UDS 指示 |
| 强制执行 Hooks | `--with-hooks` | 安装已安装标准所声明的强制执行 hooks（commit message、security、logging、技能使用记录、记忆文件里的凭证，以及安装了 turn-completion 标准时的 turn-completion） |
| 不装 git hooks | `--no-git-hooks` | 不安装任何 git hook：pre-commit 检查与 [commit-msg hook](#提交信息检查git-commit-msg-hook) 都不装（默认两个都会安装） |
| 内容布局 | `--content-layout` | 内容布局（`flat`、`layered`）- 默认：`flat` |
| Claude Code 目标文件 | `--claude-target` | Claude Code 集成内容要写到哪里：`project`（`CLAUDE.md`，默认）或 `local`（`CLAUDE.local.md`） |
| 个人安装 | `--personal` | 在团队仓库只给自己用 UDS；见[个人安装](#个人安装--personal) |
| 不设置某一层检查 | `--no-layer` `<1-5>` | 不设置这一层（可重复）；见[静态分析](#在-uds-check-做静态分析第-2-层) |
| 界面语言 | `--ui-lang` | 提示界面语言（`en`、`zh-tw`、`auto`）- 默认：`auto` |
| 模式（已弃用） | `-m, --mode` | 安装模式（skills, full）- 请改用 `--skills-location` |
| 强制覆盖 | `-f, --force` | 覆盖现有配置（供 `uds ai-context init` 使用） |

### 提交前标准检查（git hook 接线）

只要项目是 git 仓库，`uds init` 就会设定“`git commit` 时跑 `uds check`”，除非加上
`--no-git-hooks`。Node.js 项目（检测到 `package.json`）写入
`.husky/pre-commit`，否则写入 `.git/hooks/pre-commit`，接着会确保 git 真的
会执行它：设定 `git config --local core.hooksPath .husky`（非 Node 项目则
保留原生 `.git/hooks` 默认不动）——这与 husky 自己的 `npx husky` bootstrap
内部所做的事完全相同，只是直接做，让检查立刻生效，不论最后有没有装 husky。

以下两件事是刻意不做的：

- **替你安装 husky，或改动 `package.json` 的依赖。** husky 要不要作为依赖
  由你决定；上面的接线不论有没有 husky 都能运作。若项目已经把 husky 列为
  依赖，`uds init` 也会顺手串接它的 `prepare` script（`"prepare": "既有内容
  && husky"`），让未来的 `npm install` 也保持 husky 自己的 bootstrap 同步
  ——这是锦上添花，不是这道接线能否生效的关键。
- **覆盖你自己的 git hook 设定。** 若 `core.hooksPath` 已经指向别处，或
  `.git/hooks/pre-commit` 已经存在，`uds init` 会两者都不动，并打印检查
  **未启用**，附上原因与手动修复方式。

`git config core.hooksPath` 是**本机、per-clone 的设定——不会进版控。**
跑 `uds init` 只会让“跑过这个命令的那个 clone”生效；其他人 clone 这个
仓库后要自己再跑一次 `uds init`（或 `uds check` 打印的那一行修复命令）。
`uds check` 会检测“`.husky/pre-commit`／`.git/hooks/pre-commit` 存在，但
实际不在 git 真正会执行的路径上”的情况——包含在这次修复之前就已采用
UDS 的项目——并在 `[pre-commit]` 下回报同样的修复方式；此警告不影响
`uds check --ci` 的退出码。

### 提交信息检查（git commit-msg hook）

`uds init` 也會安裝 git 原生的 `commit-msg` hook，所以格式不合的提交信息会被拦下，不论是哪个 AI 工具（或没有用工具）提交的。在此之前，只有 Claude Code 有这道检查，而且要加 `--with-hooks`（挂在它 Bash 工具上的 PreToolUse hook）。默认开启；`--no-git-hooks` 会把它和 pre-commit 检查一起关闭：

```bash
uds init --no-git-hooks                  # 不安装任何 git hook，并把这个选择记在项目里
uds update --git-hooks                   # 装进没有它的项目（一般的 update 绝不会自己装）
uds update --no-git-hooks                # 之后再关闭：移除 UDS 安装的，并记录选择
uds check                                # 在 [commit-msg] 下报告这个 hook 的状态
```

- **检查什么。** 与 Claude Code hook 同一套规则（`scripts/hooks/validate-commit-msg.mjs`）：第一行必须是 `<type>(<scope>): <subject>`，type 取自 `.standards/options/` 里已安装的 commit-message 选项文件（没有选项文件时用 Conventional Commits 的集合）。它**不**套用标准里 72 字符的 `subject-max-length` 规则（`uds simulate -s commit-message` 会套用）：双语单行主旨（`<English>. <中文>.`）常常比这长。git 自己生成的主旨（`Merge ...`、`Revert "..."`、`fixup! ...`、`squash! ...`、`amend! ...`）不检查，信息文件里的注释行也忽略。
- **装在哪里。** `.git/hooks/commit-msg`；Node 项目若 `uds init` 已把 `core.hooksPath` 指向 `.husky`（见上节），则是 `.husky/commit-msg`。它从本项目的 `node_modules/.bin` 或 `PATH` 执行 `universal-dev-standards check --commit-msg "$1"`，不经过 `npx`。找不到 CLI 时，hook 会说明并拦下提交，规则与 pre-commit hook 相同；`git commit --no-verify` 可跳过一次。
- **绝不动的东西。** 不是 UDS 的 `commit-msg` hook、不是 `uds init` 自己接上的 `.husky` 的其他 `core.hooksPath`（`.githooks`、husky 9 的 `.husky/_`、全局设置），以及你改过的 UDS hook。这几种情况 `uds init` 与 `uds update` 都只打印一行，说明如何自己加上这个检查：`universal-dev-standards check --commit-msg "$1"`。把自己的 hook 里的标记行（`# UDS commit-msg hook`）删掉，就能永远保留它。
- **关闭会被记住。** `--no-git-hooks` 关掉 UDS 安装的每一个 git hook。它把 `gitHooks.commitMsg: "off"` 与 `gitHooks.preCommit: "off"` 记在 `.standards/manifest.json`，所以 `uds update` 两个都不会再装——你的 clone 与同事的 clone 都一样。`uds init --no-git-hooks` 不写 hook 文件、不设 `core.hooksPath`、不改 `package.json`。`uds update --no-git-hooks` 用与 `uds uninstall` 相同的规则移除 pre-commit 检查：整个文件都是 UDS 的才删文件；文件里有你自己的命令时，只拿掉 UDS 的段落。只有 `core.hooksPath` 指向 `.husky`、而且那里已经没有东西时才会取消设置。`uds init` 串进去的 `prepare` 命令不会改回。`uds update --git-hooks` 会把两个都装回来。
- **7.3 的改变。** 到 7.2 为止，这个选项只关 commit-msg hook。当时用过它的项目，更新后 pre-commit 检查仍在；要移除就再执行一次 `uds update --no-git-hooks`。只想不用 commit-msg hook 的话，删掉该文件并执行 `uds update --dismiss-hint commit-msg-hook`。
- **`uds update` 不会自己安装它。** git hook 是每份 clone 各自一份，所以在这个 hook 出现之前就设置好的项目，以及新 clone，都没有它。一般的 `uds update`（含 `--plan`）什么都不装；当项目没有 hook、也没有记录不要时，只打印一行：这个 hook 做什么、`uds update --git-hooks` 开启、`uds update --dismiss-hint commit-msg-hook` 不再提示。只有 `--git-hooks` 才会安装（`--git-hooks --plan` 只说会做什么，不写文件）。已经存在、没被改过的 UDS hook，一般的 update 仍会更新它。
- **`uds check`** 在 `[commit-msg]` 下报告四种状态之一：运作中、已关闭（选择不装）、别人的 hook 且没有执行 UDS 检查、这份 clone 没有 hook。只有“运作中”读起来是已检查，而且四种都不会改变 `uds check --ci` 的退出码。
- **`uds uninstall`** 会移除 UDS 写入且没被改过的 hook，被改过的会保留。

### 还没开启的功能（`uds update`、`uds check`）

有些功能会改变项目的行为，而 `uds update` 绝不会在已有项目里自己把它们打开。它们登记在随包出货的登记表里（`cli/opt-in-features.json`）。`uds update`（单独运行、`--plan`、`--apply`、`--force`）会为每个“项目还没开、也没要求别再提”的功能打印一行，`uds check` 打印同样的行。目前登记表只有一个功能：git `commit-msg` hook（代号 `commit-msg-hook`，见上）；`uds check` 对它另有更完整的 `[commit-msg]` 行，所以不会打印两次。

```bash
uds update --dismiss-hint commit-msg-hook      # 让 `uds update` 与 `uds check` 不再为这个项目询问这个功能
uds update --plan --dismiss-hint commit-msg-hook   # 说明它会记录什么，不写入任何东西
```

- `--dismiss-hint <代号>` 会在 `.standards/manifest.json` 记下 `optInHints.dismissed.<代号>`。代号不存在时退出码为 1，并列出现有的代号。这条记录在 `update --apply`、`update --force`、从旧版 manifest 升级与 `check --restore` 之后都还在；功能开启后，下一次真正的 `uds update` 会把它移除。
- 对 commit-msg hook 来说，`--no-git-hooks` 也会停止询问，但它会关掉 UDS 安装的每一个 git hook，包含 pre-commit 检查；之后 `uds check` 会把这个 hook 报告为已关闭（选择不装）。`--dismiss-hint commit-msg-hook` 让两边都不再询问：`uds update` 不再打印那一行；`uds check` 保留一行灰色的 `[commit-msg]`，说明这份 clone 的提交信息没有被检查，但不再要你开启 hook。（`core.hooksPath` 的警告是另一则消息，照旧显示。）
- 计划从某个版本起对已有项目默认开启的功能，会在它那一行写明（"Will be on by default from X.Y."）。
- 每 24 小时一次的“有新版本”通知，在最新版列出你这个版本不认识的 opt-in 功能时，会多一行。`UDS_NO_UPDATE_CHECK=1` 会关掉这个通知。
- 读不到登记表时，会在屏幕上报告，而且绝不改变退出码。

### 技能使用记录（`log-skill-use`）

`ai-instruction-standards` 声明了一个 hook，`scripts/hooks/log-skill-use.mjs`，用来记录模型调用了哪些技能。它和其他 hook 一样由 `--with-hooks` 安装（所以只会装进有 `ai-instruction-standards` 的项目；`uds init` 默认会安装它），形式是 matcher 为 `Skill` 的 `PreToolUse` 条目。

- 每次技能调用，它会在 `.standards/skill-use.jsonl` 追加一行：`{"timestamp":"<ISO 时间>","skill_name":"<名称>"}`。它绝不记录用户名或技能的参数。读不懂的内容会以 `skill_name` 为 `"unreadable"` 写入。
- 这个文件只留在你的机器上，不会上传；超过 2 MB 时会被裁成较新的一半。hook 一律以 0 退出，所以绝不会拦下技能调用。不想让它出现在 `git status` 的话，把 `.standards/skill-use.jsonl` 加进 `.gitignore`。
- `uds report` 读这个文件，列出模型调用了每个已安装技能几次，以及哪些已安装技能从未被调用（`uds report --since YYYY-MM-DD` 从那一天起算，按 UTC 计）。它统计的是模型发起的调用。你自己输入 `/名称` 时 Claude Code 是否也会运行这个 hook，目前没有测过，所以次数不等于“你用了哪些技能”，也不代表某个技能有没有用。

### 记忆文件里的凭证（`guard-memory-secrets`）

`developer-memory` 声明了一个 hook，`scripts/hooks/guard-memory-secrets.mjs`，由 `--with-hooks` 安装成 `PostToolUse` 条目，matcher 是 `Bash|Write|Edit|MultiEdit`。

- 工具写完记忆文件（`.memory/`、`.project-context/`、`~/.claude/projects/<项目>/memory/`、`.claude/agent-memory/`、`MEMORY.md`）之后，认得出的凭证会在文件里换成 `[REDACTED:<种类>]`。它告诉模型是哪一行、哪一种，不重复原值。其他文件不动。
- 执行过目的就是打印凭证的命令（`printenv`、`cat .env`、`gh auth token` 等）之后，同一次会话里那次输出写进记忆文件时也会遮蔽。为此它在系统临时文件夹保存加盐哈希，只有你读得到，7 天后删除。
- 读不懂输入，或记忆文件超过 5 MB 时，它会说明没有检查。
- 管不到：MCP 服务器保存的记忆、会话记录、没有固定格式的凭证、换句话说的值。它也可能遮到只是看起来像凭证的文字。完整清单在 `core/developer-memory.md` 第 3.1 节。

### Claude Code 以外的强制执行 Hooks

`--with-hooks` 一定会安装进 `.claude/settings.json`。六个有 hook 支持的标准
之一——`turn-completion-integrity`（见 CHANGELOG，6.13.0 与 6.14.0）——也会装进
**Codex**、**Gemini CLI**（过时）与 **Antigravity CLI**（`agy`），门槛是你有没有在 [AI 工具选择](#1-ai-工具选择)
里选了那个工具（或用非交互模式的工具标志带入）：

| 工具 | 写入的配置文件 | 触发条件 |
|------|---------------|---------|
| Codex | `.codex/hooks.json` | 选了 **OpenAI Codex** |
| Gemini CLI | `.gemini/settings.json` | 选了 **Gemini CLI** |
| Antigravity CLI | `.agents/hooks.json` | 选了 **Google Antigravity** |

没选的工具不会写入任何东西——`uds init` 不会在没用到 Codex、Gemini CLI 或 Antigravity
的项目里创建 `.codex/`、`.gemini/` 或 `.agents/` 目录。其余四个有 hook 支持的标准
（commit message 校验、logging、security，以及 `ai-instruction-standards` 的技能使用记录）目前仍只接到 Claude Code
（commit message 校验另有上面不依赖工具的 git `commit-msg` hook）；
为什么目前只推广 turn-completion-integrity，以及 Cursor 的现状
（已评估、不支持），见
[支持的执行环境](../../../core/turn-completion-integrity.md#supported-harnesses)。

### 什么工作用哪个技能：`CLAUDE.md` 里的一行

使用 Claude Code 时，`uds init` 与 `uds update` 会在 UDS 区块的最后加一行，例如 `技能对照：写提交信息→commit-standards；任务计划→plan。`。只列项目 `.claude/skills/` 里有的技能，最多五个；一个都没有就不写。装在主目录或由插件提供的技能不列。

整个区块里只有这一行可以自己改：改过或删掉之后，更新不会动你的版本，`uds check` 也不会当成损坏。请保留行尾的注释，UDS 靠它认出这一行。效果尚未测量。

### 决策记录：要写多少“万一选错”

`uds init` 与 `uds update` 会问一次。加 `-y` 时采用 `hard-to-reverse`，并打印一行说明怎么改。没有终端、也没加 `-y` 时，`uds update` 不问也不记。

| 设置 | 架构决策记录要写什么 |
|------|----------------------|
| `off` | 不多写 |
| `hard-to-reverse`（默认） | 写明容易或难以回头；难回头的再写会怎么失败、最强的反对意见、哪天回头看什么 |
| `every` | 每份都写以上全部 |

```bash
uds config set decisionRecords off   # 或 hard-to-reverse、every
uds config get decisionRecords
```

之后 `uds check` 会列出 `docs/adr/` 里设置打开后新增或改过的记录缺哪些项目，以及哪些决定已到回头看的日期。它只查有没有写，不判断写得好不好，也不改变退出码。选择记在 `.standards/manifest.json`；除非选项本身改了，之后更新不会再问。多用的 token 尚未测量。

### 收尾表：默认开启，一行命令关闭

装了 `turn-completion-integrity` 标准与 hook 之后，改过文件或运行过命令的回合，结尾要用表格写明每件事卡在谁身上。适用 Claude Code 与 Codex，目前只认英文与繁体中文。

```bash
uds config set blockerTable off   # 这个项目不再要求
uds config set blockerTable on    # 再打开
uds config get blockerTable
```

选择存在 `.uds/config.json`，下一个回合起生效，`uds update` 不会改动它。它只检查格式，看不出内容是否过期。

### 固定三段：默认开启，有自己的开关

同样的回合，还要在表格前依序写：做了什么、有没有坏掉、要你做什么。

```bash
uds config set threePartReport off   # 留着表格，不再要求三段
uds config set threePartReport on    # 再打开
uds config get threePartReport
```

它检查每一段在不在、顺序对不对、是不是空的，看不出内容是真是假。

### 为已初始化的项目补装 Hooks（`uds update --with-hooks`）

`uds init` 不能跑第二次，所以 `--with-hooks` 到不了已经初始化的项目——包括在 UDS 支持某个工具**之前**
（或在检测认得它之前）就初始化的项目。`uds update --with-hooks` 就是那扇门：

```bash
uds update --with-hooks --plan                   # 列出会装什么；不写任何文件
uds update --with-hooks                          # 补装缺少的 hooks
uds update --with-hooks --ai-tool antigravity    # 直接指定工具，不做检测
```

- **装给哪些工具。** `.standards/manifest.json` 里的工具，加上项目文件现在看得出来的（Claude Code：
  `.claude/` 或 `CLAUDE.md`；Codex：根目录 `AGENTS.md`；Gemini CLI：`GEMINI.md`；Antigravity：
  `.agents/AGENTS.md`、`.agents/rules/`、`.agents/workflows/`、`.agents/plugins/` 或
  `.agents/hooks.json`）。**`.agents/skills/` 不算 Antigravity 的标记**——Codex 也从同一个目录读项目技能，
  所以它分不出是哪个工具。`--ai-tool <列表>`（`claude-code`、`codex`、`gemini-cli`、`antigravity`，
  以逗号分隔）会取代检测。找不到任何工具时，它会说明、打印出如何指定，并以 1 退出。
- **不会动什么。** 已经装好的 hook 不会被重写。你自己的 hooks 不会被移除或重排：Claude、Codex、Gemini 的
  条目是合并进去；Antigravity 的 `.agents/hooks.json` 只写在 `uds-turn-completion-integrity` 这个键下面
  （不是合法 JSON 的 `hooks.json` 会原样保留并报告）。`scripts/hooks/` 里与随附版本不同的 hook 脚本会被保留并报告；
  加上 `--force` 才会覆盖。它改写的每一个脚本（没人改过的旧版，或加了 `--force` 时改过的那一个）都会先复制到
  `.uds-backups/`，输出会打印出位置；`uds update --rollback` 会把它放回去。
- **其他 `uds update` 形式。** 一般的 `uds update` 与 `uds update --apply`（含 `--force`）也会替换“旧版 UDS 装的、没人改过”的
  hook 脚本，同样先备份；改过的会保留（它们不会新增尚未安装的 hook，也不会做 `--force` 的覆盖——那仍属于这里）。
  `--plan` 会列出它会替换哪些脚本。缩限到 `--skills`、`--commands`、`--standards-only`、`--integrations-only`、
  `--sync-refs` 或 `--claude-target` 的执行不会动它们，并会明说。
- **计划会列出什么。** `--plan`（以及实际执行）会在每个工具那一行底下，逐条列出每个 hook：事件（限定工具的 matcher 放在方括号里，
  例如 `PreToolUse [Bash]`）、脚本、它来自哪个标准，以及该标准声明的 severity。已经接上的 hook 会标明并且不动；
  只有这个项目已安装的标准（`.standards/manifest.json` 的 `standards` 列表）的 hook 会被接上并列出；
  列表下面有一行点名“声明了 hook 但没安装”的标准，hook 属于这种标准的工具会报告“未接上”（退出码 0）。
  已经接上的 hook 一律不移除，不管它的标准有没有装。`uds init --with-hooks` 对 `init` 安装的标准遵守同一条规则。
  要接上你没装的标准的 hook，先安装标准（`uds update --add-standard <id>`），再跑 `--with-hooks`。
  Codex、Gemini CLI 与 Antigravity 各有一条，是它们对 `turn-completion-integrity` 检查的转接。
- **标准在 hook 接上之前只是文字。** `uds update --apply --add-standard <id>` 只安装标准文件；当该标准声明了 hook（`enforcement:` 区块），
  `--plan` 与 `--apply` 会明说这个 hook 没有装，并打印 `uds update --with-hooks`。`uds check` 对每个“已安装、但它的 hook 在项目所用工具里没有接上”的标准，
  打印一行信息（`ℹ [hooks]`）（hook 配置里没有这一条，或脚本不在 `scripts/hooks/`）；它不改变 `uds check --ci` 的判定与退出码，
  `uds check --json` 在 `hooks.notWired` 带同一份清单。
- **它不做什么。** 不更新标准、技能或集成文件（那是一般的 `uds update`），也不会把工具加进 manifest。
  它不能与 `--skills`、`--commands` 等其他 update 模式合用，合用时会明说。

### Hook 信任边界：`.claude/settings.json` 里的 hook 拦得住什么、拦不住什么

`uds init --with-hooks` 与 `uds update --with-hooks` 会把强制执行 hook 写进项目的 `.claude/settings.json`，并打印一段警告，说明这样做保证了什么。白话如下：

- **hook 做得到的事。** 拦下合作的用户或代理做出标准禁止的工具调用（例如 commit message 格式错误的提交）。
- **它不是什么。** 它不是强制执行的边界。用户自己在 Claude Code 里安装的 mod，可以放行被项目设置里的 hook 拦下的工具调用。mod 由用户（或组织）安装，不是 UDS 写进你项目的。
- **怎样让拦下成立。** 把同一个 hook 部署到 Claude Code 的**受管设置（managed settings）**。Claude Code 会在所有 mod 之前执行受管的 `PreToolUse` hook，它拦下就定案。另可考虑 `allowManagedModsOnly`；Claude Code 只从受管设置读这个设置，写在项目或用户设置文件里的同名键无效。UDS 不写受管设置，它们属于机器的管理者或贵组织的 Claude Code 部署。

以上是 Claude Code 文档所载的 hook 顺序与 mod 行为；请对照你所运行版本的 Claude Code 文档。

### 可选技能，以及加装或移除单个技能（`uds update --add-skill` / `--remove-skill`）

UDS 出货 `skills/` 底下所有技能，但自称可选的技能只会装进有要求它的项目。目前只有 `open-work`（文件夹
`open-work-assistant`）。`uds init` 与 `uds update` 不会装它；已经有它的项目（6.15.0-beta.1 曾把它装进所有
项目）会保留并照常更新。`uds update --plan`、`--apply`、`--skills` 结尾会有一段“Optional skills”，说明
这个项目里哪些技能是可选，以及各自的命令。

```bash
uds update --add-skill open-work            # 装进项目所有的 AI 工具文件夹，并记住
uds update --remove-skill commit            # 从这些文件夹删除一个技能（任何技能都可）；之后的更新不会装回
uds update --add-skill commit               # 把移除的技能放回去
uds update --remove-skill tdd --plan        # 只说明会做什么，不写任何东西
```

- 名称可以是技能名（`open-work`）或文件夹名（`open-work-assistant`）。UDS 没有出货的名称会以 1 结束并列出
  可用名称；同一个命令里有一个坏名称，其他的也不会执行。
- 选择记在 `.standards/manifest.json` 的 `skills` 底下：`extra`（项目要求的可选技能）与 `excluded`（项目
  移除的技能）。没有这两个键的 manifest 代表“没有做任何选择”。
- 用户级别的技能文件夹（`~/.claude/skills`）由这台机器上所有项目共用，所以移除时不动它，并打印路径。
- 两个选项都会先备份（`uds update --rollback` 可还原）。单独使用是一整个命令；与 `--apply`、`--force`、
  `--skills`、`--commands`、`--standards-only` 并用时，它们先执行，其余接着执行。

### 个人安装（`--personal`）

在团队仓库使用 UDS，而同事看不到：

```bash
uds init --personal
```

- **`git status` 不会出现任何东西。** UDS 产生的每个文件都会加进 `.git/info/exclude`（git 给这份 clone 专用的忽略清单），并列在屏幕上。不会动团队的 `.gitignore`。你自己创建的文件仍会出现，放在 `.claude/` 里也一样。
- **不改团队已提交的文件。** Claude Code 的内容写进 `CLAUDE.local.md`。其他工具读的文件（例如 `AGENTS.md`）若团队已提交，UDS 不会动它，并会明说；那个工具就拿不到 UDS 的指示。
- **不安装 git hook**，所以你的提交照团队的规则走。需要检查时自己执行 `uds check`。
- **会记住。** `uds update` 与 `uds config` 会隐藏新增的文件；若改到已提交的文件，会列出文件名。`uds uninstall` 会从 `.git/info/exclude` 移除这份清单。

必须在 git 仓库内使用，且不能和 `--claude-target project` 或 `--content-layout layered` 一起用。UDS 命令执行期间你刚好创建的文件也会被隐藏，屏幕上的清单看得到。同一个仓库的所有 worktree 共用 `.git/info/exclude`，但 UDS 本身要在每个 worktree 各装一次。

### Claude Code 集成目标文件（`--claude-target`）

UDS 默认把 Claude Code 内容写进 `CLAUDE.md`——团队共用、会进版本控制的那个文件。
若你是在一个**已有团队 `CLAUDE.md`** 的仓库里**个人采用** UDS，改用
`--claude-target local`：UDS 会改写入 `CLAUDE.local.md`，这是
[Claude Code 原生支持](https://code.claude.com/docs/en/memory.md)、
紧接在 `CLAUDE.md` 之后读入的文件，且完全不动团队的文件。

```bash
# 在有团队 CLAUDE.md 的仓库里个人采用
uds init -y --claude-target local
```

使用前有三件事要知道：

1. **要自己把它加进 gitignore**（或改用会代劳的 [`--personal`](#个人安装--personal)）。只用这个选项时，UDS 不会写 `.gitignore` 或
   `.git/info/exclude`——请自行把 `CLAUDE.local.md` 加进其中一个，
   否则它会像任何新文件一样被提交。
2. **只存在于创建它的那个 worktree。** 因为（你 gitignore 之后）它是未受版本控制的文件，
   在某个 `git worktree` 创建的 `CLAUDE.local.md` 在同一个仓库的另一个 worktree
   里看不到——每个 worktree 有自己的工作目录，未受版本控制的文件不会在 worktree 之间共享。
   若你使用多个 worktree，需要在每一个里分别执行
   `uds init --claude-target local`（或下方的 `uds update --claude-target local`）。
3. **`AGENTS.md` 不受影响。** `--claude-target` 只改变 Claude Code 内容要写到哪里。
   若 `--agents-md` 生成了通用的 `AGENTS.md` 摘要，它仍照常写进 `AGENTS.md`；
   若也不想让它进版本控制，一样要自己排除（例如通过 `.git/info/exclude`）。

已经用默认目标文件装好了，想不重装就切换？`uds update` 支持同一个标志：

```bash
# 把已有安装的 Claude Code 内容从 CLAUDE.md 移到 CLAUDE.local.md
uds update --claude-target local

# 移回去
uds update --claude-target project
```

这会从旧文件移除 UDS 区块（保留你自己写在里面的其他内容）、写进新文件，并更新
manifest——之后 `uds check` 校验的是新目标文件，不是旧的。

### 完整 CLI 示例

```bash
# 完全交互式
uds init

# 非交互式，使用默认值
uds init -y

# 指定所有选项
uds init -y \
  --format ai \
  --skills-location project \
  --workflow github-flow \
  --merge-strategy squash \
  --output-lang english \
  --test-levels unit,integration \
  --content-mode index

# 最小化集成文件（由 Skills 提供任务指引）
uds init -y --content-mode minimal

# 生成 AGENTS.md 通用摘要（--yes 模式默认生成）
uds init -y --agents-md

# 跳过 AGENTS.md 生成
uds init -y --no-agents-md

# 安装强制执行 hooks
uds init -y --with-hooks

# 分层 CLAUDE.md（子目录 context-aware loading）
uds init -y --content-layout layered

# 繁体中文团队
uds init -y --output-lang traditional-chinese --locale zh-tw

# 强制使用英文提示
uds init --ui-lang en

# 强制使用繁体中文提示
uds init --ui-lang zh-tw

# PHP 项目
uds init -y --lang php --framework fat-free

# 在有团队 CLAUDE.md 的仓库里个人采用
uds init -y --claude-target local

# 之后把已有安装切换到 CLAUDE.local.md，不需要重装
uds update --claude-target local
```

### 盘点项目有哪些检查（`uds check --layers`）

```bash
uds check --layers          # 或：uds check --layers --json
```

它列出七层：代码形状、静态分析、测试、形式化证明、运行期、反馈回路（提交前钩子与 CI）、规则与技能。每一层有一个答案：

| 答案 | 意思 |
|------|------|
| 有 | git 真正会用的提交前钩子，或 CI，有调用这一层的工具 |
| 装了但没在跑 | 工具在，但两者都没有调用它 |
| 没找到 | 找不到 UDS 认得的工具。形式化证明没找到不算缺 |
| 量不到 | 会跑什么是在 UDS 读不到的地方决定的；下面几行会指出是哪里 |
| 用户取消 | 运行过 `uds config set layers.<1-5> off`；不算缺 |

它只读文件，不执行项目的任何工具，不写任何文件，退出码一律是 0。它会跟踪 package 脚本、`lint-staged`、pre-commit 框架、lefthook、shell 脚本、GitHub Actions 与 GitLab CI。它不跟踪 `make` 等任务工具、用 `node` 或 `python` 启动的程序、别的仓库的工作流，以及其他 CI 系统。它认得 Node 与 Python 项目的工具。“有”只代表工具有被调用，不代表设置够严。

### 在 `uds check` 做静态分析（第 2 层）

新项目由 `uds init` 设置好，并在最后一个问题之前先列出会写什么、加什么：

| 项目 | `uds init` 做什么 |
|------|-------------------|
| 有 ESLint 或 Ruff | 不改任何文件；`uds check` 用你的设置运行你自己的工具 |
| Node，没有这类工具 | 用项目的包管理工具加入 `eslint`，并写入 14 条规则的 `eslint.config.mjs`，只看 JavaScript |
| Python，找得到 Ruff | 写入 10 条规则的 `ruff.toml` |
| Python，没有 Ruff | 打印安装方式；UDS 不替你选 |
| 有 Biome、oxlint、`tsc`、Flake8、Pylint、mypy 或 Pyright | 维持原状，不加任何东西 |
| Yarn Plug'n'Play | 不加任何东西：`uds check` 在那里找不到 ESLint |

包加不进去时，会还原 `package.json` 与锁文件、打印原因，其余安装照常完成。`uds init --no-layer 2` 可以不设置；`--personal` 一律不加。

已经安装过的项目，`uds update` 不会改动，只打印一行提示。要在那里设置：

```bash
uds update --layers --plan     # 只说会做什么，不写入
uds update --layers
```

`uds uninstall` 会移除没被改过的设置文件；加过的包只列出来，不移除。

```bash
uds config set layers.2 on     # uds check 会运行项目自己的 ESLint 与 Ruff
uds config set layers.2 off    # 停止，盘点时写“用户取消”
uds config get layers.2
```

之后 `uds check`（每次提交前也会跑）会列出新问题，每个都写怎么修根本原因。只警告，退出码不变。

- **旧问题。** 打开时找到的问题记在 `.uds/layer-2-baseline.json`（文件、规则、那一行文字的哈希、数量），请提交这个文件。旧问题只写数量，不列出。修掉的问题在你手动运行 `uds check` 时移出记录；提交时、`--ci` 与 `--json` 都不写这个文件，它也不会自己变大。要把现在的问题都当成旧的，删掉这个文件再运行 `uds check`。
- **运行什么。** 项目有设置或依赖包时，用那些设置运行 `node_modules` 里的 ESLint，以及 `.venv`、`venv` 或 PATH 上的 Ruff。它不下载任何东西。工具不在或运行失败时写“没检查成”与原因。
- **提交时看什么。** 只看暂存的文件，读的是磁盘上的内容：只暂存一部分时，没暂存的行也会算进去。
- **怎样算同一个问题。** 文件、规则、那一行的文字都相同。改了有旧问题的那一行，那个问题就变成新的。

选择存在 `.uds/config.json`，更新不会改它。

### 对添加的注释提出警告（`commentRule`）：默认关闭

```bash
uds config set commentRule on    # 或 off
uds config get commentRule
```

之后 `uds check` 会列出这次改动添加的注释：提交前看暂存的内容，手动运行看上次提交以来的全部。只警告。它只看 JavaScript、TypeScript、Python 里整行的注释；给工具的指令、授权声明、文档注释都不算。

### 新规则要写怎么强制（`ruleEnforcement`）：默认不开

```bash
uds config set ruleEnforcement on    # 或 off
uds config get ruleEnforcement
```

`uds init` 会问问题时也会问这一项；用 `-y` 就不开。打开后，提交时若在 AI 工具会加载的文件（`CLAUDE.md`、`AGENTS.md`、`GEMINI.md`、`.cursor/rules/` 等）新增规则，那条规则或紧接的下一项要有下面其中一种写法，否则挡下提交：

- `强制方式：程序（文件路径）`：文件要存在。
- `强制方式：做不到（理由；复查日 YYYY-MM-DD）`：要有理由，日期不能已经过了。

原本就有的规则不会问。修改或搬移过的规则不算新的，但原本有写、改完不见了，会挡。复查日过了，或写的程序不见了，只警告。不是规则的句子，加上 `<!-- not-a-rule -->`。

**它做不到的：**

- 判断不了理由合不合理、那个程序是不是真的挡得住，要由人看。
- 它靠「必须」「不得」「禁止」、must、never 这类字认规则。没用这些字的规则会漏掉，用了这些字的普通句子可能被当成规则。
- 只看得到经过 git 的内容：被忽略的 `CLAUDE.local.md`、用户文件夹里的规则、在线的设置都看不到。
- `git commit --no-verify`，或没有装提交前钩子的电脑，会略过它。CI 也不会因此挡下：在那里分不出哪些规则是新增的。

`uds update` 会保留这个选择，`uds uninstall` 会拿掉。

### Claude Code 可能省略技能说明

Claude Code 会把每个已安装的技能告诉模型，但有篇幅上限。超过时会剪掉说明的结尾；空间更少时只列名称，模型挑技能的线索就变少。项目与用户文件夹里的技能接近 100 万 token 上下文的上限时，`uds init` 与 `uds check` 会打印一段提醒，不挡任何事。2026-12-30 用 Claude Code 2.1.358 与 `uds init` 安装的 56 个技能实测：

| 上下文 | 英文版 | 繁体中文版 |
|---|---|---|
| 100 万 token | 23 个完整，33 个剪到约 400 字符 | 全部完整 |
| 20 万 token | 只有名称 | 只有名称 |

UDS 读不到你的窗口大小。技能在 100 万 token 放得下、20 万放不下时，`uds init` 会说一次，`uds check` 不重复。实测 20 万 token 约放得下 1,000 个字符，也就是两三个技能的说明。

要腾出空间，删掉用不到的技能文件夹，或在 `.claude/settings.json` 设置 `"skillListingBudgetFraction"`（每个会话会多用一些上下文）：100 万 token 时 `0.02` 可完整列出英文版，20 万 token 时要 `0.05`。在我们的测试里，完整列出并没有让模型更常打开该用的技能（60 次中 17 次，没设置时 21 次；一个模型、五个技能）。在 Claude Code 运行 `/doctor` 可看实际数字。

---

## 相关文档

- [CLI README](../../../cli/README.md) - CLI 基本使用
- [ADOPTION-GUIDE.md](../adoption/ADOPTION-GUIDE.md) - 采用指南
- [CLAUDE.md](../../../CLAUDE.md) - 项目开发指引
- [CHANGELOG.md](../../../CHANGELOG.md) - 版本历史

---

**由 Universal Dev Standards 团队维护**
