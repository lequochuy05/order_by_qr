# Test Plan — `000-baseline` (QROS, toàn hệ thống)

> **Tầng Knowledge:** `06-qa` · **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 1)
> **Kế thừa từ:** `01-po/` · `02-design/PROTOTYPE_SCREEN_MAP.md` · `03-ba/` (`PRD_BY_USER_STAGE.md`, `USER_STORIES.md`) · `04-tech/SYSTEM_DESIGN.md` · `05-specs/CONSTITUTION.md`
> **Đi kèm:** [qa-tasks.md](./qa-tasks.md) · [test-data.md](./test-data.md) · [test-cases.md](./test-cases.md) · [test-report.md](./test-report.md)

> ✅ **GATE 1 — ĐÃ DUYỆT** bởi **Lê Quốc Huy** (`2026-12-06`; đồng bộ chốt **`OQ-01, 02, 05, 06, 08, 09, 14` → `A`** bởi **Lê Quốc Huy**, **Lê Quốc Huy (BA)** & **Lê Quốc Huy (QA)** ngày `2026-12-12`, mục 7).

## 1. Vì sao có thư mục `000-baseline`

Skill quy định mỗi tính năng có thư mục `06-qa/<NNN-feature>/` cùng mã với `05-specs/`. Hệ thống QROS có code từ trước khi có bộ tài liệu, và 36 User Story không ánh xạ gọn vào 12 spec hiện có. Vì vậy `000-baseline` là **gói kiểm thử nền cho toàn bộ 36 US** (không gắn với một spec). Tính năng mới sau này dùng thư mục riêng `<NNN-feature>/` theo đúng skill.

## 2. Phạm vi

| Hạng mục | Nội dung |
|---|---|
| **Trong phạm vi** | 36 User Story (`US-001` → `US-036`), 108 Acceptance Criteria, 28 màn hình (`SCR-01` → `SCR-28`), 38 Business Rule (`BR-01` → `BR-38`), 6 vai trò (`PER-01` → `PER-06`). |
| **Ngoài phạm vi** | Kiểm thử tải/hiệu năng quy mô lớn, pentest chuyên sâu, thiết bị iOS thật, gọi trực tiếp dịch vụ bên thứ ba thật (PayOS, Gemini, Brevo, Twilio, Cloudinary). |
| **Nguyên tắc** | Test case sinh từ AC của BA; điều AC không nói → `Open Questions` (mục 7), **không** bịa. |

## 3. Chiến lược & mức kiểm thử (có giải thích)

| Mức | Công cụ có sẵn trong repo | Vì sao chọn |
|---|---|---|
| **Unit / MVC** | JUnit 5; Node test (`frontend/tests/unit/`) | Quy tắc nhỏ, chạy nhanh, đã có nền tảng. |
| **Integration / API** | Testcontainers (PostgreSQL 16 + Redis 7); gọi API theo từng vai trò | Chống trùng đơn, khóa lạc quan tồn kho, giới hạn voucher, phiên đa thiết bị, **phân quyền ở backend** mà E2E giao diện không chứng minh được. |
| **E2E UI** | Playwright (mẫu: `scripts/phase4_full_ui_audit.js`) | Luồng thật theo `STG-01` → `STG-06`, 6 vai trò. |
| **Responsive & i18n** | Playwright, 3 viewport (`1440x900`, `768x1024`, `390x844`), `vi`/`en` | Khách dùng điện thoại là chính (`PER-01`). |
| **Realtime** | Playwright 2 phiên song song (bếp, hàng đợi yêu cầu bàn, theo dõi đơn) | Giá trị cốt lõi của hệ thống là đồng bộ thời gian thực. |
| **AI mock** | Giả lập cổng gọi AI | Lặp lại được, không tốn hạn mức, không gọi Gemini thật. |

## 4. Phân tích rủi ro (làm trước)

1. **Tiền & thanh toán:** `US-016`, `US-017`, `US-018` (và webhook).
2. **Xác thực & phân quyền & gói cước:** `US-002`, `US-003`, `US-004`, `US-036`.
3. **Chống trùng đơn & tồn kho:** `US-007`, `US-011`.
4. **Ghi chú dị ứng:** `US-032`.
5. Còn lại theo `P0` → `P1` → `P2`. (Sau rà soát `2026-12-12`: `48` TC `P0`, `38` TC `P1`, `22` TC `P2` — tổng `108` TC.)

## 5. Môi trường, Công cụ, Entry/Exit

- **Môi trường:** local theo `docker-compose.yml` + `.env`; khách vào `http://localhost:5173/T01/menu`.
- **Lệnh nền:** `mvn -f backend/pom.xml --batch-mode verify`, `npm --prefix frontend test`, Playwright theo script.
- **Dịch vụ ngoài:** mock/sandbox. PayOS dùng **Mock webhook** (đã chốt `OQ-17`).

| | Tiêu chí |
|---|---|
| **Entry** | Test plan, test data, test case đã được duyệt (Gate 1–3); build `verify` xanh; dữ liệu nạp xong. |
| **Exit** | 100% TC `P0` đã chạy và `PASS` kèm bằng chứng; ≥ 90% `P1` đã chạy; không còn `BUG` mức Critical/Major mở; mọi `FAIL` có `BUG-xxx`; mọi `OQ-xx` đã được quyết định. |

## 6. Phân vai Người – Agent (Harness)

| Ai | Làm | Không được làm |
|---|---|---|
| **Con người** | Động não: duyệt plan, data, từng test case; đóng vai khách/chủ quán/thu ngân/bếp; quyết định `OQ-xx`; xác nhận kết luận. | — |
| **QA Agent** | Viết, chuẩn bị dữ liệu, chạy test, ghi báo cáo. | Tự đánh `Approved`; tự quyết đúng/sai nghiệp vụ; tuyên bố `PASS` khi chưa chạy; sửa code hay sửa test cho "pass". |

## 7. Open Questions (điểm chưa có nguồn → chờ BA/PO quyết)

> Theo skill, kịch bản không có nguồn trong `US/BR` **không** được viết thành test case. Mỗi mục là một **đề xuất**; BA/người duyệt chọn: **(A)** đưa vào AC của BA rồi sinh TC, **(B)** giữ làm test kỹ thuật, **(C)** bỏ.

| ID | Liên quan | Câu hỏi / Kịch bản đề xuất | Vì sao cần | Quyết định (A/B/C) · Người · Ngày |
|---|---|---|---|---|
| `OQ-01` | `US-002` AC2, `BR-03` | Ngưỡng đăng nhập sai bao nhiêu lần thì khóa, khóa bao lâu? | AC chỉ ghi "vượt ngưỡng", không có biên để assert. | ✅ **A — Đã đưa vào AC (`US-002` AC2 & `BR-03`: 5 lần sai trong 15 phút → khóa 15 phút)** · Lê Quốc Huy · 2026-12-12 *(kế thừa từ B 2026-12-06)* |
| `OQ-02` | `US-003` AC3, `BR-02` | Thế nào là bấm "Gửi lại OTP" "quá nhanh" (bao nhiêu giây)? | AC chỉ nói "quá nhanh". | ✅ **A — Đã đưa vào AC (`US-003` AC3 & `BR-02`: cooldown 60s, tối đa 3 lần gửi lại/5 phút, sai tối đa 5 lần)** · Lê Quốc Huy · 2026-12-12 *(kế thừa từ B 2026-12-06)* |
| `OQ-03` | `US-002` AC3 | Nhân viên gọi **trực tiếp thao tác** của Manager/Admin (không qua giao diện) phải bị từ chối? | AC chỉ nêu chuyển hướng giao diện; quyền ở backend chưa có AC. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-04` | `US-001` AC2 | Mã QR bị sửa **một ký tự**, hoặc mã của bàn khác: cần phân biệt thông báo không? | AC nói "không hợp lệ" chung chung. | C — Bỏ (giữ thông báo chung "không hợp lệ" tránh lộ mã bàn) · Lê Quốc Huy · 2026-12-06 |
| `OQ-05` | `US-007` | Gửi đơn **hai lần song song** cùng một khóa chống trùng: kết quả mong đợi chính xác? | Rủi ro `P0` (trùng đơn, trừ kho hai lần). | ✅ **A — Đã đưa vào AC (`US-007` AC2: tạo đúng 1 đợt, giữ kho 1 lần, trả cùng kết quả)** · Lê Quốc Huy · 2026-12-12 *(kế thừa từ B 2026-12-06)* |
| `OQ-06` | `US-018`, `BR-18` | Webhook thanh toán **gửi lặp** cùng giao dịch; webhook **sai chữ ký**: kết quả mong đợi? | Rủi ro tiền; AC chưa nêu. | ✅ **A — Đã đưa vào AC (`US-018` AC4 & `TC-000-107`: webhook lặp idempotent, sai chữ ký từ chối)** · Lê Quốc Huy · 2026-12-12 |
| `OQ-07` | `US-017` | Tiền khách đưa **bằng đúng** số phải thu và **thiếu 1 đồng**: biên của tiền mặt. | Biên chưa nêu rõ trong AC mình đã trích. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-08` | `US-016`, `BR-17` | Hai thu ngân dùng **lượt voucher cuối cùng** cùng lúc. | Đồng thời; AC chưa nêu. | ✅ **A — Đã đưa vào AC (`US-016` AC2 & `TC-000-060`)** · Lê Quốc Huy · 2026-12-12 |
| `OQ-09` | `US-011`, `BR-11` | Hai đơn cùng đặt món chỉ đủ nguyên liệu **cho một phần**. | Đồng thời; AC chưa nêu. | ✅ **A — Đã đưa vào AC (`US-011` AC4 & `TC-000-106`)** · Lê Quốc Huy · 2026-12-12 |
| `OQ-10` | `US-007` | Đơn **đã hoàn tất/đã hủy** có được chuyển trạng thái tiếp không? | Trạng thái cuối. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-11` | `US-014`, `US-017` | Gộp bàn rồi **thanh toán**: một hóa đơn duy nhất, bàn phụ được giải phóng? | Luồng xuyên 2 US. | B — Giữ làm test kỹ thuật (tích hợp/E2E xuyên luồng) · Lê Quốc Huy · 2026-12-06 |
| `OQ-12` | `US-032`, `BR-34` | Ghi chú của khách chứa **câu lệnh cố điều khiển AI**: kết quả mong đợi? | Chống prompt injection. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-13` | `US-006`, `BR-08` | Dịch vụ AI **lỗi / trả sai định dạng**: giao diện hiển thị gì? | Phương án dự phòng. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-14` | `US-036`, `BR-37` | Gói Free **gọi trực tiếp** chức năng Pro (không qua giao diện) phải bị chặn? | Lớp bảo vệ thứ hai. | ✅ **A — Đã đưa vào AC (`US-036` AC3 & `TC-000-108`)** · Lê Quốc Huy · 2026-12-12 |
| `OQ-15` | `US-001` | Khách đặt món qua QR **ngoài giờ mở cửa / qua ca đêm**: kết quả mong đợi? | README ghi có kiểm tra giờ mở cửa nhưng mình chưa thấy AC tương ứng. | B — Giữ làm test kỹ thuật · Lê Quốc Huy · 2026-12-06 |
| `OQ-16` | `US-017` | Hóa đơn in có tên món/ghi chú chứa **ký tự HTML/script**: hiển thị thế nào? | README ghi có chống XSS khi in; chưa có AC. | B — Giữ làm test kỹ thuật (API/Integration/Unit) · Lê Quốc Huy · 2026-12-06 |
| `OQ-17` | Môi trường | Repo có PayOS sandbox dùng được cho kiểm thử không? | Quyết định mock hay sandbox. | Mock webhook (không phụ thuộc PayOS sandbox thật) · Lê Quốc Huy · 2026-12-06 |

## 8. Lệch tài liệu phát hiện khi chuẩn bị (Discrepancies → Change Proposal)

> Chỉ **đề xuất**, không tự sửa. Người duyệt quyết định rồi mới cập nhật kèm `Sync Changelog`.

| # | Phát hiện | Nơi lệch |
|---|---|---|
| D-01 | Test-count snapshots có phạm vi/ngày khác nhau: `KNOWLEDGE_HUB.md` ghi **418** backend / **187** frontend (Sync Changelog 2026-12-02); bộ audit hiện hành ghi **197** frontend tests trong baseline khi chạy và **31 frontend / 13 backend** targeted payment/session tests ở kiểm tra bổ sung. Cần rerun CI trước khi coi các con số là đồng thời/cùng phạm vi. | Hub ↔ `reports/frontend-refactor-audit/01_EXECUTIVE_SUMMARY.md` |
| D-02 | Schema: README ghi `V1`–`V1.26` trước khi đồng bộ. | Đã xử lý (`2026-12-20`): cập nhật `README.md` sang `V1–V1.29` (30 migrations, 37 bảng). |
| D-03 | Số module backend: README dòng 11 ghi **15**; `AGENTS.md` và Hub ghi **16** (có `subscription`). | Đã xử lý (`2026-12-20`): cập nhật `README.md` lên **16** modules (+ `subscription`). |
| D-04 | `US-024` nêu "Cấu hình Hệ thống **8 tab**" còn README ghi "**7 tab** hệ thống". | Thực tế `SettingsManagement.jsx` có 8 tab tổng (`1` cá nhân + `7` hệ thống). |

*(Các số này mình đọc từ file; chưa chạy lại để xác minh số thực.)*

## 9. Nhật ký duyệt các cổng (ghi người duyệt + ngày)

| Cổng | Nội dung duyệt | Trạng thái | Người duyệt | Ngày | Ghi chú |
|---|---|---|---|---|---|
| **GATE 1** | Test plan (file này) + các `OQ-xx` | ✅ Đã duyệt | Lê Quốc Huy | 2026-12-06 | Đã chốt toàn bộ `OQ-01..17` |
| **GATE 2** | `test-data.md` | ✅ Đã duyệt | Lê Quốc Huy | 2026-12-06 | Đã chốt ngưỡng `TD-INV-02` (ngưỡng=5, tồn=3) và ngưỡng auth/OTP |
| **GATE 3** | `test-cases.md` (104 TC gốc; đóng vai người dùng thật để xét) | ✅ Đã duyệt (Đợt 1 gốc — `37` TC `P0`; xem dòng `2026-12-12` sau rà soát `108` TC / `48` `P0`) | Lê Quốc Huy | 2026-12-06 | Phương án 1: 4 cụm rủi ro cao nhất (`US-001..003`, `005`, `007`, `011`, `016..018`, `032`, `036`); phần còn lại giữ `Draft` cho đợt 2 *(cập nhật `71` TC `Draft` ngày `2026-12-12`)* |
| **GATE 4** | `test-report.md` (sau khi chạy) | ✅ Đã duyệt (Run #3 — Đạt Đợt 1) | Lê Quốc Huy | 2026-12-07 | Run #3 sau `Spec 013`: `37/37` TC `P0` `Approved` `PASS`, đóng `BUG-001..003` `Verified` (`0` bug mở); Đợt 2 sau đó chuẩn hóa thành `71` TC `Draft` ngày `2026-12-12` |
| **Rà soát đồng bộ QA, Gate 3 & Gate 4 (Run #4)** | Chốt `OQ` (`B→A`), `BR-02/03`, đổi ưu tiên `P0/P1/P2` (`48/38/22`), duyệt lại `7` TC (`005/011/022/059/060/068/104`), Playwright `TC-000-059` & đính kèm log CI | ✅ **Đã duyệt** | Lê Quốc Huy | 2026-12-12 | Xác nhận `Đạt` Đợt 1 (`37/37 PASS` kèm log CI `426` BE + `214` FE & ảnh E2E); giữ `71` TC Đợt 2 (`11` `P0` + `38` `P1` + `22` `P2`) ở trạng thái `Draft` |
| **GATE 3 (Đợt 2 — `71` TC còn lại, Phương án A)** | Duyệt trọn bộ `71` TC Đợt 2 (`11` `P0` + `38` `P1` + `22` `P2`) nâng tổng lên **`108/108` TC `Approved`**; duyệt `Cách 1` bổ sung integration test song song cho `TC-000-106` | ✅ **Đã duyệt** | Lê Quốc Huy | 2026-12-26 | Phạm vi `48 P0` + `38 P1` + `22 P2` = `108/108 Approved`; chuyển sang pha thực thi Run #5 (`PostgresFlywayAndDomainIT` + Playwright E2E) |
| **GATE 4 (Run #5 — Toàn hệ thống)** | Nghiệm thu Run #5 (`108/108` TC `PASS`, `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò, `0` bug Critical/Major mở) & duyệt `SB-QA-04` + `SB-OWN-01` | ✅ **Đã duyệt** | Lê Quốc Huy | 2026-12-26 | **Gate 6 đã đóng** (`100% P0`, `100% P1`, `100% P2` AI mock; PayOS mock webhook `OQ-17`) |

## 10. Ví dụ AI làm sai và người đã sửa (dùng khi bảo vệ)

> Chỉ ghi **ví dụ thật** đã xảy ra trong quá trình review. Không điền ví dụ chưa từng có.

| Ngày | AI đã sinh gì | Vì sao sai | Người sửa thế nào |
|---|---|---|---|
| 2026-12-06 | Sinh `docs/knowledge/06-qa/000-baseline/test-cases.md` với 3 liên kết `././03-ba/...` và `././02-design/...` | Sai đường dẫn tương đối (`././` không đi lên 2 cấp từ `06-qa/000-baseline/`), gây 3 broken links | Lê Quốc Huy yêu cầu rà soát và sửa thành `../../03-ba/...` và `../../02-design/...`, xác minh lại 0 broken links |
| 2026-12-06 | Thêm skill `qa-test-design` và cập nhật `AGENTS.md`/`KNOWLEDGE_HUB.md` nhưng quên nối điểm bàn giao trong `sdd-coding-sync/SKILL.md` | Thiếu bước chuyển giao từ Pha 4–5 của Dev sang Pha 5–6 của QA trước khi đóng spec `Archived` | Lê Quốc Huy yêu cầu cập nhật `sdd-coding-sync/SKILL.md` và `tasks.template.md` bổ sung bàn giao QA & điều kiện Gate 4 |
