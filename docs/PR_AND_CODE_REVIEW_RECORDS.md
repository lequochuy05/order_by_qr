# Pull Requests & Code Review Records (`Tuần 3 · Develop I`)

> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Repository:** `https://github.com/lequochuy05/order-by-qr`  
> **Nhánh triển khai chính:** `master` (đã hợp nhất `refactor/frontend` tại PR `#22` · tag `v1.2.0`)

---

## 1. Danh sách Pull Requests đã Merge (Lịch sử Git thực tế)

Tổng hợp các Pull Request đã kiểm tra và hợp nhất vào nhánh chính từ `git log --merges` *(ghi chú: lịch sử commit gốc của repository bắt đầu từ `576aafb` ngày `2025-07-21`, bảng dưới liệt kê các merge PR từ `2026-04-16` trở đi)*:

| PR # | Merge Commit | Ngày Merge | Nhánh nguồn | Phạm vi thay đổi chính | Trạng thái |
|---|---|---|---|---|---|
| `#2` | `f561715` | `2026-04-16` | `lequochuy05/AI` | Khởi tạo tích hợp module AI vào hệ thống | Merged |
| `#3` | `3a17383` | `2026-06-06` | `lequochuy05/refactor/directory-structure` | Tái cấu trúc thư mục dự án theo phân tầng | Merged |
| `#4` | `b710712` | `2026-06-07` | `lequochuy05/refactor/schema-product` | Chuẩn hóa schema cơ sở dữ liệu & mô hình sản phẩm | Merged |
| `#5` | `7bd951d` | `2026-06-18` | `lequochuy05/feature/cross-platform-app` | Hỗ trợ đóng gói ứng dụng đa nền tảng (PWA / Capacitor) | Merged |
| `#6` | `340ee82` | `2026-06-20` | `lequochuy05/feature/cross-platform-app` | Hoàn thiện cấu hình build đa nền tảng | Merged |
| `#7` | `b64314a` | `2026-06-22` | `lequochuy05/refactor/architecture-improvements` | Cải tiến kiến trúc & ranh giới module (đợt đầu) | Merged |
| `#8` | `8f0e3da` | `2026-11-14` | `lequochuy05/refactor/architecture-improvements` | Tối ưu kiến trúc backend & giao tiếp domain | Merged |
| `#9` | `92769e9` | `2026-11-14` | `lequochuy05/refactor/architecture-improvements` | Tách biệt lớp nghiệp vụ & chuẩn hóa DTO/Mapper | Merged |
| `#10` | `a0184ab` | `2026-11-15` | `lequochuy05/refactor/architecture-improvements` | Tiếp tục hoàn thiện ranh giới module & cổng giao tiếp `*Port` | Merged |
| `#11` | `e722b30` | `2026-11-15` | `lequochuy05/refactor/architecture-improvements` | Kiểm soát dependency cycle và domain events | Merged |
| `#12` | `2435e9f` | `2026-11-17` | `lequochuy05/refactor/architecture-improvements` | Củng cố luồng xử lý đơn hàng & đồng bộ bàn | Merged |
| `#13` | `236202b` | `2026-11-19` | `lequochuy05/update-java25` | Nâng cấp nền tảng Backend lên **Java 25 LTS** | Merged |
| `#14` | `598ac78` | `2026-11-23` | `lequochuy05/feat/integrate-ai` | Tích hợp bộ tính năng AI đa vai trò (Google Gemini) | Merged |
| `#15` | `1a0c659` | `2026-11-26` | `lequochuy05/refactor/architecture-improvements` | **Mốc tag `v1.0.0`** — hoàn thiện Modular Monolith + FSD & Audit Hardening | Merged |
| `#16` | `0077ccb` | `2026-11-27` | `lequochuy05/refactor/architecture-improvements` | Củng cố chất lượng kiểm thử & tài liệu sau `v1.0.0` | Merged |
| `#17` | `bcbcb87` | `2026-11-28` | `lequochuy05/upgrade-pro-package` | **Mốc tag `v1.1.0`** — Hệ thống gói dịch vụ Free/Pro & nâng cấp qua VietQR (`Spec 008`) | Merged |
| `#18` | `d8805d8` | `2026-11-29` | `lequochuy05/master` | Đồng bộ nhánh `master` với bản nâng cấp & sửa lỗi bảo mật | Merged |
| `#19` | `98a3529` | `2026-11-29` | `lequochuy05/refactor/architecture-improvements` | Đồng bộ các bản vá hardening & chuẩn hóa kiến trúc lên `master` | Merged |
| `#20` | `f3a1ca8` | `2026-12-07` | `lequochuy05/Suafrontend` | Hợp nhất giao diện Customer Menu & AI Assistant v2→v1, i18n, unit tests | Merged |
| `#22` | `7e42c16` | `2026-12-13` | `lequochuy05/refactor/frontend` | **Mốc tag `v1.2.0`** — Tổng hợp `Spec 013`–`015`, Design System v4.0, Sơ đồ bàn phân khu (`V1.29`), Sửa lỗi Batch `A1..A4` & `C1..C3`, đồng bộ QA Run #4 & tài liệu | Merged |
| *Post-`v1.2.0`* | *Working tree (`master`)* | `2026-12-13` | `master` | Design System Consolidation (`5.1–5.4`, Figma tokens/components, shared UI primitives, CSS tokens) & đồng bộ tài liệu báo cáo | Ready for commit |

### Thống kê đóng góp Git (`git shortlog -sn master` trong nhóm 10 thành viên)
- `lequochuy05` / `Lê Quốc Huy` / `LE QUOC HUY` (**Lê Quốc Huy**): **258** commits trên `master` tính tới `2026-12-19` (`219 + 29 + 10`; Backend architecture, Security, PayOS, SDD Specs, QA & Frontend integration)
- `BaoDoan205` (**Đoàn Nguyên Bảo**): **10** commits (Frontend & tích hợp tính năng)
- `Lưu Ly` (**Huỳnh Lưu Ly**): **1** commit trực tiếp + duyệt đồng bộ Design System v4.0 (`SCR-11`, `DESIGN_SYSTEM.md`, CSS modules & Frontend refactor clusters 1–5)
- Các thành viên khác trong nhóm (`Nguyễn Thị Thanh Thảo`, `Lê Thị Mỹ Duyên`, `Trần Thu Phương`, `Nguyễn Thị Linh Chi`, `Nguyễn Tấn Duy`, `Đào Duy Nhật`, `Phan Hữu Khôi Nguyên`): tham gia đóng góp ở các mảng tài liệu, phân tích nghiệp vụ, thiết kế, kiểm thử, nội dung thuyết trình và không phát sinh commit riêng trên lịch sử Git trực tiếp.

---

## 2. Quy chuẩn & Hàng rào Code Review bắt buộc

Mọi thay đổi trước khi hợp nhất phải đi qua **2 tầng rà soát**:

### 2.1 Cổng kiểm tra tự động (Automated CI Gates — `.github/workflows/ci.yml` & `scripts/run_checks.sh`)
1. **Backend (`mvn -f backend/pom.xml --batch-mode verify`):**
   - `spotless:check`: Bắt buộc format Java & `pom.xml` chuẩn (`spotless:apply`).
   - `BackendDependencyRulesTest` (ArchUnit — 11 rules): Cấm 16 modules import chéo `*Repository`, cấm dependency cycle & Spring constructor cycle, bắt buộc giao tiếp sync qua `*Port` và async qua `DomainEvents`.
   - `BackendMessageLanguageTest`: Bắt buộc toàn bộ exception/user-facing message ở Backend dùng tiếng Anh.
   - `HibernateEntityMetadataTest` & Testcontainers (`PostgresFlywayAndDomainIT`, `RedisAuthAndConcurrencyIT`): Kiểm chứng Flyway (`V1..V1.29`), schema validation, locking & Redis serialization.
2. **Frontend (`npm --prefix frontend run lint && test && build`):**
   - ESLint 9 với quy tắc **FSD strict** (import 1 chiều `app → pages → widgets → features → entities → shared`, cấm cross-slice, bắt buộc qua Public API `index.js`) và `react-hooks` compiler rules.
   - Toàn bộ unit test `node:test` và Vite production build + PWA precache.

### 2.2 Hồ sơ Code Review & Audit Độc lập (Peer & AI Review Logs)
Ngoài các lần review theo từng Spec SDD (`docs/knowledge/05-specs/004..015/`), nhóm duy trì chuỗi báo cáo review & xác minh chéo độc lập:

| Đợt Review / Verification | Tài liệu lưu trữ | Kết quả & Phát hiện trọng yếu |
|---|---|---|
| **Baseline Refactor Audit** | [reports/frontend-refactor-audit/](../reports/frontend-refactor-audit/01_EXECUTIVE_SUMMARY.md) | Rà soát 10 chiều về kiến trúc FSD, trạng thái API/WebSocket, responsive, và lập danh sách `BUG-FE-001..027`. |
| **Independent Verification & Remediation Plan** | `reports/antigravity-review/09_AUDIT_COMPLETION_REPORT.md` | Xác minh độc lập toàn bộ 31 Bug IDs (27 unique issues): xác nhận 13 issues thật (gồm `BUG-AG-001..004`), phân tách False Positive và ghi nhận `BD-01..05`. |
| **Implementation Batches `A1`–`A4`** | `reports/antigravity-implementation/BATCH_A1..A4_*` | Sửa và nghiệm thu từng cụm: signed QR & customer menu (`A1`), Category/CallStaff/Auth (`A2`), Light/Dark theme isolation (`A3`), Shared Modals/OfflineIndicator/Tables 6-viewport (`A4`). |
| **Group C Live Verification & `C1`–`C3`** | `reports/group-c-verification/08_GROUP_C_COMPLETION_REPORT.md`, `C1_IMPLEMENTATION_REPORT.md`, `C2_VERIFICATION_REPORT.md`, `C3_VERIFICATION_REPORT.md` | Kiểm chứng thanh toán tiền mặt + idempotency, WebSocket 5 vai trò + reconnect, sửa `BUG-AG-007` (`C1`), `BUG-AG-005` (`C2 ACCEPTED`), tràn toolbar KDS `360×800` (`BUG-AG-006`, `C3 ACCEPTED`); còn `BD-01..05` đã duyệt hướng Option A nhưng chưa triển khai code. |
| **Design System Consolidation (`5.1–5.4`)** | [reports/design-system/](../reports/design-system/FINAL_DESIGN_SYSTEM_CONSOLIDATION_REPORT.md) | Hợp nhất CSS `tokens.css`, `chartTheme.js`, `figma-tokens.json`, Figma (`26` màn Customer + `24` màn Admin) và shared UI primitives (`DataTable`, `FilterChip`, `SegmentedTabs`, `StatusBadge`). |
