---
source: ../../../core/frontend-design-standards.md
source_version: 1.3.0
translation_version: 1.3.0
last_synced: 2026-12-29
source_hash: 34e8fd01f177
status: current
---

# 前端設計標準

> **語言**: [English](../../../core/frontend-design-standards.md) | 繁體中文

**版本**: 1.3.0
**適用範圍**: 所有具備前端使用者介面的專案
**範圍**: 通用 (Universal)
**參考**: [DEC-029](https://github.com/VoltAgent/awesome-design-md)（awesome-design-md, MIT）、DEC-030（OpenAI Frontend Guide）；啟發來源為 [heydamir/unslop](https://github.com/heydamir/unslop)（CC BY 4.0）與 [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui)（MIT）——只借機制，本標準的規則文字皆為原創

---

## 目的

本標準定義一套機器可讀的前端設計規格格式（DESIGN.md），用於 AI 輔助開發。建立 9 段式 DESIGN.md 結構、強制設計 token 詞彙、UI 硬性約束、反模式拒絕規則，以及一份附有關閉機制的「AI 味」品味徵兆建議清單。

目標是透過結構化設計約束（而非自由形式的風格描述）確保 AI Agent 在不同執行情境下產生一致、高品質的 UI。

**核心原則**：
- DESIGN.md 是設計規格的唯一真實來源
- 語意化 token 命名（框架無關）
- 約束式提示：自由度越少 = UI 品質越高
- 與原始碼同步進行版本控制

---

## 目錄

1. [DESIGN.md 結構](#designmd-結構)
2. [第 1 段：視覺主題與氛圍](#第-1-段視覺主題與氛圍)
3. [第 2 段：色彩系統](#第-2-段色彩系統)
4. [第 3 段：字型系統](#第-3-段字型系統)
5. [第 4 段：元件樣式](#第-4-段元件樣式)
6. [第 5 段：版面與間距](#第-5-段版面與間距)
7. [第 6 段：層次感與陰影系統](#第-6-段層次感與陰影系統)
8. [第 7 段：設計準則與反模式](#第-7-段設計準則與反模式)
9. [第 8 段：響應式行為](#第-8-段響應式行為)
10. [第 9 段：Agent 提示參考](#第-9-段agent-提示參考)
11. [語意色彩 Token](#語意色彩-token)
12. [字型角色](#字型角色)
13. [間距尺度](#間距尺度)
14. [UI 硬性約束](#ui-硬性約束)
15. [反模式](#反模式)
16. [AI 味品味徵兆](#ai-味品味徵兆)
17. [選用擴充：Token 插值與結構化元件](#選用擴充token-插值與結構化元件)
18. [DESIGN.md 檔案位置](#designmd-檔案位置)
19. [驗證清單](#驗證清單)

---

## DESIGN.md 結構

DESIGN.md 是放在專案根目錄的 Markdown 檔案，作為機器可讀的設計規格書。使用結構化 Markdown，人類與 AI Agent 皆可讀取。

```
傳統方式：Figma 設計稿 → 人類開發者 → 程式碼
新方式：DESIGN.md → AI Agent → 程式碼

DESIGN.md = 給 AI 讀的設計規格書
  - 人類可讀（Markdown 格式）
  - AI 可消費（結構化純文字）
  - 版本控制友善（放在 repo 根目錄）
  - 與程式碼同步演進
```

### 必填段落

完整的 DESIGN.md 必須依序包含全部 9 個段落：

| # | 段落鍵值 | 必填 | 說明 |
|---|---------|------|------|
| 1 | `visual-theme` | 是 | 整體風格與氛圍定義 |
| 2 | `color-palette` | 是 | 語意色彩 token 與 hex 值 |
| 3 | `typography` | 是 | 字型家族與字型階層角色 |
| 4 | `component-styling` | 是 | UI 元件的視覺規則 |
| 5 | `layout-spacing` | 是 | 間距尺度與格線定義 |
| 6 | `depth-shadow` | 是 | 層次感與陰影系統 |
| 7 | `design-guidelines` | 是 | 設計規則與反模式清單 |
| 8 | `responsive` | 是 | 斷點與響應式規則 |
| 9 | `agent-prompt-refs` | 是 | AI 可消費的設計意圖摘要 |

---

## 第 1 段：視覺主題與氛圍

**目的**：定義產品的整體美學意圖。AI Agent 在生成 UI 時以此作為高層次約束。

**必填欄位**：
- `theme`: 單行風格描述（如「極簡、專業、資料密集」）
- `mood`: 情感品質（如「沉穩、專注、可信賴」）
- `inspiration`: 參考產品或設計流派（如「Linear、Stripe dashboard」）
- `dark-mode`: 深色模式是 primary / secondary / 不支援

**範例**：
```markdown
## Visual Theme & Mood

- **Theme**: Minimal, professional, data-dense
- **Mood**: Calm, focused, trustworthy
- **Inspiration**: Linear app, Stripe dashboard
- **Dark Mode**: Primary (dark-first design)
```

---

## 第 2 段：色彩系統

**目的**：定義完整的語意色彩系統。所有顏色以語意 token 表示，不直接在程式碼中使用原始 hex 值。

**必填**：全部 5 個語意 token（詳見[語意色彩 Token](#語意色彩-token)）

**選填**：狀態延伸 token（error、warning、success、info）、border、overlay。

**範例**：
```markdown
## Color Palette

### Semantic Tokens（必填）
- **background**: `#0A0A0A` — 頁面背景
- **surface**: `#1A1A1A` — 卡片、面板、Modal
- **primary-text**: `#F5F5F5` — 主要正文
- **muted-text**: `#888888` — 次要文字、placeholder
- **accent**: `#6366F1` — CTA 按鈕、連結、強調

### Extended Tokens（選填）
- **error**: `#EF4444`
- **warning**: `#F59E0B`
- **success**: `#10B981`
- **border**: `#2A2A2A`
```

---

## 第 3 段：字型系統

**目的**：定義字型家族與字型階層角色。約束 AI 最多使用 2 個字型家族。

**必填**：全部 4 個字型角色定義（詳見[字型角色](#字型角色)）

**約束**：最多 2 個字型家族（display + body）。使用 3 個以上屬反模式。

**範例**：
```markdown
## Typography

### Font Families（最多 2 個）
- **Display font**: Inter（標題、展示文字）
- **Body font**: Inter（同一家族，不同字重可接受）

### Typographic Scale
- **display**: 48px+，weight 700，line-height 1.1 — 英雄標題
- **headline**: 24–32px，weight 600，line-height 1.3 — 段落標題
- **body**: 16px，weight 400，line-height 1.6 — 主要內文
- **caption**: 12–14px，weight 400，line-height 1.4 — 標籤、Metadata
```

---

## 第 4 段：元件樣式

**目的**：定義常見 UI 元件（按鈕、卡片、輸入框、徽章）的視覺規則。

**必填欄位**：
- 圓角尺度
- 按鈕變體（primary、secondary、ghost）
- 輸入框樣式
- 卡片 / surface 樣式

**範例**：
```markdown
## Component Styling

### Border Radius
- **sm**: 4px（小元素、徽章）
- **md**: 8px（按鈕、輸入框）
- **lg**: 12px（卡片、Modal）
- **full**: 9999px（圓形徽章、頭像）

### Buttons
- **Primary**: `accent` 背景，`#FFFFFF` 文字，`md` 圓角
- **Secondary**: `surface` 背景，`primary-text` 文字，`md` 圓角，1px border
- **Ghost**: 透明背景，`accent` 文字，無 border

### Inputs
- 背景：`surface`
- Border：1px solid `border`
- Focus：2px ring in `accent`
- 圓角：`md`
```

---

## 第 5 段：版面與間距

**目的**：定義間距尺度與格線系統。以 8px 基礎格線，定義 7 個間距步驟。

**必填**：標準尺度的全部 7 個間距步驟（詳見[間距尺度](#間距尺度)）

**範例**：
```markdown
## Layout & Spacing

### Spacing Scale（8px 基礎）
- **space-1**: 4px
- **space-2**: 8px
- **space-3**: 16px
- **space-4**: 24px
- **space-5**: 32px
- **space-6**: 48px
- **space-8**: 64px

### Grid
- **欄數**：12 欄格線
- **Gutter**：space-4（24px）
- **最大內容寬度**：1280px
- **頁面 padding**：行動端 space-4（24px），桌面端 space-6（48px）
```

---

## 第 6 段：層次感與陰影系統

**目的**：以陰影定義高度層次感，不依賴顏色建立視覺階層。

**必填**：至少 3 個高度層級。

**範例**：
```markdown
## Depth & Shadow System

- **elevation-0**: 無陰影（flat，surface 上的元素）
- **elevation-1**: `0 1px 2px rgba(0,0,0,0.4)`（細微，靜止狀態卡片）
- **elevation-2**: `0 4px 8px rgba(0,0,0,0.3)`（下拉選單、tooltip）
- **elevation-3**: `0 8px 24px rgba(0,0,0,0.5)`（Modal、對話框）
- **elevation-4**: `0 16px 48px rgba(0,0,0,0.6)`（全螢幕 overlay）
```

---

## 第 7 段：設計準則與反模式

**目的**：對 AI Agent 明確列出規則和禁止的 UI 模式。此段落是約束式提示的主要機制。

**必填子段落**：
1. UI 硬性約束（≥4 條規則）
2. 反模式清單（≥5 個禁止模式）

詳見 [UI 硬性約束](#ui-硬性約束)與[反模式](#反模式)。

**範例**：
```markdown
## Design Guidelines & Anti-patterns

### UI Hard Constraints
- 每頁最多 1 個 H1
- 每頁最多 6 個段落
- 最多 2 個字型家族
- 最多 1 個強調色（禁止混用多個強調色）
- 資訊階層：Hero → Support → Detail → CTA

### Anti-patterns（禁止）
- 禁止浮動徽章（floating badges）
- 禁止以通用卡片版面作為主要內容結構
- 禁止將 dashboard 格線用於首頁
- 禁止超過 3 層視覺巢狀
- 禁止純色彩差異（需搭配圖示或文字標籤）
- 禁止不傳遞資訊的裝飾性插圖
- 禁止同一畫面出現視覺權重相同的多個 CTA
```

---

## 第 8 段：響應式行為

**目的**：定義斷點與響應式規則。必須採用 Mobile-first 做法。

**必填**：至少 3 個斷點（mobile、tablet、desktop）。

**範例**：
```markdown
## Responsive Behavior

### Breakpoints（Mobile-first）
- **xs**: < 480px（小螢幕手機）
- **sm**: ≥ 768px（平板）
- **md**: ≥ 1024px（筆電）
- **lg**: ≥ 1280px（桌機）
- **xl**: ≥ 1536px（寬螢幕）

### Rules
- Mobile-first CSS（min-width 媒體查詢）
- xs/sm 單欄，md+ 多欄
- 行動端觸控目標 ≥ 44×44px
- sm 以下導覽收合為漢堡選單 / 底部導覽列
```

---

### 寫明每個元件怎麼收合

只列斷點，看不出元件會變成什麼樣子。第 8 段要替每個橫跨多欄的元件寫一行：螢幕變窄時它變成什麼。

| 元件 | 寬 | 窄 |
|------|----|----|
| 導覽列 | 橫排連結 | 選單按鈕；目前所在頁仍看得到 |
| 資料表 | 全部欄位 | 指名的重點欄位；其餘點開才看 |
| 側邊欄 | 在內容旁邊 | 移到內容下方，或改成抽屜 |
| 按鈕列 | 排成一列 | 直排，主要動作在最前 |

寫明哪些東西被收起來、讀者怎麼打開。不得直接消失。

### 列出還沒定義的狀態

第 4 段通常只描述元件靜止時的樣子。每個可互動的元件，都要定義下列狀態，或列為**還沒定義**：載入中、沒有資料、表單錯誤、滑過、鍵盤焦點、停用。

AI 工具遇到還沒定義的狀態要提問，或標明是自己猜的；不得把自創的狀態說成設計的一部分。

---

## 第 9 段：Agent 提示參考

**目的**：設計意圖的精簡 AI 最佳化摘要。AI Agent 應先讀此段作快速定向，再查閱其他段落。

**必填欄位**：
- `style-summary`: 1–2 句設計意圖
- `key-constraints`: 最關鍵規則的條列清單
- `tone`: 設計帶給使用者的「感受」

**範例**：
```markdown
## Agent Prompt References

### Style Summary
深色、極簡、以資料為核心的介面。優先追求清晰的專業美學，而非裝飾。

### Key Constraints for AI Generation
- 一律使用語意 token 名稱（background、surface、accent），元件中禁止直接使用 hex 值
- 每頁只有 1 個 H1；段落 ≤ 6 個
- accent（#6366F1）是唯一允許的強調色
- 偏好文字勝於裝飾性元件；克制勝於複雜

### Tone
沉穩、自信、技術感。類似 Linear 或 Vercel dashboard 的美學。
```

---

## 語意色彩 Token

每個 DESIGN.md **必須**定義以下 5 個語意色彩 token。它們與框架無關，必須使用這些精確名稱。

| Token | 角色 | 對應範例 |
|-------|------|---------|
| `background` | 頁面 / App 背景 | `#0A0A0A`（深色）/ `#FFFFFF`（淺色）|
| `surface` | 卡片、面板、Modal | `#1A1A1A`（深色）/ `#F9FAFB`（淺色）|
| `primary-text` | 主要正文 | `#F5F5F5`（深色）/ `#111827`（淺色）|
| `muted-text` | 次要文字、placeholder | `#888888`（深色）/ `#6B7280`（淺色）|
| `accent` | CTA 按鈕、連結、強調 | `#6366F1`（靛藍範例）|

**規則**：
- Token 名稱為 kebab-case，必須完全相符
- 每個 token 必須定義 hex 值
- `accent` 必須是單一顏色，禁止多個強調色
- 延伸 token（error、warning、success）為選填，但必須遵循相同命名模式

---

## 字型角色

每個 DESIGN.md **必須**定義以下 4 個字型角色：

| 角色 | 大小 | 字重 | 行高 | 用途 |
|------|------|------|------|------|
| `display` | 48px+ | 700 | 1.1 | 英雄標題、展示文字 |
| `headline` | 24–32px | 600 | 1.3 | 段落標題、卡片標題 |
| `body` | 16px | 400 | 1.6 | 段落、主要內文 |
| `caption` | 12–14px | 400 | 1.4 | 標籤、Metadata、輔助文字 |

**規則**：
- 角色名稱為小寫，必須完全相符
- 4 個角色最多使用 2 個字型家族
- 字型大小為最小值，響應式縮放可接受
- `display` 和 `headline` 可共用一個字型家族；`body` 和 `caption` 共用另一個（或相同）

---

## 間距尺度

標準間距尺度以 8px 基礎格線，定義 7 個命名步驟：

| Token | 值 | 用途 |
|-------|-----|------|
| `space-1` | 4px | 圖示內距、緊湊元素 |
| `space-2` | 8px | 預設元素內距 |
| `space-3` | 16px | 元件內部間距 |
| `space-4` | 24px | 段落內距、Gutter |
| `space-5` | 32px | 元件之間 |
| `space-6` | 48px | 主要段落之間 |
| `space-8` | 64px | 頁面層級分隔 |

**規則**：
- 所有程式碼中的間距必須使用這些步驟 token，不得使用任意 px 值
- `space-7` 刻意跳過（直接跳到 space-8=64px 維持視覺節奏）
- 響應式調整仍須使用尺度步驟（如行動端用 space-4，桌面端用 space-6）

---

## UI 硬性約束

以下約束適用於本標準下生成的所有 UI。實作約束式提示：限制自由度可產生品質更高、更一致的 UI。

| 約束 | 規則 | 理由 |
|------|------|------|
| H1 數量 | 每頁最多 1 個 H1 | 清晰內容階層 |
| 段落數量 | 每頁最多 6 個段落 | 防止認知過載 |
| 字型家族 | 最多 2 個字型家族 | 視覺一致性 |
| 強調色 | 最多 1 個強調色 | 防止視覺噪音 |
| 巢狀深度 | 最多 3 層視覺巢狀 | 可讀性 |
| 資訊階層 | Hero → Support → Detail → CTA | 敘事結構 |
| 觸控目標 | 行動端最小 44×44px | 無障礙設計 |

---

## 反模式

以下 UI 模式為**禁止**。AI Agent 在生成前端程式碼或設計規格時必須拒絕這些模式。

| 反模式 | 說明 | 建議替代方案 |
|--------|------|------------|
| `floating-badge` | 與內容脫離的浮動徽章 | 行內標籤或狀態指示器 |
| `generic-card-layout` | 以完全相同的卡片堆疊作為主要內容 | 有清晰階層的多元內容結構 |
| `dashboard-grid-as-homepage` | 行銷首頁看起來像資料 dashboard | Hero → Support → CTA 敘事首頁 |
| `competing-ctas` | 同一畫面出現視覺權重相同的多個 CTA | 一個 primary CTA，零或一個 secondary CTA |
| `color-only-differentiation` | 僅用顏色傳達狀態或類別 | 搭配圖示、圖案或文字標籤 |
| `decorative-overload` | 不傳遞資訊的插圖或動畫 | 移除裝飾性元素；偏好功能性視覺 |
| `triple-nesting` | 視覺階層超過 3 層 | 攤平結構；以留白作分隔 |
| `rainbow-accents` | 多個強調 / 高亮色（紫色 CTA、橙色徽章、綠色標籤）| 單一強調色系統 |

每個 DESIGN.md 的第 7 段必須明確列出至少 5 個反模式。

---

## AI 味品味徵兆

> **狀態**：建議性（advisory），v1.2.0 新增。這些徵兆只產生**警告與建議，不是硬性失敗條件**。套用這份清單的工具或審查者，不得僅因某個徵兆就擋下建置、合併或交付。**誤判率尚未量測**；之後會以採用者的實際產出量測，在有數據之前，沒有任何徵兆會被升級為失敗條件。
>
> **緣起**：AI 助理產出的介面程式碼，常帶有一組容易辨認的表面習慣（發光漸層、永不停止的動態、什麼都沒說的徽章）。兩個公開專案 [heydamir/unslop](https://github.com/heydamir/unslop)（CC BY 4.0）與 [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui)（MIT）蒐集並修正這類習慣。本標準向它們借了兩個機制：一份程式找得出來的徵兆清單，以及一條區分「真實狀態」與「裝飾」的判準。以下全部為本標準自行撰寫，未複製任一專案的規則文字。

上方的[反模式](#反模式)描述 Agent 必須拒絕的結構性錯誤；這裡的徵兆不同，是原始碼或文案裡細小的局部症狀。每個徵兆都有穩定編號，方便專案討論、回報，或把它關掉。

**合法值從哪裡來。** 徵兆只說「超出允許集合的值」，不說集合是什麼。允許的間距、色彩與字重，一律以專案自己的 DESIGN.md（第 2、3、5 段）為準，由工具從那裡讀取。本標準不替任何徵兆寫死這些值。

### 程式找得出來的徵兆（T1–T8）

每個徵兆附一個參考樣式。樣式針對 CSS 與 Tailwind 風格的類名，除非標明 PCRE，否則適用 `grep -E`。它們是「該找什麼」的範例：使用其他樣式方案的專案應轉譯徵兆，保留編號與語意。樣式命中只是*候選*；回報前須先套用[真實狀態判準](#真實狀態判準)與該列的例外。

| 編號 | 徵兆 | 樣式要找什麼 | 參考樣式 | 例外 |
|------|------|--------------|----------|------|
| T1 | `gradient-text` | 以漸層填色的文字 | `bg-clip-text\|background-clip: *text` | 無；每個命中都回報 |
| T2 | `endless-decorative-motion` | 沒有狀態支撐、永遠重複的動畫 | `animate-(pulse\|bounce\|ping)\|animation[^;]*infinite` | 只在真實載入中或連線中狀態成立時才顯示的指示器 |
| T3 | `transition-all` | 對所有屬性都套用的 transition | `transition-all\|transition: *all` | 無；改為列出實際在動的屬性 |
| T4 | `off-scale-spacing` | 以原始數值寫成、且不在專案間距尺度上的間距 | `\b(m\|p\|gap(-[xy])?\|space-[xy])[trblxy]?-\[[0-9.]+(px\|rem)\]` | DESIGN.md 間距尺度內含的值 |
| T5 | `extreme-font-weight` | 字重 800 或 900 | `font-(extrabold\|black)\|font-weight: *[89]00` | DESIGN.md 字型角色所定義的字重 |
| T6 | `decorative-side-stripe` | 卡片或提示框單側的粗色條 | `border-[lr]-(4\|8)\b\|border-(left\|right): *[3-9]px` | 顏色由真實狀態值決定的色條 |
| T7 | `emoji-as-icon` | 在該放圖示的位置（按鈕、導覽項、標題、清單符號）使用 emoji 字元 | PCRE：`[\x{1F300}-\x{1FAF6}\x{2728}\x{26A1}\x{2B50}\x{2705}\x{274C}]` | 由使用者資料帶入的 emoji |
| T8 | `colored-glow` | 元素周圍的彩色柔光 | `shadow-(red\|orange\|amber\|yellow\|lime\|green\|emerald\|teal\|cyan\|sky\|blue\|indigo\|violet\|purple\|fuchsia\|pink\|rose)-[0-9]{2,3}\|box-shadow: *0 +0 +[0-9]+px` | DESIGN.md 元件樣式所定義的 focus ring |

**規則**：
- 編號固定。永不重排、不重用；退役的徵兆保留其編號。新徵兆取下一個空號。
- 每個發現都回報編號、檔案與行號，以便再次找到並計數。
- 工具讀不到原始碼時，該項檢查回報為**未執行**。「未執行」絕不能回報成「通過」。

### 需要人判斷的徵兆（J1–J5）

沒有程式能從原始碼文字可靠地判定這些徵兆。由審查者，或做審查的 AI Agent，結合產品脈絡來套用。

| 編號 | 徵兆 | 要問什麼 |
|------|------|----------|
| J1 | `stateless-badge` | 有沒有 NEW、AI、Beta 之類的徽章，其存在與任何真實狀態無關？永遠都在的徽章什麼都沒說。 |
| J2 | `delta-without-baseline` | 變化量（「+12%」、上升箭頭）有沒有寫出比較基準（上週、上一版）？沒有基準的變化只是裝飾。 |
| J3 | `non-neutral-admin-surface` | 在後台畫面中，表面是否被染色、發光或以漸層填滿，而不是中性色，導致顏色花在外框而不是狀態上？ |
| J4 | `stat-card-padding` | 統計卡除了標籤、數字、有來源的變化量之外，是否還塞了其他東西（多餘的圖示底座、沒有資料的迷你圖、重複標籤的說明文字）？ |
| J5 | `swap-the-name-copy` | 把產品名換成別的產品名，文案是否仍然成立？若成立，就是模板文案，沒有說到這個產品。 |

### 真實狀態判準

針對裝飾的規則，不能把承載資訊的東西刪掉。回報或修改任何元素之前，先用這條判準。

- **保留**因條件或資料而渲染的元素。例如：`{isLive && <Dot />}`、依 `status === "online"` 選用的類名、文字來自記錄欄位的徽章、由抓回的資料列 map 出來的清單。
- **視為裝飾**：無條件、以固定文字一律渲染的元素，例如直接寫在標記裡的「NEW」標籤。
- 判不準時，**保留**該元素，並把發現回報為「需要人決定」，而不是缺陷。

**受保護的元素。** 不論判準結果如何，以下元素絕不因品味徵兆而被刪除或弱化：表單標籤、`aria-*` 屬性與可及名稱、連結及其目標、多步驟流程中的步驟編號。

**修正可以做什麼。** 修正可以刪除裝飾元素，或把值換成專案 DESIGN.md 允許的值。修正不新增內容，也不發明來源裡沒有的數字。

### 嚴重度與回報

- 每個發現都是**警告**，絕不單獨決定通過或失敗。
- 回報 `id`、位置，以及一行說明為何回報。同一編號的重複命中應合併。
- 專案關閉某徵兆時（見下），該徵兆不被檢查，報告須原樣回報專案寫下的理由。

### 選用的 DESIGN.md 段落：`taste_off`

專案可在 DESIGN.md 的 9 個必要段落之後，加上 `taste_off` 段落，宣告某些徵兆不適用於本專案。此段落為選用；沒有它的 DESIGN.md 完全合規，此時所有徵兆都會被檢查。

```markdown
## taste_off

- T3: Every control uses the same shared motion helper; transitions are reviewed there.
- J3: This product is a marketing tool; the tinted surfaces are the brand.
```

**規則**：
- 每個條目格式為 `- <徵兆編號>: <理由>`。編號逐條列出；沒有「全部」，也沒有萬用字元。
- 每個條目**必須**附理由。理由為空的條目無效：工具將其回報為錯誤，並繼續檢查該徵兆。
- 本標準中不存在的編號無效，回報為錯誤，且不會關閉任何東西。
- 工具**不得檢查**列在 `taste_off` 的徵兆，並**必須原樣回報所述理由**，讓讀報告的人看得到該徵兆為何被略過。
- `taste_off` 絕不放寬[反模式](#反模式)、[UI 硬性約束](#ui-硬性約束)、上述受保護的元素，或無障礙要求。

---

## 選用擴充：Token 插值與結構化元件

> **狀態**：選用，試行中（v1.1.0 新增，2026-07-10）。**不會**取代上述強制的 9 段式結構，也不會取代經治理收斂後的 5 token／4 角色／7 步驟尺度——這是一層附加的、機器可解析的結構，供希望 DESIGN.md 本身就承載結構化 token 參照（而不只是敘述文字）的專案使用。省略此擴充的 DESIGN.md 仍完全合規。
>
> **緣起**：2026-07-10 針對 [DEC-029](https://github.com/VoltAgent/awesome-design-md) 上游（已從 4,385★ 成長到 99,219★，現已正式成為 Google Stitch 的 DESIGN.md 格式）的重新對齊審查發現：上游格式已演進出 YAML frontmatter 的 token 字典與 `{category.token}` 插值語法，外加結構化的 `components:` 綁定區塊——這些都是本標準原本只有敘述文字的段落所不具備的能力。本標準以選用擴充而非破壞性變更的方式採納，與本標準刻意採取的 5 token 治理收斂一致（目標**不是**增加 token，而是讓這 5 個 token *可被參照*）。

### Token 註冊表（YAML Frontmatter）

DESIGN.md 可選擇以一個 YAML frontmatter 區塊開頭，以機器可解析的鍵值形式宣告第 2／3／5 段的語意 token（以及第 4 段的圓角尺度），讓工具無須重新解析敘述文字就能解析 `{category.token}` 參照。

```yaml
---
colors:
  background: "#0A0A0A"
  surface: "#1A1A1A"
  primary-text: "#F5F5F5"
  muted-text: "#888888"
  accent: "#6366F1"
typography:
  display: { size: "48px", weight: 700, line-height: 1.1 }
  headline: { size: "24px", weight: 600, line-height: 1.3 }
  body: { size: "16px", weight: 400, line-height: 1.6 }
  caption: { size: "13px", weight: 400, line-height: 1.4 }
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  pill: "9999px"
spacing:
  sm: "8px"
  md: "24px"
  lg: "48px"
---
```

**規則**：
- frontmatter 的鍵（`colors`、`typography`、`rounded`、`spacing`）與第 2／3／5 段已定義的 token 詞彙一對一對應——此區塊是以可解析形式**重述**那些 token，不會引入新的 token。`colors` 的值必須與 5 個強制語意 token 相符（外加任何已在使用中的選填延伸 token）。
- frontmatter 為選用。沒有它的 DESIGN.md 仍然有效；需要插值支援的工具則要求必須有它。

### 插值語法

在敘述段落中（特別是第 4 段：元件樣式），以 `{category.token}` 參照 frontmatter 註冊表，而不是重述原始值：

```markdown
### Buttons
- **Primary**: `{colors.accent}` background, `{colors.background}` text, `{rounded.md}` radius, `{spacing.sm}` padding
```

**規則**：
- 語法為 `{category.token}`——category 對應 frontmatter 的頂層鍵，token 對應其下的鍵。
- 參照 frontmatter 中不存在的 category／token 屬於驗證錯誤，而不是靜默退回預設值。
- 插值是為了**文件／工具的清晰度**，不是執行期的樣板引擎——DESIGN.md 仍是靜態的規格檔。

### 結構化元件區塊（選用）

第 4 段（元件樣式）可選擇加入一個 `components:` 區塊，明確地把元件綁定到其 token 參照，以取代（或並列於）第 4 段範例中既有的敘述格式：

```yaml
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.background}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
```

**規則**：
- 每個值都必須是 `{category.token}` 參照——在 `components:` 內使用原始 hex／px 值屬反模式（違背集中管理 token 的目的）。
- 此區塊是對第 4 段敘述描述的補充，而非取代——採用此擴充的專案仍應為人類讀者填寫第 4 段的敘述欄位。

### 非目標（明確不從上游採納）

- **本標準不附帶 lint CLI**——上游生態系另有獨立的 `@google/design.md` npm 套件用於驗證；本標準不強制也不附帶特定的驗證器。專案可自行採用。
- **不提供框架特定的匯出格式**（React／Vue／CSS-in-JS 產生器）——依本標準的核心原則（語意化 token 命名、框架無關）維持框架無關。
- **不擴充 5／4／7 的 token 數量**——插值語法讓既有 token 可被參照，並不代表可以增加 token。治理收斂（token 越少 = AI 輸出越一致）的優先順序仍高於細緻度。

---

## DESIGN.md 檔案位置

DESIGN.md 必須放在**專案根目錄**，與 README.md 同層。

```
my-project/
├── README.md          ← 專案概覽（給人看）
├── DESIGN.md          ← 設計規格（給人 + AI Agent 看）
├── CLAUDE.md          ← AI 助理設定（如適用）
├── src/
│   └── ...
└── package.json
```

**規則**：
- 檔名：`DESIGN.md`（大小寫必須完全相符）
- 位置：僅在專案根目錄（不在 `docs/`、`src/` 或子目錄）
- 格式：使用 `##` 層級段落標題的 Markdown
- 版本：文件標頭包含版本欄位
- 更新政策：設計 token 變更時 DESIGN.md 必須同步更新；視為程式碼，而非文件

---

## 驗證清單

使用此清單驗證 DESIGN.md 是否符合本標準：

### 結構
- [ ] 全部 9 個段落依序存在
- [ ] 檔案位於專案根目錄（與 README.md 同層）
- [ ] 檔名精確為 `DESIGN.md`

### 色彩系統（第 2 段）
- [ ] 定義了全部 5 個語意 token：`background`、`surface`、`primary-text`、`muted-text`、`accent`
- [ ] 所有 token 都有 hex 值
- [ ] 只定義了 1 個強調色

### 字型系統（第 3 段）
- [ ] 定義了全部 4 個角色：`display`、`headline`、`body`、`caption`
- [ ] 最多使用 2 個字型家族
- [ ] 字型大小在指定範圍內

### 間距（第 5 段）
- [ ] 定義了全部 7 個間距步驟：space-1 到 space-8（無 space-7）
- [ ] 值符合 8px 基礎尺度

### 設計準則（第 7 段）
- [ ] 列出至少 4 條 UI 硬性約束
- [ ] 列出至少 5 個反模式
- [ ] 明確禁止 `floating-badge`、`generic-card-layout`、`dashboard-grid-as-homepage`

### Agent 提示參考（第 9 段）
- [ ] 風格摘要存在（1–2 句）
- [ ] 關鍵約束條列清單存在
- [ ] 氛圍（tone）已定義

### 品味徵兆（建議性——v1.2.0）
- [ ] 若專案使用 `taste_off`，每個條目都是 `- <編號>: <理由>`，且理由不為空
- [ ] `taste_off` 列出的每個編號都存在（T1–T8 或 J1–J5）；沒有萬用字元
- [ ] 發現以警告回報，附編號、檔案與行號；沒有任何一項被當成建置失敗
- [ ] 讀不到的原始碼回報為「未執行」，絕不回報為「通過」
- [ ] 沒有 `taste_off` **不算**合規失敗——它是選用的

### Token 插值擴充（選用——v1.1.0）
- [ ] 若使用 frontmatter token 註冊表，所有 `colors` 鍵皆與 5 個強制語意 token 相符
- [ ] 若使用 `{category.token}` 插值，每個參照都能解析到 frontmatter 條目（無懸空參照）
- [ ] 若使用 `components:` 區塊，每個值都是 `{category.token}` 參照（無原始 hex／px 值）
- [ ] 未採用此擴充**不算**合規失敗——它是選用的
