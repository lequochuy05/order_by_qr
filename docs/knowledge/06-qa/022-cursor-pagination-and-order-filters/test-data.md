# Test Data — `022-cursor-pagination-and-order-filters` *(kèm đợt mở rộng `017`/`018`)*

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 3) · Dùng bởi [test-cases.md](./test-cases.md), [017/test-cases.md](../017-group3-security-hardening/test-cases.md), [018/test-cases.md](../018-group4-audit-logs-sessions-polish/test-cases.md)
> **Trạng thái cổng:** ✅ **GATE 2 — ĐÃ DUYỆT** bởi **Lê Quốc Huy** (`2027-01-02`). **Cấm** ghi mật khẩu, khóa API, token, số điện thoại hoặc email thật; dùng biến môi trường và tên miền `example.test`.

## 1. Tài khoản tham chiếu (`../000-baseline/test-data.md`)

Tái sử dụng trọn bộ `TD-ACC-01` (Khách QR `PER-01`), `TD-ACC-02` (`qa.staff@example.test`), `TD-ACC-03` (`qa.chef@example.test`), `TD-ACC-04` (`qa.cashier@example.test`), `TD-ACC-05` (`qa.manager@example.test`), `TD-ACC-06` (`ADMIN` qua biến `DEV_ADMIN_EMAIL` / `DEV_ADMIN_PASSWORD`). Mật khẩu mọi tài khoản test lấy từ biến môi trường (`QA_*_PASSWORD`).

## 2. Bộ dữ liệu cho `022` (`TD-22-*`)

| ID | Mô tả dữ liệu & Giá trị biên | Dùng cho | Cách tạo / Dọn dẹp |
|---|---|---|---|
| `TD-22-ORD-01` | **≥ 35 đơn hàng** trải dài tối thiểu **3 ngày khác nhau** (có đơn thuộc *Hôm nay* / *Hôm qua* để kiểm tra nhãn tương đối): gồm đơn *Tại bàn* (trên bàn có dấu **`Sân 1`**, `Sân 2`...) và *Mang về*; phủ đủ 5 trạng thái (`COMPLETED`, `AWAITING_PAYMENT`, `PENDING`, `SERVING`, `CANCELLED`); ít nhất **3 đơn trùng sát thời điểm tạo** (chênh nhau `1 µs` hoặc bằng hệt); **1 đơn đã xóa mềm**; và **1 đơn chèn mới** vào đầu danh sách giữa lúc tải lượt 1 và lượt 2. | `TC-022-001`, `TC-022-002`, `TC-022-004`, `TC-022-005`, `TC-022-008` | Tạo trên DB tạm cô lập (`order_by_qr_qa_tmp`); xóa sạch toàn bộ DB tạm sau Pha 5. |
| `TD-22-SEARCH-01` | Bộ từ khóa tìm kiếm biên: mã đơn đầy đủ (`#<id>` và `<id>`), tên bàn có dấu (**`sân`**), từ khóa mang về không dấu (**`mang ve`**, **`takeaway`**), ký tự đại diện đặc biệt (**`100%_\\`**), chuỗi số vượt giới hạn (**`99999999999999999999999999`** và **`#99999999999999999999999999`**). | `TC-022-003` | Giá trị nhập liệu trên UI/API (không lưu DB). |
| `TD-22-INV-01` | **1 nguyên liệu hoạt động** kèm **`108` giao dịch biến động kho** đủ 3 loại (*Nhập kho*, *Kiểm kê*, *Trừ theo đơn*) vượt mốc `100` dòng cũ. | `TC-022-006`, `TC-022-008` | Tạo trên DB tạm cô lập; dọn sạch sau Pha 5. |
| `TD-22-AUD-01` | **≥ 32 bản ghi Nhật ký bảo mật** phủ đủ 3 mức độ (`INFO`, `WARN`, `CRITICAL`), có các sự kiện lỗi 2FA (`TOTP_SETUP_FAILED`, `TOTP_CONFIRM_FAILED`, `TOTP_DISABLE_FAILED`), có 2 email dễ nhầm khi không escape (**`user_pct%@example.test`** và **`userXpctY@example.test`**). | `TC-022-007`, `TC-022-008` | Tạo trên DB tạm cô lập; dọn sạch sau Pha 5. |

## 3. Bộ dữ liệu cho đợt mở rộng `017`/`018`

| ID | Mô tả dữ liệu & Giá trị biên | Dùng cho | Cách tạo / Dọn dẹp |
|---|---|---|---|
| `TD-17-TOTP-01` | Tài khoản `TD-ACC-06` (`ADMIN`) thiết lập Authenticator bằng khóa tạm sinh ngẫu nhiên trong phiên test + lưu tạm 10 mã khôi phục **chỉ trong bộ nhớ** khi chạy test (không ghi ra file log/tài liệu). Hỗ trợ giả lập 3 IP khác nhau (`IP A`, `IP B`, `IP C`) qua header proxy tin cậy trong môi trường kiểm thử. | `TC-017-007..010` | Tạo trong Redis DB `15` & DB tạm cô lập; xóa sạch sau Pha 5. |
| `TD-18-SESS-01` | 3 phiên đăng nhập độc lập của `TD-ACC-05` (khác `User-Agent`), 2 phiên của `TD-ACC-02`, 1 mật khẩu Wi-Fi mẫu (`qa-wifi-sample`), 2 đường dẫn logo kiểm thử (`http://insecure.example.test/logo.png` và `https://cdn.example.test/logo.png`). | `TC-018-005..008` | Tạo trên DB tạm & Redis DB `15`; xóa sạch sau Pha 5. |

## 4. Quy tắc dọn dẹp (Cleanup)

- Toàn bộ tiến trình Backend/Frontend test, DB tạm (`order_by_qr_qa_tmp`), khóa Redis DB `15` và mock SMTP cục bộ phải được dừng & xóa sạch ngay sau khi kết thúc Pha 5, giữ nguyên vẹn dữ liệu dev (`order_by_qr_dev`) và không chạm Production.
