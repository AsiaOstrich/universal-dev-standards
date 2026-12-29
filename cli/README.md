# Universal Development Standards CLI
# 通用開發規範 CLI 工具

CLI tool for adopting Universal Development Standards in your projects.

採用通用開發規範的 CLI 工具，協助您在專案中快速導入標準。

## Installation | 安裝

### Option 1: npm (Recommended) | 選項一：npm（推薦）

```bash
# Install globally
npm install -g universal-dev-standards

# Or use npx directly
npx universal-dev-standards init
```

### Option 2: Clone and Run Locally | 選項二：本地克隆執行

```bash
# Clone the repository
git clone https://github.com/AsiaOstrich/universal-dev-standards.git

# Navigate to CLI directory
cd universal-dev-standards/cli

# Install dependencies
npm install

# Run directly
node bin/uds.js list
node bin/uds.js init

# Or link globally
npm link
uds list
```

## Commands | 命令

### `uds list`

List all available standards. | 列出所有可用的規範。

```bash
# List all standards
uds list

# Filter by category
uds list --category skill
```

**Options | 選項:**
- `-c, --category <name>` - Filter by category | 按類別篩選 (skill, reference, extension, integration, template)

### `uds init`

Initialize standards in your project. | 在您的專案中初始化規範。

```bash
# Interactive mode (recommended)
uds init

# Non-interactive with defaults
uds init --yes

# Specify options
uds init --lang php --locale zh-tw
```

**Options | 選項** (`uds init --help` is the authoritative list | 以 `uds init --help` 為準):
- `-m, --mode <mode>` - Installation mode | 安裝模式 (skills, full)
- `-f, --format <format>` - Standards format | 標準格式 (ai, human, both)
- `--skills-location <location>` - Where skills are installed | Skills 安裝位置 (project [default | 預設], user, marketplace, none)
- `--capability-tier <tier>` - Capability layer the installed skills are composed for | 安裝的 Skills 依哪個能力層組合 (fast, standard, capable)
- `--content-mode <mode>` - Integration file content mode | 整合檔案內容模式 (minimal, index [default | 預設])
- `--claude-target <target>` - Write `CLAUDE.md` or `CLAUDE.local.md` | 寫入哪一個檔 (project, local)
- `--content-layout <layout>` - Content layout | 內容配置 (flat, layered)
- `--agents-md` / `--no-agents-md` - Generate the root `AGENTS.md`, or never touch it | 產生根目錄 `AGENTS.md`，或完全不動它
- `--with-hooks` - Install the enforcement hooks the installed standards declare | 安裝標準宣告的強制掛鉤
- `--no-git-hooks` - Do not install any git hook (commit-msg, pre-commit) | 不安裝任何 git 掛鉤（commit-msg、pre-commit）
- `--workflow <workflow>` - Git workflow | Git 工作流程 (github-flow, gitflow, trunk-based)
- `--merge-strategy <strategy>` - Merge strategy | 合併策略 (squash, merge-commit, rebase-ff)
- `--output-lang <lang>` - Output language | 產出語言 (english, traditional-chinese, bilingual)
- `--test-levels <levels>` - Test levels, comma-separated | 測試層級 (unit-testing, integration-testing, ...)
- `--lang <language>` - Language extension | 語言延伸 (csharp, php)
- `--framework <framework>` - Framework extension | 框架延伸 (fat-free)
- `--locale <locale>` - Locale extension | 地區延伸 (zh-tw)
- `-E, --experimental` - Enable experimental features | 啟用實驗功能
- `--force` - Allow running inside the UDS source repository | 允許在 UDS 原始碼庫內執行
- `-y, --yes` - Use defaults, skip interactive prompts | 使用預設值，跳過互動提示

> **Detailed Options**: See [CLI Init Options Guide](../docs/CLI-INIT-OPTIONS.md) | **詳細選項說明**：[繁體中文](../locales/zh-TW/docs/CLI-INIT-OPTIONS.md) | [简体中文](../locales/zh-CN/docs/CLI-INIT-OPTIONS.md)

**What it does | 功能說明:**
1. Detects your project's language and framework
2. Asks for your display language, AI tools, skills location, format and workflow options (`--yes` skips every question)
3. Copies every standard to `.standards/` (the same set whichever skills location you pick)
4. Copies AI tool integrations (Cursor, Copilot, etc.)
5. Creates `.standards/manifest.json` for tracking

### `uds check`

Check adoption status of current project. | 檢查當前專案的採用狀態。

```bash
uds check
```

**Output includes | 輸出內容:**
- Installed version and install date | 已安裝版本和安裝日期
- File integrity check | 檔案完整性檢查
- Skills installation status | Skills 安裝狀態
- Coverage summary | 涵蓋範圍摘要
- Update availability | 更新可用性

### `uds update`

Update standards to the latest version. | 更新規範到最新版本。

```bash
# Interactive update
uds update

# Skip confirmation
uds update --yes
```

**Options | 選項:**
- `-y, --yes` - Skip confirmation prompts | 跳過確認提示

### `uds skills`

List installed Claude Code skills. | 列出已安裝的 Claude Code Skills。

```bash
uds skills
```

**Output includes | 輸出內容:**
- Installation location (Plugin Marketplace, User Level, Project Level) | 安裝位置
- Installed version | 已安裝版本
- List of installed skills | 已安裝的 Skills 清單
- The two ways to install skills, side by side, with what each can and cannot do | 並列兩種安裝方式與各自的限制

**Example Output | 範例輸出** (shortened | 節錄):
```
Universal Dev Standards - Installed Skills
──────────────────────────────────────────────────

● Project Level
  Version: <installed UDS version>
  Path: /path/to/your-project/.claude/skills

  Skills (<count>):
    ✓ ac-coverage
    ✓ adr-assistant
    ✓ ai-collaboration-standards
    ...
```

### `uds audit`

Deep health diagnosis with pattern detection and feedback. | 深度健康診斷，包含模式偵測與回饋。

```bash
# Full audit (health + patterns + friction)
uds audit

# Health score only (4-dimension scoring)
uds audit --score

# Self mode (for UDS repo itself)
uds audit --score --self

# JSON output
uds audit --score --format json

# Save snapshot for trend tracking
uds audit --score --save

# Show historical trend
uds audit --score --trend

# CI mode (exit 1 if below threshold)
uds audit --score --ci --threshold 75
```

**Health Score Dimensions | 健康評分維度:**

| Dimension | Weight | Description | 說明 |
|-----------|--------|-------------|------|
| Completeness | 25% | Ecosystem completeness per standard | 每個標準的生態系完整性 |
| Freshness | 25% | How recently standards were updated | 標準的更新時間 |
| Consistency | 30% | Sync status across layers | 各層間同步狀態 |
| Coverage | 20% | Verification script/test coverage | 驗證腳本和測試覆蓋率 |

**Hook Statistics (opt-in) | Hook 統計（需啟用）:**

啟用觸發統計記錄以分析 context-aware loading 的盲區：

```bash
# Enable hook stats
echo '{"hookStats": true}' > .uds/config.json

# Analyze after sufficient data collected
node scripts/analyze-hook-stats.mjs
```

## Categories | 類別

| Category | Description | 說明 |
|----------|-------------|------|
| `skill` | Standards with Claude Code Skills | 包含 Skills 的規範 |
| `reference` | Reference documents (no Skills) | 參考文件（無 Skills）|
| `extension` | Language/framework-specific | 語言/框架特定 |
| `integration` | AI tool configurations | AI 工具配置 |
| `template` | Document templates | 文件模板 |

## Example Workflow | 範例工作流程

```bash
# 1. Install CLI (one-time)
npm install -g universal-dev-standards

# 2. Navigate to your project
cd my-project

# 3. Initialize standards (interactive)
uds init
# Answer the questions: display language, AI tools, skills location, format, workflow

# 4. Review what was created
ls .standards/
# checkin-standards.ai.yaml
# spec-driven-development.ai.yaml
# manifest.json

# 5. Check status anytime
uds check

# 6. Update when new version is available
uds update
```

## File Structure | 檔案結構

After initialization, your project will have: | 初始化後，您的專案將包含：

```
your-project/
├── .standards/
│   ├── manifest.json        # Tracks what was installed
│   ├── checkin-standards.ai.yaml
│   ├── spec-driven-development.ai.yaml
│   └── (other standards...)
├── .claude/skills/          # Skills (when installed into the project)
├── .cursorrules             # AI tool integrations
├── .github/
│   └── copilot-instructions.md
└── ...
```

## Manifest File | 清單檔案

The `.standards/manifest.json` tracks your adoption: | `.standards/manifest.json` 追蹤您的採用狀態：

A shortened example; `<...>` stands for the value written in your project.
節錄範例，`<...>` 代表寫進您專案的實際值。

```json
{
  "version": "<manifest schema version>",
  "upstream": {
    "repo": "AsiaOstrich/universal-dev-standards",
    "version": "<installed UDS version>",
    "installed": "<YYYY-MM-DD>"
  },
  "format": "ai",
  "standards": ["checkin-standards", "spec-driven-development"],
  "integrations": ["AGENTS.md"],
  "skills": {
    "installed": true,
    "location": "project",
    "names": ["ac-coverage", "adr-assistant"]
  },
  "fileHashes": { ".standards/checkin-standards.ai.yaml": { "hash": "sha256:<...>", "size": "<bytes>" } }
}
```

## Integration with Claude Code Skills | 與 Claude Code Skills 整合

This CLI works alongside [Claude Code Skills](../skills/):
此 CLI 與 [Claude Code Skills](../skills/) 配合使用：

- **Skills** provide interactive AI assistance (commit messages, code review, etc.)
- **Skills** 提供互動式 AI 協助（commit 訊息、程式碼審查等）
- **Reference documents** provide guidelines for manual reference
- **參考文件**提供手動參考的指南

**Install Skills | 安裝 Skills：** two ways; the main path is into the project (many AI tools, Traditional and Simplified Chinese texts, follows the UDS version you installed, betas included). The Claude Code plugin marketplace is an alternative: Claude Code only, English texts only, stable releases only, no files in the project. See [How to install skills](../docs/user/GETTING-STARTED.md#how-to-install-skills).
有兩種方式；主要路徑是裝進專案（支援多種 AI 工具、有繁體與簡體中文、跟著你裝的 UDS 版本，含測試版）。Claude Code 外掛市集是替代方式：只支援 Claude Code、只有英文、只跟正式版、專案內不放檔案。

```bash
# Into the project (main path) | 裝進專案（主要路徑）
uds init --skills-location project     # new project | 新專案
uds update --apply --skills            # existing project | 已設定過的專案

# Claude Code plugin marketplace (alternative) | Claude Code 外掛市集（替代方式）
/plugin marketplace add AsiaOstrich/universal-dev-standards
/plugin install universal-dev-standards@asia-ostrich
```

Installing both lists every skill twice in Claude Code; `uds check` warns when it finds both.
兩種都裝，Claude Code 會把每個技能列出兩次；`uds check` 發現兩者並存時會警告。

**Important | 重要**: For standards with Skills available, use the Skill OR copy the source document — never both.
對於有可用 Skills 的規範，請使用 Skill 或複製來源文件 — 切勿兩者同時使用。

## Windows Support | Windows 支援

The CLI tool works seamlessly on Windows. Here are some platform-specific notes:

CLI 工具在 Windows 上無縫運作。以下是一些平台特定的注意事項：

### Running the CLI | 執行 CLI

```powershell
# PowerShell
npm install -g universal-dev-standards
uds init

# Or using npx
npx universal-dev-standards init
```

### Development Setup | 開發設定

**PowerShell:**
```powershell
git clone https://github.com/AsiaOstrich/universal-dev-standards.git
cd universal-dev-standards\cli
npm install
npm link
```

**Git Bash:**
```bash
git clone https://github.com/AsiaOstrich/universal-dev-standards.git
cd universal-dev-standards/cli
npm install
npm link
```

### Type Checking | 型別檢查

No `typecheck` script is provided — this CLI is pure ESM JavaScript (`.js` / `.mjs`), no TypeScript sources, and no `tsconfig.json`. Static analysis is handled by `npm run lint` (ESLint). Tracked under BUG-A04 (XSPEC-073).

未提供 `typecheck` 腳本 —— 本 CLI 為純 ESM JavaScript（`.js` / `.mjs`），無 TypeScript 原始碼亦無 `tsconfig.json`。靜態分析由 `npm run lint`（ESLint）負責。追蹤於 BUG-A04（XSPEC-073）。

### Git Hooks | Git 鉤子

Git hooks work through Git Bash, which is included with Git for Windows. No additional configuration needed.

Git 鉤子透過 Git Bash 運作，它包含在 Git for Windows 中。不需要額外設定。

## Related | 相關資源

- [universal-dev-standards](https://github.com/AsiaOstrich/universal-dev-standards) - Source repository | 原始碼庫
- [Claude Code Skills](../skills/) - AI-assisted development skills | AI 輔助開發 Skills
- [Adoption Guide](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/adoption/ADOPTION-GUIDE.md) - Complete guidance | 完整指南
- [Windows Guide](../docs/WINDOWS-GUIDE.md) - Windows-specific guide | Windows 專用指南

---

## Version History | 版本歷史

See the [changelog](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/CHANGELOG.md).
版本歷史見[變更日誌](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/CHANGELOG.md)。

---

## License | 授權

This project uses a **dual-license** model:
本專案使用**雙授權**模式：

| Content Type | License | 說明 |
|-------------|---------|------|
| Documentation (`*.md`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 文件 |
| Code (`*.js`, etc.) | [MIT](https://opensource.org/licenses/MIT) | 程式碼 |
