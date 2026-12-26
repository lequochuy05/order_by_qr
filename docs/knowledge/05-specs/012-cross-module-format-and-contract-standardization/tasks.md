# Execution Tasks `012`: Cross-Module Display, Input & API Wire Contract Standardization

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify`
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run build:capacitor`

---

## Nhóm 1 — Database & Migration (kèm test)
- [x] Tạo migration `V1.28__Standardize_Phone_And_Subscription_Invoice_Precision.sql` (chỉ thêm mới, không sửa migration cũ)
- [x] Cập nhật `SubscriptionInvoice.amount` (`precision = 15, scale = 2`) và kiểm chứng schema qua `HibernateEntityMetadataTest` & `PostgresFlywayAndDomainIT`

## Nhóm 2 — Backend Implementation (kèm test ngay trong nhóm)
- [x] Xây dựng `PhoneUtils`, `PageResponse<T>`, `JacksonConfig` (`+07:00`, `HH:mm`), `JpaAuditingConfig` (`AppTime`), cập nhật `RedisConfig`, `NumericDefaults`, `application.yml`
- [x] Đồng bộ Auth/User (`PhoneUtils`, rate-limit trước chuẩn hóa), Order/Analytics (`#ID` search, `OrderAnalyticsSummaryResponse`, `AppTime`), Table (`.trim()`), Payment (`PayosGateway` <= 25 ký tự + `AppTime`, `PaymentOrderResponse`), Subscription (`PageResponse` cho `/invoices`), AI (`LocalDate invoiceDate`, `BigDecimal` %), Notification (`NotificationPayload.timestamp`), `Locale.ROOT`, và 2 mẫu Email tiếng Việt
- [x] Viết/cập nhật Unit & Integration Test (`PhoneUtilsTest`, `PageResponseTest`, `JacksonConfigTest`, `ResetPasswordTemplateBuilderTest`, AI/Order/Analytics/Payment/Subscription/Auth tests)
- [x] Chạy pass `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify`

## Nhóm 3 — Frontend Implementation (kèm test ngay trong nhóm)
- [x] Mở rộng `@shared/lib` (`formatters.js`, `validation.js`, `index.js`, `pagination.js`, `locales/{vi,en}.js`) và `PaginationControls.jsx`
- [x] Chuẩn hóa `entities/`, `widgets/` (kèm `adminRouteMeta.js` sửa `AdminHeader`), `pages/auth/` và toàn bộ `features/` bị lệch (kèm phân trang hóa đơn `BillingManagement.jsx`)
- [x] Viết/cập nhật Unit Test tại `frontend/tests/unit/` (`validation.test.js`, `formatters.test.js`, `invoiceGenerator.test.js`, `promotion.test.js`, `subscription.test.js`, ...)
- [x] Chạy pass `npm --prefix frontend run lint && npm --prefix frontend test && npm --prefix frontend run build && npm --prefix frontend run build:capacitor`

## Nhóm 4 — Verification & Sync-Back (Đã hoàn tất)
- [x] Đối chiếu toàn bộ Acceptance Criteria & chạy `npm run check`
- [x] Đã lập và duyệt **Change Proposal (`SB-25` → `SB-29`)** (`04-tech/SYSTEM_DESIGN.md`, `02-design/DESIGN_SYSTEM.md`, `KNOWLEDGE_HUB.md`) và đóng `Archived` (`2026-12-02`).
- [x] *(Đã duyệt `2026-12-02`)* Ghi diff `SB-25` → `SB-29` vào `docs/knowledge/`, thêm 1 dòng `Sync Changelog` tại `KNOWLEDGE_HUB.md`, chuyển `spec.md` sang `Status: Archived`
