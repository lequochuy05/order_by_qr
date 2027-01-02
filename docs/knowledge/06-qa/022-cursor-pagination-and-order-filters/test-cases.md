# Test Cases — `022-cursor-pagination-and-order-filters`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 4)
> **Kế thừa từ:** [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-012`, `US-019`, `US-023`, `US-024`) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-04`, `BR-19`, `BR-22`, `BR-23`, `BR-24`, `BR-39`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-14`, `SCR-18`, `SCR-22`, `SCR-26`) · [DESIGN_SYSTEM.md](../../02-design/DESIGN_SYSTEM.md) · [spec.md](../../05-specs/022-cursor-pagination-and-order-filters/spec.md)
> **Dữ liệu kiểm thử tham chiếu:** [test-data.md](./test-data.md) (`TD-22-*`, `TD-ACC-01..06`)
> **Trạng thái cổng:** ✅ **GATE 3 — ĐÃ DUYỆT (`8/8` TC `Approved`)** bởi **Lê Quốc Huy** (`2027-01-02`).

---

## Nhóm 1 — Lịch sử đơn hàng (`SCR-14`: `US-019`, `BR-04`, `BR-19`, `BR-39`)

### TC-022-001: Tải nối tiếp `25` đơn/lượt, gom gọn mỗi ngày 1 dòng tiêu đề & không trùng/sót khi có đơn mới
- **Loại:** Happy / Edge
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-019` (AC #3) · `BR-39` · `SCR-14` · `F3.5`, `F6.3` · `PER-04`, `PER-05`, `PER-06`
- **Điều kiện tiên quyết:** Bộ dữ liệu `TD-22-ORD-01` (`≥ 35` đơn qua 3 ngày, có đơn trùng sát thời điểm tạo) và tài khoản `TD-ACC-04` (`CASHIER`).
- **Các bước:**
  1. Đăng nhập `TD-ACC-04`, mở `SCR-14`, chọn khoảng ngày chứa đủ `TD-22-ORD-01`.
  2. Quan sát lượt tải đầu: số đơn hiển thị, định dạng nhóm ngày (*Hôm nay / Hôm qua*, tổng số đơn và tổng tiền mỗi ngày).
  3. Chèn 1 đơn mới vào đầu danh sách khi đang dừng ở trang 1.
  4. Bấm nút **Tải thêm** cho tới khi hiển thị *"Đã hiển thị toàn bộ"*.
- **Kết quả mong đợi:** Lượt đầu lấy tối đa `25` đơn mới nhất trước; tất cả đơn cùng ngày được gom gọn dưới **1 dòng tiêu đề ngày duy nhất** (kèm tổng số đơn/tiền loại trừ đơn đã hủy); khi bấm *Tải thêm* không bị lặp mã đơn và không bị bỏ sót đơn cũ nào dù vừa phát sinh đơn mới ở đầu (kể cả các đơn trùng sát thời điểm). *(Nguồn: US-019 AC#3 / BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`, local cô lập PG16 + Redis DB 15 + Playwright `1440×900`: trang 1 có `27` dòng gồm `2` tiêu đề ngày duy nhất `"Thứ 7 · 02/01/2027 · Hôm nay"` và `"Thứ 6 · 01/01/2027 · Hôm qua"`; chèn `1` đơn mới vào đầu rồi bấm *Tải thêm* tải đủ `36` đơn gốc, `0` trùng lặp, đơn mới không làm lệch con trỏ — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [tc-022-001-history-grouped-loadmore.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-001-history-grouped-loadmore.png))*

### TC-022-002: Chuyển 4 chip trạng thái giữ nguyên số đếm chip còn lại, khớp danh sách ↔ thống kê & loại đơn xóa mềm
- **Loại:** Validation / Edge
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-019` (AC #4) · `BR-39` · `SCR-14` · `F3.5`, `F6.3` · `PER-04`, `PER-05`, `PER-06`
- **Điều kiện tiên quyết:** `TD-22-ORD-01` (gồm đủ 5 trạng thái đơn và 1 đơn đã xóa mềm) và `TD-ACC-05` (`MANAGER`).
- **Các bước:**
  1. Mở `SCR-14`, ghi nhận tổng số đơn trên chip *Tất cả* và số đếm từng chip (*Đã thanh toán / Chờ thanh toán / Đang chuẩn bị / Đã hủy*).
  2. Bấm lần lượt từng chip trạng thái và đối chiếu số dòng thực tế khi tải hết danh sách với số đếm trên chip.
  3. Kiểm tra đơn đã xóa mềm có xuất hiện trong danh sách hay được cộng vào số đếm/doanh thu thống kê không.
- **Kết quả mong đợi:** Khi chọn bất kỳ chip trạng thái nào, số đếm của **3 chip còn lại không bị đưa về `0`**; tổng trên chip *Tất cả* bằng tổng 4 chip con; số đơn thực tế của từng chip khớp 100% với thẻ thống kê; đơn đã xóa mềm bị loại trừ hoàn toàn khỏi cả danh sách và thống kê. *(Nguồn: US-019 AC#4 / BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `allCount=37` (`25 + 4 + 6 + 2`), `softDeletedInFact=0`; cả 4 chip đều giữ nguyên số đếm 3 chip còn lại và khớp danh sách ↔ thống kê — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [tc-022-002-status-chips-parity.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-002-status-chips-parity.png))*

### TC-022-003: Tìm kiếm & lọc đa điều kiện an toàn trên `SCR-14` (có dấu, mang về, ký tự đặc biệt, số quá dài)
- **Loại:** Validation / Edge
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-019` (AC #3) · `BR-39` · `SCR-14` · `F3.5`, `F6.3` · `PER-04`, `PER-05`, `PER-06`
- **Điều kiện tiên quyết:** `TD-22-ORD-01`, `TD-22-SEARCH-01` và `TD-ACC-04`.
- **Các bước:**
  1. Lọc theo loại đơn *Tại bàn* rồi *Mang về*.
  2. Nhập lần lượt từng từ khóa trong `TD-22-SEARCH-01`: `#<id>`, `sân`, `mang ve`, `100%_\`, `99999999999999999999999999`, `#99999999999999999999999999` (kiểm tra có độ trễ nhẹ tránh gửi yêu cầu liên tục).
- **Kết quả mong đợi:** Lọc loại đơn đúng; tìm `sân` khớp bàn có dấu **`Sân 1`**; tìm `mang ve` khớp đơn mang về; tìm `#<id>` khớp đúng đơn; ký tự `%`/`_`/`\` được hiểu nguyên văn (không khớp tràn lan); chuỗi số quá dài trả danh sách rỗng an toàn không phát sinh lỗi hệ thống. *(Nguồn: US-019 AC#3 / BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `DINE_IN=24`, `TAKEAWAY=13`; `#<id>` khớp `1`; `sân` khớp `24`; `mang ve` khớp `13`; `100%_\` khớp `0`; chuỗi số quá dài trả `200` rỗng an toàn — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

### TC-022-004: Phân quyền truy cập Lịch sử đơn hàng (`SCR-14`) & thống kê lọc đơn
- **Loại:** Permission
- **Mức:** API / E2E · **Ưu tiên:** P0
- **Traceability:** `US-019` (AC #1) · `BR-04`, `BR-19` · `SCR-14` · `F3.5` · `PER-01..06`
- **Điều kiện tiên quyết:** Đủ tài khoản `TD-ACC-01..06`.
- **Các bước:**
  1. Thử truy cập `SCR-14` và gửi yêu cầu lấy danh sách/thống kê khi chưa đăng nhập (`PER-01`) hoặc bằng `PER-02 (Staff)`, `PER-03 (Chef)`.
  2. Đăng nhập lần lượt `PER-04 (Cashier)`, `PER-05 (Manager)`, `PER-06 (Admin)` để truy cập `SCR-14`.
- **Kết quả mong đợi:** Chưa đăng nhập bị từ chối xác thực; `PER-02`/`PER-03` bị từ chối quyền (chuyển sang `SCR-06` trên giao diện); `PER-04`/`PER-05`/`PER-06` xem và lọc bình thường. *(Nguồn: US-019 AC#1 / BR-04, BR-19)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: ẩn danh `401`, `STAFF` `403`, `CHEF` `403`, `CASHIER` `200`, `MANAGER` `200`, `ADMIN` `200` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json))*

### TC-022-005: Bảng *Chi tiết giao dịch* trên `SCR-22` tải nối tiếp `20` đơn/lượt & chặn vai trò thấp hơn
- **Loại:** Happy / Permission
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-023` (AC #2, AC #3) · `BR-22`, `BR-39` · `SCR-22` · `F6.3` · `PER-02..06`
- **Điều kiện tiên quyết:** Khoảng ngày có `> 20` đơn hoàn tất đã thanh toán (`TD-22-ORD-01`).
- **Các bước:**
  1. Đăng nhập `TD-ACC-05` (`MANAGER`), mở `SCR-22` và chọn khoảng ngày có `> 20` đơn đã thanh toán.
  2. Kiểm tra các cột (mã đơn, thời gian thanh toán, nhân viên, trạng thái, tổng tiền) trên lượt đầu.
  3. Bấm **Tải thêm** đến hết danh sách và kiểm tra không lặp đơn.
  4. Thử truy cập bằng `PER-02`, `PER-03`, `PER-04`.
- **Kết quả mong đợi:** Lượt đầu tối đa `20` đơn, hiển thị đầy đủ thời gian thanh toán/nhân viên/trạng thái/tổng tiền (không bị trống hoặc lệch trường), bấm *Tải thêm* nối tiếp đúng thứ tự không trùng; `PER-02`/`PER-03`/`PER-04` bị chặn quyền (`SCR-06`). *(Nguồn: US-023 AC#2, AC#3 / BR-22, BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `STAFF`/`CHEF`/`CASHIER` `403`; `MANAGER` trên `SCR-22` tải trang 1 đúng `20` dòng, bấm *Tải thêm* đủ `25` đơn đã thanh toán, hiện đủ thời gian/nhân viên/`VND` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [tc-022-005-revenue-cursor.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-005-revenue-cursor.png))*

---

## Nhóm 3 — Lịch sử Biến động Kho (`SCR-18`: `US-012`, `BR-04`, `BR-39`)

### TC-022-006: Lọc loại biến động kho & tải nối tiếp `20` giao dịch/lượt vượt mốc `100` dòng
- **Loại:** Happy / Edge / Permission
- **Mức:** E2E / API · **Ưu tiên:** P1
- **Traceability:** `US-012` (AC #3) · `BR-04`, `BR-39` · `SCR-18` · `F5.4` · `PER-02..06`
- **Điều kiện tiên quyết:** `TD-22-INV-01` (`108` giao dịch đủ 3 loại) và các vai trò `TD-ACC-02..06`.
- **Các bước:**
  1. Đăng nhập `TD-ACC-03` (`CHEF`), mở `SCR-18` → tab *Lịch sử kho*.
  2. Bấm **Tải thêm** nhiều lượt liên tiếp cho đến khi tải hết toàn bộ `108` giao dịch.
  3. Chọn lọc lần lượt *Nhập kho*, *Kiểm kê*, *Trừ theo đơn*.
  4. Thử truy cập bằng `PER-02 (Staff)` và `PER-04 (Cashier)`.
- **Kết quả mong đợi:** Mỗi lượt lấy tối đa `20` giao dịch mới nhất trước; tải đủ **`108` giao dịch** (không bị cắt ở `100` dòng), không trùng; lọc theo loại hiển thị đúng bản ghi tương ứng; `PER-02`/`PER-04` bị chặn quyền. *(Nguồn: US-012 AC#3 / BR-04, BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(Run #2 `2027-01-02`, **`BUG-007 Verified`**: `STAFF`/`CASHIER` `403`; `CHEF` tải đủ `108` giao dịch vượt mốc `100`, lọc 3 loại đúng `36`/loại; xác minh nhãn `"Trừ theo đơn"` thay mã thô `CONSUME` với `rawConsumeCount=0`, `truTheoDonCount=8` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json) · [tc-022-006-consume-label-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-006-consume-label-fixed.png))*

---

## Nhóm 4 — Nhật ký Bảo mật Hệ thống (`SCR-26`: `US-024`, `BR-04`, `BR-39`)

### TC-022-007: Chủ quán xem, lọc (gồm lỗi 2FA & email ký tự đặc biệt) và tải nối tiếp `25` sự kiện/lượt; chặn `PER-01..05`
- **Loại:** Permission / Happy / Edge
- **Mức:** E2E / API · **Ưu tiên:** P0
- **Traceability:** `US-024` (AC #4) · `BR-04`, `BR-39` · `SCR-26` · `F6.4` · `PER-01..06`
- **Điều kiện tiên quyết:** `TD-22-AUD-01` (`≥ 32` sự kiện, gồm `TOTP_*_FAILED` và 2 email chứa ký tự đặc biệt/gần giống) và `TD-ACC-01..06`.
- **Các bước:**
  1. Kiểm tra `PER-01..05` không thấy khu vực *Nhật ký bảo mật* trên `SCR-26` và bị từ chối khi gửi yêu cầu trực tiếp.
  2. Đăng nhập `PER-06 (Admin)` vào `SCR-26`, kiểm tra lượt tải đầu `25` sự kiện và bấm **Tải thêm** đến hết danh sách (không trùng, không chứa mật khẩu/mã OTP/token).
  3. Lọc theo từng loại sự kiện lỗi 2FA (`TOTP_SETUP_FAILED`, `TOTP_CONFIRM_FAILED`, `TOTP_DISABLE_FAILED`), mức độ cảnh báo, và nhập `user_pct%` vào ô tìm email (đợi độ trễ nhẹ).
- **Kết quả mong đợi:** Chỉ `PER-06` truy cập được; tải đủ toàn bộ sự kiện theo lượt `25` mới nhất trước, không lộ dữ liệu bí mật; tìm `user_pct%` **chỉ** khớp đúng `user_pct%@example.test` (không khớp `userXpctY@example.test`). *(Nguồn: US-024 AC#4 / BR-04, BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(2027-01-02, commit `b07ed64`: `PER-01` `401`, `PER-02..05` `403` và ẩn trên giao diện `MANAGER`; `ADMIN` tải trang 1 `25` dòng, bấm *Tải thêm* đủ `44` sự kiện không lộ bí mật; tìm `user_pct%` chỉ khớp `user_pct%@example.test`; có đủ `TOTP_*_FAILED` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [tc-022-007-security-audit-cursor.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-007-security-audit-cursor.png))*

---

## Nhóm 5 — Trạng thái UI, Song ngữ, Light/Dark & Responsive (`BR-24`, `BR-39`)

### TC-022-008: Đủ 5 trạng thái UI, nhãn *Tải thêm* / *Đã hiển thị toàn bộ* theo `VI`/`EN`, Light/Dark & Desktop/Mobile
- **Loại:** UI-State / i18n / Responsive
- **Mức:** E2E · **Ưu tiên:** P1
- **Traceability:** `US-012` (AC #3), `US-019` (AC #3), `US-023` (AC #3), `US-024` (AC #4) · `BR-24`, `BR-39` · `SCR-14`, `SCR-18`, `SCR-22`, `SCR-26` · `PER-03..06`
- **Điều kiện tiên quyết:** Bộ dữ liệu `TD-22-*` và trình duyệt ở 2 kích thước Desktop (`1440×900`) & Mobile (`390×844`).
- **Các bước:**
  1. Kiểm tra thanh *Tải thêm* trên `SCR-14`, `SCR-18`, `SCR-22`, `SCR-26` ở cả `VI` / `EN` và `Light` / `Dark`.
  2. Kiểm tra trạng thái đang tải (nút khóa chống bấm đúp + biểu tượng tải), trạng thái rỗng khi lọc không có kết quả, và trạng thái hết dữ liệu.
  3. Kiểm tra bố cục bảng/thẻ không tràn ngang trên Mobile `390×844`.
- **Kết quả mong đợi:** Chuyển đổi mượt mà giữa *"Tải thêm"* / *"Load more"* và *"Đã hiển thị toàn bộ"* / *"All items loaded"*; đủ tương phản ở cả Light & Dark Mode; không vỡ/tràn giao diện trên Desktop và Mobile; không phát sinh lỗi hiển thị khi kết quả rỗng. *(Nguồn: US-012/019/023/024 / BR-24, BR-39)*
- **Trạng thái duyệt:** Approved (Lê Quốc Huy, 2027-01-02)
- **Kết quả chạy:** PASS — *(Run #2 `2027-01-02`, **`BUG-006 Verified`**: `EN` `Load more`/`All items loaded`, trạng thái rỗng, không tràn ngang Mobile `390×844`; độ tương phản Dark Mode đạt WCAG AA/AAA (`5.46:1`–`10.35:1`) và Light Mode `10.52:1` — [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json) · [tc-022-008-mobile-en-dark-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-008-mobile-en-dark-fixed.png) · [test-report.md](./test-report.md#bug-006))*

---

## Ma trận bao phủ (`US/AC → TC`)

| User Story | Ưu tiên | AC được phủ | TC ánh xạ |
|---|---|---|---|
| `US-012` | P1 | AC #3 (lọc & tải nối tiếp lịch sử kho vượt 100 dòng) | `TC-022-006`, `TC-022-008` |
| `US-019` | P1 | AC #1 (RBAC), AC #3 (gom ngày, tìm an toàn, tải nối tiếp 25), AC #4 (chip không về 0, parity, xóa mềm) | `TC-022-001`, `TC-022-002`, `TC-022-003`, `TC-022-004`, `TC-022-008` |
| `US-023` | P2 | AC #2 (RBAC), AC #3 (tải nối tiếp 20 đơn `SCR-22`) | `TC-022-005`, `TC-022-008` |
| `US-024` | P1 | AC #4 (Nhật ký bảo mật `PER-06`, lọc & tải nối tiếp 25) | `TC-022-007`, `TC-022-008` |

**Tổng gói `022`:** `8` TC (`P0`: `4`, `P1`: `4`, `P2`: `0`) · **Trạng thái:** `8/8` `Approved` (`2027-01-02`, Lê Quốc Huy) · **Run #2:** ✅ **`8/8` `PASS` (Gate 4 đóng `2027-01-02`, `BUG-006` & `BUG-007` `Verified`, `0` lỗi mở)** ([test-report.md](./test-report.md)).

---

## Automation Mapping

| TC | Endpoint / Lớp test liên quan trong repo |
|---|---|
| `TC-022-001` | `GET /api/v1/analytics/orders/history/cursor` · `PostgresFlywayAndDomainIT`, `OrderQueryServiceTest`, `frontend/tests/unit/orderHistoryDates.test.js` |
| `TC-022-002` | `GET /api/v1/analytics/orders/summary` + `/history/cursor` · `PostgresFlywayAndDomainIT`, `AnalyticsServiceTest` |
| `TC-022-003` | `SearchTextNormalizerTest`, `OrderSearchCriteria`, `PostgresFlywayAndDomainIT`, `frontend/tests/unit/cursorPagination.test.js` |
| `TC-022-004` | `RbacHardeningSecurityTest` (`/orders/history/cursor`), `CoreApiSecurityIntegrationTest` |
| `TC-022-005` | `GET /api/v1/analytics/orders/cursor` · `AnalyticsServiceTest`, `RbacHardeningSecurityTest`, `PostgresFlywayAndDomainIT` (`factFirstPagePlan`/`factCursorPlan`) |
| `TC-022-006` | `GET /api/v1/inventory/movements/cursor` · `StockMovementServiceTest`, `PostgresFlywayAndDomainIT` (`movementsPlan`) |
| `TC-022-007` | `GET /api/v1/security/audit-logs/cursor` · `SecurityAuditLogServiceTest`, `PostgresFlywayAndDomainIT` (`auditEventPlan`/`auditEmailGinPlan`) |
| `TC-022-008` | `frontend/tests/unit/cursorPagination.test.js` (`CursorLoadMoreBar`), Playwright E2E `VI`/`EN` + Light/Dark + Mobile |
