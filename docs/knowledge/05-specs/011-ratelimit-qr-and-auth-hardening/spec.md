# Spec `011`: Rate-Limit Proxy IP, Secret Validation, Self-Checkout IDOR & Auth/RBAC Hardening

- **Type:** `Security & Auth Hardening`
- **Branch / Track:** `Nhánh A (Full SDD)` *(Đụng trực tiếp Rate-Limit IP resolver, secret/cookie startup guards, xác thực phiên self-checkout, Refresh Token reuse detection, Lockout fallback, 2FA cooldown & RBAC đơn hàng)*
- **Status:** `Archived` *(Draft → In Progress → Implemented (Pending Review) → Archived)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F1.1`, `F3.2`, `F3.5`, `F6.4`, `F6.5`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-02`, `SCR-05`, `SCR-14`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-01`, `STG-05`, `BR-01`, `BR-02`, `BR-03`, `BR-04`, `BR-19`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-001`, `US-002`, `US-003`, `US-004`, `US-018`, `US-019`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)
- **Mục tiêu ngắn gọn:**
  1. Tắt tin cậy `CF-Connecting-IP` mặc định (`trust-cloudflare-header=false`) và hỗ trợ cấu hình `trusted-proxy-hops` cho chuỗi `Vercel → Render`; bổ sung các rate-limit rule còn thiếu trên public table endpoints (`request-payment`, `service-requests/*/cancel`, `current-order`, `service-requests`, và cập nhật `start-session` về `20/phút`).
  2. Chặn secret yếu (`< 32 bytes`) hoặc chuỗi mẫu `replace-with-*` cho cả `JWT_SECRET` và `QR_SIGNING_SECRET`, kèm kiểm tra khởi động `refresh-cookie-secure == true` trên `prod`.
  3. Loại bỏ IDOR oracle tại `CustomerSelfCheckoutService.syncSelfCheckoutStatus` bằng cách xác thực `sessionToken` + `tableCode` **trước** khi truy vấn `transactionId`.
  4. Vá 3 lỗ hổng Auth P1 (`RefreshTokenService` thu hồi cả family khi phát hiện replay `jti` cũ; `AccountLockoutService` có bounded Caffeine fallback khi Redis lỗi; `Admin2faService` tính cooldown 60s theo SHA-256 hash `email` và thu hồi ticket cũ khi phát hành mới) và thu hẹp `GET /api/v1/orders`, `GET /api/v1/orders/{id}` về `MANAGER`/`CASHIER` (đồng thời khai báo tường minh `/active-takeaway` trong `SecurityRoutes` và dùng `ApiRoutes.PREFIX` trong `WebMvcConfig`).
- **IDs liên quan:** `F1.1`, `F3.2`, `F3.5`, `F6.4`, `F6.5` · `STG-01`, `STG-05` · `SCR-02`, `SCR-05`, `SCR-14` · `BR-01`, `BR-02`, `BR-03`, `BR-04`, `BR-19` · `US-001`..`US-004`, `US-018`, `US-019`
- **Ngoài phạm vi (Out of Scope):** Không tạo Flyway migration; *(tại thời điểm thực thi spec này)* không đổi rewrite Vercel/`.env.capacitor` sang `api.wqros.app` *(đã chuyển sang `api.wqros.app` ở bản triển khai sau `2026-12-19`)*; không đổi `POST /public/orders` sang `PublicOrderResponse`; giữ nguyên giới hạn 8 token/phiên; WebSocket active-session close hoãn sang Đợt 3.

## 2. Làm rõ yêu cầu (Clarifications)
- [x] `app.security.trust-cloudflare-header` mặc định `false`, `app.security.trusted-proxy-hops` mặc định `0` (cấu hình qua env `APP_TRUSTED_PROXY_HOPS` sau khi đo `X-Forwarded-For` thật trên staging).
- [x] Cooldown 2FA tính theo SHA-256 hash của `email` chuẩn hóa (không gắn IP); phát hành ticket mới phải vô hiệu hóa ticket cũ.
- [x] `GET /api/v1/orders` và `GET /api/v1/orders/{id}` chỉ mở cho `MANAGER`, `CASHIER` (đã xác minh frontend không gọi từ màn hình `STAFF`/`CHEF`).

## 3. Ràng buộc bổ sung (đưa vào Change Proposal)
- `BR-02`: Bổ sung quy định cooldown 60 giây gửi mã OTP 2FA gắn theo tài khoản (`email`) cho cả khởi tạo mới lẫn gửi lại, và mỗi lần cấp phiên chờ mới sẽ hủy ngay phiên chờ cũ.
- `BR-03`: Bổ sung cơ chế phát hiện tái sử dụng refresh token đã xoay vòng (thu hồi ngay cả họ phiên thiết bị) và bộ nhớ đệm dự phòng cục bộ khi Redis gián đoạn cho khóa chống dò mật khẩu.
- `BR-19` & `SYSTEM_DESIGN.md`: Xác thực `sessionToken` + `tableCode` trước khi tra cứu giao dịch tự thanh toán; thu hẹp `GET /api/v1/orders` và `GET /api/v1/orders/{id}` về `MANAGER`/`CASHIER`; cập nhật cấu hình `APP_TRUST_CLOUDFLARE_HEADER`, `APP_TRUSTED_PROXY_HOPS` và secret startup validation.
