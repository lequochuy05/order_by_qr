# Spec `010`: Plan Feature Enforcement & Free Quota Hardening

- **Type:** `Security & Entitlement Hardening`
- **Branch / Track:** `Nhánh A (Full SDD)` *(Đụng phân quyền tính năng gói Pro `@RequiresPlanFeature`, kiểm soát hạn mức bàn/nhân sự và khóa chống race condition)*
- **Status:** `Implemented (Pending Sync-Back Review)` *(Draft → In Progress → Implemented (Pending Sync-Back Review) → Archived)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F6.1`, `F6.4`, `F6.8`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-15`, `SCR-17`, `SCR-21`, `SCR-28`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-06`, `BR-37`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-020`, `US-021`, `US-036`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)
- **Mục tiêu ngắn gọn:** Khóa server-side bằng `@RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)` cho 2 endpoint AI bị sót (`AiMenuDescriptionController`, `AiStaffController#query`) và đóng lỗ hổng lách hạn mức gói `FREE` (5 tài khoản `ACTIVE`, 10 bàn hoạt động) qua luồng tạo `INACTIVE` rồi kích hoạt lại, kèm khóa bi quan dòng singleton `restaurant_subscriptions` chống tạo/kích hoạt vượt hạn mức khi gửi song song.
- **IDs liên quan:** `F6.1`, `F6.4`, `F6.8` · `STG-06` · `SCR-15`, `SCR-17`, `SCR-21`, `SCR-28` · `BR-37` · `US-020`, `US-021`, `US-036`
- **Ngoài phạm vi (Out of Scope):** Không tạo Flyway migration; không thay đổi UI Soft Paywall (đã bám mã `402 PRO_PLAN_REQUIRED` / `402 PLAN_LIMIT_EXCEEDED`).

## 2. Làm rõ yêu cầu (Clarifications)
- [x] `AiStaffController` gắn `@RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)` ở cấp class (khóa cả `/query` và `/analyze-notes` trên gói `FREE` theo `BR-37.3`).
- [x] Kích hoạt lại user/bàn từ `INACTIVE`/`LOCKED` sang hoạt động khi đã chạm ngưỡng gói `FREE` phải trả `402 PLAN_LIMIT_EXCEEDED` và tuần tự hóa bằng khóa `PESSIMISTIC_WRITE` trên `restaurant_subscriptions`.

## 3. Ràng buộc bổ sung (đưa vào Sync-Back Proposal)
- `BR-37`: Làm rõ kiểm soát hạn mức gói `FREE` áp dụng cho cả thao tác **tạo mới** lẫn **kích hoạt lại** từ trạng thái `INACTIVE`/`LOCKED`, và toàn bộ endpoint AI vận hành (gồm sinh mô tả món và trợ lý nhân sự) đều bị chặn ở tầng máy chủ.
- `SYSTEM_DESIGN.md`: Ghi nhận mẫu khóa `FOR UPDATE` trên dòng singleton `restaurant_subscriptions` trước khi đếm số bàn/nhân sự hoạt động.
