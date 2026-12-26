# Execution Tasks `013`: Khắc phục `BUG-001..003` trên `SCR-05` & Public QR State

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration (kèm test)
- [x] Không phát sinh thay đổi schema DB / Flyway migration cho spec `013`.

## Nhóm 2 — Backend Implementation (`BUG-002` — kèm test ngay trong nhóm)
- [x] Thêm `boolean qrValid` vào `TableSessionStateResponse`, cập nhật `TableSessionService#getPublicState(tableCode, signature)` & `PublicTableSessionController#getSessionState`
- [x] Bổ sung unit test trong `TableSessionServiceTest` cho `sig` hợp lệ, `sig` sai và bàn `INACTIVE`
- [x] Chạy `mvn -f backend/pom.xml spotless:apply` và pass `mvn -f backend/pom.xml --batch-mode verify` *(xem log CI Run #3/#4 tại `06-qa/000-baseline/test-report.md`)*

## Nhóm 3 — Frontend Implementation (`BUG-001`, `BUG-002`, `BUG-003` — kèm test ngay trong nhóm)
- [x] Thêm từ điển `customerMenu` ở `vi.js`/`en.js`, cập nhật `tableService.js`/`tableSessionQueries.js`/`useCustomerMenuSession.js`
- [x] Thêm nút đổi ngôn ngữ `VI/EN` xếp dọc dưới nút chế độ tối (`BUG-001`), vô hiệu hóa đặt món + banner mời liên hệ nhân viên khi sai QR/tạm ngưng bàn (`BUG-002`), `Empty State` + nút `Xóa bộ lọc` theo danh mục (`BUG-003`, bỏ thanh tìm kiếm theo phản hồi UI/PO `2026-12-07`)
- [x] Viết Unit Test tại `frontend/tests/unit/customerMenuHelpers.test.js`
- [x] Chạy pass `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` *(xem log CI Run #3/#4 tại `06-qa/000-baseline/test-report.md`)*

## Nhóm 4 — Verification, QA Handoff & Archive Closure
- [x] Bàn giao QA (`qa-test-design` Pha 5–6 — Run #3): chạy `node scripts/qa_e2e_baseline_batch1.js` (`6/6` E2E PASS), xác nhận `37/37` TC `P0` `Approved` `PASS`, đóng `BUG-001..003` (`Verified`) và cập nhật `test-report.md` chờ **Gate 4**
- [x] Đã duyệt và đồng bộ `SB-013-01` (`SYSTEM_DESIGN.md`), `SB-013-02` (`US-005` AC3 & `TC-000-017`) & `SB-QA-03` (`KNOWLEDGE_HUB.md`) tại [test-report.md](../../06-qa/000-baseline/test-report.md#L102-L104) (`2026-12-07`).
- [x] *(Chỉ tick sau khi người dùng duyệt Sync-Back & đạt Gate 4 QA)* Ghi diff vào `docs/knowledge/`, thêm 1 dòng `Sync Changelog` tại `KNOWLEDGE_HUB.md`, chuyển `spec.md` sang `Status: Archived`
