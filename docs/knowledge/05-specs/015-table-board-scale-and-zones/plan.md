# Implementation Plan — Spec 015

## Group 1 — Database & Migration
1. Create `backend/src/main/resources/db/migration/V1.29__Add_Table_Area.sql`:
   - `ALTER TABLE tables ADD COLUMN IF NOT EXISTS area VARCHAR(50);`
   - `CREATE INDEX IF NOT EXISTS idx_tables_area_active ON tables (area) WHERE is_deleted = false;`

## Group 2 — Backend (`table` & `order` modules)
1. `DiningTable.java`: add `area` field (`@Column(length = 50)`).
2. `CreateDiningTableRequest.java` & `UpdateDiningTableRequest.java`: add optional `@Size(max = 50) String area` plus backward-compatible 2-arg constructors delegating to `null`.
3. `DiningTableResponse.java` & `DiningTableMapper.java`: expose `area`.
4. `DiningTableService.java`: normalize `area` (`trim()` or `null` if blank) in `create(...)` and `update(...)`.
5. `TableBoardResponse.java` & `TableBoardAssembler.java`: include `area` in `TableBoardResponse.TableItem`.
6. Tests: extend `DiningTableServiceTest.java` and add `TableBoardAssemblerTest.java`; verify via `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify` (or targeted + IT tests as appropriate).

## Group 3 — Frontend (`entities/table`, `features/table-management`, `shared/ui`, `shared/lib/i18n`)
1. `vi.js` & `en.js`: add `tables` dictionary keys for view modes, priority pinning, unassigned area, pagination, and compact quick actions.
2. `PaginationControls.jsx`: align buttons/badges to QROS tokens (`--qros-white`, `--qros-line`, `--qros-forest`).
3. `TableFormModal.jsx`: add `area` `TextField` + quick area chips (including existing areas) and include `area` in `isChanged` & submission.
4. `features/table-management/lib/tableBoardFilters.js`: pure functions for area extraction, accent-insensitive search, status filtering, priority sorting, and pagination.
5. `TableManagement.jsx`, `TableGrid.jsx`, `CompactTableTile.jsx` / `TableQuickActionModal.jsx`: area filter bar, search bar, priority toggle, Detail (`24/page`) vs Compact (`48/page`) view switcher, compact tile click quick-actions modal, and pagination bar.
6. Tests: add `frontend/tests/unit/tableBoardFilters.test.js` covering zone filtering, search, priority sorting, and pagination.

## Constitution Check
- Modular Monolith zero-cycle & no cross-module repo imports preserved (`TableBoardAssembler` lives inside `order`, reads `DiningTable.getArea()` via existing `table` entity reference just like `getTableNumber()`).
- FSD boundaries preserved (`features/table-management` imports only from `@entities/*` and `@shared/*`, exports via `@features/table-management/index.js`).
- Bilingual `VI`/`EN` + QROS tokens (`--qros-*`) preserved.
