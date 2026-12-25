# Trình Bày Phần PO: Định Hướng Sản Phẩm QROS

> **Vai trò:** Product Owner — Khám phá bài toán, định vị thị trường, chân dung người dùng, tầm nhìn và phạm vi sản phẩm  
> **Nguồn tài liệu gốc:** [docs/knowledge/01-po/](./knowledge/01-po/) *(10 tài liệu Product Discovery, gồm `opportunity-backlog.md` & `VAL-01..04`)*

---

## 1. Bài toán thực tế cần giải quyết (Why?)

Ở hầu hết nhà hàng, quán ăn phục vụ tại bàn hiện nay, quy trình vận hành truyền thống vẫn dựa trên **menu giấy, ghi chép tay và truyền tin thủ công**. Vào giờ cao điểm, mô hình này đứt gãy ở cả 4 mắt xích:

- **Thực khách:** Chờ lâu để nhận menu, chờ gọi món, dễ nhận sai khẩu vị/topping, không biết món nào vừa hết và phải chờ thanh toán.
- **Nhân viên phục vụ:** Di chuyển liên tục chỉ để làm việc *"chuyển lời"* (đưa menu, mang phiếu, nhắc bếp, xin bill) và rất dễ nhầm khi khách đi nhóm đông yêu cầu ghép bàn.
- **Khu vực Bếp:** Phiếu giấy dễ ướt/rách/thất lạc, không nhìn thấy các đơn trùng món để gom nấu chung một mẻ, và không có cảnh báo món đã chờ quá lâu.
- **Thu ngân, Quản lý & Chủ quán:** Đối soát chuyển khoản thủ công bằng ảnh chụp màn hình, kiểm kê kho tốn nhiều giờ cuối ngày, khó kiểm soát thất thoát nguyên liệu và thiếu dữ liệu tức thời để ra quyết định.

> **Gốc rễ vấn đề:** Không phải do nhân viên yếu, mà vì thiếu một **nền tảng vận hành hợp nhất theo thời gian thực** nối liền *Thực khách – Phục vụ – Bếp – Thu ngân – Kho*.  
> *(Lưu ý minh bạch: chưa có số liệu baseline định lượng thực địa; toàn bộ giả thuyết vấn đề `VAL-01..04` sẽ được đo đạc và xác thực trong đợt triển khai pilot tại quán thật.)*

---

## 2. Tầm nhìn & Định vị QROS (Vision)

**QROS (Smart QR Order & Restaurant Operating System)** không chỉ là công cụ tạo mã QR xem thực đơn, mà là **hệ điều hành vận hành nhà hàng tinh gọn**:

- **Không cài app — Không rào cản đăng nhập:** Thực khách chỉ cần quét mã QR tại bàn là xem thực đơn trực quan, gọi món, gọi nhân viên hỗ trợ và theo dõi tiến độ ngay trên điện thoại.
- **Vận hành sàn & bếp nhịp nhàng:** Bỏ hoàn toàn phiếu giấy; đồng bộ sơ đồ bàn, gộp bàn nhóm đông, đơn mang về và màn hình bếp nấu gom theo mẻ.
- **Tài chính minh bạch & AI thực dụng:** Tự động đối soát thanh toán VietQR, tự trừ nguyên liệu theo công thức món và ứng dụng AI trực tiếp vào các việc tốn công nhất (tư vấn món, cảnh báo dị ứng, quét ảnh hóa đơn nhập kho, gợi ý nhập hàng, tóm tắt ca & đề xuất combo).

**Thước đo thành công cốt lõi (*Perfect Table Journey*):** Mỗi lượt bàn đi trọn vẹn từ lúc quét QR đến khi gọi món nhanh, nhận đúng món không bị trễ, gộp bàn không nhầm hóa đơn và thanh toán gọn nhẹ trong vài chục giây.

---

## 3. 6 Nhóm người dùng mục tiêu (Personas)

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

| Vai trò | Nỗi đau lớn nhất | Giá trị nhận được từ QROS |
|---|---|---|
| **Thực khách** | Chờ vẫy nhân viên, nhận sai ghi chú, chờ bill lâu | Chủ động xem menu còn/hết, hỏi AI chọn món, gọi thêm nhiều đợt, gọi hỗ trợ 1 chạm và thanh toán nhanh |
| **Nhân viên phục vụ** | Chạy bàn kiệt sức, dễ nhầm khi ghép bàn | Giảm di chuyển ghi chép, nhìn rõ trạng thái bàn, gộp bàn gọn gàng và xử lý hàng đợi yêu cầu không sót bàn |
| **Đầu bếp** | Mất phiếu giấy, nấu lẻ từng đơn, sót ghi chú dị ứng | Màn hình bếp rõ ràng, gom mẻ nấu nhanh, cảnh báo món quá giờ & dị ứng, nhập kho nhanh từ ảnh hóa đơn |
| **Thu ngân** | Dễ nhầm tiền thối, soi ảnh chuyển khoản mệt | Tự tính tiền thối, tự động chốt VietQR khi tiền vào tài khoản, kiểm soát voucher chặt và đối soát cuối ca |
| **Quản lý** | Sửa menu chậm, kiểm kê kho mất hàng giờ | Đổi giá/món hiển thị ngay, kiểm soát kho theo công thức & giá vốn, nhận gợi ý combo/nhập hàng từ AI |
| **Chủ nhà hàng** | Lo thất thoát dòng tiền & nguyên liệu | Nắm sức khỏe kinh doanh tức thì, nhận tóm tắt điều hành & dự báo AI, bảo mật tài khoản tối đa bằng 2FA |

---

## 4. Lợi thế khác biệt trên thị trường (Market Positioning)

So với 4 nhóm giải pháp phổ biến hiện nay (**POS chuyên dụng đắt đỏ**, **phần mềm bán hàng phổ thông**, **đặt tại bàn qua sàn giao đồ ăn thu chiết khấu cao**, và **menu giấy / QR PDF tĩnh**), QROS tạo khác biệt rõ rệt ở **5 điểm**:

1. **Không ép cài app, không khóa cứng thiết bị:** Chạy ngay trên điện thoại khách và tận dụng điện thoại/tablet sẵn có của quán.
2. **Giải quyết trọn vẹn văn hóa "Gộp bàn nhóm đông":** Nhiều bàn vật lý dùng chung một phiên phục vụ và một hóa đơn, không phải tạo bàn ảo rối rắm.
3. **Bếp thông minh & Kho gắn liền nhau:** Nấu gom theo mẻ, cảnh báo quá giờ, tự giữ/trừ nguyên liệu theo công thức và cảnh báo sắp hết hàng.
4. **Thanh toán VietQR tự xác nhận (kèm tự thanh toán tại bàn):** Tiền vào là đơn tự chốt và bàn tự giải phóng, không cần chụp màn hình đối soát.
5. **AI gắn trực tiếp vào vận hành hàng ngày:** Giải quyết đúng việc tốn sức của khách, bếp và quản lý — đi kèm **nhà hàng toàn quyền kiểm soát & xuất dữ liệu**.

---

## 5. Mô hình kinh doanh & Dòng chảy dịch vụ (Blueprint)

### Mô hình kinh doanh SaaS hai tầng rõ ràng
- **Gói Cơ bản (Free):** Đáp ứng trọn vẹn luồng bán hàng cốt lõi (QR gọi món, Bếp KDS, Sơ đồ bàn, Mang về, Thu ngân & Quản lý kho/định lượng BOM thủ công) với hạn mức tối đa **10 bàn hoạt động** và **5 tài khoản nhân sự hoạt động** để quán dễ dùng thử và triển khai ngay.
- **Gói Nâng cao (Pro):** Dùng thử miễn phí **14 ngày (tối đa 1 lần duy nhất)** rồi nâng cấp tự động qua VietQR — mở khóa **trọn bộ Trợ lý AI** (khách hàng + vận hành bếp/kho/quản lý) và **không giới hạn quy mô bàn & nhân sự**. Khi hết hạn, hạ gói an toàn mà không mất dữ liệu cũ.

### Dòng chảy dịch vụ khép kín (Service Blueprint)

```mermaid
flowchart LR
    B1["Vào bàn & Quét QR<br/>Mở đúng phiên bàn"] --> B2["Chọn món / Hỏi AI /<br/>Gọi nhân viên / Gộp bàn"]
    B2 --> B3["Bếp KDS chế biến<br/>Gom mẻ · Trừ kho BOM"]
    B3 --> B4["Phục vụ trả món<br/>& Xử lý yêu cầu bàn"]
    B4 --> B5["Thanh toán & Rời bàn<br/>Giải phóng bàn · Báo cáo AI"]
```

---

## 6. Phạm vi sản phẩm & Lộ trình phát triển (Scope & Roadmap)

Toàn bộ sản phẩm được gom thành **6 Epics / 38 tính năng (`F1.1` → `F6.8`)** phân tầng ưu tiên phát hành (`P0 / P1 / P2`) và triển khai tăng trưởng qua **4 giai đoạn** ([roadmap.md](./knowledge/01-po/roadmap.md)):

1. **Phase 1 — First Usable Scope / MVP *(Giai đoạn 1)*:** Quét QR gọi món tại bàn, bếp KDS 3 trạng thái, sơ đồ bàn, thanh toán tiền mặt/VietQR và quản trị thực đơn.
2. **Phase 2 — Operational Hardening *(Giai đoạn 2)*:** Gộp/tách bàn nhóm đông, nấu gom mẻ & cảnh báo quá giờ 20 phút, trừ kho tự động theo BOM, đơn mang về, hàng đợi gọi nhân viên, voucher & bảo mật 2FA OTP.
3. **Phase 3 — AI Intelligence, Experience Polish & Multi-Platform *(Giai đoạn 3)*:** Bộ Trợ lý AI đa vai trò (đặt món từ chat, cảnh báo dị ứng, quét hóa đơn nhập kho, gợi ý nhập hàng/combo/giá vốn, tóm tắt điều hành), tự thanh toán tại bàn, nhận diện giao diện đồng nhất, song ngữ Việt–Anh, sáng/tối, app di động và mô hình gói **Free / Pro**.
4. **Phase 4 — Enterprise Scale *(Giai đoạn 4 · Định hướng tương lai)*:** Quản trị đa chi nhánh, hóa đơn điện tử (e-Invoice), chăm sóc khách hàng thân thiết (Loyalty CRM) và đặt hàng NCC tự động.

---

## 7. Bàn giao từ PO sang Design & BA (`Gate 1`)

Kết thúc giai đoạn PO, nhóm chốt **4 đầu ra cốt lõi** (*100% ngôn ngữ sản phẩm, 0 thuật ngữ kỹ thuật/SQL/API*) làm nền tảng duy nhất cho các bước tiếp theo:
- **Bài toán & Cơ hội (`Opportunity Backlog` + `Product Opportunity Canvas`):** Chọn `OPP-01` làm sản phẩm QROS.
- **Chân dung 6 nhóm người dùng (`PER-01..06`):** Kèm Empathy Map & bối cảnh sử dụng thực tế của từng vai trò.
- **Hành trình trải nghiệm 6 giai đoạn (`STG-01..06`):** Xuyên suốt vòng đời một bữa ăn tại nhà hàng trên Service Blueprint.
- **Danh mục 6 Epics / 38 tính năng (`F1.1..F6.8`), phân tầng `P0/P1/P2` & Roadmap 4 giai đoạn** — để **Design** dựng đúng 28 màn hình cần thiết (`Gate 1`) và **BA** phân tích chi tiết quy tắc, User Stories mà không bị lệch định hướng sản phẩm.
