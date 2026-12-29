# Test Cases — `019-weather-settings-and-map` (Cấu hình vị trí quán, bản đồ tương tác & widget thời tiết — `US-024 AC3`)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-024` AC #1, #2, #3) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-04`, `BR-20`, `BR-22`, `BR-24`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-05`, `SCR-26`) · [spec.md](../../05-specs/019-weather-settings-and-map/spec.md)
> **Dữ liệu kiểm thử tham chiếu:** [test-data.md](../000-baseline/test-data.md) (`TD-ACC-01..06`, `TD-TBL-01`)
> **Trạng thái cổng:** ✅ **GATE 3 — ĐÃ DUYỆT (`7/7` TC `Approved`)** bởi **Lê Quốc Huy** (`2026-12-29`) · 🛑 **GATE 4 — CHỜ XÁC NHẬN** ([test-report.md](./test-report.md): `7/7 PASS` · `0 FAIL` · `0 BLOCKED`).

## Lưu ý phạm vi & nguyên tắc chống bịa

- Spec `019` đã được đồng bộ đầy đủ vào `03-ba/` (`US-024 AC3`, `BR-22`) và `02-design/` (`SCR-05`, `SCR-26`), đủ căn cứ sinh trọn bộ `7` Test Case hành vi bên dưới.
- Một số thông số vận hành/hạ tầng mới chỉ ghi ở `04-tech/` / `05-specs/019` (giới hạn tần suất tìm kiếm địa chỉ `30 lần/phút`, giới hạn `100` ký tự tên vị trí, cache thời tiết `30` phút & fallback nguồn thời tiết thứ hai) được tách riêng tại mục **Danh mục hành vi thiếu nguồn ở `03-ba` (`OQ-019-01..02`)**.
- Chi tiết kỹ thuật (endpoint, tên lớp test, tên thư viện, script) chỉ nằm trong mục **Automation Mapping** cuối file.

---

## Nhóm 1 — Hành vi mặc định, thiết lập vị trí & đồng bộ `SCR-26` → `SCR-05` (`US-024 AC2, AC3`, `BR-20`, `BR-22`)

### TC-019-001: Widget thời tiết mặc định TẮT; khi tắt hoặc thiếu tọa độ thì `SCR-05` hiển thị lời chào mặc định
- **Loại:** Happy / UI-State
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #3) · `BR-20`, `BR-22` · `SCR-26`, `SCR-05` · `F1.2`, `F6.5` · `PER-06`, `PER-01`
- **Điều kiện tiên quyết:** Cấu hình thời tiết của quán ở trạng thái mặc định (công tắc widget đang **TẮT** và chưa lưu cặp tọa độ), có bàn hoạt động `TD-TBL-01`.
- **Các bước:**
  1. `PER-06` (`TD-ACC-06`) mở `SCR-26`, kiểm tra trạng thái mặc định của công tắc widget thời tiết ở tab Thực đơn khách hàng và ô vị trí ở tab Thông tin quán.
  2. Thực khách `PER-01` (`TD-ACC-01`) mở thực đơn `SCR-05` của bàn `TD-TBL-01` và quan sát phần tiêu đề.
  3. Theo dõi để chắc chắn màn hình thực khách không hiển thị dữ liệu thời tiết và không tải thông tin thời tiết khi widget đang tắt.
- **Kết quả mong đợi:** Mặc định cấu hình thời tiết **TẮT**; khi công tắc widget bị tắt hoặc chưa cấu hình tọa độ, phần tiêu đề `SCR-05` hiển thị lời chào mặc định và không hiển thị dữ liệu thời tiết. *(Nguồn: US-024 AC#3 / BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local DB mới + Playwright: `showWeatherWidget=false`, `weatherLatitude/Longitude=null`, `0` request tới dịch vụ thời tiết, `SCR-05` `Bàn QA-T01` hiện lời chào mặc định `Hôm nay · Mời bạn gọi món`, không hiện nhiệt độ — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-001-default-greeting.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-001-default-greeting.png))*

### TC-019-002: Chọn vị trí quán (34 tỉnh/thành, tìm địa chỉ, bản đồ tương tác), bật widget và đồng bộ tức thời sang `SCR-05`
- **Loại:** Happy
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2, AC #3) · `BR-20`, `BR-22` · `SCR-26`, `SCR-05` · `F1.2`, `F6.5` · `PER-06`, `PER-01`
- **Điều kiện tiên quyết:** Tài khoản Chủ nhà hàng `TD-ACC-06` đã đăng nhập; có bàn hoạt động `TD-TBL-01` đang mở sẵn `SCR-05`.
- **Các bước:**
  1. `PER-06` mở tab **Thông tin quán** trên `SCR-26`.
  2. Kiểm tra danh sách chọn nhanh hiển thị **34 tỉnh/thành (sau sáp nhập 01/07/2025)** và thử chọn một tỉnh/thành; kiểm tra vĩ độ/kinh độ được cập nhật tương ứng.
  3. Thử nhập từ khóa tìm kiếm theo địa chỉ quán tiếng Việt và chọn một kết quả phù hợp; sau đó nhấp trực tiếp lên **bản đồ tương tác** để ghim tọa độ mới.
  4. Chuyển sang tab **Thực đơn khách hàng**, bật công tắc **Widget thời tiết** và bấm **Lưu**.
  5. Quan sát màn hình thực khách `SCR-05` đang mở.
- **Kết quả mong đợi:** Cả 3 cách chọn vị trí (34 tỉnh/thành sau 01/07/2025, tìm theo địa chỉ quán tiếng Việt, nhấp bản đồ tương tác) đều cập nhật tọa độ chính xác; sau khi bật widget và lưu thành công, cấu hình đồng bộ tức thời sang `SCR-05` để hiển thị thông tin thời tiết. *(Nguồn: US-024 AC#2, AC#3 / BR-20, BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright + API: đủ `34` tỉnh/thành sau 01/07/2025, tìm kiếm địa chỉ tiếng Việt `200` (`5` kết quả), bản đồ tương tác render & chọn Đà Nẵng (`16.0544, 108.2022`), lưu `200`, `SCR-05` tự đồng bộ gọi thời tiết `200` và hiển thị `25°C Nhiều mây` — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-002-settings-saved.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-002-settings-saved.png) · [tc-019-002-scr05-weather-enabled.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-002-scr05-weather-enabled.png))*

---

## Nhóm 2 — Kiểm soát sai số GPS 3 mức & không tự suy tên tỉnh (`US-024 AC3`, `BR-22`)

### TC-019-003: Định vị GPS với sai số `≤ 200m` và `200m < sai số ≤ 1000m` cập nhật tọa độ nhưng giữ nguyên tên khu vực
- **Loại:** Happy / Validation
- **Mức:** Unit / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #3) · `BR-22` · `SCR-26` · `F6.5` · `PER-06`
- **Điều kiện tiên quyết:** `PER-06` (`TD-ACC-06`) đang ở tab Thông tin quán trên `SCR-26`; thực hiện lần lượt với ô tên khu vực đang có nội dung và đang để trống.
- **Các bước:**
  1. Giả lập định vị GPS thiết bị trả về sai số **`≤ 200m`** (ví dụ: `50m`), bấm nút lấy vị trí hiện tại.
  2. Giả lập định vị GPS thiết bị trả về sai số trong khoảng **`200m < sai số ≤ 1000m`** (ví dụ: `500m`), bấm nút lấy vị trí hiện tại.
  3. Quan sát tọa độ, thông báo phản hồi và giá trị ô tên khu vực ở cả hai trường hợp (khi có sẵn tên khu vực và khi để trống).
- **Kết quả mong đợi:**
  - Mức **`≤ 200m`**: điền tọa độ mới bình thường (thông báo thành công) và giữ nguyên tên khu vực đã nhập *(hoặc để trống)*.
  - Mức **`200m < sai số ≤ 1000m`**: vẫn cập nhật tọa độ mới nhưng hiển thị kèm cảnh báo sai số, giữ nguyên tên khu vực đã nhập *(hoặc để trống)*.
  - Cả hai mức **tuyệt đối không tự suy tên tỉnh/thành từ khoảng cách**. *(Nguồn: US-024 AC#3 / BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright mock GPS: mức `±50m` điền `15.4333, 108.65` + toast thành công, giữ nguyên `Quán Núi Thành`; mức `±500m` điền `15.4444, 108.66` + toast cảnh báo, giữ nguyên ô trống, không suy tỉnh — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-003-gps-low-med.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-003-gps-low-med.png) · `weatherSettings.test.js`)*

### TC-019-004: Định vị GPS với sai số `> 1000m` từ chối ghi đè và cảnh báo màu vàng theo `km`
- **Loại:** Edge / Validation
- **Mức:** Unit / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #3) · `BR-22` · `SCR-26` · `F6.5` · `PER-06`
- **Điều kiện tiên quyết:** `PER-06` (`TD-ACC-06`) đang ở tab Thông tin quán trên `SCR-26` và đã có sẵn cặp tọa độ + tên khu vực ban đầu.
- **Các bước:**
  1. Giả lập định vị GPS thiết bị trả về sai số **`> 1000m`** (ví dụ: `2500m`).
  2. Bấm nút lấy vị trí hiện tại trên `SCR-26`.
  3. Kiểm tra tọa độ, tên khu vực và loại thông báo hiển thị.
- **Kết quả mong đợi:** Hệ thống **từ chối ghi đè** tọa độ và tên khu vực hiện có, đồng thời hiển thị **thông báo cảnh báo màu vàng với giá trị sai số tính theo đơn vị `km`**. *(Nguồn: US-024 AC#3 / BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright mock GPS `±2500m`: không ghi đè tọa độ (`15.4444, 108.66`) và tên (`Giữ Nguyên`), hiện cảnh báo vàng `±2.5 km` — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-004-gps-high-reject.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-004-gps-high-reject.png))*

---

## Nhóm 3 — Ràng buộc dữ liệu, phân quyền & trạng thái lỗi bản đồ (`US-024 AC1..3`, `BR-04`, `BR-22`, `BR-24`)

### TC-019-005: Chặn lưu khi bật widget thiếu tọa độ, nhập lẻ cặp tọa độ hoặc vượt biên `[-90..90]` / `[-180..180]`
- **Loại:** Validation / Edge
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #3) · `BR-22` · `SCR-26` · `F6.5` · `PER-06`
- **Điều kiện tiên quyết:** `PER-06` (`TD-ACC-06`) đang mở trang Cài đặt hệ thống `SCR-26`.
- **Các bước:**
  1. **Trường hợp thiếu tọa độ:** Để trống tọa độ ở tab Thông tin quán, chuyển sang tab Thực đơn khách hàng, bật công tắc widget thời tiết và bấm **Lưu**. Kiểm tra cảnh báo nội tuyến và lối tắt chuyển nhanh sang tab Thông tin quán.
  2. **Trường hợp nhập lẻ:** Chỉ nhập vĩ độ (để trống kinh độ), bấm **Lưu**; sau đó đảo lại chỉ nhập kinh độ (để trống vĩ độ), bấm **Lưu**.
  3. **Trường hợp vượt biên:** Nhập vĩ độ ngoài khoảng **`[-90..90]`** (ví dụ `91` hoặc `-91`) rồi bấm **Lưu**; nhập kinh độ ngoài khoảng **`[-180..180]`** (ví dụ `181` hoặc `-181`) rồi bấm **Lưu**.
- **Kết quả mong đợi:**
  - Cả 3 trường hợp đều **bị chặn lưu** (cả trên giao diện lẫn phía hệ thống khi gửi trực tiếp).
  - Tab Thực đơn khách hàng hiển thị cảnh báo kèm lối tắt chuyển nhanh sang tab Thông tin quán khi bật widget mà chưa có tọa độ; khi bấm lưu lúc đang ở tab khác, `SCR-26` tự động chuyển tới tab đầu tiên có lỗi nhập liệu và hiển thị lỗi tại chỗ.
  - Vĩ độ và kinh độ bắt buộc đi theo cặp (cùng có hoặc cùng trống) và nằm trong biên hợp lệ. *(Nguồn: US-024 AC#3 / BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local API + Playwright: `PUT` bị chặn `400` cho cả 5 trường hợp (bật widget thiếu tọa độ, lẻ lat, lẻ lon, `lat=91`, `lon=181`); trên `SCR-26` hiện cảnh báo nội tuyến + nút `Mở tab Thông tin quán` và chặn lưu; `SystemSettingsUpdateRequestTest` `5/5` — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-005-missing-coords-warning.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-005-missing-coords-warning.png))*

### TC-019-006: Phân quyền RBAC cấu hình thời tiết & không lộ tọa độ chính xác ra màn hình công khai
- **Loại:** Permission
- **Mức:** API / E2E · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #2, AC #3) · `BR-04`, `BR-22` · `SCR-26`, `SCR-05` · `F6.4`, `F6.5` · `PER-01..06`
- **Điều kiện tiên quyết:** Đã cấu hình tọa độ và bật widget thời tiết bằng `TD-ACC-06`; có tài khoản `PER-02..05` (`TD-ACC-02..05`) và bàn hoạt động `TD-TBL-01`.
- **Các bước:**
  1. Đăng nhập lần lượt bằng `PER-02..05`, mở `SCR-26` và xác nhận không truy cập được 7 tab cấu hình hệ thống (gồm vị trí, tìm kiếm địa chỉ và công tắc thời tiết).
  2. Dùng tài khoản `PER-02..05` và khách ẩn danh `PER-01` thử gửi trực tiếp yêu cầu tìm kiếm địa chỉ quán hoặc cập nhật tọa độ/widget thời tiết.
  3. Mở `SCR-05` với vai trò khách `PER-01` (`TD-ACC-01`) và kiểm tra dữ liệu cấu hình công khai gửi về màn hình khách.
- **Kết quả mong đợi:**
  - Mọi vai trò ngoài `PER-06 (Admin)` bị chặn truy cập và chỉnh sửa cấu hình vị trí, tìm kiếm địa chỉ và widget thời tiết.
  - Dữ liệu công khai trên `SCR-05` chỉ thể hiện trạng thái bật/tắt widget thời tiết, **tuyệt đối không tiết lộ tọa độ chính xác của nhà hàng**. *(Nguồn: US-024 AC#2, AC#3 / BR-04, BR-22)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local API + Playwright: ẩn danh bị chặn `401`, `STAFF`/`CHEF`/`CASHIER`/`MANAGER` gọi tìm địa chỉ & sửa cấu hình đều bị chặn `403`, cấu hình công khai `SCR-05` có `leakedKeys=[]` (không lộ tọa độ quán); `SettingsGeocodeServiceTest` `3/3`, `Group4SecurityHardeningTest` `3/3` — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json))*

### TC-019-007: Bản đồ tương tác gặp lỗi vẫn giữ thao tác nhập tọa độ, chọn tỉnh/thành, tìm địa chỉ trên `VI/EN` & Light/Dark
- **Loại:** UI-State / i18n
- **Mức:** E2E / Unit · **Ưu tiên:** P1
- **Traceability:** `US-024` (AC #1, AC #3) · `BR-22`, `BR-24` · `SCR-26` · `F6.5` · `PER-06`
- **Điều kiện tiên quyết:** `PER-06` (`TD-ACC-06`) đang mở tab Thông tin quán trên `SCR-26`; giả lập tình huống bản đồ tương tác không tải được.
- **Các bước:**
  1. Quan sát khung bản đồ khi bản đồ tương tác gặp sự cố tải.
  2. Kiểm tra sự hiện diện của nút **Thử lại**, nút mở **Google Maps ngoài** và dòng **ghi công bản đồ**.
  3. Thử chọn tỉnh/thành từ danh sách 34 đơn vị, tìm kiếm theo địa chỉ quán và nhập trực tiếp vĩ độ/kinh độ.
  4. Chuyển đổi ngôn ngữ `Tiếng Việt ↔ English` và chế độ `Light ↔ Dark Mode`.
- **Kết quả mong đợi:** Khung bản đồ hiển thị trạng thái báo lỗi thân thiện kèm nút **Thử lại**, nút mở Google Maps ngoài và dòng ghi công bản đồ; các thao tác chọn 34 tỉnh/thành, tìm theo địa chỉ và nhập trực tiếp tọa độ vẫn hoạt động bình thường; toàn bộ nhãn hiển thị cập nhật đúng song ngữ `VI/EN` và đạt độ tương phản Light/Dark. *(Nguồn: US-024 AC#1, AC#3 / BR-22, BR-24)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2026-12-29)
- **Kết quả chạy:** PASS — *(2026-12-29, commit `7804a40`, local Playwright chặn tài nguyên bản đồ: hiện `[role="alert"]`, nút `Thử tải lại bản đồ` (VI) / `Retry loading map` (EN), liên kết Google Maps ngoài, dòng ghi công `© OpenStreetMap contributors · OpenFreeMap`; chọn 34 tỉnh/thành (`Hà Nội` → `21.0278`), ô tìm địa chỉ & lat/lon vẫn hoạt động tốt trên cả `VI/EN` & `Light/Dark` — [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [tc-019-007-map-error-vi-light.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-007-map-error-vi-light.png) · [tc-019-007-map-error-en-dark.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-007-map-error-en-dark.png))*

---

## Ma trận bao phủ (`US/AC → TC`)

| User Story | Ưu tiên | AC có nguồn ở `03-ba` được phủ | TC ánh xạ |
|---|---|---|---|
| `US-024` | P1 | AC #1 (`VI/EN`, Light/Dark vùng bản đồ) | `TC-019-007` |
| `US-024` | P1 | AC #2 (RBAC 7 tab cấu hình & đồng bộ tức thời) | `TC-019-002`, `TC-019-006` |
| `US-024` | P1 | AC #3 (vị trí, 34 tỉnh/thành, địa chỉ, bản đồ, GPS 3 mức, không suy tỉnh, validation cặp/biên, ẩn tọa độ, fallback lời chào) | `TC-019-001`, `TC-019-002`, `TC-019-003`, `TC-019-004`, `TC-019-005`, `TC-019-006`, `TC-019-007` |

**Tổng:** `7` TC (`P0`: `0`, `P1`: `7`, `P2`: `0`) · **Trạng thái:** `7/7` `Approved` (`2026-12-29`) · **Kết quả chạy:** `7/7` `PASS` · `0` `FAIL` · `0` `BLOCKED` ([test-report.md](./test-report.md)).

---

## Danh mục hành vi của Spec 019 thiếu nguồn ở `03-ba` (Chưa viết TC — Open Questions)

> Các thông số và cơ chế dưới đây hiện chỉ có ở `04-tech/SYSTEM_DESIGN.md`, `05-specs/019-weather-settings-and-map/` hoặc commit sửa lỗi sau Spec `019`, **chưa được ghi thành AC/BR ở `03-ba/`**:

| Mã | Hành vi / thông số trong Spec 019 | Tình trạng nguồn hiện tại | Đề xuất bổ sung nguồn |
|---|---|---|---|
| `OQ-019-01` | Giới hạn tần suất tìm kiếm địa chỉ **`30 lần/phút`** và giới hạn độ dài tên khu vực **`100` ký tự** | Chỉ có ở `04-tech/` & `05-specs/019`, **chưa có trong `BR-22` / `US-024 AC3`** | Nếu muốn kiểm thử như yêu cầu nghiệp vụ, bổ sung ngưỡng vào `BR-22` |
| `OQ-019-02` | Cache thời tiết **30 phút** theo khóa tọa độ làm tròn, xóa cache khi đổi cấu hình & chuyển dự phòng sang nguồn thời tiết thứ hai khi nguồn chính bị quá tải | Thuần kỹ thuật / độ tin cậy (`04-tech/`), **chưa ghi trong `03-ba/`** (riêng nguồn thời tiết thứ hai cũng chưa ghi vào `SYSTEM_DESIGN.md`) | Cập nhật `SYSTEM_DESIGN.md` (Change Proposal riêng) và chỉ đưa thành TC nghiệp vụ nếu BA bổ sung AC |

---

## Automation Mapping *(chỉ nêu ánh xạ kỹ thuật sẵn có trong repo — chưa chạy trong lượt này)*

| TC | Kiểm thử tự động liên quan sẵn có trong repo |
|---|---|
| `TC-019-001` | `PublicWeatherServiceTest`, `PublicWeatherControllerTest`, `frontend/tests/unit/restaurantSettings.test.js`, `frontend/tests/unit/weatherSettings.test.js` |
| `TC-019-002` | `SystemSettingsServiceTest`, `SettingsGeocodeServiceTest`, `PostgresFlywayAndDomainIT`, `frontend/tests/unit/weatherSettings.test.js` |
| `TC-019-003` | `frontend/tests/unit/weatherSettings.test.js` (`evaluateGeolocationAccuracy`) |
| `TC-019-004` | `frontend/tests/unit/weatherSettings.test.js` (`evaluateGeolocationAccuracy`) |
| `TC-019-005` | `SystemSettingsUpdateRequestTest`, `SystemSettingsServiceTest`, `frontend/tests/unit/weatherSettings.test.js` |
| `TC-019-006` | `Group4SecurityHardeningTest`, `CoreApiSecurityIntegrationTest`, `SettingsGeocodeServiceTest` |
| `TC-019-007` | `frontend/tests/unit/weatherSettings.test.js`, `frontend/tests/unit/restaurantSettings.test.js` |
