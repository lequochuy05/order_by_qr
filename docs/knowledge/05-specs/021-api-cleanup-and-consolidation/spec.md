# Spec 021: Dọn dẹp, Gom nhóm và Chuẩn hóa REST API (API Cleanup & Consolidation)

- **Type:** `Refactor / API Contract Standardization & RBAC Defense-in-Depth`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Implemented (Pending Review)` *(Draft → In Progress → Implemented (Pending Review) → Archived)*
- **Git Branch:** `refactor/api-cleanup-and-consolidation` *(tách từ `master` @ `b291771`, đã bao gồm PR #27 / Spec `020`)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F1.1..F6.8`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-01..28`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-01..06`, `BR-01..38`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-001..036`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)
  - Constitution: [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Phạm vi chia 2 Đợt (2 PR riêng biệt) & Ngoài phạm vi

- **Mục tiêu ngắn gọn:** Củng cố RBAC `@PreAuthorize` defense-in-depth cho toàn bộ endpoint ghi non-public, dọn wrapper chết ở Frontend & sửa lỗi gửi `userId` thừa, refactor `maskWifiPassword`, sau đó (Đợt 2) gom/đánh dấu `@Deprecated`/xóa các API trùng lặp & dọn các rule chết trong `SecurityRoutes` (đã loại bỏ `API-S03`).
- **IDs liên quan:** `F1.1..F6.8` · `STG-01..06` · `SCR-01..28` · `BR-01..38` · `US-001..036`

### Đợt 1 — PR 1 (Rủi ro thấp, không đổi hợp đồng REST/URL/status; triển khai theo `plan.md` & `tasks.md` hiện tại)

| Mã | Hạng mục | Chi tiết |
|---|---|---|
| `API-SEC01` | **Bổ sung `@PreAuthorize` defense-in-depth cho `ComboController.create` và toàn bộ 30 endpoint ghi (`POST`/`PUT`/`PATCH`/`DELETE`) non-public còn thiếu `@PreAuthorize`** | Rà soát từ code thật trên 8 controller (25 endpoint phân quyền vai trò + 5 endpoint self-service `isAuthenticated()`), khớp 100% `SecurityConfig` & `RoleHierarchy`, kèm `@WebMvcTest` RBAC test, method-security proxy test độc lập và reflection guard test (whitelist theo từng `Class#method` khẳng định 2 chiều, quét cả `@RequestMapping` có method ghi hoặc rỗng) chống bỏ sót `@PreAuthorize` cho mọi write endpoint non-public mới về sau (xem bảng chi tiết ngay dưới). |
| `API-FE01..FE05` | **Dọn hàm wrapper chết (`0` caller) ở Frontend** | `orderService.js` (`updateOrderStatus`, `cancelOrder`); `inventoryService.js` (`getItems`, `getItemsDeduped`); `analyticsService.js` (`getDishTrend`, `getRevenueForecast`, `getPopularDishesForecast`, `clearCache`, `clearAnalyticsCache`); `authService.js` (`refresh`, bỏ import thừa `refreshAccessToken`); `profileService.js` (bỏ export `clearCache`, giữ nội bộ `clearProfileCache` đang dùng trong `updateMe`/`changePassword`/`uploadAvatar`). *(Không đụng `dashboardOverviewService.js` ở Đợt 1 để hạn chế diff.)* |
| `API-F01` | **Bỏ gửi field `userId` thừa ở Frontend Kitchen API** | `orderService.js`: bỏ tham số `userId` ở `markItemPrepared`, `updateItemStatus`, `batchUpdateItemStatus`; cập nhật callers `useOrderDetailActions.js`, `OrderDetailModal.jsx`, `useKitchenOrders.js` (kèm dọn `useAuth`/`user` thừa ở `useKitchenOrders.js` để sạch ESLint). |
| `API-F06` | **Refactor `SystemSettingsController.maskWifiPassword`** | Chuyển logic copy sang `SystemSettingsResponse.withoutWifiPassword()` đặt ngay trong record `SystemSettingsResponse` (an toàn compile-time khi thêm field mới), kèm unit test reflection `SystemSettingsResponse.class.getRecordComponents()` dùng **giá trị khác nhau cho từng field** và quét độc lập từng cờ `Boolean` xác minh bảo toàn mọi field trừ `wifiPassword == null`. |

#### Bảng chi tiết 8 controller / 30 endpoint ghi thiếu `@PreAuthorize` (`API-SEC01`)

| # | Controller | Số lượng | Write Methods & `@PreAuthorize` đề xuất | Khớp `SecurityConfig` |
|---|---|---|---|---|
| 1 | `ComboController` | 5 | `create`, `update`, `toggleActive`, `delete` → `@PreAuthorize("hasRole('MANAGER')")`; **`toggleAvailable` → `@PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")`** | `MANAGER_POST/PUT/PATCH/DELETE` & `KITCHEN_PATCH` *(lưu ý: `CHEF` được phép toggle hết combo)* |
| 2 | `CategoryController` | 4 | `create`, `update`, `delete`, `uploadImage` → `@PreAuthorize("hasRole('MANAGER')")` | `MANAGER_POST/PUT/DELETE` |
| 3 | `MenuItemController` | 5 | `create`, `update`, `delete`, `uploadImage` → `@PreAuthorize("hasRole('MANAGER')")`; **`toggleAvailable` → `@PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")`** | `MANAGER_POST/PUT/PATCH/DELETE` & `KITCHEN_PATCH` *(lưu ý: `CHEF` được phép toggle hết món)* |
| 4 | `DiningTableController` | 5 | `create`, `update`, `updateStatus`, `delete`, `regenerateQrCode` → `@PreAuthorize("hasRole('MANAGER')")` | `MANAGER_POST/PUT/PATCH/DELETE` |
| 5 | `KitchenController` | 4 | `markItemPrepared`, `updateItemStatus`, `updateBatchItemStatus`, `cancelOrderItem` → `@PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")` | `KITCHEN_PATCH` & `KITCHEN_DELETE` |
| 6 | `TableSessionController` | 2 | `merge`, `cancelMerge` → `@PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")` *(khớp `closeEmptySession` đã có)* | `STAFF_OPERATION_POST` |
| 7 | `CurrentUserController` | 3 | `updateCurrentProfile`, `changeCurrentPassword`, `uploadCurrentAvatar` → `@PreAuthorize("isAuthenticated()")` | `SELF_PATCH` & `SELF_POST` |
| 8 | `ActiveSessionsController` | 2 | `revokeMySession`, `revokeOtherSessions` → `@PreAuthorize("isAuthenticated()")` | `SELF_DELETE` & `SELF_POST` |

*(Ghi chú minh bạch: các controller public như `AiAssistantController`, `AuthController`, `CustomerOrderController`, `PayosWebhookController`, `PublicSelfCheckoutController`, `PublicTableServiceRequestController`, `PublicTableSessionController` cố ý không gắn `@PreAuthorize`; tất cả các controller nội bộ còn lại đã có `@PreAuthorize` đầy đủ.)*

---

### Đợt 2 — PR 2 (Lập `plan`/`tasks` và triển khai sau khi Đợt 1 merge; kèm test RBAC & kiểm tra access log trước khi xóa public endpoint)

| Mã | Hạng mục | Chi tiết |
|---|---|---|
| `API-M01` | **Gom Public Menu khách về `/public/catalog`** | Chuyển `publicMenuQueries.js` sang `GET /api/v1/public/catalog` (đã xác minh `CacheNames.PUBLIC_MENU` được evict `AFTER_COMMIT` ở đủ 4 nguồn: `MenuCacheInvalidationListener`, `InventoryAvailabilityCacheInvalidationListener`, `RecipeService`, `SettingsCacheInvalidationListener`); **giữ nguyên** 3 endpoint lẻ (`/public/categories`, `/public/menu-items`, `/public/combos`) kèm `@Deprecated` thêm ít nhất 1 bản phát hành cho tab/PWA cũ. |
| `API-M02` | **Chuyển FE sang `PATCH /api/v1/kitchen/items/{itemId}/status` (`FINISHED`)** | Chuyển `useOrderDetailActions.js`, `orderService.js` từ `PATCH /api/v1/kitchen/items/{itemId}/prepared` sang `PATCH /api/v1/kitchen/items/{itemId}/status` (`{ "status": "FINISHED" }`); **chỉ đánh dấu `@Deprecated`** `KitchenController.markItemPrepared` & `KitchenService.markItemPrepared`, **chưa xóa**. |
| `API-M03` | **Chuyển FE & E2E sang `DELETE /api/v1/orders/items/{itemId}`** | Chuyển `useKitchenOrders.js`, `orderService.js` và `scripts/qa_e2e_baseline_batch2.js` từ `DELETE /api/v1/kitchen/items/{itemId}` sang `DELETE /api/v1/orders/items/{itemId}` (đã xác minh tầng filter `STAFF_OPERATION_DELETE` mở sẵn `MANAGER/STAFF/CHEF` + bổ sung test RBAC role `CHEF`); **chỉ đánh dấu `@Deprecated`** `KitchenController.cancelOrderItem` & `KitchenService.cancelOrderItem`, **chưa xóa**. |
| `API-M04` | **Xóa 3 endpoint Analytics/Forecast lẻ trùng `/analytics/dashboard`** | Xóa `GET /analytics/sales-trend`, `GET /analytics/forecast/revenue`, `GET /analytics/forecast/popular-items`, `ForecastController`, `ApiRoutes.FORECAST`. |
| `API-M05` | **Xóa 3 endpoint active/low-stock trùng bộ lọc** | Xóa `GET /combos/active`, `GET /inventory/items/low-stock`, `GET /promotions/active`. |
| `API-D01..D07` | **Xóa 7 endpoint trùng / `0` caller FE** | `GET /promotions/management-summary`, `GET /public/tables/by-code/{tableCode}`, `GET /tables/code/{tableCode}`, `GET /recommendations/item/{itemId}`, `GET /orders/table/{tableId}/preview`, `POST /public/orders/preview`, `GET /orders/active` — *kiểm tra access log production/Render/Cloudflare trước khi xóa 3 endpoint public (`D02`, `D04`, `D06`)*. |
| `API-S01`, `API-S02`, `API-S04` | **Dọn các rule thực sự chết trong `SecurityRoutes.java`** | Xóa `AI + "/chat"`, `AI + "/combo/**"`, `INVENTORY + "/*/stock-in"`, `INVENTORY + "/*/adjust"` và đồng bộ route đã xóa ở Đợt 2 (**đã bỏ hoàn toàn `API-S03`** — tuyệt đối không xóa wildcard `MANAGER_POST` `/combos/**`, `/vouchers/**`, `/promotions/**` hay các wildcard hiện hữu khác). |

---

### Ngoài phạm vi Spec `021` (Out of Scope / Đã loại bỏ hoặc hoãn sang spec riêng)

- **Bỏ toàn bộ `API-S03`** — không xóa wildcard trong `SecurityRoutes` để tránh request rơi xuống `.anyRequest().authenticated()`.
- **Giữ nguyên toàn bộ Nhóm C (`API-Q01..Q04`):** `cancel-merge`, `users/{id}/reset-password`, các API xóa cứng / `orders/{orderId}/status|cancel` (sẽ bàn tách riêng khi rà soát quyền xóa), và các `GET /{id}` CRUD.
- **Chưa xóa ở Đợt 2:** 3 endpoint lẻ `/public/categories`, `/public/menu-items`, `/public/combos` (`API-D08`) và 2 endpoint bếp cũ (`/kitchen/items/{id}/prepared`, `DELETE /kitchen/items/{id}`) — chỉ gắn `@Deprecated` thêm ít nhất 1 release.
- **Hoãn / tách spec riêng:** `API-F02` (chuẩn hóa path `tableCode`), `API-F03` (logic gợi ý theo buổi `RecommendationService.matchesContext` — thay đổi nghiệp vụ), `API-F04` (đổi HTTP `200` → `201`), phần đổi route `GET /vouchers/validate` → `/public/vouchers/validate` của `API-F05`.
- **Giữ nguyên:** `POST /api/v1/webhooks/payos`, `GET /api/v1/public/tables/code/{tableCode}/qr.png`, `GET /api/v1/orders/active-takeaway/{id}` (`Spec 016`), `PublicCatalogService.getCatalog()`, `OrderService`, và DB schema/Flyway.
- Không tự ý sửa `01-po/`, `02-design/`, `03-ba/`, `04-tech/`, `KNOWLEDGE_HUB.md` trước khi chốt Change Proposal ở Pha 5.

---

## 2. Làm rõ yêu cầu đã chốt (Clarifications — duyệt ngày `2026-12-31`)

- [x] Chia thành **2 Đợt / 2 PR** riêng biệt; lập `plan.md` & `tasks.md` cho **Đợt 1** trước.
- [x] **Bỏ toàn bộ `API-S03`** (không xóa wildcard trong `SecurityRoutes`).
- [x] **Thêm `API-SEC01` vào Đợt 1:** bổ sung `@PreAuthorize` cho `ComboController.create` và toàn bộ **30 endpoint ghi non-public** còn thiếu trên 8 controller, kèm `@WebMvcTest` RBAC, method-security proxy test & reflection guard (whitelist theo từng `Class#method` 2 chiều, quét cả `@RequestMapping` có method ghi hoặc rỗng).
- [x] **Bổ sung cho `SystemSettingsResponseTest`:** dùng giá trị khác nhau cho từng field và kiểm tra độc lập từng cờ `Boolean` để chống hoán đổi nhầm field.
- [x] **Ở Đợt 2:** chỉ đánh dấu `@Deprecated` (chưa xóa) 2 endpoint bếp cũ (`/kitchen/items/{id}/prepared`, `DELETE /kitchen/items/{id}`) và 3 endpoint lẻ public menu (`/public/categories`, `/public/menu-items`, `/public/combos`).
- [x] **Giữ nguyên toàn bộ Nhóm C (`API-Q01..Q04`).**
- [x] **Đưa ra ngoài phạm vi:** `API-D08` (chưa xóa), `API-F02`, `API-F03`, `API-F04` và phần đổi route `vouchers/validate` của `API-F05`.
- [x] Không cần rebase: `BUG-004`/`BUG-005` (PR #27 / Spec `020`) đã merge vào `master` (`b291771`) trước khi tách nhánh `refactor/api-cleanup-and-consolidation`.

---

## 3. Ràng buộc & Lưu ý kiểm thử

- Chạy đầy đủ DoD khớp CI cho từng Đợt:
  - `mvn -f backend/pom.xml --batch-mode verify`
  - `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
- Lập Change Proposal cho `docs/knowledge/04-tech/SYSTEM_DESIGN.md` và `docs/knowledge/KNOWLEDGE_HUB.md` ở Pha 5 sau khi hoàn tất Spec `021` và được chủ dự án duyệt.
