---
source: ../../../docs/TELEMETRY-UPLOAD.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-12-17
source_hash: 9a55fc833bb1
status: current
---

# Hook 遙測上傳（opt-in）

> **語言**: [English](../../../docs/TELEMETRY-UPLOAD.md) | 繁體中文 | [简体中文](../../zh-CN/docs/TELEMETRY-UPLOAD.md)

UDS 的 hook 可以在每次執行後，把一筆很小的紀錄送到遙測伺服器，用來統計某個標準的 hook 通過與失敗的比例。**預設是關閉的。用預設設定時，沒有任何資料離開你的機器，hook 也不會多印任何東西。**

規格：[SPEC-TELEMETRY-002](../../../docs/specs/SPEC-TELEMETRY-002-hook-upload.md)。

## 哪些 hook 會送

目前只有一個出貨的 hook 會送：`scripts/hooks/check-logging-standard.mjs`（`logging` 標準，Claude Code 的 `PostToolUse` 事件）。其他 hook（`commit-message`、`security-standards`、`turn-completion-integrity`）即使開了上傳也還不會送任何東西。`ai-instruction-standards` 的技能使用 hook（`log-skill-use`）只寫本機檔 `.standards/skill-use.jsonl`，完全沒有上傳。這個 hook 必須是用 `uds init --with-hooks` 或 `uds update --with-hooks` 裝的，且專案有 `logging` 標準，才會送。

## 怎麼開

在專案根目錄的 `.uds/config.json` 加三個鍵：

```json
{
  "telemetryUpload": true,
  "telemetryApiKey": "<你的 key>",
  "telemetryServer": "https://telemetry.example.com"
}
```

- `telemetryUpload` 必須是布林值 `true`（字串 `"true"` 不算）。
- `telemetryApiKey` 必須是非空字串，放在 `X-API-Key` 標頭送出。UDS 不發 key；請向營運你要送的那台遙測伺服器的人索取。[未查證：AsiaOstrich 代管伺服器的 key 如何取得。]
- `telemetryServer` 可省略。省略時送到 `https://asiaostrich-telemetry-server.asiaostrich-telemetry.workers.dev`。

`telemetryUpload: true` **和**非空的 `telemetryApiKey` 兩個條件都要成立；少一個就是關閉。

### 伺服器位址

- 只給網域（`https://telemetry.example.com`，結尾有沒有 `/` 都可以）時，會自動補上路徑 `/api/v1/ingest/telemetry`。你也可以直接寫完整網址；已經有路徑的位址照原樣使用。
- API key 放在標頭裡，所以位址必須是 `https`。只有 `localhost`、`127.0.0.1`、`::1` 可以用純 `http`（拿來在本機試伺服器）。其他位址會被拒絕，hook 會在 stderr 說明。

## 送什麼

每次 hook 執行送一次 `POST`，JSON 內容正好是這六個欄位：

| 欄位 | 內容 | 範例 |
|---|---|---|
| `project` | 固定文字 `uds`（標示送出者，不是你的專案名稱） | `"uds"` |
| `event_type` | hook 事件 | `"PostToolUse"` |
| `standard_id` | hook 所屬的標準 | `"logging"` |
| `pass` | hook 沒發現問題為 `true`，回報了問題為 `false` | `false` |
| `duration_ms` | hook 執行了幾毫秒 | `85` |
| `user_id` | `hostname:platform:arch` 的 SHA-256 前 16 個十六進位字元。同一台機器永遠得到同一個值；主機名稱本身不會送出 | `"a1b2c3d4e5f6a7b8"` |

**不會送：** 寫入的程式碼、檔名或路徑、專案名稱或資料夾、你的使用者名稱、指令或訊息文字，以及 API key（它只在標頭）。送出前，這筆紀錄會再過一次和 `asiaostrich-telemetry-client` SDK 相同的脫敏規則（欄位名稱含 `password`、`token`、`file_path`、`email` 等字樣的欄位會被塗掉）；上面六個欄位不受它影響，所以這是第二道防線，平常看不到它在動作。伺服器端也會再脫敏一次。

## 它對 hook 的影響

- 上傳絕不改變 hook 的結束碼。
- 上傳最多等 2 秒。伺服器不回應，hook 最多多花這麼久。
- 網路失敗或連不到伺服器時是靜默的（離線是正常情況）。
- 伺服器回了錯誤狀態時，hook 在 stderr 印一行，例如 `[uds] telemetry upload was rejected by the server (HTTP 401); check telemetryServer and telemetryApiKey in .uds/config.json`。不會排隊，也不會重試。

## 怎麼關

在 `.uds/config.json` 把 `"telemetryUpload"` 設成 `false`，或刪掉這個鍵，或移除 `telemetryApiKey`。下一次 hook 執行就不會送。

## 相關但不同的東西

`uds report` 讀的是本機檔 `.standards/telemetry.jsonl`。`logging` hook 每次執行都會寫一行進去（`timestamp`、`standard_id`、`hook_type`、`result`、`duration_ms`）。這個本機紀錄預設開啟、沒有開關、不會離開本機；只有上述上傳是 opt-in，兩者互相獨立：開或關上傳都不影響這個檔。檔案超過 2 MB 時會截掉較舊的一半。寫入失敗時 hook 會在 stderr 印一行，結束碼不變。目前只有 `logging` hook 會記錄，所以報告的 hook 表格只列這一個標準。報告的第二部分（技能呼叫次數）讀的是另一個檔 `.standards/skill-use.jsonl`，由 `log-skill-use` hook 寫入；見[強制執行 Hooks](CLI-INIT-OPTIONS.md#技能使用紀錄log-skill-use)。若不想讓它出現在 `git status`，請把 `.standards/telemetry.jsonl` 加進 `.gitignore`。
