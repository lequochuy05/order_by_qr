# Spec `009`: PayOS Webhook Verification Hardening & Production Pro Pricing

- **Type:** `Security & Revenue Hardening`
- **Branch / Track:** `Nhánh A (Full SDD)` *(Đụng trực tiếp cổng thanh toán PayOS, webhook đối soát & cấu hình giá gói thương mại Pro)*
- **Status:** `Implemented (Pending Sync-Back Review)` *(Draft → In Progress → Implemented (Pending Sync-Back Review) → Archived)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F3.2`, `F6.8`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-05`, `SCR-11`, `SCR-13`, `SCR-28`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-05`, `STG-06`, `BR-18`, `BR-38`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-018`, `US-035`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)
- **Mục tiêu ngắn gọn:** Siết chặt xác thực PayOS webhook (`verify()` chữ ký trước tiên + bắt buộc `success == true` và `code == "00"` ở cả root lẫn `data` + bỏ fallback tra cứu nhầm theo PK `payment_transactions.id`) và chặn triệt để nguy cơ deploy Production bán gói Pro với giá test `2.000đ`/`5.000đ` (áp giá thật `49.000đ/tháng`, `599.000đ/năm`, ngưỡng tối thiểu prod `10.000đ`).
- **IDs liên quan:** `F3.2`, `F6.8` · `STG-05`, `STG-06` · `SCR-05`, `SCR-11`, `SCR-13`, `SCR-28` · `BR-18`, `BR-38` · `US-018`, `US-035`
- **Ngoài phạm vi (Out of Scope):** Không tạo Flyway migration; không thay đổi race condition `CREATING` hoặc lock ordering thanh toán (thuộc Đợt 2).

## 2. Làm rõ yêu cầu (Clarifications)
- [x] Webhook PayOS hợp lệ chữ ký nhưng không thành công (`success != true` hoặc `code != "00"`) hoặc ping kiểm tra URL (`orderCode <= 0` hoặc test ping `orderCode == 123` với metadata thử nghiệm của PayOS): trả `200 OK` + ghi log, **không** gạch nợ đơn/gói Pro.
- [x] Giá Pro Production: `49.000 VNĐ/tháng`, `599.000 VNĐ/năm`; ngưỡng tối thiểu khởi động ngoài `dev`/`test` là `10.000 VNĐ` (thiếu biến env ở `prod` hoặc giá `< 10.000đ` sẽ từ chối khởi động).

## 3. Ràng buộc bổ sung (đưa vào Sync-Back Proposal)
- `BR-18` & `BR-38`: Bổ sung quy định xác thực 2 lớp cho webhook PayOS (chữ ký HMAC hợp lệ **và** trạng thái thành công `success=true`, `code="00"`, `data.code="00"`) và đối soát duy nhất qua `gateway_order_code` (không fallback theo khóa chính giao dịch).
- `SYSTEM_DESIGN.md`: Bổ sung bảng biến môi trường `SUBSCRIPTION_*`, tách cấu hình giá test sang `application-dev.yml` và validator giá tối thiểu `>= 10.000 VNĐ` ngoài profile `dev`/`test`.
