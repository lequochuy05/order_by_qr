# Trình Bày Phần BA: PRD & User Stories trong Dự Án QROS

> **Mục tiêu:** Chuyển hóa ý tưởng sản phẩm (PO) và bản mẫu màn hình (Design) thành **đặc tả nghiệp vụ rõ ràng** và **User Stories kiểm thử được** trước khi thiết kế kỹ thuật và lập trình.  
> **Tài liệu chi tiết:** [PRD_BY_USER_STAGE.md](./knowledge/03-ba/PRD_BY_USER_STAGE.md) · [USER_STORIES.md](./knowledge/03-ba/USER_STORIES.md)

---

## 1. Vị trí của BA trong chuỗi làm việc

Nếu không có bước BA nối giữa **PO** và **Design**, rất dễ xảy ra cảnh *mỗi người hiểu một kiểu*: thiết kế có nút nhưng không rõ quy tắc xử lý, hoặc lập trình viên tự đoán trường hợp ngoại lệ.

```mermaid
flowchart LR
    PO["PO<br/>Bài toán & Giá trị"] --> BA["BA<br/>PRD theo User Stage<br/>& User Stories"]
    DES["Design<br/>Design System & Prototype"] --> BA
    BA --> SE["System Design & Code<br/>Kiến trúc & Triển khai"]
```

Nhóm khóa chặt **2 nguyên tắc** khi làm phần BA:
- **Bắt buộc bám đồng thời 2 nguồn (Input Gate kép):** Mọi phân tích nghiệp vụ đều xuất phát từ cả **PO** (phục vụ ai, giải quyết nỗi đau gì) lẫn **Design** (thao tác trên màn hình nào, trạng thái hiển thị ra sao).
- **Thuần ngôn ngữ nghiệp vụ:** Tập trung làm rõ *luồng đi, quy tắc, phân quyền và ngoại lệ* — không trộn lẫn tên bảng cơ sở dữ liệu hay chi tiết lập trình vào tài liệu BA.

---

## 2. PRD được tổ chức theo 6 Giai đoạn Người dùng (User Stages)

Thay vì liệt kê tính năng rời rạc theo từng màn hình, tài liệu PRD bám sát **hành trình thực tế trong một nhà hàng** từ lúc khách bước vào bàn đến khi chủ quán tổng kết kinh doanh:

```mermaid
flowchart LR
    S1["1. Khám phá<br/>& Mở phiên"] --> S2["2. Duyệt Menu,<br/>AI & Đặt món"]
    S2 --> S3["3. Bếp KDS<br/>& Tồn kho"]
    S3 --> S4["4. Phục vụ,<br/>Gộp bàn & Yêu cầu"]
    S4 --> S5["5. Thanh toán<br/>& Đóng bàn"]
    S5 --> S6["6. Quản trị,<br/>AI & Gói Pro"]
```

| Giai đoạn | Business Rules (`BR-*`) | Trọng tâm nghiệp vụ |
|---|---|---|
| **1. Khám phá & Mở phiên (`STG-01`)** | `BR-01` → `BR-04` | Khách quét QR có xác thực mở đúng bàn không cần cài app; Nhân sự đăng nhập (lockout 5 lần / 15p, max 10 thiết bị); Chủ quán xác thực 2 lớp (OTP 6 số). |
| **2. Duyệt Menu & Đặt món (`STG-02`)** | `BR-05..08`, `BR-25..26`, `BR-29..30` | Xem món còn/hết, sàn giá ≥ `1.000 VND`, giờ mở cửa, AI gợi ý từ catalog sống (≤ 5 thẻ), gọi thêm nhiều đợt và gọi NV (6 lý do, 60s cooldown, max 3 mở). |
| **3. Bếp KDS & Tồn kho (`STG-03`)** | `BR-09..12`, `BR-32`, `BR-34..36` | KDS đơn hướng (Kanban / Nấu gom mẻ), cảnh báo quá 20p & dị ứng (`Never Downgrade CRITICAL`), giữ/trừ/hoàn kho BOM, AI định mức/COGS & AI đọc ảnh hóa đơn (≤ 50 dòng). |
| **4. Phục vụ & Hỗ trợ bàn (`STG-04`)** | `BR-13..15`, `BR-27..28`, `BR-34` | Sơ đồ bàn, đặt món hộ, gộp/hủy gộp bàn bảo toàn đơn & yêu cầu đang mở, đơn mang về, hàng đợi SLA 5p & khóa *Single-Claim*. |
| **5. Thanh toán & Đóng bàn (`STG-05`)** | `BR-16` → `BR-19` | **Ưu đãi nối tiếp** (Khuyến mãi tự động tính trước, Voucher kiểm tra & tính trên giá sau khuyến mãi), thuế/phí dịch vụ, đơn `0 VND`, thanh toán sớm, giữ chỗ voucher & đối soát VietQR. |
| **6. Quản trị & Mở rộng (`STG-06`)** | `BR-20..24`, `BR-31..33`, `BR-35..38` | Đồng bộ cấu hình tức thì, báo cáo doanh thu (`COMPLETED & PAID`), AI tóm tắt/combo/khuyến mãi, Cài đặt 7 tab hệ thống (+ 1 tab cá nhân), phân tầng gói `FREE` / `PRO` (dùng thử 14 ngày 1 lần). |

---

## 3. 4 Điều giúp bản PRD chặt chẽ (không viết chung chung)

Trong mỗi giai đoạn, BA không chỉ mô tả "luồng đẹp" mà làm rõ đủ 4 lớp:

1. **Phân quyền tách bạch cho 6 vai trò:**
   - Phục vụ được gộp bàn và đặt hộ, nhưng **không được chốt thu tiền**.
   - Đầu bếp được nhập/điều chỉnh tồn kho thực tế, nhưng **không được sửa công thức giá vốn hay xóa nguyên liệu**.
   - Chỉ Chủ quán (có 2FA) mới xem được báo cáo doanh thu chi tiết, đổi cấu hình hệ thống và quản lý gói thuê bao.
2. **Máy trạng thái rõ ràng:** Chốt chặt các bước chuyển hợp lệ của **Bàn ăn**, **Món tại Bếp** và **Yêu cầu hỗ trợ** — tránh trạng thái nhảy ngược hoặc bị bỏ lửng.
3. **Quy tắc nghiệp vụ minh bạch:** Mọi điều kiện áp voucher, tính tiền thối, bật/tắt tự thanh toán tại bàn hay giới hạn gói Free/Pro đều được định nghĩa thành quy tắc rõ ràng để cả đội hiểu thống nhất.
4. **Bao phủ các tình huống biên ngoài đời thực (Edge Cases):**
   - Khách bấm gửi đơn 2 lần khi Wi-Fi chập chờn → *không tạo đơn trùng*.
   - Hai nhân viên cùng bấm nhận 1 yêu cầu hỗ trợ bàn → *chỉ một người nhận thành công*.
   - Khách bấm gọi nhân viên liên tục → *chặn spam bằng thời gian chờ 60 giây, chống trùng lý do và tối đa 3 yêu cầu mở*.
   - Áp đồng thời Khuyến mãi tự động & Voucher (`BR-16`, `BR-17` · [Spec 014](./knowledge/05-specs/014-sequential-promotion-voucher-pricing/spec.md)) → *Khuyến mãi tự động tính trước trên Tạm tính; Voucher kiểm tra đơn tối thiểu và tính mức giảm trên Giá trị sau khuyến mãi* *(ví dụ minh họa trong `Spec 014` giả định 0% phí dịch vụ & 0% VAT: `557.000 → -55.700 (10%) → 501.300 → -451.170 (90%) → 50.130 VND`; hoặc E2E thật `TC-000-059`: `278.000 → 5.004 VND`)*.
   - Quản lý đổi giá món khi đang có khách ăn → *không làm sai lệch giá những món đã đặt trước đó*.
   - Gói Pro hết hạn → *hạ gói an toàn, giữ nguyên toàn bộ dữ liệu và thao tác kho/BOM thủ công đã có*.

---

## 4. Chuyển hóa PRD thành **36 User Stories (`US-001..036` · `108 AC`)** kiểm thử được

Sau khi PRD chốt xong bức tranh tổng thể (**`38 BR`**), bước **User Stories** tách nhỏ thành **`36 User Stories` (`P0: 13`, `P1: 15`, `P2: 8`)** và **`108` Acceptance Criteria** *(phân tầng kiểm thử QA: `P0: 48`, `P1: 38`, `P2: 22`)* độc lập gắn thẳng về tính năng PO và màn hình Design:

> **Là một** `[Vai trò]`, **tôi muốn** `[hành động cụ thể trên màn hình]`, **để** `[đạt giá trị nghiệp vụ]`.

Mỗi User Story luôn gắn **3 lớp tiêu chí chấp thuận (`Given / When / Then`)**:
- **Luồng chính (Happy Path):** Người dùng thao tác đúng thì kết quả ra sao.
- **Quy tắc nghiệp vụ (Business Rule):** Ràng buộc điều kiện, giới hạn hoặc tính toán cần thỏa.
- **Ngoại lệ & Trạng thái giao diện (Edge / UI State):** Lỗi nhập liệu, vượt quyền, mất mạng, danh sách rỗng hay trạng thái đang tải.

### Ví dụ minh họa thực tế — Gọi nhân viên tại bàn & Hàng đợi xử lý
- **Từ phía Khách hàng:** *Là một Thực khách, tôi muốn chọn nhanh lý do cần hỗ trợ (xin thêm chén đũa, gọi nước, hỗ trợ thanh toán...) ngay trên màn hình thực đơn để không phải đứng dậy vẫy nhân viên.*
  - **Given** phiên bàn đang mở → **When** chọn lý do và bấm gửi → **Then** yêu cầu xuất hiện ngay ở hàng đợi phục vụ và khách thấy trạng thái *Đang chờ*.
  - **Given** đã có yêu cầu cùng lý do đang chờ → **When** bấm gửi tiếp → **Then** hệ thống chặn spam và nhắc khách yêu cầu trước đó đang được xử lý.
- **Từ phía Phục vụ:** *Là một Nhân viên phục vụ, tôi muốn thấy hàng đợi yêu cầu bàn theo thời gian thực và bấm nhận xử lý để không bỏ sót bàn và không hai người cùng chạy ra một bàn.*
  - **Given** yêu cầu đang ở trạng thái *Đang chờ* → **When** nhân viên bấm *Nhận xử lý* → **Then** trạng thái chuyển *Đang xử lý*, khách thấy nhân viên đang tới, và người khác không nhận trùng được.

---

## 5. Truy vết xuyên suốt & Mở rộng linh hoạt

Mỗi mục trong PRD và User Stories đều nối thẳng về **tính năng của PO**, **màn hình của Design** và **bàn giao xuống System Design**. Nhờ mạch liên kết này:

- Khi mở rộng thêm các tính năng mới ở giai đoạn sau (*Gọi nhân viên tại bàn, bộ Trợ lý AI vận hành, Quét hóa đơn nhập kho bằng AI, Gói nâng cấp Pro*), nhóm chỉ cần bổ sung nối tiếp vào đúng User Stage tương ứng mà không làm rối cấu trúc cũ.
- Khi có chỉnh sửa thực tế lúc triển khai, nhóm đối chiếu lại đúng mã quy tắc và User Story để cập nhật đồng bộ.

---

## 6. Giá trị thực tế mang lại cho dự án

1. **Cả nhóm nói chung một ngôn ngữ:** PO, Designer, Developer và Tester đều nhìn vào cùng một bộ quy tắc (`38 BR`) và tiêu chí kiểm thử (`108 AC`).
2. **Chặn lỗi ngay từ khâu phân tích:** Các tình huống khó (trùng đơn, nhầm bàn ghép, lệch kho, ưu đãi nối tiếp, vượt quyền) được phát hiện và giải quyết trước khi viết code.
3. **Mở cổng `Gate 3` sang System Design & QA:** User Stories viết theo `Given / When / Then` giúp kỹ sư thiết kế kiến trúc chuẩn xác và giúp QA chuyển thẳng thành `108` test case chiều thuận (`TC-000-001..108`) với **0% tính năng mồ côi**.
