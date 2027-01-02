# QA Tasks — `022-cursor-pagination-and-order-filters` *(kèm đợt mở rộng `017`/`018`)*

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 2) · Artifact phân công có người làm, lịch trình và DoD.

| ID | Việc cần làm | US/BR | Người thực hiện | Bắt đầu | Dự kiến xong | DoD | Trạng thái |
|---|---|---|---|---|---|---|---|
| `QT-22-01` | Soạn `test-plan.md`, `qa-tasks.md`, `test-data.md`, `test-cases.md` (và đợt mở rộng `TC-017-007..010`, `TC-018-005..008`) | `US-002/003/012/019/021/023/024`, `BR-02/03/04/22/39` | QA Agent | 2027-01-02 | 2027-01-02 | Đủ 4 tài liệu Pha 1–4, 0 link gãy, mọi TC ở trạng thái `Draft` / `NOT RUN` | Done |
| `QT-22-02` | Review & duyệt **Gate 1 (`test-plan.md`)**, **Gate 2 (`test-data.md`)** và **Gate 3 (`16` TC `Approved`: `8` ở `022`, `4` ở `017`, `4` ở `018`)** | như trên | Lê Quốc Huy | 2027-01-02 | 2027-01-02 | Ghi nhận trạng thái `Approved` kèm người duyệt & ngày | Done |
| `QT-22-03` | Nạp bộ dữ liệu cô lập theo `test-data.md` (PostgreSQL 16 tạm + Redis 7 DB riêng + mock SMTP) | `TD-22-*`, `TD-17-TOTP-01`, `TD-18-SESS-01` | QA Agent | 2027-01-02 | 2027-01-02 | Dữ liệu đủ điều kiện biên, 0 mật khẩu/secret thật, sẵn sàng dọn sạch sau khi chạy | Done |
| `QT-22-04` | Chạy Pha 5 cho `TC-022-001..008` (CI + API RBAC + Playwright E2E Desktop/Mobile, `VI`/`EN`, Light/Dark) | `US-012/019/023/024`, `BR-39` | QA Agent | 2027-01-02 | 2027-01-02 | Mỗi TC có `PASS/FAIL/BLOCKED` kèm log/JSON/ảnh tiêu biểu; lỗi → `BUG-xxx` | Done |
| `QT-22-05` | Chạy Pha 5 cho đợt mở rộng `TC-017-007..010` và `TC-018-005..008` | `US-002/003/021/024`, `BR-02/03/04/22` | QA Agent | 2027-01-02 | 2027-01-02 | Mỗi TC có bằng chứng đầy đủ; cập nhật kết quả vào `017`/`018` | Done |
| `QT-22-06` | Viết `test-report.md`, dọn sạch môi trường tạm, kiểm tra Exit Criteria & trình **Gate 4**; sau khi duyệt cập nhật `KNOWLEDGE_HUB.md` và đóng `05-specs/022` sang `Archived` | tất cả | QA Agent + Lê Quốc Huy | 2027-01-02 | 2027-01-02 | Gate 4 xác nhận `Đạt`, `0` lỗi mở, `0` link gãy | Done |
