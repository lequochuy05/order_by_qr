# Source Preparation: Field Research, Evidence & Operational Baseline

> **Mô-đun:** `source-preparation.md`  
> **Giai đoạn:** Discovery & Evidence Preparation (`01-po`)  
> **Dự án:** QROS (Smart QR Order & Restaurant Operating System)  
> **Nhóm thực hiện:** Alpha Team

---

## 1. Mục tiêu thu thập dữ liệu đầu vào (Discovery Inputs)

> **Tuyên bố minh bạch nguồn dữ liệu:** Giai đoạn Discovery hiện tại **dựa trên phân tích nghiệp vụ ngành F&B và giả thuyết vận hành**. Chưa có bộ số liệu khảo sát định lượng hay phỏng vấn thực địa định danh hoàn tất; toàn bộ mục đo đạc thực tế được ghi nhận rõ là **`[chưa có dữ liệu]`** để bổ sung khi triển khai pilot (mục `3C`).

Product Owner tổng hợp đầu vào từ **2 nguồn chính** và **1 đầu mục đang chờ thu thập**:

1. **Bối cảnh vận hành mục tiêu:** Nhà hàng, quán ăn phục vụ tại bàn quy mô `20–50 bàn`, tập trung vào 2 khung giờ cao điểm (trưa `11h30–13h30`, tối `18h30–20h30`).
2. **Tổng hợp giả thuyết nỗi đau theo vai trò:** Đối chiếu các điểm nghẽn phổ biến của thực khách, nhân viên phục vụ, bếp trưởng, thu ngân và chủ quán; các điểm cần xác thực thực địa theo dõi qua `VAL-01..04`.
3. **Đo lường thực địa (chờ thu thập):** `[chưa có dữ liệu — cần chạy khảo sát/pilot thực tế tại điểm bán để ghi nhận baseline định lượng]`.

---

## 2. Bản đồ thực thể nghiệp vụ cốt lõi (Conceptual Domain Model)

Dưới góc nhìn sản phẩm, toàn bộ hoạt động của một nhà hàng vận hành quanh **8 khái niệm nghiệp vụ trung tâm** và mối liên kết giữa chúng (làm đầu vào cho các tầng thiết kế và đặc tả nghiệp vụ tiếp theo):

```text
[Bàn ăn vật lý] ──(gộp/mở)──► [Phiên phục vụ] ──► [Đơn hàng (Nhiều đợt gọi món)]
                                                         │
        ┌────────────────────────────────────────────────┼────────────────────────┐
        ▼                                                ▼                        ▼
[Chi tiết món đặt]                              [Ưu đãi / Voucher]       [Giao dịch Thanh toán]
  │  (chọn từ Thực đơn / Combo & Tùy chọn)                                (Tiền mặt / VietQR)
  ▼
[Định lượng công thức (BOM)] ──► [Tồn kho nguyên liệu & Biến động kho]
```

### Ý nghĩa nghiệp vụ của từng nhóm thực thể
1. **Bàn ăn & Phiên phục vụ:** Phân tách rõ *bàn vật lý* với *phiên ăn của khách* để một nhóm khách đông ghép 2–4 bàn vẫn dùng chung một phiên phục vụ và một hóa đơn duy nhất mà không bị lẫn lộn.
2. **Thực đơn, Danh mục, Combo & Tùy chọn:** Hỗ trợ bán món lẻ, gói combo ưu đãi, cùng các lựa chọn bắt buộc/tùy chọn (kích cỡ, độ ngọt/đá, topping tính thêm tiền) và ghi chú riêng.
3. **Đơn hàng & Đợt gọi món:** Một bàn có thể gọi món nhiều lần trong suốt bữa ăn (khai vị, món chính, gọi thêm đồ uống); mỗi lần bấm gửi tạo thành một đợt gọi đẩy xuống bếp nhưng vẫn cộng dồn vào cùng một hóa đơn cuối cùng.
4. **Tiến độ chế biến tại Bếp:** Mỗi món đi qua vòng đời rõ ràng (*Chờ nhận → Đang nấu → Hoàn tất*, hoặc *Hủy kèm lý do hết hàng*) để cả bếp, phục vụ và thực khách đều nhìn thấy chung một trạng thái.
5. **Nguyên liệu & Định lượng (BOM):** Mỗi món ăn gắn với danh sách nguyên liệu tiêu hao tiêu chuẩn; khi chế biến sẽ tự động cập nhật tồn kho và ghi lại sổ cái nhập/xuất/điều chỉnh.
6. **Khuyến mãi & Mã giảm giá:** Hỗ trợ cả chương trình giảm giá tự động theo ngày/khung giờ lẫn mã voucher có điều kiện đơn tối thiểu, thời hạn và giới hạn lượt dùng.
7. **Thanh toán & Đối soát:** Quản lý giao dịch tiền mặt (kèm tiền khách đưa, tiền thối) và chuyển khoản VietQR tự động khớp tiền, liên kết trực tiếp với việc đóng phiên và giải phóng bàn.
8. **Nhân sự & Phân quyền:** Tổ chức rõ 5 vai trò nội bộ (*Phục vụ, Bếp, Thu ngân, Quản lý, Chủ quán*) cùng nhóm *Thực khách tại bàn* (không cần tài khoản) để kiểm soát trách nhiệm và bảo mật tài chính.

---

## 3. Chỉ số Vận hành Cần Đo Thực Địa (Operational Baseline)

Các chỉ số định lượng baseline trước khi triển khai hiện **chưa có dữ liệu đo thực địa** (mô hình nhà hàng mục tiêu `20–50 bàn`, giờ cao điểm `11h30–13h30` và `18h30–20h30`):

| Chỉ số cần đo | Số liệu baseline hiện tại | Hàm ý định hướng sản phẩm cho QROS |
|---|---|---|
| **Tập trung lưu lượng giờ cao điểm** | `[chưa có dữ liệu — cần đo qua pilot]` | Cần tối ưu tốc độ đặt món tự phục vụ và màn hình bếp gom mẻ để không bị quá tải vào giờ vàng. |
| **Tỷ trọng thanh toán không tiền mặt** | `[chưa có dữ liệu — cần đo qua pilot]` | Thanh toán VietQR tự động đối soát (kèm tùy chọn khách tự thanh toán tại bàn) cần sẵn sàng như luồng lõi. |
| **Tần suất ghép bàn nhóm đông** | `[chưa có dữ liệu — cần đo qua pilot]` | Tính năng **Gộp bàn dùng chung phiên & hóa đơn** là yêu cầu đặc thù quan trọng với nhà hàng Việt Nam. |
| **Tỷ lệ món chờ quá 20 phút** | `[chưa có dữ liệu]` *(mục tiêu sau khi có KDS: **`< 1%`**)* | Màn hình bếp cần đồng hồ đếm thời gian chờ và cảnh báo trực quan + âm thanh cho món quá hạn. |
| **Sai sót order & thất thoát kho** | `[chưa có dữ liệu]` *(mục tiêu chênh lệch kho: **`< 1%`**)* | Khách tự chọn topping/ghi chú trên điện thoại kết hợp trừ kho tự động theo định lượng (BOM) là đòn bẩy kiểm soát chính. |

---

## 3B. Bản đồ Thấu cảm Giả thuyết (Hypothesized Empathy Map cho 4 Vai trò Trọng yếu)

Tổng hợp các giả thuyết về hành vi, suy nghĩ và cảm xúc từ quan sát ban đầu *(câu ở cột "Giả thuyết phát ngôn / Says" là tình huống điển hình giả định, không phải trích dẫn phỏng vấn định danh)*:

| Vai trò | Giả thuyết phát ngôn (Says) | Nghĩ (Thinks) | Làm (Does) | Cảm thấy (Feels) |
|---|---|---|---|---|
| **Thực khách (`PER-01`)** | *"Cho em xem menu với!"*, *"Quán ơi bàn mình gọi thêm có bị quên không?"*, *"Thanh toán chuyển khoản cho nhanh."* | Món này có cay không? Tổng tiền nhóm nãy giờ hết bao nhiêu rồi? Lỡ quét QR rồi bấm nhầm 2 lần thì sao? | Quét QR, lướt nhanh xem ảnh món & giá, hỏi bạn cùng bàn rồi tự chọn topping/ghi chú hoặc gọi nhân viên xin hỗ trợ. | Sốt ruột nếu phải đợi phục vụ lâu; yên tâm và hài lòng khi nhìn thấy tiến độ bếp và hóa đơn minh bạch ngay trên máy. |
| **Phục vụ (`PER-02`)** | *"Chờ em chút em ghi bàn kia xong quay lại!"*, *"Bàn 3 ghép bàn 4 tính chung nhé chị thu ngân!"* | Trời ơi đông quá sợ quên món bàn 5; không biết món bàn 2 bếp làm xong chưa để bưng ra? | Chạy qua lại giữa bàn – bếp – quầy thu ngân; ghi chú vội lên giấy hoặc đặt món hộ khách lớn tuổi trên máy bảng. | Căng thẳng, mệt mỏi vì di chuyển lặp lại vào khung giờ cao điểm; nhẹ nhõm khi yêu cầu bàn và báo xong món đẩy về tức thời. |
| **Đầu bếp (`PER-03`)** | *"Phiếu này mờ chữ rồi, ít đường hay nhiều đá?"*, *"Món này hết nguyên liệu rồi báo khách đổi đi!"* | Đang có 4 bàn cùng gọi Trà sữa, gom nấu một lượt thế nào? Món nào đang chờ quá 20 phút sắp bị khách hối? | Đứng bếp đọc phiếu, chia mẻ chế biến, ưu tiên món sắp quá giờ và báo hết món khi nguyên liệu vừa cạn. | Áp lực cao khi phiếu giấy dồn cục và dễ bị trách nhầm nếu trả món chậm do phục vụ không biết món đã xong. |
| **Chủ quán (`PER-06`)** | *"Cuối tháng doanh thu nhìn ổn mà sao tồn kho nguyên liệu vẫn hao hụt?"*, *"Khung giờ vắng khách nên khuyến mãi thế nào?"* | Thu ngân thu tiền mặt có khớp két không? Khách tự thanh toán QR liệu có trường hợp giả bill hay sai số tiền không? | Kiểm tra báo cáo cuối ngày, rà chênh lệch kiểm kê kho, điều chỉnh thực đơn/giá và thử nghiệm khuyến mãi theo khung giờ. | Bất an vì thiếu minh bạch dòng tiền và giá vốn; tin tưởng hơn khi mọi giao dịch đều lưu vết và kiểm soát phân quyền chặt chẽ. |

---

## 3C. Hồ sơ Bằng chứng Xác thực Vấn đề (Problem Validation Evidence Log)

> **Trạng thái xác thực hiện tại:** **Chưa có biên bản phỏng vấn thực địa và chưa có số liệu baseline định lượng.**  
> Bảng dưới đây ghi nhận các giả thuyết sản phẩm cần kiểm chứng khi chạy phỏng vấn / pilot thực tế tại nhà hàng mục tiêu (`20–50 bàn`):

| Mã theo dõi | Đối tượng quan sát / Xác thực | Giả thuyết cần kiểm chứng | Bằng chứng thực địa hiện tại | Trạng thái Validation |
|---|---|---|---|---|
| `VAL-01` | Thực khách đi ăn trưa/tối theo nhóm (`PER-01`) | Khách ngại cài app, muốn quét QR gọi món nhanh trên trình duyệt kèm xem ảnh/giá và tùy biến topping. | `[chưa có dữ liệu phỏng vấn]` | 🔄 **Chờ khảo sát thực địa** |
| `VAL-02` | Nhân viên phục vụ & Thu ngân (`PER-02`, `PER-04`) | Gộp bàn nhóm đông tính chung hóa đơn và kiểm tra ảnh chụp chuyển khoản QR là điểm nghẽn chính giờ đông. | `[chưa có dữ liệu phỏng vấn]` | 🔄 **Chờ khảo sát thực địa** |
| `VAL-03` | Bếp trưởng / Phụ bếp (`PER-03`) | Phiếu giấy dễ sót/mờ khi đông đơn; cần gom món theo mẻ, cảnh báo quá 20 phút và báo hết món tức thì. | `[chưa có dữ liệu phỏng vấn]` | 🔄 **Chờ khảo sát thực địa** |
| `VAL-04` | Chủ quán / Quản lý (`PER-05`, `PER-06`) | Cần định lượng nguyên liệu (BOM) gắn từng món, phân quyền chặt và báo cáo doanh thu tức thời để giảm thất thoát. | `[chưa có dữ liệu phỏng vấn]` | 🔄 **Chờ khảo sát thực địa** |

---

## 4. Ràng buộc chuyển giao sang các khâu tiếp theo
- **Bàn giao cho Thiết kế (`02-design`):** Giao diện phải được thiết kế theo đặc thù bối cảnh sử dụng (khách cầm 1 tay trên điện thoại, bếp nhìn từ xa trong môi trường ánh sáng yếu/dầu mỡ, thu ngân thao tác nhanh trên tablet), có hệ thống màu trạng thái nhất quán và hỗ trợ song ngữ + sáng/tối.
- **Bàn giao cho Phân tích nghiệp vụ (`03-ba`):** Cần cụ thể hóa toàn bộ ngoại lệ thực tế (mất mạng, bấm gửi đơn 2 lần, hết nguyên liệu giữa chừng, hủy món, gộp bàn đang có đơn, khách đổi voucher khi đang mở mã QR).
