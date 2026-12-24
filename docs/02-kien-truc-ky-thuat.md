# 02 – Kiến trúc kỹ thuật

## 1. Công nghệ sử dụng

Nguyên tắc: **cài bản ổn định mới nhất tại thời điểm làm** (`pnpm add <pkg>@latest`). Cột "Tham chiếu" là phiên bản mới nhất nhóm ghi nhận vào tháng 12/2026; nếu bản thực tế khác, theo bản thực tế và đọc tài liệu/kiểu của nó.

| Tầng | Công nghệ | Tham chiếu | Vai trò |
|---|---|---|---|
| Runtime | **Node.js LTS** (≥ 24) | 24/26 LTS | Chạy API, công cụ build |
| Quản lý gói | **pnpm workspaces** (qua Corepack) | pnpm 10+ | Monorepo |
| Điều phối tác vụ | **Turborepo** | mới nhất | `dev`, `build`, `test`, cache |
| Ngôn ngữ | **TypeScript** (strict) | mới nhất | Toàn repo |
| Frontend | **React 19** + **Vite** (`@vitejs/plugin-react`) + **React Compiler** | React 19.3, Vite 8 | SPA |
| CSS | **Tailwind CSS v4** (`@tailwindcss/vite`, cấu hình CSS-first `@theme`) | 4.3 | Giao diện |
| Thành phần UI | **shadcn/ui** (bản hỗ trợ Tailwind v4) + **Radix/React Aria** primitives + **lucide-react** | mới nhất | Nút, hộp thoại, menu… (phải được tùy biến theo design system, không để mặc định) |
| Định tuyến | **TanStack Router** (định tuyến theo file, type-safe) | mới nhất | Trang |
| Dữ liệu phía client | **TanStack Query** | mới nhất | Cache, gọi API |
| Biểu mẫu | **TanStack Form** hoặc **React Hook Form** + Zod | mới nhất | Biểu mẫu |
| Kéo thả | **dnd-kit** | mới nhất | Sắp xếp câu, ghép đề |
| Hoạt ảnh | **Motion** (`motion/react`) | mới nhất | Chuyển cảnh, micro-interaction |
| Công thức | **KaTeX** | mới nhất | Hiển thị LaTeX |
| Biểu đồ | **Recharts** hoặc **visx** | mới nhất | Tiến độ, bản đồ kỹ năng |
| Backend | **Hono** + `@hono/node-server` (hoặc adapter tương ứng nếu dùng Hono v5) + `@hono/zod-validator` | Hono 4.x/5.x | REST API + SSE, RPC client `hc` type-safe |
| Xác thực | **Better Auth** (email + mật khẩu, adapter Drizzle) | mới nhất | Phiên đăng nhập |
| CSDL | **SQLite** qua **libSQL** (`@libsql/client`) | mới nhất | File `data/app.db` |
| ORM | **Drizzle ORM** + **drizzle-kit** | v1 (nếu đã stable) | Schema, migration |
| Validation | **Zod 4** | 4.x | Schema dùng chung |
| AI – Claude | **@anthropic-ai/sdk** | mới nhất | Model mặc định `claude-sonnet-5-5`, nhanh `claude-haiku-5-5` |
| AI – Gemini | **@google/genai** (KHÔNG dùng `@google/generative-ai` đã ngừng phát triển) | mới nhất | Model mặc định `gemini-3.8-flash`, nhanh `gemini-3.5-flash-lite` |
| Đọc file | `mammoth` (docx → text), `unpdf` (đếm trang PDF) | mới nhất | Đính kèm Word, PDF |
| Làm sạch SVG | `sanitize-html` (chế độ XML, danh sách trắng) | mới nhất | Hình AI vẽ |
| YAML | `yaml` | mới nhất | Đọc dữ liệu mock |
| Kiểm thử | **Vitest** (unit), **Playwright** (e2e) | mới nhất | Test |
| Chất lượng mã | **Biome** (lint + format) | mới nhất | Thay ESLint + Prettier |

## 2. Cấu trúc monorepo

```
lumath/
├── CLAUDE.md
├── .claude/skills/frontend-design/SKILL.md   # skill thiết kế (bước 0)
├── .env.example                               # mẫu biến môi trường
├── package.json  pnpm-workspace.yaml  turbo.json  biome.json  tsconfig.base.json
├── apps/
│   ├── api/                       # Hono server
│   │   ├── src/
│   │   │   ├── index.ts           # khởi động server, phục vụ web build ở production
│   │   │   ├── env.ts             # đọc + kiểm tra env bằng Zod, xác định chế độ AI
│   │   │   ├── app.ts             # tạo Hono app, gắn middleware, export type AppType
│   │   │   ├── auth.ts            # Better Auth
│   │   │   ├── db/ (schema.ts, client.ts, migrate.ts, seed.ts)
│   │   │   ├── routes/ (students.ts, insights.ts, exams.ts, generate.ts, reports.ts,
│   │   │   │            library.ts, overview.ts, demo.ts, public.ts)
│   │   │   ├── services/ (ownership.ts, examStore.ts, aiCalls.ts, generateExam.ts, grading.ts,
│   │   │   │            analysis.ts, verify.ts, questionEdits.ts, bank.ts, reports.ts, ...)
│   │   │   └── lib/ (errors.ts, validate.ts, svgSanitize.ts, fileType.ts, ...)
│   │   └── data/                  # app.db (gitignore), uploads/
│   └── web/                       # React SPA
│       ├── index.html  vite.config.ts
│       └── src/
│           ├── main.tsx  styles/app.css (Tailwind v4 @theme)
│           ├── routes/            # TanStack Router (file-based)
│           ├── components/ (ui/, math/, exam/, grading/, skills/, report/, layout/)
│           ├── features/          # hooks + logic theo tính năng
│           └── lib/ (api.ts – hc client, queryClient.ts, format.ts)
├── packages/
│   ├── shared/                    # Zod schema + type dùng chung FE/BE
│   │   └── src/ (schemas/*.ts, constants.ts, index.ts)
│   ├── curriculum/                # mục lục GDPT 2018 lớp 6–9, bộ kỹ năng, kho lỗi
│   │   └── src/ (grades/grade6.ts ... grade9.ts, errors/*.ts, index.ts)
│   ├── core/                      # logic thuần, có unit test: suggestion, skillMap,
│   │   └── src/                   #   normalizeAnswer, timeEstimate, reportSummary
│   ├── ai/                        # lớp nhà cung cấp AI
│   │   └── src/ (types.ts, index.ts → createAiProvider(env),
│   │            providers/claude.ts, providers/gemini.ts, providers/mock.ts,
│   │            prompts/*.ts, retry.ts)
│   └── mock-data/                 # dữ liệu giả cho chế độ không có key
│       ├── fixtures/ (exams/, analyses/, reports/, photo-grading/, verify/)
│       ├── src/ (loader.ts, validate.ts, index.ts)
│       └── seed/ (demo-students.yaml)
└── e2e/                           # Playwright
```

## 3. Biến môi trường (`.env` ở gốc repo)

```dotenv
# --- AI: điền 1 trong 2 (hoặc cả 2). Để trống cả 2 => chế độ Dữ liệu mẫu (mock) ---
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
# Khi điền cả 2: chọn nhà cung cấp ưu tiên (claude | gemini). Mặc định: claude
AI_PROVIDER=
# Ép chế độ mock kể cả khi có key (hữu ích khi demo không có mạng): true | false
AI_FORCE_MOCK=false

# Model (để trống dùng mặc định)
CLAUDE_MODEL=claude-sonnet-5-5
CLAUDE_MODEL_FAST=claude-haiku-5-5
GEMINI_MODEL=gemini-3.8-flash
GEMINI_MODEL_FAST=gemini-3.5-flash-lite

# Giới hạn
AI_RATE_LIMIT_PER_HOUR=60
# Email không bị giới hạn lượt AI, cách nhau bằng dấu phẩy. Hãy đăng ký các tài khoản này TRƯỚC khi điền
# (ứng dụng không xác minh email, người khác có thể đăng ký trước bằng email đó).
AI_UNLIMITED_EMAILS=
MOCK_LATENCY_MS=1200

# Server
PORT=8787
WEB_ORIGIN=http://localhost:5173
DATABASE_URL=file:./apps/api/data/app.db
BETTER_AUTH_SECRET=   # chuỗi ngẫu nhiên ≥ 32 ký tự (bước 3 có lệnh sinh)
BETTER_AUTH_URL=http://localhost:8787   # để trống = http://localhost:PORT
TRUST_PROXY=false   # true khi chỉ truy cập được qua reverse proxy có ghi X-Forwarded-For
```

Quy tắc chọn chế độ (cài trong `apps/api/src/env.ts`, có unit test):

```
if AI_FORCE_MOCK            -> mock
elif claudeKey && geminiKey -> AI_PROVIDER || "claude"
elif claudeKey              -> claude
elif geminiKey              -> gemini
else                        -> mock
```

Server ghi log một dòng lúc khởi động: `AI mode: claude (claude-sonnet-5-5 / claude-haiku-5-5)` hoặc `AI mode: mock (chưa có API key)`. **Không bao giờ in key.**

## 4. Mô hình dữ liệu (Drizzle, SQLite)

Bảng của Better Auth (`user`, `session`, `account`, `verification`) do thư viện sinh; `user` có thêm cột `addressTerm` (xưng hô mặc định trong báo cáo, F16), sửa qua `POST /auth/update-user`. Bảng nghiệp vụ:

| Bảng | Cột chính |
|---|---|
| `students` | id, tutorId → user.id, name, grade, notes (JSON: level, commonMistakes, attitude, goal), avatarColor, archivedAt, createdAt, updatedAt |
| `exams` | id, tutorId, studentId, kind (`diagnostic`\|`practice`\|`composed`), title, gradeOfContent, topicIds (JSON), skillIds (JSON), mix (JSON: mcq/essay × easy/medium/hard), focusText, requestText, attachments (JSON tên file), rationale (JSON), suggestionReasons (JSON), provider, model, deep, createdAt |
| `questions` | id, examId, position, type, level, skillId, target, text, choices (JSON), answer, solution, distractors (JSON), figureSvg, verifyStatus (`none`\|`match`\|`mismatch`\|`stale`), verifyAiAnswer, sourceQuestionId (khi lấy từ ngân hàng) |
| `gradings` | id, examId (unique), fit (`easy`\|`ok`\|`hard`), durationSec, gradedAt, source (`manual`\|`photo`) |
| `question_results` | id, gradingId, questionId, status (`correct`\|`wrong`\|`skipped`), note, chosenOption, errorId |
| `analyses` | id, examId, overview, patterns (JSON), nextSuggestion, items (JSON), provider, createdAt |
| `verifications` | id, examId, signature, createdAt |
| `reports` | id, tutorId, studentId, periodStart, periodEnd, summary (JSON số liệu), message, shareToken (unique, nullable), revokedAt, createdAt |
| `custom_errors` | id, tutorId, skillId, label, example, tip, createdAt |
| `ai_usage` | id, tutorId, kind, provider, model, inputTokens, outputTokens, createdAt (phục vụ giới hạn R7 và trang Cài đặt) |

Chỉ mục: `students(tutorId)`, `exams(studentId, createdAt)`, `questions(examId, position)`, `question_results(gradingId)`, `reports(shareToken)`.

## 5. Bộ kỹ năng và kho lỗi (`packages/curriculum`)

```ts
type Topic = { id: string; grade: 6|7|8|9; order: number; title: string; skills: Skill[] }
type Skill = { id: string; topicId: string; title: string; description: string; examplePattern: string }
type CommonError = { id: string; skillId: string; label: string; wrongExample: string; tip: string }
```
- Mã ổn định, dạng `g6.luy-thua.nhan-cung-co-so` (lớp.chủ-đề.kỹ-năng), dạng kebab-case không dấu.
- Phạm vi: **toàn bộ chủ đề Toán 6–9** theo bản thử (`CURR` trong file tham khảo), mỗi chủ đề 4–8 kỹ năng; mỗi kỹ năng ≥ 2 lỗi thường gặp kèm "cách nhắc". Tận dụng `TOPICS` (6 chủ đề đã có dạng bài + lỗi) trong bản thử.
- Mọi đề AI sinh ra phải dùng `skillId` có trong bộ này (ép bằng `enum` trong JSON schema đầu ra, hoặc kiểm tra sau và ánh xạ lại).

## 6. API (tiền tố `/api`, JSON, xác thực bằng cookie)

| Phương thức & đường dẫn | Mô tả |
|---|---|
| `GET /health` | `{ ok, ai: { mode, model, fastModel } }` – công khai |
| `ALL /auth/*` | Better Auth |
| `POST /demo/login` | Đăng nhập tài khoản demo |
| `POST /demo/reset` | Khôi phục dữ liệu demo (chỉ tài khoản demo) |
| `GET /curriculum` | Lớp → chủ đề → kỹ năng (công khai, cache) |
| `GET /errors?skillId=&topicId=` · `POST /errors` · `DELETE /errors/:id` | Kho lỗi chuẩn + lỗi riêng |
| `GET /students` · `POST /students` | Danh sách (kèm số đề, độ chính xác gần nhất, cờ cần chú ý) / tạo |
| `GET/PATCH/DELETE /students/:id` | Chi tiết / sửa / xóa |
| `GET /students/:id/suggestion?kind=` | Cơ cấu độ khó gợi ý + lý do (F04) |
| `GET /students/:id/skill-map` | Bản đồ lỗ hổng (F09) |
| `GET /students/:id/progress` | Chuỗi số liệu cho biểu đồ |
| `POST /exams/generate` | **SSE**: sự kiện `progress {done,total}`, `question {index,question}`, `done {examId,trimmed,missing}`, `error {code,message}` |
| `GET /exams?studentId=` · `GET/PATCH/DELETE /exams/:id` | Danh sách / chi tiết (kèm câu, chấm, phân tích) / sửa / xóa |
| `PUT /exams/:id/questions` | Lưu toàn bộ câu sau khi sửa (đặt `verifyStatus=stale` nếu đổi nội dung) |
| `POST /exams/:id/verify` | F06 |
| `POST /exams/:id/figure/:questionId` | Sinh SVG minh họa (P2) |
| `PUT /exams/:id/grading` | Lưu kết quả chấm (F07) → tự gọi phân tích → `{ results, analysis, analysisError }`; 409 `grading_changed` nếu đề được chấm lại ở nơi khác trong lúc phân tích |
| `POST /exams/:id/analyze` | F08 (chạy lại) |
| `POST /exams/:id/photo-grade` | F14 – multipart, trường `images` lặp 1–4 lần → đề xuất |
| `POST /exams/compose` | Lưu đề tự ghép (F11) |
| `GET /bank?q=&grade=&level=&topicId=&skillId=&type=&hasFigure=&limit=&offset=` | Ngân hàng câu hỏi → `{ items, total }` |
| `POST /uploads` | Tải file đính kèm (multipart, trường `file`) → `{ fileId, name, kind, pages?, chars? }` |
| `GET /students/:id/reports` · `POST /students/:id/reports` | Lịch sử / tạo báo cáo (F10); không gửi `addressTerm` thì dùng xưng hô mặc định của gia sư |
| `PATCH /reports/:id` | Sửa tin nhắn (`message`) và phần kế hoạch (`plan`, `null` = ẩn); `{share:true}` tạo token; `{revoke:true}` thu hồi |
| `GET /public/reports/:token` | Trang báo cáo công khai (không cần đăng nhập) |
| `GET /dashboard` | Số liệu F15 |
| `GET /usage` | Lượt AI đã dùng giờ này |

Schema của mọi yêu cầu nằm ở `packages/shared/src/schemas/api.ts`. Lỗi trả `{ error: { code, message, fields? } }`; lỗi AI: `rate_limited` 429, `attachment` 422, `network` 503, `auth`/`invalid_output`/`unknown` 502. Với `POST /exams/generate`, yêu cầu sai trả lỗi HTTP như thường, còn từ lúc gọi AI trở đi mọi lỗi (kể cả hết lượt) là sự kiện SSE `error`.

Ghi nhiều bảng cùng lúc dùng `runBatch` (`apps/api/src/db/batch.ts`), không dùng `db.transaction`: libSQL cục bộ báo `SQLITE_BUSY` khi có yêu cầu khác ghi xen giữa transaction.

Frontend gọi API bằng **Hono RPC client (`hc<AppType>`)** để có kiểu end-to-end; SSE đọc bằng `fetch` + `ReadableStream` (vì cần cookie và POST body): `readSSE` trong `apps/web/src/lib/sse.ts`. Phản hồi được kiểm tra lại bằng schema trong `packages/shared/src/schemas/responses.ts` qua hàm `request` của `lib/api.ts`.

## 7. Lớp AI (`packages/ai`)

```ts
interface AiProvider {
  readonly mode: 'claude' | 'gemini' | 'mock'
  readonly model: string
  generateExam(input: GenerateExamInput, opts: { deep: boolean; signal?: AbortSignal;
               onProgress?: (done: number, total: number) => void }): Promise<GeneratedExam>
  solveIndependently(input: SolveInput, opts?): Promise<SolveOutput>          // F06
  analyzeResults(input: AnalyzeInput, opts?): Promise<AnalysisOutput>        // F08
  writeParentMessage(input: ReportInput, opts?): Promise<ParentMessageOutput> // F10
  gradeFromPhotos(input: PhotoGradeInput, opts?): Promise<PhotoGradeOutput>  // F14
  drawFigure?(input: FigureInput, opts?): Promise<FigureOutput>              // P2
}
export function createAiProvider(env: AiEnv): AiProvider
```

- **Mọi kiểu Input/Output là schema Zod trong `packages/shared`.** Provider thật chuyển schema sang JSON Schema (Zod 4 có `z.toJSONSchema`) và dùng **structured output** của từng nhà cung cấp:
  - Claude: dùng tính năng structured outputs/JSON schema của Messages API nếu SDK đã hỗ trợ; nếu không, dùng **tool use bắt buộc** (`tool_choice` chỉ định một tool có `input_schema` là schema đầu ra). Bật streaming để đếm câu đã xong cho `onProgress`.
  - Gemini: `ai.models.generateContentStream`/`generateContent` với `responseMimeType: "application/json"` và schema JSON (kiểm tra tên trường cấu hình đúng theo phiên bản SDK đã cài).
  - Kết quả luôn được `schema.parse()` lại; sai → thử lại 1 lần kèm thông báo lỗi định dạng (R8).
- **Đa phương thức:** ảnh gửi dạng base64; PDF gửi dạng tài liệu nếu provider hỗ trợ, nếu không thì chuyển trang PDF thành ảnh ở client; docx gửi dạng văn bản đã trích.
- **Chọn model:** `deep=true` → model mặc định; các tác vụ nhẹ (kiểm tra chéo, viết tin nhắn phụ huynh) → model nhanh; soạn đề thường → model mặc định.
- **Câu lệnh (prompts)** đặt trong `packages/ai/src/prompts/`, mỗi tác vụ một file, viết tiếng Việt, port từ `buildPrompt` và `buildAnalysisPrompt` của bản thử, bỏ định dạng `@@` vì đã dùng schema. Ghi chú hồ sơ, lịch sử 2 đề gần nhất (`historyDigest`), danh sách kỹ năng hợp lệ, danh sách lỗi thường gặp của chủ đề, các câu đã giao (để tránh lặp) đều được đưa vào.
- **Mock provider:** đọc `packages/mock-data`; chọn câu theo lớp/chủ đề/kỹ năng/mức/loại khớp yêu cầu (ưu tiên kỹ năng đang hổng và câu chưa giao cho em đó), trộn ngẫu nhiên có hạt giống (seed) theo `studentId + thời gian`, giả lập độ trễ `MOCK_LATENCY_MS` và phát `onProgress` từng câu. Phân tích/báo cáo/chấm ảnh: chọn kịch bản mock khớp nhất (theo tỉ lệ đúng, độ vừa sức, chủ đề) rồi **thay biến** (`{ten}`, `{ky_nang_yeu}`, `{ti_le}`…) bằng dữ liệu thật của em đó.
- **Theo dõi sử dụng:** ghi `ai_usage` sau mỗi lần gọi (token lấy từ phản hồi; mock ghi 0).

## 8. Kiểm thử
- `packages/core`: unit test cho quy tắc độ khó (mọi nhánh), trạng thái kỹ năng, chuẩn hóa đáp án, tổng hợp báo cáo.
- `apps/api/src/env.ts`: test chọn chế độ AI cho 5 trường hợp.
- `packages/mock-data`: test tải và kiểm tra schema toàn bộ fixture; test đủ độ phủ (mỗi chủ đề có câu ở cả 3 mức và cả 2 loại).
- `packages/ai`: test mock provider trả đúng cơ cấu cho 20 tổ hợp yêu cầu ngẫu nhiên.
- E2E (Playwright, chế độ mock): đăng nhập demo → tạo học sinh → soạn đề → kiểm tra đáp án → chấm → xem phân tích → xem bản đồ lỗ hổng → tạo báo cáo → mở link công khai.

## 9. Chạy và triển khai
- Dev: `pnpm dev` (Turbo chạy song song `apps/api` bằng `tsx watch` và `apps/web` bằng Vite; Vite proxy `/api` → `http://localhost:8787`).
- Production: `pnpm build && pnpm start` – API phục vụ `apps/web/dist` ở `/` và API ở `/api` trên cùng một cổng.
- (Tùy chọn) `Dockerfile` nhiều tầng + volume cho `data/`.
