# 01 – Đặc tả sản phẩm "Lumath"

> Phiên bản đặc tả: 1.0 · Phạm vi: bản web hoàn chỉnh cho đồ án học phần CH2021 (Đổi mới sáng tạo và Khởi nghiệp).
> Nguồn: báo cáo dự án (`docs/reference/bao-cao-du-an.md`) và bản thử HTML (`docs/reference/lumath-ban-thu.html`).

## 1. Tầm nhìn và vấn đề

**Khẩu hiệu:** *Mỗi buổi dạy kèm là một bước tiến có bằng chứng.*

| | |
|---|---|
| Vấn đề chính | Gia sư dễ mất học viên vì phụ huynh không thấy con tiến bộ. |
| Vấn đề phụ | Gia sư khó soạn đề riêng vì không nắm lỗ hổng từng học sinh. |
| Giải pháp | Vòng lặp dữ liệu học tập quanh hồ sơ từng học sinh: gom dữ liệu → chọn độ khó bằng quy tắc → AI soạn đề nhắm lỗ hổng → kiểm định đáp án → gia sư chấm nhanh → phân tích → cập nhật bản đồ lỗ hổng → báo cáo phụ huynh. |
| Điểm khác biệt | Phân tích **theo từng học sinh, theo kỹ năng, qua thời gian**; gia sư giữ quyền quyết định; mọi điều chỉnh độ khó đều có lý do hiển thị. |

## 2. Người dùng

| Vai trò | Mô tả | Quyền trong ứng dụng |
|---|---|---|
| **Gia sư** (người dùng chính) | Dạy kèm Toán THCS 1–1 hoặc nhóm nhỏ, kèm 4–10 học sinh | Đăng ký/đăng nhập; toàn quyền với học sinh, đề, kết quả, báo cáo của mình |
| **Phụ huynh** | Nhận báo cáo tiến bộ | Không cần tài khoản; chỉ xem trang báo cáo công khai qua liên kết có mã bí mật |
| **Khách demo** | Người chấm đồ án, bạn cùng lớp | Nút "Dùng thử với dữ liệu mẫu" đăng nhập vào tài khoản demo đã có sẵn 3 học sinh |

Học sinh **không** đăng nhập trong phạm vi này (gia sư in đề hoặc chiếu đề).

## 3. Danh sách tính năng

Mức ưu tiên: **P0** bắt buộc cho demo, **P1** nên có, **P2** nếu kịp.

| Mã | Tính năng | Ưu tiên |
|---|---|---|
| F01 | Tài khoản gia sư (email + mật khẩu) và tài khoản demo | P0 |
| F02 | Hồ sơ học sinh (CRUD) với ghi chú có cấu trúc | P0 |
| F03 | Soạn đề bằng AI: đề kiểm tra đầu vào / đề luyện theo ghi chú | P0 |
| F04 | Gợi ý cơ cấu độ khó theo quy tắc minh bạch (kèm lý do) | P0 |
| F05 | Xem, sửa, sắp xếp câu hỏi; hiển thị công thức (KaTeX); in đề A4 và đáp án | P0 |
| F06 | Kiểm tra chéo đáp án bằng một lượt AI giải độc lập | P0 |
| F07 | Chấm nhanh từng câu + ghi chú nguyên nhân + đánh giá độ vừa sức | P0 |
| F08 | Phân tích lỗi lặp lại bằng AI và gợi ý cho đề kế tiếp | P0 |
| F09 | Bản đồ lỗ hổng kỹ năng của từng học sinh | P0 |
| F10 | Báo cáo tiến bộ cho phụ huynh (tin nhắn để dán Zalo + trang chia sẻ) | P0 |
| F11 | Ngân hàng câu hỏi: tìm, lọc, kéo thả ghép đề | P1 |
| F12 | Kho lỗi thường gặp theo chủ đề + gia sư thêm lỗi riêng | P1 |
| F13 | Đính kèm đề mẫu (ảnh, PDF, Word) khi soạn | P1 |
| F14 | Chấm từ ảnh bài làm, AI đề xuất, gia sư duyệt | P2 |
| F15 | Trang tổng quan (dashboard) của gia sư | P1 |
| F16 | Chỉ báo chế độ AI (Claude / Gemini / Dữ liệu mẫu) và trang Cài đặt | P0 |

Ngoài phạm vi: thanh toán thật, ứng dụng di động gốc, tài khoản học sinh, nhiều môn học (chỉ thiết kế để mở rộng sau).

---

## 4. Đặc tả chi tiết từng tính năng

### F01 – Tài khoản
- Đăng ký bằng họ tên, email, mật khẩu (≥ 8 ký tự). Đăng nhập, đăng xuất, phiên lưu bằng cookie httpOnly.
- Nút **"Dùng thử với dữ liệu mẫu"** ở trang đăng nhập: đăng nhập vào tài khoản `demo@lumath.vn` (được tạo bởi `pnpm db:seed`). Dữ liệu demo có thể đặt lại bằng nút "Khôi phục dữ liệu mẫu" trong Cài đặt.
- **Tiêu chí chấp nhận:** người chưa đăng nhập bị chuyển về `/dang-nhap` khi vào trang cần đăng nhập; trang báo cáo phụ huynh `/bao-cao/:token` không cần đăng nhập.

### F02 – Hồ sơ học sinh
Trường dữ liệu:
- `name` (bắt buộc, ≤ 60 ký tự), `grade` (6–9), `avatarColor` (tự sinh).
- Ghi chú có cấu trúc (mỗi trường ≤ 500 ký tự, đều không bắt buộc): **Mức học hiện tại**, **Lỗi hay mắc**, **Thái độ khi học**, **Mục tiêu và thời hạn**. Có ví dụ gợi ý (placeholder) cho từng ô.
- Thao tác: tạo, sửa, lưu trữ (ẩn khỏi danh sách), xóa vĩnh viễn (xác nhận 2 bước, xóa kèm đề và kết quả).
- Trang chi tiết học sinh có các tab: **Tổng quan · Soạn đề · Lịch sử đề · Bản đồ lỗ hổng · Báo cáo phụ huynh**.
- **Tiêu chí chấp nhận:** danh sách hiển thị tên, lớp, số đề, độ chính xác gần nhất, trạng thái "cần chú ý" khi đề gần nhất bị đánh giá *Quá khó* hoặc tỉ lệ đúng < 40%.

### F03 – Soạn đề bằng AI
Biểu mẫu soạn đề (theo từng bước, có thể quay lại):
1. **Loại đề**: *Kiểm tra đầu vào* (trải đều kỹ năng, không cài bẫy riêng) hoặc *Luyện theo ghi chú* (dựa trên hồ sơ và kết quả đề trước). Nếu học sinh chưa có đề nào được chấm, gợi ý chọn đề đầu vào.
2. **Nội dung**: chọn lớp của nội dung (mặc định lớp của em, cho phép chọn khác), chọn một hoặc nhiều **chủ đề** theo mục lục GDPT 2018 (sách Kết nối tri thức), có ô "Nội dung khác" tự nhập. Có thể chọn sâu tới **kỹ năng** trong chủ đề.
3. **Cơ cấu câu hỏi**: số câu **trắc nghiệm** và **tự luận** theo 3 mức *Dễ / Trung bình / Khó*. Tổng 3–20 câu. Giá trị mặc định lấy từ F04. Hiển thị ước tính thời gian làm bài (Dễ 2 phút, TB 4 phút, Khó 7 phút mỗi câu).
4. **Tùy chọn**: "Gia sư muốn tập trung" (văn bản tự do, ví dụ "đổi dấu khi chuyển vế"), "Yêu cầu hoặc mẫu đề" (văn bản), đính kèm (F13), công tắc **Soạn kỹ** (dùng mô hình mạnh hơn, chậm hơn).
5. Bấm **Soạn đề** → màn hình chờ hiển thị tiến độ thật (`Đã xong 3/8 câu`) nhận qua luồng sự kiện (SSE); có nút **Dừng**.

Yêu cầu với đề do AI sinh (được ép bằng schema đầu ra):
- Đúng số câu từng mức, từng loại; mỗi phần xếp từ dễ đến khó.
- Mỗi câu có: `type` (`mcq` | `essay`), `level` (`easy` | `medium` | `hard`), `skillId` (**bắt buộc chọn từ danh sách kỹ năng của chủ đề**), `target` (lỗ hổng nhắm tới hoặc `null`), `text` (Markdown + LaTeX trong `$...$`), `choices` (4 phương án nếu là trắc nghiệm), `answer`, `solution` (≤ 4 dòng), `distractors` (với trắc nghiệm: mỗi phương án sai gắn `errorId` của lỗi thường gặp hoặc mô tả ngắn).
- Không lặp lại các câu đã giao cho em đó (gửi danh sách 30 câu gần nhất cùng chủ đề vào yêu cầu).
- Đề có `title` ngắn và `rationale` (tối đa 3 gạch đầu dòng: AI hiểu ghi chú thế nào, đã điều chỉnh ra sao).
- Nếu AI trả thiếu câu → tự gọi bổ sung tối đa 2 lần chỉ cho phần thiếu; thừa câu → cắt bớt và thông báo.
- **Tiêu chí chấp nhận:** ở chế độ mock, đề được tạo trong ≤ 3 giây với đúng cơ cấu yêu cầu; ở chế độ AI thật, hiển thị lỗi thân thiện khi hết hạn mức, key sai, hoặc mạng lỗi (xem §6).

### F04 – Gợi ý cơ cấu độ khó (quy tắc minh bạch, không dùng AI)
Lấy từ bản thử, giữ nguyên ý nghĩa:
- Đề kiểm tra đầu vào: mặc định `{easy: 3, medium: 4, hard: 3}`.
- Đề luyện: tính `shift` từ đề **đã chấm gần nhất**:
  - Nếu gia sư đã đánh giá độ vừa sức: *Quá dễ* → `+1`, *Vừa sức* → `0`, *Quá khó* → `−1`.
  - Nếu chưa đánh giá: tỉ lệ đúng ≥ 90% → `+1`; < 40% → `−1`; còn lại `0`.
  - Nếu **hai đề gần nhất cùng đánh giá** (cùng Quá dễ hoặc cùng Quá khó) → cộng thêm 1 bậc cùng chiều.
  - Kẹp `shift` trong `[−2, 2]`.
- Bảng cơ cấu theo `shift`:

| shift | Dễ | TB | Khó |
|---|---|---|---|
| −2 | 5 | 2 | 1 |
| −1 | 4 | 3 | 1 |
| 0 | 3 | 3 | 2 |
| +1 | 2 | 3 | 3 |
| +2 | 1 | 3 | 4 |

- Chia mỗi mức thành trắc nghiệm/tự luận: `mcq = round(n/2)`, `essay = n − mcq`.
- Trả kèm mảng `reasons` bằng tiếng Việt, ví dụ: "Đề gần nhất (18/12): quá khó, đúng 1/4 câu." · "Hai đề liên tiếp cùng nhận xét «quá khó», nên điều chỉnh mạnh hơn." · "Giảm câu khó, thêm câu dễ để em lấy lại đà." · "Phân tích gần nhất: Nhầm lũy thừa với phép nhân; Lẫn quy tắc cộng, trừ số mũ."
- Gia sư luôn sửa được số câu sau khi nhận gợi ý.
- **Tiêu chí chấp nhận:** có unit test cho mọi nhánh của quy tắc.

### F05 – Xem, sửa, in đề
- Xem đề dạng "trang giấy A4" (font có chân cho đề, KaTeX cho công thức), bật/tắt hiển thị đáp án, chọn 1 hoặc 2 cột cho trắc nghiệm.
- Sửa từng câu: nội dung, phương án, đáp án, lời giải, mức độ, kỹ năng; thêm/xóa/đổi thứ tự câu (kéo thả). Thanh công cụ chèn nhanh công thức (phân số, căn, lũy thừa, ≤, ≥, ≠, hệ phương trình, góc, tam giác, vectơ…). Xem trước trực tiếp.
- **In/Tải**: "In đề" và "In đáp án" dùng CSS in ấn (`@media print`, khổ A4, lề 2 cm, phần đầu có Họ tên/Lớp/Ngày). Người dùng chọn "Lưu thành PDF" trong hộp thoại in của trình duyệt.
- Hình vẽ (P2): nút "Tạo hình minh họa" cho câu hình học, AI trả SVG đã được làm sạch (chỉ cho phép thẻ/thuộc tính SVG an toàn).
- **Tiêu chí chấp nhận:** in ra 1 đề 10 câu vừa 2 trang A4, không vỡ công thức.

### F06 – Kiểm tra chéo đáp án
- Nút **Kiểm tra đáp án**: gửi đề (không kèm đáp án) cho AI giải độc lập, nhận đáp án cuối từng câu.
- So khớp sau khi chuẩn hóa (bỏ `$`, `\left`, `\right`, khoảng trắng, dấu chấm cuối, đổi `\dfrac`→`\frac`, `{,}`→`,`, bỏ tiền tố `x=`; với trắc nghiệm so chữ cái).
- Mỗi câu nhận trạng thái `match` (✓ xanh) hoặc `mismatch` (⚠ vàng, hiển thị đáp án AI để gia sư tự xem). Lưu kèm "chữ ký" nội dung đề; nếu đề chưa đổi thì không gọi lại.
- Ở chế độ mock: mọi câu `match`, trừ các câu có cờ `mockVerifyMismatch: true` trong dữ liệu mẫu (để demo trạng thái cảnh báo).

### F07 – Chấm nhanh
- Màn hình chấm tối ưu cho điện thoại: mỗi câu một thẻ, 3 nút lớn **Đúng / Sai / Bỏ trống**, ô ghi chú (≤ 300 ký tự) với nút **Không ghi chú**, và các **chip lỗi gợi ý** lấy từ kho lỗi của kỹ năng đó (chạm để điền nhanh).
- Với câu trắc nghiệm: chọn phương án học sinh đã khoanh → tự xác định Đúng/Sai và **tự gợi ý nguyên nhân** từ `distractors` của phương án đó.
- Cuối trang: **Đề này có vừa sức không?** *Quá dễ / Vừa sức / Quá khó* (bắt buộc). Hiển thị đồng hồ "Bạn đã chấm trong 1 phút 12 giây".
- Lưu → tự chạy F08, cập nhật F09.
- **Tiêu chí chấp nhận:** chấm một đề 8 câu không ghi chú mất ≤ 10 lần chạm + 1 lần lưu.

### F08 – Phân tích lỗi bằng AI
- Đầu vào: hồ sơ, đánh giá vừa sức, kết quả từng câu (mức, kỹ năng, đúng/sai, ghi chú), nội dung các câu sai/bỏ trống/có ghi chú.
- Đầu ra (schema): `overview` (2–4 câu), `patterns` (≤ 4 lỗi lặp lại), `nextSuggestion` (2–3 câu), `items` (nhận xét 1 câu cho từng câu sai/có ghi chú). AI được dặn: **chỉ dựa trên dữ liệu, không bịa; câu "Không ghi chú" thì nói rõ là chưa đủ thông tin**.
- Hiển thị ở trang kết quả đề và tab Tổng quan của học sinh. Nút "Phân tích lại".

### F09 – Bản đồ lỗ hổng kỹ năng
- Mỗi kỹ năng thuộc bộ kỹ năng chuẩn (xem `docs/02` §5). Trạng thái tính **bằng quy tắc**, không dùng AI, từ các lần làm câu gắn kỹ năng đó (sắp theo thời gian, theo từng đề):
  - **Chưa kiểm tra**: chưa có câu nào.
  - **Đang hổng**: lần làm gần nhất sai hoặc bỏ trống.
  - **Đang lấp**: lần gần nhất đúng nhưng trước đó từng sai, và chưa đủ điều kiện "Đã lấp".
  - **Đã lấp**: đúng ở ít nhất **2 đề khác nhau liên tiếp gần nhất** có kỹ năng đó.
  - **Vững**: đúng ở mọi lần làm và có ≥ 2 lần.
- Giao diện: lưới theo **chủ đề → kỹ năng**, mỗi ô tô màu theo trạng thái, chạm vào xem lịch sử (ngày, đề, đúng/sai, ghi chú). Có bộ lọc theo lớp/chủ đề và dòng tóm tắt: "12 kỹ năng đã kiểm tra · 3 đang hổng · 2 đang lấp · 4 đã lấp · 3 vững".
- Biểu đồ tiến độ: tỉ lệ đúng theo thời gian (đường) và số kỹ năng "Đã lấp + Vững" tích lũy (cột).
- Nút **"Soạn đề lấp lỗ hổng"**: mở F03 đã chọn sẵn các kỹ năng *Đang hổng*.

### F10 – Báo cáo tiến bộ cho phụ huynh
- Chọn khoảng thời gian (mặc định 4 tuần gần nhất) → bấm **Tạo báo cáo**.
- Hệ thống tổng hợp **bằng quy tắc**: số buổi/đề, tỉ lệ đúng đầu kỳ và cuối kỳ, kỹ năng chuyển sang *Đã lấp/Vững*, kỹ năng còn *Đang hổng*, kế hoạch tuần tới (từ `nextSuggestion` gần nhất). Sau đó AI viết lại thành **tin nhắn ngắn, lịch sự, xưng hô phù hợp** (≤ 900 ký tự), gia sư sửa được trước khi gửi.
- Nút **Sao chép tin nhắn** (để dán vào Zalo) và **Tạo liên kết chia sẻ**: trang `/bao-cao/:token` công khai, chỉ đọc, hiển thị tên gọi của em (không có thông tin cá nhân khác), biểu đồ kỹ năng, các mốc tiến bộ. Gia sư có thể **thu hồi** liên kết.
- Lưu lịch sử các báo cáo đã tạo.
- **Tiêu chí chấp nhận:** tin nhắn không chứa số liệu nào không có trong dữ liệu tổng hợp (kiểm tra bằng test ở chế độ mock).

### F11 – Ngân hàng câu hỏi
- Gom mọi câu từ các đề của gia sư (và câu mẫu trong chế độ demo), gắn thẻ tự động: lớp, chủ đề, kỹ năng, mức, loại, có hình.
- Tìm theo nội dung/thẻ, lọc theo lớp/mức/kỹ năng. Kéo câu sang khung "Đề tự ghép" bên phải (trên điện thoại dùng nút "+ Thêm"), sắp xếp lại, đặt tên đề, chọn học sinh → **Lưu đề**.

### F12 – Kho lỗi thường gặp
- Danh sách lỗi theo chủ đề/kỹ năng, mỗi lỗi có: mô tả, ví dụ sai, **cách nhắc** (mẹo sư phạm).
- Gia sư thêm lỗi riêng (chỉ mình thấy). Lỗi được dùng làm chip gợi ý ở F07 và làm phương án nhiễu ở F03.

### F13 – Đính kèm đề mẫu
- Tối đa 5 file: ảnh (PNG/JPG/WebP ≤ 5 MB), PDF (≤ 10 trang), Word `.docx` (trích văn bản ở server).
- AI được dặn "bám cấu trúc, dạng bài, mức độ của mẫu nhưng tạo câu MỚI, không chép lại". Chế độ mock bỏ qua đính kèm và hiển thị ghi chú.

### F14 – Chấm từ ảnh (gia sư duyệt)
- Tải 1–4 ảnh bài làm của một đề → AI đọc bài, so với đáp án + lời giải + phương án nhiễu → đề xuất cho từng câu: trạng thái, bước sai, nguyên nhân, độ tin cậy.
- Kết quả **chỉ điền sẵn** vào màn hình F07 (đánh dấu "AI đề xuất"); gia sư phải xác nhận rồi mới lưu. Câu có độ tin cậy thấp được làm nổi bật.

### F15 – Tổng quan
- Thẻ số liệu: số học sinh, số đề tuần này, thời gian chấm trung bình, số kỹ năng được lấp trong 30 ngày.
- Danh sách "Cần chú ý" (học sinh có đề quá khó/tỉ lệ đúng thấp, học sinh 14 ngày chưa có đề mới), "Đề chưa chấm", lối tắt soạn đề.

### F16 – Chế độ AI và Cài đặt
- Thanh trên cùng có huy hiệu: **Claude · claude-sonnet-5-5**, **Gemini · gemini-3.8-flash** hoặc **Dữ liệu mẫu** (kèm chú thích "Chưa cấu hình API key – đề được lấy từ kho mẫu").
- Trang Cài đặt: hồ sơ gia sư, xưng hô mặc định trong báo cáo (cô/thầy/anh/chị), khôi phục dữ liệu demo, thông tin chế độ AI (chỉ đọc, đọc từ `/api/health`).

---

## 5. Quy tắc nghiệp vụ tổng hợp

| Mã | Quy tắc |
|---|---|
| R1 | Một đề có 3–20 câu; mỗi câu trắc nghiệm đúng 4 phương án, đúng 1 đáp án. |
| R2 | Đề chỉ được chấm khi mọi câu đã có trạng thái và đã chọn độ vừa sức. |
| R3 | Sửa nội dung đề sau khi kiểm tra chéo → kết quả kiểm tra cũ bị đánh dấu "đã cũ". |
| R4 | Sửa kết quả chấm → chạy lại phân tích và tính lại bản đồ lỗ hổng. |
| R5 | Gia sư chỉ thấy dữ liệu của mình (lọc theo `tutorId` ở mọi truy vấn). |
| R6 | Trang báo cáo công khai không lộ email, ghi chú hồ sơ, hay họ tên đầy đủ (chỉ tên gọi). |
| R7 | Giới hạn mặc định mỗi tài khoản: 60 lượt gọi AI/giờ (có thể chỉnh qua env); email trong `AI_UNLIMITED_EMAILS` không bị giới hạn; vượt → thông báo thân thiện. |
| R8 | Mọi phản hồi AI phải qua kiểm tra schema; sai schema → thử lại 1 lần với lời nhắc sửa định dạng; vẫn sai → báo lỗi. |

## 6. Thông báo lỗi chuẩn (tiếng Việt)
- Hết hạn mức: "Đã dùng hết lượt AI trong lúc này. Chờ một lúc rồi thử lại."
- Key sai: "Không kết nối được dịch vụ AI. Kiểm tra lại API key trong file .env."
- Định dạng sai: "Kết quả AI trả về không đúng định dạng. Bấm lại để thử lần nữa."
- Mạng: "Kết nối bị gián đoạn. Bấm lại để thử lần nữa."
- File đính kèm: "Không gửi được file đính kèm. Thử bỏ bớt hoặc dùng file nhỏ hơn."

## 7. Yêu cầu phi chức năng
- **Hiệu năng:** trang đầu tải < 2 s trên máy tính thông thường; chế độ mock phản hồi < 300 ms (soạn đề mock có độ trễ giả lập 1–2 s để thấy tiến độ).
- **Khả dụng:** dùng tốt ở màn hình 360 px trở lên; điều khiển cảm ứng ≥ 44 px; hỗ trợ bàn phím và trình đọc màn hình (nhãn ARIA đầy đủ); hai chế độ sáng/tối.
- **Bảo mật & riêng tư:** mật khẩu băm; cookie httpOnly + SameSite; kiểm tra quyền sở hữu mọi tài nguyên; làm sạch SVG/HTML; không gửi email gia sư hay họ tên đầy đủ của học sinh cho nhà cung cấp AI (chỉ tên gọi).
- **Vận hành:** chạy được hoàn toàn cục bộ với một lệnh `pnpm dev`; cơ sở dữ liệu là một file SQLite.
