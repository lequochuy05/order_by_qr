# Technical Plan 021 (Đợt 1): RBAC `@PreAuthorize` Defense-in-Depth, Refactor Settings Masking & Dọn FE Dead Wrappers

- **Spec tham chiếu:** [spec.md](./spec.md) *(phạm vi Đợt 1 / PR 1: `API-SEC01`, `API-FE01..FE05`, `API-F01`, `API-F06`)*
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp

- **Database / Flyway:** Không đổi schema (`0` migration mới).
- **REST API / Security / Rate Limit:**
  - Không đổi URL, HTTP method, response status hay payload response.
  - Bổ sung `@PreAuthorize` defense-in-depth cho **30 write endpoints** (`POST`/`PUT`/`PATCH`/`DELETE`) non-public trên **8 controller** (25 phân quyền vai trò + 5 self-service `isAuthenticated()`):

| Controller | Method | HTTP + Path | `@PreAuthorize` | Khớp `SecurityConfig` |
|---|---|---|---|---|
| `ComboController` | `create` | `POST /api/v1/combos` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `ComboController` | `update` | `PUT /api/v1/combos/{id}` | `hasRole('MANAGER')` | `MANAGER_PUT` |
| `ComboController` | `toggleActive` | `PATCH /api/v1/combos/{id}/toggle-active` | `hasRole('MANAGER')` | `MANAGER_PATCH` |
| `ComboController` | `toggleAvailable` | `PATCH /api/v1/combos/{id}/toggle-available` | **`hasAnyRole('MANAGER', 'CHEF')`** | `KITCHEN_PATCH` |
| `ComboController` | `delete` | `DELETE /api/v1/combos/{id}` | `hasRole('MANAGER')` | `MANAGER_DELETE` |
| `CategoryController` | `create` | `POST /api/v1/categories` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `CategoryController` | `update` | `PUT /api/v1/categories/{id}` | `hasRole('MANAGER')` | `MANAGER_PUT` |
| `CategoryController` | `delete` | `DELETE /api/v1/categories/{id}` | `hasRole('MANAGER')` | `MANAGER_DELETE` |
| `CategoryController` | `uploadImage` | `POST /api/v1/categories/{id}/image` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `MenuItemController` | `create` | `POST /api/v1/menu-items` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `MenuItemController` | `update` | `PUT /api/v1/menu-items/{id}` | `hasRole('MANAGER')` | `MANAGER_PUT` |
| `MenuItemController` | `toggleAvailable` | `PATCH /api/v1/menu-items/{id}/toggle-available` | **`hasAnyRole('MANAGER', 'CHEF')`** | `KITCHEN_PATCH` |
| `MenuItemController` | `delete` | `DELETE /api/v1/menu-items/{id}` | `hasRole('MANAGER')` | `MANAGER_DELETE` |
| `MenuItemController` | `uploadImage` | `POST /api/v1/menu-items/{id}/image` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `DiningTableController` | `create` | `POST /api/v1/tables` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `DiningTableController` | `update` | `PUT /api/v1/tables/{id}` | `hasRole('MANAGER')` | `MANAGER_PUT` |
| `DiningTableController` | `updateStatus` | `PATCH /api/v1/tables/{id}/status` | `hasRole('MANAGER')` | `MANAGER_PATCH` |
| `DiningTableController` | `delete` | `DELETE /api/v1/tables/{id}` | `hasRole('MANAGER')` | `MANAGER_DELETE` |
| `DiningTableController` | `regenerateQrCode` | `POST /api/v1/tables/{id}/regenerate-qr` | `hasRole('MANAGER')` | `MANAGER_POST` |
| `KitchenController` | `markItemPrepared` | `PATCH /api/v1/kitchen/items/{itemId}/prepared` | `hasAnyRole('MANAGER', 'CHEF')` | `KITCHEN_PATCH` |
| `KitchenController` | `updateItemStatus` | `PATCH /api/v1/kitchen/items/{itemId}/status` | `hasAnyRole('MANAGER', 'CHEF')` | `KITCHEN_PATCH` |
| `KitchenController` | `updateBatchItemStatus` | `PATCH /api/v1/kitchen/items/batch-status` | `hasAnyRole('MANAGER', 'CHEF')` | `KITCHEN_PATCH` |
| `KitchenController` | `cancelOrderItem` | `DELETE /api/v1/kitchen/items/{itemId}` | `hasAnyRole('MANAGER', 'CHEF')` | `KITCHEN_DELETE` |
| `TableSessionController` | `merge` | `POST /api/v1/table-sessions/merge` | `hasAnyRole('MANAGER', 'STAFF')` | `STAFF_OPERATION_POST` |
| `TableSessionController` | `cancelMerge` | `POST /api/v1/table-sessions/{sessionId}/cancel-merge` | `hasAnyRole('MANAGER', 'STAFF')` | `STAFF_OPERATION_POST` |
| `CurrentUserController` | `updateCurrentProfile` | `PATCH /api/v1/users/me` | `isAuthenticated()` | `SELF_PATCH` |
| `CurrentUserController` | `changeCurrentPassword` | `PATCH /api/v1/users/me/password` | `isAuthenticated()` | `SELF_PATCH` |
| `CurrentUserController` | `uploadCurrentAvatar` | `POST /api/v1/users/me/avatar` | `isAuthenticated()` | `SELF_POST` |
| `ActiveSessionsController` | `revokeMySession` | `DELETE /api/v1/auth/sessions/{familyId}` | `isAuthenticated()` | `SELF_DELETE` |
| `ActiveSessionsController` | `revokeOtherSessions` | `POST /api/v1/auth/sessions/revoke-others` | `isAuthenticated()` | `SELF_POST` |

  - **2 bẫy RBAC bắt buộc tránh:**
    1. `ComboController.toggleAvailable` và `MenuItemController.toggleAvailable` **PHẢI** dùng `@PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")` — tuyệt đối không đặt `@PreAuthorize("hasRole('MANAGER')")` ở cấp class kẻo chặn `CHEF` bật/tắt hết món hoặc hết combo.
    2. `TableSessionController.merge` / `cancelMerge` dùng `@PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")` khớp `STAFF_OPERATION_POST` & `closeEmptySession` (cho phép `STAFF`/`CASHIER`/`MANAGER`/`ADMIN` theo `RoleHierarchy`, chặn `CHEF` `403`).
  - **Payload Kitchen API (FE):** `orderService.js` bỏ gửi field `userId` thừa ở 3 hàm kitchen (`markItemPrepared`, `updateItemStatus`, `batchUpdateItemStatus`), khớp 100% `KitchenController`, `KitchenItemStatusRequest` và `KitchenBatchStatusRequest` (BE tự lấy user từ `Principal`).
- **WebSocket STOMP Topics:** Không đổi.

---

## 2. Danh sách File dự kiến thêm / sửa (Đợt 1)

### Backend (`backend/`)
- `backend/src/main/java/com/qros/modules/menu/controller/ComboController.java` — thêm `@PreAuthorize` cấp method cho 5 write methods (`MANAGER` cho `create`/`update`/`toggleActive`/`delete`; `MANAGER`/`CHEF` cho `toggleAvailable`).
- `backend/src/main/java/com/qros/modules/menu/controller/CategoryController.java` — thêm `@PreAuthorize("hasRole('MANAGER')")` cho 4 write methods.
- `backend/src/main/java/com/qros/modules/menu/controller/MenuItemController.java` — thêm `@PreAuthorize` cấp method cho 5 write methods (`MANAGER` cho `create`/`update`/`delete`/`uploadImage`; `MANAGER`/`CHEF` cho `toggleAvailable`).
- `backend/src/main/java/com/qros/modules/table/controller/DiningTableController.java` — thêm `@PreAuthorize("hasRole('MANAGER')")` cho 5 write methods.
- `backend/src/main/java/com/qros/modules/kitchen/controller/KitchenController.java` — thêm `@PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")` cho 4 write methods.
- `backend/src/main/java/com/qros/modules/table/controller/TableSessionController.java` — thêm `@PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")` cho `merge` và `cancelMerge`.
- `backend/src/main/java/com/qros/modules/user/controller/CurrentUserController.java` — thêm `@PreAuthorize("isAuthenticated()")` cho 3 write methods (`updateCurrentProfile`, `changeCurrentPassword`, `uploadCurrentAvatar`).
- `backend/src/main/java/com/qros/modules/auth/controller/ActiveSessionsController.java` — thêm `@PreAuthorize("isAuthenticated()")` cho 2 write methods (`revokeMySession`, `revokeOtherSessions`).
- `backend/src/main/java/com/qros/modules/settings/dto/response/SystemSettingsResponse.java` — thêm method `public SystemSettingsResponse withoutWifiPassword()`.
- `backend/src/main/java/com/qros/modules/settings/controller/SystemSettingsController.java` — thay hàm private `maskWifiPassword` (38 tham số) bằng `response.withoutWifiPassword()`.
- `backend/src/test/java/com/qros/core/config/security/WriteEndpointRbacSecurityTest.java` *(mới)*:
  - `@WebMvcTest` với `SecurityConfig` & `RoleHierarchy` kiểm tra ma trận role (`ADMIN`/`MANAGER`/`CASHIER`/`STAFF`/`CHEF`/anonymous) cho `ComboController` (`create` + `toggleAvailable`), `CategoryController`, `MenuItemController` (`create` + `toggleAvailable`), `DiningTableController`, `KitchenController`, `TableSessionController` (`merge`, `cancelMerge`).
  - Kiểm chứng method-security guard độc lập (xác nhận `@PreAuthorize` thực sự chặn dù bỏ qua URL matcher).
  - Reflection guard test (`WriteEndpointMethodSecurityGuardTest`) quét toàn bộ `@RestController` / `@Controller` trong `com.qros` bảo đảm **100% write endpoints non-public đều có `@PreAuthorize`**: whitelist khai báo theo từng **`Class#method`** (19 mục, khẳng định 2 chiều bắt cả endpoint thiếu guard lẫn entry whitelist thừa) và **quét cả `@RequestMapping` có method ghi (`POST`/`PUT`/`PATCH`/`DELETE`) hoặc `method` rỗng**.
- `backend/src/test/java/com/qros/core/config/security/SecurityConfigRegressionTest.java` — bổ sung kiểm tra `@PreAuthorize` cho các controller vừa cứng hóa (hoặc liên kết chặt với `WriteEndpointRbacSecurityTest`).
- `backend/src/test/java/com/qros/modules/settings/dto/response/SystemSettingsResponseTest.java` *(mới)* — unit test dùng reflection `SystemSettingsResponse.class.getRecordComponents()` với **giá trị khác nhau cho từng field** (và quét độc lập từng cờ `Boolean`) xác minh `withoutWifiPassword()` chỉ đặt `wifiPassword = null` và giữ nguyên toàn bộ 37 component còn lại *(chạy cùng `Group4SecurityHardeningTest`)*.

### Frontend (`frontend/`)
- `frontend/src/entities/order/api/orderService.js` — xóa `updateOrderStatus`, `cancelOrder`; bỏ tham số `userId` thừa ở `markItemPrepared(itemId)`, `updateItemStatus(itemId, status)`, `batchUpdateItemStatus(itemIds, status)` (gọi `api.patch('/kitchen/items/' + itemId + '/prepared')` không body, `{ status }`, `{ itemIds, status }`).
- `frontend/src/widgets/order-modals/model/useOrderDetailActions.js` — bỏ prop `userId` không còn dùng, gọi `orderService.markItemPrepared(itemId)`.
- `frontend/src/widgets/order-modals/ui/OrderDetailModal.jsx` — bỏ truyền `userId: user?.userId` vào `useOrderDetailActions` *(giữ nguyên `useAuth()` vì vẫn dùng `user?.role === 'STAFF'`)*.
- `frontend/src/features/kitchen-board/model/useKitchenOrders.js` — bỏ `user?.userId` khi gọi `orderService.updateItemStatus` & `orderService.batchUpdateItemStatus`; đồng thời xóa import `useAuth`, `const { user } = useAuth();` và dependency `user?.userId` trong `useCallback` (tránh lỗi ESLint `no-unused-vars`).
- `frontend/src/entities/inventory/api/inventoryService.js` — xóa `getItems` và `getItemsDeduped`.
- `frontend/src/entities/analytics/api/analyticsService.js` — xóa `getDishTrend`, `getRevenueForecast`, `getPopularDishesForecast`, `clearCache` và `export const clearAnalyticsCache` *(giữ `normalizeSalesTrendPoint`, `normalizeRevenueForecastPoint`, `normalizePopularForecastItem` vì `normalizeDashboardSummary` đang sử dụng)*.
- `frontend/src/entities/session/api/authService.js` — xóa `refresh` và bỏ import `refreshAccessToken` (tránh ESLint `no-unused-vars`).
- `frontend/src/entities/user/api/profileService.js` — xóa key `clearCache: clearProfileCache` khỏi object export *(giữ biến nội bộ `clearProfileCache` vẫn đang gọi trong `updateMe`, `changePassword`, `uploadAvatar`)*.
- `frontend/tests/unit/apiCleanupPhase1.test.js` *(mới)* + đăng ký trong `frontend/tests/run-tests.js` — unit test xác minh payload của `orderService.markItemPrepared` / `updateItemStatus` / `batchUpdateItemStatus` không gửi `userId`, và các dead wrappers đã bị gỡ sạch khỏi public API các service.

---

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`

- [ ] Ranh giới Modular Monolith (`ArchUnit` 11 rules) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [ ] Format Java & `pom.xml` (`spotless:check` trong `mvn verify`)
- [ ] Bảo mật RBAC & `@EnableMethodSecurity` (`WriteEndpointRbacSecurityTest`, `SecurityConfigRegressionTest`, `RbacHardeningSecurityTest`, `Group4SecurityHardeningTest`)
- [ ] Không đổi DB schema / Flyway, không đụng vùng Payment / Kho / Idempotency
- [ ] Chiều phụ thuộc FSD & barrel rules (`frontend/eslint.config.js`), không hardcode hex / không đổi UI hay i18n
- [ ] Chiến lược Test gắn ngay vào từng nhóm task trong [tasks.md](./tasks.md)
