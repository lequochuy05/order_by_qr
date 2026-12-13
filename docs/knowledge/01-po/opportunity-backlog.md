# Opportunity Backlog & Initial Product Opportunity Canvas

> **Mô-đun:** `opportunity-backlog.md`  
> **Giai đoạn:** Discover & Validate (`01-po` · Tuần 1)  
> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Nhóm thực hiện:** Alpha Team

---

## 1. Opportunity Backlog (Danh sách ≥ 3 Vấn đề & Cơ hội Ứng viên)

Trước khi chốt định hướng xây dựng **QROS**, Product Owner rà soát **4 bài toán/cơ hội ứng viên** nổi bật trong vận hành ngành F&B quy mô vừa và nhỏ (20–50 bàn) tại Việt Nam, sau đó đánh giá dựa trên mức độ cấp thiết của nỗi đau (*Pain Severity*), tác động kinh doanh (*Business Impact*), tính khả thi xây dựng gói sản phẩm cốt lõi từ MVP tới hoàn chỉnh vận hành (*Delivery Feasibility — khớp Phase 1–3 trong `roadmap.md`*) và khả năng tạo khác biệt so với giải pháp hiện có (*Differentiation*).

### 1.1 Bảng so sánh & chấm điểm Candidate Problems

| Mã | Vấn đề / Cơ hội ứng viên | Nhóm gặp nỗi đau chính | Mức độ đau & Tần suất | Tác động kinh doanh | Khả thi triển khai (MVP → Phase 3) | Khác biệt thị trường | Quyết định |
|---|---|---|---|---|---|---|---|
| **`OPP-01`** | **Tắc nghẽn gọi món tại bàn, đứt gãy thông tin Bàn – Bếp – Thu ngân và thất thoát kho nguyên liệu vào giờ cao điểm** *(mô hình quán ăn / nhà hàng 20–50 bàn)* | Thực khách (`PER-01`), Phục vụ (`PER-02`), Bếp (`PER-03`), Thu ngân (`PER-04`), Quản lý (`PER-05`), Chủ quán (`PER-06`) | **Rất cao (5/5)** — Xảy ra hàng ngày ở cả 2 khung giờ ăn chính | **Rất cao (5/5)** — Tăng vòng quay bàn, giảm sai sót & thất thoát giá vốn, minh bạch dòng tiền VietQR | **Cao (4.5/5)** — Đóng gói được luồng lõi từ quét QR → bếp → kho → thanh toán ngay từ MVP & mở rộng tới AI/SaaS | **Cao (4.5/5)** — Không cần cài app, xử lý được gộp bàn, nấu gom, định lượng BOM & trợ lý AI | **✅ CHỌN LÀM DỰ ÁN CHÍNH (QROS)** |
| **`OPP-02`** | **Quản lý chuỗi cung ứng, điều chuyển kho liên chi nhánh & đặt hàng nhà cung cấp (NCC) tự động** | Chủ chuỗi F&B đa chi nhánh, Quản lý kho tổng | **Trung bình (3/5)** — Chủ yếu phát sinh ở chuỗi từ 5+ điểm bán trở lên | **Cao (4/5)** — Tối ưu tồn kho chuỗi & đàm phán NCC | **Thấp (2/5)** — Phụ thuộc quy trình kế toán & hợp đồng từng NCC, vượt quá phạm vi MVP & Phase 1–3 | **Trung bình (3/5)** — Đã có nhiều phần mềm ERP chuỗi lớn giải quyết | **⏸️ HOÃN — Đưa về Phase 4 (Enterprise)** *(xem `roadmap.md`)* |
| **`OPP-03`** | **Ứng dụng đặt bàn trước & giao đồ ăn tận nơi cạnh tranh trực tiếp với sàn giao đồ ăn** | Thực khách đặt đồ ăn từ xa, Bộ phận marketing quán | **Thấp – TB (2.5/5)** — Thực khách đã quen dùng GrabFood / ShopeeFood | **Trung bình (3/5)** — Tốn chi phí thu hút người dùng mới cài app | **Trung bình (3/5)** — Bài toán vận chuyển & thanh khoản 2 chiều rất nặng | **Thấp (1.5/5)** — Không thể cạnh tranh hệ sinh thái shipper của sàn lớn | **❌ LOẠI (Out-of-Scope)** *(xem `project-intake.md`)* |
| **`OPP-04`** | **Hệ thống chấm công nhân sự, tính lương ca & kê khai hóa đơn điện tử thuế** | Bộ phận kế toán, Nhân sự nhà hàng | **Trung bình (3/5)** — Xử lý định kỳ cuối tháng / mỗi hóa đơn xuất đỏ | **Trung bình (3/5)** — Tuân thủ quy định thuế & nhân sự | **Thấp (2/5)** — Ràng buộc pháp lý hóa đơn điện tử & quy định thuế đặc thù từng đơn vị | **Thấp (2/5)** — Thị trường đã bão hòa giải pháp kế toán/hóa đơn điện tử chuyên biệt | **❌ LOẠI / Tích hợp ngoài về sau** |

### 1.2 Lý do lựa chọn `OPP-01` (QROS)
1. **Đau thật và xảy ra liên tục mỗi ngày:** Theo kịch bản tham chiếu, 68% đơn hàng dồn vào giờ cao điểm khiến việc chờ gọi món (9–15 phút), sai ghi chú topping (4.8% đơn) và thất thoát nguyên liệu (~3.2% giá vốn) ảnh hưởng trực tiếp tới trải nghiệm khách và biên lợi nhuận quán ngay lập tức.
2. **Giải quyết được tận gốc thay vì chắp vá:** Các ứng viên như `OPP-03` (giao đồ ăn) hay `OPP-04` (chấm công/thuế) là thị trường đã có người dẫn đầu, còn `OPP-02` (chuỗi cung ứng) chỉ có ý nghĩa khi điểm bán đơn lẻ đã số hóa xong. Chọn `OPP-01` giúp giải trọn vẹn vòng đời một bàn ăn (*Perfect Table Journey*).
3. **Phù hợp mô hình kinh doanh SaaS 2 tầng (`FREE` → `PRO`):** Quán nhỏ dễ tiếp cận gói miễn phí cho vận hành lõi và sẵn sàng nâng cấp lên gói trả phí khi có nhu cầu tự động hóa bằng trợ lý AI và mở rộng quy mô bàn/nhân sự.

---

## 2. Initial Product Opportunity Canvas (QROS)

Khung tổng hợp cơ hội sản phẩm ở thời điểm khởi động Discovery (căn chỉnh từ [project-intake.md](./project-intake.md), [problem.md](./problem.md), [vision.md](./vision.md), [market.md](./market.md), [personas.md](./personas.md) và [blueprint.md](./blueprint.md)):

| 1. Vấn đề (Problem) | 2. Giải pháp (Solution Idea) | 3. Nhóm người dùng mục tiêu (Users & Customers) |
|---|---|---|
| - Khách chờ menu & gọi phục vụ lâu vào giờ cao điểm (9–15 phút).<br/>- Nhân viên chạy bàn quá tải, ghi sai tùy chọn/ghi chú (4.8% đơn).<br/>- Bếp dùng phiếu giấy dễ thất lạc/rách, thiếu cảnh báo món trễ > 20 phút (8.4%).<br/>- Thu ngân đối soát tiền mặt & ảnh chuyển khoản thủ công dễ lệch két.<br/>- Chủ quán thiếu công cụ trừ kho theo định lượng (BOM) nên thất thoát ~3.2% giá vốn. | Nền tảng vận hành nhà hàng hợp nhất **Zero-Install QR Ordering & Realtime Kitchen/Billing**:<br/>- Thực khách quét QR bảo mật trên bàn để xem menu, chọn topping, gọi nhân viên, tự thanh toán VietQR.<br/>- Phục vụ quản lý sơ đồ bàn, gộp/tách bàn nhóm đông, nhận hàng đợi yêu cầu bàn.<br/>- Bếp dùng KDS 3 trạng thái, nấu gom mẻ, cảnh báo trễ giờ & báo hết món tức thì.<br/>- Tự động giữ/trừ kho theo định lượng BOM, khuyến mãi theo khung giờ, voucher nối tiếp & bộ trợ lý AI đa vai trò. | **Khách trả tiền (Buyers):** Chủ quán / Quản lý nhà hàng quy mô 20–50 bàn (`PER-06`, `PER-05`).<br/><br/>**Người dùng cuối hàng ngày:**<br/>- Thực khách tại bàn (`PER-01`)<br/>- Nhân viên phục vụ (`PER-02`)<br/>- Đầu bếp / Bar (`PER-03`)<br/>- Thu ngân (`PER-04`) |

| 4. Giải pháp thay thế hiện tại (Alternatives) | 5. Chiến lược tiếp cận (Adoption Strategy) | 6. Chỉ số giá trị cho người dùng (User Value Metrics) |
|---|---|---|
| - **Ghi giấy + máy tính tiền truyền thống:** rẻ nhưng vỡ trận giờ cao điểm.<br/>- **Menu QR tĩnh (PDF/ảnh/Zalo):** chỉ xem được món, vẫn phải gọi nhân viên ghi tay.<br/>- **App đặt món yêu cầu tải ứng dụng:** thực khách ngại cài đặt.<br/>- **POS truyền thống giá cao:** phụ thuộc phần cứng chuyên dụng, thiếu đồng bộ KDS – BOM – AI gọn nhẹ. | - **Không rào cản cho khách:** Quét là gọi ngay trên trình duyệt, không bắt đăng nhập hay tải app.<br/>- **Freemium SaaS:** Dùng miễn phí ngay vận hành lõi (tối đa giới hạn Free) + dùng thử **PRO 14 ngày**; mở khóa AI Suite & hạn mức cao hơn qua thanh toán VietQR tự động.<br/>- **Triển khai không tốn phần cứng đặc thù:** Nhân sự & bếp dùng ngay điện thoại/tablet/laptop sẵn có. | - Thời gian từ quét QR tới gửi xong đơn **< 90 giây**.<br/>- Độ trễ đồng bộ đơn từ bàn xuống bếp **< 1 giây**.<br/>- Tỷ lệ món trễ > 20 phút giảm từ **8.4% xuống < 1.2%**.<br/>- **0%** sai lệch hóa đơn khi gộp bàn hoặc nhiều người gọi cùng lúc.<br/>- Nhân viên mới thao tác thành thạo sau **5–10 phút**. |

| 7. Mục tiêu & Kết quả kinh doanh (Business Goal & Expected Outcome) | 8. Thử thách & Rủi ro chính (Business Challenges & Risks) | 9. Ràng buộc & Phạm vi (Constraints & Boundaries) |
|---|---|---|
| - **North Star Metric:** Tỷ lệ Phiên Phục vụ Hoàn hảo (*Perfect Table Journey Rate — PTJR* ≥ 95%).<br/>- Giảm **≥ 50%** công ghi chép/di chuyển của phục vụ.<br/>- Tăng **15–25%** tốc độ xoay vòng bàn giờ cao điểm.<br/>- Nâng giá trị đơn trung bình (**AOV**) nhờ AI gợi ý & combo giờ vàng.<br/>- Giảm thất thoát nguyên liệu về **< 1%** và đối soát thu ngân khớp **100%**. | - Wi-Fi quán chập chờn giờ cao điểm (cần báo mất kết nối rõ ràng & hỗ trợ 4G dự phòng).<br/>- Khách lớn tuổi không rành smartphone (nhân viên đặt hộ theo bàn).<br/>- Quét QR giả mạo từ xa (khóa bằng xác thực định danh bàn hợp lệ).<br/>- Trùng đơn hoặc hết lượt voucher khi nhiều người bấm cùng lúc. | - **In-Scope:** Phục vụ tại bàn (Dine-in), Mang về (Takeaway), KDS, Kho/BOM, Thanh toán Tiền mặt/VietQR, AI & SaaS Billing.<br/>- **Out-of-Scope:** Không tích hợp sàn Grab/ShopeeFood, chưa quản lý chuỗi đa chi nhánh (để Phase 4), không làm ví lưu ký tiền. |

| 10. Bước kiểm chứng tiếp theo (Next Validation Steps) |
|---|
| 1. **Trạng thái hiện tại:** **Discovery dựa trên baseline và quan sát, validation đang thực hiện** (tiếp tục đối chiếu phỏng vấn trực tiếp tại điểm bán khi mở rộng thử nghiệm trong mục `3C` của [source-preparation.md](./source-preparation.md)).<br/>2. Chốt phạm vi MVP & chuyển giao cho **Design (`02-design`)** dựng Design System + 28 màn hình Prototype và **BA (`03-ba`)** chuẩn hóa PRD + User Stories.<br/>3. Đo nghiệm thu thực tế theo `User Value Metrics` sau khi triển khai thử nghiệm tại quán. |
