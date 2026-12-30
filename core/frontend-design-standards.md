# Frontend Design Standards

> **Language**: English | [繁體中文](../locales/zh-TW/core/frontend-design-standards.md) | [简体中文](../locales/zh-CN/core/frontend-design-standards.md)

**Version**: 1.3.0
**Applicability**: All projects with frontend user interfaces
**Scope**: universal
**References**: [DEC-029](https://github.com/VoltAgent/awesome-design-md) (awesome-design-md, MIT), DEC-030 (OpenAI Frontend Guide); inspired by [heydamir/unslop](https://github.com/heydamir/unslop) (CC BY 4.0) and [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui) (MIT) — mechanisms only; all rule text in this standard is original

---

## Purpose

This standard defines a machine-readable frontend design specification format (DESIGN.md) for AI-assisted development. It establishes the 9-section DESIGN.md structure, mandatory design token vocabulary, UI hard constraints, anti-pattern rejection rules, and a list of advisory "AI-look" taste signals with an opt-out mechanism.

The goal is to ensure AI agents produce consistent, high-quality UI across different runs by providing structured design constraints — not free-form style descriptions.

**Key Principles**:
- DESIGN.md as the single source of truth for design specifications
- Semantic token naming (framework-agnostic)
- Constraint-based prompting: fewer degrees of freedom = better UI quality
- Version-controlled alongside source code

---

## Table of Contents

1. [DESIGN.md Structure](#designmd-structure)
2. [Section 1: Visual Theme & Mood](#section-1-visual-theme--mood)
3. [Section 2: Color Palette](#section-2-color-palette)
4. [Section 3: Typography](#section-3-typography)
5. [Section 4: Component Styling](#section-4-component-styling)
6. [Section 5: Layout & Spacing](#section-5-layout--spacing)
7. [Section 6: Depth & Shadow System](#section-6-depth--shadow-system)
8. [Section 7: Design Guidelines & Anti-patterns](#section-7-design-guidelines--anti-patterns)
9. [Section 8: Responsive Behavior](#section-8-responsive-behavior)
10. [Section 9: Agent Prompt References](#section-9-agent-prompt-references)
11. [Semantic Color Tokens](#semantic-color-tokens)
12. [Typography Roles](#typography-roles)
13. [Spacing Scale](#spacing-scale)
14. [UI Hard Constraints](#ui-hard-constraints)
15. [Anti-patterns](#anti-patterns)
16. [AI-Look Taste Signals](#ai-look-taste-signals)
17. [Optional Extension: Token Interpolation & Structured Components](#optional-extension-token-interpolation--structured-components)
18. [DESIGN.md File Placement](#designmd-file-placement)
19. [Validation Checklist](#validation-checklist)

---

## DESIGN.md Structure

DESIGN.md is a Markdown file placed at the project root, serving as a machine-readable design specification. It uses structured Markdown that both humans and AI agents can read.

```
傳統方式：Figma 設計稿 → 人類開發者 → 程式碼
新方式：DESIGN.md → AI Agent → 程式碼

DESIGN.md = 給 AI 讀的設計規格書
  - 人類可讀（Markdown 格式）
  - AI 可消費（結構化純文字）
  - 版本控制友善（放在 repo 根目錄）
  - 與程式碼同步演進
```

### Required Sections

A complete DESIGN.md must contain all 9 sections in order:

| # | Section Key | Required | Description |
|---|-------------|----------|-------------|
| 1 | `visual-theme` | Yes | Overall style and mood definition |
| 2 | `color-palette` | Yes | Semantic color tokens with hex values |
| 3 | `typography` | Yes | Font families and typographic scale roles |
| 4 | `component-styling` | Yes | Visual rules for UI components |
| 5 | `layout-spacing` | Yes | Spacing scale and grid definition |
| 6 | `depth-shadow` | Yes | Elevation and shadow system |
| 7 | `design-guidelines` | Yes | Design rules and anti-pattern list |
| 8 | `responsive` | Yes | Breakpoints and responsive rules |
| 9 | `agent-prompt-refs` | Yes | AI-consumable design intent summary |

---

## Section 1: Visual Theme & Mood

**Purpose**: Defines the overall aesthetic intent of the product. AI agents use this as a high-level constraint when generating UI.

**Required Fields**:
- `theme`: One-line style descriptor (e.g., "Minimal, professional, data-dense")
- `mood`: Emotional quality (e.g., "Calm, focused, trustworthy")
- `inspiration`: Reference products or design movements (e.g., "Linear, Stripe dashboard")
- `dark-mode`: Whether dark mode is primary/secondary/unsupported

**Example**:
```markdown
## Visual Theme & Mood

- **Theme**: Minimal, professional, data-dense
- **Mood**: Calm, focused, trustworthy
- **Inspiration**: Linear app, Stripe dashboard
- **Dark Mode**: Primary (dark-first design)
```

---

## Section 2: Color Palette

**Purpose**: Defines the complete semantic color system. All colors are expressed as named semantic tokens — not raw hex values used directly in code.

**Required**: All 5 semantic tokens (see [Semantic Color Tokens](#semantic-color-tokens))

**Optional**: Extended tokens for states (error, warning, success, info), borders, overlays.

**Example**:
```markdown
## Color Palette

### Semantic Tokens (Required)
- **background**: `#0A0A0A` — Page background
- **surface**: `#1A1A1A` — Cards, panels, modals
- **primary-text**: `#F5F5F5` — Main body text
- **muted-text**: `#888888` — Secondary text, placeholders
- **accent**: `#6366F1` — CTA buttons, links, highlights

### Extended Tokens (Optional)
- **error**: `#EF4444`
- **warning**: `#F59E0B`
- **success**: `#10B981`
- **border**: `#2A2A2A`
```

---

## Section 3: Typography

**Purpose**: Defines font families and typographic role hierarchy. Constrains AI to use at most 2 font families.

**Required**: All 4 typographic role definitions (see [Typography Roles](#typography-roles))

**Constraint**: Maximum 2 font families (display + body). Using 3 or more is an anti-pattern.

**Example**:
```markdown
## Typography

### Font Families (max 2)
- **Display font**: Inter (headings, display text)
- **Body font**: Inter (same family, different weights acceptable)

### Typographic Scale
- **display**: 48px+, weight 700, line-height 1.1 — Hero titles
- **headline**: 24–32px, weight 600, line-height 1.3 — Section headings
- **body**: 16px, weight 400, line-height 1.6 — Main content
- **caption**: 12–14px, weight 400, line-height 1.4 — Labels, metadata
```

---

## Section 4: Component Styling

**Purpose**: Defines visual rules for common UI components (buttons, cards, inputs, badges).

**Required Fields**:
- Border radius scale
- Button variants (primary, secondary, ghost)
- Input field styling
- Card/surface styling

**Example**:
```markdown
## Component Styling

### Border Radius
- **sm**: 4px (small elements, badges)
- **md**: 8px (buttons, inputs)
- **lg**: 12px (cards, modals)
- **full**: 9999px (pill badges, avatars)

### Buttons
- **Primary**: `accent` background, `#FFFFFF` text, `md` radius
- **Secondary**: `surface` background, `primary-text` text, `md` radius, 1px border
- **Ghost**: Transparent background, `accent` text, no border

### Inputs
- Background: `surface`
- Border: 1px solid `border`
- Focus: 2px ring in `accent`
- Radius: `md`
```

---

## Section 5: Layout & Spacing

**Purpose**: Defines the spacing scale and grid system. Based on an 8px base grid with 7 defined step values.

**Required**: All 7 spacing steps from the standard scale (see [Spacing Scale](#spacing-scale))

**Example**:
```markdown
## Layout & Spacing

### Spacing Scale (8px base)
- **space-1**: 4px
- **space-2**: 8px
- **space-3**: 16px
- **space-4**: 24px
- **space-5**: 32px
- **space-6**: 48px
- **space-8**: 64px

### Grid
- **Columns**: 12-column grid
- **Gutter**: space-4 (24px)
- **Max content width**: 1280px
- **Page padding**: space-4 (24px) on mobile, space-6 (48px) on desktop
```

---

## Section 6: Depth & Shadow System

**Purpose**: Defines elevation layers using shadows. Creates visual hierarchy without color reliance.

**Required Fields**: At least 3 elevation levels.

**Example**:
```markdown
## Depth & Shadow System

- **elevation-0**: No shadow (flat, on-surface elements)
- **elevation-1**: `0 1px 2px rgba(0,0,0,0.4)` (subtle, cards at rest)
- **elevation-2**: `0 4px 8px rgba(0,0,0,0.3)` (dropdowns, tooltips)
- **elevation-3**: `0 8px 24px rgba(0,0,0,0.5)` (modals, dialogs)
- **elevation-4**: `0 16px 48px rgba(0,0,0,0.6)` (full-screen overlays)
```

---

## Section 7: Design Guidelines & Anti-patterns

**Purpose**: Explicit rules and forbidden UI patterns for AI agents. This section is the primary mechanism for constraint-based prompting.

**Required Sub-sections**:
1. UI hard constraints (≥4 rules)
2. Anti-pattern list (≥5 forbidden patterns)

See [UI Hard Constraints](#ui-hard-constraints) and [Anti-patterns](#anti-patterns) for standard lists.

**Example**:
```markdown
## Design Guidelines & Anti-patterns

### UI Hard Constraints
- Maximum 1 H1 per page
- Maximum 6 sections per page
- Maximum 2 font families
- Maximum 1 accent color (never mix multiple accent colors)
- Information hierarchy: Hero → Support → Detail → CTA

### Anti-patterns (Forbidden)
- No floating badges (浮動徽章)
- No generic card layout as primary content structure
- No dashboard grid as homepage
- No more than 3 levels of visual nesting
- No color-only differentiation (always pair with icon or label)
- No decorative illustrations that don't serve information
- No competing CTAs of equal visual weight on the same screen
```

---

## Section 8: Responsive Behavior

**Purpose**: Defines breakpoints and responsive rules. Mobile-first approach is required.

**Required Fields**: At least 3 breakpoints (mobile, tablet, desktop).

**Example**:
```markdown
## Responsive Behavior

### Breakpoints (Mobile-first)
- **xs**: < 480px (small phones)
- **sm**: ≥ 768px (tablets)
- **md**: ≥ 1024px (laptops)
- **lg**: ≥ 1280px (desktops)
- **xl**: ≥ 1536px (wide screens)

### Rules
- Mobile-first CSS (min-width media queries)
- Single column on xs/sm, multi-column on md+
- Touch targets ≥ 44×44px on mobile
- Navigation collapses to hamburger/bottom bar on sm and below
```

---

### Say How Each Component Collapses

A breakpoint list does not say what happens to a component. In Section 8, give each component that spans more than one column one line: what it becomes when the screen gets narrower.

| Component | Wide | Narrow |
|-----------|------|--------|
| Navigation | Horizontal links | Menu button; the current page stays visible |
| Data table | All columns | Named key columns; the rest open on tap |
| Side panel | Beside the content | Below the content, or a sheet |
| Button row | In one row | Stacked, main action first |

State what is hidden and how the reader gets to it. Nothing may simply disappear.

### List the States That Are Not Defined Yet

Section 4 usually describes a component at rest. For each interactive component, define these states or list them as **not defined yet**: loading, empty, form error, hover, keyboard focus, disabled.

An AI tool that meets an undefined state asks, or marks its choice as a guess. It does not present an invented state as part of the design.

---

## Section 9: Agent Prompt References

**Purpose**: A concise, AI-optimized summary of the design intent. AI agents should read this section first as a quick orientation before consulting other sections.

**Required Fields**:
- `style-summary`: 1–2 sentence design intent
- `key-constraints`: Bullet list of the most critical rules
- `tone`: How the design should "feel" to users

**Example**:
```markdown
## Agent Prompt References

### Style Summary
Dark, minimal, data-focused interface. Professional aesthetic prioritizing clarity over decoration.

### Key Constraints for AI Generation
- Always use semantic token names (background, surface, accent) — never raw hex in components
- Every page has exactly 1 H1; sections ≤ 6
- accent (#6366F1) is the only allowed emphasis color
- Prefer text over decorative components; restraint over complexity

### Tone
Calm, confident, technical. Similar to Linear or Vercel's dashboard aesthetic.
```

---

## Semantic Color Tokens

The following 5 semantic color tokens are **mandatory** in every DESIGN.md. They are framework-agnostic and must use these exact names.

| Token | Role | Maps To (Example) |
|-------|------|-------------------|
| `background` | Page/app background | `#0A0A0A` (dark) / `#FFFFFF` (light) |
| `surface` | Cards, panels, modals | `#1A1A1A` (dark) / `#F9FAFB` (light) |
| `primary-text` | Main body text | `#F5F5F5` (dark) / `#111827` (light) |
| `muted-text` | Secondary text, placeholders | `#888888` (dark) / `#6B7280` (light) |
| `accent` | CTA buttons, links, highlights | `#6366F1` (indigo example) |

**Rules**:
- Token names are kebab-case and must match exactly
- Every token must have a hex value defined
- `accent` must be a single color — multiple accent colors are forbidden
- Extended tokens (error, warning, success) are optional but must follow the same naming pattern

---

## Typography Roles

The following 4 typographic roles are **mandatory** in every DESIGN.md:

| Role | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| `display` | 48px+ | 700 | 1.1 | Hero titles, splash text |
| `headline` | 24–32px | 600 | 1.3 | Section headings, card titles |
| `body` | 16px | 400 | 1.6 | Paragraphs, main content |
| `caption` | 12–14px | 400 | 1.4 | Labels, metadata, helper text |

**Rules**:
- Role names are lowercase and must match exactly
- Maximum 2 font families across all 4 roles
- Font sizes are minimum values; responsive scaling is permitted
- `display` and `headline` may share one font family; `body` and `caption` share another (or the same)

---

## Spacing Scale

The standard spacing scale uses an 8px base grid with 7 named steps:

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Icon padding, tight elements |
| `space-2` | 8px | Default element padding |
| `space-3` | 16px | Component internal spacing |
| `space-4` | 24px | Section padding, gutters |
| `space-5` | 32px | Between components |
| `space-6` | 48px | Between major sections |
| `space-8` | 64px | Page-level separation |

**Rules**:
- All spacing in code must use these step tokens, not arbitrary pixel values
- `space-7` is intentionally skipped (jump to space-8 = 64px maintains visual rhythm)
- Responsive adjustments must still use scale steps (e.g., mobile uses space-4, desktop uses space-6)

---

## UI Hard Constraints

These constraints apply to every UI generated under this standard. They implement constraint-based prompting: limiting degrees of freedom produces higher-quality, more consistent UI.

| Constraint | Rule | Rationale |
|-----------|------|-----------|
| H1 count | Maximum 1 H1 per page | Clear content hierarchy |
| Section count | Maximum 6 sections per page | Prevents cognitive overload |
| Font families | Maximum 2 font families | Visual coherence |
| Accent colors | Maximum 1 accent color | Prevents visual noise |
| Nesting depth | Maximum 3 levels of visual nesting | Readability |
| Information hierarchy | Hero → Support → Detail → CTA | Narrative structure |
| Touch targets | Minimum 44×44px on mobile | Accessibility |

---

## Anti-patterns

The following UI patterns are **forbidden**. AI agents must reject these patterns when generating frontend code or design specifications.

| Anti-pattern | Description | Preferred Alternative |
|-------------|-------------|----------------------|
| `floating-badge` | Badges that float disconnected from content | Inline labels or status indicators |
| `generic-card-layout` | Identical cards with no differentiation stacked as primary content | Varied content structures with clear hierarchy |
| `dashboard-grid-as-homepage` | Marketing homepage that looks like a data dashboard | Narrative homepage with Hero → Support → CTA structure |
| `competing-ctas` | Multiple CTAs of equal visual weight on the same screen | One primary CTA, one or zero secondary CTAs |
| `color-only-differentiation` | Using only color to convey state or category | Pair color with icon, pattern, or text label |
| `decorative-overload` | Illustrations or animations that don't convey information | Remove decorative elements; prefer functional visuals |
| `triple-nesting` | Visual hierarchy deeper than 3 levels | Flatten structure; use whitespace for separation |
| `rainbow-accents` | Multiple accent/highlight colors (purple CTA, orange badge, green tag) | Single accent color system |

Minimum required: at least 5 anti-patterns must be explicitly listed in every DESIGN.md's Section 7.

---

## AI-Look Taste Signals

> **Status**: Advisory, added v1.2.0. These signals produce **warnings and suggestions, not hard failures**. A tool or reviewer applying them must not block a build, a merge or a delivery on a signal alone. **The false-positive rate has not been measured yet**; it will be measured on real adopter output, and until that data exists no signal is promoted to a failure condition.
>
> **Origin**: Interface code produced by AI assistants tends to carry a recognisable set of surface habits (glowing gradients, motion that never stops, badges that say nothing). Two public projects, [heydamir/unslop](https://github.com/heydamir/unslop) (CC BY 4.0) and [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui) (MIT), collect such habits and fix them. This standard borrows two mechanisms from them: a list of signals that a program can find, and a test that separates a real status from decoration. Everything below is written for this standard; no rule text is copied from either project.

The [Anti-patterns](#anti-patterns) above describe structural mistakes that agents must reject. The signals here are different: they are small, local symptoms in source code or copy. Each one has a stable id so a project can discuss it, report it, or switch it off.

**Where the legal values come from.** A signal says "a value outside the allowed set"; it never says what the set is. The allowed spacing steps, colors and font weights are whatever the project's own DESIGN.md defines (Sections 2, 3 and 5). A tool reads them from there. This standard does not fix any of those values for a signal.

### Signals a Program Can Find (T1–T8)

Each signal has a reference pattern. The patterns target CSS and Tailwind-style class names and are meant for `grep -E` unless marked PCRE. They are examples of **what to look for**: a project on another styling approach should translate the signal, keeping the id and the meaning. A pattern hit is a *candidate*; apply the [Real-State Test](#real-state-test) and the listed exception before reporting it.

| Id | Signal | What the pattern looks for | Reference pattern | Exception |
|----|--------|----------------------------|-------------------|-----------|
| T1 | `gradient-text` | Text filled with a gradient | `bg-clip-text\|background-clip: *text` | None; report every hit |
| T2 | `endless-decorative-motion` | An animation that repeats forever with no state behind it | `animate-(pulse\|bounce\|ping)\|animation[^;]*infinite` | Loading or live indicators shown only while a real pending or live state holds |
| T3 | `transition-all` | A transition on every property | `transition-all\|transition: *all` | None; list the properties actually animated instead |
| T4 | `off-scale-spacing` | A spacing value written as a raw number that is not on the project's spacing scale | `\b(m\|p\|gap(-[xy])?\|space-[xy])[trblxy]?-\[[0-9.]+(px\|rem)\]` | A value the DESIGN.md spacing scale contains |
| T5 | `extreme-font-weight` | Font weight 800 or 900 | `font-(extrabold\|black)\|font-weight: *[89]00` | A weight the DESIGN.md typography roles define |
| T6 | `decorative-side-stripe` | A thick colored bar on one edge of a card or alert | `border-[lr]-(4\|8)\b\|border-(left\|right): *[3-9]px` | A stripe whose color is chosen by a real status value |
| T7 | `emoji-as-icon` | An emoji character used where an icon belongs (button, nav item, heading, list marker) | PCRE: `[\x{1F300}-\x{1FAF6}\x{2728}\x{26A1}\x{2B50}\x{2705}\x{274C}]` | Emoji that arrive as user data |
| T8 | `colored-glow` | A soft colored halo around an element | `shadow-(red\|orange\|amber\|yellow\|lime\|green\|emerald\|teal\|cyan\|sky\|blue\|indigo\|violet\|purple\|fuchsia\|pink\|rose)-[0-9]{2,3}\|box-shadow: *0 +0 +[0-9]+px` | A focus ring that the DESIGN.md component styling defines |

**Rules**:
- Ids are stable. They are never renumbered or reused; a retired signal keeps its id reserved. New signals take the next free number.
- A finding is reported with its id, the file and the line, so it can be found again and counted.
- A tool that cannot read the source reports the check as **not run**. "Not run" is never reported as "passed".

### Signals That Need a Person's Judgment (J1–J5)

No program can decide these reliably from source text. A reviewer, or an AI agent doing a review pass, applies them with the context of the product.

| Id | Signal | What to ask |
|----|--------|-------------|
| J1 | `stateless-badge` | Is there a badge such as NEW, AI or Beta whose presence does not depend on any real status? A badge that is always there says nothing. |
| J2 | `delta-without-baseline` | Does a change figure ("+12%", an up arrow) say what it is compared against (last week, last release)? A change with no baseline is a decoration. |
| J3 | `non-neutral-admin-surface` | In an admin or back-office screen, are the surfaces tinted, glowing or gradient-filled instead of neutral, so that color is spent on chrome and not on state? |
| J4 | `stat-card-padding` | Does a statistic card carry more than a label, a number and a sourced change figure (extra icon chips, sparklines with no data, captions that repeat the label)? |
| J5 | `swap-the-name-copy` | If the product name is replaced with another product's name, does the copy still read as true? If yes, it is template copy and says nothing about this product. |

### Real-State Test

A rule about decoration must not remove something that carries information. Use this test before reporting or changing any element.

- **Keep** an element that is rendered because of a condition or a piece of data. Examples: `{isLive && <Dot />}`, a class chosen by `status === "online"`, a badge whose text comes from a record field, a list built by mapping over fetched rows.
- **Treat as decoration** an element that is rendered unconditionally with fixed text, such as a "NEW" tag written directly in the markup.
- When it is unclear, the element is **kept** and the finding is reported as "needs a person to decide" rather than as a defect.

**Protected elements.** These are never removed or weakened because of a taste signal, whatever the test says: form labels, `aria-*` attributes and accessible names, links and their targets, and step numbers in a multi-step flow.

**What a fix may do.** A fix may remove a decorative element or replace a value with one the project's DESIGN.md allows. It does not add new content, and it does not invent figures that are not in the source.

### Severity and Reporting

- Every finding is a **warning**. It never decides pass or fail by itself.
- Report `id`, location, and one line saying why it was reported. Group repeated hits of one id.
- When a project has switched a signal off (see below), the signal is not checked, and the report echoes the project's stated reason unchanged.

### Optional DESIGN.md Section: `taste_off`

A project may declare that some signals do not apply to it by adding a `taste_off` section to DESIGN.md, after the 9 required sections. The section is optional; a DESIGN.md without it is fully compliant, and then every signal is checked.

```markdown
## taste_off

- T3: Every control uses the same shared motion helper; transitions are reviewed there.
- J3: This product is a marketing tool; the tinted surfaces are the brand.
```

**Rules**:
- Each entry is `- <signal id>: <reason>`. Ids are listed one at a time; there is no "all" and no wildcard.
- Every entry **must** carry a reason. An entry with an empty reason is invalid: the tool reports it as an error and keeps checking that signal.
- An id that does not exist in this standard is invalid and is reported as an error; it switches nothing off.
- A tool **must not check** a signal listed in `taste_off`, and **must report the stated reason verbatim**, so the reader of the report sees why a signal was skipped.
- `taste_off` never relaxes the [Anti-patterns](#anti-patterns), the [UI Hard Constraints](#ui-hard-constraints), the protected elements above, or accessibility requirements.

---

## Optional Extension: Token Interpolation & Structured Components

> **Status**: Optional, Trial (added v1.1.0, 2026-07-10). Does **not** replace the mandatory 9-section structure or the governance-collapsed 5-token/4-role/7-step scales above — this is an additive machine-parseable layer for projects that want DESIGN.md itself to carry structured token references, not just prose. A DESIGN.md that omits this extension is still fully compliant.
>
> **Origin**: 2026-07-10 re-alignment review of [DEC-029](https://github.com/VoltAgent/awesome-design-md)'s upstream (grown from 4,385★ to 99,219★ and now officially the Google Stitch DESIGN.md format) found the upstream format evolved YAML frontmatter token dictionaries and `{category.token}` interpolation syntax, plus a structured `components:` binding block — capabilities this standard's original prose-only sections did not have. Adopted as an opt-in extension rather than a breaking change, consistent with this standard's deliberate 5-token governance collapse (adding more tokens is *not* the goal; making the 5 tokens *referenceable* is).

### Token Registry (YAML Frontmatter)

A DESIGN.md may optionally begin with a YAML frontmatter block declaring the semantic tokens from Sections 2/3/5 (and Section 4's border-radius scale) in machine-parseable key-value form, so tooling can resolve `{category.token}` references without re-parsing prose.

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

**Rules**:
- The frontmatter keys (`colors`, `typography`, `rounded`, `spacing`) map 1:1 to the token vocabularies already defined in Sections 2/3/5 — this block **restates** those tokens in parseable form, it does not introduce new ones. `colors` values must match the 5 mandatory semantic tokens (plus any optional extended tokens already in use).
- Frontmatter is optional. A DESIGN.md without it is still valid; tooling that wants interpolation support requires it.

### Interpolation Syntax

Within the prose sections (particularly Section 4: Component Styling), `{category.token}` references the frontmatter registry instead of restating raw values:

```markdown
### Buttons
- **Primary**: `{colors.accent}` background, `{colors.background}` text, `{rounded.md}` radius, `{spacing.sm}` padding
```

**Rules**:
- Syntax is `{category.token}` — category matches a frontmatter top-level key, token matches a key within it.
- A reference to a category/token not present in frontmatter is a validation error, not a silent fallback.
- Interpolation is for **documentation/tooling clarity**, not a runtime templating engine — DESIGN.md remains a static specification file.

### Structured Components Block (Optional)

Section 4 (Component Styling) may optionally include a `components:` block that binds a component to its token references explicitly, instead of (or alongside) the prose format already in Section 4's example:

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

**Rules**:
- Every value must be a `{category.token}` reference — raw hex/px values inside `components:` are an anti-pattern (defeats the purpose of centralizing tokens).
- This block is additive to, not a replacement for, Section 4's prose description — projects using this extension should still fill Section 4's prose fields for human readers.

### Non-goals (explicitly not adopted from upstream)

- **No lint CLI bundled with this standard** — the upstream ecosystem has a separate `@google/design.md` npm package for validation; this standard does not mandate or bundle a specific validator. Projects may adopt one independently.
- **No framework-specific export formats** (React/Vue/CSS-in-JS generators) — stays framework-agnostic per this standard's Key Principles (semantic token naming, framework-agnostic).
- **No expansion of the 5/4/7 token counts** — the interpolation syntax makes the existing tokens referenceable; it is not licence to add more tokens. Governance collapse (fewer tokens = more consistent AI output) remains the priority over granularity.

---

## DESIGN.md File Placement

DESIGN.md must be placed at the **project root directory**, at the same level as README.md.

```
my-project/
├── README.md          ← project overview (for humans)
├── DESIGN.md          ← design specification (for humans + AI agents)
├── CLAUDE.md          ← AI assistant config (if applicable)
├── src/
│   └── ...
└── package.json
```

**Rules**:
- File name: `DESIGN.md` (exact casing)
- Location: Project root only (not in `docs/`, `src/`, or subdirectories)
- Format: Markdown with section headers using `##` level
- Version: Include a version field in the document header
- Update policy: DESIGN.md must be updated when design tokens change; treat it as code, not documentation

---

## Validation Checklist

Use this checklist to verify a DESIGN.md is compliant with this standard:

### Structure
- [ ] All 9 sections present in correct order
- [ ] File located at project root (same level as README.md)
- [ ] File named exactly `DESIGN.md`

### Color Palette (Section 2)
- [ ] All 5 semantic tokens defined: `background`, `surface`, `primary-text`, `muted-text`, `accent`
- [ ] All tokens have hex values
- [ ] Exactly 1 accent color defined

### Typography (Section 3)
- [ ] All 4 roles defined: `display`, `headline`, `body`, `caption`
- [ ] Maximum 2 font families used
- [ ] Font sizes within specified ranges

### Spacing (Section 5)
- [ ] All 7 spacing steps defined: space-1 through space-8 (no space-7)
- [ ] Values match the 8px base scale

### Design Guidelines (Section 7)
- [ ] At least 4 UI hard constraints listed
- [ ] At least 5 anti-patterns listed
- [ ] `floating-badge`, `generic-card-layout`, `dashboard-grid-as-homepage` are explicitly forbidden

### Agent Prompt References (Section 9)
- [ ] Style summary present (1–2 sentences)
- [ ] Key constraints bullet list present
- [ ] Tone defined

### Taste Signals (Advisory — v1.2.0)
- [ ] If the project uses `taste_off`, every entry is `- <id>: <reason>` with a non-empty reason
- [ ] Every id listed in `taste_off` exists (T1–T8 or J1–J5); none is a wildcard
- [ ] Findings are reported as warnings with id, file and line; none is treated as a build failure
- [ ] An unreadable source is reported as "not run", never as "passed"
- [ ] Absence of `taste_off` is **not** a compliance failure — it is optional

### Token Interpolation Extension (Optional — v1.1.0)
- [ ] If frontmatter token registry is used, all `colors` keys match the 5 mandatory semantic tokens
- [ ] If `{category.token}` interpolation is used, every reference resolves to a frontmatter entry (no dangling references)
- [ ] If `components:` block is used, every value is a `{category.token}` reference (no raw hex/px values)
- [ ] Absence of this extension is **not** a compliance failure — it is optional
