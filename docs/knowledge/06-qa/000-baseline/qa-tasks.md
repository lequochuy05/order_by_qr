# QA Tasks — `000-baseline`

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 2) · Artifact: có **người làm, ngày bắt đầu – dự kiến xong, tiêu chí hoàn thành (DoD)**.
> *Đã gán người thực hiện và lịch bởi **Lê Quốc Huy** (`2026-12-06`).*

| ID | Việc cần làm | US/BR | Người thực hiện | Bắt đầu | Dự kiến xong | DoD | Trạng thái |
|---|---|---|---|---|---|---|---|
| QT-01 | Duyệt `test-plan.md` và quyết định các `OQ-01..17` (A/B/C) | `US-001..036` | Lê Quốc Huy | 2026-12-06 | 2026-12-06 | Gate 1 ghi trong mục 9 của plan; mọi `OQ` có quyết định | Done |
| QT-02 | Điền ngưỡng thật vào `test-data.md` (kho thấp, khóa tài khoản…), nạp dữ liệu, xác nhận 6 vai trò đăng nhập được | `US-002`, `US-011` | Lê Quốc Huy | 2026-12-06 | 2026-12-07 | Gate 2 được duyệt; ảnh/log xác nhận đăng nhập 6 vai trò *(Gate 2 đã duyệt; log đăng nhập 6 vai trò lấy ở bước chạy test)* | In Progress |
| QT-03 | Review `test-cases.md` stage `STG-01` (`US-001`–`US-004`) | `BR-01..04` | Lê Quốc Huy | 2026-12-06 | 2026-12-06 | Mỗi TC chuyển `Approved`/`Rejected` kèm người, ngày *(`US-001..003` đã Approved; `US-004` P1 giữ Draft đợt 2)* | In Progress |
| QT-04 | Review `STG-02` (`US-005`–`US-008`, `US-025`, `US-028`) | `BR-05..10`, `BR-24..26`, `BR-29..30` | Lê Quốc Huy | 2026-12-06 | 2026-12-06 | như QT-03 *(`US-005`, `US-007` đã Approved; còn lại giữ Draft đợt 2)* | In Progress |
| QT-05 | Review `STG-03`–`STG-06` (còn lại, ưu tiên `P0`: tiền, phân quyền, kho) | `BR-11..23`, `BR-27..38` | Lê Quốc Huy | 2026-12-06 | 2026-12-06 | Gate 3 được duyệt *(`US-011`, `US-016..018`, `US-032`, `US-036` đã Approved — đạt Gate 3 đợt 1; còn lại giữ Draft đợt 2)* | In Progress |
| QT-06 | Ánh xạ TC `P0` nhóm tiền & phân quyền sang test tự động (viết thêm nếu thiếu) | `US-002`, `US-016..018`, `US-036` | QA Agent + Lê Quốc Huy | 2026-12-06 | 2026-12-06 | Script chạy lặp lại được; ghi vào Automation Mapping *(Đã ánh xạ 37 TC Đợt 1 vào `test-cases.md`)* | Done |
| QT-07 | Chạy các TC `Approved` sau khi bên coding báo xong; lỗi → `BUG-xxx` | tất cả | QA Agent + Lê Quốc Huy + Đào Duy Nhật | 2026-12-06 | 2026-12-12 | Mỗi TC có `PASS/FAIL/BLOCKED` kèm bằng chứng *(Run #4 Đợt 1 `37/37` TC `Approved` `PASS`; đã verify đóng `BUG-001..003`, Playwright `TC-000-059` PASS)* | Done |
| QT-08 | Viết `test-report.md`, đối chiếu Exit Criteria, đề xuất Change Proposal | tất cả | QA Agent + Lê Quốc Huy + Đào Duy Nhật | 2026-12-06 | 2026-12-12 | Gate 4 được xác nhận *(Gate 4 Run #4 đã xác nhận ngày `2026-12-12`; `71` TC Đợt 2 `Draft` chuyển backlog)* | Done |
