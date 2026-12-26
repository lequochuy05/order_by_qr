# Test Cases — `000-baseline` (QROS, toàn hệ thống)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-001` → `US-036`) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-*`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-*`)
> **Đi kèm:** [test-plan.md](./test-plan.md) · [qa-tasks.md](./qa-tasks.md) · [test-data.md](./test-data.md) · [test-report.md](./test-report.md)
> **Trạng thái cổng:** ✅ **GATE 3 & GATE 4 (Run #5) — ĐÃ DUYỆT TOÀN BỘ (`108/108` TC `Approved` & `PASS`)** bởi **Lê Quốc Huy** (`2026-12-26`; CI `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò; **Gate 6 đã đóng**). Xem chi tiết và bằng chứng tại [test-report.md](./test-report.md).

## Quy ước đọc

- Mỗi **Acceptance Criteria** của BA = **1 test case** (108 AC → `TC-000-001` … `TC-000-108`). **Điều kiện tiên quyết** và **Kết quả mong đợi** được trích **nguyên văn** từ AC; mỗi TC ghi nguồn `US-xxx (AC #n)`. QA Agent không tự thêm hành vi mới.
- **Các bước** chỉ là cách trình bày lại Given/When của AC thành bước thực hiện, không thêm hành vi.
- Các **trường do QA đề xuất** (cần người review xác nhận): `Loại`, `Mức`, `Dữ liệu`. `Loại` được gán theo từ khóa trong AC.
- Các kịch bản biên/âm tính **không có nguồn** trong AC/BR **không** viết thành test case; chúng nằm ở **Open Questions** trong [test-plan.md](./test-plan.md) (mục `OQ-xx`) theo nguyên tắc chống bịa của skill.
- Giá trị chỉ nói chung chung (vd. "ngưỡng cho phép") được ghi `[Chưa xác định – cần BA/PO xác nhận]`, không tự bịa số.

## `US-001`: Quét QR bàn để mở Menu tức thì không cần cài app

**Stage:** `STG-01` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-TBL-01, TD-TBL-03

### TC-000-001: Quét QR bàn để mở Menu tức thì không cần cài app — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-001` (AC #1) · `BR-01` `BR-24` · `SCR-01` `SCR-05` `SCR-07` `SCR-08` `SCR-09`
- **Điều kiện tiên quyết:** mã QR của bàn hợp lệ và bàn không ở trạng thái *Tạm ngưng* *(Dữ liệu: TD-TBL-01, TD-TBL-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: mã QR của bàn hợp lệ và bàn không ở trạng thái *Tạm ngưng*.
  2. Thực hiện: tôi mở liên kết QR.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** màn hình `SCR-05` hiển thị đúng số bàn, thực đơn hiện hành và cho phép đổi ngôn ngữ `VI/EN`. *(Nguồn: US-001 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #3 Playwright sau Spec `013`, 2026-12-07; `node scripts/qa_e2e_baseline_batch1.js`: `SCR-05` hiển thị `Bàn B02`, `25` nút món, và nút `VI/EN` chuyển đổi giao diện `VI ↔ EN` mượt mà; đã đóng `BUG-001` `Verified` — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png`)*

### TC-000-002: Quét QR bàn để mở Menu tức thì không cần cài app — AC2
- **Loại:** Validation *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-001` (AC #2) · `BR-01` `BR-24` · `SCR-01` `SCR-05` `SCR-07` `SCR-08` `SCR-09`
- **Điều kiện tiên quyết:** bàn đang ở trạng thái *Tạm ngưng* hoặc mã QR bị sửa đổi không hợp lệ *(Dữ liệu: TD-TBL-01, TD-TBL-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bàn đang ở trạng thái *Tạm ngưng* hoặc mã QR bị sửa đổi không hợp lệ.
  2. Thực hiện: tôi truy cập `SCR-05`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống vô hiệu hóa thao tác đặt món và hiển thị thông báo mời liên hệ nhân viên. *(Nguồn: US-001 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #3 Playwright sau Spec `013`, 2026-12-07; `node scripts/qa_e2e_baseline_batch1.js` + `TableSessionServiceTest`: QR chữ ký giả khóa ngay toàn bộ nút đặt món (`0` nút bật) và hiện cảnh báo mời liên hệ nhân viên ngay khi tải `SCR-05`; đã đóng `BUG-002` `Verified` — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-002-invalid-qr.png`)*

### TC-000-003: Quét QR bàn để mở Menu tức thì không cần cài app — AC3
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-001` (AC #3) · `BR-01` `BR-24` · `SCR-01` `SCR-05` `SCR-07` `SCR-08` `SCR-09`
- **Điều kiện tiên quyết:** thiết bị mất kết nối Internet, đường dẫn không tồn tại hoặc hệ thống gặp sự cố ngoài ý muốn *(Dữ liệu: TD-TBL-01, TD-TBL-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: thiết bị mất kết nối Internet, đường dẫn không tồn tại hoặc hệ thống gặp sự cố ngoài ý muốn.
  2. Thực hiện: tôi tải trang hoặc thao tác.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị tương ứng `SCR-08` (Mất kết nối), `SCR-07` (Không tìm thấy trang) hoặc `SCR-09` (Thông báo sự cố thân thiện) kèm nút thử lại hoặc quay về trang chính. *(Nguồn: US-001 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #2 Playwright, commit `60869b8`, 2026-12-06; `node scripts/qa_e2e_baseline_batch1.js`: `/offline` (`SCR-08`), `/qa-khong-ton-tai-404` (`SCR-07`), `/error/500` (`SCR-09`) hiển thị thân thiện, đủ nút thử lại/trang chủ, 0 lỗi JS — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-003-*.png`)*

## `US-002`: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò

**Stage:** `STG-01` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-02.07, TD-TBL-01

### TC-000-004: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #1) · `BR-03` `BR-04` · `SCR-02` `SCR-06`
- **Điều kiện tiên quyết:** tôi nhập đúng tài khoản của `PER-03 (Chef)` *(Dữ liệu: TD-ACC-02.07, TD-TBL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập đúng tài khoản của `PER-03 (Chef)`.
  2. Thực hiện: tôi đăng nhập thành công trên `SCR-02`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống đưa tôi thẳng tới màn hình Bếp `SCR-12` *(tương tự: `PER-02`/`PER-04` → `SCR-11`, `PER-05` → `SCR-10`)*. *(Nguồn: US-002 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #2 Playwright, commit `60869b8`, 2026-12-06; `node scripts/qa_e2e_baseline_batch1.js`: 4 vai trò `CHEF`→`/admin/kitchen`, `STAFF`→`/admin/tables`, `CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard` HTTP `200` đúng hướng — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-004-redirect-*.png`)*

### TC-000-005: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #2) · `BR-03` `BR-04` · `SCR-02` `SCR-06`
- **Điều kiện tiên quyết:** tôi nhập sai mật khẩu **5 lần liên tiếp trong vòng 15 phút** *(Dữ liệu: TD-ACC-02.07, TD-TBL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập sai mật khẩu **5 lần liên tiếp trong vòng 15 phút**.
  2. Thực hiện: tôi thử đăng nhập tiếp.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tài khoản bị khóa tạm thời **15 phút** và `SCR-02` thông báo rõ thời điểm có thể thử lại (`BR-03`). *(Nguồn: US-002 AC#2; đã chốt `OQ-01` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau cập nhật ngưỡng `OQ-01`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `AccountLockoutServiceTest#recordFailedAttemptThrowsAccountLockedWhenThresholdReached`, `AuthServiceTest#loginWhenAccountIsLockedThrowsAccountLocked` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-006: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #3) · `BR-03` `BR-04` · `SCR-02` `SCR-06`
- **Điều kiện tiên quyết:** tôi là `PER-02 (Staff)` nhưng cố mở màn hình báo cáo doanh thu `SCR-22` hoặc kho nguyên liệu `SCR-18` *(Dữ liệu: TD-ACC-02.07, TD-TBL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-02 (Staff)` nhưng cố mở màn hình báo cáo doanh thu `SCR-22` hoặc kho nguyên liệu `SCR-18`.
  2. Thực hiện: hệ thống kiểm tra quyền.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** chuyển hướng ngay sang `SCR-06` (Không có quyền truy cập). *(Nguồn: US-002 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest` · `npm test`: `frontendHardening.test.js`)*

### TC-000-007: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò — AC4
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #4) · `BR-03` `BR-04` · `SCR-02` `SCR-06`
- **Điều kiện tiên quyết:** tôi là `PER-06 (Admin)` đang quản trị nhân sự trên `SCR-21` *(Dữ liệu: TD-ACC-02.07, TD-TBL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-06 (Admin)` đang quản trị nhân sự trên `SCR-21`.
  2. Thực hiện: tôi cố tự hạ quyền, tự vô hiệu hóa chính mình hoặc khóa tài khoản Chủ quán đang hoạt động cuối cùng.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống chặn thao tác và hiển thị thông báo bảo vệ quyền quản trị tối thiểu (`BR-04`). *(Nguồn: US-002 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `UserServiceTest#updateCannotDemoteLastActiveManager`, `updateCannotDeactivateLastActiveManager`, `deleteRejectsSelfDelete`, `deleteRejectsLastActiveManager`)*

### TC-000-008: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò — AC5
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #5) · `BR-03` `BR-04` · `SCR-02` `SCR-06`
- **Điều kiện tiên quyết:** tôi đăng nhập cùng một tài khoản nhân sự trên nhiều thiết bị (tối đa 10 thiết bị) *(Dữ liệu: TD-ACC-02.07, TD-TBL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập cùng một tài khoản nhân sự trên nhiều thiết bị (tối đa 10 thiết bị).
  2. Thực hiện: thiết bị thứ 2 đăng nhập hoặc thiết bị thứ 1 bấm đăng xuất.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** phiên trên các thiết bị còn lại vẫn hoạt động bình thường không bị đá văng; ngược lại, khi đổi mật khẩu, đặt lại mật khẩu hoặc tài khoản bị khóa thì toàn bộ phiên trên mọi thiết bị lập tức mất hiệu lực; riêng màn hình Bếp KDS `SCR-12` được miễn tự động đăng xuất sau 20 phút không tương tác (`BR-03`). *(Nguồn: US-002 AC#5)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `RedisAuthAndConcurrencyIT#multiDeviceRefreshTokensRotateIndependentlyAndRevokeAllClearsEveryDevice`, `RefreshTokenServiceTest#refreshTokenIssuedBeforePasswordChangeCannotBeRefreshed`, `UserServiceTest#updateRevokesTokensWhenUserDeactivated`)*

## `US-003`: Xác thực 2 lớp (2FA OTP) cho tài khoản Chủ nhà hàng

**Stage:** `STG-01` · **Ưu tiên:** `P0` · **Mức đề xuất:** API / E2E · **Dữ liệu:** TD-ACC-06, TD-MAIL-01

### TC-000-009: Xác thực 2 lớp (2FA OTP) cho tài khoản Chủ nhà hàng — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #1) · `BR-02` · `SCR-02` `SCR-10`
- **Điều kiện tiên quyết:** tôi nhập đúng email và mật khẩu của `PER-06` *(Dữ liệu: TD-ACC-06, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập đúng email và mật khẩu của `PER-06`.
  2. Thực hiện: bấm đăng nhập trên `SCR-02`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống gửi mã OTP 6 số có thời hạn ngắn và chuyển giao diện sang bước nhập 6 ô OTP. *(Nguồn: US-003 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `AuthServiceTest#loginWithAdminRoleInitiates2faAndReturnsPreAuthTokenWithoutSessionTokens`, `Admin2faServiceTest#initiate2faStoresHashedOtpInHashAndSetsEmailCooldown`)*

### TC-000-010: Xác thực 2 lớp (2FA OTP) cho tài khoản Chủ nhà hàng — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #2) · `BR-02` · `SCR-02` `SCR-10`
- **Điều kiện tiên quyết:** tôi nhập đúng mã OTP còn hiệu lực *(Dữ liệu: TD-ACC-06, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập đúng mã OTP còn hiệu lực.
  2. Thực hiện: bấm xác nhận.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tôi được cấp phiên làm việc và chuyển vào Dashboard `SCR-10`. *(Nguồn: US-003 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis`, `Admin2faServiceTest#verify2faWithValidOtpExecutesAtomicLuaScriptWithSha256Hash`, `AuthServiceTest#complete2faLoginWithActiveAdminIssuesAccessToken`)*

### TC-000-011: Xác thực 2 lớp (2FA OTP) cho tài khoản Chủ nhà hàng — AC3
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-003` (AC #3) · `BR-02` · `SCR-02` `SCR-10`
- **Điều kiện tiên quyết:** tôi bấm "Gửi lại OTP" trong thời gian chờ **cooldown 60 giây**, vượt quá **3 lần gửi lại** trong thời hạn tuyệt đối **5 phút**, hoặc nhập sai mã OTP đủ **5 lần** *(Dữ liệu: TD-ACC-06, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi bấm "Gửi lại OTP" trong thời gian chờ **cooldown 60 giây**, vượt quá **3 lần gửi lại** trong thời hạn tuyệt đối **5 phút**, hoặc nhập sai mã OTP đủ **5 lần**.
  2. Thực hiện: chạm ngưỡng tương ứng.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nút gửi lại tạm khóa kèm đồng hồ đếm ngược 60 giây (nếu còn trong cooldown) hoặc phiên chờ 2FA bị khóa/hủy yêu cầu đăng nhập lại từ đầu (nếu quá 3 lần gửi lại hoặc sai đủ 5 lần); nếu dịch vụ gửi email gặp sự cố, hệ thống hủy phiên chờ 2FA và hiển thị thông báo tạm gián đoạn thân thiện (`BR-02`). *(Nguồn: US-003 AC#3; đã chốt `OQ-02` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau cập nhật ngưỡng `OQ-02`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `Admin2faServiceTest#resend2faDuringCooldownThrowsCooldownError`, `resend2faRejectsWhenResendLimitReached`, `verify2faWhenMaxAttemptsReachedThrowsTooManyAttempts`, `initiate2faCleansUpTicketAndThrowsDependencyUnavailableWhenMailFails`, `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-004`: Khôi phục mật khẩu an toàn & bắt buộc đổi mật khẩu lần đầu

**Stage:** `STG-01` · **Ưu tiên:** `P1` · **Mức đề xuất:** API / E2E · **Dữ liệu:** TD-ACC-02, TD-MAIL-01

### TC-000-012: Khôi phục mật khẩu an toàn & bắt buộc đổi mật khẩu lần đầu — AC1
- **Loại:** Validation *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-004` (AC #1) · `BR-03` · `SCR-03` `SCR-04` `SCR-26`
- **Điều kiện tiên quyết:** tôi nhập một địa chỉ email hợp lệ định dạng trên `SCR-03` *(Dữ liệu: TD-ACC-02, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập một địa chỉ email hợp lệ định dạng trên `SCR-03`.
  2. Thực hiện: gửi yêu cầu khôi phục.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống luôn hiển thị thông báo xác nhận trung tính (không tiết lộ email có tồn tại hay không). *(Nguồn: US-004 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → `SCR-03` trả thông báo trung tính không lộ email tồn tại — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `AuthControllerTest#forgotPasswordDoesNotLeakEmailNotFound`)*

### TC-000-013: Khôi phục mật khẩu an toàn & bắt buộc đổi mật khẩu lần đầu — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-004` (AC #2) · `BR-03` · `SCR-03` `SCR-04` `SCR-26`
- **Điều kiện tiên quyết:** tôi mở liên kết đặt lại mật khẩu còn hiệu lực trên `SCR-04` (hoặc nhập OTP khôi phục qua SMS chưa vượt quá 5 lần sai) và nhập mật khẩu mới đạt chuẩn độ mạnh (chấp nhận mọi ký tự đặc biệt, tối đa theo chuẩn bảo mật mật khẩu) *(Dữ liệu: TD-ACC-02, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi mở liên kết đặt lại mật khẩu còn hiệu lực trên `SCR-04` (hoặc nhập OTP khôi phục qua SMS chưa vượt quá 5 lần sai) và nhập mật khẩu mới đạt chuẩn độ mạnh (chấp nhận mọi ký tự đặc biệt, tối đa theo chuẩn bảo mật mật khẩu).
  2. Thực hiện: xác nhận.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** mật khẩu được cập nhật, mọi phiên đăng nhập cũ bị hủy hiệu lực và tôi đăng nhập lại được bằng mật khẩu mới; nếu nhập sai OTP SMS đủ 5 lần, mã khôi phục lập tức bị vô hiệu hóa. *(Nguồn: US-004 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `PasswordResetServiceTest#emailResetConsumesLockedTokenBeforeSavingPassword`, `AuthHardeningRegressionTest#passwordResetWithOtpRecordsFailedAttemptAndRejectsExhaustedToken` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-014: Khôi phục mật khẩu an toàn & bắt buộc đổi mật khẩu lần đầu — AC3
- **Loại:** Validation *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-004` (AC #3) · `BR-03` · `SCR-03` `SCR-04` `SCR-26`
- **Điều kiện tiên quyết:** tôi đăng nhập lần đầu bằng tài khoản mới cấp có cờ bắt buộc đổi mật khẩu *(Dữ liệu: TD-ACC-02, TD-MAIL-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập lần đầu bằng tài khoản mới cấp có cờ bắt buộc đổi mật khẩu.
  2. Thực hiện: đăng nhập thành công.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống dẫn tới `SCR-26`, tạm khóa chỉnh sửa thông tin cá nhân/ảnh đại diện cho tới khi tôi đổi mật khẩu xong; sau khi đổi mật khẩu thành công, hệ thống tự đăng xuất và chuyển về `SCR-02` để đăng nhập lại bằng mật khẩu mới (`BR-03`). *(Nguồn: US-004 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → redirect `/admin/profile`, khóa nút `Lưu thay đổi` + banner yêu cầu đổi mật khẩu, tự đăng xuất về `/login`, đăng nhập lại bằng mật khẩu mới tới `/admin/tables` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CurrentUserServiceTest#changeCurrentPasswordSuccessUpdatesPasswordRevokesTokensAndUnlocks`)*

## `US-005`: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú

**Stage:** `STG-02` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-TBL-01, TD-MENU-01.05

### TC-000-015: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-005` (AC #1) · `BR-05` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** tôi đang xem `SCR-05` *(Dữ liệu: TD-TBL-01, TD-MENU-01.05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang xem `SCR-05`.
  2. Thực hiện: tôi chọn một món có nhóm tùy chọn.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hộp thoại tùy chọn mở lên, cập nhật lại giá tạm tính theo topping đã chọn và lưu được ghi chú khẩu vị. *(Nguồn: US-005 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #2 Playwright, commit `60869b8`, 2026-12-06; `node scripts/qa_e2e_baseline_batch1.js`: mở `ItemOptionsModalV2` chọn `Trân Châu Hoàng Kim · +8.000`, `TẠM TÍNH` đổi `39.000 VND → 47.000 VND`, lưu ghi chú `Ít cay, không hành` trong giỏ hàng `CartModalV2` — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-015-*.png`)*

### TC-000-016: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-005` (AC #2) · `BR-05` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** một món đã hết hàng hoặc tạm ngưng bán *(Dữ liệu: TD-TBL-01, TD-MENU-01.05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một món đã hết hàng hoặc tạm ngưng bán.
  2. Thực hiện: thực đơn hiển thị.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** thẻ món gắn nhãn *Hết hàng* và vô hiệu hóa nút thêm vào giỏ. *(Nguồn: US-005 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `PublicCatalogServiceTest#getCatalogFiltersUnavailableItemsAndHidesCombosWhenDisabled`, `getCombosAppliesInventoryAvailability`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem`)*

### TC-000-017: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-005` (AC #3) · `BR-05` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** danh mục đã chọn không có món phù hợp *(Dữ liệu: TD-TBL-01, TD-MENU-01.05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: danh mục đã chọn không có món phù hợp.
  2. Thực hiện: kết quả trả về rỗng.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hiển thị trạng thái rỗng (`Empty State`) thân thiện với nút xóa bộ lọc. *(Nguồn: US-005 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(Run #3 Playwright sau Spec `013`, 2026-12-07; `node scripts/qa_e2e_baseline_batch1.js` + `customerMenuHelpers.test.js`: chọn danh mục trống hiện `Empty State` thân thiện + nút `Xóa bộ lọc`, bấm vào khôi phục đủ `25` nút món; không có thanh tìm kiếm theo quyết định UI/PO `SB-013-02`; đã đóng `BUG-003` `Verified` — ảnh: `artifacts/qa-e2e/000-baseline/tc-000-017-search-empty.png`)*

### TC-000-018: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú — AC4
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-005` (AC #4) · `BR-05` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** giỏ hàng trên `SCR-05` có Combo hoặc món lẻ *(Dữ liệu: TD-TBL-01, TD-MENU-01.05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: giỏ hàng trên `SCR-05` có Combo hoặc món lẻ.
  2. Thực hiện: tôi bấm nút `+/-` trên dòng Combo hoặc một món trong giỏ vừa chuyển sang hết hàng trên thực đơn trực tiếp (hoặc khung giờ khuyến mãi Giờ vàng vừa kết thúc).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** số lượng Combo tăng/giảm trực tiếp trong giỏ, món vừa hết hàng lập tức hiện nhãn *"Tạm hết món"* và vô hiệu hóa nút gửi đơn cho tới khi loại bỏ, đồng thời hiển thị khuyến mãi Giờ vàng tự động ẩn khi hết khung giờ (`BR-05`). *(Nguồn: US-005 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `npm test`: `wave2Hardening.test.js` (`CartModal`, `selectBestActivePromotion`), `promotion.test.js` · `mvn verify`: `InventoryAvailabilityServiceTest#getComboAvailabilityReturnsFalseWhenAnyConstituentDishIsUnavailable`)*

## `US-006`: Hỏi Trợ lý AI gợi ý món ăn tại bàn

**Stage:** `STG-02` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-TBL-01, TD-AI-01

### TC-000-019: Hỏi Trợ lý AI gợi ý món ăn tại bàn — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-006` (AC #1) · `BR-08` · `SCR-05`
- **Điều kiện tiên quyết:** Trợ lý AI đang hoạt động và tôi còn lượt hỏi *(Dữ liệu: TD-TBL-01, TD-AI-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: Trợ lý AI đang hoạt động và tôi còn lượt hỏi.
  2. Thực hiện: tôi gửi câu hỏi trên `SCR-05`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** AI trả về gợi ý bám sát các món đang mở bán trong thực đơn hiện tại. *(Nguồn: US-006 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#hydratesCanonicalCatalogDetailsAndFiltersInvalidOrDuplicateSuggestions`, `menuContextProviderExcludesOutOfStockItemsAndTagsIdsForCatalogLookup` · `npm test`: `aiAssistant.test.js`)*

### TC-000-020: Hỏi Trợ lý AI gợi ý món ăn tại bàn — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-006` (AC #2) · `BR-08` · `SCR-05`
- **Điều kiện tiên quyết:** tôi vượt giới hạn lượt hỏi hoặc dịch vụ AI tạm gián đoạn *(Dữ liệu: TD-TBL-01, TD-AI-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi vượt giới hạn lượt hỏi hoặc dịch vụ AI tạm gián đoạn.
  2. Thực hiện: gửi câu hỏi.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** khung chat báo thông điệp thân thiện và toàn bộ việc chọn món, gửi đơn trên `SCR-05` vẫn hoạt động bình thường. *(Nguồn: US-006 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiQuotaServiceTest#publicChatChecksMinuteAndDailyIpQuota`, `GeminiChatGatewayTest#disabledAiReturnsFriendlyNotice`, `AiAssistantServiceTest#fallsBackGracefullyToPlainTextWhenModelOutputIsNotValidJson`)*

## `US-007`: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn

**Stage:** `STG-02` · **Ưu tiên:** `P0` · **Mức đề xuất:** API / E2E · **Dữ liệu:** TD-TBL-01, TD-MENU-01

### TC-000-021: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn — AC1
- **Loại:** UI-State *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-007` (AC #1) · `BR-05` `BR-06` `BR-07` · `SCR-05`
- **Điều kiện tiên quyết:** giỏ hàng trên `SCR-05` có ít nhất 1 món hợp lệ *(Dữ liệu: TD-TBL-01, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: giỏ hàng trên `SCR-05` có ít nhất 1 món hợp lệ.
  2. Thực hiện: tôi bấm "Gửi đơn".
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nút chuyển sang trạng thái đang xử lý (chặn bấm đúp), đơn được tạo thành một đợt gọi mới, giỏ hàng được làm trống và hiển thị xác nhận. *(Nguồn: US-007 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `OrderCreationServiceTest#createOrderBatchLoadsSelectedOptionValuesOnceForAllItems`, `createCustomerOrderMergesDuplicatesInSameRequestIntoSingleItemWithinSameBatch`)*

### TC-000-022: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-007` (AC #2) · `BR-05` `BR-06` `BR-07` · `SCR-05`
- **Điều kiện tiên quyết:** mạng chập chờn khiến hai yêu cầu gửi cùng một giỏ hàng (mang cùng khóa chống trùng) được gửi lặp hoặc gửi đồng thời song song *(Dữ liệu: TD-TBL-01, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: mạng chập chờn khiến hai yêu cầu gửi cùng một giỏ hàng (mang cùng khóa chống trùng) được gửi lặp hoặc gửi đồng thời song song.
  2. Thực hiện: hệ thống tiếp nhận.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** chỉ tạo duy nhất **1** đợt gọi món, chỉ giữ/trừ tồn kho **1 lần** và trả về cùng kết quả đơn đã tạo cho yêu cầu trùng (`BR-06`). *(Nguồn: US-007 AC#2; đã chốt `OQ-05` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau cập nhật `OQ-05`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `PostgresFlywayAndDomainIT#idempotencyClaimBlocksActiveDuplicateAndReclaimsExpiredKeyImmediately`, `IdempotencyServiceTest#storesSuccessfulResponseAndRunsActionOnce`, `rejectsSameKeyWithDifferentPayload` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-023: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-007` (AC #3) · `BR-05` `BR-06` `BR-07` · `SCR-05`
- **Điều kiện tiên quyết:** bàn tôi đã gọi đợt 1 *(Dữ liệu: TD-TBL-01, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bàn tôi đã gọi đợt 1.
  2. Thực hiện: tôi chọn thêm đồ uống/món phụ và bấm gửi lần 2.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** đợt gọi mới được cộng dồn vào chung hóa đơn hiện tại của phiên bàn. *(Nguồn: US-007 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `OrderCreationServiceTest#createCustomerOrderWithAdditionalItemsAssignsToNewBatchWithoutOrphanedBatches`, `OrderStatusServiceTest#addingPendingItemReopensAwaitingPaymentOrderToServing`)*

### TC-000-024: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn — AC4
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-007` (AC #4) · `BR-05` `BR-06` `BR-07` · `SCR-05`
- **Điều kiện tiên quyết:** thời điểm hiện tại nằm ngoài khung giờ mở cửa của nhà hàng (bao gồm cả trường hợp quán mở ca qua đêm) *(Dữ liệu: TD-TBL-01, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: thời điểm hiện tại nằm ngoài khung giờ mở cửa của nhà hàng (bao gồm cả trường hợp quán mở ca qua đêm).
  2. Thực hiện: tôi gửi đơn QR từ `SCR-05`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống từ chối đơn kèm thông báo rõ khung giờ phục vụ, trong khi nhân sự nội bộ đặt món hộ vẫn thao tác bình thường (`BR-05`). *(Nguồn: US-007 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `Wave2HardeningRegressionTest#issue025_operatingHoursValidatorBlocksOutsideWindowIncludingOvernightSupport`)*

## `US-008`: Theo dõi tiến độ chế biến từng món trực tiếp tại bàn

**Stage:** `STG-02` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E (realtime) · **Dữ liệu:** TD-TBL-02, TD-ORD-01

### TC-000-025: Theo dõi tiến độ chế biến từng món trực tiếp tại bàn — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-008` (AC #1) · `BR-10` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** tôi đang mở ngăn kéo đơn hiện tại trên `SCR-05` *(Dữ liệu: TD-TBL-02, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang mở ngăn kéo đơn hiện tại trên `SCR-05`.
  2. Thực hiện: đầu bếp đổi trạng thái món trên `SCR-12`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nhãn trạng thái (`Status Pill`) tự cập nhật trong thời gian thực mà không cần tải lại trang. *(Nguồn: US-008 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → `SCR-05` `Bàn SV-02` cập nhật live `Đơn #733` (`Tất cả món đã lên đủ • 1 món • 45.000 VND`) không cần tải lại trang — [tc-000-025-customer-live.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-025-customer-live.png))*

### TC-000-026: Theo dõi tiến độ chế biến từng món trực tiếp tại bàn — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-008` (AC #2) · `BR-10` `BR-24` · `SCR-05`
- **Điều kiện tiên quyết:** tôi lỡ tắt trình duyệt rồi quét lại mã QR của bàn *(Dữ liệu: TD-TBL-02, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi lỡ tắt trình duyệt rồi quét lại mã QR của bàn.
  2. Thực hiện: `SCR-05` tải xong.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** danh sách các món đã gọi và trạng thái mới nhất của bàn vẫn hiển thị đầy đủ. *(Nguồn: US-008 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → reload `SCR-05` giữ nguyên `Đơn #733` và món đã gọi `Gỏi cuốn tôm thịt` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json))*

## `US-025`: Gọi nhân viên tại bàn theo lý do nhanh + ghi chú và chống bấm spam

**Stage:** `STG-02` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-TBL-02, TD-REQ-01

### TC-000-027: Gọi nhân viên tại bàn theo lý do nhanh + ghi chú và chống bấm spam — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-025` (AC #1) · `BR-01` `BR-24` `BR-25` `BR-26` · `SCR-05`
- **Điều kiện tiên quyết:** tôi đang ngồi tại bàn hợp lệ (không *Tạm ngưng*) với phiên QR đang mở trên `SCR-05` *(Dữ liệu: TD-TBL-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang ngồi tại bàn hợp lệ (không *Tạm ngưng*) với phiên QR đang mở trên `SCR-05`.
  2. Thực hiện: tôi chạm nút *Gọi nhân viên*, chọn chip lý do nhanh *(ví dụ: "Thêm nước / Đá")*, nhập ghi chú ngắn (≤ 200 ký tự) và bấm gửi.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống tạo yêu cầu hỗ trợ gắn đúng số bàn vật lý, hiển thị thẻ trạng thái *Đang chờ tiếp nhận* (màu `Warning`) kèm nút hủy khi còn chờ và kích hoạt đồng hồ đếm ngược 60 giây khóa bấm gửi lặp. *(Happy Path)*. *(Nguồn: US-025 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → tạo yêu cầu `#100` (`WATER_ICE`, `200`) trên `SV-02` & cooldown chặn lặp ngay lập tức (`429`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#createCustomerRequestEnforcesSixtySecondCooldownWithRetryAfterDetails`)*

### TC-000-028: Gọi nhân viên tại bàn theo lý do nhanh + ghi chú và chống bấm spam — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-025` (AC #2) · `BR-01` `BR-24` `BR-25` `BR-26` · `SCR-05`
- **Điều kiện tiên quyết:** tôi chọn lý do *"Khác"* nhưng để trống ghi chú hoặc ghi chú dưới 2 ký tự *(Dữ liệu: TD-TBL-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi chọn lý do *"Khác"* nhưng để trống ghi chú hoặc ghi chú dưới 2 ký tự.
  2. Thực hiện: tôi bấm gửi.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống báo lỗi ngay dưới ô ghi chú mà không làm mất dữ liệu đang nhập; tương tự, hệ thống từ chối kèm thông báo rõ ràng nếu bàn đang còn thời gian chờ cooldown 60 giây, đã có yêu cầu đang mở trùng lý do đó, hoặc đã đạt tối đa 3 yêu cầu đang mở trong phiên bàn — đồng thời chống gửi trùng khi mạng chập chờn bấm gửi lặp. *(Validation & Anti-Spam Business Rules)*. *(Nguồn: US-025 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `OTHER` 1 ký tự bị từ chối `400`, spam trong cooldown `429` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#createCustomerRequestRejectsOtherWithoutMinimumTwoCharNote`, `createCustomerRequestRejectsDuplicateActiveReasonAndOpenLimit` · `serviceRequests.test.js`)*

### TC-000-029: Gọi nhân viên tại bàn theo lý do nhanh + ghi chú và chống bấm spam — AC3
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-025` (AC #3) · `BR-01` `BR-24` `BR-25` `BR-26` · `SCR-05`
- **Điều kiện tiên quyết:** tôi vừa gửi yêu cầu gọi nhân viên và vẫn mở `SCR-05` (hoặc tải lại trang / quét lại QR bàn) *(Dữ liệu: TD-TBL-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi vừa gửi yêu cầu gọi nhân viên và vẫn mở `SCR-05` (hoặc tải lại trang / quét lại QR bàn).
  2. Thực hiện: nhân viên nhận xử lý hoặc hoàn tất yêu cầu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** thẻ theo dõi trên `SCR-05` tự cập nhật trực tiếp trạng thái *"Nhân viên [Tên] đang tới"* (`Info`) rồi *"Đã hoàn tất"* (`Success`) theo giao diện `VI`/`EN` và Light/Dark; nếu bàn chuyển *Tạm ngưng*, phiên hết hạn hoặc thiết bị mất kết nối, giao diện thông báo rõ ràng và giữ nguyên nội dung để thử lại an toàn. *(Live Sync, Error & Offline State)*. *(Nguồn: US-025 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `claim` (`200`) → `resolve` (`200`) đồng bộ live — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#customerCancelAllowsPendingAndRejectsClaimed`, `serviceRequests.test.js`)*

## `US-028`: Đặt món & combo trực tiếp từ thẻ gợi ý trong Trợ lý AI

**Stage:** `STG-02` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-TBL-01, TD-AI-01, TD-MENU-05

### TC-000-030: Đặt món & combo trực tiếp từ thẻ gợi ý trong Trợ lý AI — AC1
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-028` (AC #1) · `BR-01` `BR-05` `BR-08` `BR-24` `BR-29` `BR-30` · `SCR-05`
- **Điều kiện tiên quyết:** tôi mở khung Trợ lý AI trên `SCR-05` khi bàn hợp lệ *(Dữ liệu: TD-TBL-01, TD-AI-01, TD-MENU-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi mở khung Trợ lý AI trên `SCR-05` khi bàn hợp lệ.
  2. Thực hiện: tôi gửi yêu cầu gợi ý theo khẩu vị, số người hoặc ngân sách.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** AI trả về lời tư vấn kèm tối đa 5 thẻ món/combo **đang còn bán** với đầy đủ tên, đơn giá chuẩn, lý do gợi ý ngắn và nút `+ Thêm` *(hoặc `Chọn tùy chọn`)*; các món hết hàng hoặc không có trong thực đơn thực tế bị loại bỏ hoàn toàn. *(Happy Path & Catalog Validation)*. *(Nguồn: US-028 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#hydratesCanonicalCatalogDetailsAndFiltersInvalidOrDuplicateSuggestions`, `capsSuggestionsAtFiveEvenWhenModelSuggestsMore` · `npm test`: `aiAssistant.test.js`)*

### TC-000-031: Đặt món & combo trực tiếp từ thẻ gợi ý trong Trợ lý AI — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-028` (AC #2) · `BR-01` `BR-05` `BR-08` `BR-24` `BR-29` `BR-30` · `SCR-05`
- **Điều kiện tiên quyết:** trong danh sách thẻ gợi ý có món **không có tùy chọn** *(hoặc Combo)* và món **có tùy chọn kích cỡ/topping** *(Dữ liệu: TD-TBL-01, TD-AI-01, TD-MENU-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: trong danh sách thẻ gợi ý có món **không có tùy chọn** *(hoặc Combo)* và món **có tùy chọn kích cỡ/topping**.
  2. Thực hiện: tôi bấm `+ Thêm` cho món đơn / Combo.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** món được đưa thẳng vào giỏ hàng dùng chung và hiển thị ngay số lượng đang có trong giỏ *(kèm nút mở nhanh giỏ hàng hoặc thêm nhanh toàn bộ các món không tùy chọn nếu có ≥ 2 món)*; khi tôi bấm nút ở món có tùy chọn, hộp thoại tùy chọn mở lên *(tạm ẩn khung chat)* để tôi chọn kích cỡ/topping trước khi vào giỏ. *(Cart & Options Routing)*. *(Nguồn: US-028 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#wrapsCustomerMessageAndUserHistoryInUntrustedDataTagsAndNeutralizesBreakoutTags` · `npm test`: `aiAssistant.test.js`)*

### TC-000-032: Đặt món & combo trực tiếp từ thẻ gợi ý trong Trợ lý AI — AC3
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-028` (AC #3) · `BR-01` `BR-05` `BR-08` `BR-24` `BR-29` `BR-30` · `SCR-05`
- **Điều kiện tiên quyết:** bàn đang bị khóa vì đang thanh toán hoặc quán đang tạm ngưng nhận đơn, hoặc phản hồi AI gặp lỗi cấu trúc/gián đoạn *(Dữ liệu: TD-TBL-01, TD-AI-01, TD-MENU-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bàn đang bị khóa vì đang thanh toán hoặc quán đang tạm ngưng nhận đơn, hoặc phản hồi AI gặp lỗi cấu trúc/gián đoạn.
  2. Thực hiện: tôi nhận câu trả lời trong khung chat.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nút đặt món từ thẻ gợi ý bị vô hiệu hóa kèm lý do rõ ràng *(nếu khóa đặt món)*, hoặc hệ thống tự động hạ cấp về câu trả lời văn bản thuần túy an toàn mà không làm treo khung chat hay hỏng trải nghiệm `Light`/`Dark`, `VI`/`EN`. *(Safety & Fallback)*. *(Nguồn: US-028 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#menuContextProviderExcludesOutOfStockItemsAndTagsIdsForCatalogLookup`, `fallsBackGracefullyToPlainTextWhenModelOutputIsNotValidJson` · `npm test`: `aiAssistant.test.js`)*

## `US-009`: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban

**Stage:** `STG-03` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E (realtime) · **Dữ liệu:** TD-ACC-03, TD-ORD-01

### TC-000-033: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P0
- **Traceability:** `US-009` (AC #1) · `BR-09` `BR-10` · `SCR-12`
- **Điều kiện tiên quyết:** tôi đang mở `SCR-12` *(Dữ liệu: TD-ACC-03, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang mở `SCR-12`.
  2. Thực hiện: có đơn mới từ bàn hoặc quầy mang về.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** thẻ món xuất hiện ngay (< 1 giây) ở cột *Chờ chế biến* với đủ số bàn, số lượng, topping/ghi chú và phát âm thanh nhắc (nếu đang bật). *(Nguồn: US-009 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → đơn `#733` (`Bàn SV-02`, `Gỏi cuốn tôm thịt`) xuất hiện live trên `SCR-12` sau **`305ms`** (`< 1s`, không reload) — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png))*

### TC-000-034: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P0
- **Traceability:** `US-009` (AC #2) · `BR-09` `BR-10` · `SCR-12`
- **Điều kiện tiên quyết:** món đang ở cột *Chờ chế biến* *(Dữ liệu: TD-ACC-03, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: món đang ở cột *Chờ chế biến*.
  2. Thực hiện: tôi bấm bắt đầu nấu rồi hoàn tất.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** món tiến tuần tự *Đang nấu → Hoàn tất*, lưu lịch sử thay đổi trạng thái và thông báo ra sàn phục vụ. *(Nguồn: US-009 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; chuyển tuần tự `PENDING → COOKING (200) → FINISHED (200)` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `KitchenServiceTest#updateItemStatusDelegatesToOrderService`)*

### TC-000-035: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P0
- **Traceability:** `US-009` (AC #3) · `BR-09` `BR-10` · `SCR-12`
- **Điều kiện tiên quyết:** nhân sự có vai trò `PER-02 (Staff)` hoặc `PER-04 (Cashier)` cố truy cập `SCR-12` *(Dữ liệu: TD-ACC-03, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhân sự có vai trò `PER-02 (Staff)` hoặc `PER-04 (Cashier)` cố truy cập `SCR-12`.
  2. Thực hiện: mở màn hình.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** bị chặn quyền và chuyển về `SCR-06`. *(Nguồn: US-009 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `STAFF` và `CASHIER` mở `/admin/kitchen` đều bị chuyển về `/unauthorized` (`SCR-06`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `WebSocketConfigTest#staffCannotSubscribeToKitchenTopic`)*

### TC-000-036: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban — AC4
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P0
- **Traceability:** `US-009` (AC #4) · `BR-09` `BR-10` · `SCR-12`
- **Điều kiện tiên quyết:** một món đã ở cột *Hoàn tất* hoặc thuộc đơn đã *Đã thanh toán* *(Dữ liệu: TD-ACC-03, TD-ORD-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một món đã ở cột *Hoàn tất* hoặc thuộc đơn đã *Đã thanh toán*.
  2. Thực hiện: tôi xem thẻ món trên `SCR-12`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** cột *Hoàn tất* không có nút hoàn tác về *Đang nấu* (nhằm bảo toàn tồn kho đã tiêu thụ) và nút hủy món bị ẩn đối với đơn đã thanh toán trước (`BR-10`). *(Nguồn: US-009 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; cột `HOÀN THÀNH` có `0` nút hoàn tác, API hoàn tác `FINISHED → COOKING` bị từ chối `400` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderItemWorkflowServiceTest#updateItemStatusRejectsTransitionFromFinished` · `wave2Hardening.test.js`)*

## `US-010`: Chế độ Nấu gom theo mẻ, cảnh báo quá 20 phút & báo hết món

**Stage:** `STG-03` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E (realtime) · **Dữ liệu:** TD-ACC-03, TD-ORD-02

### TC-000-037: Chế độ Nấu gom theo mẻ, cảnh báo quá 20 phút & báo hết món — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-010` (AC #1) · `BR-10` `BR-12` · `SCR-12`
- **Điều kiện tiên quyết:** nhiều bàn cùng gọi một món giống nhau *(Dữ liệu: TD-ACC-03, TD-ORD-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhiều bàn cùng gọi một món giống nhau.
  2. Thực hiện: tôi chuyển `SCR-12` sang góc nhìn *Nấu gom theo mẻ*.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị tổng số lượng cần nấu kèm chi tiết ghi chú riêng từng bàn. *(Nguồn: US-010 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; bật nút **`Gom món nấu`** trên `SCR-12` hiển thị `Gỏi cuốn tôm thịt · Tổng: x1 · Chờ: x1 · Bàn SV-02` kèm ghi chú `QA2 realtime test` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `KitchenServiceTest#updateBatchItemStatusDelegatesSingleCoalescedBatchCall`)*

### TC-000-038: Chế độ Nấu gom theo mẻ, cảnh báo quá 20 phút & báo hết món — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-010` (AC #2) · `BR-10` `BR-12` · `SCR-12`
- **Điều kiện tiên quyết:** một món chờ vượt quá 20 phút chưa hoàn tất *(Dữ liệu: TD-ACC-03, TD-ORD-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một món chờ vượt quá 20 phút chưa hoàn tất.
  2. Thực hiện: đồng hồ chạy qua ngưỡng.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** thẻ món đổi sang màu cảnh báo `Danger` nổi bật (đạt chuẩn Light/Dark) kèm âm thanh nhắc khẩn. *(Nguồn: US-010 AC#2)*
- **Giá trị cụ thể:** `20 phút` *(theo `BR-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `npm test`: `kitchenItems.test.js#overdue threshold is twenty minutes` · đối chiếu trực quan thẻ trễ >20p màu cam đỏ trên `SCR-12` — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png))*

### TC-000-039: Chế độ Nấu gom theo mẻ, cảnh báo quá 20 phút & báo hết món — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-010` (AC #3) · `BR-10` `BR-12` · `SCR-12`
- **Điều kiện tiên quyết:** món không thể chế biến do hết nguyên liệu *(Dữ liệu: TD-ACC-03, TD-ORD-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: món không thể chế biến do hết nguyên liệu.
  2. Thực hiện: tôi bấm hủy món và nhập lý do trên `SCR-12`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** món chuyển trạng thái *Đã hủy* và thông báo ngay tới phục vụ và thực khách. *(Nguồn: US-010 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `CHEF` hủy món `#2064` (`Chả giò hải sản`) trên đơn `#733` (`DELETE /api/v1/kitchen/items/2064` → `200`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `KitchenServiceTest#cancelOrderItemDelegatesToOrderService`, `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory`)*

## `US-011`: Tự động giữ/trừ tồn kho theo công thức món (BOM) & cảnh báo kho thấp

**Stage:** `STG-03` · **Ưu tiên:** `P0` · **Mức đề xuất:** API / Integration · **Dữ liệu:** TD-INV-01.04, TD-MENU-01

### TC-000-040: Tự động giữ/trừ tồn kho theo công thức món (BOM) & cảnh báo kho thấp — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / Integration · **Ưu tiên:** P0
- **Traceability:** `US-011` (AC #1) · `BR-11` `BR-12` · `SCR-12` `SCR-18`
- **Điều kiện tiên quyết:** món đã được thiết lập công thức định lượng (BOM) *(Dữ liệu: TD-INV-01.04, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: món đã được thiết lập công thức định lượng (BOM).
  2. Thực hiện: đơn được tiếp nhận và hoàn tất trên `SCR-12`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** lượng nguyên liệu tương ứng được giữ/trừ chính xác và ghi lịch sử biến động trên `SCR-18`. *(Nguồn: US-011 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem`)*

### TC-000-041: Tự động giữ/trừ tồn kho theo công thức món (BOM) & cảnh báo kho thấp — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / Integration · **Ưu tiên:** P0
- **Traceability:** `US-011` (AC #2) · `BR-11` `BR-12` · `SCR-12` `SCR-18`
- **Điều kiện tiên quyết:** một món bị hủy trước khi hoàn tất *(Dữ liệu: TD-INV-01.04, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một món bị hủy trước khi hoàn tất.
  2. Thực hiện: xác nhận hủy.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** lượng nguyên liệu đã giữ cho món đó được hoàn trả lại kho. *(Nguồn: US-011 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory`, `OrderStatusServiceTest#cancelOrderRestoresOnlyReservableItems`, `deleteOrderRestoresOnlyReservableItems`)*

### TC-000-042: Tự động giữ/trừ tồn kho theo công thức món (BOM) & cảnh báo kho thấp — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / Integration · **Ưu tiên:** P0
- **Traceability:** `US-011` (AC #3) · `BR-11` `BR-12` · `SCR-12` `SCR-18`
- **Điều kiện tiên quyết:** tồn kho một nguyên liệu giảm xuống bằng hoặc thấp hơn ngưỡng tối thiểu *(Dữ liệu: TD-INV-01.04, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tồn kho một nguyên liệu giảm xuống bằng hoặc thấp hơn ngưỡng tối thiểu.
  2. Thực hiện: biến động được ghi nhận.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** `SCR-18` lập tức hiển thị nhãn cảnh báo `Warning`/`Danger`. *(Nguồn: US-011 AC#3)*
- **Giá trị cụ thể:** `lowStockThreshold = 5` *(theo `TD-INV-02` duyệt Gate 2 ngày `2026-12-06`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `RecipeMapperTest#toResponseIncludesStockStatusForKitchenViewer`, `toResponseMarksOutOfStockWhenAvailableIsZero`, `AiExecutiveInsightsServiceTest` (`lowStockThreshold = 5.000`))*

### TC-000-106: Tự động giữ/trừ tồn kho theo công thức món (BOM) — AC4 (Cạnh tranh giữ kho cuối cùng)
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / Integration · **Ưu tiên:** P0
- **Traceability:** `US-011` (AC #4) · `BR-11` · `SCR-05` `SCR-12` `SCR-18`
- **Điều kiện tiên quyết:** tồn kho nguyên liệu chỉ còn đủ cho đúng **1 phần** món theo định mức BOM và hai yêu cầu đặt món gửi đến đồng thời *(Dữ liệu: TD-INV-01.04, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tồn kho nguyên liệu chỉ còn đủ cho đúng **1 phần** món theo định mức BOM và gửi 2 yêu cầu đặt món đồng thời.
  2. Thực hiện: hệ thống xử lý giữ tồn kho.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** chỉ **1** đơn được phép giữ kho thành công, đơn còn lại bị từ chối với thông báo không đủ nguyên liệu/hết món và tồn kho không bị trừ âm (`BR-11`). *(Nguồn: US-011 AC#4; đã chốt `OQ-09` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `PostgresFlywayAndDomainIT#concurrentOrderReservationForLastPortionAllowsExactlyOneAndPreventsNegativeStock` — 2 luồng tranh chấp 1 phần cuối trên **PostgreSQL 16 thật**, đúng 1 thành công, 1 từ chối, tồn khả dụng `0.000`, `available=false`, `1` dòng `RESERVED` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-012`: Bếp nhập kho & điều chỉnh tồn kho thực tế tại `SCR-18`

**Stage:** `STG-03` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-03, TD-INV-01

### TC-000-043: Bếp nhập kho & điều chỉnh tồn kho thực tế tại `SCR-18` — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-012` (AC #1) · `BR-11` `BR-21` · `SCR-18`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-03 (Chef)` trên `SCR-18` *(Dữ liệu: TD-ACC-03, TD-INV-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-03 (Chef)` trên `SCR-18`.
  2. Thực hiện: tôi thực hiện nhập kho hoặc điều chỉnh tồn kèm lý do hợp lệ.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** số lượng tồn cập nhật tức thì và lưu đầy đủ dấu vết người thực hiện + thời gian. *(Nguồn: US-012 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `CHEF` mở `/admin/inventory` (`SCR-18`) thấy đủ danh sách nguyên liệu, ngưỡng thấp (`SẮP HẾT`), nút `Nhập` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `InventoryBatchStockInServiceTest#managerCanBatchStockInAndOptionallyUpdateUnitCostAtomically`)*

### TC-000-044: Bếp nhập kho & điều chỉnh tồn kho thực tế tại `SCR-18` — AC2
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-012` (AC #2) · `BR-11` `BR-21` · `SCR-18`
- **Điều kiện tiên quyết:** tôi là `PER-03 (Chef)` *(Dữ liệu: TD-ACC-03, TD-INV-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-03 (Chef)`.
  2. Thực hiện: xem giao diện kho và thực đơn.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tôi không có quyền xóa nguyên liệu (thuộc `PER-06`) và không được sửa công thức định lượng BOM (thuộc `PER-05`/`PER-06`). *(Nguồn: US-012 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `CHEF` gọi `DELETE /api/v1/inventory/items/999999` bị chặn `403` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `RbacHardeningSecurityTest#inventoryReadBlocksStaffAndCashierAndAllowsChefManagerAdminAndDeleteIsAdminOnly`, `InventoryBatchStockInServiceTest#rejectsChefAttemptingToUpdateUnitCostWithoutLockingOrWriting`)*

## `US-013`: Theo dõi sơ đồ bàn 4 trạng thái & đặt món hộ khách

**Stage:** `STG-04` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-ACC-02, TD-TBL-01.03

### TC-000-045: Theo dõi sơ đồ bàn 4 trạng thái & đặt món hộ khách — AC1
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-013` (AC #1) · `BR-13` `BR-15` · `SCR-11`
- **Điều kiện tiên quyết:** tôi đang mở `SCR-11` *(Dữ liệu: TD-ACC-02, TD-TBL-01.03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang mở `SCR-11`.
  2. Thực hiện: bàn có khách đặt món hoặc vừa thanh toán xong.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** màu trạng thái bàn (*Trống / Đang có khách / Chờ thanh toán / Tạm ngưng*) tự cập nhật tức thì. *(Nguồn: US-013 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; tạo đơn `#733` trên `SV-02` khiến `SCR-11` cập nhật live `ĐANG CÓ KHÁCH` không reload — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderTableSyncServiceTest#recalcTableStatus_whenStatusChanges_evictsCacheAndPublishesEvent`)*

### TC-000-046: Theo dõi sơ đồ bàn 4 trạng thái & đặt món hộ khách — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-013` (AC #2) · `BR-13` `BR-15` · `SCR-11`
- **Điều kiện tiên quyết:** bàn không ở trạng thái *Tạm ngưng* *(Dữ liệu: TD-ACC-02, TD-TBL-01.03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bàn không ở trạng thái *Tạm ngưng*.
  2. Thực hiện: tôi mở hộp thoại đặt món hộ và gửi đơn.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** đơn đi thẳng xuống bếp `SCR-12` giống như đơn khách tự đặt. *(Nguồn: US-013 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; đặt đơn `#733` hộ bàn `SV-02` đẩy thẳng xuống bếp `SCR-12` (`305ms`) — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png))*

### TC-000-047: Theo dõi sơ đồ bàn 4 trạng thái & đặt món hộ khách — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P0
- **Traceability:** `US-013` (AC #3) · `BR-13` `BR-15` · `SCR-11`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-02 (Staff)` *(Dữ liệu: TD-ACC-02, TD-TBL-01.03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-02 (Staff)`.
  2. Thực hiện: xem chi tiết bàn trên `SCR-11`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nút chốt thanh toán không hiển thị và tôi không thể thực hiện thu tiền. *(Nguồn: US-013 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `npm test`: `frontendHardening.test.js#staff role hides payment and prepared actions on management interfaces` · `mvn verify`: `RbacHardeningSecurityTest` · Playwright `SCR-11` xác nhận `payButtonVisibleForStaff: false` — [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log), [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json); ghi chú script: nút `Chi tiết` nằm dưới viewport fold nên `hasDialog: false`)*

### TC-000-105: Sơ đồ bàn phân khu/tầng, tìm kiếm không dấu, ghim ưu tiên & Sơ đồ gọn có phân trang — AC4
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-013` (AC #4) · `BR-13` `BR-15` · `SCR-11` *(bổ sung từ `Spec 015`)*
- **Điều kiện tiên quyết:** nhà hàng có nhiều bàn phân theo nhiều khu vực/tầng trên `SCR-11` *(Dữ liệu: TD-ACC-02, TD-TBL-01.03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: mở `SCR-11` với danh sách bàn nhiều khu vực/tầng.
  2. Thực hiện: lọc theo khu vực/tầng, tìm kiếm theo số bàn hoặc khu vực (không dấu), bật ưu tiên bàn đang gọi phục vụ/chờ thanh toán, hoặc chuyển giữa góc nhìn **Chi tiết** và **Sơ đồ gọn** có phân trang (`24/48`).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** danh sách bàn lọc, sắp xếp và phân trang tức thì mà vẫn giữ nguyên mọi thao tác theo đúng phân quyền. *(Nguồn: US-013 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → lọc khu vực, tìm kiếm không dấu `tang 2`, ưu tiên bàn cần xử lý, chế độ **Sơ đồ gọn** — [tc-000-105-table-zones-compact.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-105-table-zones-compact.png) · `DiningTableServiceTest#createAndUpdateNormalizeAreaAndReturnItInResponse`, `tableBoardFilters.test.js`)*

## `US-014`: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần

**Stage:** `STG-04` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-02, TD-TBL-04, TD-TBL-05

### TC-000-048: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần — AC1
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-014` (AC #1) · `BR-13` `BR-14` · `SCR-11`
- **Điều kiện tiên quyết:** bàn T02 và T03 đều không ở trạng thái *Tạm ngưng* (kể cả khi một bàn phụ đang mở phiên trống chưa có đơn) *(Dữ liệu: TD-ACC-02, TD-TBL-04, TD-TBL-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bàn T02 và T03 đều không ở trạng thái *Tạm ngưng* (kể cả khi một bàn phụ đang mở phiên trống chưa có đơn).
  2. Thực hiện: tôi chọn gộp hai bàn trên `SCR-11`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** cả hai bàn dùng chung một phiên phục vụ, tự hấp thụ phiên trống phụ, bảo toàn toàn bộ món đã gọi trước đó và hiển thị nhãn nhóm gộp rõ ràng trên sơ đồ. *(Nguồn: US-014 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; gộp `SV-02 + T2-02` (`sessionId=567`, `200`), thẻ bàn hiển thị `Bàn SV-02 + T2-02` (`6 khách / 10 chỗ`, `45.000 VND`) — [tc-000-048-table-merge.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-048-table-merge.png) · `TableMergeServiceTest#tablesAreLockedBeforeSessionsAndMemberships`)*

### TC-000-049: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-014` (AC #2) · `BR-13` `BR-14` · `SCR-11`
- **Điều kiện tiên quyết:** một bàn đang ở trạng thái *Tạm ngưng* *(Dữ liệu: TD-ACC-02, TD-TBL-04, TD-TBL-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một bàn đang ở trạng thái *Tạm ngưng*.
  2. Thực hiện: tôi mở hộp thoại gộp bàn.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** bàn đó không cho phép chọn gộp. *(Nguồn: US-014 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `TableMergeServiceTest#tablesAreLockedBeforeSessionsAndMemberships`, `OrderTableSyncServiceTest#recalcTableStatus_withTableSession_syncsAllMemberTables` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-050: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần — AC3
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-014` (AC #3) · `BR-13` `BR-14` · `SCR-11`
- **Điều kiện tiên quyết:** nhóm bàn đã gộp chưa thanh toán *(Dữ liệu: TD-ACC-02, TD-TBL-04, TD-TBL-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhóm bàn đã gộp chưa thanh toán.
  2. Thực hiện: tôi thực hiện hủy gộp.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** các bàn phụ được tách về *Trống* và phiên bàn chính vẫn được bảo toàn nếu khách đang sử dụng QR tại bàn chính (`BR-14`). *(Nguồn: US-014 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `TableMergeServiceTest#concurrentDoubleMergeCreatesOneSessionAndRejectsTheStaleRequest`, `TableSessionControllerTest#merge_withAuthenticatedPrincipal_resolvesUserIdAndPassesToService` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-051: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần — AC4
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-014` (AC #4) · `BR-13` `BR-14` · `SCR-11`
- **Điều kiện tiên quyết:** một bàn đang ở trạng thái *Đang có khách* nhưng chưa có đơn hàng mở nào *(Dữ liệu: TD-ACC-02, TD-TBL-04, TD-TBL-05)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một bàn đang ở trạng thái *Đang có khách* nhưng chưa có đơn hàng mở nào.
  2. Thực hiện: tôi (`PER-02`/`PER-05`/`PER-06`) bấm **Trả bàn trống** trên `SCR-11` và xác nhận.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** phiên bàn trống được đóng và bàn chuyển ngay về trạng thái *Trống* (`BR-13`). *(Nguồn: US-014 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; hủy gộp khi còn đơn mở `#733` bị từ chối an toàn `400` đúng `BR-14` (`batch2-results.json`) · `mvn verify`: `TableSessionControllerTest#cancelMerge_delegatesToTableMergeService`, `RbacHardeningSecurityTest#staffAndManagerCanCloseEmptyTableSessionWhileChefCannot` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-015`: Tạo và theo dõi đơn mua mang về (Takeaway)

**Stage:** `STG-04` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-ACC-02, TD-MENU-01

### TC-000-052: Tạo và theo dõi đơn mua mang về (Takeaway) — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-015` (AC #1) · `BR-15` · `SCR-13` `SCR-12`
- **Điều kiện tiên quyết:** tôi đang ở `SCR-13` *(Dữ liệu: TD-ACC-02, TD-MENU-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang ở `SCR-13`.
  2. Thực hiện: tôi tạo đơn mang về với thông tin khách và danh sách món.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** đơn hiển thị trong hàng đợi mang về gắn nhãn `Info (Blue)`, đẩy sang `SCR-12` và không làm thay đổi trạng thái bất kỳ bàn ăn nào trên `SCR-11`. *(Nguồn: US-015 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; tạo đơn mang về `#734` hiện trên `SCR-13`, không làm đổi trạng thái bàn `T2-02` (`tableUnchanged: true`), hỗ trợ `STAFF` mở `Chi tiết` (`Spec 016`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderQueryServiceTest#getActiveTakeawayOrderByIdReturnsMappedResponseForActiveTakeawayStatuses`)*

## `US-026`: Theo dõi hàng đợi yêu cầu bàn realtime & nhận xử lý tránh trùng người

**Stage:** `STG-04` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E (realtime) · **Dữ liệu:** TD-ACC-02, TD-ACC-04, TD-REQ-01

### TC-000-053: Theo dõi hàng đợi yêu cầu bàn realtime & nhận xử lý tránh trùng người — AC1
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-026` (AC #1) · `BR-04` `BR-24` `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-06`
- **Điều kiện tiên quyết:** tôi đang mở `SCR-27` hoặc `SCR-11` bằng tài khoản `PER-02 (Staff)` *(hoặc `PER-04`/`PER-05`/`PER-06`)* *(Dữ liệu: TD-ACC-02, TD-ACC-04, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đang mở `SCR-27` hoặc `SCR-11` bằng tài khoản `PER-02 (Staff)` *(hoặc `PER-04`/`PER-05`/`PER-06`)*.
  2. Thực hiện: thực khách tại bàn gửi yêu cầu hỗ trợ mới.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** trong vòng < 1 giây badge yêu cầu trên thẻ bàn `SCR-11` tăng lên, hàng đợi `SCR-27` phát âm thanh thông báo (nếu bật) và hiển thị thẻ yêu cầu sắp xếp bàn chờ lâu nhất lên đầu kèm đồng hồ đếm thời gian chờ (tự đổi sang màu `Danger` nếu chờ quá 5 phút); khi bấm **"Nhận xử lý"**, yêu cầu chuyển sang trạng thái *Đang xử lý* (`Info`) gắn tên của tôi. *(Happy Path & SLA Alert)*. *(Nguồn: US-026 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; yêu cầu `#100` (`SV-02`, `QA2 live request`) xuất hiện live trên `SCR-27` kèm đồng hồ chờ & ưu tiên chờ lâu nhất — [tc-000-053-service-req-scr27.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-053-service-req-scr27.png))*

### TC-000-054: Theo dõi hàng đợi yêu cầu bàn realtime & nhận xử lý tránh trùng người — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-026` (AC #2) · `BR-04` `BR-24` `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-06`
- **Điều kiện tiên quyết:** hai nhân viên phục vụ cùng nhìn thấy một yêu cầu đang *Chờ tiếp nhận* trên `SCR-27` và bấm **"Nhận xử lý"** gần như đồng thời *(Dữ liệu: TD-ACC-02, TD-ACC-04, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: hai nhân viên phục vụ cùng nhìn thấy một yêu cầu đang *Chờ tiếp nhận* trên `SCR-27` và bấm **"Nhận xử lý"** gần như đồng thời.
  2. Thực hiện: hệ thống xử lý lượt bấm.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** chỉ đúng 1 nhân viên nhận xử lý thành công, người còn lại nhận thông báo xung đột nêu rõ tên đồng nghiệp đã nhận *(ví dụ: "Yêu cầu này đã được nhân viên [Tên] tiếp nhận")* và thẻ tự cập nhật sang trạng thái *Đang xử lý* không bị nhận đúp. *(Concurrency & Single-Claim Rule)*. *(Nguồn: US-026 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `STAFF` claim `#100` (`200`), `CASHIER` claim trùng bị từ chối `409` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#claimRequestEnforcesSingleClaimAndReturnsClaimedByNameOnConflict`)*

### TC-000-055: Theo dõi hàng đợi yêu cầu bàn realtime & nhận xử lý tránh trùng người — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (realtime) · **Ưu tiên:** P1
- **Traceability:** `US-026` (AC #3) · `BR-04` `BR-24` `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-06`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-03 (Chef)` và cố truy cập `SCR-27` *(Dữ liệu: TD-ACC-02, TD-ACC-04, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-03 (Chef)` và cố truy cập `SCR-27`.
  2. Thực hiện: hệ thống kiểm tra phân quyền.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** chuyển hướng sang `SCR-06` (Không có quyền truy cập); đồng thời với vai trò hợp lệ, `SCR-27` hỗ trợ lọc theo trạng thái (*Đang mở / Chờ tiếp nhận / Đang xử lý / Đã hoàn tất*), công tắc *"Chỉ xem việc của tôi"*, hiển thị `Empty State` thân thiện khi chưa có yêu cầu, `Loading` skeleton khi tải, cảnh báo mất kết nối khi offline và hỗ trợ đầy đủ Light/Dark + `VI`/`EN`. *(RBAC & 5 UI States)*. *(Nguồn: US-026 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `CHEF` mở `/admin/service-requests` bị chuyển về `/unauthorized` (`SCR-06`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CoreApiSecurityIntegrationTest#serviceRequestQueueAllowsStaffHierarchyAndBlocksChefAndAnonymous`, `WebSocketConfigTest#serviceRequestsTopicEnforcesStaffHierarchyAndBlocksChefAndAnonymous`)*

## `US-027`: Xác nhận hoàn tất yêu cầu bàn & tự khép yêu cầu khi đóng phiên bàn

**Stage:** `STG-04` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-02, TD-REQ-01

### TC-000-056: Xác nhận hoàn tất yêu cầu bàn & tự khép yêu cầu khi đóng phiên bàn — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-027` (AC #1) · `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-05`
- **Điều kiện tiên quyết:** tôi là nhân viên đang phụ trách một yêu cầu ở trạng thái *Đang xử lý* trên `SCR-27` *(Dữ liệu: TD-ACC-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là nhân viên đang phụ trách một yêu cầu ở trạng thái *Đang xử lý* trên `SCR-27`.
  2. Thực hiện: tôi bấm **"Hoàn tất"**.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** yêu cầu chuyển sang *Đã hoàn tất* (`Success`), đồng bộ tức thì giảm số badge yêu cầu đang mở trên `SCR-11` và cập nhật trạng thái *"Đã hoàn tất"* trên màn hình khách `SCR-05`. *(Happy Path)*. *(Nguồn: US-027 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `STAFF` hoàn tất yêu cầu `#100` (`resolve` → `200`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#resolveAndCancelEnforceAssigneeOrManagerPermission`)*

### TC-000-057: Xác nhận hoàn tất yêu cầu bàn & tự khép yêu cầu khi đóng phiên bàn — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-027` (AC #2) · `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-05`
- **Điều kiện tiên quyết:** yêu cầu bàn đang thuộc quyền xử lý của nhân viên A *(Dữ liệu: TD-ACC-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: yêu cầu bàn đang thuộc quyền xử lý của nhân viên A.
  2. Thực hiện: nhân viên B (`PER-02` khác) cố bấm hoàn tất thay.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống từ chối thao tác hoàn tất trên `SCR-27`; chỉ nhân viên A hoặc `PER-05 (Manager)` / `PER-06 (Admin)` mới được quyền hoàn tất hoặc hủy can thiệp để điều phối ca. *(Permission Rule)*. *(Nguồn: US-027 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `TableServiceRequestServiceTest#resolveAndCancelEnforceAssigneeOrManagerPermission` · `npm test`: `batchC1Fixes.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-058: Xác nhận hoàn tất yêu cầu bàn & tự khép yêu cầu khi đóng phiên bàn — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-027` (AC #3) · `BR-27` `BR-28` · `SCR-27` `SCR-11` `SCR-05`
- **Điều kiện tiên quyết:** một bàn vẫn còn yêu cầu hỗ trợ đang mở (*Chờ tiếp nhận* hoặc *Đang xử lý*) nhưng khách đã thanh toán xong và phiên bàn được đóng lại *(Dữ liệu: TD-ACC-02, TD-REQ-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một bàn vẫn còn yêu cầu hỗ trợ đang mở (*Chờ tiếp nhận* hoặc *Đang xử lý*) nhưng khách đã thanh toán xong và phiên bàn được đóng lại.
  2. Thực hiện: phiên phục vụ đóng.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** toàn bộ yêu cầu đang mở của phiên đó tự động chuyển sang trạng thái kết thúc và biến mất khỏi danh sách *Đang mở* trên `SCR-27` và badge `SCR-11`. *(Session Lifecycle Edge Case)*. *(Nguồn: US-027 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `OrderStatusServiceTest#cancelOrderClosesTableSessionAsCancelled` · `TableServiceRequestServiceTest` · `serviceRequests.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-016`: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động

**Stage:** `STG-05` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-04, TD-VCH-01.04

### TC-000-059: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động — AC1 (Tính nối tiếp `Spec 014`)
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-016` (AC #1) · `BR-16` `BR-17` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** phần giá trị còn lại sau khuyến mãi tự động (`Tạm tính − Khuyến mãi tự động`, hoặc `Tạm tính` nếu không có khuyến mãi) đủ điều kiện tối thiểu và mã voucher còn hạn, còn lượt dùng *(Dữ liệu: TD-ACC-04, TD-VCH-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: phần giá trị còn lại sau khuyến mãi tự động đủ điều kiện tối thiểu và mã voucher còn hạn, còn lượt dùng.
  2. Thực hiện: tôi nhập mã và áp dụng (trên cả tab Tiền mặt lẫn VietQR).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống tính mức giảm voucher trên số tiền sau khuyến mãi đó và hiển thị rõ mức giảm giá, **phí dịch vụ**, **thuế VAT** (nếu quán cấu hình) cùng tổng phải thu (`≥ 0`) bằng chữ số thẳng hàng (`tabular/mono`) (`BR-16`, `BR-17`). *(Nguồn: US-016 AC#1 — đồng bộ `Spec 014`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau cập nhật `Spec 014`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; Playwright E2E live `node scripts/qa_e2e_tc059_seq_promo_voucher.js`: `Tạm tính 278.000` → `-27.800 (10%)` → `Voucher CUCKIT 98%: -245.196` → `5.004 VND` trên cả tab Tiền mặt & VietQR · [tc-000-059-result.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json), [tc-000-059-vietqr-tab.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-vietqr-tab.png), [tc-000-059-result.json](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json) · CI: `OrderPricingServiceTest#previewStaffOrderAppliesPercentageVoucherOnPostPromotionBase`, `OrderSettlementServiceTest#prepareForPaymentAppliesPercentageVoucherOnPostPromotionBase`, `orderMoney.test.js`, `selfCheckout.test.js`)*

### TC-000-060: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-016` (AC #2) · `BR-16` `BR-17` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** mã voucher sai, hết hạn, chưa đến thời gian áp dụng hoặc đã hết lượt dùng (bao gồm trường hợp hai thu ngân/khách hàng sử dụng đồng thời **lượt voucher cuối cùng**) *(Dữ liệu: TD-ACC-04, TD-VCH-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: mã voucher sai, hết hạn, chưa đến thời gian áp dụng hoặc hai thao tác sử dụng đồng thời lượt voucher cuối cùng.
  2. Thực hiện: tôi bấm áp dụng hoặc khởi tạo thanh toán.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tối đa chỉ 1 giao dịch giữ/dùng thành công lượt cuối; yêu cầu còn lại bị từ chối kèm thông báo lý do cụ thể và giữ nguyên tổng tiền cũ (`BR-17`). *(Nguồn: US-016 AC#2; đã chốt `OQ-08` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau cập nhật `OQ-08`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `DiscountCalculatorTest#incrementUsageThrowsWhenAtomicIncrementFails` · `npm test`: `selfCheckout.test.js#getVoucherValidationError`, `promotion.test.js#errorMessages` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log), [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log))*

### TC-000-061: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-016` (AC #3) · `BR-16` `BR-17` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** tổng phải thu sau giảm giá bằng **0đ** (nhưng đơn có ít nhất 1 món tính tiền) *(Dữ liệu: TD-ACC-04, TD-VCH-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tổng phải thu sau giảm giá bằng **0đ** (nhưng đơn có ít nhất 1 món tính tiền).
  2. Thực hiện: tôi xác nhận thanh toán.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống chốt thanh toán trực tiếp mà không yêu cầu sinh mã QR chuyển khoản ngoài (`BR-16`). *(Nguồn: US-016 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `PaymentHardeningRegressionTest#zeroAmountOnlinePaymentSettlesDirectlyWithoutCallingPayosGateway` · `npm test`: `orderMoney.test.js`)*

### TC-000-062: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động — AC4
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-016` (AC #4) · `BR-16` `BR-17` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** đơn hàng được đặt trong khung Giờ vàng (áp dụng khuyến mãi tự động) nhưng khách thanh toán sau khi khung giờ khuyến mãi đã kết thúc *(Dữ liệu: TD-ACC-04, TD-VCH-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: đơn hàng được đặt trong khung Giờ vàng (áp dụng khuyến mãi tự động) nhưng khách thanh toán sau khi khung giờ khuyến mãi đã kết thúc.
  2. Thực hiện: tôi mở thanh toán hoặc chốt hóa đơn.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tỷ lệ khuyến mãi Giờ vàng đã chốt (snapshot) trên đơn vẫn được giữ nguyên không bị mất ưu đãi (`BR-17`). *(Nguồn: US-016 AC#4)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `Wave2HardeningRegressionTest#issue024_happyHourSnapshotSurvivesAfterPromotionWindowEnds`)*

## `US-017`: Thanh toán tiền mặt có kiểm tra tiền khách đưa & tính tiền thối

**Stage:** `STG-05` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-04, TD-PAY-01

### TC-000-063: Thanh toán tiền mặt có kiểm tra tiền khách đưa & tính tiền thối — AC1
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-017` (AC #1) · `BR-16` `BR-19` · `SCR-11` `SCR-13`
- **Điều kiện tiên quyết:** tổng hóa đơn là `250.000đ` và tôi nhập tiền khách đưa `300.000đ` *(Dữ liệu: TD-ACC-04, TD-PAY-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tổng hóa đơn là `250.000đ` và tôi nhập tiền khách đưa `300.000đ`.
  2. Thực hiện: xác nhận thanh toán.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị tiền thối `50.000đ`, chốt đơn *Đã thanh toán*, giải phóng toàn bộ bàn trong phiên (gồm bàn gộp) về *Trống* và mở tùy chọn in hóa đơn. *(Nguồn: US-017 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `PaymentServiceTest#createPaymentSettlesCashImmediatelyWithUnifiedResponse` · `npm test`: `frontendHardening.test.js`, `invoiceGenerator.test.js`)*

### TC-000-064: Thanh toán tiền mặt có kiểm tra tiền khách đưa & tính tiền thối — AC2
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-017` (AC #2) · `BR-16` `BR-19` · `SCR-11` `SCR-13`
- **Điều kiện tiên quyết:** tôi nhập số tiền khách đưa nhỏ hơn `250.000đ` *(Dữ liệu: TD-ACC-04, TD-PAY-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi nhập số tiền khách đưa nhỏ hơn `250.000đ`.
  2. Thực hiện: bấm xác nhận (trên giao diện hoặc gửi trực tiếp lên hệ thống).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống chặn chốt đơn, báo lỗi rõ ràng và luôn tự tính tiền thối xác thực phía hệ thống (`BR-16`). *(Nguồn: US-017 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `Wave2HardeningRegressionTest#issue024_settleCashRejectsShortTenderAndComputesChangeOnServer`)*

### TC-000-065: Thanh toán tiền mặt có kiểm tra tiền khách đưa & tính tiền thối — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-017` (AC #3) · `BR-16` `BR-19` · `SCR-11` `SCR-13`
- **Điều kiện tiên quyết:** đơn vẫn còn món chưa hoàn tất tại bếp (đơn mang về trên `SCR-13` hoặc bàn tại chỗ trên `SCR-11` khi quán bật cho phép thanh toán sớm) *(Dữ liệu: TD-ACC-04, TD-PAY-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: đơn vẫn còn món chưa hoàn tất tại bếp (đơn mang về trên `SCR-13` hoặc bàn tại chỗ trên `SCR-11` khi quán bật cho phép thanh toán sớm).
  2. Thực hiện: tôi xác nhận thanh toán trước.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** đơn chuyển trạng thái thanh toán sang *Đã thanh toán*, khóa gọi thêm/sửa/hủy món và hiển thị nhãn **Đã thanh toán • Đang ra món**, nhưng vẫn giữ tiến độ chế biến của bếp đến khi món cuối cùng hoàn tất mới tự động hoàn tất đơn và giải phóng bàn (`BR-16`). *(Nguồn: US-017 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `OrderSettlementServiceTest#prepareForPaymentThrowsWhenUnfinishedItemsAndSettingDisabled`, `prepareForPaymentSucceedsWhenUnfinishedItemsSettingEnabledAndConfirmed`, `earlySettlementFromAwaitingPaymentTransitionsToServingViaStateFactory`, `AuditHardeningFinancialTest#earlySettlementWithUnfinishedItemsMarksOrderPaidWhileKeepingKitchenActive`)*

## `US-018`: Thanh toán chuyển khoản VietQR tự động đối soát (Quầy & Tự thanh toán tại bàn)

**Stage:** `STG-05` · **Ưu tiên:** `P0` · **Mức đề xuất:** API / E2E (mock webhook) · **Dữ liệu:** TD-ACC-04, TD-PAY-02

### TC-000-066: Thanh toán chuyển khoản VietQR tự động đối soát (Quầy & Tự thanh toán tại bàn) — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** API / E2E (mock webhook) · **Ưu tiên:** P0
- **Traceability:** `US-018` (AC #1) · `BR-18` `BR-19` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** tôi chọn phương thức chuyển khoản VietQR tại quầy (có thể áp voucher ngay trên tab VietQR) hoặc khách chọn tự thanh toán trên `SCR-05` khi Chủ quán đã bật tính năng tại `SCR-26` *(Dữ liệu: TD-ACC-04, TD-PAY-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi chọn phương thức chuyển khoản VietQR tại quầy (có thể áp voucher ngay trên tab VietQR) hoặc khách chọn tự thanh toán trên `SCR-05` khi Chủ quán đã bật tính năng tại `SCR-26`.
  2. Thực hiện: khởi tạo giao dịch.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** màn hình hiển thị mã VietQR đúng số tiền cuối cùng (gồm thuế/phí dịch vụ nếu có) kèm đếm ngược thời hạn và giữ chỗ lượt dùng voucher; nếu khách tạm đóng ngăn kéo đơn trên `SCR-05`, tiến trình theo dõi trạng thái thanh toán vẫn tiếp tục chạy không bị gián đoạn. *(Nguồn: US-018 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `PaymentServiceTest#createPaymentLinkUsesOrderFinalAmountInsteadOfClientAmount`, `createPaymentLinkReusesMatchingIdempotentTransaction`, `CustomerSelfCheckoutServiceTest#createSelfCheckoutDelegatesPayosPaymentWhenEnabled` · `npm test`: `frontendHardening.test.js`, `selfCheckout.test.js`)*

### TC-000-067: Thanh toán chuyển khoản VietQR tự động đối soát (Quầy & Tự thanh toán tại bàn) — AC2
- **Loại:** UI-State *(đề xuất)*
- **Mức:** API / E2E (mock webhook) · **Ưu tiên:** P0
- **Traceability:** `US-018` (AC #2) · `BR-18` `BR-19` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** giao dịch chuyển khoản được cổng thanh toán xác nhận hợp lệ đúng số tiền *(Dữ liệu: TD-ACC-04, TD-PAY-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: giao dịch chuyển khoản được cổng thanh toán xác nhận hợp lệ đúng số tiền.
  2. Thực hiện: hệ thống tiếp nhận tín hiệu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** đơn tự động chốt *Đã thanh toán*, giải phóng toàn bộ bàn về *Trống* (hoặc chờ bếp xong món cuối nếu thanh toán sớm) và đóng hộp thoại QR tức thì; nếu số tiền chuyển về không khớp giao dịch thì hệ thống từ chối chốt đơn (`BR-18`). *(Nguồn: US-018 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `PayosWebhookControllerTest#fallsBackToOrderPaymentServiceForNonSubscriptionOrderCodes`, `PaymentServiceTest#confirmPaymentFromWebhookLocksOrderBeforeTransaction`, `PaymentHardeningRegressionTest#partialWebhookAmountRejectsSettlementWithoutMarkingPaid`)*

### TC-000-068: Thanh toán chuyển khoản VietQR tự động đối soát (Quầy & Tự thanh toán tại bàn) — AC3
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / E2E (mock webhook) · **Ưu tiên:** P0
- **Traceability:** `US-018` (AC #3) · `BR-18` `BR-19` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** cổng thanh toán gửi xác nhận trễ sau khi đơn đã hủy hoặc đã thu tiền mặt, hoặc khách kiểm tra trạng thái giao dịch tự thanh toán *(Dữ liệu: TD-ACC-04, TD-PAY-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: cổng thanh toán gửi xác nhận trễ sau khi đơn đã hủy/đã thu tiền mặt, hoặc khách kiểm tra trạng thái giao dịch tự thanh toán.
  2. Thực hiện: hệ thống xử lý.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** không cộng trùng doanh thu và lưu dấu vết yêu cầu hoàn tiền thủ công cho giao dịch trễ; đồng thời hệ thống bắt buộc xác thực đúng mã phiên bàn và quyền thành viên bàn (chặn xem chéo bàn khác, `BR-19`). *(Nguồn: US-018 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau tách `TC-000-107`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PaymentHardeningRegressionTest#lateWebhookOnCancelledOrderMarksTransactionPaidWithManualRefundAuditWithoutThrowing`, `CustomerSelfCheckoutServiceTest#syncSelfCheckoutStatusAuthenticatesSessionBeforeLoadingTransactionToPreventOracle`, `syncSelfCheckoutStatusRejectsCrossSessionTransactionId` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-107: Webhook thanh toán gửi lặp & webhook sai chữ ký xác thực — AC4
- **Loại:** Edge *(đề xuất)*
- **Mức:** API (mock webhook) · **Ưu tiên:** P0
- **Traceability:** `US-018` (AC #4) · `BR-18` · `SCR-11` `SCR-13` `SCR-05`
- **Điều kiện tiên quyết:** cổng thanh toán gửi lặp lại nhiều lần thông báo xác nhận cho cùng một giao dịch, hoặc gửi thông báo có chữ ký xác thực không hợp lệ *(Dữ liệu: TD-ACC-04, TD-PAY-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: cổng thanh toán gửi lặp thông báo xác nhận hợp lệ nhiều lần hoặc gửi thông báo sai chữ ký.
  2. Thực hiện: hệ thống tiếp nhận phản hồi webhook.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** thông báo hợp lệ bị gửi lặp chỉ được xử lý duy nhất **1** lần (idempotent, không cộng trùng doanh thu), còn thông báo sai chữ ký bị từ chối ngay và không thay đổi trạng thái đơn/giao dịch (`BR-18`). *(Nguồn: US-018 AC#4; đã chốt `OQ-06` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(Mock webhook `OQ-17` — Run #5 CI, `2026-12-26`; `mvn verify`: `PayosGatewayTest#verifyWebhookAlwaysVerifiesSignatureEvenForZeroOrderCode`, `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PayosWebhookControllerTest#returnsOkNoOpWhenGatewayIgnoresNonSuccessOrTestWebhook` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-019`: Tra cứu lịch sử hóa đơn & đối soát cuối ca

**Stage:** `STG-05` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-ACC-04, TD-ACC-05, TD-ORD-03

### TC-000-069: Tra cứu lịch sử hóa đơn & đối soát cuối ca — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-019` (AC #1) · `BR-19` · `SCR-14`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-04 (Cashier)` *(Dữ liệu: TD-ACC-04, TD-ACC-05, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-04 (Cashier)`.
  2. Thực hiện: tôi mở `SCR-14`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống tải thành công danh sách hóa đơn phân trang kèm bộ lọc ngày, trạng thái và phương thức thanh toán. *(Nguồn: US-019 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `CASHIER` mở `/admin/history` (`SCR-14`) hiển thị danh sách `#734`, `#733`, `#732` kèm bộ lọc ngày/loại đơn/trạng thái — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `RbacHardeningSecurityTest#orderHistoryAndOrderByIdRestrictToManagerAndCashierWhileActiveRoutesRemainAccessibleToStaffAndChef`)*

### TC-000-070: Tra cứu lịch sử hóa đơn & đối soát cuối ca — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-019` (AC #2) · `BR-19` · `SCR-14`
- **Điều kiện tiên quyết:** tôi chọn một hóa đơn bất kỳ trên `SCR-14` *(Dữ liệu: TD-ACC-04, TD-ACC-05, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi chọn một hóa đơn bất kỳ trên `SCR-14`.
  2. Thực hiện: mở chi tiết.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hiển thị đầy đủ danh sách món, ưu đãi/voucher, phương thức thanh toán, tiền khách đưa/tiền thối và nút in lại hóa đơn. *(Nguồn: US-019 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `npm test`: `invoiceGenerator.test.js`, `orderHistoryDates.test.js`, `wave2Hardening.test.js` (`OrderDetailsModal` thuế/phí/món hủy) + `SCR-14` đã verify trực quan nút xem chi tiết — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json); ghi chú script: selector click dòng thay vì nút mắt)*

## `US-020`: Quản trị Thực đơn, Danh mục, Combo, Công thức định lượng (BOM) & Mô tả AI

**Stage:** `STG-06` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-05, TD-MENU-01.05, TD-INV-01

### TC-000-071: Quản trị Thực đơn, Danh mục, Combo, Công thức định lượng (BOM) & Mô tả AI — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-020` (AC #1) · `BR-20` `BR-21` `BR-23` · `SCR-15` `SCR-16` `SCR-17`
- **Điều kiện tiên quyết:** tôi thêm/sửa món hoặc tắt bán một món trên `SCR-15` *(Dữ liệu: TD-ACC-05, TD-MENU-01.05, TD-INV-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi thêm/sửa món hoặc tắt bán một món trên `SCR-15`.
  2. Thực hiện: lưu thành công.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** màn hình thực khách `SCR-05` tự động cập nhật ngay; nếu thay đổi giá món thì không làm đổi giá của các món đã đặt trước đó. *(Nguồn: US-020 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` truy cập `/admin/menu` (`SCR-15`), `/admin/categories` (`SCR-16`), `/admin/combo` (`SCR-17`) `ok: true` · `mvn verify`: `MenuItemServiceTest` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json), [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-072: Quản trị Thực đơn, Danh mục, Combo, Công thức định lượng (BOM) & Mô tả AI — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-020` (AC #2) · `BR-20` `BR-21` `BR-23` · `SCR-15` `SCR-16` `SCR-17`
- **Điều kiện tiên quyết:** tôi bấm nút "Gợi ý mô tả bằng AI" trên `SCR-15` hoặc `SCR-17` *(Dữ liệu: TD-ACC-05, TD-MENU-01.05, TD-INV-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi bấm nút "Gợi ý mô tả bằng AI" trên `SCR-15` hoặc `SCR-17`.
  2. Thực hiện: AI trả kết quả.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** nội dung điền vào ô mô tả để tôi chỉnh sửa trước khi lưu; nếu AI gián đoạn thì tôi vẫn tự nhập mô tả và lưu bình thường. *(Nguồn: US-020 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `GeminiChatGatewayTest#disabledAiReturnsFriendlyNotice`, `SubscriptionFeatureInterceptorTest#enforcesProOperationsSuiteOnAiMenuDescriptionAndAiStaffQueryControllers` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-073: Quản trị Thực đơn, Danh mục, Combo, Công thức định lượng (BOM) & Mô tả AI — AC3
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-020` (AC #3) · `BR-20` `BR-21` `BR-23` · `SCR-15` `SCR-16` `SCR-17`
- **Điều kiện tiên quyết:** tôi tạo hoặc sửa giá bán một món lẻ trên `SCR-15` hoặc gói Combo trên `SCR-17` với mức giá nhỏ hơn `1.000đ` *(Dữ liệu: TD-ACC-05, TD-MENU-01.05, TD-INV-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi tạo hoặc sửa giá bán một món lẻ trên `SCR-15` hoặc gói Combo trên `SCR-17` với mức giá nhỏ hơn `1.000đ`.
  2. Thực hiện: tôi bấm Lưu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống từ chối lưu và hiển thị thông báo lỗi yêu cầu giá bán đạt tối thiểu `1.000đ` (`BR-05`). *(Nguồn: US-020 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `POST /api/v1/menu-items` giá `500` bị từ chối `400` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `wave2Hardening.test.js` (`combo min price`))*

## `US-021`: Quản lý Voucher, Chương trình Khuyến mãi & Tài khoản Nhân sự

**Stage:** `STG-06` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-05, TD-VCH-01

### TC-000-074: Quản lý Voucher, Chương trình Khuyến mãi & Tài khoản Nhân sự — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-021` (AC #1) · `BR-04` `BR-17` `BR-20` · `SCR-19` `SCR-20` `SCR-21`
- **Điều kiện tiên quyết:** tôi tạo khuyến mãi theo khung giờ/ngày trong tuần trên `SCR-20` hoặc voucher trên `SCR-19` *(Dữ liệu: TD-ACC-05, TD-VCH-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi tạo khuyến mãi theo khung giờ/ngày trong tuần trên `SCR-20` hoặc voucher trên `SCR-19`.
  2. Thực hiện: lưu thành công.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** ưu đãi tự đồng bộ sang màn hình đặt món & thanh toán theo đúng điều kiện cấu hình. *(Nguồn: US-021 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` mở `/admin/voucher` (`SCR-19`) & `/admin/promotions` (`SCR-20`) `ok: true` · `mvn verify`: `PromotionServiceTest`, `DiscountCalculatorTest` · `npm test`: `promotion.test.js`)*

### TC-000-075: Quản lý Voucher, Chương trình Khuyến mãi & Tài khoản Nhân sự — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-021` (AC #2) · `BR-04` `BR-17` `BR-20` · `SCR-19` `SCR-20` `SCR-21`
- **Điều kiện tiên quyết:** tôi tạo tài khoản nhân sự mới trên `SCR-21` *(Dữ liệu: TD-ACC-05, TD-VCH-01)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi tạo tài khoản nhân sự mới trên `SCR-21`.
  2. Thực hiện: gán 1 trong 5 vai trò nội bộ và lưu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tài khoản có đúng quyền của vai trò đó và áp dụng chính sách đổi mật khẩu lần đầu khi cần. *(Nguồn: US-021 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` mở `/admin/staffs` (`SCR-21`) `ok: true` · tạo & khóa đổi mật khẩu lần đầu cho 5 tài khoản `@example.test` hoạt động đúng — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `UserServiceTest`)*

## `US-022`: Xem Dashboard tổng quan, Top món bán chạy & Hiệu suất nhân sự

**Stage:** `STG-06` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-ACC-05, TD-ORD-03

### TC-000-076: Xem Dashboard tổng quan, Top món bán chạy & Hiệu suất nhân sự — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-022` (AC #1) · `BR-23` `BR-24` · `SCR-10` `SCR-23` `SCR-24`
- **Điều kiện tiên quyết:** tôi chọn khoảng thời gian trên `SCR-10`, `SCR-23` hoặc `SCR-24` *(Dữ liệu: TD-ACC-05, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi chọn khoảng thời gian trên `SCR-10`, `SCR-23` hoặc `SCR-24`.
  2. Thực hiện: dữ liệu tải xong.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hiển thị chính xác thẻ KPI (`tabular/mono`), biểu đồ trực quan và bảng xếp hạng Top 3 có phân trang. *(Nguồn: US-022 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` mở `/admin/dashboard` (`SCR-10`), `/admin/statistics/top-dishes` (`SCR-23`), `/admin/statistics/staff` (`SCR-24`) `ok: true` · `mvn verify`: `AnalyticsServiceTest`, `DailySummaryRefreshServiceTest` · `npm test`: `batchB2B3B4.test.js`)*

### TC-000-077: Xem Dashboard tổng quan, Top món bán chạy & Hiệu suất nhân sự — AC2
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-022` (AC #2) · `BR-23` `BR-24` · `SCR-10` `SCR-23` `SCR-24`
- **Điều kiện tiên quyết:** khoảng ngày được lọc không có giao dịch nào *(Dữ liệu: TD-ACC-05, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: khoảng ngày được lọc không có giao dịch nào.
  2. Thực hiện: tải dữ liệu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hiển thị `Empty State` rõ ràng, không phát sinh lỗi giao diện. *(Nguồn: US-022 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `mvn verify`: `AnalyticsServiceTest#invalidOrderIdReturnsEmptySummaryWithoutQueryingOperationalOrders`, `AiExecutiveInsightsServiceTest#rejectsReversedOrOverlyLongDateRangesWithEnglishErrorMessage` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

## `US-023`: Xem Báo cáo Doanh thu chuyên sâu & Dự báo AI

**Stage:** `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-06, TD-ORD-03

### TC-000-078: Xem Báo cáo Doanh thu chuyên sâu & Dự báo AI — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-023` (AC #1) · `BR-22` `BR-23` · `SCR-22` `SCR-25`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)` *(Dữ liệu: TD-ACC-06, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)`.
  2. Thực hiện: mở `SCR-22` và `SCR-25`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hiển thị đầy đủ dữ liệu doanh thu thực thu, so sánh kỳ trước và khuyến nghị dự báo nhu cầu từ AI (tính cả nguyên liệu từ các món nằm trong Combo). *(Nguồn: US-023 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5, `2026-12-26`; `MANAGER` mở `/admin/statistics/revenue` (`SCR-22`) `ok: true` · `mvn verify`: `RbacHardeningSecurityTest#managerCanAccessRevenueAndForecastEndpointsWhileStaffAndCashierCannot`, `DailySummaryRefreshServiceTest`)*

### TC-000-079: Xem Báo cáo Doanh thu chuyên sâu & Dự báo AI — AC2
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-023` (AC #2) · `BR-22` `BR-23` · `SCR-22` `SCR-25`
- **Điều kiện tiên quyết:** nhân sự có vai trò thấp hơn (`PER-04 Cashier`, `PER-03 Chef`, `PER-02 Staff`) cố mở `SCR-22` hoặc `SCR-25` *(Dữ liệu: TD-ACC-06, TD-ORD-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhân sự có vai trò thấp hơn (`PER-04 Cashier`, `PER-03 Chef`, `PER-02 Staff`) cố mở `SCR-22` hoặc `SCR-25`.
  2. Thực hiện: hệ thống kiểm tra quyền.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** bị từ chối truy cập và chuyển sang `SCR-06` (`BR-22`). *(Nguồn: US-023 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `RbacHardeningSecurityTest#managerCanAccessRevenueAndForecastEndpointsWhileStaffAndCashierCannot`, `AiExecutiveInsightsServiceTest#usesBilingualDeterministicFallbackWhenAiGatewayIsUnavailable`)*

## `US-024`: Tùy chọn cá nhân (VI/EN, Sáng/Tối) & Cấu hình Hệ thống 8 tab

**Stage:** `STG-06` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E · **Dữ liệu:** TD-ACC-02.06

### TC-000-080: Tùy chọn cá nhân (VI/EN, Sáng/Tối) & Cấu hình Hệ thống 8 tab — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #1) · `BR-19` `BR-20` `BR-22` `BR-24` · `SCR-26`
- **Điều kiện tiên quyết:** bất kỳ nhân sự nào (`PER-02.06`) mở tab Tùy chọn cá nhân trên `SCR-26` *(Dữ liệu: TD-ACC-02.06)*
- **Các bước:**
  1. Chuẩn bị điều kiện: bất kỳ nhân sự nào (`PER-02.06`) mở tab Tùy chọn cá nhân trên `SCR-26`.
  2. Thực hiện: chuyển đổi `Tiếng Việt ↔ English` hoặc `Light ↔ Dark Mode`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** toàn bộ giao diện cập nhật tức thì đạt chuẩn tương phản `DESIGN_SYSTEM.md` và ghi nhớ cho lần truy cập sau. *(Nguồn: US-024 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` mở `/admin/settings` (`SCR-26`) chỉ thấy `1` tab cá nhân (`tabCountVisible: 1`), `npm test`: `designSystem.test.js`, `batchA3Fixes.test.js` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json))*

### TC-000-081: Tùy chọn cá nhân (VI/EN, Sáng/Tối) & Cấu hình Hệ thống 8 tab — AC2
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2) · `BR-19` `BR-20` `BR-22` `BR-24` · `SCR-26`
- **Điều kiện tiên quyết:** tôi là `PER-06 (Admin)` *(Dữ liệu: TD-ACC-02.06)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-06 (Admin)`.
  2. Thực hiện: tôi bật/tắt tùy chọn *Cho phép khách tự thanh toán tại bàn* hoặc cập nhật thông tin quán/logo/hóa đơn ở 7 tab hệ thống trên `SCR-26`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** cấu hình được lưu và đồng bộ tức thời sang màn hình khách & nhân sự; nếu vai trò khác cố sửa cấu hình hệ thống sẽ bị chặn quyền. *(Nguồn: US-024 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `ADMIN` thấy đủ **8 tab** (`Thông tin quán`, `Thanh toán`, `Menu khách hàng`, `Vận hành`, `Hóa đơn`, `Thông báo`, `WiFi & QR`, `Cá nhân hóa`) trên `SCR-26` — [tc-000-081-admin-settings.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-081-admin-settings.png); `MANAGER` gọi `PUT /api/v1/settings` bị chặn `403` · `SystemSettingsServiceTest`; ghi chú script: regex `/wi-fi/i` lệch nhãn `WiFi & QR`)*

## `US-029`: Xem AI Tóm tắt ca & Phân tích điều hành thông minh trên Dashboard

**Stage:** `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-05, TD-AI-02

### TC-000-082: Xem AI Tóm tắt ca & Phân tích điều hành thông minh trên Dashboard — AC1
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-029` (AC #1) · `BR-04` `BR-24` `BR-31` · `SCR-10`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)` và mở `SCR-10` *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)` và mở `SCR-10`.
  2. Thực hiện: tôi chọn khung thời gian hợp lệ (≤ 90 ngày) và bấm *"Phân tích nhanh bằng AI"*.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị trạng thái đang tải (skeleton) rồi trả về dải chỉ số thực tế *(doanh thu + % so kỳ trước, đơn hoàn tất/hủy, món bếp quá hạn > 20p, yêu cầu bàn quá SLA > 5p, nguyên liệu chạm ngưỡng thấp)*, tiêu đề tóm tắt, danh sách điểm nhấn, cảnh báo bất thường theo mức độ (`Danger`/`Warning`/`Info`) và 2–3 khuyến nghị cụ thể bằng đúng ngôn ngữ `VI`/`EN` đang chọn. *(Happy Path & Real Grounding)*. *(Nguồn: US-029 AC#1)*
- **Giá trị cụ thể:** `20 phút` (KDS, `BR-12`), `5 phút` (yêu cầu bàn, `BR-27`); riêng ngưỡng tồn thấp lấy theo `TD-INV-02` (`5`).
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiExecutiveInsightsServiceTest#returnsAiGeneratedExecutiveSummaryWhenGeminiReturnsValidJson`, `contextProviderAggregatesRevenueDeltaKitchenSlaServiceRequestsAndInventory` · `npm test`: `executiveInsights.test.js`)*

### TC-000-083: Xem AI Tóm tắt ca & Phân tích điều hành thông minh trên Dashboard — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-029` (AC #2) · `BR-04` `BR-24` `BR-31` · `SCR-10`
- **Điều kiện tiên quyết:** dịch vụ AI đang tắt, quá tải hoặc trả về dữ liệu sai định dạng *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: dịch vụ AI đang tắt, quá tải hoặc trả về dữ liệu sai định dạng.
  2. Thực hiện: tôi bấm phân tích trên `SCR-10`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống vẫn trả về bản phân tích điều hành tổng hợp tự động từ số liệu thực tế kèm nhãn nhận diện rõ nguồn dự phòng, không hiển thị lỗi trống; nếu khoảng ngày không hợp lệ *(ngày bắt đầu > ngày kết thúc hoặc > 90 ngày)* hoặc gặp lỗi kết nối/hết hạn mức lượt gọi, giao diện hiển thị thông báo lỗi rõ ràng kèm nút thử lại. *(Fallback & Error/Validation States)*. *(Nguồn: US-029 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiExecutiveInsightsServiceTest#usesBilingualDeterministicFallbackWhenAiGatewayIsUnavailable`, `rejectsReversedOrOverlyLongDateRangesWithEnglishErrorMessage` · `npm test`: `executiveInsights.test.js`)*

### TC-000-084: Xem AI Tóm tắt ca & Phân tích điều hành thông minh trên Dashboard — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-029` (AC #3) · `BR-04` `BR-24` `BR-31` · `SCR-10`
- **Điều kiện tiên quyết:** nhân sự có vai trò `PER-02 (Staff)`, `PER-03 (Chef)` hoặc `PER-04 (Cashier)` cố gửi yêu cầu phân tích điều hành AI *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhân sự có vai trò `PER-02 (Staff)`, `PER-03 (Chef)` hoặc `PER-04 (Cashier)` cố gửi yêu cầu phân tích điều hành AI.
  2. Thực hiện: hệ thống kiểm tra quyền.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** bị từ chối truy cập theo phân cấp quyền (`BR-04`, `BR-31`). *(RBAC)*. *(Nguồn: US-029 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `CoreApiSecurityIntegrationTest#executiveInsightsSummaryRestrictsAccessToManagerAndAdmin`, `AiQuotaServiceTest#executiveInsightsQuotaChecksMinuteAndDailyUserQuota`)*

## `US-030`: AI Gợi ý nhập kho thông minh từ BOM + Dự báo bán trên `SCR-18`

**Stage:** `STG-03`, `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-05, TD-INV-01.03, TD-AI-02

### TC-000-085: AI Gợi ý nhập kho thông minh từ BOM + Dự báo bán trên `SCR-18` — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-030` (AC #1) · `BR-04` `BR-11` `BR-24` `BR-32` · `SCR-18`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` và mở `SCR-18` *(Dữ liệu: TD-ACC-05, TD-INV-01.03, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` và mở `SCR-18`.
  2. Thực hiện: tôi chọn khung dự báo `3 / 7 / 14 ngày` và bấm *"Phân tích nhập kho AI"*.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị danh sách nguyên liệu kèm tồn khả dụng, nhu cầu dự kiến, số ngày còn đủ dùng, badge mức khẩn cấp (`CRITICAL`/`HIGH`/`MEDIUM`), chi phí dự kiến và lý do món tiêu thụ chính. *(Nguồn: US-030 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInventoryRestockServiceTest#projectsBomDemandAndMergesValidAiReasons` · `npm test`: `aiOperations.test.js`)*

### TC-000-086: AI Gợi ý nhập kho thông minh từ BOM + Dự báo bán trên `SCR-18` — AC2
- **Loại:** Validation *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-030` (AC #2) · `BR-04` `BR-11` `BR-24` `BR-32` · `SCR-18`
- **Điều kiện tiên quyết:** một nguyên liệu đang thiếu hoặc sắp hết trên thẻ đề xuất *(Dữ liệu: TD-ACC-05, TD-INV-01.03, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một nguyên liệu đang thiếu hoặc sắp hết trên thẻ đề xuất.
  2. Thực hiện: tôi bấm **"Nhập nhanh"**.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hộp thoại nhập kho mở lên với số lượng gợi ý và ghi chú điền sẵn để tôi kiểm tra và xác nhận nhập kho. *(Nguồn: US-030 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `npm test`: `aiOperations.test.js#aiRestockHelpers resolves live target and builds StockModal preset`)*

### TC-000-087: AI Gợi ý nhập kho thông minh từ BOM + Dự báo bán trên `SCR-18` — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-030` (AC #3) · `BR-04` `BR-11` `BR-24` `BR-32` · `SCR-18`
- **Điều kiện tiên quyết:** dịch vụ AI đang tắt/lỗi hoặc tôi là `PER-02`/`PER-04` cố gọi tính năng này *(Dữ liệu: TD-ACC-05, TD-INV-01.03, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: dịch vụ AI đang tắt/lỗi hoặc tôi là `PER-02`/`PER-04` cố gọi tính năng này.
  2. AC không tách riêng thao tác: thực hiện hành động nằm trong điều kiện ở trên.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** vai trò hợp lệ vẫn nhận được tính toán dự phòng xác định đầy đủ từ BOM + sức bán kèm nhãn nguồn tổng hợp theo quy tắc; vai trò `PER-02`/`PER-04` bị chặn quyền (`BR-32`). *(Nguồn: US-030 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInventoryRestockServiceTest#usesEnglishDeterministicFallbackWhenAiGatewayUnavailable`, `CoreApiSecurityIntegrationTest#inventoryAiEndpointsAllowChefManagerAdminAndRejectStaffAndCashier`)*

## `US-031`: AI Đề xuất Combo bán kèm & Khung giờ Khuyến mãi trên `SCR-17` / `SCR-20`

**Stage:** `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-05, TD-AI-02

### TC-000-088: AI Đề xuất Combo bán kèm & Khung giờ Khuyến mãi trên `SCR-17` / `SCR-20` — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-031` (AC #1) · `BR-04` `BR-17` `BR-20` `BR-24` `BR-33` · `SCR-17` `SCR-20`
- **Điều kiện tiên quyết:** tôi là `PER-05` hoặc `PER-06` *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-05` hoặc `PER-06`.
  2. Thực hiện: tôi bấm *"AI Đề xuất Combo"* trên `SCR-17` (hoặc *"AI Đề xuất Khung giờ"* trên `SCR-20`).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống trả về các gói combo ≥ 2 món còn bán có giá ưu đãi hợp lý (hoặc khung giờ thấp điểm giảm 5%–40% kèm ngày áp dụng). *(Nguồn: US-031 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiMerchandisingServiceTest#suggestCombosFiltersInvalidIdsClampsPriceAndDeduplicatesExistingCombos`, `suggestPromotionsClampsHoursDiscountAndWeekdays`)*

### TC-000-089: AI Đề xuất Combo bán kèm & Khung giờ Khuyến mãi trên `SCR-17` / `SCR-20` — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-031` (AC #2) · `BR-04` `BR-17` `BR-20` `BR-24` `BR-33` · `SCR-17` `SCR-20`
- **Điều kiện tiên quyết:** tôi chọn *"Tạo Combo từ gợi ý"* trên `SCR-17` hoặc *"Tạo Khuyến mãi từ gợi ý"* trên `SCR-20` *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi chọn *"Tạo Combo từ gợi ý"* trên `SCR-17` hoặc *"Tạo Khuyến mãi từ gợi ý"* trên `SCR-20`.
  2. Thực hiện: form tạo mới mở ra.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tên, thành phần món/giá ưu đãi hoặc khung giờ/ngày/tỷ lệ giảm đã được điền sẵn dưới dạng bản nháp để tôi chỉnh sửa và bấm Lưu tạo mới (`BR-33`). *(Nguồn: US-031 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `npm test`: `aiOperations.test.js#comboProposalToDraft and promotionProposalToDraft produce create drafts without id`)*

### TC-000-090: AI Đề xuất Combo bán kèm & Khung giờ Khuyến mãi trên `SCR-17` / `SCR-20` — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-031` (AC #3) · `BR-04` `BR-17` `BR-20` `BR-24` `BR-33` · `SCR-17` `SCR-20`
- **Điều kiện tiên quyết:** nhân sự có vai trò `PER-02`, `PER-03` hoặc `PER-04` cố gọi chức năng đề xuất này *(Dữ liệu: TD-ACC-05, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhân sự có vai trò `PER-02`, `PER-03` hoặc `PER-04` cố gọi chức năng đề xuất này.
  2. AC không tách riêng thao tác: thực hiện hành động nằm trong điều kiện ở trên.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** bị từ chối quyền truy cập (`BR-04`, `BR-33`). *(Nguồn: US-031 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `CoreApiSecurityIntegrationTest#merchandisingAiEndpointsRestrictAccessToManagerAndAdmin`, `AiMerchandisingServiceTest#suggestCombosFallsBackToCoOccurrencePairsWhenAiUnavailable`)*

## `US-032`: AI Cảnh báo dị ứng & Ưu tiên ghi chú tự do cho Bếp & Phục vụ

**Stage:** `STG-03`, `STG-04` · **Ưu tiên:** `P0` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-03, TD-AI-03

### TC-000-091: AI Cảnh báo dị ứng & Ưu tiên ghi chú tự do cho Bếp & Phục vụ — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P0
- **Traceability:** `US-032` (AC #1) · `BR-04` `BR-12` `BR-24` `BR-34` · `SCR-12` `SCR-27` `SCR-11`
- **Điều kiện tiên quyết:** có món đang chờ/nấu hoặc yêu cầu bàn mang ghi chú *"dị ứng đậu phộng, không hải sản"* hoặc *"bé nhỏ làm không cay gấp"* *(Dữ liệu: TD-ACC-03, TD-AI-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: có món đang chờ/nấu hoặc yêu cầu bàn mang ghi chú *"dị ứng đậu phộng, không hải sản"* hoặc *"bé nhỏ làm không cay gấp"*.
  2. Thực hiện: thẻ hiển thị trên `SCR-12`, `SCR-27` hoặc `SCR-11`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** badge cảnh báo dị ứng (`Danger`) / khẩn (`Warning`) hiển thị ngay lập tức và `SCR-12` hỗ trợ nút lọc *"Dị ứng / Ưu tiên"*. *(Nguồn: US-032 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `NoteSafetyAnalyzerTest#detectsVietnameseAllergensWithAndWithoutDiacritics`, `foldsVietnameseDAndDetectsHighUrgencyNotes`, `avoidsFalsePositivesOnAccentedVietnameseHomographs` · `npm test`: `noteSafety.test.js`)*

### TC-000-092: AI Cảnh báo dị ứng & Ưu tiên ghi chú tự do cho Bếp & Phục vụ — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P0
- **Traceability:** `US-032` (AC #2) · `BR-04` `BR-12` `BR-24` `BR-34` · `SCR-12` `SCR-27` `SCR-11`
- **Điều kiện tiên quyết:** tôi là `PER-02`, `PER-03`, `PER-04`, `PER-05` hoặc `PER-06` *(Dữ liệu: TD-ACC-03, TD-AI-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-02`, `PER-03`, `PER-04`, `PER-05` hoặc `PER-06`.
  2. Thực hiện: tôi bấm *"Phân tích ghi chú bằng AI"* trên `SCR-12` hoặc `SCR-27`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** danh sách cảnh báo được xếp theo thứ tự `CRITICAL → HIGH → NORMAL` kèm hướng dẫn xử lý ngắn gọn, và không bao giờ hạ mức cảnh báo `CRITICAL` đã phát hiện xác định (`BR-34`). *(Nguồn: US-032 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `AiNoteTriageServiceTest#combinesKitchenAndServiceNotesAndNeverDowngradesCriticalRisk`, `usesEnglishFallbackSortedByRiskThenWaitMinutes`, `NoteSafetyAnalyzerTest#maxRiskAndRankNeverDowngradeCritical` · `npm test`: `noteSafety.test.js`)*

### TC-000-093: AI Cảnh báo dị ứng & Ưu tiên ghi chú tự do cho Bếp & Phục vụ — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P0
- **Traceability:** `US-032` (AC #3) · `BR-04` `BR-12` `BR-24` `BR-34` · `SCR-12` `SCR-27` `SCR-11`
- **Điều kiện tiên quyết:** không có ghi chú nào đang mở hoặc người dùng là `PER-01` (Khách) gọi endpoint phân tích nội bộ *(Dữ liệu: TD-ACC-03, TD-AI-03)*
- **Các bước:**
  1. Chuẩn bị điều kiện: không có ghi chú nào đang mở hoặc người dùng là `PER-01` (Khách) gọi endpoint phân tích nội bộ.
  2. AC không tách riêng thao tác: thực hiện hành động nằm trong điều kiện ở trên.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** UI hiển thị `Empty State` an toàn còn khách bị chặn quyền `401`/`403`. *(Nguồn: US-032 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `AiNoteTriageServiceTest#returnsEmptyWithoutCallingAiWhenNoNotesExist`, `Wave2HardeningRegressionTest#issue062_noteTriageSkipsQuotaWhenNoNotesExistAndPromptIsolatesUntrustedData`, `CoreApiSecurityIntegrationTest#noteTriageAllowsStaffChefCashierManagerAndAdminButBlocksAnonymous`)*

## `US-033`: AI Gợi ý công thức định lượng (BOM) & Kiểm tra giá vốn món (`SCR-18`)

**Stage:** `STG-03`, `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-05, TD-INV-01, TD-AI-02

### TC-000-094: AI Gợi ý công thức định lượng (BOM) & Kiểm tra giá vốn món (`SCR-18`) — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-033` (AC #1) · `BR-21` `BR-24` `BR-35` · `SCR-18`
- **Điều kiện tiên quyết:** tôi mở hộp thoại Thêm/Sửa nguyên liệu trên `SCR-18` *(Dữ liệu: TD-ACC-05, TD-INV-01, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi mở hộp thoại Thêm/Sửa nguyên liệu trên `SCR-18`.
  2. Thực hiện: tôi nhập `Giá vốn / đơn vị ≥ 0` và lưu.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** giá vốn được lưu chính xác; khi mở hộp thoại Định mức món, thanh **Kiểm tra giá vốn** cập nhật trực tiếp tổng giá vốn, tỷ lệ Food Cost % và mức cảnh báo (`HEALTHY` / `WARNING` / `CRITICAL` / `MISSING_COST`). *(Nguồn: US-033 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#computesFoodCostStatusThresholdsDeterministically` · `npm test`: `aiOperations.test.js#calculateLocalBomAnalysis evaluates NO_RECIPE, MISSING_COST, HEALTHY, WARNING, and CRITICAL`)*

### TC-000-095: AI Gợi ý công thức định lượng (BOM) & Kiểm tra giá vốn món (`SCR-18`) — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-033` (AC #2) · `BR-21` `BR-24` `BR-35` · `SCR-18`
- **Điều kiện tiên quyết:** tôi bấm *"AI Gợi ý định mức & Kiểm tra giá vốn"* trong hộp thoại Định mức *(Dữ liệu: TD-ACC-05, TD-INV-01, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi bấm *"AI Gợi ý định mức & Kiểm tra giá vốn"* trong hộp thoại Định mức.
  2. Thực hiện: AI trả về kết quả.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** danh sách nguyên liệu gợi ý chỉ chứa nguyên liệu hợp lệ từ kho, đi kèm giá vốn dự kiến và khuyến nghị giá bán; riêng `PER-05`/`PER-06` thấy nút **"Áp dụng công thức AI"** điền nhanh vào form và bấm Lưu, còn `PER-03` chỉ xem đề xuất và không được lưu BOM (`BR-21`, `BR-35`). *(Nguồn: US-033 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#stripsHallucinatedInventoryIdsAndHydratesLiveCosts` · `npm test`: `aiOperations.test.js#mapSuggestedItemsToRecipeRows normalizes AI recipe lines for form state`)*

### TC-000-096: AI Gợi ý công thức định lượng (BOM) & Kiểm tra giá vốn món (`SCR-18`) — AC3
- **Loại:** UI-State *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-033` (AC #3) · `BR-21` `BR-24` `BR-35` · `SCR-18`
- **Điều kiện tiên quyết:** một nguyên liệu đang nhập giá vốn âm `< 0` hoặc khoảng AI bị gián đoạn *(Dữ liệu: TD-ACC-05, TD-INV-01, TD-AI-02)*
- **Các bước:**
  1. Chuẩn bị điều kiện: một nguyên liệu đang nhập giá vốn âm `< 0` hoặc khoảng AI bị gián đoạn.
  2. AC không tách riêng thao tác: thực hiện hành động nằm trong điều kiện ở trên.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống báo lỗi validation tại trường nhập (nếu âm) hoặc dùng phân tích giá vốn xác định theo quy tắc kèm nhãn nguồn dự phòng. *(Nguồn: US-033 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#usesBilingualFallbackWhenAiUnavailableAndMatchesKeywordOrSavedBom`, `PostgresFlywayAndDomainIT#flywayV1ToV126IndexesColumnWidthsAndCheckConstraintsAreEnforcedOnPostgres16`)*

## `US-034`: Nhập kho hàng loạt bằng chụp ảnh hóa đơn (AI đọc ảnh) trên `SCR-18`

**Stage:** `STG-03`, `STG-06` · **Ưu tiên:** `P2` · **Mức đề xuất:** E2E (AI mock) · **Dữ liệu:** TD-ACC-05, TD-AI-04

### TC-000-097: Nhập kho hàng loạt bằng chụp ảnh hóa đơn (AI đọc ảnh) trên `SCR-18` — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-034` (AC #1) · `BR-04` `BR-11` `BR-24` `BR-36` · `SCR-18`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` tại `SCR-18` và mở hộp thoại *"Nhập từ hóa đơn AI"* *(Dữ liệu: TD-ACC-05, TD-AI-04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` tại `SCR-18` và mở hộp thoại *"Nhập từ hóa đơn AI"*.
  2. Thực hiện: tôi chụp hoặc chọn ảnh hóa đơn hợp lệ (`JPEG`/`PNG`/`WebP` ≤ 5MB) và bấm quét.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống hiển thị thông tin nhà cung cấp, bảng các dòng hàng trích xuất đã tự khớp nguyên liệu kho theo ranh giới từ (tránh khớp nhầm chuỗi con) kèm quy đổi đơn vị tự động *(ví dụ: `2 kg` → `2000 g`)* và gắn cảnh báo lệch đơn vị cho các dòng không quy đổi được hoặc có số lượng quy đổi dưới `0.001` (không làm tròn thành `0.000`) để tôi chỉnh sửa trước khi xác nhận. *(Happy Path & Unit Conversion)*. *(Nguồn: US-034 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInvoiceOcrServiceTest#parsesVisionJsonConvertsUnitsFuzzyMatchesAndFlagsUnmatchedOrMismatch` · `npm test`: `invoiceOcr.test.js`)*

### TC-000-098: Nhập kho hàng loạt bằng chụp ảnh hóa đơn (AI đọc ảnh) trên `SCR-18` — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-034` (AC #2) · `BR-04` `BR-11` `BR-24` `BR-36` · `SCR-18`
- **Điều kiện tiên quyết:** kết quả trích xuất đã hiển thị trên bảng rà soát *(Dữ liệu: TD-ACC-05, TD-AI-04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: kết quả trích xuất đã hiển thị trên bảng rà soát.
  2. Thực hiện: tôi là `PER-05`/`PER-06` chỉnh lại nguyên liệu/số lượng, tích chọn cập nhật đơn giá vốn và bấm *"Xác nhận nhập kho"*.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** toàn bộ các dòng được chọn được cộng tồn kho nguyên tử trong cùng một giao dịch, ghi đầy đủ lịch sử biến động kèm mã hóa đơn và cập nhật giá vốn mới; riêng với `PER-03 (Chef)`, hệ thống chỉ cho phép nhập số lượng tồn kho và chặn cập nhật giá vốn (`BR-36`). *(Review, Atomic Batch & RBAC)*. *(Nguồn: US-034 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `InventoryBatchStockInServiceTest#managerCanBatchStockInAndOptionallyUpdateUnitCostAtomically`, `rejectsChefAttemptingToUpdateUnitCostWithoutLockingOrWriting` · `npm test`: `invoiceOcr.test.js`)*

### TC-000-099: Nhập kho hàng loạt bằng chụp ảnh hóa đơn (AI đọc ảnh) trên `SCR-18` — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** E2E (AI mock) · **Ưu tiên:** P2
- **Traceability:** `US-034` (AC #3) · `BR-04` `BR-11` `BR-24` `BR-36` · `SCR-18`
- **Điều kiện tiên quyết:** tệp tải lên sai định dạng/vượt quá 5MB, dịch vụ AI gián đoạn không đọc được hóa đơn, hoặc nhân sự `PER-02`/`PER-04` cố gọi chức năng quét/nhập kho hàng loạt *(Dữ liệu: TD-ACC-05, TD-AI-04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tệp tải lên sai định dạng/vượt quá 5MB, dịch vụ AI gián đoạn không đọc được hóa đơn, hoặc nhân sự `PER-02`/`PER-04` cố gọi chức năng quét/nhập kho hàng loạt.
  2. AC không tách riêng thao tác: thực hiện hành động nằm trong điều kiện ở trên.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** giao diện báo lỗi thân thiện không làm mất dữ liệu (cho phép thêm dòng nhập tay nếu AI gián đoạn), còn `PER-02`/`PER-04` bị chặn quyền truy cập (`BR-04`, `BR-36`). *(Validation, Fallback & Security)*. *(Nguồn: US-034 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInvoiceOcrServiceTest#rejectsInvalidImageFileBeforeCallingGateway`, `returnsBilingualFallbackWhenVisionGatewayIsDisabled`, `CoreApiSecurityIntegrationTest#invoiceOcrRestrictsAccessToChefManagerAndAdminAndChecksQuota` · `npm test`: `invoiceOcr.test.js`)*

## `US-035`: Xem gói dịch vụ, dùng thử Pro 14 ngày & nâng cấp tự động qua VietQR (`SCR-28`)

**Stage:** `STG-06` · **Ưu tiên:** `P1` · **Mức đề xuất:** E2E / API · **Dữ liệu:** TD-ACC-06, TD-SUB-01.04

### TC-000-100: Xem gói dịch vụ, dùng thử Pro 14 ngày & nâng cấp tự động qua VietQR (`SCR-28`) — AC1
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-035` (AC #1) · `BR-04` `BR-24` `BR-37` `BR-38` · `SCR-28`
- **Điều kiện tiên quyết:** nhà hàng đang ở gói `FREE` và chưa từng dùng thử *(Dữ liệu: TD-ACC-06, TD-SUB-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhà hàng đang ở gói `FREE` và chưa từng dùng thử.
  2. Thực hiện: tôi là `PER-06` bấm **"Dùng thử Pro 14 ngày miễn phí"** trên `SCR-28` hoặc trong hộp thoại nâng cấp.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** gói chuyển ngay sang `PRO (TRIALING)` có hiệu lực 14 ngày, các tính năng Pro mở khóa tức thì trên toàn hệ thống, và nếu bấm kích hoạt dùng thử lần thứ hai thì bị từ chối (`BR-38`). *(Trial Activation & One-Time Guard)*. *(Nguồn: US-035 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionServiceTest#activateTrialEnablesProOnceAndRejectsSecondAttempt` · `npm test`: `subscription.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-101: Xem gói dịch vụ, dùng thử Pro 14 ngày & nâng cấp tự động qua VietQR (`SCR-28`) — AC2
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-035` (AC #2) · `BR-04` `BR-24` `BR-37` `BR-38` · `SCR-28`
- **Điều kiện tiên quyết:** tôi là `PER-06` chọn gói **Pro Tháng** hoặc **Pro Năm** trên `SCR-28` và bấm thanh toán VietQR *(Dữ liệu: TD-ACC-06, TD-SUB-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi là `PER-06` chọn gói **Pro Tháng** hoặc **Pro Năm** trên `SCR-28` và bấm thanh toán VietQR.
  2. Thực hiện: tôi quét mã chuyển khoản thành công (hoặc bấm *"Kiểm tra thanh toán"* đồng bộ giao dịch đã trả).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hóa đơn chuyển sang *Đã thanh toán*, gói nâng lên `PRO (ACTIVE)` kèm cộng dồn 30/365 ngày hiệu lực, lịch sử hóa đơn được lưu và mọi màn hình đang mở tự động mở khóa tính năng Pro không cần tải lại trang (`BR-38`). *(VietQR Auto-Upgrade & Idempotency)*. *(Nguồn: US-035 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS *(Mock webhook `OQ-17` — Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionServiceTest#createCheckoutIsIdempotentAndCancelsOnGatewayFailure`, `webhookIgnoresDiningOrderCodesAndSettlesSubscriptionIdempotentlyWithSequentialExtension`, `PayosWebhookControllerTest#routesSubscriptionOrderCodeToSubscriptionPortWithoutCallingOrderPaymentService`)*

### TC-000-102: Xem gói dịch vụ, dùng thử Pro 14 ngày & nâng cấp tự động qua VietQR (`SCR-28`) — AC3
- **Loại:** Happy *(đề xuất)*
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-035` (AC #3) · `BR-04` `BR-24` `BR-37` `BR-38` · `SCR-28`
- **Điều kiện tiên quyết:** tôi đăng nhập bằng `PER-05 (Manager)` *(Dữ liệu: TD-ACC-06, TD-SUB-01.04)*
- **Các bước:**
  1. Chuẩn bị điều kiện: tôi đăng nhập bằng `PER-05 (Manager)`.
  2. Thực hiện: tôi mở `SCR-28`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** tôi xem được gói hiện tại, hạn mức sử dụng và lịch sử hóa đơn nhưng các nút kích hoạt dùng thử / khởi tạo thanh toán nâng cấp bị ẩn/chặn ở máy chủ (`BR-04`, `BR-38`). *(RBAC)*. *(Nguồn: US-035 AC#3)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5, `2026-12-26`; `MANAGER` mở `/admin/billing` (`SCR-28`) thấy chế độ chỉ xem, nút nâng cấp bị khóa, `POST /api/v1/subscription/trial` bị chặn `403` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CoreApiSecurityIntegrationTest#subscriptionEndpointsEnforceSelfManagerAndAdminRbac`)*

## `US-036`: Kiểm soát tính năng Pro 2 lớp (Soft Paywall UI + Backend Guard) & Hạ gói an toàn

**Stage:** `STG-02`, `STG-03`, `STG-06` · **Ưu tiên:** `P0` · **Mức đề xuất:** API / E2E · **Dữ liệu:** TD-SUB-01.04, TD-ACC-02.06

### TC-000-103: Kiểm soát tính năng Pro 2 lớp (Soft Paywall UI + Backend Guard) & Hạ gói an toàn — AC1
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-036` (AC #1) · `BR-24` `BR-37` · `SCR-05` `SCR-10` `SCR-12` `SCR-17` `SCR-18` `SCR-20` `SCR-27` `SCR-28`
- **Điều kiện tiên quyết:** nhà hàng đang ở gói `FREE` (hoặc gói `PRO` đã hết hạn) *(Dữ liệu: TD-SUB-01.04, TD-ACC-02.06)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhà hàng đang ở gói `FREE` (hoặc gói `PRO` đã hết hạn).
  2. Thực hiện: nhân sự/quản lý mở `SCR-10`, `SCR-12`, `SCR-17`, `SCR-18`, `SCR-20` hoặc `SCR-27`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** các thao tác kho và định mức BOM thủ công trên `SCR-18` (thêm/sửa nguyên liệu, nhập kho, điều chỉnh tồn, sửa công thức BOM và xem giá vốn cục bộ) hoạt động bình thường; trong khi mọi nút tính năng AI (AI Tóm tắt ca, AI Combo/Khuyến mãi, AI Dự báo nhập kho, AI Quét hóa đơn, AI Gợi ý BOM & giá vốn, AI Phân tích ghi chú dị ứng) hiển thị nhãn **`PRO`** và mở hộp thoại nâng cấp khi bấm vào thay vì báo lỗi kỹ thuật (`BR-37`). *(Soft Paywall & Graceful Downgrade)*. *(Nguồn: US-036 AC#1)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-06)
- **Kết quả chạy:** PASS — *(commit `60869b8`, 2026-12-06; `mvn verify`: `SubscriptionServiceTest#expiredProGracefullyDowngradesToFreeExpired` · `npm test`: `subscription.test.js`)*

### TC-000-104: Kiểm soát tính năng Pro 2 lớp (Soft Paywall UI + Backend Guard) & Hạ gói an toàn — AC2
- **Loại:** Edge *(đề xuất)*
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-036` (AC #2) · `BR-24` `BR-37` · `SCR-05` `SCR-10` `SCR-12` `SCR-17` `SCR-18` `SCR-20` `SCR-27` `SCR-28`
- **Điều kiện tiên quyết:** nhà hàng đang ở gói `FREE` *(Dữ liệu: TD-SUB-01.04, TD-ACC-02.06)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhà hàng đang ở gói `FREE`.
  2. Thực hiện: kiểm tra hạn mức tạo mới/kích hoạt lại vượt quá **10 bàn** hoặc **5 tài khoản nhân sự** và kiểm tra nút AI trên `SCR-05`.
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** hệ thống từ chối kèm thông báo vượt hạn mức gói; đồng thời `SCR-05` tự động ẩn nút trợ lý AI khách hàng (`BR-37`). *(Plan Limits & UI Hiding)*. *(Nguồn: US-036 AC#2)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-12 — duyệt lại sau tách `TC-000-108`)
- **Kết quả chạy:** PASS — *(Run #4, `2026-12-12`; `mvn verify`: `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits`, `UserServiceTest#updateEnforcesPlanLimitWhenReactivatingInactiveOrLockedUser`, `PostgresFlywayAndDomainIT#concurrentUserReactivationRespectsFreePlanLimitViaSubscriptionRowLock` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

### TC-000-108: Gói Free gọi trực tiếp chức năng Pro bỏ qua giao diện — AC3
- **Loại:** Permission *(đề xuất)*
- **Mức:** API · **Ưu tiên:** P0
- **Traceability:** `US-036` (AC #3) · `BR-24` `BR-37` · `SCR-05` `SCR-10` `SCR-12` `SCR-17` `SCR-18` `SCR-20` `SCR-27` `SCR-28`
- **Điều kiện tiên quyết:** nhà hàng đang ở gói `FREE` (hoặc `PRO` hết hạn) *(Dữ liệu: TD-SUB-01.04, TD-ACC-02.06)*
- **Các bước:**
  1. Chuẩn bị điều kiện: nhà hàng đang ở gói `FREE` (hoặc `PRO` hết hạn).
  2. Thực hiện: gửi yêu cầu gọi trực tiếp chức năng AI vận hành hoặc AI chat khách hàng (bỏ qua lớp paywall trên giao diện).
  3. Quan sát kết quả và đối chiếu với kết quả mong đợi.
- **Kết quả mong đợi:** lớp bảo vệ phía máy chủ từ chối thực thi kèm mã lỗi yêu cầu nâng cấp gói `PRO` (`BR-37`). *(Backend Guard / Defense-in-Depth)*. *(Nguồn: US-036 AC#3; đã chốt `OQ-14` → phương án A `2026-12-12`)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-26)
- **Kết quả chạy:** PASS — *(Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionFeatureInterceptorTest#enforcesMethodLevelAndClassLevelAnnotationsAndSkipsUnannotatedHandlers`, `enforcesProOperationsSuiteOnAiMenuDescriptionAndAiStaffQueryControllers`, `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log))*

---

## Ma trận bao phủ `US` / AC → TC

| US | Ưu tiên | AC | Test case |
|---|:---:|:---:|---|
| `US-001` | P0 | 3 | AC1→`TC-000-001`, AC2→`TC-000-002`, AC3→`TC-000-003` |
| `US-002` | P0 | 5 | AC1→`TC-000-004`, AC2→`TC-000-005`, AC3→`TC-000-006`, AC4→`TC-000-007`, AC5→`TC-000-008` |
| `US-003` | P0 | 3 | AC1→`TC-000-009`, AC2→`TC-000-010`, AC3→`TC-000-011` |
| `US-004` | P1 | 3 | AC1→`TC-000-012`, AC2→`TC-000-013`, AC3→`TC-000-014` |
| `US-005` | P0 | 4 | AC1→`TC-000-015`, AC2→`TC-000-016`, AC3→`TC-000-017`, AC4→`TC-000-018` |
| `US-006` | P2 | 2 | AC1→`TC-000-019`, AC2→`TC-000-020` |
| `US-007` | P0 | 4 | AC1→`TC-000-021`, AC2→`TC-000-022`, AC3→`TC-000-023`, AC4→`TC-000-024` |
| `US-008` | P1 | 2 | AC1→`TC-000-025`, AC2→`TC-000-026` |
| `US-025` | P1 | 3 | AC1→`TC-000-027`, AC2→`TC-000-028`, AC3→`TC-000-029` |
| `US-028` | P2 | 3 | AC1→`TC-000-030`, AC2→`TC-000-031`, AC3→`TC-000-032` |
| `US-009` | P0 | 4 | AC1→`TC-000-033`, AC2→`TC-000-034`, AC3→`TC-000-035`, AC4→`TC-000-036` |
| `US-010` | P1 | 3 | AC1→`TC-000-037`, AC2→`TC-000-038`, AC3→`TC-000-039` |
| `US-011` | P0 | 4 | AC1→`TC-000-040`, AC2→`TC-000-041`, AC3→`TC-000-042`, AC4→`TC-000-106` |
| `US-012` | P1 | 2 | AC1→`TC-000-043`, AC2→`TC-000-044` |
| `US-013` | P0 | 4 | AC1→`TC-000-045`, AC2→`TC-000-046`, AC3→`TC-000-047`, AC4→`TC-000-105` |
| `US-014` | P1 | 4 | AC1→`TC-000-048`, AC2→`TC-000-049`, AC3→`TC-000-050`, AC4→`TC-000-051` |
| `US-015` | P1 | 1 | AC1→`TC-000-052` |
| `US-026` | P1 | 3 | AC1→`TC-000-053`, AC2→`TC-000-054`, AC3→`TC-000-055` |
| `US-027` | P1 | 3 | AC1→`TC-000-056`, AC2→`TC-000-057`, AC3→`TC-000-058` |
| `US-016` | P0 | 4 | AC1→`TC-000-059`, AC2→`TC-000-060`, AC3→`TC-000-061`, AC4→`TC-000-062` |
| `US-017` | P0 | 3 | AC1→`TC-000-063`, AC2→`TC-000-064`, AC3→`TC-000-065` |
| `US-018` | P0 | 4 | AC1→`TC-000-066`, AC2→`TC-000-067`, AC3→`TC-000-068`, AC4→`TC-000-107` |
| `US-019` | P1 | 2 | AC1→`TC-000-069`, AC2→`TC-000-070` |
| `US-020` | P1 | 3 | AC1→`TC-000-071`, AC2→`TC-000-072`, AC3→`TC-000-073` |
| `US-021` | P1 | 2 | AC1→`TC-000-074`, AC2→`TC-000-075` |
| `US-022` | P1 | 2 | AC1→`TC-000-076`, AC2→`TC-000-077` |
| `US-023` | P2 | 2 | AC1→`TC-000-078`, AC2→`TC-000-079` |
| `US-024` | P1 | 2 | AC1→`TC-000-080`, AC2→`TC-000-081` |
| `US-029` | P2 | 3 | AC1→`TC-000-082`, AC2→`TC-000-083`, AC3→`TC-000-084` |
| `US-030` | P2 | 3 | AC1→`TC-000-085`, AC2→`TC-000-086`, AC3→`TC-000-087` |
| `US-031` | P2 | 3 | AC1→`TC-000-088`, AC2→`TC-000-089`, AC3→`TC-000-090` |
| `US-032` | P0 | 3 | AC1→`TC-000-091`, AC2→`TC-000-092`, AC3→`TC-000-093` |
| `US-033` | P2 | 3 | AC1→`TC-000-094`, AC2→`TC-000-095`, AC3→`TC-000-096` |
| `US-034` | P2 | 3 | AC1→`TC-000-097`, AC2→`TC-000-098`, AC3→`TC-000-099` |
| `US-035` | P1 | 3 | AC1→`TC-000-100`, AC2→`TC-000-101`, AC3→`TC-000-102` |
| `US-036` | P0 | 3 | AC1→`TC-000-103`, AC2→`TC-000-104`, AC3→`TC-000-108` |

**Tổng:** 36 US · 108 AC · 108 TC (`P0`: 48, `P1`: 38, `P2`: 22). **AC chưa có TC: 0** *(độ phủ phản ánh việc mỗi AC có TC, không phản ánh chất lượng của AC)*.

Phân bố `Loại` (đề xuất): Edge 21, Happy 58, Permission 11, UI-State 14, Validation 4.

### Phủ theo Business Rule & Screen (ở mức `US`)

- `BR-01`…`BR-38`: **38/38** BR được ít nhất một US tham chiếu (và do đó có TC).
- `SCR-01`…`SCR-28`: **28/28** màn hình được ít nhất một US tham chiếu.

## Automation Mapping (chỉ liệt kê cái đã có trong repo, chưa ánh xạ từng TC)

> Đây là **nơi duy nhất** trong tài liệu này được nêu chi tiết kỹ thuật (theo skill). Việc ánh xạ từng `TC-000-xxx` → test tự động cụ thể là việc ở `qa-tasks.md` (`QT-06`).

| Mức | Đã có trong repo (đếm từ mã nguồn) |
|---|---|
| Backend JUnit (file `*Test`/`*IT`) | **94 file** (`*Test.java` / `*IT.java`, kiểm đếm ngày `2026-12-26`, gồm `OrderQueryServiceTest`) |
| Integration (Testcontainers) | `PostgresFlywayAndDomainIT`, `RedisAuthAndConcurrencyIT` |
| Frontend unit (`frontend/tests/unit/`) | **37 file** `*.test.js` (kiểm đếm ngày `2026-12-26`, gồm `batchB1/B2B3B4/B5`) |
| E2E / audit giao diện | `scripts/phase4_full_ui_audit.js` (Playwright, 6 vai trò, 3 viewport), `scripts/android_audit.js` |

### Bảng ánh xạ Đợt 1 (37 TC Approved → Automated Tests)

| TC | Kiểm thử tự động đã ánh xạ (`QT-06`) | Kết quả mới nhất (Run #1–#4) |
|---|---|---|
| `TC-000-001` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` · `PublicCatalogServiceTest` · `TableQrSecurityServiceTest` | `PASS` (Run #3 — Spec `013`) |
| `TC-000-002` | `node scripts/qa_e2e_baseline_batch1.js` · `TableSessionServiceTest` (`qrValid`) · `customerMenuHelpers.test.js` | `PASS` (Run #3 — Spec `013`) |
| `TC-000-003` | `node scripts/qa_e2e_baseline_batch1.js` · `frontendHardening.test.js` | `PASS` (Run #2 — `60869b8`) |
| `TC-000-004` | `node scripts/qa_e2e_baseline_batch1.js` · `AuthServiceTest` | `PASS` (Run #2 — `60869b8`) |
| `TC-000-005` | `mvn verify`: `AccountLockoutServiceTest#recordFailedAttemptThrowsAccountLockedWhenThresholdReached`, `AuthServiceTest#loginWhenAccountIsLockedThrowsAccountLocked` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |
| `TC-000-006` | `mvn verify`: `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest` · `npm test`: `frontendHardening.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-007` | `mvn verify`: `UserServiceTest#updateCannotDemoteLastActiveManager`, `updateCannotDeactivateLastActiveManager`, `deleteRejectsSelfDelete`, `deleteRejectsLastActiveManager` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-008` | `mvn verify`: `RedisAuthAndConcurrencyIT#multiDeviceRefreshTokensRotateIndependentlyAndRevokeAllClearsEveryDevice`, `RefreshTokenServiceTest#refreshTokenIssuedBeforePasswordChangeCannotBeRefreshed`, `UserServiceTest#updateRevokesTokensWhenUserDeactivated` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-009` | `mvn verify`: `AuthServiceTest#loginWithAdminRoleInitiates2faAndReturnsPreAuthTokenWithoutSessionTokens`, `Admin2faServiceTest#initiate2faStoresHashedOtpInHashAndSetsEmailCooldown` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-010` | `mvn verify`: `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis`, `Admin2faServiceTest#verify2faWithValidOtpExecutesAtomicLuaScriptWithSha256Hash`, `AuthServiceTest#complete2faLoginWithActiveAdminIssuesAccessToken` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-011` | `mvn verify`: `Admin2faServiceTest#resend2faDuringCooldownThrowsCooldownError`, `resend2faRejectsWhenResendLimitReached`, `verify2faWhenMaxAttemptsReachedThrowsTooManyAttempts`, `initiate2faCleansUpTicketAndThrowsDependencyUnavailableWhenMailFails`, `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |
| `TC-000-015` | `node scripts/qa_e2e_baseline_batch1.js` · `OrderPricingServiceTest` | `PASS` (Run #2 — `60869b8`) |
| `TC-000-016` | `mvn verify`: `PublicCatalogServiceTest#getCatalogFiltersUnavailableItemsAndHidesCombosWhenDisabled`, `getCombosAppliesInventoryAvailability`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-017` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` | `PASS` (Run #3 — Spec `013`) |
| `TC-000-018` | `npm test`: `wave2Hardening.test.js` (`CartModal`, `selectBestActivePromotion`), `promotion.test.js` · `mvn verify`: `InventoryAvailabilityServiceTest#getComboAvailabilityReturnsFalseWhenAnyConstituentDishIsUnavailable` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-021` | `mvn verify`: `OrderCreationServiceTest#createOrderBatchLoadsSelectedOptionValuesOnceForAllItems`, `createCustomerOrderMergesDuplicatesInSameRequestIntoSingleItemWithinSameBatch` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-022` | `mvn verify`: `PostgresFlywayAndDomainIT#idempotencyClaimBlocksActiveDuplicateAndReclaimsExpiredKeyImmediately`, `IdempotencyServiceTest#storesSuccessfulResponseAndRunsActionOnce`, `rejectsSameKeyWithDifferentPayload` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |
| `TC-000-023` | `mvn verify`: `OrderCreationServiceTest#createCustomerOrderWithAdditionalItemsAssignsToNewBatchWithoutOrphanedBatches`, `OrderStatusServiceTest#addingPendingItemReopensAwaitingPaymentOrderToServing` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-024` | `mvn verify`: `Wave2HardeningRegressionTest#issue025_operatingHoursValidatorBlocksOutsideWindowIncludingOvernightSupport` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-040` | `mvn verify`: `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-041` | `mvn verify`: `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory`, `OrderStatusServiceTest#cancelOrderRestoresOnlyReservableItems`, `deleteOrderRestoresOnlyReservableItems` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-042` | `mvn verify`: `RecipeMapperTest#toResponseIncludesStockStatusForKitchenViewer`, `toResponseMarksOutOfStockWhenAvailableIsZero`, `AiExecutiveInsightsServiceTest` (`lowStockThreshold = 5.000`) | `PASS` (Run #1 — `60869b8`) |
| `TC-000-059` | `node scripts/qa_e2e_tc059_seq_promo_voucher.js` · `mvn verify`: `OrderPricingServiceTest#previewStaffOrderAppliesPercentageVoucherOnPostPromotionBase`, `OrderSettlementServiceTest#prepareForPaymentAppliesPercentageVoucherOnPostPromotionBase` · `npm test`: `orderMoney.test.js`, `selfCheckout.test.js` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) · [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log) | `PASS` *(Playwright E2E + CI Run #4 — `2026-12-12`)* |
| `TC-000-060` | `mvn verify`: `DiscountCalculatorTest#incrementUsageThrowsWhenAtomicIncrementFails` · `npm test`: `selfCheckout.test.js#getVoucherValidationError`, `promotion.test.js#errorMessages` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) · [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |
| `TC-000-061` | `mvn verify`: `PaymentHardeningRegressionTest#zeroAmountOnlinePaymentSettlesDirectlyWithoutCallingPayosGateway` · `npm test`: `orderMoney.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-062` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_happyHourSnapshotSurvivesAfterPromotionWindowEnds` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-063` | `mvn verify`: `PaymentServiceTest#createPaymentSettlesCashImmediatelyWithUnifiedResponse` · `npm test`: `frontendHardening.test.js`, `invoiceGenerator.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-064` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_settleCashRejectsShortTenderAndComputesChangeOnServer` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-065` | `mvn verify`: `OrderSettlementServiceTest#prepareForPaymentThrowsWhenUnfinishedItemsAndSettingDisabled`, `prepareForPaymentSucceedsWhenUnfinishedItemsSettingEnabledAndConfirmed`, `earlySettlementFromAwaitingPaymentTransitionsToServingViaStateFactory`, `AuditHardeningFinancialTest#earlySettlementWithUnfinishedItemsMarksOrderPaidWhileKeepingKitchenActive` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-066` | `mvn verify`: `PaymentServiceTest#createPaymentLinkUsesOrderFinalAmountInsteadOfClientAmount`, `createPaymentLinkReusesMatchingIdempotentTransaction`, `CustomerSelfCheckoutServiceTest#createSelfCheckoutDelegatesPayosPaymentWhenEnabled` · `npm test`: `frontendHardening.test.js`, `selfCheckout.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-067` | `mvn verify`: `PayosWebhookControllerTest#fallsBackToOrderPaymentServiceForNonSubscriptionOrderCodes`, `PaymentServiceTest#confirmPaymentFromWebhookLocksOrderBeforeTransaction`, `PaymentHardeningRegressionTest#partialWebhookAmountRejectsSettlementWithoutMarkingPaid` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-068` | `mvn verify`: `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PaymentHardeningRegressionTest#lateWebhookOnCancelledOrderMarksTransactionPaidWithManualRefundAuditWithoutThrowing`, `CustomerSelfCheckoutServiceTest#syncSelfCheckoutStatusAuthenticatesSessionBeforeLoadingTransactionToPreventOracle`, `syncSelfCheckoutStatusRejectsCrossSessionTransactionId` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |
| `TC-000-091` | `mvn verify`: `NoteSafetyAnalyzerTest#detectsVietnameseAllergensWithAndWithoutDiacritics`, `foldsVietnameseDAndDetectsHighUrgencyNotes`, `avoidsFalsePositivesOnAccentedVietnameseHomographs` · `npm test`: `noteSafety.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-092` | `mvn verify`: `AiNoteTriageServiceTest#combinesKitchenAndServiceNotesAndNeverDowngradesCriticalRisk`, `usesEnglishFallbackSortedByRiskThenWaitMinutes`, `NoteSafetyAnalyzerTest#maxRiskAndRankNeverDowngradeCritical` · `npm test`: `noteSafety.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-093` | `mvn verify`: `AiNoteTriageServiceTest#returnsEmptyWithoutCallingAiWhenNoNotesExist`, `Wave2HardeningRegressionTest#issue062_noteTriageSkipsQuotaWhenNoNotesExistAndPromptIsolatesUntrustedData`, `CoreApiSecurityIntegrationTest#noteTriageAllowsStaffChefCashierManagerAndAdminButBlocksAnonymous` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-103` | `mvn verify`: `SubscriptionServiceTest#expiredProGracefullyDowngradesToFreeExpired` · `npm test`: `subscription.test.js` | `PASS` (Run #1 — `60869b8`) |
| `TC-000-104` | `mvn verify`: `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits`, `UserServiceTest#updateEnforcesPlanLimitWhenReactivatingInactiveOrLockedUser`, `PostgresFlywayAndDomainIT#concurrentUserReactivationRespectsFreePlanLimitViaSubscriptionRowLock` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` *(Run #4 — `2026-12-12`)* |

### Bảng ánh xạ Đợt 2 (71 TC Approved → Playwright E2E / CI Run #5 — `2026-12-26`)

| TC | Mức kiểm chứng | Bằng chứng chính (Run #5) | Kết quả |
|---|---|---|---|
| `TC-000-012` | Playwright E2E + CI | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → `SCR-03` trả thông báo trung tính không lộ email tồn tại — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `AuthControllerTest#forgotPasswordDoesNotLeakEmailNotFound` | `PASS` (Run #5) |
| `TC-000-013` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `PasswordResetServiceTest#emailResetConsumesLockedTokenBeforeSavingPassword`, `AuthHardeningRegressionTest#passwordResetWithOtpRecordsFailedAttemptAndRejectsExhaustedToken` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-014` | Playwright E2E + CI | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → redirect `/admin/profile`, khóa nút `Lưu thay đổi` + banner yêu cầu đổi mật khẩu, tự đăng xuất về `/login`, đăng nhập lại bằng mật khẩu mới tới `/admin/tables` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CurrentUserServiceTest#changeCurrentPasswordSuccessUpdatesPasswordRevokesTokensAndUnlocks` | `PASS` (Run #5) |
| `TC-000-019` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#hydratesCanonicalCatalogDetailsAndFiltersInvalidOrDuplicateSuggestions`, `menuContextProviderExcludesOutOfStockItemsAndTagsIdsForCatalogLookup` · `npm test`: `aiAssistant.test.js` | `PASS` (Run #5) |
| `TC-000-020` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiQuotaServiceTest#publicChatChecksMinuteAndDailyIpQuota`, `GeminiChatGatewayTest#disabledAiReturnsFriendlyNotice`, `AiAssistantServiceTest#fallsBackGracefullyToPlainTextWhenModelOutputIsNotValidJson` | `PASS` (Run #5) |
| `TC-000-025` | Playwright E2E (realtime) | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → `SCR-05` `Bàn SV-02` cập nhật live `Đơn #733` (`Tất cả món đã lên đủ • 1 món • 45.000 VND`) không cần tải lại trang — [tc-000-025-customer-live.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-025-customer-live.png) | `PASS` (Run #5) |
| `TC-000-026` | Playwright E2E | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → reload `SCR-05` giữ nguyên `Đơn #733` và món đã gọi `Gỏi cuốn tôm thịt` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) | `PASS` (Run #5) |
| `TC-000-027` | Playwright E2E + API | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → tạo yêu cầu `#100` (`WATER_ICE`, `200`) trên `SV-02` & cooldown chặn lặp ngay lập tức (`429`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#createCustomerRequestEnforcesSixtySecondCooldownWithRetryAfterDetails` | `PASS` (Run #5) |
| `TC-000-028` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `OTHER` 1 ký tự bị từ chối `400`, spam trong cooldown `429` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#createCustomerRequestRejectsOtherWithoutMinimumTwoCharNote`, `createCustomerRequestRejectsDuplicateActiveReasonAndOpenLimit` · `serviceRequests.test.js` | `PASS` (Run #5) |
| `TC-000-029` | Playwright E2E + CI | Run #5, `2026-12-26`; `claim` (`200`) → `resolve` (`200`) đồng bộ live — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#customerCancelAllowsPendingAndRejectsClaimed`, `serviceRequests.test.js` | `PASS` (Run #5) |
| `TC-000-030` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#hydratesCanonicalCatalogDetailsAndFiltersInvalidOrDuplicateSuggestions`, `capsSuggestionsAtFiveEvenWhenModelSuggestsMore` · `npm test`: `aiAssistant.test.js` | `PASS` (Run #5) |
| `TC-000-031` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#wrapsCustomerMessageAndUserHistoryInUntrustedDataTagsAndNeutralizesBreakoutTags` · `npm test`: `aiAssistant.test.js` | `PASS` (Run #5) |
| `TC-000-032` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiAssistantServiceTest#menuContextProviderExcludesOutOfStockItemsAndTagsIdsForCatalogLookup`, `fallsBackGracefullyToPlainTextWhenModelOutputIsNotValidJson` · `npm test`: `aiAssistant.test.js` | `PASS` (Run #5) |
| `TC-000-033` | Playwright E2E (realtime) | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → đơn `#733` (`Bàn SV-02`, `Gỏi cuốn tôm thịt`) xuất hiện live trên `SCR-12` sau **`305ms`** (`< 1s`, không reload) — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png) | `PASS` (Run #5) |
| `TC-000-034` | Playwright E2E + API + CI | Run #5, `2026-12-26`; chuyển tuần tự `PENDING → COOKING (200) → FINISHED (200)` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `KitchenServiceTest#updateItemStatusDelegatesToOrderService` | `PASS` (Run #5) |
| `TC-000-035` | Playwright E2E + CI | Run #5, `2026-12-26`; `STAFF` và `CASHIER` mở `/admin/kitchen` đều bị chuyển về `/unauthorized` (`SCR-06`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `WebSocketConfigTest#staffCannotSubscribeToKitchenTopic` | `PASS` (Run #5) |
| `TC-000-036` | Playwright E2E + API + CI | Run #5, `2026-12-26`; cột `HOÀN THÀNH` có `0` nút hoàn tác, API hoàn tác `FINISHED → COOKING` bị từ chối `400` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderItemWorkflowServiceTest#updateItemStatusRejectsTransitionFromFinished` · `wave2Hardening.test.js` | `PASS` (Run #5) |
| `TC-000-037` | Playwright E2E + CI | Run #5, `2026-12-26`; bật nút **`Gom món nấu`** trên `SCR-12` hiển thị `Gỏi cuốn tôm thịt · Tổng: x1 · Chờ: x1 · Bàn SV-02` kèm ghi chú `QA2 realtime test` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `KitchenServiceTest#updateBatchItemStatusDelegatesSingleCoalescedBatchCall` | `PASS` (Run #5) |
| `TC-000-038` | CI Unit + E2E visual | Run #5, `2026-12-26`; `npm test`: `kitchenItems.test.js#overdue threshold is twenty minutes` · đối chiếu trực quan thẻ trễ >20p màu cam đỏ trên `SCR-12` — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png) | `PASS` (Run #5) |
| `TC-000-039` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `CHEF` hủy món `#2064` (`Chả giò hải sản`) trên đơn `#733` (`DELETE /api/v1/kitchen/items/2064` → `200`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `KitchenServiceTest#cancelOrderItemDelegatesToOrderService`, `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory` | `PASS` (Run #5) |
| `TC-000-043` | Playwright E2E + CI | Run #5, `2026-12-26`; `CHEF` mở `/admin/inventory` (`SCR-18`) thấy đủ danh sách nguyên liệu, ngưỡng thấp (`SẮP HẾT`), nút `Nhập` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `InventoryBatchStockInServiceTest#managerCanBatchStockInAndOptionallyUpdateUnitCostAtomically` | `PASS` (Run #5) |
| `TC-000-044` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `CHEF` gọi `DELETE /api/v1/inventory/items/999999` bị chặn `403` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `RbacHardeningSecurityTest#inventoryReadBlocksStaffAndCashierAndAllowsChefManagerAdminAndDeleteIsAdminOnly`, `InventoryBatchStockInServiceTest#rejectsChefAttemptingToUpdateUnitCostWithoutLockingOrWriting` | `PASS` (Run #5) |
| `TC-000-045` | Playwright E2E (realtime) | Run #5, `2026-12-26`; tạo đơn `#733` trên `SV-02` khiến `SCR-11` cập nhật live `ĐANG CÓ KHÁCH` không reload — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderTableSyncServiceTest#recalcTableStatus_whenStatusChanges_evictsCacheAndPublishesEvent` | `PASS` (Run #5) |
| `TC-000-046` | Playwright E2E (realtime) | Run #5, `2026-12-26`; đặt đơn `#733` hộ bàn `SV-02` đẩy thẳng xuống bếp `SCR-12` (`305ms`) — [tc-000-033-kds-realtime.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-033-kds-realtime.png) | `PASS` (Run #5) |
| `TC-000-047` | CI Unit/Security + E2E | Run #5, `2026-12-26`; `npm test`: `frontendHardening.test.js#staff role hides payment and prepared actions on management interfaces` · `mvn verify`: `RbacHardeningSecurityTest` · Playwright `SCR-11` xác nhận `payButtonVisibleForStaff: false` — [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log), [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json); ghi chú script: nút `Chi tiết` nằm dưới viewport fold nên `hasDialog: false` | `PASS` (Run #5) |
| `TC-000-048` | Playwright E2E + API + CI | Run #5, `2026-12-26`; gộp `SV-02 + T2-02` (`sessionId=567`, `200`), thẻ bàn hiển thị `Bàn SV-02 + T2-02` (`6 khách / 10 chỗ`, `45.000 VND`) — [tc-000-048-table-merge.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-048-table-merge.png) · `TableMergeServiceTest#tablesAreLockedBeforeSessionsAndMemberships` | `PASS` (Run #5) |
| `TC-000-049` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `TableMergeServiceTest#tablesAreLockedBeforeSessionsAndMemberships`, `OrderTableSyncServiceTest#recalcTableStatus_withTableSession_syncsAllMemberTables` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-050` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `TableMergeServiceTest#concurrentDoubleMergeCreatesOneSessionAndRejectsTheStaleRequest`, `TableSessionControllerTest#merge_withAuthenticatedPrincipal_resolvesUserIdAndPassesToService` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-051` | API Guard + CI | Run #5, `2026-12-26`; hủy gộp khi còn đơn mở `#733` bị từ chối an toàn `400` đúng `BR-14` (`batch2-results.json`) · `mvn verify`: `TableSessionControllerTest#cancelMerge_delegatesToTableMergeService`, `RbacHardeningSecurityTest#staffAndManagerCanCloseEmptyTableSessionWhileChefCannot` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-052` | Playwright E2E + CI | Run #5, `2026-12-26`; tạo đơn mang về `#734` hiện trên `SCR-13`, không làm đổi trạng thái bàn `T2-02` (`tableUnchanged: true`), hỗ trợ `STAFF` mở `Chi tiết` (`Spec 016`) — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `OrderQueryServiceTest#getActiveTakeawayOrderByIdReturnsMappedResponseForActiveTakeawayStatuses` | `PASS` (Run #5) |
| `TC-000-053` | Playwright E2E (realtime) | Run #5, `2026-12-26`; yêu cầu `#100` (`SV-02`, `QA2 live request`) xuất hiện live trên `SCR-27` kèm đồng hồ chờ & ưu tiên chờ lâu nhất — [tc-000-053-service-req-scr27.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-053-service-req-scr27.png) | `PASS` (Run #5) |
| `TC-000-054` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `STAFF` claim `#100` (`200`), `CASHIER` claim trùng bị từ chối `409` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#claimRequestEnforcesSingleClaimAndReturnsClaimedByNameOnConflict` | `PASS` (Run #5) |
| `TC-000-055` | Playwright E2E + CI | Run #5, `2026-12-26`; `CHEF` mở `/admin/service-requests` bị chuyển về `/unauthorized` (`SCR-06`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CoreApiSecurityIntegrationTest#serviceRequestQueueAllowsStaffHierarchyAndBlocksChefAndAnonymous`, `WebSocketConfigTest#serviceRequestsTopicEnforcesStaffHierarchyAndBlocksChefAndAnonymous` | `PASS` (Run #5) |
| `TC-000-056` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `STAFF` hoàn tất yêu cầu `#100` (`resolve` → `200`) — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `TableServiceRequestServiceTest#resolveAndCancelEnforceAssigneeOrManagerPermission` | `PASS` (Run #5) |
| `TC-000-057` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `TableServiceRequestServiceTest#resolveAndCancelEnforceAssigneeOrManagerPermission` · `npm test`: `batchC1Fixes.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-058` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `OrderStatusServiceTest#cancelOrderClosesTableSessionAsCancelled` · `TableServiceRequestServiceTest` · `serviceRequests.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-069` | Playwright E2E + CI | Run #5, `2026-12-26`; `CASHIER` mở `/admin/history` (`SCR-14`) hiển thị danh sách `#734`, `#733`, `#732` kèm bộ lọc ngày/loại đơn/trạng thái — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `RbacHardeningSecurityTest#orderHistoryAndOrderByIdRestrictToManagerAndCashierWhileActiveRoutesRemainAccessibleToStaffAndChef` | `PASS` (Run #5) |
| `TC-000-070` | CI Unit/Service + E2E list | Run #5, `2026-12-26`; `npm test`: `invoiceGenerator.test.js`, `orderHistoryDates.test.js`, `wave2Hardening.test.js` (`OrderDetailsModal` thuế/phí/món hủy) + `SCR-14` đã verify trực quan nút xem chi tiết — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json); ghi chú script: selector click dòng thay vì nút mắt | `PASS` (Run #5) |
| `TC-000-071` | Playwright E2E + CI | Run #5, `2026-12-26`; `MANAGER` truy cập `/admin/menu` (`SCR-15`), `/admin/categories` (`SCR-16`), `/admin/combo` (`SCR-17`) `ok: true` · `mvn verify`: `MenuItemServiceTest` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json), [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-072` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `GeminiChatGatewayTest#disabledAiReturnsFriendlyNotice`, `SubscriptionFeatureInterceptorTest#enforcesProOperationsSuiteOnAiMenuDescriptionAndAiStaffQueryControllers` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-073` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `POST /api/v1/menu-items` giá `500` bị từ chối `400` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `wave2Hardening.test.js` (`combo min price` | `PASS` (Run #5) |
| `TC-000-074` | Playwright E2E + CI | Run #5, `2026-12-26`; `MANAGER` mở `/admin/voucher` (`SCR-19`) & `/admin/promotions` (`SCR-20`) `ok: true` · `mvn verify`: `PromotionServiceTest`, `DiscountCalculatorTest` · `npm test`: `promotion.test.js` | `PASS` (Run #5) |
| `TC-000-075` | Playwright E2E + CI | Run #5, `2026-12-26`; `MANAGER` mở `/admin/staffs` (`SCR-21`) `ok: true` · tạo & khóa đổi mật khẩu lần đầu cho 5 tài khoản `@example.test` hoạt động đúng — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `UserServiceTest` | `PASS` (Run #5) |
| `TC-000-076` | Playwright E2E + CI | Run #5, `2026-12-26`; `MANAGER` mở `/admin/dashboard` (`SCR-10`), `/admin/statistics/top-dishes` (`SCR-23`), `/admin/statistics/staff` (`SCR-24`) `ok: true` · `mvn verify`: `AnalyticsServiceTest`, `DailySummaryRefreshServiceTest` · `npm test`: `batchB2B3B4.test.js` | `PASS` (Run #5) |
| `TC-000-077` | CI Unit/Service | Run #5, `2026-12-26`; `mvn verify`: `AnalyticsServiceTest#invalidOrderIdReturnsEmptySummaryWithoutQueryingOperationalOrders`, `AiExecutiveInsightsServiceTest#rejectsReversedOrOverlyLongDateRangesWithEnglishErrorMessage` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-078` | Playwright E2E + CI (AI mock) | AI mock — Run #5, `2026-12-26`; `MANAGER` mở `/admin/statistics/revenue` (`SCR-22`) `ok: true` · `mvn verify`: `RbacHardeningSecurityTest#managerCanAccessRevenueAndForecastEndpointsWhileStaffAndCashierCannot`, `DailySummaryRefreshServiceTest` | `PASS` (Run #5) |
| `TC-000-079` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `RbacHardeningSecurityTest#managerCanAccessRevenueAndForecastEndpointsWhileStaffAndCashierCannot`, `AiExecutiveInsightsServiceTest#usesBilingualDeterministicFallbackWhenAiGatewayIsUnavailable` | `PASS` (Run #5) |
| `TC-000-080` | Playwright E2E + CI | Run #5, `2026-12-26`; `MANAGER` mở `/admin/settings` (`SCR-26`) chỉ thấy `1` tab cá nhân (`tabCountVisible: 1`), `npm test`: `designSystem.test.js`, `batchA3Fixes.test.js` — [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) | `PASS` (Run #5) |
| `TC-000-081` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `ADMIN` thấy đủ **8 tab** (`Thông tin quán`, `Thanh toán`, `Menu khách hàng`, `Vận hành`, `Hóa đơn`, `Thông báo`, `WiFi & QR`, `Cá nhân hóa`) trên `SCR-26` — [tc-000-081-admin-settings.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-081-admin-settings.png); `MANAGER` gọi `PUT /api/v1/settings` bị chặn `403` · `SystemSettingsServiceTest`; ghi chú script: regex `/wi-fi/i` lệch nhãn `WiFi & QR` | `PASS` (Run #5) |
| `TC-000-082` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiExecutiveInsightsServiceTest#returnsAiGeneratedExecutiveSummaryWhenGeminiReturnsValidJson`, `contextProviderAggregatesRevenueDeltaKitchenSlaServiceRequestsAndInventory` · `npm test`: `executiveInsights.test.js` | `PASS` (Run #5) |
| `TC-000-083` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiExecutiveInsightsServiceTest#usesBilingualDeterministicFallbackWhenAiGatewayIsUnavailable`, `rejectsReversedOrOverlyLongDateRangesWithEnglishErrorMessage` · `npm test`: `executiveInsights.test.js` | `PASS` (Run #5) |
| `TC-000-084` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `CoreApiSecurityIntegrationTest#executiveInsightsSummaryRestrictsAccessToManagerAndAdmin`, `AiQuotaServiceTest#executiveInsightsQuotaChecksMinuteAndDailyUserQuota` | `PASS` (Run #5) |
| `TC-000-085` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInventoryRestockServiceTest#projectsBomDemandAndMergesValidAiReasons` · `npm test`: `aiOperations.test.js` | `PASS` (Run #5) |
| `TC-000-086` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `npm test`: `aiOperations.test.js#aiRestockHelpers resolves live target and builds StockModal preset` | `PASS` (Run #5) |
| `TC-000-087` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInventoryRestockServiceTest#usesEnglishDeterministicFallbackWhenAiGatewayUnavailable`, `CoreApiSecurityIntegrationTest#inventoryAiEndpointsAllowChefManagerAdminAndRejectStaffAndCashier` | `PASS` (Run #5) |
| `TC-000-088` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiMerchandisingServiceTest#suggestCombosFiltersInvalidIdsClampsPriceAndDeduplicatesExistingCombos`, `suggestPromotionsClampsHoursDiscountAndWeekdays` | `PASS` (Run #5) |
| `TC-000-089` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `npm test`: `aiOperations.test.js#comboProposalToDraft and promotionProposalToDraft produce create drafts without id` | `PASS` (Run #5) |
| `TC-000-090` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `CoreApiSecurityIntegrationTest#merchandisingAiEndpointsRestrictAccessToManagerAndAdmin`, `AiMerchandisingServiceTest#suggestCombosFallsBackToCoOccurrencePairsWhenAiUnavailable` | `PASS` (Run #5) |
| `TC-000-094` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#computesFoodCostStatusThresholdsDeterministically` · `npm test`: `aiOperations.test.js#calculateLocalBomAnalysis evaluates NO_RECIPE, MISSING_COST, HEALTHY, WARNING, and CRITICAL` | `PASS` (Run #5) |
| `TC-000-095` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#stripsHallucinatedInventoryIdsAndHydratesLiveCosts` · `npm test`: `aiOperations.test.js#mapSuggestedItemsToRecipeRows normalizes AI recipe lines for form state` | `PASS` (Run #5) |
| `TC-000-096` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiRecipeAssistantServiceTest#usesBilingualFallbackWhenAiUnavailableAndMatchesKeywordOrSavedBom`, `PostgresFlywayAndDomainIT#flywayV1ToV126IndexesColumnWidthsAndCheckConstraintsAreEnforcedOnPostgres16` | `PASS` (Run #5) |
| `TC-000-097` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInvoiceOcrServiceTest#parsesVisionJsonConvertsUnitsFuzzyMatchesAndFlagsUnmatchedOrMismatch` · `npm test`: `invoiceOcr.test.js` | `PASS` (Run #5) |
| `TC-000-098` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `InventoryBatchStockInServiceTest#managerCanBatchStockInAndOptionallyUpdateUnitCostAtomically`, `rejectsChefAttemptingToUpdateUnitCostWithoutLockingOrWriting` · `npm test`: `invoiceOcr.test.js` | `PASS` (Run #5) |
| `TC-000-099` | CI (AI mock) | AI mock — Run #5 CI, `2026-12-26`; `mvn verify`: `AiInvoiceOcrServiceTest#rejectsInvalidImageFileBeforeCallingGateway`, `returnsBilingualFallbackWhenVisionGatewayIsDisabled`, `CoreApiSecurityIntegrationTest#invoiceOcrRestrictsAccessToChefManagerAndAdminAndChecksQuota` · `npm test`: `invoiceOcr.test.js` | `PASS` (Run #5) |
| `TC-000-100` | CI Unit/Service | Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionServiceTest#activateTrialEnablesProOnceAndRejectsSecondAttempt` · `npm test`: `subscription.test.js` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-101` | CI Unit/Service (Mock webhook) | Mock webhook `OQ-17` — Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionServiceTest#createCheckoutIsIdempotentAndCancelsOnGatewayFailure`, `webhookIgnoresDiningOrderCodesAndSettlesSubscriptionIdempotentlyWithSequentialExtension`, `PayosWebhookControllerTest#routesSubscriptionOrderCodeToSubscriptionPortWithoutCallingOrderPaymentService` | `PASS` (Run #5) |
| `TC-000-102` | Playwright E2E + API + CI | Run #5, `2026-12-26`; `MANAGER` mở `/admin/billing` (`SCR-28`) thấy chế độ chỉ xem, nút nâng cấp bị khóa, `POST /api/v1/subscription/trial` bị chặn `403` — [batch2-results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) · `CoreApiSecurityIntegrationTest#subscriptionEndpointsEnforceSelfManagerAndAdminRbac` | `PASS` (Run #5) |
| `TC-000-105` | Playwright E2E + CI | Run #5, `2026-12-26`; `node scripts/qa_e2e_baseline_batch2.js` → lọc khu vực, tìm kiếm không dấu `tang 2`, ưu tiên bàn cần xử lý, chế độ **Sơ đồ gọn** — [tc-000-105-table-zones-compact.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-105-table-zones-compact.png) · `DiningTableServiceTest#createAndUpdateNormalizeAreaAndReturnItInResponse`, `tableBoardFilters.test.js` | `PASS` (Run #5) |
| `TC-000-106` | Testcontainers PG16 IT | Run #5, `2026-12-26`; `mvn verify`: `PostgresFlywayAndDomainIT#concurrentOrderReservationForLastPortionAllowsExactlyOneAndPreventsNegativeStock` — 2 luồng tranh chấp 1 phần cuối trên **PostgreSQL 16 thật**, đúng 1 thành công, 1 từ chối, tồn khả dụng `0.000`, `available=false`, `1` dòng `RESERVED` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-107` | CI Unit/Service (Mock webhook) | Mock webhook `OQ-17` — Run #5 CI, `2026-12-26`; `mvn verify`: `PayosGatewayTest#verifyWebhookAlwaysVerifiesSignatureEvenForZeroOrderCode`, `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PayosWebhookControllerTest#returnsOkNoOpWhenGatewayIgnoresNonSuccessOrTestWebhook` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
| `TC-000-108` | CI Unit/Service | Run #5 CI, `2026-12-26`; `mvn verify`: `SubscriptionFeatureInterceptorTest#enforcesMethodLevelAndClassLevelAnnotationsAndSkipsUnannotatedHandlers`, `enforcesProOperationsSuiteOnAiMenuDescriptionAndAiStaffQueryControllers`, `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits` — [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | `PASS` (Run #5) |
