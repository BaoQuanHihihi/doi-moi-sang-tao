# CLAUDE.md – Hướng dẫn cho Claude Code trong repo "Đề Vừa Sức"

## Dự án là gì
Đề Vừa Sức là ứng dụng web giúp **gia sư dạy kèm Toán THCS (lớp 6–9)** nắm lỗ hổng kiến thức của từng học sinh, soạn đề luyện **vừa sức và nhắm đúng lỗ hổng** bằng AI, chấm nhanh, phân tích lỗi lặp lại, theo dõi **bản đồ lỗ hổng kỹ năng** và gửi **báo cáo tiến bộ cho phụ huynh**.

## Đọc trước khi làm bất kỳ việc gì
1. `docs/PROGRESS.md` – bước nào đã xong, bước nào đang làm. **Luôn đọc trước.**
2. `docs/01-dac-ta-san-pham.md` – đặc tả tính năng, quy tắc nghiệp vụ, tiêu chí chấp nhận.
3. `docs/02-kien-truc-ky-thuat.md` – stack, cấu trúc monorepo, mô hình dữ liệu, API, lớp AI, biến môi trường.
4. `docs/03-thiet-ke-giao-dien.md` – hướng thiết kế, màn hình, cách dùng skill frontend-design.
5. `docs/05-du-lieu-mau.md` – định dạng và yêu cầu dữ liệu giả (mock).
6. Tham khảo: `docs/reference/de-vua-suc-ban-thu.html` (bản thử cũ, chứa câu lệnh AI, quy tắc độ khó, kho lỗi mẫu) và `docs/reference/bao-cao-du-an.md` (báo cáo học phần). **Không sao chép giao diện của bản thử**, chỉ lấy logic.

## Quy tắc làm việc
- Ngôn ngữ giao diện, thông báo lỗi, dữ liệu mẫu: **tiếng Việt có dấu**. Tên biến, hàm, file: tiếng Anh.
- TypeScript strict ở mọi package. Không dùng `any` trừ khi có chú thích lý do.
- Mọi dữ liệu đi qua ranh giới (API, AI, file mock) phải được **kiểm tra bằng schema Zod trong `packages/shared`**.
- Không bao giờ để API key xuất hiện ở frontend, log hay git. Key chỉ đọc ở `apps/api` qua `env.ts`.
- Chế độ AI được chọn tự động: có `ANTHROPIC_API_KEY` → Claude; có `GEMINI_API_KEY` → Gemini; có cả hai → theo `AI_PROVIDER` (mặc định `claude`); không có key nào → **mock** (đọc dữ liệu giả). Ứng dụng phải chạy trọn vẹn ở chế độ mock.
- Cài thư viện bằng `pnpm add <pkg>@latest` để lấy bản ổn định mới nhất; nếu API của thư viện khác với hiểu biết của bạn, **đọc kiểu trong `node_modules` hoặc tài liệu chính thức** trước khi viết code, không đoán.
- Giao diện: dùng skill `frontend-design` (trong `.claude/skills/frontend-design/`) cho mọi việc dựng hoặc chỉnh UI.
- Sau mỗi bước: chạy `pnpm lint`, `pnpm typecheck`, `pnpm test` (khi đã có), sửa hết lỗi, rồi **cập nhật `docs/PROGRESS.md`** theo mẫu ở cuối file đó và tạo một git commit có tiền tố `step-NN:`.
- Không tự ý làm trước bước sau. Nếu phát hiện thiếu sót của bước trước, ghi vào mục "Vấn đề tồn đọng" trong PROGRESS.md và sửa nếu nhỏ.

## Lệnh thường dùng (sau bước 1)
- `pnpm dev` – chạy đồng thời API (http://localhost:8787) và web (http://localhost:5173)
- `pnpm build` – build toàn bộ; `pnpm start` – chạy bản production (API phục vụ luôn web đã build)
- `pnpm db:migrate`, `pnpm db:seed` – tạo bảng và nạp dữ liệu demo
- `pnpm mock:validate` – kiểm tra toàn bộ dữ liệu mock theo schema
- `pnpm test`, `pnpm coverage` (độ phủ `packages/core` ≥ 90%), `pnpm test:e2e`, `pnpm lint`, `pnpm typecheck`
