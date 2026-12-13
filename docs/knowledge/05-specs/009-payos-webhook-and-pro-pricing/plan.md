# Technical Plan `009`: PayOS Webhook Verification Hardening & Production Pro Pricing

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp
- **Database / Flyway:** Không đổi schema (tái sử dụng `gateway_order_code` đã backfill từ `V1.14`).
- **REST API / Security / Rate Limit:** `POST /api/v1/webhooks/payos` giữ nguyên đường dẫn & `WebhookResponse`; payload chữ ký hợp lệ nhưng không thành công hoặc ping test trả `200 OK` no-op không chạm DB.
- **WebSocket STOMP Topics:** Không đổi.

## 2. Danh sách File dự kiến thêm / sửa
### Backend (`backend/`)
- `backend/src/main/java/com/qros/modules/payment/gateway/PayosGateway.java` — Luôn gọi `payOS.webhooks().verify(webhook)` trước; bắt buộc `success == true && "00".equals(webhook.getCode()) && "00".equals(data.getCode())`; bỏ qua an toàn test ping PayOS (`orderCode <= 0` hoặc test ping `orderCode == 123` kèm metadata thử nghiệm PayOS).
- `backend/src/main/java/com/qros/modules/payment/controller/PayosWebhookController.java` — Trả `200 OK` sớm khi `verifyWebhook` trả `null` để không mở giao dịch DB không cần thiết.
- `backend/src/main/java/com/qros/modules/payment/service/PaymentPersistenceService.java` — Xóa fallback `.orElseGet(() -> lockTransaction(gatewayOrderCode))` tại `lockTransactionByGatewayOrderCode`.
- `backend/src/main/java/com/qros/shared/subscription/SubscriptionProperties.java` — Đặt default an toàn (`49_000` / `599_000`).
- `backend/src/main/java/com/qros/modules/subscription/config/SubscriptionStartupValidator.java` *(NEW)* — Kiểm tra lúc khởi động: giá phải `> 0` ở mọi profile, và bắt buộc `>= 10_000 VND` ngoài `dev`/`test`.
- `backend/src/main/java/com/qros/modules/subscription/service/SubscriptionService.java` — Bỏ fallback `2_000` trong `normalizeAmount`, ném `IllegalStateException` nếu cấu hình giá không dương.
- `backend/src/main/resources/application.yml`, `application-dev.yml`, `application-prod.yml` — Chuyển giá test `2000`/`5000` về `application-dev.yml`; đặt default thương mại `49000`/`599000` ở `application.yml`; ép bắt buộc env ở `application-prod.yml`.
- `.env.example`, `render.yaml` — Bổ sung đủ 7 biến `SUBSCRIPTION_*`.
- Tests: `PayosGatewayTest.java` *(NEW)*, `PayosWebhookControllerTest.java`, `PaymentHardeningRegressionTest.java`, `SubscriptionStartupValidatorTest.java` *(NEW)*, `SubscriptionServiceTest.java`.

### Frontend (`frontend/`)
- Không thay đổi mã nguồn.

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`
- [x] Ranh giới Modular Monolith (`ArchUnit`) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Bảo mật Payment / Webhook / Idempotency
- [x] Không đổi UI / Design Tokens / i18n
- [x] Chiến lược Test gắn vào từng nhóm task trong `tasks.md`
