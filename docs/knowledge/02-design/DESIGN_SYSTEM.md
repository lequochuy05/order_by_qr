# QROS Master Design System — Lyly Edition (`02-design`)

> **Tầng Knowledge:** `02-design` (Design System & Visual Language)  
> **Kế thừa bắt buộc từ (`01-po`):** [personas.md](../01-po/personas.md) · [vision.md](../01-po/vision.md) · [journey-features.md](../01-po/journey-features.md)  
> **Đồng bộ tài nguyên thiết kế:** [figma-tokens.json](./figma-tokens.json) · [PROTOTYPE_SCREEN_MAP.md](./PROTOTYPE_SCREEN_MAP.md) · [figma/](./figma/)  
> **Style:** *Xanh rừng đậm, kem ấm và một nhát cam đỏ* (`v4.0.0`)  
> **Thiết bị mục tiêu:** Mobile Order (Khách tại bàn), Tablet POS (Phục vụ & Thu ngân), Màn hình Bếp (KDS), Desktop Quản trị

---

## 1. Nguyên tắc Thiết kế Sản phẩm (Grounded in `01-po`)

1. **Bản sắc Ẩm thực Ấm áp & Tương phản Cao:**  
   Kết hợp nền Kem ấm (`#FBF5E6`) làm bệ đỡ cho ảnh món ăn thực tế, các khối nhận diện Xanh Rừng đậm (`#17482A`), điểm nhấn Xanh Chanh (`#C3D62F`) và một nhát Cam Đỏ (`#C4471A`) cho hành động chính và giá giảm. Mọi khoảng cách, cỡ chữ, bo góc và độ tương phản đều khóa bằng thông số cụ thể.

2. **Khoảng thở & Phân cấp Thị giác (Clarity & Hierarchy):**  
   Mọi thành phần tuân theo bước lưới 4px (`8, 12, 16, 24`). Phân cấp thông tin đạt được qua bộ 3 kiểu chữ tương phản rõ rệt (**tiêu đề cao Anton**, **chữ viết tay Lobster**, **thân bài tròn Montserrat**) và hệ thống nhãn trạng thái thay vì nhồi nhét chi tiết.

3. **Thích ứng theo 6 vai trò vận hành (Role-Adaptive Experience):**
   - **`PER-01` (Thực khách — Mobile-First):** Thẻ món bo `20px` giàu hình ảnh, thao tác 1 tay với vùng chạm tối thiểu `44px`, nút `+ Thêm` nhanh hoặc `Tùy chọn`, ngăn kéo giỏ hàng nổi cạnh dưới và theo dõi tiến độ món trực tiếp.
   - **`PER-02` (Phục vụ) & `PER-04` (Thu ngân — Tablet/Desktop POS):** Sơ đồ bàn 4 trạng thái nhận diện tức thì, hộp thoại gộp bàn & thanh toán ít bước, số tiền lớn dễ kiểm tra.
   - **`PER-03` (Đầu bếp — KDS):** Bảng Kanban 3 cột & chế độ Nấu gom tương phản cao, nhìn rõ từ xa, đồng hồ đếm giờ nổi bật kèm cảnh báo quá hạn 20 phút.
   - **`PER-05` (Quản lý) & `PER-06` (Chủ quán — Desktop Dashboard):** Khay thống kê bo `28px`, thẻ KPI nổi bật, biểu đồ doanh thu/tỷ trọng gọn mắt, bảng dữ liệu phân trang và chuyển đổi song ngữ Việt – Anh mượt mà.

4. **Đồng nhất Light Mode & Dark Forest Mode (WCAG 2.1 AA):**  
   Dark Mode dùng hệ tầng sâu *Dark Forest* (`#102016` nền → `#162A1D` thẻ/khay → `#1E3828` hover → `#274432` viền) giúp nhân viên ca tối, đầu bếp và thực khách trong không gian tối đỡ mỏi mắt mà vẫn giữ trọn tinh thần thương hiệu và đạt chuẩn tương phản **WCAG 2.1 AA**. Riêng các màn hình đăng nhập/khôi phục mật khẩu giữ bảng màu sáng để đồng bộ với minh họa món ăn nền sáng.

---

## 2. Hệ thống Màu sắc & Design Tokens

Toàn bộ token được chuẩn hóa đồng bộ với [figma-tokens.json](./figma-tokens.json) theo **kiến trúc 2 tầng**:
- **Tầng Token Thương hiệu (Core Palette):** 8 màu cốt lõi (Xanh Rừng, Cam Đỏ, Xanh Chanh, Kem, Trắng, Mực Rêu, Viền Kem, Chữ Phụ).
- **Tầng Token Ngữ nghĩa (Semantic Tokens — Light / Dark):** Tự động thích ứng giữa Light Mode và Dark Forest Mode mà không phải thiết kế trùng lặp thành phần.

### 2.1 Bảng màu Cốt lõi & Bề mặt (8 Màu Chuẩn + Dark Forest)

| Token Ngữ nghĩa | Tên màu | Light Mode | Dark Mode | Mục đích sử dụng |
|---|---|---|---|---|
| `--qros-forest` | **Xanh Rừng** | `#17482A` | `#17482A` | Nền đậm cố định (thanh bên, phần đầu trang, banner ưu đãi, thẻ combo, nút phụ) đi kèm chữ trắng hoặc Xanh Chanh |
| `--qros-forest-ink` | **Chữ Xanh Rừng Thích Ứng** | `#17482A` | `#C3D62F` | Chữ tiêu đề, giá tiền, biểu tượng màu xanh đặt trên nền Kem/Trắng/Thẻ (tránh chìm chữ ở Dark Mode) |
| `--qros-orange` | **Cam Đỏ** | `#C4471A` | `#C4471A` | Nút CTA chính, giá giảm, phụ đề viết tay trên nền sáng, badge giảm giá, cảnh báo lỗi/khẩn |
| `--qros-lime` | **Xanh Chanh** | `#C3D62F` | `#C3D62F` | Điểm nhấn nổi bật, số bàn, nút `+ Thêm`, chấm trực tuyến, phụ đề trên nền đậm |
| `--qros-cream` | **Kem** | `#FBF5E6` | `#102016` | Nền trang tổng thể, nền ô nhập liệu, nền tóm tắt hóa đơn |
| `--qros-white` | **Trắng** | `#FFFFFF` | `#162A1D` | Nền thẻ món, khay nội dung, hộp thoại (modal / bottom sheet) |
| `--qros-ink` | **Mực Rêu** | `#1C2A1B` | `#F5EFE0` | Chữ chính, tên món, nội dung bảng |
| `--qros-line` | **Viền Kem** | `#E8DFC8` | `#274432` | Viền thẻ/ô nhập, đường kẻ phân cách bảng tính tiền |
| `--qros-muted` | **Chữ Phụ** | `#55624F` | `#A6B9A8` | Mô tả món, chú thích, nhãn phụ, placeholder |
| `--qros-soldout-bg` | **Nền Nhấn Hết Món / Lỗi** | `#FDECEA` | `#3B1C1A` | Nền badge `Hết món`, thông báo lỗi xác thực, cảnh báo quá hạn |
| `--qros-danger-ink` | **Chữ Cảnh báo / Hết món** | `#9A2E0D` | `#F87171` | Chữ/icon đặt trên `--qros-soldout-bg` (đạt chuẩn tương phản AA+ `6.63:1`) |
| `--qros-chart-primary` | **Biểu đồ Chính** | `#17482A` | `#C3D62F` | Đường/cột dữ liệu chính trên biểu đồ thống kê & dự báo |
| `--qros-chart-accent` | **Biểu đồ Nhấn** | `#C4471A` | `#E86B3B` | Đường dự báo AI, cột so sánh, đồ thị doanh thu |

### 2.2 Kiểm định Tương phản Màu sắc (WCAG 2.1 AA)

| Cặp màu | Tỷ lệ tương phản | Quy định áp dụng |
|---|---|---|
| Trắng `#FFFFFF` trên Xanh Rừng `#17482A` | `10.5 : 1` | Đạt chuẩn AAA — dùng cho phần đầu trang, thẻ combo, nút phụ |
| Trắng `#FFFFFF` trên Cam Đỏ `#C4471A` | `4.9 : 1` | Đạt chuẩn AA — dùng cho nút CTA chính (`XÁC NHẬN ĐẶT MÓN`, `GỬI YÊU CẦU NGAY`) |
| Xanh Rừng `#17482A` trên Xanh Chanh `#C3D62F` | `6.5 : 1` | Đạt chuẩn AA+ — dùng cho số bàn, badge `COMBO`, nút `+ Thêm`, tag đang nấu |
| Cam Đỏ `#C4471A` trên Kem `#FBF5E6` | `4.5 : 1` | Đạt chuẩn AA — dùng cho giá giảm, dòng ưu đãi, chữ viết tay kích thước vừa/lớn |
| Cam Đỏ Đậm `#9A2E0D` trên Nền Hết Món `#FDECEA` | `6.6 : 1` | Đạt chuẩn AA+ — dùng cho badge `HẾT MÓN`, thông báo lỗi và cảnh báo quá hạn *(tránh dùng chữ `#C4471A` trên `#FDECEA` do chỉ đạt `4.31:1`)* |
| Xanh Dương Sáng `#93C5FD` trên Xanh Đậm `#1E3A8A` *(Dark)* | `5.7 : 1` | Đạt chuẩn AA+ — dùng cho trạng thái `Info` ở chế độ tối *(tránh `#60A5FA` do chỉ đạt `4.07:1`)* |
| Chữ Phụ `#55624F` trên Kem `#FBF5E6` | `5.9 : 1` | Đạt chuẩn AA — dùng cho mô tả món, ghi chú, phụ đề |
| **Cấm dùng:** Xanh lá nhạt `#8EAB41` trên nền Xanh Rừng | `4.0 : 1` | **Không đạt chuẩn AA cho chữ nhỏ** — loại bỏ khỏi toàn bộ giao diện (thay đường kẻ bằng Viền Kem `--qros-line`) |
| **Cấm dùng:** Mực/Xanh Rừng `#17482A` trên nền Dark Forest | `< 2.0 : 1` | Luôn dùng `--qros-forest-ink` (`#C3D62F` ở Dark Mode) hoặc `--qros-ink` (`#F5EFE0` ở Dark Mode) |

### 2.3 Hệ màu Trạng thái Ngữ nghĩa (5 Trạng thái Vận hành — Đồng bộ `figma-tokens.json`)

| Trạng thái ngữ nghĩa | Nền (Light) | Chữ / Icon (Light) | Nền (Dark) | Chữ / Icon (Dark) | Ngữ cảnh sử dụng trên Prototype |
|---|---|---|---|---|---|
| **Success** (Thành công / Sẵn sàng) | `#ECFDF5` | `#047857` | `#064E3B` | `#34D399` | Bàn trống, món hoàn tất, yêu cầu hỗ trợ bàn đã hoàn tất, đã thanh toán |
| **Warning** (Cảnh báo / Đang chờ) | `#FFFBEB` | `#B45309` | `#78350F` | `#FBBF24` | Bàn chờ thanh toán, món đang chờ/nấu, yêu cầu bàn đang chờ tiếp nhận, tồn kho thấp |
| **Danger** (Khẩn cấp / Hủy / Lỗi) | `#FDECEA` | `#9A2E0D` | `#3B1C1A` | `#F87171` | Món KDS quá 20 phút, yêu cầu bàn chờ quá 5 phút (vượt SLA), hủy món, hết hàng, lỗi nhập liệu |
| **Info** (Thông tin / Trực tuyến) | `#EFF6FF` | `#1D4ED8` | `#1E3A8A` | `#93C5FD` | Đơn mang về (Takeaway), yêu cầu bàn đang có nhân viên xử lý, giao dịch VietQR trực tuyến |
| **Brand / QROS** (Điểm nhấn / Thương hiệu) | `#FBF5E6` | `#17482A` | `rgba(23, 72, 42, 0.35)` | `#C3D62F` | Thẻ gợi ý AI, nhãn thương hiệu, chế độ Pro, trạng thái đang phục vụ |

---

## 3. Hệ thống Chữ viết (Typography Scale)

Hệ thống chỉ sử dụng **3 kiểu chữ chuẩn** hỗ trợ đầy đủ dấu tiếng Việt (`subset=vietnamese`):

- **Tiêu đề (`--qros-font-head`):** **Anton** (trọng lượng duy nhất `400`, chữ hoa `UPPERCASE`, giãn chữ nhẹ `+0.01em` → `+0.06em`) — tuyệt đối **không** áp dụng in đậm giả (faux-bold `700/800/900`) lên font Anton.
- **Phụ đề viết tay (`--qros-font-script`):** **Lobster** (trọng lượng `400`) — dùng cho dòng dẫn cảm xúc/thời điểm (*"Ăn cùng nhau"*, *"Buổi chiều"*). Không dùng font viết tay khác ngoài Lobster.
- **Thân bài & Giá (`--qros-font-body`):** **Montserrat** (`400 Regular`, `500 Medium`, `600 SemiBold`, `700 Bold`, `800 ExtraBold`) — dùng cho mô tả món, điều khiển nhập liệu và bảng số liệu; giá tiền dùng **`Montserrat 800` + `tabular-nums`** để số thẳng cột không rung giật khi cập nhật trực tiếp.

| Cấp độ chữ | Kiểu chữ | Kích thước | Độ dày | Đặc tả | Ứng dụng |
|---|---|---|---|---|---|
| **Hero / Display** | `Anton` | `40–56px` | `400` | Chữ hoa, line-height `1.02–1.1` | Tiêu đề lớn (`COMBO TIẾT KIỆM`, `ĐẶT MÓN THÀNH CÔNG`, tiêu đề trang) |
| **Section Heading** | `Anton` | `24–36px` | `400` | Chữ hoa, tracking `+0.02em` | Tiêu đề khu vực (`THỰC ĐƠN`, `GỢI Ý CHO BẠN`, `BẢNG ĐIỀU KHIỂN`) |
| **Script Subtitle** | `Lobster` | `24–32px` | `400` | Cam Đỏ (nền sáng) / Xanh Chanh (nền đậm) | Phụ đề dưới tiêu đề lớn, nhãn lọc danh mục món |
| **CTA Button Label** | `Anton` | `17–20px` | `400` | Chữ hoa, tracking `+0.03em..0.06em` | Nhãn nút hành động chính (`XÁC NHẬN ĐẶT MÓN`, `GỬI YÊU CẦU NGAY`) |
| **Card Title** | `Montserrat` | `14–16px` | `600–700` | Line-height `1.25` | Tên món ăn, số bàn, tên tài khoản |
| **Body Standard** | `Montserrat` | `13–16px` | `400–500` | Line-height `1.35–1.5` | Mô tả món ăn, nội dung bảng, văn bản hướng dẫn |
| **Micro Label / Badge** | `Montserrat` | `10–12px` | `700–800` | Chữ hoa (cho label/badge) | Nhãn trạng thái, label trường nhập liệu, tiêu đề cột |
| **Price & Financial** | `Montserrat` | `15–26px` | `800` | `tabular-nums` | Giá bán món (`65.000 VND`), tổng dự kiến (`35.100 VND`), số liệu KPI |

---

## 4. Khoảng cách, Bo góc, Vùng chạm & Họa tiết nền

### 4.1 Thang Khoảng cách (Bước 4: `8, 12, 16, 24`)
- `8px`: Khoảng cách giữa icon và chữ, khoảng cách giữa các chip lọc / nút trong hàng
- `12px`: Khoảng cách giữa các dòng danh sách, khoảng cách lưới thẻ món trên di động
- `16px`: Padding lề ngang trang di động, khoảng thở nội bộ thẻ món/giỏ hàng
- `24px`: Padding khay nội dung lớn (`.tray`), khoảng cách giữa các phân khu chính
- `32px` / `48px`: Khoảng cách lưới lớn trên Desktop Dashboard

### 4.2 Hệ Bo góc 4 Mức Chuẩn (`12 / 20 / 28 / 999px`)
- **`12px`:** Ô nhập liệu, hộp chọn (dropdown), ô ghi chú món, thẻ thống kê con, ảnh món ăn
- **`20px`:** Thẻ món ăn, thẻ Combo, thẻ thông tin bàn, banner khuyến mãi, hộp tóm tắt hóa đơn, thông báo Toast
- **`28px`:** Khay nội dung (panel/tray), khung hộp thoại (Modal), ngăn kéo đáy (Bottom Sheet), thẻ đăng nhập, thanh bên bo cạnh
- **`999px` (Viên thuốc):** Toàn bộ nút bấm chính/phụ, nhãn lọc danh mục (`Tất cả`, `Khai Vị & Ăn Vặt`), badge trạng thái (`Hết món`, `Tùy chọn`, `+ Thêm`), thanh điều hướng nổi
*(Ghi chú thang mở rộng: [figma-tokens.json](./figma-tokens.json) có thêm các mức trung gian `16px` cho thẻ nhỏ/nút điều hướng, `18px` cho thẻ chọn/nút gọi nhân viên và `24px` cho bảng/khung trống; 4 mức `12 / 20 / 28 / 999px` vẫn là quy chuẩn chính.)*

### 4.3 Vùng chạm, Độ sâu & Chuyển động
- **Vùng chạm tối thiểu:** Mọi nút tương tác (bao gồm nút đóng `×`, nút chuyển sáng/tối, chuyển ngôn ngữ `VI/EN`, nút tăng giảm số lượng) phải đạt vùng chạm tối thiểu **`44×44px`**.
- **Chiều cao nút chính:** Nút CTA chính cao **`52px`** (`min-height: 52px`), bo viên thuốc `999px`.
- **Độ sâu (Elevation):** Thẻ dùng viền mảnh Viền Kem (`--qros-line`) kèm bóng đổ êm màu xanh rêu nhạt; khay/hộp thoại nổi dùng bóng sâu hơn tạo tách lớp rõ trên nền Kem.
- **Chuyển động:** Phản hồi nảy nhẹ khi thêm món vào giỏ hàng, hiệu ứng trượt mượt cho Bottom Sheet/Modal, skeleton shimmer khi đang tải và tôn trọng vùng an toàn tai thỏ (`safe-area-inset-*`) trên thiết bị di động.

### 4.4 Họa tiết Nền (Background Food Pattern)
- Họa tiết line-art đồ ăn nét mảnh (tô, muỗng nĩa, chanh, lá, bánh, tôm, burger, há cảo) trên ô lặp `150×150px`.
- **Light Mode:** Màu Xanh Rừng `#17482A` độ mờ **`12%`** trên nền Kem `#FBF5E6`.
- **Dark Mode:** Màu Xanh Chanh `#C3D62F` độ mờ **`14%`** trên nền Dark Forest `#102016`.
- **Quy tắc đặt:** Chỉ đặt ở nền trang / nền khay trống, **không đặt phía sau chữ nhỏ** làm giảm độ dễ đọc.

---

## 5. Quy chuẩn Thành phần Giao diện (Component Patterns)

| Nhóm Pattern | Quy chuẩn Thiết kế & Tương tác |
|---|---|
| **Nút & Nhãn lọc** | Nút chính Cam Đỏ viên thuốc `52px` chữ `Anton`; nút phụ Xanh Rừng viên thuốc; nút `+ Thêm` Xanh Chanh chữ Xanh Rừng; chip lọc dùng chữ `Lobster` (đang chọn nền Cam Đỏ chữ Trắng, chưa chọn nền Trắng viền Kem chữ Xanh Rừng). |
| **Banner Khuyến mãi** | Khối nền Xanh Rừng bo `20px`, phụ đề `Lobster` Xanh Chanh phía trên, tên chương trình `Anton` Trắng, khung giờ hoạt động, bên phải là vòng tròn Kem viền nét đứt Cam Đỏ hiển thị mức giảm (vd. `-10%`). |
| **Thẻ Combo** | Thẻ nền Xanh Rừng bo `20px`, badge `COMBO` Xanh Chanh (hoặc `HẾT MÓN` nền `#FDECEA` chữ `--qros-danger-ink` `#9A2E0D`), tiêu đề `Anton` Trắng, mô tả 2–3 dòng, giá `Montserrat 800` kèm nút `Thêm vào giỏ` hoặc bộ tăng giảm viên thuốc Kem. |
| **Thẻ Món & Tùy chọn** | Thẻ Trắng bo `20px`, ảnh món bo `12px`, tên món tối đa 2 dòng, giá `Montserrat 800 tabular`, nút `+` tròn Cam Đỏ / `+ Thêm` / `Tùy chọn` Xanh Rừng; khi hết món hiển thị badge `HẾT MÓN` (`#9A2E0D` trên `#FDECEA`). |
| **Tóm tắt Tính tiền & Giỏ hàng** | Khung Kem viền `--qros-line` bo `20px`, phân tách từng dòng Tạm tính, Khuyến mãi/Voucher (chữ Cam Đỏ `#C4471A` trên nền Kem), đường kẻ Viền Kem phía trên dòng `TỔNG DỰ KIẾN` cỡ lớn `Anton` + giá `Montserrat 800 tabular`. |
| **Thẻ Thông tin Bàn & Trực tuyến** | Khối Kem bo `20px` gồm badge số bàn Xanh Chanh (`Bàn 01` số `Anton`), thời tiết thực tế khu vực nhà hàng và pill trắng hiển thị trạng thái kết nối trực tuyến (`● Trực tuyến`). |
| **Quick-Reason Chip Group & Service Queue Card** | Lưới chip lý do chọn nhanh (2 cột, icon tròn Xanh Rừng/Xanh Chanh, viền Cam Đỏ khi đang chọn), ô ghi chú bo `12px`, nút `GỬI YÊU CẦU NGAY` hiển thị đếm ngược chống bấm lặp; Thẻ hàng đợi yêu cầu bàn gồm nhãn trạng thái Live, đồng hồ chờ `tabular`, chip lý do, tên nhân viên đang phụ trách và 1 nút hành động chính nổi bật. |
| **Biểu đồ (Area, Bar & Donut)** | Màu biểu đồ dùng biến thích ứng `--qros-chart-primary` / `--qros-chart-accent`, đường lưới dùng Viền Kem `--qros-line`, chữ trục dùng `--qros-muted`, tooltip nền `--qros-white` viền `--qros-line` đảm bảo đọc rõ ở cả Light & Dark Mode. |
| **Bảng Dữ liệu (Data Table)** | Header chữ hoa nhỏ tương phản nhẹ, hàng đổi màu mượt khi hover, huy hiệu Top 1–3 hài hòa bảng màu QROS và phân trang viên thuốc tối giản *(dành cho danh mục có số lượng giới hạn)*. |
| **Thanh Tải thêm (Load More Bar)** | Dùng cho các danh sách nhật ký/lịch sử tăng dần theo thời gian (khác với phân trang đánh số trang). Hiển thị tổng số mục đang xem (`tabular/mono`), nút viên thuốc viền Kem nền Trắng *"Tải thêm"* / *"Load more"* (khóa + spinner khi đang tải), và dòng thông báo *"Đã hiển thị toàn bộ"* / *"All items loaded"* khi hết dữ liệu; hỗ trợ đầy đủ Light/Dark WCAG 2.1 AA và `VI`/`EN`. |

### 5.1 Quy chuẩn Định dạng Hiển thị & Thuật ngữ Dùng chung (Data Display & Microcopy Standards)

Mọi màn hình từ Khách hàng (`PER-01`) tới Quản trị (`PER-02` → `PER-06`) và Hóa đơn in đều tuân thủ một hệ định dạng duy nhất trên cả **Tiếng Việt (`VI`)** và **Tiếng Anh (`EN`)** theo múi giờ vận hành Việt Nam (`Asia/Ho_Chi_Minh`):

| Hạng mục hiển thị | Quy chuẩn Tiếng Việt (`VI`) | Quy chuẩn Tiếng Anh (`EN`) | Quy tắc thiết kế |
|---|---|---|---|
| **Ngày / Giờ / Ngày giờ** | `01/12/2026` · `17:30` · `01/12/2026 17:30` | `01/12/2026` · `17:30` · `01/12/2026 17:30` | Luôn dùng định dạng 24 giờ; chỉ bổ sung giây (`HH:mm:ss`) ở nhật ký thời gian thực |
| **Tiền tệ (VND)** | `150.000 VND` | `150.000 VND` | Phân tách hàng nghìn bằng dấu chấm `.`, không số thập phân, hậu tố đồng nhất `VND` (không dùng ký hiệu `₫` hoặc `VNĐ`) |
| **Số lượng & Phần trăm** | `1.250` · `1,5 kg` · `12,5%` | `1.250` · `1,5 kg` · `12,5%` | Phân tách hàng nghìn bằng `.`, bỏ số `0` thập phân thừa; phần trăm tối đa 1 chữ số thập phân |
| **Số điện thoại (VN)** | `0901 234 567` | `0901 234 567` | Nhóm 4-3-3 dễ đọc trên hồ sơ, nhân sự và hóa đơn; cho phép nhập linh hoạt đầu số `0`, `84`, `+84` |
| **Mã đơn hàng** | `#123` · `Đơn #123` | `#123` · `Order #123` | Hiển thị đầy đủ mã số (không cắt ngắn); ô tìm kiếm hỗ trợ nhập kèm dấu `#` |
| **Nguồn đơn / Vị trí bàn** | `Bàn 01` · `Bàn 01 + 02` · `Mang về` · `Chưa gán bàn` | `Table 01` · `Table 01 + 02` · `Takeaway` · `Unassigned` | Không lặp tiền tố ("Bàn Bàn 01") và không trộn lẫn ngôn ngữ trên tên bàn ghép |
| **Phương thức thanh toán** | `VietQR (PayOS)` · `Tiền mặt` | `VietQR (PayOS)` · `Cash` | Tên phương thức chuyển khoản đồng nhất trên toàn bộ POS, màn hình khách, lịch sử và hóa đơn |
| **Đếm món · Rỗng · Vô hạn** | `12 món` · `—` · `Vô hạn` | `12 items` · `—` · `Unlimited` | Thống nhất một danh từ đếm món, một ký tự gạch ngang `—` cho ô trống và một nhãn cho hạn mức không giới hạn |
| **Thời lượng & Đếm ngược** | `15 phút` (`15p`) · `1g 20p` · `04:59` · `30 giây` | `15 mins` (`15m`) · `1h 20m` · `04:59` · `30s` | Dưới 60 phút dùng phút (rút gọn trong badge hẹp), từ 60 phút dùng giờ + phút; đếm ngược thanh toán/OTP luôn dạng `MM:SS` |
| **Trạng thái danh mục & Nhân sự** | `Đang bán` / `Ngừng bán` · `Còn món` / `Hết món` · `Hoạt động` / `Ngừng hoạt động` / `Đã khóa` | `Active` / `Inactive` · `Available` / `Sold out` · `Active` / `Inactive` / `Banned` | Dùng đúng 5 nhóm màu ngữ nghĩa (§2.3) đảm bảo tương phản Light/Dark Mode WCAG 2.1 AA |

---

## 6. Ghi chú Bàn giao Design-to-Dev (Handoff Note)
- Bộ token chuẩn nằm tại [figma-tokens.json](./figma-tokens.json) và tài nguyên dựng khung Figma nằm trong [figma/](./figma/).
- Toàn bộ giao diện ứng dụng (hành trình khách hàng tại bàn, xác thực nhân sự, sơ đồ bàn, bếp KDS, thống kê và quản trị) ánh xạ trực tiếp từ bảng biến `--qros-*` ở cấp gốc để giữ đồng bộ 100% giữa Figma Design và giao diện thực tế, không tự ý pha màu hoặc thêm font ngoài bộ chuẩn.
