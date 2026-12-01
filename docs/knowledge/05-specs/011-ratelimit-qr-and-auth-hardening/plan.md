# Technical Plan `011`: Rate-Limit Proxy IP, Secret Validation, Self-Checkout IDOR & Auth/RBAC Hardening

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp
- **Database / Flyway:** Không đổi schema.
- **REST API / Security / Rate Limit:**
  - `GET /api/v1/orders`, `GET /api/v1/orders/{id}`: chỉ cho `MANAGER`, `CASHIER` (và `ADMIN` qua `RoleHierarchy`); `STAFF`/`CHEF` bị chặn `403`. `/orders/active`, `/orders/active-takeaway`, `/orders/table-board` giữ nguyên quyền cho `MANAGER`, `STAFF`, `CHEF`.
  - `GET /api/v1/public/tables/{tableCode}/self-checkout/{transactionId}`: xác thực `sessionToken` thuộc phiên của `tableCode` trước khi tra cứu `transactionId` (token giả luôn nhận `TABLE_SESSION_INVALID`).
  - `rate-limit.rules`: thêm `public:request-payment`, `public:service-requests-cancel`, `public:current-order`, `public:service-requests-read`; cập nhật `public:start-session` lên `20/1m`.
- **WebSocket STOMP Topics:** Không đổi.

## 2. Danh sách File dự kiến thêm / sửa
### Backend (`backend/`)
- `backend/src/main/java/com/qros/shared/config/AppProperties.java` — Thêm `trustCloudflareHeader` (default `false`) và `trustedProxyHops` (default `0`) trong `AppProperties.Security`.
- `backend/src/main/java/com/qros/shared/ratelimit/ClientAddressResolver.java` — Chỉ đọc `CF-Connecting-IP` khi `trustCloudflareHeader == true`; hỗ trợ bỏ qua `trustedProxyHops` proxy công khai tin cậy tính từ phải sang trái trên `X-Forwarded-For`.
- `backend/src/main/java/com/qros/shared/security/SecretValidator.java` *(NEW)* — Kiểm tra secret `>= 32 UTF-8 bytes` và từ chối chuỗi mẫu `replace-with-*` / placeholder phổ biến.
- `backend/src/main/java/com/qros/shared/security/JwtService.java` & `backend/src/main/java/com/qros/modules/table/service/TableQrSecurityService.java` — Áp dụng `SecretValidator`.
- `backend/src/main/java/com/qros/core/config/security/ProductionSecurityConfigValidator.java` *(NEW)* — Xác nhận `security.jwt.refresh-cookie-secure == true` khi chạy profile `prod`.
- `backend/src/main/java/com/qros/modules/table/repository/TableSessionTokenRepository.java`, `TableSessionService.java`, `OrderSettlementService.java`, `CustomerSelfCheckoutService.java` — Xác thực `sessionToken` + `tableCode` trước khi tải `PaymentTransaction`.
- `backend/src/main/java/com/qros/modules/auth/store/RefreshTokenStore.java`, `RedisRefreshTokenStore.java`, `RefreshTokenService.java` — Phát hiện replay `jti` cũ trên family đang mở và thu hồi nguyên tử cả family trong Redis Lua script.
- `backend/src/main/java/com/qros/modules/auth/service/AccountLockoutService.java` — Bổ sung bounded Caffeine fallback (`maximumSize=50_000`) chống fail-open khi Redis gián đoạn.
- `backend/src/main/java/com/qros/modules/auth/service/Admin2faService.java` — Cooldown 60s theo SHA-256 hash `email`, thu hồi ticket cũ khi phát hành ticket mới.
- `backend/src/main/java/com/qros/modules/order/controller/StaffOrderController.java`, `SecurityRoutes.java`, `WebMvcConfig.java` — Thu hẹp RBAC `GET /orders` & `GET /orders/{id}` về `MANAGER`/`CASHIER`, khai báo tường minh `/active-takeaway` trong `SecurityRoutes.OPERATION_GET`, dùng `ApiRoutes.PREFIX + "/**"` ở `WebMvcConfig`.
- `application.yml`, `application-prod.yml`, `.env.example`, `render.yaml` — Bổ sung cấu hình proxy hops, Cloudflare flag & các rate-limit rules bị sót.
- Tests: `ClientAddressResolverTest`, `TableQrSecurityServiceTest`, `ProductionSecurityConfigValidatorTest` *(NEW)*, `CustomerSelfCheckoutServiceTest`, `RefreshTokenServiceTest`, `AccountLockoutServiceTest`, `Admin2faServiceTest`, `RbacHardeningSecurityTest`, `SecurityConfigRegressionTest`, `RedisAuthAndConcurrencyIT`.

### Frontend (`frontend/`)
- Không thay đổi mã nguồn.

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`
- [x] Ranh giới Modular Monolith (`ArchUnit`) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Bảo mật Auth, 2FA, Lockout, Refresh Rotation, RBAC & Public QR Self-Checkout
- [x] Chiến lược Test gắn ngay vào từng nhóm task
