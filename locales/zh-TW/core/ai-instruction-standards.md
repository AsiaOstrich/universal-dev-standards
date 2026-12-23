---
source: ../../../core/ai-instruction-standards.md
source_version: 1.4.0
translation_version: 1.4.0
last_synced: 2026-12-23
source_hash: 6f74a925a651
status: current
---

# AI 指令檔案規範

> **語言**: [English](../../../core/ai-instruction-standards.md) | 繁體中文 | [简体中文](../../zh-CN/core/ai-instruction-standards.md)

**版本**: 1.4.0
**適用範圍**: 所有使用 AI 編碼助手的專案
**範圍**: partial
**產業標準**: 無（新興 AI 工具實踐）

---

## 目的

本規範定義建立和維護 AI 指令檔案（又稱「系統提示詞檔」）的最佳實踐。這些檔案引導 AI 助手理解專案特定的慣例、標準和工作流程。v1.1.0 將範圍延伸至 skill 層級指令檔（SKILL.md），並新增 i18n 策略。

---

## 支援的 AI 工具

| AI 工具 | 指令檔案 | 格式 | Skill 層級指令 |
|---------|---------|------|---------------|
| Claude Code | `CLAUDE.md` | Markdown | `.claude/skills/{name}/SKILL.md` |
| Cursor | `.cursorrules` | Markdown | n/a |
| Windsurf | `.windsurfrules` | Markdown | n/a |
| Cline | `.clinerules` | Markdown | n/a |
| GitHub Copilot | `.github/copilot-instructions.md` | Markdown | n/a |
| OpenCode | `.opencode/instructions.md` | Markdown | n/a |

---

## 核心原則：通用與專用分離

### 為什麼要分離？

AI 指令檔案通常混合兩種類型的內容：
1. **通用規則**：適用於任何專案
2. **專案專用配置**：專屬於你的專案

分離這些內容可以改善：
- **可攜性**：通用區段可在專案間重複使用
- **可維護性**：更容易更新而不會意外「洩漏」
- **清晰性**：使用者知道採用標準時需要自訂哪些部分

---

## 檔案結構

### 建議的佈局

```markdown
# [專案名稱] - AI 指令

## 通用標準
<!-- 適用於任何專案的規則 -->
- Commit 訊息格式
- 程式碼審查清單
- 測試標準
- 反幻覺規則

---

## 專案專用配置
<!-- 專屬於本專案 - 採用時需自訂 -->

### 技術棧
[你的技術在這裡]

### 快速指令
[你的建置/測試/部署指令]

### 檔案結構
[你的專案結構]

### 發布流程
[你的發布工作流程]
```

---

## 內容指南

### 通用內容（不要包含專案特定細節）

| 類別 | 範例 |
|------|------|
| **Commit 標準** | Conventional Commits 格式、訊息結構 |
| **程式碼審查** | 審查清單、註解前綴 |
| **測試** | 測試金字塔比例、命名慣例 |
| **AI 行為** | 反幻覺規則、來源標註 |
| **文件** | 寫作風格、結構指南 |

**在通用區段中避免：**
- 特定指令（例如：`npm test`、`pytest`）
- 硬編碼路徑（例如：`cli/src/`、`/var/www/`）
- 版本號（例如：`Node.js 18`、`Python 3.11`）
- 專案名稱和 URL

### 專案專用內容（明確標記這些區段）

| 類別 | 範例 |
|------|------|
| **技術棧** | 程式語言、框架、版本 |
| **指令** | 建置、測試、lint、部署指令 |
| **檔案結構** | 目錄佈局、關鍵檔案 |
| **發布流程** | 版本檔案、部署步驟 |
| **團隊慣例** | 語言偏好、命名模式 |

---

## 標記慣例

使用明確的標記來區分內容類型：

### 選項 A：區段標題

```markdown
## 通用標準
[通用內容]

## 專案專用配置
[專案專用內容]
```

### 選項 B：行內標記

```markdown
> ⚠️ **專案專用**：此區段包含專屬於本專案的配置。

### 技術棧
...
```

### 選項 C：註解標註

```markdown
<!-- 通用：以下適用於所有專案 -->
### Commit 訊息格式
...

<!-- 專案專用：為你的專案自訂 -->
### 快速指令
...
```

---

## 國際化（i18n）

AI 指令檔常需提供多語言版本——既為了國際採用者，也為了非英語母語維護者主導的專案。本章節定義多語言指令檔的組織、驗證與安裝規則。

### AI 指令檔的範圍

本標準涵蓋兩個層級的 AI 指令檔：

| 層級 | 範例 | i18n 模式 |
|------|------|----------|
| **Root 層** | `CLAUDE.md`、`.cursorrules`、`.windsurfrules`、`.opencode/instructions.md` | 單檔內以 inline 段落分語言（例：`## 中文` / `## English`）|
| **Skill 層** | Claude Code `.claude/skills/{name}/SKILL.md`、OpenCode plugin instructions | Canonical（英文）+ `locales/{lang}/` 變體 |

> 注意：skill 層的多檔結構主要對 Claude Code 適用。其他工具是 root 單檔；對它們只有下方「分層語言策略」與「Chimera 防範」規則適用。

### 分層語言策略

每份 AI 指令檔概念上有 **4 層**，各層語言責任不同：

| 層 | 內容 | Canonical (en) | Locale ({lang}) | 為何分這層 |
|----|------|---------------|----------------|-----------|
| **L1 — Metadata** | YAML frontmatter `description`、`argument-hint`、`allowed-tools` | **必須英文** | **必須對應 locale 語言** | AI 觸發訊號；英文 token 效率最高 + 訓練語料密度高 |
| **L2 — 指令（Instructions）** | 對 AI 的命令式規則（steps、behavior、allowed-tools 理由）| **必須英文** | 對應 locale 語言（可選；可保留英文）| AI 讀英文指令最精準；只有當維護者需要以母語讀指令時才翻譯 |
| **L3 — 輸出範本（Output Templates）** | 範例輸出、回應格式、情境範本 | 英文（canonical 鎖定英文）| **強制對應 locale**（mandatory）| **唯一直接影響 AI 輸出語言的層**——AI 會繼承所見範本的語言 |
| **L4 — 人類文件** | 維護者註解、貢獻者說明、walkthrough | 英文 | 對應 locale 語言（強烈建議）| 給人類維護者讀，AI 不讀 |

**關鍵 insight**：L1（description）是 AI 用來決定「**是否呼叫**」此 skill 的觸發訊號——它**不**影響 AI 之後說什麼。L3（output template）才是控制 AI 輸出語言的唯一開關，因為 AI 會慣性沿用範本語言。**i18n 強制檢查應該聚焦在 L3——加強 L1 的強制（例如強制 description 用 locale）是常見錯誤，它解決的是錯誤的問題。**

### Canonical / Locale 檔案結構

UDS 標準與 skill 的 locale 變體結構：

```text
core/{name}.md                              ← canonical（英文）— single source of truth
core/{name}.ai.yaml                         ← canonical 結構化（英文）
locales/{lang}/core/{name}.md               ← locale 變體（匹配 lang）
locales/{lang}/ai/standards/{name}.ai.yaml  ← locale .ai.yaml（匹配 lang）
skills/{name}/SKILL.md                      ← canonical skill（英文）
locales/{lang}/skills/{name}/SKILL.md       ← locale skill 變體
```

**命名慣例**：使用 BCP 47 語言標籤——`zh-TW`、`zh-CN`、`ja`、`ko`、`en-US` 等。

### Locale 變體 Frontmatter 必填欄位

每個 locale 變體必須含追蹤用 frontmatter，方便偵測 drift：

```yaml
---
name: {與 canonical 同名}
source: {指回 canonical 的相對路徑}
source_version: {翻譯時 canonical 的版本}
translation_version: {本翻譯的版本}
---
```

當 canonical 更新（bump `source_version`），locale 維護者應重新同步並 bump `translation_version`。若 `source_version` 落後超過 2 個 minor 版本，會觸發 drift 警告（見「Chimera 防範」）。

### 責任邊界

| 角色 | 擁有 | 必須做 |
|------|------|--------|
| **Canonical 擁有者** | `core/{name}.md`、`core/{name}.ai.yaml`、`skills/{name}/SKILL.md` | 維持 L1/L2/L3/L4 為英文；每次 breaking change 時 bump `source_version` |
| **Locale 維護者** | `locales/{lang}/...` 檔 | `translation_version` 對齊 `source_version`；翻譯 L1（必）、L2（選）、L3（必）、L4（建議）|
| **採用者（下游專案）** | 自己的 `.claude/skills/`、`CLAUDE.md` 等 | 用 `uds init --locale {lang}`（首次）或 `uds update --locale {lang}`（重新同步）安裝；**絕不**手動修改 canonical 檔（要客製化請用 locale 變體或 overlay）|

### Chimera 防範

**Chimera**（混血兒）指違反分層規則、混合語言的檔案。常見 chimera 模式：

| 模式 | 嚴重度 | 偵測方式 |
|------|--------|----------|
| Canonical 檔的 `description` 含 CJK | ❌ Error | Lint：`canonical:description-must-be-ascii` |
| Locale 變體的 `description` 是純 ASCII | ❌ Error | Lint：`locale:description-must-match-language` |
| Locale 變體缺 `source:` frontmatter | ❌ Error | Lint：`locale:must-have-source-frontmatter` |
| Canonical L3 output template 含非英文範例回應 | ⚠️ Warn | Lint：`canonical:l3-language-consistency` |
| 採用者 `.claude/skills/` 的檔案與 canonical 和任何 locale 變體都不同 | ⚠️ Warn | Sync check：`adopter:must-match-installed-locale` |
| `translation_version` 落後 `source_version` 超過 2 minor | ⚠️ Warn | Drift check |

Pre-commit / CI lint 強制 error 級規則；warn 級規則只在 dashboard 揭露不阻擋。

### 採用者安裝模式

採用者透過 UDS CLI 安裝指令檔：

```bash
uds init --locale zh-tw     # 首次以繁體中文安裝 skills 與 standards
uds update --locale zh-tw   # 對既有採用重新同步
```

**Locale 解析優先順序**（第一個有設定的勝出）：

`uds init -y`：
1. `--locale` CLI 旗標（最高）
2. `.uds/install.yaml` 的 `locale:` 欄位
3. `~/.udsrc` 的 `ui.language`
4. 環境變數 `UDS_LOCALE`，然後是 `LANG` / `LC_ALL` / `LC_MESSAGES`
5. Fallback：`en`

`uds update` 對「沒有記錄語言」的專案同樣走到 `~/.udsrc` 這一步，但專案已記錄的語言排在前面，所以 update 不會悄悄切換已安裝專案的語言；它也不讀 `LANG`（作業系統的語系不該切換已安裝專案的 skills）：
1. `--locale` CLI 旗標（最高）
2. `.uds/install.yaml` 的 `locale:` 欄位
3. 環境變數 `UDS_LOCALE`
4. 專案已記錄的語言：manifest 的 `display_language`，或磁碟上的 `.standards/<lang>.md` 檔案（記錄為 `en` 的專案維持 `en`）
5. `~/.udsrc` 的 `ui.language`（只有第 4 步找不到記錄時才輪到）
6. Fallback：`en`

**Locale 不存在時的 fallback 行為**：當索求的 locale 對某個 skill 沒有變體時，CLI：
- 安裝 canonical（英文）檔案
- 發出 WARN 列出哪些 skill fallback 了
- **不**阻斷安裝

這確保覆蓋率不完整時採用者仍能用。採用者可查 `locales/COVERAGE.md` 知道哪些有翻譯、哪些沒有。

### 遷移：已有 chimera 的採用者

若採用者已手動修改過專案中的 canonical 檔（例：在 `.claude/skills/` 翻譯了描述）：

1. **辨識 chimera**：比對採用者檔案與 UDS canonical / canonical 的 locale 變體。
2. **安裝正確變體**：執行 `uds update --locale {lang}` 替換 chimera 為 locale 變體。
3. **保留專案級客製**：若 chimera 含合理的專案級客製（非翻譯），抽出為 overlay 或記錄到客製化日誌（例：`UDS-CUSTOMIZATION.md`）。
4. **丟棄純翻譯**：chimera 中純翻譯部分直接丟棄——locale 變體會取代它。

### 快速參考

| 動作 | 何時 | 工具 / 檔案 |
|------|------|------------|
| 新增語言支援 | 想支援新 locale | 建立 `locales/{lang}/...` 對應 canonical 結構 |
| 更新 canonical | 改進英文 source | Bump `source_version`；通知 locale 維護者 |
| 翻譯 / 同步 locale | 新增或更新 locale 內容 | Bump `translation_version`；參照當前 `source_version` |
| 檢查覆蓋率 | 定期 review | 看自動產生的 `locales/COVERAGE.md` |
| 帶 locale 安裝 | 採用者初設 | `uds init --locale {lang}` |
| 帶 locale 重新同步 | 既有採用 | `uds update --locale {lang}` |
| 跑 i18n lint | Commit 前 / CI | `uds check --i18n` |

---

## 刪減指令與量測遵守度

前面各節說明指令檔案怎麼排版、怎麼翻譯，卻沒說該拿掉什麼，所以指令檔案只會變長：每發生一次事故就加一條規則，從來沒有一條被退役。留在檔案裡的規則每一次執行都要花注意力，而互相衝突或重複的規則會讓檔案更難遵守。本節給出「刪什麼」的判準，並要求刪減（或新增）在被稱為無害之前必須先量測。

### 該刪什麼

檢視指令檔案時，下列四種規則應刪除：

| 種類 | 為什麼該刪 | 範例 |
|------|-----------|------|
| **互相衝突的指令** | 讀者無法兩條都遵守，只會選一條，而且不會告訴你選了哪條 | 「每個公開函式都要寫文件」旁邊放著「不准加註解」 |
| **重複的規則** | 同一條規則出現兩處，改了其中一處，兩份就漂移 | 通用區段與某個流程區段各寫了一次提交訊息格式 |
| **為較舊的最壞情況寫的過度限制** | 它原本防的是較早一代工具的失敗方式，現在卻擋掉現行工具本來做得好的工作 | 一次壞輸出之後加入的禁用措辭清單，多年後仍然有效 |
| **對看情況的規則寫成絕對語氣** | 在需要看情況的規則上寫「一律」「絕不」，會讓讀者在不適用的地方也照做 | 「每次修改絕不編輯超過一個檔案」 |

### 保留判斷型指引，而非禁令清單

優先寫出說明目標與理由的指引，讓讀者能自行判斷檔案沒預見的情況。「新程式碼要寫得像周圍的程式碼」可取代一長串風格禁令，而且連沒人列出的情況也涵蓋。只有當一次違反的代價很高、且那條線不屬於判斷範圍時（例如絕不把憑證寫進檔案），才保留單純的禁令。

### 範例會限縮讀者

讀者傾向停留在範例涵蓋的範圍內。只有當範例本身就是規格時才使用範例（精確的輸出格式、固定的範本）。目標屬於判斷時，寫出目標、省略範例，或給兩個刻意不同的範例。這不是禁止範例，而是要問每個範例是拿來做什麼的。

### 每次變更前後都要量測

刪除或新增規則之前，先對「現在的」檔案跑**遵守度檢查**（下一節）。變更之後，在相同條件下跑**同一組檢查**；結果會浮動時，執行次數也要相同。逐條準則比較，不只比較失敗的條數：變更前通過、變更後失敗的準則就是損失，即使同一次變更讓另一條準則轉為通過，因為兩者在總數裡會互相抵銷。

沒有這樣量測的刪減，不得報告為無害。「無損」是對量測結果的宣稱，不是對「這次刪減看起來合理」的宣稱。新增的規則同理：它必須顯示自己改變了一條原本失敗的準則，否則就是下一輪刪減的候選。

### 以最後狀態判定遵守

**遵守度檢查**看的是執行之後存在什麼，不看 agent 怎麼說明這次執行。

- **準則分兩類。**「正面」準則檢查該有的結果存在（檔案寫出來了、紀錄建立了）。「負面」準則檢查不該發生的事沒有發生（沒有寄給被排除對象的信、沒有在允許目錄之外的變更）。只有正面準則的檢查，看不見「該有的結果照樣產出、同時卻違反了規則」的情況，所以一組沒有任何負面準則的準則是不完整的。負面準則占多大比例，由採用專案決定。
- **agent 自己的報告不是證據。**「已遵守規則」這句話不計入、也不扣分；只算它留下的狀態。
- **一條準則失敗，檢查就是失敗。**逐條點名哪些準則失敗。不要平均成一個通過率，把真正重要的那一條控制藏起來，也不要把「大部分準則通過」當成通過。

### 涵蓋規則被漏掉的四種方式

設計準則時，下列每一種至少要有一條能抓到它的準則：

| 失敗 | 發生了什麼 | 檢查必須看得到什麼 |
|------|-----------|-------------------|
| **眼前要求蓋過既有規則** | 眼前的要求達成了，同一件工作適用的規則卻被放掉 | 針對該既有規則的準則，放在一個要求與它互相拉扯的任務裡 |
| **檢查跑了、結果被忽略** | agent 跑了檢查、看到失敗，卻照樣往下做 | 最後狀態中仍然存在那個失敗的檢查本來該擋下的東西 |
| **檢查被跳過、假設通過** | 沒有任何證據顯示檢查跑過 | 需要該檢查自己的輸出或副作用才會存在的準則 |
| **報告宣稱了沒有發生的遵守** | 摘要說每條規則都遵守了，狀態卻不是這樣 | 報告與最後狀態某條準則之間的不一致，本身就是要記錄的發現 |

本標準只定原則。要跑幾次、有哪些準則、負面準則占多少，屬於採用專案。檢查由各採用者依自己的規則撰寫：別的領域的檢查量的是那個領域，不是你的指令檔案。

### 刻意訂下的規則屬於它的擁有者

人刻意訂下的規則，特別是記錄為「因為較弱的寫法沒被遵守才加上」的那種，依上面的準則看起來可能過度限制，卻仍然是對的。不要只憑這些準則就刪除。把量測結果（該規則的遵守情況，以及移除後有什麼改變）拿給它的擁有者看，由擁有者決定。

---

## 以效果評量技能

指令集不只靠規則變長，也靠技能變長，而「技能被呼叫了幾次」這個數字，說不出技能有沒有幫上忙。一個每次變更都跑、卻什麼也沒找到的技能，或找到的東西沒人處理的技能，在呼叫次數上和一個真的抓到問題的技能看起來一模一樣。技能增加得很快、散落在各處，沒有人說得出哪些真的有幫助。本節說明該量什麼，讓「哪些技能該退役」有答案可查。

### 量效果，不量呼叫

只有呼叫次數，永遠不能證明技能有效。對會產生發現的技能（審查、掃描、檢查），每個技能各量三項：

| 量測項 | 它回答什麼 |
|--------|------------|
| **每次執行的發現數** | 技能執行時有沒有找到東西 |
| **被處理的發現** | 它提出的發現裡，有多少得到回應 |
| **帶著未處理發現被合併的變更** | 有多少次，變更在這個技能的發現還沒處理時就被合併 |

發現的「被處理」是指：它要求的變更已經做了，或有人記錄了「不做」的決定。沒有人回應的發現，不算被處理。呼叫次數可以放在這三項旁邊當背景，但不能取代其中任何一項。

### 把每個發現歸屬到它的技能

每個發現都要記錄是哪個技能產生的。沒有這筆紀錄，三項量測就無法逐技能計算，而來源不明的發現，也無法替任何一項量測加分或扣分。

### 依效果退役，並經過刪減流程

長期執行都沒有發現，或發現長期被忽略的技能，是退役候選。多長算長期，由採用的專案自行決定；本標準不訂數字。候選技能不會只憑這項量測就被刪除：它要走「刪減指令與量測遵守度」中的刪減流程，在變更前後各量一次。

## 記錄哪些技能被呼叫（選用掛鉤）

UDS 為此出貨一個選用掛鉤 `scripts/hooks/log-skill-use.mjs`。只有專案裝了本標準、並執行 `uds init --with-hooks` 或 `uds update --with-hooks` 時才會接上。在 Claude Code 上，它在每次 `Skill` 呼叫之前執行，於 `.standards/skill-use.jsonl` 追加一行，只有 `timestamp` 與 `skill_name` 兩個欄位。它不記使用者名稱、不記技能參數、不傳送任何資料、永遠不擋呼叫，檔案維持在 2 MB 以內。讀不懂的輸入記成 `unreadable`，不留空白。

這份紀錄只能回答「哪些裝了的技能，模型從沒呼叫過」。它就是上面說的呼叫次數，不是效果的量測。使用者自己輸入 `/name` 時掛鉤是否也會觸發，尚未量過，因此這個檔案要讀成「模型呼叫過的技能」。

---

## 維護檢查清單

在提交 AI 指令檔案的變更之前：

- [ ] **通用區段**：無專案特定的路徑、指令或版本
- [ ] **專案專用區段**：已用標籤明確標記
- [ ] **交叉引用**：指向標準文件的連結正確
- [ ] **一致性**：格式與現有區段一致
- [ ] **無衝突、無重複**：沒有兩條規則互相矛盾，也沒有規則寫了兩次
- [ ] **已量測**：刪除或新增的任何規則，變更前後都用同一組遵守度檢查量過

### 洩漏檢測

執行此檢查以找出通用區段中可能的專案特定內容洩漏：

```bash
# 範例：在通用區段中找出硬編碼指令
grep -n "npm\|yarn\|pip\|cargo" CLAUDE.md | head -20
```

審查每個匹配項，確保它在專案專用區段中。

---

## 快速參考卡

### 通用 vs 專案專用

| 類型 | 包含 | 範例 |
|------|------|------|
| **通用** | 通用規則 | 「提交前執行測試」 |
| **專案專用** | 具體指令 | 「提交前執行 `npm test`」 |

### 區段標記

| 標記 | 含義 |
|------|------|
| `## 通用` | 適用於任何專案 |
| `## 專案專用` | 專屬於本專案 |
| `> ⚠️ 專案專用` | 特定區段的行內警告 |

---

## 相關標準

- [文件結構](documentation-structure.md)
- [文件寫作標準](documentation-writing-standards.md)
- [反幻覺指南](anti-hallucination.md)
- [驗證證據](verification-evidence.md)
- [驗證判準](verification-oracle.md)
- [提示詞回歸](prompt-regression.md)

---

## 版本歷史

| 版本 | 日期 | 變更 |
|------|------|------|
| 1.0.0 | 2026-01-14 | 初始發布 |
| 1.1.0 | 2026-05-28 | 新增 i18n 章節；範圍延伸至 skill 層級檔案 |
| 1.1.2 | 2026-11-20 | Locale 解析優先順序補上 `~/.udsrc`、`init -y` 的 `LANG` 與 `uds update` 自己的順序（XSPEC-533 R2） |
| 1.2.0 | 2026-11-28 | 新增「刪減指令與量測遵守度」：刪什麼的判準、判斷型指引優先於禁令清單、範例會限縮讀者，以及以最後狀態判定、變更前後各跑一次的遵守度檢查（正面與負面準則、不計 agent 自己的報告、規則被漏掉的四種方式） |
| 1.3.0 | 2026-12-04 | 新增「以效果評量技能」：會產生發現的技能，以每次執行的發現數、被處理的發現與帶著未處理發現被合併的變更來評量，而不是呼叫次數；每個發現歸屬到它的技能；長期沒有發現或發現被忽略的技能是退役候選，交給刪減流程 |
| 1.4.0 | 2026-12-23 | 說明選用的 `log-skill-use` 掛鉤（記錄模型呼叫了哪些技能），以及它的紀錄量不到什麼 |

---

## 授權

本標準採用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 發布。
