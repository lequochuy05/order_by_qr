# Test Report — `019-weather-settings-and-map`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** 🛑 **GATE 4 — CHỜ XÁC NHẬN** bởi **Lê Quốc Huy** (`Đề xuất kết luận: Đạt` cho `7/7` TC đã Approved).

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Ngày chạy / Commit | `2026-12-29` · commit `7804a40` (nhánh `docs/qa-audit-and-agent-rules`) |
| Môi trường | **100% Local cô lập** (không chạm production, không đụng `order_by_qr_dev`): PostgreSQL 16 ephemeral (`order_by_qr_qa_tmp`), Redis 7 DB `15`, mock SMTP cục bộ (`127.0.0.1:10255`), Backend JAR `:8080`, Frontend Vite `:5173`. |
| Lệnh kiểm thử tự động | 1. `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` — **`BUILD SUCCESS`** (`484/484` PASS).<br/>2. `npm --prefix frontend test` — **`249/249` PASS**.<br/>3. Live Local API + Playwright E2E (`e2e-results.json`, kèm kiểm chứng lại `TC-019-007` theo đúng nhãn nút tiếng Việt `Thử tải lại bản đồ` / `Retry loading map` và cuộn ảnh chụp tới khung lỗi). |
| Tham chiếu Test Cases | [test-cases.md](./test-cases.md) (`7/7` `Approved` bởi Lê Quốc Huy ngày `2026-12-29`) |
| Bằng chứng lưu trữ | [e2e-results.json](../../../../artifacts/qa-e2e/019-weather-settings-and-map/e2e-results.json) · [ci-verify-summary.log](../../../../artifacts/qa-e2e/017-group3-security-hardening/ci-verify-summary.log) |

## 2. Tóm tắt kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng TC `Approved` | **`7`** (`P1`: `7`) |
| **`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`** | **`7` PASS · `0` FAIL · `0` BLOCKED · `0` NOT RUN** |
| Lỗi mở (`BUG-xxx`) | **`0`** |
| Phạm vi chưa có TC (thiếu nguồn `03-ba`) | `OQ-019-01..02` (rate-limit geocode `30/1m`, giới hạn `100` ký tự tên vị trí, cache thời tiết 30p & fallback MET Norway) — theo dõi qua Change Proposal `CP-QA-05` / `CP-QA-07`. |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-019-001` | P1 | **`PASS`** | Mặc định `showWeatherWidget=false`, tọa độ rỗng, `0` request tới dịch vụ thời tiết, `SCR-05` `Bàn QA-T01` hiện lời chào mặc định `Hôm nay · Mời bạn gọi món`, không hiện nhiệt độ · [tc-019-001-default-greeting.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-001-default-greeting.png). |
| `TC-019-002` | P1 | **`PASS`** | Đủ `34` tỉnh/thành sau 01/07/2025, tìm kiếm địa chỉ tiếng Việt `200` (`5` kết quả), bản đồ tương tác render & chọn Đà Nẵng (`16.0544, 108.2022`), lưu `200`, `SCR-05` gọi thời tiết `200` và hiển thị thật **`25°C Nhiều mây`** · [tc-019-002-settings-saved.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-002-settings-saved.png) · [tc-019-002-scr05-weather-enabled.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-002-scr05-weather-enabled.png). |
| `TC-019-003` | P1 | **`PASS`** | Mock GPS `±50m` cập nhật `15.4333, 108.65` + toast thành công, giữ nguyên `Quán Núi Thành`; `±500m` cập nhật `15.4444, 108.66` + toast cảnh báo, giữ nguyên ô trống, không suy tỉnh · [tc-019-003-gps-low-med.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-003-gps-low-med.png) · `weatherSettings.test.js`. |
| `TC-019-004` | P1 | **`PASS`** | Mock GPS `±2500m` từ chối ghi đè tọa độ (`15.4444, 108.66`) và tên (`Giữ Nguyên`), hiện cảnh báo vàng `±2.5 km` · [tc-019-004-gps-high-reject.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-004-gps-high-reject.png). |
| `TC-019-005` | P1 | **`PASS`** | `PUT` bị chặn `400` cho cả 5 trường hợp (bật widget thiếu tọa độ, lẻ lat, lẻ lon, `lat=91`, `lon=181`); `SCR-26` hiện cảnh báo nội tuyến + nút `Mở tab Thông tin quán` và chặn lưu · [tc-019-005-missing-coords-warning.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-005-missing-coords-warning.png) · `SystemSettingsUpdateRequestTest` `5/5`. |
| `TC-019-006` | P1 | **`PASS`** | Ẩn danh `401`; `STAFF`/`CHEF`/`CASHIER`/`MANAGER` gọi tìm địa chỉ & sửa cấu hình `403`; cấu hình công khai `SCR-05` có `leakedKeys=[]` (không lộ tọa độ quán) · `SettingsGeocodeServiceTest` `3/3`, `Group4SecurityHardeningTest` `3/3`. |
| `TC-019-007` | P1 | **`PASS`** | Ép lỗi tải bản đồ → hiện `[role="alert"]`, nút **`Thử tải lại bản đồ`** (VI) / **`Retry loading map`** (EN), liên kết Google Maps ngoài, dòng ghi công `© OpenStreetMap contributors · OpenFreeMap`; dropdown 34 tỉnh/thành (`Hà Nội` → `21.0278`), tìm địa chỉ & nhập lat/lon vẫn hoạt động trên cả `VI/EN` & `Light/Dark` · [tc-019-007-map-error-vi-light.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-007-map-error-vi-light.png) · [tc-019-007-map-error-en-dark.png](../../../../artifacts/qa-e2e/019-weather-settings-and-map/tc-019-007-map-error-en-dark.png). |

## 4. Kết luận đề xuất *(🛑 GATE 4)*

- **Đề xuất:** **`Đạt`** (`7/7` TC `PASS`, `0` bug mở, đủ bằng chứng tự động & trực quan cho `US-024 AC3`).
- **Ghi chú:** Lần chạy đầu (`task-204`) ghi nhận `TC-019-007` fail giả do regex script tìm `Thử lại` thay vì nhãn thật `Thử tải lại bản đồ`; tái kiểm chứng (`task-239`) xác nhận **`PASS`** đầy đủ trên cả `VI/Light` và `EN/Dark`.
- **Chờ Lê Quốc Huy xác nhận Gate 4.**
