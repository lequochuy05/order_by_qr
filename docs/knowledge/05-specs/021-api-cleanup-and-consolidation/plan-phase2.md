# Technical Plan 021 (Đợt 2): Gom API, Đánh dấu `@Deprecated`, Xóa Endpoint Trùng & Dọn `SecurityRoutes`

- **Spec tham chiếu:** [spec.md](./spec.md) *(phạm vi Đợt 2 / PR 2: `API-M01..M05`, `API-D01..D07`, `API-S01`, `API-S02`, `API-S04`)*
- **Đợt 1 tham chiếu:** [plan.md](./plan.md) *(đã commit `a074ef1` trên nhánh `refactor/api-cleanup-and-consolidation`)*
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 0. Cổng tiền điều kiện trước khi triển khai Đợt 2 (Pre-Implementation Gate)

- **PR 1 (`refactor/api-cleanup-and-consolidation` @ `a074ef1`)** đã được duyệt & merge vào `master` (hoặc tạo nhánh Đợt 2 mới từ `master` khi chủ dự án yêu cầu).
- **Kiểm tra access log production (Render / Cloudflare)** cho 3 endpoint public trong danh sách xóa:
  - `API-D02`: `GET /api/v1/public/tables/by-code/{tableCode}`
  - `API-D04`: `GET /api/v1/recommendations/item/{itemId}`
  - `API-D06`: `POST /api/v1/public/orders/preview`
  *(Xác nhận không có client / app Capacitor bản cũ đang gọi; nếu phát hiện còn lưu lượng → chỉ `@Deprecated(since = "1.4.1", forRemoval = true)` thay vì xóa ngay.)*

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp

- **Database / Flyway:** Không đổi schema (`0` migration mới).
- **WebSocket STOMP Topics:** Không đổi.

### 1.1 Gom & đánh dấu `@Deprecated` (CHƯA xóa ở Đợt 2 — giữ tương thích ngược ít nhất 1 bản phát hành)

| Mã | Hành động Frontend / E2E | Đánh dấu `@Deprecated(since = "1.4.1", forRemoval = true)` ở Backend | Giữ nguyên |
|---|---|---|---|
| `API-M01` | Chuyển `publicMenuQueries.js` từ 3 call lẻ (`/public/categories`, `/public/menu-items`, `/public/combos`) sang 1 call `GET /api/v1/public/catalog` (`PublicCatalogResponse(categories, menuItems, combos)` có `@Cacheable(PUBLIC_MENU)`, đã xác minh evict `AFTER_COMMIT` ở 4 nơi: `MenuCacheInvalidationListener`, `InventoryAvailabilityCacheInvalidationListener`, `RecipeService`, `SettingsCacheInvalidationListener`). | `PublicMenuController.getCategories`, `getMenuItems`, `getCombos` | Rate-limit rules (`public:categories`, `public:menu-items`, `public:combos`) và `Group2SecurityHardeningTest` cho 3 route này. |
| `API-M02` | Chuyển FE (`useOrderDetailActions.js`, `orderService.js`) từ `PATCH /api/v1/kitchen/items/{itemId}/prepared` sang `PATCH /api/v1/kitchen/items/{itemId}/status` với body `{ status: 'FINISHED' }`. | `KitchenController.markItemPrepared`, `KitchenService.markItemPrepared`, `OrderService.markItemPrepared`, `OrderItemWorkflowService.markItemPrepared` | `SecurityRoutes.KITCHEN_PATCH`. |
| `API-M03` | Chuyển FE (`useKitchenOrders.js`, `orderService.js`) và `scripts/qa_e2e_baseline_batch2.js` (dòng 553) từ `DELETE /api/v1/kitchen/items/{itemId}` sang `DELETE /api/v1/orders/items/{itemId}` (đã mở sẵn cho `MANAGER`/`STAFF`/`CHEF` ở cả `SecurityConfig` `STAFF_OPERATION_DELETE` lẫn `OrderItemController` `@PreAuthorize`). | `KitchenController.cancelOrderItem`, `KitchenService.cancelOrderItem` | `SecurityRoutes.KITCHEN_DELETE`. |

### 1.2 Xóa 13 endpoint trùng / `0` caller FE (`API-M04`, `API-M05`, `API-D01..D07`)

| # | Mã | Endpoint bị xóa | Class / Method xóa | Lưu ý giữ lại phụ thuộc nội bộ |
|---|---|---|---|---|
| 1 | `API-M04` | `GET /api/v1/analytics/sales-trend` | `AnalyticsController.salesTrend`, `AnalyticsService.getSalesTrend` | **Giữ** `loadSalesTrend` trong `AnalyticsService.getDashboardSummary`. |
| 2–3 | `API-M04` | `GET /api/v1/analytics/forecast/revenue`, `GET /api/v1/analytics/forecast/popular-items` | Xóa `ForecastController.java`, `ApiRoutes.FORECAST`, `AnalyticsService.getRevenueForecast`/`getPopularItemsForecast` | **Giữ** `AnalyticsForecastService` vì `AnalyticsService.getDashboardSummary` gọi trực tiếp. |
| 4 | `API-M05` | `GET /api/v1/combos/active` | `ComboController.getAllActive`, `ComboService.getAllActive` | Đã có `GET /api/v1/combos?active=true`. |
| 5 | `API-M05` | `GET /api/v1/inventory/items/low-stock` | `InventoryItemController.lowStockItems`, `InventoryItemService.findLowStockItems` | Đã có `GET /api/v1/inventory/items?stockFilter=LOW`; **giữ** `InventoryItemRepository.findLowStockActiveItems()` (dùng bởi `ExecutiveInsightsContextProvider`). |
| 6 | `API-M05` | `GET /api/v1/promotions/active` | `PromotionController.active` | **Giữ** `PromotionService.findActivePromotionResponses()` (dùng bởi `PublicCatalogService.getActivePromotions()`). |
| 7 | `API-D01` | `GET /api/v1/promotions/management-summary` | `PromotionController.managementSummary` | Trùng 100% `GET /api/v1/promotions`. |
| 8 | `API-D02` | `GET /api/v1/public/tables/by-code/{tableCode}` | `PublicMenuController.getTableByCode`, `PublicCatalogService.getTableByCode`, `DiningTableService.getPublicByCode`, rate-limit scope `public:table-by-code` (`application.yml`) | Kiểm tra `PublicTableResponse` còn caller nào khác trước khi xóa DTO. |
| 9 | `API-D03` | `GET /api/v1/tables/code/{tableCode}` | `DiningTableController.getByCode`, `DiningTableService.getByCode` | — |
| 10 | `API-D04` | `GET /api/v1/recommendations/item/{itemId}` | `RecommendationController.getRecommendations`, `RecommendationService.getRecommendations` | **Giữ** `findSimilarItems` vì `fillWithSimilarAndPopularItems` của cross-sell đang dùng. |
| 11 | `API-D05` | `GET /api/v1/orders/table/{tableId}/preview` | `TableOrderController.getOrderPreviewByTableId`, `OrderService.getOrderPreviewByTableId`, `OrderQueryService.getOrderPreviewByTableId` | — |
| 12 | `API-D06` | `POST /api/v1/public/orders/preview` | `CustomerOrderController.previewCustomerOrder`, `OrderService.previewCustomerOrder`, `OrderPricingService.previewCustomerOrder` | Cập nhật `PUBLIC_WRITE_ENDPOINT_WHITELIST` trong `WriteEndpointMethodSecurityGuardTest` (`19 → 18`). |
| 13 | `API-D07` | `GET /api/v1/orders/active` | `StaffOrderController.getActiveOrders`, `OrderService.getActiveOrders`, `OrderQueryService.getActiveOrders` | FE dùng `/orders/table-board` và `/orders/active-takeaway`. |

### 1.3 Dọn `SecurityRoutes.java` (`API-S01`, `API-S02`, `API-S04` — TUYỆT ĐỐI KHÔNG thực hiện `API-S03`)

- `API-S01`: Xóa `ApiRoutes.AI + "/chat"` và `ApiRoutes.AI + "/combo/**"` trong `MANAGER_POST`.
- `API-S02`: Xóa `ApiRoutes.INVENTORY + "/*/stock-in"` và `ApiRoutes.INVENTORY + "/*/adjust"` trong `INVENTORY_OPERATION_POST`.
- `API-S04`: Xóa `ApiRoutes.FORECAST + "/**"` (`ANALYTICS_GET`), `ApiRoutes.PUBLIC + "/orders/preview"` (`PUBLIC_POST`), `ApiRoutes.ORDERS + "/active"` (`OPERATION_GET`).
- **GIỮ NGUYÊN:** Mọi wildcard tại `MANAGER_POST` (`/combos/**`, `/vouchers/**`, `/promotions/**`), `MANAGER_PATCH`, `STAFF_SERVICE_REQUEST_GET` (đã bỏ `API-S03`) và giữ `KITCHEN_PATCH` `/prepared` + `KITCHEN_DELETE` `/items/*` (vì chỉ `@Deprecated`).

---

## 2. Danh sách File dự kiến thêm / sửa / xóa (Đợt 2)

### Backend (`backend/`)
- **Xóa:**
  - `backend/src/main/java/com/qros/modules/analytics/controller/ForecastController.java`
- **Sửa:**
  - `backend/src/main/java/com/qros/shared/constants/ApiRoutes.java` (xóa `FORECAST`).
  - `backend/src/main/java/com/qros/core/config/security/SecurityRoutes.java` (`API-S01`, `API-S02`, `API-S04`).
  - `backend/src/main/resources/application.yml` (xóa rate-limit rule `public:table-by-code` dòng 213–217; giữ nguyên `public:catalog`, `public:categories`, `public:menu-items`, `public:combos`).
  - `backend/src/main/java/com/qros/modules/publicapi/controller/PublicMenuController.java` (`@Deprecated` `getCategories`/`getMenuItems`/`getCombos`; xóa `getTableByCode`).
  - `backend/src/main/java/com/qros/modules/publicapi/service/PublicCatalogService.java` (xóa `getTableByCode`).
  - `backend/src/main/java/com/qros/modules/kitchen/controller/KitchenController.java` (`@Deprecated` `markItemPrepared`/`cancelOrderItem`).
  - `backend/src/main/java/com/qros/modules/kitchen/service/KitchenService.java` (`@Deprecated` `markItemPrepared`/`cancelOrderItem`).
  - `backend/src/main/java/com/qros/modules/analytics/controller/AnalyticsController.java` (xóa `salesTrend`).
  - `backend/src/main/java/com/qros/modules/analytics/service/AnalyticsService.java` (xóa `getSalesTrend`, `getRevenueForecast`, `getPopularItemsForecast`; giữ `loadSalesTrend` & `analyticsForecastService.*`).
  - `backend/src/main/java/com/qros/modules/menu/controller/ComboController.java` & `ComboService.java` (xóa `getAllActive`).
  - `backend/src/main/java/com/qros/modules/inventory/controller/InventoryItemController.java` & `InventoryItemService.java` (xóa `lowStockItems` / `findLowStockItems`).
  - `backend/src/main/java/com/qros/modules/promotion/controller/PromotionController.java` (xóa `managementSummary` và `active`).
  - `backend/src/main/java/com/qros/modules/table/controller/DiningTableController.java` & `DiningTableService.java` (xóa `getByCode`, `getPublicByCode`; kiểm tra `PublicTableResponse` trước khi xóa).
  - `backend/src/main/java/com/qros/modules/recommendation/controller/RecommendationController.java` & `RecommendationService.java` (xóa `getRecommendations`; giữ `findSimilarItems`).
  - `backend/src/main/java/com/qros/modules/order/controller/TableOrderController.java` (xóa `getOrderPreviewByTableId`), `CustomerOrderController.java` (xóa `previewCustomerOrder`), `StaffOrderController.java` (xóa `getActiveOrders`), `OrderService.java` (xóa 3 hàm tương ứng + `@Deprecated` `markItemPrepared`), `OrderQueryService.java` (xóa `getActiveOrders`, `getOrderPreviewByTableId`), `OrderPricingService.java` (xóa `previewCustomerOrder`), `OrderItemWorkflowService.java` (`@Deprecated` `markItemPrepared`).
- **Tests Backend cần cập nhật / bổ sung:**
  - `backend/src/test/java/com/qros/core/config/security/WriteEndpointMethodSecurityGuardTest.java` — bỏ `"CustomerOrderController#previewCustomerOrder"` khỏi `PUBLIC_WRITE_ENDPOINT_WHITELIST` (`19 → 18` mục).
  - `backend/src/test/java/com/qros/core/config/security/RbacHardeningSecurityTest.java` — bỏ `ForecastController`/`ApiRoutes.FORECAST` và `GET /orders/active`; bổ sung assert chi tiết role `CHEF` gọi `DELETE /api/v1/orders/items/{id}?reason=...` kèm `verify(orderService).cancelOrderItem(...)`; xác nhận `CHEF`/`STAFF` bị `403` trên `POST /api/v1/combos` vẫn nguyên vẹn sau dọn `SecurityRoutes`.
  - `backend/src/test/java/com/qros/core/config/security/SecurityConfigRegressionTest.java` — bỏ `ForecastController.java` khỏi `sensitiveControllersHaveMethodLevelGuards` và thêm assertion bảo vệ không còn `ai/chat`, `ai/combo/**`, `inventory/*/stock-in|adjust` trong `SecurityRoutes`.
  - `backend/src/test/java/com/qros/core/config/security/Group2SecurityHardeningTest.java` — bỏ `/api/v1/public/tables/by-code/abc123def456` khỏi `expectedPublicGets`; giữ `/public/catalog`, `/public/categories`, `/public/menu-items`, `/public/combos`.
  - `backend/src/test/java/com/qros/modules/publicapi/service/PublicCatalogServiceTest.java` — bỏ test `getTableByCode`, xác minh `getCatalog()` trả đầy đủ `{ categories, menuItems, combos }` cùng availability và test eviction `PUBLIC_MENU` (`MenuCacheInvalidationListener` / `InventoryAvailabilityCacheInvalidationListener`).
  - `backend/src/test/java/com/qros/modules/order/service/OrderPricingServiceTest.java` — chuyển 2 test đang gọi `previewCustomerOrder(...)` sang `previewStaffOrder(...)` để giữ nguyên độ phủ tính tiền option & validate số lượng combo.
  - Rà soát mọi `*ControllerTest` / `*ServiceTest` khác còn tham chiếu 13 endpoint xóa (ví dụ `RecommendationServiceTest`, `DiningTableServiceTest`, `AnalyticsServiceTest`).

### Frontend (`frontend/`)
- `frontend/src/entities/public-menu/api/publicMenuService.js` — thêm `getCatalog: () => api.get('/public/catalog')` (giữ hoặc đánh dấu deprecated nội bộ `getCategories`/`getAllMenuItems`/`getCombos` nếu không còn caller nào khác).
- `frontend/src/entities/public-menu/api/publicMenuQueries.js` — đổi `useCustomerMenuQuery` sang `Promise.all([publicMenuService.getCatalog(), publicMenuService.getSettings(), publicMenuService.getActivePromotions().catch(() => [])])`, bóc `catalogRes?.categories`, `catalogRes?.menuItems`, `catalogRes?.combos` (vẫn lọc `.filter((c) => c.active !== false)`).
- `frontend/src/entities/order/api/orderService.js` — chuyển `markItemPrepared` sang `api.patch(\`/kitchen/items/\${itemId}/status\`, { status: 'FINISHED' })` (hoặc gọi thẳng `orderService.updateItemStatus(itemId, ORDER_ITEM_STATUSES.FINISHED)` ở `useOrderDetailActions.js`); chuyển `cancelKitchenItem` sang dùng chung `deleteOrderItem` (`DELETE /orders/items/${itemId}`).
- `frontend/src/widgets/order-modals/model/useOrderDetailActions.js` & `frontend/src/features/kitchen-board/model/useKitchenOrders.js` — chuyển gọi sang `orderService.updateItemStatus(itemId, ORDER_ITEM_STATUSES.FINISHED)` và `orderService.deleteOrderItem(itemId, reason)` (giữ nguyên hành vi toast/optimistic state).
- `frontend/tests/unit/apiCleanupPhase1.test.js` (cập nhật assertion `markItemPrepared` nếu đổi thân hàm) & thêm `frontend/tests/unit/apiCleanupPhase2.test.js` (đăng ký tại `frontend/tests/run-tests.js`) — xác minh `publicMenuQueries.js` gọi `/public/catalog`, `useOrderDetailActions.js` gọi `/kitchen/items/{id}/status` (`FINISHED`), và `useKitchenOrders.js` gọi `DELETE /orders/items/{id}`.

### QA E2E Scripts (`scripts/`)
- `scripts/qa_e2e_baseline_batch1.js` (dòng 557–566) — đổi `page.route('**/api/v1/public/categories*', ...)` sang intercept `**/api/v1/public/catalog*` và inject `{ id: 999999, name: 'QA Danh Mục Trống' }` vào `json.data.categories` *(bắt buộc để `TC-000-017` không fail giả!)*.
- `scripts/qa_e2e_baseline_batch2.js` (dòng 553) — đổi `DELETE /api/v1/kitchen/items/${itemToCancel.id}` sang `DELETE /api/v1/orders/items/${itemToCancel.id}` cho `TC-000-039` (role `CHEF`).

---

## 3. Bẫy kỹ thuật đã nhận diện & Kiểm tra theo `CONSTITUTION.md`

- **Không xóa nhầm dependency nội bộ:** giữ `AnalyticsForecastService`, `InventoryItemRepository.findLowStockActiveItems`, `PromotionService.findActivePromotionResponses`, `RecommendationService.findSimilarItems`.
- **Giữ nguyên wildcard `MANAGER_POST` (`API-S03` bỏ):** không xóa `/combos/**`, `/vouchers/**`, `/promotions/**` để tránh rơi xuống `.anyRequest().authenticated()`.
- **Đồng bộ whitelist & test:** cập nhật `WriteEndpointMethodSecurityGuardTest` (`19 → 18`), `OrderPricingServiceTest` (`previewCustomerOrder` → `previewStaffOrder`), `application.yml` (`public:table-by-code`), và `qa_e2e_baseline_batch1.js` (shape `json.data.categories`).

- [ ] Ranh giới Modular Monolith (`ArchUnit` 11 rules) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [ ] Format Java & `pom.xml` (`spotless:check` trong `mvn verify`)
- [ ] Bảo mật RBAC, `@PreAuthorize` & `SecurityRoutes` (`WriteEndpointRbacSecurityTest`, `WriteEndpointMethodSecurityGuardTest`, `RbacHardeningSecurityTest`, `SecurityConfigRegressionTest`, `Group2SecurityHardeningTest`)
- [ ] Cache `PUBLIC_MENU` evict đúng (`PublicCatalogServiceTest` + listeners)
- [ ] Không đổi DB schema / Flyway
- [ ] Chiều phụ thuộc FSD & unit tests (`npm test`, `npm run lint`, `npm run build`) + E2E (`batch1`, `batch2`)
