---
source: ../../../core/test-completeness-dimensions.md
source_version: 1.3.0
translation_version: 1.3.0
last_synced: 2026-11-29
source_hash: 2e3c12e8d8de
status: current
---

# 測試完整性維度

**版本**: 1.3.0
**最後更新**: 2026-11-29
**適用範圍**: 所有需要測試的軟體專案
**範圍**: 通用 (Universal)
**業界標準**: ISTQB AI Testing Syllabus
**參考**: [istqb.org](https://istqb.org/certifications/certified-tester-ai-testing-ct-ai/)

[English](../../../core/test-completeness-dimensions.md) | [繁體中文](.)

---

## 目的

本文件定義評估測試完整性的系統性框架。為開發者提供檢核清單，確保測試覆蓋多個維度。

---

## 十一個維度

完整的測試套件應為每個功能涵蓋以下 11 個維度。維度 8 在測試為 AI 生成時適用，維度 9 與 10 適用於多步驟工作流程，維度 11 適用於有外部服務依賴的功能（見[何時應用各維度](#何時應用各維度)）：

```
┌─────────────────────────────────────────────────────────────┐
│                    測試完整性 = 11 個維度                     │
├─────────────────────────────────────────────────────────────┤
│  1. 正向路徑          正常預期行為                            │
│  2. 邊界條件          最小/最大值、限制                       │
│  3. 錯誤處理          無效輸入、例外狀況                       │
│  4. 權限驗證          角色存取控制                            │
│  5. 狀態轉換          前後驗證                                │
│  6. 驗證邏輯          格式、業務規則                          │
│  7. 整合驗證          實際查詢驗證                            │
│  8. AI 生成品質       AI 生成測試品質                        │
│  9. 流程完整性        到每個終止狀態的路徑                    │
│ 10. 分支覆蓋          所有決策點分支皆有覆蓋                  │
│ 11. 環境可驗證性      外部依賴 AC 標記可驗證的環境層          │
└─────────────────────────────────────────────────────────────┘
```

---

## 維度詳解

### 1. 正向路徑

測試使用有效輸入的正常預期流程。

**測試內容**:
- 有效輸入產生預期輸出
- 成功狀態碼/回應
- 資料正確建立/修改
- 副作用如預期發生

**範例**:
```csharp
[Fact]
public async Task CreateUser_WithValidData_ReturnsSuccess()
{
    // Arrange
    var request = new CreateUserRequest
    {
        Username = "newuser",
        Email = "user@example.com",
        Password = "SecurePass123!"
    };

    // Act
    var result = await _service.CreateUserAsync(request);

    // Assert
    result.Success.Should().BeTrue();
    result.Data.Username.Should().Be("newuser");
}
```

---

### 2. 邊界條件

測試有效範圍邊緣的值。

**測試內容**:
- 最小有效值
- 最大有效值
- 略小於最小值（無效）
- 略大於最大值（無效）
- 空集合 vs. 單一項目 vs. 多個項目

**範例**:
```csharp
[Theory]
[InlineData(0, false)]      // Below minimum
[InlineData(1, true)]       // Minimum valid
[InlineData(100, true)]     // Maximum valid
[InlineData(101, false)]    // Above maximum
public void ValidateQuantity_BoundaryValues_ReturnsExpected(
    int quantity, bool expected)
{
    var result = _validator.IsValidQuantity(quantity);
    result.Should().Be(expected);
}

[Fact]
public async Task BatchProcess_ExceedingLimit_ReturnsError()
{
    // Arrange - Create 1001 items (limit is 1000)
    var items = Enumerable.Range(1, 1001)
        .Select(i => new Item { Id = i })
        .ToList();

    // Act
    var result = await _service.ProcessBatchAsync(items);

    // Assert
    result.Success.Should().BeFalse();
    result.ErrorCode.Should().Be("LIMIT_EXCEEDED");
}
```

---

### 3. 錯誤處理

測試系統如何處理無效輸入和異常狀況。

**測試內容**:
- 無效輸入格式
- 缺少必填欄位
- 重複資料衝突
- 資源未找到
- 外部服務故障

**範例**:
```csharp
[Fact]
public async Task CreateUser_DuplicateEmail_ReturnsConflict()
{
    // Arrange
    var request = new CreateUserRequest
    {
        Email = "existing@example.com"  // Already exists
    };

    // Act
    var result = await _service.CreateUserAsync(request);

    // Assert
    result.Success.Should().BeFalse();
    result.ErrorCode.Should().Be("DUPLICATE_EMAIL");
}

[Fact]
public async Task GetUser_NotFound_ReturnsNotFoundError()
{
    // Arrange
    var nonExistentId = 99999;

    // Act
    var result = await _service.GetUserAsync(nonExistentId);

    // Assert
    result.Should().BeNull();
}

[Fact]
public async Task CreateUser_MissingRequiredFields_ReturnsValidationError()
{
    // Arrange
    var request = new CreateUserRequest
    {
        Username = "",  // Required but empty
        Email = null    // Required but null
    };

    // Act
    var result = await _service.CreateUserAsync(request);

    // Assert
    result.Success.Should().BeFalse();
    result.ErrorCode.Should().Be("VALIDATION_ERROR");
}
```

---

### 4. 權限驗證

測試每個操作的角色存取控制。

**測試內容**:
- 每個角色允許的操作
- 每個角色拒絕的操作
- 未認證存取
- 跨租戶/跨使用者資料存取

**權限測試矩陣**:

為每個功能建立矩陣：

| 操作 | Admin | Manager | Member | Guest |
|------|-------|---------|--------|-------|
| Create | ✅ | ✅ | ❌ | ❌ |
| Read All | ✅ | ⚠️ Scoped | ❌ | ❌ |
| Update | ✅ | ⚠️ Own dept | ❌ | ❌ |
| Delete | ✅ | ❌ | ❌ | ❌ |

每個儲存格應有對應的測試案例。

**範例**:
```csharp
[Fact]
public async Task DeleteUser_AsAdmin_Succeeds()
{
    // Arrange
    var adminContext = CreateContext(role: "Admin");

    // Act
    var result = await _service.DeleteUserAsync(userId, adminContext);

    // Assert
    result.Success.Should().BeTrue();
}

[Fact]
public async Task DeleteUser_AsMember_ReturnsForbidden()
{
    // Arrange
    var memberContext = CreateContext(role: "Member");

    // Act
    var result = await _service.DeleteUserAsync(userId, memberContext);

    // Assert
    result.Success.Should().BeFalse();
    result.ErrorCode.Should().Be("FORBIDDEN");
}

[Fact]
public async Task GetUsers_AsManager_ReturnsOnlyDepartmentMembers()
{
    // Arrange
    var managerContext = CreateContext(role: "Manager", deptId: 5);

    // Act
    var result = await _service.GetUsersAsync(managerContext);

    // Assert
    result.Data.Should().AllSatisfy(u => u.DeptId.Should().Be(5));
}
```

---

### 5. 狀態轉換

驗證操作正確修改系統狀態。

**測試內容**:
- 操作前狀態
- 操作後狀態
- 狀態轉換（enabled → disabled, pending → approved）
- 冪等性（重複操作有相同結果）

**範例**:
```csharp
[Fact]
public async Task DisableUser_UpdatesStateCorrectly()
{
    // Arrange
    var user = await CreateEnabledUser();
    user.IsEnabled.Should().BeTrue();  // Verify initial state

    // Act
    await _service.DisableUserAsync(user.Id);

    // Assert
    var updatedUser = await _repository.GetByIdAsync(user.Id);
    updatedUser.IsEnabled.Should().BeFalse();  // Verify final state
    updatedUser.DisabledAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
}

[Fact]
public async Task EnableUser_FromDisabledState_UpdatesStateCorrectly()
{
    // Arrange
    var user = await CreateDisabledUser();
    user.IsEnabled.Should().BeFalse();  // Verify initial state

    // Act
    await _service.EnableUserAsync(user.Id);

    // Assert
    var updatedUser = await _repository.GetByIdAsync(user.Id);
    updatedUser.IsEnabled.Should().BeTrue();
}
```

---

### 6. 驗證邏輯

測試業務規則和格式驗證。

**測試內容**:
- 格式驗證（email、phone 等）
- 業務規則驗證
- 跨欄位驗證
- 特定領域限制

**範例**:
```csharp
[Theory]
[InlineData("user@example.com", true)]
[InlineData("invalid-email", false)]
[InlineData("", false)]
[InlineData(null, false)]
public void ValidateEmail_VariousFormats_ReturnsExpected(
    string email, bool expected)
{
    var result = _validator.IsValidEmail(email);
    result.Should().Be(expected);
}

[Fact]
public async Task CreateUser_InvalidUsernameFormat_ReturnsValidationError()
{
    // Arrange - Username contains special characters
    var request = new CreateUserRequest
    {
        Username = "invalid@user!",  // Only alphanumeric allowed
        Email = "valid@example.com"
    };

    // Act
    var result = await _service.CreateUserAsync(request);

    // Assert
    result.Success.Should().BeFalse();
    result.Errors.Should().Contain(e => e.Field == "Username");
}

[Fact]
public async Task CreateOrder_QuantityExceedsStock_ReturnsBusinessRuleError()
{
    // Arrange
    var product = await CreateProduct(stockQuantity: 10);
    var request = new CreateOrderRequest
    {
        ProductId = product.Id,
        Quantity = 15  // Exceeds available stock
    };

    // Act
    var result = await _service.CreateOrderAsync(request);

    // Assert
    result.Success.Should().BeFalse();
    result.ErrorCode.Should().Be("INSUFFICIENT_STOCK");
}
```

---

### 7. 整合驗證

驗證實際資料庫查詢和外部整合正確運作。

**何時需要**:

根據[測試標準](testing-standards.md)（或 `/testing-guide` 技能），如果單元測試對查詢參數使用萬用匹配器（`It.IsAny<>`, `any()`, `Arg.Any<>`），必須有整合測試。

**測試內容**:
- 查詢述詞回傳正確資料
- 實體關聯正確載入
- 分頁正確運作
- 排序和篩選正確運作

**範例**:
```csharp
// Unit test - cannot verify query logic
[Fact]
public async Task GetActiveUsers_MockedRepository_ReturnsUsers()
{
    // ⚠️ This test uses It.IsAny<> - needs integration test!
    _repoMock.Setup(r => r.FindAsync(It.IsAny<Expression<Func<User, bool>>>()))
        .ReturnsAsync(users);

    var result = await _service.GetActiveUsersAsync();
    result.Should().NotBeEmpty();
}

// ✅ Integration test - verifies actual query
[Fact]
public async Task GetActiveUsers_RealDatabase_ReturnsOnlyActiveUsers()
{
    // Arrange - Seed database with mixed data
    await SeedUsers(
        new User { Name = "Active1", IsActive = true },
        new User { Name = "Active2", IsActive = true },
        new User { Name = "Inactive", IsActive = false }
    );

    // Act
    var result = await _service.GetActiveUsersAsync();

    // Assert
    result.Should().HaveCount(2);
    result.Should().AllSatisfy(u => u.IsActive.Should().BeTrue());
    result.Should().NotContain(u => u.Name == "Inactive");
}
```

---

### 8. AI 測試生成品質

評估 AI 生成測試的品質與有效性。

**為何重要**:

AI 程式碼助手可以快速生成測試，但數量 ≠ 品質。此維度確保 AI 生成的測試提供真正的價值。

**品質評估標準**:

| 標準 | 品質不佳 | 品質良好 |
|------|---------|---------|
| **測試目的** | 測試明顯的 getter/setter | 測試業務邏輯和邊界案例 |
| **斷言深度** | 只有 `result != null` | 驗證具體的值和狀態 |
| **獨立性** | 測試依賴執行順序 | 每個測試自成一體 |
| **命名** | `test1`, `test2` | 描述性: `should_reject_invalid_email` |
| **覆蓋意圖** | 覆蓋程式行，而非行為 | 有意義地覆蓋所有程式路徑 |

**AI 測試生成檢核清單**:

```
□ 測試目的驗證
  □ 測試是否驗證有意義的行為？
  □ bug 會導致測試失敗嗎？
  □ 測試是否測對了東西？

□ 斷言品質
  □ 斷言是否具體（不只是「非空」）？
  □ 斷言是否驗證預期的輸出值？
  □ 斷言是否涵蓋邊界案例？

□ 測試獨立性
  □ 測試可以任意順序執行嗎？
  □ 每個測試都設定自己的資料嗎？
  □ 測試之間沒有共用的可變狀態？

□ 變異分數
  □ 程式碼中的變異會被捕捉嗎？
  □ 邏輯變更時測試會失敗嗎？
```

**範例 - 評估 AI 生成的測試**:

```csharp
// ❌ Poor AI-generated test - tests almost nothing
[Fact]
public void CalculateDiscount_Test()
{
    var service = new PricingService();
    var result = service.CalculateDiscount(100, "VIP");
    Assert.NotNull(result);  // Only checks not null!
}

// ✅ Good test - verifies specific business logic
[Fact]
public void CalculateDiscount_VipCustomer_Returns20PercentDiscount()
{
    // Arrange
    var service = new PricingService();
    var originalPrice = 100m;
    var customerType = "VIP";

    // Act
    var result = service.CalculateDiscount(originalPrice, customerType);

    // Assert
    result.DiscountAmount.Should().Be(20m);       // VIP gets 20%
    result.FinalPrice.Should().Be(80m);
    result.DiscountType.Should().Be("VIP_DISCOUNT");
}
```

**AI 測試品質指標**:

| 指標 | 目標 | 衡量方式 |
|------|------|----------|
| 變異分數 | > 80% | 被殺死的變異 / 總變異數 |
| 斷言密度 | 每個測試 > 2 個 | 斷言數 / 測試數 |
| 行為覆蓋率 | 100% | 已測試的業務規則 / 總業務規則 |
| 邊界案例覆蓋率 | > 90% | 已測試的邊界案例 / 已識別的邊界案例 |

---

### 9. 流程完整性

驗證多步驟流程中，從初始狀態到每一個終止狀態，至少存在一條完整路徑。

**何時需要**: 功能有 3 個或以上依序執行的步驟時。

**測試內容**:
- 正向路徑流程以共用情境（context）涵蓋所有步驟的順序
- 每個失敗終止狀態至少有一個流程測試能到達
- 共用情境（狀態）在每個中間步驟都有驗證，而不只驗證最後一步
- 前置條件明確建立，而不是假設前一次測試執行留下的狀態

> 完整的三步驟流程拆解方法論見[流程式測試](flow-based-testing.md)。

---

### 10. 分支覆蓋

驗證流程中每個決策點的所有分支，都至少被一個情境覆蓋。

**何時需要**: 流程有任何條件邏輯或決策點時。

**測試內容**:
- 每個 if/else 分支都有對應的測試情境
- 每個不同的錯誤分支（不只是「主要」錯誤）都有自己的測試
- 套用決策表，至少使用 Each-Choice 覆蓋策略
- 關鍵流程（認證 / 付款 / 授權 / 安全）使用 All-Combinations 策略

> 使用[流程式測試](flow-based-testing.md)的決策表展開來列舉情境。

---

### 11. 環境可驗證性

對每個有外部服務依賴的驗收條件（AC），記錄哪一個環境層可以完整驗證它，並為無法在 UAT 驗證的項目規劃正式環境（PRD）冒煙測試覆蓋。

**何時需要**: 任何有外部服務依賴的功能（簡訊、付款、IdP、電子郵件、SOAP 整合、外部 REST API）。

**測試內容**:
- 有外部依賴的功能，存在環境分層責任矩陣
- 每個 AC 都標記其最低可驗證環境層（local / UAT / PRD）
- 只能在 PRD 驗證的 AC 明確追蹤，並有 PRD 冒煙測試計畫
- 有外部依賴的 AC，其證據包含 `environment_layer` 欄位

> 環境能力矩陣範本見[多環境 E2E 測試](multi-environment-e2e-testing.md)與[部署標準](deployment-standards.md)。

---

## 變異測試

### 概述

變異測試透過在程式碼中引入小變更（變異）來驗證測試有效性，並檢查測試是否能捕捉它們。

```
┌─────────────────────────────────────────────────────────────┐
│                       變異測試流程                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   原始程式碼        變異          變異後程式碼               │
│   ──────────────   ──────►       ──────────────             │
│   if (x > 0)                     if (x >= 0)  ← 變異        │
│                                                              │
│                    執行測試                                  │
│                    ──────────►                               │
│                                                              │
│   測試失敗？      → 變異被殺死 ✅（測試有效）               │
│   測試通過？      → 變異存活 ❌（測試薄弱）                 │
│                                                              │
│   變異分數 = 被殺死的變異 / 總變異數                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 常見變異運算子

| 運算子 | 原始 | 變異後 | 測試應捕捉 |
|--------|------|--------|-----------|
| 邊界 | `>` | `>=` | 差一錯誤 |
| 否定 | `true` | `false` | 布林邏輯 |
| 算術 | `+` | `-` | 數學運算 |
| 回傳 | `return x` | `return null` | 回傳值使用 |
| 移除呼叫 | `validate()` | （移除） | 副作用 |
| 常數 | `0` | `1` | 魔術數字使用 |

### 變異測試工具

| 語言 | 工具 | 連結 |
|------|------|------|
| Java | PIT | https://pitest.org/ |
| JavaScript/TypeScript | Stryker | https://stryker-mutator.io/ |
| C# | Stryker.NET | https://stryker-mutator.io/docs/stryker-net/ |
| Python | mutmut | https://github.com/boxed/mutmut |
| Go | go-mutesting | https://github.com/zimmski/go-mutesting |

### 解讀結果

| 變異分數 | 解讀 | 行動 |
|----------|------|------|
| > 90% | 優秀 | 維持此水準 |
| 80-90% | 良好 | 檢視存活的變異 |
| 60-80% | 尚可 | 新增缺少的測試案例 |
| < 60% | 不佳 | 有重大測試缺口 |

### 範例：Stryker 設定

```json
// stryker.config.json (JavaScript/TypeScript)
{
  "packageManager": "npm",
  "reporters": ["html", "clear-text", "progress"],
  "testRunner": "jest",
  "coverageAnalysis": "perTest",
  "mutate": [
    "src/**/*.ts",
    "!src/**/*.spec.ts",
    "!src/**/*.test.ts"
  ],
  "thresholds": {
    "high": 80,
    "low": 60,
    "break": 50
  }
}
```

### 何時使用變異測試

| 情境 | 建議 |
|------|------|
| 關鍵業務邏輯 | ✅ 是 |
| 安全敏感程式碼 | ✅ 是 |
| AI 生成測試之後 | ✅ 是 |
| 簡單的 CRUD 操作 | ⚠️ 選擇性 |
| UI/呈現層程式碼 | ❌ 通常不值得 |

---

## 測試案例設計清單

使用此清單檢核每個功能的完整性：

```
功能: ___________________

□ 正向路徑
  □ 有效輸入產生預期成功
  □ 回傳/建立正確資料
  □ 副作用如預期發生

□ 邊界條件
  □ 最小有效值
  □ 最大有效值
  □ 空集合
  □ 單一項目集合
  □ 大型集合（如適用）

□ 錯誤處理
  □ 無效輸入格式
  □ 缺少必填欄位
  □ 重複/衝突情境
  □ 未找到情境
  □ 外部服務故障（如適用）

□ 權限驗證
  □ 每個允許角色已測試
  □ 每個拒絕角色已測試
  □ 未認證存取已測試
  □ 跨邊界存取已測試

□ 狀態變更
  □ 初始狀態已驗證
  □ 最終狀態已驗證
  □ 所有有效狀態轉換已測試

□ 驗證
  □ 格式驗證（email、phone 等）
  □ 業務規則驗證
  □ 跨欄位驗證

□ 整合（如果單元測試使用萬用匹配器）
  □ 查詢述詞已驗證
  □ 實體關聯已驗證
  □ 分頁已驗證
  □ 排序/篩選已驗證

□ AI 生成品質（如果是 AI 生成）
  □ 測試驗證有意義的行為
  □ 斷言具體（不只是「非空」）
  □ 變異分數 > 80%
  □ 邊界案例已涵蓋

□ 流程完整性（多步驟功能，3 個以上步驟）
  □ 正向路徑旅程測試依序涵蓋所有步驟
  □ 每個失敗終止狀態都有流程測試能到達
  □ 中間步驟的狀態在共用情境中驗證，而不只驗證最終結果
  □ 在步驟 1 之前明確建立前置條件

□ 分支覆蓋（有條件邏輯的流程）
  □ 已建立涵蓋所有決策點與取值的決策表
  □ 已套用 Each-Choice 最低覆蓋
  □ 每個不同的錯誤分支都有自己的 describe 區塊
  □ 關鍵流程（認證/付款/安全）使用 All-Combinations

□ 環境可驗證性（有外部依賴的功能）
  □ 已建立/更新環境分層矩陣
  □ 每個 AC 都標記最低可驗證環境層
  □ 只能在 PRD 驗證的 AC 已記錄冒煙測試計畫
  □ 有外部依賴的 AC，其證據包含 environment_layer 欄位
```

---

## 錯誤碼覆蓋矩陣

對於有定義錯誤碼的 API，確保每個錯誤碼都有測試：

| 代碼 | 意義 | 測試情境 |
|------|------|----------|
| 200 | 成功 | 正向路徑測試 |
| 400 | 錯誤請求 | 無效格式、缺少欄位 |
| 401 | 未認證 | 無效/缺少 token |
| 403 | 禁止 | 有效 token、權限不足 |
| 404 | 未找到 | 不存在的資源 |
| 409 | 衝突 | 重複資料 |
| 422 | 無法處理 | 違反業務規則 |
| 500 | 伺服器錯誤 | 例外處理 |

---

## 何時應用各維度

並非所有維度都適用於每個功能。使用此指南：

| 功能類型 | 必需維度 |
|---------|---------|
| CRUD API | 1, 2, 3, 4, 6, 7, 8* |
| 查詢/搜尋 | 1, 2, 3, 4, 7, 8* |
| 狀態機 | 1, 3, 4, 5, 6, 8* |
| 驗證 | 1, 2, 3, 6, 8* |
| 背景工作 | 1, 3, 5, 8* |
| 外部整合 | 1, 3, 7, 11‡, 8* |
| 工作流程 / 多步驟流程 | 1, 3, 4, 5, 9†, 10†, 8* |
| 有外部依賴的工作流程 | 1, 3, 4, 5, 9†, 10†, 11‡, 8* |

*維度 8（AI 生成品質）在測試為 AI 生成時適用

†維度 9 與 10 適用於多步驟工作流程。套用[流程式測試](flow-based-testing.md)標準，跨步驟使用共用情境，並至少以 Each-Choice 策略覆蓋分支。必須使用 `journey-chained-test` 模式。

‡維度 11 適用於有外部服務依賴的功能，對外部整合與有外部依賴的工作流程為必要。有外部依賴的工作流程是工作流程與外部整合的組合。

---

## 反模式

避免這些常見錯誤：

```
❌ 只測試正向路徑

❌ 多角色系統缺少權限測試

❌ 未驗證狀態變更

❌ 單元測試使用萬用匹配器但無對應整合測試

❌ 測試資料的 ID 與業務識別碼使用相同值

❌ 測試實作細節而非行為

❌ 未審查就接受 AI 生成的測試

❌ 假設高行覆蓋率等於有效測試

❌ 對關鍵程式碼跳過變異測試

❌ 多步驟流程的每個步驟各自獨立測試，沒有串接狀態（會漏掉步驟之間的互動缺陷）

❌ 對有多個決策點的流程只用單一測試案例（無法看出是哪個分支失敗）

❌ 在旅程測試的步驟之間重設共用情境（會破壞狀態累積）

❌ 對每個流程都套用 All-Combinations（無法維護；只保留給關鍵的認證/付款/安全路徑）
```

---

## 相關標準

- [測試驅動開發](test-driven-development.md) - TDD/BDD/ATDD 方法論
- [流程式測試](flow-based-testing.md) - 流程拆解與決策表（維度 9 與 10）
- [多環境 E2E 測試](multi-environment-e2e-testing.md) - 環境能力矩陣（維度 11）
- [測試標準](testing-standards.md) - 核心測試標準（或使用 `/testing-guide` 技能）
- [程式碼審查清單](code-review-checklist.md) - 審查測試完整性
- [簽入標準](checkin-standards.md) - 提交前測試需求

---

## 參考資料

- [ISTQB AI 測試大綱](https://www.istqb.org/certifications/ai-testing) - 基礎級 AI 測試認證
- [Stryker 變異測試](https://stryker-mutator.io/) - 多語言變異測試框架
- [PIT 變異測試](https://pitest.org/) - Java 變異測試
- [Google 測試部落格 - 變異測試](https://testing.googleblog.com/2021/04/mutation-testing.html) - Google 對變異測試的觀點
- [ISTQB 基礎級大綱](https://www.istqb.org/certifications/certified-tester-foundation-level) - 核心測試概念

---

## 版本歷史

| 版本 | 日期 | 變更 |
|------|------|------|
| 1.3.0 | 2026-11-29 | 新增：維度 9（流程完整性）、10（分支覆蓋）與 11（環境可驗證性，XSPEC-204）、工作流程與有外部依賴的工作流程兩種功能類型、四條流程反模式，以及對應的三段檢核清單。使本文件與 AI 優化層（`ai/standards/test-completeness-dimensions.ai.yaml` 1.3.0）對齊，該層自 2026-05-04（9、10）與 2026-05-13（11）起即已包含這些內容 |
| 1.1.0 | 2026-01-24 | 新增：第 8 維度（AI 測試生成品質）、變異測試章節 |
| 1.0.0 | 2025-12-24 | 初始發布，包含 7 維度框架 |

---

## 授權

本標準以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權發布。

---

**維護者**: 開發團隊
