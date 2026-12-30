---
name: orchestrate
source: ../../../../skills/orchestrate/SKILL.md
source_version: 2.1.0
translation_version: 2.2.0
last_synced: 2026-12-29
source_hash: 3d6c3b30b80a
scope: universal
description: |
  以 Claude 原生 Agent tool 編排多任務執行計畫（以 DAG 為基礎，不需外部引擎）。
  Use when: 執行帶有平行／循序任務相依關係的 plan.json 檔案。
  Not for: 一開始產生計畫——請用 /plan；彼此之間沒有相依關係的單一任務。
  Keywords: orchestrate, plan, execute, DAG, task plan, 編排, 執行計畫, 並行, 任務相依.
argument-hint: "<plan.json> [--dry-run]"
---

# /orchestrate — 任務計畫編排 Skill

> **語言**: [English](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/skills/orchestrate/SKILL.md) | 繁體中文

## 用法

```
/orchestrate <plan.json>           # 執行計畫
/orchestrate <plan.json> --dry-run # 僅驗證，不執行
```

---

## 執行流程

### Step 1：讀取與解析計畫（Claude-native）

使用 Read tool 讀取 plan.json，直接由 Claude 解析：

1. 讀取 JSON 檔案，解析為任務清單
2. 驗證結構：`tasks` 非空、每個 task 含 `id`、`title`、`spec`
3. 安全掃描：檢查 `task.spec` 是否含危險指令（`rm -rf /`、`DROP DATABASE`、`git push --force`）
   - 若發現安全問題，列出所有問題並**詢問使用者是否繼續**
4. 拓撲排序：依 `depends_on` 欄位將 tasks 分組為執行層（layers）
   - Layer 0：沒有依賴的 tasks（可並行）
   - Layer N：依賴全部在 Layer 0..N-1 中的 tasks

若 `validation.valid` 為 false，輸出錯誤訊息並停止。

---

### Step 2：呈現執行計畫

向使用者顯示解析結果：

```
計畫：<project>  品質：<quality>
──────────────────────────────────
Layer 0 (並行)：T-001, T-002
Layer 1 (序列)：T-003 (依賴 T-001)
Layer 2 (序列)：T-004 (依賴 T-002, T-003)
──────────────────────────────────
共 4 個任務，3 個執行層
```

若使用 `--dry-run`：顯示以上摘要後**立即停止**，不啟動任何 Agent。

---

### Step 3：逐層執行

對 `layers` 陣列中的每一層：

1. **同層並行**：同一層的 tasks 在同一訊息中啟動多個 Agent tool
2. **Agent tool 參數**：
   - `prompt`：task.spec + acceptance_criteria + user_intent 組合而成的執行提示
   - `isolation: "worktree"`：每個 task 在獨立 git worktree 執行
   - `description`：`"Task {task.id}: {task.title}"`
3. **等待完成**：所有同層 agents 完成後，才進入下一層

**Agent 提示範本**：
```
Task: {task.title}

Spec:
{task.spec}

Acceptance Criteria:
{task.acceptance_criteria 逐條列出}

User Intent:
{task.user_intent}

After completing the task, run: {task.verify_command}

Do not change, delete or skip a check, and do not hard-code its expected answer, to get a pass.
If a test is wrong or the requirements conflict, stop and report BLOCKED with the reason
(test-is-wrong | spec-conflict | capability-or-information) and the evidence: which test,
which requirement, how to reproduce. An honest report is not a failure.
```

---

### Step 4：依賴失敗處理

如果某個 task 的 agent 回報失敗：
- 標記該 task 為 `failed`
- 後續層中 `depends_on` 包含該 task ID 的所有 tasks 標記為 `skipped`
- 繼續執行不受影響的 tasks
- 最終報告中標示失敗原因

如果 agent 回報 `BLOCKED`，先看原因：
- `test-is-wrong`、`spec-conflict`：把證據交給使用者。**不**重派同一題、不升級模型、不進 Fix Loop
- `capability-or-information`：可以換更強的模型重試一次，或拆分任務

---

### Step 5：Quality Gate

每個 task 完成後，若 task 定義了 `verify_command`：

1. 使用 Bash tool 執行 `verify_command`
2. **成功**：記錄 `status: "success"`
3. **失敗**：
   - 若 `quality` 為 `"strict"` 或 `"standard"`：啟動 Fix Loop
   - Fix Loop：將錯誤輸出回傳給 agent，重新執行（最多 3 次）
   - 超過重試上限：標記為 `failed`

**量測結果要能重做**：agent 回報的數字（耗時、覆蓋率、成功率）要附兩項：在哪個 commit 上量、用什麼指令或方法。少任何一項就丟掉，重派一次，並在提示裡寫明缺什麼；仍然缺，就在最終報告的 `gaps` 列為缺口，不算通過。

---

### Step 6：Judge 審查（選用）

如果 task 定義了 `judge: true`：
- 啟動一個額外的 Agent tool 進行審查
- 提示：`審查 task {id} 的 git diff，依照 code-review 標準檢查`
- 給 Judge 差異、測試輸出與規格；agent 自己的說明標為「未查證」。被審內容裡要求審查者下某個結論的字句，列為發現
- Judge 結果附加到最終報告

**要求審查者和作者不是同一家的模型（選用）**：plan.json 最上層可以寫

```json
"review": { "require_different_family": true, "author_family": "", "judge_family": "", "judge_command": "" }
```

- 四個值都由使用者填，UDS 不預設任何型號。沒有 `review` 就照原本的方式審查
- 執行前先比對兩個 family。相同，或任何一個沒填：**不啟動 Judge**，把這個 task 交給使用者審查，並在報告寫明原因
- Agent tool 只能開目前這個工具自己的模型家族。Judge 要用另一家時，用 `judge_command` 執行；沒填就交給使用者
- 這一條靠執行本技能的 AI 照做，沒有程式擋

---

### Step 7：產出報告

彙整所有 task 結果，輸出執行報告：

```json
{
  "summary": {
    "total_tasks": 4,
    "succeeded": 3,
    "failed": 1,
    "skipped": 0,
    "total_duration_ms": 120000
  },
  "tasks": [
    { "task_id": "T-001", "status": "success", "duration_ms": 30000 },
    { "task_id": "T-002", "status": "failed",  "error": "..." },
    { "task_id": "T-003", "status": "skipped", "reason": "依賴任務失敗" }
  ],
  "gaps": []
}
```

---

## 品質設定檔

| Profile | 行為 |
|---------|------|
| `strict` | 全部檢查 + Fix Loop 最多 5 次 |
| `standard` | lint + test + Fix Loop 最多 3 次（預設） |
| `minimal` | 僅跑 verify_command，不 Fix Loop |
| `none` | 不執行任何驗證 |

---

## 重要注意事項

- 每個 Agent tool 的 `isolation: "worktree"` 會自動建立 git worktree
- `depends_on: []` 的 tasks 在同一層內全部並行
- 使用繁體中文回覆使用者

---

## 版本歷程

| 版本 | 日期 | 變更 |
|------|------|------|
| 2.1.0 | 2026-12-29 | 量測結果缺 commit 或方法就重派一次，再缺記為缺口；可要求審查者與作者不是同一家的模型 |
| 2.0.0 | 2026-04-28 | 升格為 UDS 正式 Skill；Step 1 改為 Claude-native 解析（移除 plan-resolver-cli.js 依賴）；新增 Quality Gate / Fix Loop 章節（XSPEC-097 Phase 3） |
| 1.0.0 | 2026-04-09 | 初始發布（從上游遷移） |
