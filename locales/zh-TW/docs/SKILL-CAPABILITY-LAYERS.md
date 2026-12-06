---
source: ../../../docs/SKILL-CAPABILITY-LAYERS.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-12-06
source_hash: 70b067131c37
status: current
---

# Skill 能力層

> **Language**: [English](../../../docs/SKILL-CAPABILITY-LAYERS.md) | 繁體中文 | [简体中文](../../zh-CN/docs/SKILL-CAPABILITY-LAYERS.md)
>
> **版本**: 1.0.0
> **最後更新**: 2026-12-06
> **適用於**: UDS 7.0 及之後（dev-platform XSPEC-500 的 R1、R3，以及 R4 的儲存部分；UDS issue #278）

為「照字面執行的模型」寫的 skill（編號步驟、不留任何判斷空間），對上限高的模型是雜訊；反過來，寫成目標與約束的 skill，會讓照字面執行的模型自己亂猜。`core/model-selection.md` 對「派工」說過這件事。這一頁講的是 **skill** 怎麼承載它：一份共同本體，加上每個**能力層**各一份可有可無的覆蓋層，在 `uds init` 或 `uds update` 安裝時組合起來。

## 1. 格式

```
skills/<skill>/
├── SKILL.md            本體：目的、輸入輸出契約、下游閘門要什麼、每條約束的理由
└── tiers/              選用
    ├── fast.md         接在本體後面，給需要把步驟寫出來的模型
    ├── standard.md     接在本體後面，給預設層
    └── capable.md      接在本體後面，給給目標比給步驟做得更好的模型
```

- **鍵是能力層，不是型號。** 三層就是 `core/model-selection.md` 的三個 tier。新的小模型可能比去年的大模型強，本地模型更沒有廠商名稱，所以型號說不出該用哪一層。
- **不存在的覆蓋層就是空的覆蓋層。** UDS 目前出貨的每個 skill 都沒有 `tiers/` 資料夾；沒有覆蓋層的 skill 安裝結果與以前逐位元組相同：任何一層都不會多加內容。
- **只有量到失敗才加覆蓋層。** 某一層在某題失敗、加了一段後轉好，這一段才放進該層的覆蓋層。沒有這個量測，覆蓋層就留空。
- 覆蓋層是接在 `SKILL.md` 後面的純 Markdown，所以連結要照寫在 `SKILL.md` 裡的方式寫。語系安裝時，語系包有覆蓋層就用語系包的，沒有就用英文的，逐檔退回。
- 覆蓋層檔案開頭可以有一段 YAML front matter。它給工具用，**不會**送給模型，組合時會被切掉。見[第 5 節](#5-量測證據欄位)。

## 2. 安裝寫出什麼

安裝後的 `SKILL.md` 依序是：

1. 本體，
2. 專案所在能力層的覆蓋層（`<!-- uds:capability-layer fast -->` 加上內文），
3. 採用者自己的覆蓋層（`<!-- uds:local-overlay -->` 加上內文；見[第 4 節](#4-你自己的覆蓋層)）。

只有 `SKILL.md` 會被組合；skill 的其他檔案不變。註解會標明哪段文字來自哪裡。

## 3. 挑選能力層

`uds init` 與 `uds update` 依這個順序決定能力層，第一個有說話的就算數：

| 順序 | 來源 | 位置 |
|---|---|---|
| 1 | 你明確指定 | `--capability-tier fast\|standard\|capable` |
| 2 | 你宣告的設定 | `.uds/install.yaml` 的 `capability_tier:` |
| 3 | 校準標籤 | 專案的 `.uds/model-calibration.yaml`，其次是 `~/.uds/model-calibration.yaml` |
| 4 | 都沒說 | `uds init` 詢問（互動模式），或用 `standard` 並印一行說明（`-y`）；`uds update` 維持專案記錄的那一層，從沒記錄過的專案就是 `standard` |

**型號從不決定能力層。** UDS 只從你可能在用的工具設定中讀兩個鍵，那些檔案的其他內容一概不讀：

| 工具 | 檔案 | 鍵 |
|---|---|---|
| Claude Code | `~/.claude/settings.json` | `model` |
| Gemini CLI | `~/.gemini/settings.json` | `model.name` |

讀到的內容在 `uds init` 詢問時當作背景資訊顯示，並與校準標籤裡的模型識別比對（標籤是在別的模型上量的，而你的工具設的是另一個，就會標示出來）。它從不挑層：只有校準量得出一個模型能做什麼。專案層設定或環境變數可以蓋過那些檔案，所以顯示的是提示，不是事實。

### 校準標籤

```yaml
# .uds/model-calibration.yaml
tier: fast                  # fast | standard | capable
model: my-local-model-7b    # 能識別被量測模型的任何字串，自由文字
calibrated_at: 2026-12-06   # 量測日期
```

標籤是你（或之後版本的校準指令）放進去的檔案。超過 90 天的標籤仍會採用，並多印一行提醒你重新量測。檔案在但不可用（缺欄位、不是日期、不認得的層）會被點名並不採用。**校準題組與寫出這個檔案的指令不在這個版本**；目前請依自己的量測結果自行寫這個檔。

### 改變已安裝專案的能力層

```
uds update --plan --capability-tier capable      # 列出變更，不寫任何東西
uds update --apply --capability-tier capable     # 確認後改寫
```

計畫會列出變更，以及哪些 skill 的內容會改變：

```
Capability layer: fast → capable  (from --capability-tier)
  Will rewrite 2 skill(s): commit-standards, tdd-assistant
  Your own overlays in .uds/skill-overlays/ are kept and added last.
```

兩層之間沒有任何 skill 出貨不同的覆蓋層時，計畫會說「No skill text changes」，`--apply` 只把這個選擇記進 `.standards/manifest.json`（`skills.capabilityTier`）。來自 `install.yaml` 或校準標籤的變更不需要旗標：`uds update --plan` 會列出，`uds update --apply` 會套用。單純的 `uds update` 從不執行計畫，所以它只會告訴你有一項變更在等。

## 4. 你自己的覆蓋層

要把 skill 調成適合你的模型，把你的文字放在：

```
<project>/.uds/skill-overlays/<skill 資料夾名稱>.md        # 裝在專案裡的 skill
~/.uds/skill-overlays/<skill 資料夾名稱>.md                 # 裝在使用者層級的 skill
```

- UDS 安裝 skill 時**讀**這個檔案，**絕不寫入、取代或刪除它**。它刻意放在已安裝的 skill 資料夾之外：安裝器會刪掉已安裝 skill 資料夾裡所有 UDS 沒出貨的檔案，放在那裡的檔案撐不過 `uds update`。
- 它的文字**排在最後**，接在該層覆蓋層之後，UDS 的連結改寫不會動它。
- 編輯檔案後執行 `uds update --apply`：計畫會把該 skill 列為有變動並重新寫入。

## 5. 量測證據欄位

依量測結果寫出本地覆蓋層的指令，以及拒絕「分數比原版低的覆蓋層」的守門，是 XSPEC-500 之後的部分（R4、R5），不在這個版本。它們的證據放哪裡現在先定下來，讓今天寫的覆蓋層之後仍讀得進去。在階層覆蓋層或你自己覆蓋層的 front matter 裡：

```yaml
---
evidence:
  - section: two-sentence-answers   # 這一筆為覆蓋層的哪個部分作證
    tier: fast                      # 在哪一層量的
    model: my-local-model-7b        # 校準標籤上的模型識別
    before: 0.61                    # 沒有這一段時的校準分數（0..1），或 null
    after: 0.83                     # 有這一段時的校準分數（0..1），或 null
    measured_at: 2026-12-02         # 量測日期，或 null
---
```

`null` 表示「還沒量」。這個版本沒有任何東西讀取或強制這些欄位。

## 6. 這個版本的限制

- **沒做**：校準題組（R2）、依你的模型改寫 skill 的指令（R4）、拒絕較差改寫的守門（R5）、「何時該用」指引（R6）、與其他評測共用題組（R7）、定期驗證迴圈（R8），以及 R3 的 VibeOps 部分。目前沒有任何 skill 有覆蓋層。
- 透過 **Claude Code 外掛市集**安裝的 skill，`uds init` 與 `uds update` 不會組合它：只拿到本體。
- `UDS_SKILLS_SOURCE_DIR` 讓 UDS 改用另一棵 skill 目錄來安裝。它存在是為了讓測試與維護者能試覆蓋層，而不必把覆蓋層放進 `skills/`；其他情況請不要設。
