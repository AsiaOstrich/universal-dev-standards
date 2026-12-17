---
scope: universal
description: |
  引導規格驅動開發 (SDD) 工作流程，在實作前規劃變更。
  使用時機：建立規格、提案、規劃功能、使用 OpenSpec 或類似工具。
  關鍵字：spec, specification, SDD, proposal, openspec, spec-kit, design doc, 規格, 提案, 設計文件。
source: ../../../../skills/spec-driven-dev/guide.md
source_version: 1.2.0
translation_version: 1.2.0
last_synced: 2026-10-12
source_hash: 391e36faec3a
status: current
translation_status: current
---

# 規格驅動開發指南

> **語言**: [English](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/skills/spec-driven-dev/guide.md) | 繁體中文

**版本**: 1.2.0
**最後更新**: 2026-03-23
**適用範圍**: Claude Code Skills

---

## 目的

本技能引導您完成規格驅動開發 (SDD)，確保變更在實作前經過規劃、文件化和核准。

## 會話啟動協議

每次會話開始時：

1. **檢查進行中的規格**：搜尋 `docs/specs/`、`specs/`、`openspec/changes/` 或 `.specify/` 中的進行中工作
2. **若發現進行中的規格** → 通知使用者並提供繼續的選項
3. 在開始新工作前**檢閱上下文**

## 快速參考

### SDD 工作流程

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Discuss    │───▶│   Proposal   │───▶│    Review    │───▶│Implementation│
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
                                                                   │
                                                                   ▼
                                        ┌──────────────┐    ┌──────────────┐
                                        │   Archive    │◀───│ Verification │
                                        └──────────────┘    └──────────────┘
```

### 工作流程階段

| 階段 | 說明 | 產出 |
|------|------|------|
| **Discuss** | 捕捉模糊地帶、鎖定範圍、建立必讀清單 | 範圍定義、規範參考 |
| **Proposal** | 定義要變更什麼以及為什麼 | `proposal.md` |
| **Review** | 利害關係人核准 | 核准記錄 |
| **Implementation** | 執行已核准的規格 | 程式碼、測試、文件 |
| **Verification** | 確認實作符合規格（最多 3 次迭代） | 測試結果、追溯矩陣 |
| **Archive** | 關閉並歸檔 | 帶連結的已歸檔規格 |

### 工作流程強制閘門

**重要**：執行任何工作流程階段前，必須檢查先決條件。

| 階段 | 先決條件 | 失敗時 |
|------|---------|--------|
| Proposal | Discuss 完成、範圍鎖定 | → 先完成 Discuss 階段 |
| Implementation | 規格狀態 = Approved | → 先取得核准 |
| Verification | 所有 AC 都有程式碼 + 測試 | → 完成實作 |
| Commit (feat/fix) | 檢查進行中的規格 | → 建議規格參考 (Refs: SPEC-XXX) |
| Archive | 所有任務完成、已驗證 | → 完成剩餘任務 |

### 核心原則

| 原則 | 說明 |
|------|------|
| **先評估** | 建立規格前評估範圍和同步需求 |
| **規格優先** | 沒有已核准的規格不進行功能性變更 |
| **工具優先** | 有 SDD 工具時優先使用其命令 |
| **方法論 > 工具** | SDD 可搭配任何工具或手動流程 |
| **雙向同步** | 變更傳播到所有相關產物 |
| **簡單優先** | 選擇最簡單的可行方案 |

### 規格前評估

建立規格前，回答以下問題：

| 問題 | 選項 | 結果 |
|------|------|------|
| **範圍？** | 專案特定 / 通用 | 決定是否需要核心規範 |
| **互動式？** | 是 / 否 | 決定是否需要技能 |
| **使用者觸發？** | 是 / 否 | 決定是否需要命令 |

### 建立規格前

- 總是先檢查專案中是否已存在類似的規格
- 建立新規格前先搜尋現有規格目錄
- 優先修改現有規格而非建立重複的
- 若需求不明確，先提出 1-2 個釐清問題

### 「規格優先」的例外

- 緊急修復（立即恢復服務，之後補文件）
- 瑣碎變更（錯字、註解、格式）
- 相依套件更新（不破壞相容性）
- 設定變更

## 詳細階段指引

### Discuss 階段

Discuss 階段確保在撰寫規格前解決所有歧義。

#### 1. 建立治理原則

預先定義專案慣例、約束和不可妥協的事項：

- 專案的核心架構決策是什麼？
- 不可妥協的約束是什麼（效能、安全、相容性）？
- 記錄在 `project.md`、`CONTRIBUTING.md` 或等效文件中

#### 2. 結構化釐清

列出所有模糊點作為明確問題，逐一解決後再繼續：

```markdown
## 釐清記錄

| # | 問題 | 選項 | 決定 | 理由 |
|---|------|------|------|------|
| 1 | 認證方式？ | OAuth2 / JWT / Session | OAuth2 | 業界標準，支援 SSO |
| 2 | Token 儲存？ | Cookie / LocalStorage | HttpOnly Cookie | XSS 防護 |
```

#### 3. 鎖定範圍

- 定義什麼在範圍內、什麼在範圍外
- 識別可能受影響的相關規格
- 建立 `read_first` 清單，列出需檢閱的檔案/規格

### Implementation 階段

實作時遵循結構化方法：

1. **仔細閱讀提案/規格** — 理解所有需求和 AC
2. **建立任務清單** — 分解為循序任務（在 `tasks.md` 或規格內）
3. **依序實作任務** — 按順序完成每個任務
4. **完成後更新清單** — 標記任務為已完成
5. **不要跳到下一階段** — 直到所有任務完成

### 需求用語

在規格中使用精確語言：

| 關鍵字 | 含義 | 用法 |
|--------|------|------|
| **SHALL/MUST** | 強制需求 | 「系統 SHALL 驗證輸入」 |
| **SHOULD** | 建議做法 | 「API SHOULD 在 200ms 內回應」 |
| **MAY** | 選用功能 | 「UI MAY 顯示載入動畫」 |

避免模糊用語：「should try」、「might need」、「could possibly」

## 簡單優先

### 預設原則

- 每次變更預設少於 100 行新程式碼
- 單一檔案實作直到證明不足
- 沒有明確理由不引入框架
- 選擇無聊但經過驗證的模式

### 複雜度觸發條件

只有在具體證據下才增加複雜度：

| 觸發條件 | 需要的證據 |
|---------|-----------|
| 效能優化 | 分析數據顯示瓶頸 |
| 抽象層 | 3+ 個具體使用案例需要 |
| 外部相依 | 相較內建方案的明確理由 |
| 多服務拆分 | 規模需求（>1000 使用者、>100MB 資料） |

## 命名規範

### 規格 ID

- 格式：`SPEC-NNN`（例如 `SPEC-001`、`SPEC-042`）
- 在專案內循序編號

### 變更 ID

- 格式：kebab-case，動詞開頭
- 前綴：`add-`、`update-`、`remove-`、`refactor-`
- 範例：`add-two-factor-auth`、`update-payment-flow`、`remove-legacy-api`

### 功能名稱

- 格式：動詞-名詞（例如 `user-auth`、`payment-capture`）
- 每個功能單一目的
- 10 分鐘可理解性規則：若需要更久才能理解，就拆分
- 描述需要「而且」時就拆分

## 提案範本

```markdown
# [SPEC-ID] 功能標題

## 摘要
簡短描述提案變更。

## 動機
為什麼需要這個變更？解決什麼問題？

## 詳細設計
技術方法、受影響的元件、資料流。

## 驗收條件
- [ ] 條件 1
- [ ] 條件 2

## 相依性
列出對其他規格或外部系統的相依。

## 風險
潛在風險和緩解策略。
```

## 詳細指南

完整標準請參閱：
- [規格驅動開發標準](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/spec-driven-development.md)

### AI 優化格式（Token 效率）

AI 助手可使用 YAML 格式檔案以減少 token 用量：
- 基本標準：`ai/standards/spec-driven-development.ai.yaml`

## 與其他標準的整合

### 與 Commit 訊息

在 commit 訊息中參照規格 ID：

```
feat(auth): 實作登入功能

實作 SPEC-001 使用 OAuth2 支援的登入功能。

Refs: SPEC-001
```

### 與提交規範

為規格提交程式碼前：

- [ ] 規格已核准
- [ ] 實作符合規格
- [ ] 測試涵蓋驗收條件
- [ ] PR 中參照規格 ID

### 與程式碼審查

審查者應驗證：

- [ ] 變更符合已核准的規格
- [ ] 沒有超出規格的範圍蔓延
- [ ] 規格的驗收條件已滿足

## 範例

### 良好實踐

```markdown
# SPEC-001 新增 OAuth2 登入

## 摘要
新增 Google OAuth2 登入，讓使用者可以用 Google 帳號登入。

## 動機
- 降低新使用者的使用門檻
- 不儲存密碼以提升安全性

## 驗收條件
- [ ] 使用者可以點擊「使用 Google 登入」按鈕
- [ ] 新使用者會自動註冊
- [ ] 既有使用者會連結至 Google 帳號
```

### 不良實踐

```markdown
# 新增登入

新增登入。
```
- 缺少規格 ID
- 沒有動機
- 沒有驗收條件

## 常見 SDD 工具

| 工具 | 說明 | 主要命令 |
|------|------|---------|
| **OpenSpec** | 規格管理 CLI | `openspec list`、`openspec show`、`openspec validate`、`openspec archive` |
| **Spec Kit** | 斜線命令驅動的 SDD | `specify init`、`/specify`、`/clarify`、`/plan`、`/tasks`、`/implement` |
| **手動** | 無工具，基於檔案 | 手動建立 `specs/SPEC-XXX.md` |

> **注意**：當專案中偵測到 SDD 工具時，優先使用其原生命令而非手動編輯檔案，以確保一致性和可追溯性。

## 同步驗證

完成規格後，驗證同步：

### 同步清單

```markdown
## 同步狀態

### 範圍：[通用|專案|工具]

- [ ] 核心規範：[已建立|已更新|不適用]
- [ ] 技能：[已建立|已更新|不適用]
- [ ] 命令：[已建立|已更新|不適用]
- [ ] 翻譯：[已同步|待處理|不適用]
```

### 同步矩陣

| 變更來源 | 同步至 |
|---------|--------|
| 核心規範 | → 技能、命令、翻譯 |
| 技能 | → 核心規範、命令、翻譯 |
| 命令 | → 技能、翻譯 |

## 最佳實踐

### 應該做的

- 建立規格前評估範圍
- 建立新規格前檢查是否已存在
- 保持規格聚焦且原子化（一個規格一個變更）
- 包含使用 Given/When/Then 的明確驗收條件
- 使用 SHALL/MUST 表達強制需求
- 將規格連結到實作 PR
- 完成後歸檔規格
- 關閉前驗證同步狀態

### 不應該做的

- 規格核准前就開始寫程式
- 跳過範圍評估或 Discuss 階段
- 實作期間修改範圍而不更新規格
- 讓規格處於懸而未決狀態（一定要關閉或歸檔）
- 跳過驗證步驟
- 忘記同步相關產物
- 沒有具體證據就增加複雜度

---

## 設定偵測

本技能支援專案特定的設定。

### 偵測順序

1. 檢查工作區中的 SDD 工具：
   - `openspec/` 目錄 → 偵測到 OpenSpec
   - `.specify/` 目錄 → 偵測到 Spec Kit
   - `specs/` 或 `docs/specs/` → 手動基於檔案的工作流程
2. 檢查 `CONTRIBUTING.md` 中的規格工作流程文件
3. 若未找到，**預設使用手動基於檔案的工作流程**

### 首次設定

若未找到設定：

1. 詢問使用者：「此專案尚未設定 SDD。是否要設定規格目錄？」
2. 建議記錄在 `CONTRIBUTING.md`：

```markdown
## 規格驅動開發

我們對所有非瑣碎的變更使用規格驅動開發。

### 流程
1. 在 `specs/` 目錄建立提案
2. 取得團隊負責人核准
3. 實作並在 PR 中參照規格
4. 合併後歸檔規格

### 規格範本
請參閱 `specs/TEMPLATE.md`
```

---

## 相關標準

- [規格驅動開發標準](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/spec-driven-development.md)
- [Commit 訊息指南](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/commit-message-guide.md)
- [程式碼審查清單](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/code-review-checklist.md)

---

## 版本歷史

| 版本 | 日期 | 變更 |
|------|------|------|
| 1.2.0 | 2026-03-23 | 新增：會話啟動協議、工作流程強制閘門、Discuss 階段（治理原則 + 釐清）、簡單優先、命名規範、Implementation 階段強化、需求用語、搜尋指引、更新常見 SDD 工具 |
| 1.1.0 | 2026-01-26 | 新增：規格前評估、同步驗證、同步矩陣、強化最佳實踐 |
| 1.0.0 | 2025-12-30 | 初始版本 |

---

## 授權

本技能以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權釋出。

**來源**: [universal-dev-standards](https://github.com/AsiaOstrich/universal-dev-standards)
