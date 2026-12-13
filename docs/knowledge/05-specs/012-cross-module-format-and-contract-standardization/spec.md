# Spec `012`: Cross-Module Display, Input & API Wire Contract Standardization

- **Type:** `New Feature (Cross-Module Standardization)`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Archived` *(Draft → In Progress → Implemented (Pending Sync-Back Review) → Archived)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F1.1..F6.8`)
  - Design: [DESIGN_SYSTEM.md](../../02-design/DESIGN_SYSTEM.md) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-01..28`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-01..06`, `BR-02..03`, `BR-14`, `BR-16..19`, `BR-37..38`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002..004`, `US-014..018`, `US-035..036`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)
- **Mục tiêu ngắn gọn:** Đồng bộ hóa toàn diện các định dạng hiển thị chung (mã đơn `#123`, nguồn đơn bàn/bàn ghép/mang về, SĐT `0901 234 567`, thời lượng chờ/đếm ngược, vai trò/trạng thái/phương thức thanh toán `VietQR (PayOS)`, đếm món `món`/`items`, giá trị rỗng `—`, vô hạn `Vô hạn`/`Unlimited`), chuẩn hóa kiểm tra SĐT/mật khẩu, sửa lỗi tiêu đề `AdminHeader`, tuân thủ `AppTime` + `Locale.ROOT` + mô tả PayOS `<= 25` ký tự, đồng bộ mẫu Email tiếng Việt, và thống nhất hợp đồng JSON/WebSocket API (`+07:00` timestamp offset, `LocalTime` `HH:mm`, `BigDecimal` scale `2`, `PageResponse<T>` gồm cả `/subscription/invoices`, `NotificationPayload.timestamp`).
- **IDs liên quan:** `F1.1`..`F6.8` · `STG-01`..`STG-06` · `SCR-05`, `SCR-06..09`, `SCR-10..28` · `BR-02..03`, `BR-14`, `BR-16..19`, `BR-37..38` · `US-002..004`, `US-014..018`, `US-035..036`.
- **Ngoài phạm vi (Out of Scope):** Không thay đổi logic tính tiền/thuế/khuyến mãi/voucher, không đổi tên file CSV xuất theo `YYYY-MM-DD`, không đổi RBAC 6 vai trò hay PayOS webhook signature verification.

## 2. Làm rõ yêu cầu (Clarifications)
- [x] Phạm vi: Trọn gói **P1 + P2 + P3.1 + P3.2** (đã được người dùng xác nhận qua `/plan`).
- [x] Chuẩn SĐT & Mã đơn: SĐT hiển thị `0901 234 567` (nhận `0`/`84`/`+84`, lưu DB `0xxxxxxxxx`, SMS `+84xxxxxxxxx`); Mã đơn luôn full `#123` / `Đơn #123`.
- [x] Thuật ngữ chuẩn: PayOS = `VietQR (PayOS)`, đếm món = `món` / `items`, rỗng = `—`, vô hạn = `Vô hạn` / `Unlimited`.
- [x] Thời lượng: `< 60p` → `15 phút` / `15 mins` (badge chật `15p` / `15m`), `>= 60p` → `1g 20p` / `1h 20m`, đếm ngược `MM:SS`.
- [x] Song ngữ & Email: Song ngữ `VI`/`EN` ở toàn bộ helper/status/header dùng chung + đồng bộ 2 mẫu Email theo giao diện tiếng Việt hiện đại.

## 3. Ràng buộc bổ sung (nếu có ngoài `03-ba/`)
- Mọi timestamp trả ra từ Backend (`LocalDateTime` và `Instant`) chuẩn hóa ISO-8601 kèm offset `+07:00` (`Asia/Ho_Chi_Minh`); deserializer vẫn tương thích cả chuỗi không offset và `Z`.
- Mọi endpoint phân trang (12 endpoint hiện hữu + `GET /api/v1/subscription/invoices`) trả envelope bất biến `PageResponse<T>(content, number, size, totalElements, totalPages, first, last)` với giới hạn tối đa `max-page-size: 100`.
- Không giữ bất kỳ alias legacy (`fmt*`, `formatVndMoney`, `formatPromotionTime`, `formatEnglishRole`, `numberValue`) sau khi đồng bộ.
