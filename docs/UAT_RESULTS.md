# UAT Results — Biên bản Kiểm thử Chấp nhận Người dùng (`Tuần 5 · Verify & Release`)

> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Phạm vi báo cáo:** Tổng hợp toàn bộ các đợt kiểm thử End-to-End, Playwright live, nghiệm thu hành vi người dùng thực tế và smoke-test Production Deployed MVP (`v1.2.0`) tính đến ngày `2026-12-17`.  
> **Nguyên tắc trung thực:** Mọi trạng thái `PASS` dưới đây đều dựa trên kết quả chạy thực tế đã có log/screenshot trong `docs/knowledge/06-qa/000-baseline/` và `reports/`. Các mục chưa có môi trường kiểm chứng thực tế được ghi rõ `NOT VERIFIED` hoặc `Draft`.

---

## 1. Tổng hợp Mức độ Chấp nhận theo Kịch bản Người dùng (User Scenarios)

| Mã UAT | Vai trò & Màn hình | Kịch bản nghiệm thu người dùng | Nguồn bằng chứng thực tế | Kết quả |
|---|---|---|---|---|
| **`UAT-01`** | Thực khách (`PER-01`) · `SCR-05` | Quét QR hợp lệ tải đúng bàn & thực đơn; chuyển đổi song ngữ `VI ↔ EN` và `Light / Dark` không vỡ giao diện. | [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) (`TC-000-001` Run #3) + `Batch A1/A4` | **PASS** |
| **`UAT-02`** | Thực khách (`PER-01`) · `SCR-05` | Quét QR sai chữ ký (`?sig=` bị sửa) bị chặn đặt món ngay từ đầu và hiện thông báo liên hệ nhân viên. | [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) (`TC-000-002` Run #3, fix `Spec 013`) | **PASS** |
| **`UAT-03`** | Thực khách (`PER-01`) · `SCR-05` | Chọn món, chọn tùy chọn topping (`+8.000đ`), nhập ghi chú, lọc danh mục trống hiện *Empty State + Xóa bộ lọc* (`25` món khôi phục). | [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) (`TC-000-015`, `TC-000-017` Run #3) | **PASS** |
| **`UAT-04`** | Khách & Trạng thái hệ thống · `SCR-07..09` | Mất mạng (`/offline`), trang không tồn tại (`404`), lỗi hệ thống (`/error/500`) đều hiển thị UI thân thiện + banner `OfflineIndicator`. | [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) (`TC-000-003`) + `reports/antigravity-implementation/BATCH_A4_VERIFICATION_REPORT.md` | **PASS** |
| **`UAT-05`** | Nhân sự 4 vai trò nội bộ · `SCR-02` | Đăng nhập đúng điều hướng trang theo vai trò (`STAFF`, `CHEF`, `CASHIER`, `MANAGER`), reload giữ phiên (`/auth/refresh -> 200`), đổi ngôn ngữ/theme cô lập theo tài khoản. | [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) (`TC-000-004`) + `reports/antigravity-review/09_AUDIT_COMPLETION_REPORT.md` + `Batch A3` | **PASS** |
| **`UAT-06`** | Đa vai trò Realtime (5 contexts) · `SCR-05/11/12/27` | Khách đặt món & gọi nhân viên đồng bộ tức thời sang 2 tab `STAFF`, `CHEF`, `CASHIER`, `MANAGER`; logout dọn kết nối sạch; mất mạng reconnect tự hồi `"Trực tuyến"` sau ~6.5s. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` (`REM-016`) + `C2_VERIFICATION_REPORT.md` | **PASS** *(`BUG-AG-005` đã sửa bằng `topicChannels` multiplexing)* |
| **`UAT-07`** | Đầu bếp (`PER-03`) · `SCR-12` | Màn hình Bếp KDS chuyển chế độ *Gom món nấu / Theo tiến độ*, *Làm mới*, mở *Báo hết món* trên cả 6 kích thước màn hình (`1920×1080` → `360×800`, 3 vòng resize). | `reports/group-c-verification/C3_VERIFICATION_REPORT.md` (`ACCEPTED`, `0` overlap, `214/214` FE tests) | **PASS** |
| **`UAT-08`** | Thu ngân (`PER-04`) · `SCR-11` | Chốt thanh toán Tiền mặt hoàn chỉnh (`Order #659`, `1.742.000 VND`), chống double-click (`1` POST), API từ chối thanh toán trùng (`400 ORDER_ALREADY_PAID`), giữ trạng thái bàn `OCCUPIED` khi `SERVING + PAID`. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` (`REM-015`) | **PASS** |
| **`UAT-09`** | Quản lý (`PER-05`) · `SCR-11/14/18/21` | Kiểm tra responsive 6 viewports (`1920×1080` → `360×800`) cho Sơ đồ bàn, Kho, Lịch sử hóa đơn, Nhân sự; `ConfirmModal` light/dark & `StatusModal`. | `reports/antigravity-implementation/BATCH_A4_VERIFICATION_REPORT.md` + `Group C` | **PASS** |
| **`UAT-10`** | Quy tắc ưu đãi nối tiếp (`Spec 014`) & Sơ đồ bàn mới (`Spec 015`) | Unit test Backend (`424/424` ở Spec 014 → `426/426` ở Run #4) & Frontend (`194/194` → `214/214`) cùng Playwright E2E **`TC-000-059`** (`278.000 → -27.800 (10%) → -245.196 (CUCKIT 98%) → 5.004 VND`); *(ví dụ minh họa trong `Spec 014` `557.000 → 50.130 VND` giả định 0% phí DV & 0% VAT)*. | [OrderPricingServiceTest.java](../backend/src/test/java/com/qros/modules/order/service/OrderPricingServiceTest.java), [selfCheckout.test.js](../frontend/tests/unit/selfCheckout.test.js) & [tc-000-059-result.json](../artifacts/qa-e2e/000-baseline/tc-000-059-result.json) | **PASS (Automated + E2E `TC-000-059`)** |
| **`UAT-11`** | PayOS VietQR Webhook Callback & Live Toppings | Giao dịch chuyển khoản thật / webhook callback trả về từ PayOS sandbox (đã pass kiểm thử chữ ký sai `400`) và món có toppings thật trên DB seed. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` | **NOT VERIFIED Live** *(thiếu PayOS sandbox simulator & DB topping seed)* |
| **`UAT-12`** | Quản trị (`SCR-27`, `SCR-13`) — Hạng mục đã sửa & tồn đọng | `BUG-AG-007` (nút *"Hủy yêu cầu"* trên `ServiceRequestCard`) đã sửa trong code (`onCancel(request)`, `Batch C1`); còn **`BUG-FE-026`** (`STAFF` mở chi tiết đơn Mang về trả `403`, `BD-01` đã duyệt hướng Option A, **chưa triển khai code**). | `reports/group-c-verification/C1_IMPLEMENTATION_REPORT.md` & `reports/group-b-planning/01_GROUP_B_DECISION_RECORD.md` | **Còn 1 mục chờ code (`BUG-FE-026` / `BD-01..05`)** |
| **`UAT-13`** | **Deployed MVP (`v1.2.0` Live Smoke-Test)** · Render + Vercel + `app.wqros.app` | Kiểm chứng trực tiếp bản triển khai sau `bc49d72` (`2026-12-17`): Render `/actuator/health` trả `{"groups":["liveness","readiness"],"status":"UP"}`; `SCR-05` bàn `08` (QR ký hợp lệ) tải `7` danh mục/`2` combo/`19` món, `VI ↔ EN`, `Sáng ↔ Đêm`, thêm/giảm giỏ hàng; QR sai chữ ký khóa đặt món & `Gọi NV`; Landing (`wqros.vercel.app`), Login Manager, Dashboard & `SCR-11` hiển thị đầy đủ tính năng `v1.2.0` (lọc khu vực, tìm bàn, `Chi tiết / Sơ đồ gọn`) với `0` lỗi HTTP `>= 400` và `0` console error. | [deployed-v1.2.0-tables.png](../artifacts/qa-e2e/000-baseline/deployed-v1.2.0-tables.png) · `https://order-by-qr.onrender.com/actuator/health` · `https://app.wqros.app` · `https://wqros.vercel.app` | **PASS (Live `2026-12-17`)** |

---

## 2. Kết luận & Xác nhận Nghiệm thu (UAT Sign-Off)

- **Phạm vi QA Baseline Đợt 1 (`06-qa/000-baseline/`):** **`37/37` TC `P0` `Approved` đạt `PASS`** (`BUG-001..003` đã đóng `Verified`; `71` TC Đợt 2 `Draft` gồm `11` `P0` + `38` `P1` + `22` `P2`), được **Lê Quốc Huy & Đào Duy Nhật** phê duyệt **Gate 4 Run #4 ngày `2026-12-12`** (`426/426` BE + `214/214` FE + Playwright `TC-000-059`).
- **Phạm vi Regression & Responsive sau nâng cấp (`Batch A1–A4` & `Group C`):** Các luồng cốt lõi (*Auth, QR Session, Cash Payment + Idempotency, Multi-role WebSocket `topicChannels`, `ServiceRequestCard` cancel, KDS 6-viewport, Tables 6-viewport, Design Tokens*) hoạt động ổn định với **`0` console errors**; bộ unit test Frontend đạt **`214/214` PASS** ở lần xác minh cuối (`C3`).
- **Điều kiện đóng hoàn toàn trước khi release mở rộng:**
  1. Triển khai code cho **`BD-01..05`** (đã duyệt hướng Option A, nổi bật `BUG-FE-026` quyền xem active Takeaway của `STAFF`).
  2. Test live PayOS sandbox callback & thêm dữ liệu seed món có topping để kiểm chứng `UAT-11`.
  3. Hoàn tất **`71` TC Đợt 2** (`11` `P0` + `38` `P1` + `22` `P2`) trong `06-qa/000-baseline/`.
  4. **Đã hoàn tất (`2026-12-12`–`2026-12-17`):** Sửa `BUG-AG-007` (`C1`), `BUG-AG-005` (`C2`), `BUG-AG-006` (`C3`), hợp nhất nhánh `refactor/frontend` về `master` (`PR #22`, tag `v1.2.0`, commit `bc49d72`) và smoke-test trực tiếp bản deployed (`UAT-13` `PASS`).

| Vai trò ký duyệt | Họ tên | Quyết định | Ngày & Ghi chú |
|---|---|---|---|
| **Product Owner / Đại diện nghiệm thu** | `Lê Quốc Huy` | ✅ Chấp nhận | `12/12/2026` *(cập nhật smoke-test Deployed MVP `17/12/2026`)* |
| **QA / Kiểm thử độc lập** | `Đào Duy Nhật (Alpha Team QA)` | Đã ghi nhận đủ bằng chứng Run #1–#4 + Batch `A1..A4` + Group C + Deployed MVP (`UAT-13`) | `17/12/2026` *(cập nhật đồng bộ `2026-12-20`)* |
