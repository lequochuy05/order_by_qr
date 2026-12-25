# Team Retrospective (`Tuần 6 · Validate & Showcase`)

> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Nhóm thực hiện:** Alpha Team (`10` thành viên)  
> **Phạm vi nhìn lại:** Toàn bộ hành trình phát triển từ khởi tạo ý tưởng (PO) → Thiết kế → BA → Phát triển Backend/Frontend & AI SDLC → Kiểm thử & Chuẩn bị báo cáo cuối kỳ.

---

## 0. Danh sách Thành viên Nhóm (10 Thành viên)

| STT | Họ và Tên | Vai trò |
|---|---|---|
| 1 | **Huỳnh Lưu Ly** | UI/UX Design & Frontend (Design System, chuẩn hóa giao diện) |
| 2 | **Nguyễn Thị Thanh Thảo** | Product Owner (Product Discovery, bài toán & mục tiêu sản phẩm) |
| 3 | **Lê Thị Mỹ Duyên** | Business Analyst (PRD, quy tắc nghiệp vụ) |
| 4 | **Trần Thu Phương** | Business Analyst (User Stories, tiêu chí nghiệm thu) |
| 5 | **Nguyễn Thị Linh Chi** | UI/UX Design & Prototype (Luồng màn hình, trải nghiệm đa vai trò) |
| 6 | **Nguyễn Tấn Duy** | Backend Developer (Xử lý nghiệp vụ & dữ liệu) |
| 7 | **Đào Duy Nhật** | QA / Kiểm thử (Kịch bản test, kiểm tra chất lượng) |
| 8 | **Phan Hữu Khôi Nguyên** | Tài liệu, Triển khai & Thuyết trình |
| 9 | **Lê Quốc Huy** | Tech Lead / Fullstack (Kiến trúc hệ thống, Backend/Frontend, SDD) |
| 10 | **Đoàn Nguyên Bảo** | Frontend Developer (Giao diện & tích hợp tính năng) |

---

## 1. Tổng quan Quá trình Thực hiện

Dự án đi từ những commit khởi tạo tính năng đơn lẻ sang giai đoạn tái cấu trúc kỷ luật cao:
- Chuẩn hóa **Backend Modular Monolith (16 modules, Java 25, Flyway V1–V1.29)** và **Frontend Feature-Sliced Design (FSD, React 19, Capacitor 8)**.
- Thiết lập hệ thống tri thức tập trung `docs/knowledge/` (`01-po` → `06-qa`) cùng quy trình **Spec-Driven Development (`sdd-coding-sync`, `Spec 004..015`; hồ sơ baseline demo `001..003` đã tách sang `_archive/baseline-demo/`)** và kiểm chứng nhiều vòng (`QA Run #1–#4`, `Audit Review`, `Batch A1–A4`, `Group C Verification`).

---

## 2. What Went Well (Những điểm làm tốt)

1. **Quản trị tri thức tập trung & Phân vai AI rõ ràng:**
   - Việc tách sạch 6 tầng (`PO → Design → BA → SE → SDD → QA`) kèm 7 Skills và `.agents/rules/` giúp các thành viên và AI không nhầm lẫn vai trò, hạn chế tối đa tình trạng AI "tự bịa" yêu cầu khi thiếu Business Rule.
2. **Hàng rào kỹ thuật tự động hóa cao:**
   - **ArchUnit** (chặn cross-repository và vòng lặp), **Spotless**, **Testcontainers (PG16 + Redis 7)** và **ESLint FSD strict** bắt lỗi cấu trúc ngay lúc build/lint, giúp nhóm tự tin refactor lớn (hợp nhất `customer-menu v2 → v1`, tách 5 cụm FSD Frontend, chuẩn hóa Design System v4.0) mà không vỡ kiến trúc.
3. **Kỷ luật Spec-Driven Development & Sync-Back có kiểm duyệt:**
   - Các thay đổi nhạy cảm như kiểm tra chữ ký QR (`Spec 013`), công thức ưu đãi nối tiếp (`Spec 014`), hay sơ đồ bàn phân khu (`Spec 015`) đều có Spec/Plan/Test rõ ràng và cập nhật lại `USER_STORIES.md` / `SYSTEM_DESIGN.md` / `KNOWLEDGE_HUB.md` sau khi người dùng duyệt.
4. **Kiểm thử nhiều lớp kết hợp Audit chéo:**
   - Kết hợp Unit/Integration test với **Playwright multi-role & 6-viewport live verification** giúp phát hiện sớm các lỗi mà unit test thuần túy bỏ qua (lỗi mất nút `VI/EN`, tràn toolbar KDS ở `360×800`, lỗi `queryKey` làm trượt cập nhật realtime).

---

## 3. What Didn't Go Well (Những điểm chưa tốt & Bài học rút ra)

1. **Phân mảnh UI tạm thời & Chênh lệch giữa code với tài liệu giữa chừng:**
   - Có thời điểm tạo thư mục `v2/` song song cho trang khách hàng khiến code phình to, phát sinh tệp dư (`cartStore.js`) và sai khác với `USER_STORIES.md` (`BUG-001..003`). *Bài học:* Cần hợp nhất sớm vào luồng chính và đi qua SDD trước khi đổi layout/hành vi.
2. **Hard-code số liệu đếm trong tài liệu:**
   - Việc ghi cứng số lượng test (`364`/`418`/`426`) hay số migration trong `README.md` và `SYSTEM_DESIGN.md` làm tài liệu nhanh chóng bị cũ sau mỗi đợt thêm Spec. *Cách khắc phục đã áp dụng:* Bỏ hard-code ở tài liệu kiến trúc và chỉ lưu con số đo thực tế trong từng báo cáo thực thi theo thời điểm (`test-report.md`, `Sync Changelog`).
3. **Thiếu liên thông sớm giữa một số thay đổi Frontend & Backlog quyết định nghiệp vụ:**
   - Trong quá trình kiểm chứng cuối kỳ (`refactor/frontend`), phát sinh 1 số điểm cần chốt giữa code và nghiệp vụ (`BD-01..05` như quyền xem đơn Mang về của `STAFF` trả `403`, nút Hủy yêu cầu `BUG-AG-007` sau đó đã sửa ở `Batch C1`) và nhánh `refactor/frontend` tích lũy nhiều commit chưa hợp nhất về `master` (nhánh deploy production).
4. **Hồ sơ xác thực người dùng cuối (Validation & UAT) làm hơi muộn:**
   - Nhóm tập trung mạnh vào kỹ thuật và tài liệu SDLC nội bộ nên các deliverable hướng giảng viên/người dùng cuối như *Opportunity Backlog*, *Usage Guide*, *Release Notes*, *UAT Sign-off* phải bổ sung dồn vào chặng cuối.

---

## 4. Action Items (Kế hoạch hành động tiếp theo)

| # | Hành động cụ thể | Người phụ trách | Thời hạn / Mốc | Trạng thái |
|---|---|---|---|---|
| **AI-01** | Sửa `BUG-AG-007` (`ServiceRequestCard` `onCancel(request)`) & `BUG-AG-005` (`topicChannels` STOMP multiplexing) | Nguyễn Tấn Duy / Đoàn Nguyên Bảo / Lê Quốc Huy | `2026-12-12` (`Batch C1/C2`) | ✅ Đã sửa trong code *(theo `C1/C2` & `ci-frontend-verify.log`)* |
| **AI-02** | Triển khai code **5 Business Decisions (`BD-01..05`)** (đã duyệt hướng Option A, nổi bật `BUG-FE-026` quyền xem active Takeaway cho `STAFF`) | Lê Thị Mỹ Duyên / Trần Thu Phương / Dev | Giai đoạn sau `v1.2.0` | 📋 Sẵn sàng lập kế hoạch code *(chưa sửa code)* |
| **AI-03** | Hoàn thành khảo sát thực địa thực tế để khép lại `VAL-01..04` *(hiện tại Discovery dựa trên baseline và quan sát, validation đang thực hiện)* & đo thực địa `PRODUCT_VALUE_ASSESSMENT.md` | Alpha Team | Giai đoạn pilot / Sau chốt tài liệu | 🔄 Đang thực hiện |
| **AI-04** | Merge `refactor/frontend` → `master` (`PR #22`, tag `v1.2.0`), hợp nhất Design System `13/12`, chạy full `npm run check` & giữ Git sạch | Lê Quốc Huy | `2026-12-13` | ✅ Đã hoàn tất *(đã verify live `UAT-13` ngày `2026-12-17`)* |
| **AI-05** | Sau môn học (Đợt 2): hoàn tất **`71` TC `Draft`** (`11` `P0` + `38` `P1` + `22` `P2`) trong `06-qa/000-baseline/` và test live PayOS sandbox | Đào Duy Nhật / Lê Quốc Huy | Giai đoạn sau MVP | 📋 Backlog |
