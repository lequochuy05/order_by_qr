# Spec `016`: Quyền xem chi tiết đơn Mang về đang hoạt động cho `STAFF` (`BD-01` / `BUG-FE-026`)

- **Type:** `Bugfix / RBAC Scoped Endpoint`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Archived` *(Draft → In Progress → Implemented (Pending Review) → Archived)*
- **Date:** `2026-12-26`
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F4.4`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-13`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-04`, `BR-15`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-015`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md) (§6, §7)
  - Decision Record: [01_GROUP_B_DECISION_RECORD.md](../../../../reports/group-b-planning/01_GROUP_B_DECISION_RECORD.md) (`BD-01` — Option A)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)
- **Mục tiêu ngắn gọn:** Cho phép `STAFF` (`PER-02`) xem chi tiết các đơn **Takeaway đang hoạt động** trên `SCR-13` (`/admin/takeaway`) thông qua endpoint chuyên biệt `GET /api/v1/orders/active-takeaway/{id}` (gồm cả luồng mở modal *"Chi tiết"* và luồng tải lại đơn trong `OrderDetailModal.onOrderUpdate`), mà không mở quyền `GET /api/v1/orders/{id}` hay lịch sử đơn đã đóng / đơn tại chỗ (`DINE_IN`).
- **IDs liên quan:** `F4.4` · `STG-04` · `PER-02` · `SCR-13` · `BR-15` · `US-015` · `BD-01` · `BUG-FE-026` · `REM-005`
- **Ngoài phạm vi (Out of Scope):**
  - Không thay đổi quyền truy cập `GET /api/v1/orders` và `GET /api/v1/orders/{id}` (giữ nguyên `CASHIER`/`MANAGER`/`ADMIN`).
  - Không mở quyền chốt thanh toán cho `STAFF` (`BR-15`).
  - Không thay đổi schema DB hoặc thêm Flyway migration.
  - Không gộp Batches `B2`–`B5` vào spec này.

## 2. Làm rõ yêu cầu (Clarifications)
- [x] Không có câu hỏi mở — `BD-01` Option A đã được người dùng phê duyệt tại [01_GROUP_B_DECISION_RECORD.md](../../../../reports/group-b-planning/01_GROUP_B_DECISION_RECORD.md).

## 3. Ràng buộc bổ sung (ngoài `03-ba/`)
- Endpoint mới **không dùng `@Cacheable(ORDER_ID_CACHE)`** để tránh rủi ro cache cũ vượt kiểm tra RBAC/trạng thái sau khi đơn đóng (`COMPLETED`/`CANCELLED`).
- Sau khi triển khai cần lập Change Proposal (`SB-016-01`, `SB-016-02`) cho `docs/knowledge/04-tech/SYSTEM_DESIGN.md` và `docs/knowledge/KNOWLEDGE_HUB.md`.
