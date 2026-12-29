# Test Report — `017-group3-security-hardening`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** 🛑 **GATE 4 — CHỜ XÁC NHẬN** bởi **Lê Quốc Huy** (`Đề xuất kết luận: Đạt` cho `6/6` TC đã Approved).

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
| Phạm vi chưa có TC (thiếu nguồn `03-ba`) | `OQ-017-01..05` (TOTP Authenticator, 10 mã khôi phục, khóa `(email + IP)` / trần `25`, chi tiết hạ tầng) — chờ duyệt Change Proposal `CP-QA-01..08` để bổ sung `03-ba/` trước khi viết TC. |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-017-001` | P0 | **`PASS`** | Login `200`, `requires2fa=true` (`EMAIL_OTP`), không cấp token trước OTP, đọc OTP 6 số từ mock SMTP, verify `200` vào `/admin/dashboard` · [tc-017-001-admin-2fa-dashboard.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-001-admin-2fa-dashboard.png) · `Admin2faServiceTest` `16/16`, `AuthServiceTest` `8/8`. |
| `TC-017-002` | P0 | **`PASS`** | Đếm ngược cooldown 60s hiển thị trên UI, resend sớm `429` (`Please wait 60 seconds before requesting a new code`), sau 5 lần nhập sai OTP xóa sạch `qros:2fa:ticket:*` trong Redis · [tc-017-002-2fa-cooldown-and-lockout.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-002-2fa-cooldown-and-lockout.png) · `RedisAuthAndConcurrencyIT` `3/3` (real Redis 7 Lua). |
| `TC-017-003` | P0 | **`PASS`** | Ngắt mock SMTP → login trả `503` (`Unable to send 2FA verification email. Please try again later.`), không cấp token, Redis `qros:2fa:ticket:*` rỗng · [tc-017-003-mail-outage.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-003-mail-outage.png) · `SmtpEmailServiceTest` `1/1`. |
| `TC-017-004` | P0 | **`PASS`** | 4 lần sai đầu `401`, lần 5 `423` (`15 minute(s)`), sau 63s thử lại bằng mật khẩu đúng vẫn bị khóa `423` trên `SCR-02` · [tc-017-004-account-locked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-004-account-locked.png) · `AccountLockoutServiceTest` `10/10`. |
| `TC-017-005` | P0 | **`PASS`** | `CHEF`→`/admin/kitchen`, `STAFF`/`CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard`; token giả mạo `401`; `STAFF` vào `/admin/inventory` & `/admin/statistics/revenue` chuyển về `/unauthorized` · [tc-017-005-staff-unauthorized.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-005-staff-unauthorized.png) · `JwtServiceTest` `2/2`, `CoreApiSecurityIntegrationTest` `13/13`, `RbacHardeningSecurityTest` `6/6`. |
| `TC-017-006` | P0 | **`PASS`** | QR PNG cục bộ `200 image/png` (`989` bytes), `session-state` QR hợp lệ `qrValid=true`, QR sai chữ ký `qrValid=false`/`canOrder=false`, bàn `INACTIVE` `canOrder=false`, `VI/EN` & khóa nút đặt món đúng · [tc-017-006-qr-invalid-blocked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-006-qr-invalid-blocked.png) · `TableQrServiceTest` `2/2`, `PublicTableQrControllerTest` `2/2`, `TableSessionServiceTest` `15/15`. |

## 4. Kết luận đề xuất *(🛑 GATE 4)*

- **Đề xuất:** **`Đạt`** cho phạm vi `6/6` TC đã `Approved` có nguồn `03-ba/` (`BR-01..04`, `US-001..003`).
- **Lưu ý phạm vi:** Phần TOTP Authenticator, mã khôi phục và cô lập khóa `(email + IP)` / trần `25` chưa được tính vào kết luận này vì còn nằm trong `OQ-017-01..04` chờ duyệt Change Proposal `CP-QA-01..08`.
- **Chờ Lê Quốc Huy xác nhận Gate 4.**
