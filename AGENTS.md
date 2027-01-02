# QROS — Codebase Map & Engineering Rules

File này được nạp tự động ở mọi phiên làm việc mới để cung cấp bản đồ kiến trúc và các quy tắc cốt lõi của dự án **QROS** (QR Ordering System).

---

## 1. Tổng quan Kiến trúc & Tech Stack

- **Backend (`backend/`):** Java 25, Spring Boot 4.1.4 (Modular Monolith), PostgreSQL 16+, Flyway 12.4 (`ddl-auto: validate`, `baseline-on-migrate: false` — luôn kiểm tra phiên bản mới nhất trong `backend/src/main/resources/db/migration/` rồi tạo tiếp `V1.xx__*.sql`, cấm sửa hoặc xóa migration đã apply), Redis 7, Caffeine, STOMP native WebSocket (`/ws`, đã gỡ `sockjs-client`), Spotless, ArchUnit, GraalVM native profile.
- **Frontend (`frontend/`):** React 19.2, Vite 7, Tailwind CSS v4, TanStack Query v5, Zustand v5, PWA, Capacitor 8.6 (Android/iOS), kiến trúc Feature-Sliced Design (FSD).
- **Tích hợp ngoài:** Brevo REST API (`prod` tắt SMTP fallback; SMTP chỉ dùng ở `dev`), Google Gemini Flash AI, VietQR PayOS (payment link + webhook), Cloudinary, ZXing (QR bàn cục bộ), Open-Meteo/MET Norway (proxy thời tiết backend).
- **Phân tầng Backend (`com.qros.*`):**
  - `com.qros.core` — Bootstrap, Security (`SecurityConfig`, `SecurityRoutes`, `RuntimeEndpointValidator`, `CorsConfig`).
  - `com.qros.modules` — 16 domain module nghiệp vụ.
  - `com.qros.infrastructure` — Adapter hạ tầng (`mail`, `sms`, `storage`).
  - `com.qros.shared` — Tầng thấp nhất (`constants`, `event`, `exception`, `ratelimit`, `response`, `security`, `subscription`, `time`).

---

## 2. Khóa Quy tắc Giao tiếp Liên Module (`com.qros.modules.*`)

Tất cả các luật dưới đây được kiểm tra tự động bởi **ArchUnit** (`backend/src/test/java/com/qros/architecture/BackendDependencyRulesTest.java`) và **BackendMessageLanguageTest**:

### Danh sách 16 module dưới `com.qros.modules.*`
`ai`, `analytics`, `auth`, `inventory`, `kitchen`, `menu`, `notification`, `order`, `payment`, `promotion`, `publicapi`, `recommendation`, `settings`, `subscription`, `table`, `user`.

### Nguyên tắc giao tiếp liên module bắt buộc
1. **Cấm inject/import trực tiếp `*Repository` của module khác:** Mọi lớp trong `com.qros.modules.<A>` tuyệt đối không được phụ thuộc vào `com.qros.modules.<B>.repository.*`.
2. **Giao tiếp đồng bộ (sync) chéo module phải đi qua `*Port` hoặc Service boundary:**
   - Khi cần gọi nghiệp vụ/dữ liệu chéo module (đặc biệt để tránh vòng lặp phụ thuộc), định nghĩa interface **`*Port`** ở module gọi (hoặc `com.qros.shared.*` cho cross-cutting) và triển khai **`*PortImpl`** ở module sở hữu dữ liệu.
   - Các Port chuẩn đang dùng trong codebase: `OrderPaymentPort`, `OrderPaymentReconciliationPort`, `OrderInventoryReservationPort`, `MenuCatalogOrderUsagePort`, `MenuInventoryAvailabilityPort`, `VoucherUsageCheckPort`, `UserAuthSessionPort`, và nhóm `com.qros.shared.subscription.*` (`SubscriptionEntitlementPort`, `SubscriptionResourceUsagePort`, `SubscriptionWebhookPort`).
3. **Giao tiếp bất đồng bộ / side-effect chéo module phải dùng Domain Event:**
   - Publish các event record định nghĩa tập trung tại `com.qros.shared.event.DomainEvents` qua `ApplicationEventPublisher` (`OrderChangeEvent`, `OrderSettledEvent`, `PaymentSuccessEvent`, `MenuChangeEvent`, `InventoryChangeEvent`, `TableChangeEvent`, `SubscriptionChangeEvent`, `ServiceRequestChangeEvent`, ...).
   - Các module quan tâm (`notification`, `analytics`, `inventory`, `menu`, `order`) lắng nghe qua listener nội bộ thay vì coupling trực tiếp.
4. **Đồ thị phụ thuộc DAG & Ranh giới tầng (zero cycles):**
   - Zero inter-module cycles (`modules_must_be_free_of_cycles`) và zero Spring bean constructor cycles (`spring_beans_must_not_have_constructor_dependency_cycles`).
   - `menu` **không** phụ thuộc `order`; `table` **không** phụ thuộc `order`.
   - `kitchen` và `payment` **không** phụ thuộc lẫn nhau (phối hợp gián tiếp qua `order`).
   - `payment` **không** phụ thuộc `order.repository` hoặc `order.listener`; `inventory` **không** phụ thuộc `order.repository`.
   - `shared` không phụ thuộc `core`/`infrastructure`/`modules`; `infrastructure` không phụ thuộc `core`/`modules`; `modules` không phụ thuộc `core`.
5. **Ngôn ngữ thông báo Backend:** Toàn bộ thông báo lỗi và user-facing message trong backend bắt buộc viết bằng **tiếng Anh** (`BackendMessageLanguageTest`).

---

## 3. Workflow Skill (`.agents/skills/` — 7 chiều thuận + 4 bổ trợ) & Knowledge Governance

Toàn bộ tri thức dự án tập trung tại `docs/knowledge/` (chỉ mục tại `docs/knowledge/KNOWLEDGE_HUB.md`) theo chuỗi chiều thuận của **7 skill chiều thuận** trong tổng số **11 skill** tại `.agents/skills/`:

1. `po-product-discovery` → `docs/knowledge/01-po/`
2. `design-system-prototype` → `docs/knowledge/02-design/`
3. `ba-prd` → `docs/knowledge/03-ba/PRD_BY_USER_STAGE.md`
4. `ba-user-story` → `docs/knowledge/03-ba/USER_STORIES.md`
5. `se-system-design` → `docs/knowledge/04-tech/SYSTEM_DESIGN.md`
6. `sdd-coding-sync` → `docs/knowledge/05-specs/` (tuân thủ `docs/knowledge/05-specs/CONSTITUTION.md`)
7. `qa-test-design` → `docs/knowledge/06-qa/<NNN-feature>/` (`test-plan.md`, `qa-tasks.md`, `test-data.md`, `test-cases.md`, `test-report.md`; cùng mã `NNN` với `05-specs/`; `000-baseline/` là gói kiểm thử nền cho toàn bộ 36 US)

> QA đọc **chiều thuận**: test case sinh từ `US-*`/`BR-*`/`SCR-*` ở `03-ba/` + `02-design/`, **không** sinh từ code. `qa-test-design` Pha 1–4 (plan, task, data, test case) có thể chạy khi `03-ba/` đã chốt; Pha 5–6 (chạy test, báo cáo) chỉ chạy **sau khi bên coding báo xong**.
> **4 Skill vận hành / kỹ thuật bổ trợ (`.agents/skills/`):**
> - `qros-figma-sync` (`.agents/skills/qros-figma-sync/SKILL.md`) — đồng bộ live capture UI & dựng prototype/layout Figma qua Figma MCP.
> - `release-deploy-ops` (`.agents/skills/release-deploy-ops/SKILL.md`) — release, deploy Production (`Cloudflare`/`Vercel`/`Render`), Capacitor APK/IPA & smoke-test live.
> - `security-audit-hardening` (`.agents/skills/security-audit-hardening/SKILL.md`) — kiểm toán bảo mật OWASP Top 10:2025, `gitleaks`, Trivy/OSV, RBAC & origin/CSP hardening.
> - `postgres-flyway-performance` (`.agents/skills/postgres-flyway-performance/SKILL.md`) — tối ưu PostgreSQL 16+ & Flyway migration an toàn (FK/composite/keyset index, `EXPLAIN`, locking, PL/pgSQL `search_path`).
>
> Chủ dự án hiện hành duy nhất: **Lê Quốc Huy**.

### Quy định thực thi bắt buộc
- **Khi làm việc với QA (`qa-test-design`)** — chỉ kích hoạt khi người dùng yêu cầu rõ (lập kế hoạch test, viết test case, chuẩn bị dữ liệu, chạy QA, báo cáo kết quả):
  - **Input Gate:** đọc `KNOWLEDGE_HUB.md`, `.agents/rules/knowledge-governance.md`, `01-po/` (`personas.md`, `journey-features.md`), `02-design/PROTOTYPE_SCREEN_MAP.md`, `03-ba/` (`PRD_BY_USER_STAGE.md`, `USER_STORIES.md`), `04-tech/SYSTEM_DESIGN.md` (+ `05-specs/<NNN>/` nếu theo tính năng). Thiếu `US-*`/`BR-*` → **DỪNG**, liệt kê và yêu cầu chạy `ba-prd`/`ba-user-story`; **không tự bịa Acceptance Criteria**.
  - **6 pha, 4 cổng người duyệt:** Plan (🛑 Gate 1) → Task → Data (🛑 Gate 2) → Test Case (🛑 Gate 3) → Execute → Report (🛑 Gate 4). **Dừng tại mỗi cổng, chờ người duyệt**; chỉ TC `Approved` mới được chạy.
  - **Chống bịa:** Expected Result phải trích từ `US-*`/`BR-*` kèm nguồn; không có nguồn → đưa vào `Open Questions`, không viết thành test case; giá trị chỉ nói "ngưỡng" → `[Chưa xác định – cần BA/PO xác nhận]`; **không** ghi `PASS` khi chưa chạy hoặc thiếu bằng chứng (mặc định `NOT RUN`).
  - **Không sửa nguồn & không sửa code:** lệch tài liệu ↔ hành vi → ghi `Discrepancy` + **Change Proposal** trình BA/PO/SE duyệt; lỗi sản phẩm → `BUG-xxx` giao lại `sdd-coding-sync`; **không** sửa test cho "pass" (đổi test case phải quay lại Gate 3).
  - **Test data an toàn:** không ghi mật khẩu/khóa API/số điện thoại/email thật; dùng biến môi trường, tên miền `example.test`; AI/PayOS dùng mock.
- **Khi làm tính năng mới, refactor lớn, hoặc đụng vùng nhạy cảm** (auth, thanh toán/webhook, RBAC, kho/locking, idempotency, DB migration, API contract): **bắt buộc đi theo skill `sdd-coding-sync`** — khai báo nhánh (`A` hoặc `B`) ngay đầu phiên và thực hiện đủ chuỗi chiều thuận **`spec` → `plan` → `tasks` → `implement` → `review & align`**.
- **Trước khi kết thúc mọi tác vụ code/spec:** Bắt buộc rà soát `.agents/rules/knowledge-governance.md`:
  - Giữ đúng mã truy vết (`F*.*`, `STG-*`, `PER-*`, `SCR-*`, `BR-*`, `US-*`, `TC-*`, `BUG-*`) và ranh giới ngôn ngữ từng tầng.
  - **Không tự ý ghi đè** `01-po/`, `02-design/`, `03-ba/`, `04-tech/` hay `KNOWLEDGE_HUB.md` — nếu phát sinh thay đổi yêu cầu/hợp đồng, phải xuất **Change Proposal** để người dùng duyệt trước khi cập nhật và ghi `Sync Changelog`.

---

## 4. Scoped Rules theo Vùng Code (`.agents/rules/`)

- `.agents/rules/knowledge-governance.md` (`always_on`) — Quản trị `docs/knowledge/`, Input Gates và quy tắc Sync-Back.
- `.agents/rules/git-branching-rules.md` (`always_on`) — Không tự ý tạo nhánh mới khi chưa có lệnh từ chủ dự án; cấm push trực tiếp lên `master`/`main` khi chưa verify local sạch và chưa có xác nhận từ chủ dự án.
- `.agents/rules/backend-core-patterns.md` (`glob`: `backend/src/main/**`) — Order State Machine, Port/Mapper/DTO, checklist `SecurityRoutes` & `RuntimeEndpointValidator`, Flyway & Idempotency/Locking.
- `.agents/rules/ai-module-rules.md` (`glob`: `backend/src/main/java/com/qros/modules/ai/**`) — Quy chuẩn `AiChatGateway`, `AiQuotaService`, `AiPromptBuilder`, `*ContextProvider`.
- `.agents/rules/frontend-fsd.md` (`glob`: `frontend/src/**`) — Quy tắc import một chiều, Public API barrel, anti-cross-slice của FSD, UI Tokens (`tokens.css` / `index.css`) & i18n (`VI`/`EN`).

---

## 5. Lệnh Kiểm chứng (Verification)

- **Toàn bộ workspace:** `npm run check` (`bash scripts/run_checks.sh`)
- **Backend (tests + Spotless + ArchUnit):** `mvn -f backend/pom.xml --batch-mode verify` *(yêu cầu **Java 25** trên `PATH` hoặc tự trỏ `JAVA_HOME`; **không** chạy `mvn verify` đè lên `backend/target/*.jar` khi backend local đang chạy từ JAR đó; khi khởi chạy JAR trực tiếp hãy chọn đúng bản khớp version `pom.xml`, tránh `*-SNAPSHOT.jar` cũ)*
- **Backend format:** `mvn -f backend/pom.xml spotless:apply`
- **Frontend:** `npm --prefix frontend run lint`, `npm --prefix frontend test`, `npm --prefix frontend run build`
- **QA E2E (Playwright):**
  - `scripts/qa_e2e_baseline_batch1.js` (Đợt 1: `SCR-05`, QR invalid, auth redirect, lỗi hệ thống)
  - `scripts/qa_e2e_tc059_seq_promo_voucher.js` (`TC-000-059`: ưu đãi nối tiếp `Spec 014`)
  - `scripts/qa_e2e_baseline_batch2.js` (Đợt 2: 6 vai trò + realtime KDS/Bàn/Yêu cầu bàn/Gộp bàn/Mang về/Kho/Lịch sử/Cài đặt/Billing)
  - `scripts/phase4_full_ui_audit.js` (audit giao diện toàn phần, cần `AUDIT_ADMIN_EMAIL`/`AUDIT_ADMIN_PASSWORD`)
  - Kết quả ghi vào `docs/knowledge/06-qa/<NNN-feature>/test-report.md` kèm JSON/ảnh tiêu biểu.
