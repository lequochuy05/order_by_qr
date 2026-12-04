# Trình Bày Phần Design System & Prototype — QROS

> **Phong cách:** *Evondev Signature Edition* — Sạch, hiện đại, tập trung vào vận hành nhà hàng  
> **Tài liệu chi tiết:** [DESIGN_SYSTEM.md](./knowledge/02-design/DESIGN_SYSTEM.md) · [PROTOTYPE_SCREEN_MAP.md](./knowledge/02-design/PROTOTYPE_SCREEN_MAP.md) · [figma-tokens.json](./knowledge/02-design/figma-tokens.json)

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

### Hệ màu thương hiệu & bề mặt
- **Màu nhấn thương hiệu:** Sắc xanh tím hiện đại (**Electric Indigo** kết hợp **Royal Violet**) dùng cho hành động chính, mục đang chọn và biểu đồ — đủ tinh tế cho giao diện quản trị cường độ cao mà không xung đột với màu món ăn hay màu cảnh báo.
- **Hai chế độ Sáng & Tối nhất quán:** Mọi bề mặt (nền tổng thể, thẻ nội dung, trạng thái di chuột, viền phân cách và 3 cấp màu chữ) đều chuyển đổi đồng bộ qua bộ biến ngữ nghĩa thay vì chọn màu thủ công ở từng màn hình.

### 5 Màu trạng thái gắn trực tiếp vào vận hành nhà hàng

| Nhóm màu | Ý nghĩa vận hành | Ví dụ thực tế trên QROS |
|---|---|---|
| **Xanh ngọc (Success)** | Sẵn sàng / Hoàn tất | Bàn trống, món đã nấu xong, hóa đơn đã thanh toán |
| **Vàng hổ phách (Warning)** | Đang chờ / Lưu ý | Bàn chờ thanh toán, món đang xử lý, nguyên liệu sắp hết |
| **Đỏ hồng (Danger)** | Khẩn cấp / Hủy / Lỗi | Món quá giờ bếp, cảnh báo dị ứng, hết hàng, lỗi nhập liệu |
| **Xanh dương (Info)** | Trực tuyến / Phân loại | Đơn mang về (Takeaway), giao dịch chuyển khoản VietQR |
| **Xanh tím (Brand / AI)** | Thông minh / Nâng cao | Gợi ý món từ Trợ lý AI, tóm tắt điều hành, nhãn gói Pro |

### Chữ viết, Hình khối & Chuyển động
- **Hệ chữ tiếng Việt sắc nét:** Dùng **Be Vietnam Pro** làm font chủ đạo cho cả tiêu đề và nội dung để hiển thị dấu tiếng Việt rõ ràng ở cả cỡ nhỏ trên điện thoại lẫn nhìn xa ở bếp. Riêng **giá món, tiền thối và số liệu KPI** luôn dùng chữ số thẳng cột để không bị nhảy lệch khi cập nhật trực tiếp.
- **Bố cục & Bo góc có cấp bậc:** Khoảng cách theo lưới đều, bo góc mềm mại tăng dần từ nhãn nhỏ → ô nhập liệu → thẻ món/hộp thoại → thẻ Dashboard chính → nhãn trạng thái bo tròn.
- **Chuyển động có chủ đích:** Phản hồi nhẹ khi thêm món vào giỏ, hiệu ứng khung xương khi đang tải, nhịp chấm báo cập nhật trực tiếp, và chừa sẵn vùng an toàn cho màn hình tai thỏ trên thiết bị di động.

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

Để mọi màn hình từ đặt món, hàng đợi hỗ trợ đến thanh toán và quản trị gói Pro đều có cảm giác thuộc cùng một sản phẩm, hệ thống chuẩn hóa sẵn bộ thành phần dùng chung (**Thẻ KPI**, **Nhãn trạng thái trực tiếp**, **Form nhập liệu**, **Hộp thoại & Ngăn kéo trượt**, **Biểu đồ**, **Bảng dữ liệu**, **Nhãn & hộp thoại Soft Paywall Pro**).

Quan trọng hơn, mỗi màn hình trong bản mẫu đều bắt buộc định nghĩa đủ **5 trạng thái hiển thị thực tế**:
1. **Mặc định (Default):** Đầy đủ dữ liệu, hỗ trợ cả **Sáng / Tối** và **Song ngữ Việt – Anh**.
2. **Đang tải (Loading):** Khung xương chuyển động dịu mắt, khóa bấm đúp trên nút gửi.
3. **Rỗng dữ liệu (Empty):** Minh họa ngắn gọn giải thích vì sao trống kèm nút hành động tiếp theo.
4. **Lỗi & Kiểm tra dữ liệu (Error):** Báo lỗi ngay tại ô nhập liệu hoặc thông báo rõ ràng mà không làm mất nội dung người dùng đang gõ.
5. **Đồng bộ trực tiếp & Mất mạng (Live / Offline):** Nhãn báo cập nhật tức thời khi có mạng và cảnh báo rõ ràng kèm nút thử lại khi mất kết nối.

---

## 6. Giá trị mang lại cho toàn đội

1. **Đồng nhất đa thiết bị:** Khách dùng điện thoại, bếp dùng màn hình lớn và quản lý dùng máy tính đều cảm nhận chung một nhận diện mượt mà, dễ học nhanh không cần đào tạo dài.
2. **Tăng tốc mở rộng tính năng:** Khi thêm màn hình mới như *Hàng đợi yêu cầu bàn* hay *Gói dịch vụ Pro*, nhóm chỉ cần lắp ghép từ bộ màu, chữ và pattern có sẵn.
3. **Bàn giao mạch lạc sang BA & Dev:** Bản đồ màn hình cùng 5 trạng thái UI chuẩn giúp BA viết tiêu chí kiểm thử không sót trường hợp biên và giúp Dev triển khai đồng bộ mà không phải đoán ý thiết kế.
