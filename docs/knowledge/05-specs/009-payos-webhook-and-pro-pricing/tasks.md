# Execution Tasks `009`: PayOS Webhook Verification Hardening & Production Pro Pricing

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration
- [x] Xác nhận không cần tạo Flyway migration (`V1.14` đã backfill `gateway_order_code` cho giao dịch PayOS).

## Nhóm 2 — Backend Implementation & Tests
- [x] Siết chặt `PayosGateway.verifyWebhook`, `PayosWebhookController` và xóa PK fallback ở `PaymentPersistenceService`.
- [x] Cập nhật `SubscriptionProperties`, `SubscriptionService`, `SubscriptionStartupValidator`, `application*.yml`, `.env.example` và `render.yaml`.
- [x] Viết & cập nhật unit tests (`PayosGatewayTest`, `PayosWebhookControllerTest`, `PaymentHardeningRegressionTest`, `PaymentServiceTest`, `SubscriptionStartupValidatorTest`, `SubscriptionServiceTest`).
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` (396 Surefire + 8 Failsafe ITs).

## Nhóm 3 — Frontend Implementation
- [x] Không yêu cầu thay đổi Frontend (đã verify `164/164` tests, lint & build).

## Nhóm 4 — Verification & Sync-Back Proposal
- [x] Đối chiếu AC của `US-018`, `US-035` và chạy trọn bộ DoD cuối Đợt 1.
- [x] Đưa đề xuất cập nhật `BR-18`, `BR-38` và `SYSTEM_DESIGN.md` vào Sync-Back Proposal cuối Đợt 1 (chờ người dùng duyệt).
