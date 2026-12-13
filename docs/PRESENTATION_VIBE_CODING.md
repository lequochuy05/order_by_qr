# Vibe Coding trong Dự Án QROS

> **Từ "prompt theo cảm hứng" đến làm việc với AI có kiểm soát**  
> **Dự án:** QROS — Hệ thống đặt món bằng QR & quản lý vận hành nhà hàng

---

## 1. Bắt đầu từ một thực tế

Khi mới áp dụng **Vibe Coding** (lập trình cộng tác cùng AI), cảm giác ban đầu là **rất nhanh** — chỉ cần mô tả ý tưởng, AI có thể sinh giao diện và mã nguồn chỉ trong vài phút.

Nhưng khi dự án QROS lớn dần với nhiều vai trò người dùng (Khách hàng, Phục vụ, Bếp, Thu ngân, Quản lý, Chủ quán), cách **"prompt gì làm nấy"** nhanh chóng lộ ra **3 vấn đề lớn**:

- **Giao diện rời rạc (*AI Slop*):** Mỗi màn hình một kiểu màu, thiếu trạng thái rỗng, lỗi hoặc mất mạng.
- **Mất ngữ cảnh giữa các phiên làm việc:** Phiên sau AI quên quy ước của phiên trước; phần Thiết kế, Phân tích nghiệp vụ và Code mỗi nơi hiểu một kiểu.
- **Ảo giác "đã xong":** AI báo đã hoàn thành, nhưng thực tế lại làm lệch luồng cũ hoặc để tài liệu và code đi hai hướng khác nhau.

> **Nhận ra cốt lõi:** Vibe Coding không phải là buông lỏng cho AI muốn viết gì thì viết — muốn đi nhanh mà không vỡ dự án, cần đặt AI vào một **bộ khung kiểm soát (Harness)**.

---

## 2. Cách nhóm tổ chức lại quy trình Vibe Coding

Thay vì giao tiếp rời rạc qua từng đoạn chat, nhóm xây dựng **3 mảnh ghép** để dẫn dắt AI:

```mermaid
flowchart LR
    A["1. Bộ não chung<br/>(Knowledge + Skills + Rules)"] --> B["2. Đi từng bước có duyệt<br/>(Spec → Plan → Tasks → Code)"]
    B --> C["3. Hàng rào kiểm chứng<br/>(Test tự động + Review)"]
    C -.->|"Đề xuất cập nhật (Con người duyệt)"| A
```

---

## 3. Mảnh ghép 1 — Cho AI dùng chung một "bộ não"

Để AI không phải đoán mò ở mỗi lần mở phiên mới, nhóm gom toàn bộ tri thức dự án về **một nguồn duy nhất** và tổ chức theo đúng trình tự làm sản phẩm ngoài thực tế:

```mermaid
flowchart LR
    PO["PO<br/>Bài toán & Ý tưởng"] --> DES["Design<br/>Giao diện & Trải nghiệm"]
    DES --> BA["BA<br/>Quy tắc & User Story"]
    BA --> SE["System Design<br/>Kiến trúc kỹ thuật"]
    SE --> CODE["SDD & Code<br/>Triển khai thực tế"]
```

- **Tập trung tài liệu về một chỗ (`docs/knowledge/`):** Mọi vai trò đều đọc từ cùng một nguồn, liên kết bằng mã truy vết xuyên suốt từ ý tưởng tới màn hình và tính năng.
- **Đóng gói quy trình thành Skills theo vai trò (`.agents/skills/`):** Tách rõ vai trò PO, Design, BA, System Design và Coding; tầng sau **bắt buộc đọc đủ đầu vào của tầng trước** rồi mới làm.
- **Giữ sạch ranh giới từng vai trò:** PO chỉ nói về bài toán và người dùng; Design chỉ nói về trải nghiệm và hệ thiết kế; BA chỉ nói về quy tắc nghiệp vụ — tránh tình trạng AI trộn lẫn chi tiết kỹ thuật vào ngay từ khâu lên ý tưởng.
- **Luật tự nạp theo ngữ cảnh (`AGENTS.md` & `.agents/rules/`):** AI chạm tới khu vực nào thì tự động đọc đúng quy ước của khu vực đó thay vì phải nhắc đi nhắc lại trong prompt.

---

## 4. Mảnh ghép 2 — Từ "Prompt bừa" sang làm theo Spec

Trước khi cho AI đụng vào mã nguồn của một tính năng mới, nhóm áp dụng **Spec-Driven Development** với 3 nguyên tắc rất đơn giản:

1. **Chốt trước khi code:** AI phải trình bày rõ **làm gì (`spec`) → sửa những đâu (`plan`) → chia từng bước (`tasks`)** và **dừng lại chờ con người duyệt** trước khi viết code.
2. **Phân biệt rõ lúc nào đi nhanh, lúc nào phải đi chậm:**
   - **Việc nhỏ** (chỉnh giao diện, sửa lỗi vặt không ảnh hưởng nghiệp vụ) → đi **đường nhẹ (Fast Track)** cho nhanh.
   - **Tính năng mới hoặc vùng nhạy cảm** (đăng nhập, phân quyền, thanh toán, tồn kho) → bắt buộc đi **đủ quy trình**, tuyệt đối không đi tắt.
3. **Không để AI tự ý sửa nguồn chân lý:** Khi code xong có phát sinh thay đổi, AI chỉ **liệt kê điểm lệch và đề xuất chỉnh sửa (Sync-Back Proposal)**; **con người duyệt** rồi mới cập nhật vào tài liệu chung.

---

## 5. Mảnh ghép 3 — Không tin lời AI, tin vào hàng rào kiểm chứng

Trong Vibe Coding, câu nói dễ đánh lừa nhất của AI là *"mọi thứ đã hoạt động ổn định"*. Vì vậy nhóm thiết lập nguyên tắc: **mọi thay đổi AI tạo ra đều phải đi qua hàng rào kiểm tra tự động trước khi coi là xong**:

- **Kiểm tra kiến trúc & quy ước:** Máy tự phát hiện nếu AI vô tình phá cấu trúc module, viết sai quy chuẩn ngôn ngữ hay lệch định dạng.
- **Kiểm tra chức năng gắn liền từng bước:** Không để dồn test về cuối; làm xong phần nào kiểm chứng ngay phần đó.
- **Kiểm tra trải nghiệm đa thiết bị:** Soi lại giao diện thực tế theo từng vai trò trên điện thoại, máy tính bảng và máy tính để chặn lỗi hiển thị và tương phản sáng/tối.
- **Con người giữ chốt duyệt cuối:** Các quyết định về bảo mật, trải nghiệm người dùng và đồng bộ tài liệu luôn do thành viên nhóm kiểm duyệt trực tiếp.

---

## 6. Trước & Sau khi áp dụng Vibe Coding có kiểm soát

| Khía cạnh | Trước (Prompt tự do) | Sau (Vibe Coding có khung kiểm soát) |
|---|---|---|
| **Cách ra lệnh cho AI** | Viết prompt dài, phải giải thích lại bối cảnh mỗi lần chat | Prompt ngắn gọn — AI tự đọc ngữ cảnh từ Knowledge Hub & Rules |
| **Giao diện (UI/UX)** | Dễ rơi vào *AI slop*, lệch màu và thiếu trạng thái phụ | Đồng bộ theo Design System, đủ sáng/tối và đa thiết bị |
| **Thêm tính năng lớn** | Hay làm hỏng luồng cũ, khó kiểm soát phạm vi | Đi mượt theo chuỗi *Ý tưởng → Thiết kế → Nghiệp vụ → Spec → Code* *(áp dụng thành công cho các tính năng như Gọi nhân viên tại bàn, bộ Trợ lý AI, Nâng cấp gói Pro)* |
| **Đồng bộ tài liệu & code** | Tài liệu nhanh chóng lỗi thời so với code | Có bước đối chiếu và duyệt cập nhật ngược rõ ràng |

---

## 7. 4 Bài học nhóm rút ra về Vibe Coding

1. **AI giúp tăng tốc mạnh, nhưng khung kiểm soát mới quyết định dự án có đi đường dài được hay không.**
2. **Ngữ cảnh càng gọn và đúng vai trò, kết quả AI tạo ra càng ít phải sửa đi sửa lại.**
3. **Biết chỗ nào cần nhanh, chỗ nào phải chặt:** Dùng đường nhẹ cho việc nhỏ, nhưng luôn khóa chặt ở các luồng nghiệp vụ quan trọng.
4. **Vai trò của lập trình viên đang dịch chuyển:** Không còn chỉ tập trung vào việc tự gõ từng dòng mã lặp lại, mà chuyển sang **định hình bài toán, thiết kế hệ thống ràng buộc và kiểm duyệt chất lượng đầu ra**.
