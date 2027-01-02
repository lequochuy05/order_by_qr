---
name: sdd-coding-sync
description: >-
  Spec-Driven Development (SDD, inspired by GitHub Spec Kit) forward workflow for QROS
  implementation (`Gate 1 -> Gate 6`). Activate ONLY when the user explicitly asks to:
  (1) specify, plan, break into tasks, or implement a feature against docs/knowledge/, or
  (2) run a Fast Track task with DoD for a small non-sensitive bugfix/refactor. Do NOT
  activate for general Q&A, pure code reading, or standalone documentation edits.
---

# SDD Coding Skill (`05-specs` — Forward Pipeline)

## Vai trò
Áp dụng **phương pháp Spec-Driven Development (SDD), lấy cảm hứng từ GitHub Spec Kit** làm cầu nối thực thi **thuần chiều thuận** từ Knowledge (`01-po` → `02-design` → `03-ba` → `04-tech`) → Spec/Plan/Tasks (`05-specs`) → **Sinh ra Code** (`backend/`, `frontend/`) → QA (`06-qa`). Không dựng ngược tài liệu từ mã nguồn trong luồng `Gate 1 → Gate 6`.

---

## Bước 0 — Khai báo Nhánh & Kiểm tra Input Gate (BẮT BUỘC ngay đầu phiên)

Ngay đầu mỗi phiên làm việc, agent **PHẢI khai báo rõ đang chọn nhánh nào** (Nhánh A / B) và lý do, để người dùng có thể xác nhận hoặc đổi nhánh trước khi đi tiếp.

| Nhánh | Điều kiện áp dụng | Cổng đầu vào (Mandatory Input Gate) |
|---|---|---|
| **Nhánh A — Tính năng mới (Full SDD)** | Đụng bất kỳ yếu tố nào sau đây: **API, DB migration, Business Rule (`BR-*`), Màn hình (`SCR-*`)**, HOẶC đụng vùng nhạy cảm (**auth, thanh toán/webhook, phân quyền RBAC, kho/locking, idempotency**). *Khi phân vân → mặc định chọn Nhánh A.* | Đọc `KNOWLEDGE_HUB.md`, `05-specs/CONSTITUTION.md`, và xác minh đã có `US-xxx`/`BR-xx` tối thiểu ở `03-ba/` (và `SCR-xx` ở `02-design/` nếu có UI). **Thiếu → DỪNG**, yêu cầu chạy `ba-prd` / `ba-user-story` / `design-system-prototype` trước. |
| **Nhánh B — Đường nhẹ (Fast Track)** | Bugfix nhỏ, chỉnh style, refactor nội bộ **KHÔNG đổi** API, DB, `BR-*`, `SCR-*` và **KHÔNG đụng** auth, thanh toán, phân quyền, kho hay idempotency. | Đọc `05-specs/CONSTITUTION.md`. Bỏ `specify` & `plan`, chỉ tạo checklist `tasks` ngắn + chạy DoD. **Chỉ lập Change Proposal nếu phát sinh ID bị ảnh hưởng.** |

---

## Quy trình 5 Pha (Nhánh A) & Vòng đời `05-specs/`

Mọi thư mục `docs/knowledge/05-specs/<NNN-feature>/` chỉ là **lịch sử thực thi theo tính năng**, KHÔNG phải bản sao thứ hai của `03-ba/` hay `04-tech/`.

- **Vòng đời bắt buộc:** `Draft` → `In Progress` → `Implemented (Pending Review)` → `Archived` *(chỉ chuyển `Archived` sau khi người dùng duyệt thay đổi tài liệu liên quan nếu có, đã ghi changelog, và với Nhánh A đã hoàn tất bàn giao QA `qa-test-design` Pha 5–6 qua Gate 4)*.
- **Header bắt buộc trong `spec.md`:** `Type`, `Status`, `Source of Truth` (trỏ link tới `03-ba/` & `04-tech/`).

### Pha 1 — `specify` (dùng [spec.template.md](./templates/spec.template.md))
- Tạo `docs/knowledge/05-specs/<NNN-feature>/spec.md`.
- Chỉ **tham chiếu ID** (`F*.*`, `SCR-*`, `BR-*`, `US-*`) từ `docs/knowledge/`, không sao chép lại toàn văn PRD/User Story.
- Liệt kê câu hỏi mở cần chốt (`Clarifications`) trước khi sang `plan`.

### Pha 2 — `plan` (dùng [plan.template.md](./templates/plan.template.md))
- Tạo `plan.md`: liệt kê chính xác file thêm/sửa ở `backend/` và `frontend/`, hợp đồng REST/WS, migration Flyway (kiểm tra số phiên bản mới nhất trong `backend/src/main/resources/db/migration/` rồi tạo tiếp `V1.xx__*.sql`), và bảng rà soát nhanh với `05-specs/CONSTITUTION.md`.

### Pha 3 — `tasks` (dùng [tasks.template.md](./templates/tasks.template.md))
- Tạo `tasks.md` chia theo lớp, **test bắt buộc đi kèm ngay trong từng nhóm** (không dồn test về cuối):
  1. **Nhóm 1 — Database & Migration** (+ test verify schema/migration).
  2. **Nhóm 2 — Backend** (với bugfix/bảo mật: tách bước TDD 2 pha — thêm seam hỗ trợ test như `Clock` không đổi hành vi, xác nhận test hồi quy **FAIL ở assertion** rồi mới implement; + Unit / Integration / Security test ngay trong nhóm + `mvn verify`).
  3. **Nhóm 3 — Frontend** (+ Unit test `node:test`, `lint`, `build` ngay trong nhóm).
  4. **Nhóm 4 — Verification, QA Handoff & Knowledge Alignment** (tái chạy **toàn bộ các gói QA bị ảnh hưởng**, không chỉ gói phát hiện bug).

### Pha 4 — `implement`
- Đổi `Status` sang `In Progress`.
- **Kỷ luật Git trước & sau khi code:** Chạy `git branch --show-current` và `git status` trước khi sửa file đầu tiên (tuân thủ [git-branching-rules.md](../../rules/git-branching-rules.md) — không tự ý tạo nhánh mới hay commit/push thẳng lên `master`/`main`); chỉ `git add <paths>` đúng file trong phạm vi spec (tuyệt đối không `git add -A`).
- **Quy chuẩn bắt buộc theo tầng code:**
  - *Backend:* tuân thủ [backend-core-patterns.md](../../rules/backend-core-patterns.md) — gắn `@PreAuthorize(...)` trên mọi endpoint ghi không công khai (`WriteEndpointMethodSecurityGuardTest`), dùng cập nhật nguyên tử cho security counter (`users.token_version`), và giữ đúng thứ tự khóa tránh deadlock.
  - *Frontend:* tuân thủ [frontend-fsd.md](../../rules/frontend-fsd.md) — khi thêm file test mới trong `frontend/tests/unit/*.test.js` bắt buộc đăng ký `import` vào `frontend/tests/run-tests.js`; khi xóa/đổi tên hàm trong `*Service.js` hoặc export dùng chung phải quét đệ quy bằng regex đa dòng (`\s*\.\s*`) trên toàn bộ `frontend/src/**/*.{js,jsx}`.
- Code tuần tự theo từng nhóm task, chạy kiểm thử ngay sau mỗi nhóm và tick `[x]` chỉ khi lệnh verify thực sự pass.
- **TDD 2 bước cho bugfix/bảo mật:** Thêm hỗ trợ test (VD `Clock` injection) trước mà không đổi hành vi → xác nhận test hồi quy biên dịch sạch (`0` compile error) và **FAIL ở assertion** → triển khai bản vá → xác nhận chuyển **PASS**.
- Chạy trọn bộ DoD khớp CI trong `05-specs/CONSTITUTION.md` (`mvn -f backend/pom.xml --batch-mode verify` và `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`).
- **Bàn giao QA (`qa-test-design` Pha 5–6):** Sau khi DoD CI pass, bàn giao build cho QA Agent chạy các test case đã ở trạng thái `Approved` trong `docs/knowledge/06-qa/<NNN-feature>/test-cases.md` và xuất báo cáo `docs/knowledge/06-qa/<NNN-feature>/test-report.md` (chờ người dùng duyệt **Gate 4**). Nếu phát sinh `BUG-xxx`, quay lại sửa code và chạy lại kiểm thử trước khi đóng spec.
- **Điểm dừng cho chủ dự án tự kiểm thử (bắt buộc với thay đổi có UI, Auth/2FA, Session, Thanh toán hoặc API người dùng chạm tới):** Sau khi CI local pass và stage đúng phạm vi spec, mặc định **dừng trước khi commit/push/merge** (chỉ push trước nếu chủ dự án yêu cầu rõ). Trước khi ghi checklist test tay, **bắt buộc đối chiếu route thật trong `frontend/src/app/router.jsx` và xác nhận nút/thao tác đã tồn tại trong component UI** (không suy đoán route Frontend từ REST prefix Backend, VD `/api/v1/users` vs `/admin/staffs`). Trình bày ngắn gọn: (1) trạng thái dịch vụ local (`5173`/`8080`, migration mới nếu có), (2) đường dẫn UI/tab và endpoint cụ thể, (3) kịch bản thao tác & kết quả mong đợi, (4) biến môi trường/mã OTP cần chuẩn bị — rồi **chờ chủ dự án xác nhận đã test ổn**.

### Pha 5 — `review & align` (Human-in-the-Loop — CẤM tự ghi đè)
- Đổi `Status` sang `Implemented (Pending Review)`.
- **TUYỆT ĐỐI KHÔNG tự ý sửa** `01-po/`, `02-design/`, `03-ba/`, `04-tech/` hay `KNOWLEDGE_HUB.md`.
- Nếu phát sinh thay đổi ID/hợp đồng trong khi thực thi, xuất **Change Proposal** gồm:
  1. Bảng các ID bị ảnh hưởng (`ID | File nguồn chân lý | Nội dung thay đổi | Diff đề xuất`).
  2. Chờ người dùng duyệt từng mục (chấp nhận / chỉnh sửa / bỏ qua).
- **Chỉ sau khi người dùng duyệt** (và với Nhánh A đã có `docs/knowledge/06-qa/<NNN-feature>/test-report.md` qua Gate 4): áp dụng các diff đã duyệt vào tài liệu gốc, thêm **1 dòng vào bảng `Sync Changelog`** cuối `docs/knowledge/KNOWLEDGE_HUB.md`, và chuyển `Status` của spec sang `Archived`.
