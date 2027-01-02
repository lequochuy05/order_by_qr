# Execution Tasks 022: Cursor (Keyset) Pagination & Server-Side Order History Filters

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration (kèm test)
- [x] Tạo `backend/src/main/resources/db/migration/V1.35__Cursor_Pagination_Composite_Indexes.sql` (chỉ thêm mới **11 index** theo `plan.md`, gồm index `(payment_time DESC, order_id DESC) INCLUDE (business_date)` cho multi-day range, `(event_type, created_at DESC, id DESC)`, và GIN `pg_trgm` cho `LOWER(actor_email)`; không sửa `V1`–`V1.34`)
- [x] Thêm test trong `PostgresFlywayAndDomainIT.java` xác nhận đủ 11 index `V1.35` tồn tại trong `pg_indexes` trên PostgreSQL 16
- [x] Thêm test `EXPLAIN (FORMAT TEXT)` trong `PostgresFlywayAndDomainIT.java`: seed `>= 300` bản ghi mẫu (`600` orders, `320` stock_movements, `2000` security_audit_logs), chạy `VACUUM ANALYZE`/`ANALYZE`, rồi mở transaction chỉ đọc với **`SET LOCAL enable_seqscan = off`**:
  - Các query keyset B-Tree (`orders`, `stock_movements`, `security_audit_logs` theo `created_at`/`event_type`, và `order_reporting_fact` khoảng ngày nhiều ngày có `payment_time IS NOT NULL` + cận `payment_time`): khẳng định chọn `Index Scan` / `Index Only Scan` và **không có `Sort`**
  - Truy vấn lọc `actor_email IS NOT NULL AND LOWER(actor_email) LIKE '%...%' ESCAPE '\'`: khẳng định chọn **`Bitmap Index Scan` trên `idx_security_audit_logs_actor_email_trgm`** *(chấp nhận `Sort` phía trên do bản chất GIN)*

## Nhóm 2 — Backend Implementation (kèm test ngay trong nhóm)
- [x] Tạo `CursorPageResponse<T>`, `TimestampIdCursor` (codec Base64URL **giữ trọn độ chính xác microsecond** `ChronoUnit.MICROS`, message tiếng Anh) + `TimestampIdCursorTest` (gồm test round-trip `2027-01-02T12:30:45.123456` và từ chối cursor hỏng/âm)
- [x] Tạo `SearchTextNormalizer` (thuần ASCII + `Normalizer.Form.NFD` + `\u0111`/`\u0110`) và `OrderSearchCriteria` dùng chung (tách riêng `rawLowerLikePattern` giữ nguyên dấu + escape `\`, `%`, `_` cho tên bàn có dấu `"sân"` → `"Sân 1"`, và `matchesTakeaway` từ bản bỏ dấu chỉ nhận diện `"mang ve"`/`"takeaway"`/`"take away"`; chống tràn số `> Long.MAX_VALUE` trả rỗng `200`, không `500`) + unit test `SearchTextNormalizerTest` *(0 ký tự tiếng Việt trong source để pass `BackendMessageLanguageTest`)*
- [x] Cập nhật `SecurityRoutes.java` (`ADMIN_GET` thêm `audit-logs/cursor`; `CASHIER_ORDER_HISTORY_GET` thêm `orders/history/cursor`) và kiểm tra RBAC cho cả 4 endpoint `/cursor`
- [x] `OrderQueryService` & `OrderService`: hỗ trợ `status=PREPARING`, `orderType`, `search` (qua `OrderSearchCriteria`), thêm `getOrderHistoryCursor` (**tách riêng** nhánh trang đầu `cursor == null` & trang cursor `cursor != null`, 2-step ID keyset + `findDistinctByIdIn`) + cập nhật `OrderQueryServiceTest`
- [x] `AnalyticsQueryRepository`, `OrderFilterSummaryProjection`, `OrderAnalyticsSummaryResponse`, `AnalyticsService`, `AnalyticsController`: mở rộng `/orders/summary` (lọc ngày theo `created_at`, dùng `OrderSearchCriteria`, trả đủ 9 trường: `totalOrders`/`totalRevenue` tôn trọng `status`, 7 trường breakdown bỏ qua `status` và khớp bảng ánh xạ chip trong `spec.md`), thêm `GET /orders/history/cursor` (`size=25`) và `GET /orders/cursor` (`size=20`, tách 2 query `orderDetailsFirstPage` / `orderDetailsAfterCursor`, **bắt buộc `payment_time IS NOT NULL` + cận thời gian `payment_time >= fromStart AND payment_time < toExclusiveStart`**) + cập nhật `AnalyticsServiceTest`
- [x] `StockMovementRepository`, `StockMovementService`, `StockMovementController`: thêm lọc kết hợp (`inventoryItemId`, `orderItemId`, `type`), tách query trang đầu / trang cursor & `GET /inventory/movements/cursor` (`size=20`, 2-step ID keyset + `@EntityGraph`) + `StockMovementServiceTest`
- [x] `SecurityAuditLogRepository`, `SecurityAuditLogService`, `SecurityAuditController`: tách `searchFirstPage` & `searchAfterCursor` trả `List<>` (không `COUNT(*)`, không `:cursorTs IS NULL OR ...`, **bổ sung `actor_email IS NOT NULL`, `ESCAPE '\'` và escape `\`, `%`, `_` cho `actorEmail`**) & `GET /security/audit-logs/cursor` (`size=25`, `ADMIN`-only) + `SecurityAuditLogServiceTest`
- [x] Thêm IT trong `PostgresFlywayAndDomainIT.java`:
  - Keyset microsecond tie-breaker: nhiều bản ghi trùng `created_at` (khác nhau 1 µs hoặc bằng hệt) + chèn bản ghi mới vào đầu giữa lúc đọc trang 1–2 → `0` trùng, `0` sót
  - Đối chiếu **100% parity** giữa `/orders/history/cursor` (`orders`) và `/orders/summary` (`order_reporting_fact`) với cùng bộ lọc `(from, to, orderType, search)` cả khi truyền từng chip `status` (`COMPLETED`, `AWAITING_PAYMENT`, `PREPARING`, `CANCELLED`) lẫn khi bỏ trống, và khẳng định bất biến `allCount = completedCount + awaitingCount + preparingCount + cancelledCount`
  - **Đơn xóa mềm (`is_deleted = true`):** xác nhận trigger `trg_sync_order_reporting_fact` xóa đơn khỏi `order_reporting_fact` và cả `/orders/history/cursor` lẫn `/orders/summary` đều loại trừ đúng đơn đó
  - **Input lạ & tên bàn có dấu:** tìm `"sân"` khớp `"Sân 1"`, escape `%`/`_`/`\` trên cả `search` và `actorEmail`, chuỗi số tràn `Long.MAX_VALUE` (`#99999999999999999999999999` và `99999999999999999999999999`) trả danh sách rỗng `200 OK` (không `500`)
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` *(Spotless, ArchUnit 11 rules, `BackendMessageLanguageTest`, Surefire, Failsafe Testcontainers PG16 & Redis 7)*

## Nhóm 3 — Frontend Implementation (kèm test ngay trong nhóm)
- [x] Tạo `frontend/src/shared/ui/CursorLoadMoreBar.jsx` (Design Tokens, Light/Dark, `VI`/`EN`, trạng thái loading/exhausted) & export qua `shared/ui/index.js`
- [x] `OrderHistory` (`SCR-14`): thêm `getOrderHistoryCursor` + `useOrdersHistoryInfiniteQuery`; cập nhật `useOrderHistoryFilters` (`size=25`, debounce `300ms`, tách `summaryParams` không chứa `status` khỏi `queryParams`); cập nhật `useOrderHistory` (deduplicate theo `id`, map breakdown thật từ `/orders/summary`); cập nhật `OrderHistory.jsx` dùng `<CursorLoadMoreBar>`
- [x] `RevenueStats` (`SCR-22`): thêm `getOrdersCursor` và chuyển bảng đơn sang `useInfiniteQuery` (`size=20`) + `<CursorLoadMoreBar>`
- [x] `MovementList` (`SCR-18`): thêm `getMovementsCursor` + `useInfiniteQuery` (khi `activeTab === 'history'`, bỏ cắt cứng 100 dòng & `slice`), thêm bộ lọc `movementType` + `<CursorLoadMoreBar>`
- [x] `ProfileSecurityAuditSection` (`SCR-26`): thêm `getSecurityAuditLogsCursor`, debounce `300ms` cho `actorEmail`, bổ sung `TOTP_SETUP_FAILED`, `TOTP_CONFIRM_FAILED`, `TOTP_DISABLE_FAILED` vào `EVENT_TYPE_OPTIONS`, dùng `<CursorLoadMoreBar>`
- [x] Viết `frontend/tests/unit/cursorPagination.test.js` và **đăng ký import vào `frontend/tests/run-tests.js`**
- [x] Chạy pass `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

## Nhóm 4 — Verification, QA Handoff & Knowledge Alignment (Đã duyệt & Lưu trữ)
- [x] Đối chiếu Acceptance Criteria của `US-012`, `US-019`, `US-023`, `US-024` và kiểm tra tương thích kịch bản QA E2E (`SCR-14`, `SCR-18`)
- [x] Điểm dừng cho chủ dự án tự kiểm thử tay trên UI thật (`/admin/history`, `/admin/statistics/revenue`, `/admin/inventory`, `/admin/profile`) — đã xác nhận và sửa gom ngày `formatBusinessDate`/`groupOrdersByDate` trên `/admin/history`
- [x] Bàn giao QA (`qa-test-design` Pha 1–6): hoàn tất `docs/knowledge/06-qa/022-cursor-pagination-and-order-filters/` (`8/8 PASS`, `BUG-006` & `BUG-007` `Verified`) và đã chốt **Gate 4 (`Đạt`)** ngày `2027-01-02` bởi **Lê Quốc Huy**
- [x] Lập **Change Proposal** cho `docs/knowledge/04-tech/SYSTEM_DESIGN.md` (`V1.35`, 4 endpoint `/cursor`, `OrderAnalyticsSummaryResponse`) và `KNOWLEDGE_HUB.md` — đã duyệt bởi **Lê Quốc Huy** (`2027-01-02`)
- [x] *(Chỉ tick sau khi người dùng duyệt)* Ghi diff đã duyệt vào `docs/knowledge/`, thêm 1 dòng `Sync Changelog` tại `KNOWLEDGE_HUB.md`, chuyển `spec.md` sang `Status: Archived`
