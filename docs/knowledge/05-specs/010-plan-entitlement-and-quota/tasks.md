# Execution Tasks `010`: Plan Feature Enforcement & Free Quota Hardening

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration
- [x] Xác nhận không cần tạo Flyway migration.

## Nhóm 2 — Backend Implementation & Tests
- [x] Gắn `@RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)` cấp class cho `AiMenuDescriptionController` và `AiStaffController`.
- [x] Bổ sung overload `LongSupplier` khóa dòng `RestaurantSubscription` vào `SubscriptionEntitlementPort` & `SubscriptionService`.
- [x] Bổ sung chặn lách hạn mức khi kích hoạt lại ở `UserService.update` và `DiningTableService.updateStatus` (cùng khóa ghi ở `create`).
- [x] Viết unit tests (`SubscriptionFeatureInterceptorTest`, `SubscriptionServiceTest`, `UserServiceTest`, `DiningTableServiceTest`) và integration test đồng thời (`PostgresFlywayAndDomainIT`).
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` (396 Surefire + 8 Failsafe ITs).

## Nhóm 3 — Frontend Implementation
- [x] Không yêu cầu thay đổi Frontend (đã verify `164/164` tests, lint & build).

## Nhóm 4 — Verification & Sync-Back Proposal
- [x] Đối chiếu AC của `US-036` và chạy trọn bộ DoD cuối Đợt 1.
- [x] Đưa đề xuất cập nhật `BR-37` và `SYSTEM_DESIGN.md` vào Sync-Back Proposal cuối Đợt 1 (chờ người dùng duyệt).
