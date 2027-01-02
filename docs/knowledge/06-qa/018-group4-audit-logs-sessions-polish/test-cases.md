# Test Cases — `018-group4-audit-logs-sessions-polish` (Phiên đăng nhập đa thiết bị, thu hồi phiên & phân quyền cấu hình)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002`, `US-004`, `US-018`, `US-024`) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-03`, `BR-04`, `BR-19`, `BR-22`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-02`, `SCR-04`, `SCR-05`, `SCR-06`, `SCR-11`, `SCR-21`, `SCR-26`) · [spec.md](../../05-specs/018-group4-audit-logs-sessions-polish/spec.md)
> **Dữ liệu kiểm thử tham chiếu:** [test-data.md](../000-baseline/test-data.md) (`TD-ACC-01..06`, `TD-TBL-01`, `TD-MAIL-01`)
> **Trạng thái cổng:** ✅ **GATE 3 & GATE 4 ĐÃ ĐÓNG (`8/8 PASS` — `TC-018-001..004` Run #2 + `TC-018-005..008` Run #3 mở rộng, `BUG-004`/`BUG-005` `Verified`)** bởi **Lê Quốc Huy** (`2027-01-02`).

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
- **Kết quả chạy:** PASS — *(Run #2, `2026-12-31`, commit `f6fad29` — **`BUG-004 Verified`**: 2 thiết bị đăng nhập cùng giây đều nhận `jti` riêng; Thiết bị 1 đăng xuất → `401/401`, Thiết bị 2 vẫn `200/200` — [e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json) · [test-report.md](./test-report.md#bug-004))*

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
- **Kết quả chạy:** PASS — *(Run #2, `2026-12-31`, commit `f6fad29` — **`BUG-005 Verified`**: đổi mật khẩu cùng giây (`A1`), đặt lại mật khẩu qua email cùng giây (`B1`) và khóa/ngưng tài khoản (`C`) đều thu hồi tức thời cả Access Token & Refresh Cookie (`401/401`) — [e2e-results-run2.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results-run2.json) · [test-report.md](./test-report.md#bug-005))*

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

## Nhóm mở rộng — Quản lý phiên thiết bị, Admin thu hồi phiên, ẩn Wi-Fi & HTTPS Logo *(Đã đóng Gate 4 `2027-01-02`)*

### TC-018-005: Xem danh sách phiên thiết bị đang hoạt động, tự thu hồi 1 phiên & "Đăng xuất các thiết bị khác"
- **Loại:** Happy / Edge
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #6) · `BR-03` · `SCR-26` · `F6.4` · `PER-02..06`
- **Điều kiện tiên quyết:** Tài khoản `TD-ACC-05` đăng nhập đồng thời trên 3 thiết bị/phiên trình duyệt (`TD-18-SESS-01`).
- **Các bước:**
  1. Trên Thiết bị 1, mở mục *Phiên đăng nhập đang hoạt động* tại `SCR-26`.
  2. Kiểm tra danh sách hiển thị đầy đủ 3 phiên (IP, trình duyệt, thời gian tạo/làm mới).
  3. Bấm thu hồi riêng phiên Thiết bị 2 → thử thao tác lại trên Thiết bị 2 và Thiết bị 1/3.
  4. Bấm *"Đăng xuất các thiết bị khác"* trên Thiết bị 1 → thử thao tác lại trên Thiết bị 3 và Thiết bị 1.
- **Kết quả mong đợi:** Thu hồi lẻ chỉ làm Thiết bị 2 mất hiệu lực; *"Đăng xuất các thiết bị khác"* làm Thiết bị 3 mất hiệu lực ngay trong khi phiên Thiết bị 1 vẫn hoạt động bình thường. *(Nguồn: US-002 AC#6 / BR-03)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: liệt kê `7` phiên hoạt động; thu hồi lẻ phiên Thiết bị 2 `200` → refresh Thiết bị 2 `401` trong khi Thiết bị 3 vẫn `200`; bấm thu hồi thiết bị khác `200` → Thiết bị 3 `401`, Thiết bị 1 vẫn `200` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

### TC-018-006: Chủ quán thu hồi toàn bộ phiên của nhân sự khác trên `SCR-21` không khóa tài khoản; chặn `PER-02..05` và chính mình
- **Loại:** Permission / Happy
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-002` (AC #7), `US-021` (AC #3) · `BR-03`, `BR-04` · `SCR-21` · `F6.4` · `PER-02..06`
- **Điều kiện tiên quyết:** `TD-ACC-02` đang đăng nhập trên 2 thiết bị; `TD-ACC-05` (`MANAGER`) và `TD-ACC-06` (`ADMIN`) sẵn sàng (`TD-18-SESS-01`).
- **Các bước:**
  1. Đăng nhập `PER-05 (Manager)` vào `SCR-21`: kiểm tra nút *"Thu hồi toàn bộ phiên"* bị ẩn và thử gửi yêu cầu trực tiếp.
  2. Đăng nhập `PER-06 (Admin)` vào `SCR-21`: kiểm tra nút ẩn trên chính thẻ tài khoản của mình.
  3. Trên thẻ `TD-ACC-02`, bấm *"Thu hồi toàn bộ phiên"* và xác nhận.
  4. Thử thao tác tiếp trên cả 2 thiết bị cũ của `TD-ACC-02`, sau đó đăng nhập lại bằng mật khẩu đúng của `TD-ACC-02`.
- **Kết quả mong đợi:** `PER-05` (và `PER-02..04`) bị ẩn nút và chặn quyền; mọi phiên cũ của `TD-ACC-02` mất hiệu lực tức thì (kể cả kết nối trực tiếp đang mở), nhưng tài khoản **không** bị khóa và đăng nhập lại bình thường. *(Nguồn: US-002 AC#7, US-021 AC#3 / BR-03, BR-04)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `MANAGER` bị từ chối `403`; `ADMIN` thu hồi toàn bộ phiên của `STAFF` `200` → cả 2 phiên cũ + refresh cookie trả `401`, tài khoản không bị khóa và đăng nhập lại `200` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

### TC-018-007: Ẩn mật khẩu Wi-Fi quán riêng với vai trò Bếp (`PER-03`), hiển thị cho `PER-02` trở lên
- **Loại:** Permission
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2) · `BR-04`, `BR-22` · `SCR-26` · `F6.5` · `PER-02..06`
- **Điều kiện tiên quyết:** Quán đã cấu hình mật khẩu Wi-Fi (`TD-ACC-06`).
- **Các bước:**
  1. Đọc thông tin cài đặt quán khi đăng nhập bằng `PER-03 (Chef)`.
  2. Đọc lại bằng `PER-02 (Staff)`, `PER-04 (Cashier)`, `PER-05 (Manager)` và `PER-06 (Admin)`.
- **Kết quả mong đợi:** Vai trò `PER-03 (Chef)` không nhận được mật khẩu Wi-Fi quán; các vai trò từ `PER-02` trở lên nhận đúng thông tin theo quyền. *(Nguồn: US-024 AC#2 / BR-04, BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `CHEF` nhận `wifiPassword=null`, còn `STAFF`/`CASHIER`/`MANAGER` nhận đúng giá trị theo quyền — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

### TC-018-008: Đường dẫn logo quán bắt buộc giao thức `https://`
- **Loại:** Validation
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2) · `BR-22` · `SCR-26` · `F6.5` · `PER-06`
- **Điều kiện tiên quyết:** `TD-ACC-06` mở tab thông tin/thương hiệu tại `SCR-26`.
- **Các bước:**
  1. Thử lưu đường dẫn logo dùng `http://` hoặc giao thức không an toàn (vd. `javascript:`).
  2. Lưu đường dẫn logo hợp lệ bắt đầu bằng `https://`.
- **Kết quả mong đợi:** Các đường dẫn không phải `https://` bị từ chối rõ ràng và giữ nguyên logo cũ; đường dẫn `https://` hợp lệ được lưu và đồng bộ. *(Nguồn: US-024 AC#2 / BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: từ chối `http://` (`400`) và `javascript:` (`400`), giữ nguyên logo `https://cdn.example.test/logo.png` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

| User Story | Ưu tiên | AC có nguồn ở `03-ba` được phủ | TC ánh xạ |
|---|---|---|---|
| `US-002` | P0 | AC #3, AC #4, AC #5, AC #6 (phiên thiết bị), AC #7 (Admin thu hồi phiên) | `TC-018-001`, `TC-018-002`, `TC-018-003`, `TC-018-005` *(Draft)*, `TC-018-006` *(Draft)* |
| `US-004` | P1 | AC #2, AC #3 | `TC-018-002` |
| `US-018` | P0 | AC #1 | `TC-018-004` |
| `US-021` | P1 | AC #3 (thu hồi phiên trên `SCR-21`) | `TC-018-006` *(Draft)* |
| `US-024` | P1 | AC #2 (RBAC, ẩn Wi-Fi `CHEF`, `https://` logo), AC #3 | `TC-018-003`, `TC-018-004`, `TC-018-007` *(Draft)*, `TC-018-008` *(Draft)* |

**Tổng:** `8` TC (`P0`: `5`, `P1`: `3`, `P2`: `0`) · **Gốc:** `4/4` `Approved` & **`PASS` (Run #2, Gate 4 đóng `2026-12-31`)** · **Mở rộng:** `4/4` `Approved` & **`PASS` (Run #3, Gate 4 đóng `2027-01-02`, tổng `8/8 PASS`)**.

---

## Tình trạng `OQ-018-01..06` *(Đã khép `OQ-018-01..05` ngày `2027-01-02`)*

| Mã | Hành vi trong Spec 018 | Trạng thái | Ánh xạ |
|---|---|---|---|
| `OQ-018-01` | **Nhật ký kiểm toán bảo mật** trên `SCR-26` (chỉ `PER-06`, tải nối tiếp `25`/lượt) | ✅ Đã bổ sung `BR-04`, `BR-39`, `US-024 AC#4`, `SCR-26` | `TC-022-007` (`Draft` tại `06-qa/022-*`) |
| `OQ-018-02` | **Giao diện xem danh sách phiên thiết bị**, tự thu hồi lẻ & **"Đăng xuất các thiết bị khác"** | ✅ Đã bổ sung `BR-03`, `US-002 AC#6`, `SCR-26` | `TC-018-005` (`Draft`) |
| `OQ-018-03` | `PER-06` **thu hồi toàn bộ phiên nhân sự khác** không khóa tài khoản (`SCR-21`) | ✅ Đã bổ sung `BR-03`, `BR-04`, `US-002 AC#7`, `US-021 AC#3`, `SCR-21` | `TC-018-006` (`Draft`) |
| `OQ-018-04` | **Ẩn mật khẩu Wi-Fi quán riêng với `PER-03 (Chef)`** | ✅ Đã bổ sung `BR-04`, `BR-22`, `US-024 AC#2` | `TC-018-007` (`Draft`) |
| `OQ-018-05` | Bắt buộc giao thức **`https://`** cho đường dẫn logo quán | ✅ Đã bổ sung `BR-22`, `US-024 AC#2` | `TC-018-008` (`Draft`) |
| `OQ-018-06` | Các chi tiết hardening kỹ thuật (`fail-closed` Redis, allowlist `*.payos.vn`, JSON `401`, `search_path`) | ℹ️ Thuần kỹ thuật (`04-tech`) | Kiểm chứng qua security/integration CI |

---

## Automation Mapping

| TC | Kiểm thử tự động liên quan sẵn có trong repo |
|---|---|
| `TC-018-001` | `RedisAuthAndConcurrencyIT`, `RefreshTokenServiceTest`, `ActiveSessionsServiceTest` |
| `TC-018-002` | `RefreshTokenServiceTest`, `CurrentUserServiceTest`, `UserServiceTest`, `PasswordResetServiceTest` |
| `TC-018-003` | `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest`, `UserServiceTest`, `Group4SecurityHardeningTest`, `SystemSettingsServiceTest` |
| `TC-018-004` | `Group4SecurityHardeningTest`, `SystemSettingsServiceTest`, `frontend/tests/unit/group4SecurityHardening.test.js` |
| `TC-018-005` | `ActiveSessionsServiceTest`, `RedisAuthAndConcurrencyIT` |
| `TC-018-006` | `AdminSessionRevocationService`, `WebSocketSessionRegistry`, `frontend/tests/unit/staffSessionRevocation.test.js` |
| `TC-018-007` | `SystemSettingsResponseTest`, `SystemSettingsController` |
| `TC-018-008` | `SystemSettingsUpdateRequestTest`, `SystemSettingsServiceTest` |
