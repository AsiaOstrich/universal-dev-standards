---
source: ../../../docs/TELEMETRY-UPLOAD.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-12-17
source_hash: 9a55fc833bb1
status: current
---

# Hook 遥测上传（opt-in）

> **语言**: [English](../../../docs/TELEMETRY-UPLOAD.md) | [繁體中文](../../zh-TW/docs/TELEMETRY-UPLOAD.md) | 简体中文

UDS 的 hook 可以在每次运行后，把一条很小的记录发送到遥测服务器，用来统计某个标准的 hook 通过与失败的比例。**默认是关闭的。使用默认设置时，没有任何数据离开你的机器，hook 也不会多打印任何内容。**

规格：[SPEC-TELEMETRY-002](../../../docs/specs/SPEC-TELEMETRY-002-hook-upload.md)。

## 哪些 hook 会发送

目前只有一个出货的 hook 会发送：`scripts/hooks/check-logging-standard.mjs`（`logging` 标准，Claude Code 的 `PostToolUse` 事件）。其他 hook（`commit-message`、`security-standards`、`turn-completion-integrity`）即使开了上传也还不会发送任何内容。`ai-instruction-standards` 的技能使用 hook（`log-skill-use`）只写本机文件 `.standards/skill-use.jsonl`，完全没有上传。这个 hook 必须是用 `uds init --with-hooks` 或 `uds update --with-hooks` 安装的，且项目有 `logging` 标准，才会发送。

## 怎么开

在项目根目录的 `.uds/config.json` 添加三个键：

```json
{
  "telemetryUpload": true,
  "telemetryApiKey": "<你的 key>",
  "telemetryServer": "https://telemetry.example.com"
}
```

- `telemetryUpload` 必须是布尔值 `true`（字符串 `"true"` 不算）。
- `telemetryApiKey` 必须是非空字符串，放在 `X-API-Key` 请求头发送。UDS 不发放 key；请向运营你要发送的那台遥测服务器的人索取。[未查证：AsiaOstrich 托管服务器的 key 如何获取。]
- `telemetryServer` 可省略。省略时发送到 `https://asiaostrich-telemetry-server.asiaostrich-telemetry.workers.dev`。

`telemetryUpload: true` **和**非空的 `telemetryApiKey` 两个条件都要成立；缺一个就是关闭。

### 服务器地址

- 只给域名（`https://telemetry.example.com`，结尾有没有 `/` 都可以）时，会自动补上路径 `/api/v1/ingest/telemetry`。你也可以直接写完整网址；已经有路径的地址按原样使用。
- API key 放在请求头里，所以地址必须是 `https`。只有 `localhost`、`127.0.0.1`、`::1` 可以用纯 `http`（用来在本机试服务器）。其他地址会被拒绝，hook 会在 stderr 说明。

## 发送什么

每次 hook 运行发送一次 `POST`，JSON 内容正好是这六个字段：

| 字段 | 内容 | 示例 |
|---|---|---|
| `project` | 固定文本 `uds`（标示发送者，不是你的项目名称） | `"uds"` |
| `event_type` | hook 事件 | `"PostToolUse"` |
| `standard_id` | hook 所属的标准 | `"logging"` |
| `pass` | hook 没发现问题为 `true`，报告了问题为 `false` | `false` |
| `duration_ms` | hook 运行了多少毫秒 | `85` |
| `user_id` | `hostname:platform:arch` 的 SHA-256 前 16 个十六进制字符。同一台机器永远得到同一个值；主机名本身不会发送 | `"a1b2c3d4e5f6a7b8"` |

**不会发送：** 写入的代码、文件名或路径、项目名称或文件夹、你的用户名、命令或消息文本，以及 API key（它只在请求头里）。发送前，这条记录会再过一次和 `asiaostrich-telemetry-client` SDK 相同的脱敏规则（字段名称含 `password`、`token`、`file_path`、`email` 等字样的字段会被涂掉）；上面六个字段不受它影响，所以这是第二道防线，平常看不到它在动作。服务器端也会再脱敏一次。

## 它对 hook 的影响

- 上传绝不改变 hook 的退出码。
- 上传最多等 2 秒。服务器不响应，hook 最多多花这么久。
- 网络失败或连不到服务器时是静默的（离线是正常情况）。
- 服务器返回错误状态时，hook 在 stderr 打印一行，例如 `[uds] telemetry upload was rejected by the server (HTTP 401); check telemetryServer and telemetryApiKey in .uds/config.json`。不会排队，也不会重试。

## 怎么关

在 `.uds/config.json` 把 `"telemetryUpload"` 设为 `false`，或删掉这个键，或移除 `telemetryApiKey`。下一次 hook 运行就不会发送。

## 相关但不同的东西

`uds report` 读的是本机文件 `.standards/telemetry.jsonl`。`logging` hook 每次运行都会写一行进去（`timestamp`、`standard_id`、`hook_type`、`result`、`duration_ms`）。这个本机记录默认开启、没有开关、不会离开本机；只有上述上传是 opt-in，两者互相独立：开或关上传都不影响这个文件。文件超过 2 MB 时会截掉较旧的一半。写入失败时 hook 会在 stderr 打印一行，退出码不变。目前只有 `logging` hook 会记录，所以报告的 hook 表格只列这一个标准。报告的第二部分（技能调用次数）读的是另一个文件 `.standards/skill-use.jsonl`，由 `log-skill-use` hook 写入；见[强制执行 Hooks](CLI-INIT-OPTIONS.md#技能使用记录log-skill-use)。若不想让它出现在 `git status`，请把 `.standards/telemetry.jsonl` 加进 `.gitignore`。
