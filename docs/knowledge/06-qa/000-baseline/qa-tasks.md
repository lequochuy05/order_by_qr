# QA Tasks — `000-baseline`

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 2) · Artifact: có **người làm, ngày bắt đầu – dự kiến xong, tiêu chí hoàn thành (DoD)**.
> *Đã gán người thực hiện và lịch bởi **Lê Quốc Huy** (`2026-12-06`).*

| ID | Việc cần làm | US/BR | Người thực hiện | Bắt đầu | Dự kiến xong | DoD | Trạng thái |
|---|---|---|---|---|---|---|---|
| QT-01 | Duyệt `test-plan.md` và quyết định các `OQ-01..17` (A/B/C) | `US-001..036` | Lê Quốc Huy | 2026-12-06 | 2026-12-06 | Gate 1 ghi trong mục 9 của plan; mọi `OQ` có quyết định | Done |
| QT-02 | Điền ngưỡng thật vào `test-data.md` (kho thấp, khóa tài khoản…), nạp dữ liệu, xác nhận 6 vai trò đăng nhập được | `US-002`, `US-011` | Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Gate 2 được duyệt; ảnh/log xác nhận đăng nhập 6 vai trò *(Hoàn tất Run #5 `2026-12-26`: cả 6 vai trò `CUSTOMER`, `STAFF`, `CHEF`, `CASHIER`, `MANAGER`, `ADMIN` (2FA) đăng nhập đúng trang đích trong `artifacts/qa-e2e/000-baseline/batch2-results.json`)* | Done |
| QT-03 | Review `test-cases.md` stage `STG-01` (`US-001`–`US-004`) | `BR-01..04` | Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Mỗi TC chuyển `Approved`/`Rejected` kèm người, ngày *(Gate 3 Đợt 2 Phương án A đã duyệt `2026-12-26`: `US-001..004` `Approved`)* | Done |
| QT-04 | Review `STG-02` (`US-005`–`US-008`, `US-025`, `US-028`) | `BR-05..10`, `BR-24..26`, `BR-29..30` | Lê Quốc Huy | 2026-12-06 | 2026-12-26 | như QT-03 *(Gate 3 Đợt 2 Phương án A đã duyệt `2026-12-26`: `US-005..008`, `US-025`, `US-028` `Approved`)* | Done |
| QT-05 | Review `STG-03`–`STG-06` (còn lại, ưu tiên `P0`: tiền, phân quyền, kho) | `BR-11..23`, `BR-27..38` | Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Gate 3 được duyệt *(Gate 3 Đợt 2 Phương án A đã duyệt `2026-12-26`: `108/108` TC `Approved`)* | Done |
| QT-06 | Ánh xạ TC `P0` nhóm tiền & phân quyền sang test tự động (viết thêm nếu thiếu) | `US-002`, `US-011`, `US-016..018`, `US-036` | QA Agent + Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Script chạy lặp lại được; ghi vào Automation Mapping *(Run #5: đã thêm `TC-000-106` vào `PostgresFlywayAndDomainIT.java` và ánh xạ đủ `108/108` TC vào `test-cases.md`)* | Done |
| QT-07 | Chạy các TC `Approved` sau khi bên coding báo xong; lỗi → `BUG-xxx` | tất cả | QA Agent + Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Mỗi TC có `PASS/FAIL/BLOCKED` kèm bằng chứng *(Run #5 `2026-12-26`: `108/108` TC `Approved` `PASS`; CI `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò; `0` bug mở)* | Done |
| QT-08 | Viết `test-report.md`, đối chiếu Exit Criteria, đề xuất Change Proposal | tất cả | QA Agent + Lê Quốc Huy | 2026-12-06 | 2026-12-26 | Gate 4 được xác nhận *(Gate 4 Run #5 & **Gate 6** đã xác nhận `Đạt toàn hệ thống` bởi **Lê Quốc Huy** ngày `2026-12-26`; đã đồng bộ `SB-QA-04` & `SB-OWN-01`)* | Done |
