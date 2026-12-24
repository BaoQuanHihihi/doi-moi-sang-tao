# Lumath

Ứng dụng web giúp **gia sư dạy kèm Toán THCS (lớp 6–9)** nắm lỗ hổng kiến thức của từng học sinh, soạn đề luyện **vừa sức, nhắm đúng lỗ hổng** bằng AI, chấm nhanh, theo dõi **bản đồ lỗ hổng kỹ năng** và gửi **báo cáo tiến bộ cho phụ huynh**.

Chạy được trọn vẹn **không cần API key**: ứng dụng tự chuyển sang chế độ *Dữ liệu mẫu*.

| Tổng quan | Bản đồ lỗ hổng |
|---|---|
| ![Trang tổng quan](docs/screenshots/final-02-tong-quan.png) | ![Bản đồ lỗ hổng kỹ năng](docs/screenshots/final-05-ban-do.png) |
| **Soạn đề** | **Đề vừa soạn** |
| ![Soạn đề có xem trước cơ cấu](docs/screenshots/final-06-soan-de.png) | ![Đề có công thức, in A4](docs/screenshots/final-07-de.png) |
| **Chấm bài** | **Kết quả và phân tích** |
| ![Chấm nhanh từng câu](docs/screenshots/final-08-cham-bai.png) | ![Điểm, nhận xét và gợi ý](docs/screenshots/final-10-ket-qua.png) |
| **Báo cáo phụ huynh** | **Chế độ tối** |
| ![Soạn tin nhắn gửi phụ huynh](docs/screenshots/final-11-bao-cao.png) | ![Tổng quan ở chế độ tối](docs/screenshots/final-14-tong-quan-toi.png) |

<p>
  <img src="docs/screenshots/final-09-cham-bai-dien-thoai.png" alt="Chấm bài trên điện thoại" width="260">
  <img src="docs/screenshots/final-15-phieu-phu-huynh.png" alt="Phiếu liên lạc phụ huynh mở trên điện thoại" width="130">
</p>

Ảnh khác: [đăng nhập](docs/screenshots/final-01-dang-nhap.png), [danh sách học sinh](docs/screenshots/final-03-hoc-sinh.png), [hồ sơ](docs/screenshots/final-04-ho-so.png), [ngân hàng câu hỏi](docs/screenshots/final-12-ngan-hang.png), [kho lỗi](docs/screenshots/final-13-kho-loi.png).

## Tính năng

- **Hồ sơ học sinh** với ghi chú có cấu trúc (mức học, lỗi hay mắc, thái độ, mục tiêu).
- **Soạn đề bằng AI**: đề đầu vào hoặc đề luyện theo lỗ hổng, câu hiện dần; đính kèm đề mẫu (ảnh, PDF, Word).
- **Gợi ý độ khó theo quy tắc minh bạch**, luôn kèm lý do (không để AI tự quyết).
- **Xem, sửa, sắp xếp, in đề A4** và đáp án; công thức hiển thị bằng KaTeX.
- **Kiểm tra chéo đáp án** bằng một lượt giải độc lập.
- **Chấm nhanh** (bàn phím hoặc chạm), gợi ý nguyên nhân sai từ phương án nhiễu; **chấm từ ảnh** bài làm, gia sư duyệt rồi mới lưu.
- **Phân tích lỗi lặp lại** và gợi ý cho đề kế tiếp.
- **Bản đồ lỗ hổng** theo từng kỹ năng: đang hổng, đang lấp, đã lấp, vững.
- **Báo cáo phụ huynh**: tin nhắn để dán Zalo và trang "phiếu liên lạc" chia sẻ bằng liên kết.
- **Ngân hàng câu hỏi** (kéo thả ghép đề), **kho lỗi** thường gặp, trang tổng quan.
- Sáng/tối, dùng được trên điện thoại từ 360 px, hỗ trợ bàn phím và trình đọc màn hình.

## Chạy thử trên máy

Cần Node.js ≥ 24 (xem `.nvmrc`) và pnpm 10. Node 25 trở lên không còn kèm Corepack: thay `corepack enable` bằng `npm install -g pnpm@10`.

```bash
corepack enable                  # bật pnpm
pnpm install
cp .env.example .env             # điền key nếu có, để trống cũng chạy được
pnpm db:migrate && pnpm db:seed  # tạo bảng, nạp dữ liệu demo
pnpm dev                         # API :8787 + web :5173
```

Mở http://localhost:5173 và bấm **Dùng thử với dữ liệu mẫu**.

`pnpm db:seed` tạo sẵn ba học sinh để trình diễn (chạy lại bao nhiêu lần cũng ra cùng kết quả, không đụng tài khoản khác):

| Học sinh | Lớp | Tình huống |
|---|---|---|
| Minh An | 6 | Lũy thừa; đề luyện gần nhất quá khó, nên được gợi ý giảm độ khó |
| Gia Hân | 7 | Tam giác bằng nhau; tiến bộ rõ, đã có một báo cáo chia sẻ |
| Quốc Bảo | 9 | Hệ phương trình; còn một đề chưa chấm để thử luồng chấm |

Kịch bản trình diễn 5 phút: [docs/04 §4](docs/04-san-pham-hoan-thien.md#4-kịch-bản-demo-5-phút-dùng-khi-thuyết-trình).

## Chế độ AI

Ứng dụng tự chọn theo `.env` (đổi xong thì khởi động lại). Huy hiệu trên thanh trên cho biết đang dùng gì.

| Trong `.env` | Chế độ |
|---|---|
| Không có key | **Dữ liệu mẫu**: đề, phân tích, báo cáo lấy từ kho trong `packages/mock-data` |
| `ANTHROPIC_API_KEY` | Claude |
| `GEMINI_API_KEY` | Gemini |
| Cả hai | Theo `AI_PROVIDER` (`claude` hoặc `gemini`, mặc định `claude`) |
| `AI_FORCE_MOCK=true` | Luôn dùng dữ liệu mẫu, kể cả khi có key |

Key chỉ được đọc ở máy chủ, không bao giờ xuống trình duyệt. Sau khi điền key, chạy `pnpm ai:smoke` để soạn thử ba câu.

> Hai chế độ Claude và Gemini **chưa được chạy thử với key thật** trong quá trình phát triển; kiểm thử hiện có dùng dữ liệu mẫu và nhà cung cấp giả lập.

## Chạy bản production

Một tiến trình phục vụ cả web lẫn API trên một cổng:

```bash
pnpm install
pnpm gen:secret                  # dán kết quả vào BETTER_AUTH_SECRET trong .env (bắt buộc)
pnpm db:migrate && pnpm db:seed  # bỏ db:seed nếu không cần dữ liệu demo
pnpm build && pnpm start         # mở http://localhost:8787
```

Có tên miền thì đặt `BETTER_AUTH_URL` và `WEB_ORIGIN` cùng là `https://tên-miền` và đặt ứng dụng sau một proxy HTTPS. Khi đó đặt thêm `TRUST_PROXY=true`, nếu không mọi người dùng chung một hạn mức đăng nhập. Chỉ bật khi không ai vào thẳng được cổng của ứng dụng và proxy có ghi `X-Forwarded-For`.

> Nút **Dùng thử với dữ liệu mẫu** mở cho bất kỳ ai truy cập được máy chủ, mọi người dùng chung tài khoản demo, và `db:seed` tạo liên kết phiếu cố định `/bao-cao/demo-gia-han` (dữ liệu giả). Cân nhắc điều này trước khi đưa lên mạng công khai với API key thật.

### Docker

```bash
# .env cần có BETTER_AUTH_SECRET
docker build -t lumath .
docker run -d --name lumath -p 8787:8787 --env-file .env \
  -v lumath-data:/app/apps/api/data lumath
docker exec lumath node --import tsx src/db/seed.ts   # tùy chọn: dữ liệu demo
```

CSDL SQLite và ảnh tải lên nằm trong volume `lumath-data` (`/app/apps/api/data`), còn nguyên khi tạo lại container. Container tự chạy migration lúc khởi động. Sao lưu: dừng container rồi chép toàn bộ volume. Đổi cổng bên ngoài thì đặt `BETTER_AUTH_URL` theo địa chỉ mới.

### CSDL rời trên Turso

Dùng khi máy chủ không có ổ đĩa bền. Tạo database trên [Turso](https://turso.tech), lấy địa chỉ và token (quyền đọc và ghi), rồi tạo file `.env.turso` ở gốc repo (git đã bỏ qua file này):

```bash
DATABASE_URL=libsql://ten-db.turso.io
DATABASE_AUTH_TOKEN=...
```

Tạo bảng và nạp dữ liệu demo lên Turso:

```bash
cd apps/api
node --env-file=../../.env.turso --import tsx src/db/migrate.ts
node --env-file=../../.env.turso --import tsx src/db/seed.ts   # tùy chọn: dữ liệu demo
```

Trên máy chủ, đặt hai biến trên cùng `BETTER_AUTH_SECRET`. Không tạo `.env` trỏ tới Turso thì `pnpm dev` ở máy vẫn dùng file `app.db`. Ảnh tải lên vẫn nằm trên ổ đĩa của máy chủ, không vào Turso.

## Biến môi trường hay dùng

Đầy đủ kèm chú thích ở [.env.example](.env.example).

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `BETTER_AUTH_SECRET` | Khóa ký phiên, ≥ 32 ký tự; bắt buộc ở production | dev tự sinh tạm |
| `PORT` | Cổng của máy chủ | `8787` |
| `TRUST_PROXY` | Đọc địa chỉ người dùng từ proxy đứng trước (xem phần production) | `false` |
| `DATABASE_URL` | File SQLite, hoặc địa chỉ `libsql://…` của Turso | `file:./apps/api/data/app.db` |
| `DATABASE_AUTH_TOKEN` | Token của Turso; bắt buộc khi `DATABASE_URL` là CSDL từ xa | trống |
| `AI_RATE_LIMIT_PER_HOUR` | Số lượt gọi AI mỗi tài khoản một giờ | `60` |
| `AI_UNLIMITED_EMAILS` | Email không bị giới hạn lượt AI, cách nhau bằng dấu phẩy; đăng ký tài khoản trước khi điền | trống |
| `MOCK_LATENCY_MS` | Độ trễ giả lập ở chế độ dữ liệu mẫu | `1200` |

## Lệnh

| Lệnh | Việc làm |
|---|---|
| `pnpm dev` | Chạy song song API và web |
| `pnpm build` / `pnpm start` | Build / chạy bản production |
| `pnpm db:migrate` / `pnpm db:seed` | Tạo bảng / nạp dữ liệu demo |
| `pnpm db:generate` | Sinh migration sau khi sửa schema |
| `pnpm lint` / `pnpm format` | Biome kiểm tra / tự sửa |
| `pnpm typecheck` | Kiểm tra kiểu TypeScript |
| `pnpm test` / `pnpm coverage` | Vitest / độ phủ `packages/core` |
| `pnpm test:e2e` | Build rồi chạy Playwright |
| `pnpm mock:validate` | Kiểm tra dữ liệu mẫu theo schema |
| `pnpm ai:smoke` | Gọi thử AI đang cấu hình |
| `pnpm gen:secret` | In chuỗi ngẫu nhiên cho `BETTER_AUTH_SECRET` |

### Kiểm thử đầu cuối

```bash
pnpm --filter @dvs/e2e exec playwright install chromium   # lần đầu
pnpm test:e2e
```

Test tự khởi động máy chủ riêng ở cổng 8790 (đổi bằng `E2E_PORT`), dùng CSDL tạm và chế độ dữ liệu mẫu nên không đụng dữ liệu của bạn. Gồm kịch bản demo 5 phút, chấm bài trên điện thoại, riêng tư của trang công khai, khả dụng (axe) và bản production.

Chụp lại ảnh trong `docs/screenshots/`: `pnpm build && pnpm --filter @dvs/e2e screenshots`.

## Cấu trúc repo

```
apps/api              Hono: REST + SSE, Drizzle, Better Auth; phục vụ web đã build
apps/web              React 19 + Vite + Tailwind CSS v4
packages/shared       Schema Zod và type dùng chung
packages/curriculum   Chương trình Toán 6–9, kỹ năng, kho lỗi
packages/core         Quy tắc nghiệp vụ thuần (độ khó, bản đồ kỹ năng, báo cáo)
packages/ai           Claude, Gemini, mock và prompt
packages/mock-data    Câu hỏi và kịch bản cho chế độ dữ liệu mẫu
e2e                   Playwright
docs                  Đặc tả, kiến trúc, thiết kế, tiến độ
```

## Công nghệ

TypeScript (strict), pnpm workspace + Turborepo · Hono, Drizzle + SQLite (libSQL), Better Auth, Zod · React 19, TanStack Router/Query/Form, Tailwind CSS v4, Radix, KaTeX, Recharts, dnd-kit · Vitest, Playwright, axe, Biome · SDK Anthropic và Google Gen AI.

## Tài liệu

[Đặc tả sản phẩm](docs/01-dac-ta-san-pham.md) · [Kiến trúc](docs/02-kien-truc-ky-thuat.md) · [Thiết kế giao diện](docs/03-thiet-ke-giao-dien.md) · [Sản phẩm hoàn thiện](docs/04-san-pham-hoan-thien.md) · [Dữ liệu mẫu](docs/05-du-lieu-mau.md) · [Tiến độ](docs/PROGRESS.md)
