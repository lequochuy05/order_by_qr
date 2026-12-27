# Prototype Screen Map & Interaction Inventory — QROS (`02-design`)

> **Tầng Knowledge:** `02-design` (Design System & Prototype)  
> **Kế thừa bắt buộc từ (`01-po`):** [personas.md](../01-po/personas.md) (`PER-01` → `PER-06`) · [journey-features.md](../01-po/journey-features.md) (`STG-01` → `STG-06`, `F1.1` → `F6.8`) · [vision.md](../01-po/vision.md)  
> **Hệ thống thiết kế áp dụng:** [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [figma-tokens.json](./figma-tokens.json)  
> **Bàn giao cho (`03-ba`):** [PRD_BY_USER_STAGE.md](../03-ba/PRD_BY_USER_STAGE.md) · [USER_STORIES.md](../03-ba/USER_STORIES.md)

---

## 1. Bối cảnh Thiết bị theo 6 Persona (Kế thừa trực tiếp từ `01-po/personas.md`)

| Mã Persona | Vai trò | Thiết bị thiết kế chính | Ưu tiên trải nghiệm UX |
|---|---|---|---|
| `PER-01` | **Customer** (Thực khách tại bàn) | Mobile (375–430px) | Thao tác 1 tay, ảnh món lớn, không cần đăng nhập, giỏ hàng, gọi nhân viên & theo dõi món luôn trong tầm ngón cái |
| `PER-02` | **Staff** (Nhân viên phục vụ sàn) | Mobile / Tablet POS | Nhìn nhanh 4 trạng thái bàn bằng màu sắc, nhận xử lý hàng đợi yêu cầu bàn 1 chạm, đặt hộ và gộp bàn tối đa 2–3 chạm |
| `PER-03` | **Chef** (Đầu bếp KDS) | Tablet / Màn hình ngang (≥ 1024px) | Chữ to nhìn xa rõ, nút chuyển trạng thái lớn, nổi bật cảnh báo món quá 20 phút |
| `PER-04` | **Cashier** (Thu ngân) | Tablet POS / Desktop | Chốt thanh toán nhanh, số tiền thẳng hàng dễ đọc, hiển thị mã VietQR rõ để khách quét |
| `PER-05` | **Manager** (Quản lý cửa hàng) | Desktop / Tablet | Quản trị danh mục/thực đơn/kho/nhân sự theo bảng gọn, lọc nhanh, chỉnh sửa tại chỗ |
| `PER-06` | **Admin** (Chủ nhà hàng) | Desktop / Mobile xem nhanh | Tổng quan tài chính rõ trong 30 giây, phân tách 8 nhóm cài đặt mạch lạc, bảo mật 2FA rõ ràng |

---

## 2. Bản đồ 28 Màn hình Prototype (`SCR-01` → `SCR-28`)

*Toàn bộ màn hình được thiết kế trực tiếp từ 6 User Stages (`STG-01` → `STG-06`) và 6 Epics (`F1.1` → `F6.8`) của [01-po/journey-features.md](../01-po/journey-features.md).*

### Nhóm A — Cổng vào, Xác thực, Menu Khách & Màn hình Hệ thống (`STG-01`, `STG-02`)

| Screen ID | Tên màn hình | Đường dẫn đề xuất | User Stage | Persona | PO Feature (`01-po`) | Bố cục, Thành phần UI chính & Điểm chạm tương tác |
|---|---|---|---|---|---|---|
| `SCR-01` | Trang giới thiệu (Landing) | `/` | `STG-01` | All | `F1.1`, `F6.5` | Hero Display 40–56px, nút mở cổng nhân sự / trải nghiệm menu, công tắc đổi ngôn ngữ `VI/EN` & Sáng/Tối |
| `SCR-02` | Đăng nhập Nhân sự & Xác thực 2FA | `/login` | `STG-01` | `PER-02..06` | `F6.4` | Khung đăng nhập trung tâm trên nền hiệu ứng nhẹ, bước nhập OTP 6 ô dành riêng cho Chủ quán (`PER-06`), đồng hồ đếm ngược gửi lại OTP, thông báo khóa tạm thời |
| `SCR-03` | Quên mật khẩu | `/forgot-password` | `STG-01` | `PER-02..06` | `F6.4` | Form nhập email khôi phục, thông báo xác nhận trung tính an toàn, liên kết quay lại đăng nhập |
| `SCR-04` | Đặt lại mật khẩu | `/reset-password` | `STG-01` | `PER-02..06` | `F6.4` | Ô nhập mật khẩu mới & xác nhận, chỉ báo độ mạnh mật khẩu, thông báo khi liên kết hết hạn |
| `SCR-05` | Thực đơn Khách hàng tại bàn (QR Menu) | `/:tableCode/menu`, `/menu` | `STG-02`, `STG-05` | `PER-01` | `F1.1`–`F1.6`, `F3.2`, `F3.4` | **Bố cục mobile-first gồm 5 cụm UI:** (1) *Header*: số bàn, thời tiết *(chỉ hiển thị khi quán bật & đã cấu hình tọa độ; ngược lại hiển thị lời chào mặc định)*, nút Sáng/Tối & `VI/EN`, nút *Gọi nhân viên* có badge; (2) *Danh mục & Thực đơn*: banner khuyến mãi, thanh danh mục dính, thẻ món/combo bo `20px` gắn badge `HẾT MÓN`, hộp thoại chọn topping & ghi chú; (3) *Giỏ hàng nổi (Bottom Sheet)*: tăng/giảm món lẻ & combo, báo món vừa hết hàng trực tiếp, tóm tắt tạm tính/khuyến mãi/thuế-phí; (4) *Ngăn kéo Trợ lý AI*: thẻ gợi ý món/combo kèm nút `+ Thêm` nhanh; (5) *Ngăn kéo Đơn hiện tại & Tự thanh toán*: tiến độ bếp trực tiếp, nhập voucher, mã VietQR / xác nhận `0 VND` giữ trạng thái khi đóng mở. |
| `SCR-06` | Không có quyền truy cập (403) | `/unauthorized` | `STG-01` | All | `F6.4` | Minh họa trực quan, giải thích ngắn gọn quyền bị giới hạn, nút quay về không gian phù hợp vai trò |
| `SCR-07` | Không tìm thấy trang (404) | `/not-found` | `STG-01` | All | — | Màn hình lỗi 404 tối giản kèm nút quay về trang chính |
| `SCR-08` | Chế độ mất kết nối (Offline) | `/offline` | `STG-01` | All | — | Biểu tượng mất mạng, hướng dẫn kiểm tra kết nối và nút thử tải lại |
| `SCR-09` | Thông báo sự cố hệ thống | `/error/:statusCode` | `STG-01` | All | — | Hiển thị mã lỗi thân thiện, không lộ chi tiết kỹ thuật, nút tải lại hoặc quay về |

### Nhóm B — Vận hành Sàn phục vụ, Bếp & Thu ngân (`STG-03`, `STG-04`, `STG-05`)

| Screen ID | Tên màn hình | Đường dẫn đề xuất | User Stage | Persona | PO Feature (`01-po`) | Bố cục, Thành phần UI chính & Điểm chạm tương tác |
|---|---|---|---|---|---|---|
| `SCR-10` | Bảng điều khiển Tổng quan (Dashboard) | `/admin/dashboard` | `STG-06` | `PER-05`, `PER-06` | `F6.3`, `F6.6` | 4 thẻ KPI (`tabular/mono`), **Thẻ Phân tích Điều hành AI** (*AI Executive Summary Card*) gồm bộ chọn nhanh khung thời gian (*Hôm nay / 7 ngày / 30 ngày*), nút *"Phân tích nhanh bằng AI"*, dải chỉ số nhịp vận hành (`tabular/mono`), tiêu đề tóm tắt ca, danh sách điểm nhấn, cảnh báo bất thường phân tầng màu `Danger`/`Warning`/`Info` và 2–3 khuyến nghị hành động (đủ 5 trạng thái UI chuẩn, Light/Dark WCAG AA, `VI`/`EN`); biểu đồ miền doanh thu chuyển sắc, biểu đồ Donut cơ cấu thanh toán, danh sách món nổi bật |
| `SCR-11` | Sơ đồ Bàn & Phiên phục vụ | `/admin/tables` | `STG-04`, `STG-05` | `PER-02`, `PER-04`, `PER-05`, `PER-06` | `F4.1`, `F4.2`, `F4.3`, `F4.5`, `F2.6`, `F3.1`–`F3.5` | Dải 4 thẻ KPI trực quan (*Tổng số bàn / Đang có khách / Chờ thanh toán / Tạm tính tại bàn*), thanh tìm kiếm nhanh theo số bàn/tên bàn/khu vực, bộ lọc **Khu vực / Tầng** dạng dropdown popover kèm số lượng, công tắc **Ưu tiên bàn cần xử lý**, dải chip lọc 4 trạng thái thẳng hàng với bộ chuyển góc nhìn **Chi tiết** (`24` bàn/trang) ↔ **Sơ đồ gọn** (`48` bàn/trang, chạm để mở hộp thoại thao tác nhanh) và thanh phân trang cho quy mô 100+ bàn; lưới thẻ bàn 4 màu trạng thái (*Trống / Đang có khách / Chờ thanh toán / Tạm ngưng*) kèm badge khu vực, badge cảnh báo số yêu cầu hỗ trợ đang chờ ngay trên thẻ bàn, lối tắt mở nhanh hàng đợi `SCR-27`, nút **Trả bàn trống** khi bàn đang có khách nhưng chưa có đơn hàng mở và nhãn **Đã thanh toán • Đang ra món** khi đơn đã thanh toán trước; hộp thoại thêm/sửa bàn hỗ trợ gán Khu vực/Tầng kèm chip gợi ý nhanh; hộp thoại đặt món hộ; hộp thoại gộp & hủy gộp nhiều bàn; chi tiết phiên bàn hiển thị chip cảnh báo dị ứng/ghi chú ưu tiên (`Danger`/`Warning`/`Info`) ngay bên dưới ghi chú món và **ẩn nút Sửa/Xóa món trên đơn đã thanh toán** *(giữ nguyên nút xác nhận hoàn tất ra món cho bếp/quản lý)*; hộp thoại thanh toán tiền mặt (tính tiền thối) / VietQR với **ô nhập voucher dùng chung cho cả 2 tab**, hiển thị đầy đủ khuyến mãi/phí dịch vụ/thuế VAT, hỗ trợ đơn `0 VND` và xác nhận thanh toán sớm khi bếp còn món *(chỉ hiển thị cho Thu ngân trở lên)* |
| `SCR-12` | Màn hình Bếp (KDS) | `/admin/kitchen` | `STG-03` | `PER-03`, `PER-05`, `PER-06` | `F2.1`–`F2.6`, `F5.3` | Chuyển đổi 2 góc nhìn: **Kanban 3 cột** (*Chờ chế biến → Đang nấu → Hoàn tất*) & **Nấu gom theo mẻ**; cột *Hoàn tất* **không có nút hoàn tác** về *Đang nấu* (chỉ hiển thị chỉ báo trạng thái đã hoàn tất); đồng hồ đếm thời gian chờ đổi màu `Danger` khi > 20 phút; nút lọc nhanh **"Dị ứng / Ưu tiên"** & chip cảnh báo dị ứng (`Danger`) / ghi chú khẩn ngay trên thẻ món cùng thẻ **AI Phân loại ghi chú & Cảnh báo dị ứng**; nút bật/tắt chuông báo; hộp thoại hủy món kèm lý do hết hàng *(ẩn nút hủy món đối với đơn đã thanh toán trước)* |
| `SCR-13` | Quản lý Đơn Mang về (Takeaway) | `/admin/takeaway` | `STG-04`, `STG-05` | `PER-02`, `PER-04`, `PER-05`, `PER-06` | `F4.4`, `F3.1`, `F3.2`, `F3.5` | Nút tạo đơn mang về nhanh, danh sách hàng đợi gắn badge `Info (Blue)`, hỗ trợ **thanh toán trước trực tiếp** (kể cả đơn `0 VND`) ngay khi bếp đang chế biến, hiển thị nhãn **Đã thanh toán • Đang ra món** và theo dõi tiến độ bếp đến khi hoàn tất |
| `SCR-14` | Lịch sử Đơn hàng & Hóa đơn | `/admin/history` | `STG-05`, `STG-06` | `PER-04`, `PER-05`, `PER-06` | `F3.3`, `F3.5`, `F6.3` | Thanh lọc ngày/mã đơn/trạng thái/phương thức thanh toán, bảng hóa đơn có phân trang, ngăn kéo xem chi tiết hóa đơn (hiển thị đầy đủ dòng giảm giá, **Phí dịch vụ**, **Thuế VAT** và nhãn gạch ngang kèm thẻ *"Đã hủy"* cho các món đã hủy) & in lại hóa đơn trực tiếp không bị chặn popup (kèm thông tin Wi-Fi quán nếu bật) |
| `SCR-27` | Hàng đợi Yêu cầu Bàn | `/admin/service-requests` | `STG-04` | `PER-02`, `PER-04`, `PER-05`, `PER-06` *(chặn `PER-03`)* | `F4.5`, `F2.6` | Thanh lọc trạng thái (*Đang mở / Chờ tiếp nhận / Đang xử lý / Đã hoàn tất*), công tắc *"Chỉ xem việc của tôi"* & nút bật/tắt chuông báo; thẻ **AI Phân loại ghi chú khẩn** hỗ trợ phục vụ phát hiện yêu cầu dị ứng/khẩn cấp; danh sách thẻ yêu cầu bo `20px` ưu tiên bàn chờ lâu nhất lên đầu gồm số bàn (kèm nhãn nhóm nếu bàn gộp), chip lý do, ghi chú khách gắn chip cảnh báo dị ứng/ưu tiên (`Danger`/`Warning`), đồng hồ đếm thời gian chờ đổi màu `Danger` khi > 5 phút, tên nhân viên đang phụ trách và nút thao tác 1 chạm *"Nhận xử lý"* / *"Hoàn tất"* (hỗ trợ đầy đủ 5 trạng thái UI chuẩn `Default`, `Loading`, `Empty`, `Error & Validation`, `Live Sync & Offline` cùng Light/Dark & `VI/EN`) |

### Nhóm C — Quản trị Thực đơn, Kho, Khuyến mãi, Nhân sự & Phân tích (`STG-06`)

| Screen ID | Tên màn hình | Đường dẫn đề xuất | User Stage | Persona | PO Feature (`01-po`) | Bố cục, Thành phần UI chính & Điểm chạm tương tác |
|---|---|---|---|---|---|---|
| `SCR-15` | Quản lý Thực đơn (Menu) | `/admin/menu` | `STG-06` | `PER-05`, `PER-06` | `F1.2`, `F1.3`, `F5.2`, `F6.1` | Thanh tìm kiếm/lọc danh mục, bảng món kèm ảnh thumbnail, hộp thoại thêm/sửa món (áp dụng sàn giá bán tối thiểu `>= 1.000 VND`) & tùy chọn/topping, nút "Gợi ý mô tả bằng AI", hộp thoại cấu hình công thức định lượng (BOM) |
| `SCR-16` | Quản lý Danh mục | `/admin/categories` | `STG-06` | `PER-05`, `PER-06` | `F1.2`, `F6.1` | Danh sách danh mục thực đơn, bật/tắt hiển thị và sắp xếp thứ tự trên menu khách |
| `SCR-17` | Quản lý Combo | `/admin/combo` | `STG-06` | `PER-05`, `PER-06` | `F1.2`, `F6.1`, `F6.7` | Form tạo gói combo chọn nhiều món kèm giá ưu đãi (sàn giá tối thiểu `>= 1.000 VND`), ảnh minh họa và nút gợi ý mô tả AI; tích hợp thêm thẻ **AI Đề xuất Combo bán kèm** phân tích cặp món đặt chung và nút 1 chạm *"Tạo Combo từ gợi ý"* điền sẵn vào form tạo mới |
| `SCR-18` | Quản lý Kho Nguyên liệu | `/admin/inventory` | `STG-03`, `STG-06` | `PER-03`, `PER-05`, `PER-06` | `F5.1`, `F5.3`–`F5.8` | Bảng nguyên liệu kèm badge cảnh báo `Warning`/`Danger` khi chạm ngưỡng tối thiểu; thẻ **AI Gợi ý nhập kho thông minh** (chọn khung dự báo `3 / 7 / 14 ngày`, badge khẩn cấp, ngày hết hàng dự kiến, chi phí dự kiến, nút *"Nhập nhanh"* mở sẵn hộp thoại nhập kho); nút **"Nhập từ hóa đơn AI"** trên thanh công cụ mở **Hộp thoại Quét hóa đơn AI** *(chụp ảnh trực tiếp hoặc kéo-thả/tải ảnh hóa đơn `JPEG`/`PNG`/`WebP`, khung xem trước ảnh, bảng rà soát từng dòng hàng trích xuất kèm badge Tự khớp / Quy đổi đơn vị / Lệch đơn vị / Chưa khớp, cho phép gán lại nguyên liệu, chỉnh số lượng/giá vốn và xác nhận nhập kho hàng loạt, tôn trọng đủ 5 trạng thái UI chuẩn, Light/Dark WCAG AA, `VI`/`EN`)*; hộp thoại thêm/sửa nguyên liệu bổ sung trường **Giá vốn / đơn vị** (`tabular/mono`); hộp thoại Định mức BOM tích hợp thanh **Kiểm tra Giá vốn & Biên lợi nhuận (COGS %)** trực tiếp và khối **"AI Gợi ý định mức & Giá vốn"** (cho phép Quản lý áp dụng nhanh công thức đề xuất); hộp thoại Nhập kho & Điều chỉnh tồn kho *(Bếp/Quản lý/Admin)*; xem lịch sử biến động kho |
| `SCR-19` | Quản lý Mã giảm giá (Voucher) | `/admin/voucher` | `STG-05`, `STG-06` | `PER-05`, `PER-06` | `F3.4` | Bảng mã giảm giá hiển thị tiến độ lượt dùng, hộp thoại tạo/sửa theo % hoặc số tiền, đơn tối thiểu và thời hạn |
| `SCR-20` | Quản lý Chương trình Khuyến mãi | `/admin/promotions` | `STG-05`, `STG-06` | `PER-05`, `PER-06` | `F3.4`, `F6.7` | Cấu hình khuyến mãi tự động áp dụng theo khung giờ và các ngày trong tuần; kèm thẻ **AI Đề xuất Khung giờ Vàng / Giờ vắng khách** phân tích lưu lượng đơn theo giờ & ngày và nút 1 chạm *"Tạo Khuyến mãi từ gợi ý"* điền sẵn form tạo mới |
| `SCR-21` | Quản lý Nhân sự & Phân quyền | `/admin/staffs` | `STG-06` | `PER-05`, `PER-06` | `F6.4` | Danh sách nhân sự theo 5 vai trò nội bộ, hộp thoại cấp tài khoản, gán vai trò, bật/tắt hoạt động và yêu cầu đổi mật khẩu lần đầu |
| `SCR-22` | Báo cáo Doanh thu Chuyên sâu | `/admin/statistics/revenue` | `STG-06` | `PER-05`, `PER-06` | `F6.3` | Bộ chọn khoảng ngày/tháng, thẻ tổng hợp doanh thu thực thu (chỉ tính đơn hoàn tất & đã thanh toán) & giảm giá, biểu đồ so sánh theo kỳ |
| `SCR-23` | Thống kê Món bán chạy | `/admin/statistics/top-dishes` | `STG-06` | `PER-05`, `PER-06` | `F6.3` | Bảng xếp hạng huy hiệu Vàng/Bạc/Đồng cho Top 3 và thanh tiến độ tỷ trọng doanh thu từng món |
| `SCR-24` | Thống kê Hiệu suất Nhân sự | `/admin/statistics/staff` | `STG-06` | `PER-05`, `PER-06` | `F6.3` | Bảng tổng hợp số đơn phục vụ & doanh số theo từng nhân viên theo khung thời gian |
| `SCR-25` | Dự báo Nhu cầu & Doanh thu (AI) | Tích hợp trong `/admin/dashboard` & `/admin/statistics/revenue` | `STG-06` | `PER-05`, `PER-06` | `F6.2` | Biểu đồ dự báo doanh số các ngày tới kèm thẻ khuyến nghị nhập nguyên liệu từ AI |
| `SCR-26` | Hồ sơ cá nhân & Cài đặt Hệ thống | `/admin/profile`, `/admin/settings` | `STG-01`, `STG-06` | `PER-02..06` (Cá nhân) · `PER-06` (Hệ thống) | `F6.4`, `F6.5` | Hồ sơ cá nhân & đổi mật khẩu *(khóa sửa thông tin/ảnh đại diện khi đang bị yêu cầu đổi mật khẩu bắt buộc và tự đăng xuất về màn hình đăng nhập sau khi đổi mật khẩu thành công)*; trang Cài đặt gồm **8 tab**: 1 tab Tùy chọn cá nhân *(Ngôn ngữ VI/EN, Sáng/Tối)* cho mọi nhân sự + 7 tab Hệ thống *(Thông tin quán, Logo & bộ chọn vị trí/tọa độ thời tiết gồm danh sách 34 tỉnh/thành sau sáp nhập 01/07/2025, tìm kiếm địa chỉ tiếng Việt, định vị GPS kèm kiểm soát sai số 3 mức không tự suy tên tỉnh từ khoảng cách, bản đồ tương tác vector kèm nút mở Google Maps & dòng ghi công bản đồ, trạng thái báo lỗi có nút thử lại; Wi-Fi quán; Thực đơn khách hàng kèm công tắc bật/tắt widget thời tiết & cảnh báo chuyển nhanh sang tab Thông tin quán khi thiếu tọa độ; Thanh toán & công tắc Tự thanh toán tại bàn; Hóa đơn/Thuế/Phí dịch vụ; Thông báo/Âm thanh; Vận hành)* dành riêng cho Chủ quán, tự động chuyển tới tab đầu tiên có lỗi nhập liệu và hiển thị thông báo lỗi tại chỗ trên đầy đủ cả 7 tab |
| `SCR-28` | Gói dịch vụ & Nâng cấp Pro (Billing) | `/admin/billing` | `STG-06` | `PER-05` (Xem) · `PER-06` (Kích hoạt/Thanh toán) | `F6.8` | Thẻ trạng thái gói hiện tại (*Miễn phí / Dùng thử Pro / Pro đang hoạt động*), ngày hết hạn và thanh tiến độ hạn mức Bàn & Nhân sự; bảng so sánh quyền lợi gói **Free** vs **Pro Tháng** vs **Pro Năm** kèm nút *"Dùng thử Pro 14 ngày"* và *"Nâng cấp qua VietQR"*; hộp thoại quét mã VietQR nâng cấp gói có đếm ngược hiệu lực, nút *"Kiểm tra thanh toán"* và tự mở khóa trực tiếp khi chuyển khoản hoàn tất; bảng lịch sử hóa đơn nâng cấp; đồng thời cung cấp nhãn **`PRO`** và hộp thoại Soft Paywall mời nâng cấp gói Pro tái sử dụng trên `SCR-10`, `SCR-12`, `SCR-17`, `SCR-18`, `SCR-20`, `SCR-27` (đủ 5 trạng thái UI chuẩn, Light/Dark WCAG AA, `VI`/`EN`) |

---

## 3. Quy chuẩn 5 Trạng thái UI bắt buộc (Bàn giao cho BA viết đặc tả `03-ba`)

Mọi màn hình `SCR-01` → `SCR-28` trong bản mẫu Prototype đều định nghĩa sẵn **5 trạng thái hiển thị chuẩn** theo [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) để BA chuyển hóa trực tiếp thành Acceptance Criteria:

1. **Default / Populated:** Hiển thị đầy đủ nội dung, tôn trọng hệ màu Light/Dark và hỗ trợ chuyển đổi song ngữ `VI`/`EN`.
2. **Loading:** Dùng hiệu ứng khung xương (skeleton shimmer) cho bảng/thẻ và trạng thái đang xử lý trên nút bấm (vô hiệu hóa bấm đúp).
3. **Empty State:** Hiển thị minh họa ngắn gọn, lý do chưa có dữ liệu và nút hành động chính (tạo mới hoặc xóa bộ lọc).
4. **Error & Validation:** Lỗi từng trường nhập hiển thị ngay dưới ô nhập liệu; lỗi nghiệp vụ/hệ thống hiển thị qua hộp thoại hoặc thanh thông báo nổi mà **không làm mất dữ liệu đang nhập**.
5. **Live Sync & Offline:** Nhãn trạng thái có nhịp đập nhẹ phản ánh dữ liệu đồng bộ tức thì; khi mất mạng lập tức hiện dải cảnh báo mất kết nối ở mép trên hoặc chuyển sang màn hình `SCR-08`.

### 3.1 Ma trận Áp dụng 5 Trạng thái UI theo Nhóm Màn hình (`SCR-01` → `SCR-28`)

| Nhóm Màn hình | Default / Populated | Loading | Empty State | Error & Validation | Live Sync & Offline |
|---|---|---|---|---|---|
| **Public & Auth (`SCR-01..04`, `06..09`)** | Giao diện Light/Dark, `VI/EN` | Spinner trên nút Submit / OTP | N/A *(form cố định)* | Thông báo trung tính (404/403/Quên MK), khóa tạm | Banner mất mạng / chuyển về `SCR-08` |
| **QR Menu Khách (`SCR-05`)** | Thẻ món/combo, AI chat, Banner đơn | Skeleton grid thực đơn + khóa nút gửi | Thông báo danh mục trống + nút *Xóa bộ lọc* | Modal lỗi chọn tùy chọn / QR sai chữ ký / hết hàng | Pill `Trực tuyến` + Banner mất kết nối |
| **Vận hành Quán (`SCR-11..14`, `27`)** | Sơ đồ bàn phân khu, thẻ KDS, hóa đơn, hàng đợi | Skeleton bảng/thẻ + khóa thao tác trùng | Chưa có đơn / yêu cầu / hóa đơn trống + nút tạo mới | Lỗi tiền mặt thiếu, lỗi gộp bàn, cảnh báo món quá hạn | Chuông + Pill đồng bộ trực tiếp Bàn/Bếp/Thu ngân |
| **Quản trị, Kho, AI & Billing (`SCR-10`, `15..26`, `28`)** | KPI, biểu đồ, bảng quản trị, Soft Paywall `PRO` | Skeleton thẻ/biểu đồ + loading khi gọi AI | Bảng trống theo bộ lọc / chưa có hóa đơn Pro + CTA | Highlight lỗi ở ô nhập & tự nhảy tới tab có lỗi (`SCR-26`) | Đồng bộ đổi menu/khuyến mãi sang `SCR-05` + cảnh báo offline |
