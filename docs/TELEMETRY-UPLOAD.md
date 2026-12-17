# Hook Telemetry Upload (opt-in)

> **Language**: English | [繁體中文](../locales/zh-TW/docs/TELEMETRY-UPLOAD.md) | [简体中文](../locales/zh-CN/docs/TELEMETRY-UPLOAD.md)

UDS hooks can send one small record per run to a telemetry server, so that the pass and fail rate of a standard's hook can be counted. **It is off by default. With the default settings nothing leaves your machine and the hook prints nothing extra.**

Spec: [SPEC-TELEMETRY-002](specs/SPEC-TELEMETRY-002-hook-upload.md).

## Which hooks send

Only one shipped hook sends today: `scripts/hooks/check-logging-standard.mjs` (the `logging` standard, Claude Code `PostToolUse` event). The other hooks (`commit-message`, `security-standards`, `turn-completion-integrity`) do not send anything yet, even when upload is on. The skill-use hook of `ai-instruction-standards` (`log-skill-use`) writes only a local file, `.standards/skill-use.jsonl`, and has no upload at all. The hook only sends when it was installed with `uds init --with-hooks` or `uds update --with-hooks` and the project has the `logging` standard.

## Turn it on

Add three keys to `.uds/config.json` in the project root:

```json
{
  "telemetryUpload": true,
  "telemetryApiKey": "<your key>",
  "telemetryServer": "https://telemetry.example.com"
}
```

- `telemetryUpload` must be the boolean `true` (the string `"true"` does not count).
- `telemetryApiKey` must be a non-empty string. It is sent in the `X-API-Key` header. UDS does not issue keys; get one from whoever runs the telemetry server you send to. [UNVERIFIED: how a key is obtained for the AsiaOstrich-hosted server.]
- `telemetryServer` is optional. Without it the records go to `https://asiaostrich-telemetry-server.asiaostrich-telemetry.workers.dev`.

Both `telemetryUpload: true` **and** a non-empty `telemetryApiKey` are needed; either one missing means off.

### The server address

- A bare domain (`https://telemetry.example.com`, with or without a trailing `/`) gets the path `/api/v1/ingest/telemetry` added. You can also write the full URL; an address that already has a path is used as written.
- The API key travels in a header, so the address must be `https`. Plain `http` is accepted only for `localhost`, `127.0.0.1` and `::1` (for trying a server locally). Any other address is refused and the hook says so on stderr.

## What is sent

One `POST` per hook run, JSON body with exactly these six fields:

| Field | Value | Example |
|---|---|---|
| `project` | The fixed text `uds` (it names the sender, not your project) | `"uds"` |
| `event_type` | The hook event | `"PostToolUse"` |
| `standard_id` | The standard the hook belongs to | `"logging"` |
| `pass` | `true` when the hook found nothing wrong, `false` when it reported a problem | `false` |
| `duration_ms` | How long the hook ran, in milliseconds | `85` |
| `user_id` | First 16 hex characters of SHA-256 of `hostname:platform:arch`. The same machine always gets the same value; the host name itself is not sent | `"a1b2c3d4e5f6a7b8"` |

**Not sent:** the code that was written, file names or paths, the project name or folder, your user name, the command or message text, and the API key (it is only in the header). Before sending, the record passes the same redaction rules as the `asiaostrich-telemetry-client` SDK (any field whose name contains `password`, `token`, `file_path`, `email` and similar is blanked); the six fields above are not affected by it, so this is a second guard rather than something you will see at work. The server redacts again on its side.

## What it does to the hook

- The hook's exit code is never changed by the upload.
- The upload waits at most 2 seconds. A server that does not answer costs the hook at most that.
- A network failure or an unreachable server is silent (being offline is normal).
- If the server answers with an error status, the hook prints one line to stderr, for example `[uds] telemetry upload was rejected by the server (HTTP 401); check telemetryServer and telemetryApiKey in .uds/config.json`. Nothing is queued or retried.

## Turn it off

Set `"telemetryUpload": false`, or delete the key, or remove `telemetryApiKey`, in `.uds/config.json`. The next hook run sends nothing.

## Related, and not the same thing

`uds report` reads a local file, `.standards/telemetry.jsonl`. The `logging` hook writes one line to it every time it runs (`timestamp`, `standard_id`, `hook_type`, `result`, `duration_ms`). This local record is on by default, has no switch, and never leaves the machine; only the upload described above is opt-in, and the two are independent: turning upload on or off does not change the file. The file is cut to its newer half above 2 MB. If it cannot be written, the hook prints one line to stderr and keeps its exit code. Only the `logging` hook records so far, so the hook table of the report lists that standard only. The report's second part, the count of skill calls, reads a different file, `.standards/skill-use.jsonl`, which the `log-skill-use` hook writes; see [Enforcement Hooks](CLI-INIT-OPTIONS.md#the-skill-use-record-log-skill-use). Add `.standards/telemetry.jsonl` to `.gitignore` if you do not want it in `git status`.
