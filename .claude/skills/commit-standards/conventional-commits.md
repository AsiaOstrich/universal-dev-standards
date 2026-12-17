---
source: ../../../../skills/commit-standards/conventional-commits.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-10-12
source_hash: 37d8f10f78c0
status: current
translation_status: current
---

# Conventional Commits 指南

> **語言**: [English](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/skills/commit-standards/conventional-commits.md) | 繁體中文

**版本**: 1.0.0
**最後更新**: 2025-12-24
**適用範圍**: Claude Code Skills

---

## 目的

本文件提供撰寫 conventional commit 訊息的詳細指南。

---

## 格式結構

```
<type>(<scope>): <subject>

<body>

<footer>
```

### 組成元素

| 元素 | 必填 | 說明 |
|-----------|----------|-------------|
| `type` | ✅ 是 | 變更類型 |
| `scope` | 選填 | 受影響的模組/元件 |
| `subject` | ✅ 是 | 簡短描述（≤72 字元） |
| `body` | 建議填寫 | 詳細說明 |
| `footer` | 選填 | 議題引用、破壞性變更 |

---

## Commit 類型

### 主要類型

| 類型 | 使用時機 | 範例 |
|------|-------------|----------|
| `feat` | 為使用者新增功能 | `feat(cart): Add quantity selector` |
| `fix` | 為使用者修復錯誤 | `fix(login): Resolve password reset loop` |
| `docs` | 僅文件變更 | `docs(api): Add authentication examples` |
| `refactor` | 程式碼變更但不涉及功能/修復 | `refactor(utils): Simplify date formatting` |

### 次要類型

| 類型 | 使用時機 | 範例 |
|------|-------------|----------|
| `style` | 格式化、空白字元 | `style: Apply prettier formatting` |
| `test` | 新增/更新測試 | `test(auth): Add login integration tests` |
| `perf` | 效能改進 | `perf(query): Add database index` |
| `build` | 建置系統、依賴套件 | `build(deps): Upgrade React to v18` |
| `ci` | CI/CD 流程 | `ci: Add deploy workflow` |
| `chore` | 維護任務 | `chore: Update .gitignore` |
| `revert` | 回復提交 | `revert: Revert "feat(auth): Add SSO"` |
| `security` | 安全性修復 | `security(auth): Fix XSS vulnerability` |

---

## Scope 指南

### 命名規則

1. **使用小寫**: `auth`，而非 `Auth`
2. **多個單字使用連字號**: `user-profile`，而非 `userProfile`
3. **保持簡短**: 最多 1-2 個單字

### 常見 Scopes

**依層級**:
- `api`, `ui`, `database`, `config`, `middleware`

**依功能**:
- `auth`, `login`, `payment`, `notification`, `search`

**依檔案類型**:
- `tests`, `docs`, `build`, `deps`

**特殊**:
- `*`: 影響多個範圍
- (無 scope): 全域變更

---

## Subject 行規則

1. **長度**: ≤72 字元（理想為 50）
2. **時態**: 祈使語氣
   - ✅ "Add feature"
   - ❌ "Added feature"
3. **大小寫**: 首字母大寫
4. **無句號**: 結尾不加句號
5. **具體明確**: 描述變更內容

### 範例

```
✅ feat(auth): Add OAuth2 Google login support
✅ fix(api): Resolve memory leak in session cache
✅ refactor(database): Extract query builder class

❌ fixed bug                    # 模糊、過去式
❌ feat(auth): added login.     # 過去式、有句號
❌ Update stuff                 # 太模糊
```

---

## Body 指南

說明**為什麼**，而非**做什麼**（程式碼已經展示做什麼）。

### 範本

**功能類**:
```
Why this feature is needed:
- Reason 1
- Reason 2

What this implements:
- Implementation detail 1
- Implementation detail 2
```

**錯誤修復類**:
```
Why this occurred:
- Root cause explanation

What this fix does:
- Solution description

Testing:
- How it was tested
```

**重構類**:
```
Why this refactoring:
- Motivation

What this changes:
- Changes description

Migration:
- Migration steps if needed
```

---

## Footer 指南

### 議題引用

```
Closes #123     # 自動關閉議題
Fixes #456      # 自動關閉議題
Resolves #789   # 自動關閉議題
Refs #101       # 連結但不關閉
See also #999   # 相關引用
```

### 破壞性變更

```
BREAKING CHANGE: <description>

Migration guide:
- Step 1
- Step 2
```

---

## 完整範例

```
feat(export): Add CSV export functionality for user data

Why this feature is needed:
- Admins need to export user lists for compliance audits
- Manual copy-paste from UI is error-prone
- Requested by legal and compliance teams

What this implements:
- New /api/users/export endpoint
- CSV generation using csv-writer library
- Streaming response for large datasets
- Date range filtering options

Technical notes:
- Streaming prevents memory issues with 100k+ users
- Export limited to admin role only
- Rate limited to prevent abuse

Closes #567
Refs #234 (related compliance requirement)
```

---

## 反模式

### ❌ 模糊訊息

```
fix: bug fix
refactor: code improvements
update: changes
```

### ❌ 混合多個關注點

```
feat: add login, fix bugs, refactor database
```

**修正**: 拆分成個別提交。

### ❌ Subject 中包含實作細節

```
fix: change line 45 from getUserById to getUserByEmail
```

**修正**: 著重於目的，而非實作。

---

## 相關標準

- [Commit Message Guide](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/commit-message-guide.md)
- [Language Options](./language-options.md)
- [Git Workflow](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/git-workflow.md)

---

## 版本歷史

| 版本 | 日期 | 變更內容 |
|---------|------|---------|
| 1.0.0 | 2025-12-24 | 新增: 標準章節（目的、相關標準、版本歷史、授權） |

---

## 授權

本文件以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權發布。

**來源**: [universal-dev-standards](https://github.com/AsiaOstrich/universal-dev-standards)
