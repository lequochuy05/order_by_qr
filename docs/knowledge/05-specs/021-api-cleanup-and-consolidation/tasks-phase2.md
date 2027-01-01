# Execution Tasks `021` (Đợt 2): Gom API, Đánh dấu `@Deprecated`, Xóa Endpoint Trùng & Dọn `SecurityRoutes`

- **Spec:** [spec.md](./spec.md) · **Plan Đợt 2:** [plan-phase2.md](./plan-phase2.md) · **Đợt 1:** [tasks.md](./tasks.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 0 — Pre-Implementation Gate
- [x] Chủ dự án đã chốt **gộp 1 PR** cho cả Đợt 1 & Đợt 2 trên nhánh `refactor/api-cleanup-and-consolidation` và duyệt triển khai Đợt 2 (`2026-12-31`).
- [ ] **Kiểm tra access log production (Render / Cloudflare)** *(nếu hệ thống đã mở lưu lượng thật)* cho 3 endpoint public đã xóa (`API-D02`: `GET /api/v1/public/tables/by-code/{tableCode}`, `API-D04`: `GET /api/v1/recommendations/item/{itemId}`, `API-D06`: `POST /api/v1/public/orders/preview`).

---

## Nhóm 1 — Database & Migration
- [x] Không có thay đổi DB schema / Flyway migration ở Đợt 2 (`0` file `V1.xx__*.sql` mới).

---

## Nhóm 2 — Backend Implementation (kèm test RBAC, cache & regression ngay trong nhóm)

- [x] `2.1` **Đánh dấu `@Deprecated(since = "1.4.1", forRemoval = true)` (chưa xóa) cho 3 endpoint public lẻ & 2 endpoint bếp cũ (`API-M01..M03`):**
  - `PublicMenuController`: `getCategories`, `getMenuItems`, `getCombos`.
  - `KitchenController` & `KitchenService`: `markItemPrepared`, `cancelOrderItem`.
  - `OrderService` & `OrderItemWorkflowService`: `markItemPrepared`.
- [x] `2.2` **Xóa 13 endpoint trùng / `0` caller FE (`API-M04`, `API-M05`, `API-D01..D07`):**
  - Xóa `ForecastController.java`, `ApiRoutes.FORECAST`, `AnalyticsController.salesTrend`, `AnalyticsService.getSalesTrend`/`getRevenueForecast`/`getPopularItemsForecast` *(giữ `loadSalesTrend` & `AnalyticsForecastService`)*.
  - Xóa `ComboController.getAllActive` / `ComboService.getAllActive`.
  - Xóa `InventoryItemController.lowStockItems` / `InventoryItemService.findLowStockItems` *(giữ `InventoryItemRepository.findLowStockActiveItems`)*.
  - Xóa `PromotionController.active` & `managementSummary` *(giữ `PromotionService.findActivePromotionResponses`)*.
  - Xóa `PublicMenuController.getTableByCode` / `PublicCatalogService.getTableByCode` / `DiningTableService.getPublicByCode` / `DiningTableController.getByCode` / `DiningTableService.getByCode` / `DiningTableMapper.toPublicTable` / `PublicTableResponse.java` và rate-limit scope `public:table-by-code` trong `application.yml`.
  - Xóa `RecommendationController.getRecommendations` / `RecommendationService.getRecommendations` *(giữ `findSimilarItems` cho cross-sell)*.
  - Xóa `TableOrderController.getOrderPreviewByTableId`, `CustomerOrderController.previewCustomerOrder`, `StaffOrderController.getActiveOrders` cùng 3 hàm tương ứng ở `OrderService` / `OrderQueryService` / `OrderPricingService` (dọn `orderPricingService`/`voucherCheckoutService` thừa tại `OrderQueryService`).
- [x] `2.3` **Dọn `SecurityRoutes.java` (`API-S01`, `API-S02`, `API-S04` — KHÔNG thực hiện `API-S03`):**
  - Xóa `ApiRoutes.AI + "/chat"`, `ApiRoutes.AI + "/combo/**"`, `ApiRoutes.INVENTORY + "/*/stock-in"`, `ApiRoutes.INVENTORY + "/*/adjust"`.
  - Đồng bộ xóa `ApiRoutes.FORECAST + "/**"`, `ApiRoutes.PUBLIC + "/orders/preview"`, `ApiRoutes.ORDERS + "/active"`.
  - **Giữ nguyên** mọi wildcard ở `MANAGER_POST`, `MANAGER_PATCH`, `STAFF_SERVICE_REQUEST_GET` và `KITCHEN_PATCH` `/prepared` + `KITCHEN_DELETE` `/items/*`.
- [x] `2.4` **Cập nhật & bổ sung Backend tests:**
  - `WriteEndpointMethodSecurityGuardTest`: bỏ `"CustomerOrderController#previewCustomerOrder"` khỏi `PUBLIC_WRITE_ENDPOINT_WHITELIST` (`19 → 18` mục).
  - `RbacHardeningSecurityTest`: bỏ `ForecastController`/`ApiRoutes.FORECAST` & `GET /orders/active`; bổ sung assert role `CHEF` gọi `DELETE /api/v1/orders/items/56?reason=Out+of+stock` kèm `verify(orderService).cancelOrderItem(56L, "chef@qros.vn", "Out of stock")`.
  - `SecurityConfigRegressionTest`: bỏ `ForecastController.java` và thêm `securityRoutesDropsObsoletePathsAndPreservesManagerWildcards()`.
  - `Group2SecurityHardeningTest`: bỏ `/api/v1/public/tables/by-code/abc123def456` khỏi `expectedPublicGets`; giữ `/public/catalog`, `/public/categories`, `/public/menu-items`, `/public/combos`.
  - `PublicCatalogServiceTest`: bỏ test `getTableByCode`, thêm `publicMenuCacheIsClearedOnMenuAndInventoryAvailabilityChanges()`.
  - `OrderPricingServiceTest`: chuyển 2 test từ `previewCustomerOrder(...)` sang `previewStaffOrder(...)`; cập nhật constructor `OrderQueryServiceTest` và thêm `@SuppressWarnings("deprecation")` tại `KitchenServiceTest`.
- [x] `2.5` Chạy `mvn -f backend/pom.xml spotless:apply` và pass 100% `mvn -f backend/pom.xml --batch-mode -o verify` (`504/504` Surefire + `11/11` Failsafe PG16 & Redis 7 = **`515/515`**, `0` failures, `0` errors, `0` skipped, Spotless sạch `679` Java + `1` POM, ArchUnit `11/11`).

---

## Nhóm 3 — Frontend Implementation & QA Scripts (kèm test ngay trong nhóm)

- [x] `3.1` Chuyển `publicMenuQueries.js` & `publicMenuService.js` sang gọi `GET /api/v1/public/catalog` (`API-M01`), bóc `categories`, `menuItems`, `combos` (giữ lọc `c.active !== false`).
- [x] `3.2` Chuyển `orderService.js`, `useOrderDetailActions.js`, `useKitchenOrders.js` sang `PATCH /api/v1/kitchen/items/{id}/status` (`FINISHED`) và `DELETE /api/v1/orders/items/{id}` (`API-M02`, `API-M03`).
- [x] `3.3` Cập nhật QA E2E scripts:
  - `scripts/qa_e2e_baseline_batch1.js` (dòng 557–566): intercept `**/api/v1/public/catalog*` và inject vào `json.data.categories`.
  - `scripts/qa_e2e_baseline_batch2.js` (dòng 553): đổi sang `DELETE /api/v1/orders/items/${itemToCancel.id}`.
- [x] `3.4` Cập nhật `apiCleanupPhase1.test.js`, thêm `frontend/tests/unit/apiCleanupPhase2.test.js` (đăng ký ở `frontend/tests/run-tests.js`) và chạy pass 100% `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` (`258/258` PASS, ESLint `0` lỗi, Vite + PWA build `6.19s`).
  - **Hotfix sau E2E Batch 2:** sửa hồi quy Đợt 1 (`a074ef1`) tại `AuthContext.jsx` gọi `refreshAccessToken()` từ `@shared/api/httpClient.js` thay cho `authService.refresh()` đã xóa, đồng thời bổ sung test hồi quy quét đa dòng trong `apiCleanupPhase1.test.js` (`259/259` PASS, ESLint `0` lỗi, Vite + PWA build `5.00s`).

---

## Nhóm 4 — Verification, E2E Regression, Manual Stop Gate & Knowledge Alignment (Pha 5)

- [x] Chạy lại E2E liên quan (môi trường cô lập `order_by_qr_qa_tmp`, Redis DB `15`, mock SMTP `127.0.0.1:10255`, đã dọn dẹp sạch):
  - `scripts/qa_e2e_baseline_batch1.js`: **`6/6` PASS** *(lượt 2 với `table_number='B02'`; `TC-000-017` intercept `**/api/v1/public/catalog*` `PASS`)*.
  - `scripts/qa_e2e_baseline_batch2.js`: **`30/32` PASS**, **`0` console/page/HTTP errors** trên cả 6 vai trò; `TC-000-039` (`CHEF` hủy món qua `DELETE /api/v1/orders/items/{id}`) **`200` PASS**; đã sửa selector `TC-000-047` (`PASS`), `TC-000-070` (`PASS`), wait/regex `TC-000-081` (`WiFi & QR` `/wi-?fi/i`, ảnh xác nhận đủ 8 tab); `TC-000-051` trả `400` đúng thiết kế `BR-14` khi bàn còn đơn mở.
- [x] Chỉ stage đúng file Đợt 2 + hotfix `AuthContext.jsx` + cập nhật E2E/spec (tuyệt đối không `git add -A`).
- [x] **Điểm dừng kiểm tra / test tay của chủ dự án (đã bàn giao hướng dẫn test tay trước khi mở PR gộp Đợt 1 & Đợt 2):**
  - Mở `/:tableCode/menu`: Network chỉ bắn **1** call `GET /api/v1/public/catalog` (không còn gọi lẻ `categories`/`menu-items`/`combos`); thử tắt 1 món hoặc đổi giá bên quản trị rồi tải lại menu xác nhận cache cập nhật tức thời.
  - Đăng nhập `CHEF` tại `/admin/kitchen`: hủy món gọi `DELETE /api/v1/orders/items/{id}` trả `200`.
  - Mở chi tiết đơn (`OrderDetailModal`) bấm hoàn tất món: gọi `PATCH /api/v1/kitchen/items/{id}/status` (`{ status: 'FINISHED' }`) trả `200`.
- [ ] *(Sau khi duyệt & merge PR 2)* Đổi [spec.md](./spec.md) sang `Implemented (Pending Review)`, lập **Change Proposal** cập nhật `docs/knowledge/04-tech/SYSTEM_DESIGN.md` và thêm 1 dòng `Sync Changelog` tại `docs/knowledge/KNOWLEDGE_HUB.md`, rồi chuyển `spec.md` sang `Archived`.
