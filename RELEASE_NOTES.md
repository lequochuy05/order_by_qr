# Release Notes — QROS (Smart QR Order & Restaurant Operating System)

Tài liệu ghi nhận lịch sử phát hành, các tính năng chính đã đóng gói, các lỗi đã khắc phục và giới hạn hiện tại của hệ thống **QROS**.

---

## Release `v1.2.0` *(Tag `v1.2.0` · `master` `7e42c16` · Cập nhật `2026-12-13`)*

> **Trạng thái:** Đã hợp nhất vào nhánh `master` qua PR `#22` (`7e42c16`, gắn tag `v1.2.0`) cùng đợt hợp nhất **Design System Consolidation (`2026-12-13`)**; **`BUG-AG-007`** và **`BUG-AG-005`** đã được sửa trong mã nguồn (`Batch C1/C2`), còn `BD-01..05` đã chốt hướng Option A (chưa triển khai code).

### Tính năng mới & Cải tiến nổi bật
- **Design System Consolidation (`2026-12-13`):** Hợp nhất xuyên suốt `tokens.css`, `chartTheme.js`, `figma-tokens.json`, tài nguyên Figma (`QROS Primitives`/`Semantic`/`Layout`, `26` màn Customer + `24` màn Admin) và shared UI primitives (`DataTable`, `FilterChip`, `SegmentedTabs`, `StatusBadge`, `CheckboxCard` tone `forest`, `StatusModal` 44px close, `SaveButton` `size` prop) kèm unit test `designSystem.test.js`.
- **Sơ đồ bàn mở rộng theo khu vực (`Spec 015`, `V1.29`):** Phân khu/tầng (`tables.area`), tìm kiếm không dấu, ghim ưu tiên bàn cần xử lý, chế độ **Sơ đồ gọn** + quick-action modal và phân trang `24/48` trên `/admin/tables` (`SCR-11`).
- **Tính ưu đãi nối tiếp (`Spec 014`):** Khuyến mãi tự động tính trước trên tạm tính; mã giảm giá (voucher) kiểm tra đơn tối thiểu và tính mức giảm trên phần tiền còn lại sau khuyến mãi (`subtotal` khi không có khuyến mãi), đồng bộ cả Frontend tự thanh toán và Backend pricing/settlement.
- **Bảo mật QR & Cải tiến `SCR-05` (`Spec 013`):** Kiểm tra chữ ký HMAC (`?sig=` & `qrValid`) ngay từ khi tải phiên bàn để chặn đặt món giả mạo; khôi phục bộ chọn ngôn ngữ `VI/EN` (xếp gọn dưới nút Dark Mode); tự động join phiên bàn đang mở khi nhân viên hoặc người cùng bàn đặt món hộ; sửa chuẩn hóa `queryKeys.tableSession.detail` cho đồng bộ realtime.
- **Chuẩn hóa Hợp đồng & Định dạng (`Spec 012`, `V1.28`):** Thống nhất múi giờ `+07:00` / `24h`, định dạng số/tiền VND, chuẩn kiểm tra SĐT/mật khẩu, `PageResponse<T>` cho 13 endpoint phân trang và template email reset password.
- **Design System v4.0 (`Lyly Edition`) & FSD Refactor:** Bảng màu QROS 8 màu + Dark Forest, tách stylesheet mô-đun (`tokens.css`, `auth.css`, `admin-shell.css`, `admin-mobile.css`, `admin-pages.css`, `base.css`), hợp nhất giao diện `customer-menu` & `ai-assistant` (`v2 → v1`) và sửa lỗi responsive across 6 viewports (`Batch A1..A4`, `Batch C1..C3`).

### Các lỗi trọng yếu đã sửa (Fixes)
- **`BUG-001`..`BUG-003`:** Khôi phục `VI/EN` trên `SCR-05`, khóa đặt món ngay khi QR sai chữ ký và bổ sung Empty State + nút *Xóa bộ lọc* khi lọc danh mục trống.
- **Lệch `queryKey` Realtime Khách hàng:** Đồng bộ key 4 phần tử `['tableSession', tableCode, sessionToken, sig]` giữa `useTableSessionQuery`, `useCustomerMenuRealtime` và `useSubmitCustomerOrder`.
- **Batch `A1..A4` & `C1..C3`:** Cô lập theme Light/Dark khi đăng xuất/đăng nhập, sửa rò `sessionToken` khi đổi bàn trong SPA (`OrderingPage`), xử lý tràn ngang `.qros-admin-kpi`, sửa **`BUG-AG-007`** (truyền đủ `request` cho `onCancel` trên `ServiceRequestCard`), sửa **`BUG-AG-005`** (`topicChannels` multiplexing chống trùng STOMP `SUBSCRIBE`), và sửa đè nút `Làm mới` lên `Báo hết món` ở màn Bếp KDS tại `360×800` (`BUG-AG-006`).

### Lưu ý nâng cấp & Triển khai
- **Database Migration:** Cần chạy Flyway tới phiên bản **`V1.29__Add_Table_Area.sql`** (tổng 30 file migration, `ddl-auto: validate`).
- **Môi trường Production:** Backend triển khai trên Render (`https://order-by-qr.onrender.com`), Frontend trên Vercel (`https://wqros.vercel.app`) + hỗ trợ Capacitor Android (`build:capacitor`).

### Giới hạn hiện tại & Các mục đang theo dõi (Known Issues)
- **Hạng mục đang chờ triển khai (`Group B`):** 5 quyết định nghiệp vụ `BD-01..05` (gồm quyền xem chi tiết đơn Mang về cho `STAFF` — `BUG-FE-026`) đã được duyệt hướng Option A trong hồ sơ lập kế hoạch nhưng **chưa sửa code**.
- **Chưa kiểm thử live:** Callback webhook thật từ PayOS sandbox (mới kiểm thử chữ ký webhook không hợp lệ trả `400` + luồng tiền mặt E2E) và thêm món có `itemOptions` trực tiếp trên DB chưa có seed topping.
- **QA Baseline (`06-qa/000-baseline/`):** Đợt 1 (`37/48` TC `P0` `Approved`) đã `PASS` (`Run #4`, `2026-12-12`); Đợt 2 (**`71` TC**: `11` `P0` + `38` `P1` + `22` `P2`) vẫn ở trạng thái `Draft`.

---

## `v1.1.0` *(Tag `v1.1.0` · `2026-11-28`)*
- Bổ sung hệ thống **Gói dịch vụ Free / Pro & Soft Paywall (`Spec 008`, `V1.27`)**: giới hạn bàn/nhân sự ở gói `FREE`, dùng thử Pro 14 ngày 1 lần, nâng cấp gói tháng/năm qua PayOS VietQR, lịch sử hóa đơn nâng cấp (`SCR-28`) và mở lại thao tác Kho/BOM thủ công cho gói `FREE`.

---

## `v1.0.0` *(Tag `v1.0.0` · `2026-11-26`)*
- **Phát hành MVP hoàn chỉnh đầu tiên:**
  - Đặt món QR tại bàn (`SCR-05`), gọi nhân viên (`Spec 004`), quản lý bàn + gộp/tách bàn + đơn Mang về, bếp KDS 3 trạng thái + nấu gom mẻ, quản lý kho & định lượng BOM, thanh toán Tiền mặt + PayOS VietQR, Voucher & Khuyến mãi theo khung giờ.
  - Bộ **6 luồng AI Google Gemini (`Spec 005..007`)**: AI gợi ý & đặt món trên menu, AI tóm tắt điều hành, AI phân tích dị ứng ghi chú, AI gợi ý BOM & COGS, AI đề xuất Combo/Khung giờ vàng, và AI quét ảnh hóa đơn nhập kho (Vision).
  - Kiến trúc Backend Spring Boot 4.1.2 / Java 25 Modular Monolith (16 modules, ArchUnit, Testcontainers) + Frontend React 19 FSD + Capacitor 8 Android.
