---
name: skill-builder
source: ../../../../skills/skill-builder/SKILL.md
source_version: 1.0.0
translation_version: 1.1.0
last_synced: 2026-12-29
source_hash: 04da5dc3da7f
scope: universal
description: |
  [UDS] 把重複的手動流程轉成範圍界定得宜的 Skill，過程中拿捏恰當的流程份量。
  Use when: 同一段多步驟流程已經手動做過三次以上、把臨時湊出來的 Skill 正式化、決定某個 Skill 該放在哪一層。
  Not for: 記錄歷史事實或專案狀態——那屬於記憶，不是 Skill；不會再發生的一次性任務。
  Keywords: skill, skill builder, process knowledge, repeated process, automation, 技能建立, 流程知識, 自動化, 重複流程.
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
argument-hint: "[process description | 流程描述]"
---

# 流程轉 Skill 助手

> **語言**: [English](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/skills/skill-builder/SKILL.md) | 繁體中文

引導你從「我一直手動做這件事」走到「擁有一個正確建立的 Skill」，並在過程中保持適量的流程治理。

## 何時使用

- 你已經用同樣的多步驟流程手動執行 ≥ 3 次
- 同事第 3 次問你「我們是怎麼做 X 的？」
- 你臨時建了一個 Skill，現在想將其正式化

## 核心原則

> Skill 紀錄的是**流程知識**。Memory 紀錄的是歷史事實。
> 當你注意到自己重複執行相同的步驟，那就是 Skill 候選。

## 決策樹

```
需要新建 Skill？
├── 修改現有 Skill？
│     → Delta 路徑：在現有 SKILL.md 後附加 ## MODIFIED / ## ADDED
│                   更新 version 欄位 → 完成
│
├── 回答這 4 個問題（任一「是」→ Complex）：
│     1. 超過 7 個步驟？
│     2. 步驟之間有分支邏輯（if / else）？
│     3. 需要 3+ 不同標準／決策的知識？
│     4. 輸出會直接影響子專案原始碼？
│
├── 全部「否」→ Simple 路徑
│     → 填寫 Skill Brief（templates/SKILL-BRIEF-TEMPLATE.md）
│     → 直接建立 SKILL.md（無需 XSPEC）
│
└── 任一「是」→ Complex 路徑
      → 先建立 XSPEC → 執行 /sdd
      → XSPEC Approved 後回到此處

棄用 Skill？
  → 在 SKILL.md frontmatter 加入：
      status: deprecated
      deprecated_at: YYYY-MM-DD
      deprecated_reason: "..."
      superseded_by: "/new-skill"   (若適用)
  → 在 SKILL-CANDIDATES.md 標記為已封存
```

## 擺放位置決策

建立 SKILL.md 前，先決定它該放在哪裡：

| 條件 | 擺放位置 |
|------|----------|
| 步驟引用專案特定路徑（如 TECH-RADAR.md、DEC-*.md） | 專案：`{project}/.claude/skills/` |
| 步驟為通用流程（無專案特定路徑） | UDS：`skills/{name}/` + zh-TW locale |

## 常見陷阱段（Gotchas）

每個新 Skill 的骨架都帶一個 `## Gotchas` 段（zh-TW 寫作 `## 常見陷阱`，zh-CN 寫作 `## 常见陷阱`），而且**出廠是空的**：不得預先填「模型可能會犯的錯」。猜出來的錯是沒人觀察過的主張；空段是誠實的，之後出現的每一條才是證據。

**條目規則**：條目只能來自實際觀察到的失敗，且每條都要附上四個欄位：

| 欄位 | 要寫什麼 |
|------|----------|
| **日期（Date）** | 觀察到失敗的那一天（YYYY-MM-DD） |
| **情境（Situation）** | 觸發失敗的提示或情境 |
| **模型做了什麼（What the model did）** | 實際發生的錯誤行為 |
| **正確做法（Correct behavior）** | 模型本來應該怎麼做 |

寫不出原始失敗的條目不收。

**收錄門檻**：
- 模型不用教本來就會做對的事，不寫。
- 條目寫事實與約束，不寫步驟。步驟屬於工作流程。

## 工作流程

### Step 1 — 描述流程

捕捉重複的步驟序列：
- 哪些步驟？依什麼順序？
- 目前手動執行過幾次？
- 觸及哪些工具或檔案？

### Step 2 — 更新 SKILL-CANDIDATES.md

打開專案的 `SKILL-CANDIDATES.md`（首次請從 `templates/SKILL-CANDIDATES.md` 複製）：
- 尚未記錄 → 新增一列，填入當前次數
- 已記錄 → 增加次數
- 次數達 3 → 標記 trigger ✅，繼續執行

### Step 3 — 選擇路徑（Simple / Complex / Delta）

回答 4 個判斷問題，決定：Simple、Complex 或 Delta。

### Step 4a — Simple：填寫 Skill Brief

使用 `templates/SKILL-BRIEF-TEMPLATE.md`：
- 觸發情境（何時會用到？）
- 核心步驟（3 ~ 7 個，有順序）
- 驗收條件（2 ~ 3 條）
- 範圍外（明確邊界）
- 常見陷阱段（留空；見[常見陷阱段](#常見陷阱段gotchas)）

### Step 4b — Complex：建立 XSPEC

執行 `/sdd` 建立 XSPEC。XSPEC Approved 後回到 Step 5。

### Step 4c — Delta：識別變更範圍

識別現有 SKILL.md 中哪些區段需要變更。
在檔尾加入 `## MODIFIED Requirements` 或 `## ADDED Requirements`。

**誤用規則**：既有 Skill 被用錯一次，就把那次失敗寫成它的 `## Gotchas` 段裡的一條（見[常見陷阱段](#常見陷阱段gotchas)）。Skill 還沒有這一段就先補上；這一段從那一條觀察到的條目開始，不得先寫臆想的條目。

### Step 5 — 建立 / 更新 SKILL.md

依 Brief 或 XSPEC 生成 SKILL.md：
- 確認 frontmatter：`name`、`scope`、`description`、`allowed-tools`
- 新 Skill：加上 `## Gotchas` 段並保持留空
- UDS Skill：同步建立 zh-TW locale 版本
- 專案 Skill：放在 `{project}/.claude/skills/{name}/SKILL.md`

**怎麼寫**（技能每次被打開都會整份讀進去，每一行都有代價）：
- `SKILL.md` 控制在 500 行內。只有部分情況用得到的細節移到旁邊的檔案，並寫明何時讀哪一份。
- 寫出步驟的理由，不要堆「必須」「一律」。模型知道原因，才處理得了你沒想到的情況。
- 每次都一樣的步驟（轉換、檢查、計數）做成放在 `SKILL.md` 旁邊的腳本。直接執行，不要用文字描述。
- description 寫明用途與使用時機，用使用者真的會打的字。

### Step 6 — 先試跑，再給使用者看

1. 寫下兩三個使用者真的會打的句子，其中一句不要提到技能名稱。
2. 每句都開新的工作階段問，不要解釋這個技能。記下技能有沒有被打開、回了什麼。
3. 把句子和回答並排給使用者看，請使用者判斷對不對。有打開不等於答對。
4. **修改既有技能？** 同樣的句子也用舊版問一次（`git worktree add ../before HEAD`），兩份都給使用者看。看不出哪個好，就照實說。
5. 沒有技能也一樣好，或有技能也一樣差的句子，看不出任何差別，換一句。

### Step 7 — 更新 SKILL-CANDIDATES.md

將候選列標記為：trigger ✅、Skill 欄位填寫完成。

### Step 8 — Commit

```
feat(skills): Add /{skill-name} skill. 新增 /{skill-name} Skill。

{English description, 1-2 lines}

{中文描述，1-2 行}

Co-Authored-By: {撰寫的模型} <noreply@anthropic.com>
```

## 輸出檢查清單

完成所有步驟後，請確認：

- [ ] `SKILL-CANDIDATES.md` 已更新（trigger ✅、Skill 名稱已填）
- [ ] `SKILL.md` 已建立並有完整 frontmatter（`name` / `scope` / `description` / `allowed-tools`）
- [ ] Simple 路徑：Skill Brief 已引用或保留
- [ ] 新 Skill：`## Gotchas` 段已存在且為空（沒有臆想的條目）
- [ ] `SKILL.md` 在 500 行內；重複的步驟已做成腳本
- [ ] 已在新的工作階段用 2～3 個真實句子試跑，使用者看過回答（被修改的 Skill：與舊版的回答並排）
- [ ] 被修改的 Skill：觀察到的誤用已寫成一條陷阱，附日期、情境、模型做了什麼、正確做法
- [ ] Complex 路徑：XSPEC ID 已記錄在 SKILL.md header comment
- [ ] UDS skill：已建立 zh-TW locale 檔案
- [ ] 棄用：frontmatter 含 `status: deprecated`
- [ ] git commit 已完成

## 參考

- Skill Brief 模板：[templates/SKILL-BRIEF-TEMPLATE.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/templates/SKILL-BRIEF-TEMPLATE.md)
- 候選追蹤：[templates/SKILL-CANDIDATES.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/templates/SKILL-CANDIDATES.md)（請複製到專案）
- ADR 標準：[core/adr-standards.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/adr-standards.md)
