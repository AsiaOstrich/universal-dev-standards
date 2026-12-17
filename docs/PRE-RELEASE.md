# Pre-release Versions | 預發布版本

> **Language**: English + 繁體中文（本文件採用雙語嵌入）

This document covers installing, testing and leaving pre-release versions of UDS.
It is rewritten for **each** beta — the section "Current beta" always describes the one on the `@beta` tag.

本文件說明 UDS 預發布版本的安裝、測試與退回方式。**每一個測試版都會改寫本文件**——「目前的測試版」一節永遠描述 `@beta` 標籤上的那一版。

---

## Current beta | 目前的測試版：`6.16.0-beta.1`

> **New in 6.16.0-beta.1** — **read this first if a project already has the skill `open-work`:** an optional skill is now really optional. `uds update` (also `--apply`, `--skills`, `--commands`) no longer installs `open-work` into a project that did not ask for it; a project that already holds it keeps it and it is updated like any other skill. New commands: `uds update --add-skill <name>` and `uds update --remove-skill <name>` add or remove one skill and the choice is kept (issue #298); `uds update --plan` ends with an "Optional skills" section. Also: the README "Verified" column shows a check mark only when a tool passed all five checks (install, the agent reads it, it is followed in a task, a violation is detected, still fine after an update), so Codex goes back to "not yet verified" and the README says 0 of 11 tools are behaviourally verified; 17 modules that no entry point could reach are removed (no command, option or output changes); four dependency updates (`commander`, `vite`, `eslint`, `globals`). What to try: run `uds update --plan` on a project that has `open-work`, then `uds update --remove-skill open-work` and `uds update --add-skill open-work`. Everything below from 6.15.0 still applies.
> **6.16.0-beta.1 新增** — **專案已經有技能 `open-work` 的人請先讀：** 選用技能現在真的是選用。`uds update`（連同 `--apply`、`--skills`、`--commands`）不再把 `open-work` 裝進沒有要它的專案；已經有它的專案會保留，並和其他技能一樣被更新。新增指令：`uds update --add-skill <name>` 與 `uds update --remove-skill <name>` 加裝或移除單個技能，而且選擇會被記住（issue #298）；`uds update --plan` 結尾多一節「Optional skills」。另有：README 的「驗證」欄現在只有工具通過全部五項檢查（安裝、代理讀到規範、實際任務中遵循、違反時偵測得到、更新後仍正常）才標勾，所以 Codex 改回「尚未驗證」，README 寫的是 11 個工具中 0 個經過行為驗證；刪除 17 個任何入口都走不到的模組（指令、選項與輸出都沒有改變）；四個相依套件更新（`commander`、`vite`、`eslint`、`globals`）。可以試的：在有 `open-work` 的專案執行 `uds update --plan`，再執行 `uds update --remove-skill open-work` 與 `uds update --add-skill open-work`。以下 6.15.0 的內容仍然適用。

> **Carried from 6.15.0-beta.2** — one fix found by an adopter testing beta.1 on Windows: when an integration file such as `AGENTS.md` has `<!-- UDS:STANDARDS:START -->` but lost its `<!-- UDS:STANDARDS:END -->` line, `uds update` no longer appends a second block (after which every run failed on the duplicate START). The plan says `UDS markers damaged, will not be written`, `--apply` leaves the file unchanged, exits 1 and names the unclosed line; an END before START is refused the same way (issue #297). Everything below from 6.15.0-beta.1 still applies.
> **沿用自 6.15.0-beta.2** — 採用者在 Windows 測 beta.1 時發現的一個修正：`AGENTS.md` 等整合檔有 `<!-- UDS:STANDARDS:START -->` 卻遺失 `<!-- UDS:STANDARDS:END -->` 那一行時，`uds update` 不再另加第二個區塊（加了之後每次執行都卡在 START 重複）。計畫顯示 `UDS markers damaged, will not be written`，`--apply` 讓檔案維持原樣、結束碼 1，並指出沒有收尾的那一行；END 在 START 之前也同樣拒絕（issue #297）。以下 6.15.0-beta.1 的內容仍然適用。

> **Carried from 6.15.0-beta.1** — **read this first: `uds check --ci` now exits 1 on two findings it used to only print** — an integration file (`CLAUDE.md`, `AGENTS.md`, ...) that points at a `.standards/...` or `core/...` path that is not on disk, and an installed slash command that its folder's `.manifest.json` lists but no hash covers — so an adopter's CI can turn red after upgrading (migration: `uds update --integrations-only` for references, `uds update --commands` for commands). Also: `uds update` and `uds update --apply` now replace unmodified old hook scripts, with a backup first (so the 6.14.1 dangerous-command fix reaches whoever types plain `uds update`); `uds init` prints a cause shared by many files once instead of per file, and `uds update` and `uds audit --effects` no longer lose the end of a long report in a pipe; `open-work-tracking` is no longer a standard and becomes the optional skill `open-work`; installed skills and slash commands now carry GitHub addresses instead of links that open nothing; `check-anti-fake-tests` and `check-stubs` say INCOMPLETE and exit 2 when they did not see the whole project; permission errors on `init`/`update` say "permission denied" instead of pointing at antivirus.
> **沿用自 6.15.0-beta.1** — **請先讀：`uds check --ci` 現在對兩種原本只印出來的發現以 1 結束**——整合檔（`CLAUDE.md`、`AGENTS.md` 等）指向不在磁碟上的 `.standards/...` 或 `core/...` 路徑，以及已安裝的斜線指令被其資料夾的 `.manifest.json` 列出、卻沒有任何雜湊涵蓋——所以採用者升級後 CI 可能變紅（遷移：引用問題執行 `uds update --integrations-only`，指令問題執行 `uds update --commands`）。另有：`uds update` 與 `uds update --apply` 現在會替換沒人改過的舊 hook 腳本，並先備份（所以 6.14.1 的危險指令修正會送到只打 `uds update` 的人手上）；`uds init` 把許多檔案共有的原因只印一次，不再每個檔案一次，`uds update` 與 `uds audit --effects` 的輸出進入管線時不再丟失長報告的結尾；`open-work-tracking` 不再是標準，改成選用技能 `open-work`；已安裝的技能與斜線指令現在帶 GitHub 網址，不再帶打不開的連結；`check-anti-fake-tests` 與 `check-stubs` 在沒看完整個專案時說 INCOMPLETE 並以 2 結束；`init`／`update` 的權限錯誤說「permission denied」，不再指向防毒軟體。

**Behavior changes in 6.15.0-beta.1 — read this first.**
- `uds check --ci` exits **1** for an integration file that references a path not on disk and for an installed command that its folder manifest lists, whose file is on disk, but that `commandHashes` does not cover. It used to print both and exit 0. Clear them with `uds update --integrations-only` (paths outside the UDS block must be corrected by hand) and `uds update --commands`.
- `uds update --apply`, `--force` and plain `uds update` now write inside `scripts/hooks/`: an unmodified old hook script is replaced (copied to `.uds-backups/` first, `uds update --rollback` restores it); an edited one is kept and named. There is no flag to opt out.
- `check-anti-fake-tests` and `check-stubs` exit **2** with `INCOMPLETE` when the scan stopped at the file limit, could not open a directory or could not read a file and found nothing in the rest; a CI that runs them on a very large tree or a locked directory will start failing.
- A failed `uds init` prints a cause shared by many files once, followed by `-> N files affected, the first 3: <names>`; the `<file>: <cause>` lines of a merged group are gone.
- `uds check` prints `⚠ AGENTS.md standards synced (N)` instead of `✓` when the manifest holds an entry no installed standard matches; `manifest.skillHashes` shrinks after `uds update --skills`.
- `uds update --apply` lists `.standards/open-work-tracking.ai.yaml` under Delete (backup first; `uds update --rollback` restores it) and installs the skill `open-work`.
- Every installed skill and slash-command file that had a link out of the install differs from your copy once: `uds update --skills` and `uds update --commands` rewrite them.

**6.15.0-beta.1 的行為改變，請先讀。**
- 整合檔引用不在磁碟上的路徑，以及已安裝指令被其資料夾 manifest 列出、檔案在磁碟上、卻沒有 `commandHashes` 涵蓋時，`uds check --ci` 以 **1** 結束；以前兩者都只印出來並以 0 結束。清除方式：`uds update --integrations-only`（UDS 區塊之外的路徑必須手動修正）與 `uds update --commands`。
- `uds update --apply`、`--force` 與單獨的 `uds update` 現在會寫入 `scripts/hooks/` 之內：沒改過的舊 hook 腳本會被替換（先複製到 `.uds-backups/`，`uds update --rollback` 可以還原）；改過的會保留並點名。沒有選擇退出的旗標。
- 掃描停在檔案數上限、打不開目錄，或讀不了檔案、且在其餘部分沒找到任何東西時，`check-anti-fake-tests` 與 `check-stubs` 以 **2** 結束並印出 `INCOMPLETE`；在非常大的目錄樹或被鎖住的目錄上執行它們的 CI 會開始失敗。
- 失敗的 `uds init` 把許多檔案共有的原因只印一次，接著一行 `-> N files affected, the first 3: <names>`；合併組的 `<file>: <cause>` 行不見了。
- manifest 裡有沒有任何已安裝標準對得上的條目時，`uds check` 印 `⚠ AGENTS.md standards synced (N)` 而不是 `✓`；`uds update --skills` 之後 `manifest.skillHashes` 會變小。
- `uds update --apply` 把 `.standards/open-work-tracking.ai.yaml` 列在「刪除」之下（先備份；`uds update --rollback` 可以還原），並安裝技能 `open-work`。
- 每個帶有指向安裝目錄之外連結的已安裝技能與斜線指令檔，都會和你現有的副本不同一次：`uds update --skills` 與 `uds update --commands` 會改寫它們。

> **Carried from 6.14.1** — the stable release that includes the security fix of 6.14.1-beta.1 and beta.2: the dangerous-command hook (`scripts/hooks/check-dangerous-cmd.mjs`) now exits 2 and blocks, and `uds update --with-hooks` replaces an unmodified old copy of a hook script. From this beta, plain `uds update` and `uds update --apply` do the same.
> **沿用自 6.14.1** — 包含 6.14.1-beta.1 與 beta.2 安全修正的正式版：危險指令 hook（`scripts/hooks/check-dangerous-cmd.mjs`）現在以 exit 2 結束、真的會攔截，`uds update --with-hooks` 會替換沒人改過的舊 hook 腳本副本。從這個測試版起，單獨的 `uds update` 與 `uds update --apply` 也會這樣做。

> **New in 6.14.0-beta.9** — three small fixes found in the beta.8 macOS manual acceptance: `uds spec delete` says a spec is not there before asking whether to delete it (and exits 1); the spec `uds spec split` writes keeps the blank line before `**Confirmed**`; the error-exit gate hints of `uds check` and `uds update` follow the UI language instead of always printing Chinese. Everything below from beta.8 still applies.
> **6.14.0-beta.9 新增** — beta.8 macOS 人工驗收發現的三個小修正：`uds spec delete` 先說規格不存在再問要不要刪（並以 1 結束）；`uds spec split` 寫出的規格在 `**Confirmed**` 前保留空行；`uds check` 與 `uds update` 的 error-exit 閘門提示改隨介面語言，不再一律印中文。以下 beta.8 的內容仍然適用。

> **Carried from 6.14.0-beta.8** — every `uds` command, subcommand and option now has an acceptance step that runs it from the installed package and reads back what it did (240 steps, up from 68). Writing them found eight features that were not wired up in beta.7, all fixed here: `uds list` showed 81 of the 163 standards it counted; `uds mcp serve` answered "file not found" for the shipped standards; `uds release deploy` refused the config UDS itself generates; `uds agent list/info` showed empty descriptions; `uds hitl check` crashed and ended with 0 when no one could answer; `uds quickstart` and `uds spec create/delete/split` ended on a stack trace with 0 when there was no terminal; `uds uninstall` deleted skills and `.standards/` notes you wrote yourself; and `uds release promote` printed "✓" for a record and a tag it never made. After every release, the acceptance steps now run by themselves on Windows (PowerShell, cmd, Git Bash), macOS and Linux, and a stable version cannot be bumped until the latest preview passed on all three.
> **沿用自 6.14.0-beta.8** — 每一個 `uds` 指令、子指令與選項現在都有驗收步驟，從已安裝的套件執行並讀回效果（240 步，原本 68 步）。補步驟時抓到 beta.7 裡八個沒接上的功能，本版全部修好：`uds list` 標示 163 個標準卻只列 81 個；`uds mcp serve` 讀隨附標準一律回「找不到檔案」；`uds release deploy` 拒絕 UDS 自己產生的設定；`uds agent list／info` 說明全空白；`uds hitl check` 無人可答時當掉並以 0 結束；`uds quickstart` 與 `uds spec create／delete／split` 沒有終端機時印出堆疊並以 0 結束；`uds uninstall` 會刪掉你自己寫的技能與 `.standards/` 筆記；`uds release promote` 為從未建立的紀錄與標籤印出「✓」。每次發版後，驗收步驟會自動在 Windows（PowerShell、cmd、Git Bash）、macOS、Linux 執行；最近的預覽版三平台都通過之前，無法升成正式版。

**Behavior changes — read this first.**
- `uds hitl check` with no terminal to answer on now **refuses** (exit **1**) instead of crashing with 0; a missing `--op` exits **2**. A script that treated 0 as "approved" was being told yes when no one had answered.
- `uds release verify` exits **1** when verification fails and **2** when it could not verify (no manifest, unreadable JSON, missing `--artifact`, or a mode without verify). It used to exit 0 either way.
- `uds release promote` no longer prints "✓" for a promotion record or a Git tag: it never made them. It now says so and lists the commands for you to run.
- `uds mcp serve --root` no longer exists (it was accepted and never read); passing it now gives `error: unknown option '--root'`.
- With no terminal, `uds spec delete` and `uds spec split` change nothing and exit **2**; `uds spec create` keeps a draft and exits **0**.
- `uds uninstall` removes only files UDS wrote and that you have not changed; a project installed by an older UDS keeps what UDS cannot prove it wrote, and the output names it.
- `uds list` lists all 163 standards in their categories, and `--category core` (and the other four new categories) is accepted.

**行為改變，請先讀。**
- `uds hitl check` 沒有終端機可回答時改為**拒絕**（結束碼 **1**），不再當掉並以 0 結束；缺 `--op` 以 **2** 結束。把 0 當成「已核准」的腳本，以前在沒有人回答時得到的是「核准」。
- `uds release verify` 驗證失敗以 **1** 結束，無法驗證（沒有 manifest、JSON 壞掉、`--artifact` 不存在、模式沒有 verify）以 **2** 結束；以前一律 0。
- `uds release promote` 不再為晉升紀錄與 Git tag 印「✓」——它從來沒有建立它們；現在明說，並列出要你執行的指令。
- `uds mcp serve --root` 已移除，現在不存在（收下後從未讀取）；傳它會得到 `error: unknown option '--root'`。
- 沒有終端機時，`uds spec delete` 與 `uds spec split` 不改任何東西並以 **2** 結束；`uds spec create` 留作草稿並以 **0** 結束。
- `uds uninstall` 只移除 UDS 寫的、且你沒改過的檔；舊版 UDS 安裝的專案會保留 UDS 無法證明是它寫的檔，並在輸出點名。
- `uds list` 依分類列出全部 163 個標準，`--category core`（及另外四個新分類）可用。

Everything in 6.14.0-beta.7 is still here (`uds init` installs skills into the project; `uds update --add-standard`; the duplicate- and shadowed-skill warnings; `open-work-tracking` 1.2.0–1.4.0; the Windows file-lock retry).
6.14.0-beta.7 的內容都還在（`uds init` 把技能裝進專案；`uds update --add-standard`；技能重複與被蓋過的警告；`open-work-tracking` 1.2.0–1.4.0；Windows 檔案鎖重試）。

### What to test | 請幫忙測什麼（Windows 優先）

<!-- BETA-ACCEPTANCE-TEST:START — generated by scripts/beta-acceptance/generate-pre-release.mjs; edit its inputs, not this block -->
Run this once on each machine you test on — Windows (PowerShell, cmd or Git Bash), macOS, Linux. It needs Node 22.13+ and a network. From a clone of the repository:
在你測試的每一台機器上執行一次——Windows（PowerShell、cmd 或 Git Bash）、macOS、Linux。需要 Node 22.13 以上與網路。在 repository 的複本裡執行：

```bash
node scripts/beta-acceptance/run.mjs --version 7.0.0
```

It installs the published 7.0.0 into a throwaway folder (not the repository source), runs the steps below that apply to your machine, and writes a report. **Paste the `.md` report file back to us** (the `.json` next to it is the same report for comparing). An item that needs your eyes is asked in the terminal; with no answer it is recorded as "unconfirmed" and is not counted as passed.
它把已發布的 7.0.0 裝進拋棄式資料夾（不是 repository 原始碼），執行下列適用於你這台機器的步驟，並寫出報告。**請把 `.md` 報告檔貼回來**（旁邊的 `.json` 是同一份報告，供比對）。需要用眼睛確認的項目會在終端機詢問；沒有回答就記為「未確認」，不計入通過。

This list is generated from `scripts/beta-acceptance/steps.json`: 470 steps (462 checked by the program, 8 for a person's eyes). Steps marked **new** test changes that are on `main` but not in the published beta yet; against an older beta they are expected to fail.
本清單由 `scripts/beta-acceptance/steps.json` 產生：共 470 步（462 步由程式判定、8 步靠人眼）。標 **新** 的步驟測的是已在 `main`、但尚未進入已發布測試版的變更；對舊測試版執行時預期會失敗。

1. `smoke-version` — The installed uds command starts and prints its version.
   已安裝的 uds 指令能啟動並印出版本。
   `uds --version` → exit 0; output has "/^\d+\.\d+\.\d+/"
2. `smoke-shim` — The `uds` command that npm put on the path (uds.cmd on Windows) starts.
   npm 放進 PATH 的 `uds` 指令（Windows 上是 uds.cmd）能啟動。
   `uds --version` → exit 0; output has "/^\d+\.\d+\.\d+/"
3. `available-init` — uds init sets up a project (the project the next steps use): the open-work-tracking standard is not installed, and neither is the optional open-work skill.
   uds init 建立專案（後續步驟使用）：沒裝 open-work-tracking 標準，選用的 open-work 技能也沒裝。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
4. `init-screen-project-installs-release-gate` — uds init in a project with a screen (react as a runtime dependency) installs release-readiness-gate and says which evidence it used.
   uds init 在有畫面的專案（react 為執行期相依）安裝 release-readiness-gate，並說出用了哪個證據。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully", "installing release-readiness-gate" (+1)
5. `init-library-project-skips-release-gate` — uds init in a pure library (react only as a dev and peer dependency) does not install release-readiness-gate, and prints the command that adds it.
   uds init 在純函式庫（react 只是開發與 peer 相依）不安裝 release-readiness-gate，並印出加入它的指令。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully", "release-readiness-gate is not installed" (+1)
6. `std-memory-boundary` — The installed developer-memory and project-context-memory standards carry the boundary section.
   安裝後的 developer-memory 與 project-context-memory 標準含邊界段。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.standards/developer-memory.ai.yaml`, `.standards/project-context-memory.ai.yaml`
7. `error-exit-hint-init` — uds init --yes in a project with source code (prepares the error-exit hint steps).
   在有原始碼的專案執行 uds init --yes（為 error-exit 提示步驟做準備）。
   `uds init --yes --skills-location none` → exit 0
8. `error-exit-hint-in-english` — uds check in an English project says the missing error-exit gate in English, not Chinese.
   英文介面的專案，uds check 用英文（而非中文）說明缺少 error-exit 閘門。
   `uds check --offline` → exit 0; output has "[error-exit] No single-exit check for error messages (scripts/check-error-exit.mjs).", "`uds update` shows its content and asks before writing it."
9. `available-check-line` — uds check prints one line when UDS ships a standard the project does not have.
   UDS 出貨而專案沒有某標準時，uds check 印一行說明。
   `uds check --offline` → exit 0; output has "1 upstream standard(s) not installed — run `uds update --plan` to see them"
10. `available-audit-friction` — uds audit --friction lists the missing standard as one low-severity finding.
   uds audit --friction 把沒裝的標準列為一筆低嚴重度發現。
   `uds audit --friction --offline` → exit 0; output has "[LOW] 1 available standard(s) not installed", "self-review-protocol"
11. `available-audit-report-held-back` — uds audit --report does not send the missing-standard finding to the maintainers.
   uds audit --report 不會把「沒裝的標準」當成回饋送給維護者。
   `uds audit --report --yes --dry-run --offline` → exit 0; output has "Nothing to send: the "available standards" finding above is for you to act on"
12. `available-plan` — uds update --plan ends with the standards available upstream and not installed.
   uds update --plan 結尾列出上游有而專案沒裝的標準。
   `uds update --plan --offline` → exit 0; output has "Available upstream, not installed (1)", "self-review-protocol" (+1)
13. `available-unknown-id` — uds update --add-standard with an unknown id exits 1 and offers the nearest ids.
   uds update --add-standard 給不存在的 id 時以 1 結束並列出最接近的 id。
   `uds update --plan --offline --add-standard no-such-standard-xyz` → exit 1; output has "Unknown standard id "no-such-standard-xyz"", "Closest ids:"
14. `available-add-standard` — uds update --apply --add-standard installs the standard and records it in the manifest.
   uds update --apply --add-standard 安裝該標準並記入 manifest。
   `uds update --apply --yes --offline --add-standard self-review-protocol` → exit 0; output has "Reconciliation complete"
15. `available-clean-after-add` — uds check --ci then reports nothing left to install, and the standard survives the next apply.
   安裝後 uds check --ci 回報沒有未裝的標準。
   `uds check --ci --offline` → exit 0; output has "Project is compliant with standards", "Upstream standards not installed: none"
16. `available-rollback` — One uds update --rollback takes the added standard out again.
   一次 uds update --rollback 就把剛加的標準移除。
   `uds update --rollback --yes` → exit 0; output has "Rollback successful"
17. `psg-add-standard` — pipeline-security-gates 1.1.0 installs with the scanner behaviours PSG-1 to PSG-3.
   pipeline-security-gates 1.1.0 可安裝，並含掃描器行為 PSG-1～PSG-3。
   `uds update --apply --yes --offline --add-standard pipeline-security-gates` → exit 0; output has "Reconciliation complete"
18. `flow-audit-add-standard` — flow-audit 1.0.0 installs with --add-standard and carries the seven questions in two layers.
   flow-audit 1.0.0 可用 --add-standard 安裝，並含兩層七問。
   `uds update --apply --yes --offline --add-standard flow-audit` → exit 0; output has "Reconciliation complete"
19. `legacy-update-init` — uds init sets up a project (the project the next step uses).
   uds init 建立專案（下一步使用）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
20. `legacy-update-messages` — uds update on a project from an older UDS says "upstream has them, this project does not" (no "level"), and tells how to update skills.
   舊版 UDS 建立的專案執行 uds update：訊息不再提「等級」，並說明如何更新技能。
   `uds update --yes --offline` → exit 0; output has "1 new standard(s) available (upstream has them, this project does not):", "Skills update available:" (+1)
21. `skills-two-ways` — uds skills ends with the two ways to install UDS skills side by side and calls neither deprecated.
   uds skills 結尾並列兩種安裝技能的方式，且不再說任何一種「已棄用」。
   `uds skills` → exit 0; output has "Two ways to install UDS skills", "Into the project (the main path)" (+1)
22. `personal-skill-init` — uds init --skills-location project ends by naming a personal skill that covers a UDS skill.
   uds init --skills-location project 結尾點名「蓋掉 UDS 技能」的個人技能。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "share a name with a personal skill", "/plan: your ~/.claude/skills/plan/ replaces the UDS skill .claude/skills/plan/"
23. `personal-skill-check` — uds check names the same collision, says how to fix it, and still reports the project as compliant.
   uds check 點名同樣的撞名、說明怎麼修，且專案判定不變。
   `uds check --offline` → exit 0; output has "share a name with a personal skill", "/plan: your ~/.claude/skills/plan/ replaces the UDS skill .claude/skills/plan/" (+2)
24. `personal-skill-update` — uds update --apply --skills ends with the same warning.
   uds update --apply --skills 結尾印同樣的警告。
   `uds update --apply --yes --offline --skills` → exit 0; output has "share a name with a personal skill", "/plan: your ~/.claude/skills/plan/"
25. `double-install-init` — uds init sets up a project with the UDS skills in it.
   uds init 建立含 UDS 技能的專案。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
26. `double-install-check` — uds check warns that the UDS skills are installed twice (project and plugin) without changing the verdict.
   uds check 警告 UDS 技能裝了兩次（專案與外掛），且不改變判定。
   `uds check --offline` → exit 0; output has "UDS skills are installed twice", "the plugin universal-dev-standards@asia-ostrich" (+2)
27. `docs-install-skills` — The shipped Traditional Chinese getting-started guide has the "how to install skills" section.
   套件附的繁體中文入門指南含「技能怎麼裝」一節。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/locales/zh-TW/docs/user/GETTING-STARTED.md`
28. `docs-personal-skill` — The shipped guide and the skill naming rules explain which skill runs when two share a name.
   套件附的指南與技能命名規則說明同名時誰會執行。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/locales/zh-TW/docs/user/GETTING-STARTED.md`, `{shipped}/skills/SKILL_NAMING.md`
29. `owt-self-test` — uds open-work self-test passes (its own red and green samples).
   uds open-work self-test 通過（內建的紅綠樣本）。
   `uds open-work self-test` → exit 0; output has "self-test: OK"
30. `owt-triage` — uds open-work triage puts each open item in exactly one of workable, decide and blocked, and a due date does not block.
   uds open-work triage 把每個未完成項目只歸入可推進、要決定、卡在別人其中一類，期限不擋工。
   `uds open-work triage w.md --now 2026-01-12` → exit 0; output has "TRIAGE workable=1 decide=1 blocked=2 | visible open items: 4", "w.md table row (line 3, row "a due ahead") | due 2026-02-01"
31. `owt-triage-own-identifier` — uds open-work triage reads your own identifier pattern, so an item that waits for an open INC item is blocked and not read as free text.
   uds open-work triage 讀你自己的識別碼樣式：等一個未完成 INC 項目的項目算卡在別人，不被當成自由文字。
   `uds open-work triage w.md --now 2026-01-12 --root . --id-pattern INC\d{7}` → exit 0; output has "TRIAGE workable=0 decide=0 blocked=2 | visible open items: 2", "waits for INC0000001, which is not done"
32. `owt-waiting-states` — uds open-work waiting tells "not yet asked" from "asked, awaiting a reply" and shows the age.
   uds open-work waiting 分得出「尚未詢問」與「已問、等回覆」並顯示年齡。
   `uds open-work waiting w.md --now 2026-01-12` → exit 0; output has "not-yet-asked=1 asked-awaiting=1", "asked-awaiting w.md table row (line 3, row "quote"): quote (asked 2d ago)"
33. `owt-waiting-violation` — uds open-work waiting exits 1 for a not-yet-asked item that names no draft.
   uds open-work waiting 對「沒點名草稿的尚未詢問項目」以 1 結束。
   `uds open-work waiting bad.md --now 2026-01-12` → exit 1; output has "VIOLATION OWT-021: bad.md table row (line 3, row "mail") is not-yet-asked but names no draft or action"
34. `owt-observations` — uds open-work observations counts unknown apart, shows every age and marks an old observation stale.
   uds open-work observations 把 unknown 另計、顯示每筆年齡、標出過舊的觀察。
   `uds open-work observations facts.md --now 2026-10-07` → exit 0; output has "yes=2 no=1 unknown=1 invalid=0 | stale=1 | confirmed=1", "UNKNOWN (counted apart, never complete)" (+1)
35. `owt-cross-project-root` — uds open-work waiting --root NAME=DIR reads a wait on another project: released, or not yet released.
   uds open-work waiting --root NAME=DIR 判讀「等另一個專案的物件」：已解除或尚未解除。
   `uds open-work waiting w.md --now 2026-10-07 --root other={workPosix}/other` → exit 0; output has "released=1 not-yet-released=1 not-visible-from-here=0 needs-a-person=0", "RELEASED other:docs/a.md" (+1)
36. `owt-cross-project-config` — open_work.projects in uds.project.yaml says where the other project lives, without --root.
   uds.project.yaml 的 open_work.projects 不必打 --root 也能指出另一個專案在哪。
   `uds open-work waiting w.md --now 2026-10-07` → exit 0; output has "released=1 not-yet-released=1 not-visible-from-here=0 needs-a-person=0"
37. `owt-next-action-words` — uds open-work next-action reads the column headed 下一個動作.
   uds open-work next-action 讀得懂標題為「下一個動作」的欄。
   `uds open-work next-action n.md` → exit 0; output has "walked 1 next-action field(s)"
38. `owt-next-action-declared-word` — uds open-work next-action --next-action-word adds a word of your own.
   uds open-work next-action --next-action-word 可加入自己的欄位用詞。
   `uds open-work next-action n.md --next-action-word 待辦` → exit 0; output has "walked 1 next-action field(s)"
39. `owt-next-action-exit-2-explains` — uds open-work next-action exits 2 and says why when no field was found.
   找不到下一步欄位時 uds open-work next-action 以 2 結束並說明原因。
   `uds open-work next-action n.md` → exit 2; output has "CANNOT DECIDE: no next-action field found in any carrier", "WHY: no carrier had a next-action field" (+1)
40. `owt-next-action-glab` — uds open-work next-action reads `glab mr merge 486` as a command.
   uds open-work next-action 把 `glab mr merge 486` 當成指令。
   `uds open-work next-action n.md` → exit 0; output has "walked 1 next-action field(s)", "not-resolvable=1"
41. `owt-waiting-on-reply` — uds open-work next-action accepts a complete asked-awaiting row as waiting-on-reply and exits 0.
   uds open-work next-action 把「已問、等回覆」且齊全的列算成 waiting-on-reply，並以 0 結束。
   `uds open-work next-action w.md --now 2026-01-12` → exit 0; output has "waiting-on-reply=1", "WAITING-ON-REPLY 1 row(s) are asked-awaiting"
42. `owt-blank-field-waiting` — uds open-work waiting does not read a blank release as filled by the Next action line under it.
   空白的「解除條件」不會被下一行的 Next action 補成有值（waiting）。
   `uds open-work waiting bad.md --now 2026-01-12` → exit 1; output has "VIOLATION OWT-022: bad.md list item (line 1, "vendor quote") is asked-awaiting but does not state what event releases it"
43. `owt-blank-field-next-action` — The same list item is still a violation for uds open-work next-action (exit 1).
   同一個清單項目對 uds open-work next-action 仍是違規（以 1 結束）。
   `uds open-work next-action bad.md --now 2026-01-12` → exit 1; output has "VIOLATION OWT-019"
44. `beta6-init` — uds init sets up a project (the project the next steps use).
   uds init 建立專案（後續步驟使用）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
45. `beta6-simulate-no-verdict` — uds simulate -s anti-hallucination: no simulator, exit 2, and not called "Simulation Failed".
   uds simulate -s anti-hallucination：沒有模擬器，以 2 結束，且不再印「Simulation Failed」。
   `uds simulate -s anti-hallucination -i test` → exit 2; output has "Cannot simulate: no verdict was reached"
46. `beta6-simulate-pass` — uds simulate -s commit-message on a compliant message exits 0.
   uds simulate -s commit-message 對合規訊息以 0 結束。
   `uds simulate -s commit-message -i "feat(api): add dept endpoint"` → exit 0; output has "Simulation Passed"
47. `beta6-simulate-fail` — uds simulate -s commit-message on a non-compliant message exits 1 and says what is wrong.
   uds simulate -s commit-message 對不合規訊息以 1 結束並說明哪裡不對。
   `uds simulate -s commit-message -i "add new dept api"` → exit 1; output has "does not comply", "<type>(<scope>): <subject>"
48. `beta6-skills-all` — uds skills lists every installed skill, and says the optional skill that is not installed is optional rather than missing.
   uds skills 列出全部已安裝技能，並說明未安裝的選用技能是「選用」而不是「缺少」。
   `uds skills` → exit 0; output has "Optional, installed only when you ask: open-work", "/Total unique skills: (\d+) / (\d+)\b/"
49. `beta6-update-drops-ghost-names-when-current` — uds update --apply drops the names UDS cannot vouch for even when the project is current and the plan is empty (XSPEC-456 R4 kept through XSPEC-482 R6).
   專案已是最新、計畫為空時，uds update --apply 仍會移除 UDS 無法擔保的名稱（XSPEC-456 R4，經 XSPEC-482 R6 後仍維持）。
   `uds update --apply --yes --offline` → exit 0; output has "Everything is up to date", "Dropped 3 skill/command name(s)"
50. `beta6-update-drops-ghost-names` — uds update --apply removes skill and command names UDS cannot vouch for from the manifest, and keeps its backup in the one .uds-backups folder (a standard file is removed first so the plan has an action and a backup is made: a project uds init just made is current, XSPEC-482 R6).
   uds update --apply 會從 manifest 移除 UDS 無法擔保的技能與命令名稱，且備份放在單一 .uds-backups 資料夾（先移除一個標準檔，計畫才有動作、才會做備份：uds init 剛建好的專案已是最新，XSPEC-482 R6）。
   `uds update --apply --yes --offline` → exit 0; output has "Backup: .uds-backups/"
51. `beta6-run-trailing-comment` — uds run test shows and runs the command without the trailing "# comment" of uds.project.yaml.
   uds run test 顯示並執行的指令不含 uds.project.yaml 行尾的「# 註解」。
   `uds run test` → exit 0
52. `beta6-run-dry-run` — uds run test --dry-run prints the command without the comment.
   uds run test --dry-run 印出的指令不含註解。
   `uds run test --dry-run` → exit 0; output has "Tests.csproj"
53. `beta6-spec-list-sdd` — uds spec list reads the status and title of an SDD spec instead of calling it a draft with an empty title.
   uds spec list 讀得出 SDD 規格的狀態與標題，不再把它叫成標題為空的 draft。
   `uds spec list` → exit 0; output has "/^SPEC-001-dept-api\s+approved\s+-\s+Department API Specificat/", "/^SPEC-004-bare\s+format: SDD \(status not parsed\)\s+-\s+Bare Spec/"
54. `beta6-deps-needs-package-json` — uds deps with no package.json still exits 1.
   沒有 package.json 時 uds deps 仍以 1 結束。
   `uds deps` → exit 1; output has "no package.json"
55. `beta6-deps-if-present` — uds deps --if-present exits 0 and says nothing was checked.
   uds deps --if-present 以 0 結束並說明沒有檢查任何東西。
   `uds deps --if-present` → exit 0; output has "Not applicable: there is no package.json, so nothing was checked"
56. `commit-warning-init` — uds init sets up a project with the git pre-commit hook.
   uds init 建立含 git pre-commit hook 的專案。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
57. `commit-warning-hook` — A commit that changes code and no test prints the test-change warning from the git hook and still goes through.
   只改程式、沒改測試的提交：git hook 印出 test-change 警告，提交照常完成。
   `git commit -m "feat: add app"` → exit 0; output has "[test-change] This commit changes 1 code file(s) and touches no test file", "Warning only — the commit is not blocked" (+1)
58. `human-commit-warning-display` (needs a person 需人眼) — The commit-time warning reads correctly in this shell (Git Bash on Windows: no garbled characters).
   提交時的警告在這個殼層裡能正常閱讀（Windows 的 Git Bash：沒有亂碼）。
   `git commit -m "feat: add a second file"` → exit 0
59. `human-chinese-display` (needs a person 需人眼) — Traditional Chinese text is readable in this console (no ???? or empty boxes).
   這個主控台上的繁體中文能正常閱讀（沒有 ???? 或方框）。
   `uds --ui-lang zh-tw skills` → exit 0; output has "/[\u4e00-\u9fff]/"
60. `init-default-skills-into-project` — uds init --yes installs the UDS skills into the project (.claude/skills) by default, with no word of the plugin as the way.
   uds init --yes 預設把 UDS 技能裝進專案（.claude/skills），不再把外掛當作預設。
   `uds init --yes` → exit 0; output has "Skills installed to Claude Code"
61. `init-default-skills-check` — uds check --ci finds the skill files that uds init --yes installed intact.
   uds check --ci 認為 uds init --yes 裝進專案的技能檔完整。
   `uds check --ci` → exit 0; output has "All skill files intact"
62. `init-plugin-writes-no-skill-files` — uds init --yes --skills-location marketplace writes no skill file and says the skills come from the plugin and how to move them into the project.
   uds init --yes --skills-location marketplace 不寫任何技能檔，並說明技能由外掛提供、怎麼改裝進專案。
   `uds init --yes --skills-location marketplace` → exit 0; output has "Skills: provided by the Claude Code plugin (no skill file was written to this project).", "/plugin install universal-dev-standards@asia-ostrich" (+2)
63. `init-chinese-skill-texts-no-tool-marker` — uds init --yes --locale zh-tw in a folder with no AI tool marker installs the Chinese skill texts from the package, with no locale warning.
   uds init --yes --locale zh-tw 在沒有 AI 工具標記的資料夾，從套件內裝進中文技能文字，且沒有語系警告。
   `uds init --yes --locale zh-tw` → exit 0; output has "Skills installed to Claude Code"
64. `init-help-default-is-project` — uds init --help names the project as the default of --skills-location.
   uds init --help 把專案列為 --skills-location 的預設。
   `uds init --help` → exit 0; output has "/Skills\s+location\s+\(project,\s+user,\s+marketplace,\s+none\)\s+\[default:\s+project\]/"
65. `init-locale-pack-missing-is-said` — A copy of UDS without the zh-TW skill texts installs English for --locale zh-tw and says so, names the fix, and does not blame the network.
   缺少 zh-TW 技能文字的 UDS 在 --locale zh-tw 時裝英文版並明說原因與補救方式，不歸咎網路。
   `{node} without-zh-tw.cjs {pkg} {work}` → exit 0; output has "The zh-TW skill texts are not in this copy of UDS, so the skills were installed in English.", "this is not about your network" (+2)
66. `human-init-enter-installs-skills` (needs a person 需人眼) — Run uds init in your own terminal and press Enter at every question: the skills end up in the project.
   在你自己的終端機執行 uds init、每一題都只按 Enter：技能會裝進專案。
   `uds init --help` → exit 0; output has "--skills-location"
67. `human-init-keeps-open-work` (needs a person 需人眼) — uds init that updates an existing uds.project.yaml keeps the open_work section exactly as it was.
   uds init 更新既有的 uds.project.yaml 時，open_work 區段原封不動。
   `uds init --help` → exit 0; output has "--skills-location"
68. `transient-lock-copy-retries` — uds init finishes when one file is locked for a moment (two EBUSY errors, then free): the copy is retried and the file lands intact.
   uds init 遇到檔案被短暫鎖住（連兩次 EBUSY 之後放開）仍能完成：複製會重試，檔案完整寫入。
   `{node} --require {work}/lock-copy.cjs {bin} init --yes --skills-location project` → exit 0; output has "Standards initialized successfully"
69. `transient-lock-gives-up-in-plain-words` — uds init stops after a bounded number of tries (at most ten) when a file stays locked, rolls back, and names the file, the likely cause (antivirus) and what to do.
   檔案一直被鎖住時，uds init 在有上限的重試（最多十次）後停止、回滾，並白話說出是哪個檔、可能原因（防毒軟體）與該怎麼辦。
   `{node} --require {work}/lock-copy.cjs {bin} init --yes --skills-location project` → exit 1; output has "rolled back", "error-codes.ai.yaml" (+4)
70. `permission-denied-is-not-called-a-lock` — uds init onto a file that is really read-only says permission denied and what to check; it does not call the file locked or send you to the antivirus.
   uds init 遇到真的唯讀的檔案時，訊息說權限不足並列出要檢查什麼；不說檔案被鎖住，也不叫人去看防毒。
   `{node} --require {work}/read-only-target.cjs {bin} init --yes --skills-location project` → exit 1; output has "rolled back", "error-codes.ai.yaml" (+3)
71. `init-folder-permission-denied-macos` (macos only) — uds init in a folder it cannot write into says permission denied for the folder it could not create and what to check; it does not call it locked or send you to the antivirus.
   uds init 在寫不進去的資料夾裡，說明「無法建立的那個資料夾」是權限不足並列出要檢查什麼；不說被鎖住，也不叫人去看防毒。
   `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project` → exit 1; output has "Could not create the folder", "permission denied (EACCES)" (+3)
72. `init-folder-permission-denied-linux` (linux only) — uds init in a folder it cannot write into says permission denied for the folder it could not create and what to check; it does not call it locked or send you to the antivirus.
   uds init 在寫不進去的資料夾裡，說明「無法建立的那個資料夾」是權限不足並列出要檢查什麼；不說被鎖住，也不叫人去看防毒。
   `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project` → exit 1; output has "Could not create the folder", "permission denied (EACCES)" (+3)
73. `perm77-init` — uds init sets up a Claude Code project for the uds update lock step.
   uds init 建立 Claude Code 專案，供 uds update 檔案鎖步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
74. `update-retries-a-locked-standard` — uds update --apply puts a missing standard back after two EBUSY errors on it (the plain copy now retries, like uds init).
   uds update --apply 補回缺少的標準時，遇到連兩次 EBUSY 仍能完成（原本的直接複製現在會重試，與 uds init 相同）。
   `{node} --require {work}/lock-copy.cjs {bin} update --apply --yes --offline` → exit 0; output has "Reconciliation complete"
75. `lock-message-in-zh-tw` — uds --ui-lang zh-tw init says a file that stays locked in Traditional Chinese (which file, the likely cause, what to do).
   uds --ui-lang zh-tw init 遇到檔案一直被鎖住時，用繁體中文說明是哪個檔、可能原因與該怎麼辦。
   `{node} --require {work}/lock-copy.cjs {bin} --ui-lang zh-tw init --yes --skills-location project` → exit 1; output has "error-codes.ai.yaml", "檔案被其他程式鎖住（EBUSY）" (+2)
76. `tautology-init` — uds init sets up a project with the fake-test scanner in scripts/.
   uds init 建立專案，並把假測試掃描腳本放進 scripts/。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
77. `tautology-scan` — The scanner names a test whose expected value is the same call or is re-added from the same input, and leaves a hand-computed example alone.
   掃描腳本點名「預期值是同一個呼叫」或「從同一個輸入重算」的測試，手算例則不動。
   `{node} scripts/check-anti-fake-tests.mjs` → exit 1; output has "tautology "totals: one call written on both sides"", "tautology "totals: the expected value re-adds the items"" (+1)
78. `tautology-incomplete` — A scan that stops at its file limit says INCOMPLETE and exits 2, not a pass.
   掃描在檔案數上限停下時，寫明「查詢不完整」並以 2 結束，不是通過。
   `{node} scripts/check-anti-fake-tests.mjs --max-files 1` → exit 2; output has "INCOMPLETE", "NOT a pass"
79. `tautology-exempt` — A test exempted with a written reason is listed and not reported; the same marker without a usable reason is still a finding.
   附理由豁免的測試會被列出但不算發現；同樣的註記沒有可用理由則仍算發現。
   `{node} scripts/check-anti-fake-tests.mjs --json` → exit 1; output has ""exempted"", "the hook only has to not throw on this platform" (+1)
80. `std-merge-danger` — The installed code-review standard asks for the merge danger (door and blast radius) and names the one-way door rule.
   安裝後的 code-review 標準要求寫明合併風險（門與影響範圍），並寫出單向門的規則。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.standards/code-review.ai.yaml`
81. `audit-init` — a project set up for the audit steps.
   為 audit 步驟準備的專案。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
82. `audit-health-only` — uds audit --health runs the health layer only and reports intact files.
   uds audit --health 只跑健康檢查層，回報檔案完整。
   `uds audit --health` → exit 0; output has "Health Check", "All files intact"
83. `audit-format-json` — uds audit --format json prints the audit result as JSON.
   uds audit --format json 以 JSON 印出審計結果。
   `uds audit --format json` → exit 0; output has ""udsVersion"", ""health": {" (+2)
84. `audit-quiet` — uds audit --quiet prints the one-line summary.
   uds audit --quiet 只印一行摘要。
   `uds audit --quiet` → exit 0; output has "/^Health: OK \| Patterns: 0 \| Frictions: \d+$/"
85. `audit-score` — uds audit --score prints the health score with its four dimensions.
   uds audit --score 印出健康分數與四個面向。
   `uds audit --score` → exit 0; output has "Standards Health Score", "Mode: consumer" (+5)
86. `audit-score-self` — uds audit --score --self runs in self mode.
   uds audit --score --self 以 self 模式執行。
   `uds audit --score --self` → exit 0; output has "Mode: self"
87. `audit-score-format-json` — uds audit --score --format json prints the score as JSON.
   uds audit --score --format json 以 JSON 印出分數。
   `uds audit --score --format json` → exit 0; output has ""mode": "consumer"", ""dimensions": {" (+1)
88. `audit-score-ci-threshold-met` — uds audit --score --ci --threshold 0 prints only the score and exits 0.
   uds audit --score --ci --threshold 0 只印分數並以 0 結束。
   `uds audit --score --ci --threshold 0` → exit 0; output has "/^\d+$/"
89. `audit-score-ci-threshold-missed` — uds audit --score --ci --threshold 101 prints only the score and exits 1 (no score reaches it).
   uds audit --score --ci --threshold 101 只印分數並以 1 結束（沒有分數達得到）。
   `uds audit --score --ci --threshold 101` → exit 1; output has "/^\d+$/"
90. `audit-score-save` — uds audit --score --save writes a score snapshot under .uds/health-scores.
   uds audit --score --save 在 .uds/health-scores 寫入分數快照。
   `uds audit --score --save` → exit 0; output has "Standards Health Score"
91. `audit-score-trend` — uds audit --score --trend lists the saved snapshot with its date and score.
   uds audit --score --trend 列出已存的快照（日期與分數）。
   `uds audit --score --trend` → exit 0; output has "Trend", "/^ \d{4}-\d{2}-\d{2}: \d+$/"
92. `audit-patterns-only` — uds audit --patterns names the standards a project's folders and files suggest.
   uds audit --patterns 依專案的資料夾與檔案提出可能需要的標準。
   `uds audit --patterns` → exit 0; output has "Patterns Detected (2)", "Evidence: monitoring/" (+2)
93. `audit-effects-finding` — uds audit --effects --effects-config <file> exits 1 and names an implementation that reaches nothing outside the process.
   uds audit --effects --effects-config <檔> 以 1 結束並指名「沒有碰到行程之外任何東西」的實作。
   `uds audit --effects --effects-config effects.json` → exit 1; output has "reach nothing outside this process", "pure.adapter.js" (+1)
94. `audit-effects-clean-json` — uds audit --effects --format json exits 0 with exitCode 0 in the JSON when every implementation reaches the outside.
   uds audit --effects --format json 在每個實作都碰到外界時以 0 結束，JSON 內 exitCode 為 0。
   `uds audit --effects --effects-config effects.json --format json` → exit 0; output has ""exitCode": 0", "reach a real cross-process boundary"
95. `audit-effects-config-missing` — uds audit --effects --effects-config <missing file> exits 2 and names that file (not "clean").
   uds audit --effects --effects-config <不存在的檔> 以 2 結束並指名該檔（不是「乾淨」）。
   `uds audit --effects --effects-config no-such-config.json` → exit 2; output has "FATAL: no effect-family config at", "no-such-config.json" (+1)
96. `audit-health-missing-file` — uds audit --health reports a standard file that the manifest lists and the folder lacks.
   uds audit --health 回報「manifest 有列、資料夾卻沒有」的標準檔。
   `uds audit --health` → exit 0; output has "anti-hallucination.ai.yaml: Standard file listed in manifest but missing from .standards/", "Fix: Run `uds check --restore-missing` to restore"
97. `config-set-project` — uds config set <key> <value> writes the project configuration file.
   uds config set <key> <value> 寫入專案設定檔。
   `uds config set demo.flag hello` → exit 0; output has "Configuration updated (project): demo.flag = hello"
98. `config-get` — uds config get <key> reads the value a later process wrote.
   uds config get <key> 讀回先前行程寫下的值。
   `uds config get demo.flag` → exit 0; output has "/^hello$/"
99. `config-list` — uds config list prints the merged configuration as JSON.
   uds config list 以 JSON 印出合併後的設定。
   `uds config list` → exit 0; output has "Current Configuration:", ""flag": "hello"" (+1)
100. `config-yes-shows-configuration` — uds config --yes (no action) prints the configuration without asking.
   uds config --yes（不給動作）不詢問，直接印出設定。
   `uds config --yes` → exit 0; output has "Current Configuration:", ""flag": "hello""
101. `config-set-global` — uds config set <key> <value> --global writes the user-level file, not the project file.
   uds config set <key> <value> --global 寫入使用者層級檔，不寫專案檔。
   `uds config set demo.scope from-global --global` → exit 0; output has "Configuration updated (global): demo.scope = from-global"
102. `config-get-reads-global` — uds config get finds the value that --global wrote in an earlier run.
   uds config get 找得到先前以 --global 寫下的值。
   `uds config get demo.scope` → exit 0; output has "/^from-global$/"
103. `hitl-check-blocks-in-noninteractive` — uds hitl check denies an operation above the threshold when no one can answer (exit 1, not a crash with exit 0).
   uds hitl check 對超過門檻的操作在沒有人能回答時拒絕（結束碼 1，不是崩潰後結束碼 0）。
   `uds hitl check --op "npm install left-pad"` → exit 1; output has "Blocked (Safety First)", "Denied"
104. `hitl-check-requires-op` — uds hitl check without --op says it is required and exits 2 (not 0).
   uds hitl check 沒給 --op 時說明必須提供並以 2 結束（不是 0）。
   `uds hitl check` → exit 2; output has "--op <operation> is required"
105. `hitl-config-raises-threshold` — uds config set hitl.threshold 4 --global is the setting uds hitl check reads next.
   uds config set hitl.threshold 4 --global 的設定會被下一次 uds hitl check 讀到。
   `uds config set hitl.threshold 4 --global` → exit 0; output has "Configuration updated (global): hitl.threshold = 4"
106. `hitl-check-approves-under-raised-threshold` — uds hitl check approves the same operation once the threshold is raised (exit 0).
   uds hitl check 在門檻調高後對同一個操作放行（結束碼 0）。
   `uds hitl check --op "npm install left-pad"` → exit 0; output has "Approved"
107. `config-init-vibe-mode` — uds config init --vibe-mode --yes applies the balanced preset to the project configuration.
   uds config init --vibe-mode --yes 把 balanced 預設套用到專案設定。
   `uds config init --vibe-mode --yes` → exit 0; output has "Vibe Coding mode enabled!", "hitl.threshold: 2"
108. `config-init-project` — a project whose skills are not installed yet (skills location none).
   尚未安裝技能的專案（skills location none）。
   `uds init -y --skills-location none --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
109. `config-type-skills` — uds config --type skills --ai-tool claude-code --skills-location project --yes installs the skills into the project.
   uds config --type skills --ai-tool claude-code --skills-location project --yes 把技能裝進專案。
   `uds config --type skills --ai-tool claude-code --skills-location project --yes` → exit 0; output has "Skills installed for Claude Code"
110. `config-experimental` — uds config -E shows the experimental methodology line of the current configuration.
   uds config -E 會在目前設定中顯示實驗性的 methodology 一行。
   `uds config --type skills --ai-tool claude-code --skills-location project --yes -E` → exit 0; output has "Methodology: TDD [Experimental]", "Skills installed for Claude Code"
111. `configure-init-project` — a project whose skills are not installed yet (for uds configure).
   尚未安裝技能的專案（給 uds configure 用）。
   `uds init -y --skills-location none --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
112. `configure-type-skills` — uds configure --type skills --ai-tool claude-code --skills-location project --yes installs the skills into the project.
   uds configure --type skills --ai-tool claude-code --skills-location project --yes 把技能裝進專案。
   `uds configure --type skills --ai-tool claude-code --skills-location project --yes` → exit 0; output has "Skills installed for Claude Code"
113. `configure-experimental` — uds configure -E shows the experimental methodology line of the current configuration.
   uds configure -E 會在目前設定中顯示實驗性的 methodology 一行。
   `uds configure --type skills --ai-tool claude-code --skills-location project --yes -E` → exit 0; output has "Methodology: TDD [Experimental]", "Skills installed for Claude Code"
114. `agent-list` — uds agent list names the five shipped agents with a description line and their expertise.
   uds agent list 列出五個隨附的代理，各有一行說明與專長。
   `uds agent list` → exit 0; output has "UDS Agents", "code-architect" (+7)
115. `agent-info` — uds agent info <name> shows the agent's description, expertise, tools and skills.
   uds agent info <名稱> 顯示代理的說明、專長、工具與技能。
   `uds agent info code-architect` → exit 0; output has "Agent: code-architect", "Role: specialist" (+9)
116. `agent-install-project` — uds agent install <name> --yes copies the agent into .claude/agents of the project.
   uds agent install <名稱> --yes 把代理複製到專案的 .claude/agents。
   `uds agent install code-architect --yes` → exit 0; output has "Installed 1 agent(s)", "✓ code-architect"
117. `agent-install-tool` — uds agent install <name> --tool opencode --yes copies the agent to the folder that tool reads.
   uds agent install <名稱> --tool opencode --yes 把代理複製到該工具讀取的資料夾。
   `uds agent install test-specialist --tool opencode --yes` → exit 0; output has "Installing agents for OpenCode", "Installed 1 agent(s)"
118. `agent-install-global` — uds agent install <name> --global --yes installs to the user level, not into the project.
   uds agent install <名稱> --global --yes 裝到使用者層級，不裝進專案。
   `uds agent install doc-writer --global --yes` → exit 0; output has "Installed 1 agent(s)", "✓ doc-writer"
119. `agent-list-installed` — uds agent list --installed counts the agents installed at project and user level for each tool.
   uds agent list --installed 依工具統計專案層級與使用者層級已安裝的代理數。
   `uds agent list --installed` → exit 0; output has "Installation Status:", "Claude Code [task]" (+3)
120. `ai-context-init` — uds ai-context init --yes writes .ai-context.yaml with the modules found under src/.
   uds ai-context init --yes 寫出 .ai-context.yaml，含 src/ 底下找到的模組。
   `uds ai-context init --yes` → exit 0; output has "Created .ai-context.yaml", "Modules: 2 detected"
121. `ai-context-init-keeps-existing` — uds ai-context init --yes leaves an existing .ai-context.yaml alone.
   uds ai-context init --yes 不動已存在的 .ai-context.yaml。
   `uds ai-context init --yes` → exit 0; output has ".ai-context.yaml already exists.", "Use --force to overwrite."
122. `ai-context-init-force` — uds ai-context init --force --yes overwrites an existing .ai-context.yaml.
   uds ai-context init --force --yes 覆寫已存在的 .ai-context.yaml。
   `uds ai-context init --force --yes` → exit 0; output has "Created .ai-context.yaml"
123. `ai-context-validate-valid` — uds ai-context validate accepts a configuration whose modules and documents exist.
   uds ai-context validate 接受「模組與文件都存在」的設定。
   `uds ai-context validate` → exit 0; output has "Validating .ai-context.yaml", "Configuration is valid!"
124. `ai-context-validate-verbose` — uds ai-context validate --verbose also prints the whole configuration.
   uds ai-context validate --verbose 另外印出完整設定。
   `uds ai-context validate --verbose` → exit 0; output has "Configuration is valid!", "Configuration:" (+2)
125. `ai-context-validate-invalid` — uds ai-context validate names what is wrong with a configuration.
   uds ai-context validate 指出設定哪裡有問題。
   `uds ai-context validate` → exit 0; output has "3 error(s):", "Missing project.name" (+2)
126. `ai-context-graph` — uds ai-context graph lists the modules with their dependencies.
   uds ai-context graph 列出模組與它們的相依。
   `uds ai-context graph` → exit 0; output has "Module Dependency Graph", "api" (+3)
127. `ai-context-graph-mermaid` — uds ai-context graph --mermaid also prints a Mermaid diagram of the dependencies.
   uds ai-context graph --mermaid 另外印出相依關係的 Mermaid 圖。
   `uds ai-context graph --mermaid` → exit 0; output has "```mermaid", "graph TD" (+2)
128. `release-help-manual` — uds release lists its subcommands in a project set to manual release mode (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release 在手動發布模式的專案列出它的子指令（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release` → exit 0; output has "uds release — 版本發布管理", "目前模式: manual" (+4)
129. `release-promote` — uds release promote <version> says it creates no promotion record and no tag, and lists the next steps for the person to run (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release promote <版本> 明說不建立晉升紀錄也不建 tag，並列出要使用者自己執行的下一步（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release promote 1.2.0` → exit 0; output has "目前版本: 1.2.0-rc.1", "晉升目標: 1.2.0" (+3)
130. `release-promote-creates-no-tag` — After uds release promote, git tag --list in the project is still empty (the command creates no tag).
   uds release promote 之後，專案裡的 git tag --list 仍是空的（這個指令不建 tag）。
   `{node} tag-count.mjs` → exit 0; output has "tags: 0"
131. `release-deploy-staging` — uds release deploy <env> records the deployment in deployments.yaml (config as uds generates it) (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release deploy <環境> 把部署記入 deployments.yaml（設定檔是 uds 自己產生的形狀）（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release deploy staging` → exit 0; output has "已記錄部署: 1.2.0-rc.1 → staging"
132. `release-deploy-result` — uds release deploy <env> --result passed updates that deployment's recorded result (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release deploy <環境> --result passed 更新該筆部署紀錄的結果（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release deploy staging --result passed` → exit 0; output has "已更新 1.2.0-rc.1 在 staging 的結果: passed"
133. `release-manifest-checksum` — uds release manifest --checksum <hash> writes build-manifest.json with the version, commit and checksum (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release manifest --checksum <雜湊> 寫出含版本、commit、checksum 的 build-manifest.json（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release manifest --checksum e45f458d1f60c197d80e68c904a2bfe5ba90f7f439d01423977f72a458c8c5cb` → exit 0; output has "build-manifest.json 已產生", "版本: 1.2.0-rc.1"
134. `release-verify-artifact` — uds release verify --artifact <file> checks the file against the recorded checksum and the commit, and shows the staging result (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release verify --artifact <檔> 比對檔案與紀錄的 checksum 及 commit，並顯示 staging 結果（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release verify --artifact app.bin` → exit 0; output has "Manifest 驗證通過", "版本: 1.2.0-rc.1" (+2)
135. `release-verify-wrong-artifact` — uds release verify --artifact <another file> reports the checksum mismatch and ends with exit code 1 (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release verify --artifact <別的檔> 回報 checksum 不符，並以結束碼 1 結束（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release verify --artifact other.bin` → exit 1; output has "Manifest 驗證失敗", "checksum mismatch" (+1)
136. `release-verify-missing-artifact` — uds release verify --artifact <a file that is not there> ends with exit code 2 (could not verify), not 0 (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release verify --artifact <不存在的檔> 以結束碼 2 結束（無法驗證），不是 0（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release verify --artifact not-there.bin` → exit 2; output has "找不到 artifact：not-there.bin"
137. `mcp-serve-answers-requests` — uds mcp serve starts, answers initialize, tools/list and the three design tools, and ends when its input ends.
   uds mcp serve 啟動、回應 initialize、tools/list 與三個設計工具，輸入結束時自行結束。
   `uds mcp serve` → exit 0; output has "UDS MCP Design Standards Server started (stdio)", ""serverInfo":{"name":"uds-design-standards"" (+5)
138. `mcp-serve-root-option-is-refused` — uds mcp serve --root <path> is refused as an unknown option with exit code 1 (the option was removed).
   uds mcp serve --root <路徑> 被當成未知選項拒絕並以結束碼 1 結束（選項已移除）。
   `uds mcp serve --root elsewhere` → exit 1; output has "error: unknown option '--root'"
139. `list-every-counted-standard-is-shown` — The standards uds list shows add up to the Total it prints (it used to count 163 and show 81).
   uds list 顯示的標準數加起來等於它印出的 Total（以前算 163 卻只列 81）。
   `{node} list-total.mjs {bin}` → exit 0; output has "/^listed [1-9]\d* of \d+ standards$/", "/^listed (\d+) of \1 standards$/"
140. `list-shows-every-category` — uds list has a heading for each of the ten categories, the five that used to be left out included.
   uds list 為十個分類各列一個標題，包含以前被漏掉的五個。
   `uds list` → exit 0; output has "Governance Layer Standard", "Disaster Recovery Drill Standards" (+10)
141. `list-category-core` — uds list --category core lists the core standards (it used to refuse "core" as an unknown category) and nothing from the other categories.
   uds list --category core 列出核心標準（以前把 core 當成未知分類而拒絕），且不列其他分類。
   `uds list --category core` → exit 0; output has "Category: Core Standard", "Governance Layer Standard"
142. `list-category-skill-filters` — uds list --category skill lists only the skill standards.
   uds list --category skill 只列出技能標準。
   `uds list --category skill` → exit 0; output has "Category: Skill", "Anti-Hallucination Guidelines" (+1)
143. `list-category-unknown` — uds list --category with a name that is not a category exits 1 and names the valid ones, core included.
   uds list --category 給了不存在的分類時以 1 結束並列出有效分類（含 core）。
   `uds list --category no-such-category` → exit 1; output has "Unknown category 'no-such-category'", "Valid categories: skill, reference, core, testing, security, deployment, operations, extension, integration, template"
144. `lint-text-report` — uds lint names the spec with a broken depends_on and the spec that is too long, and exits 1.
   uds lint 點名 depends_on 指向不存在規格的規格與過長的規格，並以 1 結束。
   `uds lint` → exit 1; output has "SPEC-001-alpha:", "SPEC-002-beta: 1 broken dependency: SPEC-999-missing" (+2)
145. `lint-json-report` — uds lint --json prints the summary and one result per spec in the shape VibeOps reads.
   uds lint --json 印出摘要與每份規格一筆結果（VibeOps 讀取的格式）。
   `uds lint --json` → exit 1; output has ""fail": 1", ""warn": 1" (+3)
146. `lint-no-specs-folder` — uds lint without a specs folder says nothing was scanned, in words.
   uds lint 在沒有 specs 資料夾時明說沒有東西被掃描。
   `uds lint` → exit 0; output has "Spec Lint", "沒有東西被掃描"
147. `fix-standard-applies-fixer` — uds fix -s repairs a project that breaks a standard: the fixer's file appears and the standard then passes.
   uds fix -s 修復違反標準的專案：修復器產生的檔案出現，標準隨後通過。
   `uds fix -s demo-structure` → exit 0; output has "Attempting to fix violations for: demo-structure", "Fix applied successfully!"
148. `fix-json-reports-fixed` — uds fix --json says "fixed" and the fixer's file is there.
   uds fix --json 回報 fixed，且修復器產生的檔案存在。
   `uds fix -s demo-structure --json` → exit 0; output has ""success": true", ""status": "fixed""
149. `fix-needs-standard` — uds fix without --standard exits 1 and writes nothing.
   uds fix 沒給 --standard 時以 1 結束且不寫任何檔案。
   `uds fix` → exit 1; output has "Error: --standard is required"
150. `r4a-init` — uds init sets up a project (the project the simulate step uses).
   uds init 建立專案（simulate 步驟使用）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
151. `simulate-json-pass` — uds simulate --json on a compliant commit message says success and exits 0.
   uds simulate --json 對合規的提交訊息回報 success 並以 0 結束。
   `uds simulate -s commit-message -i "feat(api): add dept endpoint" --json` → exit 0; output has ""status": "pass"", ""success": true" (+1)
152. `simulate-json-fail` — uds simulate --json on a non-compliant commit message says what is wrong and exits 1.
   uds simulate --json 對不合規的提交訊息說明哪裡不對並以 1 結束。
   `uds simulate -s commit-message -i "add new dept api" --json` → exit 1; output has ""status": "fail"", ""success": false" (+1)
153. `report-adoption-table` — uds report turns hook telemetry into a per-standard table (executions, pass rate, average duration) and skips a damaged line.
   uds report 把 hook 遙測整理成每個標準一列的表（次數、通過率、平均耗時），並略過損壞的行。
   `uds report` → exit 0; output has "UDS Hook Telemetry Report", "Total executions: 3" (+2)
154. `report-no-telemetry` — uds report with no telemetry file says there is no data instead of printing an empty table.
   uds report 沒有遙測檔時說沒有資料，而不是印出空表。
   `uds report` → exit 0; output has "No telemetry data available. Run hooks to generate data."
155. `deps-path-reports-drift` — uds deps --path reads another folder's package.json and names the dependency whose tested version is behind what its range resolves to.
   uds deps --path 讀另一個資料夾的 package.json，點名「測試的版本落後於範圍解析結果」的相依。
   `{node} stub-registry.mjs {bin} deps --path proj` → exit 1; output has "demo — 4 runtime dependencies checked", "1 tested ≠ resolves:" (+1)
156. `deps-json-output` — uds deps --json prints the measurement as JSON: examined, drifted (with locked and resolved) and clean.
   uds deps --json 以 JSON 印出量測結果：examined、drifted（含 locked 與 resolved）與 clean。
   `{node} stub-registry.mjs {bin} deps --path proj --json` → exit 1; output has ""examined": 4", ""consistent": 3" (+3)
157. `deps-concurrency-limits-lookups` — uds deps --concurrency 1 looks the dependencies up one at a time, not all at once.
   uds deps --concurrency 1 一個一個查相依，而不是一次全部查。
   `{node} stub-registry.mjs {bin} deps --path proj --concurrency 1` → exit 1; output has "alpha ^1.0.0 tested=1.0.0 resolves=1.2.0", "/most requests at once = [12]$/"
158. `deps-default-looks-up-in-parallel` — uds deps without --concurrency looks the four dependencies up in parallel (the control for the step above).
   uds deps 沒給 --concurrency 時四個相依平行查詢（上一步的對照）。
   `{node} stub-registry.mjs {bin} deps --path proj` → exit 1; output has "/most requests at once = [3-9]$/"
159. `spec-create-yes-confirms` — uds spec new (alias of create) --scope --output --yes writes a confirmed micro-spec with that scope into that folder.
   uds spec new（create 的別名）加 --scope --output --yes，在指定資料夾寫出已確認、範圍為指定值的微規格。
   `uds spec new "Add login page" --scope backend --output docs/specs --yes` → exit 0; output has "Spec auto-confirmed.", "Spec ID: SPEC-001-add-login-page"
160. `spec-list-status-filter` — uds spec ls --status draft --output lists only the draft micro-specs of that folder.
   uds spec ls --status draft --output 只列出該資料夾中的草稿微規格。
   `uds spec ls --status draft --output docs/specs` → exit 0; output has "/^SPEC-001-login-page\s+draft\s+feature\s+Login page$/", "/^Total: 1$/"
161. `spec-show-prints-spec` — uds spec show --output prints the micro-spec, and exits 1 for an id that is not there.
   uds spec show --output 印出微規格內容，找不到的編號則以 1 結束。
   `uds spec show SPEC-002-export-report --output docs/specs` → exit 0; output has "## Micro-Spec: Export report", "**Status**: confirmed" (+1)
162. `spec-show-unknown-id` — uds spec show for an id that is not there exits 1 and names it.
   uds spec show 對不存在的編號以 1 結束並點名它。
   `uds spec show SPEC-404-nothing --output docs/specs` → exit 1; output has "Spec not found: SPEC-404-nothing"
163. `spec-confirm-marks-confirmed` — uds spec confirm --output turns a draft micro-spec into a confirmed one in its file.
   uds spec confirm --output 把草稿微規格在檔案裡改成已確認。
   `uds spec confirm SPEC-001-login-page --output docs/specs` → exit 0; output has "Spec confirmed and ready for implementation!"
164. `spec-archive-moves-to-archive` — uds spec archive --output moves the micro-spec into archive/ marked archived and records it in archive/index.json.
   uds spec archive --output 把微規格搬進 archive/、標為 archived，並記入 archive/index.json。
   `uds spec archive SPEC-002-export-report --output docs/specs` → exit 0; output has "Spec archived successfully."
165. `spec-delete-yes-removes-file` — uds spec rm (alias of delete) --yes --output removes that micro-spec and leaves the other one.
   uds spec rm（delete 的別名）加 --yes --output 刪除該微規格並保留另一份。
   `uds spec rm SPEC-001-login-page --yes --output docs/specs` → exit 0; output has "Spec deleted."
166. `spec-delete-unknown-id` — uds spec delete --yes for an id that is not there exits 1 and deletes nothing.
   uds spec delete --yes 對不存在的編號以 1 結束且不刪任何檔案。
   `uds spec delete SPEC-404-nothing --yes --output docs/specs` → exit 1; output has "Spec not found: SPEC-404-nothing"
167. `spec-delete-unknown-id-does-not-ask` — uds spec delete without --yes for an id that is not there says so and exits 1 without asking first.
   uds spec delete 沒給 --yes、編號不存在時直接說找不到並以 1 結束，不先詢問。
   `uds spec delete SPEC-404-nothing --output docs/specs` → exit 1; output has "Spec not found: SPEC-404-nothing"
168. `spec-search-finds-active-and-archived` — uds spec search --output finds the active micro-spec and the archived one by title and leaves the others out.
   uds spec search --output 依標題找到進行中與已封存的微規格，其他的不列。
   `uds spec search login --output docs/specs` → exit 0; output has "Found 2 spec(s) matching "login":", "SPEC-001-login-page [draft] Login page" (+1)
169. `spec-search-archived-only` — uds spec search --archived looks only in the archive.
   uds spec search --archived 只找已封存的。
   `uds spec search login --archived --output docs/specs` → exit 0; output has "Found 1 spec(s) matching "login":", "SPEC-000-old-login [archived] Old login flow"
170. `spec-split-too-few-criteria` — uds spec split --output refuses a micro-spec with fewer than two acceptance criteria and leaves it as it was.
   uds spec split --output 對驗收條件少於兩條的微規格不拆，且檔案維持原樣。
   `uds spec split SPEC-001-small --output docs/specs` → exit 0; output has "Spec SPEC-001-small has 1 AC(s)", "too few to split"
171. `spec-split-unknown-id` — uds spec split --output for an id that is not there exits 1.
   uds spec split --output 對不存在的編號以 1 結束。
   `uds spec split SPEC-404-nothing --output docs/specs` → exit 1; output has "Spec SPEC-404-nothing not found"
172. `human-spec-split-in-a-terminal` (needs a person 需人眼) — Split a micro-spec in your own terminal: choose which criteria move, and both specs end up pointing at each other.
   在你自己的終端機拆一份微規格：選哪些驗收條件搬走，兩份規格最後互相指向對方。
   `uds spec split --help` → exit 0; output has "Split a large spec into two with mutual depends_on references"
173. `quickstart-without-terminal-shows-every-workflow` — uds quickstart with no terminal prints all four workflows with their commands (it used to end on a stack trace and exit 0).
   uds quickstart 沒有終端機時印出四個流程與各自的指令（以前以堆疊追蹤結束且結束碼為 0）。
   `uds quickstart` → exit 0; output has "Quick Spec → Implement (Micro-Spec)", "uds spec archive SPEC-XXX" (+6)
174. `spec-create-without-terminal-keeps-a-draft` — uds spec create without --yes and with no terminal leaves the spec as a draft and says how to confirm it.
   uds spec create 沒給 --yes 且沒有終端機時，規格維持草稿並說明如何確認。
   `uds spec create "Add login page" --output docs/specs` → exit 0; output has "the spec stays a draft", "Run `uds spec confirm <id>`"
175. `spec-delete-without-terminal-deletes-nothing` — uds spec delete without --yes and with no terminal deletes nothing, says why and exits 2.
   uds spec delete 沒給 --yes 且沒有終端機時什麼都不刪、說明原因並以 2 結束。
   `uds spec delete SPEC-001-login-page --output docs/specs` → exit 2; output has "Re-run with --yes to delete. Nothing has been deleted."
176. `spec-split-without-terminal-changes-nothing` — uds spec split with three criteria and no terminal changes nothing, says why and exits 2.
   uds spec split 有三條驗收條件且沒有終端機時什麼都不改、說明原因並以 2 結束。
   `uds spec split SPEC-001-big --output docs/specs` → exit 2; output has "Cannot ask which ACs to move", "Nothing has been changed."
177. `human-quickstart-pick-a-workflow` (needs a person 需人眼) — Run uds quickstart in your own terminal and pick one workflow with the arrow keys: only that workflow is printed.
   在你自己的終端機執行 uds quickstart，用方向鍵選一個流程：只會印出那一個流程。
   `uds quickstart --help` → exit 0; output has "Interactive workflow guide"
178. `human-spec-create-and-delete-prompts` (needs a person 需人眼) — In your own terminal uds spec create asks what to do with the new spec, and uds spec delete asks before it deletes.
   在你自己的終端機，uds spec create 會問新規格要怎麼處理，uds spec delete 會在刪除前先問。
   `uds spec create --help` → exit 0; output has "Create a micro-spec from natural language intent"
179. `open-work-next-action-root` — uds open-work next-action --root looks a named path up under that folder.
   uds open-work next-action --root 在指定資料夾底下查所點名的路徑。
   `uds open-work next-action n.md --root proj` → exit 0; output has "named-resolved=1 named-unresolved=0 unnamed=0", "from --root"
180. `open-work-next-action-without-root` — uds open-work next-action without --root looks that same path up under the current folder and does not find it (the control for the step above).
   uds open-work next-action 沒給 --root 時在目前資料夾查同一個路徑而找不到（上一步的對照）。
   `uds open-work next-action n.md` → exit 0; output has "named-resolved=0 named-unresolved=1 unnamed=0", "path-missing=1" (+1)
181. `open-work-next-action-id-pattern` — uds open-work next-action --id-pattern lets a team's own ticket format count as a named next action.
   uds open-work next-action --id-pattern 讓團隊自己的工單格式算作有點名的下一步。
   `uds open-work next-action n.md --id-pattern INC\d{7}` → exit 0; output has "unnamed=0", "<- id:INC0012345"
182. `open-work-next-action-id-unrecognised` — uds open-work next-action without --id-pattern does not know that ticket format and exits 1 (the control for the step above).
   uds open-work next-action 沒給 --id-pattern 時不認得那種工單格式而以 1 結束（上一步的對照）。
   `uds open-work next-action n.md` → exit 1; output has "unnamed=1", "VIOLATION OWT-019"
183. `open-work-next-action-command-word` — uds open-work next-action --command-word kubectl reads "kubectl rollout restart" as a command.
   uds open-work next-action --command-word kubectl 把「kubectl rollout restart」當成指令。
   `uds open-work next-action n.md --command-word kubectl` → exit 0; output has "unnamed=0", "<- command:kubectl rollout"
184. `open-work-next-action-command-unrecognised` — uds open-work next-action without --command-word does not know kubectl and exits 1 (the control for the step above).
   uds open-work next-action 沒給 --command-word 時不認得 kubectl 而以 1 結束（上一步的對照）。
   `uds open-work next-action n.md` → exit 1; output has "unnamed=1", "VIOLATION OWT-019"
185. `open-work-next-action-stale-after` — uds open-work next-action --stale-after 2 marks a reply asked four days ago as STALE, where the default of seven days does not.
   uds open-work next-action --stale-after 2 把四天前問的回覆標為 STALE，預設七天則不會。
   `uds open-work next-action w.md --now 2026-01-14 --stale-after 2` → exit 0; output has "1 older than 2 day(s)", "asked 4d ago (2026-01-10) STALE (older than 2d)"
186. `open-work-next-action-default-not-stale` — uds open-work next-action with the default threshold does not call a four-day-old reply STALE (the control for the step above).
   uds open-work next-action 用預設門檻時不把四天前的回覆標為 STALE（上一步的對照）。
   `uds open-work next-action w.md --now 2026-01-14` → exit 0; output has "0 older than 7 day(s)", "asked 4d ago (2026-01-10)"
187. `open-work-revision-before-after-violation` — uds open-work revision --before --after exits 1 when the acceptance section changed and no new revision record was added.
   uds open-work revision --before --after 在驗收段落改了卻沒新增修訂紀錄時以 1 結束。
   `uds open-work revision --before before.md --after after.md` → exit 1; output has "OWT-018 after.md: changed-no-record (changed: Acceptance)", "VIOLATION OWT-018: intent changed and no new revision record exists"
188. `open-work-revision-before-after-recorded` — uds open-work revision --before --after exits 0 when the same change comes with a new, complete revision record.
   uds open-work revision --before --after 在同樣的修改附上新的完整修訂紀錄時以 0 結束。
   `uds open-work revision --before before.md --after after.md` → exit 0; output has "OWT-018 after.md: changed-recorded (changed: Acceptance)"
189. `open-work-revision-file-base` — uds open-work revision --file --base compares the file with its committed version.
   uds open-work revision --file --base 把檔案與已提交的版本比對。
   `uds open-work revision --file spec.md --base HEAD` → exit 1; output has "OWT-018 spec.md: changed-no-record (changed: Acceptance)", "VIOLATION OWT-018"
190. `open-work-separation-default-words` — uds open-work separation exits 1 for a carrier that holds both a Goal section and a Next action section.
   uds open-work separation 對同時有 Goal 與 Next action 段落的檔案以 1 結束。
   `uds open-work separation plan.md` → exit 1; output has "VIOLATION OWT-017: plan.md holds intent (Goal) and progress (Next action) in one carrier"
191. `open-work-separation-declared-word` — uds open-work separation --next-action-word Todo counts a "Todo" section as the progress section.
   uds open-work separation --next-action-word Todo 把「Todo」段落算作進度段落。
   `uds open-work separation plan.md --next-action-word Todo` → exit 1; output has "VIOLATION OWT-017: plan.md holds intent (Goal) and progress (Todo) in one carrier"
192. `open-work-separation-word-not-declared` — uds open-work separation without the word does not know "Todo" and exits 0 (the control for the step above).
   uds open-work separation 沒宣告該詞時不認得「Todo」而以 0 結束（上一步的對照）。
   `uds open-work separation plan.md` → exit 0; output has "OWT-017 walked 1 carrier(s)"
193. `open-work-waiting-id-pattern` — uds open-work waiting --id-pattern lets a not-yet-asked item name its draft by the team's own ticket format.
   uds open-work waiting --id-pattern 讓「尚未詢問」項目用團隊自己的工單格式點名草稿。
   `uds open-work waiting w.md --now 2026-10-07 --id-pattern INC\d{7}` → exit 0; output has "not-yet-asked=1"
194. `open-work-waiting-id-unrecognised` — uds open-work waiting without --id-pattern finds no draft in that ticket format and exits 1 (the control for the step above).
   uds open-work waiting 沒給 --id-pattern 時在那種工單格式裡找不到草稿而以 1 結束（上一步的對照）。
   `uds open-work waiting w.md --now 2026-10-07` → exit 1; output has "VIOLATION OWT-021: w.md table row (line 3, row "mail") is not-yet-asked but names no draft or action"
195. `open-work-waiting-command-word` — uds open-work waiting --command-word kubectl lets a not-yet-asked item name its action as a kubectl command.
   uds open-work waiting --command-word kubectl 讓「尚未詢問」項目用 kubectl 指令點名動作。
   `uds open-work waiting w.md --now 2026-10-07 --command-word kubectl` → exit 0; output has "not-yet-asked=1"
196. `open-work-waiting-command-unrecognised` — uds open-work waiting without --command-word does not know kubectl and exits 1 (the control for the step above).
   uds open-work waiting 沒給 --command-word 時不認得 kubectl 而以 1 結束（上一步的對照）。
   `uds open-work waiting w.md --now 2026-10-07` → exit 1; output has "VIOLATION OWT-021"
197. `open-work-observations-stale-after` — uds open-work observations --stale-after 3 marks an observation made six days ago as stale and not confirmed.
   uds open-work observations --stale-after 3 把六天前的觀察標為過舊、不算已確認。
   `uds open-work observations o.md --now 2026-10-07 --stale-after 3` → exit 0; output has "stale=1 | confirmed=0", "STALE (observed 6d ago, older than 3d;"
198. `open-work-observations-default-threshold` — uds open-work observations with the default threshold keeps a six-day-old observation confirmed (the control for the step above).
   uds open-work observations 用預設門檻時六天前的觀察仍算已確認（上一步的對照）。
   `uds open-work observations o.md --now 2026-10-07` → exit 0; output has "stale=0 | confirmed=1"
199. `r4b-init-standard-choices` — uds init --workflow --merge-strategy --output-lang --test-levels records the choices in the manifest and installs the matching option files, not the defaults.
   uds init --workflow --merge-strategy --output-lang --test-levels 把選擇記入 manifest，並安裝對應的選項檔而非預設值。
   `uds init -y --skills-location none --workflow gitflow --merge-strategy rebase-ff --output-lang bilingual --test-levels unit-testing,e2e-testing` → exit 0; output has "Standards initialized successfully", "Git Workflow: Gitflow" (+3)
200. `r4b-init-extensions` — uds init --lang --framework installs the language and framework extension files, and --no-agents-md writes no AGENTS.md.
   uds init --lang --framework 安裝語言與框架擴充檔，--no-agents-md 不產生 AGENTS.md。
   `uds init -y --skills-location none --lang php --framework fat-free --content-mode minimal --no-agents-md` → exit 0; output has "Standards initialized successfully", "Languages: php" (+2)
201. `r4b-init-claude-local-index-agents` — uds init --claude-target local writes the Claude Code block to CLAUDE.local.md and not CLAUDE.md; --content-mode index and --agents-md are honoured.
   uds init --claude-target local 把 Claude Code 區塊寫進 CLAUDE.local.md 而非 CLAUDE.md；--content-mode index 與 --agents-md 生效。
   `uds init -y --skills-location none --claude-target local --content-mode index --agents-md` → exit 0; output has "Standards initialized successfully", "Content Mode: Standard" (+1)
202. `r4b-init-layered-with-hooks` — uds init --content-layout layered writes a CLAUDE.md in the matching sub-folder, and --with-hooks installs the enforcement hook scripts and wires them into .claude/settings.json.
   uds init --content-layout layered 在對應子目錄寫 CLAUDE.md；--with-hooks 安裝關卡 hook 腳本並接進 .claude/settings.json。
   `uds init -y --skills-location none --content-layout layered --with-hooks` → exit 0; output has "Standards initialized successfully", "Layered CLAUDE.md generated" (+1)
203. `r4b-self-adoption-init-refused` — uds init in a folder that is the UDS source repository is refused: exit 1, says to use --force, and writes nothing.
   uds init 在 UDS 原始碼 repository 的資料夾會被拒絕：以 1 結束、說明可用 --force，且不寫任何檔。
   `uds init -y --skills-location none` → exit 1; output has "Detected UDS source repo", "Override with --force" (+1)
204. `r4b-self-adoption-init-force` — uds init --force bypasses the self-adoption guard, warns, and installs.
   uds init --force 繞過自我採用防護、印出警告並照常安裝。
   `uds init -y --skills-location none --force` → exit 0; output has "--force was passed, continuing uds init", "Standards initialized successfully"
205. `r4b-self-adoption-check-refused` — uds check in a folder that is the UDS source repository is refused: exit 1 and says to use --force.
   uds check 在 UDS 原始碼 repository 的資料夾會被拒絕：以 1 結束並說明可用 --force。
   `uds check --offline` → exit 1; output has "Detected UDS source repo", "Override with --force"
206. `r4b-self-adoption-check-force` — uds check --force bypasses the self-adoption guard, warns, and runs the integrity check.
   uds check --force 繞過自我採用防護、印出警告並照常執行完整性檢查。
   `uds check --offline --force` → exit 0; output has "--force was passed, continuing uds check", "File Integrity" (+1)
207. `r4b-compile-init` — uds init --with-hooks sets up a project with the hook scripts (uds compile compiles only a standard whose hook script is in the project, XSPEC-482 R4c).
   uds init --with-hooks 建立含掛鉤腳本的專案（uds compile 只編譯掛鉤腳本在專案裡的標準，XSPEC-482 R4c）。
   `uds init -y --skills-location none --with-hooks` → exit 0; output has "Standards initialized successfully"
208. `r4b-compile-dry-run` — uds compile --dry-run prints the hook configuration it would write and writes nothing (init --with-hooks wrote a settings.json; it is removed first so "writes nothing" can be read back).
   uds compile --dry-run 印出將要寫入的 hook 設定，且不寫任何檔（init --with-hooks 已寫過 settings.json，先移除它，才能讀回「不寫任何檔」）。
   `uds compile --dry-run` → exit 0; output has ""PreToolUse"", ""command": "node scripts/hooks/validate-commit-msg.mjs"" (+1)
209. `r4b-compile-target` — uds compile --target claude-code writes the hooks into .claude/settings.json and keeps the settings that were already there.
   uds compile --target claude-code 把 hook 寫進 .claude/settings.json，並保留原有設定。
   `uds compile --target claude-code` → exit 0; output has "/Compiled \d+ enforcement standard\(s\) for claude-code/"
210. `r4b-compile-unknown-target` — uds compile --target with a platform it does not know exits 1 and names the supported one.
   uds compile --target 給不認得的平台會以 1 結束並指出支援的平台。
   `uds compile --target no-such-platform` → exit 1; output has "Unknown target: no-such-platform. Supported: claude-code"
211. `r4b-check-standard-fails` — uds check --standard <id> validates the project against that standard's physical spec and fails, naming what is missing.
   uds check --standard <id> 依該標準的實體規格驗證專案，不符時失敗並指出缺少的項目。
   `uds check --standard proj-layout` → exit 1; output has "Checking compliance with standard: proj-layout", "Validation Failed" (+1)
212. `r4b-check-standard-json-passes` — uds check --standard <id> --json prints the verdict as JSON and exits 0 when the project matches.
   uds check --standard <id> --json 以 JSON 印出判定，專案符合時以 0 結束。
   `uds check --standard proj-layout --json` → exit 0; output has ""success": true", "Project structure matches required schema."
213. `r4b-check-i18n-reports-violation` — uds check --i18n reports a canonical skill whose description is not English and exits 1.
   uds check --i18n 回報描述不是英文的標準技能，並以 1 結束。
   `uds check --i18n` → exit 1; output has "UDS i18n Lint", "canonical:description-must-be-ascii" (+1)
214. `r4b-check-i18n-json` — uds check --i18n --json prints the findings and their counts as JSON, and exits 1 on an error.
   uds check --i18n --json 以 JSON 印出發現與數量，有錯誤時以 1 結束。
   `uds check --i18n --json` → exit 1; output has ""errors": 1", ""rule": "canonical:description-must-be-ascii"" (+1)
215. `r4b-check-i18n-clean` — uds check --i18n finds no violation once the description is English, and exits 0.
   uds check --i18n 在描述改成英文後找不到違規，並以 0 結束。
   `uds check --i18n` → exit 0; output has "No i18n violations found."
216. `r4b-check-drift-init` — uds init sets up a project whose standards the next steps change.
   uds init 建立專案（後續步驟會改動其中的標準檔）。
   `uds init -y --skills-location none` → exit 0; output has "Standards initialized successfully"
217. `r4b-check-migrate` — uds check --migrate rebuilds the file hashes of a manifest that has none (an old manifest).
   uds check --migrate 為沒有檔案雜湊的舊版 manifest 重建雜湊。
   `uds check --offline --migrate` → exit 0; output has "Migrating to hash-based integrity checking", "to hash-based tracking" (+1)
218. `r4b-check-summary` — uds check --summary prints the compact status and counts the standard file that was edited.
   uds check --summary 印出精簡狀態，並計入被改過的標準檔。
   `uds check --offline --summary` → exit 0; output has "UDS Status Summary", "1 modified"
219. `r4b-check-diff` — uds check --diff shows the difference between the edited standard file and the original.
   uds check --diff 顯示被改過的標準檔與原版的差異。
   `uds check --offline --diff` → exit 0; output has "Diff for: .standards/anti-hallucination.ai.yaml", "+1: # tampered by the acceptance step" (+1)
220. `r4b-check-no-interactive` — uds check --no-interactive lists the edited file and the ways to restore it, without asking.
   uds check --no-interactive 列出被改過的檔與還原方式，且不詢問。
   `uds check --offline --no-interactive` → exit 0; output has "anti-hallucination.ai.yaml (modified)", "Actions available:" (+1)
221. `r4b-check-restore-missing` — uds check --restore-missing puts back a deleted standard file and leaves the edited one as it is.
   uds check --restore-missing 補回被刪掉的標準檔，被改過的檔維持原樣。
   `uds check --offline --restore-missing` → exit 0; output has "changelog.ai.yaml: Restored", "Restored 1 file(s)"
222. `r4b-check-restore` — uds check --restore puts the edited standard file back to the original.
   uds check --restore 把被改過的標準檔還原成原版。
   `uds check --offline --restore` → exit 0; output has "anti-hallucination.ai.yaml: Restored", "Restored 1 file(s)"
223. `r4b-check-shipped-standard-macos` (macos only) — uds check --standard commit-message --json runs the physical spec of a shipped standard found through the manifest, and passes once the config file it asks for exists.
   uds check --standard commit-message --json 執行隨套件出貨之標準的實體規格（經 manifest 找到），所需設定檔存在時通過。
   `uds check --standard commit-message --json` → exit 0; output has ""success": true", "Passed rule: commitlint_config_exists"
224. `r4b-check-shipped-standard-linux` (linux only) — uds check --standard commit-message --json runs the physical spec of a shipped standard found through the manifest, and passes once the config file it asks for exists.
   uds check --standard commit-message --json 執行隨套件出貨之標準的實體規格（經 manifest 找到），所需設定檔存在時通過。
   `uds check --standard commit-message --json` → exit 0; output has ""success": true", "Passed rule: commitlint_config_exists"
225. `r4b-check-standard-without-spec` — uds check --standard names a shipped standard that has no physical spec and says validation was skipped.
   uds check --standard 指定一個沒有實體規格的出貨標準時，說明已略過驗證。
   `uds check --standard anti-hallucination --json` → exit 0; output has ""skipped": true", "does not have a Physical Spec defined"
226. `r4b-uninstall-partial-init` — uds init sets up a project that also holds the adopter's own files (README.md, text in CLAUDE.md, a skill of their own).
   uds init 建立專案；專案裡另有採用者自己的檔案（README.md、CLAUDE.md 中的文字、自己寫的技能）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
227. `r4b-uninstall-dry-run` — uds uninstall --dry-run lists what it would remove and changes nothing.
   uds uninstall --dry-run 列出將要移除的項目，且不改任何檔。
   `uds uninstall --dry-run` → exit 0; output has "dry-run mode", "Remove: .standards/" (+2)
228. `r4b-uninstall-skills-only` — uds uninstall --skills-only --yes removes the UDS skills, keeps the skill the adopter wrote and the UDS skill file they edited, and leaves the standards and the integration files.
   uds uninstall --skills-only --yes 移除 UDS 技能，保留採用者自己寫的技能與被他改過的 UDS 技能檔，並留下標準與整合檔。
   `uds uninstall --skills-only --yes` → exit 0; output has "Uninstall complete", "Errors: 0" (+1)
229. `r4b-uninstall-integrations-only` — uds uninstall --integrations-only --yes removes the UDS block from CLAUDE.md and keeps the text around it, deletes the AGENTS.md UDS generated, and leaves the standards.
   uds uninstall --integrations-only --yes 移除 CLAUDE.md 的 UDS 區塊並保留區塊外的文字，刪除 UDS 產生的 AGENTS.md，並留下標準。
   `uds uninstall --integrations-only --yes` → exit 0; output has "Uninstall complete", "Errors: 0"
230. `r4b-uninstall-standards-only` — uds uninstall --standards-only --yes removes what UDS wrote into .standards/ and leaves the adopter's own files, the file they added there, and their skill.
   uds uninstall --standards-only --yes 移除 UDS 寫進 .standards/ 的檔，並留下採用者自己的檔案、他放進去的檔與他的技能。
   `uds uninstall --standards-only --yes` → exit 0; output has "Uninstall complete", "Removed: 1" (+1)
231. `r4b-uninstall-all-init` — uds init --with-hooks sets up a project whose .claude/settings.json already holds a hook of the adopter's own.
   uds init --with-hooks 建立專案；.claude/settings.json 原本就有採用者自己的 hook。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Enforcement hooks installed"
232. `r4b-uninstall-yes-everything` — uds uninstall --yes removes everything UDS installed (standards, skills, hooks and their scripts, integration files) and keeps the adopter's own files, skill, hook and the notes file they put in .standards/.
   uds uninstall --yes 移除 UDS 裝的全部內容（標準、技能、hook 與腳本、整合檔），並保留採用者自己的檔案、技能與 hook。
   `uds uninstall --yes` → exit 0; output has "Uninstall complete", "Errors: 0"
233. `r4b-uninstall-user-level-init` — uds init --skills-location user puts the skills in the user's home folder, not in the project.
   uds init --skills-location user 把技能裝進使用者的家目錄，而不是專案裡。
   `uds init -y --skills-location user --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
234. `r4b-uninstall-user-level-present` — Control: the user-level skills are in the home folder before the uninstall.
   對照：解除安裝前，使用者層的技能確實在家目錄裡。
   `{node} -e "const fs=require('fs'),p=require('path');const d=p.join(process.env.HOME||process.env.USERPROFILE,'.claude','skills');console.log('USER-SKILLS-LEFT='+(fs.existsSync(d)?fs.readdirSync(d).length:0))"` → exit 0; output has "/USER-SKILLS-LEFT=[1-9]/"
235. `r4b-uninstall-user-level-skipped` — uds uninstall --skills-only --dry-run says the user-level skills are skipped without --all, and removes nothing.
   uds uninstall --skills-only --dry-run 說明不加 --all 會略過使用者層技能，且不移除任何東西。
   `uds uninstall --skills-only --dry-run` → exit 0; output has "Skip: skills/claude-code [user] (user-level, use --all to include)", "Dry-run complete"
236. `r4b-uninstall-all-flag` — uds uninstall --all --yes also removes the skills installed in the user's home folder.
   uds uninstall --all --yes 連裝在使用者家目錄的技能一併移除。
   `uds uninstall --all --yes` → exit 0; output has "Uninstall complete", "skills/claude-code [user]"
237. `r4b-uninstall-user-level-gone` — The user-level skills are gone from the home folder after uds uninstall --all.
   uds uninstall --all 之後，家目錄裡的使用者層技能已不在。
   `{node} -e "const fs=require('fs'),p=require('path');const d=p.join(process.env.HOME||process.env.USERPROFILE,'.claude','skills');console.log('USER-SKILLS-LEFT='+(fs.existsSync(d)?fs.readdirSync(d).length:0))"` → exit 0; output has "USER-SKILLS-LEFT=0"
238. `r4b-update-init` — uds init sets up a Claude Code project (CLAUDE.md, AGENTS.md, skills) for the uds update steps.
   uds init 建立 Claude Code 專案（CLAUDE.md、AGENTS.md、技能），供 uds update 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
239. `r4b-update-standards-only` — uds update --standards-only brings the standards up to the installed version and leaves the integration files alone.
   uds update --standards-only 把標準更新到已安裝的版本，並且不動整合檔。
   `uds update --standards-only --yes --offline` → exit 0; output has "Updated", "standard files" (+1)
240. `r4b-update-regenerates-integration` — Without --standards-only the same update also regenerates the UDS block in CLAUDE.md and keeps the text around it.
   不加 --standards-only 時，同樣的更新也會重寫 CLAUDE.md 的 UDS 區塊，並保留區塊外的文字。
   `uds update --yes --offline` → exit 0; output has "Syncing integration files", "Integration files synced" (+1)
241. `r4b-update-integrations-only` — uds update --integrations-only regenerates the UDS block in CLAUDE.md and does not touch the standards.
   uds update --integrations-only 重寫 CLAUDE.md 的 UDS 區塊，且不動標準檔。
   `uds update --integrations-only --yes --offline` → exit 0; output has "Integration files updated successfully", "Files updated: CLAUDE.md"
242. `r4b-update-keeps-edited-standard` — A plain uds update on a project that is already up to date leaves an edited standard file as it is.
   已是最新版的專案執行一般的 uds update，會讓被改過的標準檔維持原樣。
   `uds update --yes --offline` → exit 0; output has "Standards are up to date."
243. `r4b-update-force` — uds update --force overwrites the edited standard file with the shipped one, ignoring the hash comparison.
   uds update --force 忽略雜湊比對，用隨套件出貨的版本覆蓋被改過的標準檔。
   `uds update --force --yes --offline` → exit 0; output has "forced update (--force)", "Reconciliation complete"
244. `r4b-update-sync-refs` — uds update --sync-refs rewrites the standards list in CLAUDE.md after a standard left the manifest.
   uds update --sync-refs 在標準自 manifest 移除後，重寫 CLAUDE.md 裡的標準清單。
   `uds update --sync-refs --yes --offline` → exit 0; output has "Syncing integration references", "Updated CLAUDE.md" (+1)
245. `r4b-update-debug` — uds update --debug prints how it decided which skills and commands are missing or outdated.
   uds update --debug 印出它如何判斷技能與指令缺少或過期。
   `uds update --yes --offline --debug` → exit 0; output has "Skills/Commands Detection Debug", "aiTools in manifest: ["claude-code"]" (+1)
246. `r4b-update-keeps-retired-standard` — uds update lists a standard file UDS wrote and no longer ships, and keeps it unless --prune is given.
   uds update 會列出 UDS 寫過但已不再出貨的標準檔，沒給 --prune 就保留它。
   `{node} prune-case.cjs {bin} update --yes --offline` → exit 0; output has "1 file(s) are no longer shipped by UDS", "retired-by-uds.ai.yaml" (+2)
247. `r4b-update-prune` — uds update --prune deletes the standard file UDS wrote and no longer ships.
   uds update --prune 刪除 UDS 寫過但已不再出貨的標準檔。
   `{node} prune-case.cjs {bin} update --yes --offline --prune` → exit 0; output has "will be removed", "Removing now (--prune)" (+1)
248. `r4b-update-locale` — uds update --skills --locale zh-tw reinstalls the skills in Traditional Chinese and records the locale.
   uds update --skills --locale zh-tw 以繁體中文重裝技能並記錄語系。
   `uds update --skills --locale zh-tw --yes --offline` → exit 0; output has "Updated Skills for 1 AI tools"
249. `r4b-update-with-hooks-ai-tool` — uds update --with-hooks --ai-tool codex installs the hook for Codex only, not for the tool the project already uses.
   uds update --with-hooks --ai-tool codex 只為 Codex 安裝 hook，不動專案原本使用的工具。
   `uds update --with-hooks --ai-tool codex --yes --offline` → exit 0; output has "codex: installed"
250. `r4b-update-with-hooks` — uds update --with-hooks installs the hooks that are missing for the detected tool and leaves the one that is already there.
   uds update --with-hooks 為偵測到的工具補裝缺少的 hook，並保留已經裝好的。
   `uds update --with-hooks --yes --offline` → exit 0; output has "claude-code: installed", "codex: already installed, not touched"
251. `r4b-update-claude-target-local` — uds update --claude-target local moves the UDS block from CLAUDE.md to CLAUDE.local.md and keeps the text around it.
   uds update --claude-target local 把 UDS 區塊從 CLAUDE.md 搬到 CLAUDE.local.md，並保留區塊外的文字。
   `uds update --claude-target local --yes --offline` → exit 0; output has "claude-code now targets CLAUDE.local.md"
252. `r4b-update-commands-init` — uds init in a Cursor project installs the slash commands next to the skills.
   uds init 在 Cursor 專案裡於技能旁安裝斜線指令。
   `uds init -y --skills-location project --format ai` → exit 0; output has "Standards initialized successfully", "commands to: Cursor"
253. `r4b-update-commands` — uds update --commands puts back a deleted slash command and an edited one.
   uds update --commands 補回被刪掉與被改過的斜線指令。
   `uds update --commands --yes --offline` → exit 0; output has "Updating slash commands", "commands for 1 AI tool(s): Cursor"
254. `r4b-update-beta-init` — uds init sets up a project for the uds update --beta steps.
   uds init 建立專案，供 uds update --beta 步驟使用。
   `uds init -y --skills-location none` → exit 0; output has "Standards initialized successfully"
255. `r4b-update-beta-ignored` — Control: without --beta, uds update ignores a newer beta on npm (the registry here says latest 6.0.0, beta 99.0.0-beta.1).
   對照：不加 --beta 時，uds update 不理會 npm 上較新的 beta（此處的 registry 替身回報 latest 6.0.0、beta 99.0.0-beta.1）。
   `{node} --require {work}/fake-npm.cjs {bin} update --yes` → exit 0; output has "Standards are up to date."
256. `r4b-update-beta` — uds update --beta reports the newer beta that npm has.
   uds update --beta 會回報 npm 上較新的 beta 版。
   `{node} --require {work}/fake-npm.cjs {bin} update --beta --yes` → exit 0; output has "New CLI version available", "Latest on npm: 99.0.0-beta.1"
257. `xspec475-tc-init` — uds init --output-lang traditional-chinese sets up a project for the commit-message steps of XSPEC-475.
   uds init --output-lang traditional-chinese 建立專案，供 XSPEC-475 的 commit 訊息步驟使用。
   `uds init -y --skills-location none --output-lang traditional-chinese` → exit 0; output has "Standards initialized successfully"
258. `xspec475-tc-option-english-types` — The installed traditional-chinese commit option lists English types with Chinese examples, not Chinese types.
   安裝後的繁中 commit 選項列出英文類型與中文範例，不再列中文類型。
   `uds simulate -s commit-message -i "feat(auth): 加入 OAuth2 登入"` → exit 0
259. `xspec475-tc-simulate-pass` — uds simulate -s commit-message passes an English type with a Chinese subject and a Chinese scope under the traditional-chinese option.
   uds simulate -s commit-message 在繁中選項下接受英文類型加中文主旨與中文 scope。
   `uds simulate -s commit-message -i "feat(認證): 新增部門端點"` → exit 0; output has "Simulation Passed"
260. `xspec475-tc-simulate-chinese-type` — uds simulate -s commit-message fails a Chinese type under the traditional-chinese option and says the type must be English.
   uds simulate -s commit-message 在繁中選項下判中文類型不合規並說明類型須為英文。
   `uds simulate -s commit-message -i "新增(認證): 加入 OAuth2 登入"` → exit 1; output has "does not comply", "Type "新增" is not one of: feat" (+1)
261. `xspec475-tc-simulate-scope-uppercase` — uds simulate -s commit-message still fails an uppercase scope under the traditional-chinese option.
   uds simulate -s commit-message 在繁中選項下仍判大寫 scope 不合規。
   `uds simulate -s commit-message -i "feat(Auth): 加入登入"` → exit 1; output has "Scope "Auth" breaks rule scope-lowercase"
262. `xspec475-simulate-option-file-chinese-type` — uds simulate -s commit-message accepts a Chinese type that an installed option file allows, with the option file's own example.
   uds simulate -s commit-message 接受已安裝選項檔允許的中文類型，連同選項檔自己的範例。
   `uds simulate -s commit-message -i "新增(認證): 加入 OAuth2 登入"` → exit 0; output has "Simulation Passed"
263. `xspec475-backups-init` — uds init sets up a Claude Code project for the backup steps of XSPEC-475.
   uds init 建立專案，供 XSPEC-475 的備份步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
264. `xspec475-backups-legacy-kept` — uds update --apply leaves the four .uds-backup-* folders of an older UDS in place and lists them.
   uds update --apply 不動舊版留在根目錄的四個 .uds-backup-* 並列出它們。
   `uds update --apply --yes --offline` → exit 0; output has "4 backup(s) from an older UDS are still in the project root and were NOT removed by the limit", ".uds-backup-2020-01-01T00-00-00-000Z-0001" (+2)
265. `xspec475-backups-removed-are-named` — uds update --apply names each backup the limit of five removes from .uds-backups/ (five already there, one made by the step before, one new: the two oldest go).
   uds update --apply 逐一點名上限從 .uds-backups/ 刪除的備份。
   `uds update --apply --yes --offline` → exit 0; output has "Removed 2 old backup(s) beyond the limit of 5 in .uds-backups/", "✕ .uds-backups/2020-02-01T00-00-00-000Z-0001" (+2)
266. `xspec475-waiting-field-not-found` — uds open-work waiting says no column was found, lists the headers it saw and how to declare a word.
   uds open-work waiting 說明找不到欄位、列出看到的表頭與如何宣告詞彙。
   `uds open-work waiting w.md --now 2026-10-05` → exit 1; output has "No column or label of this record is read as asked-at", "headers seen: "事項", "狀態", "何時問"" (+2)
267. `xspec475-waiting-declared-words` — uds open-work waiting --asked-at-word --waiting-for-word reads the project's own column names.
   uds open-work waiting --asked-at-word --waiting-for-word 讀得出專案自己的欄位名稱。
   `uds open-work waiting w.md --now 2026-10-05 --asked-at-word 何時問 --waiting-for-word 問什麼` → exit 0; output has "(asked 4d ago)"
268. `xspec475-next-action-declared-words` — uds open-work next-action --asked-at-word --waiting-for-word counts the row as waiting-on-reply.
   uds open-work next-action --asked-at-word --waiting-for-word 把該列算成 waiting-on-reply。
   `uds open-work next-action w.md --now 2026-10-05 --asked-at-word 何時問 --waiting-for-word 問什麼` → exit 0; output has "waiting-on-reply=1", "waiting for: 報價單; released by: 對方回信"
269. `xspec475-waiting-declared-in-project-yaml` — uds open-work waiting reads open_work.asked_at_words and waiting_for_words from uds.project.yaml.
   uds open-work waiting 讀取 uds.project.yaml 的 open_work.asked_at_words 與 waiting_for_words。
   `uds open-work waiting w.md --now 2026-10-05` → exit 0; output has "(asked 4d ago)"
270. `xspec475-release-manifest-mode` — uds release manifest runs in a project whose UDS manifest records release_mode manual and that has no release-config.yaml (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release manifest 在 UDS manifest 記錄 release_mode 為 manual 且沒有 release-config.yaml 的專案可執行（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release manifest --checksum 09aaab3e2dc189c016d6abe715bff440fff3a637e693d2d1c50b3200bf496a9d` → exit 0; output has "模式 manual 取自 .standards/manifest.json 的 options.release_mode", "找不到 .standards/release-config.yaml" (+1)
271. `xspec475-release-verify-manifest-mode` — uds release verify runs in manual mode taken from the manifest and verifies the artifact (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release verify 以取自 manifest 的 manual 模式執行並驗證 artifact（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release verify --artifact app.bin` → exit 0; output has "Manifest 驗證通過", "模式 manual 取自 .standards/manifest.json 的 options.release_mode" (+1)
272. `xspec475-release-verify-says-why` — uds release verify refuses with exit 2 and says release-config.yaml is missing and the manifest records ci-cd (run with --ui-lang zh-tw: uds release now follows the display language, XSPEC-482 R14b).
   uds release verify 以 2 拒絕，並說明缺 release-config.yaml 且 manifest 記錄 ci-cd（以 --ui-lang zh-tw 執行：uds release 現在依顯示語言輸出，XSPEC-482 R14b）。
   `uds --ui-lang zh-tw release verify` → exit 2; output has "verify 子命令僅在 manual 或 hybrid 模式下可用", "找不到 .standards/release-config.yaml" (+1)
273. `xspec475-spec-list-chinese-status` — uds spec list reads a status written as | 狀態 | Approved | or 狀態: Draft.
   uds spec list 讀得出以「| 狀態 | Approved |」或「狀態: Draft」寫的狀態。
   `uds spec list` → exit 0; output has "/^SPEC-010-table\s+approved\s+-\s+部門介面規格/", "/^SPEC-011-bold\s+draft\s+-\s+\[SPEC-011\] 登入規格/"
274. `xspec475-next-action-slash-command` — uds open-work next-action counts /work as a command, not as a missing path.
   uds open-work next-action 把 /work 算成指令，而不是找不到的路徑。
   `uds open-work next-action w.md` → exit 0; output has "named-unresolved=2 unnamed=0", "path-missing=0 not-resolvable=2"
275. `xspec475-run-warns-dropped-comment` — uds run --dry-run warns that YAML cut an unquoted command short inside a quote at a space and #, and does not print the dropped text.
   uds run --dry-run 警告 YAML 在引號中間於「空白加 #」處把未加引號的指令截斷，且不印出被丟掉的文字。
   `uds run build --dry-run` → exit 0; output has "uds.project.yaml 第 3 行：build 的值在「空白加 #」處被 YAML 截斷", "請用引號包住整個值"
276. `xspec475-run-comment-not-warned` — uds run --dry-run does not warn about a genuine trailing comment after a complete command, and the comment does not appear in the output.
   uds run --dry-run 對完整指令後面的真正行尾註解不警告，註解文字也不出現在輸出中。
   `uds run test --dry-run` → exit 0; output has "dotnet test Tests.csproj", "dry-run mode"
277. `xspec475-uninstall-init` — uds init sets up a project whose .claude/ holds only what UDS wrote, for the uninstall step of XSPEC-475.
   uds init 建立專案，.claude/ 只有 UDS 寫的東西，供 XSPEC-475 的 uninstall 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
278. `xspec475-uninstall-removes-empty-claude-dir` — uds uninstall leaves no empty .claude/ folder.
   uds uninstall 不留下空的 .claude/ 資料夾。
   `{node} uninstall-case.cjs {bin} uninstall --yes` → exit 0; output has "Uninstall complete", "CLAUDE-DIR-EXISTS=false"
279. `xspec475-apply-records-init` — uds init in a Claude Code and Cursor project installs skills and slash commands, for the apply-records step of XSPEC-475.
   uds init 在 Claude Code 加 Cursor 專案安裝技能與斜線指令，供 XSPEC-475 的 apply 紀錄步驟使用。
   `uds init -y --skills-location project --format ai` → exit 0; output has "Standards initialized successfully"
280. `xspec475-apply-records-skills-and-commands` — One uds update --apply leaves the manifest at the shipped skills and commands version with every name, and uds check no longer reports them as out of date.
   一次 uds update --apply 就讓 manifest 的技能與指令版本及名稱對齊，uds check 不再報過期。
   `{node} apply-case.cjs {bin}` → exit 0; output has "CHECK-BEFORE-REPORTS-OLD-VERSION=true", "APPLY-RAN=true" (+5)
281. `xspec475-stale-option-init` — uds init --output-lang traditional-chinese sets up a project for the stale-option steps of XSPEC-475.
   uds init --output-lang traditional-chinese 建立專案，供 XSPEC-475 的舊選項檔步驟使用。
   `uds init -y --skills-location none --output-lang traditional-chinese` → exit 0; output has "Standards initialized successfully"
282. `xspec475-stale-option-judged-by-current-rules` — uds simulate with an installed option file older than the CLI's judges by the current rules and says to run uds update --apply.
   uds simulate 遇到比 CLI 內建舊的選項檔時依現行規則判定，並提示執行 uds update --apply。
   `uds simulate -s commit-message -i "feat(user): 新增部門端點"` → exit 0; output has "Simulation Passed", "The installed option file "traditional-chinese" is version 1.0.0, older than the 2.0.0 this CLI ships" (+1)
283. `xspec475-spec-list-same-line-fields` — uds spec list reads a status written on the same line as another field, with a full-width or half-width bar.
   uds spec list 讀得出與另一個欄位寫在同一行的狀態（全形或半形分隔）。
   `uds spec list` → exit 0; output has "/^SPEC-002-acceptance-tests\s+draft\s+-\s+\[SPEC-002\] 驗收測試/", "/^SPEC-003-halfwidth\s+approved\s+-\s+半形分隔/"
284. `xspec475-recommended-init` — uds init sets up a project that lacks the recommended core standards, for the steps of XSPEC-475 R9.
   uds init 建立缺少建議 core 標準的專案，供 XSPEC-475 R9 的步驟使用。
   `uds init -y --skills-location none` → exit 0; output has "Standards initialized successfully"
285. `xspec475-recommended-in-plan` — uds update --plan lists the recommended core standards one by one with their install commands.
   uds update --plan 逐項列出建議安裝的 core 標準並附安裝指令。
   `uds update --plan --offline` → exit 0; output has "Recommended core standards, not installed (2)", "uds update --apply --add-standard turn-completion-integrity" (+2)
286. `xspec475-recommended-in-check` — uds check names the recommended core standards that are not installed.
   uds check 點名尚未安裝的建議 core 標準。
   `uds check` → exit 0; output has "2 recommended core standard(s) not installed (turn-completion-integrity, pipeline-security-gates)"
287. `xspec475-recommended-in-friction` — uds audit --friction has one LOW finding naming the recommended core standards with their install commands.
   uds audit --friction 有一筆 LOW 發現，點名建議安裝的 core 標準並附安裝指令。
   `uds audit --friction` → exit 0; output has "2 recommended core standard(s) not installed", "uds update --apply --add-standard pipeline-security-gates"
288. `xspec475-secret-management-points-at-psg` — The installed secret-management-standards is 1.1.0 and REQ-003 points at PSG-1 to PSG-3 of pipeline-security-gates.
   安裝後的 secret-management-standards 為 1.1.0，REQ-003 指向 pipeline-security-gates 的 PSG-1～PSG-3。
   `uds update --apply --yes --offline --add-standard secret-management-standards` → exit 0
289. `xspec482-relmode-init` — uds init sets up a project for the release-mode steps of XSPEC-482.
   uds init 建立專案，供 XSPEC-482 的發布模式步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
290. `xspec482-config-release-manual` — uds config --type release_mode: choosing Manual succeeds and writes release-config.yaml.
   uds config --type release_mode：選手動模式會成功並寫出 release-config.yaml。
   `{node} drive.cjs {bin} "[[\"Select release mode\", \"\\u001b[B\\r\"]]" config --type release_mode` → exit 0; output has "DRIVE-EXIT=0", "Configuration updated successfully"
291. `xspec482-init-interactive-manual` — Interactive uds init choosing Manual installs and writes release-config.yaml (a typed-answer driver stands in for the person).
   互動式 uds init 選手動模式：安裝成功並寫出 release-config.yaml（由輸入答案的小程式代替人）。
   `{node} drive.cjs {bin} "[[\"Select release mode\", \"\\u001b[B\\r\"]]" init` → exit 0; output has "DRIVE-EXIT=0", "Standards initialized successfully"
292. `xspec482-apply-init` — uds init sets up a project for the update --apply failure steps.
   uds init 建立專案，供 update --apply 失敗步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
293. `xspec482-apply-standard-fails` — uds update --apply exits 1 and lists the file when a standard cannot be written.
   uds update --apply 在標準檔寫不進去時結束碼為 1 並列出該檔。
   `uds update --apply --yes --offline` → exit 1; output has "Reconciliation completed with errors: 1 failed", "EACCES" (+3)
294. `xspec482-apply-again-completes` — Running uds update --apply again, with nothing failing, puts the file back.
   不再有失敗時再執行一次 uds update --apply，檔案就補回來。
   `uds update --apply --yes --offline` → exit 0; output has "Reconciliation complete"
295. `xspec482-apply-skill-fails` — A skills batch that fails names the skill folder and the cause, not "Unknown error".
   技能批次失敗時指出技能資料夾與原因，而不是「Unknown error」。
   `uds update --apply --yes --offline` → exit 1; output has "commit-standards: EACCES"
296. `xspec482-hook-init` — uds init sets up a git project with the pre-commit hook for the hook steps of XSPEC-482.
   uds init 建立含 pre-commit 掛鉤的 git 專案，供 XSPEC-482 的掛鉤步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
297. `xspec482-hook-blocks-edited-standard` — The pre-commit hook refuses a commit that edits an installed standard, says why, and git records nothing.
   pre-commit 掛鉤擋下修改已安裝標準的 commit、說明原因，git 沒有記錄任何 commit。
   `{node} edit-and-commit.cjs` → exit 0; output has "COMMIT-EXIT=1", "This commit is blocked: the UDS check found the issues listed above" (+2)
298. `xspec482-oldhook-init` — uds init sets up a git project, then the hook of UDS 6.11.0 is put in place.
   uds init 建立 git 專案，然後放入 UDS 6.11.0 的掛鉤。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
299. `xspec482-oldhook-plan` — uds update --plan lists the swap of the always-pass hook and writes nothing.
   uds update --plan 列出換掉永遠放行掛鉤的動作，且不寫任何檔案。
   `uds update --plan --offline` → exit 0; output has ".git/hooks/pre-commit: would replace the hook an older UDS wrote", "uds check 2>/dev/null || true"
300. `xspec482-oldhook-apply` — uds update --apply swaps the always-pass hook for the current one.
   uds update --apply 把永遠放行的掛鉤換成現行版本。
   `uds update --apply --yes --offline` → exit 0; output has ".git/hooks/pre-commit: replaced the hook an older UDS wrote"
301. `xspec482-oldhook-edited-kept` — An edited old hook is left alone and the always-pass line is named.
   被改過的舊掛鉤不動，並指出永遠放行的那一行。
   `uds update --apply --yes --offline` → exit 0; output has ".git/hooks/pre-commit line", "runs the UDS check and lets the commit through whatever it finds" (+1)
302. `xspec482-uninstall-init` — uds init sets up a project that uses Gemini CLI and OpenCode commands, with the 6.11.0 hook.
   uds init 建立使用 Gemini CLI 與 OpenCode 指令的專案，並放入 6.11.0 的掛鉤。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
303. `xspec482-uninstall-leaves-nothing` — uds uninstall removes the command folders and the empty tool folders above them, and the always-pass hook of an older UDS.
   uds uninstall 移除指令資料夾與其上層空的工具資料夾，以及舊版 UDS 的永遠放行掛鉤。
   `{node} -e "const fs=require('fs');const cp=require('child_process');const r=cp.spawnSync(process.execPath,[process.argv[1],'uninstall','--yes'],{encoding:'utf8',env:process.env});process.stdout.write((r.stdout||'')+(r.stderr||'')+'\\nUNINSTALL-EXIT='+r.status+'\\nGEMINI-DIR='+fs.existsSync('.gemini')+'\\nOPENCODE-DIR='+fs.existsSync('.opencode')+'\\nHOOK='+fs.existsSync('.git/hooks/pre-commit')+'\\n');" {bin}` → exit 0; output has "UNINSTALL-EXIT=0", "GEMINI-DIR=false" (+2)
304. `xspec482-compile-init` — uds init --with-hooks sets up a project with hook scripts for the compile steps.
   uds init --with-hooks 建立含掛鉤腳本的專案，供 compile 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Standards initialized successfully"
305. `xspec482-compile-keeps-user-hook` — uds compile keeps the user's own Edit hook and writes string matchers.
   uds compile 保留使用者自己的 Edit 掛鉤並寫出字串 matcher。
   `uds compile` → exit 0; output has "Compiled"
306. `xspec482-compile-no-scripts-init` — uds init without --with-hooks sets up a project that has no hook scripts.
   不帶 --with-hooks 的 uds init 建立沒有掛鉤腳本的專案。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
307. `xspec482-compile-skips-missing-scripts` — uds compile writes no entry for a hook script that is not in the project, and says which were skipped.
   uds compile 不為專案裡不存在的掛鉤腳本寫入項目，並說明略過了哪些。
   `uds compile` → exit 0; output has "Compiled 0 enforcement standard(s)", "hook script not found: scripts/hooks/" (+1)
308. `xspec482-fresh-init` — uds init sets up a project with Claude Code, Cursor, Gemini CLI and OpenCode for the preview steps.
   uds init 建立含 Claude Code、Cursor、Gemini CLI、OpenCode 的專案，供預覽步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
309. `xspec482-fresh-plan-no-changes` — A project uds init just made previews as "No changes needed" (no block to migrate).
   uds init 剛建好的專案預覽為「No changes needed」（沒有要遷移的區塊）。
   `uds update --plan --offline` → exit 0; output has "No changes needed"
310. `xspec482-fresh-plan-skills` — update --plan --skills calls the installation unchanged.
   update --plan --skills 把安裝判為沒有變更。
   `uds update --plan --skills --offline` → exit 0; output has "Summary: 0 installation(s) would be updated"
311. `xspec482-fresh-plan-commands` — update --plan --commands calls the installations unchanged, as the other two previews do.
   update --plan --commands 與另外兩種預覽一致，把安裝判為沒有變更。
   `uds update --plan --commands --offline` → exit 0; output has "/Summary: 0 installation\(s\) would be reinstalled, \d+ unchanged/"
312. `xspec482-rollback-init` — uds init sets up a project for the rollback steps.
   uds init 建立專案，供 rollback 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
313. `xspec482-rollback-newer-backup` — uds update --apply makes a backup next to the one an older UDS left.
   uds update --apply 在舊版 UDS 留下的備份旁做一份新備份。
   `uds update --apply --yes --offline` → exit 0; output has "Reconciliation complete", "Backup:"
314. `xspec482-rollback-names-older-backup` — uds update --rollback says the older backup cannot be joined to the series, lists it and names --from.
   uds update --rollback 說明舊備份無法串進系列、列出它並指出 --from。
   `uds update --rollback` → exit 0; output has "older backup(s) are not part of that series (it was made by an older UDS, which did not record what links one backup to the next", "uds update --rollback --from <backup>" (+1)
315. `xspec482-rollback-from-older-backup` — uds update --rollback --from restores the backup an older UDS made.
   uds update --rollback --from 還原舊版 UDS 做的備份。
   `uds update --rollback --from .uds-backup-2026-10-13T05-53-52-485Z-0001` → exit 0; output has "Rolling back from: .uds-backup-2026-10-13T05-53-52-485Z-0001", "Restored 1 file(s)"
316. `xspec482-json-init` — uds init sets up a project for the check --json steps.
   uds init 建立專案，供 check --json 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
317. `xspec482-json-compliant` — uds check --json prints a JSON document that says the project is compliant.
   uds check --json 印出一份 JSON，說明專案合規。
   `uds check --json --offline` → exit 0; output has ""compliant": true", ""initialized": true" (+1)
318. `xspec482-json-edited` — uds check --json names the edited standard and says the project is not compliant.
   uds check --json 指出被修改的標準並說明專案不合規。
   `uds check --json --offline` → exit 0; output has ""compliant": false", ".standards/testing.ai.yaml" (+1)
319. `xspec482-types-init` — uds init --with-hooks sets up the commit hook for the commit-type steps.
   uds init --with-hooks 建立提交掛鉤，供提交型別步驟使用。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Standards initialized successfully"
320. `xspec482-types-hook-accepts-security` — The commit hook accepts security(auth): ... as uds simulate does.
   提交掛鉤與 uds simulate 一樣接受 security(auth): ...。
   `{node} -e "const r=require('child_process').spawnSync(process.execPath,['scripts/hooks/validate-commit-msg.mjs','security(auth): rotate keys'],{encoding:'utf8'});process.stdout.write('HOOK-EXIT='+r.status+'\\n'+r.stderr);"` → exit 0; output has "HOOK-EXIT=0"
321. `xspec482-types-simulate-accepts-security` — uds simulate -s commit-message accepts security(auth): ... (the other half of the pair).
   uds simulate -s commit-message 接受 security(auth): ...（成對的另一半）。
   `uds simulate -s commit-message -i "security(auth): rotate keys"` → exit 0; output has "Simulation Passed"
322. `xspec482-outputlang-rejects` — uds init --output-lang with a value no option file exists for exits 1, lists the values and installs nothing.
   uds init --output-lang 給了沒有選項檔的值會以 1 結束、列出可用值、什麼都不安裝。
   `uds init -y --output-lang klingon` → exit 1; output has "Unsupported --output-lang "klingon". Supported: english, traditional-chinese, bilingual."
323. `xspec482-zhcn-bilingual` — A Simplified Chinese project with bilingual commits gets "English + 简体中文" and Simplified sentences.
   簡體中文專案選雙語提交時得到「英文 + 简体中文」與簡體句子。
   `uds init -y --locale zh-cn --output-lang bilingual --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
324. `xspec482-release-head-wording` — uds release verify says it compared the current HEAD.
   uds release verify 說明比對的是目前的 HEAD。
   `uds release verify` → exit 1; output has "commit mismatch: manifest has "deadbee", the current HEAD is ""
325. `xspec482-release-english` — uds release promote prints English under --ui-lang en.
   uds release promote 在 --ui-lang en 下印出英文。
   `uds --ui-lang en release promote 1.2.0` → exit 0; output has "This command records no promotion and creates no Git tag", "Next steps (you run them):"
326. `xspec482-release-zh-cn` — uds release promote prints Simplified Chinese under --ui-lang zh-cn.
   uds release promote 在 --ui-lang zh-cn 下印出簡體中文。
   `uds --ui-lang zh-cn release promote 1.2.0` → exit 0; output has "这个命令不会创建晋升记录，也不会创建 Git tag"
327. `xspec482-mcp-ping-and-tool-error` — The MCP server answers ping and reports a failed tool as an isError result.
   MCP 伺服器回應 ping，並把失敗的工具以 isError 結果回報。
   `uds mcp serve` → exit 0; output has "{"jsonrpc":"2.0","id":2,"result":{}}", ""isError":true" (+1)
328. `xspec482-noupdatecheck-init` — uds init sets up a project for the update-check steps.
   uds init 建立專案，供查版本步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
329. `xspec482-noupdatecheck-asks-nothing` — uds check with UDS_NO_UPDATE_CHECK=1 makes no request to the npm registry.
   UDS_NO_UPDATE_CHECK=1 時 uds check 不向 npm registry 發出請求。
   `uds check` → exit 0; output has "Standards initialized"
330. `xspec482-noupdatecheck-control` — Without UDS_NO_UPDATE_CHECK the same check does ask the registry (control: the request log works).
   不設 UDS_NO_UPDATE_CHECK 時同一個檢查會查 registry（對照：請求紀錄有效）。
   `uds check` → exit 0; output has "Standards initialized"
331. `xspec482-auditask-init` — uds init sets up a project for the audit --report step.
   uds init 建立專案，供 audit --report 步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
332. `xspec482-human-audit-report-asks` (needs a person 需人眼) — uds audit --report shows the whole report and asks before sending (answer n: nothing is sent).
   uds audit --report 先顯示完整報告並詢問才送出（回答 n：不會送出）。
   `uds audit --report` → exit 0
333. `xspec483-both-init` — uds init --format both installs the human and the AI copy of every standard (XSPEC-483).
   uds init --format both 同時安裝每份標準的人類版與 AI 版（XSPEC-483）。
   `uds init -y --skills-location project --format both` → exit 0; output has "Standards initialized successfully"
334. `std-md-carries-no-handwritten-date` (**new 新**) — The human (.md) copy of an installed standard has its version line and no hand-typed Last Updated line (dev-platform decision 972).
   安裝後的標準人類版（.md）有版本行、沒有手寫的 Last Updated 行（dev-platform 決策 972）。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.standards/checkin-standards.md`
335. `xspec483-both-plan-no-changes` — A project uds init --format both just made previews as "No changes needed", with no deletion of the AI copies (XSPEC-483 R1, R2).
   uds init --format both 剛建好的專案預覽為「No changes needed」，不刪除 AI 版（XSPEC-483 R1、R2）。
   `uds update --plan --offline` → exit 0; output has "No changes needed"
336. `xspec483-both-plan-restores-missing-copies` — update --plan on a --format both project plans to create a missing AI copy and a missing human copy, and deletes nothing (XSPEC-483 R1).
   update --plan 對 --format both 專案：缺少的 AI 版與人類版列為建立，不刪除任何檔案（XSPEC-483 R1）。
   `uds update --plan --offline` → exit 0; output has "Create (2):", ".standards/checkin-standards.ai.yaml" (+2)
337. `xspec483-both-apply-keeps-both-copies` — update --apply on a --format both project writes the missing copies back and keeps every .md and .ai.yaml (XSPEC-483 R3).
   update --apply 對 --format both 專案：把缺少的檔案補回，並保留每個 .md 與 .ai.yaml（XSPEC-483 R3）。
   `uds update --apply --yes --offline` → exit 0; output has "Reconciliation complete: 2 succeeded"
338. `xspec483-both-plan-clean-after-apply` — After that apply the --format both project previews as "No changes needed" again (XSPEC-483 R2).
   套用之後 --format both 專案再次預覽為「No changes needed」（XSPEC-483 R2）。
   `uds update --plan --offline` → exit 0; output has "No changes needed"
339. `xspec483-both-plan-follows-format-change` — Only a real change of format removes files: with the manifest saying ai, the plan lists the .md copies for deletion and keeps the .ai.yaml copies (XSPEC-483 R1).
   只有格式真的改變才會移除檔案：manifest 改成 ai 時，預覽把 .md 版列為刪除、保留 .ai.yaml 版（XSPEC-483 R1）。
   `uds update --plan --offline` → exit 0; output has "Delete (", ".standards/commit-message-guide.md"
340. `xspec486-yes-user-level-leaves-antigravity-out` — uds init --yes --skills-location user in an Antigravity project says Antigravity has no user-level skills folder, installs nothing for it and exits 0 (XSPEC-486 R2).
   在 Antigravity 專案執行 uds init --yes --skills-location user：說明 Antigravity 沒有使用者層級的 skills 資料夾、不為它安裝任何東西、結束碼 0（XSPEC-486 R2）。
   `uds init --yes --skills-location user` → exit 0; output has "no user-level skills folder"
341. `xspec486-config-antigravity-user-level-says-so` — uds config --type skills --ai-tool antigravity --skills-location user names the missing user-level folder and installs nothing (XSPEC-486 R2).
   uds config --type skills --ai-tool antigravity --skills-location user 說明沒有使用者層級資料夾、不安裝任何東西（XSPEC-486 R2）。
   `uds config --type skills --ai-tool antigravity --skills-location user` → exit 0; output has "no user-level skills folder"
342. `xspec486-config-antigravity-project-level-installs` — uds config --type skills --ai-tool antigravity --skills-location project installs the skills into .agents/skills (XSPEC-486 R1).
   uds config --type skills --ai-tool antigravity --skills-location project 把 skills 裝進 .agents/skills（XSPEC-486 R1）。
   `uds config --type skills --ai-tool antigravity --skills-location project` → exit 0; output has "Skills installed for Google Antigravity"
343. `xspec486-rel-init` — uds init --yes in a Claude Code + Gemini CLI project (the project the next step uses).
   在 Claude Code + Gemini CLI 專案執行 uds init --yes（下一步使用的專案）。
   `uds init --yes --skills-location project` → exit 0
344. `xspec486-plan-names-files-with-slash` — update --plan names a deleted skill folder and a deleted command file with / between the parts, as it does the standards (XSPEC-486 R4; this is the step that fails on Windows without the fix).
   update --plan 以 / 分隔路徑列出被刪掉的技能資料夾與指令檔，和標準檔一致（XSPEC-486 R4；沒有修正時在 Windows 上會失敗的就是這一步）。
   `uds update --plan --offline` → exit 0; output has ".claude/skills/commit-standards (skill not found on disk)", ".gemini/commands/ac-coverage.toml (command not found on disk)"
345. `hook-exit-codes-init` — uds init --with-hooks installs the dangerous-command and structured-logging hook scripts for the hook exit-code steps.
   uds init --with-hooks 安裝危險命令與結構化日誌 hook 腳本，供 hook 結束碼步驟使用。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Standards initialized successfully"
346. `hook-dangerous-cmd-blocks-with-exit-2` — The installed dangerous-command hook exits 2 on rm -rf /, exits 0 on rm -rf /tmp/x, and ignores a dangerous string in the description field.
   裝好的危險命令 hook 對 rm -rf / 以 2 結束，對 rm -rf /tmp/x 以 0 結束，且不理會 description 欄位裡的危險字串。
   `{node} -e "const r=(c,e)=>require('child_process').spawnSync(process.execPath,['scripts/hooks/check-dangerous-cmd.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:Object.assign({command:c},e)}),encoding:'utf8'});const a=r('rm -rf /'),b=r('rm -rf /tmp/x'),c=r('ls -la',{description:'rm -rf /'});process.stdout.write('BLOCK-EXIT='+a.status+'\\nCLEANUP-EXIT='+b.status+'\\nDESCRIPTION-EXIT='+c.status+'\\n'+a.stderr);"` → exit 0; output has "BLOCK-EXIT=2", "CLEANUP-EXIT=0" (+2)
347. `hook-logging-standard-exit-2` — The installed structured-logging hook exits 2 with its suggestion on stderr when the written content has console.log, and 0 when it has none.
   裝好的結構化日誌 hook 在寫入內容含 console.log 時以 2 結束並在 stderr 給出建議，沒有時以 0 結束。
   `{node} -e "const r=t=>require('child_process').spawnSync(process.execPath,['scripts/hooks/check-logging-standard.mjs'],{input:JSON.stringify({hook_event_name:'PostToolUse',tool_name:'Write',tool_input:{file_path:'src/a.ts',content:t}}),encoding:'utf8'});const a=r('console.log(1);'),b=r('const x = 1;');process.stdout.write('LOGGING-EXIT='+a.status+'\\nCLEAN-EXIT='+b.status+'\\n'+a.stderr);"` → exit 0; output has "LOGGING-EXIT=2", "CLEAN-EXIT=0" (+1)
348. `commit-msg-hook-forms-init` — uds init --with-hooks installs the commit-message hook script for the message-form steps.
   uds init --with-hooks 安裝提交訊息 hook 腳本，供訊息寫法步驟使用。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Standards initialized successfully"
349. `commit-msg-hook-checks-combined-flags` — The installed commit-message hook exits 2 on git commit -am wip and on --message=wip, and exits 0 on a message with a semicolon inside quotes and on -F.
   裝好的提交訊息 hook 對 git commit -am wip 與 --message=wip 以 2 結束，對引號內含分號的訊息與 -F 以 0 結束。
   `{node} -e "const q=String.fromCharCode(34),r=c=>require('child_process').spawnSync(process.execPath,['scripts/hooks/validate-commit-msg.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:{command:c}}),encoding:'utf8'});const a=r('git commit -am wip'),b=r('git commit --message=wip'),c=r('git commit -m '+q+'feat: a; b'+q),d=r('git commit -F msg.txt');process.stdout.write('COMBINED-EXIT='+a.status+'\\nLONG-EXIT='+b.status+'\\nSEMICOLON-EXIT='+c.status+'\\nFILE-EXIT='+d.status+'\\n'+a.stderr);"` → exit 0; output has "COMBINED-EXIT=2", "LONG-EXIT=2" (+3)
350. `update-both-scopes-init` — uds init in a Cursor project installs the skills and the slash commands for the --skills --commands steps.
   uds init 在 Cursor 專案裡安裝技能與斜線指令，供 --skills --commands 步驟使用。
   `uds init -y --skills-location project --format ai` → exit 0; output has "Standards initialized successfully"
351. `update-both-scopes-apply` — uds update --apply --yes --skills --commands --offline updates the Skills and the commands (both recorded versions move off 6.11.0, a deleted skill file and a deleted command come back).
   uds update --apply --yes --skills --commands --offline 同時更新技能與指令（兩個記錄的版本都離開 6.11.0，被刪的技能檔與指令都補回）。
   `uds update --apply --yes --skills --commands --offline` → exit 0; output has "Updating Skills for all AI Agents", "Updating slash commands for all AI Agents"
352. `update-both-scopes-apply-swapped` — The same with the flags in the other order, --commands --skills.
   旗標順序對調（--commands --skills）結果相同。
   `uds update --apply --yes --commands --skills --offline` → exit 0; output has "Updating Skills for all AI Agents", "Updating slash commands for all AI Agents"
353. `update-both-scopes-no-apply` — uds update --skills --commands --offline (no --apply) updates the Skills and the commands too.
   uds update --skills --commands --offline（不加 --apply）同樣更新技能與指令。
   `uds update --skills --commands --offline` → exit 0; output has "Updating Skills for all AI Agents", "Updating slash commands for all AI Agents"
354. `std-hook-entry-test-rule` — The installed mock-boundary standard requires a blocking hook to be tested through the host's own entry and carries the per-host block signals.
   安裝後的 mock-boundary 標準要求攔截型 hook 照宿主的入口測，並附各宿主的擋下訊號表。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.standards/mock-boundary.ai.yaml`
355. `skills-prune-init` — uds init in a Cursor project installs the skills the prune and link steps read back.
   uds init 在 Cursor 專案裡安裝技能，供修剪與連結步驟讀回。
   `uds init -y --skills-location project --format ai` → exit 0; output has "Standards initialized successfully"
356. `skills-prune-update-drops-record` — uds update --apply --yes --skills deletes a skill file the package no longer ships and drops its skillHashes record.
   uds update --apply --yes --skills 刪掉套件不再出貨的 skill 檔，並移除它在 skillHashes 的紀錄。
   `uds update --apply --yes --skills --offline` → exit 0; output has "Updating Skills for all AI Agents"
357. `skills-prune-check-reports-no-missing` — uds check after that update reports no missing skill file and does not name the deleted one.
   該次更新之後 uds check 不報任何遺失的 skill 檔，也不提被刪掉的那一個。
   `uds check --offline` → exit 0; output has "Skills File Integrity", "0 modified, 0 missing"
358. `dev-workflow-guide-links-resolve` — The installed dev-workflow-guide skill links its sibling file relatively and the repository documents by their GitHub address.
   安裝後的 dev-workflow-guide 以相對連結指向同資料夾檔案，其餘 repo 文件用 GitHub 位址。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.cursor/skills/dev-workflow-guide/SKILL.md`, `.cursor/skills/dev-workflow-guide/workflow-phases.md`
359. `skills-installed-links-rewritten` — An installed skill points at repository documents by their GitHub address and at its sibling skills relatively.
   安裝後的 skill 以 GitHub 位址指向 repo 文件，以相對連結指向同批安裝的兄弟 skill。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.cursor/skills/ac-coverage/SKILL.md`, `.cursor/skills/project-structure-guide/SKILL.md`, `.cursor/skills/checkin-assistant/guide.md`, `.cursor/skills/documentation-guide/readme-template.md`
360. `commands-installed-links-rewritten` — An installed slash command points at repository documents by their GitHub address and at the other commands relatively.
   安裝後的斜線指令以 GitHub 位址指向 repo 文件，以相對連結指向同資料夾的其他指令。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.cursor/commands/ac-coverage.md`, `.cursor/commands/guide.md`, `.cursor/commands/sdd-retro.md`
361. `commands-gemini-links-init` — uds init in a project with GEMINI.md installs the Gemini CLI commands the next step reads back.
   uds init 在有 GEMINI.md 的專案裡安裝 Gemini CLI 指令，供下一步讀回。
   `uds init -y --skills-location none --format ai` → exit 0; output has "Standards initialized successfully"
362. `commands-gemini-links-rewritten` — An installed Gemini CLI command (TOML) has GitHub addresses for repository documents and for the other commands, and keeps its TOML shape.
   安裝後的 Gemini CLI 指令（TOML）以 GitHub 位址指向 repo 文件與其他指令，且保有 TOML 結構。
   `(read the files; no command | 讀檔，不執行指令)` → reads `.gemini/commands/check.toml`
363. `ghost-standard-init` — uds init --agents-md in a Cursor project writes AGENTS.md and a manifest whose standards all resolve.
   uds init --agents-md 在 Cursor 專案寫出 AGENTS.md，且 manifest 的標準都對得上。
   `uds init -y --skills-location project --format ai --agents-md` → exit 0; output has "Standards initialized successfully"
364. `ghost-standard-control-ticks-synced` — Control: with every manifest entry resolvable, uds check ticks the AGENTS.md sync line.
   對照：manifest 條目都對得上時，uds check 為 AGENTS.md 同步行打勾。
   `uds check --offline` → exit 0; output has "AGENTS.md Standards Sync", "✓ AGENTS.md standards synced"
365. `ghost-standard-named-not-ticked` — With a manifest entry no installed standard matches, uds check names it under a warning mark instead of ticking AGENTS.md synced.
   manifest 有一個對不上任何已安裝標準的條目時，uds check 以警告記號點名它，不再為 AGENTS.md 打勾。
   `uds check --offline` → exit 0; output has "⚠ AGENTS.md standards synced", "Manifest entries that match no installed standard (1)" (+1)
366. `hook-scripts-update-init` — uds init --with-hooks installs the hook scripts the update steps then replace, roll back and keep.
   uds init --with-hooks 安裝 hook 腳本，供後面的更新步驟替換、還原與保留。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Standards initialized successfully"
367. `hook-scripts-update-apply-replaces` — uds update --apply --yes replaces the unmodified 6.14.0 dangerous-command script, says where the backup is, and the project's script now blocks.
   uds update --apply --yes 替換沒人改過的 6.14.0 危險命令腳本、說出備份位置，專案裡的腳本從此會擋。
   `uds update --apply --yes --offline` → exit 0; output has "replaced 1 out-of-date hook script(s) in scripts/hooks/: check-dangerous-cmd.mjs", "Backup: .uds-backups/"
368. `hook-scripts-update-backup-holds-original` — The backup that step took holds the original script byte for byte, and the replaced script exits 2 on rm -rf /.
   該步驟建立的備份逐位元組保存原本的腳本，而換上的腳本對 rm -rf / 以 2 結束。
   `{node} -e "const fs=require('fs'),path=require('path'),cp=require('child_process');const root='.uds-backups';const ids=fs.existsSync(root)?fs.readdirSync(root).filter(n=>fs.existsSync(path.join(root,n,'backup-manifest.json'))):[];const hooks=ids.filter(n=>JSON.parse(fs.readFileSync(path.join(root,n,'backup-manifest.json'),'utf8')).label==='hooks');const f=hooks.length?path.join(root,hooks[0],'scripts','hooks','check-dangerous-cmd.mjs'):null;const old=f&&fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';const r=cp.spawnSync(process.execPath,['scripts/hooks/check-dangerous-cmd.mjs'],{input:JSON.stringify({hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:{command:'rm -rf /'}}),encoding:'utf8'});process.stdout.write('HOOK-BACKUPS='+hooks.length+'\\nBACKUP-HAS-ORIGINAL='+old.includes('Exit code: 0 = safe, 1 = dangerous')+'\\nBLOCK-EXIT='+r.status+'\\n');"` → exit 0; output has "HOOK-BACKUPS=1", "BACKUP-HAS-ORIGINAL=true" (+1)
369. `hook-scripts-update-rollback-restores` — uds update --rollback puts the original script back.
   uds update --rollback 把原本的腳本放回去。
   `uds update --rollback` → exit 0; output has "Rollback successful"
370. `hook-scripts-update-keeps-edited` — uds update --apply --yes keeps a script the adopter edited, names it, and does not touch it.
   uds update --apply --yes 保留採用者改過的腳本、點名它，並且不動它。
   `uds update --apply --yes --offline` → exit 0; output has "were kept: check-dangerous-cmd.mjs"
371. `hook-scripts-update-plain-replaces` — Plain uds update (no flags) replaces the unmodified old script too.
   不加任何旗標的 uds update 也會替換沒人改過的舊腳本。
   `uds update --yes --offline` → exit 0; output has "replaced 1 out-of-date hook script(s) in scripts/hooks/: check-dangerous-cmd.mjs"
372. `hook-scripts-update-force-backs-up-edit` — uds update --with-hooks --force copies the edited script to .uds-backups/ before it overwrites it, and prints where.
   uds update --with-hooks --force 在覆蓋改過的腳本之前先把它複製進 .uds-backups/，並印出位置。
   `uds update --with-hooks --force --ai-tool claude-code --yes --offline` → exit 0; output has "overwrote 1 edited hook script", "Backup: .uds-backups/"
373. `retired-standard-init` — A project that still holds the open-work-tracking standard (an older UDS installed it): set it up.
   仍持有 open-work-tracking 標準的專案（舊版 UDS 裝的）：先建立。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
374. `retired-standard-apply-removes-it` — uds update --apply removes the open-work-tracking file, does not install the optional open-work skill, and leaves no name of the standard in the manifest or CLAUDE.md.
   uds update --apply 移除 open-work-tracking 檔案、不裝選用的 open-work 技能，manifest 與 CLAUDE.md 都不留標準的名字。
   `uds update --apply --yes --offline` → exit 0; output has "UDS no longer ships this file", "Reconciliation complete"
375. `retired-standard-check-clean` — uds check then has nothing to warn about: no entry that matches no installed standard.
   之後 uds check 沒有任何警告：沒有對不到已裝標準的條目。
   `uds check --ci --offline` → exit 0; output has "Project is compliant with standards"
376. `retired-standard-rollback-restores-it` — uds update --rollback brings the open-work-tracking file and its manifest entry back.
   uds update --rollback 把 open-work-tracking 檔案與 manifest 條目放回去。
   `uds update --rollback --yes` → exit 0; output has "Rollback successful"
377. `init-shared-cause-printed-once-macos` (macos only) — uds init in a folder it cannot write into prints the folder error once with the number of files it hit and the first three names, not once per file.
   uds init 在寫不進去的資料夾裡，同一個資料夾錯誤只印一次，並附上受影響的檔案數與前三個檔名，不再每個檔案各印一行。
   `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project` → exit 1; output has "Could not create the folder", "permission denied (EACCES)" (+2)
378. `init-shared-cause-printed-once-linux` (linux only) — uds init in a folder it cannot write into prints the folder error once with the number of files it hit and the first three names, not once per file.
   uds init 在寫不進去的資料夾裡，同一個資料夾錯誤只印一次，並附上受影響的檔案數與前三個檔名，不再每個檔案各印一行。
   `{node} --require {work}/read-only-project.cjs {bin} init --yes --skills-location project` → exit 1; output has "Could not create the folder", "permission denied (EACCES)" (+2)
379. `check-ci-refs-init` — uds init sets up a project whose CLAUDE.md points at the standards it installed (the project the next two steps use).
   uds init 建立專案，CLAUDE.md 指向它裝的標準（後兩個步驟使用的專案）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
380. `check-ci-refs-clean` — uds check --ci exits 0 while every file CLAUDE.md points at is on disk.
   CLAUDE.md 指到的檔案都在時，uds check --ci 結束碼為 0。
   `uds check --ci --offline` → exit 0; output has "Project is compliant with standards"
381. `check-ci-refs-broken` — uds check --ci exits 1 when CLAUDE.md points at a standard file that is not on disk, and names the path.
   CLAUDE.md 指向磁碟上不存在的標準檔時，uds check --ci 結束碼為 1，並指出該路徑。
   `uds check --ci --offline` → exit 1; output has ".standards/self-review-protocol.ai.yaml", "do not exist"
382. `check-ci-commands-init` — uds init installs the slash commands for the OpenCode agent (an AGENTS.md makes it appear) and records a hash for each (the project the next two steps use).
   uds init 為 OpenCode 安裝斜線指令並為每個記下雜湊（後兩個步驟使用的專案）。
   `uds init -y --skills-location project` → exit 0; output has "Standards initialized successfully"
383. `check-ci-commands-clean` — uds check --ci exits 0 while every installed command file is covered by a hash.
   每個已安裝的指令檔都有雜湊時，uds check --ci 結束碼為 0。
   `uds check --ci --offline` → exit 0; output has "Project is compliant with standards"
384. `check-ci-commands-untracked` — uds check --ci exits 1 when an installed command file is covered by no hash, and names the file.
   有已安裝的指令檔沒有任何雜湊時，uds check --ci 結束碼為 1，並指出該檔。
   `uds check --ci --offline` → exit 1; output has "covered by no hash", "opencode/uds-acceptance-extra.md"
385. `init-format-both-lists-options-under-options` — uds init --format both lists every option copy under .standards/options/ in CLAUDE.md, and uds check --ci then exits 0.
   uds init --format both 在 CLAUDE.md 把每個選項副本列在 .standards/options/ 之下，之後 uds check --ci 結束碼為 0。
   `uds init -y --skills-location project --format both` → exit 0; output has "Standards initialized successfully"
386. `format-both-check-ci-exits-0` — uds check --ci exits 0 on a --format both project: every path CLAUDE.md lists is on disk.
   --format both 專案的 uds check --ci 結束碼為 0：CLAUDE.md 列的每個路徑都在磁碟上。
   `uds check --ci --offline` → exit 0; output has "Project is compliant with standards"
387. `issue297-init` — uds init sets up a Claude Code project for the unclosed-marker steps.
   uds init 建立 Claude Code 專案，供未收尾標記的步驟使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
388. `issue297-unclosed-refused` — uds update --apply refuses a CLAUDE.md whose UDS block has START but no END: exit 1, no second block, the unclosed line is named.
   CLAUDE.md 的 UDS 區塊只有 START 沒有 END 時，uds update --apply 拒絕寫入：結束碼 1、沒有多出第二個區塊、指出沒收尾的那一行。
   `uds update --apply --yes --offline` → exit 1; output has "UDS markers damaged, will not be written", "on line 4 has no matching" (+1)
389. `optional-skills-init` — uds init installs the ordinary skills and leaves the optional open-work skill out (the project the next steps use).
   uds init 安裝一般技能，不裝選用的 open-work 技能（後續步驟使用的專案）。
   `uds init -y --skills-location project --format ai` → exit 0; output has "Standards initialized successfully"
390. `optional-skills-plan-names-it` — uds update --plan does not plan the optional skill, and says it is optional and how to add it.
   uds update --plan 不規劃選用技能，並說明它是選用及如何加裝。
   `uds update --plan --offline` → exit 0; output has "Optional skills", "uds update --add-skill open-work"
391. `optional-skills-add-skill` — uds update --add-skill open-work installs the skill into the project's tool folder now and records the choice in the manifest.
   uds update --add-skill open-work 立即把技能裝進專案的工具資料夾，並把選擇記進 manifest。
   `uds update --add-skill open-work --offline` → exit 0; output has "added open-work (open-work-assistant)", "skills.extra"
392. `optional-skills-add-survives-apply` — uds update --apply --yes --skills keeps the skill that was added.
   uds update --apply --yes --skills 保留已加裝的技能。
   `uds update --apply --yes --skills --offline` → exit 0; output has "Remove it: uds update --remove-skill open-work"
393. `optional-skills-remove-skill` — uds update --remove-skill commit deletes that skill from the project's tool folder and records it as excluded; the other skills stay.
   uds update --remove-skill commit 把該技能從專案工具資料夾刪除並記為排除；其他技能不動。
   `uds update --remove-skill commit --offline` → exit 0; output has "removed commit (commit-standards)", "skills.excluded"
394. `optional-skills-remove-stays-removed` — uds update --apply --yes --skills does not bring the removed skill back, and --plan does not plan it.
   uds update --apply --yes --skills 不會把已移除的技能裝回，--plan 也不規劃它。
   `uds update --apply --yes --skills --offline` → exit 0; output has "removed by this project"
395. `optional-skills-unknown-name` — uds update --add-skill with a name UDS does not ship exits 1 and lists the names that work.
   uds update --add-skill 帶 UDS 沒有的名稱時結束碼為 1，並列出可用名稱。
   `uds update --add-skill no-such-skill --offline` → exit 1; output has "Unknown skill 'no-such-skill'", "open-work (open-work-assistant)" (+1)
396. `issue302-init` — uds init sets up a project (the project the next two steps use).
   uds init 建立專案（後續兩步使用）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
397. `issue302-audit-retired` — uds audit on a project whose manifest still lists the retired open-work-tracking says it is no longer shipped, not that it is missing.
   manifest 仍列著已退役的 open-work-tracking 時，uds audit 說它已不再出貨，而不是說檔案遺失。
   `uds audit --health --offline` → exit 0; output has "no longer shipped by UDS"
398. `issue302-check-zh-headings` — uds check in Traditional Chinese prints its headings in Chinese and calls the product Development standards.
   繁體中文的 uds check 標題是中文，產品名是「開發」標準。
   `uds --ui-lang zh-tw check --offline` → exit 0; output has "通用開發標準 - 檢查", "Skills 檔案完整性"
399. `beta2-6161-init` — uds init sets up a project (the project the next steps use).
   uds init 建立專案（後續各步使用）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
400. `beta2-6161-retired-check` — uds check on a project whose manifest still lists the retired open-work-tracking calls it retired, names uds update --apply, and does not count it as a missing standard.
   manifest 仍列著已退役的 open-work-tracking 時，uds check 說它已退役、指名 uds update --apply，且不把它算成缺項。
   `uds check --offline` → exit 0; output has "Retired standards still listed in the manifest (1), not counted above: open-work-tracking", "`uds update --apply` removes them from the manifest"
401. `beta2-6161-retired-removed` — the command uds check named, uds update --apply, removes the retired standard from the manifest and deletes its leftover file.
   uds check 指名的 uds update --apply 會把已退役的標準從 manifest 移除，並刪除遺留的檔案。
   `uds update --apply --yes --offline` → exit 0; output has "UDS no longer ships this file"
402. `beta2-6161-zh-check-body` — uds check in Traditional Chinese prints the body in Chinese: no English sentence under the headings, and the AGENTS.md line is ticked with the word synced.
   繁體中文的 uds check 內文是中文：標題底下沒有英文句子，AGENTS.md 那行是勾號配「已同步」。
   `uds --ui-lang zh-tw check --offline` → exit 0; output has "所有 Skills 檔案完整", "所有 UDS 區塊完整" (+4)
403. `beta2-6161-hook-plan` — uds update --plan --skills lists the swap of the old pre-commit hook that lets every commit through, writes nothing, and ends with the command that does it.
   uds update --plan --skills 列出舊的、讓每個 commit 通過的 pre-commit 掛鉤的更換，不寫任何東西，並以會執行它的指令結尾。
   `uds update --plan --skills --offline` → exit 0; output has ".git/hooks/pre-commit: would replace the hook an older UDS wrote", "Run `uds update --apply --yes --skills` to apply."
404. `beta2-6161-hook-apply` — uds update --apply --yes --skills replaces the old hook with the one that runs check --ci.
   uds update --apply --yes --skills 把舊掛鉤換成執行 check --ci 的新掛鉤。
   `uds update --apply --yes --skills --offline` → exit 0; output has ".git/hooks/pre-commit: replaced the hook an older UDS wrote"
405. `beta2-6161-older-cli-refuses` — uds update --apply in a project recorded as installed by UDS 99.0.0 (newer than this uds) exits 1, says which UDS installed it and how to upgrade, and writes nothing: a deleted standard is not restored and the recorded version stays.
   專案記錄為由 UDS 99.0.0（比這個 uds 新）安裝時，uds update --apply 結束碼為 1、說明是哪個 UDS 安裝與如何升級，且不寫任何東西：刪掉的標準不會被補回，記錄的版本不變。
   `uds update --apply --yes --offline` → exit 1; output has "installed by UDS 99.0.0", "(older)" (+2)
406. `beta2-6161-older-cli-plan` — uds update --plan in that project still runs: it warns first, prints the plan and exits 0, and still writes nothing.
   在該專案 uds update --plan 仍會執行：先警告、印出計畫、結束碼 0，且仍不寫任何東西。
   `uds update --plan --offline` → exit 0; output has "installed by UDS 99.0.0", "Reconciliation Plan"
407. `beta2-6161-older-cli-check` — uds check in that project says this uds is the older one, and does not suggest --apply.
   在該專案 uds check 說這個 uds 才是舊的，且不建議 --apply。
   `uds check --offline` → exit 0; output has "is older than the version this project uses (99.0.0)"
408. `beta2-6161-allow-downgrade` — uds update --apply --yes --allow-downgrade goes ahead in that project, restores the deleted standard and records this uds's version.
   uds update --apply --yes --allow-downgrade 在該專案照做：補回刪掉的標準，並記錄這個 uds 的版本。
   `uds update --apply --yes --allow-downgrade --offline` → exit 0; output has "--allow-downgrade is on"
409. `beta2-6161-allow-downgrade-config` — uds config --type format --yes --allow-downgrade goes ahead in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on.
   專案記錄為由 UDS 99.0.0 安裝時，uds config --type format --yes --allow-downgrade 照做，並說 --allow-downgrade 已開啟。
   `uds config --type format --yes --allow-downgrade` → exit 0; output has "--allow-downgrade is on"
410. `beta2-6161-allow-downgrade-configure` — uds configure --type format --yes --allow-downgrade goes ahead in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on.
   專案記錄為由 UDS 99.0.0 安裝時，uds configure --type format --yes --allow-downgrade 照做，並說 --allow-downgrade 已開啟。
   `uds configure --type format --yes --allow-downgrade` → exit 0; output has "--allow-downgrade is on"
411. `beta2-6161-allow-downgrade-check-restore` — uds check --restore-missing --allow-downgrade restores a deleted standard in a project recorded as installed by UDS 99.0.0, and says --allow-downgrade is on.
   專案記錄為由 UDS 99.0.0 安裝時，uds check --restore-missing --allow-downgrade 補回刪掉的標準，並說 --allow-downgrade 已開啟。
   `uds check --restore-missing --allow-downgrade` → exit 0; output has "--allow-downgrade is on", "Restored 1 file(s)"
412. `git-commit-msg-hook-init` — uds init in a git project installs git's commit-msg hook (the project the next steps use).
   uds init 在 git 專案裡安裝 git 的 commit-msg hook（後續步驟使用的專案）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully", "Installed the git commit-msg hook"
413. `git-commit-msg-hook-check-refuses-bad` — uds check --commit-msg exits 1 on a malformed message and names it.
   uds check --commit-msg 對格式不合的訊息以 1 結束並指名該訊息。
   `uds check --commit-msg MSG-BAD` → exit 1; output has "Invalid commit message format: "fixed stuff"", "Expected: <type>(<scope>): <subject>"
414. `git-commit-msg-hook-judges` — uds check --commit-msg exits 0 on a well-formed message and on a merge subject git writes itself, and 1 on a malformed one.
   uds check --commit-msg 對格式正確的訊息與 git 自己產生的 merge 主旨以 0 結束，對格式不合的以 1 結束。
   `{node} -e "const cp=require('child_process'),fs=require('fs'),bin=process.argv[1];const j=(t)=>{fs.writeFileSync('MSG',t);return cp.spawnSync(process.execPath,[bin,'check','--commit-msg','MSG'],{encoding:'utf8'});};const g=j('feat(auth): add token refresh\\n'),m=j('Merge branch side\\n'),b=j('fixed stuff\\n');process.stdout.write('GOOD-EXIT='+g.status+'\\nMERGE-EXIT='+m.status+'\\nBAD-EXIT='+b.status+'\\n'+b.stderr);" {bin}` → exit 0; output has "GOOD-EXIT=0", "MERGE-EXIT=0" (+2)
415. `git-commit-msg-hook-update-off` — uds update --no-git-hooks removes the hook UDS installed and records that the project does not want it.
   uds update --no-git-hooks 移除 UDS 安裝的 hook，並記錄這個專案不要它。
   `uds update --no-git-hooks --yes --offline` → exit 0; output has "Removed the git commit-msg hook"
416. `git-commit-msg-hook-update-on` — uds update --git-hooks turns the hook back on and clears the record.
   uds update --git-hooks 重新開啟 hook 並清除記錄。
   `uds update --git-hooks --yes --offline` → exit 0; output has "Installed the git commit-msg hook"
417. `git-commit-msg-hook-update-hint` — uds update does not install the commit-msg hook into a project that has none; it prints how to turn it on and how to stop being asked.
   uds update 不會把 commit-msg hook 裝進沒有它的專案，只印出如何開啟與如何不再提示。
   `uds update --yes --offline` → exit 0; output has "This project has no git commit-msg hook", "Turn it on: uds update --git-hooks" (+1)
418. `git-commit-msg-hook-init-off` — uds init --no-git-hooks installs no commit-msg hook and records the choice in the manifest.
   uds init --no-git-hooks 不安裝 commit-msg hook，並把選擇記在 manifest。
   `uds init -y --skills-location project --mode skills --format ai --no-git-hooks` → exit 0; output has "Standards initialized successfully", "git commit-msg hook: off"
419. `sec-findings-ranks-confirmed-only` — uds security check-findings accepts a report whose only severity is on a confirmed finding, ranks that finding and keeps the refuted one apart.
   uds security check-findings 接受只有已確認發現帶嚴重度的報告，只排序該發現，並把被推翻的另列。
   `uds security check-findings report.json` → exit 0; output has "1 confirmed, 1 unverified, 1 refuted", "1. [high] F-1" (+2)
420. `sec-findings-refuses-severity-on-unverified` — uds security check-findings refuses a severity on an unverified finding and names the finding.
   uds security check-findings 拒絕待驗證發現上的嚴重度，並點名該發現。
   `uds security check-findings report.json` → exit 1; output has "SF-002 F-2:", "1 violation(s)"
421. `std-verification-evidence-non-author` — The shipped verification-evidence standard is 1.4.0 and carries the non-author rules VE-013 to VE-020.
   套件附的 verification-evidence 標準為 1.4.0，含非作者裁決規則 VE-013 至 VE-020。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/verification-evidence.ai.yaml`, `{shipped}/core/verification-evidence.md`
422. `std-test-governance-held-out` — The shipped test-governance standard is 1.3.0 and requires held-out tests split by behavior family when a generator sees tests.
   套件附的 test-governance 標準為 1.3.0，要求生成者看得到測試時另留依行為類別切分的保留測試。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/test-governance.ai.yaml`, `{shipped}/core/test-governance.md`
423. `hooks-trust-boundary-init` — uds init --with-hooks tells you a project hook can be overridden by a mod you install and points to managed settings (DEC-129).
   uds init --with-hooks 告知專案層 hook 可被你自己裝的 mod 推翻，並指向受管設定（DEC-129）。
   `uds init -y --skills-location project --mode skills --format ai --with-hooks` → exit 0; output has "Enforcement hooks installed", "not an enforcement boundary" (+3)
424. `hooks-trust-boundary-update-init` — uds init without --with-hooks installs no hook and prints no trust-boundary notice (the project the next step adds hooks to).
   uds init 不加 --with-hooks 不裝 hook，也不印信任邊界告知（下一步補裝 hook 用的專案）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
425. `hooks-trust-boundary-update` — uds update --with-hooks installs the Claude Code hook and tells you a project hook can be overridden by a mod you install (DEC-129).
   uds update --with-hooks 裝上 Claude Code hook，並告知專案層 hook 可被你自己裝的 mod 推翻（DEC-129）。
   `uds update --with-hooks` → exit 0; output has "claude-code: installed", "not an enforcement boundary" (+3)
426. `hook-wiring-310-init` — uds init without --with-hooks wires no hook (the project the next steps look at).
   uds init 不加 --with-hooks 不接任何 hook（後面幾步檢視的專案）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
427. `hook-wiring-310-check-unwired` (**new 新**) — uds check names every installed standard whose hook is not wired, as information and not as a failure.
   uds check 點名每個「已安裝、但 hook 沒接上」的標準，只是資訊，不是失敗。
   `uds check --offline` → exit 0; output has "ℹ [hooks]", "(standard: commit-message, severity: error)" (+3)
428. `hook-wiring-310-plan` (**new 新**) — uds update --plan --with-hooks lists each hook with event, script, source standard and severity, and writes nothing.
   uds update --plan --with-hooks 逐條列出每個 hook 的事件、腳本、來源標準與 severity，並且不寫入任何東西。
   `uds update --plan --with-hooks --ai-tool claude-code --offline` → exit 0; output has "would install", "Hooks that would be wired (4):" (+5)
429. `hook-wiring-310-add-standard-hint` (**new 新**) — uds update --plan --add-standard turn-completion-integrity says the standard brings a hook that is not installed, and how to install it.
   uds update --plan --add-standard turn-completion-integrity 說明這個標準帶有一個沒裝的 hook，以及怎麼裝。
   `uds update --plan --offline --add-standard turn-completion-integrity` → exit 0; output has "turn-completion-integrity declares an enforcement hook:", "claude-code: Stop -> scripts/hooks/check-turn-completion.mjs, severity: warning" (+2)
430. `hook-wiring-310-wire` (**new 新**) — uds update --with-hooks wires the hooks of the installed standards, lists them as wired, and names the standard that is not installed.
   uds update --with-hooks 只接已安裝標準的 hook、列為已接上，並點名沒安裝的標準。
   `uds update --with-hooks --ai-tool claude-code --offline` → exit 0; output has "claude-code: installed", "Hooks wired (4):" (+1)
431. `hook-wiring-310-check-wired` (**new 新**) — uds check then says the hooks of the installed standards are all wired and prints no hooks block.
   uds check 之後說已安裝標準的 hook 全部已接上，不再印 hooks 區塊。
   `uds check --offline` → exit 0; output has "Enforcement hooks declared by installed standards: all", "Project is compliant with standards"
432. `std-ai-instruction-pruning-compliance` — The shipped ai-instruction-standards keeps what 1.2.0 added: it says what to delete from an instruction file and requires a before-and-after compliance check judged by the final state.
   套件附的 ai-instruction-standards 保有 1.2.0 加入的內容：說明指令檔案該刪什麼，並要求刪減前後各跑一次以最後狀態判定的遵守度檢查。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/ai-instruction-standards.ai.yaml`, `{shipped}/core/ai-instruction-standards.md`
433. `std-core-catches-up-with-ai-yaml` — The shipped test-completeness-dimensions is 1.3.0 with dimensions 9, 10 and 11, and testing-standards has migration testing and the test runner configuration check.
   套件附的 test-completeness-dimensions 為 1.3.0 並含維度 9、10、11，testing-standards 含遷移測試與測試執行器設定檢查。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/core/test-completeness-dimensions.md`, `{shipped}/core/testing-standards.md`
434. `std-testing-candidate-tools-by-platform` — The shipped testing-standards is 3.4.0 and lists candidate test tools by platform, including Appium and Maestro for mobile, as candidates and not as defaults.
   套件附的 testing-standards 為 3.4.0，列出各平台候選測試工具，手機含 Appium 與 Maestro，並寫明是候選而非預設。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/core/testing-standards.md`
435. `opt-e2e-testing-no-recommended-tool` — The shipped E2E testing option no longer marks Playwright as recommended, in the AI yaml and the zh-TW document.
   套件附的 E2E 測試選項不再把 Playwright 標成推薦（AI yaml 與 zh-TW 文件）。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/options/testing/e2e-testing.ai.yaml`, `{shipped}/locales/zh-TW/options/testing/e2e-testing.md`
436. `sdd-skill-spec-review-loop` — uds init installs the sdd skill with its Spec Review Loop section (isolated reviewer, degraded is never a pass).
   uds init 安裝的 sdd 技能含 Spec Review Loop 段落（隔離審查者，降級絕不算通過）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
437. `std-refactoring-tests-unchanged` — The shipped refactoring-standards is 2.3.0 and says a refactor change leaves test files and test data unmodified and a diff touching them is flagged for human review.
   套件附的 refactoring-standards 為 2.3.0，說明 refactor 變更讓測試檔與測試資料維持不變，diff 碰到它們就標為待人工審查。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/refactoring-standards.ai.yaml`, `{shipped}/core/refactoring-standards.md`
438. `std-security-reachable-code` — The shipped security-standards is 1.2.0 and lists the three reachability passes and requires that a gate added for a finding leaves the project's tests and a black-box baseline unchanged.
   套件附的 security-standards 為 1.2.0，列出三輪可達性檢查，並要求為發現加的閘讓專案的測試與黑箱基線結果不變。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/security-standards.ai.yaml`, `{shipped}/core/security-standards.md`
439. `std-skill-effect-not-invocation` — The shipped ai-instruction-standards is 1.3.0 and says a skill is judged by findings acted on, not by how often it was invoked.
   套件附的 ai-instruction-standards 為 1.3.0，說明技能以被處理的發現評量，不以被呼叫的次數評量。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/ai-instruction-standards.ai.yaml`, `{shipped}/core/ai-instruction-standards.md`
440. `std-behavior-snapshot-source-fingerprint` — The shipped behavior-snapshot standard has the optional recorded_from field and says a comparison fails when the source has changed.
   套件附的 behavior-snapshot 標準有選填的 recorded_from 欄位，並說明來源變了，比對就失敗。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{shipped}/ai/standards/behavior-snapshot.ai.yaml`, `{shipped}/core/behavior-snapshot.md`
441. `pkg-min-node-22` — The installed package declares Node 22.13 as the minimum, and ora in the dependency list is 10.
   安裝後的套件宣告最低 Node 22.13，相依清單裡的 ora 為 10。
   `(read the files; no command | 讀檔，不執行指令)` → reads `{pkg}/package.json`
442. `check-one-target-init` — uds init sets up a project for the one-update-target check.
   uds init 建立專案，供單一更新目標的檢查使用。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
443. `check-one-target-names-it` — uds check on a project at an older release names the update target, the version uds update installs, and compares the standards with it.
   專案停在較舊版本時，uds check 印出更新目標（uds update 會裝的版本），並拿標準跟它比。
   `uds check --offline` → exit 0; output has "Update target (what `uds update` installs; this CLI ships it):", "Your installed standards are behind the update target: 6.0.0 →"
444. `capability-layer-init-fast` — uds init --capability-tier fast installs the skills for the fast layer and records the choice in the manifest.
   uds init --capability-tier fast 依 fast 層安裝 skill，並把選擇記進 manifest。
   `uds init -y --skills-location project --mode skills --format ai --capability-tier fast` → exit 0; output has "Standards initialized successfully", "Capability layer: fast (--capability-tier)"
445. `capability-layer-plan-change` — uds update --plan --capability-tier capable lists the change of layer, says no skill text changes, and writes nothing.
   uds update --plan --capability-tier capable 列出能力層變更、說明 skill 內容沒有變動，且不寫任何東西。
   `uds update --plan --offline --capability-tier capable` → exit 0; output has "Capability layer: fast → capable (from --capability-tier)", "No skill text changes" (+1)
446. `capability-layer-unknown-tier` — uds update --capability-tier with a layer that does not exist exits 1 and names it.
   uds update --capability-tier 給不存在的能力層時以 1 結束並點名它。
   `uds update --plan --offline --capability-tier turbo` → exit 1; output has "Unknown capability layer "turbo""
447. `capability-layer-apply-change` — uds update --apply --capability-tier capable records the new layer in the manifest.
   uds update --apply --capability-tier capable 把新的能力層記進 manifest。
   `uds update --apply --yes --offline --capability-tier capable` → exit 0; output has "Capability layer: fast → capable"
448. `capability-layer-local-overlay-kept` — your own overlay in .uds/skill-overlays/ is added last to the installed skill by uds update --apply, and the overlay file is left as written.
   .uds/skill-overlays/ 裡你自己的覆蓋層，會由 uds update --apply 加到已安裝 skill 的最後，且覆蓋層檔案維持原樣。
   `uds update --apply --yes --offline` → exit 0
449. `skill-rewrite-adopt` (**new 新**) — uds skill-rewrite adopts a candidate whose every section has a measured gain, and writes the overlay with the evidence per section.
   uds skill-rewrite 採用每一段都有量到進步的候選檔，並寫出附逐段證據的覆蓋層。
   `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json` → exit 0; output has "adopted", "two-sentence-answers" (+1)
450. `skill-rewrite-worse-rejected` (**new 新**) — uds skill-rewrite rejects a rewrite that scores 85% against the original's 90%, keeps the original and lists both scores.
   uds skill-rewrite 拒絕分數 85% 低於原版 90% 的改寫，保留原版並列出兩個分數。
   `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements-worse.json --min-gain 0` → exit 1; output has "rejected", "85%" (+3)
451. `skill-rewrite-existing-kept` (**new 新**) — uds skill-rewrite never replaces an overlay that is already there unless --replace is given.
   uds skill-rewrite 除非加 --replace，否則絕不取代已存在的覆蓋層。
   `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json` → exit 1; output has "already exists", "--replace"
452. `skill-rewrite-replace-dry-run` (**new 新**) — uds skill-rewrite --replace --dry-run says it would adopt and leaves the overlay as it is.
   uds skill-rewrite --replace --dry-run 說明會採用，並保持覆蓋層原狀。
   `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json --replace --dry-run` → exit 0; output has "would adopt"
453. `skill-rewrite-user-level` (**new 新**) — uds skill-rewrite --user --dry-run judges for the user-level overlay folder (~/.uds) and writes nothing.
   uds skill-rewrite --user --dry-run 針對使用者層級的覆蓋層資料夾（~/.uds）判定，且不寫任何東西。
   `uds skill-rewrite tdd-assistant --candidate candidate.md --measurements measurements.json --user --dry-run` → exit 0; output has "would adopt", "skill-overlays"
454. `calibrate-fast-label` (**new 新**) — uds calibrate labels a model that passed 14 of 18 calibration runs (77.8%) as fast, by the score and not by the name.
   uds calibrate 把 18 次校準執行通過 14 次（77.8%）的模型標為 fast，依分數而不是名稱。
   `uds calibrate --results rows.jsonl --model made-up-basement-7b --date 2026-12-08` → exit 0; output has "77.8%", "14 of 18" (+1)
455. `calibrate-thresholds-dry-run` (**new 新**) — uds calibrate --fast-below --capable-at move the thresholds, and --dry-run says the layer without writing the label.
   uds calibrate --fast-below、--capable-at 調整門檻，--dry-run 只說明能力層、不寫標籤。
   `uds calibrate --results rows.jsonl --model made-up-basement-7b --date 2026-12-09 --fast-below 0.5 --capable-at 0.7 --dry-run` → exit 0; output has "would label it capable", "below 50% is fast" (+1)
456. `calibrate-user-level` (**new 新**) — uds calibrate --user --dry-run judges for the user-level label (~/.uds) and writes nothing.
   uds calibrate --user --dry-run 針對使用者層級的標籤（~/.uds）判定，且不寫任何東西。
   `uds calibrate --results rows.jsonl --user --date 2026-12-08 --dry-run` → exit 0; output has "would label it fast", "model-calibration.yaml"
457. `skill-stamps-init` (**new 新**) — uds init installs the skills in a project that will keep skill verification stamps.
   uds init 為將保存 skill 驗證戳的專案安裝 skill。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
458. `skill-stamps-stale-line` (**new 新**) — uds check --now 2026-12-08 names a skill verification stamp 91 days old and not one that is 90 days old.
   uds check --now 2026-12-08 點名 91 天前的 skill 驗證戳，不點名 90 天前的。
   `uds check --offline --now 2026-12-08` → exit 0; output has "verification stamp of tdd-assistant on the fast layer is 91 days old"
459. `telemetry-upload-init` — uds init --with-hooks installs the logging hook and the telemetry module it calls.
   uds init --with-hooks 裝好 logging hook 與它呼叫的遙測模組。
   `uds init -y --skills-location none --with-hooks` → exit 0; output has "Enforcement hooks installed"
460. `telemetry-local-record-report` (**new 新**) — After two runs of the installed logging hook (one fail, one pass) with no upload setting, uds report shows logging with 2 executions and a 50.0% pass rate.
   裝好的 logging hook 跑兩次（一次不通過、一次通過）、沒有任何上傳設定時，uds report 顯示 logging 共 2 次、通過率 50.0%。
   `{node} local-record-driver.cjs {work} {bin}` → exit 0; output has "RECORD-BEFORE-HOOKS=false", "HOOK-EXITS=2,0" (+3)
461. `telemetry-upload-hook-sends` (**new 新**) — With telemetryUpload on, the installed logging hook posts its result to /api/v1/ingest/telemetry on a local server with the API key, and keeps its exit code 2.
   開啟 telemetryUpload 後，裝好的 logging hook 把結果 POST 到本機伺服器的 /api/v1/ingest/telemetry、帶 API key，且結束碼仍是 2。
   `{node} telemetry-driver.cjs {work}` → exit 0; output has "HOOK-EXIT=2", "REQUESTS=1" (+4)
462. `skill-use-log-hook` (**new 新**) — After uds update --with-hooks, a Skill tool call through the installed PreToolUse hook appends one line with time and skill name only (no user name, no arguments), and an unreadable payload is logged as "unreadable" with exit code 0.
   uds update --with-hooks 之後，經由裝好的 PreToolUse hook 的 Skill 工具呼叫只追加一行（時間與技能名稱，不含使用者名稱與參數）；讀不懂的輸入記為 "unreadable"，結束碼仍是 0。
   `{node} skill-use-driver.cjs {work} {bin}` → exit 0; output has "INIT-EXIT=0 UPDATE-EXIT=0", "SETTINGS-COMMAND=node scripts/hooks/log-skill-use.mjs" (+6)
463. `report-skill-usage` (**new 新**) — uds report lists every installed skill with its model-initiated call count, marks installed skills with zero calls, prints the fixed 'counts are not evidence of effect' sentence in English and Chinese, and says No data (not zero) when the usage hook is not installed.
   uds report 列出每個已安裝技能的模型主動呼叫次數、標出零呼叫的已安裝技能、固定印出「次數不代表有效」這句（中英文）；沒裝 usage hook 時寫「沒有資料」而不是 0。
   `{node} report-skill-usage-driver.cjs {work} {bin}` → exit 0; output has "INIT-EXIT=0 BARE-INIT-EXIT=0", "HOOK-INSTALLED-NOTHING-CALLED=true" (+10)
464. `report-skill-usage-since` (**new 新**) — uds report --since counts only skill calls on or after that day: with a future day the two calls recorded by the previous step are left out and the skill is marked zero calls.
   uds report --since 只算那天之後的技能呼叫：給未來日期時，上一步記下的兩次呼叫不算，該技能標為零呼叫。
   `uds report --since 2999-01-01` → exit 0; output has "Window: calls recorded on or after 2999-01-01", "zero calls / 零呼叫"
465. `init-skill-builder-gotchas-empty` (**new 新**) — uds init installs skill-builder with a Gotchas section whose entries must cite an observed failure.
   uds init 裝好的 skill-builder 帶常見陷阱段，條目必須附觀察到的失敗。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
466. `skill-status-split-en` (**new 新**) — uds init installs English skills that carry maturity: next to the legacy status: (decision 1155A).
   uds init 安裝的英文技能在舊的 status: 旁邊多帶 maturity:（決策 1155甲）。
   `uds init -y --skills-location project --mode skills --format ai` → exit 0; output has "Standards initialized successfully"
467. `skill-status-split-zh` (**new 新**) — uds init --locale zh-tw installs translated skills that carry translation_status: and the source's maturity: next to the legacy status: (decision 1155A).
   uds init --locale zh-tw 安裝的翻譯技能在舊的 status: 旁邊多帶 translation_status: 與原文的 maturity:（決策 1155甲）。
   `uds init -y --skills-location project --mode skills --format ai --locale zh-tw` → exit 0; output has "Standards initialized successfully"
468. `xspec537-update-dismiss-hint` (**new 新**) — uds update --dismiss-hint commit-msg-hook records "do not ask again" for that opt-in feature in .standards/manifest.json (XSPEC-537 R3).
   uds update --dismiss-hint commit-msg-hook 把「不再提示」記進 .standards/manifest.json（XSPEC-537 R3）。
   `uds update --dismiss-hint commit-msg-hook --yes --offline` → exit 0; output has "Recorded: this project will not be asked about "commit-msg-hook" again"
469. `terminal-control-characters-setup` — uds init sets up the project whose manifest the next step fills with an escape sequence.
   uds init 建立專案，供下一步在 manifest 放入終端控制碼。
   `uds init -y` → exit 0; output has "Standards initialized successfully"
470. `terminal-control-characters-check` (**new 新**) — uds check shows an escape sequence held by the manifest as text, so it cannot clear the screen.
   uds check 把 manifest 裡的終端控制碼顯示成文字，不會清掉畫面。
   `uds check --offline` → exit 0; output has "6.0.0\u001b[2JX"
<!-- BETA-ACCEPTANCE-TEST:END -->

Report anything wrong as a GitHub issue. | 有問題請開 GitHub issue。

### Verified on | 已在哪些機器驗過

<!-- BETA-ACCEPTANCE-VERIFIED:START — generated by scripts/beta-acceptance/generate-pre-release.mjs; edit its inputs, not this block -->
Filled only from the acceptance reports in `scripts/beta-acceptance/reports/7.0.0/` (published package, this version). A platform without a report says "not yet verified".
只由 `scripts/beta-acceptance/reports/7.0.0/` 裡的驗收報告填入（已發布的套件、這個版本）。沒有報告的平台寫「尚未驗證」。

| Platform 平台 | Status 狀態 | Details 細節 |
|---|---|---|
| Windows | Not yet verified 尚未驗證 | no report for 7.0.0 沒有 7.0.0 的報告 |
| macOS | Not yet verified 尚未驗證 | no report for 7.0.0 沒有 7.0.0 的報告 |
| Linux | Not yet verified 尚未驗證 | no report for 7.0.0 沒有 7.0.0 的報告 |
<!-- BETA-ACCEPTANCE-VERIFIED:END -->

### Known limitations | 已知限制

- **CI now runs the end-to-end tests on Windows, macOS and Linux when `main` is pushed, and all three passed for this beta** — but CI installs from the repository, not from npm. Only the acceptance reports above say whether the *published* package works on your machine.
  **CI 在 `main` 推送時於 Windows、macOS、Linux 跑端對端測試，這一版三個平台都通過**——但 CI 是從 repository 安裝，不是從 npm。已發布的套件在你的機器上能不能用，只看上方的驗收報告。
- **The `simulate` "failed but exit 0" report is not claimed fixed.** It could not be reproduced on macOS (terminal, pipe, update-notice hook on: always 1); the exit code is now three-valued and pinned by tests that start a real process.
  **`simulate`「失敗卻以 0 結束」的回報不宣稱已修。**在 macOS 重現不出來；結束碼已分成三種並用真行程測試固定。
- **The command-line path of `simulate` has no Windows test** (`%VAR%` expansion); only `commit-message` ships a simulator.
  `simulate` 委派外部工具的路徑沒有 Windows 測試（`%VAR%` 展開）；目前只有 `commit-message` 帶模擬器。
- **`commit-message` asks for a subject of at most 72 characters**, and UDS's own bilingual commit headers often exceed it, so judging UDS's own messages reports them as non-compliant. That is a contradiction inside the standard, not fixed here.
  `commit-message` 標準要求主旨 ≤72 字元，而 UDS 自己的雙語提交標頭常超過，所以拿 UDS 自己的訊息來判會被報不合規。這是標準本身的矛盾，這次沒動。
- **`uds spec show`, `confirm` and `archive` still rewrite an SDD spec with the micro-spec template.** Only `uds spec list` reads SDD headers now. Do not run those three on an SDD spec.
  `uds spec show`、`confirm`、`archive` 仍會用微規格模板整份改寫 SDD 規格；目前只有 `list` 讀得懂 SDD 標頭。請不要對 SDD 規格執行這三個指令。
- **The new "expected value recomputed from the code under test" rule in `check-anti-fake-tests` is a hint for the reviewer, not a gate.** It is easy to get around (wrap the value under test in `Number(...)`, or pass `items.slice()`), a differential test against a reference implementation is always named, and there is no way to excuse one test — only a whole file through `ignore`.
  `check-anti-fake-tests` 新增的「預期值照抄被測程式」規則是給審查者的線索，不是閘門：很容易繞過（把被測值包進 `Number(...)`，或傳 `items.slice()`）；拿參考實作比對的差分測試一定會被點名；而且無法只豁免一支測試，只能用 `ignore` 排除整個檔案。
- **`check-anti-fake-tests` stops walking at 200,000 files and does not say so.** In a large repository it can look at only a few test files and still report a clean result. It scans the folder you run it in, so until this is fixed run it from inside the folder that holds your tests (measured on a large repository: 4 test files from the root, 1,091 from its `src` folder).
  `check-anti-fake-tests` 走到 200,000 個檔案就停下，而且不會告知。大型 repository 可能只看了幾個測試檔就回報乾淨。它掃描「執行時所在的資料夾」，所以修好之前，請進到放測試的資料夾裡執行（大型 repository 實測：在根目錄只看到 4 個測試檔，在 `src` 資料夾看到 1,091 個）。
- From earlier betas: plain `uds check` (without `--ci`) still exits 0 when it reports problems; `--rollback` chains up to 5 backups and a hand edit to `.standards/manifest.json` breaks the chain; the scanners read text and do not run your tests; a project installed by an older UDS has no install records, so `uds uninstall` keeps what it cannot prove is UDS's.
  先前測試版的限制仍在：不帶 `--ci` 的 `uds check` 回報問題時仍以 0 結束；`--rollback` 最多串 5 份、手改 manifest 會讓串斷；掃描讀文字、不執行你的測試；舊版安裝的專案沒有安裝紀錄，`uds uninstall` 會保留無法證明的檔。


---

## Installation | 安裝方式

```bash
# Install the current beta
npm install -g universal-dev-standards@beta
```

### Version Tags | 版本標籤

| Tag | Purpose | 說明 |
| :--- | :--- | :--- |
| `@latest` | Production release | 正式穩定版 |
| `@beta` | Public testing | 公開測試，可能有問題 |

> ⚠️ **If `@beta` is older than `@latest`, there is no beta in progress — use `@latest`.**
> A tag keeps pointing at the last version published to it; it does not move back when a stable release ships.
> Check with `npm view universal-dev-standards dist-tags`.
>
> ⚠️ **若 `@beta` 的版本號比 `@latest` 舊，代表目前沒有進行中的測試版，請改用 `@latest`。**
> 標籤會一直指向最後一次發到它上面的版本，正式版發佈時不會自動收回。
>（2026-09-25 查證：`@beta` 當時仍指向半年前的 `5.1.0-beta.7`，比正式版 `6.12.0` 舊；`@rc` 指向 `5.0.0-rc.17`。）

---

## Checking Your Version | 確認版本

```bash
uds --version
npm view universal-dev-standards dist-tags
```

---

## Going back to stable | 退回正式版

```bash
npm install -g universal-dev-standards@latest
uds update        # re-apply the stable standards to your project | 把正式版標準重新套回專案
```

**From 6.13.0-beta.2**, `uds uninstall` removes the UDS hook entries from `.claude/settings.json`, `.codex/hooks.json` and `.gemini/settings.json` itself (run it before or after switching back to `@latest` — either order works). **On 6.13.0-beta.1**, remove them by hand: delete the UDS `check-turn-completion-codex` entry under `hooks.Stop` in `.codex/hooks.json`, and the `check-turn-completion-gemini` entry under `hooks.AfterAgent` in `.gemini/settings.json` (leave your other settings in those files alone).
**從 6.13.0-beta.2 起**，`uds uninstall` 會自行移除 `.claude/settings.json`、`.codex/hooks.json`、`.gemini/settings.json` 裡 UDS 寫入的關卡項目（在切回 `@latest` 之前或之後執行都可以）。**若你裝的是 6.13.0-beta.1**，請手動移除：刪掉 `.codex/hooks.json` 裡 `hooks.Stop` 下的 `check-turn-completion-codex` 項目，以及 `.gemini/settings.json` 裡 `hooks.AfterAgent` 下的 `check-turn-completion-gemini` 項目（檔案裡你自己的其他設定不要動）。

---

## Reporting Issues | 回報問題

Please report at [GitHub Issues](https://github.com/AsiaOstrich/universal-dev-standards/issues) with `[beta]` at the start of the title, and include:
請在 GitHub Issues 回報，標題開頭加上 `[beta]`，並附上：

- `uds --version`
- Which AI tool and version (Claude Code / Codex / Gemini CLI) | 使用哪個 AI 工具與版本
- Steps to reproduce, expected vs actual | 重現步驟、預期與實際結果
- For a false block or a missed block: the last assistant message (redact anything private) | 誤擋或漏擋時，附上 AI 的最後一則訊息（先遮掉私人內容）
