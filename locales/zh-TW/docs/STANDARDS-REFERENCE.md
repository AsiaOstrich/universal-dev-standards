---
source: ../../../docs/STANDARDS-REFERENCE.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-10-11
source_hash: 60a6919f1966
status: current
---

# UDS 核心規範與業界標準對照表
# UDS Core Standards vs Industry Standards Reference

> **用途**：本文件對照 UDS 核心規範與業界標準、通用做法及權威參考文獻。
>
> **Purpose**: This document maps UDS core standards to industry standards, common practices, and authoritative references.
>
> **更新日期**：標準檔案不再手寫「最後更新」。每份標準的更新日期以 git 紀錄為準：`git log -1 -- <檔案>`。
>
> **Update dates**: A standard file no longer carries a hand-typed "last updated" line. The date a standard last changed is whatever git says: `git log -1 -- <file>`.

---

## 總覽 / Overview

| 統計項目 | 數量 |
|----------|------|
| 核心標準 / Core Standards | 154 |
| 引用業界標準 / Industry Standards | 27 |
| 通用做法 / Common Practices | 75+ |
| 參考書籍 / Reference Books | 15 |
| 標準組織 / Standards Orgs | IEEE, ISO, W3C, IETF, OWASP, ETSI, NIST, ISTQB |

---

## 完整對照表 / Complete Reference Table

### Level 1 - 基本 / Essential

#### 1. 反幻覺指南 / Anti-Hallucination Guidelines
**檔案**: `core/anti-hallucination.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（UDS 原創 AI 協作標準） |
| **通用做法** | 基於證據分析、來源標注、確定性分類 |
| **參考文獻** | 無 |

---

#### 2. 提交訊息指南 / Commit Message Guide
**檔案**: `core/commit-message-guide.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | Conventional Commits 1.0.0 |
| **通用做法** | Angular Commit Guidelines、語意化提交訊息 |
| **參考文獻** | [conventionalcommits.org](https://www.conventionalcommits.org/)、[Angular CONTRIBUTING.md](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit)、[semver.org](https://semver.org/) |

---

#### 3. 程式碼簽入標準 / Code Check-in Standards
**檔案**: `core/checkin-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | SWEBOK v4.0 第六章（軟體配置管理） |
| **通用做法** | Pre-commit Hooks、原子提交、品質閘門 |
| **參考文獻** | [IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4)、[Git Best Practices](https://sethrobertson.github.io/GitBestPractices/)、[The Art of the Commit](https://alistapart.com/article/the-art-of-the-commit/) |

---

#### 4. 規格驅動開發 / Spec-Driven Development
**檔案**: `core/spec-driven-development.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（2025+ AI 時代新興方法論） |
| **通用做法** | 規格優先程式碼其次、正向推演、三層成熟度模型 |
| **參考文獻** | [Thoughtworks SDD](https://www.thoughtworks.com/)、[Specmatic](https://specmatic.io/) |

---

#### 5. 安全標準 / Security Standards
**檔案**: `core/security-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | OWASP Top 10 (2021)、OWASP ASVS v4.0、NIST SP 800-53 Rev.5 |
| **通用做法** | 縱深防禦、最小權限原則、輸入驗證 |
| **參考文獻** | [OWASP Top 10](https://owasp.org/Top10/)、[OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)、[NIST SP 800-53](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) |

---

### Level 2 - 推薦 / Recommended

#### 6. 程式碼審查清單 / Code Review Checklist
**檔案**: `core/code-review-checklist.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | SWEBOK v4.0 第十章（軟體品質） |
| **通用做法** | Google 工程實踐、Microsoft Code Review Guidelines |
| **參考文獻** | [Google Code Review](https://google.github.io/eng-practices/review/)、[Microsoft PR Guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/pull-requests)、O'Reilly "Making Software" |

---

#### 7. Git 工作流程指南 / Git Workflow Guide
**檔案**: `core/git-workflow.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（業界通用實踐） |
| **通用做法** | GitFlow、GitHub Flow、主幹開發、分支保護 |
| **參考文獻** | [Atlassian Git Tutorials](https://www.atlassian.com/git/tutorials)、[GitHub Flow](https://docs.github.com/en/get-started/quickstart/github-flow) |

---

#### 8. 語意化版本 / Semantic Versioning
**檔案**: `core/versioning.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | Semantic Versioning 2.0.0 |
| **通用做法** | MAJOR.MINOR.PATCH、預發布標籤（alpha/beta/rc）、CalVer |
| **參考文獻** | [semver.org](https://semver.org/)、[calver.org](https://calver.org/)、[keepachangelog.com](https://keepachangelog.com/) |

---

#### 9. 變更日誌標準 / Changelog Standards
**檔案**: `core/changelog-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | Keep a Changelog 1.1.0 |
| **通用做法** | Added/Changed/Deprecated/Removed/Fixed/Security 分類 |
| **參考文獻** | [keepachangelog.com](https://keepachangelog.com/)、[conventional-changelog](https://github.com/conventional-changelog/conventional-changelog)、[semantic-release](https://github.com/semantic-release/semantic-release) |

---

#### 10. 測試標準 / Testing Standards
**檔案**: `core/testing-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISTQB CTFL v4.0、ISO/IEC/IEEE 29119、SWEBOK v4.0 |
| **通用做法** | 測試金字塔（70/20/7/3）、FIRST 原則、AAA 模式 |
| **參考文獻** | [ISTQB Syllabus](https://istqb.org/)、[ISO 29119](https://www.iso.org/standard/81291.html)、[IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4) |

---

#### 11. AI 指令檔案規範 / AI Instruction Standards
**檔案**: `core/ai-instruction-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（新興 AI 工具實踐） |
| **通用做法** | 通用與專案特定分離、Token 感知設計 |
| **參考文獻** | Claude Code CLAUDE.md、Cursor .cursorrules、GitHub Copilot Instructions |

---

#### 12. AI 友善架構 / AI-Friendly Architecture
**檔案**: `core/ai-friendly-architecture.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（新興 AI 協作實踐） |
| **通用做法** | 顯式優於隱式、分層上下文、語意邊界 |
| **參考文獻** | .ai-context.yaml 配置格式 |

---

#### 13. 錯誤碼標準 / Error Code Standards
**檔案**: `core/error-code-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | RFC 7807、RFC 9457（HTTP API 問題詳情） |
| **通用做法** | HTTP 狀態碼、Microsoft REST API Guidelines |
| **參考文獻** | [RFC 7807](https://datatracker.ietf.org/doc/html/rfc7807)、[RFC 9457](https://datatracker.ietf.org/doc/html/rfc9457)、[MDN HTTP Status](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)、[Microsoft API Guidelines](https://github.com/microsoft/api-guidelines) |

---

#### 14. 日誌標準 / Logging Standards
**檔案**: `core/logging-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | RFC 5424（Syslog 協議）、OpenTelemetry Logging、W3C Trace Context |
| **通用做法** | 12 Factor App Logs、Google SRE Alerting、結構化日誌 |
| **參考文獻** | [RFC 5424](https://datatracker.ietf.org/doc/html/rfc5424)、[OpenTelemetry](https://opentelemetry.io/)、[W3C Trace Context](https://www.w3.org/TR/trace-context/)、[12factor.net/logs](https://12factor.net/logs)、[OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |

---

#### 15. 測試完整性維度 / Test Completeness Dimensions
**檔案**: `core/test-completeness-dimensions.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISTQB AI Testing Syllabus |
| **通用做法** | 8 維度模型、變異測試 |
| **參考文獻** | [ISTQB CT-AI](https://istqb.org/certifications/certified-tester-ai-testing-ct-ai/)、[Google Mutation Testing Blog](https://testing.googleblog.com/2021/04/mutation-testing.html)、工具：PIT、Stryker、mutmut |

---

#### 16. 測試驅動開發 / Test-Driven Development
**檔案**: `core/test-driven-development.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（1999 Kent Beck 實踐） |
| **通用做法** | 紅-綠-重構、FIRST 原則、小步前進 |
| **參考文獻** | Kent Beck "Test-Driven Development: By Example" (2002) |

---

#### 17. 行為驅動開發 / Behavior-Driven Development
**檔案**: `core/behavior-driven-development.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（2006 Dan North 實踐） |
| **通用做法** | Given-When-Then（Gherkin）、三方會談、雙迴圈 TDD（GOOS） |
| **參考文獻** | Dan North "Introducing BDD" (2006)、Freeman & Pryce "Growing Object-Oriented Software, Guided by Tests" (2009)、工具：Cucumber、Behave、SpecFlow |

---

#### 18. 驗收測試驅動開發 / Acceptance Test-Driven Development
**檔案**: `core/acceptance-test-driven-development.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（2003-2006 實踐） |
| **通用做法** | 三方會談（PO+Dev+QA）、規格工作坊、活文件 |
| **參考文獻** | Gojko Adzic "Specification by Example" (2011)、工具：FitNesse、Cucumber、Robot Framework |

---

#### 19. 反向工程標準 / Reverse Engineering Standards
**檔案**: `core/reverse-engineering-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | IEEE 830-1998、SWEBOK v4.0 第九章（軟體維護） |
| **通用做法** | 確定性框架（[已確認]/[推論]/[假設]/[未知]） |
| **參考文獻** | Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 20. 正向推演標準 / Forward Derivation Standards
**檔案**: `core/forward-derivation-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | JSON Schema 2020-12 |
| **通用做法** | 規格 → BDD/TDD/ATDD/契約推演、契約設計 |
| **參考文獻** | Freeman & Pryce "GOOS" (2009)、Adzic "Specification by Example" (2011)、Bertrand Meyer "Design by Contract" (1986)、[Specmatic](https://specmatic.io/) |

---

#### 21. AI 協議標準 / AI Agreement Standards
**檔案**: `core/ai-agreement-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISO 12207 §6.1 協議流程 |
| **通用做法** | 上下文契約、RFP 結構、供應驗收 |
| **參考文獻** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html) |

---

#### 22. 重構標準 / Refactoring Standards
**檔案**: `core/refactoring-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISO/IEC 25010 可維護性 |
| **通用做法** | 預備重構、童子軍規則、絞殺者模式、防腐層、抽象分支、平行修改 |
| **參考文獻** | Martin Fowler "Refactoring" (2018)、Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 23. 需求工程標準 / Requirement Engineering
**檔案**: `core/requirement-engineering.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | IEEE 830-1998、IEEE 29148-2018、SWEBOK v4.0、ISO/IEC 25010 |
| **通用做法** | MoSCoW 優先級、P0-P3 模型、Kano 模型、INVEST 準則 |
| **參考文獻** | [IEEE 830](https://standards.ieee.org/standard/830-1998.html)、[IEEE 29148](https://standards.ieee.org/standard/29148-2018.html)、[SWEBOK v4.0](https://www.computer.org/education/bodies-of-knowledge/software-engineering) |

---

#### 24. 效能標準 / Performance Standards
**檔案**: `core/performance-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISO/IEC 25010 效能效率 |
| **通用做法** | RED 方法、USE 方法、黃金信號、Core Web Vitals |
| **參考文獻** | [ISO/IEC 25010](https://www.iso.org/standard/35733.html)、[Google SRE Book](https://sre.google/books/)、[Core Web Vitals](https://web.dev/vitals/) |

---

#### 25. 無障礙標準 / Accessibility Standards
**檔案**: `core/accessibility-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | WCAG 2.1/2.2、WAI-ARIA 1.2、ISO/IEC 25010、Section 508、EN 301 549 |
| **通用做法** | POUR 原則（可感知、可操作、可理解、穩健） |
| **參考文獻** | [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)、[WCAG 2.2](https://www.w3.org/TR/WCAG22/)、[WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/)、[WebAIM](https://webaim.org/)、[A11Y Project](https://www.a11yproject.com/) |

---

### Level 3 - 企業 / Enterprise

#### 26. 文件結構 / Documentation Structure
**檔案**: `core/documentation-structure.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | 無（業界慣例） |
| **通用做法** | Diátaxis 框架、ADR（架構決策記錄）、C4 模型 |
| **參考文獻** | [Diátaxis](https://diataxis.fr/)、[ADR GitHub](https://adr.github.io/)、[C4 Model](https://c4model.com/)、工具：Mermaid、PlantUML、Draw.io |

---

#### 27. 文件撰寫標準 / Documentation Writing Standards
**檔案**: `core/documentation-writing-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | OpenAPI 3.1、AsyncAPI 2.6、JSON Schema 2020-12 |
| **通用做法** | Token 感知設計、API 優先文件 |
| **參考文獻** | [OpenAPI](https://www.openapis.org/)、[AsyncAPI](https://www.asyncapi.com/)、工具：Swagger、Docusaurus、Sphinx、JSDoc |

---

#### 28. 專案結構 / Project Structure
**檔案**: `core/project-structure.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | Maven Standard Directory Layout |
| **通用做法** | src-layout（Python）、cmd/pkg/internal（Go）、Monorepo 模式 |
| **參考文獻** | [Standard Go Layout](https://github.com/golang-standards/project-layout)、[Monorepo.tools](https://monorepo.tools/)、工具：Turborepo、Nx、Lerna、Rush |

---

#### 29. 虛擬組織標準 / Virtual Organization Standards
**檔案**: `core/virtual-organization-standards.md`

| 類型 | 項目 |
|------|------|
| **業界標準** | ISO 12207 §6.2 組織專案賦能流程 |
| **通用做法** | 技能管理、MCP 工具整合、QMS 自動化 |
| **參考文獻** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html)、[Model Context Protocol](https://modelcontextprotocol.io/) |

---

<!-- GENERATED:OTHER-STANDARDS:START (node scripts/generate-standards-reference.mjs) -->
### 其他標準（自動產生）

標題與業界標準照各標準自己的寫法。總覽裡的其他數字只算上面的詳細條目。

#### 30. 驗收標準可追溯性規範
`core/acceptance-criteria-traceability.md` · 標準未載明

#### 31. 架構決策記錄（ADR）
`core/adr-standards.md` · ISO/IEC/IEEE 42010 (Architecture Description), TOGAF ADR

#### 32. 對抗性測試標準
`core/adversarial-test.md` · 標準未載明

#### 33. Agent 行為紀律
`core/agent-behavior-discipline.md` · Informed by Karpathy 2026-01 observations + andrej-karpathy-skills (MIT)

#### 34. Agent 通訊協定
`core/agent-communication-protocol.md` · 標準未載明

#### 35. 代理派遣與並行協調
`core/agent-dispatch.md` · 標準未載明

#### 36. AI 命令行為標準
`core/ai-command-behavior.md` · None (Emerging AI tool practice)

#### 37. AI 回應導航標準
`core/ai-response-navigation.md` · None (Emerging AI tool practice)

#### 38. 告警標準
`core/alerting-standards.md` · Google SRE, PagerDuty Best Practices

#### 39. 防迎合提示詞設計標準
`core/anti-sycophancy-prompting.md` · None (UDS original, informed by RLHF sycophancy research)

#### 40. API 設計標準
`core/api-design-standards.md` · OpenAPI 3.x, JSON:API 1.1, Google API Design Guide, RFC 7231 (HTTP Semantics)

#### 41. 稽核軌跡標準
`core/audit-trail.md` · 標準未載明

#### 42. 行為快照標準
`core/behavior-snapshot.md` · 標準未載明

#### 43. 分支完成工作流程
`core/branch-completion.md` · 標準未載明

#### 44. 瀏覽器相容性標準
`core/browser-compatibility-standards.md` · Browserslist, W3C WebDriver, WebDriver BiDi

#### 45. 能力聲明標準
`core/capability-declaration.md` · 標準未載明

#### 46. CD Deployment Strategies（CD 部署策略）
`core/cd-deployment-strategies.md` · 標準未載明

#### 47. 變更批次標準
`core/change-batching-standards.md` · 標準未載明

#### 48. 混沌工程標準
`core/chaos-engineering-standards.md` · 標準未載明

#### 49. 混沌注入測試
`core/chaos-injection-tests.md` · 標準未載明

#### 50. 斷路器標準
`core/circuit-breaker.md` · 標準未載明

#### 51. 類別層修正標準
`core/class-level-fix.md` · 標準未載明

#### 52. 容器映像建構與安全標準
`core/container-image-standards.md` · 標準未載明

#### 53. 容器安全標準
`core/container-security.md` · 標準未載明

#### 54. 容器化標準
`core/containerization-standards.md` · OCI Image Spec, Docker Best Practices, CIS Docker Benchmark

#### 55. 情境感知標準載入
`core/context-aware-loading.md` · 標準未載明

#### 56. 合約測試標準（Contract Testing Standards）
`core/contract-testing-standards.md` · Consumer-Driven Contract Testing (CDCT), Pact Specification v3

#### 57. 成本預算測試標準
`core/cost-budget-test.md` · 標準未載明

#### 58. 跨流程回歸（Cross-Flow Regression）
`core/cross-flow-regression.md` · ISTQB Advanced Test Analyst (Regression Test Strategy)

#### 59. Data Contract 標準
`core/data-contract.md` · 標準未載明

#### 60. 資料遷移測試
`core/data-migration-testing.md` · 標準未載明

#### 61. 資料管線標準
`core/data-pipeline.md` · 標準未載明

#### 62. 資料庫標準
`core/database-standards.md` · ISO/IEC 9075 (SQL), ACID Properties, BASE Theorem

#### 63. 延後項目出口標準
`core/deferred-item-exit.md` · 標準未載明

#### 64. 部署標準
`core/deployment-standards.md` · Twelve-Factor App, Google SRE — Release Engineering, DORA State of DevOps

#### 65. 棄用與日落標準
`core/deprecation-standards.md` · RFC 8594 (Sunset Header), RFC 8288 (Web Linking)

#### 66. 設計文件標準
`core/design-document-standards.md` · C4 Model, ADR (Architecture Decision Records), IEEE 1016

#### 67. 開發者持久記憶標準
`core/developer-memory.md` · None (UDS original)

#### 68. 災難復原演練標準
`core/disaster-recovery-drill.md` · 標準未載明

#### 69. 文件生命週期標準
`core/documentation-lifecycle.md` · ISO/IEC 26514 (Systems and software engineering — Design and development of information for users), ISO/IEC 26515 (Agile documentation), Docs as Code

#### 70. 雙階段 LLM 輸出標準
`core/dual-phase-output.md` · 標準未載明

#### 71. 環境管理標準
`core/environment-standards.md` · The Twelve-Factor App, NIST SP 800-123, CIS Benchmarks

#### 72. 估算標準
`core/estimation-standards.md` · Agile Estimation, PERT, Wideband Delphi

#### 73. 執行歷史儲存庫標準
`core/execution-history.md` · 標準未載明

#### 74. 失敗來源分類法標準
`core/failure-source-taxonomy.md` · 標準未載明

#### 75. Feature Discovery Standards
`core/feature-discovery-standards.md` · 標準未載明

#### 76. Feature Flag 管理標準
`core/feature-flag-standards.md` · Martin Fowler Feature Toggles, LaunchDarkly Best Practices

#### 77. Feature Manifest 標準
`core/feature-manifest-standard.md` · 標準未載明

#### 78. Flaky 測試管理標準
`core/flaky-test-management.md` · 標準未載明

#### 79. 流程查核標準
`core/flow-audit.md` · none claimed as a whole. Six of the seven questions borrow from outside sources (workflow-net soundness, BPMN 2.0.2 boundary events, Little's Law, the Kanban Guide). The seven-question set and question 4 are this standard's own. See [Sources](#sources)

#### 80. 流程式測試（Flow-Based Testing）
`core/flow-based-testing.md` · ISO/IEC/IEEE 29119-4 (Test Techniques), ISTQB Foundation Syllabus

#### 81. 前端設計標準
`core/frontend-design-standards.md` · 標準未載明

#### 82. 全覆蓋測試標準
`core/full-coverage-testing.md` · 標準未載明

#### 83. Git Worktree 隔離
`core/git-worktree.md` · 標準未載明

#### 84. 治理層標準
`core/governance-layer.md` · None (UDS original)

#### 85. 健康檢查標準
`core/health-check-standards.md` · 標準未載明

#### 86. 基礎設施即程式碼設計原則
`core/iac-design-principles.md` · 標準未載明

#### 87. 不可變性優先架構標準
`core/immutability-first.md` · 標準未載明

#### 88. 事件回應標準
`core/incident-response.md` · 標準未載明

#### 89. Knowledge Graph Memory Standards（知識圖記憶標準）
`core/knowledge-graph-memory.md` · 標準未載明

#### 90. 知識傳承標準
`core/knowledge-transfer-standards.md` · 標準未載明

#### 91. 授權合規標準
`core/license-compliance.md` · 標準未載明

#### 92. LLM 輸出驗證標準
`core/llm-output-validation.md` · 標準未載明

#### 93. Mock 邊界標準
`core/mock-boundary.md` · ISTQB Foundation (Test Doubles), xUnit Patterns (Gerard Meszaros)

#### 94. 模型來源政策標準
`core/model-provenance.md` · 標準未載明

#### 95. AI 模型選擇策略
`core/model-selection.md` · 標準未載明

#### 96. Multi-Environment E2E Testing Standards
`core/multi-environment-e2e-testing.md` · 標準未載明

#### 97. 突變測試標準
`core/mutation-testing.md` · ISTQB Foundation Syllabus (test effectiveness metrics)

#### 98. No-CI/CD Deployment Strategy
`core/no-cicd-deployment.md` · 標準未載明

#### 99. 可觀測性標準
`core/observability-standards.md` · OpenTelemetry, W3C Trace Context, Google SRE (Golden Signals)

#### 100. 開放工作追蹤標準
`core/open-work-tracking.md` · 標準未載明

#### 101. 打包標準
`core/packaging-standards.md` · 標準未載明

#### 102. PII 分類與處理標準
`core/pii-classification.md` · 標準未載明

#### 103. Pipeline 整合標準
`core/pipeline-integration-standards.md` · 標準未載明

#### 104. Pipeline Security Gates（CI Pipeline 安全檢查點）
`core/pipeline-security-gates.md` · 標準未載明

#### 105. Policy as Code 測試標準
`core/policy-as-code-testing.md` · 標準未載明

#### 106. Postmortem 標準（無責事後檢討）
`core/postmortem-standards.md` · Google SRE, Etsy Debriefing, CMMI Level 3

#### 107. 產品需求文件（PRD）標準
`core/prd-standards.md` · 標準未載明

#### 108. 隱私標準
`core/privacy-standards.md` · GDPR, CCPA, Privacy by Design (Ann Cavoukian)

#### 109. 產品指標框架標準
`core/product-metrics-standards.md` · 標準未載明

#### 110. 專案情境記憶標準
`core/project-context-memory.md` · 標準未載明

#### 111. Prompt 回歸測試標準
`core/prompt-regression.md` · 標準未載明

#### 112. Property-Based Testing 標準
`core/property-based-testing.md` · 標準未載明

#### 113. Git Push Safety Gates
`core/push-standards.md` · 標準未載明

#### 114. 恢復食譜註冊表標準
`core/recovery-recipe-registry.md` · 標準未載明

#### 115. Release Quality Manifest（發布品質清單）
`core/release-quality-manifest.md` · 標準未載明

#### 116. 發布就緒閘門（Release Readiness Gate）
`core/release-readiness-gate.md` · ISO/IEC 25010 (Product Quality), ISTQB Advanced Test Manager

#### 117. Replay 測試標準
`core/replay-test.md` · 標準未載明

#### 118. 資源／成本邊界宣告標準
`core/resource-cost-boundary.md` · 標準未載明

#### 119. 回顧標準
`core/retrospective-standards.md` · Scrum Guide (Sprint Retrospective), CMMI Level 3, ISO/IEC 12207 §6.3.6

#### 120. 重試策略標準
`core/retry-standards.md` · 標準未載明

#### 121. Rollback Standards（回滾標準）
`core/rollback-standards.md` · 標準未載明

#### 122. Runbook 標準
`core/runbook-standards.md` · PagerDuty Runbook Best Practices, Google SRE

#### 123. Runbook 撰寫標準
`core/runbook.md` · 標準未載明

#### 124. 進階 SAST 標準
`core/sast-advanced.md` · 標準未載明

#### 125. Schema 演進標準
`core/schema-evolution.md` · 標準未載明

#### 126. 機密管理與憑證衛生標準
`core/secret-management-standards.md` · 標準未載明

#### 127. Secure-Op：AI Agent 安全操作標準
`core/secure-op.md` · 標準未載明

#### 128. 安全決策標準
`core/security-decision.md` · 標準未載明

#### 129. 資安測試標準
`core/security-testing.md` · OWASP Testing Guide v4, NIST SP 800-115, ISO/IEC 27001

#### 130. Self-Review Protocol（自我審查協議）
`core/self-review-protocol.md` · ISO/IEC 25010 (Documentation maintainability), IEEE 1063-2001 (Software user documentation)

#### 131. 伺服器操作安全標準
`core/server-ops-security.md` · 標準未載明

#### 132. Skill-Standard 對齊檢查標準
`core/skill-standard-alignment-check.md` · 標準未載明

#### 133. SLO/SLI 定義標準
`core/slo-sli.md` · 標準未載明

#### 134. SLO 標準（Service Level Objectives）
`core/slo-standards.md` · Google SRE, ISO/IEC 20000

#### 135. Smoke Test 標準
`core/smoke-test.md` · 標準未載明

#### 136. 標準納入條件
`core/standard-admission-criteria.md` · 標準未載明

#### 137. 標準生命週期管理
`core/standard-lifecycle-management.md` · 標準未載明

#### 138. 結構化任務定義標準
`core/structured-task-definition.md` · Inspired by GSD (Get Shit Done) task structure

#### 139. 供應鏈證明（Attestation）標準
`core/supply-chain-attestation.md` · 標準未載明

#### 140. 供應鏈安全標準
`core/supply-chain-security-standards.md` · SLSA, SPDX, CycloneDX, OpenSSF Scorecard

#### 141. 系統化除錯工作流程
`core/systematic-debugging.md` · 標準未載明

#### 142. 技術債管理標準
`core/tech-debt-standards.md` · Martin Fowler's Technical Debt Quadrant, Ward Cunningham's Debt Metaphor

#### 143. 測試資料標準
`core/test-data-standards.md` · 標準未載明

#### 144. 測試治理標準
`core/test-governance.md` · 標準未載明

#### 145. Timeout 標準
`core/timeout-standards.md` · 標準未載明

#### 146. Token 預算區間標準
`core/token-budget.md` · 標準未載明

#### 147. 翻譯生命週期標準
`core/translation-lifecycle-standards.md` · 標準未載明

#### 148. 回合收尾完整性
`core/turn-completion-integrity.md` · none claimed — derived from observed failures, see Evidence

#### 149. 使用者旅程測試標準
`core/user-journey-testing.md` · 標準未載明

#### 150. User Story Mapping 標準
`core/user-story-mapping.md` · 標準未載明

#### 151. 驗證證據標準
`core/verification-evidence.md` · 標準未載明

#### 152. 驗證 Oracle 標準
`core/verification-oracle.md` · 標準未載明

#### 153. 工作流程強制執行標準
`core/workflow-enforcement.md` · 標準未載明

#### 154. 工作流程狀態協議
`core/workflow-state-protocol.md` · Inspired by LangGraph checkpointing, OpenHands event sourcing, GSD state frontmatter

<!-- GENERATED:OTHER-STANDARDS:END -->

## 標準組織索引 / Standards Organizations Index

| 組織 | 標準 | 引用數 |
|------|------|--------|
| **IEEE** | SWEBOK v4.0、IEEE 830、IEEE 29148 | 6 |
| **ISO** | ISO/IEC 25010、ISO/IEC 12207、ISO/IEC/IEEE 29119 | 5 |
| **W3C** | WCAG 2.1/2.2、WAI-ARIA、W3C Trace Context | 4 |
| **IETF** | RFC 5424、RFC 7807、RFC 9457 | 3 |
| **OWASP** | Top 10、ASVS v4.0、Logging Cheat Sheet | 3 |
| **NIST** | SP 800-53 | 1 |
| **ETSI** | EN 301 549 | 1 |
| **ISTQB** | CTFL v4.0、AI Testing Syllabus | 2 |

---

## 經典書籍參考 / Classic Books Reference

| 書籍 | 作者 | 年份 | 關聯標準 |
|------|------|------|----------|
| Test-Driven Development: By Example | Kent Beck | 2002 | TDD |
| Working Effectively with Legacy Code | Michael Feathers | 2004 | 重構、反向工程 |
| Growing Object-Oriented Software, Guided by Tests | Freeman & Pryce | 2009 | BDD、正向推演 |
| Specification by Example | Gojko Adzic | 2011 | ATDD、正向推演 |
| Refactoring（第二版） | Martin Fowler | 2018 | 重構 |
| Site Reliability Engineering | Google | 2016 | 日誌、效能 |
| Clean Code | Robert C. Martin | 2008 | 程式碼審查、重構 |
| The Pragmatic Programmer（20週年紀念版） | Thomas & Hunt | 2019 | 簽入標準、程式碼品質 |
| Domain-Driven Design | Eric Evans | 2003 | 專案結構、架構 |
| Continuous Delivery | Humble & Farley | 2010 | 簽入標準、Git 工作流程 |
| Release It!（第二版） | Michael Nygard | 2018 | 效能、日誌 |
| The DevOps Handbook | Kim, Humble, Debois, Willis | 2016 | Git 工作流程、測試 |
| Accelerate | Forsgren, Humble, Kim | 2018 | 效能、測試 |
| Building Microservices（第二版） | Sam Newman | 2021 | 專案結構、文件 |
| Object-Oriented Software Construction | Bertrand Meyer | 1988 | 契約設計、正向推演 |

---

## 通用做法分類 / Common Practices Categories

### 測試方法論 / Testing Methodologies
- 紅-綠-重構（TDD）
- Given-When-Then（BDD）
- 三方會談（ATDD）
- 測試金字塔（70/20/7/3）
- FIRST 原則
- 變異測試

### 版本控制 / Version Control
- Conventional Commits
- Semantic Versioning
- Keep a Changelog
- GitFlow / GitHub Flow / 主幹開發

### 程式碼品質 / Code Quality
- 童子軍規則
- 預備重構
- 絞殺者模式
- 防腐層

### API 設計 / API Design
- RFC 7807 Problem Details
- OpenAPI 3.1
- 契約設計

### 可觀測性 / Observability
- 12 Factor App Logs
- OpenTelemetry
- RED/USE/黃金信號

---

## UDS 原創貢獻 / UDS Original Contributions

以下標準為 UDS 對業界的原創貢獻：

| 標準 | 創新點 |
|------|--------|
| 反幻覺指南 | 首個系統化的 AI 協作準確性框架 |
| 規格驅動開發 | AI 時代的規格方法論 |
| AI 指令檔案規範 | 系統化的 AI 工具配置模式 |
| AI 友善架構 | 為 AI 協作優化的架構模式 |
| AI 協議標準 | 正式的 AI 任務委派協議 |
| 虛擬組織標準 | AI 代理編排框架 |

---

## 版本歷史 / Version History

| 版本 | 日期 | 變更 |
|------|------|------|
| 1.1.0 | 2026-12-23 | 列出全部核心標準：沒有詳細條目的，照各標準自己的標頭自動產生 |
| 1.0.1 | 2025-02-02 | 修正：更正為 29 項標準，補充 9 本書籍參考 |
| 1.0.0 | 2025-02-02 | 初始發布 |
