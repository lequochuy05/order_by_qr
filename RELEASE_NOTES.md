# Release Notes — QROS (Smart QR Order & Restaurant Operating System)

Tài liệu ghi nhận lịch sử phát hành, các tính năng chính đã đóng gói, các lỗi đã khắc phục và giới hạn hiện tại của hệ thống **QROS**.

---

## Release `v1.5.0` *(Tag `v1.5.0` · `master` @ `be0f563` · build `10500` · `2027-01-01`)*

> **Trạng thái:** Đã phát hành từ nhánh `master` (`be0f563`), đánh dấu **`Latest`** trên GitHub Releases kèm `QROS-android-debug.apk` (label `QROS-v1.5.0-android.apk`, `SHA-256: 0ee183eadce9ef9438d9a469e92ed3494d3e4459b279c5c83987de3d112826af`) và `QROS-ios-unsigned.ipa` (label `QROS-v1.5.0-ios-unsigned.ipa`, `SHA-256: 7174e83913d236ad823663b37304fc752e88ed49eb5383ff58e379442134c986`). Hợp nhất toàn bộ thay đổi từ sau `v1.4.0` (`01d40aa`), gồm **Spec 019**, **Spec 020**, **Spec 021**, hotfix `AuthContext`, đồng bộ version `1.5.0` (build `10500`) và tự động hóa build **Android APK** trên GitHub Actions.

- **Dọn dẹp, Gom nhóm & Chuẩn hóa API (`Spec 021` · PR `#28`):**
  - Bổ sung `@PreAuthorize` defense-in-depth cho **30 endpoint ghi non-public** trên **8 controller** kèm `WriteEndpointMethodSecurityGuardTest` & `WriteEndpointRbacSecurityTest`.
  - Gom menu khách về **1 call `GET /api/v1/public/catalog`** (`PUBLIC_MENU` evict `AFTER_COMMIT` đủ 4 nguồn); chuyển thao tác bếp sang `PATCH /api/v1/kitchen/items/{id}/status` (`FINISHED`) và `DELETE /api/v1/orders/items/{id}` (bỏ gửi `userId` thừa).
  - Đánh dấu `@Deprecated(since = "1.4.1", forRemoval = true)` 5 endpoint cũ (`/public/categories`, `/public/menu-items`, `/public/combos`, `PATCH /kitchen/items/{id}/prepared`, `DELETE /kitchen/items/{id}`); xóa 13 endpoint trùng / `0` caller FE (`ForecastController`, `/analytics/sales-trend`, `/combos/active`, `/inventory/items/low-stock`, `/promotions/active`, `/promotions/management-summary`, `/public/tables/by-code/{tableCode}`, `/tables/code/{tableCode}`, `/recommendations/item/{itemId}`, `/orders/table/{tableId}/preview`, `/public/orders/preview`, `/orders/active`) và dọn route chết ở `SecurityRoutes.java` (giữ nguyên toàn bộ wildcard `MANAGER_*`).
  - Refactor `SystemSettingsResponse.withoutWifiPassword()`; hotfix `AuthContext.jsx` dùng `refreshAccessToken()` từ `@shared/api/httpClient.js` kèm test hồi quy quét đa dòng trong `apiCleanupPhase1.test.js`.
- **Bảo mật JWT `jti` & Thu hồi phiên tức thời (`Spec 020` · `V1.33` · PR `#27`):**
  - Thêm claim `jti` cho Access Token, cột `users.token_version` (`V1.33`) tăng nguyên tử & đọc trực tiếp từ DB tại 4 điểm xác thực (`JwtAuthFilter`, WS `CONNECT`, WS `SUBSCRIBE`, `RefreshTokenService`), `WebSocketSessionRegistry` ngắt WS chọn lọc (`1008`) và nút thu hồi toàn bộ phiên (`ADMIN`-only) tại `/admin/staffs` (`SCR-21`).
- **Cấu hình thời tiết & Bản đồ MapLibre (`Spec 019` · `V1.32` · PR `#26`):**
  - Lưu tọa độ & bật/tắt widget thời tiết trong `system_settings` (`V1.32`), danh sách 34 tỉnh/thành sau 01/07/2025, proxy geocode `ADMIN` (`GET /api/v1/settings/geocode`), GPS 3 ngưỡng sai số, bản đồ vector `maplibre-gl` lazy-load và fallback **MET Norway** khi Open-Meteo trả HTTP `429` (`d14cbef`).
- **Build & Đóng gói Mobile (`v1.5.0`, build `10500`):**
  - Đồng bộ `1.5.0` / `10500` trên `backend/pom.xml`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/android/app/build.gradle`, `frontend/ios/App/App.xcodeproj/project.pbxproj`.
  - Thêm workflow `.github/workflows/android-build.yml` (actions ghim commit SHA) tự động build APK debug-signed, xác minh embedded web bundle (`https://api.wqros.app`, `wss://api.wqros.app/ws`, `/public/catalog`, `0` chuỗi cũ) và đính kèm lên GitHub Release.
- **Kiểm chứng & Assets:**
  - Backend: `mvn -f backend/pom.xml --batch-mode -o verify` — **`515/515` PASS** (`504` Surefire + `11` Failsafe PG16 & Redis 7, Spotless sạch `679` Java + `1` POM, ArchUnit `11/11`).
  - Frontend: **`259/259` PASS**, ESLint `0` lỗi, Vite + PWA build `4.53s` (`92 entries / 1500.66 KiB`).
  - Playwright E2E (môi trường cô lập): Batch 1 `6/6` PASS; Batch 2 `30/32` PASS (`0` console/page/HTTP errors trên cả 6 vai trò; `TC-000-039` `200`, `TC-000-051` `400` đúng `BR-14`, `TC-000-081` đủ 8 tab).
  - DB: Flyway **`34` migrations** (`V1`–`V1.33`).
  - GitHub Actions: `CI` (`53098096889`), `Build Android APK` (`53098601085`), `Build iOS IPA` (`53098601067`) đều **PASS**.
  - Android APK: `QROS-android-debug.apk` / label `QROS-v1.5.0-android.apk` (`6,259,052` bytes, `SHA-256: 0ee183eadce9ef9438d9a469e92ed3494d3e4459b279c5c83987de3d112826af`, `versionCode 10500`, `versionName "1.5.0"`).
  - iOS IPA (unsigned): `QROS-ios-unsigned.ipa` / label `QROS-v1.5.0-ios-unsigned.ipa` (`2,292,813` bytes, `SHA-256: 7174e83913d236ad823663b37304fc752e88ed49eb5383ff58e379442134c986`).

---

## Release `v1.4.0` *(Tag `v1.4.0` · `master` @ `01d40aa` · `2026-12-27`)*

> **Trạng thái:** Đã phát hành từ nhánh `master` (`01d40aa`, PR `#25`), đánh dấu **`Latest`** trên GitHub Releases kèm `QROS-v1.4.0-android.apk` (`SHA-256: 0fcbbc42a61a253898833f23be29f89da9921c708a71c03cf4d3a6492b80c571`). Hợp nhất toàn bộ thay đổi từ sau GitHub Release `v1.2.1` (bao gồm `v1.3.0`, Security P0, gỡ Twilio SMS, Group 2, Group 3 / `Spec 017`, hotfix Production PWA/chunk recovery và Group 4 Part A / `Spec 018`).

- **Security Audit Logs & Active Sessions (`Spec 018`, `V1.31`):**
  - Migration `V1.31__Security_Audit_Logs_And_Function_Search_Path.sql`: bảng append-only `security_audit_logs` + 3 index và cố định `SET search_path = public, pg_temp` cho 4 hàm PL/pgSQL (`rebuild_daily_order_activity_summary`, `apply_daily_order_activity_delta`, `sync_order_reporting_fact`, `soft_delete_session_memberships`).
  - Phát `DomainEvents.SecurityAuditEvent` từ `auth`, `user`, `settings` (`REQUIRES_NEW`, không ghi secret/token/OTP); API `GET /api/v1/security/audit-logs` (`ADMIN`-only, lọc `eventType`/`severity`/`actorEmail`, mặc định `24` dòng / tối đa `100`).
  - Metadata phiên Redis (`<sessionKey>:meta`), API tự phục vụ (`GET /api/v1/auth/sessions`, `DELETE /api/v1/auth/sessions/{familyId}`, `POST /api/v1/auth/sessions/revoke-others`) và Admin (`DELETE /api/v1/security/users/{userId}/sessions`).
  - UI `/admin/profile`: `ProfileSessionsSection.jsx` (mọi vai trò) & `ProfileSecurityAuditSection.jsx` (`ADMIN`, sửa `data?.page → data?.number`); chuẩn hóa phân trang **`24` dòng + `PaginationControls`** (đồng bộ `BillingManagement.jsx`).
- **Admin TOTP 2FA, QR ZXing cục bộ & Supply Chain (`Spec 017`, `V1.30`):**
  - Admin TOTP 2FA (RFC 6238, AES-256-GCM qua `APP_TOTP_ENCRYPTION_KEY`) + 10 mã khôi phục dùng 1 lần băm SHA-256 (`user_recovery_codes`, `/api/v1/auth/2fa/*`, `ProfileTotpSection.jsx`).
  - Thay `io.jsonwebtoken:jjwt@0.11.5` bằng `spring-security-oauth2-jose` (`NimbusJwtEncoder` / `NimbusJwtDecoder`).
  - Tách ảnh QR bàn khỏi Cloudinary sang ZXing cục bộ (`GET /api/v1/public/tables/code/{tableCode}/qr.png`, `local_qr_*`, `public:table-qr-png` `60/1m`); tắt SMTP fallback trên `prod` (`APP_SMTP_FALLBACK_ENABLED=false`).
  - Khóa tài khoản theo `(email + clientIp)` (5/15m) kèm trần phụ toàn email (25/15m); ghim commit SHA GitHub Actions, ghim digest Docker (`USER 101` ở frontend), mã hóa AES-256 cho `scripts/backup-postgres.sh` & `restore-postgres.sh`.
- **Hardening P0, Group 2 & `SEC-09/13/14`:**
  - Nâng Spring Boot `4.1.2 → 4.1.4`, `axios ^1.23.0` + overrides (`es-toolkit`, `terser`, `tar`), thêm `OriginVerificationFilter` (`X-Origin-Verify`) & `ProductionSecurityConfigValidator`.
  - Gỡ adapter SMS / Twilio và 2 endpoint khôi phục mật khẩu bằng SĐT; gỡ `sockjs-client`, chuyển sang **native WebSocket `/ws`** (`wss://api.wqros.app/ws`).
  - Tự host font `@fontsource/*`, proxy thời tiết `GET /api/v1/public/weather` (cache 30 phút), bắt buộc header `X-Session-Token` cho 3 GET phiên bàn, chống CSV Formula Injection, escape HTML email & giới hạn DTO AI.
  - `TokenBlacklistService` chuyển `fail-closed` trên luồng ghi/nhạy cảm kèm cảnh báo `ERROR` giới hạn tần suất 60s; JSON `401` trực tiếp (`details: {}`); thu gọn `PublicSettingsResponse` (bỏ 7 cờ vận hành nội bộ); `logoUrl` HTTPS; ẩn `wifiPassword` với `CHEF`; PayOS chặn `\` ở `resolveReturnPath` & allowlist `https://*.payos.vn`; gỡ inline `onclick` ở `invoiceGenerator.js`.
- **Hotfix Production PWA & Chunk Recovery (`7bf4c18`, `7ffb1aa`):**
  - Inline `urlPattern` trong Workbox (`vite.config.js`, sửa `ReferenceError: CACHEABLE_PUBLIC_API_PATHS is not defined`), gỡ directive CSP `navigate-to`, thêm `mobile-web-app-capable`.
  - Thêm `preloadRecovery.js` (`vite:preloadError` tự reload với cooldown 15s) và loại trừ `/assets/`, `/api/v1/`, `/ws` khỏi SPA fallback trong `frontend/vercel.json`.
- **Kiểm chứng & Assets:**
  - Backend `mvn spotless:check verify`: **`473/473` PASS** (`464` Surefire + `9` Failsafe Testcontainers PG16/Redis 7, ArchUnit `11/11`, Spotless sạch).
  - Frontend: **`242/242` PASS**, ESLint sạch, Vite/PWA build `92 entries / 1498.43 KiB`.
  - DB: `39` bảng · `32` Flyway migrations (`V1`–`V1.31`).
  - GitHub Actions `CI` trên `master` (`01d40aa`) & `Build iOS IPA` trên tag `v1.4.0`: **PASS**.
  - Android APK: `QROS-v1.4.0-android.apk` (`6,761,718` bytes, `build:android` trỏ `https://api.wqros.app` & `wss://api.wqros.app/ws`, debug-signed, `versionCode 1` / `versionName "1.0"`).
  - iOS IPA (unsigned): `QROS-ios-unsigned.ipa` / label `QROS-v1.4.0-ios-unsigned.ipa` (`1,860,508` bytes, `SHA-256: 08ca348eef40f4aab998a05d1a0577c34a7d2f724c9902462c10c501cd817282`, đã tự động đính kèm trên Release `v1.4.0`).

---

## Release `v1.3.0` *(Tag `v1.3.0` · `master` · `2026-12-26`)*

> **Trạng thái:** Đã phát hành từ nhánh `master` (nền mã nguồn `a840d59`), hoàn tất **`Gate 1 → Gate 6`**, kiểm chứng CI đầy đủ (**`434/434` BE + `226/226` FE**) và smoke-test Production luồng **Public** (`UAT-15`, `2026-12-26`).

- **Tên miền Production chính thức (`d5e27b1`):** `app.wqros.app` (primary) & `wqros.app` (`HTTP/2 308 → https://app.wqros.app/`, Vercel `DNS only`), `api.wqros.app` (Backend qua Cloudflare `Proxied` → Render origin `wqros-backend.onrender.com`).
- **Đồng bộ `render.yaml` & tài liệu triển khai:** Cập nhật `APP_FRONTEND_BASE_URL=https://app.wqros.app`, mở rộng `APP_CORS_ALLOWED_ORIGINS` (vẫn giữ `https://wqros.vercel.app` để tương thích ngược các link/QR cũ), đồng bộ `README.md`, `frontend/README.md`, `.env.example`, `docs/USER_GUIDE.md`, `docs/DEPLOYMENT_PRODUCTION.md`.
- **Giữ nguyên `APP_TRUST_CLOUDFLARE_HEADER=false`:** Chưa bật do chưa kiểm chứng luồng header IP qua Cloudflare và chưa khóa truy cập trực tiếp vào origin `*.onrender.com`.
- **Hoàn tất & kiểm live Group B (`BD-01..05` · `2026-12-26`, duyệt bởi Lê Quốc Huy):**
  - **`B1` (`Spec 016` `Archived`, `BUG-FE-026`):** Mở endpoint chuyên biệt `GET /api/v1/orders/active-takeaway/{id}` (`STAFF_TAKEAWAY_DETAIL_GET`, guard `TAKEAWAY` + `ACTIVE_STATUSES`, không cache `ORDER_ID_CACHE`) và chuyển `TakeawayManagement.jsx` (`handleDetail` + `OrderDetailModal.onOrderUpdate`) sang endpoint mới; giữ nguyên `GET /api/v1/orders/{id}` cho `CASHIER+` (`433/433` BE + live `22/22` API & Playwright `STAFF`/`CASHIER`/`MANAGER` `PASS`).
  - **`B2` (`BD-02`, `BUG-FE-006`):** Tách rõ nhãn/chú thích **Doanh thu thuần** (`Net revenue`) và **Doanh thu gộp theo món** (`Gross item revenue`) trên `RevenueStats`, `TopDishesStats`, `TopDishesTableSection` (`DailySummaryRepository` & `AnalyticsQueryRepository` đã xác nhận lọc nhất quán `COMPLETED + PAID` theo `business_date`).
  - **`B3` (`BD-03`, `EV-034`):** Đổi nhãn cột tồn trong `BomRecipeTable` sang **`Khả dụng (đã trừ giữ chỗ)`** / **`Available (excl. reserved)`** kèm tooltip `onHand - reserved`.
  - **`B4` (`BD-04`, `EV-036`):** Đồng bộ `role="switch"` (`aria-checked`, `aria-label`, `title`) theo trạng thái hiện tại (**`Đang mở bán` / `Hết món` / `Đang ẩn`**, EN tương ứng) trên cả `MenuListView` và `MenuCard`.
  - **`B5` (`BD-05`, `EV-039`):** Giữ giới hạn `tableNumber` tối đa `10` ký tự, bổ sung `maxLength={10}`, helper text VI/EN, validate client, map `VALIDATION_ERROR` theo field (`getErrorDetails` hỗ trợ `must not exceed`) và giữ nguyên `TABLE_NUMBER_EXISTS` (`226/226` FE tests + Playwright `REG-B2..B5` `PASS`).
- **Đóng Gate 6 — QA Baseline Run #5 (`2026-12-26`):** **`108/108` TC `Approved` đạt `PASS`** (`48/48 P0`, `38/38 P1`, `22/22 P2` AI mock; `0` bug Critical/Major mở; PayOS dùng Mock webhook `OQ-17`). Kiểm chứng lại trước release: Backend **`434/434` PASS** (`425` Surefire + `9` Failsafe Testcontainers PG16/Redis 7, Spotless clean `635` Java + `1` POM) và Frontend **`226/226` PASS** (ESLint clean, Vite + PWA build `3.88s`, precache `78 entries / 1332.63 KiB`).
- **Tối ưu Render Docker & Ops (`7b247b1`, `a7228a8`, `a840d59`):** Bổ sung cache Maven offline layer, dùng Google Maven Central mirror trong `Dockerfile` (tránh HTTP `429` khi build trên Render), mở rộng `.dockerignore`, thêm `buildFilter` trong `render.yaml`, và chuẩn hóa skill `.agents/skills/release-deploy-ops/`.
- **Smoke-Test Production Public Live (`UAT-15`, `2026-12-26`):** Xác minh live `https://api.wqros.app/actuator/health` (`UP`, Cloudflare → Render), CORS preflight `HTTP/2 200` cho cả 3 origin (`app.wqros.app`, `wqros.app`, `wqros.vercel.app`), route `Spec 016` (`/api/v1/orders/active-takeaway/1` → `401 UNAUTHORIZED`), `GET /api/v1/public/catalog` (`200`), `/sw.js` (`no-store`, `Service-Worker-Allowed: /`, CSP `api.wqros.app`), Vercel rewrite `/api/v1/public/settings` (`200`), `https://wqros.app` (`308 → https://app.wqros.app/`), cùng luồng trình duyệt công khai (`Landing`, `/login`, `SCR-05` QR không hợp lệ khóa đặt món/`Gọi NV`, `SCR-07` `404`) với `0` console error và `0` page error. *Phạm vi Public-only: chưa bao gồm kiểm tra đăng nhập/WebSocket/QR hợp lệ trên Production và chưa kiểm live PayOS sandbox callback (`UAT-11`).*

---

## Release `v1.2.0` *(Tag `v1.2.0` · `master` `7e42c16` · Cập nhật `2026-12-13`)*

> **Trạng thái:** Đã hợp nhất vào nhánh `master` qua PR `#22` (`7e42c16`, gắn tag `v1.2.0`) cùng đợt hợp nhất **Design System Consolidation (`2026-12-13`)**; **`BUG-AG-007`** và **`BUG-AG-005`** đã được sửa trong mã nguồn (`Batch C1/C2`), còn `BD-01..05` đã chốt hướng Option A (chưa triển khai code).

### Tính năng mới & Cải tiến nổi bật
- **Design System Consolidation (`2026-12-13`):** Hợp nhất xuyên suốt `tokens.css`, `chartTheme.js`, `figma-tokens.json`, tài nguyên Figma (`QROS Primitives`/`Semantic`/`Layout`, `26` màn Customer + `24` màn Admin) và shared UI primitives (`DataTable`, `FilterChip`, `SegmentedTabs`, `StatusBadge`, `CheckboxCard` tone `forest`, `StatusModal` 44px close, `SaveButton` `size` prop) kèm unit test `designSystem.test.js`.
- **Sơ đồ bàn mở rộng theo khu vực (`Spec 015`, `V1.29`):** Phân khu/tầng (`tables.area`), tìm kiếm không dấu, ghim ưu tiên bàn cần xử lý, chế độ **Sơ đồ gọn** + quick-action modal và phân trang `24/48` trên `/admin/tables` (`SCR-11`).
- **Tính ưu đãi nối tiếp (`Spec 014`):** Khuyến mãi tự động tính trước trên tạm tính; mã giảm giá (voucher) kiểm tra đơn tối thiểu và tính mức giảm trên phần tiền còn lại sau khuyến mãi (`subtotal` khi không có khuyến mãi), đồng bộ cả Frontend tự thanh toán và Backend pricing/settlement.
- **Bảo mật QR & Cải tiến `SCR-05` (`Spec 013`):** Kiểm tra chữ ký HMAC (`?sig=` & `qrValid`) ngay từ khi tải phiên bàn để chặn đặt món giả mạo; khôi phục bộ chọn ngôn ngữ `VI/EN` (xếp gọn dưới nút Dark Mode); tự động join phiên bàn đang mở khi nhân viên hoặc người cùng bàn đặt món hộ; sửa chuẩn hóa `queryKeys.tableSession.detail` cho đồng bộ realtime.
- **Chuẩn hóa Hợp đồng & Định dạng (`Spec 012`, `V1.28`):** Thống nhất múi giờ `+07:00` / `24h`, định dạng số/tiền VND, chuẩn kiểm tra SĐT/mật khẩu, `PageResponse<T>` cho 13 endpoint phân trang và template email reset password.
- **Design System v4.0 (`Lyly Edition`) & FSD Refactor:** Bảng màu QROS 8 màu + Dark Forest, tách stylesheet mô-đun (`tokens.css`, `auth.css`, `admin-shell.css`, `admin-mobile.css`, `admin-pages.css`, `base.css`), hợp nhất giao diện `customer-menu` & `ai-assistant` (`v2 → v1`) và sửa lỗi responsive across 6 viewports (`Batch A1..A4`, `Batch C1..C3`).

### Các lỗi trọng yếu đã sửa (Fixes)
- **`BUG-001`..`BUG-003`:** Khôi phục `VI/EN` trên `SCR-05`, khóa đặt món ngay khi QR sai chữ ký và bổ sung Empty State + nút *Xóa bộ lọc* khi lọc danh mục trống.
- **Lệch `queryKey` Realtime Khách hàng:** Đồng bộ key 4 phần tử `['tableSession', tableCode, sessionToken, sig]` giữa `useTableSessionQuery`, `useCustomerMenuRealtime` và `useSubmitCustomerOrder`.
- **Batch `A1..A4` & `C1..C3`:** Cô lập theme Light/Dark khi đăng xuất/đăng nhập, sửa rò `sessionToken` khi đổi bàn trong SPA (`OrderingPage`), xử lý tràn ngang `.qros-admin-kpi`, sửa **`BUG-AG-007`** (truyền đủ `request` cho `onCancel` trên `ServiceRequestCard`), sửa **`BUG-AG-005`** (`topicChannels` multiplexing chống trùng STOMP `SUBSCRIBE`), và sửa đè nút `Làm mới` lên `Báo hết món` ở màn Bếp KDS tại `360×800` (`BUG-AG-006`).

### Lưu ý nâng cấp & Triển khai
- **Database Migration:** Cần chạy Flyway tới phiên bản **`V1.29__Add_Table_Area.sql`** (tổng 30 file migration, `ddl-auto: validate`).
- **Môi trường Production:** Backend triển khai trên Render (`https://order-by-qr.onrender.com`), Frontend trên Vercel (`https://wqros.vercel.app`) + hỗ trợ Capacitor Android (`build:capacitor`). *(domain tại thời điểm phát hành; domain hiện hành xem mục Unreleased & [docs/DEPLOYMENT_PRODUCTION.md](docs/DEPLOYMENT_PRODUCTION.md))*

### Giới hạn hiện tại & Các mục đang theo dõi (Known Issues)
- **Hạng mục đang chờ triển khai (`Group B`):** 5 quyết định nghiệp vụ `BD-01..05` (gồm quyền xem chi tiết đơn Mang về cho `STAFF` — `BUG-FE-026`) đã được duyệt hướng Option A trong hồ sơ lập kế hoạch nhưng **chưa sửa code**. *(Tại mốc `v1.2.0`; đã triển khai & kiểm live toàn bộ `B1`–`B5` ngày `2026-12-26` — xem mục **Unreleased** và [11_GROUP_B_COMPLETION_REPORT.md](reports/group-b-planning/11_GROUP_B_COMPLETION_REPORT.md).)*
- **Chưa kiểm thử live:** Callback webhook thật từ PayOS sandbox (mới kiểm thử chữ ký webhook không hợp lệ trả `400` + luồng tiền mặt E2E) và thêm món có `itemOptions` trực tiếp trên DB chưa có seed topping.
- **QA Baseline (`06-qa/000-baseline/`):** Toàn bộ **`108/108` TC `Approved`** (`48/48 P0`, `38/38 P1`, `22/22 P2` AI mock) đã đạt **`PASS`** (`Run #5`, `2026-12-26`; CI `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò; **Gate 6 đã đóng** bởi **Lê Quốc Huy**; PayOS dùng Mock webhook `OQ-17`).

---

## `v1.1.0` *(Tag `v1.1.0` · `2026-11-28`)*
- Bổ sung hệ thống **Gói dịch vụ Free / Pro & Soft Paywall (`Spec 008`, `V1.27`)**: giới hạn bàn/nhân sự ở gói `FREE`, dùng thử Pro 14 ngày 1 lần, nâng cấp gói tháng/năm qua PayOS VietQR, lịch sử hóa đơn nâng cấp (`SCR-28`) và mở lại thao tác Kho/BOM thủ công cho gói `FREE`.

---

## `v1.0.0` *(Tag `v1.0.0` · `2026-11-26`)*
- **Phát hành MVP hoàn chỉnh đầu tiên:**
  - Đặt món QR tại bàn (`SCR-05`), gọi nhân viên (`Spec 004`), quản lý bàn + gộp/tách bàn + đơn Mang về, bếp KDS 3 trạng thái + nấu gom mẻ, quản lý kho & định lượng BOM, thanh toán Tiền mặt + PayOS VietQR, Voucher & Khuyến mãi theo khung giờ.
  - Bộ **6 luồng AI Google Gemini (`Spec 005..007`)**: AI gợi ý & đặt món trên menu, AI tóm tắt điều hành, AI phân tích dị ứng ghi chú, AI gợi ý BOM & COGS, AI đề xuất Combo/Khung giờ vàng, và AI quét ảnh hóa đơn nhập kho (Vision).
  - Kiến trúc Backend Spring Boot 4.1.2 / Java 25 Modular Monolith (16 modules, ArchUnit, Testcontainers) + Frontend React 19 FSD + Capacitor 8 Android.
