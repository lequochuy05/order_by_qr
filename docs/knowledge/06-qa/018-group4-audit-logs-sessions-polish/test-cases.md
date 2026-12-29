# Test Cases — `018-group4-audit-logs-sessions-polish` (Phiên đăng nhập đa thiết bị, thu hồi phiên & phân quyền cấu hình)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002`, `US-004`, `US-018`, `US-024`) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-03`, `BR-04`, `BR-19`, `BR-22`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-02`, `SCR-04`, `SCR-05`, `SCR-06`, `SCR-11`, `SCR-21`, `SCR-26`) · [spec.md](../../05-specs/018-group4-audit-logs-sessions-polish/spec.md)
> **Dữ liệu kiểm thử tham chiếu:** [test-data.md](../000-baseline/test-data.md) (`TD-ACC-01..06`, `TD-TBL-01`, `TD-MAIL-01`)
> **Trạng thái cổng:** ✅ **GATE 3 — ĐÃ DUYỆT (`4/4` TC `Approved`)** bởi **Lê Quốc Huy** (`2026-12-29`) · 🛑 **GATE 4 — CHỜ XÁC NHẬN** ([test-report.md](./test-report.md): `2 PASS` · `2 FAIL` [`BUG-004`, `BUG-005`] · `0 BLOCKED`).

## Lưu ý phạm vi & nguyên tắc chống bịa

- Các Test Case dưới đây **chỉ** kiểm thử các hành vi đã có nguồn `US-* (AC #n)` và `BR-*` hợp lệ tại tầng `03-ba/`.
- Các hành vi mới của **Spec 018** (Nhật ký kiểm toán bảo mật, giao diện quản lý/thu hồi từng phiên thiết bị từ xa, Chủ quán thu hồi phiên nhân sự khác không cần khóa tài khoản, ẩn mật khẩu Wi-Fi với vai trò Bếp, bắt buộc `https://` cho đường dẫn logo và các chi tiết hardening hạ tầng) **chưa được đồng bộ vào `03-ba/` và `02-design/`**, nên được tách riêng tại mục **Danh mục hành vi thiếu nguồn ở `03-ba` (`OQ-018-01..06`)** bên dưới và **không** tự bịa thành test case.
- Chi tiết kỹ thuật (endpoint, tên bảng/cột, tên lớp test, script) chỉ nằm trong mục **Automation Mapping** cuối file.

---

## Nhóm 1 — Vòng đời & thu hồi phiên đăng nhập đa thiết bị (`US-002`, `US-004`, `BR-03`)

### TC-018-001: Đăng nhập đa thiết bị độc lập (tối đa 10 phiên) & đăng xuất chỉ thu hồi thiết bị hiện tại
- **Loại:** Happy / Edge
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #5) · `BR-03` · `SCR-02`, `SCR-11` · `F6.4` · `PER-02..06`
- **Điều kiện tiên quyết:** Tài khoản nhân sự (`TD-ACC-02` hoặc `TD-ACC-05`) đang hoạt động, có thể mở nhiều trình duyệt/thiết bị độc lập.
- **Các bước:**
  1. Đăng nhập cùng tài khoản trên Thiết bị 1 và Thiết bị 2 (giữ trong giới hạn tối đa **10 phiên thiết bị** cùng lúc).
  2. Kiểm tra cả 2 thiết bị đều thao tác bình thường trong không gian vai trò.
  3. Tại Thiết bị 1, bấm **Đăng xuất**, sau đó thử tiếp tục thao tác bằng phiên cũ của Thiết bị 1.
  4. Tại Thiết bị 2, thực hiện làm mới dữ liệu và thao tác tiếp.
- **Kết quả mong đợi:**
  - Thiết bị 2 đăng nhập không làm đá văng phiên Thiết bị 1 (hỗ trợ đa thiết bị tối đa **10 phiên**).
  - Sau khi Thiết bị 1 bấm **Đăng xuất**, chỉ phiên của Thiết bị 1 mất hiệu lực và bị từ chối mọi thao tác tiếp theo; phiên trên Thiết bị 2 vẫn hoạt động bình thường. *(Nguồn: US-002 AC#5 / BR-03)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** FAIL — **`BUG-004` (Major)** *(2026-12-29, commit `7804a40`, local API + Redis DB 15: khi 2 thiết bị đăng nhập cùng giây `iat=1798525065`, cả 2 nhận **cùng chuỗi Access Token** thiếu `jti` (`sameAccessTokenIssued=true`, `d1HasJti=false`, `d2HasJti=false`). Sau khi Thiết bị 1 đăng xuất (`200`), Thiết bị 2 bị từ chối Access Token (`d2MeAfter=401`) dù Refresh Cookie Thiết bị 2 vẫn sống (`200`). Ngược lại khi đăng nhập cách nhau 2s (`iat` khác nhau), Thiết bị 2 không bị ảnh hưởng (`d2MeAfter=200`, `d2RefreshAfter=200`) — [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) · [test-report.md](./test-report.md#bug-004))*

### TC-018-002: Đổi mật khẩu, đặt lại mật khẩu hoặc khóa tài khoản thu hồi toàn bộ phiên trên mọi thiết bị
- **Loại:** Edge / Validation
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #5), `US-004` (AC #2, AC #3) · `BR-03` · `SCR-02`, `SCR-04`, `SCR-21`, `SCR-26` · `F6.4` · `PER-02..06`
- **Điều kiện tiên quyết:** Tài khoản nhân sự (`TD-ACC-02`) đang đăng nhập đồng thời trên Thiết bị 1 và Thiết bị 2; tài khoản quản trị (`TD-ACC-06`) và hộp thư giả lập (`TD-MAIL-01`) sẵn sàng.
- **Các bước:**
  1. **Kịch bản A (Đổi mật khẩu tại `SCR-26`):** Thực hiện đổi mật khẩu (bao gồm trường hợp bắt buộc đổi mật khẩu lần đầu) trên Thiết bị 1 → kiểm tra trạng thái phiên trên cả Thiết bị 1 và Thiết bị 2.
  2. **Kịch bản B (Đặt lại mật khẩu tại `SCR-04`):** Đăng nhập lại trên 2 thiết bị, hoàn tất đặt lại mật khẩu qua liên kết email hợp lệ từ `TD-MAIL-01` → kiểm tra phiên cũ trên cả 2 thiết bị.
  3. **Kịch bản C (Khóa/ngưng hoạt động tài khoản tại `SCR-21`):** Đăng nhập lại trên 2 thiết bị, dùng `TD-ACC-06` khóa hoặc ngưng hoạt động tài khoản `TD-ACC-02` → kiểm tra phiên đang mở trên cả 2 thiết bị.
- **Kết quả mong đợi:** Trong cả 3 kịch bản, **toàn bộ phiên đăng nhập trên mọi thiết bị** lập tức bị thu hồi hiệu lực, mọi yêu cầu tiếp theo bằng phiên cũ bị từ chối và người dùng được điều hướng về màn hình đăng nhập `SCR-02`; riêng sau khi đổi mật khẩu bắt buộc lần đầu, tài khoản đăng nhập lại được bằng mật khẩu mới. *(Nguồn: US-002 AC#5, US-004 AC#2, AC#3 / BR-03)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** FAIL — **`BUG-005` (Major)** *(2026-12-29, commit `7804a40`, local API + mock SMTP: khi đổi mật khẩu ngay trong cùng giây đăng nhập (`A1`, `iat=1798525131`) hoặc đặt lại mật khẩu qua email ngay trong cùng giây đăng nhập (`B1`, `iat=1798525197`), Refresh Cookie cũ đã bị thu hồi (`401`) nhưng **Access Token cũ vẫn trả `200`** (`dev1MeAfter=200`, `dev2MeAfter=200`). Khi chờ 2s sau đăng nhập (`A2`) hoặc khi ngưng hoạt động tài khoản (`C`), cả Access Token lẫn Refresh Cookie đều bị thu hồi (`401`) — [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) · [test-report.md](./test-report.md#bug-005))*

---

## Nhóm 2 — Phân quyền truy cập, bảo vệ xác thực & ẩn cấu hình nội bộ (`US-002`, `US-018`, `US-024`, `BR-04`, `BR-19`, `BR-22`)

### TC-018-003: Từ chối truy cập thiếu xác thực, chặn vai trò khác sửa 7 tab cấu hình & bảo vệ Chủ quán cuối cùng
- **Loại:** Permission
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #3, AC #4), `US-024` (AC #2) · `BR-04`, `BR-22` · `SCR-02`, `SCR-06`, `SCR-21`, `SCR-26` · `F6.4`, `F6.5` · `PER-01..06`
- **Điều kiện tiên quyết:** Có tài khoản đại diện các vai trò (`TD-ACC-02..06`) và bối cảnh người dùng chưa đăng nhập (`TD-ACC-01`).
- **Các bước:**
  1. Gửi yêu cầu truy cập các màn hình/tác vụ nội bộ khi chưa đăng nhập hoặc thiếu thông tin xác thực hợp lệ.
  2. Đăng nhập bằng các vai trò `PER-02..05` và thử xem/cập nhật 7 tab cấu hình hệ thống trên `SCR-26` (gồm gửi yêu cầu sửa cấu hình hệ thống trực tiếp).
  3. Đăng nhập bằng `PER-06 (Admin)` trên `SCR-21` và thử tự hạ quyền, tự vô hiệu hóa chính mình hoặc khóa tài khoản Chủ quán đang hoạt động cuối cùng.
- **Kết quả mong đợi:**
  - Yêu cầu chưa xác thực bị từ chối nhất quán với thông báo không lộ chi tiết nội bộ.
  - Các vai trò `PER-02..05` không được chỉnh sửa 7 tab cấu hình hệ thống độc quyền của `PER-06` và bị chặn quyền nếu cố gửi yêu cầu sửa.
  - `PER-06` không thể tự hạ quyền, tự vô hiệu hóa hoặc khóa Chủ quán đang hoạt động cuối cùng (`SCR-21` chặn và hiển thị thông báo bảo vệ quyền quản trị tối thiểu). *(Nguồn: US-002 AC#3, AC#4, US-024 AC#2 / BR-04, BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local API: truy cập ẩn danh trả JSON `401` (`UNAUTHORIZED`, `details: {}`, không lộ chi tiết nội bộ); `STAFF`/`CHEF`/`CASHIER`/`MANAGER` gọi sửa cấu hình hệ thống đều bị chặn `403`; `ADMIN` tự hạ quyền (`403`), tự vô hiệu hóa (`403`), tự xóa (`400`) đều bị chặn; `CoreApiSecurityIntegrationTest` `13/13`, `RbacHardeningSecurityTest` `6/6`, `UserServiceTest` `14/14` — [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json))*

### TC-018-004: Cấu hình công khai trả ra `SCR-05` đồng bộ đúng cờ dành cho khách & không lộ thông tin nội bộ
- **Loại:** Permission / Validation
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2, AC #3), `US-018` (AC #1) · `BR-19`, `BR-22` · `SCR-05`, `SCR-26` · `F3.2`, `F6.5` · `PER-01`, `PER-06`
- **Điều kiện tiên quyết:** Tài khoản Chủ nhà hàng (`TD-ACC-06`) và một bàn hợp lệ (`TD-TBL-01`) để mở màn hình thực khách `SCR-05`.
- **Các bước:**
  1. `PER-06` mở `SCR-26`, bật/tắt tùy chọn *Cho phép khách tự thanh toán tại bàn* và công tắc widget thời tiết rồi lưu.
  2. Mở màn hình thực khách `SCR-05` của bàn `TD-TBL-01` và kiểm tra thông tin cấu hình công khai được tải về.
- **Kết quả mong đợi:** Trạng thái *Cho phép khách tự thanh toán tại bàn* và trạng thái bật/tắt widget thời tiết đồng bộ tức thời sang `SCR-05` (mặc định tự thanh toán tắt khi chưa bật), đồng thời dữ liệu công khai không tiết lộ tọa độ chính xác hay các cấu hình bảo mật nội bộ của nhà hàng. *(Nguồn: US-024 AC#2, AC#3, US-018 AC#1 / BR-19, BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local API: cấu hình công khai trả đúng `showWeatherWidget` & `customerSelfCheckoutEnabled` đồng bộ tức thời khi `ADMIN` bật/tắt (`200`), `leakedKeys=[]` (không lộ `weatherLatitude`, `weatherLongitude`, `weatherLocationName`, `wifiPassword` hay 7 cờ vận hành nội bộ); `Group4SecurityHardeningTest` `3/3` — [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json))*

---

## Ma trận bao phủ (`US/AC → TC`)

| User Story | Ưu tiên | AC có nguồn ở `03-ba` được phủ | TC ánh xạ |
|---|---|---|---|
| `US-002` | P0 | AC #3, AC #4, AC #5 | `TC-018-001`, `TC-018-002`, `TC-018-003` |
| `US-004` | P1 | AC #2, AC #3 | `TC-018-002` |
| `US-018` | P0 | AC #1 | `TC-018-004` |
| `US-024` | P1 | AC #2, AC #3 | `TC-018-003`, `TC-018-004` |

**Tổng:** `4` TC (`P0`: `3`, `P1`: `1`, `P2`: `0`) · **Trạng thái:** `4/4` `Approved` (`2026-12-29`) · **Kết quả chạy:** `2` `PASS` · `2` `FAIL` (`BUG-004`, `BUG-005`) · `0` `BLOCKED` ([test-report.md](./test-report.md)).

---

## Danh mục hành vi của Spec 018 thiếu nguồn ở `03-ba` (Chưa viết TC — Open Questions)

> Theo nguyên tắc chống bịa của `qa-test-design`, các hành vi sau hiện mới chỉ xuất hiện ở `04-tech/SYSTEM_DESIGN.md` và `05-specs/018-group4-audit-logs-sessions-polish/spec.md`, **chưa có `US-*` / `BR-*` / `AC` ở `03-ba/` (hoặc mô tả màn hình ở `02-design/`)**. Cần chạy `ba-prd` / `ba-user-story` (qua Change Proposal trình chủ dự án duyệt) trước khi viết thành Test Case:

| Mã | Hành vi trong Spec 018 | Tình trạng nguồn hiện tại | Đề xuất bổ sung nguồn |
|---|---|---|---|
| `OQ-018-01` | **Nhật ký kiểm toán bảo mật** (chỉ ghi thêm không xóa/sửa, không lưu mật khẩu/mã OTP/token, giao diện xem phân trang **24 dòng** & lọc theo loại sự kiện / mức độ / email người thực hiện trên `SCR-26`, chỉ `PER-06` được xem và chặn `PER-01..05`) | **Thiếu nguồn ở `03-ba` và `02-design`** | Bổ sung `BR-*`, `US-*` và mô tả vùng Security Audit trên `SCR-26` |
| `OQ-018-02` | **Giao diện xem danh sách phiên thiết bị đang đăng nhập** (IP, thiết bị/trình duyệt, thời điểm tạo/làm mới), **tự thu hồi từng phiên lẻ** và nút **"Đăng xuất các thiết bị khác"** trên `SCR-26` | **Thiếu nguồn ở `03-ba` và `02-design`** (`BR-03` & `US-002 AC5` mới chỉ nói đăng nhập đa thiết bị và nút đăng xuất hiện tại) | Bổ sung vào `BR-03`, `US-002` (hoặc US mới) và `SCR-26` |
| `OQ-018-03` | `PER-06 (Admin)` **thu hồi toàn bộ phiên đăng nhập của nhân sự khác** mà không cần khóa tài khoản, đồng thời chặn `PER-02..05` thu hồi phiên của người khác | **Thiếu nguồn ở `03-ba` và `02-design`** (`BR-03` mới chỉ nói khóa/ngưng tài khoản thu hồi toàn bộ phiên) | Bổ sung vào `BR-03`, `BR-04`, `US-002` và `SCR-26`/`SCR-21` |
| `OQ-018-04` | **Ẩn mật khẩu Wi-Fi quán riêng với vai trò Bếp (`PER-03`)**, chỉ hiển thị cho `PER-02 (Staff)` trở lên | **Thiếu nguồn ở `03-ba`** | Bổ sung vào `BR-04` / `BR-22` và `US-024` |
| `OQ-018-05` | Bắt buộc giao thức **`https://`** cho đường dẫn logo quán (từ chối `http://` hoặc định dạng không an toàn) | **Thiếu nguồn ở `03-ba`** (`BR-22` / `PRD` mới nhắc định dạng & dung lượng tải ảnh) | Bổ sung vào `BR-22` & `US-024 AC2` |
| `OQ-018-06` | Các chi tiết hardening kỹ thuật (`fail-closed` khi Redis lỗi + alert log 60s, chặn `\` trong đường dẫn trả về PayOS, allowlist `*.payos.vn`, gỡ inline print script ở hóa đơn, trả JSON `401` trực tiếp, cố định `search_path` cho 4 hàm PL/pgSQL) | Thuần kỹ thuật (`04-tech`), **không phải AC nghiệp vụ `03-ba`** | Kiểm chứng qua security/integration test ở `04-tech` / CI |

---

## Automation Mapping *(chỉ nêu ánh xạ kỹ thuật sẵn có trong repo — chưa chạy trong lượt này)*

| TC | Kiểm thử tự động liên quan sẵn có trong repo |
|---|---|
| `TC-018-001` | `RedisAuthAndConcurrencyIT`, `RefreshTokenServiceTest`, `ActiveSessionsServiceTest` |
| `TC-018-002` | `RefreshTokenServiceTest`, `CurrentUserServiceTest`, `UserServiceTest`, `PasswordResetServiceTest` |
| `TC-018-003` | `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest`, `UserServiceTest`, `Group4SecurityHardeningTest`, `SystemSettingsServiceTest` |
| `TC-018-004` | `Group4SecurityHardeningTest`, `SystemSettingsServiceTest`, `frontend/tests/unit/group4SecurityHardening.test.js` |
| *(Tham chiếu kỹ thuật ngoài `03-ba`, phục vụ khi bổ sung AC cho `OQ-018-01..06`)* | `SecurityAuditLogServiceTest`, `TokenBlacklistServiceTest`, `JwtAuthFilterTest`, `ActiveSessionsServiceTest`, `Group4SecurityHardeningTest`, `frontend/tests/unit/group4SecurityHardening.test.js` |
