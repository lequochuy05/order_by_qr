# Test Report — `018-group4-audit-logs-sessions-polish`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** ✅ **GATE 4 — ĐÃ XÁC NHẬN (`Đạt` — `8/8` TC `Approved` `PASS`: Run #2 gốc `4/4` + Run #3 mở rộng `4/4`)** bởi **Lê Quốc Huy** (`2027-01-02`, đã đóng `BUG-004`/`BUG-005` sang `Verified`).

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Ngày chạy / Commit | **Run #1:** `2026-12-29` · `7804a40` (`docs/qa-audit-and-agent-rules`)<br/>**Run #2:** `2026-12-31` · `f6fad29` (`fix/auth-token-jti-and-revocation` — `Spec 020`) |
| Môi trường | **100% Local cô lập** (không chạm production, không đụng `order_by_qr_dev`): PostgreSQL 16 ephemeral, Redis 7 DB `15`, mock SMTP cục bộ, Backend JAR `:8080`. |
| Lệnh kiểm thử tự động *(Run #2)* | 1. `mvn -f backend/pom.xml --batch-mode -o verify` — **`BUILD SUCCESS`** (`493/493` Surefire + `11/11` Failsafe PG16 & Redis 7 = **`504/504` PASS**, `0` skip, Spotless sạch, ArchUnit `11/11`).<br/>2. `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` — **`252/252` PASS**, ESLint `0`, build sạch.<br/>3. Live Local API + WebSocket + Mock SMTP ([e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json): **`018` `4/4 PASS`**, **`017` `6/6 PASS`**, kèm kiểm chứng mở rộng `Spec 020`). |
| Tham chiếu Test Cases | [test-cases.md](./test-cases.md) (`4/4` `Approved` bởi Lê Quốc Huy ngày `2026-12-29`) |
| Bằng chứng lưu trữ | Run #1: [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) · Run #2: [e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json) · [ci-verify-summary.log](../../../../artifacts/qa-e2e/017-group3-security-hardening/ci-verify-summary.log) |

## 2. Tóm tắt kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng TC `Approved` | **`4`** (`P0`: `3`, `P1`: `1`) |
| **`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`** | **`4` PASS · `0` FAIL · `0` BLOCKED · `0` NOT RUN** *(Run #2; Run #1: `2` PASS · `2` FAIL)* |
| Lỗi mở (`BUG-xxx`) | **`0`** (`BUG-004`, `BUG-005` đã xác minh đóng **`Verified`** ở Run #2 sau `Spec 020`) |
| Phạm vi chưa có TC (thiếu nguồn `03-ba`) | `OQ-018-01..06` (Nhật ký kiểm toán bảo mật, UI danh sách/thu hồi phiên thiết bị, Admin thu hồi phiên nhân sự khác, ẩn mật khẩu Wi-Fi với `CHEF`, `https://` logo, chi tiết hardening) — chờ duyệt Change Proposal `CP-QA-01..08`. |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-018-001` | P0 | **`PASS`** (`BUG-004 Verified`) | *Run #2 (`f6fad29`):* Đăng nhập 2 thiết bị cùng giây (`d1Iat=d2Iat=1798685151`) đều có `jti` riêng (`d1HasJti=true`, `d2HasJti=true`, `sameAccessTokenIssued=false`). Thiết bị 1 đăng xuất → Thiết bị 1 bị chặn `401/401`, Thiết bị 2 vẫn `200/200` ([e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json)). |
| `TC-018-002` | P0 | **`PASS`** (`BUG-005 Verified`) | *Run #2 (`f6fad29`):* Đổi mật khẩu cùng giây (`A1`, `tokenIat=1798685152`) và đặt lại mật khẩu qua email cùng giây (`B1`, `tokenIat=1798685154`) đều thu hồi tức thời cả Access Token & Refresh Cookie (`401/401`), đăng nhập lại ngay thành công (`200`, `tv=2`); khóa/ngưng tài khoản (`C`) trả `401/401`. *Kiểm chứng mở rộng `Spec 020`:* cập nhật hồ sơ giữ WS mở (`true`), Admin thu hồi toàn bộ phiên đóng WS (`1008 Session revoked`) + HTTP `401` + refresh `401`, Admin 2FA sau đổi mật khẩu cấp `tv=1` (`200`). |
| `TC-018-003` | P0 | **`PASS`** | *Run #2:* Ẩn danh trả JSON `401` (`anonOrdersStatus=401`); `STAFF`/`CHEF`/`CASHIER`/`MANAGER` sửa cấu hình hệ thống `403`; `ADMIN` tự hạ quyền (`403`), tự vô hiệu hóa (`403`), tự xóa (`400`) đều bị chặn. |
| `TC-018-004` | P1 | **`PASS`** | *Run #2:* `public/settings` đồng bộ tức thời `showWeatherWidget` & `customerSelfCheckoutEnabled` (`true/false`, `200`), `leakedKeys=[]` (không lộ tọa độ, mật khẩu Wi-Fi hay 7 cờ vận hành nội bộ). |

## 4. Bug Reports *(Run #1 phát hiện → Run #2 đã xác minh đóng `Verified`)*

### BUG-004: Đăng nhập đa thiết bị cùng giây phát hành trùng Access Token (thiếu `jti`), khiến Thiết bị 1 đăng xuất làm Thiết bị 2 mất hiệu lực Access Token
- **Mức độ:** Major | **Trạng thái:** **`Verified`** *(Run #2, `2026-12-31`)*
- **Truy vết:** `TC-018-001` · `US-002` (AC #5) · `BR-03` · `SCR-02`
- **Môi trường / commit:** Local ephemeral (PG16 + Redis 7 DB `15` + Backend JAR), commit `7804a40`, `2026-12-29`
- **Các bước tái hiện:**
  1. Gửi liên tiếp 2 yêu cầu đăng nhập cùng một tài khoản nhân sự đang hoạt động trong cùng 1 giây Unix (khác `User-Agent`).
  2. Dùng Access Token của Thiết bị 1 & Thiết bị 2 kiểm tra truy cập hồ sơ cá nhân (`200`).
  3. Đăng xuất Thiết bị 1 (kèm Access Token & Refresh Cookie của Thiết bị 1).
  4. Dùng lại Access Token của Thiết bị 2 và Refresh Cookie của Thiết bị 2 để kiểm tra.
- **Thực tế vs Mong đợi:**
  - *Mong đợi (`US-002 AC#5 / BR-03`):* Khi Thiết bị 1 bấm đăng xuất, **chỉ phiên của Thiết bị 1** mất hiệu lực; phiên trên Thiết bị 2 vẫn hoạt động bình thường.
  - *Thực tế:* Hai thiết bị nhận **cùng một chuỗi Access Token** (`d1Iat = d2Iat = 1798525065`, `d1HasJti = false`, `d2HasJti = false`, `sameAccessTokenIssued = true`). Khi Thiết bị 1 đăng xuất, chuỗi token này bị blacklist nên Thiết bị 2 nhận **`401`** trên Access Token dù Refresh Cookie Thiết bị 2 vẫn trả **`200`**. Khi hai lần đăng nhập cách nhau 2 giây (`sameAccessTokenIssued = false`), Thiết bị 2 giữ nguyên **`200`**.
- **Gợi ý vị trí kỹ thuật để Dev kiểm tra *(chỉ tham chiếu)*:** `AuthService.createAccessToken` không gắn claim `jti` duy nhất cho từng access token (`JwtService` đã hỗ trợ claim `jti` nhưng không được truyền vào).
- **Bằng chứng Run #1:** [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) (`cases.TC-018-001.evidence.sub1A_sameSecond` vs `sub1B_twoSecondsApart`).
- **Khắc phục & Xác minh:** `Spec 020` (commit `f6fad29`), Run #2 `2026-12-31` — [e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json) (`packages.018.TC-018-001`: `d1HasJti=true`, `d2HasJti=true`, `sameAccessTokenIssued=false`, `d1MeAfter=401`, `d2MeAfter=200`).

### BUG-005: Đổi mật khẩu hoặc đặt lại mật khẩu trong cùng giây đăng nhập không thu hồi tức thời Access Token cũ
- **Mức độ:** Major | **Trạng thái:** **`Verified`** *(Run #2, `2026-12-31`)*
- **Truy vết:** `TC-018-002` · `US-002` (AC #5), `US-004` (AC #2, AC #3) · `BR-03` · `SCR-04`, `SCR-26`
- **Môi trường / commit:** Local ephemeral (PG16 + Redis 7 DB `15` + mock SMTP `127.0.0.1:10255` + Backend JAR), commit `7804a40`, `2026-12-29`
- **Các bước tái hiện:**
  1. *Kịch bản A1 (Đổi mật khẩu ngay sau đăng nhập):* Đăng nhập 2 thiết bị cho tài khoản nhân sự trong cùng 1 giây, gọi đổi mật khẩu ngay trên Thiết bị 1, rồi gọi ngay API hồ sơ cá nhân bằng Access Token cũ của cả 2 thiết bị.
  2. *Kịch bản B1 (Đặt lại mật khẩu qua email ngay sau đăng nhập):* Đăng nhập 2 thiết bị, gọi quên mật khẩu, lấy token từ email đặt lại và hoàn tất đặt lại mật khẩu ngay trong cùng giây đăng nhập, rồi gọi ngay API hồ sơ cá nhân bằng Access Token cũ của cả 2 thiết bị.
- **Thực tế vs Mong đợi:**
  - *Mong đợi (`US-002 AC#5, US-004 AC#2, AC#3 / BR-03`):* Khi đổi mật khẩu hoặc đặt lại mật khẩu, **toàn bộ phiên trên mọi thiết bị lập tức mất hiệu lực**.
  - *Thực tế:* Trong cả `A1` (`tokenIatSec=1798525131`) và `B1` (`tokenIatSec=1798525197`), Refresh Cookie cũ bị thu hồi ngay (`401`), nhưng **Access Token cũ vẫn trả `200`** (`dev1MeAfter=200`, `dev2MeAfter=200`) trong suốt cửa sổ cùng giây (chỉ khi đổi sau 2s ở `A2` mới trả `401`). Ngoài ra Kịch bản `C` (khóa/ngưng hoạt động tài khoản) thu hồi đủ cả Access Token & Refresh Cookie (`401`).
- **Gợi ý vị trí kỹ thuật để Dev kiểm tra *(chỉ tham chiếu)*:** `CurrentUserService.changeCurrentPassword` & `PasswordResetService.resetPassword` ghi `passwordChangedAt` cắt tròn tới giây (`truncatedTo(ChronoUnit.SECONDS)`), trong khi `UserAccountValidator.isFreshForPasswordVersion` dùng phép so sánh `>=` (`issuedAtSec >= passwordChangedAtSec`), khiến token cũ cùng giây vẫn được coi là hợp lệ.
- **Bằng chứng Run #1:** [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) (`cases.TC-018-002.evidence.scenarioA1_changeImmediate`, `scenarioA2_changeAfter2s`, `scenarioB1_resetImmediate`, `scenarioC_deactivate`).
- **Khắc phục & Xác minh:** `Spec 020` (commit `f6fad29` — cột `users.token_version` `V1.33` tăng nguyên tử bằng `UPDATE ... RETURNING`, claim JWT `"tv"`, đọc DB trực tiếp không qua cache `USER_AUTH`, ngắt WebSocket chọn lọc `1008`), Run #2 `2026-12-31` — [e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json) (`packages.018.TC-018-002` & `packages.spec020_extra`).

## 5. Kết luận & Nhật ký Gate 4

| Lần chạy | Kết luận | Người xác nhận | Ngày | Ghi chú |
|---|---|---|---|---|
| **GATE 4 (Run #1)** | **`Không đạt`** | Lê Quốc Huy | `2026-12-29` | `2 PASS / 2 FAIL` (`BUG-004`, `BUG-005` mức `Major/P0`); đã giao `sdd-coding-sync` xử lý qua `Spec 020`. |
| **GATE 4 (Run #2)** | ✅ **`Đạt`** | Lê Quốc Huy | `2026-12-31` | **`4/4 PASS`**, `0` lỗi mở (`BUG-004`/`BUG-005` → `Verified`), gói `017` tái chạy `6/6 PASS`, Backend `504/504`, Frontend `252/252`, lưu trữ `Spec 020`. |

---

## 6. Run #3 — Đợt mở rộng `TC-018-005..008` *(Phiên thiết bị, Admin thu hồi phiên, ẩn Wi-Fi `CHEF`, HTTPS logo)*

- **Ngày chạy / Commit:** `2027-01-02` · commit `b07ed64` (`feat/cursor-pagination-and-order-filters`)
- **Môi trường:** Local cô lập (`order_by_qr_qa_tmp`, Redis DB `15`, mock SMTP `:10255`).
- **Bằng chứng lưu trữ:** [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json)

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-018-005` | P0 | **`PASS`** | Liệt kê `7` phiên; thu hồi lẻ Thiết bị 2 `200` (refresh Thiết bị 2 `401`, Thiết bị 3 vẫn `200`); thu hồi thiết bị khác `200` (Thiết bị 3 `401`, Thiết bị 1 `200`). |
| `TC-018-006` | P0 | **`PASS`** | `MANAGER` bị chặn `403`; `ADMIN` thu hồi phiên `STAFF` `200` (2 phiên cũ + refresh `401`), đăng nhập lại `200`. |
| `TC-018-007` | P1 | **`PASS`** | `CHEF` nhận `wifiPassword=null`; `STAFF`/`CASHIER`/`MANAGER` nhận đúng giá trị cấu hình. |
| `TC-018-008` | P1 | **`PASS`** | Từ chối `http://` (`400`) và `javascript:` (`400`), giữ nguyên `https://cdn.example.test/logo.png`. |

- **Tổng Run #3 mở rộng:** **`4/4 PASS`** (`P0`: `2/2`, `P1`: `2/2`), `0` lỗi mở → Tổng gói `018`: **`8/8 PASS`**.
- **✅ GATE 4 mở rộng — ĐÃ XÁC NHẬN (`Đạt`):** Xác nhận bởi **Lê Quốc Huy** (`2027-01-02`).
