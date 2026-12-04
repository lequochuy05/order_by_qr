# Technical Plan `012`: Cross-Module Display, Input & API Wire Contract Standardization

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp
- **Database / Flyway:** Thêm mới `V1.28__Standardize_Phone_And_Subscription_Invoice_Precision.sql` (`subscription_invoices.amount` `NUMERIC(12,2)` → `NUMERIC(15,2)`, chuẩn hóa `users.phone` dạng `84`/`+84` sang `0xxxxxxxxx` có guard `WHERE NOT EXISTS`). Không sửa migration cũ.
- **REST API / Security / Rate Limit:**
  - Không thay đổi route hoặc RBAC quyền truy cập (`SecurityRoutes` giữ nguyên).
  - `AuthController` chuẩn hóa SĐT qua `PhoneUtils.normalizeVnPhone` trước khi bucket rate-limit.
  - Toàn bộ timestamp JSON serialize kèm offset `+07:00`, `LocalTime` serialize chuẩn `HH:mm`.
  - 12 endpoint phân trang + `GET /api/v1/subscription/invoices` chuyển sang `ApiResponse<PageResponse<T>>`, đặt `spring.data.web.pageable.max-page-size: 100`.
  - `GET /api/v1/analytics/orders/summary` chuyển từ `Map<String, Object>` sang `OrderAnalyticsSummaryResponse` (giữ nguyên JSON keys).
  - `OrderQueryService` & `AnalyticsService` hỗ trợ strip tiền tố `#` khi lọc `orderId`.
  - `PayosGateway` giới hạn description `<= 25` ký tự (`"QROS ORDER " + orderId`) và dùng `AppTime.ZONE`.
- **WebSocket STOMP Topics:** Không đổi danh sách 12 topic; `NotificationPayload` bổ sung `Instant timestamp` (serialize `+07:00`).

## 2. Danh sách File dự kiến thêm / sửa
### Backend (`backend/`)
- `db/migration/V1.28__Standardize_Phone_And_Subscription_Invoice_Precision.sql` (NEW)
- `shared/validation/PhoneUtils.java` (NEW), `shared/response/PageResponse.java` (NEW), `shared/constants/NumericDefaults.java`
- `core/config/JacksonConfig.java` (NEW), `core/config/JpaAuditingConfig.java` (NEW), `core/config/RedisConfig.java`, `core/config/DataInitializer.java`, `QrosApplication.java`, `application.yml`
- `modules/{auth,user,order,analytics,table,payment,subscription,inventory,menu,promotion,settings,notification,ai}/**`
- `infrastructure/mail/{SmtpEmailService.java, template/ResetPasswordTemplateBuilder.java}`

### Frontend (`frontend/`)
- `shared/lib/{formatters.js, validation.js (NEW), index.js, pagination.js, i18n/locales/{vi,en}.js}`
- `shared/ui/PaginationControls.jsx`
- `entities/{order,payment,promotion,service-request,subscription,table}/**`
- `widgets/{admin-layout,order-modals}/**`
- `pages/auth/{LoginPage,ForgotPasswordPage,ResetPasswordPage}.jsx`
- `features/**` (chuẩn hóa trên các slice bị lệch + phân trang hóa đơn ở `subscription-billing`)

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`
- [x] Ranh giới Modular Monolith (`ArchUnit` 11 rules) & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Bảo mật RBAC / Auth / Payment / Kho / Idempotency được bảo toàn
- [x] Design Tokens 2 tầng (`getStatusClasses`), Light/Dark & i18n `VI`/`EN`
- [x] Chiến lược Test gắn vào từng nhóm task trong `tasks.md`
