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
- [x] Chạy pass `mvn -f backend/pom.xml --batch-mode verify` *(không giữ số test tĩnh cũ; xem log CI mới nhất tại `06-qa/000-baseline/test-report.md`)*.

## Nhóm 3 — Frontend Implementation
- [x] Không yêu cầu thay đổi Frontend (đã verify unit tests, lint & build).

## Nhóm 4 — Verification & Change Proposal
- [x] Đối chiếu AC của `US-018`, `US-035` và chạy trọn bộ DoD cuối Đợt 1.
- [x] Đã đưa đề xuất cập nhật `BR-18`, `BR-38` và `SYSTEM_DESIGN.md` vào hồ sơ & đóng trạng thái `Archived` (`2026-12-07` tại `KNOWLEDGE_HUB.md`).
