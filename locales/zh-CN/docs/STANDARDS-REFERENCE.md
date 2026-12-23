---
source: ../../../docs/STANDARDS-REFERENCE.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-10-11
source_hash: 60a6919f1966
status: current
---

# UDS 核心规范与业界标准对照表
# UDS Core Standards vs Industry Standards Reference

> **用途**：本文档对照 UDS 核心规范与业界标准、通用做法及权威参考文献。
>
> **Purpose**: This document maps UDS core standards to industry standards, common practices, and authoritative references.
>
> **更新日期**：标准文件不再手写“最后更新”。每份标准的更新日期以 git 记录为准：`git log -1 -- <文件>`。
>
> **Update dates**: A standard file no longer carries a hand-typed "last updated" line. The date a standard last changed is whatever git says: `git log -1 -- <file>`.

---

## 总览 / Overview

| 统计项目 | 数量 |
|----------|------|
| 核心标准 / Core Standards | 154 |
| 引用业界标准 / Industry Standards | 27 |
| 通用做法 / Common Practices | 75+ |
| 参考书籍 / Reference Books | 15 |
| 标准组织 / Standards Orgs | IEEE, ISO, W3C, IETF, OWASP, ETSI, NIST, ISTQB |

---

## 完整对照表 / Complete Reference Table

### Level 1 - 基本 / Essential

#### 1. 反幻觉指南 / Anti-Hallucination Guidelines
**文件**: `core/anti-hallucination.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（UDS 原创 AI 协作标准） |
| **通用做法** | 基于证据分析、来源标注、确定性分类 |
| **参考文献** | 无 |

---

#### 2. 提交信息指南 / Commit Message Guide
**文件**: `core/commit-message-guide.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | Conventional Commits 1.0.0 |
| **通用做法** | Angular Commit Guidelines、语义化提交信息 |
| **参考文献** | [conventionalcommits.org](https://www.conventionalcommits.org/)、[Angular CONTRIBUTING.md](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit)、[semver.org](https://semver.org/) |

---

#### 3. 代码签入标准 / Code Check-in Standards
**文件**: `core/checkin-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | SWEBOK v4.0 第六章（软件配置管理） |
| **通用做法** | Pre-commit Hooks、原子提交、质量门 |
| **参考文献** | [IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4)、[Git Best Practices](https://sethrobertson.github.io/GitBestPractices/)、[The Art of the Commit](https://alistapart.com/article/the-art-of-the-commit/) |

---

#### 4. 规格驱动开发 / Spec-Driven Development
**文件**: `core/spec-driven-development.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（2025+ AI 时代新兴方法论） |
| **通用做法** | 规格优先代码其次、正向推演、三层成熟度模型 |
| **参考文献** | [Thoughtworks SDD](https://www.thoughtworks.com/)、[Specmatic](https://specmatic.io/) |

---

#### 5. 安全标准 / Security Standards
**文件**: `core/security-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | OWASP Top 10 (2021)、OWASP ASVS v4.0、NIST SP 800-53 Rev.5 |
| **通用做法** | 纵深防御、最小权限原则、输入验证 |
| **参考文献** | [OWASP Top 10](https://owasp.org/Top10/)、[OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)、[NIST SP 800-53](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) |

---

### Level 2 - 推荐 / Recommended

#### 6. 代码审查清单 / Code Review Checklist
**文件**: `core/code-review-checklist.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | SWEBOK v4.0 第十章（软件质量） |
| **通用做法** | Google 工程实践、Microsoft Code Review Guidelines |
| **参考文献** | [Google Code Review](https://google.github.io/eng-practices/review/)、[Microsoft PR Guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/pull-requests)、O'Reilly "Making Software" |

---

#### 7. Git 工作流程指南 / Git Workflow Guide
**文件**: `core/git-workflow.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（业界通用实践） |
| **通用做法** | GitFlow、GitHub Flow、主干开发、分支保护 |
| **参考文献** | [Atlassian Git Tutorials](https://www.atlassian.com/git/tutorials)、[GitHub Flow](https://docs.github.com/en/get-started/quickstart/github-flow) |

---

#### 8. 语义化版本 / Semantic Versioning
**文件**: `core/versioning.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | Semantic Versioning 2.0.0 |
| **通用做法** | MAJOR.MINOR.PATCH、预发布标签（alpha/beta/rc）、CalVer |
| **参考文献** | [semver.org](https://semver.org/)、[calver.org](https://calver.org/)、[keepachangelog.com](https://keepachangelog.com/) |

---

#### 9. 变更日志标准 / Changelog Standards
**文件**: `core/changelog-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | Keep a Changelog 1.1.0 |
| **通用做法** | Added/Changed/Deprecated/Removed/Fixed/Security 分类 |
| **参考文献** | [keepachangelog.com](https://keepachangelog.com/)、[conventional-changelog](https://github.com/conventional-changelog/conventional-changelog)、[semantic-release](https://github.com/semantic-release/semantic-release) |

---

#### 10. 测试标准 / Testing Standards
**文件**: `core/testing-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISTQB CTFL v4.0、ISO/IEC/IEEE 29119、SWEBOK v4.0 |
| **通用做法** | 测试金字塔（70/20/7/3）、FIRST 原则、AAA 模式 |
| **参考文献** | [ISTQB Syllabus](https://istqb.org/)、[ISO 29119](https://www.iso.org/standard/81291.html)、[IEEE SWEBOK](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4) |

---

#### 11. AI 指令文件规范 / AI Instruction Standards
**文件**: `core/ai-instruction-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（新兴 AI 工具实践） |
| **通用做法** | 通用与项目特定分离、Token 感知设计 |
| **参考文献** | Claude Code CLAUDE.md、Cursor .cursorrules、GitHub Copilot Instructions |

---

#### 12. AI 友好架构 / AI-Friendly Architecture
**文件**: `core/ai-friendly-architecture.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（新兴 AI 协作实践） |
| **通用做法** | 显式优于隐式、分层上下文、语义边界 |
| **参考文献** | .ai-context.yaml 配置格式 |

---

#### 13. 错误码标准 / Error Code Standards
**文件**: `core/error-code-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | RFC 7807、RFC 9457（HTTP API 问题详情） |
| **通用做法** | HTTP 状态码、Microsoft REST API Guidelines |
| **参考文献** | [RFC 7807](https://datatracker.ietf.org/doc/html/rfc7807)、[RFC 9457](https://datatracker.ietf.org/doc/html/rfc9457)、[MDN HTTP Status](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)、[Microsoft API Guidelines](https://github.com/microsoft/api-guidelines) |

---

#### 14. 日志标准 / Logging Standards
**文件**: `core/logging-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | RFC 5424（Syslog 协议）、OpenTelemetry Logging、W3C Trace Context |
| **通用做法** | 12 Factor App Logs、Google SRE Alerting、结构化日志 |
| **参考文献** | [RFC 5424](https://datatracker.ietf.org/doc/html/rfc5424)、[OpenTelemetry](https://opentelemetry.io/)、[W3C Trace Context](https://www.w3.org/TR/trace-context/)、[12factor.net/logs](https://12factor.net/logs)、[OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |

---

#### 15. 测试完整性维度 / Test Completeness Dimensions
**文件**: `core/test-completeness-dimensions.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISTQB AI Testing Syllabus |
| **通用做法** | 8 维度模型、变异测试 |
| **参考文献** | [ISTQB CT-AI](https://istqb.org/certifications/certified-tester-ai-testing-ct-ai/)、[Google Mutation Testing Blog](https://testing.googleblog.com/2021/04/mutation-testing.html)、工具：PIT、Stryker、mutmut |

---

#### 16. 测试驱动开发 / Test-Driven Development
**文件**: `core/test-driven-development.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（1999 Kent Beck 实践） |
| **通用做法** | 红-绿-重构、FIRST 原则、小步前进 |
| **参考文献** | Kent Beck "Test-Driven Development: By Example" (2002) |

---

#### 17. 行为驱动开发 / Behavior-Driven Development
**文件**: `core/behavior-driven-development.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（2006 Dan North 实践） |
| **通用做法** | Given-When-Then（Gherkin）、三方会谈、双循环 TDD（GOOS） |
| **参考文献** | Dan North "Introducing BDD" (2006)、Freeman & Pryce "Growing Object-Oriented Software, Guided by Tests" (2009)、工具：Cucumber、Behave、SpecFlow |

---

#### 18. 验收测试驱动开发 / Acceptance Test-Driven Development
**文件**: `core/acceptance-test-driven-development.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（2003-2006 实践） |
| **通用做法** | 三方会谈（PO+Dev+QA）、规格工作坊、活文档 |
| **参考文献** | Gojko Adzic "Specification by Example" (2011)、工具：FitNesse、Cucumber、Robot Framework |

---

#### 19. 反向工程标准 / Reverse Engineering Standards
**文件**: `core/reverse-engineering-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | IEEE 830-1998、SWEBOK v4.0 第九章（软件维护） |
| **通用做法** | 确定性框架（[已确认]/[推论]/[假设]/[未知]） |
| **参考文献** | Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 20. 正向推演标准 / Forward Derivation Standards
**文件**: `core/forward-derivation-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | JSON Schema 2020-12 |
| **通用做法** | 规格 → BDD/TDD/ATDD/契约推演、契约设计 |
| **参考文献** | Freeman & Pryce "GOOS" (2009)、Adzic "Specification by Example" (2011)、Bertrand Meyer "Design by Contract" (1986)、[Specmatic](https://specmatic.io/) |

---

#### 21. AI 协议标准 / AI Agreement Standards
**文件**: `core/ai-agreement-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISO 12207 §6.1 协议流程 |
| **通用做法** | 上下文契约、RFP 结构、供应验收 |
| **参考文献** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html) |

---

#### 22. 重构标准 / Refactoring Standards
**文件**: `core/refactoring-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISO/IEC 25010 可维护性 |
| **通用做法** | 预备重构、童子军规则、绞杀者模式、防腐层、抽象分支、并行修改 |
| **参考文献** | Martin Fowler "Refactoring" (2018)、Michael Feathers "Working Effectively with Legacy Code" (2004) |

---

#### 23. 需求工程标准 / Requirement Engineering
**文件**: `core/requirement-engineering.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | IEEE 830-1998、IEEE 29148-2018、SWEBOK v4.0、ISO/IEC 25010 |
| **通用做法** | MoSCoW 优先级、P0-P3 模型、Kano 模型、INVEST 准则 |
| **参考文献** | [IEEE 830](https://standards.ieee.org/standard/830-1998.html)、[IEEE 29148](https://standards.ieee.org/standard/29148-2018.html)、[SWEBOK v4.0](https://www.computer.org/education/bodies-of-knowledge/software-engineering) |

---

#### 24. 性能标准 / Performance Standards
**文件**: `core/performance-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISO/IEC 25010 性能效率 |
| **通用做法** | RED 方法、USE 方法、黄金信号、Core Web Vitals |
| **参考文献** | [ISO/IEC 25010](https://www.iso.org/standard/35733.html)、[Google SRE Book](https://sre.google/books/)、[Core Web Vitals](https://web.dev/vitals/) |

---

#### 25. 无障碍标准 / Accessibility Standards
**文件**: `core/accessibility-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | WCAG 2.1/2.2、WAI-ARIA 1.2、ISO/IEC 25010、Section 508、EN 301 549 |
| **通用做法** | POUR 原则（可感知、可操作、可理解、稳健） |
| **参考文献** | [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)、[WCAG 2.2](https://www.w3.org/TR/WCAG22/)、[WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/)、[WebAIM](https://webaim.org/)、[A11Y Project](https://www.a11yproject.com/) |

---

### Level 3 - 企业 / Enterprise

#### 26. 文档结构 / Documentation Structure
**文件**: `core/documentation-structure.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | 无（业界惯例） |
| **通用做法** | Diátaxis 框架、ADR（架构决策记录）、C4 模型 |
| **参考文献** | [Diátaxis](https://diataxis.fr/)、[ADR GitHub](https://adr.github.io/)、[C4 Model](https://c4model.com/)、工具：Mermaid、PlantUML、Draw.io |

---

#### 27. 文档撰写标准 / Documentation Writing Standards
**文件**: `core/documentation-writing-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | OpenAPI 3.1、AsyncAPI 2.6、JSON Schema 2020-12 |
| **通用做法** | Token 感知设计、API 优先文档 |
| **参考文献** | [OpenAPI](https://www.openapis.org/)、[AsyncAPI](https://www.asyncapi.com/)、工具：Swagger、Docusaurus、Sphinx、JSDoc |

---

#### 28. 项目结构 / Project Structure
**文件**: `core/project-structure.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | Maven Standard Directory Layout |
| **通用做法** | src-layout（Python）、cmd/pkg/internal（Go）、Monorepo 模式 |
| **参考文献** | [Standard Go Layout](https://github.com/golang-standards/project-layout)、[Monorepo.tools](https://monorepo.tools/)、工具：Turborepo、Nx、Lerna、Rush |

---

#### 29. 虚拟组织标准 / Virtual Organization Standards
**文件**: `core/virtual-organization-standards.md`

| 类型 | 项目 |
|------|------|
| **业界标准** | ISO 12207 §6.2 组织项目赋能流程 |
| **通用做法** | 技能管理、MCP 工具集成、QMS 自动化 |
| **参考文献** | [ISO/IEC 12207:2017](https://www.iso.org/standard/63712.html)、[Model Context Protocol](https://modelcontextprotocol.io/) |

---

<!-- GENERATED:OTHER-STANDARDS:START (node scripts/generate-standards-reference.mjs) -->
### 其他标准（自动产生）

标题与业界标准照各标准自己的写法。总览里的其他数字只算上面的详细条目。

#### 30. 验收标准可追溯性规范
`core/acceptance-criteria-traceability.md` · 标准未载明

#### 31. 架构决策记录（ADR）
`core/adr-standards.md` · ISO/IEC/IEEE 42010 (Architecture Description), TOGAF ADR

#### 32. 对抗性测试标准
`core/adversarial-test.md` · 标准未载明

#### 33. Agent 行为纪律
`core/agent-behavior-discipline.md` · Informed by Karpathy 2026-01 observations + andrej-karpathy-skills (MIT)

#### 34. Agent 通信协议
`core/agent-communication-protocol.md` · 标准未载明

#### 35. 代理派遣与并行协调
`core/agent-dispatch.md` · 标准未载明

#### 36. AI 命令行为标准
`core/ai-command-behavior.md` · None (Emerging AI tool practice)

#### 37. AI 响应导航标准
`core/ai-response-navigation.md` · None (Emerging AI tool practice)

#### 38. 告警标准
`core/alerting-standards.md` · Google SRE, PagerDuty Best Practices

#### 39. 防迎合提示词设计标准
`core/anti-sycophancy-prompting.md` · None (UDS original, informed by RLHF sycophancy research)

#### 40. API 设计标准
`core/api-design-standards.md` · OpenAPI 3.x, JSON:API 1.1, Google API Design Guide, RFC 7231 (HTTP Semantics)

#### 41. Audit Trail Standards
`core/audit-trail.md` · 标准未载明

#### 42. 行为快照标准
`core/behavior-snapshot.md` · 标准未载明

#### 43. 分支完成工作流程
`core/branch-completion.md` · 标准未载明

#### 44. 浏览器兼容性标准
`core/browser-compatibility-standards.md` · Browserslist, W3C WebDriver, WebDriver BiDi

#### 45. 能力声明标准
`core/capability-declaration.md` · 标准未载明

#### 46. CD Deployment Strategies（CD 部署策略）
`core/cd-deployment-strategies.md` · 标准未载明

#### 47. 变更批次标准
`core/change-batching-standards.md` · 标准未载明

#### 48. 混沌工程标准
`core/chaos-engineering-standards.md` · 标准未载明

#### 49. 混沌注入测试
`core/chaos-injection-tests.md` · 标准未载明

#### 50. 断路器标准
`core/circuit-breaker.md` · 标准未载明

#### 51. Class-Level Fix Standard
`core/class-level-fix.md` · 标准未载明

#### 52. Container Image Build and Security Standards
`core/container-image-standards.md` · 标准未载明

#### 53. 容器安全标准
`core/container-security.md` · 标准未载明

#### 54. 容器化标准
`core/containerization-standards.md` · OCI Image Spec, Docker Best Practices, CIS Docker Benchmark

#### 55. 情境感知标准加载
`core/context-aware-loading.md` · 标准未载明

#### 56. 契约测试标准（Contract Testing Standards）
`core/contract-testing-standards.md` · Consumer-Driven Contract Testing (CDCT), Pact Specification v3

#### 57. 成本预算测试标准
`core/cost-budget-test.md` · 标准未载明

#### 58. 跨流程回归（Cross-Flow Regression）
`core/cross-flow-regression.md` · ISTQB Advanced Test Analyst (Regression Test Strategy)

#### 59. Data Contract Standards
`core/data-contract.md` · 标准未载明

#### 60. 数据迁移测试
`core/data-migration-testing.md` · 标准未载明

#### 61. Data Pipeline Standards
`core/data-pipeline.md` · 标准未载明

#### 62. 数据库标准
`core/database-standards.md` · ISO/IEC 9075 (SQL), ACID Properties, BASE Theorem

#### 63. Deferred Item Exit Standard
`core/deferred-item-exit.md` · 标准未载明

#### 64. 部署标准
`core/deployment-standards.md` · Twelve-Factor App, Google SRE — Release Engineering, DORA State of DevOps

#### 65. 弃用与日落标准
`core/deprecation-standards.md` · RFC 8594 (Sunset Header), RFC 8288 (Web Linking)

#### 66. 设计文档标准
`core/design-document-standards.md` · C4 Model, ADR (Architecture Decision Records), IEEE 1016

#### 67. 开发者持久记忆标准
`core/developer-memory.md` · None (UDS original)

#### 68. 灾难恢复演练标准
`core/disaster-recovery-drill.md` · 标准未载明

#### 69. 文档生命周期标准
`core/documentation-lifecycle.md` · ISO/IEC 26514 (Systems and software engineering — Design and development of information for users), ISO/IEC 26515 (Agile documentation), Docs as Code

#### 70. 双阶段 LLM 输出标准
`core/dual-phase-output.md` · 标准未载明

#### 71. 环境管理标准
`core/environment-standards.md` · The Twelve-Factor App, NIST SP 800-123, CIS Benchmarks

#### 72. 估算标准
`core/estimation-standards.md` · Agile Estimation, PERT, Wideband Delphi

#### 73. 执行历史存储库标准
`core/execution-history.md` · 标准未载明

#### 74. 失败来源分类法标准
`core/failure-source-taxonomy.md` · 标准未载明

#### 75. Feature Discovery Standards
`core/feature-discovery-standards.md` · 标准未载明

#### 76. Feature Flag 管理标准
`core/feature-flag-standards.md` · Martin Fowler Feature Toggles, LaunchDarkly Best Practices

#### 77. Feature Manifest 标准
`core/feature-manifest-standard.md` · 标准未载明

#### 78. Flaky 测试管理标准
`core/flaky-test-management.md` · 标准未载明

#### 79. 流程查核标准
`core/flow-audit.md` · none claimed as a whole. Six of the seven questions borrow from outside sources (workflow-net soundness, BPMN 2.0.2 boundary events, Little's Law, the Kanban Guide). The seven-question set and question 4 are this standard's own. See [Sources](#sources)

#### 80. 流程式测试（Flow-Based Testing）
`core/flow-based-testing.md` · ISO/IEC/IEEE 29119-4 (Test Techniques), ISTQB Foundation Syllabus

#### 81. 前端设计标准
`core/frontend-design-standards.md` · 标准未载明

#### 82. 全覆盖测试标准
`core/full-coverage-testing.md` · 标准未载明

#### 83. Git Worktree 隔离
`core/git-worktree.md` · 标准未载明

#### 84. 治理层标准
`core/governance-layer.md` · None (UDS original)

#### 85. 健康检查标准
`core/health-check-standards.md` · 标准未载明

#### 86. Infrastructure as Code Design Principles
`core/iac-design-principles.md` · 标准未载明

#### 87. 不可变性优先架构标准
`core/immutability-first.md` · 标准未载明

#### 88. Incident Response Standards
`core/incident-response.md` · 标准未载明

#### 89. Knowledge Graph Memory Standards（知识图记忆标准）
`core/knowledge-graph-memory.md` · 标准未载明

#### 90. 知识传承标准
`core/knowledge-transfer-standards.md` · 标准未载明

#### 91. 许可证合规标准
`core/license-compliance.md` · 标准未载明

#### 92. LLM 输出验证标准
`core/llm-output-validation.md` · 标准未载明

#### 93. Mock 边界标准
`core/mock-boundary.md` · ISTQB Foundation (Test Doubles), xUnit Patterns (Gerard Meszaros)

#### 94. Model Provenance Policy Standards
`core/model-provenance.md` · 标准未载明

#### 95. AI 模型选择策略
`core/model-selection.md` · 标准未载明

#### 96. Multi-Environment E2E Testing Standards
`core/multi-environment-e2e-testing.md` · 标准未载明

#### 97. 变异测试标准
`core/mutation-testing.md` · ISTQB Foundation Syllabus (test effectiveness metrics)

#### 98. No-CI/CD Deployment Strategy
`core/no-cicd-deployment.md` · 标准未载明

#### 99. 可观测性标准
`core/observability-standards.md` · OpenTelemetry, W3C Trace Context, Google SRE (Golden Signals)

#### 100. Open Work Tracking Standard
`core/open-work-tracking.md` · 标准未载明

#### 101. 打包标准
`core/packaging-standards.md` · 标准未载明

#### 102. PII Classification and Handling Standards
`core/pii-classification.md` · 标准未载明

#### 103. Pipeline 整合标准
`core/pipeline-integration-standards.md` · 标准未载明

#### 104. Pipeline Security Gates（CI Pipeline 安全检查点）
`core/pipeline-security-gates.md` · 标准未载明

#### 105. Policy as Code 测试标准
`core/policy-as-code-testing.md` · 标准未载明

#### 106. Postmortem 标准（无责事后检讨）
`core/postmortem-standards.md` · Google SRE, Etsy Debriefing, CMMI Level 3

#### 107. Product Requirements Document Standards
`core/prd-standards.md` · 标准未载明

#### 108. 隐私标准
`core/privacy-standards.md` · GDPR, CCPA, Privacy by Design (Ann Cavoukian)

#### 109. Product Metrics Framework Standards
`core/product-metrics-standards.md` · 标准未载明

#### 110. 项目情境记忆标准
`core/project-context-memory.md` · 标准未载明

#### 111. Prompt 回归测试标准
`core/prompt-regression.md` · 标准未载明

#### 112. Property-Based Testing 标准
`core/property-based-testing.md` · 标准未载明

#### 113. Git Push Safety Gates
`core/push-standards.md` · 标准未载明

#### 114. 恢复配方注册表标准
`core/recovery-recipe-registry.md` · 标准未载明

#### 115. Release Quality Manifest（发布质量清单）
`core/release-quality-manifest.md` · 标准未载明

#### 116. 发布就绪闸门（Release Readiness Gate）
`core/release-readiness-gate.md` · ISO/IEC 25010 (Product Quality), ISTQB Advanced Test Manager

#### 117. Replay 测试标准
`core/replay-test.md` · 标准未载明

#### 118. Resource / Cost Boundary Declaration Standards
`core/resource-cost-boundary.md` · 标准未载明

#### 119. 回顾标准
`core/retrospective-standards.md` · Scrum Guide (Sprint Retrospective), CMMI Level 3, ISO/IEC 12207 §6.3.6

#### 120. 重试策略标准
`core/retry-standards.md` · 标准未载明

#### 121. Rollback Standards（回滚标准）
`core/rollback-standards.md` · 标准未载明

#### 122. Runbook 标准
`core/runbook-standards.md` · PagerDuty Runbook Best Practices, Google SRE

#### 123. Runbook Writing Standards
`core/runbook.md` · 标准未载明

#### 124. 高级 SAST 标准
`core/sast-advanced.md` · 标准未载明

#### 125. Schema Evolution Standards
`core/schema-evolution.md` · 标准未载明

#### 126. Secret Management and Credential Hygiene Standards
`core/secret-management-standards.md` · 标准未载明

#### 127. Secure-Op：AI Agent 安全操作标准
`core/secure-op.md` · 标准未载明

#### 128. 安全决策标准
`core/security-decision.md` · 标准未载明

#### 129. 安全测试标准
`core/security-testing.md` · OWASP Testing Guide v4, NIST SP 800-115, ISO/IEC 27001

#### 130. Self-Review Protocol（自我审查协议）
`core/self-review-protocol.md` · ISO/IEC 25010 (Documentation maintainability), IEEE 1063-2001 (Software user documentation)

#### 131. 服务器操作安全标准
`core/server-ops-security.md` · 标准未载明

#### 132. Skill-Standard 对齐检查
`core/skill-standard-alignment-check.md` · 标准未载明

#### 133. SLO/SLI Definition Standards
`core/slo-sli.md` · 标准未载明

#### 134. SLO 标准（Service Level Objectives）
`core/slo-standards.md` · Google SRE, ISO/IEC 20000

#### 135. Smoke Test 标准
`core/smoke-test.md` · 标准未载明

#### 136. 标准纳入条件
`core/standard-admission-criteria.md` · 标准未载明

#### 137. 标准生命周期管理
`core/standard-lifecycle-management.md` · 标准未载明

#### 138. 结构化任务定义标准
`core/structured-task-definition.md` · Inspired by GSD (Get Shit Done) task structure

#### 139. 供应链证明（Attestation）标准
`core/supply-chain-attestation.md` · 标准未载明

#### 140. 供应链安全标准
`core/supply-chain-security-standards.md` · SLSA, SPDX, CycloneDX, OpenSSF Scorecard

#### 141. 系统化调试工作流
`core/systematic-debugging.md` · 标准未载明

#### 142. 技术债管理标准
`core/tech-debt-standards.md` · Martin Fowler's Technical Debt Quadrant, Ward Cunningham's Debt Metaphor

#### 143. 测试数据标准
`core/test-data-standards.md` · 标准未载明

#### 144. 测试治理标准
`core/test-governance.md` · 标准未载明

#### 145. Timeout 标准
`core/timeout-standards.md` · 标准未载明

#### 146. Token 预算区间标准
`core/token-budget.md` · 标准未载明

#### 147. 翻译生命周期标准
`core/translation-lifecycle-standards.md` · 标准未载明

#### 148. 回合收尾完整性
`core/turn-completion-integrity.md` · none claimed — derived from observed failures, see Evidence

#### 149. User Journey Testing Standard
`core/user-journey-testing.md` · 标准未载明

#### 150. User Story Mapping Standards
`core/user-story-mapping.md` · 标准未载明

#### 151. 验证证据标准
`core/verification-evidence.md` · 标准未载明

#### 152. Verification Oracle Standards
`core/verification-oracle.md` · 标准未载明

#### 153. 工作流程强制执行标准
`core/workflow-enforcement.md` · 标准未载明

#### 154. 工作流程状态协议
`core/workflow-state-protocol.md` · Inspired by LangGraph checkpointing, OpenHands event sourcing, GSD state frontmatter

<!-- GENERATED:OTHER-STANDARDS:END -->

## 标准组织索引 / Standards Organizations Index

| 组织 | 标准 | 引用数 |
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

## 经典书籍参考 / Classic Books Reference

| 书籍 | 作者 | 年份 | 关联标准 |
|------|------|------|----------|
| Test-Driven Development: By Example | Kent Beck | 2002 | TDD |
| Working Effectively with Legacy Code | Michael Feathers | 2004 | 重构、反向工程 |
| Growing Object-Oriented Software, Guided by Tests | Freeman & Pryce | 2009 | BDD、正向推演 |
| Specification by Example | Gojko Adzic | 2011 | ATDD、正向推演 |
| Refactoring（第二版） | Martin Fowler | 2018 | 重构 |
| Site Reliability Engineering | Google | 2016 | 日志、性能 |
| Clean Code | Robert C. Martin | 2008 | 代码审查、重构 |
| The Pragmatic Programmer（20周年纪念版） | Thomas & Hunt | 2019 | 签入标准、代码质量 |
| Domain-Driven Design | Eric Evans | 2003 | 项目结构、架构 |
| Continuous Delivery | Humble & Farley | 2010 | 签入标准、Git 工作流程 |
| Release It!（第二版） | Michael Nygard | 2018 | 性能、日志 |
| The DevOps Handbook | Kim, Humble, Debois, Willis | 2016 | Git 工作流程、测试 |
| Accelerate | Forsgren, Humble, Kim | 2018 | 性能、测试 |
| Building Microservices（第二版） | Sam Newman | 2021 | 项目结构、文档 |
| Object-Oriented Software Construction | Bertrand Meyer | 1988 | 契约设计、正向推演 |

---

## 通用做法分类 / Common Practices Categories

### 测试方法论 / Testing Methodologies
- 红-绿-重构（TDD）
- Given-When-Then（BDD）
- 三方会谈（ATDD）
- 测试金字塔（70/20/7/3）
- FIRST 原则
- 变异测试

### 版本控制 / Version Control
- Conventional Commits
- Semantic Versioning
- Keep a Changelog
- GitFlow / GitHub Flow / 主干开发

### 代码质量 / Code Quality
- 童子军规则
- 预备重构
- 绞杀者模式
- 防腐层

### API 设计 / API Design
- RFC 7807 Problem Details
- OpenAPI 3.1
- 契约设计

### 可观测性 / Observability
- 12 Factor App Logs
- OpenTelemetry
- RED/USE/黄金信号

---

## UDS 原创贡献 / UDS Original Contributions

以下标准为 UDS 对业界的原创贡献：

| 标准 | 创新点 |
|------|--------|
| 反幻觉指南 | 首个系统化的 AI 协作准确性框架 |
| 规格驱动开发 | AI 时代的规格方法论 |
| AI 指令文件规范 | 系统化的 AI 工具配置模式 |
| AI 友好架构 | 为 AI 协作优化的架构模式 |
| AI 协议标准 | 正式的 AI 任务委派协议 |
| 虚拟组织标准 | AI 代理编排框架 |

---

## 版本历史 / Version History

| 版本 | 日期 | 变更 |
|------|------|------|
| 1.1.0 | 2026-12-23 | 列出全部核心标准：没有详细条目的，照各标准自己的标头自动产生 |
| 1.0.1 | 2025-02-02 | 修正：更正为 29 项标准，补充 9 本书籍参考 |
| 1.0.0 | 2025-02-02 | 初始发布 |
