---
name: slo
source: ../../../../skills/slo-assistant/SKILL.md
source_version: 1.0.0
translation_version: 1.1.0
last_synced: 2026-10-12
source_hash: e2d34e41eac2
status: current
translation_status: current
scope: universal
description: |
  引導 SLI 選取、SLO 設定與 Error Budget 管理。
  Use when: 定義服務品質目標、建立以 SLO 為基礎的告警、Error Budget 政策。
  Not for: 埋點與指標收集——請用 /observability；處理正在違反目標的狀況——請用 /incident。
  Keywords: SLI, SLO, SLA, Error Budget, burn rate, service level, 服務等級, 錯誤預算, 燃燒率, 服務品質目標.
allowed-tools: Read, Write, Grep, Glob
argument-hint: "[create|review|budget] [service name | 服務名稱]"
---

# SLO 助手

> **語言**: [English](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/skills/slo-assistant/SKILL.md) | 繁體中文

引導 SLI 選取、SLO 設定方法論和 Error Budget 管理。

## 功能

| 功能 | 說明 |
|------|------|
| **SLI 選取** | 按服務類型引導 SLI 選取（API/Batch/Frontend） |
| **SLO 設定** | 5 步驟 SLO 設定方法論 |
| **Error Budget** | 計算預算、設定 burn rate 告警 |
| **SLO 文件** | 產生 SLO 規格文件 |
| **SLO 審查** | 季度 SLO 審查引導 |

## 使用方式

```bash
/slo                              # 顯示 SLO 指南
/slo create "payment-service"     # 為服務建立 SLO
/slo review                       # 季度 SLO 審查
/slo budget                       # Error Budget 計算
```

## 下一步引導

> **SLO 引導完成。建議下一步：**
> - 執行 `/observability --alerting` 設定 SLO-based 告警 ⭐ **推薦**
> - 執行 `/incident` 整合 SLO 影響評估
> - 執行 `/checkin` 提交變更

## 參考

- 詳細指南：[guide.md](./guide.md) — SLI／SLO／錯誤預算的定義與管理。要定義 SLO、挑選 SLI、計算錯誤預算或設定可靠度目標時讀它。
- 核心規範：[slo-standards.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/slo-standards.md)
- 相關：[observability-standards.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/observability-standards.md)
- 相關：[alerting-standards.md](https://github.com/AsiaOstrich/universal-dev-standards/blob/main/core/alerting-standards.md)
