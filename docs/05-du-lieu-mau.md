# 05 – Dữ liệu mẫu (chế độ không có API key)

## 1. Vì sao chọn YAML (đã chốt)
- Nội dung chủ yếu là **tiếng Việt nhiều dòng + công thức LaTeX**. Trong JSON, mỗi `\` phải viết thành `\\` (ví dụ `\\frac{a}{b}`), rất dễ sai và khó đọc. YAML cho phép viết khối văn bản nhiều dòng (`|`) và chuỗi nháy đơn, **giữ nguyên dấu `\`**, có chú thích `#` để giải thích dụng ý từng câu.
- Dữ liệu được nạp bằng thư viện `yaml`, sau đó **kiểm tra bằng đúng schema Zod** mà AI thật phải tuân theo (`packages/shared`). Nhờ vậy, mock provider trả về **cùng định dạng** với Claude/Gemini, giao diện không cần biết đang ở chế độ nào.
- Lệnh `pnpm mock:validate` kiểm tra toàn bộ file (schema, mã kỹ năng tồn tại trong `packages/curriculum`, trắc nghiệm đủ 4 phương án, đáp án hợp lệ, độ phủ). Chạy trong `pnpm test`.

## 2. Cấu trúc thư mục
```
packages/mock-data/
├── fixtures/
│   ├── exams/
│   │   ├── g6/   luy-thua.yaml, phan-so.yaml, so-nguyen.yaml, tinh-chia-het.yaml, ...
│   │   ├── g7/   so-huu-ti.yaml, tam-giac-bang-nhau.yaml, bieu-thuc-dai-so.yaml, ...
│   │   ├── g8/   hang-dang-thuc.yaml, phuong-trinh-bac-nhat.yaml, tam-giac-dong-dang.yaml, ...
│   │   └── g9/   can-thuc.yaml, he-phuong-trinh.yaml, phuong-trinh-bac-hai.yaml, duong-tron.yaml, ...
│   ├── analyses/       scenarios.yaml      # kịch bản phân tích kết quả
│   ├── reports/        templates.yaml      # mẫu tin nhắn phụ huynh
│   ├── photo-grading/  scenarios.yaml      # kịch bản chấm từ ảnh
│   ├── figures/        triangles.yaml      # SVG minh họa mẫu cho câu hình học
│   └── generation/     rationales.yaml     # câu "AI hiểu ghi chú thế nào" cho phần rationale
├── seed/demo-students.yaml                 # 3 học sinh demo + lịch sử đề + kết quả chấm
└── src/ loader.ts, validate.ts, pick.ts, render.ts, index.ts
```

## 3. Định dạng một file câu hỏi (`fixtures/exams/g6/luy-thua.yaml`)
```yaml
topicId: g6.luy-thua
grade: 6
questions:
  - id: g6-lt-001
    skillId: g6.luy-thua.tinh-gia-tri
    level: easy            # easy | medium | hard
    type: mcq              # mcq | essay
    target: null           # hoặc mô tả lỗ hổng nhắm tới
    text: 'Giá trị của $2^5$ là:'
    choices: ['$10$', '$25$', '$32$', '$7$']
    answer: C
    solution: '$2^5 = 2\cdot2\cdot2\cdot2\cdot2 = 32$.'
    distractors:           # phương án sai → lỗi thường gặp (mã trong packages/curriculum)
      A: g6.luy-thua.err.nham-voi-phep-nhan
      B: g6.luy-thua.err.dao-co-so-so-mu
      D: g6.luy-thua.err.cong-co-so-va-so-mu
  - id: g6-lt-014
    skillId: g6.luy-thua.nhan-cung-co-so
    level: medium
    type: essay
    target: cộng cả cơ số khi nhân hai lũy thừa
    text: |
      Viết kết quả phép tính sau dưới dạng một lũy thừa:
      a) $3^4 \cdot 3^2$
      b) $5 \cdot 5^3 \cdot 5^2$
    answer: 'a) $3^6$; b) $5^6$'
    solution: |
      a) Giữ nguyên cơ số, cộng số mũ: $3^{4+2} = 3^6$.
      b) $5 = 5^1$ nên $5^{1+3+2} = 5^6$.
  - id: g6-lt-020
    skillId: g6.luy-thua.so-sanh
    level: hard
    type: mcq
    text: 'So sánh $2^{30}$ và $3^{20}$.'
    choices: ['$2^{30} > 3^{20}$', '$2^{30} < 3^{20}$', '$2^{30} = 3^{20}$', 'Không so sánh được']
    answer: B
    solution: '$2^{30} = 8^{10}$, $3^{20} = 9^{10}$ và $8 < 9$ nên $2^{30} < 3^{20}$.'
    distractors: { A: g6.luy-thua.err.so-sanh-theo-so-mu, C: null, D: null }
    mockVerifyMismatch: false   # true ở vài câu để demo cảnh báo kiểm tra chéo
```

## 4. Yêu cầu số lượng và độ đa dạng
| Loại | Tối thiểu |
|---|---|
| Chủ đề có câu hỏi | **Tất cả chủ đề lớp 6–9** trong `packages/curriculum` |
| Câu hỏi mỗi chủ đề | **≥ 12** (≥ 2 câu cho mỗi tổ hợp {dễ, TB, khó} × {trắc nghiệm, tự luận}); chủ đề trọng tâm (lũy thừa, phân số, số nguyên, tam giác bằng nhau, hằng đẳng thức, phương trình bậc nhất, hệ phương trình, phương trình bậc hai, căn thức, đường tròn) **≥ 20** |
| Tổng số câu | **≥ 400** |
| Mỗi kỹ năng | Có ít nhất 2 câu |
| Dạng bài | Tính toán, điền khuyết, so sánh, tìm x, chứng minh ngắn, toán thực tế (tiền điện, diện tích vườn, vận tốc, giá giảm %…), đọc biểu đồ (mô tả bằng lời/bảng), câu nhiều ý a/b/c |
| Câu có `target` | ≥ 30% số câu (để mock nhắm lỗ hổng được) |
| Câu `mockVerifyMismatch: true` | 5–10 câu toàn bộ |
| Câu hình học có SVG mẫu | ≥ 10 |

Mọi đáp án và lời giải phải **đúng toán học** (bước 6 có kiểm tra lại bằng cách tự giải độc lập từng câu).

## 5. Kịch bản phân tích (`fixtures/analyses/scenarios.yaml`)
Mock chọn kịch bản theo điều kiện khớp nhất, rồi thay biến.
```yaml
scenarios:
  - id: too-hard-multi-step
    when: { fit: hard, accuracyMax: 0.5 }
    overview: >-
      {ten} nắm được các câu áp dụng trực tiếp nhưng còn lúng túng ở {ky_nang_yeu_1}.
      Đề này nặng hơn sức em ở các câu nhiều bước, khiến em bí và bỏ giữa chừng.
    patterns:
      - 'Sai lặp lại ở kỹ năng {ky_nang_yeu_1}'
      - 'Bỏ trống khi bài có từ 3 bước trở lên'
    nextSuggestion: >-
      Giảm câu khó, thêm câu dễ về {ky_nang_yeu_1}. Tách bài nhiều bước thành các ý nhỏ a), b).
    itemNote: 'Câu {cau} gia sư ghi «{ghi_chu}»; nên luyện lại {ky_nang} với số nhỏ trước.'
  - id: careless-good-student
    when: { fit: easy, accuracyMin: 0.8 }
    ...
```
Biến hỗ trợ: `{ten}`, `{lop}`, `{ti_le}`, `{so_dung}`, `{tong_cau}`, `{ky_nang_yeu_1}`, `{ky_nang_yeu_2}`, `{ky_nang_tot}`, `{chu_de}`, `{ghi_chu_noi_bat}`. Yêu cầu **≥ 24 kịch bản** phủ: {quá dễ, vừa sức, quá khó} × {tỉ lệ đúng thấp/trung bình/cao} × {có/không ghi chú} + các trường hợp đặc biệt (bỏ trống nhiều, sai toàn câu trắc nghiệm, sai toàn câu tự luận, chỉ sai câu khó, làm ẩu sai dấu…).

Điều kiện `when` bổ sung ở bước 8: `sameSkillMissedMin` (ít nhất chừng này câu chưa đúng thuộc cùng một kỹ năng) và `noteKeywords` (ghi chú ở câu sai có một trong các từ này). Kịch bản có `priority` lớn hơn được xét trước; cùng `priority` thì kịch bản có nhiều điều kiện hơn thắng, rồi tới thứ tự trong file.

## 6. Mẫu báo cáo phụ huynh (`fixtures/reports/templates.yaml`)
≥ 12 mẫu theo các tình huống: tiến bộ rõ, tiến bộ chậm, đi xuống, mới bắt đầu (ít dữ liệu), chuẩn bị thi giữa kỳ/cuối kỳ/thi vào 10; mỗi tình huống có biến thể xưng hô (cô/thầy/anh/chị) và độ dài (ngắn/đầy đủ). Biến: `{xung_ho}`, `{ten_goi}`, `{so_buoi}`, `{ti_le_dau}`, `{ti_le_cuoi}`, `{ky_nang_da_lap}`, `{ky_nang_dang_luyen}`, `{ke_hoach}`. **Không có câu nào khẳng định số liệu không có trong biến.**

## 7. Kịch bản chấm ảnh (`fixtures/photo-grading/scenarios.yaml`)
≥ 6 kịch bản: ảnh rõ – đúng hết; sai 1 bước tính; bỏ trống; chữ khó đọc (độ tin cậy thấp); chọn nhầm phương án nhiễu; làm đúng kết quả nhưng sai lập luận. Mỗi kịch bản quy định cách sinh đề xuất cho từng câu (trạng thái, bước sai, nguyên nhân, độ tin cậy 0–1).

## 8. Dữ liệu demo (`seed/demo-students.yaml`)
3 học sinh ở `docs/04` §3, mỗi em có hồ sơ ghi chú đầy đủ, 1–3 đề (tham chiếu id câu trong fixtures), kết quả chấm có ghi chú tự nhiên, độ vừa sức, phân tích, và (Gia Hân) 1 báo cáo đã chia sẻ. Ngày tháng tính **tương đối** so với lúc seed (ví dụ `daysAgo: 9`) để demo luôn "mới".

## 9. Thuật toán chọn câu của mock (`src/pick.ts`)
1. Lọc theo lớp, chủ đề/kỹ năng yêu cầu, loại, mức.
2. Ưu tiên câu có `skillId` thuộc kỹ năng *đang hổng* của em và câu có `target` khớp từ khóa trong "Gia sư muốn tập trung".
3. Loại câu đã giao cho em đó; nếu thiếu thì nới dần: bỏ điều kiện kỹ năng → lấy chủ đề cùng lớp → cho phép câu đã giao lâu nhất.
4. Trộn ổn định bằng hạt giống `hash(studentId + ngày)`; xếp dễ → khó trong từng phần.
5. Sinh `title` và `rationale` từ `generation/rationales.yaml` theo loại đề và lý do F04.
