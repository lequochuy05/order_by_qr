# Test Cases — `017-group3-security-hardening` (Bảo mật xác thực 2FA, khóa đăng nhập, phiên làm việc & QR bàn)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-001`, `US-002`, `US-003`) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-01`, `BR-02`, `BR-03`, `BR-04`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-02`, `SCR-05`, `SCR-06`, `SCR-10`, `SCR-11`, `SCR-12`, `SCR-18`, `SCR-22`) · [spec.md](../../05-specs/017-group3-security-hardening/spec.md)
> **Dữ liệu kiểm thử tham chiếu:** [test-data.md](../000-baseline/test-data.md) (`TD-ACC-01..06`, `TD-TBL-01`, `TD-TBL-03`, `TD-MAIL-01`)
> **Trạng thái cổng:** ✅ **GATE 3 — ĐÃ DUYỆT (`6/6` TC `Approved`)** bởi **Lê Quốc Huy** (`2026-12-29`) · 🛑 **GATE 4 — CHỜ XÁC NHẬN** ([test-report.md](./test-report.md): `6/6 PASS` · `0 FAIL` · `0 BLOCKED`).

## Lưu ý phạm vi & nguyên tắc chống bịa

- Các Test Case dưới đây **chỉ** kiểm thử các hành vi đã có nguồn `US-* (AC #n)` và `BR-*` hợp lệ tại tầng `03-ba/`.
- Các hành vi mới của **Spec 017** (TOTP Authenticator, 10 mã khôi phục dùng 1 lần, cô lập khóa theo `(email + IP)` & trần 25 lần, cùng chi tiết hạ tầng) **chưa được đồng bộ vào `03-ba/` và `02-design/`**, nên được tách riêng tại mục **Danh mục hành vi thiếu nguồn ở `03-ba` (`OQ-017-01..05`)** bên dưới và **không** tự bịa thành test case.
- Chi tiết kỹ thuật (tên lớp test, script, công cụ) chỉ nằm trong mục **Automation Mapping** cuối file.

---

## Nhóm 1 — Xác thực 2 lớp (2FA OTP Email) cho Chủ nhà hàng (`US-003`, `BR-02`)

### TC-017-001: Chủ nhà hàng đăng nhập 2FA OTP 6 số thành công vào Dashboard
- **Loại:** Happy
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #1, AC #2) · `BR-02` · `SCR-02`, `SCR-10` · `F6.4` · `PER-06`
- **Điều kiện tiên quyết:** Tài khoản Chủ nhà hàng (`TD-ACC-06`) đang hoạt động, dịch vụ thư giả lập (`TD-MAIL-01`) sẵn sàng nhận mã OTP.
- **Các bước:**
  1. Mở màn hình đăng nhập `SCR-02`.
  2. Nhập đúng email và mật khẩu của `TD-ACC-06`, sau đó bấm đăng nhập.
  3. Xác nhận giao diện chuyển sang bước nhập 6 ô mã OTP và nhận được mã OTP 6 số trong hộp thư giả lập `TD-MAIL-01`.
  4. Nhập đúng mã OTP còn hiệu lực (trong thời hạn tuyệt đối **5 phút**) và bấm xác nhận.
- **Kết quả mong đợi:** Ở bước đăng nhập mật khẩu, hệ thống gửi mã OTP 6 số có thời hạn tuyệt đối **5 phút** và chưa cấp phiên làm việc đầy đủ cho tới khi xác nhận OTP thành công; sau khi xác nhận đúng mã OTP còn hiệu lực, `PER-06` được cấp phiên làm việc và chuyển thẳng vào Dashboard `SCR-10`. *(Nguồn: US-003 AC#1, AC#2 / BR-02)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local ephemeral PG16 + Redis DB 15 + mock SMTP `127.0.0.1:10255` + Playwright: login `200`, `requires2fa=true`, `twoFactorMethod=EMAIL_OTP`, không cấp token trước OTP, đọc OTP 6 số từ mock SMTP, verify `200` vào `/admin/dashboard`; `Admin2faServiceTest` `16/16`, `AuthServiceTest` `8/8`, `RedisAuthAndConcurrencyIT` `3/3` — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-001-admin-2fa-dashboard.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-001-admin-2fa-dashboard.png) · [ci-verify-summary.log](../../../../artifacts/qa-e2e/017-group3-security-hardening/ci-verify-summary.log))*

### TC-017-002: Kiểm soát chống lạm dụng OTP 2FA (cooldown 60s, tối đa 3 lần gửi lại, tối đa 5 lần sai)
- **Loại:** Edge / Validation
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #3) · `BR-02` · `SCR-02` · `F6.4` · `PER-06`
- **Điều kiện tiên quyết:** Đã khởi tạo phiên chờ 2FA hợp lệ cho `TD-ACC-06` trên `SCR-02`; hộp thư giả lập (`TD-MAIL-01`) sẵn sàng theo dõi lượt gửi mã.
- **Các bước:**
  1. Bấm **Gửi lại mã** ngay trong khoảng thời gian chờ **60 giây** đầu tiên.
  2. Chờ hết cooldown **60 giây**, nhập sai mã OTP một số lần (nhỏ hơn 5), sau đó bấm **Gửi lại mã** và kiểm tra số lần nhập sai trước đó vẫn được bảo toàn; lặp lại thao tác gửi lại vượt quá **3 lần gửi lại** trong cùng thời hạn **5 phút**.
  3. Thực hiện một phiên chờ 2FA mới và nhập sai mã OTP đủ **5 lần liên tiếp**.
- **Kết quả mong đợi:**
  - Trong cooldown **60 giây**, nút gửi lại bị tạm khóa kèm đồng hồ đếm ngược 60 giây và yêu cầu gửi lại bị từ chối.
  - Gửi lại mã **bảo toàn số lần nhập sai hiện có** và không kéo dài thời hạn tuyệt đối **5 phút** vô hạn.
  - Khi vượt quá **3 lần gửi lại** hoặc nhập sai OTP đủ **5 lần**, phiên chờ 2FA bị khóa/hủy và yêu cầu đăng nhập lại từ đầu. *(Nguồn: US-003 AC#3 / BR-02)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright + API + Redis DB 15: hiển thị đồng hồ đếm ngược 60s, resend trong cooldown bị từ chối `429` (`Please wait 60 seconds before requesting a new code`), sau 5 lần nhập sai OTP khóa `qros:2fa:ticket:*` rỗng trong Redis; phần giới hạn 3 lần gửi lại / 5 phút & bảo toàn số lần sai xác minh qua `Admin2faServiceTest` `16/16` + `RedisAuthAndConcurrencyIT` `3/3` Redis 7 thật — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-002-2fa-cooldown-and-lockout.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-002-2fa-cooldown-and-lockout.png))*

### TC-017-003: Sự cố dịch vụ gửi email khi khởi tạo 2FA hủy phiên chờ và báo tạm gián đoạn
- **Loại:** Edge
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #3) · `BR-02` · `SCR-02` · `F6.4` · `PER-06`
- **Điều kiện tiên quyết:** Tài khoản `TD-ACC-06` đang hoạt động; giả lập dịch vụ gửi email (`TD-MAIL-01`) gặp lỗi/gián đoạn khi gửi mã OTP.
- **Các bước:**
  1. Mở màn hình đăng nhập `SCR-02`.
  2. Nhập đúng email và mật khẩu của `TD-ACC-06` rồi bấm đăng nhập trong lúc dịch vụ gửi email đang lỗi.
  3. Quan sát thông báo trên màn hình và kiểm tra trạng thái phiên chờ 2FA.
- **Kết quả mong đợi:** Hệ thống hủy ngay phiên chờ 2FA (không để treo phiên không thể xác nhận), không cấp quyền truy cập vào hệ thống và hiển thị thông báo tạm gián đoạn thân thiện trên `SCR-02`. *(Nguồn: US-003 AC#3 / BR-02)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright khi tạm ngắt mock SMTP `127.0.0.1:10255`: login `503` (`Unable to send 2FA verification email. Please try again later.`), không cấp access token, Redis `qros:2fa:ticket:*` rỗng (đã hủy phiên chờ); `SmtpEmailServiceTest` `1/1` — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-003-mail-outage.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-003-mail-outage.png))*

---

## Nhóm 2 — Khóa đăng nhập tạm thời, phiên làm việc & phân quyền (`US-002`, `BR-03`, `BR-04`)

### TC-017-004: Khóa đăng nhập tạm thời 15 phút sau 5 lần nhập sai mật khẩu liên tiếp
- **Loại:** Validation / Edge
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #2) · `BR-03` · `SCR-02` · `F6.4` · `PER-02..06`
- **Điều kiện tiên quyết:** Tài khoản nhân sự (`TD-ACC-02`) và tài khoản Chủ nhà hàng (`TD-ACC-06`) đang hoạt động, chưa có bộ đếm đăng nhập sai.
- **Các bước:**
  1. Mở màn hình đăng nhập `SCR-02`.
  2. Nhập email hợp lệ kèm mật khẩu sai **5 lần liên tiếp trong vòng 15 phút**.
  3. Thử đăng nhập lần thứ 6 (cả với mật khẩu sai và mật khẩu đúng) khi còn trong thời gian khóa.
- **Kết quả mong đợi:** Sau **5 lần nhập sai liên tiếp trong vòng 15 phút**, tài khoản bị khóa tạm thời **15 phút**; lần thử tiếp theo bị từ chối và `SCR-02` hiển thị rõ thời điểm có thể thử lại. *(Nguồn: US-002 AC#2 / BR-03)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local API + Playwright: 4 lần sai đầu `401`, lần 5 `423` (`Account has been temporarily locked for 15 minute(s) due to 5 consecutive failed attempts.`), sau 63s thử lại bằng mật khẩu đúng trên `SCR-02` vẫn bị khóa `423` và hiển thị thông báo khóa; `AccountLockoutServiceTest` `10/10` — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-004-account-locked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-004-account-locked.png))*

### TC-017-005: Điều hướng đúng không gian vai trò, từ chối phiên giả mạo/hết hạn & chặn vượt quyền
- **Loại:** Permission
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #1, AC #3) · `BR-03`, `BR-04` · `SCR-02`, `SCR-06`, `SCR-10`, `SCR-11`, `SCR-12`, `SCR-18`, `SCR-22` · `F6.4` · `PER-02..05`
- **Điều kiện tiên quyết:** Đủ 4 tài khoản nhân sự nội bộ (`TD-ACC-02`, `TD-ACC-03`, `TD-ACC-04`, `TD-ACC-05`).
- **Các bước:**
  1. Đăng nhập lần lượt trên `SCR-02` bằng `PER-03 (Chef)`, `PER-02 (Staff)`, `PER-04 (Cashier)` và `PER-05 (Manager)` rồi kiểm tra màn hình đích.
  2. Gửi yêu cầu truy cập màn hình/chức năng nội bộ với thông tin phiên đã bị sửa đổi/giả mạo hoặc hết hạn.
  3. Đăng nhập bằng `PER-02 (Staff)` và cố mở màn hình báo cáo doanh thu `SCR-22` và kho nguyên liệu `SCR-18`.
- **Kết quả mong đợi:**
  - Đăng nhập thành công đưa đúng về không gian vai trò: `PER-03` → `SCR-12`, `PER-02`/`PER-04` → `SCR-11`, `PER-05` → `SCR-10`.
  - Thông tin phiên giả mạo hoặc hết hạn bị từ chối truy cập ngay lập tức (không cho vào dữ liệu nội bộ).
  - `PER-02 (Staff)` cố mở `SCR-22` hoặc `SCR-18` bị chuyển hướng ngay sang `SCR-06` (Không có quyền truy cập). *(Nguồn: US-002 AC#1, AC#3 / BR-03, BR-04)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright + API: `CHEF`→`/admin/kitchen`, `STAFF`→`/admin/tables`, `CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard`; token giả mạo bị từ chối `401`; `STAFF` mở `/admin/inventory` & `/admin/statistics/revenue` đều chuyển về `/unauthorized`; `JwtServiceTest` `2/2`, `CoreApiSecurityIntegrationTest` `13/13`, `RbacHardeningSecurityTest` `6/6` — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-005-staff-unauthorized.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-005-staff-unauthorized.png))*

---

## Nhóm 3 — Xác thực mã QR bàn (`US-001`, `BR-01`)

### TC-017-006: Quét QR bàn hợp lệ mở thực đơn và chặn đặt món khi QR sai hoặc bàn tạm ngưng
- **Loại:** Validation / Permission
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-001` (AC #1, AC #2) · `BR-01` · `SCR-05` · `F1.1` · `PER-01`
- **Điều kiện tiên quyết:** Có bàn hoạt động kèm mã QR do nhà hàng phát hành (`TD-TBL-01`) và bàn đang ở trạng thái *Tạm ngưng* (`TD-TBL-03`).
- **Các bước:**
  1. Mở liên kết mã QR hợp lệ của `TD-TBL-01` trên `SCR-05` và kiểm tra khả năng xem thực đơn, đổi `VI/EN` và đặt món.
  2. Thay đổi/sửa sai chữ ký trên liên kết QR của `TD-TBL-01` rồi mở lại `SCR-05`.
  3. Mở liên kết QR của bàn đang *Tạm ngưng* (`TD-TBL-03`) trên `SCR-05`.
- **Kết quả mong đợi:**
  - Với QR hợp lệ của bàn đang hoạt động, `SCR-05` hiển thị đúng số bàn, thực đơn hiện hành, cho phép đổi ngôn ngữ `VI/EN` và thao tác đặt món khả dụng.
  - Với mã QR bị sửa đổi không hợp lệ hoặc bàn *Tạm ngưng*, hệ thống vô hiệu hóa thao tác đặt món ngay từ đầu và hiển thị thông báo mời liên hệ nhân viên. *(Nguồn: US-001 AC#1, AC#2 / BR-01)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright + API: QR PNG cục bộ `200 image/png` (`989` bytes), `session-state` QR hợp lệ `qrValid=true`, QR sai chữ ký `qrValid=false`/`canOrder=false`, bàn `INACTIVE` `canOrder=false`; `SCR-05` hiển thị đúng `QA-T01`, chuyển đổi `VI/EN` hoạt động, khóa nút thêm món khi QR sai hoặc bàn tạm ngưng; `TableQrServiceTest` `2/2`, `PublicTableQrControllerTest` `2/2`, `TableSessionServiceTest` `15/15` — [e2e-results.json](../../../../artifacts/qa-e2e/017-group3-security-hardening/e2e-results.json) · [tc-017-006-qr-invalid-blocked.png](../../../../artifacts/qa-e2e/017-group3-security-hardening/tc-017-006-qr-invalid-blocked.png))*

---

## Ma trận bao phủ (`US/AC → TC`)

| User Story | Ưu tiên | AC có nguồn ở `03-ba` được phủ | TC ánh xạ |
|---|---|---|---|
| `US-001` | P0 | AC #1, AC #2 | `TC-017-006` |
| `US-002` | P0 | AC #1, AC #2, AC #3 | `TC-017-004`, `TC-017-005` |
| `US-003` | P0 | AC #1, AC #2, AC #3 | `TC-017-001`, `TC-017-002`, `TC-017-003` |

**Tổng:** `6` TC (`P0`: `6`, `P1`: `0`, `P2`: `0`) · **Trạng thái:** `6/6` `Approved` (`2026-12-29`) · **Kết quả chạy:** `6/6` `PASS` · `0` `FAIL` · `0` `BLOCKED` ([test-report.md](./test-report.md)).

---

## Danh mục hành vi của Spec 017 thiếu nguồn ở `03-ba` (Chưa viết TC — Open Questions)

> Theo nguyên tắc chống bịa của `qa-test-design`, các hành vi sau hiện mới chỉ xuất hiện ở `04-tech/SYSTEM_DESIGN.md` và `05-specs/017-group3-security-hardening/spec.md`, **chưa có `US-*` / `BR-*` / `AC` ở `03-ba/` (hoặc mô tả màn hình ở `02-design/`)**. Cần chạy `ba-prd` / `ba-user-story` (qua Change Proposal trình chủ dự án duyệt) trước khi viết thành Test Case:

| Mã | Hành vi trong Spec 017 | Tình trạng nguồn hiện tại | Đề xuất bổ sung nguồn |
|---|---|---|---|
| `OQ-017-01` | Thiết lập, xác nhận, xem trạng thái và tắt **TOTP Authenticator** trên `SCR-26` (gồm chặn vai trò `PER-02..05` thao tác) | **Thiếu nguồn ở `03-ba` và `02-design`** (`SCR-26`, `BR-02`, `US-003` mới chỉ nói OTP email) | Bổ sung vào `BR-02`, `US-003` (hoặc US mới) và `SCR-26` |
| `OQ-017-02` | Đăng nhập 2FA trên `SCR-02` bằng **mã TOTP 6 số từ ứng dụng** (ẩn nút gửi lại email OTP) & **chống dùng lại (replay)** mã TOTP | **Thiếu nguồn ở `03-ba` và `02-design`** | Bổ sung vào `BR-02`, `US-003`, `SCR-02` |
| `OQ-017-03` | Sinh, hiển thị 1 lần và tiêu hủy **10 mã khôi phục dùng một lần** (đăng nhập bằng mã khôi phục, chặn dùng lại mã đã dùng) | **Thiếu nguồn ở `03-ba` và `02-design`** | Bổ sung vào `BR-02`, `US-003`, `SCR-02`, `SCR-26` |
| `OQ-017-04` | Cô lập khóa đăng nhập theo **`(email + địa chỉ IP)`** (5 lần / 15 phút) để 1 IP tấn công không khóa được IP hợp lệ khác + **trần khóa toàn cục `25 lần / 15 phút`** từ nhiều IP | **Thiếu nguồn ở `03-ba`** (`BR-03` & `US-002 AC2` chỉ quy định khóa tài khoản sau 5 lần / 15 phút) | Bổ sung chi tiết vào `BR-03` & `US-002 AC2` |
| `OQ-017-05` | Các chi tiết hạ tầng/supply-chain (`GET` ảnh PNG QR cục bộ `60 req/phút`, tắt SMTP fallback ở `prod`, ghim SHA CI / digest Docker, mã hóa bản sao lưu DB) | Thuần kỹ thuật / vận hành (`04-tech`), **không phải AC nghiệp vụ `03-ba`** | Kiểm chứng qua checklist ops/CI/security, không cần TC nghiệp vụ `03-ba` |

---

## Automation Mapping *(chỉ nêu ánh xạ kỹ thuật sẵn có trong repo — chưa chạy trong lượt này)*

| TC | Kiểm thử tự động liên quan sẵn có trong repo |
|---|---|
| `TC-017-001` | `Admin2faServiceTest`, `AuthServiceTest`, `RedisAuthAndConcurrencyIT` |
| `TC-017-002` | `Admin2faServiceTest`, `RedisAuthAndConcurrencyIT` |
| `TC-017-003` | `Admin2faServiceTest`, `SmtpEmailServiceTest` |
| `TC-017-004` | `AccountLockoutServiceTest`, `AuthServiceTest` |
| `TC-017-005` | `JwtServiceTest`, `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest`, `AuthServiceTest` |
| `TC-017-006` | `TableQrServiceTest`, `PublicTableQrControllerTest`, `TableSessionServiceTest`, `TableQrSecurityServiceTest` |
| *(Tham chiếu kỹ thuật ngoài `03-ba`, phục vụ khi bổ sung AC cho `OQ-017-01..03`)* | `TotpServiceTest`, `AdminTotpServiceTest`, `frontend/tests/unit/group3TotpHardening.test.js` |
