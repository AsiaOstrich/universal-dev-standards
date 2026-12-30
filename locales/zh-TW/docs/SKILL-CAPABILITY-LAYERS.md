---
source: ../../../docs/SKILL-CAPABILITY-LAYERS.md
source_version: 1.2.1
translation_version: 1.2.1
last_synced: 2026-12-29
source_hash: c015966a1d13
status: current
---

# Skill 能力層

> **Language**: [English](../../../docs/SKILL-CAPABILITY-LAYERS.md) | 繁體中文 | [简体中文](../../zh-CN/docs/SKILL-CAPABILITY-LAYERS.md)
>
> **版本**: 1.2.1
> **最後更新**: 2026-12-17
> **適用於**: UDS 7.0 及之後（dev-platform XSPEC-500 的 R1、R2、R3、R4、R5、R7、R8；UDS issue #278）。`uds skill-rewrite`、`uds calibrate`、驗證戳與 `uds check --now` 隨 7.1.0 推出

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
- 覆蓋層檔案開頭可以有一段 YAML front matter。它給工具用，**不會**送給模型，組合時會被切掉。見[第 5 節](#5-為你的模型改寫-skill以及守門)。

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

標籤是一個檔案。`uds calibrate` 依量測結果寫出它（[第 6 節](#6-量測模型uds-calibrate)）；你也可以依自己的量測結果手寫。超過 90 天的標籤仍會採用，並多印一行提醒你重新量測。檔案在但不可用（缺欄位、不是日期、不認得的層）會被點名並不採用。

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

- UDS 安裝 skill 時**讀**這個檔案，**絕不取代或刪除它**。唯一會寫它的是 `uds skill-rewrite`（[第 5 節](#5-為你的模型改寫-skill以及守門)），只在你執行時才寫，而且除非加 `--replace`，不會蓋掉已存在的檔案。它刻意放在已安裝的 skill 資料夾之外：安裝器會刪掉已安裝 skill 資料夾裡所有 UDS 沒出貨的檔案，放在那裡的檔案撐不過 `uds update`。
- 它的文字**排在最後**，接在該層覆蓋層之後，UDS 的連結改寫不會動它。
- 編輯檔案後執行 `uds update --apply`：計畫會把該 skill 列為有變動並重新寫入。

## 5. 為你的模型改寫 skill，以及守門

`uds skill-rewrite` 把某個 skill 的改寫版採用為你自己的覆蓋層，或拒絕它。**它不呼叫任何模型**：它是「改寫版」與「為它作證的量測」之間的關卡。寫出改寫版、並在你的模型上量測，是你自己的工作（校準題組已在倉庫裡，但還沒有任何東西去問真的模型，見第 6 節）；指令需要的是量測結果。

```
uds skill-rewrite tdd-assistant --candidate my-rewrite.md --measurements my-scores.json
```

**候選檔**是 Markdown。每個 `## ` 標題開始一個你為自己的模型加的段落；第一個標題之前的文字會被拒絕，因為證據是逐段記錄的。

**量測檔**是 JSON 或 YAML：

```json
{
  "skill": "tdd-assistant",
  "tier": "fast",
  "model": "my-local-model-7b",
  "measured_at": "2026-12-02",
  "original": 0.61,
  "rewritten": 0.83,
  "sections": {
    "two-sentence-answers": { "before": 0.61, "after": 0.7 },
    "name-the-file-first":  { "before": 0.61, "after": 0.72 }
  }
}
```

`original` 是 UDS 出貨的 skill 的校準分數，`rewritten` 是加上整份候選後的分數，每一段的 `before` 與 `after` 是沒有它與有它時的分數。分數都介於 0 到 1。

**它怎麼判定。** 全有或全無，因為寫出去的必須正是被量過的：

| 它發現 | 結果 |
|---|---|
| 改寫版分數**低於**原版（85% 對 90%） | 拒絕，保留原版，列出兩個分數 |
| 改寫版分數**相同** | 拒絕：覆蓋層只為量到的進步而存在 |
| 某段在量測檔裡**沒有紀錄** | 拒絕，並點名該段：沒有證據的段落不採用 |
| 某段的 `after` 沒有高於 `before` | 拒絕，並點名該段 |
| 覆蓋層檔案已經存在 | 拒絕，除非加 `--replace`（會保留 `.bak` 副本） |

結束碼 0 表示採用，1 表示拒絕，2 表示指令無法判定（讀不到檔案或欄位有誤）。`--dry-run` 只判定、不寫入；`--min-gain <n>` 讓進步要大於 `n`（0 到小於 1）才算；`--user` 寫到 `~/.uds` 而不是專案。採用時檔案是 `.uds/skill-overlays/<skill 資料夾名稱>.md`，再由 `uds update --apply` 寫進已安裝的 skill。

**證據**放在寫出檔案的 front matter，每段一筆。front matter 給工具用，文字送給模型之前會被切掉：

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

安裝時不會檢查這些欄位：你手寫、沒有證據的覆蓋層，仍然和 7.0 一樣會安裝。只有 `uds skill-rewrite` 要求它們。

## 6. 量測模型：`uds calibrate`

校準題用與其他 skill 評測相同的機制執行（`npm run eval:ablation`，同一種題組格式、同一種結果列），所以只有一套機制，不是兩套：

```
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3   # 乾跑：只算呼叫次數，不啟動任何東西
npm run eval:ablation -- --calibration --tasks questions.json --models my-local-model-7b --repeats 3 --run --executor my-executor.mjs --max-runs 18 --results rows.jsonl
uds calibrate --results rows.jsonl --model my-local-model-7b
```

`--calibration` 讓每題在**不帶任何 skill** 的情況下執行（只跑 without-skill 這一臂），所以 6 題乘 3 次是 18 次呼叫（決策 839甲）。`uds calibrate` 用程式為結果列計分（各次執行自己的驗證指令通過的比例；不用模型評模型），並寫出 `.uds/model-calibration.yaml`，內含能力層、模型、日期、分數與所用門檻。**能力層只看分數**：低於 0.95 為 `fast`，0.99 以上為 `capable`，其間為 `standard`。模型的名稱或廠商不決定任何事。這兩個數字是**初始判斷、尚未校準**（背後只有 XSPEC-499 附錄 H 的量測）；可用 `--fast-below` 與 `--capable-at` 調整。若有任何一次執行無法判定（壞的是環境，不是模型），`uds calibrate` 會拒絕：用比預定少的執行次數做出的標籤，看起來和完整的一樣確定。之後用 `uds update --plan` 列出能力層的變更。

### 倉庫裡的題組

六道題在倉庫的 `cli/tests/fixtures/calibration/pydantic-26693b2a/questions.json`（測試資料：不在 npm 套件裡）。它們就是 XSPEC-499 附錄 D 的六道題（H1 到 H6），針對 pydantic 函式庫的 `26693b2a` 這個 commit，逐字照抄，用上面那種題組格式，所以 `eval:ablation --calibration --tasks <該檔>` 算出 18 次呼叫。XSPEC-499 原本由兩個模型評每份答案，這裡改由**程式**檢查：

- 每題有關鍵事實（函式名稱、檔案、行為），取自固定的那個 commit，另有幾條具體的錯誤說法（例如「多模型的 JSON Schema 函式會呼叫 `generate`」）；
- 一次執行只有在答案含有每一條關鍵事實、而且不含任何錯誤說法時才通過：全有或全無。名稱只有以完整識別字出現才算（`_generate_schema_inner` 不是 `generate_schema`），不分大小寫、不受 markdown 影響；
- `node cli/tests/fixtures/calibration/pydantic-26693b2a/verify-source.mjs --repo <位於 26693b2a 的 pydantic checkout>` 會重新讀每條事實所在的檔案與行數，讀錯的事實由程式找出來；
- `questions.json` 由 `build.mjs` 從 `facts.mjs` 與 `check-answer.mjs` 產生；不要手動編輯。

執行器要把那個 commit 的 pydantic 原始碼放進工作區，並把模型的最終答案寫到工作區的 `answer.txt`，驗證指令就是從那裡讀答案。`cli/scripts/lib/calibration-executor.mjs` 做了除了「問模型」以外的全部事情（`createAnswerFileExecutor({ ask })` 與 `pinnedRepoWorkspace`）；測試用替身代替模型。**這些題目沒有附會問模型的 `ask`**（第 8 節）。

真正校準之前有兩件事需要裁決。第一，計分是全有或全無，所以 18 次裡錯一次就是 17／18 = 94.4%，低於 0.95：用預設門檻，18 次執行只可能得到 `fast` 或 `capable`，不可能是 `standard`。第二，XSPEC-499 計的是找到的事實比例，所以 0.95 與 0.99 這兩個門檻並不是對照這種計分訂的。

## 7. 驗證戳

一個 skill 只有在模型帶它比不帶它做得更好時，才值得帶；而模型變強會讓 skill 變多餘。**驗證戳**記錄某個 skill 在某一層上的模型、日期，以及帶與不帶該 skill 的通過率，來源是 `eval:ablation` 的報告：

```
node cli/scripts/skill-verification-stamps.mjs record --report report.json --tier fast --date 2026-12-04 --file .uds/skill-verification-stamps.json
node cli/scripts/skill-verification-stamps.mjs check --file .uds/skill-verification-stamps.json
```

`uds check` 讀 `.uds/skill-verification-stamps.json`，逾 90 天的戳各印一行（91 天算過期，90 天不算）；沒有該檔的專案，文字與 `--json` 的輸出與以前完全相同。判定結果顯示「帶了也沒有比不帶好」的戳，會被腳本的 `check` 標為**可精簡**；要精簡或關閉該 skill 由人決定，可精簡不是把戳判為過期的理由。`uds check --now YYYY-MM-DD` 為測試與 CI 固定「今天」；不是真實日期的值會被拒絕，結束碼 1。

## 8. 這個版本的限制

- **沒做**：「何時該用」指引（R6，它屬於 EngramGraph 的工具說明）、會拿校準題去問模型的執行器（7.3 起 `--executor claude-code` 會用真的工作階段比較技能，但它不會放好 pydantic 原始碼，也不會寫 `answer.txt`；校準題從未在真的模型上跑過，所以沒有任何量到的分數）、雲端排程與接手它結果的一切（R8），以及 R3 的 VibeOps 部分。目前沒有任何 skill 有覆蓋層，也還沒有記錄任何驗證戳。`uds skill-rewrite` 不產生候選檔、也不量測：候選檔與分數都來自你。
- 透過 **Claude Code 外掛市集**安裝的 skill，`uds init` 與 `uds update` 不會組合它：只拿到本體。
- `UDS_SKILLS_SOURCE_DIR` 讓 UDS 改用另一棵 skill 目錄來安裝。它存在是為了讓測試與維護者能試覆蓋層，而不必把覆蓋層放進 `skills/`；其他情況請不要設。
