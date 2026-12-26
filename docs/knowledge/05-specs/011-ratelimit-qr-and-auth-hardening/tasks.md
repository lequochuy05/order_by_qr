# Execution Tasks `011`: Rate-Limit Proxy IP, Secret Validation, Self-Checkout IDOR & Auth/RBAC Hardening

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration
- [x] Xác nhận không cần tạo Flyway migration.

## Nhóm 2 — Backend Implementation & Tests
- [x] Sửa `AppProperties`, `ClientAddressResolver`, `application*.yml`, `.env.example`, `render.yaml` (tắt `CF-Connecting-IP` mặc định, thêm `trusted-proxy-hops`, bổ sung rate-limit rules).
- [x] Thêm `SecretValidator` cho `JwtService` & `TableQrSecurityService` và `ProductionSecurityConfigValidator` (kiểm tra `refresh-cookie-secure` trên `prod`).
- [x] Đảo thứ tự xác thực `sessionToken` + `tableCode` trước `loadForGatewayOperation` tại `CustomerSelfCheckoutService`.
- [x] Nâng cấp `RefreshTokenService` / `RedisRefreshTokenStore` (family revocation on reuse), `AccountLockoutService` (bounded Caffeine fallback), `Admin2faService` (email-hash cooldown & revoke previous ticket).
- [x] Thu hẹp `GET /api/v1/orders` & `GET /api/v1/orders/{id}` (`StaffOrderController`, `SecurityRoutes`), đăng ký tường minh `/active-takeaway` và sửa `WebMvcConfig`.
- [x] Viết & cập nhật toàn bộ Unit + Integration Tests cho Spec 011.
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` và các bước `frontend test / lint / build`.

## Nhóm 3 — Frontend Implementation
- [x] Không yêu cầu thay đổi Frontend (đã verify unit tests, lint & build).

## Nhóm 4 — Verification & Change Proposal
- [x] Đối chiếu AC của `US-001`..`US-004`, `US-018`, `US-019`.
- [x] Đã tổng hợp đề xuất cho cả 3 spec (`009`, `010`, `011`) và đóng trạng thái `Archived` (`2026-12-07` tại `KNOWLEDGE_HUB.md`).
