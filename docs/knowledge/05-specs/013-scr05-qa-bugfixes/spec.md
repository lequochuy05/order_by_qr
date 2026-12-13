# Spec `013`: Khắc phục `BUG-001..003` trên `SCR-05` (`CustomerMenuV2`) & Xác thực chữ ký QR trước khi đặt món

- **Type:** `QA Bugfix / Feature Alignment`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Archived` *(Draft → In Progress → Implemented (Pending Sync-Back Review) → Archived)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F1.1`, `F1.2`, `F1.3`)
  - Design: [DESIGN_SYSTEM.md](../../02-design/DESIGN_SYSTEM.md) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-05`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-01`, `STG-02`, `BR-01`, `BR-05`, `BR-24`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-001` AC1–2, `US-005` AC3)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)
  - QA: [test-report.md](../../06-qa/000-baseline/test-report.md) (`BUG-001`, `BUG-002`, `BUG-003`)

---

## 1. Phạm vi & Truy vết
- **Mục tiêu ngắn gọn:** Khắc phục trọn vẹn 3 bug phát hiện trong QA Run #2 Playwright E2E trên màn hình đặt món khách hàng `SCR-05` (`CustomerMenuV2`):
  1. **`BUG-001` (`TC-000-001` / `US-001` AC1):** Bổ sung nút chuyển đổi ngôn ngữ `VI/EN` xếp dọc ngay dưới nút chế độ sáng/tối trên đầu trang `SCR-05` (`CustomerMenuV2Header`) và kết nối toàn bộ nhãn hiển thị trên `SCR-05` với hệ thống i18n (`@shared/lib/i18n`).
  2. **`BUG-002` (`TC-000-002` / `US-001` AC2):** Bổ sung kiểm tra tính hợp lệ chữ ký QR (`sig`) tại endpoint công khai `GET /api/v1/public/tables/{tableCode}/session-state` (trả thêm cờ `qrValid`, khóa `canStartSession` và `canOrder` khi `qrValid=false` hoặc bàn `INACTIVE`), đồng thời vô hiệu hóa thao tác thêm/tùy chọn món ngay khi tải `SCR-05` và hiển thị thông báo mời liên hệ nhân viên.
  3. **`BUG-003` (`TC-000-017` / `US-005` AC3):** Bổ sung `Empty State` thân thiện và nút **`Xóa bộ lọc`** trên `MenuItemGridV2` khi lọc danh mục trống (giữ nguyên layout `SCR-05` v2 **không** có thanh tìm kiếm theo quyết định UI/PO ngày `2026-12-07`, đồng thời lập Sync-Back `SB-013-02` cập nhật `US-005` AC3).
- **Ngoài phạm vi:** Không thay đổi schema DB, không thay đổi logic tính giá/khuyến mãi/giỏ hàng, không sửa luồng thanh toán hay RBAC.

## 2. Làm rõ yêu cầu (Clarifications)
- [x] Khắc phục `BUG-001` & `BUG-002` bằng code theo AC (`VI/EN` xếp dọc dưới nút Dark Mode; khóa đặt món từ đầu khi QR sai/bàn ngưng).
- [x] `SCR-05` v2 giữ thiết kế tối giản **không có thanh tìm kiếm** (theo quyết định của người dùng ngày `2026-12-07`); `BUG-003` khắc phục bằng `Empty State` + nút `Xóa bộ lọc` theo danh mục kết hợp Sync-Back Proposal `SB-013-02` cho `US-005` AC3.
- [x] Khả năng tương thích ngược API: `GET /api/v1/public/tables/{tableCode}/session-state` giữ tham số `sig` là tùy chọn (`required = false`); khi không truyền `sig` trên client cũ có `qrValid=false`? Lưu ý: Backend vẫn giữ `isSignatureValid(tableCode, signature)` trả `false` nếu thiếu/sai chữ ký khi có `TableQrSecurityService`, còn `Frontend` luôn truyền `sig` từ URL/sessionStorage vào query `session-state`.
- [x] Toàn bộ thông báo và UI mới hỗ trợ đủ `VI`/`EN` qua `@shared/lib/i18n` và tuân thủ ranh giới FSD (`frontend/eslint.config.js`).
