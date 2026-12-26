# Execution Tasks `016`: Quyền xem chi tiết đơn Mang về đang hoạt động cho `STAFF`

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration (kèm test)
- [x] N/A — Không thay đổi schema DB, không tạo Flyway migration (`BD-01` Option A).

## Nhóm 2 — Backend Implementation (kèm test ngay trong nhóm)
- [x] Thêm `STAFF_TAKEAWAY_DETAIL_GET` vào `SecurityRoutes.java` và cấu hình `SecurityConfig.java` (`hasAnyRole("MANAGER", "STAFF")`)
- [x] Thêm `getActiveTakeawayOrderById(Long id)` vào `OrderQueryService.java` (không `@Cacheable`, guard `TAKEAWAY` + `ACTIVE_STATUSES`), `OrderService.java` và `StaffOrderController.java`
- [x] Tạo `OrderQueryServiceTest.java` và cập nhật `RbacHardeningSecurityTest.java`, `SecurityConfigRegressionTest.java`
- [x] Chạy `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify` đạt `PASS`

## Nhóm 3 — Frontend Implementation (kèm test ngay trong nhóm)
- [x] Thêm `orderService.getActiveTakeawayOrderById(id)` trong `orderService.js`
- [x] Cập nhật `handleDetail` và `OrderDetailModal.onOrderUpdate` trong `TakeawayManagement.jsx` (xử lý `reloadOrder`, `403`/`404`, invalidation; giữ nguyên `handlePay` gated bởi `canPay`)
- [x] Tạo `frontend/tests/unit/batchB1TakeawayDetail.test.js` và đăng ký vào `frontend/tests/run-tests.js`
- [x] Chạy pass `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

## Nhóm 4 — Verification, QA Handoff & Knowledge Alignment (Chờ duyệt)
- [x] Đối chiếu Acceptance Criteria của `US-015` / `BR-15` / `BD-01`
- [x] Kiểm thử live / QA bàn giao (`REG-B1-01..04`: `STAFF`, `CASHIER`, `CHEF`, `MANAGER` — `22/22` API + Playwright E2E `PASS`, ảnh lưu tại `artifacts/qa-e2e/016-staff-active-takeaway-detail/`)
- [x] Trình người dùng duyệt **Change Proposal** (`SB-016-01`, `SB-016-02`) cho `SYSTEM_DESIGN.md` và `KNOWLEDGE_HUB.md` *(Đã duyệt bởi Lê Quốc Huy `2026-12-26`)*
- [x] *(Chỉ tick sau khi người dùng duyệt & đạt Gate 4 QA)* Ghi diff đã duyệt vào `docs/knowledge/`, thêm 1 dòng `Sync Changelog` tại `KNOWLEDGE_HUB.md`, chuyển `spec.md` sang `Status: Archived`
