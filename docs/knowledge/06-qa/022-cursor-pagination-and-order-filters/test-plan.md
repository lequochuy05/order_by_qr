# Test Plan — `022-cursor-pagination-and-order-filters`

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 1)
> **Kế thừa từ:** [personas.md](../../01-po/personas.md) · [journey-features.md](../../01-po/journey-features.md) · [DESIGN_SYSTEM.md](../../02-design/DESIGN_SYSTEM.md) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) · [USER_STORIES.md](../../03-ba/USER_STORIES.md) · [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md) · [spec.md](../../05-specs/022-cursor-pagination-and-order-filters/spec.md)
> **Đi kèm:** [qa-tasks.md](./qa-tasks.md) · [test-data.md](./test-data.md) · [test-cases.md](./test-cases.md)
> **Trạng thái cổng:** ✅ **GATE 1 — ĐÃ DUYỆT** bởi **Lê Quốc Huy** (`2027-01-02`).

---

## 1. Phạm vi kiểm thử

| Hạng mục | Nội dung |
|---|---|
| **Trong phạm vi (`022`)** | `US-012` (AC #3), `US-019` (AC #3, AC #4), `US-023` (AC #3), `US-024` (AC #4) · `BR-04`, `BR-19`, `BR-22`, `BR-23`, `BR-24`, `BR-39` · `SCR-14`, `SCR-18`, `SCR-22`, `SCR-26` · `F3.5`, `F5.4`, `F6.3`, `F6.4` · `PER-01..06`. |
| **Trong phạm vi đợt mở rộng đi kèm (`017`/`018`)** | `TC-017-007..010` (`US-002` AC #2, `US-003` AC #4/#5, `BR-02`, `BR-03`) và `TC-018-005..008` (`US-002` AC #6/#7, `US-021` AC #3, `US-024` AC #2, `BR-03`, `BR-04`, `BR-22`) — chạy chung đợt Pha 5–6 sau khi anh duyệt Gate 3. |
| **Ngoài phạm vi** | Benchmark tải hàng triệu bản ghi trên Production, pentest bên ngoài, dịch vụ bên thứ ba thật (PayOS, Gemini, Brevo). |

## 2. Chiến lược & mức kiểm thử

| Mức | Công cụ | Vì sao chọn |
|---|---|---|
| **Unit** | JUnit 5; Node test | Xác minh chuẩn hóa tìm kiếm có dấu/không dấu, escape ký tự đặc biệt, chống tràn số, định dạng/gom nhóm ngày, hợp đồng giao diện thanh *Tải thêm*. |
| **Integration / DB** | PostgreSQL 16 + Redis 7 cô lập | Chứng minh tính đúng đắn khi có bản ghi mới xen giữa lượt tải, trùng sát thời điểm (microsecond), đơn xóa mềm, đối chiếu danh sách ↔ thống kê và kế hoạch truy vấn. |
| **API / RBAC** | Kiểm thử HTTP theo 6 vai trò | Bảo đảm phân quyền chặt phía máy chủ (chặn truy cập ngoài vai trò trên `SCR-14`, `SCR-18`, `SCR-22`, `SCR-26`, TOTP và thu hồi phiên). |
| **E2E UI** | Playwright (Desktop + Mobile) | Kiểm chứng trải nghiệm người dùng thật trên `SCR-14`, `SCR-18`, `SCR-22`, `SCR-26`: bấm *Tải thêm*, gom nhóm ngày, chip trạng thái không về `0`, lọc lịch sử kho vượt `100` dòng. |
| **5 trạng thái UI, i18n & Theme** | Playwright (`VI`/`EN`, Light/Dark) | Đáp ứng `BR-24` (`Default`, `Loading`, `Empty`, `Error`, exhausted *"Đã hiển thị toàn bộ"* / *"All items loaded"*). |

## 3. Phân tích rủi ro ưu tiên

1. **Rủi ro cao (`P0`):** Lặp hoặc bỏ sót đơn khi có đơn mới phát sinh giữa các lượt *Tải thêm*; sai lệch số liệu giữa danh sách và thẻ thống kê (`SCR-14`); lọt quyền xem Nhật ký bảo mật (`SCR-26`) hoặc Lịch sử đơn (`SCR-14`); lỗi xác thực TOTP/mã khôi phục/khóa `(email + IP)` (`017`) và thu hồi phiên (`018`).
2. **Rủi ro trung bình (`P1`):** Tìm tên bàn có dấu sai; ký tự đặc biệt `%`/`_`/`\` khớp sai toàn bộ dữ liệu; chuỗi số quá dài gây lỗi hệ thống; lịch sử kho bị cắt cứng ở `100` dòng; giao diện bị vỡ trên Mobile hoặc thiếu bản dịch `VI`/`EN`.

## 4. Môi trường, Công cụ, Entry / Exit Criteria

- **Môi trường:** Local cô lập hoàn toàn (PostgreSQL 16 tạm thời, Redis 7 DB riêng, mock SMTP cục bộ, Backend & Frontend local — không chạm Production hay DB dev).
- **Lệnh nền:** kiểm thử Backend (unit + integration), kiểm thử Frontend (unit + lint + build), Playwright E2E cục bộ.

| Cổng | Tiêu chí |
|---|---|
| **Entry (Pha 5)** | Gate 1–3 đã duyệt (`test-plan.md`, `test-data.md`, toàn bộ TC chuyển `Approved`); build & kiểm thử tự động hiện tại xanh. |
| **Exit (Gate 4)** | 100% TC `P0` chạy & `PASS` kèm bằng chứng; ≥ 90% TC `P1` chạy & `PASS`; `0` lỗi Critical/Major mở; mọi `FAIL` có `BUG-xxx`; bằng chứng đã kiểm tra không có liên kết gãy. |

## 5. Phân vai Người – Agent

| Vai trò | Trách nhiệm |
|---|---|
| **Lê Quốc Huy** | Duyệt Gate 1–3 (kế hoạch, dữ liệu, từng TC), xác nhận kết luận Gate 4 và quyết định Change Proposal nếu có lệch mới. |
| **QA Agent** | Soạn tài liệu Pha 1–4, thực thi các TC đã `Approved` ở Pha 5, lập báo cáo có bằng chứng ở Pha 6; không tự đánh `Approved`, không tự ghi `PASS` khi chưa chạy, không sửa code sản phẩm trong lúc chạy QA. |

## 6. Open Questions

- **Không còn câu hỏi mở chưa nguồn:** Toàn bộ `OQ-017-01..04`, `OQ-018-01..05`, `OQ-019-01..02` và nghiệp vụ `Spec 022` đã được **Lê Quốc Huy** duyệt đồng bộ vào `02-design/` và `03-ba/` (`BR-02`, `BR-03`, `BR-04`, `BR-22`, `BR-39` và `US-002/003/012/019/021/023/024`) ngày `2027-01-02`.
