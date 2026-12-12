# UAT Results — Biên bản Kiểm thử Chấp nhận Người dùng (`Tuần 5 · Verify & Release`)

> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Phạm vi báo cáo:** Tổng hợp toàn bộ các đợt kiểm thử End-to-End, Playwright live và nghiệm thu hành vi người dùng thực tế đã ghi nhận trong repo tính đến ngày `2026-12-12`.  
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
| **`UAT-06`** | Đa vai trò Realtime (5 contexts) · `SCR-05/11/12/27` | Khách đặt món & gọi nhân viên đồng bộ tức thời sang 2 tab `STAFF`, `CHEF`, `CASHIER`, `MANAGER`; logout dọn kết nối sạch; mất mạng reconnect tự hồi `"Trực tuyến"` sau ~6.5s. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` (`REM-016`) | **PASS** *(kèm 1 tối ưu `BUG-AG-005`)* |
| **`UAT-07`** | Đầu bếp (`PER-03`) · `SCR-12` | Màn hình Bếp KDS chuyển chế độ *Gom món nấu / Theo tiến độ*, *Làm mới*, mở *Báo hết món* trên cả 6 kích thước màn hình (`1920×1080` → `360×800`, 3 vòng resize). | `reports/group-c-verification/C3_VERIFICATION_REPORT.md` (`ACCEPTED`, `0` overlap, `214/214` FE tests) | **PASS** |
| **`UAT-08`** | Thu ngân (`PER-04`) · `SCR-11` | Chốt thanh toán Tiền mặt hoàn chỉnh (`Order #659`, `1.742.000 VND`), chống double-click (`1` POST), API từ chối thanh toán trùng (`400 ORDER_ALREADY_PAID`), giữ trạng thái bàn `OCCUPIED` khi `SERVING + PAID`. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` (`REM-015`) | **PASS** |
| **`UAT-09`** | Quản lý (`PER-05`) · `SCR-11/14/18/21` | Kiểm tra responsive 6 viewports (`1920×1080` → `360×800`) cho Sơ đồ bàn, Kho, Lịch sử hóa đơn, Nhân sự; `ConfirmModal` light/dark & `StatusModal`. | `reports/antigravity-implementation/BATCH_A4_VERIFICATION_REPORT.md` + `Group C` | **PASS** |
| **`UAT-10`** | Quy tắc ưu đãi nối tiếp (`Spec 014`) & Sơ đồ bàn mới (`Spec 015`) | Unit test Backend (`424/424` gồm Surefire + Testcontainers PG16/Redis7 ở Spec 014) và Frontend (`194/194` ở Spec 014 → `214/214` ở Batch C3) xác minh công thức `557.000 → 50.130đ`. | [OrderPricingServiceTest.java](../backend/src/test/java/com/qros/modules/order/service/OrderPricingServiceTest.java) & [selfCheckout.test.js](../frontend/tests/unit/selfCheckout.test.js) | **PASS (Automated)** |
| **`UAT-11`** | PayOS VietQR Webhook Callback & Live Toppings | Giao dịch chuyển khoản thật / webhook callback trả về từ PayOS sandbox (đã pass kiểm thử chữ ký sai `400`) và món có toppings thật trên DB seed. | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` | **NOT VERIFIED Live** *(thiếu PayOS sandbox simulator & DB topping seed)* |
| **`UAT-12`** | Quản trị (`SCR-27`, `SCR-13`) — Các lỗi mở đã xác nhận | Bấm *"Hủy yêu cầu"* trên `ServiceRequestCard` (`BUG-AG-007` đang no-op); nhân viên `STAFF` mở chi tiết đơn Mang về (`BUG-FE-026` trả `403`, chờ BA chốt `BD-01`). | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md` & `reports/antigravity-review/09_AUDIT_COMPLETION_REPORT.md` | **Còn lỗi mở (Open Items)** |

---

## 2. Kết luận & Xác nhận Nghiệm thu (UAT Sign-Off)

- **Phạm vi QA Baseline Đợt 1 (`06-qa/000-baseline/`):** **`37/37` TC `P0` `Approved` đạt `PASS`** (`BUG-001..003` đã đóng `Verified`), được **Lê Quốc Huy** phê duyệt Gate 4 Run #3 ngày `2026-12-07`.
- **Phạm vi Regression & Responsive sau nâng cấp (`Batch A1–A4` & `Group C`):** Các luồng cốt lõi (*Auth, QR Session, Cash Payment + Idempotency, Multi-role WebSocket, KDS 6-viewport, Tables 6-viewport, Design Tokens*) hoạt động ổn định với **`0` console errors**; bộ unit test Frontend đạt **`214/214` PASS** ở lần xác minh cuối (`C3`).
- **Điều kiện đóng hoàn toàn trước khi release production:**
  1. Xử lý dứt điểm `BUG-AG-007` (hủy yêu cầu phục vụ trên admin) và chốt `BD-01..05` với BA/PO (gồm `BUG-FE-026`).
  2. Tối ưu `BUG-AG-005` (gom subscription STOMP tránh trùng).
  3. Test live PayOS sandbox callback & thêm dữ liệu seed món có topping để kiểm chứng `UAT-11`.
  4. Hợp nhất nhánh `refactor/frontend` về `master` và kiểm tra trực tiếp trên bản deployed.

| Vai trò ký duyệt | Họ tên | Quyết định | Ngày & Ghi chú |
|---|---|---|---|
| **Product Owner / Đại diện nghiệm thu** | `Lê Quốc Huy` | ✅ Chấp nhận | `12/12/2026` |
| **QA / Kiểm thử độc lập** | `Alpha Team QA` | Đã ghi nhận đủ bằng chứng Run #1–#3 + Batch `A1..A4` + Group C | `12/12/2026` |
