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
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` *(không giữ số test tĩnh cũ; xem log CI mới nhất tại `06-qa/000-baseline/test-report.md`)*.

## Nhóm 3 — Frontend Implementation
- [x] Không yêu cầu thay đổi Frontend (đã verify unit tests, lint & build).

## Nhóm 4 — Verification & Change Proposal
- [x] Đối chiếu AC của `US-036` và chạy trọn bộ DoD cuối Đợt 1.
- [x] Đã đưa đề xuất cập nhật `BR-37` và `SYSTEM_DESIGN.md` vào hồ sơ & đóng trạng thái `Archived` (`2026-12-07` tại `KNOWLEDGE_HUB.md`).
