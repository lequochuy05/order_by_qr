# Product Value Assessment (`Tuần 6 · Validate & Showcase`)

> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Mục đích:** Đánh giá giá trị sản phẩm thực chất theo tư duy **Product Outcome vs. Product Output** — đối chiếu những gì đã xây dựng được với mục tiêu kinh doanh và người dùng đề ra ban đầu tại [vision.md](./knowledge/01-po/vision.md) và [roadmap.md](./knowledge/01-po/roadmap.md).

---

## 1. Outcome vs. Output (Tách biệt "Làm xong tính năng" với "Tạo ra giá trị")

| Góc nhìn | Các hạng mục của QROS | Nhận định giá trị thực tế |
|---|---|---|
| **Product Output *(Những gì đã xuất xưởng)*** | - Hệ thống Full-stack **16 domain modules Backend**, **37 bảng DB** (`V1..V1.29`), **28 màn hình Frontend** (`SCR-01..28`), PWA + Capacitor Android.<br/>- Bộ tính năng đầy đủ cho 6 vai trò: QR Ordering, AI 6 luồng, KDS gom mẻ, Kho BOM, Gộp bàn, Mang về, PayOS VietQR, Voucher/Khuyến mãi nối tiếp, Gói Free/Pro.<br/>- Bộ tài liệu 6 tầng + 7 AI Skills (`docs/knowledge/` & `.agents/`). | Độ phủ nghiệp vụ rộng và tính nhất quán kiến trúc rất cao; đã đóng gói thành sản phẩm chạy thực tế được ngay. |
| **Product Outcome *(Giá trị vận hành mang lại)*** | - **Loại bỏ điểm nghẽn đồng bộ Bàn – Bếp – Thu ngân:** Đơn từ bàn đẩy thẳng tới KDS/Thu ngân qua STOMP WebSocket và tự động join phiên khi nhân viên đặt hộ.<br/>- **Triệt tiêu sai lệch tài chính & gian lận cơ bản:** Khóa chống đơn `0 VND` sai công thức (`Spec 014`), chặn QR giả (`?sig=`), chống double-click & tranh chấp lượt voucher/bàn (`FOR UPDATE` + `clientRequestId`).<br/>- **Kiểm soát vận hành đa thiết bị:** Giao diện khách chạy nhẹ trên điện thoại không cần cài app; nhân sự và bếp dùng ổn định từ màn hình `360px` tới `1920px`. | Mang lại giá trị rõ rệt ở tính **chính xác, đồng bộ tức thời và không rào cản cài đặt**; tuy nhiên các chỉ số tác động kinh doanh thực địa (doanh thu tăng, giảm thất thoát %) vẫn cần đo bằng dữ liệu chạy thật tại quán. |

---

## 2. Đối chiếu Mục tiêu PO Ban đầu (`roadmap.md` §3 & `vision.md`)

> **Nguyên tắc minh bạch:** Phân biệt rạch ròi giữa tiêu chí **đã kiểm chứng trên phần mềm / E2E** và tiêu chí **chỉ mới là mục tiêu thiết kế (chưa đo lường tại nhà hàng thật)**.

| Tiêu chuẩn mục tiêu (PO đặt ra) | Mức đáp ứng thực tế từ Sản phẩm & Kiểm thử | Trạng thái đánh giá |
|---|---|---|
| **1. Không rào cản cài đặt cho thực khách (`Zero-Install`, `< 90s` gọi món)** | Khách quét QR mở thẳng trên trình duyệt (`SCR-05`), không cần đăng nhập; luồng lọc danh mục, chọn topping và gửi giỏ chạy mượt trên Playwright E2E (`390×844` & `360×800`). | ✅ **Đạt về mặt giải pháp kỹ thuật** *(thời gian `< 90s` cần đo thêm khi test với khách thật tại quán)* |
| **2. Độ trễ đồng bộ Bàn – Bếp – Thu ngân `< 1s`** | Kiểm chứng qua STOMP WebSocket 5 contexts độc lập (`Group C REM-016`): sự kiện đồng bộ giữa các vai trò tức thời và tự nối lại sau mất mạng (~6.5s). | ✅ **Đạt trong kiểm thử môi trường local** *(cần đo thêm với Wi-Fi tải cao tại quán)* |
| **3. `0%` sai lệch đơn/hóa đơn khi gộp bàn, nhiều người gọi hoặc bấm lặp** | Chặn double-click ở UI + idempotency key `clientRequestId` ở API + khóa bi quan `FOR UPDATE` + sửa công thức ưu đãi nối tiếp (`Spec 014`) + tự join phiên bàn đang mở. | ✅ **Đạt và đã có test hồi quy bảo vệ** |
| **4. An toàn phân quyền & tài chính `100%`** | Bảo vệ RBAC 6 vai trò, 2FA OTP cho Chủ quán, ký HMAC QR (`?sig=`), kiểm tra chữ ký webhook PayOS (`400` khi sai), làm tròn & chốt tiền hoàn toàn ở Backend. *(Còn `BD-01` / `BUG-FE-026` quyền xem active Takeaway của `STAFF`: đã duyệt hướng Option A, chưa triển khai code.)* | ⚠️ **Đạt phần lõi — chờ code `BD-01..05` & test live PayOS sandbox** |
| **5. North Star Metric (`PTJR ≥ 95%`), giảm `≥ 50%` bước chạy bàn, cải thiện doanh thu & chênh lệch kho `< 1%`** | Hệ thống đã trang bị đủ công cụ đo (Báo cáo doanh thu thực thu, Hiệu suất nhân sự, Định lượng BOM & Sổ cái biến động kho, AI Phân tích điều hành). | 📋 **Chưa đo thực địa** *(cần triển khai pilot tại 1 quán thật 2–4 tuần để có số liệu thực tế)* |

---

## 3. Đánh giá Giá trị mang lại cho 6 Nhóm Người dùng (`PER-01..06`)

- **Thực khách (`PER-01`):** Tự chủ xem menu có ảnh/giá, tùy chọn topping rõ ràng, xem tiến độ bếp trực tiếp, gọi nhân viên 1 chạm và tự thanh toán VietQR không cần chờ thu ngân.
- **Nhân viên Phục vụ (`PER-02`):** Giảm thao tác ghi giấy; gộp nhiều bàn nhóm đông về một hóa đơn; kiểm soát yêu cầu từ bàn theo hàng đợi FIFO tránh bỏ sót hoặc chạy trùng.
- **Đầu bếp (`PER-03`):** Tạm biệt phiếu giấy mờ rách; nấu gom nhiều phần cùng món theo mẻ, nhận cảnh báo quá 20 phút và báo hết món tức thì ra menu.
- **Thu ngân (`PER-04`):** Giảm áp lực soi ảnh chuyển khoản nhờ VietQR đối soát tự động; tính chính xác khuyến mãi nối tiếp, voucher, phí dịch vụ, VAT và tiền thối.
- **Quản lý & Chủ quán (`PER-05`, `PER-06`):** Kiểm soát chặt tồn kho theo BOM, tận dụng **6 luồng AI** để nhập kho từ ảnh hóa đơn, gợi ý công thức/COGS, gợi ý combo/giờ vàng và nhận tóm tắt điều hành hàng ngày; đồng thời mô hình **Free/Pro** cho phép khởi điểm dễ dàng và mở rộng dần.

---

## 4. Giá trị về Quy trình Kỹ thuật (AI-Native SDLC Value)
Ngoài giá trị cho nhà hàng, cấu trúc **SDD + 6-layer Knowledge Hub + Automated CI Guards** giúp nhóm chứng minh được khả năng **duy trì chất lượng phần mềm khi dùng AI**: mọi quyết định nghiệp vụ đều có thể truy vết ngược về `BR-*`/`US-*`, và mọi lần AI sửa code lớn đều được khóa an toàn bằng ArchUnit, Spotless, ESLint FSD và bộ test tự động.
