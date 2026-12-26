# Hướng dẫn Sử dụng Sản phẩm QROS (`Product Usage Guide`)

Tài liệu hướng dẫn thao tác cho **6 vai trò người dùng** của hệ thống **QROS (Smart QR Order & Restaurant Operating System)** trên web di động, tablet và máy tính tại quầy.

> **Địa chỉ truy cập mặc định (Production):**  
> - Giao diện Web (Khách & Nhân sự): `https://app.wqros.app` *(domain cũ `https://wqros.vercel.app` vẫn truy cập được)*  
> - Cổng đăng nhập nhân sự: `/login` · Menu khách (khi có mã bàn): `/:tableCode/menu?sig=...`

---

## 1. Thực khách tại bàn (`PER-01` — Không cần đăng nhập)

### 1.1 Quét QR & Xem thực đơn (`SCR-05`)
1. Dùng camera điện thoại quét **mã QR cố định trên bàn**. Trình duyệt sẽ mở thẳng thực đơn đúng số bàn mà **không cần cài ứng dụng**.
2. Ở phần đầu màn hình, bạn có thể:
   - Xem **số bàn** và trạng thái kết nối **Trực tuyến**.
   - Bấm nút **Chế độ Sáng / Tối** và công tắc chuyển ngôn ngữ **`VI / EN`**.
   - Xem **Banner Khuyến mãi** (nếu quán đang mở khung giờ ưu đãi).
3. Vuốt thanh **Danh mục** hoặc kéo xuống phần **Combo** / **Món đề xuất** để chọn món.

### 1.2 Chọn món, Tùy chọn & Gửi đơn
1. Bấm `+` trên thẻ món:
   - Nếu món có kích cỡ/topping, hộp thoại tùy chọn sẽ mở ra để chọn phần bắt buộc/tùy chọn và nhập ghi chú riêng (tối đa 255 ký tự).
2. Bấm thanh **Giỏ hàng nổi** ở cạnh dưới màn hình để xem lại danh sách món/combo, tăng giảm số lượng (`+/-`), xem **Tạm tính**, **Khuyến mãi tự động**, **Phí dịch vụ / VAT** (nếu quán áp dụng) và bấm **Gửi đơn**.
   - Nếu món vừa hết hàng trên thực đơn trực tiếp, hệ thống sẽ gắn nhãn *"Tạm hết món"* và yêu cầu bỏ món đó trước khi gửi.
3. Sau khi gửi thành công, bạn có thể gọi thêm món ở các đợt tiếp theo — tất cả tự động gộp vào cùng một **Đơn hiện tại** của bàn (hoặc đồng bộ tự động nếu nhân viên / người cùng bàn đặt món trước).

### 1.3 Trợ lý AI Gợi ý & Gọi nhân viên
- **Trợ lý AI (nút nổi góc phải):** Nhập khẩu vị, số người hoặc ngân sách; bấm `+ Thêm` hoặc *Thêm nhanh* ngay trên thẻ món gợi ý của AI để đưa thẳng vào giỏ.
- **Gọi nhân viên (`Gọi NV`):** Chọn nhanh 1 trong **6 lý do** (*Xin thêm chén đũa, Nước đá, Lau bàn, Hỗ trợ gọi món, Yêu cầu thanh toán, Khác*) kèm ghi chú (tối đa 200 ký tự). Bạn có thể theo dõi trạng thái (*Đang chờ → Nhân viên đang tới → Hoàn tất*) hoặc bấm hủy nếu nhân viên chưa nhận xử lý.

### 1.4 Theo dõi bếp & Tự thanh toán tại bàn
- Bấm vào **Banner Đơn hiện tại** ở đầu trang để xem trạng thái chế biến từng món (*Đang chờ / Đang nấu / Đã xong*) và tổng hóa đơn.
- Nếu Chủ quán bật chế độ **Tự thanh toán**, khi các món đã hoàn tất bạn có thể nhập **Mã giảm giá (Voucher)**, kiểm tra lại số tiền sau khuyến mãi/voucher và tạo mã **VietQR** để chuyển khoản trực tiếp (hoặc xác nhận thanh toán ngay nếu tổng đơn là `0đ`).

---

## 2. Nhân viên Phục vụ (`PER-02` — `STAFF`)

1. **Đăng nhập:** Truy cập `/login` bằng tài khoản được Quản lý cấp (nếu lần đầu đăng nhập sẽ được yêu cầu đổi mật khẩu tại Hồ sơ cá nhân).
2. **Sơ đồ bàn (`/admin/tables` — `SCR-11`):**
   - Lọc theo **khu vực/tầng** hoặc tìm kiếm không dấu, chuyển giữa chế độ xem đầy đủ và **Sơ đồ gọn** khi quán đông.
   - Bấm vào một bàn để: **Đặt món hộ khách**, xem chi tiết đơn, **Chuyển bàn** hoặc **Gộp bàn** (chọn nhiều bàn của cùng nhóm khách để gộp toàn bộ món và yêu cầu phục vụ về 1 hóa đơn chung).
3. **Hàng đợi Yêu cầu bàn (`/admin/service-requests` — `SCR-27`):**
   - Nhận thông báo tức thời khi khách gọi hỗ trợ (có đếm thời gian chờ & cảnh báo quá hạn). Bấm **Nhận xử lý** để tránh 2 nhân viên cùng chạy một bàn, và bấm **Hoàn tất** sau khi phục vụ xong.
4. **Đơn Mang về (`/admin/takeaway` — `SCR-13`):** Tạo và theo dõi tiến độ các đơn khách mua mang đi.

---

## 3. Nhân viên Bếp (`PER-03` — `CHEF`)

1. **Bảng điều phối Bếp (`/admin/kitchen` — `SCR-12`):**
   - Xem danh sách món cần làm sắp xếp theo thời gian chờ; các món chờ quá 20 phút sẽ hiển thị cảnh báo màu & âm thanh (nếu bật **Âm thanh** / **Giữ màn hình sáng**).
   - Chuyển trạng thái lần lượt: **Nhận nấu (`COOKING`) → Hoàn tất (`FINISHED`)**.
   - Dùng tab **Gom món nấu** để xem tổng số lượng cùng một món đang chờ từ nhiều bàn và chế biến một mẻ.
2. **Báo hết món tức thì (`Báo hết món`):** Đánh dấu tạm ngưng món khi vừa cạn nguyên liệu — menu khách hàng và màn hình phục vụ sẽ cập nhật khóa món ngay lập tức.
3. **Kho nguyên liệu (`/admin/inventory` — `SCR-18`):** Xem tồn kho và thực hiện phiếu nhập/điều chỉnh tồn kho thực tế.

---

## 4. Thu ngân (`PER-04` — `CASHIER`)

1. **Mở thanh toán:** Từ **Sơ đồ bàn** (`SCR-11`) hoặc **Đơn mang về** (`SCR-13`), chọn đơn cần thu tiền và bấm **Thanh toán**.
2. **Áp dụng Mã giảm giá & Kiểm tra hóa đơn:**
   - Hệ thống tự áp **Khuyến mãi Giờ vàng** (được giữ cố định theo thời điểm khách gọi món).
   - Nếu khách có **Voucher**, nhập mã vào ô giảm giá và bấm **Áp dụng** — hệ thống kiểm tra điều kiện đơn tối thiểu và tính mức giảm trên **giá sau khuyến mãi**, đồng thời cộng **Phí dịch vụ / Thuế VAT** (nếu bật).
3. **Chốt thanh toán:**
   - **Tiền mặt:** Nhập số tiền khách đưa; hệ thống kiểm tra đủ tiền, hiển thị tiền thối và chốt đơn.
   - **Chuyển khoản VietQR:** Bấm tạo mã QR động cho khách quét; màn hình tự động hoàn tất ngay khi nhận xác nhận tiền vào từ PayOS (không cần chụp lại màn hình).
   - **Đơn 0đ:** Xác nhận hoàn tất trực tiếp mà không cần tạo mã QR.
4. **Sau thanh toán:** Hóa đơn lưu vào **Lịch sử đơn hàng (`/admin/orders/history` — `SCR-14`)** cho phép in lại biên lai; toàn bộ bàn trong phiên (kể cả bàn gộp) tự động giải phóng về trạng thái *Trống* (hoặc giữ *Đang phục vụ • Đã thanh toán* cho đến khi bếp xong món cuối nếu bật thanh toán sớm).

---

## 5. Quản lý (`PER-05` — `MANAGER`)

Thực hiện toàn bộ quyền của Nhân viên/Thu ngân/Bếp cùng các nghiệp vụ quản trị:
- **Thực đơn, Danh mục & Combo (`SCR-15`, `16`, `17`):** Tạo/sửa món, thiết lập nhóm tùy chọn (kích cỡ, topping), nhờ AI soạn mô tả món hoặc **AI Đề xuất Combo**.
- **Kho & Định lượng BOM (`SCR-18`):** Thiết lập công thức nguyên liệu (BOM) và giá vốn cho từng món; dùng **AI Gợi ý định mức & COGS** hoặc **AI Quét ảnh hóa đơn** để tự động đọc phiếu nhập hàng và cập nhật tồn kho hàng loạt.
- **Voucher & Khuyến mãi (`SCR-19`, `20`):** Tạo mã giảm giá theo `%` hoặc số tiền cố định; cài đặt khung giờ/ngày áp dụng khuyến mãi tự động hoặc áp dụng nhanh từ **AI Đề xuất Khung giờ Vàng**.
- **Nhân sự (`/admin/staffs` — `SCR-21`):** Cấp tài khoản cho Phục vụ/Bếp/Thu ngân/Quản lý, phân quyền và bật yêu cầu đổi mật khẩu lần đầu.
- **Dashboard & Báo cáo (`SCR-10`, `22`–`25`):** Theo dõi KPI doanh thu thực thu, **AI Phân tích điều hành** (*Hôm nay / 7 ngày / 30 ngày*), món bán chạy, hiệu suất nhân viên và dự báo nhu cầu.

---

## 6. Chủ quán / Admin (`PER-06` — `ADMIN`)

Có toàn quyền của Quản lý (`PER-05`) kèm 3 nhóm quyền quản trị cao nhất:
1. **Đăng nhập an toàn 2FA (`SCR-02`):** Sau khi nhập email/mật khẩu, nhập thêm mã OTP 6 chữ số gửi về email xác thực.
2. **Cài đặt Hệ thống (`/admin/settings` — `SCR-26`):** Quản lý đủ **7 tab cấu hình hệ thống** (Thông tin quán & Logo, Wi-Fi quán, Hiển thị thực đơn khách hàng, Thanh toán & bật/tắt *Cho phép khách tự thanh toán tại bàn*, Thuế VAT & Phí dịch vụ, Âm thanh/Thông báo, Giờ vận hành & Bảo trì) cùng 1 tab tùy chọn cá nhân.
3. **Gói dịch vụ & Thanh toán Pro (`/admin/billing` — `SCR-28`):** Theo dõi hạn mức bàn/nhân sự gói Free, kích hoạt **dùng thử Pro 14 ngày** hoặc thanh toán nâng cấp **Pro Tháng / Pro Năm** qua VietQR và tải lịch sử hóa đơn nâng cấp.
