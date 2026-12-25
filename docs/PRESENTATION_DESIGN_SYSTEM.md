# Trình Bày Phần Design System & Prototype — QROS

> **Phong cách:** *QROS Design System v4.0 (Lyly Edition · Consolidated `v1.2.0`)* — Ấm áp, đặc trưng ẩm thực, tập trung vào vận hành nhà hàng  
> **Tài liệu chi tiết:** [DESIGN_SYSTEM.md](./knowledge/02-design/DESIGN_SYSTEM.md) · [PROTOTYPE_SCREEN_MAP.md](./knowledge/02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-01..28`) · [figma-tokens.json](./knowledge/02-design/figma-tokens.json) · Figma (`26` màn Customer + `24` màn Admin + `13` Component Sets)

---

## 1. Vì sao QROS cần một Design System chuẩn hóa?

QROS phục vụ cùng lúc **6 vai trò** trong những bối cảnh rất khác nhau: thực khách cầm điện thoại một tay tại bàn, phục vụ di chuyển liên tục trên sàn, đầu bếp nhìn màn hình từ xa trong bếp nóng, thu ngân chốt hóa đơn giờ cao điểm và quản lý xem báo cáo trên máy tính.

Nếu thiết kế rời rạc từng màn hình (hoặc để AI tự sinh giao diện tự do), sản phẩm rất dễ rơi vào **AI Slop** — màu sắc lộn xộn, thiếu phân cấp thông tin và thiếu các trạng thái xử lý khi gặp lỗi hay mất mạng.

Vì vậy nhóm xây dựng **QROS Master Design System** bám sát bài toán từ tầng PO:

```mermaid
flowchart LR
    PO["PO Knowledge<br/>6 Vai trò · 6 Giai đoạn"] --> DS["Design System<br/>Màu · Chữ · Hình khối · Pattern"]
    DS --> SCR["Bản đồ Màn hình Prototype<br/>Đủ 5 trạng thái UI chuẩn"]
    SCR --> NEXT["Bàn giao sang BA & Dev<br/>Viết nghiệp vụ · Đồng bộ giao diện"]
```

---

## 2. 4 Nguyên tắc thiết kế cốt lõi

1. **Khoảng thở & Phân cấp rõ ràng:** Không nhồi nhét chi tiết; ưu tiên khoảng trắng, cỡ chữ có cấp bậc và nhãn trạng thái để người dùng nắm thông tin chỉ trong 1 cái liếc mắt.
2. **Sạch, hiện đại & chống AI Slop:** Nền trung tính làm bệ đỡ để **hình ảnh món ăn thật** và **cảnh báo vận hành** nổi bật, tránh trang trí màu mè gây nhiễu khi làm việc nhiều giờ.
3. **Thích ứng theo từng vai trò (Role-Adaptive):** Dùng chung một ngôn ngữ thị giác nhưng bố cục và kích thước thao tác được may đo riêng cho từng vị trí công việc.
4. **Sáng / Tối hài hòa & dễ đọc:** Chế độ tối được thiết kế theo tầng độ sâu nền đêm dịu mắt cho ca tối và khu vực bếp — không đảo màu thô cứng — đảm bảo tương phản dễ đọc ở mọi môi trường ánh sáng.

---

## 3. Ngôn ngữ thị giác thống nhất

### Hệ màu thương hiệu & bề mặt (8 màu QROS + Dark Forest)
- **Bảng màu 8 token cốt lõi:** **Xanh Rừng (`#17482A`)** làm chủ đạo tin cậy, **Cam Lửa (`#C4471A`)** làm CTA/cảnh báo nổi bật, **Chanh Vàng (`#C3D62F`)** tạo điểm nhấn tươi mới và huy hiệu, đặt trên nền **Kem Ấm (`#FBF5E6`)** và bề mặt **Trắng (`#FFFFFF`)** cùng mực **Mực Đậm (`#1C2A1B`)**, viền **Viền Kem (`#E8DFC8`)**, chữ phụ **Chữ Phụ (`#55624F`)**.
- **Hai chế độ Sáng & Tối (*Dark Forest*) nhất quán (WCAG 2.1 AA):** Chế độ tối chuyển sang bảng nền rừng đêm (`#102016` / `#162A1D`), chữ kem `#F5EFE0`, nâng sáng nhãn xanh qua `--qros-forest-ink` (`#C3D62F`), chuẩn tương phản `--qros-danger-ink` (`#9A2E0D`, `6.63:1`) trên `#FDECEA` và Dark `Info` (`#93C5FD`, `5.74:1`), kết hợp họa tiết nền ẩm thực opacity `12%` (Light) / `14%` (Dark).

### Màu trạng thái gắn trực tiếp vào vận hành nhà hàng

| Nhóm màu | Token QROS / Ngữ nghĩa | Ví dụ thực tế trên QROS |
|---|---|---|
| **Xanh Rừng / Chanh (`--qros-forest`, `--qros-lime`)** | Sẵn sàng / Hoàn tất | Bàn trống, món đã nấu xong, hóa đơn đã thanh toán |
| **Vàng hổ phách (`Warning`)** | Đang chờ / Lưu ý | Bàn chờ thanh toán, món đang xử lý, tồn kho thấp |
| **Cam Lửa (`--qros-orange`, `--qros-soldout-bg`)** | CTA / Khẩn cấp / Hết món | Nút chính 52px, món quá giờ bếp, cảnh báo dị ứng, hết hàng, lỗi nhập liệu |
| **Xanh dương (`Info`)** | Trực tuyến / Phân loại | Đơn mang về (Takeaway), giao dịch chuyển khoản VietQR |
| **Xanh Rừng + Chanh (`Brand / AI`)** | Thông minh / Nâng cao | Gợi ý món từ Trợ lý AI, tóm tắt điều hành, nhãn gói Pro |

### Chữ viết, Hình khối & Chuyển động
- **Hệ 3 font đặc trưng:** **Anton** cho tiêu đề lớn & số KPI, **Lobster** cho điểm nhấn cảm xúc & chip lọc, và **Montserrat** cho toàn bộ nội dung đọc & bảng số thẳng cột (`tabular-nums`) không bị nhảy lệch khi cập nhật trực tiếp.
- **Bố cục, Vùng chạm & Bo góc chuẩn hóa:** Khóa thang bo góc chính **`12 / 20 / 28 / 999px`** (input → thẻ → khay/modal → nút & chip pill; `figma-tokens.json` bổ sung thêm mức trung gian `16/18/24px`), vùng chạm tối thiểu **`>= 44px`**, nút CTA chính **`52px`** và chừa sẵn vùng an toàn (`safe-area-inset-*`) trên thiết bị di động.
- **Chuyển động có chủ đích:** Phản hồi nhẹ khi thêm món vào giỏ, hiệu ứng khung xương khi đang tải, nhịp chấm báo cập nhật trực tiếp ở KDS/POS.

---

## 4. Trải nghiệm thích ứng theo 6 vai trò

| Vai trò | Thiết bị ưu tiên | Điểm nhấn thiết kế UX |
|---|---|---|
| **Thực khách** | Điện thoại (1 tay) | Ảnh món lớn, chọn topping dạng ngăn kéo trượt dưới thuận ngón cái, giỏ hàng nổi, theo dõi tiến độ trực tiếp, nút gọi nhân viên & Trợ lý AI gọn nhẹ |
| **Phục vụ sàn** | Điện thoại / Tablet | Sơ đồ bàn phân biệt nhanh 4 trạng thái màu, thao tác gộp bàn vài chạm, hàng đợi yêu cầu bàn ưu tiên bàn chờ lâu nhất lên đầu |
| **Đầu bếp (KDS)** | Tablet / Màn hình ngang | Chữ lớn nhìn xa rõ, hai góc nhìn *Kanban* & *Nấu gom mẻ*, nút chuyển trạng thái lớn, nổi bật cảnh báo quá giờ và nhãn dị ứng |
| **Thu ngân** | Tablet POS / Desktop | Hộp thoại thanh toán ít bước, số tiền lớn thẳng hàng, nhập voucher dùng chung, hiển thị mã VietQR rõ ràng và lịch sử đối soát gọn mắt |
| **Quản lý** | Desktop / Tablet | Bảng dữ liệu thoáng có lọc & phân trang, thẻ KPI trực quan, biểu đồ mượt, dễ bật tắt món/công thức/khuyến mãi ngay tại chỗ |
| **Chủ nhà hàng** | Desktop / Xem nhanh Mobile | Tổng quan doanh thu & dự báo rõ ràng, trang cài đặt chia nhóm tab mạch lạc, trang quản trị gói dịch vụ *Free / Pro* kèm nhãn và hộp thoại nâng cấp nhất quán |

---

## 5. Bộ Pattern dùng chung & 5 Trạng thái bắt buộc

Để **toàn bộ 28 màn hình (`SCR-01..28`, gồm `SCR-26`: 1 tab cá nhân + 7 tab hệ thống)** từ đặt món, hàng đợi hỗ trợ đến thanh toán và quản trị gói Pro đồng nhất từ Figma tới giao diện thật, hệ thống hợp nhất bộ thành phần dùng chung (`DataTable`, `FilterChip`, `SegmentedTabs`, `StatusBadge`, *Thẻ KPI*, *Form nhập liệu*, *Hộp thoại & Ngăn kéo trượt*, *Biểu đồ*, *Soft Paywall Pro*) và đồng bộ token JSON (`figma-tokens.json`).

Quan trọng hơn, mỗi màn hình trong bản mẫu đều bắt buộc định nghĩa đủ **5 trạng thái hiển thị thực tế**:
1. **Thành công / Mặc định (Success / Default):** Đầy đủ dữ liệu, hỗ trợ cả **Sáng / Tối** và **Song ngữ Việt – Anh**.
2. **Đang tải (Loading):** Khung xương (*Skeleton*) chuyển động dịu mắt, khóa bấm đúp trên nút gửi.
3. **Rỗng dữ liệu (Empty):** Minh họa ngắn gọn giải thích vì sao trống kèm nút hành động tiếp theo (ví dụ *Xóa bộ lọc*).
4. **Lỗi & Kiểm tra dữ liệu (Error):** Báo lỗi ngay tại ô nhập liệu hoặc thông báo rõ ràng mà không làm mất nội dung người dùng đang gõ.
5. **Mất mạng & Đồng bộ trực tiếp (Offline / Live Sync):** Nhãn báo cập nhật tức thời khi có mạng (`Trực tuyến`) và banner cảnh báo rõ ràng kèm nút thử lại khi mất kết nối (`SCR-08` / `OfflineIndicator`).

---

## 6. Giá trị mang lại cho toàn đội & Bàn giao `Gate 2`

1. **Đồng nhất đa thiết bị:** Khách dùng điện thoại, bếp dùng màn hình lớn và quản lý dùng máy tính đều cảm nhận chung một nhận diện mượt mà, dễ học nhanh không cần đào tạo dài.
2. **Tăng tốc mở rộng tính năng:** Khi thêm màn hình mới như *Hàng đợi yêu cầu bàn* hay *Gói dịch vụ Pro*, nhóm chỉ cần lắp ghép từ bộ màu, chữ và pattern có sẵn.
3. **Mở cổng `Gate 2` sang BA & Dev:** Bản đồ 28 màn hình (`SCR-01..28`) cùng 5 trạng thái UI chuẩn giúp BA viết tiêu chí kiểm thử không sót trường hợp biên và giúp Dev triển khai đồng bộ mà không phải đoán ý thiết kế.
