---
name: qros-figma-sync
description: >-
  Workflow for capturing, designing, organizing, and prototyping QROS screens in Figma via
  Figma MCP (`generate_figma_design` and `use_figma`). Use when asked to sync live frontend
  pages into Figma role pages (0 - Share, 1 - Customer, 2 - Admin, etc.), build missing screen
  states/modals from the codebase, clean up Figma layouts, or wire prototype flows. Do NOT
  activate for general coding, backend work, or standalone documentation updates.
---

# QROS Figma Live Sync & Prototyping Runbook

## 1. Hard Rules
1. **Zero invented UI:** Never fabricate labels, KPIs, columns, badges, modals, or layouts. Read the real component/CSS first, and prefer **live capture** over hand-drawing screens that already exist in `frontend/src/`.
2. **Scope & safety on Figma:**
   - Reuse existing `QROS Semantic` / `QROS Primitives` variables, `QROS/*` styles, and `0 - Share` components — do **not** create duplicate variables or styles.
   - Never touch page `Test` (`656:4488`).
   - Do **not** delete/modify existing user content on any page unless explicitly asked to replace/clean it.
3. **Role-page organization:**
   - `0 - Share` is the single copy-source for screens/components shared across roles (5/6 or 6/6). Keep no duplicate hand-drawn vs. live-capture copies.
   - On role pages (e.g., `2 - Admin`), demo **only 1 full CRUD flow** (e.g., `/admin/menu`) and keep the other modules as view/display states (+ key error/loading/empty states) unless the user asks for more.
4. **Viewport & menu invariants:**
   - **Desktop screens:** Use wide full desktop **`1600×1000`** (avoid narrow breakpoints where tables clip or wrap) with the left sidebar **fully expanded** showing full group titles, menu labels, and open submenus — never collapsed to icons.
   - **Mobile screens:** Match **`390×840`** (or the exact phone frame height already established on the target section).

## 2. Live Capture Workflow (`generate_figma_design` — Preferred)
Use this whenever the screen already exists and runs in `frontend/`:
0. **Figma MCP & target pre-check:** Verify the Figma MCP plugin (`figma_figma`) is signed in (`list_plugin_accounts` / `whoami`) and confirm the exact target `fileKey` and destination page `nodeId` before touching `frontend/index.html` (never hardcode or guess a file key).
1. **Check running app:** Confirm frontend (`http://localhost:5173`) and backend (`http://localhost:8080/actuator/health`) are up.
2. **Auth gate (human-in-the-loop):** Open the login page in the browser subagent at `1600×1000` (desktop) or `390×840` (mobile). If login or 2FA is required, pause and let the user sign in directly — never enter credentials or bypass 2FA.
3. **Script injection (ask permission first):** After explicit user approval, temporarily insert `<script src="https://mcp.figma.com/mcp/html-to-design/capture.js" async></script>` into `frontend/index.html` (and remember to keep a clean revert step).
4. **Generate single-use capture IDs upfront:** Call `generate_figma_design` once per route targeting the exact `fileKey` and destination page `nodeId`.
5. **Sequential capture:** Open each route with its `#figmacapture=...` hash URL and `figmadelay=2500` (use `figmadelay=6000` when opening a modal right after load). **Never double-reload a hash URL** after `POST .../submit` fires (causes HTTP `409`). Confirm HTTP `200` / `"Đã gửi đến Figma"` before moving on.
6. **Poll every capture ID:** Call `generate_figma_design` with `fileKey` + `captureId` to confirm node IDs are created on the target page.
7. **Mandatory immediate revert:** Remove the `capture.js` `<script>` tag from `frontend/index.html` and verify `git diff frontend/index.html` is completely empty before finishing.
8. **Post-capture cleanup via `use_figma`:** Hide `ReactQueryDevtools` / `tsqd-parent` floating overlays, remove superseded/duplicate frames only as approved, rename frames consistently, and group cleanly into labeled sections.

## 3. Figma Plugin API Gotchas (`use_figma`)
When organizing frames or building missing components/modals/states:
- **Always load fonts first:** `await figma.loadFontAsync(...)` before modifying `characters`, `textAutoResize`, or layout sizing.
- **Auto-layout default fill:** `figma.createAutoLayout()` defaults to opaque white fill — explicitly set `fills = []` when transparent.
- **Translucent white on dark surfaces:** `setBoundVariableForPaint` resets `opacity` to `1.0`. Use plain `{ type: "SOLID", color: { r: 1, g: 1, b: 1 }, opacity: 0.16 }` for subtle translucent pills.
- **Ordering constraints:**
  - Set `textAutoResize = "HEIGHT"` and `layoutSizingVertical = "HUG"` **after** `resize()`.
  - Set `layoutPositioning = "ABSOLUTE"` and `layoutSizingHorizontal = "FILL"` **after** `parent.appendChild(child)`.
- **Flow starting points:** Always deduplicate `nodeId`s before assigning `page.flowStartingPoints` (duplicate IDs throw an error).

## 4. Prototype Wiring & Verification Gate
1. Wire sidebar navigation links, header profile link, modal open/cancel/close buttons, and error-retry/back actions with `DISSOLVE` (`EASE_OUT`, `0.14s–0.2s`).
2. Run a full graph audit verifying `failedCount === 0`, `deadEnds === 0`, and report `twoWayCount`, `entryOnly`, `unlinked`, and active `flowStartingPoints`.
3. **Visual check before reporting done:** Call `get_screenshot` on modified sections **and** close-up frames (modals, toasts, billing/settings cards), download and inspect them via `read_file`. Check specifically for:
   - Text overflow/wrapping inside badges/pills (never overwrite badge labels with body copy).
   - Floating toasts overlapping header pills (offset below header, e.g., `y = 84`).
   - State-copy consistency (e.g., hide Free-only trial CTA on an active Pro card; no raw dev keys like `maintenanceMode`).
   - Extra empty space inside modal cards (`HUG` vertically).
