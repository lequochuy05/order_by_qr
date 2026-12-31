# Execution Tasks `021` (Đợt 1): RBAC `@PreAuthorize` Defense-in-Depth, Refactor Settings Masking & Dọn FE Dead Wrappers

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **Git Branch:** `refactor/api-cleanup-and-consolidation` *(tách từ `master` @ `b291771`)*
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration
- [x] Không có thay đổi DB schema / Flyway migration ở Đợt 1 (`0` file `V1.xx__*.sql` mới).

---

## Nhóm 2 — Backend Implementation (kèm test RBAC & reflection guard ngay trong nhóm)

- [x] `2.0` Kiểm tra `git status` trước khi sửa file đầu tiên (đảm bảo đang đứng trên `refactor/api-cleanup-and-consolidation` và không đụng file ngoài phạm vi).
- [x] `2.1` **Bổ sung `@PreAuthorize` cho 30 write endpoints trên 8 controller (`API-SEC01`):**
  - `ComboController` (5): `create`/`update`/`toggleActive`/`delete` → `hasRole('MANAGER')`; **`toggleAvailable` → `hasAnyRole('MANAGER', 'CHEF')`** *(tránh bẫy đặt `hasRole('MANAGER')` ở cấp class)*.
  - `CategoryController` (4): `create`/`update`/`delete`/`uploadImage` → `hasRole('MANAGER')`.
  - `MenuItemController` (5): `create`/`update`/`delete`/`uploadImage` → `hasRole('MANAGER')`; **`toggleAvailable` → `hasAnyRole('MANAGER', 'CHEF')`** *(tránh bẫy đặt `hasRole('MANAGER')` ở cấp class)*.
  - `DiningTableController` (5): `create`/`update`/`updateStatus`/`delete`/`regenerateQrCode` → `hasRole('MANAGER')`.
  - `KitchenController` (4): `markItemPrepared`/`updateItemStatus`/`updateBatchItemStatus`/`cancelOrderItem` → `hasAnyRole('MANAGER', 'CHEF')`.
  - `TableSessionController` (2): `merge`/`cancelMerge` → `hasAnyRole('MANAGER', 'STAFF')` (khớp `closeEmptySession`).
  - `CurrentUserController` (3): `updateCurrentProfile`/`changeCurrentPassword`/`uploadCurrentAvatar` → `isAuthenticated()`.
  - `ActiveSessionsController` (2): `revokeMySession`/`revokeOtherSessions` → `isAuthenticated()`.
- [x] `2.2` **Viết test RBAC & guard tự động (`WriteEndpointRbacSecurityTest` + cập nhật `SecurityConfigRegressionTest`):**
  - `@WebMvcTest` với `SecurityConfig` & `RoleHierarchy` cho cả positive và negative role trên `ComboController` (`create` + `toggleAvailable`), `CategoryController`, `MenuItemController` (`create` + `toggleAvailable`), `DiningTableController`, `KitchenController`, `TableSessionController` (`merge`, `cancelMerge`).
  - Kiểm chứng method-security guard độc lập (xác nhận `@PreAuthorize` thực sự chặn dù không đi qua URL matcher).
  - Reflection guard test (`WriteEndpointMethodSecurityGuardTest`) quét toàn bộ `@RestController`/`@Controller` trong `com.qros` bảo đảm 100% write endpoints non-public đều có `@PreAuthorize` (whitelist theo từng **`Class#method`** 2 chiều gồm 19 mục, quét cả `@RequestMapping` có method ghi hoặc `method` rỗng; kèm unit test cho helper `isWriteMapping`).
- [x] `2.3` **Refactor `SystemSettingsResponse.withoutWifiPassword()` (`API-F06`):**
  - Thêm `withoutWifiPassword()` trong `SystemSettingsResponse` và thay hàm private `maskWifiPassword` 38 tham số ở `SystemSettingsController`.
  - Thêm `SystemSettingsResponseTest` dùng reflection `SystemSettingsResponse.class.getRecordComponents()` với **giá trị khác nhau cho từng field** (kèm vòng lặp từng cờ `Boolean` độc lập) xác minh bảo toàn đủ 37 field còn lại và chỉ `wifiPassword == null`.
  - Chạy lại `Group4SecurityHardeningTest`.
- [x] `2.4` Chạy `mvn -f backend/pom.xml spotless:apply` và pass 100% `mvn -f backend/pom.xml --batch-mode -o verify` (`503/503` Surefire + `11/11` Failsafe PG16 & Redis 7 = **`514/514`**, `0` failures, `0` errors, `0` skipped, Spotless sạch `681` Java + `1` POM, ArchUnit `11/11`).

---

## Nhóm 3 — Frontend Implementation (kèm unit test ngay trong nhóm)

- [x] `3.1` **Bỏ gửi field `userId` thừa ở Kitchen API (`API-F01`):**
  - Cập nhật `orderService.js` (`markItemPrepared(itemId)`, `updateItemStatus(itemId, status)`, `batchUpdateItemStatus(itemIds, status)`).
  - Cập nhật `useOrderDetailActions.js` (bỏ prop `userId`), `OrderDetailModal.jsx` (bỏ truyền `userId: user?.userId`, giữ `useAuth()` vì dùng `user?.role === 'STAFF'`).
  - Cập nhật `useKitchenOrders.js` (bỏ `user?.userId`, xóa import `useAuth`, `const { user } = useAuth();` và dependency `user?.userId`).
- [x] `3.2` **Xóa dead wrappers (`API-FE01..FE05`):**
  - `orderService.js`: xóa `updateOrderStatus`, `cancelOrder`.
  - `inventoryService.js`: xóa `getItems` và `getItemsDeduped`.
  - `analyticsService.js`: xóa `getDishTrend`, `getRevenueForecast`, `getPopularDishesForecast`, `clearCache`, `export const clearAnalyticsCache` *(giữ các normalizer đang dùng trong `normalizeDashboardSummary`)*.
  - `authService.js`: xóa `refresh` và import thừa `refreshAccessToken`.
  - `profileService.js`: xóa export `clearCache` *(giữ biến nội bộ `clearProfileCache`)*.
- [x] `3.3` Thêm unit test `frontend/tests/unit/apiCleanupPhase1.test.js` và đăng ký tại `frontend/tests/run-tests.js` (kèm cập nhật assertion `authService.refresh` lỗi thời tại `frontendHardening.test.js` → kiểm tra `authService.login`/`logout` & `httpClient.refreshAccessToken`).
- [x] `3.4` Chạy pass 100% `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` (`255/255` PASS, ESLint `0` lỗi, Vite + PWA build `4.78s`).

---

## Nhóm 4 — Verification, Manual Check Stop Gate & Kế hoạch Đợt 2

- [x] Chỉ stage đúng các file Đợt 1 Spec `021` (tuyệt đối không `git add -A`).
- [x] **Điểm dừng kiểm tra / test tay của chủ dự án (trước khi commit/push PR 1):** *(Chủ dự án đã xác nhận commit & push PR 1 ngày `2026-12-31`)*
  - Đăng nhập `CHEF`: thao tác KDS (cập nhật trạng thái món, batch, hủy món) và bật/tắt hết món/combo; xác nhận `wifiPassword` bị ẩn khi gọi `GET /api/v1/settings`.
  - Đăng nhập `STAFF`: gộp bàn trên sơ đồ bàn và hủy món; xác nhận không tạo được combo/bàn (`403`).
  - Đăng nhập `MANAGER`/`ADMIN`: tạo/sửa combo, danh mục, món, bàn bình thường.
- [ ] *(Sau khi chủ dự án duyệt & merge Đợt 1)* Lập `plan.md` / `tasks.md` riêng cho **Đợt 2 (PR 2)** và lập **Change Proposal** cập nhật `docs/knowledge/04-tech/SYSTEM_DESIGN.md` & `docs/knowledge/KNOWLEDGE_HUB.md` khi đóng toàn bộ Spec `021`.
