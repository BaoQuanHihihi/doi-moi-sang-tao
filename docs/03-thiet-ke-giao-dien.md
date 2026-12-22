# 03 – Thiết kế giao diện

> Giao diện **không cần giống bản thử HTML**. Bản thử chỉ dùng để tham khảo luồng thao tác. Mọi việc dựng UI dùng skill `frontend-design` (mục 6).

## 1. Hướng thẩm mỹ: "Vở ô li của gia sư"

Ý tưởng: sản phẩm là cuốn **sổ theo dõi** của một gia sư tận tâm – giấy trắng ngà có lưới ô li mờ, chữ mực xanh đen, và **bút dạ quang** để đánh dấu chỗ học sinh còn hổng. Cảm giác: ấm, rõ ràng, đáng tin, có chất "giáo dục Việt Nam", không giống bảng điều khiển SaaS chung chung.

| Yếu tố | Định hướng |
|---|---|
| Nền | Giấy ngà `#FBF8F1` (tối: mực đêm `#14171F`); vùng làm việc chính có **lưới ô li rất mờ** (CSS `background-image`), chỉ ở khu vực đề/bản đồ kỹ năng |
| Chữ | Mực xanh đen `#1B2A41` (tối: `#E9E6DD`) |
| Màu nhấn | **Cam dạ quang** `#FF7A1A` cho hành động chính và đánh dấu "đang hổng"; **xanh lá vở** `#2E8B57` cho "đã lấp/vững"; **vàng bút đánh dấu** `#FFD84D` làm nền highlight; xanh ngọc `#1F8A8A` cho "đang lấp" |
| Kiểu chữ | Giao diện: **Be Vietnam Pro** (thiết kế cho tiếng Việt, dấu đẹp). Trang đề in: **Source Serif 4** hoặc **Literata**. Số liệu lớn: Be Vietnam Pro tabular-nums |
| Chi tiết đặc trưng | Huy hiệu trạng thái kỹ năng như **dấu mộc chấm bài**; nút chấm Đúng/Sai/Bỏ trống như **dấu tick bút đỏ/xanh**; dải "dạ quang" vẽ tay (SVG) dưới tiêu đề quan trọng; số câu đánh như lề vở |
| Chuyển động | Tiết chế: thẻ câu hỏi trượt nhẹ khi AI soạn xong từng câu; ô kỹ năng đổi màu có hiệu ứng "tô dạ quang"; tắt hết khi `prefers-reduced-motion` |
| Tránh | Gradient tím, phông Inter/Roboto mặc định, thẻ bo tròn có viền trái màu, emoji làm biểu tượng, bố cục "hero + 3 thẻ" |

Skill `frontend-design` được quyền tinh chỉnh bảng màu/kiểu chữ nếu có lý do rõ ràng, nhưng phải giữ tinh thần "vở ô li + dạ quang" và **ghi quyết định cuối cùng vào `apps/web/src/styles/DESIGN.md`**.

## 2. Hệ thống thiết kế (Tailwind v4, CSS-first)

- Khai báo token trong `apps/web/src/styles/app.css` bằng `@theme`: màu (`--color-paper`, `--color-ink`, `--color-highlight`, `--color-gap`, `--color-filling`, `--color-filled`, `--color-solid`…), font, bán kính, đổ bóng, khoảng cách.
- Chế độ tối dùng biến CSS + `@custom-variant dark` theo thuộc tính `data-theme` trên `<html>`, mặc định theo hệ điều hành, có nút chuyển.
- Thành phần shadcn/ui được **tùy biến lại** theo token (không để màu mặc định).
- Khả dụng: tương phản AA, vùng chạm ≥ 44 px, focus nhìn rõ, nhãn ARIA, phím tắt khi chấm (`1` Đúng, `2` Sai, `3` Bỏ trống, `N` Không ghi chú, `↓` câu sau).

## 3. Bố cục chung
- **Máy tính (≥ 1024 px):** thanh điều hướng dọc bên trái (Tổng quan, Học sinh, Ngân hàng câu hỏi, Kho lỗi, Cài đặt) + vùng nội dung tối đa 1200 px; thanh trên có huy hiệu chế độ AI, ô tìm nhanh học sinh, nút "Soạn đề nhanh".
- **Điện thoại:** thanh điều hướng dưới cùng 4 mục; màn hình chấm bài toàn màn hình, nút lớn ở vùng ngón cái.

## 4. Danh sách màn hình

| Đường dẫn | Màn hình | Nội dung chính |
|---|---|---|
| `/dang-nhap`, `/dang-ky` | Xác thực | Biểu mẫu + nút lớn "Dùng thử với dữ liệu mẫu"; bên cạnh là minh họa "trang vở có dạ quang" và khẩu hiệu |
| `/` | Tổng quan | 4 thẻ số liệu, "Cần chú ý", "Đề chưa chấm", hoạt động gần đây |
| `/hoc-sinh` | Danh sách học sinh | Lưới thẻ học sinh: tên, lớp, chấm tròn màu, sparkline tỉ lệ đúng, nhãn "cần chú ý"; nút thêm học sinh mở ngăn kéo bên phải |
| `/hoc-sinh/$id` | Tổng quan học sinh | Ghi chú hồ sơ (sửa tại chỗ), phân tích gần nhất, biểu đồ tiến độ, 3 kỹ năng hổng nhất, nút "Soạn đề lấp lỗ hổng" |
| `/hoc-sinh/$id/soan-de` | Soạn đề | Trình hướng dẫn 4 bước ở cột trái; cột phải là **bản xem trước sống**: cơ cấu đề (thanh Dễ/TB/Khó), thời gian ước tính, khung "Vì sao đề này?" liệt kê lý do từ F04 |
| `/hoc-sinh/$id/lich-su` | Lịch sử đề | Danh sách đề của em, mới nhất trước: ngày ngoài lề đỏ, tên đề, loại, số câu, chủ đề, đúng x/y, độ vừa sức; đề chưa chấm có nút "Chấm bài" |
| `/de/$id` | Xem/sửa đề | Trang giấy A4 ở giữa; thanh công cụ (đáp án, cột, in đề, in đáp án, kiểm tra đáp án, chấm bài); bấm vào câu để sửa trong ngăn bên; trạng thái kiểm tra chéo trên từng câu |
| `/de/$id/cham` | Chấm bài | Thẻ từng câu, nút dấu chấm bài, chip lỗi gợi ý, độ vừa sức, đồng hồ chấm; nút "Chấm từ ảnh" |
| `/de/$id/ket-qua` | Kết quả & phân tích | Điểm, câu đúng/sai, phân tích AI, gợi ý đề kế tiếp, nút "Soạn đề tiếp theo" |
| `/hoc-sinh/$id/ban-do` | Bản đồ lỗ hổng | Lưới chủ đề × kỹ năng tô màu trạng thái; ngăn chi tiết lịch sử kỹ năng; chú giải bằng nhãn trực tiếp |
| `/hoc-sinh/$id/bao-cao` | Báo cáo phụ huynh | Chọn khoảng thời gian → xem trước tin nhắn (sửa được), nút Sao chép, Tạo liên kết, lịch sử báo cáo |
| `/bao-cao/$token` | Trang phụ huynh (công khai) | Một trang đẹp như "phiếu liên lạc": lời nhắn của gia sư, số liệu lớn, các kỹ năng đã lấp (dấu mộc xanh), còn đang luyện, kế hoạch tuần tới |
| `/ngan-hang` | Ngân hàng câu hỏi | Bộ lọc + danh sách câu bên trái, khung "Đề tự ghép" bên phải (kéo thả) |
| `/kho-loi` | Kho lỗi | Cây chủ đề → kỹ năng → lỗi, ô tìm, nút thêm lỗi riêng |
| `/cai-dat` | Cài đặt | Hồ sơ, xưng hô báo cáo, chế độ AI, khôi phục dữ liệu demo |

## 5. Trạng thái giao diện bắt buộc
Mỗi màn hình có đủ: đang tải (skeleton theo hình dạng thật), rỗng (minh họa + hành động gợi ý), lỗi (thông báo §6 của đặc tả + nút thử lại), thành công (toast ngắn). Màn hình soạn đề có trạng thái chờ hiển thị từng câu xuất hiện dần.

## 6. Cài skill `frontend-design` vào repo

Skill `frontend-design` là skill chính thức của Anthropic, hướng dẫn Claude dựng giao diện có cá tính, tránh kiểu "AI chung chung". Skill dự án nằm ở `.claude/skills/<tên-skill>/SKILL.md` và được commit cùng repo nên cả nhóm dùng chung.

**Cách 1 – chép vào repo (khuyên dùng, bước 0 trong PROGRESS):**
```bash
mkdir -p .claude/skills/frontend-design
curl -fsSL https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md \
  -o .claude/skills/frontend-design/SKILL.md
curl -fsSL https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/LICENSE.txt \
  -o .claude/skills/frontend-design/LICENSE.txt   # nếu file tồn tại
```
Mở `SKILL.md` đọc qua trước khi dùng (đây là nội dung bạn đưa cho AI làm theo).

**Cách 2 – dùng công cụ `skills`:**
```bash
npx skills add https://github.com/anthropics/skills --skill frontend-design
```
Chọn cài cho Claude Code ở phạm vi dự án khi được hỏi.

**Cách 3 – cài qua plugin marketplace trong Claude Code:**
```
/plugin marketplace add anthropics/skills
/plugin install example-skills@anthropic-agent-skills
```
(Cách này cài cả bộ skill mẫu cho máy của bạn, không nằm trong repo.)

**Kiểm tra:** mở Claude Code trong thư mục dự án, gõ `/` và tìm `frontend-design`. Khi làm các bước UI, prompt trong PROGRESS.md đã yêu cầu Claude dùng skill này.

**Thêm skill khác:** làm tương tự – mỗi skill một thư mục con trong `.claude/skills/` có file `SKILL.md`. Luôn đọc nội dung skill tải từ Internet trước khi dùng.
