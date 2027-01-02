# Technical Plan 022: Cursor (Keyset) Pagination & Server-Side Order History Filters

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp

### Database / Flyway
- **Tạo mới:** `backend/src/main/resources/db/migration/V1.35__Cursor_Pagination_Composite_Indexes.sql` *(cấm sửa `V1`–`V1.34`)* gồm **11 index** (tái dụng extension `pg_trgm` đã cài sẵn tại `V1.1` / `V1.9`):
  1. `idx_orders_cursor_created_id` — `orders (created_at DESC, id DESC) WHERE is_deleted = false`
  2. `idx_orders_cursor_status_created_id` — `orders (status, created_at DESC, id DESC) WHERE is_deleted = false`
  3. `idx_orders_cursor_type_created_id` — `orders (order_type, created_at DESC, id DESC) WHERE is_deleted = false`
  4. `idx_stock_movements_cursor_created_id` — `stock_movements (created_at DESC, id DESC) WHERE is_deleted = false`
  5. `idx_stock_movements_cursor_inv_created_id` — `stock_movements (inventory_item_id, created_at DESC, id DESC) WHERE is_deleted = false`
  6. `idx_stock_movements_cursor_type_created_id` — `stock_movements (type, created_at DESC, id DESC) WHERE is_deleted = false`
     - *Ghi chú `order_item_id`:* `V1.1` đã có `idx_stock_movements_order_item (order_item_id)`. Vì mỗi món trong đơn chỉ phát sinh ~1–3 dòng biến động (reserve/consume/restore), index hiện có đã cực kỳ chọn lọc nên cố ý **không** thêm composite index thừa trên `order_item_id` để tránh tốn chi phí ghi.
  7. `idx_security_audit_logs_cursor_created_id` — `security_audit_logs (created_at DESC, id DESC)`
  8. `idx_security_audit_logs_cursor_event_created_id` — `security_audit_logs (event_type, created_at DESC, id DESC)`
  9. `idx_security_audit_logs_actor_email_trgm` — `security_audit_logs USING gin (LOWER(actor_email) gin_trgm_ops) WHERE actor_email IS NOT NULL` *(tối ưu trực tiếp `LOWER(actor_email) LIKE '%...%'` mà B-Tree cũ ở `V1.31` không phục vụ được)*
  10. `idx_order_reporting_fact_cursor_payment_id` — `order_reporting_fact (payment_time DESC, order_id DESC) INCLUDE (business_date) WHERE status = 'COMPLETED' AND payment_status = 'PAID' AND payment_time IS NOT NULL` *(đã sửa từ `(business_date, payment_time DESC, order_id DESC)` để đọc đúng thứ tự keyset trên cả khoảng `from–to` nhiều ngày mà không cần `Sort` trên heap)*
  11. `idx_order_reporting_fact_created_at_type_status` — `order_reporting_fact (created_at DESC, order_type, status)` *(khớp điều kiện lọc `created_at` thống nhất giữa `orders` và `order_reporting_fact`)*

### REST API / Security / Rate Limit
| Method & Path | Role (`SecurityConfig` + `@PreAuthorize`) | Default `size` (max `100`) | Ghi chú `SecurityRoutes` |
|---|---|---|---|
| `GET /api/v1/analytics/orders/history/cursor` | `MANAGER`, `CASHIER` | `25` | **Thêm vào `SecurityRoutes.CASHIER_ORDER_HISTORY_GET`** *(nếu không sẽ rơi vào `ANALYTICS_GET` chỉ cho `MANAGER`)* |
| `GET /api/v1/analytics/orders/summary` *(mở rộng)* | `MANAGER`, `CASHIER` | N/A | Params: `status`, `from`, `to`, `orderId`, `tableNumber`, `orderType`, `search`. Lọc ngày thống nhất theo `created_at`. `totalOrders`/`totalRevenue` áp dụng cả `status`; 7 trường breakdown bỏ qua `status`. |
| `GET /api/v1/analytics/orders/cursor` | `MANAGER` | `20` | Đã khớp wildcard `SecurityRoutes.ANALYTICS_GET` (`/analytics/**`); keyset `(payment_time DESC, order_id DESC)` trên `order_reporting_fact`, bắt buộc **`fact.payment_time IS NOT NULL`** và cận `fact.payment_time >= :fromStart AND fact.payment_time < :toExclusiveStart` (khớp `OrderSettlementService` gán `businessDate = paymentTime.toLocalDate()`) song song `business_date` |
| `GET /api/v1/inventory/movements/cursor` | `MANAGER`, `CHEF` | `20` | Đã khớp wildcard `SecurityRoutes.INVENTORY_READ_GET` (`/inventory/**`); hỗ trợ lọc kết hợp `inventoryItemId`, `orderItemId`, `type` |
| `GET /api/v1/security/audit-logs/cursor` | `ADMIN` | `25` | **Thêm vào `SecurityRoutes.ADMIN_GET`** |

- **Envelope cursor (`CursorPageResponse<T>`):** `{ content: T[], size: int, hasNext: boolean, nextCursor: string | null }`.
- **OrderAnalyticsSummaryResponse & SQL breakdown (`FILTER (WHERE ...)`):**
  ```java
  public record OrderAnalyticsSummaryResponse(
          long totalOrders,
          BigDecimal totalRevenue,
          long allCount,
          long completedCount,
          BigDecimal completedRevenue,
          long awaitingCount,
          BigDecimal awaitingAmount,
          long preparingCount,
          long cancelledCount) {}
  ```
  - `totalOrders` & `totalRevenue`: tôn trọng đầy đủ mọi filter gồm cả `status` (`totalRevenue` chỉ cộng khi `status = 'COMPLETED' AND payment_status = 'PAID'`).
  - `allCount`: `COUNT(*)` bỏ qua `status`.
  - `completedCount`: `COUNT(*) FILTER (WHERE status = 'COMPLETED')`; `completedRevenue`: `COALESCE(SUM(final_amount) FILTER (WHERE status = 'COMPLETED' AND payment_status = 'PAID'), 0)`.
  - `awaitingCount`: `COUNT(*) FILTER (WHERE status = 'AWAITING_PAYMENT')`; `awaitingAmount`: `COALESCE(SUM(final_amount) FILTER (WHERE status = 'AWAITING_PAYMENT'), 0)`.
  - `preparingCount`: `COUNT(*) FILTER (WHERE status IN ('PENDING', 'SERVING'))`.
  - `cancelledCount`: `COUNT(*) FILTER (WHERE status = 'CANCELLED')`.
- **Codec cursor (`TimestampIdCursor`):**
  - Base64URL (không padding) chứa `ISO_LOCAL_DATE_TIME` (cắt về `ChronoUnit.MICROS` — giữ trọn **6 chữ số microsecond** của PostgreSQL `TIMESTAMP`) + `|` + `id` (`> 0`).
  - Sai định dạng / giải mã lỗi / `id <= 0` → `BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor")`.
- **Thuật toán `limit + 1` & tách query trang đầu:**
  - Tách riêng query trang đầu (`cursor == null`, không có predicate keyset) và query trang sau (`cursor != null`, tuple comparison `(ts, id) < (:cursorTs, :cursorId)` với tham số luôn non-null). Tuyệt đối không dùng `:cursorTs IS NULL OR ...`.
  - Lấy `safeSize + 1` bản ghi (`ORDER BY ts DESC, id DESC`); không chạy `SELECT COUNT(*)`.
  - Với `Order` và `StockMovement`, bước 1 chỉ query tối đa `size + 1` ID/timestamp, bước 2 mới `findDistinctByIdIn(pageIds)` kèm `@EntityGraph` và sắp xếp lại theo thứ tự bước 1 (tránh Hibernate fetch-join pagination in-memory).
- **Helper tìm kiếm dùng chung (`OrderSearchCriteria`):**
  - Đặt tại `com.qros.modules.order.service` (tái dụng `SearchTextNormalizer` ở `com.qros.shared.pagination`, giữ đúng DAG `ArchUnit` `analytics → order`):
    - **`rawLowerLikePattern`**: giữ nguyên dấu, chỉ `trim` + `toLowerCase(Locale.ROOT)` + escape `\`, `%`, `_` cho `LOWER(tableNumber) LIKE '%...%' ESCAPE '\'` *(bảo toàn tìm tên bàn có dấu như `"sân"` → `"Sân 1"`)*.
    - **`matchesTakeaway`**: sinh từ `SearchTextNormalizer` (NFD, bỏ dấu `\p{M}`, map `\u0111`/`\u0110` → `d`/`D`, thuần ASCII 0 ký tự tiếng Việt để luôn pass `BackendMessageLanguageTest`), chỉ dùng kiểm tra `"mang ve"` / `"takeaway"` / `"take away"`.
    - **Chống tràn số:** `#<digits>` → `exactOrderId` (nếu vượt `Long.MAX_VALUE` gắn cờ `impossibleMatch = true` trả danh sách rỗng `200 OK`); `<digits>` thuần → `orderIdOrTablePattern` (nếu vượt `Long.MAX_VALUE` bỏ nhánh `order.id`, giữ `rawLowerLikePattern`).
  - Dùng chung một logic parse duy nhất cho cả `OrderQueryService` (`orders`) và `AnalyticsService` (`order_reporting_fact`).
  - Đồng thời bổ sung `ESCAPE '\'` và escape `\`, `%`, `_` cho `actorEmail` trong `SecurityAuditLogRepository` / `SecurityAuditLogService`.
- **Rate Limit:** Không đổi (mọi endpoint mới đều yêu cầu xác thực nội bộ).
- **WebSocket STOMP Topics:** Không đổi.

---

## 2. Danh sách File dự kiến thêm / sửa

### Backend (`backend/`)
- **Migration:**
  - `src/main/resources/db/migration/V1.35__Cursor_Pagination_Composite_Indexes.sql` *(mới)*
- **Shared:**
  - `src/main/java/com/qros/shared/response/CursorPageResponse.java` *(mới)*
  - `src/main/java/com/qros/shared/pagination/TimestampIdCursor.java` *(mới)*
  - `src/main/java/com/qros/shared/pagination/SearchTextNormalizer.java` *(mới — chuẩn hóa NFD thuần ASCII không chứa ký tự tiếng Việt)*
  - `src/test/java/com/qros/shared/pagination/TimestampIdCursorTest.java` *(mới)*
  - `src/test/java/com/qros/shared/pagination/SearchTextNormalizerTest.java` *(mới)*
- **Security:**
  - `src/main/java/com/qros/core/config/security/SecurityRoutes.java` *(sửa: thêm `audit-logs/cursor` vào `ADMIN_GET` và `orders/history/cursor` vào `CASHIER_ORDER_HISTORY_GET`)*
- **Order & Analytics:**
  - `src/main/java/com/qros/modules/order/service/OrderSearchCriteria.java` *(mới — quy tắc `#5`, `5`, `B01`, takeaway dùng chung cho `order` & `analytics`)*
  - `src/main/java/com/qros/modules/order/service/OrderQueryService.java` *(sửa: `status=PREPARING`, `orderType`, `search`, `getOrderHistoryCursor` với nhánh riêng `cursor == null` / `cursor != null`)*
  - `src/main/java/com/qros/modules/order/service/OrderService.java` *(sửa: delegate `getOrderHistoryCursor`)*
  - `src/main/java/com/qros/modules/analytics/dto/projection/OrderFilterSummaryProjection.java` *(sửa: thêm 7 cột breakdown)*
  - `src/main/java/com/qros/modules/analytics/dto/response/OrderAnalyticsSummaryResponse.java` *(sửa: thêm 7 trường breakdown)*
  - `src/main/java/com/qros/modules/analytics/repository/AnalyticsQueryRepository.java` *(sửa: mở rộng `orderFilterSummary` lọc ngày theo `created_at` + đủ 7 cột breakdown + `ESCAPE '\'`, thêm 2 query riêng `orderDetailsFirstPage` & `orderDetailsAfterCursor` bắt buộc `payment_time IS NOT NULL` và cận thời gian `payment_time`)*
  - `src/main/java/com/qros/modules/analytics/service/AnalyticsService.java` *(sửa: `getOrderHistoryCursor`, `getOrderDetailsCursor`, mở rộng `getOrderAnalytics` dùng `OrderSearchCriteria`)*
  - `src/main/java/com/qros/modules/analytics/controller/AnalyticsController.java` *(sửa: thêm `/orders/history/cursor`, `/orders/cursor`, thêm param `orderType`/`search` cho `/orders/summary`)*
  - `src/test/java/com/qros/modules/order/service/OrderQueryServiceTest.java` *(sửa)*
  - `src/test/java/com/qros/modules/analytics/service/AnalyticsServiceTest.java` *(sửa)*
- **Inventory:**
  - `src/main/java/com/qros/modules/inventory/repository/StockMovementRepository.java` *(sửa: tách query trang đầu & trang cursor lấy ID kết hợp filter `inventoryItemId`/`orderItemId`/`type`, kèm `findDistinctByIdIn` với `@EntityGraph`)*
  - `src/main/java/com/qros/modules/inventory/service/StockMovementService.java` *(sửa: `findCursor`)*
  - `src/main/java/com/qros/modules/inventory/controller/StockMovementController.java` *(sửa: `GET /cursor`)*
  - `src/test/java/com/qros/modules/inventory/service/StockMovementServiceTest.java` *(mới hoặc sửa)*
- **Auth (Security Audit Logs):**
  - `src/main/java/com/qros/modules/auth/repository/SecurityAuditLogRepository.java` *(sửa: tách query `searchFirstPage` & `searchAfterCursor` trả `List<SecurityAuditLog>`, bổ sung `ESCAPE '\'` cho `actorEmail`)*
  - `src/main/java/com/qros/modules/auth/service/SecurityAuditLogService.java` *(sửa: `searchCursor`)*
  - `src/main/java/com/qros/modules/auth/controller/SecurityAuditController.java` *(sửa: `GET /audit-logs/cursor`)*
  - `src/test/java/com/qros/modules/auth/service/SecurityAuditLogServiceTest.java` *(mới hoặc sửa)*
- **Integration Tests:**
  - `src/test/java/com/qros/integration/PostgresFlywayAndDomainIT.java` *(sửa: verify 11 index `V1.35`, test `EXPLAIN (FORMAT TEXT)` sau `ANALYZE` trên dữ liệu mẫu lớn, test keyset microsecond tie-breaker khi chèn mới giữa lúc đọc trang 1–2, test đối chiếu 100% giữa `/orders/history/cursor` và `/orders/summary` trên cùng bộ lọc kể cả khi truyền `status`)*
  - `src/test/java/com/qros/core/config/security/CoreApiSecurityIntegrationTest.java` / `RbacHardeningSecurityTest.java` *(cập nhật test RBAC cho các route mới)*

### Frontend (`frontend/`)
- **Shared UI:**
  - `src/shared/ui/CursorLoadMoreBar.jsx` *(mới)*
  - `src/shared/ui/index.js` *(sửa: export barrel)*
- **Order History (`SCR-14`) & Revenue Stats (`SCR-22`):**
  - `src/entities/order/api/orderService.js` *(sửa: `getOrderHistoryCursor`, cập nhật `getOrderAnalytics` nhận `orderType`/`search`)*
  - `src/entities/order/api/orderQueries.js` *(sửa: `useOrdersHistoryInfiniteQuery`)*
  - `src/entities/analytics/api/analyticsService.js` *(sửa: `getOrdersCursor`)*
  - `src/features/order-management/model/useOrderHistoryFilters.js` *(sửa: `itemsPerPage = 25`, debounce `300ms`, tách `summaryParams` không chứa `status` và `queryParams` có đủ `status`/`orderType`/`search`)*
  - `src/features/order-management/model/useOrderHistory.js` *(sửa: `useInfiniteQuery`, deduplicate theo `id`, map breakdown thật `allCount`/`completedCount`/`completedRevenue`/`awaitingCount`/`awaitingAmount`/`preparingCount`/`cancelledCount` từ `/orders/summary`)*
  - `src/features/order-management/ui/OrderHistory.jsx` *(sửa: dùng `<CursorLoadMoreBar>`)*
  - `src/features/analytics/ui/RevenueStats.jsx` *(sửa: dùng `useInfiniteQuery` + `<CursorLoadMoreBar>`)*
- **Inventory Movements (`SCR-18`):**
  - `src/entities/inventory/api/inventoryService.js` *(sửa: `getMovementsCursor`)*
  - `src/features/inventory-management/model/useInventoryData.js` *(sửa: `useInfiniteQuery` khi `activeTab === 'history'`, lọc `type`)*
  - `src/features/inventory-management/ui/components/MovementList.jsx` *(sửa: bỏ cắt cứng 100 dòng & `slice`, dùng `<CursorLoadMoreBar>`)*
- **Security Audit Logs (`SCR-26`):**
  - `src/entities/session/api/authService.js` *(sửa: `getSecurityAuditLogsCursor`)*
  - `src/features/profile-management/ui/ProfileSecurityAuditSection.jsx` *(sửa: debounce `300ms`, thêm `TOTP_*_FAILED`, dùng `<CursorLoadMoreBar>`)*
- **Unit Tests (bắt buộc đăng ký import vào `frontend/tests/run-tests.js`):**
  - `tests/unit/cursorPagination.test.js` *(mới)*

---

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`

- [ ] Ranh giới Modular Monolith (`ArchUnit` 11 rules) & Thông báo / literal tiếng Anh (`BackendMessageLanguageTest` — 0 ký tự `[À-ỹĐđ]`)
- [ ] Bảo mật RBAC (`SecurityRoutes` + `@PreAuthorize` cho cả 4 endpoint `/cursor`) & không làm vỡ `WriteEndpointMethodSecurityGuardTest`
- [ ] Flyway append-only (`V1.35`, không sửa `V1`–`V1.34`), tái dụng `pg_trgm` sẵn có, kiểm chứng `pg_indexes` + `EXPLAIN` trên PostgreSQL 16 thật
- [ ] Design Tokens 2 tầng (không hardcode hex), Light/Dark WCAG 2.1 AA, 5 trạng thái UI chuẩn & i18n `VI`/`EN`
- [ ] Chiến lược Test gắn vào từng nhóm task trong [tasks.md](./tasks.md) (kèm đăng ký file test mới vào `frontend/tests/run-tests.js`)
