# Test Report — `017-group3-security-hardening`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** ✅ **GATE 4 — ĐÃ XÁC NHẬN (`Đạt` — `10/10` TC `Approved` `PASS`: `TC-017-001..006` gốc + `TC-017-007..010` mở rộng)** bởi **Lê Quốc Huy** (`2027-01-02`).

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Ngày chạy / Commit | `2026-12-29` · commit `7804a40` (nhánh `docs/qa-audit-and-agent-rules`) |
| Môi trường | **100% Local cô lập** (không chạm production, không đụng `order_by_qr_dev`): PostgreSQL 16 ephemeral (`order_by_qr_qa_tmp`), Redis 7 DB `15`, mock SMTP cục bộ (`127.0.0.1:10255`), Backend JAR `:8080`, Frontend Vite `:5173`. |
| Lệnh kiểm thử tự động | 1. `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` — **`BUILD SUCCESS`** (`39.033s`; Spotless sạch `670` Java + `1` POM; Surefire `475/475`; Failsafe Testcontainers PG16 + Redis 7 `9/9` → **Tổng `484/484` PASS**).<br/>2. `npm --prefix frontend test` — **`249/249` PASS** (`1.87s`).<br/>3. Live Local API + Playwright E2E (`e2e-results.json`, dọn sạch DB/Redis/tiến trình sau khi chạy). |
| Tham chiếu Test Cases | [test-cases.md](./test-cases.md) (`6/6` `Approved` bởi Lê Quốc Huy ngày `2026-12-29`) |
| Bằng chứng lưu trữ | [ci-verify-summary.log](../../../../artifacts/qa-e2e/017-group3-security-hardening/ci-verify-summary.log) · [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) |

## 2. Tóm tắt kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng TC `Approved` | **`6`** (`P0`: `6`) |
| **`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`** | **`6` PASS · `0` FAIL · `0` BLOCKED · `0` NOT RUN** |
| Lỗi mở (`BUG-xxx`) | **`0`** |
| Phạm vi chưa có TC (thiếu nguồn `03-ba`) | `OQ-017-01..04` đã được đồng bộ vào `BR-02`/`BR-03`, `US-002`/`US-003` và `SCR-02`/`SCR-26` (`2027-01-02`), sinh đợt mở rộng **`TC-017-007..010` (`Draft`, chờ duyệt Gate 3)**. `OQ-017-05` là kiểm chứng ops/CI/security. |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-017-001` | P0 | **`PASS`** | Login `200`, `requires2fa=true` (`EMAIL_OTP`), không cấp token trước OTP, đọc OTP 6 số từ mock SMTP, verify `200` vào `/admin/dashboard` · [tc-017-001-admin-2fa-dashboard.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-001-admin-2fa-dashboard.png) · `Admin2faServiceTest` `16/16`, `AuthServiceTest` `8/8`. |
| `TC-017-002` | P0 | **`PASS`** | Đếm ngược cooldown 60s hiển thị trên UI, resend sớm `429` (`Please wait 60 seconds before requesting a new code`), sau 5 lần nhập sai OTP xóa sạch `qros:2fa:ticket:*` trong Redis · [tc-017-002-2fa-cooldown-and-lockout.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-002-2fa-cooldown-and-lockout.png) · `RedisAuthAndConcurrencyIT` `3/3` (real Redis 7 Lua). |
| `TC-017-003` | P0 | **`PASS`** | Ngắt mock SMTP → login trả `503` (`Unable to send 2FA verification email. Please try again later.`), không cấp token, Redis `qros:2fa:ticket:*` rỗng · [tc-017-003-mail-outage.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-003-mail-outage.png) · `SmtpEmailServiceTest` `1/1`. |
| `TC-017-004` | P0 | **`PASS`** | 4 lần sai đầu `401`, lần 5 `423` (`15 minute(s)`), sau 63s thử lại bằng mật khẩu đúng vẫn bị khóa `423` trên `SCR-02` · [tc-017-004-account-locked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-004-account-locked.png) · `AccountLockoutServiceTest` `10/10`. |
| `TC-017-005` | P0 | **`PASS`** | `CHEF`→`/admin/kitchen`, `STAFF`/`CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard`; token giả mạo `401`; `STAFF` vào `/admin/inventory` & `/admin/statistics/revenue` chuyển về `/unauthorized` · [tc-017-005-staff-unauthorized.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-005-staff-unauthorized.png) · `JwtServiceTest` `2/2`, `CoreApiSecurityIntegrationTest` `13/13`, `RbacHardeningSecurityTest` `6/6`. |
| `TC-017-006` | P0 | **`PASS`** | QR PNG cục bộ `200 image/png` (`989` bytes), `session-state` QR hợp lệ `qrValid=true`, QR sai chữ ký `qrValid=false`/`canOrder=false`, bàn `INACTIVE` `canOrder=false`, `VI/EN` & khóa nút đặt món đúng · [tc-017-006-qr-invalid-blocked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-006-qr-invalid-blocked.png) · `TableQrServiceTest` `2/2`, `PublicTableQrControllerTest` `2/2`, `TableSessionServiceTest` `15/15`. |

## 4. Kết luận & Nhật ký Gate 4

- **Kết luận đã xác nhận (`2027-01-02`, Lê Quốc Huy):** ✅ **`Đạt`** cho phạm vi `6/6` TC gốc đã `Approved` (`TC-017-001..006`, `BR-01..04`, `US-001..003`).
- **Đợt mở rộng tiếp theo (`Run #2` bên dưới):** `TC-017-007..010` đã thực thi **`4/4 PASS`** và **đã xác nhận `Đạt` Gate 4 mở rộng** (`2027-01-02`, Lê Quốc Huy).

---

## 5. Run #2 — Đợt mở rộng `TC-017-007..010` *(TOTP, 10 mã khôi phục, khóa `(email + IP)`)*

- **Ngày chạy / Commit:** `2027-01-02` · commit `b07ed64` (`feat/cursor-pagination-and-order-filters`)
- **Môi trường:** Local cô lập (`order_by_qr_qa_tmp`, Redis DB `15`, mock SMTP `:10255`, `--app.security.trust-proxy-headers=true --app.security.trusted-proxy-hops=0`, Playwright Chromium).
- **Bằng chứng lưu trữ:** [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json)

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-017-007` | P0 | **`PASS`** | `PER-02..05` bị từ chối `403`; `ADMIN` bật TOTP `200`, sai mã tắt bị từ chối `400` và kích hoạt rate-limit `429`. |
| `TC-017-008` | P0 | **`PASS`** | `twoFactorMethod=TOTP`, UI `SCR-02` ẩn nút gửi lại email OTP, xác minh lần đầu `200`, replay cùng mã bị từ chối `400`. |
| `TC-017-009` | P0 | **`PASS`** | Sinh `10` mã khôi phục không lộ lại ở trạng thái, dùng lần 1 `200` (`remainingRecoveryCodes=9`), dùng lại `400`, tắt TOTP sạch `200`. |
| `TC-017-010` | P0 | **`PASS`** | IP A sai `5` lần bị khóa `423`, IP B vẫn `200`; chạm trần toàn tài khoản `25` lần sai thì IP mới C bị khóa `423`. |

- **Tổng Run #2 mở rộng:** **`4/4 PASS`** (`P0`: `4/4`), `0` lỗi mở → Tổng gói `017`: **`10/10 PASS`**.
- **✅ GATE 4 mở rộng — ĐÃ XÁC NHẬN (`Đạt`):** Xác nhận bởi **Lê Quốc Huy** (`2027-01-02`).
