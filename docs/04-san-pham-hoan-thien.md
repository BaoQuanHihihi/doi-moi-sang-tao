# 04 – Sản phẩm khi hoàn thành trông như thế nào

## 1. Một câu mô tả
Một ứng dụng web chạy bằng **một lệnh `pnpm dev`**, mở `http://localhost:5173`, bấm **"Dùng thử với dữ liệu mẫu"** là vào ngay tài khoản gia sư có sẵn 3 học sinh và lịch sử học tập, dùng được **mọi tính năng kể cả khi chưa có API key** (chế độ Dữ liệu mẫu). Khi điền `ANTHROPIC_API_KEY` hoặc `GEMINI_API_KEY` vào `.env` và khởi động lại, đề được AI soạn thật.

## 2. Cách chạy (dành cho người chấm/đồng đội)
```bash
corepack enable          # bật pnpm
pnpm install
cp .env.example .env     # điền key nếu có, để trống cũng chạy được
pnpm db:migrate && pnpm db:seed
pnpm dev                 # API :8787 + Web :5173
```
Bản production: `pnpm build && pnpm start` → mở `http://localhost:8787`.

## 3. Dữ liệu demo có sẵn (`pnpm db:seed`)
| Học sinh | Lớp | Tình huống minh họa |
|---|---|---|
| Minh An | 6 | Lũy thừa: nhầm lũy thừa với phép nhân; 2 đề đã chấm (đầu vào *vừa sức*, đề luyện *quá khó*) → gợi ý giảm độ khó; bản đồ có kỹ năng *đang hổng* và *đang lấp* |
| Gia Hân | 7 | Tam giác bằng nhau: chọn sai góc xen giữa; 3 đề, tiến bộ rõ → có kỹ năng *đã lấp*; có 1 báo cáo phụ huynh đã chia sẻ |
| Quốc Bảo | 9 | Hệ phương trình: giỏi nhưng ẩu, sai dấu khi trừ vế; 1 đề chưa chấm (để demo luồng chấm) và 1 câu có cảnh báo kiểm tra chéo |

## 4. Kịch bản demo 5 phút (dùng khi thuyết trình)
1. **Trang đăng nhập** → "Dùng thử với dữ liệu mẫu". Chỉ huy hiệu chế độ AI trên thanh trên.
2. **Tổng quan**: mục "Cần chú ý" đang có Minh An (đề gần nhất quá khó).
3. Mở **Minh An → Bản đồ lỗ hổng**: ô "Nhân hai lũy thừa cùng cơ số" màu cam *đang hổng*; chạm vào thấy lịch sử sai và ghi chú "Em cộng cả cơ số".
4. Bấm **"Soạn đề lấp lỗ hổng"** → khung "Vì sao đề này?" hiện lý do: *đề trước quá khó → giảm câu khó*. Bấm Soạn đề → các câu xuất hiện dần.
5. Mở đề: công thức hiển thị đẹp; bấm **Kiểm tra đáp án** → tất cả ✓. Bấm **In đề** → xem trước A4.
6. Mở **Quốc Bảo → đề chưa chấm → Chấm bài**: bấm vài nút, chọn phương án B ở câu trắc nghiệm → app tự gợi ý nguyên nhân "sai dấu khi trừ vế theo vế"; chọn *Vừa sức* → Lưu → phân tích AI xuất hiện.
7. **Gia Hân → Báo cáo phụ huynh** → Tạo báo cáo → Sao chép tin nhắn → mở **liên kết chia sẻ** trong tab ẩn danh: trang "phiếu liên lạc" dành cho phụ huynh.
8. (Nếu còn thời gian) **Ngân hàng câu hỏi**: kéo 3 câu ghép thành đề mới.

## 5. Cây thư mục khi hoàn thành (rút gọn)
```
de-vua-suc/
├── CLAUDE.md  README.md  .env.example  package.json  pnpm-workspace.yaml  turbo.json  biome.json
├── .claude/skills/frontend-design/SKILL.md
├── docs/ (01..05, PROGRESS.md, reference/)
├── apps/api/   (Hono + Drizzle + Better Auth, SSE, phục vụ web build)
├── apps/web/   (React 19 + Vite + Tailwind v4 + TanStack Router/Query + shadcn/ui)
├── packages/shared/      (Zod schema dùng chung)
├── packages/curriculum/  (chủ đề, ~150+ kỹ năng, ~300+ lỗi thường gặp Toán 6–9)
├── packages/core/        (quy tắc độ khó, bản đồ kỹ năng, chuẩn hóa đáp án, tổng hợp báo cáo)
├── packages/ai/          (Claude / Gemini / Mock provider + prompts)
├── packages/mock-data/   (≥ 400 câu hỏi YAML, ≥ 24 kịch bản phân tích, ≥ 12 mẫu báo cáo, ≥ 6 kịch bản chấm ảnh)
└── e2e/                  (Playwright)
```

## 6. Định nghĩa "hoàn thành" (checklist cuối)
- [ ] `pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev` chạy không lỗi trên máy sạch.
- [ ] Không có key → huy hiệu "Dữ liệu mẫu", toàn bộ kịch bản demo chạy được.
- [ ] Có `ANTHROPIC_API_KEY` → soạn đề thật bằng Claude; có `GEMINI_API_KEY` → bằng Gemini; có cả hai → theo `AI_PROVIDER`.
- [ ] F01–F13, F15, F16 hoạt động; F14 hoạt động (ít nhất ở chế độ mock và một provider thật).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` đều xanh.
- [ ] Giao diện đúng hướng "Vở ô li của gia sư", có chế độ tối, dùng tốt trên điện thoại 360 px.
- [ ] In đề A4 không vỡ công thức.
- [ ] `README.md` có ảnh chụp màn hình các trang chính (lưu trong `docs/screenshots/`).
- [ ] `docs/PROGRESS.md` ghi đủ nhật ký mọi bước.
