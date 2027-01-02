# Test Report — `022-cursor-pagination-and-order-filters`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6)
> **Trạng thái cổng:** ✅ **GATE 4 — ĐÃ XÁC NHẬN (`Đạt`)** bởi **Lê Quốc Huy** (`2027-01-02` — Run #2: **`8/8 PASS`**, `BUG-006` & `BUG-007` đã **`Verified`**, `0` lỗi mở).

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Ngày chạy / Commit | **Run #1:** `2027-01-02` · commit `b07ed64` (`feat/cursor-pagination-and-order-filters`)<br/>**Run #2 *(re-verify `BUG-006` & `BUG-007`)*:** `2027-01-02` · working tree trên `b07ed64` (Nhánh B Fast Track — sửa 6 file FE + 1 unit test) |
| Môi trường | **100% Local cô lập** (đã dọn sạch sau khi chạy, không chạm Production hay `order_by_qr_dev`): PostgreSQL 16 tạm (`order_by_qr_qa_tmp`, `V1–V1.35`), Redis 7 DB `15`, mock SMTP cục bộ (`127.0.0.1:10255`), Backend JAR `:18080` (`--app.security.trust-proxy-headers=true`, `--app.security.trusted-proxy-hops=0`), Frontend Vite `:15173`, Playwright Chromium headless (`1440×900` & `390×844`). |
| Kiểm thử tự động nền *(commit `b07ed64`)* | 1. Backend: `mvn -f backend/pom.xml --batch-mode -o -Daether.syncContext.named.factory=noop spotless:apply verify` — **`BUILD SUCCESS`** (Spotless sạch, ArchUnit `11/11`, `BackendMessageLanguageTest` PASS, Surefire **`537/537`**, Failsafe PG16 + Redis 7 **`14/14`**).<br/>2. Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` — **`266/266` PASS**, ESLint `0` lỗi/cảnh báo, Vite + PWA build sạch (`93` precache entries). |
| Kịch bản E2E / API đã chạy | **Run #1:** 16 TC `Approved` ([e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json)), phát hiện `BUG-006` & `BUG-007` (`Minor`) khi rà ảnh PNG.<br/>**Run #2:** tái kiểm chứng `TC-022-008` (đo tương phản WCAG thực tế Dark/Light + EN + Empty + Mobile) & `BUG-007` (`SCR-18` `CONSUME`) ([bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json)). |
| Tham chiếu Test Cases | [test-cases.md](./test-cases.md) (`8/8` `Approved` bởi Lê Quốc Huy ngày `2027-01-02`) |
| Bằng chứng lưu trữ | [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json) · ảnh PNG trước/sau |

## 2. Tóm tắt kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng TC `Approved` (`022`) | **`8`** (`P0`: `4`, `P1`: `4`, `P2`: `0`) |
| **`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`** | **`8` PASS · `0` FAIL · `0` BLOCKED · `0` NOT RUN** *(Run #2; Run #1: `7` PASS · `1` FAIL)* |
| Độ bao phủ AC (`US-012/019/023/024`) | `100%` AC trong phạm vi có TC đã chạy (`TC-022-001..008`) |
| Lỗi mở (`BUG-xxx`) | **`0`** (`BUG-006` & `BUG-007` mức `Minor` đã xác minh đóng **`Verified`** ở Run #2) |

## 3. Chi tiết từng Test Case

| TC | Ưu tiên | Kết quả | Bằng chứng chính |
|---|---|---|---|
| `TC-022-001` | P0 | **`PASS`** | Trang 1 gồm `27` dòng bảng (`25` đơn + `2` tiêu đề ngày duy nhất: `"Thứ 7 · 02/01/2027 · Hôm nay"`, `"Thứ 6 · 01/01/2027 · Hôm qua"`). Chèn `1` đơn mới vào đầu khi đang ở trang 1 rồi bấm *Tải thêm* → tải đủ `36` đơn gốc, `0` trùng lặp, đơn mới không làm lệch con trỏ; thứ tự trùng microsecond ổn định — [tc-022-001-history-grouped-loadmore.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-001-history-grouped-loadmore.png) |
| `TC-022-002` | P0 | **`PASS`** | `allCount=37` (`25 + 4 + 6 + 2`), đơn xóa mềm không có trong bảng thống kê (`softDeletedInFact=0`). Bấm cả 4 chip trạng thái đều giữ nguyên số đếm 3 chip còn lại và khớp 100% danh sách ↔ thẻ thống kê — [tc-022-002-status-chips-parity.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-002-status-chips-parity.png) |
| `TC-022-003` | P1 | **`PASS`** | `DINE_IN=24`, `TAKEAWAY=13`; tìm `#<id>` khớp `1`; tìm có dấu `sân` khớp `24`; tìm không dấu `mang ve` khớp `13`; ký tự đặc biệt `100%_\` khớp `0`; chuỗi số quá dài (`999...`, `#999...`) trả `200` rỗng an toàn — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) |
| `TC-022-004` | P0 | **`PASS`** | Ẩn danh `401`, `STAFF` `403`, `CHEF` `403`, `CASHIER` `200`, `MANAGER` `200`, `ADMIN` `200` — [e2e-results.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/e2e-results.json) |
| `TC-022-005` | P1 | **`PASS`** | `STAFF`/`CHEF`/`CASHIER` bị chặn `403`; `MANAGER` mở `SCR-22` tải trang 1 đúng `20` dòng, bấm *Tải thêm* đủ `25` đơn đã thanh toán (`24` + `1` live), hiển thị đầy đủ thời gian/nhân viên (`QA Cashier`)/trạng thái/`VND` — [tc-022-005-revenue-cursor.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-005-revenue-cursor.png) |
| `TC-022-006` | P1 | **`PASS`** *(`BUG-007 Verified`)* | `STAFF`/`CASHIER` bị chặn `403`; `CHEF` bấm *Tải thêm* tải đủ `108` giao dịch vượt mốc `100` (`uiBadge="108 giao dịch"`), lọc 3 loại đúng `36` dòng/loại. *Run #2:* `rawConsumeCount=0`, hiển thị đủ `"Trừ theo đơn"` (`8`), `"Kiểm kê"` (`8`), `"Nhập kho"` (`7`) — [tc-022-006-consume-label-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-006-consume-label-fixed.png) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json) |
| `TC-022-007` | P0 | **`PASS`** | `PER-01` `401`, `PER-02..05` `403` (ẩn khu vực trên `SCR-26` của `MANAGER`); `ADMIN` tải trang 1 đúng `25` dòng, bấm *Tải thêm* đủ `44` sự kiện không trùng/không lộ bí mật; tìm `user_pct%` chỉ khớp đúng `user_pct%@example.test`; lọc đủ `TOTP_*_FAILED` — [tc-022-007-security-audit-cursor.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-007-security-audit-cursor.png) |
| `TC-022-008` | P1 | **`PASS`** *(`BUG-006 Verified`)* | *Run #2:* `EN` (`Load more` / `All items loaded`), trạng thái rỗng khi không khớp, không tràn ngang Mobile (`390×844`), Dark Mode đạt WCAG AA/AAA trên mọi thành phần đã đo (`Refresh` `9.39:1`, tổng thu `9.39:1`, tiêu đề ngày `10.35:1`, mã đơn `9.39:1`, bàn `10.26:1`, `Takeaway` `5.46:1`), Light Mode `10.52:1` — [tc-022-008-mobile-en-dark-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-008-mobile-en-dark-fixed.png) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json) |

## 4. Bug Reports phát hiện trong Pha 5–6

### BUG-006: Độ tương phản Dark Mode thấp trên màn hình Lịch sử đơn hàng (`SCR-14`)
- **Mức độ:** Minor | **Trạng thái:** **`Verified`** *(Run #2, `2027-01-02`)*
- **Truy vết:** `TC-022-008` · `US-019` (AC #3) · `BR-24`, `BR-39` · `SCR-14`
- **Môi trường / commit:** Local cô lập (Playwright Chromium `390×844`, Dark Mode, `EN`), commit `b07ed64`, `2027-01-02`
- **Các bước tái hiện:**
  1. Đăng nhập tài khoản `CASHIER`, chuyển chế độ giao diện sang **Dark Mode**.
  2. Mở màn hình Lịch sử đơn hàng (`SCR-14`) và quan sát phần tổng thu, tiêu đề nhóm ngày, mã đơn, nhãn bàn, số tiền và nút làm mới.
- **Thực tế vs Mong đợi:**
  - *Mong đợi (`TC-022-008` / `DESIGN_SYSTEM.md` WCAG 2.1 AA / `BR-24`):* Đủ độ tương phản dễ đọc ở cả Light & Dark Mode.
  - *Thực tế:* Chữ xanh rừng đậm được dùng trực tiếp trên nền xanh rừng tối, khiến các số liệu chính (`1.577.000 VND`, `#226`, `77.000 VND`, `Sat · 02/01/2027 · Today`, `Table Sân 1`, nút `Refresh`, nhãn `Preparing`/`Cancelled`) bị chìm và rất khó đọc.
- **Gợi ý vị trí kỹ thuật để Dev kiểm tra *(chỉ tham chiếu)*:** `frontend/src/features/order-management/ui/history/{OrderHistoryStats,OrderHistoryTable,OrderHistoryRow}.jsx` dùng `text-[var(--qros-forest)]` và chưa có biến chữ tương phản Dark Mode (`--qros-forest-ink` / `dark:text-[var(--qros-lime)]`).
- **Bằng chứng Run #1:** [tc-022-008-mobile-en-dark.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-008-mobile-en-dark.png)
- **Khắc phục & Xác minh Run #2:** Đổi các chữ/viền nhấn từ `--qros-forest` sang `--qros-forest-ink` (và `dark:text-[var(--brand-secondary-hover)]` cho nhãn `Takeaway`, `dark:bg-[var(--qros-chart-series-5)]` cho `Preparing`, `dark:bg-[var(--qros-muted)]` cho `Cancelled`) trên `OrderHistory.jsx`, `OrderHistoryStats.jsx`, `OrderHistoryTable.jsx`, `OrderHistoryRow.jsx`, `OrderHistoryFilters.jsx`; `npm --prefix frontend test` **`266/266`**, ESLint `0`, build sạch (`93` precache entries), Playwright đo WCAG AA/AAA đạt **`5.46:1`–`10.35:1`** (Dark) & **`10.52:1`** (Light) — [tc-022-008-mobile-en-dark-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-008-mobile-en-dark-fixed.png) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json)

### BUG-007: Lịch sử biến động kho (`SCR-18`) hiển thị mã thô `CONSUME` thay vì nhãn `"Trừ theo đơn"`
- **Mức độ:** Minor | **Trạng thái:** **`Verified`** *(Run #2, `2027-01-02`)*
- **Truy vết:** `TC-022-006` · `US-012` (AC #3) · `BR-24`, `BR-39` · `SCR-18`
- **Môi trường / commit:** Local cô lập (Playwright Chromium `1440×900`, `VI`), commit `b07ed64`, `2027-01-02`
- **Các bước tái hiện:**
  1. Có dữ liệu giao dịch xuất kho loại trừ theo đơn (`CONSUME`).
  2. Đăng nhập `CHEF`, mở `SCR-18` → tab *Lịch sử xuất nhập*.
- **Thực tế vs Mong đợi:**
  - *Mong đợi:* Nhãn loại giao dịch hiển thị tiếng Việt nhất quán như trong ô lọc (*"Trừ theo đơn"*), tương tự *"Nhập kho"* và *"Kiểm kê"*.
  - *Thực tế:* Ô lọc hiển thị *"Trừ theo đơn"*, nhưng từng dòng giao dịch lại hiển thị mã thô **`CONSUME`**.
- **Gợi ý vị trí kỹ thuật để Dev kiểm tra *(chỉ tham chiếu)*:** `frontend/src/features/inventory-management/lib/inventoryConstants.js` (`movementLabels`) đang khai báo `ORDER_RESERVE`/`ORDER_RELEASE` nhưng thiếu khóa `CONSUME` của enum `StockMovementType`.
- **Bằng chứng Run #1:** [tc-022-006-inventory-movements-over100.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-006-inventory-movements-over100.png)
- **Khắc phục & Xác minh Run #2:** Bổ sung `CONSUME: 'Trừ theo đơn'` vào `movementLabels` (`inventoryConstants.js`, giữ nguyên `ORDER_RESERVE`/`ORDER_RELEASE` tương thích ngược), cập nhật `MovementList.jsx` và `inventory.test.js` (`266/266 PASS`). Playwright trên `SCR-18` xác nhận `rawConsumeCount=0`, `truTheoDonCount=8`, `nhapKhoCount=7`, `kiemKeCount=8` — [tc-022-006-consume-label-fixed.png](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/tc-022-006-consume-label-fixed.png) · [bug006-007-verify.json](../../../../artifacts/qa-e2e/022-cursor-pagination-and-order-filters/bug006-007-verify.json)

## 5. Đối chiếu Exit Criteria (`test-plan.md`)

| Tiêu chí | Ngưỡng yêu cầu | Thực tế | Đánh giá |
|---|---|---|---|
| TC `P0` chạy & `PASS` | `100%` | `4/4` (`100%`) | ✅ Đạt |
| TC `P1` chạy & `PASS` | `≥ 90%` | `4/4` (`100%`) | ✅ Đạt |
| Lỗi `Critical` / `Major` mở | `0` | `0` (`BUG-006`, `BUG-007` đã `Verified`) | ✅ Đạt |
| Mọi `FAIL` có `BUG-xxx` & `0` link gãy | Có | `0` `FAIL` · `0` link gãy | ✅ Đạt |

## 6. Discrepancies / Change Proposal & Kết quả dọn dẹp môi trường

- **Discrepancy / Change Proposal:** Không phát sinh lệch nghiệp vụ cần sửa `01-po/`, `02-design/`, `03-ba/` hay `04-tech/`. Hai phát hiện (`BUG-006`, `BUG-007`) là lỗi thực thi giao diện giao lại cho khâu coding.
- **Dọn dẹp sau kiểm thử:** Đã dừng cả 3 dịch vụ QA tạm (`:18080`, `:15173`, `:10255` đã giải phóng), xóa DB tạm `order_by_qr_qa_tmp`, xóa sạch Redis DB `15`, xóa `/tmp/qros_qa_smtp.jsonl` và `/tmp/qros-pw-e2e`, xác nhận `order_by_qr_dev` còn nguyên vẹn.

## 7. ✅ GATE 4 — ĐÃ XÁC NHẬN (`Đạt`)

- **Kết luận đã xác nhận (`2027-01-02`, Lê Quốc Huy):** ✅ **`Đạt`** (`8/8 PASS`, `P0: 4/4`, `P1: 4/4`, `0` lỗi mở; `BUG-006` & `BUG-007` mức `Minor` đã **`Verified`** sau Run #2; FE `266/266` + ESLint `0` + build sạch, BE `537/537` Surefire + `14/14` Failsafe PG16/Redis 7 tại `b07ed64`). Đã chuyển `05-specs/022-cursor-pagination-and-order-filters` sang `Archived`.
