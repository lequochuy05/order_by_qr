# Technical Plan `010`: Plan Feature Enforcement & Free Quota Hardening

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp
- **Database / Flyway:** Không đổi schema (tái sử dụng `RestaurantSubscriptionRepository.findByIdForUpdate(SINGLETON_ID)`).
- **REST API / Security / Rate Limit:**
  - `POST /api/v1/ai/menu-item/description` & `POST /api/v1/ai/staff/query`: trả `402 PRO_PLAN_REQUIRED` khi gói hiện tại không có `AI_OPERATIONS_SUITE`.
  - `PUT /api/v1/users/{id}` (kích hoạt sang `ACTIVE`) & `PATCH /api/v1/tables/{id}/status` (`INACTIVE` → trạng thái hoạt động): trả `402 PLAN_LIMIT_EXCEEDED` nếu đã chạm giới hạn gói `FREE`.
- **WebSocket STOMP Topics:** Không đổi.

## 2. Danh sách File dự kiến thêm / sửa
### Backend (`backend/`)
- `backend/src/main/java/com/qros/modules/ai/controller/AiMenuDescriptionController.java` — Gắn `@RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)` cấp class.
- `backend/src/main/java/com/qros/modules/ai/controller/AiStaffController.java` — Chuyển `@RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)` lên cấp class.
- `backend/src/main/java/com/qros/shared/subscription/SubscriptionEntitlementPort.java` — Bổ sung overload `LongSupplier` (`assertTableLimitNotExceeded(LongSupplier)`, `assertUserLimitNotExceeded(LongSupplier)`) để thực hiện đếm **bên trong** khóa `PESSIMISTIC_WRITE` mà không vi phạm ranh giới module.
- `backend/src/main/java/com/qros/modules/subscription/service/SubscriptionService.java` — Triển khai 2 overload `LongSupplier`: khóa `loadOrCreateSingletonForUpdate(now)` trước khi đánh giá supplier đếm tài nguyên.
- `backend/src/main/java/com/qros/modules/user/service/UserService.java` — Gọi `assertUserPlanLimit()` có khóa khi `create` (`ACTIVE`/null) và khi `update` kích hoạt lại từ khác `ACTIVE` sang `ACTIVE`.
- `backend/src/main/java/com/qros/modules/table/service/DiningTableService.java` — Tách pre-check `readOnly` (không khóa) và check `write` (có khóa) trong `create`, đồng thời bổ sung kiểm tra có khóa trong `updateStatus` khi bật từ `INACTIVE` sang trạng thái hoạt động.
- Tests: `SubscriptionFeatureInterceptorTest.java`, `SubscriptionServiceTest.java`, `UserServiceTest.java`, `DiningTableServiceTest.java`, `PostgresFlywayAndDomainIT.java` (integration test kích hoạt đồng thời trên PostgreSQL 16).

### Frontend (`frontend/`)
- Không thay đổi mã nguồn.

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`
- [x] Ranh giới Modular Monolith (`ArchUnit` — 0 cross-module repo, 0 bean cycles) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Khóa bi quan `PESSIMISTIC_WRITE` trên singleton `restaurant_subscriptions`
- [x] Chiến lược Test gắn ngay vào từng nhóm task
