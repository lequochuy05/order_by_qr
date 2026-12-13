# QROS — Final Design System Consolidation Report (Sections 5.1–5.4)

**Date:** 2026-12-13  
**Scope:** Full consolidation across QROS CSS design tokens, React frontend (`frontend/src/**`), Knowledge tokens (`docs/knowledge/02-design/figma-tokens.json` & `docs/knowledge/KNOWLEDGE_HUB.md`), and Figma file `ECZUd4VgUKBkklE2qMesOV` (`Design System` + `Design System 2`).  
**Reference baseline:** Section 5 (`5.1–5.4`) of `design-system-sync-report.md` (kept untouched).

---

## 1. Executive Summary

All four recommendations of Section 5 (`5.1–5.4`) have been implemented and verified across code, design documentation tokens, and Figma:

1. **5.1 Color Token Consolidation:** All 8 off-brand hex colors identified in the audit (`#525252`, `#494a44`, `#bfa87a`, `#4f7a5a`, `#e08b4f`, `#d95326`, `#f97316`, `#ef4444`) were analyzed by semantic role and replaced with unified CSS custom properties (`--qros-muted`, `--qros-chart-neutral`, `--qros-chart-series-1..8`), updated print-safe HTML equivalents (`#9A2E0D`, `#C4471A`), and Light/Dark variable parity.
2. **5.2 Hard-coded Brand Color Elimination:** Repeated hardcoded colors (`#e4e3c4`, `#b7d633`, `#fdece7`, `#ffffff`, `#fbf5e6`, `#17482a`, `#0f3720`, `#102016`, `#162a1d`, `#e7e2d3`, `#fbf5dd`, `#efe8d5`, `#22c55e`, `#fee2e2`, `#b91c1c`, `#dc2626`, `#1f1714`) were consolidated into semantic `--qros-*` tokens while adding explicit Light/Dark guardrails (`--qros-forest-hover`, `--qros-forest-deep`, `--qros-cream-fixed`, `--qros-on-dark`) so Dark mode never breaks invariant dark surfaces or hero illustrations.
3. **5.3 Unified Design Token Scale:** `tokens.css`, `figma-tokens.json`, and Figma collections (`QROS Primitives`, `QROS Semantic`, `QROS Layout`) now share one unified scale for spacing, border radius (`12/16/20/24/28/999px`), border widths, shadows (Light & Dark), z-index (`1..125`), typography (`10..48px`), weights, tracking, icon sizes, motion durations, and breakpoints (including responsive media query alignment in `admin-shell.css` and `auth.css`).
4. **5.4 Shared Component Consolidation:** Added canonical shared UI primitives in `frontend/src/shared/ui/` (`DataTable`, `FilterChip`/`FilterChipGroup`, `SegmentedTabs`, `StatusBadge`), standardized component consistency (`CheckboxCard` `forest` tone, `StatusModal` 44px close button, `SaveButton` `size="md"|"lg"`, `EmptyState` `description`/`compact`), refactored 8 feature/entity consumer components without breaking props, and unified 13 Component Sets (75 variants) in Figma with alpha-aware Light/Dark variable bindings.

---

## 2. Old → New Token Mapping

### 2.1 Section 5.1 — Off-Brand Hex Mapping (8 Hexes)

| Old Hex | Original Location(s) | Semantic Role | Unified Token / Replacement (Light \| Dark) | Notes |
|---|---|---|---|---|
| `#525252` | `RevenueStats.jsx` | Neutral chart stroke / grid line | `--qros-chart-neutral` (`#55624f` \| `#a6b9a8`) / `QROS_CHART_THEME.neutralStroke` | Reuses muted sage role with Dark contrast parity |
| `#494a44` | `ComboCard.jsx`, `VoucherTicketCard.jsx` | Inactive/paused badge ink | `var(--qros-muted)` (`#55624f` \| `#a6b9a8`) | Replaced via shared `StatusBadge` / semantic CSS token |
| `#bfa87a` | `StaffStats.jsx`, `TopDishesStats.jsx` | Chart series #4 | `--qros-chart-series-4` (`#e07a3a` \| `#f59e0b`) | Defined as dedicated chart series token in `chartTheme.js` & Figma |
| `#4f7a5a` | `StaffStats.jsx`, `TopDishesStats.jsx` | Chart series #5 | `--qros-chart-series-5` (`#2e6f46` \| `#34d399`) | Distinct forest/emerald chart series for multi-series legibility |
| `#e08b4f` | `StaffStats.jsx`, `TopDishesStats.jsx` | Chart series #6 | `--qros-chart-series-6` (`#d9a726` \| `#fbbf24`) | Distinct amber/gold chart series (`series-4/5/6/7/8` complete palette) |
| `#d95326` | `StaffStats.jsx`, `TopDishesStats.jsx` | Chart series #2 (brand orange variant) | `--qros-chart-series-2` / `--qros-chart-accent` (`#c4471a` \| `#e86b3b`) | Merged to canonical brand orange chart accent |
| `#f97316` | `invoiceGenerator.js` | Standalone HTML print CTA button | `#C4471A` (print CSS literal matching `--qros-orange`) | Standalone print popup lacks app stylesheet; aligned hex + documented comment |
| `#ef4444` | `invoiceGenerator.js` | Cancelled item note in print HTML | `#9A2E0D` (print CSS literal matching `--qros-danger-ink`) | Higher WCAG AA contrast on white receipt paper |

### 2.2 Section 5.2 — Repeated Hardcoded Color Consolidation

| Old Hardcoded Value | Occurrences / Files | Unified CSS Token (Light \| Dark) | Figma Semantic Variable |
|---|---|---|---|
| `#e4e3c4` | `CustomerMenuHeader.jsx`, `CustomerMenuSkeleton.jsx`, `MenuCard.jsx`, `OrderSuccessOverlay.jsx`, `ChatMessages.jsx` | `--qros-skeleton-bg` (`#e4e3c4` \| `#243d2d`) | `bg/skeleton` |
| `#b7d633` | `ComboCard.jsx`, `InventoryGrid.jsx`, `InventoryManagement.jsx`, `ServiceRequestCard.jsx` | `--qros-lime` (`#c3d62f` invariant) | `bg/accent` / `lime/400` |
| `#fdece7` | `ComboCard.jsx`, `InventoryGrid.jsx`, `ServiceRequestCard.jsx`, `VoucherManagement.jsx` | `--qros-soldout-bg` (`#fdecea` \| `#3b1c1a`) | `status/danger-bg` |
| `#efe8d5` / `#08170e` | `CustomerMenu.jsx`, `CustomerMenuSkeleton.jsx` | `--qros-backdrop-page` (`#efe8d5` \| `#08170e`) | `bg/backdrop-page` |
| `#e7e2d3` / `#e6e0cf` / `#cfd1ce` / `#2e322f` | `ComboCard.jsx`, `VoucherTicketCard.jsx` | `--qros-surface-muted` (`#e7e2d3` \| `#22382a`) | `bg/surface-muted` |
| `#fbf5dd` | `InventoryManagement.jsx` | `--qros-warning-bg` (`#fbf5dd` \| `#3d3112`) | `bg/warning-soft` / `status/warning-bg` |
| `#22c55e` | `CustomerMenuHeader.jsx` | `--qros-status-online` (`#22c55e` \| `#4ade80`) | Mapped in CSS & `figma-tokens.json` |
| `#fee2e2` / `#b91c1c` / `#dc2626` | `admin-shell.css` | `--qros-status-offline-bg/ink/dot` (Light & Dark) | Mapped in CSS & `figma-tokens.json` |
| `#1f1714` | `admin-shell.css` | `--qros-toast-error-bg-dark` (`#1f1714`) | Mapped in CSS & `figma-tokens.json` |
| `#0f3720` / `#102016` | `AdminSidebar.jsx`, `DashboardOverview.jsx`, `OrderSuccessOverlay.jsx` | `--qros-forest-hover` (`#0f3720`), `--qros-forest-deep` (`#102016`) | Guardrail primitives (`forest/hover`, `forest/950`) preventing `.dark` lime inversion |
| `#fbf5e6` (fixed on green) | `CustomerMenuHeader.jsx`, `OrderSuccessOverlay.jsx`, `PromoBanner.jsx` | `--qros-cream-fixed` (`#fbf5e6`) | `cream/50` fixed on invariant forest banners |
| `#ffffff` (text on dark/CTA) | `admin-shell.css`, `admin-pages.css`, `admin-mobile.css`, `RevenueStats.jsx` | `--qros-on-dark` (`#ffffff`) | `text/on-dark` |

### 2.3 Section 5.3 — Unified Scale Tokens (`tokens.css` + `QROS Layout` + `figma-tokens.json`)

| Category | Unified Tokens & Exact Values |
|---|---|
| **Spacing** | `--qros-space-xs` (`8px`), `--qros-space-sm` (`12px`), `--qros-space-md` (`16px`), `--qros-space-lg` (`24px`), `--qros-space-xl` (`32px`), `--qros-space-2xl` (`48px`) |
| **Border Radius (6-step)** | `--qros-radius-sm` (`12px`, `radius/input`), `--qros-radius-md` (`16px`, `radius/md`), `--qros-radius-lg` (`20px`, `radius/card`), `--qros-radius-xl` (`24px`, `radius/panel`), `--qros-radius-2xl` (`28px`, `radius/tray`), `--qros-radius-pill` (`999px`, `radius/pill`) |
| **Borders & Ring** | `--qros-border-1` (`1px`), `--qros-border-1-5` (`1.5px`), `--qros-border-2` (`2px`), `--qros-ring-width` (`3px`), `--qros-ring-focus` (`rgba(195, 214, 47, 0.45)`), `--qros-ring-error` (`rgba(196, 71, 26, 0.15)`) |
| **Sizing / Touch** | `--qros-touch-min` (`44px`), `--qros-btn-primary-h` (`52px`) |
| **Elevation / Shadow** | `--qros-shadow-sm`, `--qros-shadow-card`, `--qros-shadow-floating` (consolidated from `Floating` 14% & `KpiHover` 10% -> `12%` Light / Dark black shadow), `--qros-shadow-toast`, `--qros-shadow-cta`, `--qros-shadow-sheet`, `--qros-modal-shadow`, `--qros-offline-shadow` |
| **Z-Index** | `--qros-z-base` (`1`), `--qros-z-raised` (`10`), `--qros-z-sticky` (`20`), `--qros-z-header` (`30`), `--qros-z-sidebar` (`40`), `--qros-z-modal` (`50`), `--qros-z-overlay` (`70`), `--qros-z-drawer` (`125`) |
| **Typography Scale** | `--qros-text-micro` (`10px`), `--qros-text-caption` (`11px`), `--qros-text-xs` (`12px`), `--qros-text-compact` (`13px`), `--qros-text-sm` (`14px`), `--qros-text-base` (`16px`), `--qros-text-cta` (`17px`), `--qros-text-price` (`20px`), `--qros-text-script` (`24px`), `--qros-text-page` (`28px`), `--qros-text-section` (`32px`), `--qros-text-kpi` (`34px`), `--qros-text-hero` (`48px`) |
| **Weights & Tracking** | `--qros-weight-regular` (`400`), `medium` (`500`), `semibold` (`600`), `bold` (`700`), `extrabold` (`800`), `black` (`900`); `--qros-tracking-tight` (`-0.02em`), `display` (`0.02em`), `cta` (`0.06em`), `label` (`0.14em`) |
| **Icons & Motion** | `--qros-icon-sm/md/lg/xl` (`16/18/24/40px`); `--qros-duration-fast/pop/bump/stagger/fade/shimmer` (`150/250/300/350/400/1400ms`) |
| **Breakpoints** | Canonical scale `420px` (xs) / `640px` (sm) / `768px` (md) / `860px` (admin-mobile) / `1024px` (lg) / `1200px` (xl); aligned `@media (max-width: 1180px)` → `1199px` in `admin-shell.css` and `@media (max-width: 900px)` → `860px` in `auth.css` |

---

## 3. Codebase Changes & Refactored Components (43 Modified + 4 Created)

### 3.1 New Shared UI Primitives (`frontend/src/shared/ui/`)

1. **`frontend/src/shared/ui/DataTable.jsx`** — Unified table container (`surface`: `'tray' | 'card' | 'elevated'`, optional header/action slot, standardized column headers, cell spacing, `'spinner' | 'skeleton'` loading states, integrated `EmptyState`, optional `mobileContent`, optional footer + `PaginationControls`).
2. **`frontend/src/shared/ui/FilterChip.jsx`** — Unified `FilterChip` and `FilterChipGroup` supporting `'forest' | 'orange' | 'neutral'` tones, count pills, hover/focus-visible/disabled states, `aria-pressed`, and keyboard arrow navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
3. **`frontend/src/shared/ui/SegmentedTabs.jsx`** — Accessible segmented tab switcher (`role="tablist"` / `role="tab"`, `aria-selected`, Arrow key navigation, focus-visible ring).
4. **`frontend/src/shared/ui/StatusBadge.jsx`** — Standardized status pill supporting `'lime' | 'forest' | 'orange' | 'danger' | 'warning' | 'info' | 'neutral'` tones (`sm` / `md` sizing) aligned with Light & Dark tokens.

All four primitives are exported via the Public API barrel `frontend/src/shared/ui/index.js`.

### 3.2 Component Consistency & Consumer Refactors (Section 5.4)

- **`CheckboxCard.jsx`:** Standardized canonical `tone = 'forest'` while retaining `'indigo'` and `'primary'` keys mapped to `FOREST_TONE` for non-breaking backwards compatibility.
- **`StatusModal.jsx`:** Standardized close button size from `h-9 w-9` (`36px`) to `h-11 w-11` (`44px`), matching `ConfirmModal.jsx` and `--qros-touch-min`.
- **`SaveButton.jsx`:** Added `size = 'md' | 'lg'` (`44px` vs `52px`) while preserving default CTA height (`'lg'` / `52px`).
- **`EmptyState.jsx`:** Added `description` and `compact` props for table/panel reuse.
- **Refactored Consumer Components (APIs/props & behaviors preserved):**
  - `OrderHistoryTable.jsx` & `OrderHistoryRow.jsx` → migrated to `DataTable` + `StatusBadge`.
  - `InvoiceHistoryTable.jsx` → migrated to `DataTable` + `StatusBadge`.
  - `TopDishesTableSection.jsx` → migrated to `DataTable` + `PaginationControls` (removed custom Prev/Next pagination).
  - `BomRecipeTable.jsx` → migrated to `DataTable` + `StatusBadge`.
  - `ManagementHeader.jsx` → refactored count badge pill with `StatusBadge`.
  - `TableBoardToolbar.jsx` & `ServiceRequestFilters.jsx` → adopted `FilterChip` / `SegmentedTabs` patterns alongside updated CSS states (`:hover`, `:focus-visible`, `:disabled`) in `admin-shell.css` and `admin-pages.css`.

### 3.3 Complete File Inventory

- **Created (4 implementation files + this report):**
  - `frontend/src/shared/ui/DataTable.jsx`
  - `frontend/src/shared/ui/FilterChip.jsx`
  - `frontend/src/shared/ui/SegmentedTabs.jsx`
  - `frontend/src/shared/ui/StatusBadge.jsx`
  - `reports/design-system/FINAL_DESIGN_SYSTEM_CONSOLIDATION_REPORT.md`
- **Modified (43 tracked files):**
  - **Knowledge:** `docs/knowledge/02-design/figma-tokens.json`, `docs/knowledge/KNOWLEDGE_HUB.md`
  - **CSS & Theme:** `frontend/src/app/styles/tokens.css`, `frontend/src/app/styles/admin-shell.css`, `frontend/src/app/styles/admin-pages.css`, `frontend/src/app/styles/admin-mobile.css`, `frontend/src/app/styles/auth.css`, `frontend/src/app/styles/base.css`, `frontend/src/shared/lib/chartTheme.js`
  - **Shared UI:** `frontend/src/shared/ui/EmptyState.jsx`, `frontend/src/shared/ui/ManagementHeader.jsx`, `frontend/src/shared/ui/SaveButton.jsx`, `frontend/src/shared/ui/StatusModal.jsx`, `frontend/src/shared/ui/form/CheckboxCard.jsx`, `frontend/src/shared/ui/index.js`
  - **Entities & Widgets:** `frontend/src/entities/inventory/ui/BomRecipeTable.jsx`, `frontend/src/entities/order/lib/invoiceGenerator.js`, `frontend/src/widgets/admin-layout/ui/AdminSidebar.jsx`
  - **Features:** `frontend/src/features/ai-assistant/ui/ChatMessages.jsx`, `frontend/src/features/analytics/ui/RevenueStats.jsx`, `frontend/src/features/analytics/ui/StaffStats.jsx`, `frontend/src/features/analytics/ui/TopDishesStats.jsx`, `frontend/src/features/analytics/ui/TopDishesTableSection.jsx`, `frontend/src/features/combo-management/ui/ComboCard.jsx`, `frontend/src/features/customer-menu/ui/CustomerMenu.jsx`, `frontend/src/features/customer-menu/ui/CustomerMenuHeader.jsx`, `frontend/src/features/customer-menu/ui/CustomerMenuSkeleton.jsx`, `frontend/src/features/customer-menu/ui/MenuCard.jsx`, `frontend/src/features/customer-menu/ui/OrderSuccessOverlay.jsx`, `frontend/src/features/customer-menu/ui/OrderingUnavailableBanner.jsx`, `frontend/src/features/customer-menu/ui/PromoBanner.jsx`, `frontend/src/features/dashboard-overview/ui/DashboardOverview.jsx`, `frontend/src/features/inventory-management/ui/InventoryManagement.jsx`, `frontend/src/features/inventory-management/ui/components/InventoryGrid.jsx`, `frontend/src/features/order-management/ui/history/OrderHistoryRow.jsx`, `frontend/src/features/order-management/ui/history/OrderHistoryTable.jsx`, `frontend/src/features/service-requests/ui/ServiceRequestCard.jsx`, `frontend/src/features/service-requests/ui/ServiceRequestFilters.jsx`, `frontend/src/features/subscription-billing/ui/components/InvoiceHistoryTable.jsx`, `frontend/src/features/table-management/ui/TableBoardToolbar.jsx`, `frontend/src/features/voucher-management/ui/VoucherManagement.jsx`, `frontend/src/features/voucher-management/ui/VoucherTicketCard.jsx`
  - **Unit Tests:** `frontend/tests/unit/designSystem.test.js`

---

## 4. Figma Consolidation Summary (`ECZUd4VgUKBkklE2qMesOV`)

### 4.1 Unified Variable Collections & Styles

- **`QROS Primitives` (`VariableCollectionId:479:2`, Mode: `Value`):** **95 variables** — aligned 7 conflicting primitives (`orange/700` `#a83a14`, `cream/100` `#f5eedb`, `forest/950` `#102016`, `forest/800` `#162a1d`, `forest/900` `#1e3828`, `forest/border` `#274432`, `olive/300` `#a6b9a8`), added Light/Dark chart series 4–8, utility colors, and **alpha-aware primitives** (`alpha/cream-45/60/75`, `alpha/dark-canvas-45/60/75`, `alpha/forest-25/35`, `alpha/lime-20/25/35`, `alpha/orange-10/12/15/30/35/40/45`, `alpha/dark-orange-15/20/35/45`, `alpha/white-20/25`, `alpha/olive-75`, `alpha/dark-muted-75`) so Light/Dark switching never resets layer `paint.opacity`.
- **`QROS Semantic` (`VariableCollectionId:479:40`, Modes: `Light | Dark`):** **67 variables** (100% aliased to `QROS Primitives`) covering canvas/surfaces, brand/CTA/hover states, typography ink/muted/placeholder, status tokens, chart series 1–8 + neutral, overlay backdrop, and alpha-aware control/tone/modal/badge variables (`bg/control-off`, `bg/control-hover`, `bg/control-disabled`, `bg/tone-orange-subtle`, `bg/tone-green-subtle`, `bg/tone-red-subtle`, `bg/success-icon`, `bg/danger-icon`, `bg/danger-badge`, `border/forest-subtle`, `border/success-subtle`, `border/orange-subtle`, `border/orange-hover`, `border/orange-strong`, `border/red-strong`, `divider/on-dark`, etc.).
- **`QROS Layout` (`VariableCollectionId:479:67`, Mode: `Default`):** **43 variables** — unified spacing, 6-step radius (`12/16/20/24/28/999`), border widths, touch/CTA sizing, z-index, breakpoints, icon sizes, and motion durations.
- **Text Styles (19):** Canonicalized `QROS/Metric/KPI` (`Anton Regular 34px / 120% / +2%`) and added `QROS/Caption/Micro` (`Montserrat ExtraBold 10px / 140% / +14%`).
- **Effect Styles (8):** Unified `QROS/Elevation/Floating` (`#17482a @ 12%`) and added `QROS/Shadow/Sm`.

### 4.2 Components, Documentation & Verification Frames

- **`507:6` (`QROS Design System · Components (Unified)`):** Rebound across all variables/paints/effects/styles (**13 Component Sets / 75 Variants**):
  - Added **`SegmentedTabs`** (`515:125`, 3 states including 2px `border/strong` Focus state) and **`DataTable`** (`515:165`, `Tray` & `Card` variants).
  - Updated `CheckboxCard` (`510:123`): renamed variant tone `Tone=indigo` → `Tone=forest`; bound `Off/Hover/On/Focus/Disabled` fills and borders across all 4 tones (`forest`, `orange`, `green`, `red`) to alpha-aware semantic variables matching `CheckboxCard.jsx`.
  - Updated `Modal` (`510:293`): resized `Status-*` close buttons `36px → 44px`; bound `Confirm-Default`/`Status-Success` icon box to `bg/success-icon` + `border/success-subtle` + `text/brand` stroke, and `Confirm-Danger`/`Confirm-Loading`/`Status-Error` to `bg/danger-icon` + `bg/danger-badge` + `border/orange-subtle` + `text/cta`.
- **`505:153` (`QROS Design System — Unified Foundations (2026-12-13)`):** Rebuilt specimen frame (`1700 × 2403`) bound solely to unified collections and styles.
- **`519:290` (`QROS Design System · Light vs Dark Verification`):** Side-by-side `Light Mode` (`519:293`) and `Dark Mode` (`519:497`) panels bound via explicit mode on `QROS Semantic`, displaying 19 live component instances per mode (38 total).
- **`Design System 2` (`511:2`):** Rebound `511:6` & `511:249` to unified variables and styles (`reboundVars: 420, reboundPaints: 482, reboundEffects: 12, reboundStyles: 8, reboundModes: 2`).

### 4.3 Verified Deletions (All Confirmed 0-Reference Before Removal)

- Deleted 3 empty duplicate collections (`Bổ sung 2026-12-13 · Primitives`, `Semantic`, `Layout` — `VariableCollectionId:505:62/81/99`).
- Deleted duplicate styles: `QROS/Metric/KPI-Code` and `QROS/Shadow/KpiHover`.
- Deleted 43 unused Legacy Paint Styles and 8 unused `typography/*` Text Styles (0 node references verified).
- Leftover scan across both `Design System` (`107:580`) and `Design System 2` (`511:2`) returned `0` references to deleted collections or styles.

---

## 5. Verification Results

| Check | Command / Target | Exact Result |
|---|---|---|
| **ESLint** | `npm --prefix frontend run lint` | Exited 0, **0 errors** |
| **Unit Tests** | `npm --prefix frontend test` | **217 / 217 passed**, 0 failed, 0 skipped, 0 cancelled (`437.78ms`) |
| **Production Build** | `npm --prefix frontend run build` | **Built in 3.94s**, PWA `generateSW` precached **78 entries** (`1330.98 KiB`) |
| **Design Token JSON** | `JSON.parse(docs/knowledge/02-design/figma-tokens.json)` | Valid JSON (`global`, `light`, `dark`, `$themes`, `$metadata`) |
| **Figma Visual Audit** | `get_screenshot` on `505:153`, `507:6`, `519:290` | Visual inspection caught Modal dark/danger icon/badge contrast + CheckboxCard tone fills + SegmentedTabs Focus ring + `507:7` header title; all fixed and confirmed in post-fix screenshots |
| **Hex Code Audit** | `rg -n "#[0-9a-fA-F]{3,8}\b" frontend/src --glob '!frontend/src/app/styles/tokens.css'` | Exited 0; remaining literals audited and documented as intentional below |

---

## 6. Remaining Items, Intentional Exceptions & Rationale

1. **Intentional Remaining Hex Values in Frontend Source (`frontend/src`):**
   - `frontend/src/features/menu-management/ui/MenuCard.jsx` (`#e6f0a8`, `#dce7dc`, `#f4dad0`, `#eae4cf`, `#e3e5e1`, `#3f4440`): Pastel dish-card placeholder backgrounds and photo caption scrim.
   - `frontend/src/features/ai-assistant/ui/ChatInput.jsx` (`#EEF3DC`) & `AiChatAssistant.css` (`#c4471a`, `#e55d29`, `#17482a`): Fixed pastel input surface in Light mode and AI launcher decorative radial/linear gradient.
   - `frontend/src/app/providers.jsx` (`#17482a`, `#c3d62f`, `#c4471a`, `#ffffff`): `react-hot-toast` JS `iconTheme` configuration object.
   - `frontend/src/app/styles/auth.css` (`#17482a`, `#fbf5e6`, `#ffffff`, `#1c2a1b`, `#e8dfc8`, `#55624f`, `#fff`): Intentional Light-mode card surface lock for `.qros-login-card` inside `.dark`.
   - `frontend/src/app/styles/base.css:168-170` (`#1c2a1b`, `#fbf5e6`): WebKit Light-mode autofill override (Dark-mode autofill already uses `var(--qros-ink)` / `var(--qros-white)`).
   - `frontend/src/features/customer-menu/ui/CustomerMenuHeader.jsx:84,101` (`#FBF5E6`) & `ComboCard.jsx:66` (`var(--color-text-muted,#55624F)`): Fixed cream text inside forest header and CSS fallback literal.
   - `frontend/src/shared/ui/QrosBrandLogo.jsx`: Invariant multi-color SVG logo vector fills/strokes.
   - `frontend/src/app/styles/admin-shell.css`, `admin-pages.css`, `admin-mobile.css`: Remaining `#fff` / `#ffffff` on explicit dark/CTA surfaces and `admin-mobile.css:180-181` Light SVG bottom-nav cutout gradient.
   - `frontend/src/entities/order/lib/invoiceGenerator.js`: Standalone HTML receipt string for print popup without CSS stylesheet access.
2. **Legacy Figma Collections Retained (`global`, `Color`, `dark` + Remote Library Variables):**
   - File-wide scan across 10 pages (`38,149` nodes) showed active HiFi screen bindings on `global` (`14,037` bindings / 72 frames), `Color` (`1,961` bindings + 73 modes / 81 frames), `dark` (`462` bindings / 55 frames), and 10 remote library variables (`205` bindings on `1 - HiFi Customer`). Preserved intentionally to avoid breaking HiFi screens until a dedicated HiFi page rebinding pass is scheduled.
3. **`Design System 2` Page (`511:2`):**
   - Preserved and fully rebound to the unified token system instead of deleting, leaving final archival decision to the design owner.
4. **Deferred Follow-ups:**
   - **Knowledge Prose Sync (`docs/knowledge/02-design/DESIGN_SYSTEM.md`):** Updated `figma-tokens.json` and logged `KNOWLEDGE_HUB.md` Sync Changelog; updating prose inside `DESIGN_SYSTEM.md` can follow under a dedicated sync-back approval if desired.
   - **Live Browser Runtime E2E Screenshots:** Static unit tests (`217/217`), ESLint, Vite build, and Figma Light/Dark verification passed; live Playwright screenshots across Desktop/Tablet/Mobile viewports require running the app server with test credentials and were not executed in this session.
