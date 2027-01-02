# Backlog User Stories & Acceptance Criteria — QROS (`03-ba`)

> **Tầng Knowledge:** `03-ba` (Business Analysis — User Stories & Acceptance Criteria)  
> **Sinh bởi Skill:** `.agents/skills/ba-user-story/SKILL.md`  
> **Kế thừa bắt buộc từ:**
> - **PO (`01-po/`):** [personas.md](../01-po/personas.md) (`PER-01` → `PER-06`) · [journey-features.md](../01-po/journey-features.md) (`STG-01` → `STG-06`, `F1.1` → `F6.8`)
> - **Design (`02-design/`):** [PROTOTYPE_SCREEN_MAP.md](../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-01` → `SCR-28`) · [DESIGN_SYSTEM.md](../02-design/DESIGN_SYSTEM.md)
> - **BA PRD (`03-ba/`):** [PRD_BY_USER_STAGE.md](./PRD_BY_USER_STAGE.md) (`BR-01` → `BR-39`)  
> **Bàn giao cho:** [SYSTEM_DESIGN.md](../04-tech/SYSTEM_DESIGN.md) (Tầng 4 — SE thiết kế kỹ thuật) & QA *(Tổng: 36 User Stories `US-001` → `US-036` · 119 Acceptance Criteria · `P0`: 13 US / `P1`: 15 US / `P2`: 8 US)*

---

## Stage 1 (`STG-01`): Khám phá, Quét QR, Xác thực & Bảo mật phiên

### `US-001`: Quét QR bàn để mở Menu tức thì không cần cài app
- **Stage:** `STG-01` | **Persona:** `PER-01 (Customer)` | **Priority:** `P0`
- **Traceability:** PO `F1.1` · Design `SCR-01`, `SCR-05`, `SCR-07`, `SCR-08`, `SCR-09` · Rules `BR-01`, `BR-24`
- **Story:** Là một **Thực khách**, tôi muốn quét mã QR trên bàn để mở ngay thực đơn đúng số bàn trên điện thoại mà không cần cài ứng dụng hay đăng nhập, để nhanh chóng duyệt thực đơn và bắt đầu gọi món ngay tại bàn.
- **Acceptance Criteria:**
  1. **Given** mã QR của bàn hợp lệ và bàn không ở trạng thái *Tạm ngưng*, **When** tôi mở liên kết QR, **Then** màn hình `SCR-05` hiển thị đúng số bàn, thực đơn hiện hành và cho phép đổi ngôn ngữ `VI/EN`.
  2. **Given** bàn đang ở trạng thái *Tạm ngưng* hoặc mã QR bị sửa đổi không hợp lệ, **When** tôi truy cập `SCR-05`, **Then** hệ thống vô hiệu hóa thao tác đặt món và hiển thị thông báo mời liên hệ nhân viên.
  3. **Given** thiết bị mất kết nối Internet, đường dẫn không tồn tại hoặc hệ thống gặp sự cố ngoài ý muốn, **When** tôi tải trang hoặc thao tác, **Then** hệ thống hiển thị tương ứng `SCR-08` (Mất kết nối), `SCR-07` (Không tìm thấy trang) hoặc `SCR-09` (Thông báo sự cố thân thiện) kèm nút thử lại hoặc quay về trang chính.

### `US-002`: Đăng nhập nhân sự & điều hướng đúng không gian theo vai trò
- **Stage:** `STG-01` | **Persona:** `PER-02..05 (Staff/Chef/Cashier/Manager)` | **Priority:** `P0`
- **Traceability:** PO `F6.4` · Design `SCR-02`, `SCR-06` · Rules `BR-03`, `BR-04`
- **Story:** Là một **Nhân sự nhà hàng**, tôi muốn đăng nhập tại `SCR-02` và được đưa thẳng tới màn hình làm việc đúng vai trò của mình, để vào ca nhanh chóng mà không lạc hướng.
- **Acceptance Criteria:**
  1. **Given** tôi nhập đúng tài khoản của `PER-03 (Chef)`, **When** tôi đăng nhập thành công trên `SCR-02`, **Then** hệ thống đưa tôi thẳng tới màn hình Bếp `SCR-12` *(tương tự: `PER-02`/`PER-04` → `SCR-11`, `PER-05` → `SCR-10`)*.
  2. **Given** tôi nhập sai mật khẩu **5 lần liên tiếp trong vòng 15 phút** từ cùng một cặp email và địa chỉ mạng (IP), **When** tôi thử đăng nhập tiếp từ IP đó, **Then** cặp `(email + IP)` bị khóa tạm thời **15 phút** và `SCR-02` thông báo rõ thời điểm có thể thử lại, trong khi đăng nhập hợp lệ từ một IP khác vẫn hoạt động bình thường; nếu tổng số lần sai từ nhiều IP phân tán đạt trần **25 lần trong 15 phút**, tài khoản bị khóa tạm thời trên diện rộng (`BR-03`).
  3. **Given** tôi là `PER-02 (Staff)` nhưng cố mở màn hình báo cáo doanh thu `SCR-22` hoặc kho nguyên liệu `SCR-18`, **When** hệ thống kiểm tra quyền, **Then** chuyển hướng ngay sang `SCR-06` (Không có quyền truy cập).
  4. **Given** tôi là `PER-06 (Admin)` đang quản trị nhân sự trên `SCR-21`, **When** tôi cố tự hạ quyền, tự vô hiệu hóa chính mình hoặc khóa tài khoản Chủ quán đang hoạt động cuối cùng, **Then** hệ thống chặn thao tác và hiển thị thông báo bảo vệ quyền quản trị tối thiểu (`BR-04`).
  5. **Given** tôi đăng nhập cùng một tài khoản nhân sự trên nhiều thiết bị (tối đa 10 thiết bị), **When** thiết bị thứ 2 đăng nhập hoặc thiết bị thứ 1 bấm đăng xuất, **Then** phiên trên các thiết bị còn lại vẫn hoạt động bình thường không bị đá văng; ngược lại, khi đổi mật khẩu, đặt lại mật khẩu hoặc tài khoản bị khóa thì toàn bộ phiên trên mọi thiết bị lập tức mất hiệu lực (kể cả trong cùng giây đăng nhập); riêng màn hình Bếp KDS `SCR-12` được miễn tự động đăng xuất sau 20 phút không tương tác (`BR-03`).
  6. **Given** tôi đang đăng nhập bằng tài khoản nhân sự (`PER-02..06`) trên nhiều thiết bị và mở mục *Phiên đăng nhập đang hoạt động* tại `SCR-26`, **When** tôi thu hồi một phiên thiết bị lẻ hoặc bấm *"Đăng xuất các thiết bị khác"*, **Then** đúng phiên đã chọn (hoặc toàn bộ thiết bị khác) mất hiệu lực ngay lập tức trong khi phiên thiết bị hiện tại vẫn duy trì bình thường (`BR-03`).
  7. **Given** tôi là `PER-06 (Admin)` trên `SCR-21` và chọn một nhân sự khác đang đăng nhập, **When** tôi bấm *"Thu hồi toàn bộ phiên"* và xác nhận, **Then** mọi phiên đang hoạt động của nhân sự đó bị thu hồi tức thì mà **không** khóa hoặc ngưng hoạt động tài khoản; thao tác này bị ẩn và chặn quyền đối với `PER-02..05` và chính tài khoản đang đăng nhập (`BR-03`, `BR-04`).

### `US-003`: Xác thực 2 lớp (2FA OTP) cho tài khoản Chủ nhà hàng
- **Stage:** `STG-01` | **Persona:** `PER-06 (Admin)` | **Priority:** `P0`
- **Traceability:** PO `F6.4` · Design `SCR-02`, `SCR-10` · Rules `BR-02`
- **Story:** Là một **Chủ nhà hàng**, tôi muốn phải nhập thêm mã xác thực OTP 6 số gửi qua email mỗi khi đăng nhập, để bảo vệ dữ liệu doanh thu và cấu hình nhận tiền khỏi truy cập trái phép.
- **Acceptance Criteria:**
  1. **Given** tôi nhập đúng email và mật khẩu của `PER-06`, **When** bấm đăng nhập trên `SCR-02`, **Then** hệ thống gửi mã OTP 6 số có thời hạn ngắn và chuyển giao diện sang bước nhập 6 ô OTP.
  2. **Given** tôi nhập đúng mã OTP còn hiệu lực, **When** bấm xác nhận, **Then** tôi được cấp phiên làm việc và chuyển vào Dashboard `SCR-10`.
  3. **Given** tôi bấm "Gửi lại OTP" trong thời gian chờ **cooldown 60 giây**, vượt quá **3 lần gửi lại** trong thời hạn tuyệt đối **5 phút**, hoặc nhập sai mã OTP đủ **5 lần**, **When** chạm ngưỡng tương ứng, **Then** nút gửi lại tạm khóa kèm đồng hồ đếm ngược 60 giây (nếu còn trong cooldown) hoặc phiên chờ 2FA bị khóa/hủy yêu cầu đăng nhập lại từ đầu (nếu quá 3 lần gửi lại hoặc sai đủ 5 lần); nếu dịch vụ gửi email gặp sự cố, hệ thống hủy phiên chờ 2FA và hiển thị thông báo tạm gián đoạn thân thiện (`BR-02`).
  4. **Given** tôi là `PER-06 (Admin)` bật xác thực 2 lớp bằng **ứng dụng Authenticator** trên `SCR-26`, **When** tôi thiết lập, xác nhận, xem trạng thái, tắt tính năng hoặc đăng nhập bằng mã 6 số trên `SCR-02`, **Then** hệ thống ẩn nút gửi lại email OTP khi đã bật, cho phép đăng nhập bằng mã Authenticator hợp lệ, **từ chối dùng lại (replay)** cùng một mã trong cửa sổ hiệu lực, và chặn mọi vai trò `PER-02..05` thao tác quản lý Authenticator (`BR-02`).
  5. **Given** tôi vừa kích hoạt Authenticator thành công trên `SCR-26`, **When** hệ thống cấp bộ **10 mã khôi phục dùng một lần**, **Then** danh sách 10 mã chỉ hiển thị duy nhất **1 lần** để tôi lưu giữ, mỗi mã dùng đăng nhập thay thế được khi mất thiết bị và lập tức mất hiệu lực sau khi sử dụng thành công lần đầu (`BR-02`).

### `US-004`: Khôi phục mật khẩu an toàn & bắt buộc đổi mật khẩu lần đầu
- **Stage:** `STG-01` | **Persona:** `PER-02..06` | **Priority:** `P1`
- **Traceability:** PO `F6.4` · Design `SCR-03`, `SCR-04`, `SCR-26` · Rules `BR-03`
- **Story:** Là một **Nhân sự**, tôi muốn tự đặt lại mật khẩu qua email khi quên và đổi mật khẩu mặc định khi mới được cấp tài khoản, để đảm bảo an toàn tài khoản cá nhân.
- **Acceptance Criteria:**
  1. **Given** tôi nhập một địa chỉ email hợp lệ định dạng trên `SCR-03`, **When** gửi yêu cầu khôi phục, **Then** hệ thống luôn hiển thị thông báo xác nhận trung tính (không tiết lộ email có tồn tại hay không).
  2. **Given** tôi mở liên kết đặt lại mật khẩu còn hiệu lực trên `SCR-04` (hoặc nhập OTP khôi phục qua SMS chưa vượt quá 5 lần sai) và nhập mật khẩu mới đạt chuẩn độ mạnh (chấp nhận mọi ký tự đặc biệt, không vượt quá độ dài tối đa cho phép theo chuẩn bảo mật), **When** xác nhận, **Then** mật khẩu được cập nhật, mọi phiên đăng nhập cũ bị hủy hiệu lực và tôi đăng nhập lại được bằng mật khẩu mới; nếu nhập sai OTP SMS đủ 5 lần, mã khôi phục lập tức bị vô hiệu hóa.
  3. **Given** tôi đăng nhập lần đầu bằng tài khoản mới cấp có cờ bắt buộc đổi mật khẩu, **When** đăng nhập thành công, **Then** hệ thống dẫn tới `SCR-26`, tạm khóa chỉnh sửa thông tin cá nhân/ảnh đại diện cho tới khi tôi đổi mật khẩu xong; sau khi đổi mật khẩu thành công, hệ thống tự đăng xuất và chuyển về `SCR-02` để đăng nhập lại bằng mật khẩu mới (`BR-03`).

---

## Stage 2 (`STG-02`): Duyệt Thực đơn, Trợ lý AI & Đặt món

### `US-005`: Duyệt thực đơn theo danh mục/combo & tùy biến kích cỡ, topping, ghi chú
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P0`
- **Traceability:** PO `F1.2`, `F1.3` · Design `SCR-05` · Rules `BR-05`, `BR-24`
- **Story:** Là một **Thực khách**, tôi muốn xem ảnh món rõ nét, lọc theo danh mục/combo và chọn kích cỡ, topping, ghi chú khẩu vị ngay trên `SCR-05`, để gọi đúng món theo ý muốn.
- **Acceptance Criteria:**
  1. **Given** tôi đang xem `SCR-05`, **When** tôi chọn một món có nhóm tùy chọn, **Then** hộp thoại tùy chọn mở lên, cập nhật lại giá tạm tính theo topping đã chọn và lưu được ghi chú khẩu vị.
  2. **Given** một món đã hết hàng hoặc tạm ngưng bán, **When** thực đơn hiển thị, **Then** thẻ món gắn nhãn *Hết hàng* và vô hiệu hóa nút thêm vào giỏ.
  3. **Given** danh mục đã chọn không có món phù hợp, **When** kết quả trả về rỗng, **Then** hiển thị trạng thái rỗng (`Empty State`) thân thiện với nút xóa bộ lọc.
  4. **Given** giỏ hàng trên `SCR-05` có Combo hoặc món lẻ, **When** tôi bấm nút `+/-` trên dòng Combo hoặc một món trong giỏ vừa chuyển sang hết hàng trên thực đơn trực tiếp (hoặc khung giờ khuyến mãi Giờ vàng vừa kết thúc), **Then** số lượng Combo tăng/giảm trực tiếp trong giỏ, món vừa hết hàng lập tức hiện nhãn *"Tạm hết món"* và vô hiệu hóa nút gửi đơn cho tới khi loại bỏ, đồng thời hiển thị khuyến mãi Giờ vàng tự động ẩn khi hết khung giờ (`BR-05`).

### `US-006`: Hỏi Trợ lý AI gợi ý món ăn tại bàn
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P2`
- **Traceability:** PO `F1.5` · Design `SCR-05` · Rules `BR-08`
- **Story:** Là một **Thực khách**, tôi muốn trò chuyện nhanh với Trợ lý AI ngay trên màn hình thực đơn `SCR-05` để xin gợi ý món theo khẩu vị, dị ứng hoặc ngân sách, để chọn món nhanh hơn.
- **Acceptance Criteria:**
  1. **Given** Trợ lý AI đang hoạt động và tôi còn lượt hỏi, **When** tôi gửi câu hỏi trên `SCR-05`, **Then** AI trả về gợi ý bám sát các món đang mở bán trong thực đơn hiện tại.
  2. **Given** tôi vượt giới hạn lượt hỏi hoặc dịch vụ AI tạm gián đoạn, **When** gửi câu hỏi, **Then** khung chat báo thông điệp thân thiện và toàn bộ việc chọn món, gửi đơn trên `SCR-05` vẫn hoạt động bình thường.

### `US-007`: Gửi đơn chống trùng lặp & gọi thêm nhiều đợt vào chung hóa đơn
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P0`
- **Traceability:** PO `F1.4` · Design `SCR-05` · Rules `BR-05`, `BR-06`, `BR-07`
- **Story:** Là một **Thực khách**, tôi muốn xác nhận giỏ hàng để gửi món xuống bếp an toàn không bị đặt trùng khi mạng chậm, và có thể gọi thêm món vào chung một hóa đơn trong suốt bữa ăn.
- **Acceptance Criteria:**
  1. **Given** giỏ hàng trên `SCR-05` có ít nhất 1 món hợp lệ, **When** tôi bấm "Gửi đơn", **Then** nút chuyển sang trạng thái đang xử lý (chặn bấm đúp), đơn được tạo thành một đợt gọi mới, giỏ hàng được làm trống và hiển thị xác nhận.
  2. **Given** mạng chập chờn khiến hai yêu cầu gửi cùng một giỏ hàng (mang cùng khóa chống trùng) được gửi lặp hoặc gửi đồng thời song song, **When** hệ thống tiếp nhận, **Then** chỉ tạo duy nhất **1** đợt gọi món, chỉ giữ/trừ tồn kho **1 lần** và trả về cùng kết quả đơn đã tạo cho yêu cầu trùng (`BR-06`).
  3. **Given** bàn tôi đã gọi đợt 1, **When** tôi chọn thêm đồ uống/món phụ và bấm gửi lần 2, **Then** đợt gọi mới được cộng dồn vào chung hóa đơn hiện tại của phiên bàn.
  4. **Given** thời điểm hiện tại nằm ngoài khung giờ mở cửa của nhà hàng (bao gồm cả trường hợp quán mở ca qua đêm), **When** tôi gửi đơn QR từ `SCR-05`, **Then** hệ thống từ chối đơn kèm thông báo rõ khung giờ phục vụ, trong khi nhân sự nội bộ đặt món hộ vẫn thao tác bình thường (`BR-05`).

### `US-008`: Theo dõi tiến độ chế biến từng món trực tiếp tại bàn
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P1`
- **Traceability:** PO `F1.4` · Design `SCR-05` · Rules `BR-10`, `BR-24`
- **Story:** Là một **Thực khách**, tôi muốn nhìn thấy trạng thái từng món đã gọi (*Đang chờ / Đang nấu / Hoàn tất*) tự động cập nhật trên `SCR-05`, để an tâm chờ món mà không phải gọi hỏi nhân viên liên tục.
- **Acceptance Criteria:**
  1. **Given** tôi đang mở ngăn kéo đơn hiện tại trên `SCR-05`, **When** đầu bếp đổi trạng thái món trên `SCR-12`, **Then** nhãn trạng thái tự cập nhật trong thời gian thực mà không cần tải lại trang.
  2. **Given** tôi lỡ tắt trình duyệt rồi quét lại mã QR của bàn, **When** `SCR-05` tải xong, **Then** danh sách các món đã gọi và trạng thái mới nhất của bàn vẫn hiển thị đầy đủ.

### `US-025`: Gọi nhân viên tại bàn theo lý do nhanh + ghi chú và chống bấm spam
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P1`
- **Traceability:** PO `F1.6` · Design `SCR-05` · Rules `BR-01`, `BR-24`, `BR-25`, `BR-26`
- **Story:** Là một **Thực khách tại bàn**, tôi muốn chạm nút *Gọi nhân viên* trên `SCR-05`, chọn nhanh lý do kèm ghi chú ngắn và thấy trạng thái phản hồi trực tiếp, để được phục vụ kịp thời mà không phải vẫy tay chờ và không vô tình gửi spam lặp.
- **Acceptance Criteria:**
  1. **Given** tôi đang ngồi tại bàn hợp lệ (không *Tạm ngưng*) với phiên QR đang mở trên `SCR-05`, **When** tôi chạm nút *Gọi nhân viên*, chọn chip lý do nhanh *(ví dụ: "Thêm nước / Đá")*, nhập ghi chú ngắn (≤ 200 ký tự) và bấm gửi, **Then** hệ thống tạo yêu cầu hỗ trợ gắn đúng số bàn vật lý, hiển thị thẻ trạng thái *Đang chờ tiếp nhận* (màu `Warning`) kèm nút hủy khi còn chờ và kích hoạt đồng hồ đếm ngược 60 giây khóa bấm gửi lặp. *(Happy Path)*
  2. **Given** tôi chọn lý do *"Khác"* nhưng để trống ghi chú hoặc ghi chú dưới 2 ký tự, **When** tôi bấm gửi, **Then** hệ thống báo lỗi ngay dưới ô ghi chú mà không làm mất dữ liệu đang nhập; tương tự, hệ thống từ chối kèm thông báo rõ ràng nếu bàn đang còn thời gian chờ cooldown 60 giây, đã có yêu cầu đang mở trùng lý do đó, hoặc đã đạt tối đa 3 yêu cầu đang mở trong phiên bàn — đồng thời chống gửi trùng khi mạng chập chờn bấm gửi lặp. *(Validation & Anti-Spam Business Rules)*
  3. **Given** tôi vừa gửi yêu cầu gọi nhân viên và vẫn mở `SCR-05` (hoặc tải lại trang / quét lại QR bàn), **When** nhân viên nhận xử lý hoặc hoàn tất yêu cầu, **Then** thẻ theo dõi trên `SCR-05` tự cập nhật trực tiếp trạng thái *"Nhân viên [Tên] đang tới"* (`Info`) rồi *"Đã hoàn tất"* (`Success`) theo giao diện `VI`/`EN` và Light/Dark; nếu bàn chuyển *Tạm ngưng*, phiên hết hạn hoặc thiết bị mất kết nối, giao diện thông báo rõ ràng và giữ nguyên nội dung để thử lại an toàn. *(Live Sync, Error & Offline State)*

### `US-028`: Đặt món & combo trực tiếp từ thẻ gợi ý trong Trợ lý AI
- **Stage:** `STG-02` | **Persona:** `PER-01 (Customer)` | **Priority:** `P2`
- **Traceability:** PO `F1.5` · Design `SCR-05` · Rules `BR-01`, `BR-05`, `BR-08`, `BR-24`, `BR-29`, `BR-30`
- **Story:** Là một **Thực khách tại bàn**, tôi muốn khi hỏi gợi ý ăn uống trong Trợ lý AI trên `SCR-05`, AI trả về thẻ món/combo đang còn hàng kèm nút thêm nhanh vào giỏ, để tôi chốt đơn ngay mà không phải thoát khung chat đi tìm lại từng món.
- **Acceptance Criteria:**
  1. **Given** tôi mở khung Trợ lý AI trên `SCR-05` khi bàn hợp lệ, **When** tôi gửi yêu cầu gợi ý theo khẩu vị, số người hoặc ngân sách, **Then** AI trả về lời tư vấn kèm tối đa 5 thẻ món/combo **đang còn bán** với đầy đủ tên, đơn giá chuẩn, lý do gợi ý ngắn và nút `+ Thêm` *(hoặc `Chọn tùy chọn`)*; các món hết hàng hoặc không có trong thực đơn thực tế bị loại bỏ hoàn toàn. *(Happy Path & Catalog Validation)*
  2. **Given** trong danh sách thẻ gợi ý có món **không có tùy chọn** *(hoặc Combo)* và món **có tùy chọn kích cỡ/topping**, **When** tôi bấm `+ Thêm` cho món đơn / Combo, **Then** món được đưa thẳng vào giỏ hàng dùng chung và hiển thị ngay số lượng đang có trong giỏ *(kèm nút mở nhanh giỏ hàng hoặc thêm nhanh toàn bộ các món không tùy chọn nếu có ≥ 2 món)*; khi tôi bấm nút ở món có tùy chọn, hộp thoại tùy chọn mở lên *(tạm ẩn khung chat)* để tôi chọn kích cỡ/topping trước khi vào giỏ. *(Cart & Options Routing)*
  3. **Given** bàn đang bị khóa vì đang thanh toán hoặc quán đang tạm ngưng nhận đơn, hoặc phản hồi AI gặp lỗi cấu trúc/gián đoạn, **When** tôi nhận câu trả lời trong khung chat, **Then** nút đặt món từ thẻ gợi ý bị vô hiệu hóa kèm lý do rõ ràng *(nếu khóa đặt món)*, hoặc hệ thống tự động hạ cấp về câu trả lời văn bản thuần túy an toàn mà không làm treo khung chat hay hỏng trải nghiệm `Light`/`Dark`, `VI`/`EN`. *(Safety & Fallback)*

---

## Stage 3 (`STG-03`): Tiếp nhận Bếp (KDS) & Tự động Giữ/Trừ Tồn kho

### `US-009`: Nhận phiếu món tức thì trên KDS & cập nhật trạng thái Kanban
- **Stage:** `STG-03` | **Persona:** `PER-03 (Chef)` | **Priority:** `P0`
- **Traceability:** PO `F2.1`, `F2.4` · Design `SCR-12` · Rules `BR-09`, `BR-10`
- **Story:** Là một **Đầu bếp**, tôi muốn nhận đơn mới tức thì trên bảng Kanban `SCR-12` kèm âm thanh và thao tác 1 chạm để chuyển *Chờ chế biến → Đang nấu → Hoàn tất*, để giữ nhịp ra món ổn định.
- **Acceptance Criteria:**
  1. **Given** tôi đang mở `SCR-12`, **When** có đơn mới từ bàn hoặc quầy mang về, **Then** thẻ món xuất hiện ngay (< 1 giây) ở cột *Chờ chế biến* với đủ số bàn, số lượng, topping/ghi chú và phát âm thanh nhắc (nếu đang bật).
  2. **Given** món đang ở cột *Chờ chế biến*, **When** tôi bấm bắt đầu nấu rồi hoàn tất, **Then** món tiến tuần tự *Đang nấu → Hoàn tất*, lưu lịch sử thay đổi trạng thái và thông báo ra sàn phục vụ.
  3. **Given** nhân sự có vai trò `PER-02 (Staff)` hoặc `PER-04 (Cashier)` cố truy cập `SCR-12`, **When** mở màn hình, **Then** bị chặn quyền và chuyển về `SCR-06`.
  4. **Given** một món đã ở cột *Hoàn tất* hoặc thuộc đơn đã *Đã thanh toán*, **When** tôi xem thẻ món trên `SCR-12`, **Then** cột *Hoàn tất* không có nút hoàn tác về *Đang nấu* (nhằm bảo toàn tồn kho đã tiêu thụ) và nút hủy món bị ẩn đối với đơn đã thanh toán trước (`BR-10`).

### `US-010`: Chế độ Nấu gom theo mẻ, cảnh báo quá 20 phút & báo hết món
- **Stage:** `STG-03` | **Persona:** `PER-03 (Chef)` | **Priority:** `P1`
- **Traceability:** PO `F2.2`, `F2.3`, `F2.4`, `F2.5` · Design `SCR-12` · Rules `BR-10`, `BR-12`
- **Story:** Là một **Đầu bếp**, tôi muốn gom nhiều bàn đặt cùng món để nấu chung một mẻ, nhận cảnh báo nổi bật khi món chờ quá 20 phút, và bấm hủy món kèm lý do hết hàng khi cần, để không để khách chờ oan.
- **Acceptance Criteria:**
  1. **Given** nhiều bàn cùng gọi một món giống nhau, **When** tôi chuyển `SCR-12` sang góc nhìn *Nấu gom theo mẻ*, **Then** hệ thống hiển thị tổng số lượng cần nấu kèm chi tiết ghi chú riêng từng bàn.
  2. **Given** một món chờ vượt quá 20 phút chưa hoàn tất, **When** đồng hồ chạy qua ngưỡng, **Then** thẻ món đổi sang màu cảnh báo `Danger` nổi bật (đạt chuẩn Light/Dark) kèm âm thanh nhắc khẩn.
  3. **Given** món không thể chế biến do hết nguyên liệu, **When** tôi bấm hủy món và nhập lý do trên `SCR-12`, **Then** món chuyển trạng thái *Đã hủy* và thông báo ngay tới phục vụ và thực khách.

### `US-011`: Tự động giữ/trừ tồn kho theo công thức món (BOM) & cảnh báo kho thấp
- **Stage:** `STG-03` | **Persona:** `PER-03 (Chef)`, `PER-05 (Manager)` | **Priority:** `P0`
- **Traceability:** PO `F5.2`, `F5.3`, `F5.5` · Design `SCR-12`, `SCR-18` · Rules `BR-11`, `BR-12`
- **Story:** Là một **Quản lý / Đầu bếp**, tôi muốn hệ thống tự động giữ và trừ nguyên liệu theo công thức món khi có đơn/hoàn tất món và hoàn kho nếu hủy món, để kiểm soát chính xác lượng nguyên liệu tiêu hao.
- **Acceptance Criteria:**
  1. **Given** món đã được thiết lập công thức định lượng (BOM), **When** đơn được tiếp nhận và hoàn tất trên `SCR-12`, **Then** lượng nguyên liệu tương ứng được giữ/trừ chính xác và ghi lịch sử biến động trên `SCR-18`.
  2. **Given** một món bị hủy trước khi hoàn tất, **When** xác nhận hủy, **Then** lượng nguyên liệu đã giữ cho món đó được hoàn trả lại kho.
  3. **Given** tồn kho một nguyên liệu giảm xuống bằng hoặc thấp hơn ngưỡng tối thiểu, **When** biến động được ghi nhận, **Then** `SCR-18` lập tức hiển thị nhãn cảnh báo `Warning`/`Danger`.
  4. **Given** tồn kho nguyên liệu chỉ còn đủ cho đúng **1 phần** món theo định mức BOM và hai yêu cầu đặt món gửi đến đồng thời, **When** hệ thống xử lý giữ tồn kho, **Then** chỉ **1** đơn được phép giữ kho thành công, đơn còn lại bị từ chối với thông báo không đủ nguyên liệu/hết món và tồn kho không bị trừ âm (`BR-11`).

### `US-012`: Bếp nhập kho & điều chỉnh tồn kho thực tế tại `SCR-18`
- **Stage:** `STG-03` | **Persona:** `PER-03 (Chef)` | **Priority:** `P1`
- **Traceability:** PO `F5.1`, `F5.4` · Design `SCR-18` · Rules `BR-11`, `BR-21`
- **Story:** Là một **Đầu bếp**, tôi muốn tạo phiếu nhập hàng đầu ca và điều chỉnh lượng hao hụt nguyên liệu ngay trên `SCR-18`, để số liệu tồn kho luôn khớp thực tế bếp.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-03 (Chef)` trên `SCR-18`, **When** tôi thực hiện nhập kho hoặc điều chỉnh tồn kèm lý do hợp lệ, **Then** số lượng tồn cập nhật tức thì và lưu đầy đủ dấu vết người thực hiện + thời gian.
  2. **Given** tôi là `PER-03 (Chef)`, **When** xem giao diện kho và thực đơn, **Then** tôi không có quyền xóa nguyên liệu (thuộc `PER-06`) và không được sửa công thức định lượng BOM (thuộc `PER-05`/`PER-06`).
  3. **Given** lịch sử biến động kho trên `SCR-18` có hơn `100` giao dịch gồm nhiều loại (*Nhập kho / Kiểm kê / Trừ theo đơn*), **When** tôi mở tab *Lịch sử kho*, lọc theo một loại biến động và bấm **Tải thêm**, **Then** danh sách tải nối tiếp từng lượt `20` giao dịch mới nhất trước, hiển thị đúng loại đã lọc, vượt được mốc `100` dòng mà không trùng hay sót (`BR-39`).

---

## Stage 4 (`STG-04`): Phục vụ tại bàn, Gộp bàn & Đơn Mang về

### `US-013`: Theo dõi sơ đồ bàn 4 trạng thái & đặt món hộ khách
- **Stage:** `STG-04` | **Persona:** `PER-02 (Staff)` | **Priority:** `P0`
- **Traceability:** PO `F4.1`, `F4.2` · Design `SCR-11` · Rules `BR-13`, `BR-15`
- **Story:** Là một **Nhân viên phục vụ**, tôi muốn quan sát sơ đồ bàn 4 màu trạng thái cập nhật trực tiếp trên `SCR-11` và đặt món hộ cho khách không dùng điện thoại, để phục vụ kịp thời mọi đối tượng khách.
- **Acceptance Criteria:**
  1. **Given** tôi đang mở `SCR-11`, **When** bàn có khách đặt món hoặc vừa thanh toán xong, **Then** màu trạng thái bàn (*Trống / Đang có khách / Chờ thanh toán / Tạm ngưng*) tự cập nhật tức thì.
  2. **Given** bàn không ở trạng thái *Tạm ngưng*, **When** tôi mở hộp thoại đặt món hộ và gửi đơn, **Then** đơn đi thẳng xuống bếp `SCR-12` giống như đơn khách tự đặt.
  3. **Given** tôi đăng nhập bằng `PER-02 (Staff)`, **When** xem chi tiết bàn trên `SCR-11`, **Then** nút chốt thanh toán không hiển thị và tôi không thể thực hiện thu tiền.
  4. **Given** nhà hàng có nhiều bàn hoặc phân theo nhiều khu vực/tầng trên `SCR-11`, **When** tôi lọc theo khu vực/tầng, tìm kiếm theo số bàn hoặc khu vực (không dấu), bật ưu tiên bàn đang gọi phục vụ/chờ thanh toán, hoặc chuyển giữa góc nhìn **Chi tiết** và **Sơ đồ gọn** có phân trang, **Then** danh sách bàn lọc, sắp xếp và phân trang tức thì mà vẫn giữ nguyên mọi thao tác theo đúng phân quyền.

### `US-014`: Gộp nhiều bàn cho nhóm đông & hủy gộp khi cần
- **Stage:** `STG-04` | **Persona:** `PER-02 (Staff)`, `PER-04 (Cashier)` | **Priority:** `P1`
- **Traceability:** PO `F4.3` · Design `SCR-11` · Rules `BR-13`, `BR-14`
- **Story:** Là một **Nhân viên phục vụ / Thu ngân**, tôi muốn gộp 2 hoặc nhiều bàn đang hoạt động vào chung một phiên hóa đơn cho nhóm khách đông và có thể hủy gộp nếu ghép nhầm, để tránh nhầm bill khi thanh toán.
- **Acceptance Criteria:**
  1. **Given** bàn T02 và T03 đều không ở trạng thái *Tạm ngưng* (kể cả khi một bàn phụ đang mở phiên trống chưa có đơn), **When** tôi chọn gộp hai bàn trên `SCR-11`, **Then** cả hai bàn dùng chung một phiên phục vụ, tự hấp thụ phiên trống phụ, bảo toàn toàn bộ món đã gọi trước đó và hiển thị nhãn nhóm gộp rõ ràng trên sơ đồ.
  2. **Given** một bàn đang ở trạng thái *Tạm ngưng*, **When** tôi mở hộp thoại gộp bàn, **Then** bàn đó không cho phép chọn gộp.
  3. **Given** nhóm bàn đã gộp chưa thanh toán, **When** tôi thực hiện hủy gộp, **Then** các bàn phụ được tách về *Trống* và phiên bàn chính vẫn được bảo toàn nếu khách đang sử dụng QR tại bàn chính (`BR-14`).
  4. **Given** một bàn đang ở trạng thái *Đang có khách* nhưng chưa có đơn hàng mở nào, **When** tôi (`PER-02`/`PER-05`/`PER-06`) bấm **Trả bàn trống** trên `SCR-11` và xác nhận, **Then** phiên bàn trống được đóng và bàn chuyển ngay về trạng thái *Trống* (`BR-13`).

### `US-015`: Tạo và theo dõi đơn mua mang về (Takeaway)
- **Stage:** `STG-04` | **Persona:** `PER-02 (Staff)`, `PER-04 (Cashier)` | **Priority:** `P1`
- **Traceability:** PO `F4.4` · Design `SCR-13`, `SCR-12` · Rules `BR-15`
- **Story:** Là một **Nhân viên phục vụ / Thu ngân**, tôi muốn tạo và theo dõi riêng đơn khách mua mang về trên `SCR-13`, để đẩy xuống bếp nhanh mà không chiếm dụng sơ đồ bàn ăn tại chỗ.
- **Acceptance Criteria:**
  1. **Given** tôi đang ở `SCR-13`, **When** tôi tạo đơn mang về với thông tin khách và danh sách món, **Then** đơn hiển thị trong hàng đợi mang về gắn nhãn `Info (Blue)`, đẩy sang `SCR-12` và không làm thay đổi trạng thái bất kỳ bàn ăn nào trên `SCR-11`.

### `US-026`: Theo dõi hàng đợi yêu cầu bàn realtime & nhận xử lý tránh trùng người
- **Stage:** `STG-04` | **Persona:** `PER-02 (Staff)`, `PER-04 (Cashier)`, `PER-05 (Manager)` | **Priority:** `P1`
- **Traceability:** PO `F4.5` · Design `SCR-27`, `SCR-11`, `SCR-06` · Rules `BR-04`, `BR-24`, `BR-27`, `BR-28`
- **Story:** Là một **Nhân viên phục vụ**, tôi muốn nhìn thấy mọi yêu cầu hỗ trợ từ bàn trên hàng đợi thời gian thực `SCR-27` và bấm *Nhận xử lý* với cơ chế khóa duy nhất, để ra hỗ trợ khách đúng lúc mà không bị 2 nhân viên cùng chạy ra 1 bàn.
- **Acceptance Criteria:**
  1. **Given** tôi đang mở `SCR-27` hoặc `SCR-11` bằng tài khoản `PER-02 (Staff)` *(hoặc `PER-04`/`PER-05`/`PER-06`)*, **When** thực khách tại bàn gửi yêu cầu hỗ trợ mới, **Then** trong vòng < 1 giây badge yêu cầu trên thẻ bàn `SCR-11` tăng lên, hàng đợi `SCR-27` phát âm thanh thông báo (nếu bật) và hiển thị thẻ yêu cầu sắp xếp bàn chờ lâu nhất lên đầu kèm đồng hồ đếm thời gian chờ (tự đổi sang màu `Danger` nếu chờ quá 5 phút); khi bấm **"Nhận xử lý"**, yêu cầu chuyển sang trạng thái *Đang xử lý* (`Info`) gắn tên của tôi. *(Happy Path & SLA Alert)*
  2. **Given** hai nhân viên phục vụ cùng nhìn thấy một yêu cầu đang *Chờ tiếp nhận* trên `SCR-27` và bấm **"Nhận xử lý"** gần như đồng thời, **When** hệ thống xử lý lượt bấm, **Then** chỉ đúng 1 nhân viên nhận xử lý thành công, người còn lại nhận thông báo xung đột nêu rõ tên đồng nghiệp đã nhận *(ví dụ: "Yêu cầu này đã được nhân viên [Tên] tiếp nhận")* và thẻ tự cập nhật sang trạng thái *Đang xử lý* không bị nhận đúp. *(Concurrency & Single-Claim Rule)*
  3. **Given** tôi đăng nhập bằng `PER-03 (Chef)` và cố truy cập `SCR-27`, **When** hệ thống kiểm tra phân quyền, **Then** chuyển hướng sang `SCR-06` (Không có quyền truy cập); đồng thời với vai trò hợp lệ, `SCR-27` hỗ trợ lọc theo trạng thái (*Đang mở / Chờ tiếp nhận / Đang xử lý / Đã hoàn tất*), công tắc *"Chỉ xem việc của tôi"*, hiển thị `Empty State` thân thiện khi chưa có yêu cầu, `Loading` skeleton khi tải, cảnh báo mất kết nối khi offline và hỗ trợ đầy đủ Light/Dark + `VI`/`EN`. *(RBAC & 5 UI States)*

### `US-027`: Xác nhận hoàn tất yêu cầu bàn & tự khép yêu cầu khi đóng phiên bàn
- **Stage:** `STG-04` | **Persona:** `PER-02 (Staff)`, `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P1`
- **Traceability:** PO `F4.5` · Design `SCR-27`, `SCR-11`, `SCR-05` · Rules `BR-27`, `BR-28`
- **Story:** Là một **Nhân viên phục vụ / Quản lý**, tôi muốn xác nhận *Hoàn tất* yêu cầu sau khi hỗ trợ xong cho khách và đảm bảo các yêu cầu còn mở tự khép khi bàn đóng phiên, để hàng đợi luôn gọn sạch và phản ánh đúng tình trạng thực tế.
- **Acceptance Criteria:**
  1. **Given** tôi là nhân viên đang phụ trách một yêu cầu ở trạng thái *Đang xử lý* trên `SCR-27`, **When** tôi bấm **"Hoàn tất"**, **Then** yêu cầu chuyển sang *Đã hoàn tất* (`Success`), đồng bộ tức thì giảm số badge yêu cầu đang mở trên `SCR-11` và cập nhật trạng thái *"Đã hoàn tất"* trên màn hình khách `SCR-05`. *(Happy Path)*
  2. **Given** yêu cầu bàn đang thuộc quyền xử lý của nhân viên A, **When** nhân viên B (`PER-02` khác) cố bấm hoàn tất thay, **Then** hệ thống từ chối thao tác hoàn tất trên `SCR-27`; chỉ nhân viên A hoặc `PER-05 (Manager)` / `PER-06 (Admin)` mới được quyền hoàn tất hoặc hủy can thiệp để điều phối ca. *(Permission Rule)*
  3. **Given** một bàn vẫn còn yêu cầu hỗ trợ đang mở (*Chờ tiếp nhận* hoặc *Đang xử lý*) nhưng khách đã thanh toán xong và phiên bàn được đóng lại, **When** phiên phục vụ đóng, **Then** toàn bộ yêu cầu đang mở của phiên đó tự động chuyển sang trạng thái kết thúc và biến mất khỏi danh sách *Đang mở* trên `SCR-27` và badge `SCR-11`. *(Session Lifecycle Edge Case)*

---

## Stage 5 (`STG-05`): Thanh toán Tiền mặt / VietQR & Đóng phiên bàn

### `US-016`: Kiểm tra & áp dụng mã giảm giá (Voucher) và khuyến mãi tự động
- **Stage:** `STG-05` | **Persona:** `PER-04 (Cashier)`, `PER-01 (Customer)` | **Priority:** `P0`
- **Traceability:** PO `F3.4` · Design `SCR-11`, `SCR-13`, `SCR-05` · Rules `BR-16`, `BR-17`
- **Story:** Là một **Thu ngân / Thực khách**, tôi muốn áp dụng mã giảm giá hợp lệ cùng khuyến mãi tự động ngay trên màn hình thanh toán, để biết chính xác số tiền cần trả sau ưu đãi.
- **Acceptance Criteria:**
  1. **Given** phần giá trị còn lại sau khuyến mãi tự động (`Tạm tính − Khuyến mãi tự động`, hoặc `Tạm tính` nếu không có khuyến mãi) đủ điều kiện tối thiểu và mã voucher còn hạn, còn lượt dùng, **When** tôi nhập mã và áp dụng (trên cả tab Tiền mặt lẫn VietQR), **Then** hệ thống tính mức giảm voucher trên số tiền sau khuyến mãi đó và hiển thị rõ mức giảm giá, **phí dịch vụ**, **thuế VAT** (nếu quán cấu hình) cùng tổng phải thu (`≥ 0`) bằng chữ số thẳng hàng (`BR-16`, `BR-17`).
  2. **Given** mã voucher sai, hết hạn, chưa đến thời gian áp dụng hoặc đã hết lượt dùng (bao gồm trường hợp hai thu ngân/khách hàng sử dụng đồng thời **lượt voucher cuối cùng**), **When** tôi bấm áp dụng hoặc khởi tạo thanh toán, **Then** tối đa chỉ 1 giao dịch giữ/dùng thành công lượt cuối; yêu cầu còn lại bị từ chối kèm thông báo lý do cụ thể và giữ nguyên tổng tiền cũ (`BR-17`).
  3. **Given** tổng phải thu sau giảm giá bằng **`0 VND`** (nhưng đơn có ít nhất 1 món tính tiền), **When** tôi xác nhận thanh toán, **Then** hệ thống chốt thanh toán trực tiếp mà không yêu cầu sinh mã QR chuyển khoản ngoài (`BR-16`).
  4. **Given** đơn hàng được đặt trong khung Giờ vàng (áp dụng khuyến mãi tự động) nhưng khách thanh toán sau khi khung giờ khuyến mãi đã kết thúc, **When** tôi mở thanh toán hoặc chốt hóa đơn, **Then** tỷ lệ khuyến mãi Giờ vàng đã chốt cố định trên đơn vẫn được giữ nguyên không bị mất ưu đãi (`BR-17`).

### `US-017`: Thanh toán tiền mặt có kiểm tra tiền khách đưa & tính tiền thối
- **Stage:** `STG-05` | **Persona:** `PER-04 (Cashier)` | **Priority:** `P0`
- **Traceability:** PO `F3.1`, `F3.3`, `F3.5` · Design `SCR-11`, `SCR-13` · Rules `BR-16`, `BR-19`
- **Story:** Là một **Thu ngân**, tôi muốn nhập số tiền mặt khách đưa để hệ thống tự tính tiền thối, chốt hóa đơn, giải phóng bàn và in hóa đơn, để tránh nhầm lẫn tiền mặt giờ cao điểm.
- **Acceptance Criteria:**
  1. **Given** *(ví dụ minh họa)* tổng hóa đơn là `250.000 VND` và tôi nhập tiền khách đưa `300.000 VND`, **When** xác nhận thanh toán, **Then** hệ thống hiển thị tiền thối `50.000 VND`, chốt đơn *Đã thanh toán*, giải phóng toàn bộ bàn trong phiên (gồm bàn gộp) về *Trống* và mở tùy chọn in hóa đơn.
  2. **Given** tôi nhập số tiền khách đưa nhỏ hơn `250.000 VND`, **When** bấm xác nhận (trên giao diện hoặc gửi trực tiếp lên hệ thống), **Then** hệ thống chặn chốt đơn, báo lỗi rõ ràng và luôn tự tính tiền thối xác thực phía hệ thống (`BR-16`).
  3. **Given** đơn vẫn còn món chưa hoàn tất tại bếp (đơn mang về trên `SCR-13` hoặc bàn tại chỗ trên `SCR-11` khi quán bật cho phép thanh toán sớm), **When** tôi xác nhận thanh toán trước, **Then** đơn chuyển trạng thái thanh toán sang *Đã thanh toán*, khóa gọi thêm/sửa/hủy món và hiển thị nhãn **Đã thanh toán • Đang ra món**, nhưng vẫn giữ tiến độ chế biến của bếp đến khi món cuối cùng hoàn tất mới tự động hoàn tất đơn và giải phóng bàn (`BR-16`).

### `US-018`: Thanh toán chuyển khoản VietQR tự động đối soát (Quầy & Tự thanh toán tại bàn)
- **Stage:** `STG-05` | **Persona:** `PER-04 (Cashier)`, `PER-01 (Customer)` | **Priority:** `P0`
- **Traceability:** PO `F3.2`, `F3.3`, `F6.5` · Design `SCR-11`, `SCR-13`, `SCR-05` · Rules `BR-18`, `BR-19`
- **Story:** Là một **Thu ngân / Thực khách**, tôi muốn khởi tạo mã VietQR động đúng số tiền hóa đơn để khi chuyển khoản xong hệ thống tự chốt đơn và giải phóng bàn, không phải kiểm tra ảnh chụp màn hình.
- **Acceptance Criteria:**
  1. **Given** tôi chọn phương thức chuyển khoản VietQR tại quầy (có thể áp voucher ngay trên tab VietQR) hoặc khách chọn tự thanh toán trên `SCR-05` khi Chủ quán đã bật tính năng tại `SCR-26`, **When** khởi tạo giao dịch, **Then** màn hình hiển thị mã VietQR đúng số tiền cuối cùng (gồm thuế/phí dịch vụ nếu có) kèm đếm ngược thời hạn và giữ chỗ lượt dùng voucher; nếu khách tạm đóng ngăn kéo đơn trên `SCR-05`, tiến trình theo dõi trạng thái thanh toán vẫn tiếp tục chạy không bị gián đoạn.
  2. **Given** giao dịch chuyển khoản được cổng thanh toán xác nhận hợp lệ đúng số tiền, **When** hệ thống tiếp nhận tín hiệu, **Then** đơn tự động chốt *Đã thanh toán*, giải phóng toàn bộ bàn về *Trống* (hoặc chờ bếp xong món cuối nếu thanh toán sớm) và đóng hộp thoại QR tức thì; nếu số tiền chuyển về không khớp giao dịch thì hệ thống từ chối chốt đơn (`BR-18`).
  3. **Given** cổng thanh toán gửi xác nhận trễ sau khi đơn đã hủy hoặc đã thu tiền mặt, hoặc khách kiểm tra trạng thái giao dịch tự thanh toán, **When** hệ thống xử lý, **Then** không cộng trùng doanh thu và lưu dấu vết yêu cầu hoàn tiền thủ công cho giao dịch trễ; đồng thời hệ thống bắt buộc xác thực đúng mã phiên bàn và quyền thành viên bàn (chặn xem chéo bàn khác, `BR-19`).
  4. **Given** cổng thanh toán gửi lặp lại nhiều lần thông báo xác nhận cho cùng một giao dịch, hoặc gửi thông báo có chữ ký xác thực không hợp lệ, **When** hệ thống tiếp nhận thông báo xác nhận tự động, **Then** thông báo hợp lệ bị gửi lặp chỉ được xử lý duy nhất **1** lần (chống xử lý trùng, không cộng trùng doanh thu), còn thông báo sai chữ ký bị từ chối ngay và không thay đổi trạng thái đơn/giao dịch (`BR-18`).

### `US-019`: Tra cứu lịch sử hóa đơn & đối soát cuối ca
- **Stage:** `STG-05` | **Persona:** `PER-04 (Cashier)`, `PER-05 (Manager)` | **Priority:** `P1`
- **Traceability:** PO `F3.5`, `F6.3` · Design `SCR-14` · Rules `BR-19`
- **Story:** Là một **Thu ngân**, tôi muốn xem, lọc và in lại lịch sử hóa đơn theo ngày, trạng thái và phương thức thanh toán trên `SCR-14`, để đối soát tiền mặt và chuyển khoản cuối ca chính xác.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-04 (Cashier)`, **When** tôi mở `SCR-14`, **Then** hệ thống tải thành công danh sách hóa đơn phân trang kèm bộ lọc ngày, trạng thái và phương thức thanh toán.
  2. **Given** tôi chọn một hóa đơn bất kỳ trên `SCR-14`, **When** mở chi tiết, **Then** hiển thị đầy đủ danh sách món, ưu đãi/voucher, phương thức thanh toán, tiền khách đưa/tiền thối và nút in lại hóa đơn.
  3. **Given** tôi mở `SCR-14` với nhiều đơn rải rác qua nhiều ngày và có đơn mới phát sinh trong lúc tra cứu, **When** tôi lọc theo loại đơn (*Tại bàn / Mang về*), trạng thái (*Tất cả / Đã thanh toán / Chờ thanh toán / Đang chuẩn bị / Đã hủy*), nhập từ khóa tìm kiếm (mã đơn `#id`, tên bàn có dấu như *"sân"*, từ khóa *"mang ve"*, ký tự đặc biệt `%`/`_`/`\` hoặc chuỗi số quá dài) và bấm **Tải thêm**, **Then** các đơn cùng ngày gom gọn dưới **1 dòng tiêu đề ngày** (*Hôm nay / Hôm qua*), mỗi lượt tải tối đa `25` đơn không trùng/không sót, khớp đúng tên bàn có dấu và từ khóa mang về, ký tự đặc biệt không khớp sai và chuỗi số quá dài trả rỗng an toàn không lỗi hệ thống (`BR-39`).
  4. **Given** tôi đang xem các thẻ/chip thống kê trạng thái trên `SCR-14` và trong khoảng ngày có cả đơn đã bị xóa mềm, **When** tôi bấm chuyển lần lượt từng chip trạng thái (*Đã thanh toán / Chờ thanh toán / Đang chuẩn bị / Đã hủy*), **Then** số đếm trên **3 chip còn lại không bị đưa về `0`**, tổng số đơn khớp đúng giữa danh sách và thống kê, và đơn xóa mềm bị loại trừ khỏi cả hai nơi (`BR-39`).

---

## Stage 6 (`STG-06`): Quản trị Thực đơn, Kho, Nhân sự, Thống kê & Dự báo AI

### `US-020`: Quản trị Thực đơn, Danh mục, Combo, Công thức định lượng (BOM) & Mô tả AI
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P1`
- **Traceability:** PO `F1.2`, `F1.3`, `F5.2`, `F6.1` · Design `SCR-15`, `SCR-16`, `SCR-17` · Rules `BR-20`, `BR-21`, `BR-23`
- **Story:** Là một **Quản lý**, tôi muốn quản trị danh mục, món ăn, combo, nhóm tùy chọn/topping, công thức định lượng (BOM) và dùng AI soạn nhanh mô tả món trên `SCR-15..17`, để thực đơn luôn chính xác và thu hút.
- **Acceptance Criteria:**
  1. **Given** tôi thêm/sửa món hoặc tắt bán một món trên `SCR-15`, **When** lưu thành công, **Then** màn hình thực khách `SCR-05` tự động cập nhật ngay; nếu thay đổi giá món thì không làm đổi giá của các món đã đặt trước đó.
  2. **Given** tôi bấm nút "Gợi ý mô tả bằng AI" trên `SCR-15` hoặc `SCR-17`, **When** AI trả kết quả, **Then** nội dung điền vào ô mô tả để tôi chỉnh sửa trước khi lưu; nếu AI gián đoạn thì tôi vẫn tự nhập mô tả và lưu bình thường.
  3. **Given** tôi tạo hoặc sửa giá bán một món lẻ trên `SCR-15` hoặc gói Combo trên `SCR-17` với mức giá nhỏ hơn `1.000 VND`, **When** tôi bấm Lưu, **Then** hệ thống từ chối lưu và hiển thị thông báo lỗi yêu cầu giá bán đạt tối thiểu `1.000 VND` (`BR-05`).

### `US-021`: Quản lý Voucher, Chương trình Khuyến mãi & Tài khoản Nhân sự
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P1`
- **Traceability:** PO `F3.4`, `F6.4` · Design `SCR-19`, `SCR-20`, `SCR-21` · Rules `BR-04`, `BR-17`, `BR-20`
- **Story:** Là một **Quản lý**, tôi muốn tạo mã voucher, cấu hình khuyến mãi theo khung giờ/ngày và cấp tài khoản nhân sự đúng vai trò trên `SCR-19..21`, để vận hành chiến dịch bán hàng và phân quyền minh bạch.
- **Acceptance Criteria:**
  1. **Given** tôi tạo khuyến mãi theo khung giờ/ngày trong tuần trên `SCR-20` hoặc voucher trên `SCR-19`, **When** lưu thành công, **Then** ưu đãi tự đồng bộ sang màn hình đặt món & thanh toán theo đúng điều kiện cấu hình.
  2. **Given** tôi tạo tài khoản nhân sự mới trên `SCR-21`, **When** gán 1 trong 5 vai trò nội bộ và lưu, **Then** tài khoản có đúng quyền của vai trò đó và áp dụng chính sách đổi mật khẩu lần đầu khi cần.
  3. **Given** tôi đăng nhập bằng `PER-06 (Admin)` trên `SCR-21`, **When** tôi bấm *"Thu hồi toàn bộ phiên"* trên một tài khoản nhân sự khác và xác nhận, **Then** mọi phiên đang mở của nhân sự đó bị ngắt hiệu lực ngay mà không khóa tài khoản; nút này bị ẩn với `PER-05 (Manager)` và trên chính tài khoản của tôi (`BR-03`, `BR-04`).

### `US-022`: Xem Dashboard tổng quan, Top món bán chạy & Hiệu suất nhân sự
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P1`
- **Traceability:** PO `F6.3` · Design `SCR-10`, `SCR-23`, `SCR-24` · Rules `BR-23`, `BR-24`
- **Story:** Là một **Quản lý**, tôi muốn xem nhanh các chỉ số KPI tổng quan, bảng xếp hạng món bán chạy và hiệu suất xử lý đơn của nhân sự trên `SCR-10`, `SCR-23`, `SCR-24`, để điều chỉnh thực đơn và lịch ca kịp thời.
- **Acceptance Criteria:**
  1. **Given** tôi chọn khoảng thời gian trên `SCR-10`, `SCR-23` hoặc `SCR-24`, **When** dữ liệu tải xong, **Then** hiển thị chính xác thẻ KPI (chữ số thẳng hàng), biểu đồ trực quan và bảng xếp hạng Top 3 có phân trang.
  2. **Given** khoảng ngày được lọc không có giao dịch nào, **When** tải dữ liệu, **Then** hiển thị `Empty State` rõ ràng, không phát sinh lỗi giao diện.

### `US-023`: Xem Báo cáo Doanh thu chuyên sâu & Dự báo AI
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F6.2`, `F6.3` · Design `SCR-22`, `SCR-25` · Rules `BR-22`, `BR-23`
- **Story:** Là một **Quản lý hoặc Chủ nhà hàng**, tôi muốn xem báo cáo doanh thu chi tiết theo kỳ (chỉ tính từ các đơn hoàn tất đã thanh toán) và biểu đồ dự báo nhu cầu món/nguyên liệu bằng AI trên `SCR-22` và `SCR-25`, để hoạch định tài chính và nhập hàng chủ động.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)`, **When** mở `SCR-22` và `SCR-25`, **Then** hiển thị đầy đủ dữ liệu doanh thu thực thu, so sánh kỳ trước và khuyến nghị dự báo nhu cầu từ AI (tính cả nguyên liệu từ các món nằm trong Combo).
  2. **Given** nhân sự có vai trò thấp hơn (`PER-04 Cashier`, `PER-03 Chef`, `PER-02 Staff`) cố mở `SCR-22` hoặc `SCR-25`, **When** hệ thống kiểm tra quyền, **Then** bị từ chối truy cập và chuyển sang `SCR-06` (`BR-22`).
  3. **Given** tôi đang xem khoảng ngày có nhiều hơn `20` đơn hoàn tất đã thanh toán trên `SCR-22`, **When** tôi mở bảng *Chi tiết giao dịch* và bấm **Tải thêm**, **Then** mỗi lượt tải nối tiếp tối đa `20` đơn (đầy đủ thời gian thanh toán, nhân viên, trạng thái, tổng tiền) không trùng lặp và khớp đúng khoảng ngày đã chọn (`BR-22`, `BR-39`).

### `US-024`: Tùy chọn cá nhân (VI/EN, Sáng/Tối) & Cấu hình Hệ thống 7 tab (tổng 8 tab)
- **Stage:** `STG-06` | **Persona:** `PER-02..06` (Cá nhân) · `PER-06 (Admin)` (Hệ thống) | **Priority:** `P1`
- **Traceability:** PO `F6.4`, `F6.5` · Design `SCR-26` · Rules `BR-19`, `BR-20`, `BR-22`, `BR-24`
- **Story:** Là một **Nhân sự / Chủ nhà hàng**, tôi muốn tự tùy chỉnh ngôn ngữ `VI/EN` và chế độ Sáng/Tối theo sở thích cá nhân, đồng thời Chủ quán quản trị trọn vẹn 7 nhóm cấu hình nhà hàng (bao gồm bật/tắt tự thanh toán tại bàn) tại `SCR-26`.
- **Acceptance Criteria:**
  1. **Given** bất kỳ nhân sự nào (`PER-02..06`) mở tab Tùy chọn cá nhân trên `SCR-26`, **When** chuyển đổi `Tiếng Việt ↔ English` hoặc `Light ↔ Dark Mode`, **Then** toàn bộ giao diện cập nhật tức thì đạt chuẩn tương phản `DESIGN_SYSTEM.md` và ghi nhớ cho lần truy cập sau.
  2. **Given** tôi là `PER-06 (Admin)`, **When** tôi bật/tắt tùy chọn *Cho phép khách tự thanh toán tại bàn* hoặc cập nhật thông tin quán/logo/hóa đơn ở 7 tab hệ thống trên `SCR-26`, **Then** cấu hình được lưu và đồng bộ tức thời sang màn hình khách & nhân sự; đường dẫn logo bắt buộc dùng giao thức `https://` (từ chối `http://` hoặc định dạng không an toàn); mật khẩu Wi-Fi quán bị ẩn riêng với `PER-03 (Chef)` và hiển thị cho `PER-02` trở lên; nếu vai trò khác cố sửa cấu hình hệ thống sẽ bị chặn quyền (`BR-04`, `BR-22`).
  3. **Given** tôi là `PER-06 (Admin)` cấu hình vị trí & widget thời tiết trên `SCR-26`, **When** tôi chọn tỉnh/thành *(34 đơn vị hành chính sau 01/07/2025)*, tìm theo địa chỉ quán *(giới hạn `30 lượt/phút`, tên khu vực tối đa `100 ký tự`)*, nhấp lên bản đồ tương tác hoặc bấm lấy vị trí hiện tại, **Then** hệ thống áp dụng kiểm soát sai số GPS 3 mức *(> 1000m từ chối ghi đè và cảnh báo vàng theo `km`; 200m < sai số ≤ 1000m cập nhật tọa độ kèm cảnh báo; ≤ 200m cập nhật bình thường)*, giữ nguyên tên khu vực đã nhập *(hoặc để trống)* mà không tự suy tên tỉnh từ khoảng cách, chặn lưu nếu bật widget khi thiếu cặp tọa độ hợp lệ, và khi widget bị tắt thì `SCR-05` hiển thị lời chào mặc định mà không hiển thị dữ liệu thời tiết (`BR-22`).
  4. **Given** tôi mở khu vực *Nhật ký bảo mật hệ thống* trên `SCR-26`, **When** tôi đăng nhập bằng `PER-06 (Admin)`, lọc theo loại sự kiện (bao gồm lỗi thiết lập/xác nhận/tắt 2FA), mức độ cảnh báo, tìm email người thực hiện (có độ trễ nhẹ `300ms`, khớp nguyên văn `%`/`_`/`\`) và bấm **Tải thêm**, **Then** danh sách tải nối tiếp từng lượt `25` sự kiện mới nhất trước không trùng lặp, không chứa mật khẩu/OTP/token; các vai trò `PER-01..05` không thấy mục này và bị chặn truy cập (`BR-04`, `BR-39`).

### `US-029`: Xem AI Tóm tắt ca & Phân tích điều hành thông minh trên Dashboard
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F6.6` · Design `SCR-10` · Rules `BR-04`, `BR-24`, `BR-31`
- **Story:** Là một **Quản lý hoặc Chủ nhà hàng**, tôi muốn bấm *"Phân tích nhanh bằng AI"* ngay trên Dashboard `SCR-10` cho khung thời gian đã chọn (*Hôm nay / 7 ngày / 30 ngày*), để nắm ngay tình hình doanh thu so với kỳ trước, điểm nghẽn bếp/phục vụ/kho và 2–3 việc cần xử lý ngay.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-05 (Manager)` hoặc `PER-06 (Admin)` và mở `SCR-10`, **When** tôi chọn khung thời gian hợp lệ (≤ 90 ngày) và bấm *"Phân tích nhanh bằng AI"*, **Then** hệ thống hiển thị trạng thái đang tải (skeleton) rồi trả về dải chỉ số thực tế *(doanh thu + % so kỳ trước, đơn hoàn tất/hủy, món bếp quá hạn > 20p, yêu cầu bàn quá SLA > 5p, nguyên liệu chạm ngưỡng thấp)*, tiêu đề tóm tắt, danh sách điểm nhấn, cảnh báo bất thường theo mức độ (`Danger`/`Warning`/`Info`) và 2–3 khuyến nghị cụ thể bằng đúng ngôn ngữ `VI`/`EN` đang chọn. *(Happy Path & Real Grounding)*
  2. **Given** dịch vụ AI đang tắt, quá tải hoặc trả về dữ liệu sai định dạng, **When** tôi bấm phân tích trên `SCR-10`, **Then** hệ thống vẫn trả về bản phân tích điều hành tổng hợp tự động từ số liệu thực tế kèm nhãn nhận diện rõ nguồn dự phòng, không hiển thị lỗi trống; nếu khoảng ngày không hợp lệ *(ngày bắt đầu > ngày kết thúc hoặc > 90 ngày)* hoặc gặp lỗi kết nối/hết hạn mức lượt gọi, giao diện hiển thị thông báo lỗi rõ ràng kèm nút thử lại. *(Fallback & Error/Validation States)*
  3. **Given** nhân sự có vai trò `PER-02 (Staff)`, `PER-03 (Chef)` hoặc `PER-04 (Cashier)` cố gửi yêu cầu phân tích điều hành AI, **When** hệ thống kiểm tra quyền, **Then** bị từ chối truy cập theo phân cấp quyền (`BR-04`, `BR-31`). *(RBAC)*

### `US-030`: AI Gợi ý nhập kho thông minh từ BOM + Dự báo bán trên `SCR-18`
- **Stage:** `STG-03`, `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-03 (Chef)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F5.6` · Design `SCR-18` · Rules `BR-04`, `BR-11`, `BR-24`, `BR-32`
- **Story:** Là một **Quản lý hoặc Đầu bếp**, tôi muốn xem danh sách đề xuất nhập bù nguyên liệu từ định mức BOM nhân với tốc độ bán dự kiến trong 3/7/14 ngày tới và bấm *"Nhập nhanh"* 1 chạm, để nhập hàng kịp trước khi hết món bán.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` và mở `SCR-18`, **When** tôi chọn khung dự báo `3 / 7 / 14 ngày` và bấm *"Phân tích nhập kho AI"*, **Then** hệ thống hiển thị danh sách nguyên liệu kèm tồn khả dụng, nhu cầu dự kiến, số ngày còn đủ dùng, badge mức khẩn cấp (`CRITICAL`/`HIGH`/`MEDIUM`), chi phí dự kiến và lý do món tiêu thụ chính.
  2. **Given** một nguyên liệu đang thiếu hoặc sắp hết trên thẻ đề xuất, **When** tôi bấm **"Nhập nhanh"**, **Then** hộp thoại nhập kho mở lên với số lượng gợi ý và ghi chú điền sẵn để tôi kiểm tra và xác nhận nhập kho.
  3. **Given** dịch vụ AI đang tắt/lỗi hoặc tôi là `PER-02`/`PER-04` cố gọi tính năng này, **Then** vai trò hợp lệ vẫn nhận được tính toán dự phòng xác định đầy đủ từ BOM + sức bán kèm nhãn phân biệt nguồn tổng hợp theo quy tắc; vai trò `PER-02`/`PER-04` bị chặn quyền (`BR-32`).

### `US-031`: AI Đề xuất Combo bán kèm & Khung giờ Khuyến mãi trên `SCR-17` / `SCR-20`
- **Stage:** `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F6.7` · Design `SCR-17`, `SCR-20` · Rules `BR-04`, `BR-17`, `BR-20`, `BR-24`, `BR-33`
- **Story:** Là một **Quản lý**, tôi muốn nhận gợi ý tạo Combo từ các cặp món khách hay gọi chung trên `SCR-17` và gợi ý khung giờ Khuyến mãi cho giờ vắng khách trên `SCR-20`, kèm nút tạo bản nháp 1 chạm trước khi lưu.
- **Acceptance Criteria:**
  1. **Given** tôi là `PER-05` hoặc `PER-06`, **When** tôi bấm *"AI Đề xuất Combo"* trên `SCR-17` (hoặc *"AI Đề xuất Khung giờ"* trên `SCR-20`), **Then** hệ thống trả về các gói combo ≥ 2 món còn bán có giá ưu đãi hợp lý (hoặc khung giờ thấp điểm giảm 5%–40% kèm ngày áp dụng).
  2. **Given** tôi chọn *"Tạo Combo từ gợi ý"* trên `SCR-17` hoặc *"Tạo Khuyến mãi từ gợi ý"* trên `SCR-20`, **When** form tạo mới mở ra, **Then** tên, thành phần món/giá ưu đãi hoặc khung giờ/ngày/tỷ lệ giảm đã được điền sẵn dưới dạng bản nháp để tôi chỉnh sửa và bấm Lưu tạo mới (`BR-33`).
  3. **Given** nhân sự có vai trò `PER-02`, `PER-03` hoặc `PER-04` cố gọi chức năng đề xuất này, **Then** bị từ chối quyền truy cập (`BR-04`, `BR-33`).

### `US-032`: AI Cảnh báo dị ứng & Ưu tiên ghi chú tự do cho Bếp & Phục vụ
- **Stage:** `STG-03`, `STG-04` | **Persona:** `PER-03 (Chef)`, `PER-02 (Staff)`, `PER-05 (Manager)` | **Priority:** `P0`
- **Traceability:** PO `F2.6` · Design `SCR-12`, `SCR-27`, `SCR-11` · Rules `BR-04`, `BR-12`, `BR-24`, `BR-34`
- **Story:** Là một **Đầu bếp hoặc Nhân viên phục vụ**, tôi muốn ghi chú có từ khóa dị ứng hoặc yêu cầu khẩn từ khách phải bật cảnh báo đỏ tức thì trên thẻ món KDS `SCR-12`, chi tiết đơn `SCR-11` và hàng đợi `SCR-27`, đồng thời dùng AI phân tích toàn bộ ghi chú đang mở để biết chính xác việc cần làm.
- **Acceptance Criteria:**
  1. **Given** có món đang chờ/nấu hoặc yêu cầu bàn mang ghi chú *"dị ứng đậu phộng, không hải sản"* hoặc *"bé nhỏ làm không cay gấp"*, **When** thẻ hiển thị trên `SCR-12`, `SCR-27` hoặc `SCR-11`, **Then** badge cảnh báo dị ứng (`Danger`) / khẩn (`Warning`) hiển thị ngay lập tức và `SCR-12` hỗ trợ nút lọc *"Dị ứng / Ưu tiên"*.
  2. **Given** tôi là `PER-02`, `PER-03`, `PER-04`, `PER-05` hoặc `PER-06`, **When** tôi bấm *"Phân tích ghi chú bằng AI"* trên `SCR-12` hoặc `SCR-27`, **Then** danh sách cảnh báo được xếp theo thứ tự `CRITICAL → HIGH → NORMAL` kèm hướng dẫn xử lý ngắn gọn, và không bao giờ hạ mức cảnh báo `CRITICAL` đã phát hiện xác định (`BR-34`).
  3. **Given** không có ghi chú nào đang mở hoặc người dùng là `PER-01` (Khách) gửi yêu cầu phân tích nội bộ, **Then** giao diện hiển thị trạng thái rỗng an toàn còn khách bị từ chối quyền truy cập.

### `US-033`: AI Gợi ý công thức định lượng (BOM) & Kiểm tra giá vốn món (`SCR-18`)
- **Stage:** `STG-03`, `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-03 (Chef)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F5.7` · Design `SCR-18` · Rules `BR-21`, `BR-24`, `BR-35`
- **Story:** Là một **Quản lý hoặc Đầu bếp**, tôi muốn thiết lập đơn giá vốn nguyên liệu, nhìn thấy ngay tỷ lệ Giá vốn / Giá bán (Food Cost %) khi soạn định mức BOM và nhờ AI gợi ý định mức kèm cảnh báo biên lợi nhuận.
- **Acceptance Criteria:**
  1. **Given** tôi mở hộp thoại Thêm/Sửa nguyên liệu trên `SCR-18`, **When** tôi nhập `Giá vốn / đơn vị ≥ 0` và lưu, **Then** giá vốn được lưu chính xác; khi mở hộp thoại Định mức món, thanh **Kiểm tra giá vốn** cập nhật trực tiếp tổng giá vốn, tỷ lệ Food Cost % và mức cảnh báo (`HEALTHY` / `WARNING` / `CRITICAL` / `MISSING_COST`).
  2. **Given** tôi bấm *"AI Gợi ý định mức & Kiểm tra giá vốn"* trong hộp thoại Định mức, **When** AI trả về kết quả, **Then** danh sách nguyên liệu gợi ý chỉ chứa nguyên liệu hợp lệ từ kho, đi kèm giá vốn dự kiến và khuyến nghị giá bán; riêng `PER-05`/`PER-06` thấy nút **"Áp dụng công thức AI"** điền nhanh vào form và bấm Lưu, còn `PER-03` chỉ xem đề xuất và không được lưu BOM (`BR-21`, `BR-35`).
  3. **Given** một nguyên liệu đang nhập giá vốn âm `< 0` hoặc khoảng AI bị gián đoạn, **Then** hệ thống báo lỗi validation tại trường nhập (nếu âm) hoặc dùng phân tích giá vốn xác định theo quy tắc kèm nhãn nguồn dự phòng.

### `US-034`: Nhập kho hàng loạt bằng chụp ảnh hóa đơn (AI đọc ảnh) trên `SCR-18`
- **Stage:** `STG-03`, `STG-06` | **Persona:** `PER-05 (Manager)`, `PER-03 (Chef)`, `PER-06 (Admin)` | **Priority:** `P2`
- **Traceability:** PO `F5.8` · Design `SCR-18` · Rules `BR-04`, `BR-11`, `BR-24`, `BR-36`
- **Story:** Là một **Quản lý hoặc Đầu bếp**, tôi muốn chụp ảnh hoặc tải lên ảnh hóa đơn nhập hàng để hệ thống tự động đọc danh sách nguyên liệu, quy đổi đơn vị phù hợp và cho tôi rà soát trước khi xác nhận nhập kho hàng loạt, để tiết kiệm thời gian nhập liệu thủ công mà vẫn chính xác tồn kho.
- **Acceptance Criteria:**
  1. **Given** tôi đăng nhập bằng `PER-03`, `PER-05` hoặc `PER-06` tại `SCR-18` và mở hộp thoại *"Nhập từ hóa đơn AI"*, **When** tôi chụp hoặc chọn ảnh hóa đơn hợp lệ (`JPEG`/`PNG`/`WebP` ≤ 5MB) và bấm quét, **Then** hệ thống hiển thị thông tin nhà cung cấp, bảng các dòng hàng trích xuất đã tự khớp nguyên liệu kho theo ranh giới từ (tránh khớp nhầm chuỗi con) kèm quy đổi đơn vị tự động *(ví dụ: `2 kg` → `2.000 g`)* và gắn cảnh báo lệch đơn vị cho các dòng không quy đổi được hoặc có số lượng quy đổi dưới `0,001` (không làm tròn thành `0,000`) để tôi chỉnh sửa trước khi xác nhận. *(Happy Path & Unit Conversion)*
  2. **Given** kết quả trích xuất đã hiển thị trên bảng rà soát, **When** tôi là `PER-05`/`PER-06` chỉnh lại nguyên liệu/số lượng, tích chọn cập nhật đơn giá vốn và bấm *"Xác nhận nhập kho"*, **Then** toàn bộ các dòng được chọn được cộng tồn kho nguyên tử trong cùng một giao dịch, ghi đầy đủ lịch sử biến động kèm mã hóa đơn và cập nhật giá vốn mới; riêng với `PER-03 (Chef)`, hệ thống chỉ cho phép nhập số lượng tồn kho và chặn cập nhật giá vốn (`BR-36`). *(Review, Atomic Batch & RBAC)*
  3. **Given** tệp tải lên sai định dạng/vượt quá 5MB, dịch vụ AI gián đoạn không đọc được hóa đơn, hoặc nhân sự `PER-02`/`PER-04` cố gọi chức năng quét/nhập kho hàng loạt, **Then** giao diện báo lỗi thân thiện không làm mất dữ liệu (cho phép thêm dòng nhập tay nếu AI gián đoạn), còn `PER-02`/`PER-04` bị chặn quyền truy cập (`BR-04`, `BR-36`). *(Validation, Fallback & Security)*

### `US-035`: Xem gói dịch vụ, dùng thử Pro 14 ngày & nâng cấp tự động qua VietQR (`SCR-28`)
- **Stage:** `STG-06` | **Persona:** `PER-06 (Admin)`, `PER-05 (Manager)` | **Priority:** `P1`
- **Traceability:** PO `F6.8` · Design `SCR-28` · Rules `BR-04`, `BR-24`, `BR-37`, `BR-38`
- **Story:** Là một **Chủ nhà hàng**, tôi muốn xem gói dịch vụ hiện tại và mức sử dụng bàn/nhân sự trên `SCR-28`, kích hoạt dùng thử Pro 14 ngày hoặc thanh toán nâng cấp Pro Tháng/Năm qua VietQR, để mở khóa tức thì bộ trợ lý AI khách hàng, AI vận hành và gỡ giới hạn bàn/nhân sự mà không cần duyệt thủ công.
- **Acceptance Criteria:**
  1. **Given** nhà hàng đang ở gói `FREE` và chưa từng dùng thử, **When** tôi là `PER-06` bấm **"Dùng thử Pro 14 ngày miễn phí"** trên `SCR-28` hoặc trong hộp thoại nâng cấp, **Then** gói chuyển ngay sang `PRO (TRIALING)` có hiệu lực 14 ngày, các tính năng Pro mở khóa tức thì trên toàn hệ thống, và nếu bấm kích hoạt dùng thử lần thứ hai thì bị từ chối (`BR-38`). *(Trial Activation & One-Time Guard)*
  2. **Given** tôi là `PER-06` chọn gói **Pro Tháng** hoặc **Pro Năm** trên `SCR-28` và bấm thanh toán VietQR, **When** tôi quét mã chuyển khoản thành công (hoặc bấm *"Kiểm tra thanh toán"* đồng bộ giao dịch đã trả), **Then** hóa đơn chuyển sang *Đã thanh toán*, gói nâng lên `PRO (ACTIVE)` kèm cộng dồn 30/365 ngày hiệu lực, lịch sử hóa đơn được lưu và mọi màn hình đang mở tự động mở khóa tính năng Pro không cần tải lại trang (`BR-38`). *(VietQR Auto-Upgrade & Idempotency)*
  3. **Given** tôi đăng nhập bằng `PER-05 (Manager)`, **When** tôi mở `SCR-28`, **Then** tôi xem được gói hiện tại, hạn mức sử dụng và lịch sử hóa đơn nhưng các nút kích hoạt dùng thử / khởi tạo thanh toán nâng cấp bị ẩn và bị từ chối quyền (`BR-04`, `BR-38`). *(RBAC)*

### `US-036`: Kiểm soát tính năng Pro 2 lớp (Thông báo nâng cấp UI + Bảo vệ nghiệp vụ) & Hạ gói an toàn
- **Stage:** `STG-02`, `STG-03`, `STG-06` | **Persona:** `PER-01..06` | **Priority:** `P0`
- **Traceability:** PO `F6.8` · Design `SCR-05`, `SCR-10`, `SCR-12`, `SCR-17`, `SCR-18`, `SCR-20`, `SCR-27`, `SCR-28` · Rules `BR-24`, `BR-37`
- **Story:** Là một **Quản lý hoặc Nhân sự**, tôi muốn sử dụng trọn vẹn thao tác kho và định mức BOM thủ công ở gói Free, đồng thời nhìn thấy rõ các tính năng AI thuộc gói Pro kèm hướng dẫn nâng cấp thân thiện và không bị mất dữ liệu khi gói hết hạn.
- **Acceptance Criteria:**
  1. **Given** nhà hàng đang ở gói `FREE` (hoặc gói `PRO` đã hết hạn), **When** nhân sự/quản lý mở `SCR-10`, `SCR-12`, `SCR-17`, `SCR-18`, `SCR-20` hoặc `SCR-27`, **Then** các thao tác kho và định mức BOM thủ công trên `SCR-18` (thêm/sửa nguyên liệu, nhập kho, điều chỉnh tồn, sửa công thức BOM và xem giá vốn cục bộ) hoạt động bình thường; trong khi mọi nút tính năng AI (AI Tóm tắt ca, AI Combo/Khuyến mãi, AI Dự báo nhập kho, AI Quét hóa đơn, AI Gợi ý BOM & giá vốn, AI Phân tích ghi chú dị ứng) hiển thị nhãn **`PRO`** và mở hộp thoại nâng cấp khi bấm vào thay vì báo lỗi kỹ thuật (`BR-37`). *(Hộp thoại nâng cấp mềm & Hạ gói an toàn)*
  2. **Given** nhà hàng đang ở gói `FREE`, **When** hệ thống kiểm tra hạn mức tạo mới/kích hoạt lại vượt quá **10 bàn** hoặc **5 tài khoản nhân sự**, **Then** hệ thống từ chối kèm thông báo vượt hạn mức gói; đồng thời `SCR-05` tự động ẩn nút trợ lý AI khách hàng (`BR-37`). *(Plan Limits & UI Hiding)*
  3. **Given** nhà hàng đang ở gói `FREE` (hoặc `PRO` hết hạn), **When** bất kỳ yêu cầu nào gọi trực tiếp chức năng AI vận hành hoặc AI chat khách hàng (bỏ qua giao diện), **Then** lớp bảo vệ của hệ thống từ chối thực thi kèm thông báo yêu cầu nâng cấp gói `PRO` (`BR-37`). *(Bảo vệ 2 lớp)*
