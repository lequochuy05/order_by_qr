# Local Playwright E2E Execution Runbook (`qa-test-design`)

> Tài liệu tham chiếu tách từ `qa-test-design/SKILL.md` để giữ gọn context khi chỉ lập test plan/test case. Đọc file này trước khi chạy **Pha 5 — Execute** bằng Playwright trên máy local.

## 1. Môi trường, URL & Java 25
- Luôn dùng **`http://localhost:5173`** và **`http://localhost:8080`** (không dùng `127.0.0.1` tránh bị CORS chặn).
- **Khi chạy stack QA cô lập trên cổng khác (vd. `:15173` / `:18080`):** `frontend/.env` ghi cứng `VITE_API_URL=http://localhost:8080/api/v1`, nên trong config Vite QA tạm bắt buộc thêm `define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api/v1'), 'import.meta.env.VITE_WS_URL': JSON.stringify('/ws') }` kèm proxy về `:18080`, và truyền `--app.cors.allowed-origins=http://localhost:15173,http://localhost:5173` cho backend QA.
- **Biến môi trường & Java:** Parse `.env` bằng Python/Node (không dùng `source .env` trong bash vì dễ lỗi với giá trị có khoảng trắng như `SMS_OTP_MESSAGE_TEMPLATE`). Yêu cầu **Java 25** trên `PATH` (hoặc tự đặt `JAVA_HOME` trỏ tới JDK 25) và chọn đúng JAR khớp version `pom.xml` trong `backend/target/` (tránh file `*-SNAPSHOT.jar` cũ).
- **Không** chạy `mvn verify` ghi đè `backend/target/*.jar` khi backend local đang chạy từ file JAR đó (cần dừng/khởi động lại backend sau khi build).
- Nếu Playwright chưa cài trong workspace, cài tạm vào `/tmp/qros-pw-e2e` (`npm --prefix /tmp/qros-pw-e2e install --no-save playwright && .../playwright install chromium`) và nạp bằng Node ESM loader (`--import pw-register.mjs`) — không sửa `package.json`. Khi shell không nhận `node`/`npm` từ `fnm`, chạy qua `bash -lc '...'`.

## 2. Đối chiếu Contract, Rate-Limit & Tái sử dụng Phiên 2FA Admin
- **Đối chiếu contract trước khi viết script:** Đọc nhanh DTO/Controller/`ApiRoutes` liên quan (vd. `Verify2faRequest.otp`, `OrderResponse.orderItems`, `ServiceRequestReason`, `GET /api/v1/users/me` thay vì `/auth/me`, `PaymentMethod` chỉ gồm `CASH`/`PAYOS`) thay vì đoán tên trường/route; nếu chạy script ESM ngoài workspace, resolve Playwright qua `createRequire('<workspace>/package.json')('playwright-core')` (kèm `executablePath` Chromium cache nếu có).
- **Refresh token rotation & 2FA ticket:** Mỗi `BrowserContext` đã vào `/admin/*` sẽ silent-refresh và **xoay vòng cookie `refreshToken`** (làm cũ cookie trước đó) — hãy đăng nhập lấy cookie mới cho từng context UI cần dùng. Với Admin 2FA, chạy kiểm tra UI `/login` **trước** khi gọi API `/auth/login` lấy `preAuthToken`, tránh lần đăng nhập sau ghi đè ticket trong Redis (`EXPIRED_2FA_TICKET`).
- Tôn trọng giới hạn tần suất đăng nhập Redis (`/api/v1/auth/login`: `10 req/phút/IP`): giãn nhịp giữa các đợt đăng nhập hoặc tái sử dụng cookie `refreshToken` đã xác thực (đặc biệt với tài khoản `ADMIN` có 2FA).
- **Tái sử dụng phiên 2FA Admin trong cùng lần chạy:** Sau `POST /api/v1/auth/verify-2fa`, lưu cả `accessToken` và cookie `refreshToken` vào `/tmp/qros_admin_token.json` (`chmod 600`), nạp lại qua `context.addCookies(...)` để tránh xin OTP lặp lại.

## 3. Môi trường Local Cô lập (không chạm `order_by_qr_dev` / Redis DB `0`)
- Tạo DB tạm `order_by_qr_qa_tmp`, dùng Redis DB `15` (không `FLUSHDB` giữa bước lưu `/tmp/qros_admin_token.json` và chạy `batch2`), truyền `--app.subscription.free-max-users=20` để không chạm trần 5 user gói `FREE`.
- **Kiểm thử khóa đăng nhập theo `(email + IP)` (`X-Forwarded-For`):** Ở profile `dev`, `trust-proxy-headers` mặc định là `false`; cần truyền `--app.security.trust-proxy-headers=true --app.security.trusted-proxy-hops=0` khi test nhiều IP qua header giả lập.
- Khi dùng mock SMTP local (`127.0.0.1:10255`), bắt buộc truyền `--spring.mail.username=noreply@example.test` (để trống sẽ gây `AddressException` ở `SmtpEmailService`). Khi đọc OTP 6 số từ email HTML quoted-printable, phải giải mã `=\r\n` / `=3D` và xóa `style="..."`, thẻ HTML, mã màu `#xxxxxx` trước khi match `\d{6}` (tránh bắt nhầm `#475569`).
- **Dữ liệu seed nhanh:** gọi `psql` kèm cờ `-q` khi dùng `RETURNING id` (tránh lẫn dòng `INSERT 0 1` vào stdout); bảng bàn trong SQL tên là `tables` (không phải `dining_tables`); `ux_orders_one_active_per_table` cấm >1 đơn `DINE_IN` active trên cùng bàn; `MenuItemRequest` yêu cầu `maxSelection <= optionValues.size()`; `ComboRequest` yêu cầu `>= 2` món; `PUT /api/v1/settings` cần `GET` rồi merge đủ trường + `version`.
- **Script UI:** trên `/admin/settings` của `ADMIN`, `MapLibreLocationMap` tải vector tiles ngoài OpenFreeMap nên tránh `waitUntil: 'networkidle'` (dùng `domcontentloaded` + chờ `aside nav button` hiển thị; dùng regex `/wi-?fi/i` cho nhãn `WiFi & QR`). Ngôn ngữ & Dark Mode quản trị lưu ở `localStorage` khóa **`admin_preferences`** và **`admin_preferences_user_<userId>`** (không phải `qros_lang`/`qros_theme`). Tab lịch sử kho trên `SCR-18` tên là **`Lịch sử xuất nhập`**.

## 4. Dọn dẹp Bắt buộc & Hậu kiểm DB
- Bắt buộc dọn sạch trong `finally`: hủy/xóa đơn test, đóng phiên bàn mở, trả bàn test về `AVAILABLE`, xóa mềm tài khoản tạm `@example.test`, và xóa mọi file `/tmp/qros_*`.
- **Hậu kiểm DB sau chạy E2E:** Kiểm tra trực tiếp `users`, `tables`, `table_sessions` (đảm bảo không còn phiên `OPEN` hoặc bàn kẹt `OCCUPIED` nếu lần chạy trước dừng giữa chừng).
- **Dọn dẹp hạ tầng tạm:** tắt toàn bộ tiến trình nền (xác nhận cổng `8080`/`5173`/`10255` trống), `DROP DATABASE IF EXISTS order_by_qr_qa_tmp WITH (FORCE)`, `redis-cli -n 15 FLUSHDB`, xóa `/tmp/qros_*` và khôi phục `artifacts/qa-e2e/000-baseline/`.
