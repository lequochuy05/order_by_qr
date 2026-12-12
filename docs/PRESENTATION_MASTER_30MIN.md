# Thuyết Trình Tổng Quát Dự Án QROS (30 Phút)

> **Hành trình trọn vẹn từ Ý tưởng Sản phẩm đến Hiện thực hóa bằng Vibe Coding có kiểm soát**  
> **Dự án:** QROS — Hệ thống đặt món bằng QR & quản lý vận hành nhà hàng thông minh  
> **Phạm vi:** Product Owner (PO) → Design System & Prototype → Business Analysis (PRD & User Stories) → Vibe Coding có kiểm soát

---

## Điều phối thời lượng (Tổng: 30 phút)

| Mốc giờ | Thời lượng | Chặng trình bày | Mục tiêu chính |
|---|---:|---|---|
| `0:00 – 2:00` | **2 phút** | [Mở bài — Bức tranh tổng thể QROS](#mở-bài--bức-tranh-tổng-thể-qros-000--200) | Giới thiệu sản phẩm và mạch làm việc liền mạch giữa các vai trò |
| `2:00 – 8:00` | **6 phút** | [Phần 1 — PO: Bài toán, Tầm nhìn & Phạm vi](#phần-1--product-owner-bài-toán-tầm-nhìn--phạm-vi-200--800) | Trả lời *Tại sao làm? Làm cho ai? Khác biệt ở đâu?* |
| `8:00 – 14:00` | **6 phút** | [Phần 2 — Design System & Prototype](#phần-2--design-system--prototype-800--1400) | Giải quyết bài toán đa thiết bị, chống *AI Slop* & chuẩn hóa trải nghiệm |
| `14:00 – 20:00` | **6 phút** | [Phần 3 — BA: PRD theo User Stage & User Stories](#phần-3--business-analysis-prd--user-stories-1400--2000) | Cụ thể hóa quy tắc nghiệp vụ, tình huống biên & tiêu chí kiểm thử |
| `20:00 – 27:00` | **7 phút** | [Phần 4 — Vibe Coding có kiểm soát](#phần-4--vibe-coding-có-kiểm-soát-2000--2700) | Cách dùng AI tăng tốc dự án lớn mà vẫn giữ chặt kiến trúc & chất lượng |
| `27:00 – 30:00` | **3 phút** | [Phần 5 — Tổng kết, Bài học & Q&A](#phần-5--tổng-kết-bài-học--mở-hỏi-đáp-2700--3000) | 4 bài học cốt lõi và định hướng mở rộng |

---

## Mở bài — Bức tranh tổng thể QROS *(0:00 – 2:00)*

**QROS** là hệ thống quản lý và vận hành nhà hàng hợp nhất, lấy trải nghiệm **quét mã QR gọi món tại bàn** làm điểm chạm trung tâm, kết nối liền mạch toàn bộ 6 vai trò trong nhà hàng từ **Thực khách, Phục vụ, Bếp, Thu ngân** cho tới **Quản lý và Chủ quán**.

Điểm đặc biệt trong cách nhóm xây dựng QROS không chỉ nằm ở sản phẩm cuối cùng, mà ở **cách tổ chức quy trình làm việc liền mạch giữa các vai trò kết hợp cùng AI (Vibe Coding có kiểm soát)**:

```mermaid
flowchart LR
    PO["1. PO<br/>Bài toán & Định hướng"] --> DES["2. Design<br/>Design System & Prototype"]
    DES --> BA["3. BA<br/>PRD & User Stories"]
    BA --> SE["4. System Design<br/>Kiến trúc & Thiết kế"]
    SE --> VC["5. Vibe Coding (SDD)<br/>Spec → Code → Kiểm chứng"]
    VC -.->|"Đối chiếu & Duyệt cập nhật ngược"| DES
```

*Trong 30 phút tới, nhóm sẽ lần lượt đi qua trọn vẹn hành trình này — từ lúc định hình bài toán ở vai trò PO cho tới khi đưa AI vào lập trình một cách kỷ luật.*

---

## Phần 1 — Product Owner: Bài toán, Tầm nhìn & Phạm vi *(2:00 – 8:00)*

> *Tài liệu mở rộng:* [PRESENTATION_PO.md](./PRESENTATION_PO.md) · [docs/knowledge/01-po/](./knowledge/01-po/)

### 1.1 Bài toán thực tế trong nhà hàng truyền thống *(Why?)*
Ở phần lớn nhà hàng phục vụ tại bàn hiện nay, việc vận hành bằng menu giấy và ghi chép tay bộc lộ rõ 4 điểm đứt gãy vào giờ cao điểm:
- **Thực khách:** Chờ lâu để gọi món, dễ nhầm khẩu vị/topping, không biết món nào vừa hết và mất thời gian chờ thanh toán.
- **Nhân viên phục vụ:** Di chuyển liên tục chỉ để làm việc *"chuyển lời"* giữa bàn – bếp – thu ngân và rất dễ rối khi khách đi nhóm đông yêu cầu ghép bàn.
- **Khu vực Bếp:** Phiếu giấy dễ rách/ướt/thất lạc, khó gom các đơn trùng món để nấu chung một mẻ và không có cảnh báo món đã chờ quá lâu.
- **Thu ngân, Quản lý & Chủ quán:** Đối soát chuyển khoản thủ công bằng ảnh chụp màn hình, kiểm kê kho tốn nhiều giờ cuối ngày và thiếu góc nhìn dữ liệu tức thời để quản trị.

### 1.2 Tầm nhìn & 6 Nhóm người dùng mục tiêu *(Who?)*
QROS hướng tới mục tiêu biến mỗi bàn ăn thành một điểm chạm số **không cần cài ứng dụng, không cần đăng ký tài khoản**, nối thông suốt 6 vai trò:

```mermaid
flowchart TB
    ADM["Chủ nhà hàng (Admin)<br/>Tài chính minh bạch · Bảo mật 2 lớp · Gói dịch vụ"]
    MGR["Quản lý cửa hàng (Manager)<br/>Thực đơn tức thì · Định lượng kho · Hiệu suất ca"]
    CSH["Thu ngân (Cashier)<br/>Tính tiền nhanh · VietQR tự khớp · Đối soát ca"]
    CHF["Đầu bếp (Chef)<br/>Bếp KDS · Nấu gom mẻ · Cảnh báo trễ & dị ứng"]
    STF["Phục vụ sàn (Staff)<br/>Sơ đồ bàn · Gộp bàn · Hàng đợi hỗ trợ"]
    CUS["Thực khách tại bàn (Customer)<br/>Quét QR gọi món · Hỏi AI · Gọi nhân viên · Theo dõi live"]

    ADM --> MGR
    MGR --> CSH & CHF
    CSH & CHF --> STF
    STF --> CUS
```

### 1.3 Điểm khác biệt & Mô hình kinh doanh
So với các giải pháp quen thuộc (*POS phần cứng đắt đỏ, phần mềm bán lẻ phổ thông, sàn giao đồ ăn thu chiết khấu cao, hay menu PDF tĩnh*), QROS chọn 5 điểm khác biệt sát thực tế nhà hàng Việt Nam:
1. **Không ép cài app, không khóa cứng thiết bị** — tận dụng điện thoại khách và thiết bị có sẵn của quán.
2. **Gộp bàn nhóm đông trực tiếp** — nhiều bàn vật lý dùng chung một phiên phục vụ và một hóa đơn duy nhất.
3. **Bếp thông minh gắn liền kho nguyên liệu** — nấu gom theo mẻ, cảnh báo quá giờ & dị ứng, tự trừ kho theo công thức món.
4. **Thanh toán VietQR tự xác nhận** — tiền vào là đơn tự chốt và bàn tự giải phóng (hỗ trợ cả tự thanh toán tại bàn khi chủ quán cho phép).
5. **AI phục vụ đúng việc tốn công & dữ liệu 100% thuộc nhà hàng** — tư vấn món, cảnh báo dị ứng, quét ảnh hóa đơn nhập kho, gợi ý nhập hàng/combo và tóm tắt điều hành ca.

**Mô hình kinh doanh SaaS hai tầng:**
- **Gói Cơ bản (Free):** Đủ toàn bộ luồng bán hàng lõi và quản lý kho/công thức thủ công ở quy mô bàn & nhân sự cơ bản để quán dễ triển khai ngay.
- **Gói Nâng cao (Pro):** Dùng thử miễn phí rồi nâng cấp tự động qua VietQR — mở khóa trọn bộ Trợ lý AI và quy mô không giới hạn; khi hết hạn hạ gói an toàn mà không mất dữ liệu cũ.

### 1.4 Lộ trình sản phẩm & Bàn giao từ PO
- **4 giai đoạn phát triển:** *MVP (QR Menu – Bếp – Thanh toán cơ bản)* → *Vận hành cao điểm (Gộp bàn, nấu gom, trừ kho, hàng đợi hỗ trợ, bảo mật 2FA)* → *AI, Đa nền tảng & Gói Pro* → *Mở rộng chuỗi đa chi nhánh & Hóa đơn điện tử*.
- **Điểm bàn giao sang tầng sau:** PO chốt rõ **chân dung 6 vai trò**, **hành trình 6 giai đoạn** và **phạm vi tính năng** hoàn toàn bằng ngôn ngữ sản phẩm — làm nền duy nhất để Design và BA kế thừa.

---

## Phần 2 — Design System & Prototype *(8:00 – 14:00)*

> *Tài liệu mở rộng:* [PRESENTATION_DESIGN_SYSTEM.md](./PRESENTATION_DESIGN_SYSTEM.md) · [docs/knowledge/02-design/](./knowledge/02-design/)

### 2.1 Giải quyết bài toán đa thiết bị & chống *AI Slop*
Khi một sản phẩm chạy trên cả điện thoại thực khách, máy tính bảng phục vụ, màn hình bếp lớn và máy tính quản lý, việc thiết kế rời rạc hoặc để AI tự vẽ tự do rất dễ tạo ra **AI Slop** (màu sắc thiếu nhất quán, dày đặc chữ, quên các trạng thái lỗi/rỗng/mất mạng).

Nhóm chuẩn hóa **QROS Design System v4.0 (*Lyly Edition*)** theo **4 nguyên tắc**:
1. **Khoảng thở & Phân cấp rõ ràng:** Đọc lướt nắm ngay thông tin chính nhờ cỡ chữ có cấp bậc và nhãn trạng thái.
2. **Ấm áp, đặc trưng ẩm thực & chống AI Slop:** Nền kem ấm (`#FBF5E6`) làm nổi bật **hình ảnh món ăn thật** và **cảnh báo vận hành**, khóa chặt mọi khoảng cách, vùng chạm (`>= 44px`), CTA (`52px`) và bo góc (`12/20/28/999px`) theo quy chuẩn.
3. **Thích ứng theo vai trò (Role-Adaptive):** Cùng một nhận diện nhưng tối ưu riêng cách cầm và thao tác cho từng vị trí.
4. **Sáng / Tối hài hòa (*Dark Forest*):** Chế độ tối dùng bảng nền rừng đêm (`#102016` / `#162A1D`) kết hợp `--qros-forest-ink` (`#C3D62F`) dịu mắt cho ca tối và khu vực bếp, đảm bảo dễ đọc ở mọi môi trường ánh sáng.

### 2.2 Ngôn ngữ thị giác thống nhất
- **Bảng màu 8 token QROS:** **Xanh Rừng (`#17482A`)**, **Cam Lửa (`#C4471A`)**, **Chanh Vàng (`#C3D62F`)**, **Kem Ấm (`#FBF5E6`)**, **Trắng (`#FFFFFF`)**, **Mực Đậm (`#1C2A1B`)**, **Viền Kem (`#E8DFC8`)**, **Chữ Phụ (`#55624F`)** cùng họa tiết nền ẩm thực opacity 12%.
- **Màu trạng thái gắn trực tiếp vào nghiệp vụ nhà hàng:**

| Nhóm màu | Ý nghĩa vận hành | Ứng dụng trên giao diện |
|---|---|---|
| **Xanh Rừng / Chanh (`--qros-forest`, `--qros-lime`)** | Sẵn sàng / Hoàn tất | Bàn trống, món đã xong, hóa đơn đã thanh toán |
| **Vàng hổ phách (Warning)** | Đang chờ / Lưu ý | Bàn chờ thanh toán, món đang xử lý, tồn kho thấp |
| **Cam Lửa (`--qros-orange`, `--qros-soldout-bg`)** | CTA / Khẩn cấp / Hết món | Nút chính 52px, món quá giờ bếp, cảnh báo dị ứng, hết hàng, lỗi nhập liệu |
| **Xanh dương (Info)** | Trực tuyến / Phân loại | Đơn mang về (Takeaway), thanh toán VietQR |
| **Xanh Rừng + Chanh (Brand / AI)** | Thông minh / Nâng cao | Trợ lý AI, tóm tắt điều hành, nhãn gói Pro |

- **Hệ 3 font chữ viết:** **Anton** cho tiêu đề lớn & số KPI, **Lobster** cho điểm nhấn cảm xúc & chip lọc, **Montserrat** cho nội dung & bảng số thẳng cột (`tabular-nums`) không bị nhảy lệch; bo góc `12/20/28/999px` và chừa sẵn vùng an toàn cho màn hình tai thỏ di động.

### 2.3 Trải nghiệm thích ứng 6 vai trò & 5 Trạng thái bắt buộc
- **Khách hàng (Mobile 1 tay):** Ảnh món lớn, ngăn kéo chọn topping & giỏ hàng thuận ngón cái, theo dõi món live, gọi nhân viên & AI gọn nhẹ.
- **Phục vụ & Thu ngân (Tablet POS):** Sơ đồ bàn 4 màu rõ nét, gộp bàn ít bước, hàng đợi yêu cầu bàn sắp theo thời gian chờ, hộp thoại thanh toán số lớn dễ kiểm tra.
- **Đầu bếp (Màn hình ngang KDS):** Chữ lớn nhìn từ xa, 2 góc nhìn *Kanban* & *Nấu gom mẻ*, nút thao tác lớn, nổi bật cảnh báo quá giờ & dị ứng.
- **Quản lý & Chủ quán (Desktop):** Bảng dữ liệu thoáng, thẻ KPI, biểu đồ mượt, cài đặt theo tab mạch lạc, trang gói **Free / Pro** kèm hộp thoại nâng cấp nhất quán.

**Mọi màn hình trong bản mẫu đều phải có đủ 5 trạng thái thực tế** (kèm **Sáng/Tối** và **Song ngữ Việt – Anh**):
`Mặc định (Default)` · `Đang tải (Loading)` · `Rỗng dữ liệu (Empty)` · `Lỗi nhập liệu (Error)` · `Đồng bộ trực tiếp & Mất mạng (Live / Offline)`.

---

## Phần 3 — Business Analysis: PRD & User Stories *(14:00 – 20:00)*

> *Tài liệu mở rộng:* [PRESENTATION_PRD_USER_STORIES.md](./PRESENTATION_PRD_USER_STORIES.md) · [docs/knowledge/03-ba/](./knowledge/03-ba/)

### 3.1 Vai trò cầu nối & Nguyên tắc Input Gate kép
BA là mắt xích ngăn chặn tình trạng *PO nghĩ một đằng, Design vẽ một nẻo, Dev tự đoán logic*. Vì vậy nhóm áp dụng **2 chốt chặn** ở tầng BA:
- **Bắt buộc đọc đồng thời cả PO và Design:** Không viết yêu cầu khi thiếu bài toán từ PO hoặc thiếu bản đồ màn hình từ Design.
- **Thuần ngôn ngữ nghiệp vụ:** Chỉ tập trung vào *luồng xử lý, phân quyền, trạng thái, quy tắc và ngoại lệ* — không lẫn chi tiết lập trình hay tên bảng dữ liệu của kỹ sư.

### 3.2 PRD bám sát 6 Giai đoạn Người dùng (User Stages)

```mermaid
flowchart LR
    S1["1. Khám phá<br/>& Mở phiên"] --> S2["2. Duyệt Menu,<br/>AI & Đặt món"]
    S2 --> S3["3. Bếp KDS<br/>& Tồn kho"]
    S3 --> S4["4. Phục vụ,<br/>Gộp bàn & Yêu cầu"]
    S4 --> S5["5. Thanh toán<br/>& Đóng bàn"]
    S5 --> S6["6. Quản trị,<br/>AI & Gói Pro"]
```

Thay vì mô tả chung chung, mỗi giai đoạn trong PRD được làm rõ bằng **4 lớp kiểm soát**:
1. **Phân quyền tách bạch 6 vai trò:** Phục vụ không được thu tiền; Bếp được nhập/điều chỉnh kho nhưng không được sửa công thức giá vốn hay xóa nguyên liệu; Chủ quán (kèm 2FA) độc quyền báo cáo doanh thu chi tiết, cấu hình hệ thống và gói thuê bao.
2. **Máy trạng thái chặt chẽ:** Khóa các bước chuyển hợp lệ cho *Bàn ăn*, *Món tại Bếp* và *Yêu cầu hỗ trợ bàn*.
3. **Quy tắc nghiệp vụ cụ thể:** Điều kiện áp voucher, tính tiền thối, bật/tắt tự thanh toán tại bàn, ranh giới tính năng gói Free/Pro.
4. **Bao phủ các tình huống biên đời thực (Edge Cases):**
   - Khách bấm gửi đơn 2 lần lúc mạng chập chờn → *không tạo đơn trùng*.
   - Hai nhân viên cùng bấm nhận 1 yêu cầu bàn → *chỉ một người nhận thành công*.
   - Khách bấm gọi nhân viên liên tục → *chặn spam theo lý do và thời gian chờ*.
   - Quản lý đổi giá món khi đang có bàn ăn → *không làm đổi giá món đã đặt trước đó*.
   - Gói Pro hết hạn → *hạ gói an toàn, giữ nguyên toàn bộ dữ liệu và thao tác kho thủ công*.

### 3.3 Chuyển hóa thành User Stories kiểm thử được (`Given / When / Then`)
Từ bức tranh tổng thể của PRD, BA tách thành từng **User Story** độc lập gắn thẳng về tính năng PO và màn hình Design, mỗi story gồm đủ 3 lớp tiêu chí kiểm thử: **Luồng chính (Happy Path)** · **Quy tắc nghiệp vụ (Business Rule)** · **Ngoại lệ & Trạng thái giao diện (Edge / UI State)**.

**Ví dụ minh họa trực tiếp — Tính năng Gọi nhân viên tại bàn & Hàng đợi xử lý:**
- *Khách hàng:* Chọn nhanh lý do hỗ trợ (*Thêm nước, Chén đũa, Dọn bàn, Thanh toán...*) ngay trên màn hình thực đơn → **Given** bàn đang mở, **When** bấm gửi → **Then** yêu cầu hiện ngay ở hàng đợi phục vụ; nếu bấm trùng cùng lý do đang chờ → hệ thống chặn spam và nhắc khách.
- *Nhân viên phục vụ:* Xem hàng đợi sắp theo thời gian chờ → **Given** yêu cầu *Đang chờ*, **When** bấm *Nhận xử lý* → **Then** khách thấy nhân viên đang tới và nhân viên khác không bấm nhận trùng được.

---

## Phần 4 — Vibe Coding có kiểm soát *(20:00 – 27:00)*

> *Tài liệu mở rộng:* [PRESENTATION_VIBE_CODING.md](./PRESENTATION_VIBE_CODING.md) · [KNOWLEDGE_HUB.md](./knowledge/KNOWLEDGE_HUB.md)

### 4.1 Cú vấp của "Vibe Coding tự do"
Ở giai đoạn đầu, việc prompt trực tiếp cho AI tạo cảm giác cực nhanh, nhưng khi dự án mở rộng sang nhiều vai trò và luồng nghiệp vụ liên kết nhau, cách làm tự do lập tức gặp 3 rào cản: **giao diện rời rạc (*AI slop*)**, **AI mất ngữ cảnh qua từng phiên chat**, và **ảo giác "đã xong"** khiến code và tài liệu nhanh chóng trôi lệch nhau.

Nhóm nhận ra: **muốn Vibe Coding đi đường dài ở dự án thật, phải đặt AI vào một bộ khung kiểm soát (Harness)** gồm **3 mảnh ghép**:

```mermaid
flowchart LR
    A["1. Bộ não chung<br/>(Knowledge + Skills + Rules)"] --> B["2. Đi từng bước có duyệt<br/>(Spec → Plan → Tasks → Code)"]
    B --> C["3. Hàng rào kiểm chứng<br/>(Test tự động + Review)"]
    C -.->|"Đề xuất cập nhật ngược (Con người duyệt)"| A
```

### 4.2 Ba mảnh ghép kiểm soát AI trong QROS

1. **Bộ não chung & Ranh giới rõ ràng:**
   - Gom toàn bộ tài liệu về **một nguồn chân lý duy nhất** (`docs/knowledge/`) đi theo chiều thuận `PO → Design → BA → System Design → Code`.
   - Đóng gói quy trình thành các **Skills theo từng vai trò** và các **quy tắc tự nạp theo khu vực code** (`AGENTS.md` & `.agents/rules/`) — AI chạm tới phần nào tự đọc đúng chuẩn phần đó, không phải nhắc lại dài dòng trong mỗi lần chat.
2. **Làm việc theo Spec thay vì "Prompt bừa":**
   - Trước khi viết code tính năng mới, AI phải chốt rõ **Làm gì (`spec`) → Sửa ở đâu (`plan`) → Chia từng bước (`tasks`)** và **dừng chờ con người duyệt**.
   - **Linh hoạt nhưng an toàn:** Việc nhỏ (sửa style, bug vặt) đi **đường nhẹ (Fast Track)**; nhưng tính năng mới hoặc vùng nhạy cảm (*đăng nhập, phân quyền, thanh toán, kho*) **bắt buộc đi đủ quy trình**.
   - **Sync-Back có kiểm duyệt:** Khi triển khai xong có phát sinh thay đổi, AI chỉ **đề xuất điểm cần sửa ngược lại vào tài liệu**; **con người duyệt** rồi mới ghi để bảo vệ nguồn chân lý.
3. **Không tin lời AI — tin vào hàng rào kiểm chứng:**
   - Tự động kiểm tra kiến trúc, quy chuẩn ngôn ngữ, định dạng code, test logic gắn liền từng bước và soi giao diện thực tế đa thiết bị; con người giữ chốt duyệt cuối cho bảo mật và trải nghiệm.

### 4.3 Minh họa thực tế: Một tính năng mới đi trọn vòng đời như thế nào?
Khi nhóm bổ sung các tính năng mới ở giai đoạn sau — như **Gọi nhân viên tại bàn**, **Bộ Trợ lý AI vận hành** hay **Gói nâng cấp Pro** — thay vì bảo AI "code thẳng luôn", nhóm chạy trọn chiều thuận:
`PO bổ sung nhu cầu & phạm vi` → `Design cập nhật màn hình & trạng thái UI` → `BA chốt quy tắc & User Stories` → `System Design chốt phương án` → `AI lập Spec / Plan / Tasks chờ duyệt` → `Sinh code kèm test từng bước` → `Duyệt cập nhật ngược vào Knowledge Hub`.

| Khía cạnh | Trước (Prompt tự do) | Sau (Vibe Coding có khung kiểm soát) |
|---|---|---|
| **Ra lệnh cho AI** | Prompt dài, phải giải thích lại ngữ cảnh mỗi lần chat | Prompt ngắn — AI tự đọc ngữ cảnh từ Knowledge Hub & Rules |
| **Giao diện (UI/UX)** | Dễ lệch màu, thiếu trạng thái phụ (*AI slop*) | Đồng bộ theo Design System, đủ Sáng/Tối & Song ngữ |
| **Mở rộng tính năng lớn** | Dễ phá luồng cũ, khó kiểm soát phạm vi | Thêm tính năng lớn mượt mà, không vỡ kiến trúc cũ |
| **Tài liệu & Code** | Nhanh chóng lệch nhau sau vài lần sửa | Luôn có bước đối chiếu và duyệt đồng bộ ngược |

---

## Phần 5 — Tổng kết, Bài học & Mở Hỏi Đáp *(27:00 – 30:00)*

### 4 Bài học cốt lõi nhóm rút ra
1. **Hiểu đúng bài toán quan trọng hơn viết code nhanh:** Làm kỹ từ tầng PO, Design đến BA giúp loại bỏ phần lớn lỗi nghiệp vụ và giao diện trước khi tốn công lập trình.
2. **Ngữ cảnh càng sạch và tách đúng vai trò, AI làm việc càng chính xác:** Giữ ranh giới rõ giữa ngôn ngữ sản phẩm, ngôn ngữ thiết kế, ngôn ngữ nghiệp vụ và kỹ thuật giúp cả người lẫn AI không bị nhiễu.
3. **Vibe Coding không phải là thả lỏng — càng dùng AI nhiều, Harness càng phải chặt:** Tốc độ của AI chỉ thực sự có giá trị khi đi kèm quy trình duyệt trước khi code và hàng rào kiểm chứng tự động.
4. **Vai trò của kỹ sư phần mềm đang nâng cấp:** Từ người tự gõ từng dòng mã lặp lại thành **người định hình bài toán, thiết kế hệ thống ràng buộc và kiểm duyệt chất lượng cuối cùng**.

---

## Gợi ý chuẩn bị Q&A theo từng chặng

- **Nếu hỏi về PO:** *Vì sao chọn mô hình Free / Pro thay vì thu phí ngay từ đầu?* → Để nhà hàng nhỏ dễ dùng thử trọn luồng bán hàng lõi và quản lý kho thủ công không rào cản; chỉ khi cần AI tiết kiệm công vận hành hoặc mở rộng quy mô mới nâng cấp Pro, và hết hạn vẫn giữ nguyên dữ liệu.
- **Nếu hỏi về Design:** *Làm sao tránh AI slop khi dựng nhiều màn hình cho 6 vai trò?* → Khóa từ gốc bằng bộ Design System 2 tầng, 5 màu trạng thái cố định, hệ chữ tiếng Việt chuẩn và bắt buộc đủ 5 trạng thái UI thực tế ở mọi màn hình.
- **Nếu hỏi về BA:** *Làm sao đảm bảo BA không bịa luồng lệch với PO và Design?* → Nhờ Input Gate kép (bắt buộc đọc đủ PO + Design) và mạch mã truy vết nối trực tiếp từng User Story về đúng tính năng PO và màn hình Design.
- **Nếu hỏi về Vibe Coding:** *Làm đủ 5 tầng và lập Spec trước khi code có bị chậm không?* → Khung chỉ dựng 1 lần nhưng dùng cho toàn bộ các tính năng về sau; việc nhỏ đã có đường nhẹ (*Fast Track*), còn tính năng lớn và vùng nhạy cảm (bảo mật, thanh toán, kho) đi đủ quy trình lại giúp tiết kiệm rất nhiều thời gian sửa lỗi vặt.
