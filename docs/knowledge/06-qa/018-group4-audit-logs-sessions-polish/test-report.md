# Test Report — `018-group4-audit-logs-sessions-polish`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** 🛑 **GATE 4 — CHỜ XÁC NHẬN** bởi **Lê Quốc Huy** (`Đề xuất kết luận: Không đạt` — phát hiện **2 lỗi `Major` mức `P0`**: `BUG-004`, `BUG-005`).

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Ngày chạy / Commit | `2026-12-29` · commit `7804a40` (nhánh `docs/qa-audit-and-agent-rules`) |
| Môi trường | **100% Local cô lập** (không chạm production, không đụng `order_by_qr_dev`): PostgreSQL 16 ephemeral (`order_by_qr_qa_tmp`), Redis 7 DB `15`, mock SMTP cục bộ (`127.0.0.1:10255`), Backend JAR `:8080`, Frontend Vite `:5173`. |
| Lệnh kiểm thử tự động | 1. `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` — **`BUILD SUCCESS`** (`484/484` PASS — *lưu ý: bộ unit/IT hiện có chưa bắt race condition cùng giây của `BUG-004` & `BUG-005`*).<br/>2. `npm --prefix frontend test` — **`249/249` PASS**.<br/>3. Live Local API + Mock SMTP (`e2e-results.json`, kèm tái kiểm chứng mục tiêu tách rõ cùng giây vs cách 2 giây). |
| Tham chiếu Test Cases | [test-cases.md](./test-cases.md) (`4/4` `Approved` bởi Lê Quốc Huy ngày `2026-12-29`) |
| Bằng chứng lưu trữ | [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) · [ci-verify-summary.log](../../../../artifacts/qa-e2e/017-group3-security-hardening/ci-verify-summary.log) |

## 2. Tóm tắt kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng TC `Approved` | **`4`** (`P0`: `3`, `P1`: `1`) |
| **`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`** | **`2` PASS · `2` FAIL · `0` BLOCKED · `0` NOT RUN** |
| Lỗi mở (`BUG-xxx`) | **`2` Major** (`BUG-004`, `BUG-005` — **không sửa code khi chưa có lệnh chủ dự án**) |
| Phạm vi chưa có TC (thiếu nguồn `03-ba`) | `OQ-018-01..06` (Nhật ký kiểm toán bảo mật, UI danh sách/thu hồi phiên thiết bị, Admin thu hồi phiên nhân sự khác, ẩn mật khẩu Wi-Fi với `CHEF`, `https://` logo, chi tiết hardening) — chờ duyệt Change Proposal `CP-QA-01..08`. |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-018-001` | P0 | **`FAIL`** (`BUG-004`) | Đăng nhập 2 thiết bị cùng giây (`iat=1798525065`) cấp **trùng chuỗi Access Token** thiếu `jti`; Thiết bị 1 đăng xuất khiến Access Token Thiết bị 2 bị từ chối `401` (dù Refresh Cookie Thiết bị 2 vẫn `200`). Cách nhau 2s (`iat=1798525065` vs `1798525067`) thì không bị ảnh hưởng (`d2MeAfter=200`). |
| `TC-018-002` | P0 | **`FAIL`** (`BUG-005`) | Đổi mật khẩu ngay trong cùng giây (`A1`, `iat=1798525131`) hoặc đặt lại mật khẩu ngay trong cùng giây (`B1`, `iat=1798525197`) chỉ thu hồi Refresh Cookie (`401`), **Access Token cũ vẫn trả `200`** trên cả 2 thiết bị. Khi chờ 2s (`A2`) hoặc khóa/ngưng tài khoản (`C`) thì thu hồi đủ (`401`). |
| `TC-018-003` | P0 | **`PASS`** | Ẩn danh trả JSON `401` (`UNAUTHORIZED`, `details: {}`); `STAFF`/`CHEF`/`CASHIER`/`MANAGER` sửa cấu hình hệ thống `403`; `ADMIN` tự hạ quyền (`403`), tự vô hiệu hóa (`403`), tự xóa (`400`) đều bị chặn. |
| `TC-018-004` | P1 | **`PASS`** | `public/settings` đồng bộ tức thời `showWeatherWidget` & `customerSelfCheckoutEnabled` (`200`), `leakedKeys=[]` (không lộ tọa độ, mật khẩu Wi-Fi hay 7 cờ vận hành nội bộ). |

## 4. Bug Reports *(Chờ chủ dự án quyết định — QA KHÔNG sửa code)*

### BUG-004: Đăng nhập đa thiết bị cùng giây phát hành trùng Access Token (thiếu `jti`), khiến Thiết bị 1 đăng xuất làm Thiết bị 2 mất hiệu lực Access Token
- **Mức độ:** Major | **Trạng thái:** Open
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
- **Bằng chứng:** [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) (`cases.TC-018-001.evidence.sub1A_sameSecond` vs `sub1B_twoSecondsApart`).

### BUG-005: Đổi mật khẩu hoặc đặt lại mật khẩu trong cùng giây đăng nhập không thu hồi tức thời Access Token cũ
- **Mức độ:** Major | **Trạng thái:** Open
- **Truy vết:** `TC-018-002` · `US-002` (AC #5), `US-004` (AC #2, AC #3) · `BR-03` · `SCR-04`, `SCR-26`
- **Môi trường / commit:** Local ephemeral (PG16 + Redis 7 DB `15` + mock SMTP `127.0.0.1:10255` + Backend JAR), commit `7804a40`, `2026-12-29`
- **Các bước tái hiện:**
  1. *Kịch bản A1 (Đổi mật khẩu ngay sau đăng nhập):* Đăng nhập 2 thiết bị cho tài khoản nhân sự trong cùng 1 giây, gọi đổi mật khẩu ngay trên Thiết bị 1, rồi gọi ngay API hồ sơ cá nhân bằng Access Token cũ của cả 2 thiết bị.
  2. *Kịch bản B1 (Đặt lại mật khẩu qua email ngay sau đăng nhập):* Đăng nhập 2 thiết bị, gọi quên mật khẩu, lấy token từ email đặt lại và hoàn tất đặt lại mật khẩu ngay trong cùng giây đăng nhập, rồi gọi ngay API hồ sơ cá nhân bằng Access Token cũ của cả 2 thiết bị.
- **Thực tế vs Mong đợi:**
  - *Mong đợi (`US-002 AC#5, US-004 AC#2, AC#3 / BR-03`):* Khi đổi mật khẩu hoặc đặt lại mật khẩu, **toàn bộ phiên trên mọi thiết bị lập tức mất hiệu lực**.
  - *Thực tế:* Trong cả `A1` (`tokenIatSec=1798525131`) và `B1` (`tokenIatSec=1798525197`), Refresh Cookie cũ bị thu hồi ngay (`401`), nhưng **Access Token cũ vẫn trả `200`** (`dev1MeAfter=200`, `dev2MeAfter=200`) trong suốt cửa sổ cùng giây (chỉ khi đổi sau 2s ở `A2` mới trả `401`). Ngoài ra Kịch bản `C` (khóa/ngưng hoạt động tài khoản) thu hồi đủ cả Access Token & Refresh Cookie (`401`).
- **Gợi ý vị trí kỹ thuật để Dev kiểm tra *(chỉ tham chiếu)*:** `CurrentUserService.changeCurrentPassword` & `PasswordResetService.resetPassword` ghi `passwordChangedAt` cắt tròn tới giây (`truncatedTo(ChronoUnit.SECONDS)`), trong khi `UserAccountValidator.isFreshForPasswordVersion` dùng phép so sánh `>=` (`issuedAtSec >= passwordChangedAtSec`), khiến token cũ cùng giây vẫn được coi là hợp lệ.
- **Bằng chứng:** [e2e-results.json](../../../../artifacts/qa-e2e/018-group4-audit-logs-sessions-polish/e2e-results.json) (`cases.TC-018-002.evidence.scenarioA1_changeImmediate`, `scenarioA2_changeAfter2s`, `scenarioB1_resetImmediate`, `scenarioC_deactivate`).

## 5. Kết luận đề xuất *(🛑 GATE 4)*

- **Đề xuất:** **`Không đạt`** do còn **2 lỗi `Major` (`BUG-004`, `BUG-005`)** trên 2 TC ưu tiên **`P0`** (`TC-018-001`, `TC-018-002`).
- **Chờ Lê Quốc Huy xác nhận Gate 4 và quyết định hướng xử lý `BUG-004` / `BUG-005`** (giao lại khâu `sdd-coding-sync` sửa và bổ sung unit/integration test hồi quy trước khi chạy lại).
