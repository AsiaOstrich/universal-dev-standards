# UDS Core Standards vs Industry Standards Reference
# UDS 核心規範與業界標準對照表

> **Purpose**: This document maps UDS core standards to industry standards, common practices, and authoritative references.
>
> **用途**：本文件對照 UDS 核心規範與業界標準、通用做法及權威參考文獻。
>
> **Update dates**: A standard file no longer carries a hand-typed "last updated" line. The date a standard last changed is whatever git says: `git log -1 -- <file>`.
>
> **更新日期**：標準檔案不再手寫「最後更新」。每份標準的更新日期以 git 紀錄為準：`git log -1 -- <檔案>`。

---

## Overview / 總覽

| Statistic | Count |
|-----------|-------|
| Core Standards / 核心標準 | 154 |
| Industry Standards Referenced / 引用業界標準 | 27 |
| Common Practices / 通用做法 | 75+ |
| Reference Books / 參考書籍 | 15 |
| Standards Organizations / 標準組織 | IEEE, ISO, W3C, IETF, OWASP, ETSI, NIST, ISTQB |

---

## Complete Reference Table / 完整對照表

### Level 1 - Essential / 基本

#### 1. Anti-Hallucination Guidelines / 反幻覺指南
**File**: `core/anti-hallucination.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (UDS original AI collaboration standard) |
| **Common Practices** | Evidence-Based Analysis, Source Attribution, Certainty Classification |
| **References** | None |

---

#### 2. Commit Message Guide / 提交訊息指南
**File**: `core/commit-message-guide.md`

| Type | Items |
|------|-------|
| **Industry Standards** | Conventional Commits 1.0.0 |
| **Common Practices** | Angular Commit Guidelines, Semantic Commit Messages |
| **References** | [conventionalcommits.org](https://www.conventionalcommits.org/), [Angular CONTRIBUTING.md](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit), [semver.org](https://semver.org/) |

---

#### 3. Code Check-in Standards / 程式碼簽入標準
**File**: `core/checkin-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | SWEBOK v4.0 Chapter 6 (Software Configuration Management) |
| **Common Practices** | Pre-commit Hooks, Atomic Commits, Quality Gates |
| **References** | [IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4), [Git Best Practices](https://sethrobertson.github.io/GitBestPractices/), [The Art of the Commit](https://alistapart.com/article/the-art-of-the-commit/) |

---

#### 4. Spec-Driven Development / 規格驅動開發
**File**: `core/spec-driven-development.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (Emerging 2025+ AI-era methodology) |
| **Common Practices** | Spec First Code Second, Forward Derivation, Three Maturity Levels |
| **References** | [Thoughtworks SDD](https://www.thoughtworks.com/), [Specmatic](https://specmatic.io/) |

---

#### 5. Security Standards / 安全標準
**File**: `core/security-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | OWASP Top 10 (2021), OWASP ASVS v4.0, NIST SP 800-53 Rev.5 |
| **Common Practices** | Defense in Depth, Principle of Least Privilege, Input Validation |
| **References** | [OWASP Top 10](https://owasp.org/Top10/), [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [NIST SP 800-53](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) |

---

### Level 2 - Recommended / 推薦

#### 6. Code Review Checklist / 程式碼審查清單
**File**: `core/code-review-checklist.md`

| Type | Items |
|------|-------|
| **Industry Standards** | SWEBOK v4.0 Chapter 10 (Software Quality) |
| **Common Practices** | Google Engineering Practices, Microsoft Code Review Guidelines |
| **References** | [Google Code Review](https://google.github.io/eng-practices/review/), [Microsoft PR Guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/pull-requests), O'Reilly "Making Software" |

---

#### 7. Git Workflow Guide / Git 工作流程指南
**File**: `core/git-workflow.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (Industry common practice) |
| **Common Practices** | GitFlow, GitHub Flow, Trunk-Based Development, Branch Protection |
| **References** | [Atlassian Git Tutorials](https://www.atlassian.com/git/tutorials), [GitHub Flow](https://docs.github.com/en/get-started/quickstart/github-flow) |

---

#### 8. Semantic Versioning / 語意化版本
**File**: `core/versioning.md`

| Type | Items |
|------|-------|
| **Industry Standards** | Semantic Versioning 2.0.0 |
| **Common Practices** | MAJOR.MINOR.PATCH, Pre-release Tags (alpha/beta/rc), CalVer |
| **References** | [semver.org](https://semver.org/), [calver.org](https://calver.org/), [keepachangelog.com](https://keepachangelog.com/) |

---

#### 9. Changelog Standards / 變更日誌標準
**File**: `core/changelog-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | Keep a Changelog 1.1.0 |
| **Common Practices** | Added/Changed/Deprecated/Removed/Fixed/Security categorization |
| **References** | [keepachangelog.com](https://keepachangelog.com/), [conventional-changelog](https://github.com/conventional-changelog/conventional-changelog), [semantic-release](https://github.com/semantic-release/semantic-release) |

---

#### 10. Testing Standards / 測試標準
**File**: `core/testing-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISTQB CTFL v4.0, ISO/IEC/IEEE 29119, SWEBOK v4.0 |
| **Common Practices** | Testing Pyramid (70/20/7/3), FIRST Principles, AAA Pattern |
| **References** | [ISTQB Syllabus](https://istqb.org/), [ISO 29119](https://www.iso.org/standard/81291.html), [IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4) |

---

#### 11. AI Instruction Standards / AI 指令檔案規範
**File**: `core/ai-instruction-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (Emerging AI tool practice) |
| **Common Practices** | Universal vs Project-Specific Separation, Token-Aware Design |
| **References** | Claude Code CLAUDE.md, Cursor .cursorrules, GitHub Copilot Instructions |

---

#### 12. AI-Friendly Architecture / AI 友善架構
**File**: `core/ai-friendly-architecture.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (Emerging AI collaboration practice) |
| **Common Practices** | Explicit over Implicit, Layered Context, Semantic Boundaries |
| **References** | .ai-context.yaml configuration format |

---

#### 13. Error Code Standards / 錯誤碼標準
**File**: `core/error-code-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | RFC 7807, RFC 9457 (Problem Details for HTTP APIs) |
| **Common Practices** | HTTP Status Codes, Microsoft REST API Guidelines |
| **References** | [RFC 7807](https://datatracker.ietf.org/doc/html/rfc7807), [RFC 9457](https://datatracker.ietf.org/doc/html/rfc9457), [MDN HTTP Status](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status), [Microsoft API Guidelines](https://github.com/microsoft/api-guidelines) |

---

#### 14. Logging Standards / 日誌標準
**File**: `core/logging-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | RFC 5424 (Syslog Protocol), OpenTelemetry Logging, W3C Trace Context |
| **Common Practices** | 12 Factor App Logs, Google SRE Alerting, Structured Logging |
| **References** | [RFC 5424](https://datatracker.ietf.org/doc/html/rfc5424), [OpenTelemetry](https://opentelemetry.io/), [W3C Trace Context](https://www.w3.org/TR/trace-context/), [12factor.net/logs](https://12factor.net/logs), [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |

---

#### 15. Test Completeness Dimensions / 測試完整性維度
**File**: `core/test-completeness-dimensions.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISTQB AI Testing Syllabus |
| **Common Practices** | 8 Dimensions Model, Mutation Testing |
| **References** | [ISTQB CT-AI](https://istqb.org/certifications/certified-tester-ai-testing-ct-ai/), [Google Mutation Testing Blog](https://testing.googleblog.com/2021/04/mutation-testing.html), Tools: PIT, Stryker, mutmut |

---

#### 16. Test-Driven Development / 測試驅動開發
**File**: `core/test-driven-development.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (1999 Kent Beck practice) |
| **Common Practices** | Red-Green-Refactor, FIRST Principles, Baby Steps |
| **References** | Kent Beck "Test-Driven Development: By Example" (2002) |

---

#### 17. Behavior-Driven Development / 行為驅動開發
**File**: `core/behavior-driven-development.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (2006 Dan North practice) |
| **Common Practices** | Given-When-Then (Gherkin), Three Amigos, Double-Loop TDD (GOOS) |
| **References** | Dan North "Introducing BDD" (2006), Freeman & Pryce "Growing Object-Oriented Software, Guided by Tests" (2009), Tools: Cucumber, Behave, SpecFlow |

---

#### 18. Acceptance Test-Driven Development / 驗收測試驅動開發
**File**: `core/acceptance-test-driven-development.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (2003-2006 practice) |
| **Common Practices** | Three Amigos (PO+Dev+QA), Specification Workshop, Living Documentation |
| **References** | Gojko Adzic "Specification by Example" (2011), Tools: FitNesse, Cucumber, Robot Framework |

---

#### 19. Reverse Engineering Standards / 反向工程標準
**File**: `core/reverse-engineering-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | IEEE 830-1998, SWEBOK v4.0 Chapter 9 (Software Maintenance) |
| **Common Practices** | Certainty Framework ([Confirmed]/[Inferred]/[Assumption]/[Unknown]) |
| **References** | Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 20. Forward Derivation Standards / 正向推演標準
**File**: `core/forward-derivation-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | JSON Schema 2020-12 |
| **Common Practices** | Spec → BDD/TDD/ATDD/Contract Derivation, Design by Contract |
| **References** | Freeman & Pryce "GOOS" (2009), Adzic "Specification by Example" (2011), Bertrand Meyer "Design by Contract" (1986), [Specmatic](https://specmatic.io/) |

---

#### 21. AI Agreement Standards / AI 協議標準
**File**: `core/ai-agreement-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISO 12207 §6.1 Agreement Processes |
| **Common Practices** | Context Contract, RFP Structure, Supply Acceptance |
| **References** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html) |

---

#### 22. Refactoring Standards / 重構標準
**File**: `core/refactoring-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISO/IEC 25010 Maintainability |
| **Common Practices** | Preparatory Refactoring, Boy Scout Rule, Strangler Fig Pattern, Anti-Corruption Layer, Branch by Abstraction, Parallel Change |
| **References** | Martin Fowler "Refactoring" (2018), Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 23. Requirement Engineering / 需求工程標準
**File**: `core/requirement-engineering.md`

| Type | Items |
|------|-------|
| **Industry Standards** | IEEE 830-1998, IEEE 29148-2018, SWEBOK v4.0, ISO/IEC 25010 |
| **Common Practices** | MoSCoW Priority, P0-P3 Model, Kano Model, INVEST Criteria |
| **References** | [IEEE 830](https://standards.ieee.org/standard/830-1998.html), [IEEE 29148](https://standards.ieee.org/standard/29148-2018.html), [SWEBOK v4.0](https://www.computer.org/education/bodies-of-knowledge/software-engineering) |

---

#### 24. Performance Standards / 效能標準
**File**: `core/performance-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISO/IEC 25010 Performance Efficiency |
| **Common Practices** | RED Method, USE Method, Golden Signals, Core Web Vitals |
| **References** | [ISO/IEC 25010](https://www.iso.org/standard/35733.html), [Google SRE Book](https://sre.google/books/), [Core Web Vitals](https://web.dev/vitals/) |

---

#### 25. Accessibility Standards / 無障礙標準
**File**: `core/accessibility-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | WCAG 2.1/2.2, WAI-ARIA 1.2, ISO/IEC 25010, Section 508, EN 301 549 |
| **Common Practices** | POUR Principles (Perceivable, Operable, Understandable, Robust) |
| **References** | [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/), [WebAIM](https://webaim.org/), [A11Y Project](https://www.a11yproject.com/) |

---

### Level 3 - Enterprise / 企業

#### 26. Documentation Structure / 文件結構
**File**: `core/documentation-structure.md`

| Type | Items |
|------|-------|
| **Industry Standards** | None (Industry convention) |
| **Common Practices** | Diátaxis Framework, ADR (Architecture Decision Records), C4 Model |
| **References** | [Diátaxis](https://diataxis.fr/), [ADR GitHub](https://adr.github.io/), [C4 Model](https://c4model.com/), Tools: Mermaid, PlantUML, Draw.io |

---

#### 27. Documentation Writing Standards / 文件撰寫標準
**File**: `core/documentation-writing-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | OpenAPI 3.1, AsyncAPI 2.6, JSON Schema 2020-12 |
| **Common Practices** | Token-Aware Design, API-First Documentation |
| **References** | [OpenAPI](https://www.openapis.org/), [AsyncAPI](https://www.asyncapi.com/), Tools: Swagger, Docusaurus, Sphinx, JSDoc |

---

#### 28. Project Structure / 專案結構
**File**: `core/project-structure.md`

| Type | Items |
|------|-------|
| **Industry Standards** | Maven Standard Directory Layout |
| **Common Practices** | src-layout (Python), cmd/pkg/internal (Go), Monorepo patterns |
| **References** | [Standard Go Layout](https://github.com/golang-standards/project-layout), [Monorepo.tools](https://monorepo.tools/), Tools: Turborepo, Nx, Lerna, Rush |

---

#### 29. Virtual Organization Standards / 虛擬組織標準
**File**: `core/virtual-organization-standards.md`

| Type | Items |
|------|-------|
| **Industry Standards** | ISO 12207 §6.2 Organizational Project-Enabling Processes |
| **Common Practices** | Skill Management, MCP Tool Integration, QMS Automation |
| **References** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html), [Model Context Protocol](https://modelcontextprotocol.io/) |

---

<!-- GENERATED:OTHER-STANDARDS:START (node scripts/generate-standards-reference.mjs) -->
### Other standards (generated) / 其他標準（自動產生）

Title and industry standards as each standard states them. The other counts in the overview cover the detailed entries above.

#### 30. Acceptance Criteria Traceability Standards
`core/acceptance-criteria-traceability.md` · Not stated in the standard

#### 31. Architecture Decision Records (ADR)
`core/adr-standards.md` · ISO/IEC/IEEE 42010 (Architecture Description), TOGAF ADR

#### 32. 對抗性測試標準
`core/adversarial-test.md` · Not stated in the standard

#### 33. Agent Behavior Discipline
`core/agent-behavior-discipline.md` · Informed by Karpathy 2026-01 observations + andrej-karpathy-skills (MIT)

#### 34. Agent Communication Protocol
`core/agent-communication-protocol.md` · Not stated in the standard

#### 35. Agent Dispatch & Parallel Coordination
`core/agent-dispatch.md` · Not stated in the standard

#### 36. AI Command Behavior Standards
`core/ai-command-behavior.md` · None (Emerging AI tool practice)

#### 37. AI Response Navigation Standards
`core/ai-response-navigation.md` · None (Emerging AI tool practice)

#### 38. Alerting Standards
`core/alerting-standards.md` · Google SRE, PagerDuty Best Practices

#### 39. Anti-Sycophancy Prompting Standards
`core/anti-sycophancy-prompting.md` · None (UDS original, informed by RLHF sycophancy research)

#### 40. API Design Standards
`core/api-design-standards.md` · OpenAPI 3.x, JSON:API 1.1, Google API Design Guide, RFC 7231 (HTTP Semantics)

#### 41. Audit Trail Standards
`core/audit-trail.md` · Not stated in the standard

#### 42. Behavior Snapshot Standard
`core/behavior-snapshot.md` · Not stated in the standard

#### 43. Branch Completion Workflow
`core/branch-completion.md` · Not stated in the standard

#### 44. Browser Compatibility Standards
`core/browser-compatibility-standards.md` · Browserslist, W3C WebDriver, WebDriver BiDi

#### 45. Capability Declaration Standard
`core/capability-declaration.md` · Not stated in the standard

#### 46. CD Deployment Strategies（CD 部署策略）
`core/cd-deployment-strategies.md` · Not stated in the standard

#### 47. Change Batching Standards
`core/change-batching-standards.md` · Not stated in the standard

#### 48. Chaos Engineering Standards
`core/chaos-engineering-standards.md` · Not stated in the standard

#### 49. Chaos Injection Tests
`core/chaos-injection-tests.md` · Not stated in the standard

#### 50. Circuit Breaker Standard
`core/circuit-breaker.md` · Not stated in the standard

#### 51. Class-Level Fix Standard
`core/class-level-fix.md` · Not stated in the standard

#### 52. Container Image Build and Security Standards
`core/container-image-standards.md` · Not stated in the standard

#### 53. 容器安全標準
`core/container-security.md` · Not stated in the standard

#### 54. Containerization Standards
`core/containerization-standards.md` · OCI Image Spec, Docker Best Practices, CIS Docker Benchmark

#### 55. Context-Aware Standard Loading
`core/context-aware-loading.md` · Not stated in the standard

#### 56. Contract Testing Standards
`core/contract-testing-standards.md` · Consumer-Driven Contract Testing (CDCT), Pact Specification v3

#### 57. Cost Budget Test Standards
`core/cost-budget-test.md` · Not stated in the standard

#### 58. Cross-Flow Regression
`core/cross-flow-regression.md` · ISTQB Advanced Test Analyst (Regression Test Strategy)

#### 59. Data Contract Standards
`core/data-contract.md` · Not stated in the standard

#### 60. Data Migration Testing
`core/data-migration-testing.md` · Not stated in the standard

#### 61. Data Pipeline Standards
`core/data-pipeline.md` · Not stated in the standard

#### 62. Database Standards
`core/database-standards.md` · ISO/IEC 9075 (SQL), ACID Properties, BASE Theorem

#### 63. Deferred Item Exit Standard
`core/deferred-item-exit.md` · Not stated in the standard

#### 64. Deployment Standards
`core/deployment-standards.md` · Twelve-Factor App, Google SRE — Release Engineering, DORA State of DevOps

#### 65. Deprecation & Sunset Standards
`core/deprecation-standards.md` · RFC 8594 (Sunset Header), RFC 8288 (Web Linking)

#### 66. Design Document Standards
`core/design-document-standards.md` · C4 Model, ADR (Architecture Decision Records), IEEE 1016

#### 67. Developer Persistent Memory Standards
`core/developer-memory.md` · None (UDS original)

#### 68. Disaster Recovery Drill Standards
`core/disaster-recovery-drill.md` · Not stated in the standard

#### 69. Documentation Lifecycle Standard
`core/documentation-lifecycle.md` · ISO/IEC 26514 (Systems and software engineering — Design and development of information for users), ISO/IEC 26515 (Agile documentation), Docs as Code

#### 70. Dual-Phase LLM Output Standard
`core/dual-phase-output.md` · Not stated in the standard

#### 71. Environment Management Standards
`core/environment-standards.md` · The Twelve-Factor App, NIST SP 800-123, CIS Benchmarks

#### 72. Estimation Standards
`core/estimation-standards.md` · Agile Estimation, PERT, Wideband Delphi

#### 73. Execution History Repository Standards
`core/execution-history.md` · Not stated in the standard

#### 74. Failure Source Taxonomy Standard
`core/failure-source-taxonomy.md` · Not stated in the standard

#### 75. Feature Discovery Standards
`core/feature-discovery-standards.md` · Not stated in the standard

#### 76. Feature Flag Management Standards
`core/feature-flag-standards.md` · Martin Fowler Feature Toggles, LaunchDarkly Best Practices

#### 77. Feature Manifest Standard
`core/feature-manifest-standard.md` · Not stated in the standard

#### 78. Flaky Test Management Standards
`core/flaky-test-management.md` · Not stated in the standard

#### 79. Flow Audit Standard
`core/flow-audit.md` · none claimed as a whole. Six of the seven questions borrow from outside sources (workflow-net soundness, BPMN 2.0.2 boundary events, Little's Law, the Kanban Guide). The seven-question set and question 4 are this standard's own. See [Sources](#sources)

#### 80. Flow-Based Testing
`core/flow-based-testing.md` · ISO/IEC/IEEE 29119-4 (Test Techniques), ISTQB Foundation Syllabus

#### 81. Frontend Design Standards
`core/frontend-design-standards.md` · Not stated in the standard

#### 82. Full Coverage Testing Standards
`core/full-coverage-testing.md` · Not stated in the standard

#### 83. Git Worktree Isolation
`core/git-worktree.md` · Not stated in the standard

#### 84. Governance Layer Standard
`core/governance-layer.md` · None (UDS original)

#### 85. Health Check Standards
`core/health-check-standards.md` · Not stated in the standard

#### 86. Infrastructure as Code Design Principles
`core/iac-design-principles.md` · Not stated in the standard

#### 87. Immutability-First Architecture Standard
`core/immutability-first.md` · Not stated in the standard

#### 88. Incident Response Standards
`core/incident-response.md` · Not stated in the standard

#### 89. Knowledge Graph Memory Standards
`core/knowledge-graph-memory.md` · Not stated in the standard

#### 90. Knowledge Transfer Standards
`core/knowledge-transfer-standards.md` · Not stated in the standard

#### 91. License Compliance Standards
`core/license-compliance.md` · Not stated in the standard

#### 92. LLM 輸出驗證標準
`core/llm-output-validation.md` · Not stated in the standard

#### 93. Mock Boundary Standards
`core/mock-boundary.md` · ISTQB Foundation (Test Doubles), xUnit Patterns (Gerard Meszaros)

#### 94. Model Provenance Policy Standards
`core/model-provenance.md` · Not stated in the standard

#### 95. AI Model Selection Strategy
`core/model-selection.md` · Not stated in the standard

#### 96. Multi-Environment E2E Testing Standards
`core/multi-environment-e2e-testing.md` · Not stated in the standard

#### 97. Mutation Testing Standards
`core/mutation-testing.md` · ISTQB Foundation Syllabus (test effectiveness metrics)

#### 98. No-CI/CD Deployment Strategy
`core/no-cicd-deployment.md` · Not stated in the standard

#### 99. Observability Standards
`core/observability-standards.md` · OpenTelemetry, W3C Trace Context, Google SRE (Golden Signals)

#### 100. Open Work Tracking Standard
`core/open-work-tracking.md` · Not stated in the standard

#### 101. Packaging Standards
`core/packaging-standards.md` · Not stated in the standard

#### 102. PII Classification and Handling Standards
`core/pii-classification.md` · Not stated in the standard

#### 103. Pipeline Integration Standards
`core/pipeline-integration-standards.md` · Not stated in the standard

#### 104. Pipeline Security Gates（CI Pipeline 安全檢查點）
`core/pipeline-security-gates.md` · Not stated in the standard

#### 105. Policy as Code 測試標準
`core/policy-as-code-testing.md` · Not stated in the standard

#### 106. Postmortem Standards (Blameless Post-Incident Review)
`core/postmortem-standards.md` · Google SRE, Etsy Debriefing, CMMI Level 3

#### 107. Product Requirements Document Standards
`core/prd-standards.md` · Not stated in the standard

#### 108. Privacy Standards
`core/privacy-standards.md` · GDPR, CCPA, Privacy by Design (Ann Cavoukian)

#### 109. Product Metrics Framework Standards
`core/product-metrics-standards.md` · Not stated in the standard

#### 110. Project Context Memory Standards
`core/project-context-memory.md` · Not stated in the standard

#### 111. Prompt Regression Standards
`core/prompt-regression.md` · Not stated in the standard

#### 112. Property-Based Testing Standards
`core/property-based-testing.md` · Not stated in the standard

#### 113. Git Push Safety Gates
`core/push-standards.md` · Not stated in the standard

#### 114. Recovery Recipe Registry Standard
`core/recovery-recipe-registry.md` · Not stated in the standard

#### 115. Release Quality Manifest
`core/release-quality-manifest.md` · Not stated in the standard

#### 116. Release Readiness Gate
`core/release-readiness-gate.md` · ISO/IEC 25010 (Product Quality), ISTQB Advanced Test Manager

#### 117. Replay Test Standards
`core/replay-test.md` · Not stated in the standard

#### 118. Resource / Cost Boundary Declaration Standards
`core/resource-cost-boundary.md` · Not stated in the standard

#### 119. Retrospective Standards
`core/retrospective-standards.md` · Scrum Guide (Sprint Retrospective), CMMI Level 3, ISO/IEC 12207 §6.3.6

#### 120. Retry Standards
`core/retry-standards.md` · Not stated in the standard

#### 121. Rollback Standards（回滾標準）
`core/rollback-standards.md` · Not stated in the standard

#### 122. Runbook Standards
`core/runbook-standards.md` · PagerDuty Runbook Best Practices, Google SRE

#### 123. Runbook Writing Standards
`core/runbook.md` · Not stated in the standard

#### 124. Advanced SAST Standards
`core/sast-advanced.md` · Not stated in the standard

#### 125. Schema Evolution Standards
`core/schema-evolution.md` · Not stated in the standard

#### 126. Secret Management and Credential Hygiene Standards
`core/secret-management-standards.md` · Not stated in the standard

#### 127. Secure-Op：AI Agent 安全操作標準
`core/secure-op.md` · Not stated in the standard

#### 128. Security Decision Standard
`core/security-decision.md` · Not stated in the standard

#### 129. Security Testing Standards
`core/security-testing.md` · OWASP Testing Guide v4, NIST SP 800-115, ISO/IEC 27001

#### 130. Self-Review Protocol
`core/self-review-protocol.md` · ISO/IEC 25010 (Documentation maintainability), IEEE 1063-2001 (Software user documentation)

#### 131. 伺服器操作安全標準
`core/server-ops-security.md` · Not stated in the standard

#### 132. Skill-Standard Alignment Check
`core/skill-standard-alignment-check.md` · Not stated in the standard

#### 133. SLO/SLI Definition Standards
`core/slo-sli.md` · Not stated in the standard

#### 134. SLO Standards (Service Level Objectives)
`core/slo-standards.md` · Google SRE, ISO/IEC 20000

#### 135. Smoke Test Standards
`core/smoke-test.md` · Not stated in the standard

#### 136. Standard Admission Criteria
`core/standard-admission-criteria.md` · Not stated in the standard

#### 137. Standard Lifecycle Management
`core/standard-lifecycle-management.md` · Not stated in the standard

#### 138. Structured Task Definition Standards
`core/structured-task-definition.md` · Inspired by GSD (Get Shit Done) task structure

#### 139. Supply Chain Attestation Standards
`core/supply-chain-attestation.md` · Not stated in the standard

#### 140. Supply Chain Security Standards
`core/supply-chain-security-standards.md` · SLSA, SPDX, CycloneDX, OpenSSF Scorecard

#### 141. Systematic Debugging Workflow
`core/systematic-debugging.md` · Not stated in the standard

#### 142. Tech Debt Management Standards
`core/tech-debt-standards.md` · Martin Fowler's Technical Debt Quadrant, Ward Cunningham's Debt Metaphor

#### 143. Test Data Standards
`core/test-data-standards.md` · Not stated in the standard

#### 144. Test Governance Standards
`core/test-governance.md` · Not stated in the standard

#### 145. Timeout Standards
`core/timeout-standards.md` · Not stated in the standard

#### 146. Token Budget Zone Standard
`core/token-budget.md` · Not stated in the standard

#### 147. Translation Lifecycle Standards
`core/translation-lifecycle-standards.md` · Not stated in the standard

#### 148. Turn Completion Integrity
`core/turn-completion-integrity.md` · none claimed — derived from observed failures, see Evidence

#### 149. User Journey Testing Standard
`core/user-journey-testing.md` · Not stated in the standard

#### 150. User Story Mapping Standards
`core/user-story-mapping.md` · Not stated in the standard

#### 151. Verification Evidence Standard
`core/verification-evidence.md` · Not stated in the standard

#### 152. Verification Oracle Standards
`core/verification-oracle.md` · Not stated in the standard

#### 153. Workflow Enforcement Standards
`core/workflow-enforcement.md` · Not stated in the standard

#### 154. Workflow State Protocol
`core/workflow-state-protocol.md` · Inspired by LangGraph checkpointing, OpenHands event sourcing, GSD state frontmatter

<!-- GENERATED:OTHER-STANDARDS:END -->

## Standards Organizations Index / 標準組織索引

| Organization | Standards | Reference Count |
|--------------|-----------|-----------------|
| **IEEE** | SWEBOK v4.0, IEEE 830, IEEE 29148 | 6 |
| **ISO** | ISO/IEC 25010, ISO/IEC 12207, ISO/IEC/IEEE 29119 | 5 |
| **W3C** | WCAG 2.1/2.2, WAI-ARIA, W3C Trace Context | 4 |
| **IETF** | RFC 5424, RFC 7807, RFC 9457 | 3 |
| **OWASP** | Top 10, ASVS v4.0, Logging Cheat Sheet | 3 |
| **NIST** | SP 800-53 | 1 |
| **ETSI** | EN 301 549 | 1 |
| **ISTQB** | CTFL v4.0, AI Testing Syllabus | 2 |

---

## Classic Books Reference / 經典書籍參考

| Book | Author | Year | Related Standards |
|------|--------|------|-------------------|
| Test-Driven Development: By Example | Kent Beck | 2002 | TDD |
| Working Effectively with Legacy Code | Michael Feathers | 2004 | Refactoring, Reverse Engineering |
| Growing Object-Oriented Software, Guided by Tests | Freeman & Pryce | 2009 | BDD, Forward Derivation |
| Specification by Example | Gojko Adzic | 2011 | ATDD, Forward Derivation |
| Refactoring (2nd Edition) | Martin Fowler | 2018 | Refactoring |
| Site Reliability Engineering | Google | 2016 | Logging, Performance |
| Clean Code | Robert C. Martin | 2008 | Code Review, Refactoring |
| The Pragmatic Programmer (20th Anniversary) | Thomas & Hunt | 2019 | Check-in Standards, Code Quality |
| Domain-Driven Design | Eric Evans | 2003 | Project Structure, Architecture |
| Continuous Delivery | Humble & Farley | 2010 | Check-in Standards, Git Workflow |
| Release It! (2nd Edition) | Michael Nygard | 2018 | Performance, Logging |
| The DevOps Handbook | Kim, Humble, Debois, Willis | 2016 | Git Workflow, Testing |
| Accelerate | Forsgren, Humble, Kim | 2018 | Performance, Testing |
| Building Microservices (2nd Edition) | Sam Newman | 2021 | Project Structure, Documentation |
| Object-Oriented Software Construction | Bertrand Meyer | 1988 | Design by Contract, Forward Derivation |

---

## Common Practices Categories / 通用做法分類

### Testing Methodologies / 測試方法論
- Red-Green-Refactor (TDD)
- Given-When-Then (BDD)
- Three Amigos (ATDD)
- Testing Pyramid (70/20/7/3)
- FIRST Principles
- Mutation Testing

### Version Control / 版本控制
- Conventional Commits
- Semantic Versioning
- Keep a Changelog
- GitFlow / GitHub Flow / Trunk-Based

### Code Quality / 程式碼品質
- Boy Scout Rule
- Preparatory Refactoring
- Strangler Fig Pattern
- Anti-Corruption Layer

### API Design / API 設計
- RFC 7807 Problem Details
- OpenAPI 3.1
- Design by Contract

### Observability / 可觀測性
- 12 Factor App Logs
- OpenTelemetry
- RED/USE/Golden Signals

---

## UDS Original Contributions / UDS 原創貢獻

The following standards are UDS original contributions to the industry:

| Standard | Innovation |
|----------|------------|
| Anti-Hallucination Guidelines | First systematic framework for AI collaboration accuracy |
| Spec-Driven Development | AI-era specification methodology |
| AI Instruction Standards | Systematic AI tool configuration patterns |
| AI-Friendly Architecture | Architecture patterns optimized for AI collaboration |
| AI Agreement Standards | Formal AI task delegation protocols |
| Virtual Organization Standards | AI agent orchestration frameworks |

---

## Version History / 版本歷史

| Version | Date | Changes |
|---------|------|---------|
| 1.1.0 | 2026-12-23 | List every core standard: the ones without a detailed entry are generated from their own header |
| 1.0.1 | 2025-02-02 | Fix: Correct count to 29 standards, add 9 more book references |
| 1.0.0 | 2025-02-02 | Initial release |
