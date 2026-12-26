# Technical Plan `016`: Quyền xem chi tiết đơn Mang về đang hoạt động cho `STAFF`

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp
- **Database / Flyway:** Không đổi schema (0 migration).
- **REST API / Security / Rate Limit:**
  - **Thêm endpoint:** `GET /api/v1/orders/active-takeaway/{id}`
  - **Security filter (`SecurityRoutes.STAFF_TAKEAWAY_DETAIL_GET`):** `ApiRoutes.ORDERS + "/active-takeaway/*"` — `hasAnyRole("MANAGER", "STAFF")` (nhờ `RoleHierarchy`, cho phép `STAFF`, `CASHIER`, `MANAGER`, `ADMIN`; chặn `CHEF` trả `403` và ẩn danh trả `401`). Dùng `*` để `CHEF` bị chặn `403` ngay cả khi truyền đoạn không phải số; danh sách `/active-takeaway` tiếp tục khớp `OPERATION_GET` trước đó.
  - **Method guard:** `@PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")` trên `StaffOrderController.getActiveTakeawayOrderById`.
  - **Service guard (`OrderQueryService.getActiveTakeawayOrderById`):** chỉ trả về khi `orderType == OrderType.TAKEAWAY` và `OrderStatus.ACTIVE_STATUSES.contains(status)` (`PENDING`, `SERVING` — gồm cả đã trả trước `PAID`, `AWAITING_PAYMENT`). Không hợp lệ → `BusinessException(ErrorCode.FORBIDDEN, ...)` (`403`); không tồn tại → `ErrorCode.ORDER_NOT_FOUND` (`404`). Không dùng `@Cacheable`.
  - **Giữ nguyên:** `GET /api/v1/orders/{id}` (`CASHIER_ORDER_HISTORY_GET`, `CASHIER+`).
- **WebSocket STOMP Topics:** Không đổi (`/topic/orders` vẫn kích hoạt `onOrderUpdate` nhưng frontend gọi endpoint active takeaway mới).

## 2. Danh sách File dự kiến thêm / sửa
### Backend (`backend/`)
- Sửa: `backend/src/main/java/com/qros/core/config/security/SecurityRoutes.java`
- Sửa: `backend/src/main/java/com/qros/core/config/security/SecurityConfig.java`
- Sửa: `backend/src/main/java/com/qros/modules/order/service/OrderQueryService.java`
- Sửa: `backend/src/main/java/com/qros/modules/order/service/OrderService.java`
- Sửa: `backend/src/main/java/com/qros/modules/order/controller/StaffOrderController.java`
- Tạo mới: `backend/src/test/java/com/qros/modules/order/service/OrderQueryServiceTest.java`
- Sửa: `backend/src/test/java/com/qros/core/config/security/RbacHardeningSecurityTest.java`
- Sửa: `backend/src/test/java/com/qros/core/config/security/SecurityConfigRegressionTest.java`

### Frontend (`frontend/`)
- Sửa: `frontend/src/entities/order/api/orderService.js`
- Sửa: `frontend/src/features/takeaway-management/ui/TakeawayManagement.jsx`
- Tạo mới: `frontend/tests/unit/batchB1TakeawayDetail.test.js`
- Sửa: `frontend/tests/run-tests.js`

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`
- [x] Ranh giới Modular Monolith (`ArchUnit`) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Bảo mật RBAC defense-in-depth (`SecurityRoutes` + `SecurityConfig` + `@PreAuthorize` + service guard, không dùng cache cũ)
- [x] FSD layer & Public API barrel (`orderService.getActiveTakeawayOrderById` export sẵn qua `@entities/order`)
- [x] Không đổi UI/CSS/màu/chuỗi hiển thị mới (giữ nguyên tokens & i18n `VI`/`EN`)
- [x] Chiến lược Test gắn vào từng nhóm task trong `tasks.md`
