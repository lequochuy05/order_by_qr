# Test Data — `000-baseline`

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 3) · Dùng bởi [test-cases.md](./test-cases.md)
> ✅ **GATE 2 — ĐÃ DUYỆT** bởi **Lê Quốc Huy** (`2026-12-06`). **Cấm** ghi mật khẩu, khóa API, token, số điện thoại/email thật; dùng biến môi trường và tên miền `example.test`.
> **Ngưỡng đã chốt:** `TD-INV-02` (ngưỡng cảnh báo `5`, tồn test `3`); khóa đăng nhập `5` lần sai / `15` phút (`OQ-01`); cooldown OTP `60` giây, tối đa `5` lần sai (`OQ-02`).

## 1. Tài khoản theo 6 vai trò (`TD-ACC`)

Hệ thống không tự seed tài khoản. Bật `DEV_ADMIN_BOOTSTRAP_ENABLED=true`, `DEV_ADMIN_EMAIL`, `DEV_ADMIN_PASSWORD` để có `ADMIN`; tạo 4 vai trò còn lại tại `/admin/staffs`.

| ID | Vai trò | Persona | Tên đăng nhập (quy ước) | Mật khẩu |
|---|---|---|---|---|
| `TD-ACC-01` | Khách (không đăng nhập) | `PER-01` | — (quét QR bàn) | — |
| `TD-ACC-02` | `STAFF` | `PER-02` | `qa.staff@example.test` | biến `QA_STAFF_PASSWORD` |
| `TD-ACC-03` | `CHEF` | `PER-03` | `qa.chef@example.test` | biến `QA_CHEF_PASSWORD` |
| `TD-ACC-04` | `CASHIER` | `PER-04` | `qa.cashier@example.test` | biến `QA_CASHIER_PASSWORD` |
| `TD-ACC-05` | `MANAGER` | `PER-05` | `qa.manager@example.test` | biến `QA_MANAGER_PASSWORD` |
| `TD-ACC-06` | `ADMIN` (2FA OTP) | `PER-06` | biến `DEV_ADMIN_EMAIL` | biến `DEV_ADMIN_PASSWORD` |
| `TD-ACC-07` | Tài khoản bị khóa/ngưng | — | `qa.locked@example.test` | biến `QA_LOCKED_PASSWORD` |

- **Ngưỡng xác thực & OTP (`OQ-01`, `OQ-02` đã chốt):** đăng nhập sai tối đa **5 lần → khóa 15 phút**; gửi lại OTP 2FA Admin có **cooldown 60 giây**, tối đa **5 lần nhập sai**.

## 2. Bàn (`TD-TBL`)

| ID | Trạng thái | Dùng cho |
|---|---|---|
| `TD-TBL-01` | `T01` bàn trống, hoạt động | `US-001`, `US-005`, `US-007` |
| `TD-TBL-02` | `T02` có phiên và có đơn | `US-008`, `US-025` |
| `TD-TBL-03` | `T03` *Tạm ngưng* | `US-001` AC2 |
| `TD-TBL-04` | `T04` có đơn đang phục vụ | `US-014` |
| `TD-TBL-05` | `T05` bàn trống kề `T04` | `US-014` |

## 3. Thực đơn (`TD-MENU`) · 4. Kho (`TD-INV`)

| ID | Dữ liệu |
|---|---|
| `TD-MENU-01` | Món thường, đủ tồn, có giá |
| `TD-MENU-02` | Món có kích cỡ + topping |
| `TD-MENU-03` | Món **hết kho** |
| `TD-MENU-04` | Món **tạm ngừng thủ công** (khác hết kho) |
| `TD-MENU-05` | Combo hợp lệ (giá ≥ 1.000 VND theo README) + combo có khuyến mãi giờ vàng |
| `TD-INV-01` | Nguyên liệu đủ tồn, có công thức gắn `TD-MENU-01` |
| `TD-INV-02` | Nguyên liệu tồn **thấp** — ngưỡng cảnh báo = `5` (tồn test = `3` để kích hoạt cảnh báo thấp) |
| `TD-INV-03` | Nguyên liệu vừa đủ **1 phần** |
| `TD-INV-04` | Nguyên liệu **ngưng hoạt động** |

## 5. Đơn & yêu cầu bàn · 6. Voucher · 7. Thanh toán

| ID | Dữ liệu |
|---|---|
| `TD-ORD-01` | Đơn tại bàn có 3 món ở `PENDING` / `COOKING` / `FINISHED` |
| `TD-ORD-02` | 4 đơn khác bàn cùng một món (Nấu gom); 1 món chờ quá 20 phút |
| `TD-ORD-03` | ≥ 30 đơn đã thanh toán, nhiều ngày/nhân viên (lịch sử, dashboard, báo cáo) |
| `TD-REQ-01` | Yêu cầu gọi phục vụ đang mở ở `T02` |
| `TD-VCH-01` | Voucher hợp lệ, còn lượt |
| `TD-VCH-02` | Voucher hết hạn |
| `TD-VCH-03` | Voucher hết lượt |
| `TD-VCH-04` | Voucher có đơn tối thiểu (đơn test thấp hơn mức) |
| `TD-PAY-01` | Đơn tiền mặt: khách đưa thiếu / đúng / dư |
| `TD-PAY-02` | Đơn VietQR + **mock webhook**. Đã chốt dùng mock webhook (`OQ-17`) |

## 8. Gói cước, thư, AI

| ID | Dữ liệu |
|---|---|
| `TD-SUB-01..04` | Free · Dùng thử Pro 14 ngày · Pro còn hạn · Pro hết hạn/hạ gói |
| `TD-MAIL-01` | Hộp thư giả/mock để lấy OTP và liên kết đặt lại mật khẩu |
| `TD-AI-01` | Câu hỏi khách mẫu + phản hồi AI giả lập (có món hợp lệ và ID món không tồn tại) |
| `TD-AI-02` | Dữ liệu doanh thu/tồn mẫu + phản hồi AI giả lập đúng/sai định dạng |
| `TD-AI-03` | Ghi chú mẫu: dị ứng, ưu tiên, bình thường |
| `TD-AI-04` | 2 ảnh hóa đơn mẫu (rõ nét, mờ) + kết quả OCR giả lập |

## 9. Tạo – Dọn dẹp – Giá trị biên

1. Dựng môi trường sạch (`docker compose`) → migration → tạo `ADMIN` (OTP qua `TD-MAIL-01`) → tạo 4 vai trò → nạp mục 2–8.
2. Ghi commit và ngày nạp vào `test-report.md`.
3. **Dọn dẹp:** sau mỗi lần chạy đưa dữ liệu về ban đầu, không dùng lại dữ liệu lần trước.
4. **Giá trị biên cần có:** rỗng, tối đa, trùng lặp, hết hàng (đã có `TD-MENU-03`, `TD-INV-03`, `TD-VCH-03`).
