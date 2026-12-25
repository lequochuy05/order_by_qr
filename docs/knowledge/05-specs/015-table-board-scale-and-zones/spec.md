# Spec 015 — Table Board Scale, Zones & Compact View (`SCR-11`)

- **Type:** New Feature (`Nhánh A — Full SDD`)
- **Feature:** `015-table-board-scale-and-zones`
- **Status:** Archived
- **Date:** 2026-12-07
- **Source of Truth:**
  - Design: `docs/knowledge/02-design/PROTOTYPE_SCREEN_MAP.md` (`SCR-11`)
  - BA PRD: `docs/knowledge/03-ba/PRD_BY_USER_STAGE.md` (`STG-04`, `BR-13`)
  - BA User Stories: `docs/knowledge/03-ba/USER_STORIES.md` (`US-013`, `US-014`)
  - Tech Design: `docs/knowledge/04-tech/SYSTEM_DESIGN.md` (§5 `tables`, §6 `/api/v1/orders/table-board`, `/api/v1/tables`)

## Problem Statement
As restaurants scale up to 50–100+ dining tables, displaying all tables as one unpaginated, ungrouped grid makes `SCR-11` slow to scan and cumbersome on mobile and desktop screens during peak hours.

## Scope & Functional Requirements
1. **Database & API (`area` / Zone support):**
   - Add optional `area` (`VARCHAR(50)`, nullable) column + partial active index on `tables` via Flyway migration `V1.29__Add_Table_Area.sql`.
   - Support optional `area` in `CreateDiningTableRequest`, `UpdateDiningTableRequest`, `DiningTableResponse`, and `TableBoardResponse.TableItem`, normalizing blank strings to `null`.
2. **Table Management Toolbar & Filtering (`SCR-11`):**
   - **Zone Filter Dropdown:** Show an interactive QROS popover dropdown (`AreaFilterDropdown`) inside the search toolbar (`All areas`, distinct table areas, and `Unassigned` when applicable) with table counts.
   - **Instant Search:** Filter tables accent-insensitively by table number, display name, merged member numbers, or area name.
   - **Priority Pinning:** Optional toggle (on by default when operating) to pin tables with overdue service requests, awaiting payment, or active service requests first.
   - **View Modes & Quick Actions:** Inline segmented toggle aligned right on the status filter row to switch between **Detail view** (`24` tables/page) and **Compact POS grid** (`48` tables/page; clicking a tile opens a quick-action sheet respecting existing RBAC `canManageTables`, `canPay`, `canCloseEmpty`).
   - **Pagination:** Clean QROS pagination controls when filtered tables exceed page size, auto-clamping page bounds on filter changes.
