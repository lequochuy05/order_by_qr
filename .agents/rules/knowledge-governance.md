---
trigger: always_on
---

# QROS Knowledge Governance & Cross-Role Linkage Rules

Toàn bộ tri thức sản phẩm và kỹ thuật của dự án **QROS** được quản lý tập trung tại một nguồn chân lý duy nhất (**Single Source of Truth**): `docs/knowledge/`.

## 1. Quy tắc tập trung Knowledge & Phân tách ngôn ngữ từng vai trò
- **Quy luật chiều thuận là đường chính:** Mọi tính năng mới đi từ **PO (`01-po`) → Design (`02-design`) → BA (`03-ba`) → Tech/SE (`04-tech`) → SDD Execution (`05-specs`) → Sinh Code**.
- Mọi vai trò bắt buộc đọc, ghi vào đúng tầng trong `docs/knowledge/` và **giữ sạch ranh giới ngôn ngữ của vai trò đó**:
  - `docs/knowledge/KNOWLEDGE_HUB.md` — Chỉ mục trung tâm, ma trận truy vết và cổng bàn giao (Handoff Gates).
  - `docs/knowledge/01-po/` — Thuần **ngôn ngữ sản phẩm & kinh doanh** (Intake, Field Research, Problem, Personas, Vision, Market, Business/Service Blueprint, Roadmap, Journey-Features). **Cấm** đưa tên framework, thư viện, API endpoint, tên bảng SQL hay số migration vào tầng PO.
  - `docs/knowledge/02-design/` — Thuần **ngôn ngữ UI/UX & Design Tokens** (`DESIGN_SYSTEM.md`, `figma-tokens.json`, `PROTOTYPE_SCREEN_MAP.md`, tài nguyên Figma). Không lẫn tên file `.jsx`, bảng SQL hay chi tiết backend.
  - `docs/knowledge/03-ba/` — Thuần **ngôn ngữ nghiệp vụ, quy tắc & kiểm thử** (`PRD_BY_USER_STAGE.md`, `USER_STORIES.md`). Không quyết định kiến trúc, REST endpoint, tên bảng SQL hay tên component code (thuộc Tầng 4).
  - `docs/knowledge/04-tech/` — **Kiến trúc kỹ thuật** (`SYSTEM_DESIGN.md`), ánh xạ `US/BR/SCR` xuống Module, API, WebSocket, DB Schema và CI/CD.
  - `docs/knowledge/06-qa/<NNN-feature>/` — **Ngôn ngữ kiểm thử** (`test-plan.md`, `qa-tasks.md`, `test-data.md`, `test-cases.md`, `test-report.md`). Test case viết ở mức hành vi người dùng theo Given/When/Then của BA; chi tiết kỹ thuật chỉ nằm ở mục *Automation Mapping* cuối `test-cases.md`. Không chứa bí mật thật.
  - `docs/knowledge/05-specs/` — Hiến pháp kỹ thuật (`CONSTITUTION.md`) và lịch sử thực thi theo tính năng (áp dụng phương pháp Spec-Driven Development, lấy cảm hứng từ Spec Kit). Các file trong `05-specs/` chỉ là lịch sử thực thi (`Draft → In Progress → Implemented → Archived`), **không phải** bản sao thứ hai của `03-ba/` hay `04-tech/`.

## 2. Quy tắc liên kết bắt buộc giữa các khâu (Mandatory Input Gates)
Không vai trò nào được phép làm việc độc lập mà bỏ qua nguồn Knowledge của khâu trước:
1. **Design Skill** (`design-system-prototype`) **BẮT BUỘC** đọc `docs/knowledge/01-po/` trước khi thiết kế.
2. **BA PRD Skill** (`ba-prd`) **BẮT BUỘC** đọc cả `docs/knowledge/01-po/` **VÀ** `docs/knowledge/02-design/` (`DESIGN_SYSTEM.md` + `PROTOTYPE_SCREEN_MAP.md`) trước khi phân tích yêu cầu.
3. **BA User Story Skill** (`ba-user-story`) **BẮT BUỘC** đọc `01-po/` + `02-design/PROTOTYPE_SCREEN_MAP.md` + `03-ba/PRD_BY_USER_STAGE.md`.
4. **System Design / SE Skill** (`se-system-design`) **BẮT BUỘC** đọc `01-po/` + `02-design/` + `03-ba/` trước khi thiết kế kỹ thuật hoặc sinh code.
5. **QA Skill** (`qa-test-design`) **BẮT BUỘC** đọc `01-po/` + `02-design/PROTOTYPE_SCREEN_MAP.md` + `03-ba/` (`PRD_BY_USER_STAGE.md`, `USER_STORIES.md`) + `04-tech/SYSTEM_DESIGN.md` trước khi lập plan/viết test case; mọi test case truy vết về `US-*`/`BR-*`/`SCR-*` và phải qua **4 cổng người duyệt** trước khi chạy chính thức.
6. **SDD Coding Skill** (`sdd-coding-sync`) **BẮT BUỘC** khai báo rõ nhánh ngay đầu phiên (thuần chiều thuận `Gate 1 → Gate 6`):
   - **Nhánh A (Tính năng mới / đụng vùng nhạy cảm):** Bắt buộc có `US/BR` tối thiểu ở `03-ba/` (và `SCR` nếu có UI) trước khi vào `specify`. Thay đổi đụng **auth, thanh toán/webhook, phân quyền RBAC, kho/locking hoặc idempotency** không được đi đường nhẹ; khi phân vân mặc định chọn Nhánh A.
   - **Nhánh B (Fast Track):** Chỉ áp dụng cho bugfix nhỏ/style/refactor nội bộ không đổi API, DB, `BR-*`, `SCR-*` và không đụng vùng nhạy cảm.

> Nếu phát hiện thiếu tài liệu đầu vào của khâu trước, agent phải **DỪNG LẠI**, liệt kê file còn thiếu và yêu cầu bổ sung thay vì tự suy đoán.

## 3. Quy tắc Cập nhật Tài liệu Nguồn có kiểm duyệt (Human-in-the-Loop)
- Agent **TUYỆT ĐỐI KHÔNG tự ý ghi đè** `01-po/`, `02-design/`, `03-ba/`, `04-tech/` hay `KNOWLEDGE_HUB.md`.
- Nếu có thay đổi yêu cầu, thiết kế hoặc hợp đồng trong quá trình thực thi/kiểm thử, agent phải xuất **Change Proposal** liệt kê các ID bị ảnh hưởng và diff đề xuất; chỉ ghi sau khi người dùng duyệt, đồng thời bổ sung **1 dòng vào bảng `Sync Changelog`** trong `docs/knowledge/KNOWLEDGE_HUB.md`.
- **Quyền sở hữu hiện hành:** Dự án do một chủ sở hữu duy nhất quản lý và duyệt mọi cổng/Change Proposal là **Lê Quốc Huy** (không sử dụng lại cơ cấu nhóm môn học cũ trong tài liệu hoặc dòng `Sync Changelog` mới).
- **Toàn vẹn liên kết sau khi dọn dẹp:** Mỗi khi di chuyển tài liệu sang `_archive/`, xóa file lỗi thời hoặc tinh gọn ảnh bằng chứng, bắt buộc rà soát và cập nhật đường dẫn tương đối để đảm bảo **`0` broken local links** trên các file `.md` liên quan (loại trừ 3 file khuôn mẫu `.agents/skills/sdd-coding-sync/templates/*.template.md`).

## 4. Quy ước Mã Truy Vết (Traceability IDs)
Mọi tài liệu mới hoặc chỉnh sửa phải duy trì chuỗi truy vết xuyên suốt (tra chỉ mục hiện hành tại `docs/knowledge/KNOWLEDGE_HUB.md`):
- PO Feature: `F1.1` .. `F6.8` (6 Epics · 38 features trong `01-po/journey-features.md`, mở rộng tiếp `F*.*`)
- User Stage: `STG-01` .. `STG-06`
- Persona / Role: `PER-01` (Customer — public guest qua phiên QR/bàn), và 5 vai trò nội bộ (`UserRole`): `PER-02` (`STAFF`), `PER-03` (`CHEF`), `PER-04` (`CASHIER`), `PER-05` (`MANAGER`), `PER-06` (`ADMIN`)
- Design Screen: `SCR-01` .. `SCR-28` (mở rộng tiếp `SCR-xx` trong `02-design/PROTOTYPE_SCREEN_MAP.md`)
- Business Rule: `BR-01` .. `BR-38` (mở rộng tiếp `BR-xx`)
- User Story: `US-001` .. `US-036` (mở rộng tiếp `US-xxx`)
- Test Case: `TC-<NNN>-xxx` (`NNN` = mã thư mục `06-qa/<NNN-feature>/`, vd. `TC-000-001`) · Bug: `BUG-xxx` · QA Task: `QT-xx` · Open Question: `OQ-xx`
