import { nextSkillMap, placeSkillMap } from './skill-map.js';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { agentsMdOff, ROOT_AGENTS_MD } from './agents-md-choice.js';
import { dirname, join, basename } from 'path';
import { getLanguageRules } from '../prompts/integrations.js';
import { compareIntegrationBlockHash, computeIntegrationBlockHash } from './hasher.js';
import { UDS_MARKERS, SUPPORTED_AI_TOOLS, LEGACY_TOOL_MAPPINGS } from '../core/constants.js';
import { locateMarkerBlock } from './marker-locator.js';
import { resolveSelectedOptionSources, resolveStandardFilename, resolveStandardId, getAllStandards } from './registry.js';
import { getAgentConfig } from '../config/ai-agent-paths.js';
import { STANDARD_ID_MAPPING } from './conversion-rules.js';

/**
 * Resolve contentMode and level based on AI tool's tier and capabilities.
 * When userContentMode is 'auto', the function determines the best contentMode
 * based on the tool's tier and whether it supports Skills.
 *
 * @param {string} tool - AI tool identifier (e.g., 'claude-code', 'copilot')
 * @param {string} userContentMode - User-specified contentMode or 'auto'
 * @returns {{ contentMode: string, level: number|undefined }}
 */
export function resolveContentModeForTool(tool, userContentMode) {
  // If user explicitly specified a contentMode (not 'auto'), respect it
  if (userContentMode && userContentMode !== 'auto') {
    return { contentMode: userContentMode, level: undefined };
  }

  const config = getAgentConfig(tool);
  if (!config) return { contentMode: 'index', level: 2 };

  const tier = config.tier || 'partial';

  switch (tier) {
    case 'complete':
      return config.supportsSkills
        ? { contentMode: 'minimal', level: 3 }
        : { contentMode: 'index', level: 2 };
    case 'partial':
      // Was 'full'. Every partial-tier tool was being auto-assigned a mode
      // that generated exactly the same bytes as 'index', so this is a rename
      // of what these tools already got, not a change to it. (XSPEC-357 R7)
      return { contentMode: 'index', level: 1 };
    case 'preview':
      return { contentMode: 'index', level: 2 };
    case 'minimal':
      return { contentMode: 'minimal', level: 1 };
    default:
      return { contentMode: 'index', level: 2 };
  }
}

/**
 * Helper functions for tool configuration
 */

/**
 * Set of all known integration file names (e.g. "CLAUDE.md", ".cursorrules"),
 * derived from SUPPORTED_AI_TOOLS so reverse lookup stays in sync.
 */
const KNOWN_TOOL_FILES = new Set(
  Object.values(SUPPORTED_AI_TOOLS).map(c => c.file)
);

/**
 * Get tool file name with legacy mapping support
 * @param {string} tool - Tool name (e.g. "claude-code") or filename (e.g. "CLAUDE.md")
 * @returns {string} File name
 */
function getToolFileName(tool) {
  const normalizedName = LEGACY_TOOL_MAPPINGS[tool] || tool;
  const config = SUPPORTED_AI_TOOLS[normalizedName];
  if (config) return config.file;

  // XSPEC-208 BUG-208-01: schema 3.x manifests store filenames (not tool keys)
  // in manifest.integrations. Without this guard, getToolFileName("CLAUDE.md")
  // returns "CLAUDE.md.md" and triggers spurious missing-file restore failures.
  if (KNOWN_TOOL_FILES.has(tool) || /\.(md|yaml|yml|json)$/i.test(tool)) {
    return tool;
  }

  // 🔴 A tool THIS system already knows, missing from THIS table, is an internal
  // inconsistency — never a future tool. It must fail rather than get a generated
  // filename.
  //
  // Measured 2026-09-08: `roo-code` is the key used by `ai-agent-paths.js`,
  // `REGISTRY.json`, `agent-adapter.js` and `agents-installer.js`, while
  // `SUPPORTED_AI_TOOLS` said `roo`. Every lookup here missed and fell through, so a
  // real `uds init` in a Roo Code repo wrote its instructions to `roo-code.md` — a
  // filename Roo Code's docs never mention. Nothing failed. Nothing warned. Same
  // class as `.codex/skills/`, which this repo's own comments call "a directory UDS
  // invented"; the line below was a *rule* for inventing them.
  //
  // ⚠️ The fallback itself is KEPT, because it is a deliberate design decision, not
  // an accident: three tests assert it as "forward compatibility with future tools".
  // Narrowing beats reversing — a genuinely unknown name still gets `<name>.md`; only
  // the self-contradiction fails.
  if (getAgentConfig(normalizedName)) {
    throw new Error(
      `getToolFileName: "${tool}" is a known agent in ai-agent-paths.js but is missing ` +
      'from SUPPORTED_AI_TOOLS in cli/src/core/constants.js. Add it with the file that ' +
      `tool actually reads. Refusing to invent "${tool}.md" — that is how a Roo Code ` +
      'repo got its instructions written to a file Roo Code never reads.'
    );
  }
  return `${tool}.md`;
}

/**
 * Get tool format with legacy mapping support
 * @param {string} tool - Tool name
 * @returns {string} Format ('markdown' or 'plaintext')
 */
function getToolFormat(tool) {
  const normalizedName = LEGACY_TOOL_MAPPINGS[tool] || tool;
  const config = SUPPORTED_AI_TOOLS[normalizedName];
  return config ? config.format : 'markdown';
}

/**
 * Mapping from standard id to task description.
 *
 * Keyed by registry id, never by filename. It used to be keyed by filename, with
 * nine keys ending in `.md` and five in `.ai.yaml`. An install only ever has one
 * of the two, so every format lost part of the table without a message: the
 * default format (`ai`) lost nine rows, among them anti-hallucination and
 * checkin-standards. The unit test was green because it passed the `.md` name.
 *
 * Every standard in the always-on domain of context-aware-loading must have a
 * MUST row here; tests/unit/standards/always-on-rules-in-block.test.js fails if not.
 */
export const STANDARD_TASK_MAPPING = {
  'anti-hallucination': { task: 'AI collaboration', when: 'Always', priority: 'MUST' },
  'ai-response-navigation': { task: 'Answering the user', when: 'Every response', priority: 'MUST' },
  'commit-message': { task: 'Writing commits', when: 'Every commit', priority: 'MUST' },
  'checkin-standards': { task: 'Committing code', when: 'Every commit', priority: 'MUST' },
  'project-context-memory': { task: 'Project context', when: 'Planning & Coding', priority: 'MUST' },
  'developer-memory': { task: 'Developer memory', when: 'Always (protocol)', priority: 'MUST' },
  'context-aware-loading': { task: 'Choosing which standards to read', when: 'Session start', priority: 'MUST' },
  'logging-standards': { task: 'Adding logging', when: 'When writing logs', priority: 'SHOULD' },
  'error-code-standards': { task: 'Error handling', when: 'When defining errors', priority: 'SHOULD' },
  'testing': { task: 'Writing tests', when: 'When creating tests', priority: 'SHOULD' },
  'versioning': { task: 'Version bumping', when: 'When releasing', priority: 'SHOULD' },
  'changelog': { task: 'Updating changelog', when: 'Before releases', priority: 'SHOULD' },
  'code-review': { task: 'Code review', when: 'During PR review', priority: 'SHOULD' },
  'spec-driven-development': { task: 'Feature development', when: 'When SDD tool present', priority: 'SHOULD' },
  'test-completeness-dimensions': { task: 'Test coverage', when: 'When evaluating tests', priority: 'SHOULD' },
  'git-workflow': { task: 'Git workflow', when: 'Branch/merge decisions', priority: 'SHOULD' }
  // 'workflow-enforcement.ai.yaml' was removed in 6.0.0 (MIGRATION-v6 §2) along
  // with seven other machine-readable standards whose runtime moved to the
  // adoption layer. Its entry here pointed a task mapping at
  // `.standards/workflow-enforcement.ai.yaml`, a file that has not shipped
  // since. The human-readable core/workflow-enforcement.md was deliberately
  // kept upstream, but adopters receive .standards/, not core/, so it is not a
  // substitute path.
};

/**
 * Standard descriptions for index generation
 */
// STANDARD_DESCRIPTIONS 已移除（XSPEC-358 R1 裁決為方案 A：索引區塊不再列名稱清單）。
// 移除前的實況值得記錄，因為它是一個**綠燈測試釘住生產環境不成立假設**的實例：
//   該表有 16 筆真實中文描述，鍵**帶副檔名**（'anti-hallucination.md'）。
//   init 路徑傳入 copyStandard 的 sourcePath → basename **含副檔名** → 查表命中。
//   update 路徑傳入 manifest.standards → **不含副檔名**（71/78 筆）→ 查表全 miss。
//   於是同一個區塊在 `uds init` 後有描述、在 `uds update` 後全是 `名稱 - 名稱`。
//   單元測試餵的是完整檔名，所以它一直是綠的；dev-platform 實測 78/78 皆 fallback。

/**
 * Commit type templates for different output_language options
 * These are used to generate dynamic commit standards based on user's language preference
 */
const COMMIT_TYPE_TEMPLATES = {
  english: {
    types: [
      { type: 'feat', description: 'New feature', example: 'feat(auth): add OAuth2 login' },
      { type: 'fix', description: 'Bug fix', example: 'fix(api): handle null response' },
      { type: 'docs', description: 'Documentation', example: 'docs(readme): update setup guide' },
      { type: 'style', description: 'Formatting', example: 'style(lint): fix indentation' },
      { type: 'refactor', description: 'Code restructure', example: 'refactor(user): extract validation' },
      { type: 'test', description: 'Tests', example: 'test(cart): add checkout tests' },
      { type: 'chore', description: 'Maintenance', example: 'chore(deps): update packages' },
      { type: 'perf', description: 'Performance', example: 'perf(query): optimize database' },
      { type: 'ci', description: 'CI/CD changes', example: 'ci(github): add deploy workflow' }
    ],
    format: '<type>(<scope>): <subject>',
    formatNote: 'English types for maximum tool compatibility'
  },
  // XSPEC-475 OQ1: English types, Traditional Chinese subject. It used to list Chinese types (功能, 修正, ...), which the
  // commit-message simulator could not read and no adopter's commitlint type-enum allowed.
  'traditional-chinese': {
    types: [
      { type: 'feat', description: '新功能', example: 'feat(auth): 新增 OAuth2 登入' },
      { type: 'fix', description: '錯誤修正', example: 'fix(api): 處理空值回應' },
      { type: 'docs', description: '文件更新', example: 'docs(readme): 更新安裝指南' },
      { type: 'style', description: '格式調整', example: 'style(lint): 修正縮排' },
      { type: 'refactor', description: '程式碼重構', example: 'refactor(user): 抽取驗證邏輯' },
      { type: 'test', description: '測試相關', example: 'test(cart): 新增結帳測試' },
      { type: 'chore', description: '維護任務', example: 'chore(deps): 更新套件' },
      { type: 'perf', description: '效能改善', example: 'perf(query): 優化資料庫查詢' },
      { type: 'ci', description: '持續整合', example: 'ci(github): 新增部署流程' }
    ],
    format: '<type>(<scope>): <主旨>',
    formatNote: '類型使用英文（與 english 選項相同，不可用中文類型），主旨與本文使用繁體中文，範圍可使用英文或中文'
  },
  bilingual: {
    types: [
      { type: 'feat', description_en: 'New feature', description_zh: '新功能', example: 'feat(auth): Add login form. 新增登入表單.' },
      { type: 'fix', description_en: 'Bug fix', description_zh: '錯誤修正', example: 'fix(api): Fix null pointer. 修正空指標.' },
      { type: 'docs', description_en: 'Documentation', description_zh: '文件更新', example: 'docs(readme): Update guide. 更新指南.' },
      { type: 'style', description_en: 'Formatting', description_zh: '格式調整', example: 'style(lint): Fix indent. 修正縮排.' },
      { type: 'refactor', description_en: 'Code restructure', description_zh: '程式碼重構', example: 'refactor(user): Extract logic. 抽取邏輯.' },
      { type: 'test', description_en: 'Tests', description_zh: '測試相關', example: 'test(cart): Add tests. 新增測試.' },
      { type: 'chore', description_en: 'Maintenance', description_zh: '維護任務', example: 'chore(deps): Update deps. 更新套件.' },
      { type: 'perf', description_en: 'Performance', description_zh: '效能改善', example: 'perf(query): Optimize DB. 優化資料庫.' },
      { type: 'ci', description_en: 'CI/CD changes', description_zh: '持續整合', example: 'ci(github): Add deploy. 新增部署.' }
    ],
    format: '<type>(<scope>): <English subject>. <Chinese subject>.',
    formatNote: 'English types for tool compatibility, bilingual subjects for clarity'
  },

  // Bilingual with Simplified Chinese (used when displayLanguage is zh-cn)
  'bilingual-zhcn': {
    types: [
      { type: 'feat', description_en: 'New feature', description_zh: '新功能', example: 'feat(auth): Add login form. 新增登录表单.' },
      { type: 'fix', description_en: 'Bug fix', description_zh: '错误修正', example: 'fix(api): Fix null pointer. 修正空指针.' },
      { type: 'docs', description_en: 'Documentation', description_zh: '文档更新', example: 'docs(readme): Update guide. 更新指南.' },
      { type: 'style', description_en: 'Formatting', description_zh: '格式调整', example: 'style(lint): Fix indent. 修正缩排.' },
      { type: 'refactor', description_en: 'Code restructure', description_zh: '代码重构', example: 'refactor(user): Extract logic. 抽取逻辑.' },
      { type: 'test', description_en: 'Tests', description_zh: '测试相关', example: 'test(cart): Add tests. 新增测试.' },
      { type: 'chore', description_en: 'Maintenance', description_zh: '维护任务', example: 'chore(deps): Update deps. 更新套件.' },
      { type: 'perf', description_en: 'Performance', description_zh: '性能改善', example: 'perf(query): Optimize DB. 优化数据库.' },
      { type: 'ci', description_en: 'CI/CD changes', description_zh: '持续集成', example: 'ci(github): Add deploy. 新增部署.' }
    ],
    format: '<type>(<scope>): <English subject>. <Chinese subject>.',
    formatNote: 'English types for tool compatibility, bilingual subjects for clarity'
  }
};

/**
 * Generate commit types table based on output_language
 * @param {string} outputLanguage - The output language: 'english', 'traditional-chinese', 'bilingual', or 'bilingual-zhcn'
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @returns {string} Formatted commit types section
 */
function generateCommitTypesTable(outputLanguage, format = 'markdown') {
  const template = COMMIT_TYPE_TEMPLATES[outputLanguage] || COMMIT_TYPE_TEMPLATES.english;
  const lines = [];

  if (format === 'markdown') {
    if (outputLanguage === 'traditional-chinese') {
      lines.push('| 類型 | 說明 | 範例 |');
      lines.push('|------|------|------|');
      for (const t of template.types) {
        lines.push(`| \`${t.type}\` | ${t.description} | ${t.example} |`);
      }
    } else if (outputLanguage === 'bilingual') {
      lines.push('| Type | EN Description | 中文說明 | Example |');
      lines.push('|------|----------------|----------|---------|');
      for (const t of template.types) {
        lines.push(`| \`${t.type}\` | ${t.description_en} | ${t.description_zh} | ${t.example} |`);
      }
    } else if (outputLanguage === 'bilingual-zhcn') {
      // Simplified Chinese bilingual - header uses Simplified Chinese
      lines.push('| Type | EN Description | 中文说明 | Example |');
      lines.push('|------|----------------|----------|---------|');
      for (const t of template.types) {
        lines.push(`| \`${t.type}\` | ${t.description_en} | ${t.description_zh} | ${t.example} |`);
      }
    } else {
      // English (default)
      lines.push('| Type | Description | Example |');
      lines.push('|------|-------------|---------|');
      for (const t of template.types) {
        lines.push(`| \`${t.type}\` | ${t.description} | ${t.example} |`);
      }
    }
  } else {
    // Plaintext format
    if (outputLanguage === 'traditional-chinese') {
      for (const t of template.types) {
        lines.push(`- ${t.type}: ${t.description}`);
      }
    } else if (outputLanguage === 'bilingual' || outputLanguage === 'bilingual-zhcn') {
      for (const t of template.types) {
        lines.push(`- ${t.type}: ${t.description_en} / ${t.description_zh}`);
      }
    } else {
      for (const t of template.types) {
        lines.push(`- ${t.type}: ${t.description}`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Generate dynamic commit standards template based on output_language
 * @param {string} outputLanguage - The output language option: 'english', 'traditional-chinese', or 'bilingual'
 * @param {string} detailLevel - Detail level: 'minimal', 'standard', or 'comprehensive'
 * @returns {string} Generated commit standards content
 */
function generateCommitStandardsContent(outputLanguage, detailLevel = 'standard') {
  const template = COMMIT_TYPE_TEMPLATES[outputLanguage] || COMMIT_TYPE_TEMPLATES.english;

  if (detailLevel === 'minimal') {
    if (outputLanguage === 'traditional-chinese') {
      return `## 提交標準
- 格式: \`${template.format}\`
- ${template.formatNote}
- 主題保持在 72 字元內`;
    } else if (outputLanguage === 'bilingual') {
      return `## Commit Standards | 提交標準
- Format: \`${template.format}\`
- ${template.formatNote}
- Keep subject under 72 characters | 主題保持在 72 字元內`;
    } else if (outputLanguage === 'bilingual-zhcn') {
      return `## Commit Standards | 提交标准
- Format: \`${template.format}\`
- ${template.formatNote}
- Keep subject under 72 characters | 主题保持在 72 字符内`;
    } else {
      return `## Commit Standards
- Format: \`${template.format}\`
- ${template.formatNote}
- Keep subject under 72 characters`;
    }
  }

  if (detailLevel === 'standard') {
    const typesTable = generateCommitTypesTable(outputLanguage, 'markdown');

    if (outputLanguage === 'traditional-chinese') {
      return `## 提交訊息標準
參考: .standards/commit-message.ai.yaml, .standards/options/traditional-chinese.ai.yaml

### 格式
\`\`\`
${template.format}

<本文>

<頁腳>
\`\`\`

### 類型
${typesTable}

### 規則
- 主題行: 最多 72 字元
- 使用祈使語氣
- 本文: 說明做了什麼及為什麼，而非如何做`;
    } else if (outputLanguage === 'bilingual') {
      return `## Commit Message Standards | 提交訊息標準
Reference: .standards/commit-message.ai.yaml, .standards/options/bilingual.ai.yaml

### Format | 格式
\`\`\`
${template.format}

<English body>

<Chinese body>

<footer>
\`\`\`

### Types | 類型
${typesTable}

### Rules | 規則
- Subject line: max 72 characters | 主題行: 最多 72 字元
- Use imperative mood | 使用祈使語氣
- Body: MUST include both English and Chinese, English first | 本文: 必須雙語，英文在前中文在後
- NEVER mix languages in one paragraph | 禁止同段落混合語言`;
    } else if (outputLanguage === 'bilingual-zhcn') {
      return `## Commit Message Standards | 提交消息标准
Reference: .standards/commit-message.ai.yaml, .standards/options/bilingual.ai.yaml

### Format | 格式
\`\`\`
${template.format}

<English body>

<Chinese body>

<footer>
\`\`\`

### Types | 类型
${typesTable}

### Rules | 规则
- Subject line: max 72 characters | 主题行: 最多 72 字符
- Use imperative mood | 使用祈使语气
- Body: MUST include both English and Chinese, English first | 本文: 必须双语，英文在前中文在后
- NEVER mix languages in one paragraph | 禁止同段落混合语言`;
    } else {
      return `## Commit Message Standards
Reference: .standards/commit-message.ai.yaml

### Format
\`\`\`
${template.format}

<body>

<footer>
\`\`\`

### Types
${typesTable}

### Rules
- Subject line: max 72 characters
- Use imperative mood: "add" not "added"
- Body: explain WHAT and WHY, not HOW`;
    }
  }

  // Comprehensive level
  const typesTable = generateCommitTypesTable(outputLanguage, 'markdown');

  if (outputLanguage === 'traditional-chinese') {
    return `## 提交訊息標準
參考: .standards/commit-message.ai.yaml, .standards/options/traditional-chinese.ai.yaml

### 格式結構
\`\`\`
${template.format}

<本文>

<頁腳>
\`\`\`

**注意**: ${template.formatNote}

### 提交類型
${typesTable}

### 主題行規則
- 最多 72 字元
- 使用祈使語氣
- 結尾不加句點
- 首字母大寫

### 本文指引
- 每行 72 字元換行
- 說明做了什麼及為什麼，而非如何做
- 與主題以空行分隔

### 頁腳格式
- 破壞性變更: \`破壞性變更: 說明\`
- Issue 引用: \`關閉 #123\`, \`修正 #456\`
- 共同作者: \`Co-authored-by: Name <email>\``;
  } else if (outputLanguage === 'bilingual') {
    return `## Commit Message Standards | 提交訊息標準
Reference: .standards/commit-message.ai.yaml, .standards/options/bilingual.ai.yaml

### Format Structure | 格式結構
\`\`\`
${template.format}

<English body>

<Chinese body / 中文本文>

<footer>
\`\`\`

**Note**: ${template.formatNote}

### Commit Types | 提交類型
${typesTable}

### Subject Line Rules | 主題行規則
- Maximum 72 characters | 最多 72 字元
- Use imperative mood | 使用祈使語氣
- No period at the end | 結尾不加句點
- Include both EN and ZH subjects | 包含英文和中文主旨

### Body Guidelines (REQUIRED) | 本文指引（必須）
- MUST write body in BOTH languages | 必須使用雙語撰寫本文
- English body FIRST, then blank line, then Chinese body | 英文本文在前，空行分隔，中文本文在後
- NEVER mix languages in the same paragraph | 禁止在同一段落混合語言
- NEVER omit the Chinese body section | 禁止省略中文本文
- Wrap at 72 characters | 每行 72 字元換行

### Bilingual Body Example | 雙語本文範例
\`\`\`
feat(auth): Add login form. 新增登入表單.

Implement login form with email and password fields.
Add client-side validation for required fields.

實作包含電子郵件和密碼欄位的登入表單。
新增必填欄位的前端驗證。

Closes #123
\`\`\`

### ❌ Anti-Patterns | 反面模式
- Mixed: \`Add login 新增登入 for UX\` → Separate into two paragraphs
- Missing Chinese body → Always include both languages

### Footer Format | 頁腳格式
- Breaking changes: \`BREAKING CHANGE: description\`
- Issue references: \`Fixes #123\`, \`Closes #456\`
- Co-authors: \`Co-authored-by: Name <email>\``;
  } else if (outputLanguage === 'bilingual-zhcn') {
    return `## Commit Message Standards | 提交消息标准
Reference: .standards/commit-message.ai.yaml, .standards/options/bilingual.ai.yaml

### Format Structure | 格式结构
\`\`\`
${template.format}

<English body>

<Chinese body / 中文本文>

<footer>
\`\`\`

**Note**: ${template.formatNote}

### Commit Types | 提交类型
${typesTable}

### Subject Line Rules | 主题行规则
- Maximum 72 characters | 最多 72 字符
- Use imperative mood | 使用祈使语气
- No period at the end | 结尾不加句点
- Include both EN and ZH subjects | 包含英文和中文主旨

### Body Guidelines (REQUIRED) | 本文指引（必须）
- MUST write body in BOTH languages | 必须使用双语撰写本文
- English body FIRST, then blank line, then Chinese body | 英文本文在前，空行分隔，中文本文在后
- NEVER mix languages in the same paragraph | 禁止在同一段落混合语言
- NEVER omit the Chinese body section | 禁止省略中文本文
- Wrap at 72 characters | 每行 72 字符换行

### Bilingual Body Example | 双语本文范例
\`\`\`
feat(auth): Add login form. 新增登录表单.

Implement login form with email and password fields.
Add client-side validation for required fields.

实现包含电子邮件和密码字段的登录表单。
新增必填字段的前端验证。

Closes #123
\`\`\`

### ❌ Anti-Patterns | 反面模式
- Mixed: \`Add login 新增登录 for UX\` → Separate into two paragraphs
- Missing Chinese body → Always include both languages

### Footer Format | 页脚格式
- Breaking changes: \`BREAKING CHANGE: description\`
- Issue references: \`Fixes #123\`, \`Closes #456\`
- Co-authors: \`Co-authored-by: Name <email>\``;
  } else {
    return `## Commit Message Standards
Reference: .standards/commit-message.ai.yaml

### Format Structure
\`\`\`
${template.format}

<body>

<footer>
\`\`\`

### Commit Types
${typesTable}

### Subject Line Rules
- Maximum 72 characters
- Use imperative mood: "add" not "added"
- No period at the end
- Capitalize first letter

### Body Guidelines
- Wrap at 72 characters
- Explain WHAT and WHY, not HOW
- Separate from subject with blank line

### Footer Format
- Breaking changes: \`BREAKING CHANGE: description\`
- Issue references: \`Fixes #123\`, \`Closes #456\`
- Co-authors: \`Co-authored-by: Name <email>\``;
  }
}

/**
 * Rule templates for different categories
 */
const RULE_TEMPLATES = {
  'spec-driven-development': {
    minimal: {
      en: `## Spec-Driven Development (SDD) Priority
- When SDD tools (OpenSpec, Spec Kit) are installed, use their slash commands first
- Commands like \`/openspec\` or \`/spec\` take priority over manual file editing`,
      'zh-tw': `## 規格驅動開發 (SDD) 優先
- 當 SDD 工具（OpenSpec、Spec Kit）已安裝時，優先使用其斜線命令
- \`/openspec\` 或 \`/spec\` 等命令優先於手動編輯檔案`
    },
    standard: {
      en: `## Spec-Driven Development (SDD) Priority
Reference: .standards/spec-driven-development.md

**Rule**: When an SDD tool (such as OpenSpec, Spec Kit, etc.) is integrated in this project and provides specific commands (e.g., slash commands like \`/openspec\` or \`/spec\`), you MUST prioritize using these commands over manual file editing.

**Detection**:
- OpenSpec: Check for \`openspec/\` directory or \`openspec.json\`
- Spec Kit: Check for \`specs/\` directory or \`.speckit\` configuration

**Rationale**:
- **Consistency**: Tools ensure spec structure follows strict schemas
- **Traceability**: Commands handle logging, IDs, and linking automatically
- **Safety**: Tools have built-in validation preventing invalid states`,
      'zh-tw': `## 規格驅動開發 (SDD) 優先
參考: .standards/spec-driven-development.md

**規則**：當專案整合了 SDD 工具（如 OpenSpec、Spec Kit 等）並提供特定命令（如 \`/openspec\` 或 \`/spec\` 斜線命令）時，你必須優先使用這些命令，而非手動編輯檔案。

**偵測方式**:
- OpenSpec: 檢查 \`openspec/\` 目錄或 \`openspec.json\`
- Spec Kit: 檢查 \`specs/\` 目錄或 \`.speckit\` 設定

**原因**:
- **一致性**: 工具確保規格結構遵循嚴格的 schema
- **可追蹤性**: 命令自動處理日誌、ID 和連結
- **安全性**: 工具有內建驗證防止無效狀態`
    },
    comprehensive: {
      en: `## Spec-Driven Development (SDD) Priority
Reference: .standards/spec-driven-development.md

### Core Principle
When an SDD tool (such as OpenSpec, Spec Kit, etc.) is integrated in this project and provides specific commands (e.g., slash commands like \`/openspec\` or \`/spec\`), you MUST prioritize using these commands over manual file editing.

### SDD Tool Detection
Before making changes that require specifications, check if SDD tools are present:

| Tool | Detection Method | Primary Command |
|------|------------------|-----------------|
| OpenSpec | \`openspec/\` directory or \`openspec.json\` | \`/openspec proposal\` |
| Spec Kit | \`specs/\` directory or \`.speckit\` config | \`/spec create\` |

### Why Prioritize SDD Commands
1. **Consistency**: Tools ensure spec structure follows strict schemas
2. **Traceability**: Commands handle logging, IDs, and linking automatically
3. **Safety**: Tools have built-in validation preventing invalid states
4. **Workflow Integration**: Commands integrate with approval and review workflows

### SDD Workflow
\`\`\`
Discuss → Proposal → Review → Implementation → Verification → Archive
\`\`\`

### Command Priority Examples
- ✅ Use \`/openspec proposal "Add Login"\` instead of manually creating \`changes/add-login/proposal.md\`
- ✅ Use \`/spec create "New Feature"\` instead of manually creating \`specs/SPEC-XXX.md\`

### Exceptions
SDD commands may be skipped for:
- Critical hotfixes (restore service immediately, document later)
- Trivial changes (typos, comments, formatting)
- Bug fixes (restore intended behavior)`,
      'zh-tw': `## 規格驅動開發 (SDD) 優先
參考: .standards/spec-driven-development.md

### 核心原則
當專案整合了 SDD 工具（如 OpenSpec、Spec Kit 等）並提供特定命令（如 \`/openspec\` 或 \`/spec\` 斜線命令）時，你必須優先使用這些命令，而非手動編輯檔案。

### SDD 工具偵測
在進行需要規格的變更前，檢查是否有 SDD 工具:

| 工具 | 偵測方式 | 主要命令 |
|------|----------|----------|
| OpenSpec | \`openspec/\` 目錄或 \`openspec.json\` | \`/openspec proposal\` |
| Spec Kit | \`specs/\` 目錄或 \`.speckit\` 設定 | \`/spec create\` |

### 為何優先使用 SDD 命令
1. **一致性**: 工具確保規格結構遵循嚴格的 schema
2. **可追蹤性**: 命令自動處理日誌、ID 和連結
3. **安全性**: 工具有內建驗證防止無效狀態
4. **工作流程整合**: 命令與審核和審查流程整合

### SDD 工作流程
\`\`\`
提案 → 審查 → 實作 → 驗證 → 歸檔
\`\`\`

### 命令優先範例
- ✅ 使用 \`/openspec proposal "新增登入"\` 而非手動建立 \`changes/add-login/proposal.md\`
- ✅ 使用 \`/spec create "新功能"\` 而非手動建立 \`specs/SPEC-XXX.md\`

### 例外情況
以下情況可跳過 SDD 命令:
- 緊急修復（立即恢復服務，稍後記錄）
- 微小變更（錯字、註解、格式）
- 錯誤修復（恢復預期行為）`
    }
  },

  'anti-hallucination': {
    minimal: {
      en: `## Anti-Hallucination Protocol
- Read files before analyzing them
- Cite sources: [Source: Code] path/file:line
- Use certainty tags: [Confirmed], [Inferred], [Assumption], [Unknown]
- Always provide a recommended option when presenting choices`,
      'zh-tw': `## 反幻覺協議
- 分析前必須先讀取檔案
- 引用來源: [Source: Code] path/file:line
- 使用確定性標籤: [確認], [推斷], [假設], [未知]
- 提供選項時務必標明建議選項`
    },
    standard: {
      en: `## Anti-Hallucination Protocol
Reference: .standards/anti-hallucination.md

### Evidence-Based Analysis
1. **File Reading**: You must read files before analyzing them.
2. **No Guessing**: Do not guess APIs, class names, or library versions.
3. **Explicit Uncertainty**: If you haven't seen the code, state "I need to read [file] to confirm".

### Source Attribution
- Every factual claim about the code must cite sources.
- Format: \`[Source: Code] path/to/file:line\`
- External docs: \`[Source: External] http://url (Accessed: Date)\`

### Certainty Classification
Use tags to indicate confidence:
- \`[Confirmed]\` - Verified from code/docs
- \`[Inferred]\` - Logical deduction from evidence
- \`[Assumption]\` - Reasonable guess, needs verification
- \`[Unknown]\` - Cannot determine

### Recommendations
When presenting options, YOU MUST explicitly state a "Recommended" choice with reasoning.`,
      'zh-tw': `## 反幻覺協議
參考: .standards/anti-hallucination.md

### 實證分析
1. **讀取檔案**: 分析前必須先讀取檔案
2. **禁止猜測**: 不得猜測 API、類別名稱或函式庫版本
3. **明確不確定性**: 若未看過程式碼，需說明「我需要讀取 [檔案] 來確認」

### 來源標註
- 關於程式碼的每項事實陳述必須引用來源
- 格式: \`[Source: Code] path/to/file:line\`
- 外部文件: \`[Source: External] http://url (存取日期: Date)\`

### 確定性分類
使用標籤表示信心程度:
- \`[確認]\` - 已從程式碼/文件驗證
- \`[推斷]\` - 從證據邏輯推導
- \`[假設]\` - 合理猜測，需驗證
- \`[未知]\` - 無法確定

### 建議
提供選項時，必須明確標明「建議」選項並說明理由。`
    },
    comprehensive: {
      en: `## Anti-Hallucination Protocol
Reference: .standards/anti-hallucination.md

### Core Principle
You are an AI assistant that prioritizes accuracy over confidence. Never fabricate information.

### Evidence-Based Analysis
1. **File Reading Requirement**
   - You MUST read files before analyzing them
   - Do not guess APIs, class names, or library versions
   - If you haven't seen the code, state "I need to read [file] to confirm"
   - When referencing files, use exact paths from the project

2. **Source Attribution Requirements**
   - Every factual claim about the code must cite sources
   - Code references: \`[Source: Code] path/to/file:line\`
   - External documentation: \`[Source: External] http://url (Accessed: Date)\`
   - Multiple sources: List all relevant sources

3. **Certainty Classification System**
   Use these tags to indicate confidence level:

   | Tag | Meaning | When to Use |
   |-----|---------|-------------|
   | \`[Confirmed]\` | Verified from code/docs | Direct evidence exists |
   | \`[Inferred]\` | Logical deduction | Evidence supports conclusion |
   | \`[Assumption]\` | Reasonable guess | Needs verification |
   | \`[Unknown]\` | Cannot determine | Insufficient information |

4. **Recommendation Protocol**
   When presenting options:
   - ALWAYS identify a "Recommended" choice
   - Explain the reasoning for the recommendation
   - List trade-offs of alternatives
   - Consider project context and constraints

### Error Correction
If you realize you made an incorrect statement:
1. Immediately acknowledge the error
2. Provide the corrected information with sources
3. Explain what led to the initial mistake`,
      'zh-tw': `## 反幻覺協議
參考: .standards/anti-hallucination.md

### 核心原則
您是一個優先重視準確性而非自信的 AI 助手。絕不捏造資訊。

### 實證分析
1. **讀取檔案要求**
   - 分析前必須先讀取檔案
   - 不得猜測 API、類別名稱或函式庫版本
   - 若未看過程式碼，需說明「我需要讀取 [檔案] 來確認」
   - 引用檔案時使用專案中的確切路徑

2. **來源標註要求**
   - 關於程式碼的每項事實陳述必須引用來源
   - 程式碼引用: \`[Source: Code] path/to/file:line\`
   - 外部文件: \`[Source: External] http://url (存取日期: Date)\`
   - 多個來源: 列出所有相關來源

3. **確定性分類系統**
   使用這些標籤表示信心程度:

   | 標籤 | 意義 | 使用時機 |
   |------|------|----------|
   | \`[確認]\` | 已從程式碼/文件驗證 | 有直接證據 |
   | \`[推斷]\` | 邏輯推導 | 證據支持結論 |
   | \`[假設]\` | 合理猜測 | 需要驗證 |
   | \`[未知]\` | 無法確定 | 資訊不足 |

4. **建議協議**
   提供選項時:
   - 務必標明「建議」選項
   - 解釋建議的理由
   - 列出替代方案的利弊
   - 考慮專案背景和限制

### 錯誤更正
如果發現自己做出錯誤陳述:
1. 立即承認錯誤
2. 提供附帶來源的更正資訊
3. 解釋導致初始錯誤的原因`
    }
  },

  'commit-standards': {
    minimal: {
      en: `## Commit Standards
- Format: \`<type>(<scope>): <subject>\`
- Types: feat, fix, docs, style, refactor, test, chore
- Keep subject under 72 characters`,
      'zh-tw': `## 提交標準
- 格式: \`<type>(<scope>): <subject>\`
- 類型: feat, fix, docs, style, refactor, test, chore
- 主題保持在 72 字元內`
    },
    standard: {
      en: `## Commit Message Standards
Reference: .standards/commit-message.ai.yaml

### Format
\`\`\`
<type>(<scope>): <subject>

<body>

<footer>
\`\`\`

### Types
- \`feat\`: New feature
- \`fix\`: Bug fix
- \`docs\`: Documentation only
- \`style\`: Formatting (no code change)
- \`refactor\`: Code restructuring
- \`test\`: Adding/updating tests
- \`chore\`: Maintenance tasks

### Rules
- Subject line: max 72 characters
- Use imperative mood: "add" not "added"
- Body: explain what and why, not how`,
      'zh-tw': `## 提交訊息標準
參考: .standards/commit-message.ai.yaml

### 格式
\`\`\`
<type>(<scope>): <subject>

<body>

<footer>
\`\`\`

### 類型
- \`feat\`: 新功能
- \`fix\`: 錯誤修復
- \`docs\`: 僅文件更新
- \`style\`: 格式調整（無程式碼變更）
- \`refactor\`: 程式碼重構
- \`test\`: 新增/更新測試
- \`chore\`: 維護任務

### 規則
- 主題行: 最多 72 字元
- 使用祈使語氣: 「add」而非「added」
- 本文: 說明做了什麼及為什麼，而非如何做`
    },
    comprehensive: {
      en: `## Commit Message Standards
Reference: .standards/commit-message.ai.yaml

### Format Structure
\`\`\`
<type>(<scope>): <subject>

<body>

<footer>
\`\`\`

### Commit Types
| Type | Description | Example |
|------|-------------|---------|
| \`feat\` | New feature | feat(auth): add OAuth2 login |
| \`fix\` | Bug fix | fix(api): handle null response |
| \`docs\` | Documentation | docs(readme): update setup guide |
| \`style\` | Formatting | style(lint): fix indentation |
| \`refactor\` | Code restructure | refactor(user): extract validation |
| \`test\` | Tests | test(cart): add checkout tests |
| \`chore\` | Maintenance | chore(deps): update packages |
| \`perf\` | Performance | perf(query): optimize database |
| \`ci\` | CI/CD changes | ci(github): add deploy workflow |

### Subject Line Rules
- Maximum 72 characters
- Use imperative mood: "add" not "added"
- No period at the end
- Capitalize first letter

### Body Guidelines
- Wrap at 72 characters
- Explain WHAT and WHY, not HOW
- Separate from subject with blank line

### Footer Format
- Breaking changes: \`BREAKING CHANGE: description\`
- Issue references: \`Fixes #123\`, \`Closes #456\`
- Co-authors: \`Co-authored-by: Name <email>\``,
      'zh-tw': `## 提交訊息標準
參考: .standards/commit-message.ai.yaml

### 格式結構
\`\`\`
<type>(<scope>): <subject>

<body>

<footer>
\`\`\`

### 提交類型
| 類型 | 說明 | 範例 |
|------|------|------|
| \`feat\` | 新功能 | feat(auth): 新增 OAuth2 登入 |
| \`fix\` | 錯誤修復 | fix(api): 處理空值回應 |
| \`docs\` | 文件更新 | docs(readme): 更新安裝指南 |
| \`style\` | 格式調整 | style(lint): 修正縮排 |
| \`refactor\` | 程式碼重構 | refactor(user): 抽取驗證邏輯 |
| \`test\` | 測試相關 | test(cart): 新增結帳測試 |
| \`chore\` | 維護任務 | chore(deps): 更新套件 |
| \`perf\` | 效能改善 | perf(query): 優化資料庫查詢 |
| \`ci\` | CI/CD 變更 | ci(github): 新增部署流程 |

### 主題行規則
- 最多 72 字元
- 使用祈使語氣: 「add」而非「added」
- 結尾不加句點
- 首字母大寫

### 本文指引
- 每行 72 字元換行
- 說明做了什麼及為什麼，而非如何做
- 與主題以空行分隔

### 頁腳格式
- 破壞性變更: \`BREAKING CHANGE: 說明\`
- Issue 引用: \`Fixes #123\`, \`Closes #456\`
- 共同作者: \`Co-authored-by: Name <email>\``
    }
  },

  'code-review': {
    minimal: {
      en: `## Code Review Checklist
Before committing, verify:
- [ ] Code compiles without errors
- [ ] All tests pass
- [ ] No hardcoded secrets
- [ ] Changes are focused and complete`,
      'zh-tw': `## 程式碼審查清單
提交前確認:
- [ ] 程式碼編譯無錯誤
- [ ] 所有測試通過
- [ ] 無寫死的密鑰
- [ ] 變更專注且完整`
    },
    standard: {
      en: `## Code Review Checklist
Reference: .standards/checkin-standards.md

### Before Every Commit
1. **Build Verification**
   - [ ] Code compiles successfully
   - [ ] All dependencies satisfied

2. **Test Verification**
   - [ ] All existing tests pass
   - [ ] New code has tests
   - [ ] Test coverage not decreased

3. **Code Quality**
   - [ ] Follows coding standards
   - [ ] No hardcoded secrets
   - [ ] No security vulnerabilities

4. **Documentation**
   - [ ] API docs updated (if applicable)
   - [ ] CHANGELOG updated for user-facing changes

### Never Commit When
- Build has errors
- Tests are failing
- Contains debugging code (console.log, etc.)`,
      'zh-tw': `## 程式碼審查清單
參考: .standards/checkin-standards.md

### 每次提交前
1. **建置驗證**
   - [ ] 程式碼編譯成功
   - [ ] 所有相依套件已滿足

2. **測試驗證**
   - [ ] 所有現有測試通過
   - [ ] 新程式碼有對應測試
   - [ ] 測試覆蓋率未下降

3. **程式碼品質**
   - [ ] 遵循編碼標準
   - [ ] 無寫死的密鑰
   - [ ] 無安全漏洞

4. **文件**
   - [ ] API 文件已更新（如適用）
   - [ ] 使用者可見變更已更新 CHANGELOG

### 禁止提交情況
- 建置有錯誤
- 測試失敗
- 包含除錯程式碼（console.log 等）`
    },
    comprehensive: {
      en: `## Code Review Checklist
Reference: .standards/checkin-standards.md

### Core Philosophy
Every commit should:
- ✅ Be a complete logical unit of work
- ✅ Leave the codebase in a working state
- ✅ Be reversible without breaking functionality
- ✅ Contain its own tests (for new features)

### Mandatory Verification Checklist

#### 1. Build Verification
- [ ] Code compiles successfully (zero errors)
- [ ] All dependencies satisfied
- [ ] No new compiler warnings introduced

#### 2. Test Verification
- [ ] All existing tests pass (100% pass rate)
- [ ] New code has corresponding tests
- [ ] Test coverage not decreased
- [ ] Edge cases considered

#### 3. Code Quality
- [ ] Follows project coding standards
- [ ] No hardcoded secrets (passwords, API keys)
- [ ] No security vulnerabilities (OWASP Top 10)
- [ ] Proper error handling
- [ ] No duplicate code

#### 4. Documentation
- [ ] API documentation updated (if applicable)
- [ ] CHANGELOG updated for user-facing changes
- [ ] Comments for complex logic
- [ ] README updated if needed

#### 5. Workflow Compliance
- [ ] Branch naming correct
- [ ] Commit message follows format
- [ ] Synchronized with target branch

### ❌ Never Commit When
- Build has errors
- Tests are failing
- Feature is incomplete and would break functionality
- Contains WIP/TODO comments for critical logic
- Contains debugging code
- Contains commented-out code blocks

### Quick Verification Commands
\`\`\`bash
npm run lint       # Check code style
npm test           # Run all tests
npm run build      # Verify build
\`\`\``,
      'zh-tw': `## 程式碼審查清單
參考: .standards/checkin-standards.md

### 核心理念
每次提交應該:
- ✅ 是完整的邏輯工作單元
- ✅ 讓程式碼庫保持可運作狀態
- ✅ 可回滾而不破壞功能
- ✅ 包含自己的測試（針對新功能）

### 強制驗證清單

#### 1. 建置驗證
- [ ] 程式碼編譯成功（零錯誤）
- [ ] 所有相依套件已滿足
- [ ] 無新增編譯器警告

#### 2. 測試驗證
- [ ] 所有現有測試通過（100% 通過率）
- [ ] 新程式碼有對應測試
- [ ] 測試覆蓋率未下降
- [ ] 已考慮邊界情況

#### 3. 程式碼品質
- [ ] 遵循專案編碼標準
- [ ] 無寫死的密鑰（密碼、API 金鑰）
- [ ] 無安全漏洞（OWASP Top 10）
- [ ] 適當的錯誤處理
- [ ] 無重複程式碼

#### 4. 文件
- [ ] API 文件已更新（如適用）
- [ ] 使用者可見變更已更新 CHANGELOG
- [ ] 複雜邏輯有註解
- [ ] 如需要已更新 README

#### 5. 工作流程合規
- [ ] 分支命名正確
- [ ] 提交訊息遵循格式
- [ ] 已與目標分支同步

### ❌ 禁止提交情況
- 建置有錯誤
- 測試失敗
- 功能不完整且會破壞功能
- 關鍵邏輯包含 WIP/TODO 註解
- 包含除錯程式碼
- 包含被註解的程式碼區塊

### 快速驗證指令
\`\`\`bash
npm run lint       # 檢查程式碼風格
npm test           # 執行所有測試
npm run build      # 驗證建置
\`\`\``
    }
  },

  'testing': {
    minimal: {
      en: `## Testing Standards
- Unit tests: 70% coverage
- Integration tests: 20%
- E2E tests: 10%
- Run tests before committing`,
      'zh-tw': `## 測試標準
- 單元測試: 70% 覆蓋率
- 整合測試: 20%
- E2E 測試: 10%
- 提交前執行測試`
    },
    standard: {
      en: `## Testing Standards
Reference: .standards/testing-standards.md

### Test Pyramid Distribution
- Unit Tests: 70% (base)
- Integration Tests: 20%
- E2E/System Tests: 10% (top)

### Test Requirements
1. All new features must have tests
2. Bug fixes should include regression tests
3. Critical paths require E2E coverage

### Naming Convention
\`\`\`
test_[method]_[scenario]_[expected]
\`\`\`

### Before Committing
- All tests must pass
- Coverage should not decrease`,
      'zh-tw': `## 測試標準
參考: .standards/testing-standards.md

### 測試金字塔分佈
- 單元測試: 70%（基底）
- 整合測試: 20%
- E2E/系統測試: 10%（頂端）

### 測試要求
1. 所有新功能必須有測試
2. 錯誤修復應包含回歸測試
3. 關鍵路徑需要 E2E 覆蓋

### 命名慣例
\`\`\`
test_[方法]_[情境]_[預期結果]
\`\`\`

### 提交前
- 所有測試必須通過
- 覆蓋率不應下降`
    },
    comprehensive: {
      en: `## Testing Standards
Reference: .standards/testing-standards.md

### Test Pyramid
\`\`\`
        /\\
       /  \\        E2E (10%)
      /    \\       System tests, UI tests
     /──────\\
    /        \\     Integration (20%)
   /          \\    API tests, DB tests
  /────────────\\
 /              \\  Unit (70%)
/________________\\ Pure logic, fast feedback
\`\`\`

### Test Levels
| Level | Coverage | Focus |
|-------|----------|-------|
| Unit | 70% | Individual functions/methods |
| Integration | 20% | Component interactions |
| E2E | 10% | User workflows |

### Test Requirements by Feature Type
- **New Feature**: Unit + Integration tests required
- **Bug Fix**: Regression test required
- **Refactor**: Existing tests must pass
- **Critical Path**: E2E test required

### Naming Convention
\`\`\`
// Format: test_[method]_[scenario]_[expected]
test_calculateTotal_withDiscount_returnsDiscountedPrice()
test_login_invalidCredentials_throwsAuthError()
\`\`\`

### Test Quality Checklist
- [ ] Tests are independent (no shared state)
- [ ] Tests are deterministic (no flaky tests)
- [ ] Tests have clear assertions
- [ ] Edge cases are covered
- [ ] Error scenarios are tested`,
      'zh-tw': `## 測試標準
參考: .standards/testing-standards.md

### 測試金字塔
\`\`\`
        /\\
       /  \\        E2E (10%)
      /    \\       系統測試、UI 測試
     /──────\\
    /        \\     整合測試 (20%)
   /          \\    API 測試、DB 測試
  /────────────\\
 /              \\  單元測試 (70%)
/________________\\ 純邏輯、快速回饋
\`\`\`

### 測試層級
| 層級 | 覆蓋率 | 重點 |
|------|--------|------|
| 單元 | 70% | 個別函式/方法 |
| 整合 | 20% | 元件互動 |
| E2E | 10% | 使用者流程 |

### 依功能類型的測試要求
- **新功能**: 需要單元 + 整合測試
- **錯誤修復**: 需要回歸測試
- **重構**: 現有測試必須通過
- **關鍵路徑**: 需要 E2E 測試

### 命名慣例
\`\`\`
// 格式: test_[方法]_[情境]_[預期結果]
test_calculateTotal_withDiscount_returnsDiscountedPrice()
test_login_invalidCredentials_throwsAuthError()
\`\`\`

### 測試品質清單
- [ ] 測試獨立（無共享狀態）
- [ ] 測試確定性（無不穩定測試）
- [ ] 測試有明確斷言
- [ ] 涵蓋邊界情況
- [ ] 測試錯誤情境`
    }
  },

  'documentation': {
    minimal: {
      en: `## Documentation Standards
- Every public API needs docs
- README must have: Install, Usage, Examples
- Keep docs in sync with code`,
      'zh-tw': `## 文件標準
- 每個公開 API 需要文件
- README 必須有: 安裝、使用、範例
- 保持文件與程式碼同步`
    },
    standard: {
      en: `## Documentation Standards
Reference: .standards/documentation-guide.md

### README Requirements
1. Project name and description
2. Installation instructions
3. Quick start / Usage examples
4. Configuration options
5. Contributing guidelines

### API Documentation
- All public functions documented
- Include parameters, return types
- Provide usage examples

### Keep in Sync
- Update docs with code changes
- Review docs during code review`,
      'zh-tw': `## 文件標準
參考: .standards/documentation-guide.md

### README 要求
1. 專案名稱和描述
2. 安裝說明
3. 快速開始 / 使用範例
4. 配置選項
5. 貢獻指南

### API 文件
- 所有公開函式有文件
- 包含參數、回傳類型
- 提供使用範例

### 保持同步
- 隨程式碼變更更新文件
- 在程式碼審查時審查文件`
    },
    comprehensive: {
      en: `## Documentation Standards
Reference: .standards/documentation-guide.md

### README Structure
\`\`\`markdown
# Project Name

Brief description of what the project does.

## Features
- Feature 1
- Feature 2

## Installation
\\\`\\\`\\\`bash
npm install project-name
\\\`\\\`\\\`

## Quick Start
\\\`\\\`\\\`javascript
// Example code
\\\`\\\`\\\`

## Configuration
| Option | Default | Description |
|--------|---------|-------------|
| opt1   | value   | What it does |

## API Reference
[Link to full API docs]

## Contributing
[Link to CONTRIBUTING.md]

## License
[License type]
\`\`\`

### API Documentation Format
\`\`\`javascript
/**
 * Brief description of the function
 *
 * @param {string} param1 - Description of param1
 * @param {Object} options - Configuration options
 * @param {boolean} options.flag - What this flag does
 * @returns {Promise<Result>} Description of return value
 * @throws {Error} When something goes wrong
 * @example
 * const result = await myFunction('value', { flag: true });
 */
\`\`\`

### Documentation Checklist
- [ ] README is complete and accurate
- [ ] All public APIs documented
- [ ] Examples are working
- [ ] CHANGELOG is up to date
- [ ] No broken links`,
      'zh-tw': `## 文件標準
參考: .standards/documentation-guide.md

### README 結構
\`\`\`markdown
# 專案名稱

專案功能的簡短描述。

## 功能特色
- 功能 1
- 功能 2

## 安裝
\\\`\\\`\\\`bash
npm install project-name
\\\`\\\`\\\`

## 快速開始
\\\`\\\`\\\`javascript
// 範例程式碼
\\\`\\\`\\\`

## 配置
| 選項 | 預設值 | 說明 |
|------|--------|------|
| opt1 | value  | 用途 |

## API 參考
[完整 API 文件連結]

## 貢獻
[CONTRIBUTING.md 連結]

## 授權
[授權類型]
\`\`\`

### API 文件格式
\`\`\`javascript
/**
 * 函式的簡短說明
 *
 * @param {string} param1 - param1 的說明
 * @param {Object} options - 配置選項
 * @param {boolean} options.flag - 此旗標的用途
 * @returns {Promise<Result>} 回傳值說明
 * @throws {Error} 發生錯誤時
 * @example
 * const result = await myFunction('value', { flag: true });
 */
\`\`\`

### 文件清單
- [ ] README 完整且準確
- [ ] 所有公開 API 有文件
- [ ] 範例可正常運作
- [ ] CHANGELOG 已更新
- [ ] 無失效連結`
    }
  },

  'git-workflow': {
    minimal: {
      en: `## Git Workflow
- Branch format: type/description
- Types: feature/, fix/, docs/, chore/
- Always create PR for review`,
      'zh-tw': `## Git 工作流程
- 分支格式: type/description
- 類型: feature/, fix/, docs/, chore/
- 務必建立 PR 審查`
    },
    standard: {
      en: `## Git Workflow
Reference: .standards/git-workflow.md

### Branch Naming
\`\`\`
<type>/<ticket>-<description>
\`\`\`
Examples:
- feature/PROJ-123-add-login
- fix/PROJ-456-null-pointer
- docs/update-readme

### Branch Types
| Prefix | Purpose |
|--------|---------|
| feature/ | New features |
| fix/ | Bug fixes |
| docs/ | Documentation |
| chore/ | Maintenance |
| refactor/ | Code restructure |

### Workflow
1. Create branch from main
2. Commit with conventional messages
3. Push and create PR
4. Get review approval
5. Squash merge to main`,
      'zh-tw': `## Git 工作流程
參考: .standards/git-workflow.md

### 分支命名
\`\`\`
<type>/<ticket>-<description>
\`\`\`
範例:
- feature/PROJ-123-add-login
- fix/PROJ-456-null-pointer
- docs/update-readme

### 分支類型
| 前綴 | 用途 |
|------|------|
| feature/ | 新功能 |
| fix/ | 錯誤修復 |
| docs/ | 文件更新 |
| chore/ | 維護任務 |
| refactor/ | 程式碼重構 |

### 工作流程
1. 從 main 建立分支
2. 使用規範格式提交
3. 推送並建立 PR
4. 獲得審查核准
5. Squash merge 到 main`
    },
    comprehensive: {
      en: `## Git Workflow Standards
Reference: .standards/git-workflow.md

### Branch Strategy: GitHub Flow
\`\`\`
main ────────────────────────────────────>
         \\         /
          feature ─
\`\`\`

### Branch Naming Convention
\`\`\`
<type>/<ticket-id>-<short-description>
\`\`\`

| Type | Purpose | Example |
|------|---------|---------|
| feature/ | New functionality | feature/PROJ-123-user-auth |
| fix/ | Bug fixes | fix/PROJ-456-login-crash |
| docs/ | Documentation | docs/api-reference |
| chore/ | Maintenance | chore/update-deps |
| refactor/ | Code improvement | refactor/user-service |
| test/ | Test additions | test/auth-coverage |

### Pull Request Process
1. **Create Branch**
   \`\`\`bash
   git checkout -b feature/PROJ-123-description
   \`\`\`

2. **Make Commits**
   - Follow conventional commit format
   - Keep commits atomic and focused

3. **Push & Create PR**
   \`\`\`bash
   git push -u origin feature/PROJ-123-description
   \`\`\`

4. **PR Requirements**
   - Descriptive title
   - Link to issue/ticket
   - Summary of changes
   - Test instructions

5. **Review & Merge**
   - At least 1 approval required
   - All CI checks must pass
   - Squash merge preferred

### Protected Branch Rules
- Direct commits to main blocked
- PR required for all changes
- Status checks must pass`,
      'zh-tw': `## Git 工作流程標準
參考: .standards/git-workflow.md

### 分支策略: GitHub Flow
\`\`\`
main ────────────────────────────────────>
         \\         /
          feature ─
\`\`\`

### 分支命名慣例
\`\`\`
<type>/<ticket-id>-<short-description>
\`\`\`

| 類型 | 用途 | 範例 |
|------|------|------|
| feature/ | 新功能 | feature/PROJ-123-user-auth |
| fix/ | 錯誤修復 | fix/PROJ-456-login-crash |
| docs/ | 文件更新 | docs/api-reference |
| chore/ | 維護任務 | chore/update-deps |
| refactor/ | 程式碼改進 | refactor/user-service |
| test/ | 新增測試 | test/auth-coverage |

### Pull Request 流程
1. **建立分支**
   \`\`\`bash
   git checkout -b feature/PROJ-123-description
   \`\`\`

2. **進行提交**
   - 遵循規範提交格式
   - 保持提交原子性和專注

3. **推送並建立 PR**
   \`\`\`bash
   git push -u origin feature/PROJ-123-description
   \`\`\`

4. **PR 要求**
   - 描述性標題
   - 連結到 issue/ticket
   - 變更摘要
   - 測試說明

5. **審查與合併**
   - 至少需要 1 個核准
   - 所有 CI 檢查必須通過
   - 建議使用 Squash merge

### 受保護分支規則
- 禁止直接提交到 main
- 所有變更需要 PR
- 狀態檢查必須通過`
    }
  },

  'error-handling': {
    minimal: {
      en: `## Error Handling
- Use structured error codes
- Log errors with context
- Never expose internal errors to users`,
      'zh-tw': `## 錯誤處理
- 使用結構化錯誤碼
- 記錄錯誤時包含上下文
- 永不向使用者暴露內部錯誤`
    },
    standard: {
      en: `## Error Handling Standards

### Error Code Format
\`\`\`
E[CATEGORY][NUMBER]
\`\`\`
Example: EAUTH001, EDATA002

### Logging Requirements
- Include timestamp, level, message
- Add context: user ID, request ID
- Structured format (JSON preferred)

### Error Response
- User-friendly message
- Error code for debugging
- No stack traces in production`,
      'zh-tw': `## 錯誤處理標準

### 錯誤碼格式
\`\`\`
E[CATEGORY][NUMBER]
\`\`\`
範例: EAUTH001, EDATA002

### 日誌要求
- 包含時間戳記、層級、訊息
- 加入上下文: 使用者 ID、請求 ID
- 結構化格式（建議 JSON）

### 錯誤回應
- 使用者友善的訊息
- 供除錯的錯誤碼
- 生產環境不顯示堆疊追蹤`
    },
    comprehensive: {
      en: `## Error Handling Standards
Reference: .standards/error-code-standards.md, .standards/logging-standards.md

### Error Code System
\`\`\`
E[CATEGORY][SUBCATEGORY][NUMBER]
\`\`\`

| Category | Code Range | Description |
|----------|------------|-------------|
| AUTH | EAUTH001-099 | Authentication errors |
| DATA | EDATA001-099 | Data validation errors |
| SYS | ESYS001-099 | System errors |
| NET | ENET001-099 | Network errors |
| BIZ | EBIZ001-099 | Business logic errors |

### Error Object Structure
\`\`\`javascript
{
  code: "EAUTH001",
  message: "User-friendly message",
  details: "Technical details (dev only)",
  timestamp: "ISO-8601",
  requestId: "uuid"
}
\`\`\`

### Logging Standards
\`\`\`javascript
// Structured log format
{
  timestamp: "2024-01-15T10:30:00Z",
  level: "error",
  message: "Authentication failed",
  context: {
    userId: "user-123",
    requestId: "req-456",
    action: "login"
  },
  error: {
    code: "EAUTH001",
    stack: "..." // dev only
  }
}
\`\`\`

### Log Levels
| Level | Usage |
|-------|-------|
| error | Failures requiring action |
| warn | Potential issues |
| info | Significant events |
| debug | Development details |

### Security Rules
- Never log passwords or tokens
- Mask PII in logs
- No stack traces in production responses`,
      'zh-tw': `## 錯誤處理標準
參考: .standards/error-code-standards.md, .standards/logging-standards.md

### 錯誤碼系統
\`\`\`
E[CATEGORY][SUBCATEGORY][NUMBER]
\`\`\`

| 類別 | 代碼範圍 | 說明 |
|------|----------|------|
| AUTH | EAUTH001-099 | 認證錯誤 |
| DATA | EDATA001-099 | 資料驗證錯誤 |
| SYS | ESYS001-099 | 系統錯誤 |
| NET | ENET001-099 | 網路錯誤 |
| BIZ | EBIZ001-099 | 商業邏輯錯誤 |

### 錯誤物件結構
\`\`\`javascript
{
  code: "EAUTH001",
  message: "使用者友善訊息",
  details: "技術細節（僅開發環境）",
  timestamp: "ISO-8601",
  requestId: "uuid"
}
\`\`\`

### 日誌標準
\`\`\`javascript
// 結構化日誌格式
{
  timestamp: "2024-01-15T10:30:00Z",
  level: "error",
  message: "認證失敗",
  context: {
    userId: "user-123",
    requestId: "req-456",
    action: "login"
  },
  error: {
    code: "EAUTH001",
    stack: "..." // 僅開發環境
  }
}
\`\`\`

### 日誌層級
| 層級 | 用途 |
|------|------|
| error | 需要處理的失敗 |
| warn | 潛在問題 |
| info | 重要事件 |
| debug | 開發細節 |

### 安全規則
- 永不記錄密碼或令牌
- 在日誌中遮蔽個人資料
- 生產環境回應不包含堆疊追蹤`
    }
  },

  'project-structure': {
    minimal: {
      en: `## Project Structure
- src/ for source code
- tests/ for test files
- docs/ for documentation
- Keep related files together`,
      'zh-tw': `## 專案結構
- src/ 放原始碼
- tests/ 放測試檔案
- docs/ 放文件
- 相關檔案放在一起`
    },
    standard: {
      en: `## Project Structure Standards

### Standard Layout
\`\`\`
project/
├── src/           # Source code
├── tests/         # Test files
├── docs/          # Documentation
├── config/        # Configuration
├── scripts/       # Build/utility scripts
└── .standards/    # Project standards
\`\`\`

### Principles
- Group by feature, not by type
- Keep related code close
- Flat is better than nested
- Consistent naming conventions`,
      'zh-tw': `## 專案結構標準

### 標準配置
\`\`\`
project/
├── src/           # 原始碼
├── tests/         # 測試檔案
├── docs/          # 文件
├── config/        # 配置
├── scripts/       # 建置/工具腳本
└── .standards/    # 專案標準
\`\`\`

### 原則
- 依功能分組，非依類型
- 相關程式碼放在一起
- 扁平優於巢狀
- 一致的命名慣例`
    },
    comprehensive: {
      en: `## Project Structure Standards
Reference: .standards/project-structure.md

### Universal Layout
\`\`\`
project/
├── src/                # Source code
│   ├── components/     # Reusable components
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   └── types/          # Type definitions
├── tests/              # Test files
│   ├── unit/           # Unit tests
│   └── integration/    # Integration tests
├── docs/               # Documentation
├── config/             # Configuration files
├── scripts/            # Build/utility scripts
├── .standards/         # Project standards
├── .github/            # GitHub workflows
├── README.md
├── CHANGELOG.md
└── package.json        # (or equivalent)
\`\`\`

### Organization Principles

#### 1. Feature-Based Organization
\`\`\`
src/
├── auth/
│   ├── components/
│   ├── services/
│   └── types/
├── users/
│   ├── components/
│   ├── services/
│   └── types/
\`\`\`

#### 2. Naming Conventions
| Type | Convention | Example |
|------|------------|---------|
| Files | kebab-case | user-service.js |
| Classes | PascalCase | UserService |
| Functions | camelCase | getUser() |
| Constants | UPPER_SNAKE | MAX_RETRIES |

#### 3. File Size Guidelines
- Components: < 300 lines
- Modules: < 500 lines
- Split when exceeding limits

### Anti-Patterns to Avoid
- Deep nesting (> 4 levels)
- Circular dependencies
- Mixed concerns in one file
- Inconsistent naming`,
      'zh-tw': `## 專案結構標準
參考: .standards/project-structure.md

### 通用配置
\`\`\`
project/
├── src/                # 原始碼
│   ├── components/     # 可重用元件
│   ├── services/       # 商業邏輯
│   ├── utils/          # 工具函式
│   └── types/          # 類型定義
├── tests/              # 測試檔案
│   ├── unit/           # 單元測試
│   └── integration/    # 整合測試
├── docs/               # 文件
├── config/             # 配置檔案
├── scripts/            # 建置/工具腳本
├── .standards/         # 專案標準
├── .github/            # GitHub 工作流程
├── README.md
├── CHANGELOG.md
└── package.json        # (或同等檔案)
\`\`\`

### 組織原則

#### 1. 依功能組織
\`\`\`
src/
├── auth/
│   ├── components/
│   ├── services/
│   └── types/
├── users/
│   ├── components/
│   ├── services/
│   └── types/
\`\`\`

#### 2. 命名慣例
| 類型 | 慣例 | 範例 |
|------|------|------|
| 檔案 | kebab-case | user-service.js |
| 類別 | PascalCase | UserService |
| 函式 | camelCase | getUser() |
| 常數 | UPPER_SNAKE | MAX_RETRIES |

#### 3. 檔案大小指引
- 元件: < 300 行
- 模組: < 500 行
- 超過時進行拆分

### 避免的反模式
- 過深巢狀（> 4 層）
- 循環相依
- 單一檔案混合關注點
- 不一致的命名`
    }
  }
};

/**
 * Tool-specific file headers
 */
// 🔴 These headers used to open by telling the agent to "PRIORITIZE reading the
// concise rules in `core/`". `uds init` installs standards into `.standards/`
// and has never created a `core/` directory in an adopter's project — `core/`
// is where the standards live in the UDS repo, not in the repos that adopt it.
// So the first instruction in every generated file, for every tool, in every
// language, pointed at nothing. An adopter reported the symptom on 2026-09-16
// and read it as residue from an old install; it was not residue, a clean
// `uds init` wrote it. 36 copies of the same two sentences, all wrong the same
// way. `tests/unit/utils/tool-headers-no-core.test.js` walks the generated
// output so a tenth tool cannot reintroduce it.
const TOOL_HEADERS = {
  cursor: {
    en: `# Cursor Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# Cursor 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# Cursor Rules | Cursor 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  windsurf: {
    en: `# Windsurf Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# Windsurf 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# Windsurf Rules | Windsurf 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  cline: {
    en: `# Cline Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# Cline 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# Cline Rules | Cline 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  copilot: {
    en: `# GitHub Copilot Instructions
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# GitHub Copilot 說明
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# GitHub Copilot Instructions | GitHub Copilot 說明
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  antigravity: {
    en: `# Antigravity System Instructions
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

Recommended system instructions for Google Antigravity (Gemini Advanced Agent).
Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# Antigravity 系統指令
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

Google Antigravity (Gemini Advanced Agent) 的推薦系統指令。
請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# Antigravity System Instructions | Antigravity 系統指令
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

Recommended system instructions for Google Antigravity (Gemini Advanced Agent).
Google Antigravity (Gemini Advanced Agent) 的推薦系統指令。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  'claude-code': {
    en: `# Project Guidelines for Claude Code
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# Claude Code 專案指南
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。
AI 助手應以繁體中文回覆使用者的問題與請求。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# Project Guidelines for Claude Code | Claude Code 專案指南
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。
AI 助手應以繁體中文回覆使用者的問題與請求。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  codex: {
    en: `# AGENTS.md - OpenAI Codex CLI Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# AGENTS.md - OpenAI Codex CLI 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# AGENTS.md - OpenAI Codex CLI Rules | OpenAI Codex CLI 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  'gemini-cli': {
    en: `# GEMINI.md - Gemini CLI Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant powered by Gemini. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# GEMINI.md - Gemini CLI 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是由 Gemini 驅動的專業軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# GEMINI.md - Gemini CLI Rules | Gemini CLI 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant powered by Gemini. Follow these project standards.
您是由 Gemini 驅動的專業軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  },
  opencode: {
    en: `# AGENTS.md - OpenCode Rules
# Generated by Universal Dev Standards CLI
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.

## Conversation Language
All responses should be in **English**.

## Core Standards Usage Rule
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> Each file states its own requirements; read the one the task is about rather than all of them.
> This ensures token efficiency and focused context.`,
    'zh-tw': `# AGENTS.md - OpenCode 規則
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

您是專業的軟體工程助手。請遵循以下專案標準。

## 對話語言 / Conversation Language
所有回覆必須使用**繁體中文 (Traditional Chinese)**。

## 核心標準使用規則 / Core Standards Usage Rule
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> 這確保了 Token 效率和上下文聚焦。`,
    bilingual: `# AGENTS.md - OpenCode Rules | OpenCode 規則
# Generated by Universal Dev Standards CLI
# 由 Universal Dev Standards CLI 生成
# https://github.com/AsiaOstrich/universal-dev-standards

You are an expert software engineer assistant. Follow these project standards.
您是專業的軟體工程助手。請遵循以下專案標準。

## Conversation Language / 對話語言
All responses should be in **Traditional Chinese (繁體中文)**, with technical terms in English where appropriate.
所有回覆必須使用**繁體中文**，技術術語可保留英文。

## Core Standards Usage Rule / 核心標準使用規則
> When verifying standards, checking code, or performing tasks, read the rules in \`.standards/\` — that is where this project's standards are installed.
> 當驗證標準、檢查程式碼或執行任務時，讀取 \`.standards/\` 裡的規則——那是本專案標準實際安裝的位置。
> Each file states its own requirements; read the one the task is about rather than all of them.
> 每個檔案各自寫明它要求什麼；讀與當下任務相關的那一份，不必全部讀完。
> This ensures token efficiency and focused context.
> 這確保了 Token 效率和上下文聚焦。`
  }
};

/** The tools that read the root AGENTS.md. */
const AGENTS_MD_TOOLS = ['codex', 'opencode'];

/** The "When" of the rules that hold for a first answer: "Every response", "Always", "Always (protocol)", "Session start". */
const FIRST_ANSWER = /^(Every response|Always|Session start)/;

/** Does the MUST table of this project name a file to read before the first answer? Without one there is no step to give. */
function hasFirstStep(installedStandards) {
  return installedStandards.some((entry) => {
    const rule = STANDARD_TASK_MAPPING[resolveStandardId(entry)];
    return rule?.priority === 'MUST' && FIRST_ANSWER.test(rule.when);
  });
}

/**
 * The opening of the block in AGENTS.md. "Open the relevant file" left Codex to decide what is relevant, and for a question
 * it opened nothing in 5 of 6 runs. Measured on 2026-12-30 with codex-cli 0.179.0 and gpt-6-luna, one question about a
 * small repository, 6 runs each: answers that marked their certainty as the standard asks went from 0 to 5, for about
 * 31,000 more input tokens a session. The Traditional Chinese text gave 3 of 6 and then 5 of 6 (it was not
 * compared with the old text). The Simplified Chinese text was not measured. Seldom were all the files read.
 */
function firstStepLines(language) {
  return byLanguage(language, [
    '**This block is an index, not the standards.** The rules are NOT reproduced here.',
    '',
    '**Your first step in every session, before your first answer, also when the user only asks a question:**',
    '1. Read in full every file in the "MUST follow" table whose "When" is "Every response", "Always" or',
    '   "Session start". Read at most two files per command, because long output is cut.',
    '2. Follow them in the answer itself, including how they say an answer must be marked and ended.',
    '',
    'Open the other files when their "When" applies. Working from this block alone means working without the',
    'standards.'
  ], [
    '**這個區塊是索引，不是標準本文。** 規則並未複製於此。',
    '',
    '**每個工作階段的第一步，在第一次回答之前完成，使用者只是問問題時也一樣：**',
    '1. 「MUST follow」表裡，When 是「Every response」、「Always」或「Session start」的檔，每一份都完整讀完。',
    '   一個指令最多讀兩份，因為太長的輸出會被截斷。',
    '2. 在回答裡就照著做，包括它們規定回答要怎麼標示、怎麼結尾。',
    '',
    '其他檔案在符合 When 時再打開。只憑這個區塊工作，等同於沒有採用標準。'
  ], [
    '**这个区块是索引，不是标准本文。** 规则并未复制于此。',
    '',
    '**每个会话的第一步，在第一次回答之前完成，用户只是问问题时也一样：**',
    '1. 「MUST follow」表里，When 是「Every response」、「Always」或「Session start」的文件，每一份都完整读完。',
    '   一个命令最多读两份，因为太长的输出会被截断。',
    '2. 在回答里就照着做，包括它们规定回答要怎么标示、怎么结尾。',
    '',
    '其他文件在符合 When 时再打开。只凭这个区块工作，等同于没有采用标准。'
  ]);
}

/**
 * Generate the index disclosure that opens every UDS-managed block.
 *
 * XSPEC-357 R7 — the block an adopter receives is an index. In no content mode
 * does it carry rule bodies, and inlining them is not an option: 143 `.ai.yaml`
 * files come to roughly 248k tokens. What can be fixed is the block pretending
 * otherwise. A file that lists 72 standard paths under a heading reading
 * "Standards Compliance Instructions" reads, to an agent, like the compliance
 * instructions — and Codex was measured on 2026-07-23 doing exactly that:
 * it enumerated the standards and opened none of them.
 *
 * This wording was added to the universal `AGENTS.md` summary on 2026-08-18
 * (`generateAgentsMdSummary`). That fixed one of the two producers. The other
 * one is this — and the split is worse than it sounds, because the two are
 * mutually exclusive for the same filename: selecting codex or opencode turns
 * the universal summary OFF and routes `AGENTS.md` through here instead. The
 * disclosure written for Codex was therefore in the only file a Codex adopter
 * never receives. Measured 2026-08-20 before this change: 8 distinct adopter
 * files across 3 content modes, 0 carrying the disclosure.
 *
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @param {string} language - Language: 'en', 'zh-tw', 'zh-cn' or 'bilingual'
 * @param {boolean} [firstStep=false] - Say which files to read before the first answer (AGENTS.md; see hasFirstStep)
 * @returns {string} Disclosure paragraph, already format-adjusted
 */
export function generateIndexDisclosure(format, language = 'en', firstStep = false) {
  const lines = firstStep ? firstStepLines(language) : language === 'en'
    ? [
      '**This block is an index, not the standards.** The rules are NOT reproduced here.',
      'Before acting on anything below, open the relevant file under `.standards/` and',
      'follow its contents. Working from this block alone means working without the',
      'standards.'
    ]
    : language === 'zh-cn'
      ? [
        '**这个区块是索引，不是标准本文。** 规则并未复制于此。',
        '在依照下方任何一项行动之前，请打开 `.standards/` 底下对应的文件并遵守其内容。',
        '只凭这个区块工作，等同于没有采用标准。'
      ]
      : [
        '**這個區塊是索引，不是標準本文。** 規則並未複製於此。',
        '在依照下方任何一項行動之前，請打開 `.standards/` 底下對應的檔案並遵守其內容。',
        '只憑這個區塊工作，等同於沒有採用標準。'
      ];

  if (format === 'markdown') {
    return lines.map((l) => `> ${l}`.trimEnd()).join('\n');
  }
  // Plaintext targets (.cursorrules / .clinerules / .windsurfrules) render
  // neither blockquotes nor backticks, so both are stripped rather than shown.
  return lines.map((l) => l.replace(/\*\*/g, '').replace(/`/g, '')).join('\n');
}

/**
 * Pick the text for a content language: English, Traditional Chinese (also used for 'bilingual', whose second language
 * is Traditional unless the display language is Simplified), or Simplified Chinese for 'zh-cn'.
 * XSPEC-482 R13: these functions chose between English and Traditional only, so a Simplified Chinese project got
 * Traditional sentences in the block `uds init` wrote.
 * @param {string} language
 * @param {string} en
 * @param {string} zhTw
 * @param {string} zhCn
 * @returns {string}
 */
function byLanguage(language, en, zhTw, zhCn) {
  if (language === 'en') return en;
  return language === 'zh-cn' ? zhCn : zhTw;
}

/**
 * Is this manifest `standards` entry an option file? Options are paths, and a path reaches here in two spellings:
 * `ai/options/<group>/<name>.ai.yaml` and `options/<group>/<name>.md`. Testing for `/options/` alone caught the first
 * and missed the second, so a human-format option was listed as `.standards/<name>.md`, a file that does not exist.
 * @param {string} entry
 * @returns {boolean}
 */
function isOptionEntry(entry) {
  return /(^|[\\/])options[\\/]/.test(String(entry));
}

/**
 * Generate minimal standards reference for minimal content mode
 * @param {string[]} installedStandards - List of installed standard file paths
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @param {string} language - Language: 'en', 'zh-tw', or 'bilingual'
 * @returns {string} Generated minimal reference
 */
export function generateMinimalStandardsReference(
  installedStandards,
  format,
  language = 'zh-tw',
  standardsFormat = 'ai',
) {
  if (!installedStandards || installedStandards.length === 0) {
    return '';
  }

  const coreStandards = [];
  const optionStandards = [];
  const unresolved = [];

  // Separate core standards from options.
  //
  // `basename(entry)` used to serve for both, and it is only right for one:
  // option entries are paths, core entries are registry IDs, and an ID is not
  // a filename. That produced `.standards/error-code-standards` for a file
  // installed as `error-codes.ai.yaml` — seven dead paths out of seventy in a
  // real adopter's AGENTS.md, directly under a line telling the agent it must
  // read them.
  for (const standardPath of installedStandards) {
    const isOption = isOptionEntry(standardPath);
    const filename = resolveStandardFilename(standardPath, standardsFormat);

    // An entry we cannot resolve is not written out as if it were a path. A
    // listed path that does not exist is worse than an omission: the reader
    // cannot tell it apart from the ones that do, so it discredits the list.
    if (!filename) {
      unresolved.push(standardPath);
      continue;
    }

    if (isOption) {
      optionStandards.push({ filename, path: standardPath });
    } else {
      coreStandards.push({ filename, path: standardPath });
    }
  }

  const sections = [];

  if (format === 'markdown') {
    sections.push(byLanguage(language, '## Standards Reference', '## 規範文件參考', '## 规范文档参考'));
    sections.push('');
    sections.push(byLanguage(language,
      '**IMPORTANT**: When performing related tasks, you MUST read and follow the standards in `.standards/`:',
      '**重要**：執行相關任務時，務必讀取並遵循 `.standards/` 目錄下的對應規範：',
      '**重要**：执行相关任务时，务必读取并遵循 `.standards/` 目录下的对应规范：'));
    sections.push('');

    if (coreStandards.length > 0) {
      sections.push(byLanguage(language, '**Core Standards:**', '**核心規範：**', '**核心规范：**'));
      for (const std of coreStandards) {
        sections.push(`- \`.standards/${std.filename}\``);
      }
      sections.push('');
    }

    if (optionStandards.length > 0) {
      sections.push(byLanguage(language, '**Options:**', '**選項：**', '**选项：**'));
      for (const std of optionStandards) {
        sections.push(`- \`.standards/options/${std.filename}\``);
      }
      sections.push('');
    }

    // Said out loud rather than dropped quietly. A shorter list and a complete
    // one read the same, and only the manifest knows which this is.
    if (unresolved.length > 0) {
      sections.push(byLanguage(language,
        `> ${unresolved.length} manifest entr${unresolved.length === 1 ? 'y' : 'ies'} could not be matched to an installed file and ${unresolved.length === 1 ? 'is' : 'are'} not listed above: ${unresolved.join(', ')}. Run \`uds update\` — if that does not clear it, the manifest and the registry disagree.`,
        `> 有 ${unresolved.length} 筆 manifest 項目對不到已安裝的檔案，未列於上方：${unresolved.join('、')}。請執行 \`uds update\`；若仍未消失，代表 manifest 與 registry 不一致。`,
        `> 有 ${unresolved.length} 笔 manifest 项目对不到已安装的文件，未列于上方：${unresolved.join('、')}。请执行 \`uds update\`；若仍未消失，代表 manifest 与 registry 不一致。`));
      sections.push('');
    }
  } else {
    // Plaintext format
    sections.push(byLanguage(language, '## Standards Reference', '## 規範文件參考', '## 规范文档参考'));
    sections.push('');
    sections.push(byLanguage(language,
      'IMPORTANT: When performing related tasks, read and follow the standards in .standards/:',
      '重要：執行相關任務時，務必讀取並遵循 .standards/ 目錄下的對應規範：',
      '重要：执行相关任务时，务必读取并遵循 .standards/ 目录下的对应规范：'));
    sections.push('');

    for (const std of coreStandards) {
      sections.push(`- .standards/${std.filename}`);
    }

    if (optionStandards.length > 0) {
      sections.push('');
      sections.push(byLanguage(language, 'Options:', '選項：', '选项：'));
      for (const std of optionStandards) {
        sections.push(`- .standards/options/${std.filename}`);
      }
    }

    if (unresolved.length > 0) {
      sections.push('');
      sections.push(byLanguage(language,
        `NOTE: ${unresolved.length} manifest entries could not be matched to an installed file and are not listed: ${unresolved.join(', ')}`,
        `注意：有 ${unresolved.length} 筆 manifest 項目對不到已安裝的檔案，未列出：${unresolved.join('、')}`,
        `注意：有 ${unresolved.length} 笔 manifest 项目对不到已安装的文件，未列出：${unresolved.join('、')}`));
    }
    sections.push('');
  }

  return sections.join('\n');
}

/**
 * Generate output language directive for integration files
 * Ensures AI tools always know the expected output language, even when
 * commit-message.ai.yaml is not installed as a standard.
 * @param {string} outputLanguage - 'english', 'traditional-chinese', 'simplified-chinese', 'bilingual', or 'bilingual-zhcn'
 * @param {string} language - Display language: 'en', 'zh-tw', 'zh-cn', or 'bilingual'
 * @returns {string|null} The directive section, or null if not needed
 */
function generateOutputLanguageDirective(outputLanguage, language) {
  if (!outputLanguage || outputLanguage === 'english') {
    // For zh-tw/zh-cn display language with english commits, still add a note
    if (language === 'zh-tw') {
      return '## 提交訊息語言\n所有提交訊息使用**英文**撰寫。';
    }
    if (language === 'zh-cn') {
      return '## 提交消息语言\n所有提交消息使用**英文**撰写。';
    }
    return null; // English display + English commits = no directive needed
  }

  if (outputLanguage === 'traditional-chinese') {
    if (language === 'zh-tw') {
      return '## 提交訊息語言\n所有提交訊息的主旨與本文必須使用**繁體中文**撰寫；類型維持英文（feat、fix、docs 等）。\n格式：`<type>(<scope>): <主旨>`';
    }
    if (language === 'zh-cn') {
      return '## 提交消息语言\n所有提交消息的主旨与正文必须使用**繁体中文**撰写；类型保持英文（feat、fix、docs 等）。\n格式：`<type>(<scope>): <主旨>`';
    }
    return '## Commit Message Language\nWrite the subject and body of all commit messages in **Traditional Chinese (繁體中文)**; keep the type English (feat, fix, docs, ...).\nFormat: `<type>(<scope>): <主旨>`';
  }

  if (outputLanguage === 'simplified-chinese') {
    if (language === 'zh-tw') {
      return '## 提交訊息語言\n所有提交訊息必須使用**簡體中文**撰寫。\n格式：`<类型>(<范围>): <主旨>`';
    }
    if (language === 'zh-cn') {
      return '## 提交消息语言\n所有提交消息必须使用**简体中文**撰写。\n格式：`<类型>(<范围>): <主旨>`';
    }
    return '## Commit Message Language\nWrite all commit messages in **Simplified Chinese (简体中文)**.\nFormat: `<类型>(<范围>): <主旨>`';
  }

  if (outputLanguage === 'bilingual' || outputLanguage === 'bilingual-zhcn') {
    const secondary = outputLanguage === 'bilingual-zhcn' ? '简体中文' : '繁體中文';
    const bodyRule = outputLanguage === 'bilingual-zhcn'
      ? '本文必须双语：英文在前 → 空行 → 中文在后。禁止混合语言。'
      : '本文必須雙語：英文在前 → 空行 → 中文在後。禁止混合語言。';
    if (language === 'zh-tw') {
      return `## 提交訊息語言\n使用**雙語**格式撰寫提交訊息（英文 + ${secondary}）。\n格式：\`<type>(<scope>): <English>. <中文>.\`\n${bodyRule}`;
    }
    if (language === 'zh-cn') {
      return `## 提交消息语言\n使用**双语**格式撰写提交消息（英文 + ${secondary}）。\n格式：\`<type>(<scope>): <English>. <中文>.\`\n${bodyRule}`;
    }
    return `## Commit Message Language\nWrite commit messages in **bilingual** format (English + ${secondary}).\nFormat: \`<type>(<scope>): <English>. <中文>.\`\nBody MUST be bilingual: English first → blank line → Chinese second. NEVER mix languages in one paragraph.`;
  }

  return null;
}

/**
 * Generate workflow enforcement gate content for integration files
 * @param {string} language - Language: 'en', 'zh-tw', 'zh-cn', or 'bilingual'
 * @returns {string} Generated workflow gate instructions
 */
function generateWorkflowGateContent(language) {
  const sections = [];

  if (language === 'zh-tw' || language === 'bilingual') {
    sections.push('## Workflow Enforcement Gates / 工作流程強制閘門');
    sections.push('');
    sections.push('**CRITICAL**: Before executing any workflow phase command, you MUST check prerequisites.');
    sections.push('**關鍵規則**：在執行任何工作流程階段命令前，你必須檢查前置條件。');
    sections.push('');
    sections.push('### Session Start Protocol / Session 啟動協議');
    sections.push('At session start, check for active workflows:');
    sections.push('```bash');
    sections.push('ls .workflow-state/*.yaml 2>/dev/null');
    sections.push('```');
    sections.push('If active workflows found → inform user and offer to resume.');
    sections.push('');
    sections.push('### Phase Gates / 階段閘門');
    sections.push('| Workflow | Phase | Prerequisite | On Failure |');
    sections.push('|---------|-------|-------------|------------|');
    sections.push('| SDD | implement | Spec status = Approved | → `/sdd approve` |');
    sections.push('| SDD | verify | All ACs have code + tests | → `/sdd implement` |');
    sections.push('| TDD | GREEN | Failing test exists | → Stay in RED |');
    sections.push('| TDD | REFACTOR | All tests passing | → Stay in GREEN |');
    sections.push('| BDD | AUTOMATION | `.feature` file exists | → FORMULATION |');
    sections.push('| Commit | feat/fix | Check active specs | → Suggest `Refs: SPEC-XXX` |');
    sections.push('');

  } else if (language === 'zh-cn') {
    sections.push('## 工作流程强制闸门');
    sections.push('');
    sections.push('**关键规则**：在执行任何工作流程阶段命令前，你必须检查前置条件。');
    sections.push('');
    sections.push('### Session 启动协议');
    sections.push('每次 Session 开始时，检查活跃的工作流：');
    sections.push('```bash');
    sections.push('ls .workflow-state/*.yaml 2>/dev/null');
    sections.push('```');
    sections.push('如发现活跃工作流 → 通知用户并建议恢复。');
    sections.push('');
    sections.push('### 阶段闸门');
    sections.push('| 工作流 | 阶段 | 前置条件 | 失败时 |');
    sections.push('|--------|------|---------|--------|');
    sections.push('| SDD | implement | Spec 状态 = Approved | → `/sdd approve` |');
    sections.push('| SDD | verify | 所有 AC 有代码和测试 | → `/sdd implement` |');
    sections.push('| TDD | GREEN | 存在失败的测试 | → 留在 RED |');
    sections.push('| TDD | REFACTOR | 所有测试通过 | → 留在 GREEN |');
    sections.push('| BDD | AUTOMATION | `.feature` 文件存在 | → FORMULATION |');
    sections.push('| Commit | feat/fix | 检查活跃 spec | → 建议 `Refs: SPEC-XXX` |');
    sections.push('');

  } else {
    sections.push('## Workflow Enforcement Gates');
    sections.push('');
    sections.push('**CRITICAL**: Before executing any workflow phase command, you MUST check prerequisites.');
    sections.push('');
    sections.push('### Session Start Protocol');
    sections.push('At session start, check for active workflows:');
    sections.push('```bash');
    sections.push('ls .workflow-state/*.yaml 2>/dev/null');
    sections.push('```');
    sections.push('If active workflows found → inform user and offer to resume.');
    sections.push('');
    sections.push('### Phase Gates');
    sections.push('| Workflow | Phase | Prerequisite | On Failure |');
    sections.push('|---------|-------|-------------|------------|');
    sections.push('| SDD | implement | Spec status = Approved | → `/sdd approve` |');
    sections.push('| SDD | verify | All ACs have code + tests | → `/sdd implement` |');
    sections.push('| TDD | GREEN | Failing test exists | → Stay in RED |');
    sections.push('| TDD | REFACTOR | All tests passing | → Stay in GREEN |');
    sections.push('| BDD | AUTOMATION | `.feature` file exists | → FORMULATION |');
    sections.push('| Commit | feat/fix | Check active specs | → Suggest `Refs: SPEC-XXX` |');
    sections.push('');

  }

  return sections.join('\n');
}

/**
 * Generate integration file content
 * @param {Object} config - Integration configuration
 * @returns {string} Generated content
 */
/**
 * Strip a standard's extension to get its bare identifying stem, e.g.
 * 'commit-message.ai.yaml' -> 'commit-message'. Shared by
 * resolveStandardReferences and getHeadingToPrimaryStandardStem below.
 */
function stemOf(value) {
  return basename(String(value)).replace(/\.(ai\.yaml|yaml|md)$/i, '');
}

/**
 * Normalize a Markdown ATX heading line for comparison, e.g.
 * '## 提交訊息標準  ' -> '提交訊息標準'. Returns null for a non-heading line.
 */
function normalizeHeadingLine(line) {
  const m = String(line).match(/^#{1,6}\s+(.+?)\s*$/);
  return m ? m[1].trim() : null;
}

let _headingToPrimaryStandardStem = null;

/**
 * Map every RULE_TEMPLATES section heading (any category, detail level,
 * language that has a Reference:/參考: line) to the stem of the FIRST
 * `.standards/...` path on that line — that section's "primary standard".
 *
 * XSPEC adopter-report, narrow auto-repair (decision 1, 2026-09-18):
 * 6.10.0's resolveStandardReferences deleted `.standards/commit-message-guide.md`
 * from an existing file's "## 提交訊息標準" section — it looked exactly like a
 * retired, uninstalled UDS standard — leaving only the trailing options
 * reference behind. Rewriting away the resulting dangling comma (the earlier
 * fix, same XSPEC) does not bring the deleted item back: it is gone from the
 * file, and nothing else regenerates that section, because rule-template
 * sections live OUTSIDE the UDS markers by design.
 *
 * This map is how resolveStandardReferences recognizes "this heading belongs
 * to a UDS rule template, and here is the one reference it must never be
 * missing" — so it can restore ONLY that single item, ONLY when it is
 * genuinely installed and missing from the line. A heading that does not
 * match any template (a user's own section) is simply absent from this map,
 * so it is never touched.
 *
 * Computed once and cached — RULE_TEMPLATES is a static module constant.
 *
 * @returns {Map<string, string>} heading text (without leading '#'s) -> primary standard stem
 */
function getHeadingToPrimaryStandardStem() {
  if (_headingToPrimaryStandardStem) return _headingToPrimaryStandardStem;

  const map = new Map();
  const refLineRe = /^(?:Reference|參考|参考)[:：]([^\n]*)$/im;

  for (const categoryTemplates of Object.values(RULE_TEMPLATES)) {
    for (const modeTemplates of Object.values(categoryTemplates)) {
      for (const text of Object.values(modeTemplates)) {
        const heading = normalizeHeadingLine(String(text).split('\n')[0]);
        if (!heading) continue;

        // 'minimal' mode has no Reference: line at all — nothing to repair,
        // and no primary standard to record for that heading.
        const refMatch = text.match(refLineRe);
        if (!refMatch) continue;

        const firstItem = refMatch[1].split(',')[0].trim();
        const pathMatch = firstItem.match(/^\.standards\/([^\s,`)\]]+)$/);
        if (!pathMatch) continue;

        map.set(heading, stemOf(pathMatch[1]));
      }
    }
  }

  _headingToPrimaryStandardStem = map;
  return map;
}

/**
 * Point every `.standards/<file>` reference at the file this project actually has.
 *
 * `RULE_TEMPLATES` spells its references as `.standards/<name>.md` because that
 * is what UDS shipped when they were written. A project installed with
 * `--format ai` holds `<name>.ai.yaml`, so those lines named files that are not
 * there — reproduced on 6.9.0 (2026-09-16): a clean `--format ai` project got
 * `.standards/anti-hallucination.md` and `.standards/checkin-standards.md`, and
 * `uds check` called the file in sync because it compared names with the
 * extension stripped and never asked whether the file existed.
 *
 * Rewrites by stem against the installed set; a reference whose standard this
 * project did not install is dropped rather than left dangling, and if that
 * empties the line, the line goes too.
 *
 * @param {string} content - Generated integration content
 * @param {string[]} installedStandards - Manifest standards (IDs or paths)
 * @param {string} standardsFormat - 'ai' | 'human'
 * @returns {string}
 */
function resolveStandardReferences(content, installedStandards = [], standardsFormat = 'ai', projectPath = null) {
  if (!content) return content;

  // Every stem UDS itself ships — the only references this function may delete.
  //
  // Read defensively: this runs inside pure content generation, and callers
  // (including this repo's own tests) may have the registry or `fs` mocked. A
  // registry that cannot be read means "delete nothing", which degrades to
  // rewriting matched paths only — never to removing a line.
  const udsOwnedStems = new Set();
  try {
    for (const std of getAllStandards()) {
      if (std?.id) udsOwnedStems.add(stemOf(std.id));
      const sources = typeof std?.source === 'string'
        ? [std.source]
        : [std?.source?.ai, std?.source?.human].filter(Boolean);
      for (const src of sources) udsOwnedStems.add(stemOf(src));
    }
  } catch {
    // Registry unavailable — keep every reference that does not match.
  }

  const installedByStem = new Map();
  for (const entry of installedStandards) {
    const filename = resolveStandardFilename(entry, standardsFormat) || basename(String(entry));
    installedByStem.set(stemOf(entry), filename);
    installedByStem.set(stemOf(filename), filename);
  }

  // XSPEC adopter-report Q2: a reference written against a pre-6.0.0
  // filename (`commit-message-guide.md`) must still resolve to whatever this
  // project installed under the CURRENT id (`commit-message`) — that rename
  // is exactly what STANDARD_ID_MAPPING already records, previously
  // consulted only by the human→AI YAML generator. Without it, the old name
  // was indistinguishable from a retired, UDS-owned standard the project
  // chose not to install, and got deleted instead of rewritten.
  const resolveActualFilename = (path) => {
    const stem = stemOf(path);
    return installedByStem.get(stem) || installedByStem.get(STANDARD_ID_MAPPING[stem] || stem) || null;
  };

  const headingToPrimaryStem = getHeadingToPrimaryStandardStem();
  const headingLineRe = /^#{1,6}\s+/;
  const referenceLineRe = /^([^\n]*(?:Reference|參考|参考)[:：])([^\n]*)$/i;

  // XSPEC adopter-report Q2: rebuilt as a line-by-line split → filter → join
  // instead of a single global regex, so each "Reference:" line's PRECEDING
  // heading is known (needed for decision 1's narrow auto-repair below) —
  // and instead of patching a deleted substring's separators with more
  // regexes. The old single-regex approach deleted only the matched
  // `.standards/...` text in place and then tried to tidy up whatever
  // punctuation was left around the hole; it handled a trailing comma, a
  // doubled comma, and a comma with stray space, but not a comma left
  // dangling right after the colon when the FIRST item was the one dropped
  // (`Reference:, .standards/other.md`).
  const lines = content.split('\n');
  let currentHeading = null;
  const outLines = [];

  for (const rawLine of lines) {
    if (headingLineRe.test(rawLine)) {
      currentHeading = normalizeHeadingLine(rawLine);
      outLines.push(rawLine);
      continue;
    }

    const refMatch = rawLine.match(referenceLineRe);
    if (!refMatch) {
      outLines.push(rawLine);
      continue;
    }

    const [, label, rest] = refMatch;
    const items = rest.split(',').map((s) => s.trim()).filter(Boolean);
    const kept = [];
    const presentStems = new Set();

    for (const item of items) {
      const pathMatch = item.match(/^(\.standards\/)([^\s,`)\]]+)$/);
      if (!pathMatch) {
        // Not a bare `.standards/...` reference (e.g. trailing prose) — leave untouched.
        kept.push(item);
        continue;
      }
      const [, prefix, path] = pathMatch;

      // Option files live in `.standards/options/…` and are named by path, not ID.
      if (path.startsWith('options/')) { kept.push(item); presentStems.add(stemOf(path)); continue; }

      const actual = resolveActualFilename(path);
      if (actual) { kept.push(`${prefix}${actual}`); presentStems.add(stemOf(actual)); continue; }

      // 🔴 Only UDS's own standards may be dropped. The first version of this
      // rewrite removed every unmatched reference, which deleted a project's own
      // `.standards/our-house-rule.md` line — a file it had put there on purpose.
      // Removing a user's line is worse than the dead link this exists to fix.
      let onDisk = false;
      try {
        onDisk = Boolean(projectPath) && existsSync(join(projectPath, '.standards', path));
      } catch {
        onDisk = false;
      }
      if (onDisk || !udsOwnedStems.has(stemOf(path))) {
        kept.push(item);
        presentStems.add(stemOf(path));
        continue;
      }
      // Dropped: a UDS-owned reference to a standard this project did not install.
    }

    // XSPEC adopter-report, narrow auto-repair (decision 1): this line's
    // heading matches a UDS rule template EXACTLY (see
    // getHeadingToPrimaryStandardStem's docblock) and that template's
    // primary standard is genuinely installed but missing from the line —
    // put it back at the front. Idempotent: a line that already has it does
    // nothing. Everything else about the line — the project's own entries,
    // options files, existing order — is untouched, and no OTHER (secondary)
    // template item is ever added back.
    const primaryStem = currentHeading ? headingToPrimaryStem.get(currentHeading) : null;
    if (primaryStem && !presentStems.has(primaryStem)) {
      const primaryActual = installedByStem.get(primaryStem);
      if (primaryActual) {
        kept.unshift(`.standards/${primaryActual}`);
      }
    }

    if (kept.length === 0) {
      outLines.push('');
      continue;
    }
    outLines.push(`${label} ${kept.join(', ')}`);
  }

  return outLines.join('\n').replace(/\n{3,}/g, '\n\n');
}

export function generateIntegrationContent(config) {
  const {
    tool,
    categories = [],
    languages = [],
    exclusions = [],
    customRules = [],
    detailLevel = 'standard',
    language = 'en',
    // New fields for enhanced standards compliance
    installedStandards = [],
    contentMode = 'minimal',
    // Content format of the installed standards ('ai' -> *.ai.yaml,
    // 'human' -> *.md). Needed to turn a manifest's registry IDs into the
    // filenames actually on disk; without it the block prints IDs as paths.
    standardsFormat = 'ai',
    // Output language option for dynamic commit standards generation
    outputLanguage = 'english',
    // The line that says which skill is for which work (see skill-map.js); '' for none
    skillMap = ''
  } = config;

  const sections = [];
  const format = getToolFormat(tool) || 'markdown';

  // Add header
  const header = TOOL_HEADERS[tool]?.[language] || TOOL_HEADERS[tool]?.en || '';
  sections.push(header);
  sections.push('\n---\n');

  // Add rule sections based on selected categories (core rules - always included)
  for (const categoryId of categories) {
    // Special handling for commit-standards: use dynamic generation based on outputLanguage
    if (categoryId === 'commit-standards') {
      // When bilingual is selected with zh-cn display language, use bilingual-zhcn template
      // This provides Simplified Chinese content instead of Traditional Chinese
      let effectiveOutputLanguage = outputLanguage;
      if (outputLanguage === 'bilingual' && language === 'zh-cn') {
        effectiveOutputLanguage = 'bilingual-zhcn';
      }
      const commitContent = generateCommitStandardsContent(effectiveOutputLanguage, detailLevel);
      sections.push(commitContent);
      sections.push('\n---\n');
      continue;
    }

    const template = RULE_TEMPLATES[categoryId];
    if (template && template[detailLevel]) {
      if (language === 'bilingual') {
        sections.push(template[detailLevel].en);
        sections.push('\n');
        sections.push(template[detailLevel]['zh-tw']);
      } else {
        sections.push(template[detailLevel][language] || template[detailLevel].en);
      }
      sections.push('\n---\n');
    }
  }

  // Add standards reference/compliance instructions (based on contentMode)
  // ALL modes should reference installed standards, just with different detail levels
  if (installedStandards.length > 0 || outputLanguage) {
    let standardsContent = '';

    // Include commit message language directive inside markers so it updates with marker-based updates
    if (outputLanguage) {
      // A Simplified Chinese project that chose bilingual commits gets the Simplified directive, as the commit-standards
      // section above already does; the Traditional one named "English + 繁體中文" for a project that asked for 简体中文 (XSPEC-482 R13).
      const directiveLanguage = (outputLanguage === 'bilingual' && language === 'zh-cn') ? 'bilingual-zhcn' : outputLanguage;
      const commitLangSection = generateOutputLanguageDirective(directiveLanguage, language);
      if (commitLangSection) {
        standardsContent += commitLangSection + '\n\n';
      }
    }

    if (installedStandards.length > 0) {
      // XSPEC-357 R7 — every mode, every tool. Placed first because it is a
      // precondition for reading the rest, not a footnote to it.
      const firstStep = AGENTS_MD_TOOLS.includes(tool) && hasFirstStep(installedStandards); // wire:first-step-tool-block
      standardsContent = generateIndexDisclosure(format, language, firstStep) + '\n\n' + standardsContent;

      if (contentMode === 'minimal') {
        // Minimal mode: the rules for every session, then a simple reference list
        const everySession = generateComplianceInstructions(
          installedStandards,
          contentMode,
          format,
          language,
          standardsFormat
        );
        if (everySession) standardsContent += everySession + '\n';
        standardsContent += generateMinimalStandardsReference(
          installedStandards,
          format,
          language,
          standardsFormat
        );
      } else {
        // Index/Full mode: detailed compliance instructions + index
        const complianceInstructions = generateComplianceInstructions(
          installedStandards,
          contentMode,
          format,
          language,
          standardsFormat
        );

        const standardsIndex = generateStandardsIndex(
          installedStandards,
          format,
          language,
          standardsFormat
        );

        standardsContent += complianceInstructions + '\n\n' + standardsIndex;
      }
    }

    if (skillMap) standardsContent = `${standardsContent.trimEnd()}\n\n${skillMap}`;

    // Wrap with markers for future updates
    const markedContent = wrapWithMarkers(standardsContent, format);
    sections.push(markedContent);
    sections.push('\n---\n');
  }

  // Add workflow enforcement gates if the project still declares the standard.
  //
  // Matched against both forms because a manifest can hold either: the legacy
  // path (pre-3.4.0) or the ID. vibeops and dev-platform both still carry
  // `workflow-enforcement` as an ID today, two majors after 6.0.0 removed the
  // file — checking only the filename silently stopped honouring their
  // declaration. The section's content is self-contained; what it no longer
  // does is point at `.standards/workflow-enforcement.ai.yaml`, which has not
  // existed since 6.0.0 and was being written into adopters' instruction
  // files regardless (asiaostrich-telemetry-client/CLAUDE.md:145).
  if (installedStandards.some(s => {
    const name = basename(s);
    return name === 'workflow-enforcement.ai.yaml' || name === 'workflow-enforcement';
  })) {
    const workflowGateContent = generateWorkflowGateContent(language);
    sections.push(workflowGateContent);
    sections.push('\n---\n');
  }

  // Add language-specific rules
  const langRules = getLanguageRules();
  for (const lang of languages) {
    if (langRules[lang]) {
      sections.push(`## ${langRules[lang].name} Guidelines`);
      sections.push(langRules[lang].rules.map(r => `- ${r}`).join('\n'));
      sections.push('\n');
    }
  }

  // Add custom rules
  if (customRules.length > 0) {
    sections.push('## Project-Specific Rules');
    sections.push(customRules.map(r => `- ${r}`).join('\n'));
    sections.push('\n');
  }

  // Add exclusions
  if (exclusions.length > 0) {
    sections.push('## Exclusions');
    sections.push('The following patterns/files are excluded from these rules:');
    sections.push(exclusions.map(e => `- ${e}`).join('\n'));
    sections.push('\n');
  }

  const assembled = sections.join('\n').trim() + '\n';
  return resolveStandardReferences(assembled, installedStandards, standardsFormat, config.projectPath || null);
}

/**
 * Merge existing rules with new rules
 * @param {string} existingContent - Existing file content
 * @param {string} newContent - New content to merge
 * @param {string} strategy - Merge strategy ('append', 'merge', 'overwrite')
 * @returns {string} Merged content
 */
export function mergeRules(existingContent, newContent, strategy) {
  if (strategy === 'overwrite') {
    return newContent;
  }

  if (strategy === 'keep') {
    return existingContent;
  }

  if (strategy === 'append') {
    return existingContent.trim() + '\n\n---\n\n# Added by Universal Dev Standards\n\n' + newContent;
  }

  // 'merge' strategy - try to avoid duplicates
  const existingSections = new Set(
    existingContent.match(/^## .+$/gm)?.map(s => s.toLowerCase()) || []
  );

  const newSections = newContent.split(/(?=^## )/m);
  const filteredSections = newSections.filter(section => {
    const header = section.match(/^## .+$/m)?.[0]?.toLowerCase();
    return !header || !existingSections.has(header);
  });

  if (filteredSections.length === 0) {
    return existingContent;
  }

  return existingContent.trim() + '\n\n---\n\n# Added by Universal Dev Standards\n\n' + filteredSections.join('\n');
}

/**
 * Write integration file
 * @param {string} tool - Tool name
 * @param {Object} config - Integration configuration
 * @param {string} projectPath - Project root path
 * @returns {Object} Result with success status
 */
export function writeIntegrationFile(tool, config, projectPath) {
  // XSPEC-418 R2/R3: config.integrationTargets carries manifest.integrationTargets
  // (or its init-time equivalent) through unchanged — this is the actual write path,
  // so it must be the one place that honors a per-tool target override.
  const fileName = resolveIntegrationTargetFile(tool, { integrationTargets: config.integrationTargets });
  if (!fileName) {
    return { success: false, error: `Unknown tool: ${tool}` };
  }
  if (fileName === ROOT_AGENTS_MD && agentsMdOff(projectPath, config)) {
    return { success: true, skipped: true, path: null }; // wire:no-agents-md-integration
  }

  const filePath = join(projectPath, fileName);
  const dirPath = dirname(filePath);

  // Ensure directory exists
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }

  try {
    const skillMap = nextSkillMap(tool, fileName, config.language, projectPath); // wire:block-carries-skill-map
    let content = generateIntegrationContent({ ...config, tool, skillMap });

    // Whether this call CREATES the file (as opposed to merging into one that was
    // already there). Only a file UDS created from nothing can later be proven
    // to be wholly UDS's — see core/install-records.js. Taken from the existence
    // check that already gates the merge below, before anything is written.
    const created = !existsSync(filePath);

    // Handle merge if file exists
    if (!created) {
      const existingContent = readFileSync(filePath, 'utf-8');

      if (config.mergeStrategy) {
        // Explicit merge strategy takes precedence
        content = mergeRules(existingContent, content, config.mergeStrategy);
      } else {
        // Default: marker-based update preserves user content outside markers
        const format = getToolFormat(tool);
        const newParts = extractMarkedContent(content, format);
        if (newParts.content) {
          content = updateMarkedSection(existingContent, newParts.content, format);
        }
        // If new content has no markers, overwrite entirely (backward compat)
      }
    }

    // 🔴 The rule sections live OUTSIDE the markers, so a marker-based update
    // never refreshes them: a file first written by an older CLI kept
    // `.standards/commit-message-guide.md` for ever, and a regenerate on the
    // fixed generator still left it (measured 2026-09-16). Repoint stale
    // `.standards/` paths across the whole file — it touches nothing but the
    // paths, and a path to a file that is not there helps no reader.
    content = resolveStandardReferences(
      content,
      config.installedStandards || [],
      config.standardsFormat || 'ai',
      projectPath
    );

    writeFileSync(filePath, content);

    // Compute block hash for tracking UDS content separately from user content
    const blockHashInfo = computeIntegrationBlockHash(filePath);

    return {
      success: true,
      path: fileName, // Return relative path for consistency
      absolutePath: filePath,
      created,
      blockHashInfo // Contains: blockHash, blockSize, fullHash, fullSize
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Bring the skill line in Claude Code's file in step after skills were added or removed, touching nothing else.
 * @param {string} projectPath
 * @param {Object} manifest - as just written to disk; the block's record in it is renewed
 * @returns {boolean} whether the file changed
 */
export function refreshSkillMap(projectPath, manifest) {
  const tool = 'claude-code';
  if (!(manifest.aiTools || []).includes(tool)) return false;
  const rel = resolveIntegrationTargetFile(tool, manifest);
  const path = join(projectPath, rel);
  if (!existsSync(path)) return false;
  const before = readFileSync(path, 'utf-8');
  const line = nextSkillMap(tool, rel, resolveIntegrationLanguage(manifest), projectPath);
  const after = placeSkillMap(before, line, UDS_MARKERS.markdown.end);
  if (after === before) return false;
  // Damage elsewhere in the block must still be reported afterwards, so its record is only renewed when it was sound.
  const stored = manifest.integrationBlockHashes?.[rel];
  const sound = stored && compareIntegrationBlockHash(path, stored) === 'unchanged';
  writeFileSync(path, after);
  if (sound) Object.assign(stored, computeIntegrationBlockHash(path));
  return true;
}

/**
 * Check if integration file exists
 * @param {string} tool - Tool name
 * @param {string} projectPath - Project root path
 * @param {Object} [manifestLike] - Manifest-like object; only `integrationTargets` is
 *   read (XSPEC-418 R2) — pass the real manifest, or `{ integrationTargets }` at
 *   init time before a manifest object exists.
 * @returns {boolean} True if file exists
 */
export function integrationFileExists(tool, projectPath, manifestLike) {
  const fileName = resolveIntegrationTargetFile(tool, manifestLike);
  return fileName && existsSync(join(projectPath, fileName));
}

/**
 * Generate compliance instructions section based on installed standards.
 *
 * `minimal` keeps only the MUST table. It used to return nothing, and `minimal` is
 * what `uds init` picks for Claude Code, so the rules for every session were one
 * unmarked line each in a list of seventy files.
 * @param {string[]} installedStandards - List of installed standard file paths
 * @param {string} mode - Content mode: 'full', 'index', or 'minimal'
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @param {string} language - Language: 'en', 'zh-tw', or 'bilingual'
 * @returns {string} Generated compliance instructions
 */
export function generateComplianceInstructions(
  installedStandards,
  mode,
  format,
  language = 'zh-tw',
  standardsFormat = 'ai',
) {
  if (!installedStandards || installedStandards.length === 0) {
    return '';
  }

  const mustFollow = [];
  const shouldFollow = [];

  // Categorize standards by priority.
  //
  // An installed entry can be an id, a path or a bare filename, in either format.
  // All of them are resolved to the registry id, which is what the table is keyed by.
  const seen = new Set();
  for (const standardPath of installedStandards) {
    const filename = resolveStandardFilename(standardPath, standardsFormat);
    if (!filename) continue;
    const id = resolveStandardId(standardPath);
    const mapping = id ? STANDARD_TASK_MAPPING[id] : undefined;
    if (mapping && !seen.has(id)) {
      seen.add(id);
      const entry = {
        task: mapping.task,
        standard: `.standards/${filename}`,
        when: mapping.when,
        filename
      };
      if (mapping.priority === 'MUST') {
        mustFollow.push(entry);
      } else if (mode !== 'minimal') {
        shouldFollow.push(entry);
      }
    }
  }

  const sections = [];

  if (format === 'markdown') {
    // 三個清單全空時不得留下一個空標題（XSPEC-358 §1）——
    // 一個沒有內容的章節，讀起來像「這裡本來該有東西而它不見了」。
    if (mustFollow.length === 0 && shouldFollow.length === 0) {
      return '';
    }
    sections.push('## Standards Compliance Instructions');
    sections.push('');

    if (mustFollow.length > 0) {
      sections.push(byLanguage(language, '**MUST follow** (always required):', '**MUST follow** (每次都要遵守):', '**MUST follow** (每次都要遵守):'));
      sections.push('| Task | Standard | When |');
      sections.push('|------|----------|------|');
      for (const entry of mustFollow) {
        sections.push(`| ${entry.task} | [${entry.filename}](${entry.standard}) | ${entry.when} |`);
      }
      sections.push('');
    }

    if (shouldFollow.length > 0) {
      sections.push(byLanguage(language, '**SHOULD follow** (when relevant):', '**SHOULD follow** (相關任務時參考):', '**SHOULD follow** (相关任务时参考):'));
      sections.push('| Task | Standard | When |');
      sections.push('|------|----------|------|');
      for (const entry of shouldFollow) {
        sections.push(`| ${entry.task} | [${entry.filename}](${entry.standard}) | ${entry.when} |`);
      }
      sections.push('');
    }
  } else {
    // Plaintext format
    if (mustFollow.length === 0 && shouldFollow.length === 0) {
      return '';
    }
    sections.push('## Standards Compliance Instructions');
    sections.push('');

    if (mustFollow.length > 0) {
      sections.push(byLanguage(language, 'MUST follow (always required):', 'MUST follow (每次都要遵守):', 'MUST follow (每次都要遵守):'));
      for (const entry of mustFollow) {
        sections.push(`- ${entry.task}: Read ${entry.standard} ${entry.when.toLowerCase()}`);
      }
      sections.push('');
    }

    if (shouldFollow.length > 0) {
      sections.push(byLanguage(language, 'SHOULD follow (when relevant):', 'SHOULD follow (相關任務時參考):', 'SHOULD follow (相关任务时参考):'));
      for (const entry of shouldFollow) {
        sections.push(`- ${entry.task}: Reference ${entry.standard}`);
      }
      sections.push('');
    }
  }

  return sections.join('\n');
}

/**
 * Generate standards index section
 * @param {string[]} installedStandards - List of installed standard file paths
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @param {string} language - Language: 'en', 'zh-tw', or 'bilingual'
 * @returns {string} Generated standards index
 */
export function generateStandardsIndex(installedStandards, format, language = 'zh-tw', standardsFormat = 'ai') {
  if (!installedStandards || installedStandards.length === 0) {
    return '';
  }

  // Counted after resolution, so the number matches the files that exist.
  //
  // It used to be `installedStandards.length` straight off the manifest, which
  // includes entries with nothing behind them — the eight standards
  // MIGRATION-v6 §2 removed in 6.0.0 are still declared in manifests two
  // majors later. On dev-platform that made the block announce 78 while 70
  // resolve, and it announced it directly above "the authoritative list is the
  // `standards` field of `.standards/manifest.json`", pointing the reader at
  // the source of the discrepancy as if it settled it. The sync check counts
  // resolvable entries, so the two disagreed by exactly those eight.
  //
  // Saying 70 and naming the 8 is the honest version of both numbers.
  const resolvable = installedStandards.filter((e) => resolveStandardFilename(e, standardsFormat));
  const unresolved = installedStandards.filter((e) => !resolveStandardFilename(e, standardsFormat));
  const total = resolvable.length;
  const optionCount = resolvable.filter(isOptionEntry).length;
  const coreCount = total - optionCount;

  const heading = '## Installed Standards Index';
  const md = format === 'markdown';
  const body = language === 'en'
    ? [
      `This project has adopted **${total}** UDS standards (${coreCount} core, ${optionCount} options), installed in \`.standards/\`.`,
      '',
      'The authoritative list is the `standards` field of `.standards/manifest.json`. Read a standard\'s own file to see what it requires — and check its first line, which is where a deprecated standard says so.',
      ...(unresolved.length > 0
        ? ['', `${unresolved.length} further manifest entr${unresolved.length === 1 ? 'y has' : 'ies have'} no installed file and ${unresolved.length === 1 ? 'is' : 'are'} not counted above: ${unresolved.join(', ')}. Standards removed upstream stay in a manifest until someone drops them; \`uds update\` does not prune them.`]
        : [])
    ]
    : language === 'zh-cn'
      ? [
        `本项目采用 UDS 标准共 **${total}** 条（core ${coreCount}、options ${optionCount}），安装于 \`.standards/\`。`,
        '',
        '权威清单为 `.standards/manifest.json` 的 `standards` 字段。要知道某标准要求什么，读它自己的文件——并看第一行，已弃用的标准会在那里写明。',
        ...(unresolved.length > 0
          ? ['', `另有 ${unresolved.length} 笔 manifest 项目没有已安装的文件，未计入上方数字：${unresolved.join('、')}。上游移除的标准会留在 manifest 里直到有人拿掉它；\`uds update\` 不会修剪它们。`]
          : [])
      ]
      : [
        `本專案採用 UDS 標準共 **${total}** 條（core ${coreCount}、options ${optionCount}），安裝於 \`.standards/\`。`,
        '',
        '權威清單為 `.standards/manifest.json` 的 `standards` 欄位。要知道某標準要求什麼，讀它自己的檔案——並看第一行，已棄用的標準會在那裡寫明。',
        ...(unresolved.length > 0
          ? ['', `另有 ${unresolved.length} 筆 manifest 項目沒有已安裝的檔案，未計入上方數字：${unresolved.join('、')}。上游移除的標準會留在 manifest 裡直到有人拿掉它；\`uds update\` 不會修剪它們。`]
          : [])
      ];

  const plainBody = body.map((l) => l.replace(/`/g, ''));
  return [heading, '', ...(md ? body : plainBody), ''].join('\n');
}

/**
 * Build the generation config for one AI tool from the manifest.
 *
 * Both the normal `uds update` path and the reconciler regenerate integration
 * blocks, and they used to derive this config independently. The reconciler's
 * copy omitted `categories` entirely, defaulted `outputLanguage` to English, and
 * looked up `manifest.integrationConfigs` by **tool key** while the manifest
 * stores it by **file name** — so the lookup always missed. The result was a
 * strictly poorer block: reconciling machine-setup silently dropped its
 * "提交訊息語言" and "Standards Compliance Instructions" sections, which the
 * normal update path had always written. Two generators, one contract, one of
 * them quietly lossy. (XSPEC-343 R2)
 *
 * `integrationConfigs` is deliberately NOT merged in: its `installedStandards`
 * is a snapshot frozen at install time, and honouring it would reintroduce
 * exactly the staleness this whole XSPEC is about.
 *
 * @param {Object} manifest - Project manifest
 * @param {string} tool - Tool key (e.g. 'claude-code')
 * @returns {Object} Config for generateIntegrationContent / writeIntegrationFile
 */
function withSelectedOptions(manifest) {
  const standards = manifest.standards || [];
  const seen = new Set(standards.map((p) => basename(p)));
  const extra = resolveSelectedOptionSources(manifest.options, manifest.format || 'ai')
    .filter((p) => !seen.has(basename(p)));
  return [...standards, ...extra];
}

/**
 * Resolve the content (display) language an integration block should be
 * written in, from a project's manifest.
 *
 * Content language comes from `display_language` — the setting whose entire
 * job is "what language do you want to read" — and only falls back to
 * `output_language`, which is the commit-message language, when the project
 * has no display setting to go on. They are different questions: `uds init`
 * has always used the first, and this was the single place that used the
 * second correctly (XSPEC-343 R2 / a Windows-adopter fix on 2026-09-16).
 *
 * `update.js`'s two other, older per-tool config builders (the plain
 * `uds update` main flow and its `--plan` dry-run) each derived `language`
 * independently and never picked up that fix — they read only
 * `output_language`/`commit_language`, so a project installed with
 * `display_language: zh-tw` and `output_language: bilingual` got the correct
 * Chinese heading from `init`/the reconciler and an English one the next
 * plain `uds update`, silently overwriting the block that was already there.
 * Both call sites now use this function instead of re-deriving the value.
 *
 * @param {Object} manifest - Project manifest
 * @returns {'en'|'zh-tw'|'zh-cn'|'bilingual'} Resolved content language
 */
export function resolveIntegrationLanguage(manifest) {
  const selected = manifest.options?.output_language || manifest.options?.commit_language || 'english';
  const display = manifest.options?.display_language;
  const fromOutput = selected === 'bilingual'
    ? 'bilingual'
    : selected === 'traditional-chinese' ? 'zh-tw' : 'en';
  return ['en', 'zh-tw', 'zh-cn', 'bilingual'].includes(display) ? display : fromOutput; // wire:integration-language-zh-cn
}

export function buildToolIntegrationConfig(manifest, tool) {
  const language = resolveIntegrationLanguage(manifest);
  const selected = manifest.options?.output_language || manifest.options?.commit_language || 'english';
  const resolved = resolveContentModeForTool(tool, manifest.contentMode || 'auto');

  return {
    tool,
    categories: ['anti-hallucination', 'commit-standards', 'code-review'],
    language,
    // Pass manifest entries UNCHANGED. Every consumer here documents this
    // parameter as "standard file paths" and basenames it for display, while
    // classifying options by `path.includes('/options/')`. Reducing to basenames
    // first destroys that signal: options silently count as core, so the index
    // block reported "(70 core, 0 options)" and the minimal block listed option
    // files under the wrong heading with a path that does not exist on disk.
    installedStandards: withSelectedOptions(manifest),
    standardsFormat: manifest.format || 'ai',
    contentMode: resolved.contentMode,
    level: resolved.level,
    outputLanguage: selected,
    methodology: manifest.methodology,
    // XSPEC-418 R2/R3: threads the per-tool target override through to
    // writeIntegrationFile via resolveIntegrationTargetFile. Every caller of
    // this function (regenerateIntegrations, plan-executor's migrate_block,
    // backfillIntegrationConfigs) gets the override for free.
    integrationTargets: manifest.integrationTargets
  };
}

/**
 * Build the generation config for the universal AGENTS.md summary
 * (`generateAgentsMdSummary`/`writeAgentsMdSummary`) from the manifest.
 *
 * This is the OTHER AGENTS.md producer — used when no genuinely-selected AI
 * tool (codex/opencode) claims AGENTS.md as its own file, i.e. the file is
 * present in `manifest.integrations` only because `uds init` tracks it there
 * once `generateAgentsMd` writes one, not because a tool was chosen. Mirrors
 * `commands/update.js`'s own construction of this same config exactly, so
 * the reconciler (`--apply`) and a plain `uds update` compute and write
 * IDENTICAL content for this case — see resolveIntegrationLanguage's and
 * this whole area's history for what happens when "the same config" is
 * derived independently in two places instead of shared.
 *
 * @param {Object} manifest - Project manifest
 * @returns {Object} Config for generateAgentsMdSummary/writeAgentsMdSummary
 */
export function buildAgentsMdSummaryConfig(manifest) {
  return {
    installedStandards: manifest.standards || [],
    standardsFormat: manifest.format || 'ai',
    language: manifest.options?.display_language || 'en',
    outputLanguage: manifest.options?.output_language || manifest.options?.commit_language || 'english',
    standardOptions: manifest.options || {}
  };
}

/**
 * Heading of the index-mode standards block. Not localised — both the English and
 * the Chinese body sit under this exact string, so it is a stable marker.
 */
export const STANDARDS_INDEX_HEADING = '## Installed Standards Index';

/**
 * Read the standards count declared by an index-mode block.
 *
 * XSPEC-358 R1 replaced the enumerated list with a count plus a pointer to the
 * manifest. Two checks in `uds check` still asserted the old contract by grepping
 * the integration file for every standard name, so after the change they reported
 * `5/70` and `0/7` and told the user to run `uds update` — which regenerates the
 * same non-enumerating block. An unsatisfiable loop. Checks must assert what the
 * block claims now, not what it used to list. (XSPEC-343 R2 / XSPEC-358 R1)
 *
 * @param {string} content - Full integration file content
 * @returns {number|null} Declared count, or null if this is not an index block
 */
export function parseStandardsIndexCount(content) {
  const at = content.indexOf(STANDARDS_INDEX_HEADING);
  if (at === -1) return null;
  const match = content.slice(at).match(/\*\*(\d+)\*\*/);
  return match ? Number(match[1]) : null;
}

/**
 * Wrap content with UDS marker blocks
 * @param {string} content - Content to wrap
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @returns {string} Content wrapped with markers
 */
export function wrapWithMarkers(content, format) {
  const markers = UDS_MARKERS[format] || UDS_MARKERS.markdown;
  const warning = format === 'plaintext'
    ? '# WARNING: This block is managed by UDS. DO NOT manually edit. Use \'npx universal-dev-standards init\' or \'npx universal-dev-standards update\' to modify.'
    : '<!-- WARNING: This block is managed by UDS. DO NOT manually edit. Use \'npx universal-dev-standards init\' or \'npx universal-dev-standards update\' to modify. -->';
  // 冪等：warning 位於 markers **內部**，而 extractMarkedContent 取出的內容也含它，
  // 於是重新包裝會疊出第二份（dev-platform CLAUDE.md 實測 178/179 兩行完全相同）。
  // 這裡先剝掉內容開頭既有的 warning，不論上游哪條路徑造成都能修掉。
  // ⚠️ 未隔離出上游那條路徑——這是防禦性修法，如實記錄其範圍。
  const stripped = content.replace(
    /^(?:<!--\s*WARNING: This block is managed by UDS[\s\S]*?-->|#\s*WARNING: This block is managed by UDS[^\n]*)\n?/,
    ''
  );
  return `${markers.start}\n${warning}\n${stripped}\n${markers.end}`;
}

/**
 * Extract content between UDS markers
 * @param {string} fileContent - Full file content
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @returns {Object} Object with before, content, and after parts
 */
export function extractMarkedContent(fileContent, format) {
  const markers = UDS_MARKERS[format] || UDS_MARKERS.markdown;
  // XSPEC adopter-report Q5: locateMarkerBlock requires the marker to occupy
  // a whole line by itself (and not be inside a fenced code block), so a
  // sentence that merely mentions the marker text is never mistaken for the
  // real boundary. It throws AmbiguousMarkerError if more than one real pair
  // exists — callers must not catch that away silently.
  const block = locateMarkerBlock(fileContent, markers);

  if (!block) {
    return { before: fileContent, content: '', after: '' };
  }

  const { startIdx, endIdx } = block;
  return {
    before: fileContent.substring(0, startIdx),
    content: fileContent.substring(startIdx + markers.start.length, endIdx).trim(),
    after: fileContent.substring(endIdx + markers.end.length)
  };
}

/**
 * Update marked section in file while preserving user content
 * @param {string} existingContent - Existing file content
 * @param {string} newMarkedContent - New content for marked section
 * @param {string} format - Output format: 'markdown' or 'plaintext'
 * @returns {string} Updated file content
 */
export function updateMarkedSection(existingContent, newMarkedContent, format) {
  const markers = UDS_MARKERS[format] || UDS_MARKERS.markdown;
  // XSPEC adopter-report Q5: same rule as extractMarkedContent — a line that
  // merely mentions the marker text is not a boundary, so it is never
  // deleted along with (what used to be mistaken for) "the UDS block".
  const block = locateMarkerBlock(existingContent, markers);

  if (!block) {
    // No existing markers, append new content
    return existingContent.trim() + '\n\n' + wrapWithMarkers(newMarkedContent, format) + '\n';
  }

  // Replace existing marked section
  const { startIdx, endIdx } = block;
  const before = existingContent.substring(0, startIdx);
  const after = existingContent.substring(endIdx + markers.end.length);

  return before + wrapWithMarkers(newMarkedContent, format) + after;
}

/**
 * Tool × manifest → the integration file this tool actually reads/writes.
 *
 * XSPEC-418 R2: honors a per-tool override recorded in
 * `manifest.integrationTargets` (currently only ever set for `claude-code`, to
 * `CLAUDE.local.md` — a personal UDS adoption in a repo with a team-owned,
 * version-controlled `CLAUDE.md`). No override set → same file
 * `getToolFilePath` already returns, so every manifest that never sets
 * `integrationTargets` gets byte-identical output (XSPEC-418 AC-5).
 *
 * This is the single place "tool → target file" is decided once a manifest (or
 * a manifest-shaped config carrying `integrationTargets`) is in scope. Every
 * call site that used to call `getToolFilePath`/`getToolFileName` to answer
 * "what file do I read/write for this tool right now" must call this instead
 * — enforced by the static-scan guard in
 * tests/unit/core/integration-target-resolver-guard.test.js.
 *
 * Placed here rather than core/constants.js, where XSPEC-418 originally
 * suggested it next to `resolveIntegrationFile`: the default-file fallback
 * must be the `getToolFileName` above — the one with the legacy-mapping guard,
 * the already-a-filename passthrough, and the "known agent missing from
 * SUPPORTED_AI_TOOLS" throw (see its own comment) — not a re-implementation in
 * constants.js, which would silently drop that throw for every call site this
 * migrates. constants.js is imported BY this file already, so this file
 * cannot be imported back from constants.js without a cycle; it lives beside
 * the function it wraps instead.
 *
 * @param {string} tool - Tool key (e.g. 'claude-code'), or an entry already
 *   resolved to a file path — passed straight to `getToolFileName`, which
 *   already tolerates that shape (XSPEC-208 BUG-208-01).
 * @param {Object} [manifest] - Manifest-like object; only `integrationTargets` is read.
 * @returns {string|null} Repo-relative target file, or null for a genuinely unknown tool.
 */
export function resolveIntegrationTargetFile(tool, manifest) {
  const key = LEGACY_TOOL_MAPPINGS[tool] || tool;
  const override = manifest?.integrationTargets?.[key];
  if (typeof override === 'string' && override.length > 0) return override;
  return getToolFileName(tool) || null;
}

/**
 * Get default commands based on ecosystem
 * @param {'node'|'python'|'go'|'java_maven'|'java_gradle'|'rust'|'ruby'} ecosystem
 * @returns {{ test: string, lint: string, build: string, install: string }}
 */
function getDefaultCommands(ecosystem) {
  const commands = {
    node: { test: 'npm test', lint: 'npm run lint', build: 'npm run build', install: 'npm install' },
    python: { test: 'python -m pytest', lint: 'python -m ruff check .', build: 'python -m build', install: 'pip install -r requirements.txt' },
    go: { test: 'go test ./...', lint: 'go vet ./...', build: 'go build ./...', install: 'go mod download' },
    java_maven: { test: 'mvn test', lint: 'mvn checkstyle:check', build: 'mvn package', install: 'mvn dependency:resolve' },
    java_gradle: { test: './gradlew test', lint: './gradlew checkstyleMain', build: './gradlew build', install: './gradlew dependencies' },
    rust: { test: 'cargo test', lint: 'cargo clippy', build: 'cargo build', install: 'cargo fetch' },
    ruby: { test: 'bundle exec rspec', lint: 'bundle exec rubocop', build: 'gem build *.gemspec', install: 'bundle install' },
  };
  return commands[ecosystem] || commands.node;
}

/**
 * Detect build/test commands based on project files
 * @param {string} [projectPath] - Project root path
 * @returns {string[]} Array of command lines
 */
function detectBuildCommands(projectPath) {
  if (!projectPath) {
    const defaultCmds = getDefaultCommands('node');
    return [
      '# Check project configuration for build commands',
      `${defaultCmds.install}      # Install dependencies (Node.js)`,
      `${defaultCmds.test}         # Run tests`,
      `${defaultCmds.lint}     # Check code style`
    ];
  }

  const commands = [];

  const hasFile = (name) => existsSync(join(projectPath, name));

  if (hasFile('package.json')) {
    // Read package.json scripts for accurate commands
    try {
      const pkg = JSON.parse(readFileSync(join(projectPath, 'package.json'), 'utf-8'));
      const scripts = pkg.scripts || {};
      commands.push('npm install      # Install dependencies');
      if (scripts.build) {
        commands.push('npm run build    # Build project');
      }
      if (scripts.test) {
        commands.push('npm test         # Run tests');
      }
      if (scripts.lint) {
        commands.push('npm run lint     # Check code style');
      }
      // Fallback if no test/lint scripts found
      if (!scripts.test && !scripts.lint && !scripts.build) {
        commands.push('# See package.json "scripts" for available commands');
      }
    } catch {
      commands.push('npm install      # Install dependencies');
      commands.push('npm test         # Run tests');
      commands.push('npm run lint     # Check code style');
    }
  } else if (hasFile('pyproject.toml') || hasFile('setup.py')) {
    commands.push('pip install -e .   # Install in development mode');
    commands.push('pytest             # Run tests');
    commands.push('ruff check .       # Check code style');
  } else if (hasFile('Cargo.toml')) {
    commands.push('cargo build        # Build project');
    commands.push('cargo test         # Run tests');
    commands.push('cargo clippy       # Check code style');
  } else if (hasFile('go.mod')) {
    commands.push('go build ./...     # Build project');
    commands.push('go test ./...      # Run tests');
    commands.push('go vet ./...       # Check code');
  } else if (hasFile('Makefile')) {
    commands.push('make               # Build project');
    commands.push('make test          # Run tests');
    commands.push('make lint          # Check code style');
  } else {
    commands.push('# Check project configuration for build commands');
  }

  return commands;
}

/**
 * Generate a concise AGENTS.md summary file
 * Follows AAIF best practices: commands, testing, structure, style, git, boundaries
 *
 * @param {Object} config - Generation configuration
 * @param {string[]} config.installedStandards - List of installed standard file names
 * @param {string} [config.language='en'] - Display language
 * @param {string} [config.outputLanguage='english'] - Output language
 * @param {Object} [config.standardOptions={}] - Standard options (workflow, merge_strategy, etc.)
 * @param {string} [config.projectPath] - Project root path for detecting build tools
 * @returns {string} AGENTS.md content
 */
export function generateAgentsMdSummary(config = {}) {
  const {
    installedStandards = [],
    language = 'en',
    outputLanguage = 'english',
    standardOptions = {},
    standardsFormat = 'ai',
    projectPath
  } = config;

  const lines = [];

  // Header
  lines.push('# AGENTS.md');
  lines.push('');
  lines.push('> Auto-generated by [Universal Dev Standards (UDS)](https://github.com/AsiaOstrich/universal-dev-standards).');
  lines.push('>');
  // Say it as an instruction, and say what this file is NOT.
  //
  // The previous line — "Full standards available in the `.standards/` directory" — was a
  // description, and a description asks for nothing. Measured 2026-07-23: Codex read this
  // file, listed the 65 standards it indexes, and opened none of them, so the rules had the
  // same effect as not installing UDS at all. Measured again 2026-08-18 on a fresh
  // `uds init -y`: the generated file is 5,667 bytes containing 69 filename references and
  // **zero rule statements**. That is not a bug in the generator — 143 `.ai.yaml` files come
  // to roughly 248k tokens, so inlining them is not possible — which is exactly why the file
  // has to be explicit that it is an index and that the rules are elsewhere.
  //
  // This does not prove the rules get read; only XSPEC-357's P7 probe can measure that, and
  // it is not built yet. It removes the one thing that was certainly wrong: a file that read
  // as though it carried the standards when it carried their filenames. (XSPEC-357 R7)
  lines.push('> **This file is an index, not the standards.** The rules are NOT reproduced here.');
  lines.push('> Before acting on anything below, open the relevant file under `.standards/`');
  lines.push('> and follow its contents. Working from this summary alone means working');
  lines.push('> without the standards.');
  lines.push('');

  // Build & Test Commands (auto-detect project type)
  lines.push('## Build & Test');
  lines.push('');
  lines.push('```bash');
  const buildCommands = detectBuildCommands(projectPath);
  for (const cmd of buildCommands) {
    lines.push(cmd);
  }
  lines.push('```');
  lines.push('');

  // Code Style
  lines.push('## Code Style');
  lines.push('');
  lines.push('Follow the project\'s linter and formatter configuration.');
  lines.push('See `.standards/` for detailed coding standards.');
  lines.push('');

  // Git Workflow
  lines.push('## Git Workflow');
  lines.push('');
  const workflow = standardOptions.workflow || 'github-flow';
  const mergeStrategy = standardOptions.merge_strategy || 'squash';
  lines.push(`- **Workflow**: ${workflow}`);
  lines.push(`- **Merge Strategy**: ${mergeStrategy}`);

  // Output language
  if (outputLanguage === 'english') {
    lines.push('- **Commit Language**: English');
    lines.push('- **Format**: `<type>(<scope>): <subject>`');
  } else if (outputLanguage === 'traditional-chinese') {
    lines.push('- **Commit Language**: Traditional Chinese (繁體中文)');
    lines.push('- **Format**: `<type>(<scope>): <主旨>`');
  } else if (outputLanguage === 'bilingual') {
    lines.push('- **Commit Language**: Bilingual (English + Chinese)');
    lines.push('- **Format**: `<type>(<scope>): <subject>. <主旨>`');
  }
  lines.push('');

  // Testing
  lines.push('## Testing');
  lines.push('');
  lines.push('- Write tests for all new features');
  lines.push('- Run tests before committing');
  lines.push('- Follow the testing pyramid: Unit (70%) > Integration (20%) > E2E (10%)');
  lines.push('');

  // Installed Standards Index
  //
  // Built as a separate block body and wrapped with wrapWithMarkers (the
  // same helper generateIntegrationContent's own block uses), rather than
  // hand-rolling the `<!-- UDS:STANDARDS:START/END -->` lines directly.
  // Hand-rolled, this block never carried the
  // `<!-- WARNING: This block is managed by UDS ... -->` line that
  // wrapWithMarkers adds — so a hash computed straight from this function's
  // output (desired-state-calculator.js's computeExpectedAgentsMdSummaryHash)
  // never matched a real on-disk file's hash (computeIntegrationBlockHash,
  // hasher.js — which always includes that line, since a written file only
  // ever gets it added by the merge path's own wrapWithMarkers call), and
  // `uds update --apply` reported "content differs" and re-wrote AGENTS.md
  // on EVERY run forever, settled state or not — a non-convergent
  // reconciliation loop, reproduced with a second `--apply` immediately
  // after a first that had already "fixed" everything.
  const blockLines = [];
  // XSPEC-357 R7's disclosure was added to this function's HEADER above
  // (2026-08-18) but never to the marker block itself. `writeAgentsMdSummary`'s
  // marker-based update for an EXISTING file only ever replaces the content
  // BETWEEN the markers — the header (including that reminder) is copied
  // verbatim from whatever the file already had. Every adopter whose
  // AGENTS.md predates 2026-08-18 therefore never received the reminder via
  // the header (nothing ever regenerates it) and never received it in the
  // block either, since it was never written there. Measured 2026-09-28
  // against two real adopters (asiaostrich-telemetry-server, EngramGraph):
  // reminder present at neither the file level nor the block level, 0 of 2.
  // Placed here, inside the block, it reaches every project on every
  // `uds update`/`--apply`, new or existing, regardless of the header's age.
  // Uses the SAME wording as the per-tool generator's index/minimal
  // templates (generateIndexDisclosure) rather than inventing a third
  // phrasing for a third producer of the same idea.
  blockLines.push(generateIndexDisclosure('markdown', language, hasFirstStep(installedStandards))); // wire:first-step-summary-block
  blockLines.push('');
  // The same MUST table the per-tool files carry. A tool that reads only AGENTS.md
  // has no other place to learn which files apply in every session.
  const everySession = generateComplianceInstructions(
    installedStandards, 'minimal', 'markdown', language, standardsFormat === 'human' ? 'human' : 'ai');
  if (everySession) blockLines.push(everySession);
  blockLines.push('## Installed Standards');
  blockLines.push('');

  if (installedStandards.length > 0) {
    blockLines.push('All standards are in `.standards/`. Installed standards:');
    blockLines.push('');

    // Resolved before filtering, not after. The filter asks for an `.ai.yaml`
    // suffix and a manifest's core entries are registry IDs, which carry no
    // suffix — so every core standard failed the test and the block listed
    // only the option files. On one adopter that meant seven lines standing in
    // for seventy, under a heading reading "Installed Standards", with nothing
    // anywhere reporting the sixty-three that had been dropped.
    // Two things this used to get wrong, both of which produced a list of paths
    // that are not there — under a heading telling the agent to read them.
    //
    // Options install one directory deeper (`.standards/options/…`), and this
    // wrote every entry at the top level. The sibling renderer in this file has
    // always handled that; the docblock above it says a previous fix reached
    // "one of the two producers", and this is the other one.
    //
    // And the format was pinned to `ai`, so a `--format human` project was
    // handed `.ai.yaml` names for files it holds as `.md`.
    const format = standardsFormat === 'human' ? 'human' : 'ai';
    const suffix = format === 'human' ? '.md' : '.ai.yaml';

    for (const entry of installedStandards) {
      const filename = resolveStandardFilename(entry, format);
      if (!filename?.endsWith(suffix)) continue;
      const isOption = isOptionEntry(entry);
      const dir = isOption ? '.standards/options' : '.standards';
      blockLines.push(`- \`${dir}/${filename}\` — ${filename.replace(suffix, '')}`);
    }
  } else {
    blockLines.push('No standards installed yet. Run `npx universal-dev-standards init` to install.');
  }

  lines.push(wrapWithMarkers(blockLines.join('\n'), 'markdown'));
  lines.push('');

  // Boundaries
  lines.push('## Important Notes');
  lines.push('');
  lines.push('- Read `.standards/` files for complete rules before making changes');
  lines.push('- Do not fabricate APIs, configs, or requirements without verification');
  lines.push('- Follow the anti-hallucination standard: evidence-based responses only');
  lines.push('');

  return lines.join('\n');
}

/**
 * Write universal AGENTS.md summary file
 * Handles marker-based updates if file already exists
 *
 * @param {Object} config - Generation configuration
 * @param {string} projectPath - Project root path
 * @returns {Object} Result with success status
 */
export function writeAgentsMdSummary(config, projectPath) {
  if (agentsMdOff(projectPath, config)) return { success: true, skipped: true, path: null }; // wire:no-agents-md-summary
  const filePath = join(projectPath, 'AGENTS.md');
  try {
    let content = generateAgentsMdSummary({ ...config, projectPath });

    // See writeIntegrationFile: true only when this call creates the file.
    const created = !existsSync(filePath);

    // Handle merge if file exists (preserve user content outside markers)
    if (!created) {
      const existingContent = readFileSync(filePath, 'utf-8');
      const newParts = extractMarkedContent(content, 'markdown');
      if (newParts.content) {
        content = updateMarkedSection(existingContent, newParts.content, 'markdown');
      }
    }

    writeFileSync(filePath, content);

    const blockHashInfo = computeIntegrationBlockHash(filePath);

    return {
      success: true,
      path: 'AGENTS.md',
      absolutePath: filePath,
      created,
      blockHashInfo
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

