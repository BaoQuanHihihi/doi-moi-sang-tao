# Design system "Vở ô li của gia sư"

Quyết định thiết kế cuối cùng của bước 10. Token nằm trong `app.css`; đọc file này trước khi thêm màu, cỡ chữ hoặc thành phần mới.

## 1. Ý tưởng

Ứng dụng là một cuốn vở thật: **bìa mực xanh** (thanh bên, nửa phải trang đăng nhập) và **trang giấy ngà** (nội dung). Bốn chi tiết lấy từ vở học sinh Việt Nam, mỗi chi tiết có một việc:

| Chi tiết | Dùng để | Ở đâu |
|---|---|---|
| Nhãn vở (viền kép) | Cho biết đây là sổ của ai; chứa biểu mẫu đăng nhập | `notebook-label`: `Sidebar`, `AuthLayout` |
| Tab giấy nối với trang | Mục đang mở | `Sidebar`, `BottomNav` |
| Lề đỏ, ngày hoặc số thứ tự ghi ngoài lề | Danh sách theo thời gian, các bước có thứ tự | `RecentActivity`, `NotebookStory`, `ExamHistory`, `WizardStep`, `GeneratingScreen`, `QuestionCard`, `ReviewList`, `TopicRow`, `SkillDrawer`, `ReportHistory`, `HandwrittenNote` |
| Dấu mộc | Trạng thái kỹ năng | `StatusStamp` |

Điểm nhấn duy nhất là **dạ quang**. Mọi thứ quanh nó giữ yên: giấy phẳng, đường kẻ mảnh, bóng rất nhẹ.

## 2. Màu

| Token (lớp Tailwind) | Sáng | Tối | Ý nghĩa |
|---|---|---|---|
| `paper` | `#FBF8F1` | `#14171F` | Nền trang |
| `sheet` | `#FFFEFB` | `#1C2029` | Tờ giấy, ô nhập, hộp thoại |
| `paper-deep` | `#F1ECDF` | `#252A35` | Hover, khung chờ, ô chỉ đọc |
| `ink` / `ink-soft` | `#1B2A41` / `#55617A` | `#E9E6DD` / `#A5ACBB` | Chữ chính / chữ phụ |
| `rule` / `rule-strong` | `#DDD6C6` / `#8B8878` | `#333A48` / `#6B7385` | Đường kẻ / viền nút, ô nhập |
| `cover` | `#1B2A41` | `#0C0F15` | Bìa vở, luôn tối |
| `highlight` | `#FF7A1A` | giữ nguyên | Nền nút chính, vệt đánh dấu chỗ sai |
| `marker` | `#FFD84D` | giữ nguyên | Dạ quang vàng: tiêu đề, mục đang chọn |
| `pen-red` / `pen-blue` | `#B8322A` / `#2458C6` | `#FF8B80` / `#8FB4FF` | Lỗi, xóa, lời phê / vòng focus, bài làm |
| `gap`, `filling`, `filled` | `#A8420A`, `#146A6A`, `#1F6B41` | `#FF9A52`, `#5CC7C7`, `#6FCF97` | Đang hổng, đang lấp, đã lấp |
| `mastered` | `#1F6B41` | `#6FCF97` | Vững (dấu mộc nền đặc) |
| `--leaf` (chỉ là biến CSS) | `#2E8B57` | giữ nguyên | Pha vào `sheet` làm nền ô Đã lấp (22%) và Vững (40%) trên bản đồ; không làm chữ |
| `--marker-wet` (chỉ là biến CSS) | `#FFD84D` | `#6B5C22` | Vệt dạ quang còn ướt khi ô kỹ năng đổi trạng thái |

Khác với docs/03 và lý do:

- Cam `#FF7A1A`, xanh lá `#2E8B57`, xanh ngọc `#1F8A8A` không đạt AA khi làm **chữ** trên giấy. Cam gốc chỉ làm **nền**, chữ trên nó là mực (5,5:1), không dùng chữ trắng. Chữ trạng thái dùng bản đậm hơn cùng tông; chữ đạt từ 5,6:1 trên `paper`, `sheet` và từ 5:1 trên các nền nhạt `*-wash`, `paper-deep`.
- docs/03 đặt tên `--color-solid`; ở đây là `mastered` vì `border-solid`, `outline-solid` đã là lớp kiểu viền của Tailwind.
- Màu trạng thái chỉ dành cho kỹ năng và cảnh báo. Mức độ câu hỏi dùng mực để không lẫn: `LevelPill` là vạch mực, thanh cơ cấu đề là ba độ đậm `ink/25`, `ink/55`, `ink`, khó hơn thì đậm hơn.

Tên màu của shadcn/ui (`primary`, `muted`, `border`…) trỏ về các token trên. Thành phần thêm bằng `pnpm dlx shadcn@latest add` sẽ đúng màu, nhưng vẫn cần chỉnh bo góc, chiều cao 44 px và nhãn tiếng Việt.

## 3. Chữ

| Lớp | Phông | Dùng cho |
|---|---|---|
| `font-sans` (mặc định) | Be Vietnam Pro 400/500/600/700 | Toàn bộ giao diện |
| `font-exam` | Source Serif 4 | Trang đề A4 (bước 12) |
| `font-pupil` | Playwrite VN | Bài làm của học sinh, **chỉ số và phép tính** |
| `font-remark` | Mali 500 | Lời phê bút đỏ, có đủ dấu tiếng Việt |

- Playwrite VN là mẫu chữ viết tiểu học Việt Nam nhưng bản Fontsource chỉ có chữ latin, thiếu ă, đ, ơ, ư và các dấu ghép. Không dùng nó cho câu tiếng Việt.
- Cỡ chữ: 13, 15, 16, 18, 22, 28, 36, 46 px (`text-xs` đến `text-4xl`). Chiều cao dòng rộng hơn mặc định để dấu chồng không chạm nhau.
- Số liệu dùng `tabular-nums`. Không viết hoa toàn bộ nhãn, không đặt nhãn nhỏ phía trên tiêu đề.
- Phông tự lưu qua `fonts.ts`, không gọi CDN.

## 4. Khoảng cách, góc, bóng

- 1 ô li = 8 px (`oli`), 1 ô lớn = 32 px (`cell`). Nội dung nằm trên lưới dùng hàng cao 32/64 px để chân chữ nằm trên dòng kẻ.
- Góc bo theo vai trò: tờ giấy 3 px (`rounded-sheet`), chip và dấu mộc 4 px, nút và ô nhập 7 px, hộp thoại 10 px.
- `shadow-sheet` cho tờ giấy, `shadow-pop` cho lớp nổi. Không dùng bóng nào khác.

## 5. Utility riêng

- `bg-grid-paper`: giấy ô li. Chỉ dùng cho đề (kể cả đầu đề trong bản xem trước, màn hình chờ), bài làm, dải kết quả trên thẻ học sinh, bản đồ kỹ năng, minh họa; không dùng làm nền trang.
- `highlight-stroke`: nét dạ quang dưới chữ, đặt trên phần tử `inline`. Mỗi trang một lần, ở tiêu đề.
- `on-cover`: mặt bìa; vòng focus tự đổi sang vàng.
- `notebook-label`: nhãn vở.
- `light-paper`: giữ bộ màu sáng cho một khối kể cả khi giao diện tối. Dùng cho tờ đề và nền của hình SVG, vì nét hình vẽ bằng mực đậm.
- `pen-stroke`: nét bút vẽ dần khi vừa chấm một câu (`GradeMark animated`), khi vẽ mũi tên và khoanh điểm trên phiếu liên lạc.
- `marker-sweep`: vệt vàng quét qua ô rồi khô thành màu trạng thái. `stamp-press`: đóng mộc ngay sau đó. Cả hai đọc `--sweep-delay` để các ô chạy lần lượt.

### Trang đề và bản in (`exam-paper.css`)

- `exam-paper` đặt chữ có chân, cỡ 17 px trên màn hình và 12 pt khi in. Tờ giấy rộng 210 mm, lề 2 cm, trên điện thoại thì lề co lại.
- `@page` lo khổ A4, lề 2 cm và số trang. Khi in, trang luôn dùng `color-scheme: light`; thiếu dòng này thì in từ giao diện tối sẽ có lề đen.
- Thành phần không thuộc tờ đề phải có `print:hidden`.

### Bản đồ lỗ hổng (`features/skill-map`)

- Bản đồ là tờ giấy ô li được tô dần: ô chưa kiểm tra để trống, ô đã kiểm tra tô kín theo trạng thái, càng chắc càng đậm. Mỗi ô có dấu mộc kèm chữ nên không cần chú giải.
- Cạnh dấu mộc là dấu đúng, sai, bỏ trống của từng đề, cũ tới mới: gia sư thấy ngay vì sao ô có trạng thái đó.
- Chủ đề chưa có bài làm gập thành một dòng với các ô vuông trống, để phần đã làm luôn nằm trên cùng.

### Phiếu liên lạc (`features/public-report`)

- Ba màu mực, mỗi màu một người viết: **đen** là phần in sẵn, **bút xanh** (`font-remark`, `pen-blue`) là phần gia sư điền, **bút đỏ** là điểm. Không dùng màu nào khác ngoài màu trạng thái kỹ năng.
- Chữ viết tay cao dòng 32 px, chân chữ nằm trên dòng kẻ. Đổi cỡ chữ hoặc đệm trên của `HandwrittenNote` thì phải chụp lại để kiểm tra.
- Điểm cuối kỳ được khoanh khi giữ nguyên hoặc tăng; giảm thì chỉ có mũi tên.
- Câu chữ nói về đúng kỳ báo cáo ("Tính đến 20/12", "đề cuối kỳ"), không viết "tới nay", vì phụ huynh có thể mở lại sau nhiều tuần.
- Không có nút cam: phụ huynh chỉ đọc.

### Đề tự ghép (`features/bank`)

- Tờ đề là biểu mẫu: "Họ tên" là ô chọn học sinh, tên đề gõ thẳng vào chỗ tiêu đề, dòng chấm chờ sẵn cho đủ số câu tối thiểu. Câu trong đề chỉ hiện ba dòng, đủ để nhận ra.
- Đang kéo thì tờ đề có viền đậm, vạch dạ quang chỉ chỗ sẽ chèn. Nút "Thêm" làm được mọi việc của kéo thả; trên điện thoại chỉ dùng nút.
- Danh sách cuộn ảo theo cửa sổ. Tờ đề chỉ chặn cuộn lan trong ngăn kéo trên điện thoại; trên máy tính mà chặn thì con trỏ nằm trên tờ đề sẽ không cuộn được trang.

### Kho lỗi (`features/error-library`)

- Mỗi lỗi trông như một chỗ đã chấm: bài em viết bằng bút xanh, lời nhắc bằng bút đỏ, tên kỹ năng nằm ngoài lề đỏ.
- Lỗi riêng có nhãn "Của bạn", đứng đầu kỹ năng. Vừa thêm xong thì trang cuộn tới, dòng đó được tô vàng và nhận focus.

### Đề xuất của AI khi chấm (`features/grading/SuggestionNote`)

- Nhãn "AI đề xuất" kèm độ tin cậy nằm trên nút Đúng, Sai để gia sư đọc trước khi quyết. Dưới 60% thì cả khung và lề câu tô vàng, cuối trang có liên kết "Xem lại câu …"; không chặn nút Lưu.
- Chữ của AI không dùng `font-remark`: bút đỏ chỉ dành cho lời của gia sư.

## 6. Thành phần

| Nhóm | Thành phần |
|---|---|
| Khung | `layout/AppShell`, `Sidebar`, `BottomNav`, `TopBar`, `PageHeader`; trang học sinh có `StudentLayout` + `StudentTabs` (tab giấy, cuộn ngang trên điện thoại) |
| Nội dung | `Sheet` (tờ giấy có tiêu đề), `StatStrip` + `StatCard`, `StudentAvatar`, `AiModeBadge` |
| Trạng thái | `feedback/EmptyState`, `ErrorState`, `skeletons`, `ConfirmDialog` (2 bước), toast qua `toast.*` của `sonner` |
| Kỹ năng | `skills/StatusStamp`, `LevelPill`; bản đồ có `skill-map/SkillCell`, `TopicRow`, `SkillDrawer` |
| Phiếu liên lạc | `public-report/Slip` (khung in viền kép), `HandwrittenNote`, `FilledField`, `ScorePanel` |
| Số liệu | `Sparkline` (trang trí cạnh con số, không có trục), `charts/ProgressChart` |
| Nhập liệu nhiều bước | `compose/WizardStep`: mỗi lúc mở một bước, bước đóng tóm tắt lựa chọn trong một dòng |
| Công thức | `math/MathText` cho `$…$`, `$$…$$`, `**đậm**` |
| Chấm bài | `GradeMark`: dấu đúng, sai, bỏ trống nét vẽ tay, luôn có nhãn chữ; `PhotoDialog`, `SuggestionNote` cho chấm từ ảnh |
| Lọc và tìm | `ui/search-input`, `GradeChips` (Mọi lớp, 6–9), `skills/SkillOptions` (chủ đề và kỹ năng trong một ô chọn). Tìm chữ dùng `searchItems` của `@dvs/core` |
| Kéo thả | `lib/dnd` có câu đọc tiếng Việt cho trình đọc màn hình; `ui/bottom-sheet` là ngăn kéo dưới trên điện thoại |
| Kết quả | `results/ScoreSheet`: khung "Điểm, Nhận xét" như góc trên tờ bài kiểm tra |
| Cơ bản | `ui/*` (shadcn/ui đã viết lại theo token), `ui/field` nối nhãn, gợi ý, lỗi với ô nhập; `ui/drawer` là ngăn kéo bên phải cho biểu mẫu thêm, sửa (`size="wide"` khi có cột xem trước, `dismissOnOutsideClick` khi chỉ để xem); `ui/select` là ô chọn của trình duyệt viết lại theo token |

Quy tắc dùng:

- Mỗi màn hình tối đa một nút cam trong phần nội dung; việc phụ dùng `outline`, `ghost`.
- Số liệu và danh sách nằm chung một tờ, ngăn bằng đường kẻ. Không cắt thành nhiều thẻ rời.
- Biểu đồ: mỗi hình một trục tung, khác đơn vị thì tách hai hình chung trục ngang. Chỉ ghi số ở điểm cuối, và có bảng số cho trình đọc màn hình (bọc bảng trong `div.sr-only`, đặt `sr-only` thẳng lên `table` làm trang tràn ngang).
- Việc hoàn tác được (lưu trữ) thì làm ngay, toast có nút "Hoàn tác". Chỉ việc không lấy lại được mới hỏi 2 bước.
- Trạng thái luôn có chữ đi kèm màu. `StatusStamp` còn khác nhau ở kiểu viền và nền.

## 7. Sáng/tối

`data-theme` trên `<html>` được đặt trong `index.html` trước khi vẽ, sau đó do `lib/theme.ts` quản lý (`dvs-theme` trong localStorage; không có thì theo máy). Viết màu bằng token; chỉ dùng `dark:` khi hai chế độ khác nhau về cấu trúc.

## 8. Chuyển động

- Một đoạn có đạo diễn: trang vở ở màn hình đăng nhập (tô chỗ sai, lời phê, hai dấu tick, đóng mộc), chạy một lần.
- Màn hình chờ soạn đề: mỗi ô câu hiện ra khi máy chủ báo xong câu đó, nội dung hiện lần lượt rồi mới mở đề. Chuyển động đi theo tiến độ thật, không chạy giả.
- Bản đồ lỗ hổng: mở trang thì tô lại những ô mà đề chấm gần nhất đã làm đổi trạng thái, lần lượt từng ô.
- Phiếu liên lạc: vẽ mũi tên, khoanh điểm, đóng mộc "Đã lấp", chạy một lần.
- Còn lại chỉ là phản hồi cho thao tác: mở hộp thoại, nhấn nút. Không cho khối nội dung trượt vào khi tải trang.
- `prefers-reduced-motion`: CSS tắt mọi animation và transition; `MotionConfig reducedMotion="user"` lo phần Motion.

## 9. Khả dụng

- Vùng chạm từ 44 px trên màn hình cảm ứng; nút `sm` cao 36 px chỉ dành cho chuột.
- Focus: viền 2,5 px xanh mực, vàng trên bìa.
- Nút biến mất sau khi bấm (Lưu, Thu hồi) thì dùng `useFocusWhenLost` để focus không rơi về đầu trang.
- Có liên kết "Tới nội dung chính"; biểu mẫu sai thì focus nhảy tới ô sai đầu tiên; hộp xác nhận đặt focus vào "Hủy".

## 10. Giọng văn

Gọi học sinh là "em", nói với gia sư là "bạn". Nút ghi đúng việc sẽ xảy ra và toast lặp lại đúng từ đó ("Lưu thay đổi" → "Đã lưu thay đổi"). Lỗi nói chuyện gì xảy ra và cách sửa, không xin lỗi.
