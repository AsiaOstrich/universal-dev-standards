---
source: ../../../docs/CLI-INIT-OPTIONS.md
source_version: 3.11.0
translation_version: 3.11.0
last_synced: 2026-12-29
source_hash: fb542c3f912d
status: current
---

# UDS CLI Init 選項完整指南

> **語言**: [English](../../../docs/CLI-INIT-OPTIONS.md) | 繁體中文 | [简体中文](../../zh-CN/docs/CLI-INIT-OPTIONS.md)
>
> **版本**: 3.11.0
> **最後更新**: 2026-12-18

本文件詳細說明 `uds init` 命令的每一個選項，包含使用情境、影響範圍和建議選擇。

---

## 目錄

1. [AI 工具選擇](#1-ai-工具選擇)
2. [Skills 安裝位置](#2-skills-安裝位置)
3. [Standards Scope（標準範圍）](#3-standards-scope標準範圍)
4. [Format（標準格式）](#4-format標準格式)
5. [Standard Options（標準選項）](#5-standard-options標準選項)
6. [Extensions（擴展）](#6-extensions擴展)
7. [Integration Configuration（整合配置）](#7-integration-configuration整合配置)
8. [Content Mode（內容模式）](#8-content-mode內容模式)
9. [Methodology（開發方法論）](#9-methodology開發方法論)
10. [CLI 參數對照表](#10-cli-參數對照表)

---

## 1. AI 工具選擇

### 互動式提示

```
? Which AI tools are you using?
  ── Dynamic Skills ──
❯ ◉ Claude Code (推薦) - Anthropic CLI with dynamic Skills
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

### 說明

選擇你在專案中使用的 AI 編碼助手。CLI 會根據選擇生成對應的整合檔案。

### 支援的工具

| 工具 | 生成檔案 | 格式 | 說明 |
|------|----------|------|------|
| **Claude Code** | `CLAUDE.md` | Markdown | Anthropic CLI，支援動態 Skills |
| **Cursor** | `.cursorrules` | Plaintext | Cursor IDE 規則檔 |
| **Windsurf** | `.windsurfrules` | Plaintext | Windsurf IDE 規則檔 |
| **Cline** | `.clinerules` | Plaintext | Cline 擴展規則檔 |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Markdown | Copilot 自訂指示 |
| **Google Antigravity** | `.agents/AGENTS.md` | Markdown | Gemini Agent 系統指令 |
| **OpenAI Codex** | `AGENTS.md` | Markdown | OpenAI Codex CLI |
| **OpenCode** | `AGENTS.md` | Markdown | 開源 AI 編碼 Agent（與 Codex 共用檔案） |
| **Gemini CLI** | `GEMINI.md` | Markdown | Google Gemini CLI |

### 分類

```
── Dynamic Skills ──
  Claude Code (推薦) - 支援動態 Skills 載入

── Static Rule Files ──
  Cursor, Windsurf, Cline, GitHub Copilot, Google Antigravity

── AGENTS.md Tools ──
  OpenAI Codex, OpenCode (共用 AGENTS.md)

── Gemini Tools ──
  Gemini CLI
```

### 使用情境

| 情境 | 建議選擇 |
|------|----------|
| 主要使用 Claude Code | 只選 Claude Code |
| 團隊成員使用不同工具 | 選擇所有團隊使用的工具 |
| 想要最完整的規則覆蓋 | 選擇 Claude Code + 其他工具 |

### 注意事項

- **Codex + OpenCode**：兩者共用 `AGENTS.md`，只會生成一份檔案
- **`AGENTS.md` 會要求先讀規則**：UDS 區塊請工具在第一次回答之前，先讀每次回答都適用的規則。每個工作階段會多用一些輸入 token
- **只選 Claude Code**：會觸發 Skills 安裝位置提示
- **選擇多個工具**：會統一使用相同的整合配置

---

## 2. Skills 安裝位置

### 互動式提示（多 Agent 選擇）

```
? Select AI agents to install Skills for:
  ── Claude Code ──
  ◯ Claude Code (User Level) - ~/.claude/skills/
❯ ◉ Claude Code (Project Level) - .claude/skills/   （預先勾選：主要路徑）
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

### 說明

選擇要安裝 Skills 的 AI agents。**v3.5.0 支援同時安裝 Skills 到多個 agents**。每個 agent 有自己的 skills 目錄路徑。

### 選項

| Agent | User Level 路徑 | Project Level 路徑 | 備註 |
|-------|-----------------|-------------------|------|
| **Claude Code** | `~/.claude/skills/` | `.claude/skills/` | 也支援 Plugin Marketplace |
| **OpenCode** | `~/.config/opencode/skill/` | `.opencode/skill/` | 完整 SKILL.md 支援 |
| **Cline** | `~/.cline/skills/` | `.cline/skills/` | 使用 Claude skills 路徑 |
| **Roo Code** | `~/.roo/skills/` | `.roo/skills/` | 模式特定: `.roo/skills-{mode}/` |
| **OpenAI Codex** | `~/.codex/skills/` | `.codex/skills/` | 完整 SKILL.md 支援 |
| **GitHub Copilot** | `~/.copilot/skills/` | `.github/skills/` | 完整 SKILL.md 支援 |
| **Windsurf** | `~/.codeium/windsurf/skills/` | `.windsurf/skills/` | 2026/01 起支援 Skills |
| **Gemini CLI** | `~/.gemini/skills/` | `.gemini/skills/` | 預覽支援 |

> **注意**: Cursor 尚不支援 SKILL.md 格式（使用 `.mdc` rules 格式）。

### 詳細說明

#### Plugin Marketplace（替代方式，有限制）

它不是提示裡的選項，而是 Claude Code 自己的外掛系統。要用它，請取消提示中的所有勾選（或加 `--skills-location marketplace`），再在 Claude Code 內執行：

```bash
/plugin marketplace add AsiaOstrich/universal-dev-standards
/plugin install universal-dev-standards@asia-ostrich
```

**優點**：
- 由 Claude Code 更新，不用自己下指令
- 專案內不放檔案

**限制**：
- 只支援 Claude Code
- 只有英文技能文字（外掛設定沒有語系選擇）
- 只跟正式版：UDS 的測試版不會有測試版技能，也無法鎖定特定版本
- 需要網路連線
- `uds check` 無法逐檔比對它的技能檔
- 專案內也裝了技能時，Claude Code 會把每個技能列兩次；`uds check` 會警告

#### User Level

```
~/.claude/skills/
├── universal-dev-standards/
│   ├── ai-collaboration-standards/
│   ├── commit-standards/
│   └── ...
```

**優點**：
- 所有專案共用
- 可離線使用
- 可手動控制版本

**缺點**：
- 需要手動更新
- 不會隨專案版本控制

#### Project Level（主要路徑，也是 `uds init --yes` 的預設）

繁體與簡體中文技能文字都放在 npm 套件內（`--locale zh-tw` 或 `zh-cn`），所以安裝它們不需要網路。如果某份 UDS 缺少這些文字，UDS 會明說，並改裝英文版。


```
your-project/
├── .claude/
│   └── skills/
│       └── universal-dev-standards/
│           ├── ai-collaboration-standards/
│           └── ...
```

**優點**：
- 可加入 Git 版本控制
- 團隊成員共享相同版本
- 專案獨立，不影響其他專案

**缺點**：
- 增加專案大小
- 需要手動更新
- 建議加入 `.gitignore`（視需求）

### 決策流程

```
你用哪些 AI 工具？
    │
    ├─ 任何讀 SKILL.md 的工具（Claude Code、OpenCode、Codex、Copilot……）
    │     → Project Level（主要路徑，預先勾選）
    │         └─ 也想讓這台機器上每個專案都有技能？ → 再加 User Level
    │
    └─ 只用 Claude Code，且英文文字、只跟正式版、
       專案內不放檔案都可以？
          → Plugin Marketplace（--skills-location marketplace）
```

---

## 3. Standards Scope（標準範圍）

> **這已經不是一個選項了。** `uds init` 不會問要複製哪些標準，也沒有對應的選項。本指南先前描述過一個提示（「How should standards be installed? Lean / Complete」），用來在「只複製 Reference 標準」與「複製 Reference 加 Skill 標準」之間選擇。`uds init` 的流程裡沒有這個提示：它背後的函式 `promptStandardsScope()` 自 5.0（讓 `uds init` 安裝所有標準的那個版本）起就沒有被呼叫過，並已在 7.1 移除。

`uds init` 內部仍會存一個範圍值（安裝 Skills 時是 `minimal`，`--skills-location none` 時是 `full`），但沒有任何程式讀它。`uds init -y --skills-location project` 與 `uds init -y --skills-location none` 會把同一批標準複製到 `.standards/`（2026-12-17 實測是 73 份）。

要看專案有哪些標準，讀 `.standards/manifest.json` 的 `standards`。要補裝 `uds init` 沒裝的標準，用 `uds update --add-standard <id>`。

---

## 4. Format（標準格式）

### 互動式提示

```
? Select standards format:
❯ Compact (推薦) - YAML format, optimized for AI reading
  Detailed - Full Markdown, best for human reading
  Both (進階) - Include both formats
```

### 說明

決定複製的標準檔案格式。

### 選項

| 格式 | 檔案類型 | Token 使用量 | 適用情境 |
|------|----------|--------------|----------|
| **Compact** (推薦) | `.ai.yaml` | 約小 31%<sup>†</sup> | AI 助手使用、自動化 |
| **Detailed** | `.md` | 標準 | 人工閱讀、團隊訓練 |
| **Both** | 兩種都有 | 較高 | 需要兩種用途 |

<sup>†</sup> 2026-07-23 實測，涵蓋同時具備兩種形式的 135 份標準：
`.ai.yaml` 872,380 bytes，`.md` 1,271,471 bytes。重現指令見
[Content Architecture §7](../../../docs/reference/CONTENT-ARCHITECTURE.md#7-how-to-re-measure)。
此數字原本寫「約減少 80%」，**沒有任何量測支持**——
選這個選項的理由應是「結構化、機器好解析」，不是「省很多 token」。

### 詳細說明

#### Compact (推薦)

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

**特點**：
- 結構化 YAML 格式——解析結果確定
- 適合 AI 解析
- 體積約為 Markdown 版的 69%（約小 31%，實測；見上方註）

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

**特點**：
- 易於人工閱讀
- 詳細說明和範例
- 適合團隊訓練

#### Both

同時複製兩種格式，適合需要：
- AI 自動化處理
- 人工參考閱讀

---

## 5. Standard Options（標準選項）

### 說明

針對特定標準的配置選項。

### 5.1 Git Workflow

#### 互動式提示

```
? Select Git branching strategy:
❯ GitHub Flow (推薦) - Simple, continuous deployment
  GitFlow - Structured releases with develop/release branches
  Trunk-Based - Direct commits to main, feature flags
```

決定團隊的 Git 分支策略。

| 策略 | 說明 | 適用情境 |
|------|------|----------|
| **GitHub Flow** (推薦) | 簡單，持續部署 | 小團隊、Web 應用、持續部署 |
| **GitFlow** | 結構化，有 develop/release 分支 | 大團隊、定期發布、多版本維護 |
| **Trunk-Based** | 直接提交 main，feature flags | 高度自動化、成熟 CI/CD |

#### GitHub Flow

```
main ──────────────────────────────>
       \         /
        feature ─
```

- 只有 `main` 分支
- Feature branch → PR → Merge
- 適合持續部署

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
- 適合計劃性發布

#### Trunk-Based

```
main ─────────────────────────────>
       │   │   │
       ↑   ↑   ↑
     直接提交或極短 PR
```

- 所有人直接提交 main
- 使用 feature flags
- 需要高度自動化測試

### 5.2 Merge Strategy

#### 互動式提示

```
? Select merge strategy:
❯ Squash Merge (推薦) - Clean history, one commit per PR
  Merge Commit - Preserve full branch history
  Rebase + Fast-Forward - Linear history, advanced
```

決定 PR 合併方式。

| 策略 | 說明 | 適用情境 |
|------|------|----------|
| **Squash Merge** (推薦) | 壓縮為單一 commit | 乾淨歷史、大多數專案 |
| **Merge Commit** | 保留完整分支歷史 | 需要追蹤詳細歷史 |
| **Rebase + Fast-Forward** | 線性歷史，進階 | 追求完美線性歷史 |

### 5.3 Commit Language

#### 互動式提示

```
? Select commit message language:
❯ English (推薦) - Standard international format
  Traditional Chinese (繁體中文) - For Chinese-speaking teams
  Bilingual (雙語) - Both English and Chinese
```

決定提交訊息的語言。

| 語言 | 範例 | 適用情境 |
|------|------|----------|
| **English** (推薦) | `feat(auth): add OAuth2 support` | 國際團隊、開源專案 |
| **Traditional Chinese** | `feat(auth): 實作 OAuth2 支援` | 繁體中文團隊（英文類型，中文主旨） |
| **Bilingual** | `feat(auth): add OAuth2 / 新增 OAuth2` | 雙語環境 |

### 5.4 Test Levels

#### 互動式提示

```
? Select test levels to include:
❯ ◉ Unit Testing (70% pyramid base)
  ◉ Integration Testing (20%)
  ◯ System Testing (7%)
  ◯ E2E Testing (3% pyramid top)
```

選擇要包含的測試層級。

| 層級 | 覆蓋率建議 | 說明 |
|------|------------|------|
| **Unit Testing** | 70% | 單元測試（預設選中）|
| **Integration Testing** | 20% | 整合測試（預設選中）|
| **System Testing** | 7% | 系統測試 |
| **E2E Testing** | 3% | 端對端測試 |

---

## 6. Extensions（擴展）

### 說明

根據專案的語言、框架、地區設定，複製對應的擴展標準。

### 6.1 Language Extensions（語言擴展）

#### 互動式提示

```
? Detected language(s). Select style guides to include:
❯ ◉ C# Style Guide
  ◉ PHP Style Guide (PSR-12)
```

> 注意：此提示僅在專案中偵測到相關語言時才會顯示。

| 擴展 | 檔案 | 偵測方式 |
|------|------|----------|
| **C#** | `csharp-style.md` | `.cs` 檔案、`.csproj` |
| **PHP** | `php-style.md` | `.php` 檔案、`composer.json` |

### 6.2 Framework Extensions（框架擴展）

#### 互動式提示

```
? Detected framework(s). Select patterns to include:
❯ ◉ Fat-Free Framework Patterns
```

> 注意：此提示僅在專案中偵測到相關框架時才會顯示。

| 擴展 | 檔案 | 偵測方式 |
|------|------|----------|
| **Fat-Free** | `fat-free-patterns.md` | Fat-Free Framework 相關檔案 |

### 6.3 Locale Extensions（地區擴展）

#### 如何決定

沒有獨立的地區問題。`uds init` 的第一個問題是顯示語言（English、繁體中文或简体中文），地區擴展會跟著安裝。本指南先前畫過一個「Use Traditional Chinese locale? (y/N)」提示；它背後的函式 `promptLocale()` 自 5.0 起就沒有被呼叫過，並已在 7.1 移除。非互動模式（`-y`）用 `--locale zh-tw`（或 `zh-cn`、`en`）設定。

| 擴展 | 檔案 | 說明 |
|------|------|------|
| **zh-TW** | `zh-tw.md` | 繁體中文本地化指引 |

### 自動偵測

CLI 會自動偵測專案特徵並預選相關擴展：

```bash
uds init
# Detecting project characteristics...
# Languages: javascript, typescript
# Frameworks: react
# AI Tools: cursor
```

---

## 7. Integration Configuration（整合配置）

### 說明

針對非 Claude Code 工具（Cursor、Windsurf、Cline 等）的整合檔案配置。

### 配置項目

#### 規則類別

選擇要嵌入的規則類別：

| 類別 | 說明 |
|------|------|
| `anti-hallucination` | 反幻覺協議 |
| `commit-standards` | 提交訊息標準 |
| `code-review` | 程式碼審查清單 |
| `testing` | 測試標準 |
| `git-workflow` | Git 工作流程 |
| `documentation` | 文件標準 |
| `error-handling` | 錯誤處理 |
| `project-structure` | 專案結構 |
| `spec-driven-development` | 規格驅動開發 |

#### Detail Level（詳細程度）

| 程度 | 說明 | 檔案大小 |
|------|------|----------|
| **Minimal** | 最精簡的規則 | 最小 |
| **Standard** (預設) | 標準詳細度 | 中等 |
| **Comprehensive** | 完整詳細說明 | 較大 |

#### 現有檔案處理

如果整合檔案已存在：

| 策略 | 說明 |
|------|------|
| **Overwrite** | 完全覆寫 |
| **Merge** | 合併（避免重複區段）|
| **Append** | 附加到現有內容 |
| **Keep** | 保留現有檔案 |

### 共享配置

當選擇多個 AI 工具時，所有工具會共享相同的配置：

```
選擇: Cursor + Windsurf + Cline
     ↓
共享配置提示（一次設定）
     ↓
生成三個檔案，使用相同規則
```

---

## 8. Content Mode（內容模式）

### 互動式提示

```
? Select content level:
❯ Standard (推薦) - Summary + links to full docs
  Minimal - Core rules only (smallest)
```

### 說明

決定 AI 工具整合檔案中嵌入多少標準內容。

> **第三個模式 `full`（Full Embed）已於 UDS 6.9.0 移除。**
> 它從來沒有產生過與 `index` 不同的檔案——產生器只在 `minimal` 上分支，
> 因此兩者在實測的 24 組（工具 × 語言）組合中輸出逐位元相同。
> `--content-mode full` 仍然接受，並解析為 `index`；manifest 中記錄的 `full`
> 會在下一次執行時改寫為 `index`。**任何專案拿到的檔案都不會改變**，
> 因為兩個模式本來就產生相同的位元組。詳見 XSPEC-357 R7。

### 選項

| 模式 | 內容 | 適用情境 |
|------|------|----------|
| **Standard**（`index`，推薦） | 標準索引 + MUST/SHOULD 任務對照表 | 大多數專案 |
| **Minimal**（`minimal`） | 僅檔案參考 | 由 Skills 提供任務指引的專案 |

### 詳細說明

#### Minimal 模式

**生成內容**：簡單的標準參考列表

```markdown
## 規範文件參考

**重要**：執行相關任務時，務必讀取並遵循 `.standards/` 目錄下的對應規範：

**核心規範：**
- `.standards/anti-hallucination.md`
- `.standards/commit-message.ai.yaml`
- `.standards/checkin-standards.md`

**選項：**
- `.standards/options/github-flow.ai.yaml`
```

**特點**：
- 只列出檔案路徑
- AI 需要主動讀取 `.standards/`
- 最小檔案大小

**適用情境**：
- ✅ 舊專案遷移，不想大幅改動
- ✅ 小型專案 / 原型
- ✅ 檔案大小敏感
- ⚠️ 風險：AI 可能不會主動讀取

#### Standard 模式 (推薦)

**生成內容**：合規指示 + 標準索引

```markdown
## Standards Compliance Instructions

**MUST follow** (每次都要遵守):
| Task | Standard | When |
|------|----------|------|
| AI collaboration | anti-hallucination.md | Always |
| Writing commits | commit-message.ai.yaml | Every commit |
| Committing code | checkin-standards.md | Every commit |

**SHOULD follow** (相關任務時參考):
| Task | Standard | When |
|------|----------|------|
| Adding logging | logging-standards.md | When writing logs |
| Writing tests | testing.ai.yaml | When creating tests |

## Installed Standards Index

所有規範位於 `.standards/`：

### Core (6 standards)
- `anti-hallucination.md` - AI 協作防幻覺規範
- `commit-message.ai.yaml` - 提交訊息格式
...
```

**特點**：
- **MUST / SHOULD** 優先級分類
- 任務對應表（Task → Standard → When）
- 告訴 AI **何時**該讀取哪個標準
- 平衡檔案大小與可見性

**適用情境**：
- ✅ 大多數專案
- ✅ 希望 AI 遵守規範但不想檔案太大
- ✅ AI 工具會讀取專案檔案

#### Full Embed 模式（已移除）

這一節原本描述一個把完整規則內文嵌進整合檔案的模式，宣稱能「**保證**」AI
看到所有標準，並產生「比 Index 大 3-5 倍」的檔案。

**這些從來都沒有被實作。** `full` 與 `index` 走同一條程式路徑、寫出相同的位元組。
它也不可能照描述運作：`.standards/` 約 248k token，遠超過任何整合檔案裝得下的量。
該模式已於 UDS 6.9.0 移除（XSPEC-357 R7），現在解析為 `index`。

若你當初是為了合規理由選擇它，你拿到的一直都是 `index` 的輸出，
因此產生的檔案不會有任何改變。

### 決策流程

```
開始選擇內容模式
        │
        ▼
  ┌─────────────────────────────┐
  │ 是否已安裝 Skills 並由它     │
  │ 提供任務指引？               │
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

| 案例 | 推薦模式 | 理由 |
|------|----------|------|
| 新創團隊的 SaaS 專案 | **Index** | 平衡效率與規範 |
| 銀行核心系統 | **Index** | 索引會列出每一條適用標準與適用時機 |
| 個人 side project | **Minimal** | 輕量就好 |
| 開源專案 | **Index** | 讓貢獻者 AI 知道規範 |
| 從舊設定遷移 | **Minimal** | 保留現有設定 |
| 新導入 AI 的傳統企業 | **Index** | 與已移除的 `full` 模式產出相同 |

---

## 9. Methodology（開發方法論）

### 互動式提示

```
? Which development methodology do you want to use?
❯ TDD - Test-Driven Development (Red → Green → Refactor)
  BDD - Behavior-Driven Development (Given-When-Then)
  SDD - Spec-Driven Development (Spec First, Code Second)
  ATDD - Acceptance Test-Driven Development
  ──────────────
  None - No specific methodology
```

> **⚠️ 實驗性功能**：此功能需要使用 `-E` 或 `--experimental` 旗標才能啟用。將在 v4.0 重新設計。

### 說明

選擇開發方法論來指導專案的工作流程。此選項僅在使用 `--experimental` 旗標時才會出現。

### 選項

| 方法論 | 全名 | 說明 |
|--------|------|------|
| **TDD** | Test-Driven Development | Red → Green → Refactor 循環 |
| **BDD** | Behavior-Driven Development | Given-When-Then 情境 |
| **SDD** | Spec-Driven Development | Spec First, Code Second |
| **ATDD** | Acceptance Test-Driven Development | 以驗收標準為焦點 |
| **None** | - | 不使用特定方法論 |

### 啟用實驗性功能

```bash
# 啟用實驗性功能
uds init -E

# 或使用完整形式
uds init --experimental
```

---

## 10. CLI 參數對照表

### 互動模式 vs 非互動模式

| 選項 | 互動式提示 | CLI 參數 | 預設值 |
|------|------------|----------|--------|
| AI Tools | `promptAITools()` | - (偵測) | 自動偵測 |
| Skills Location | `promptSkillsInstallLocation()` | `--skills-location` | `project` |
| Standards Scope | -（不會詢問；見[標準範圍](#3-standards-scope標準範圍)） | - | - |
| Format | `promptFormat()` | `-f, --format` | `ai` |
| Git Workflow | `promptGitWorkflow()` | `--workflow` | `github-flow` |
| Merge Strategy | `promptMergeStrategy()` | `--merge-strategy` | `squash` |
| Output Language | `promptOutputLanguage()` | `--output-lang` | `english` |
| Test Levels | `promptTestLevels()` | `--test-levels` | `unit,integration` |
| Language | `promptLanguage()` | `--lang` | 自動偵測 |
| Framework | `promptFramework()` | `--framework` | 自動偵測 |
| 顯示語言與地區 | `promptDisplayLanguage()`（第一個問題；地區擴展跟著安裝） | `--locale` | 依序為 `.uds/install.yaml`、`~/.udsrc`、`UDS_LOCALE`、`LANG`；都沒有就是 `en` |
| Content Mode | `promptContentMode()` | `--content-mode` | `index` |
| Capability layer（能力層） | `promptCapabilityTier()` | `--capability-tier` | `standard`（沒有任何設定時詢問；見 [Skill 能力層](SKILL-CAPABILITY-LAYERS.md)） |
| Methodology | `promptMethodology()` | - | `null` (需 `-E`) |

### 控制旗標

| 旗標 | CLI 參數 | 說明 |
|------|----------|------|
| 非互動模式 | `-y, --yes` | 跳過互動提示，使用預設值 |
| 實驗性功能 | `-E, --experimental` | 啟用實驗性功能（開發方法論選擇） |
| AGENTS.md | `--agents-md` | 生成 AGENTS.md 通用摘要（預設：未選 codex/opencode 時自動生成） |
| 不生成 AGENTS.md | `--no-agents-md` | 不建立也不改寫根目錄的 `AGENTS.md`（init 與之後的更新都一樣）；Codex 與 OpenCode 讀這個檔案，所以它們拿不到 UDS 指示 |
| 強制執行 Hooks | `--with-hooks` | 安裝已安裝標準所宣告的強制執行 hooks（commit message、security、logging、技能使用紀錄、記憶檔裡的憑證，以及安裝了 turn-completion 標準時的 turn-completion） |
| 不裝 git hooks | `--no-git-hooks` | 不安裝任何 git hook：pre-commit 檢查與 [commit-msg hook](#提交訊息檢查git-commit-msg-hook) 都不裝（預設兩個都會安裝） |
| 內容佈局 | `--content-layout` | 內容佈局（`flat`、`layered`）- 預設：`flat` |
| Claude Code 目標檔 | `--claude-target` | Claude Code 整合內容要寫到哪裡：`project`（`CLAUDE.md`，預設）或 `local`（`CLAUDE.local.md`） |
| 個人安裝 | `--personal` | 在團隊 repo 只給自己用 UDS；見[個人安裝](#個人安裝--personal) |
| 不設定某一層檢查 | `--no-layer` `<1-5>` | 不設定這一層（可重複）；見[靜態分析](#在-uds-check-做靜態分析第-2-層) |
| 介面語言 | `--ui-lang` | 提示訊息的介面語言（`en`、`zh-tw`、`auto`）- 預設：`auto` |
| 模式（已棄用） | `-m, --mode` | 安裝模式（skills, full）- 請改用 `--skills-location` |
| 強制覆寫 | `-f, --force` | 覆寫既有配置（供 `uds ai-context init` 使用） |

### 提交前標準檢查（git hook 接線）

只要專案是 git repo，`uds init` 就會設定「`git commit` 時跑 `uds check`」，除非加上
`--no-git-hooks`。Node.js 專案（偵測到 `package.json`）寫入
`.husky/pre-commit`，否則寫入 `.git/hooks/pre-commit`，接著會確保 git 真的會
執行它：設定 `git config --local core.hooksPath .husky`（非 Node 專案則保留
原生 `.git/hooks` 預設不動）——這與 husky 自己的 `npx husky` bootstrap 內部
做的事完全相同，只是直接做，讓檢查立刻生效，不論最後有沒有裝 husky。

以下兩件事是刻意不做的：

- **替你安裝 husky，或動 `package.json` 的依賴。** husky 要不要是依賴由你
  決定；上面的接線不論有沒有 husky 都能運作。若專案已經把 husky 列為依賴，
  `uds init` 也會順手串接它的 `prepare` script（`"prepare": "既有內容 &&
  husky"`），讓未來的 `npm install` 也保持 husky 自己的 bootstrap 同步——
  這是錦上添花，不是這道接線能不能生效的關鍵。
- **覆蓋你自己的 git hook 設定。** 若 `core.hooksPath` 已經指向別處，或
  `.git/hooks/pre-commit` 已經存在，`uds init` 會兩者都不動，並印出檢查
  **未啟用**，並附上原因與手動修復方式。

`git config core.hooksPath` 是**本機、per-clone 的設定——不會進版控。**
跑 `uds init` 只會讓「跑過這個指令的那個 clone」生效；其他人 clone 這個
repo 後要自己再跑一次 `uds init`（或 `uds check` 印出的那一行修復指令）。
`uds check` 會偵測「`.husky/pre-commit`／`.git/hooks/pre-commit` 存在，
但實際不在 git 真正會執行的路徑上」的情況——包含在這個修正之前就已採用
UDS 的專案——並在 `[pre-commit]` 底下回報同樣的修復方式；此警告不影響
`uds check --ci` 的結束碼。

### 提交訊息檢查（git commit-msg hook）

`uds init` 也會安裝 git 原生的 `commit-msg` hook，所以格式不合的提交訊息會被擋下，不論是哪個 AI 工具（或沒有用工具）提交的。在此之前，只有 Claude Code 有這道檢查，而且要加 `--with-hooks`（掛在它 Bash 工具上的 PreToolUse hook）。預設開啟；`--no-git-hooks` 會把它和 pre-commit 檢查一起關閉：

```bash
uds init --no-git-hooks                  # 不安裝任何 git hook，並把這個選擇記在專案裡
uds update --git-hooks                   # 裝進沒有它的專案（一般的 update 絕不會自己裝）
uds update --no-git-hooks                # 之後再關閉：移除 UDS 安裝的，並記錄選擇
uds check                                # 在 [commit-msg] 下回報這個 hook 的狀態
```

- **檢查什麼。** 與 Claude Code hook 同一套規則（`scripts/hooks/validate-commit-msg.mjs`）：第一行必須是 `<type>(<scope>): <subject>`，type 取自 `.standards/options/` 裡已安裝的 commit-message 選項檔（沒有選項檔時用 Conventional Commits 的集合）。它**不**套用標準裡 72 字元的 `subject-max-length` 規則（`uds simulate -s commit-message` 會套用）：雙語單行主旨（`<English>. <中文>.`）常常比這長。git 自己產生的主旨（`Merge ...`、`Revert "..."`、`fixup! ...`、`squash! ...`、`amend! ...`）不檢查，訊息檔裡的註解行也忽略。
- **裝在哪裡。** `.git/hooks/commit-msg`；Node 專案若 `uds init` 已把 `core.hooksPath` 指向 `.husky`（見上節），則是 `.husky/commit-msg`。它從本專案的 `node_modules/.bin` 或 `PATH` 執行 `universal-dev-standards check --commit-msg "$1"`，不經過 `npx`。找不到 CLI 時，hook 會說明並擋下提交，規則與 pre-commit hook 相同；`git commit --no-verify` 可略過一次。
- **絕不動的東西。** 不是 UDS 的 `commit-msg` hook、不是 `uds init` 自己接上的 `.husky` 的其他 `core.hooksPath`（`.githooks`、husky 9 的 `.husky/_`、全域設定），以及你改過的 UDS hook。這幾種情況 `uds init` 與 `uds update` 都只印一行，說明如何自己加上這個檢查：`universal-dev-standards check --commit-msg "$1"`。把自己的 hook 裡的標記行（`# UDS commit-msg hook`）刪掉，就能永遠保留它。
- **關閉會被記住。** `--no-git-hooks` 關掉 UDS 安裝的每一個 git hook。它把 `gitHooks.commitMsg: "off"` 與 `gitHooks.preCommit: "off"` 記在 `.standards/manifest.json`，所以 `uds update` 兩個都不會再裝——你的 clone 與同事的 clone 都一樣。`uds init --no-git-hooks` 不寫 hook 檔、不設 `core.hooksPath`、不改 `package.json`。`uds update --no-git-hooks` 用與 `uds uninstall` 相同的規則移除 pre-commit 檢查：整個檔都是 UDS 的才刪檔；檔案裡有你自己的指令時，只拿掉 UDS 的段落。只有 `core.hooksPath` 指向 `.husky`、而且那裡已經沒有東西時才會取消設定。`uds init` 串進去的 `prepare` 指令不會改回。`uds update --git-hooks` 會把兩個都裝回來。
- **7.3 的改變。** 到 7.2 為止，這個選項只關 commit-msg hook。當時用過它的專案，更新後 pre-commit 檢查仍在；要移除就再執行一次 `uds update --no-git-hooks`。只想不用 commit-msg hook 的話，刪掉該檔並執行 `uds update --dismiss-hint commit-msg-hook`。
- **`uds update` 不會自己安裝它。** git hook 是每份 clone 各自一份，所以在這個 hook 出現之前就設定好的專案，以及新 clone，都沒有它。一般的 `uds update`（含 `--plan`）什麼都不裝；當專案沒有 hook、也沒有記錄不要時，只印一行：這個 hook 做什麼、`uds update --git-hooks` 開啟、`uds update --dismiss-hint commit-msg-hook` 不再提示。只有 `--git-hooks` 才會安裝（`--git-hooks --plan` 只說會做什麼，不寫檔）。已經存在、沒被改過的 UDS hook，一般的 update 仍會更新它。
- **`uds check`** 在 `[commit-msg]` 下回報四種狀態之一：運作中、已關閉（選擇不裝）、別人的 hook 且沒有執行 UDS 檢查、這份 clone 沒有 hook。只有「運作中」讀起來是已檢查，而且四種都不會改變 `uds check --ci` 的結束碼。
- **`uds uninstall`** 會移除 UDS 寫入且沒被改過的 hook，被改過的會保留。

### 還沒開啟的功能（`uds update`、`uds check`）

有些功能會改變專案的行為，而 `uds update` 絕不會在既有專案裡自己把它們打開。它們登記在隨套件出貨的登記表裡（`cli/opt-in-features.json`）。`uds update`（單獨執行、`--plan`、`--apply`、`--force`）會為每個「專案還沒開、也沒要求別再提」的功能印一行，`uds check` 印出同樣的行。目前登記表只有一個功能：git `commit-msg` hook（代號 `commit-msg-hook`，見上）；`uds check` 對它另有更完整的 `[commit-msg]` 行，所以不會印兩次。

```bash
uds update --dismiss-hint commit-msg-hook      # 讓 `uds update` 與 `uds check` 不再為這個專案詢問這個功能
uds update --plan --dismiss-hint commit-msg-hook   # 說明它會記錄什麼，不寫入任何東西
```

- `--dismiss-hint <代號>` 會在 `.standards/manifest.json` 記下 `optInHints.dismissed.<代號>`。代號不存在時結束碼為 1，並列出現有的代號。這筆記錄在 `update --apply`、`update --force`、從舊版 manifest 升級與 `check --restore` 之後都還在；功能開啟後，下一次真正的 `uds update` 會把它移除。
- 對 commit-msg hook 來說，`--no-git-hooks` 也會停止詢問，但它會關掉 UDS 安裝的每一個 git hook，包含 pre-commit 檢查；之後 `uds check` 會把這個 hook 回報為已關閉（選擇不裝）。`--dismiss-hint commit-msg-hook` 讓兩邊都不再詢問：`uds update` 不再印那一行；`uds check` 保留一行灰色的 `[commit-msg]`，說明這份 clone 的提交訊息沒有被檢查，但不再要你開啟 hook。（`core.hooksPath` 的警告是另一則訊息，照舊顯示。）
- 預計從某個版本起對既有專案預設開啟的功能，會在它那一行寫明（"Will be on by default from X.Y."）。
- 每 24 小時一次的「有新版本」通知，在最新版列出你這個版本不認得的 opt-in 功能時，會多一行。`UDS_NO_UPDATE_CHECK=1` 會關掉這個通知。
- 讀不到登記表時，會在畫面上回報，而且絕不改變結束碼。

### 技能使用紀錄（`log-skill-use`）

`ai-instruction-standards` 宣告了一個 hook，`scripts/hooks/log-skill-use.mjs`，用來記錄模型呼叫了哪些技能。它和其他 hook 一樣由 `--with-hooks` 安裝（所以只會裝進有 `ai-instruction-standards` 的專案；`uds init` 預設會安裝它），形式是 matcher 為 `Skill` 的 `PreToolUse` 項目。

- 每次技能呼叫，它會在 `.standards/skill-use.jsonl` 附加一行：`{"timestamp":"<ISO 時間>","skill_name":"<名稱>"}`。它絕不記錄使用者名稱或技能的參數。讀不懂的內容會以 `skill_name` 為 `"unreadable"` 寫入。
- 這個檔案只留在你的機器上，不會上傳；超過 2 MB 時會被裁成較新的一半。hook 一律以 0 結束，所以絕不會擋下技能呼叫。不想讓它出現在 `git status` 的話，把 `.standards/skill-use.jsonl` 加進 `.gitignore`。
- `uds report` 讀這個檔案，列出模型呼叫了每個已安裝技能幾次，以及哪些已安裝技能從未被呼叫（`uds report --since YYYY-MM-DD` 從那一天起算，以 UTC 計）。它算的是模型發起的呼叫。你自己輸入 `/名稱` 時 Claude Code 是否也會執行這個 hook，目前沒有量過，所以次數不等於「你用了哪些技能」，也不代表某個技能有沒有用。

### 記憶檔裡的憑證（`guard-memory-secrets`）

`developer-memory` 宣告了一個 hook，`scripts/hooks/guard-memory-secrets.mjs`，由 `--with-hooks` 安裝成 `PostToolUse` 項目，matcher 是 `Bash|Write|Edit|MultiEdit`。

- 工具寫完記憶檔（`.memory/`、`.project-context/`、`~/.claude/projects/<專案>/memory/`、`.claude/agent-memory/`、`MEMORY.md`）之後，認得出的憑證會在檔案裡換成 `[REDACTED:<種類>]`。它告訴模型是哪一行、哪一種，不重複原值。其他檔案不動。
- 執行過目的就是印出憑證的指令（`printenv`、`cat .env`、`gh auth token` 等）之後，同一次工作階段裡那次輸出寫進記憶檔時也會遮蔽。為此它在系統暫存資料夾存加鹽雜湊，只有你讀得到，7 天後刪除。
- 讀不懂輸入，或記憶檔超過 5 MB 時，它會說明沒有檢查。
- 管不到：MCP 伺服器保存的記憶、工作階段紀錄、沒有固定樣式的憑證、換句話說的值。它也可能遮到只是看起來像憑證的文字。完整清單在 `core/developer-memory.md` 第 3.1 節。

### Claude Code 以外的強制執行 Hooks

`--with-hooks` 一定會安裝進 `.claude/settings.json`。六個有 hook 支援的標準
之一——`turn-completion-integrity`（見 CHANGELOG，6.13.0 與 6.14.0）——也會裝進
**Codex**、**Gemini CLI**（過時）與 **Antigravity CLI**（`agy`），門檻是你有沒有在 [AI 工具選擇](#1-ai-工具選擇)
裡選了那個工具（或用非互動模式的工具旗標帶入）：

| 工具 | 寫入的設定檔 | 觸發條件 |
|------|-------------|---------|
| Codex | `.codex/hooks.json` | 選了 **OpenAI Codex** |
| Gemini CLI | `.gemini/settings.json` | 選了 **Gemini CLI** |
| Antigravity CLI | `.agents/hooks.json` | 選了 **Google Antigravity** |

沒選的工具不會寫入任何東西——`uds init` 不會在沒用到 Codex、Gemini CLI 或 Antigravity
的專案裡建立 `.codex/`、`.gemini/` 或 `.agents/` 目錄。其餘四個有 hook 支援的標準
（commit message 驗證、logging、security，以及 `ai-instruction-standards` 的技能使用紀錄）目前仍只接到 Claude Code
（commit message 驗證另有上面不依賴工具的 git `commit-msg` hook）；
為什麼目前只推廣 turn-completion-integrity，以及 Cursor 的現況
（已評估、不支援），見
[支援的執行環境](../../../core/turn-completion-integrity.md#supported-harnesses)。

### 什麼工作用哪個技能：`CLAUDE.md` 裡的一行

使用 Claude Code 時，`uds init` 與 `uds update` 會在 UDS 區塊的最後加一行，例如 `技能對照：寫提交訊息→commit-standards；任務計畫→plan。`。只列專案 `.claude/skills/` 裡有的技能，最多五個；一個都沒有就不寫。裝在家目錄或由外掛提供的技能不列。

整個區塊裡只有這一行可以自己改：改過或刪掉之後，更新不會動你的版本，`uds check` 也不會當成損壞。請保留行尾的註解，UDS 靠它認出這一行。效果尚未量測。

### 決策紀錄：要寫多少「萬一選錯」

`uds init` 與 `uds update` 會問一次。加 `-y` 時採用 `hard-to-reverse`，並印一行說明怎麼改。沒有終端機、也沒加 `-y` 時，`uds update` 不問也不記。

| 設定 | 架構決策紀錄要寫什麼 |
|------|----------------------|
| `off` | 不多寫 |
| `hard-to-reverse`（預設） | 寫明容易或難以回頭；難回頭的再寫會怎麼失敗、最強的反對意見、哪天回頭看什麼 |
| `every` | 每份都寫以上全部 |

```bash
uds config set decisionRecords off   # 或 hard-to-reverse、every
uds config get decisionRecords
```

之後 `uds check` 會列出 `docs/adr/` 裡設定打開後新增或改過的紀錄缺哪些項目，以及哪些決定已到回頭看的日期。它只查有沒有寫，不判斷寫得好不好，也不改變結束碼。選擇記在 `.standards/manifest.json`；除非選項本身改了，之後更新不會再問。多用的 token 尚未量測。

### 收尾表：預設開啟，一行指令關閉

裝了 `turn-completion-integrity` 標準與掛鉤之後，改過檔或跑過指令的回合，結尾要用表格寫明每件事卡在誰身上。適用 Claude Code 與 Codex，英文與繁體中文。

```bash
uds config set blockerTable off   # 這個專案不再要求
uds config set blockerTable on    # 再打開
uds config get blockerTable
```

選擇存在 `.uds/config.json`，下一個回合起生效，`uds update` 不會改動它。它只檢查格式，看不出內容是否過期。

### 固定三段：預設開啟，有自己的開關

同樣的回合，還要在表格前依序寫：做了什麼、有沒有壞掉、要你做什麼。

```bash
uds config set threePartReport off   # 留著表格，不再要求三段
uds config set threePartReport on    # 再打開
uds config get threePartReport
```

它檢查每一段在不在、順序對不對、是不是空的，看不出內容是真是假。

### 為已初始化的專案補裝 Hooks（`uds update --with-hooks`）

`uds init` 不能跑第二次，所以 `--with-hooks` 到不了已經初始化的專案——包括在 UDS 支援某個工具**之前**
（或在偵測認得它之前）就初始化的專案。`uds update --with-hooks` 就是那扇門：

```bash
uds update --with-hooks --plan                   # 列出會裝什麼；不寫任何檔
uds update --with-hooks                          # 補裝缺少的 hooks
uds update --with-hooks --ai-tool antigravity    # 直接指定工具，不做偵測
```

- **裝給哪些工具。** `.standards/manifest.json` 裡的工具，加上專案檔案現在看得出來的（Claude Code：
  `.claude/` 或 `CLAUDE.md`；Codex：根目錄 `AGENTS.md`；Gemini CLI：`GEMINI.md`；Antigravity：
  `.agents/AGENTS.md`、`.agents/rules/`、`.agents/workflows/`、`.agents/plugins/` 或
  `.agents/hooks.json`）。**`.agents/skills/` 不算 Antigravity 的標記**——Codex 也從同一個目錄讀專案技能，
  所以它分不出是哪個工具。`--ai-tool <清單>`（`claude-code`、`codex`、`gemini-cli`、`antigravity`，
  以逗號分隔）會取代偵測。找不到任何工具時，它會說明、印出如何指定，並以 1 結束。
- **不會動什麼。** 已經裝好的 hook 不會被重寫。你自己的 hooks 不會被移除或重排：Claude、Codex、Gemini 的
  項目是合併進去；Antigravity 的 `.agents/hooks.json` 只寫在 `uds-turn-completion-integrity` 這個鍵底下
  （不是合法 JSON 的 `hooks.json` 會原樣保留並回報）。`scripts/hooks/` 裡與隨附版本不同的 hook 腳本會被保留並回報；
  加上 `--force` 才會覆寫。它改寫的每一支腳本（沒人改過的舊版，或加了 `--force` 時改過的那一支）都會先複製到
  `.uds-backups/`，輸出會印出位置；`uds update --rollback` 會把它放回去。
- **其他 `uds update` 形式。** 一般的 `uds update` 與 `uds update --apply`（含 `--force`）也會替換「舊版 UDS 裝的、沒人改過」的
  hook 腳本，同樣先備份；改過的會保留（它們不會新增尚未安裝的 hook，也不會做 `--force` 的覆寫——那仍屬於這裡）。
  `--plan` 會列出它會替換哪些腳本。縮限到 `--skills`、`--commands`、`--standards-only`、`--integrations-only`、
  `--sync-refs` 或 `--claude-target` 的執行不會動它們，並會明說。
- **計畫會列出什麼。** `--plan`（以及實際執行）會在每個工具那一行底下，逐條列出每個 hook：事件（限定工具的 matcher 放在方括號裡，
  例如 `PreToolUse [Bash]`）、腳本、它來自哪個標準，以及該標準宣告的 severity。已經接上的 hook 會標明並且不動；
  只有這個專案已安裝的標準（`.standards/manifest.json` 的 `standards` 清單）的 hook 會被接上並列出；
  列表下面有一行點名「宣告了 hook 但沒安裝」的標準，hook 屬於這種標準的工具會回報「未接上」（結束碼 0）。
  已經接上的 hook 一律不移除，不管它的標準有沒有裝。`uds init --with-hooks` 對 `init` 安裝的標準遵守同一條規則。
  要接上你沒裝的標準的 hook，先安裝標準（`uds update --add-standard <id>`），再跑 `--with-hooks`。
  Codex、Gemini CLI 與 Antigravity 各有一條，是它們對 `turn-completion-integrity` 檢查的轉接。
- **標準在 hook 接上之前只是文字。** `uds update --apply --add-standard <id>` 只安裝標準檔；當該標準宣告了 hook（`enforcement:` 區塊），
  `--plan` 與 `--apply` 會明說這個 hook 沒有裝，並印出 `uds update --with-hooks`。`uds check` 對每個「已安裝、但它的 hook 在專案所用工具裡沒有接上」的標準，
  印一行資訊（`ℹ [hooks]`）（hook 設定裡沒有這一條，或腳本不在 `scripts/hooks/`）；它不改變 `uds check --ci` 的判定與結束碼，
  `uds check --json` 在 `hooks.notWired` 帶同一份清單。
- **它不做什麼。** 不更新標準、技能或整合檔（那是一般的 `uds update`），也不會把工具加進 manifest。
  它不能與 `--skills`、`--commands` 等其他 update 模式合用，合用時會明說。

### Hook 信任邊界：`.claude/settings.json` 裡的 hook 擋得住什麼、擋不住什麼

`uds init --with-hooks` 與 `uds update --with-hooks` 會把強制執行 hook 寫進專案的 `.claude/settings.json`，並印出一段警告，說明這樣做保證了什麼。白話如下：

- **hook 做得到的事。** 擋下合作的使用者或代理做出標準禁止的工具呼叫（例如 commit message 格式錯誤的提交）。
- **它不是什麼。** 它不是強制執行的邊界。使用者自己在 Claude Code 裡安裝的 mod，可以放行被專案設定裡的 hook 擋下的工具呼叫。mod 由使用者（或組織）安裝，不是 UDS 寫進你專案的。
- **怎樣讓擋下成立。** 把同一個 hook 部署到 Claude Code 的**受管設定（managed settings）**。Claude Code 會在所有 mod 之前執行受管的 `PreToolUse` hook，它擋下就定案。另可考慮 `allowManagedModsOnly`；Claude Code 只從受管設定讀這個設定，寫在專案或使用者設定檔裡的同名鍵無效。UDS 不寫受管設定，它們屬於機器的管理者或貴組織的 Claude Code 部署。

以上是 Claude Code 文件所載的 hook 順序與 mod 行為；請對照你所執行版本的 Claude Code 文件。

### 選用技能，以及加裝或移除單一技能（`uds update --add-skill` / `--remove-skill`）

UDS 出貨 `skills/` 底下所有技能，但自稱選用的技能只會裝進有要求它的專案。目前只有 `open-work`（資料夾
`open-work-assistant`）。`uds init` 與 `uds update` 不會裝它；已經有它的專案（6.15.0-beta.1 曾把它裝進所有
專案）會保留並照常更新。`uds update --plan`、`--apply`、`--skills` 結尾會有一段「Optional skills」，說明
這個專案裡哪些技能是選用，以及各自的指令。

```bash
uds update --add-skill open-work            # 裝進專案所有的 AI 工具資料夾，並記住
uds update --remove-skill commit            # 從這些資料夾刪除一個技能（任何技能都可）；之後的更新不會裝回
uds update --add-skill commit               # 把移除的技能放回去
uds update --remove-skill tdd --plan        # 只說明會做什麼，不寫任何東西
```

- 名稱可以是技能名（`open-work`）或資料夾名（`open-work-assistant`）。UDS 沒有出貨的名稱會以 1 結束並列出
  可用名稱；同一個指令裡有一個壞名稱，其他的也不會執行。
- 選擇記在 `.standards/manifest.json` 的 `skills` 底下：`extra`（專案要求的選用技能）與 `excluded`（專案
  移除的技能）。沒有這兩個鍵的 manifest 代表「沒有做任何選擇」。
- 使用者層級的技能資料夾（`~/.claude/skills`）由這台機器上所有專案共用，所以移除時不動它，並印出路徑。
- 兩個旗標都會先備份（`uds update --rollback` 可還原）。單獨使用是一整個指令；與 `--apply`、`--force`、
  `--skills`、`--commands`、`--standards-only` 並用時，它們先執行，其餘接著執行。

### 個人安裝（`--personal`）

在團隊 repo 使用 UDS，而同事看不到：

```bash
uds init --personal
```

- **`git status` 不會出現任何東西。** UDS 產生的每個檔案都會加進 `.git/info/exclude`（git 給這份 clone 專用的忽略清單），並列在畫面上。不會動團隊的 `.gitignore`。你自己建立的檔案仍會出現，放在 `.claude/` 裡也一樣。
- **不改團隊已提交的檔案。** Claude Code 的內容寫進 `CLAUDE.local.md`。其他工具讀的檔案（例如 `AGENTS.md`）若團隊已提交，UDS 不會動它，並會明說；那個工具就拿不到 UDS 的指示。
- **不安裝 git hook**，所以你的提交照團隊的規則走。需要檢查時自己執行 `uds check`。
- **會記住。** `uds update` 與 `uds config` 會隱藏新增的檔案；若改到已提交的檔案，會列出檔名。`uds uninstall` 會從 `.git/info/exclude` 移除這份清單。

必須在 git repo 內使用，且不能和 `--claude-target project` 或 `--content-layout layered` 一起用。UDS 指令執行期間你剛好建立的檔案也會被隱藏，畫面上的清單看得到。同一個 repo 的所有 worktree 共用 `.git/info/exclude`，但 UDS 本身要在每個 worktree 各裝一次。

### Claude Code 整合目標檔（`--claude-target`）

UDS 預設把 Claude Code 內容寫進 `CLAUDE.md`——團隊共用、會進版控的那個檔案。
若你是在一個**已有團隊 `CLAUDE.md`** 的 repo 裡**個人採用** UDS，改用
`--claude-target local`：UDS 會改寫入 `CLAUDE.local.md`，這是
[Claude Code 原生支援](https://code.claude.com/docs/en/memory.md)、
緊接在 `CLAUDE.md` 之後讀入的檔案，且完全不動團隊的檔案。

```bash
# 在有團隊 CLAUDE.md 的 repo 裡個人採用
uds init -y --claude-target local
```

使用前有三件事要知道：

1. **要自己把它加進 gitignore**（或改用會代勞的 [`--personal`](#個人安裝--personal)）。只用這個選項時，UDS 不會寫 `.gitignore` 或
   `.git/info/exclude`——請自行把 `CLAUDE.local.md` 加進其中一個，
   否則它會像任何新檔案一樣被 commit。
2. **只存在於建立它的那個 worktree。** 因為（你 gitignore 之後）它是未受版控的檔案，
   在某個 `git worktree` 建立的 `CLAUDE.local.md` 在同一個 repo 的另一個 worktree
   看不到——每個 worktree 有自己的工作目錄，未受版控的檔案不會在 worktree 之間共享。
   若你使用多個 worktree，需要在每一個裡分別執行
   `uds init --claude-target local`（或下方的 `uds update --claude-target local`）。
3. **`AGENTS.md` 不受影響。** `--claude-target` 只改變 Claude Code 內容要寫到哪裡。
   若 `--agents-md` 生成了通用的 `AGENTS.md` 摘要，它仍照常寫進 `AGENTS.md`；
   若也不想讓它進版控，一樣要自己排除（例如透過 `.git/info/exclude`）。

已經用預設目標檔裝好了，想不重裝就切換？`uds update` 支援同一個旗標：

```bash
# 把既有安裝的 Claude Code 內容從 CLAUDE.md 搬到 CLAUDE.local.md
uds update --claude-target local

# 搬回去
uds update --claude-target project
```

這會從舊檔移除 UDS 區塊（保留你自己寫在裡面的其他內容）、寫進新檔，並更新
manifest——之後 `uds check` 驗的是新目標檔，不是舊的。

### 完整 CLI 範例

```bash
# 完全互動式
uds init

# 非互動式，使用預設值
uds init -y

# 指定所有選項
uds init -y \
  --format ai \
  --skills-location project \
  --workflow github-flow \
  --merge-strategy squash \
  --output-lang english \
  --test-levels unit,integration \
  --content-mode index

# 最小化整合檔案（由 Skills 提供任務指引）
uds init -y --content-mode minimal

# 生成 AGENTS.md 通用摘要（--yes 模式預設生成）
uds init -y --agents-md

# 跳過 AGENTS.md 生成
uds init -y --no-agents-md

# 安裝強制執行 hooks
uds init -y --with-hooks

# 分層 CLAUDE.md（子目錄 context-aware loading）
uds init -y --content-layout layered

# 繁體中文團隊
uds init -y --output-lang traditional-chinese --locale zh-tw

# 強制使用英文提示
uds init --ui-lang en

# 強制使用繁體中文提示
uds init --ui-lang zh-tw

# PHP 專案
uds init -y --lang php --framework fat-free

# 在有團隊 CLAUDE.md 的 repo 裡個人採用
uds init -y --claude-target local

# 之後把既有安裝切換到 CLAUDE.local.md，不需重裝
uds update --claude-target local
```

### 盤點專案有哪些檢查（`uds check --layers`）

```bash
uds check --layers          # 或：uds check --layers --json
```

它列出七層：程式碼形狀、靜態分析、測試、形式化證明、執行期、回饋迴路（提交前掛鉤與 CI）、規則與技能。每一層有一個答案：

| 答案 | 意思 |
|------|------|
| 有 | git 真正會用的提交前掛鉤，或 CI，有呼叫這一層的工具 |
| 裝了但沒在跑 | 工具在，但兩者都沒有呼叫它 |
| 沒找到 | 找不到 UDS 認得的工具。形式化證明沒找到不算缺 |
| 量不到 | 會跑什麼是在 UDS 讀不到的地方決定的；下面幾行會指出是哪裡 |
| 使用者取消 | 執行過 `uds config set layers.<1-5> off`；不算缺 |

它只讀檔案，不執行專案的任何工具，不寫任何檔，結束碼一律是 0。它會追蹤 package 指令、`lint-staged`、pre-commit 框架、lefthook、shell 腳本、GitHub Actions 與 GitLab CI。它不追蹤 `make` 等任務工具、用 `node` 或 `python` 啟動的程式、別的 repo 的工作流程，以及其他 CI 系統。它認得 Node 與 Python 專案的工具。「有」只代表工具有被呼叫，不代表設定夠嚴。

### 在 `uds check` 做靜態分析（第 2 層）

新專案由 `uds init` 設定好，並在最後一個問題之前先列出會寫什麼、加什麼：

| 專案 | `uds init` 做什麼 |
|------|-------------------|
| 有 ESLint 或 Ruff | 不改任何檔案；`uds check` 用你的設定執行你自己的工具 |
| Node，沒有這類工具 | 用專案的套件管理工具加入 `eslint`，並寫入 14 條規則的 `eslint.config.mjs`，只看 JavaScript |
| Python，找得到 Ruff | 寫入 10 條規則的 `ruff.toml` |
| Python，沒有 Ruff | 印出安裝方式；UDS 不替你選 |
| 有 Biome、oxlint、`tsc`、Flake8、Pylint、mypy 或 Pyright | 維持原狀，不加任何東西 |
| Yarn Plug'n'Play | 不加任何東西：`uds check` 在那裡找不到 ESLint |

套件加不進去時，會還原 `package.json` 與鎖定檔、印出原因，其餘安裝照常完成。`uds init --no-layer 2` 可以不設定；`--personal` 一律不加。

已經安裝過的專案，`uds update` 不會改動，只印一行提示。要在那裡設定：

```bash
uds update --layers --plan     # 只說會做什麼，不寫入
uds update --layers
```

`uds uninstall` 會移除沒被改過的設定檔；加過的套件只列出來，不移除。

```bash
uds config set layers.2 on     # uds check 會執行專案自己的 ESLint 與 Ruff
uds config set layers.2 off    # 停止，盤點時寫「使用者取消」
uds config get layers.2
```

之後 `uds check`（每次提交前也會跑）會列出新問題，每個都寫怎麼修根本原因。只警告，結束碼不變。

- **舊問題。** 打開時找到的問題記在 `.uds/layer-2-baseline.json`（檔案、規則、那一行文字的雜湊、數量），請提交這個檔。舊問題只寫數量，不列出。修掉的問題在你手動執行 `uds check` 時移出紀錄；提交時、`--ci` 與 `--json` 都不寫這個檔，它也不會自己變大。要把現在的問題都當成舊的，刪掉這個檔再執行 `uds check`。
- **執行什麼。** 專案有設定或相依套件時，用那些設定執行 `node_modules` 裡的 ESLint，以及 `.venv`、`venv` 或 PATH 上的 Ruff。它不下載任何東西。工具不在或執行失敗時寫「沒檢查成」與原因。
- **提交時看什麼。** 只看暫存的檔案，讀的是磁碟上的內容：只暫存一部分時，沒暫存的行也會算進去。
- **怎樣算同一個問題。** 檔案、規則、那一行的文字都相同。改了有舊問題的那一行，那個問題就變成新的。

選擇存在 `.uds/config.json`，更新不會改它。

### 對新增的註解提出警告（`commentRule`）：預設關閉

```bash
uds config set commentRule on    # 或 off
uds config get commentRule
```

之後 `uds check` 會列出這次改動新增的註解：提交前看暫存的內容，手動執行看上次提交以來的全部。只警告。它只看 JavaScript、TypeScript、Python 裡整行的註解；給工具的指令、授權聲明、文件註解都不算。

### 新規則要寫怎麼強制（`ruleEnforcement`）：預設不開

```bash
uds config set ruleEnforcement on    # 或 off
uds config get ruleEnforcement
```

`uds init` 會問問題時也會問這一項；用 `-y` 就不開。打開後，提交時若在 AI 工具會載入的檔案（`CLAUDE.md`、`AGENTS.md`、`GEMINI.md`、`.cursor/rules/` 等）新增規則，那條規則或緊接的下一項要有下面其中一種寫法，否則擋下提交：

- `強制方式：程式（檔案路徑）`：檔案要存在。
- `強制方式：做不到（理由；複查日 YYYY-MM-DD）`：要有理由，日期不能已經過了。

原本就有的規則不會問。修改或搬移過的規則不算新的，但原本有寫、改完不見了，會擋。複查日過了，或寫的程式不見了，只警告。不是規則的句子，加上 `<!-- not-a-rule -->`。

**它做不到的：**

- 判斷不了理由合不合理、那支程式是不是真的擋得住，要由人看。
- 它靠「必須」「不得」「禁止」、must、never 這類字認規則。沒用這些字的規則會漏掉，用了這些字的普通句子可能被當成規則。
- 只看得到經過 git 的內容：被忽略的 `CLAUDE.local.md`、使用者資料夾裡的規則、線上的設定都看不到。
- `git commit --no-verify`，或沒有裝提交前掛鉤的電腦，會略過它。CI 也不會因此擋下：在那裡分不出哪些規則是新增的。

`uds update` 會保留這個選擇，`uds uninstall` 會拿掉。

### Claude Code 可能省略技能說明

Claude Code 會把每個已安裝的技能告訴模型，但有篇幅上限。超過時會剪掉說明的結尾；空間更少時只列名稱，模型挑技能的線索就變少。專案與使用者資料夾裡的技能接近 100 萬 token 上下文的上限時，`uds init` 與 `uds check` 會印一段提醒，不擋任何事。2026-12-30 用 Claude Code 2.1.358 與 `uds init` 安裝的 56 個技能實測：

| 上下文 | 英文版 | 繁體中文版 |
|---|---|---|
| 100 萬 token | 23 個完整，33 個剪到約 400 字元 | 全部完整 |
| 20 萬 token | 只有名稱 | 只有名稱 |

UDS 讀不到你的視窗大小。技能在 100 萬 token 放得下、20 萬放不下時，`uds init` 會說一次，`uds check` 不重複。實測 20 萬 token 約放得下 1,000 個字元，也就是兩三個技能的說明。

要騰出空間，刪掉用不到的技能資料夾，或在 `.claude/settings.json` 設定 `"skillListingBudgetFraction"`（每個工作階段會多用一些上下文）：100 萬 token 時 `0.02` 可完整列出英文版，20 萬 token 時要 `0.05`。在我們的測試裡，完整列出並沒有讓模型更常打開該用的技能（60 次中 17 次，沒設定時 21 次；一個模型、五個技能）。在 Claude Code 執行 `/doctor` 可看實際數字。

---

## 相關文件

- [CLI README](../../../cli/README.md) - CLI 基本使用
- [ADOPTION-GUIDE.md](../adoption/ADOPTION-GUIDE.md) - 採用指南
- [CLAUDE.md](../../../CLAUDE.md) - 專案開發指引
- [CHANGELOG.md](../../../CHANGELOG.md) - 版本歷史

---

**由 Universal Dev Standards 團隊維護**
