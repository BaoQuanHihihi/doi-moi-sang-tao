# PROGRESS – Kế hoạch triển khai và nhật ký

> File này vừa là **kịch bản prompt** để dán vào Claude Code, vừa là **nhật ký tiến độ**. Sau mỗi bước, Claude Code tự cập nhật mục "Nhật ký" của bước đó và bảng trạng thái.

## Cách dùng
1. Mở Terminal tại thư mục dự án, chạy `claude`.
2. Mỗi bước nên chạy trong **một phiên sạch**: gõ `/clear` trước khi dán prompt mới (bộ nhớ dài hạn nằm ở `CLAUDE.md` và file này, nên không mất ngữ cảnh).
3. Chọn model và mức suy luận theo từng bước:
   - `/model opus` hoặc `/model sonnet` (Opus 5.5 / Sonnet 5.5 tại thời điểm viết)
   - `/effort high` hoặc `/effort xhigh` (các mức: low, medium, high, xhigh, max)
   - Nếu tài khoản không có Opus: dùng Sonnet và **tăng effort lên một bậc**.
4. Dán nguyên khối prompt của bước. Khi Claude hỏi quyền chạy lệnh (cài gói, chạy test…), đọc rồi đồng ý.
5. Khi xong, xem nhanh phần "Nhật ký" Claude đã ghi, chạy thử `pnpm dev` nếu bước có giao diện, rồi sang bước tiếp theo.
6. Nếu một bước lỗi giữa chừng: dán lại prompt kèm câu "Tiếp tục bước N từ chỗ dang dở, xem nhật ký và git status để biết đã làm gì."

## Bảng trạng thái

| Bước | Nội dung | Model · Effort | Trạng thái |
|---|---|---|---|
| 0 | [Chuẩn bị máy, cài skill frontend-design](#buoc-0) | (thủ công) | ✅ |
| 1 | [Khởi tạo monorepo và công cụ](#buoc-1) | Sonnet · high | ✅ |
| 2 | [Schema dùng chung + chương trình Toán 6–9, bộ kỹ năng, kho lỗi](#buoc-2) | Opus · xhigh | ✅ |
| 3 | [Logic thuần (`packages/core`) + unit test](#buoc-3) | Sonnet · high | ✅ |
| 4 | [Backend nền: env, CSDL, xác thực, học sinh](#buoc-4) | Sonnet · high | ✅ |
| 5 | [Lớp AI: Claude, Gemini, Mock + prompts](#buoc-5) | Opus · xhigh | ✅ |
| 6 | [Dữ liệu mẫu (1): câu hỏi lớp 6 và 7](#buoc-6) | Sonnet · high | ✅ |
| 7 | [Dữ liệu mẫu (2): câu hỏi lớp 8 và 9 + hình SVG](#buoc-7) | Sonnet · high | ✅ |
| 8 | [Dữ liệu mẫu (3): phân tích, báo cáo, chấm ảnh, seed demo, kiểm tra toán](#buoc-8) | Opus · high | ✅ |
| 9 | [API nghiệp vụ đầy đủ](#buoc-9) | Opus · high | ✅ |
| 10 | [Frontend nền + design system + xác thực + tổng quan](#buoc-10) | Opus · high | ✅ |
| 11 | [UI học sinh + soạn đề](#buoc-11) | Opus · high | ✅ |
| 12 | [UI đề: xem, sửa, in, kiểm tra chéo, chấm, kết quả](#buoc-12) | Opus · high | ✅ |
| 13 | [UI bản đồ lỗ hổng + báo cáo phụ huynh + trang công khai](#buoc-13) | Opus · high | ✅ |
| 14 | [UI ngân hàng câu hỏi + kho lỗi + chấm từ ảnh](#buoc-14) | Opus · high | ✅ |
| 15 | [Kiểm thử E2E, hoàn thiện, production build, README](#buoc-15) | Sonnet · high | ✅ |
| 16 | [Rà soát cuối theo đặc tả](#buoc-16) | Opus · xhigh | ⬜ |

Ký hiệu: ⬜ chưa làm · 🟨 đang làm · ✅ xong · ⚠️ xong nhưng còn tồn đọng

---

<a id="buoc-0"></a>

## Bước 0 – Chuẩn bị (làm tay, không cần Claude)

1. Cài **Node.js LTS** (≥ 24) từ nodejs.org hoặc `brew install node`. Kiểm tra: `node -v`.
2. Bật pnpm: `corepack enable` → `pnpm -v`.
3. Cài/cập nhật **Claude Code**: `claude update` (hoặc theo hướng dẫn tại code.claude.com). Kiểm tra `claude --version`.
4. Tại thư mục dự án, tải skill thiết kế vào repo:
   ```bash
   mkdir -p .claude/skills/frontend-design
   curl -fsSL https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md \
     -o .claude/skills/frontend-design/SKILL.md
   ```
   Mở file vừa tải và đọc qua. Các cách cài khác xem `docs/03-thiet-ke-giao-dien.md` §6.
5. (Tùy chọn) Lấy API key: Claude tại console.anthropic.com (trả phí riêng, không đi kèm gói Claude Pro), Gemini tại aistudio.google.com (có gói miễn phí, giới hạn lượt/phút; ở gói miễn phí Google có thể dùng dữ liệu gửi lên để cải thiện sản phẩm → chỉ dùng dữ liệu giả). **Không có key vẫn làm và chạy được toàn bộ.**
6. `git init` (nếu chưa) – Claude sẽ commit sau mỗi bước.

**Nhật ký bước 0:** _(tự điền: ngày làm, phiên bản Node/pnpm/Claude Code)_

---

<a id="buoc-1"></a>

## Bước 1 – Khởi tạo monorepo và công cụ
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 1 trong docs/PROGRESS.md của dự án "Lumath".
Trước tiên hãy đọc CLAUDE.md, docs/02-kien-truc-ky-thuat.md (§1, §2, §3, §9) và lướt docs/01-dac-ta-san-pham.md.

Mục tiêu: dựng khung monorepo chạy được, chưa có tính năng.

Yêu cầu:
1. Kiểm tra phiên bản Node (≥ 24) và pnpm. Tạo package.json gốc (private, "packageManager" ghi đúng phiên bản pnpm đang dùng), pnpm-workspace.yaml (apps/*, packages/*), turbo.json (pipeline: dev [persistent, không cache], build, typecheck, lint, test), tsconfig.base.json (strict, moduleResolution bundler, target ES2023), biome.json (lint + format, 2 spaces, single quotes, không semicolon thừa), .gitignore (node_modules, dist, .turbo, .env, apps/api/data/*.db*, apps/api/data/uploads, playwright-report…), .editorconfig, .nvmrc.
2. Tạo các package rỗng nhưng build/typecheck được, mỗi package có package.json, tsconfig.json kế thừa base, src/index.ts:
   - packages/shared, packages/curriculum, packages/core, packages/ai, packages/mock-data (tên @dvs/<tên>, dùng "exports" trỏ thẳng tới src/index.ts cho dev; dùng workspace:* khi phụ thuộc lẫn nhau).
   - apps/api: Hono (cài bản mới nhất; nếu là Hono v5 thì dùng adapter Node tương ứng theo tài liệu v5, nếu v4 dùng @hono/node-server), tsx cho dev, route GET /api/health trả {ok:true}. Cổng từ env PORT (mặc định 8787).
   - apps/web: React 19 + Vite (bản mới nhất) + @vitejs/plugin-react + React Compiler (babel-plugin-react-compiler, theo hướng dẫn chính thức hiện hành), Tailwind CSS v4 qua @tailwindcss/vite với app.css chỉ gồm `@import "tailwindcss";`, trang tạm hiển thị "Lumath" và kết quả gọi /api/health. Vite proxy /api → http://localhost:8787.
3. Script gốc: dev, build, start, typecheck, lint (biome check), format, test (vitest ở các package có test). `pnpm dev` phải chạy song song api và web.
4. Tạo .env.example đúng nội dung docs/02 §3 (giá trị trống cho key) và README.md ngắn (cách chạy, trỏ tới docs/).
5. Cài Vitest ở gốc (workspace/projects) để các package sau chỉ cần thêm file *.test.ts.

Kiểm tra: pnpm install, pnpm typecheck, pnpm lint, pnpm build đều thành công; chạy pnpm dev, dùng curl gọi http://localhost:8787/api/health và http://localhost:5173/api/health (qua proxy) đều trả ok, rồi dừng server.

Khi xong:
- Cập nhật docs/PROGRESS.md: đổi trạng thái bước 1 thành ✅ trong bảng, điền "Nhật ký bước 1" theo MẪU NHẬT KÝ ở cuối file (phiên bản thực tế của các thư viện chính, file chính đã tạo, lệnh kiểm tra, vấn đề tồn đọng).
- git add -A && git commit -m "step-01: khởi tạo monorepo".
```

**Tiêu chí hoàn thành:** `pnpm dev` chạy cả hai app; health check qua proxy trả `ok`.

**Nhật ký bước 1** – hoàn thành ngày 2026-12-21 · model: Claude Sonnet 5.5 · effort: high
- Đã làm:
  - Dựng monorepo pnpm + Turborepo; `git init` (nhánh `main`) vì thư mục chưa phải repo.
  - 5 package rỗng `@dvs/shared|curriculum|core|ai|mock-data` (`exports` trỏ thẳng `src/index.ts`, phụ thuộc lẫn nhau bằng `workspace:*`).
  - `apps/api`: Hono v5 + `@hono/node-server` v2, `GET /api/health` → `{ ok: true }`, cổng từ `PORT` (mặc định 8787), có 1 test Vitest.
  - `apps/web`: React 19 + Vite 8 + React Compiler (Babel preset) + Tailwind v4; trang tạm "Lumath" gọi `/api/health`; Vite proxy `/api` → `http://localhost:8787`.
  - Vitest ở gốc với `test.projects: ['apps/*', 'packages/*']` — package sau chỉ cần thêm `*.test.ts`.
  - `.env.example` theo docs/02 §3 và `README.md` ngắn.
- File/thư mục chính: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `biome.json`, `vitest.config.ts`, `.gitignore`, `.editorconfig`, `.nvmrc`, `.env.example`, `README.md`, `apps/api/src/{app,index}.ts`, `apps/web/{vite.config.ts,src/App.tsx,src/styles/app.css}`, `packages/*/`.
- Phiên bản thư viện quan trọng: node v25.8.1 (`.nvmrc` = 24, `engines` ≥ 24) · pnpm 10.33.0 · hono@5.0.3 · @hono/node-server@2.1.13 · tsx@4.23.16 · react/react-dom@19.3.1 · vite@8.4.4 · @vitejs/plugin-react@6.3.1 · @rolldown/plugin-babel@0.3.2 · babel-plugin-react-compiler@1.0.0 · @babel/core@8.1.9 · tailwindcss/@tailwindcss/vite@4.3.5 · typescript@7.1.2 · turbo@2.11.17 · @biomejs/biome@2.6.11 · vitest@5.1.2 · @types/node@24.19.5.
- Kiểm tra đã chạy: `pnpm install` ✔ · `pnpm typecheck` (7 package) ✔ · `pnpm lint` ✔ · `pnpm test` (1 test) ✔ · `pnpm build` ✔ (web: 220 kB JS, 69 kB gzip) · `pnpm dev` + `curl localhost:8787/api/health` và `curl localhost:5173/api/health` (qua proxy) đều trả `{"ok":true}`; đã dừng server sau khi kiểm tra. Đã xác nhận mã đã biên dịch của `App.tsx` có `compiler-runtime` (React Compiler chạy thật).
- Số liệu: 7 package workspace, 1 file test.
- Khác với kế hoạch / quyết định quan trọng:
  - Hono mới nhất là **v5**; theo docs v5 của adapter, dùng `serve({ fetch, port }, cb)` từ `@hono/node-server` v2 (peer `hono ^4 || ^5`).
  - React Compiler theo hướng dẫn hiện hành của `@vitejs/plugin-react` v6: `babel({ presets: [reactCompilerPreset()] })` từ `@rolldown/plugin-babel` (cần peer `@babel/core`). Không dùng tùy chọn `compiler` bằng Rust vì tài liệu ghi còn thử nghiệm.
  - TypeScript 7 (bản native) vẫn dùng lệnh `tsc` bình thường.
  - `@types/node` ghim `^24` (khớp mức Node tối thiểu) thay vì bản mới nhất 26, để không vô tình dùng API chưa có ở Node 24.
  - Chỉ các package có việc để build mới có script `build` (hiện chỉ `apps/web`); package dùng chung chạy thẳng từ `src` nên chỉ có `typecheck`. `apps/api` chạy production bằng `tsx` (không đóng gói); bước 15 quyết định lại nếu cần Dockerfile.
  - `pnpm test` gọi thẳng `vitest run` ở gốc (không qua Turbo) để `projects` gom kết quả một chỗ; `turbo.json` vẫn khai báo task `test` như yêu cầu.
  - `pnpm format` = `biome check --write .` (cả định dạng lẫn sửa lint an toàn). `biome.json` dùng `"preset": "recommended"` vì `recommended` đã bị đánh dấu deprecated ở Biome 2.6.
  - `pnpm-workspace.yaml` thêm `onlyBuiltDependencies: [esbuild]` (pnpm 10 chặn script cài đặt mặc định).
  - `.env.example`: chép nguyên docs/02 §3, chỉ sửa chú thích của `BETTER_AUTH_SECRET` (đưa lên dòng riêng vì chú thích cùng dòng với giá trị rỗng dễ bị parse thành giá trị; ghi đúng là bước 4 với lệnh `pnpm gen:secret`, docs/02 ghi "bước 3").
  - Chưa đọc `PORT` qua `env.ts`/Zod vì `env.ts` thuộc bước 4; tạm kiểm tra thủ công trong `apps/api/src/index.ts`.
- Tồn đọng: không.
- Commit: `step-01: khởi tạo monorepo` (xem `git log`)

---

<a id="buoc-2"></a>

## Bước 2 – Schema dùng chung + chương trình Toán 6–9, bộ kỹ năng, kho lỗi
**Model:** Opus · **Effort:** xhigh

```text
Bạn đang làm BƯỚC 2 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01-dac-ta-san-pham.md (toàn bộ), docs/02-kien-truc-ky-thuat.md (§4, §5, §7), docs/05-du-lieu-mau.md (§3), và trong docs/reference/lumath-ban-thu.html hãy đọc các hằng CURR (mục lục chủ đề theo lớp) và TOPICS (dạng bài + lỗi thường gặp có "cách nhắc").

Phần A – packages/shared (Zod 4):
Định nghĩa và export schema + type (kèm JSDoc tiếng Việt ngắn) cho:
- Level ('easy'|'medium'|'hard'), QuestionType ('mcq'|'essay'), Fit ('easy'|'ok'|'hard'), ResultStatus ('correct'|'wrong'|'skipped'), ExamKind ('diagnostic'|'practice'|'composed'), AiMode ('claude'|'gemini'|'mock'), SkillStatus ('untested'|'gap'|'filling'|'filled'|'solid').
- Mix (mcq/essay × easy/medium/hard, số nguyên ≥ 0), StudentNotes, Student, StudentInput.
- Question (đúng các trường ở docs/01 F03: id, position, type, level, skillId, target, text, choices?, answer, solution, distractors?, figureSvg?, verifyStatus, verifyAiAnswer?). Ràng buộc: mcq có đúng 4 choices và answer ∈ A–D; essay không có choices.
- Exam, Grading, QuestionResult, Analysis, Report, ReportSummary, CustomError.
- Đầu vào/đầu ra của AI: GenerateExamInput, GeneratedExam (title, rationale[≤3], questions[]), SolveInput/SolveOutput, AnalyzeInput/AnalysisOutput (overview, patterns[≤4], nextSuggestion, items: Record<questionId,string>), ReportInput/ParentMessageOutput, PhotoGradeInput/PhotoGradeOutput (theo câu: status, wrongStep?, reason?, confidence 0–1), FigureInput/FigureOutput.
- Hàm tiện ích toJsonSchema(schema) dùng z.toJSONSchema để provider AI dùng làm structured output.
- Các kiểu sự kiện SSE: progress, question, done, error.

Phần B – packages/curriculum:
- Kiểu Topic, Skill, CommonError như docs/02 §5. Mã ổn định kebab-case không dấu, dạng g6.luy-thua.nhan-cung-co-so; lỗi dạng g6.luy-thua.err.<slug>.
- Nội dung: TẤT CẢ chủ đề Toán lớp 6, 7, 8, 9 theo CURR (chương trình GDPT 2018, sách Kết nối tri thức). Mỗi chủ đề 4–8 kỹ năng cụ thể, kiểm tra được bằng một câu hỏi (ví dụ "Nhân hai lũy thừa cùng cơ số", không phải "Hiểu lũy thừa"), có description và examplePattern. Mỗi kỹ năng ≥ 2 lỗi thường gặp với label, wrongExample (có LaTeX) và tip (cách nhắc ngắn, giọng gia sư). Tận dụng TOPICS của bản thử cho các chủ đề đã có.
- Viết chính xác về chuyên môn Toán và đúng phạm vi từng lớp (không đưa kiến thức lớp trên xuống lớp dưới).
- Export: getCurriculum(), getTopic(id), getSkill(id), getSkillsByTopic(id), getErrorsBySkill(id), getErrorsByTopic(id), isValidSkillId(id), và danh sách phẳng.
- Test: mọi id duy nhất, mọi skill thuộc topic tồn tại, mọi error thuộc skill tồn tại, mỗi topic có 4–8 skill, mỗi skill ≥ 2 error, in ra thống kê (số chủ đề, kỹ năng, lỗi) trong test log.

Kiểm tra: pnpm typecheck, pnpm lint, pnpm test.
Khi xong: cập nhật docs/PROGRESS.md (trạng thái ✅, Nhật ký bước 2 theo MẪU NHẬT KÝ, ghi rõ số chủ đề/kỹ năng/lỗi), commit "step-02: schema dùng chung và chương trình Toán 6–9".
```

**Tiêu chí hoàn thành:** test của `curriculum` xanh; khoảng 150+ kỹ năng và 300+ lỗi.

**Nhật ký bước 2** – hoàn thành ngày 2026-12-21 · model: Claude Opus 5.5 · effort: xhigh (theo kế hoạch)
- Đã làm:
  - `packages/shared`: schema Zod 4 kèm type và JSDoc tiếng Việt cho:
    - enum (Level, QuestionType, Fit, ResultStatus, ExamKind, AiMode, SkillStatus);
    - Mix, Student/StudentInput/StudentNotes;
    - Question: mcq có đúng 4 lựa chọn và đáp án A–D, essay không có choices;
    - Exam, Grading, QuestionResult, Analysis, Report/ReportSummary, CustomError;
    - toàn bộ đầu vào/đầu ra của AI;
    - sự kiện SSE `progress | question | done | error`.
  - `toJsonSchema(schema)` dựa trên `z.toJSONSchema`: io `output`, `reused: 'inline'`, bỏ khóa `$schema`, có thể chọn `target`. Dùng làm structured output cho provider AI ở bước 5.
  - `constants.ts`: giới hạn (độ dài, số câu…), nhãn tiếng Việt cho enum, `AI_ERROR_MESSAGES`.
  - `packages/curriculum`: khai báo `TopicDef → SkillDef → ErrorDef` bằng slug. `buildCurriculum` tự sinh các trường sau và đóng băng (freeze) mọi đối tượng:
    - mã `g{lớp}.{chủ-đề}.{kỹ-năng}` và `g{lớp}.{chủ-đề}.err.{slug}`;
    - thứ tự `order`.
  - Nội dung đủ 4 lớp theo các chương của sách Kết nối tri thức. Tận dụng các lỗi kèm "cách nhắc" trong TOPICS của bản thử cho các chủ đề tương ứng (lũy thừa, hằng đẳng thức, phương trình bậc nhất, hệ phương trình, đường tròn…).
  - Export: `getCurriculum`, `getTopic`, `getSkill`, `getSkillsByTopic`, `getErrorsBySkill`, `getErrorsByTopic`, `isValidSkillId`, `getError`, `getTopicsByGrade`, cùng danh sách phẳng `TOPICS`, `SKILLS`, `COMMON_ERRORS`.
  - Test của curriculum gồm:
    - mã duy nhất, quan hệ cha–con hợp lệ, mỗi chủ đề 4–8 kỹ năng, mỗi kỹ năng ≥ 2 lỗi;
    - mọi dữ liệu qua được schema Zod;
    - kiểm tra vệ sinh nội dung: `wrongExample` có `$…$`, label không chứa LaTeX, đoạn toán chỉ dùng ASCII, lệnh LaTeX không mất dấu `\`, không có ký tự điều khiển;
    - in thống kê ra log.
- File/thư mục chính:
  - `packages/shared/src/{index,constants,json-schema}.ts`
  - `packages/shared/src/schemas/*.ts`
  - `packages/curriculum/src/{index,types,build}.ts`
  - `packages/curriculum/src/grades/grade{6..9}.ts`
  - `packages/curriculum/src/grades/g{6..9}/*.ts` (mỗi chủ đề một file)
  - `packages/curriculum/src/curriculum.test.ts`
- Phiên bản thư viện quan trọng: zod@4.6.7.
- Kiểm tra đã chạy:
  - `pnpm lint` → sạch (113 file);
  - `pnpm typecheck` → 7/7 task ✔;
  - `pnpm test` → 5 file, 63 test ✔ (curriculum 20, shared 42, api 1).
- Số liệu: **55 chủ đề · 322 kỹ năng · 677 lỗi thường gặp**.

  | Lớp | Chủ đề | Kỹ năng | Lỗi |
  |---|---|---|---|
  | 6 | 12 | 78 | 173 |
  | 7 | 15 | 84 | 178 |
  | 8 | 13 | 75 | 153 |
  | 9 | 15 | 85 | 173 |
- Khác với kế hoạch / quyết định quan trọng:
  - Một số mục lớn trong CURR được tách thành nhiều chủ đề để mỗi chủ đề vẫn có 4–8 kỹ năng kiểm tra được:
    - 7/Tam giác → `tam-giac-bang-nhau`, `tam-giac-can`, `quan-he-tam-giac`;
    - 8/Đa thức → `da-thuc`, `hang-dang-thuc`, `phan-tich-nhan-tu`;
    - 8/Tam giác đồng dạng → `tam-giac-dong-dang`, `pythagore`;
    - 9/Bất đẳng thức → `bat-dang-thuc`, `phuong-trinh-quy-ve-bac-nhat`;
    - 9/Đường tròn → `cung-va-day`, `duong-tron`.
  - Thêm `g6.hinh-hoc-co-ban` (điểm, đường thẳng, đoạn thẳng, tia, góc) theo sách Kết nối tri thức lớp 6.
  - Chỉnh phạm vi theo sách Kết nối tri thức (sách là căn cứ, CURR chỉ là mục lục tham khảo):
    - Hình chóp đều đặt ở lớp 8.
    - Định lí Pythagore ở lớp 8 (chương IX); chương tứ giác không dùng định lí này.
    - Phương trình tích và phương trình chứa ẩn ở mẫu chuyển sang lớp 9; lớp 8 chỉ có phương trình bậc nhất một ẩn.
    - Lớp 7 không dùng công thức "số kết quả thuận lợi / tổng số kết quả".
    - Xác suất lớp 9 dừng ở không gian mẫu và xác suất cổ điển, **không có xác suất có điều kiện** (CURR ghi có nhưng chương trình GDPT 2018 không có).
    - Hệ thức lượng lớp 9 chỉ gồm tỉ số lượng giác và hệ thức cạnh–góc.
    - Không có hình nón cụt, không tính số trung bình của mẫu ghép nhóm.
  - Lỗi thường gặp nằm cùng file với chủ đề (`grades/gN/<chủ-đề>.ts`), không tách sang thư mục `errors/` riêng, để kỹ năng và lỗi của nó luôn ở cạnh nhau.
  - Schema Zod của Topic/Skill/CommonError đặt ở `shared/src/schemas/curriculum.ts`; `curriculum` dùng lại và re-export type. Thêm hai hàm `getError`, `getTopicsByGrade`.
  - Bổ sung ngoài yêu cầu:
    - `CustomError` dùng trường `wrongExample`, cùng tên với lỗi trong chương trình;
    - `Exam.customTopic` cho đề có chủ đề tự nhập;
    - `GradingInputSchema`;
    - hằng số và `AI_ERROR_MESSAGES` trong `constants.ts`.
  - Test của curriculum thêm `/// <reference types="node" />` để in thống kê bằng `console.log`. Các file mã nguồn vẫn chỉ dùng lib ES2023.
- Tồn đọng: có 3 việc, chi tiết ở mục Vấn đề tồn đọng:
  - giới hạn structured output của AI (bước 5);
  - ánh xạ `null`/`undefined` và tên cột `example` ↔ `wrongExample` (bước 4);
  - cột cho `Exam.customTopic` (bước 4).
- Commit: `step-02: schema dùng chung và chương trình Toán 6–9` (xem `git log`)

---

<a id="buoc-3"></a>

## Bước 3 – Logic thuần (`packages/core`) + unit test
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 3 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01-dac-ta-san-pham.md (F03 bước 3, F04, F06, F09, F10, §5), docs/02 §8, và các hàm suggest, splitMix, historyDigest, normAns, stats trong docs/reference/lumath-ban-thu.html.

Viết trong packages/core các hàm thuần (không I/O), dùng type từ @dvs/shared, mỗi hàm có test Vitest đầy đủ nhánh:
1. suggestMix({ kind, gradedExams }) → { mix, shift, reasons[] } đúng quy tắc F04 (bảng shift −2..+2, mặc định đầu vào 3/4/3, tách mcq = round(n/2), hai đề liên tiếp cùng đánh giá → tăng một bậc, kẹp [−2,2], lý do tiếng Việt kèm ngày dd/MM, thêm "Phân tích gần nhất: …" nếu có patterns).
2. estimateMinutes(mix) (Dễ 2, TB 4, Khó 7 phút/câu).
3. examStats(exam, grading) → { total, correct, wrong, skipped, accuracy }.
4. normalizeAnswer(s) và answersMatch(a, b, isMcq) đúng F06.
5. examSignature(questions) (chuỗi băm ổn định từ text+choices+answer) để biết đề đã đổi chưa.
6. computeSkillMap(attempts[]) → Map<skillId, { status, history[] }> đúng 5 trạng thái F09 (attempt gồm examId, gradedAt, skillId, status). Thêm summarizeSkillMap → số lượng theo trạng thái.
7. historyDigest(exams) – tóm tắt 2 đề đã chấm gần nhất thành văn bản tiếng Việt (≤ 4500 ký tự) để đưa vào prompt AI.
8. buildReportSummary({ student, exams, gradings, skillMapBefore, skillMapAfter, period }) → ReportSummary (số đề, tỉ lệ đúng đầu kỳ/cuối kỳ, kỹ năng mới đã lấp/vững, kỹ năng còn hổng, kế hoạch từ nextSuggestion gần nhất). Đây là nguồn số liệu DUY NHẤT cho tin nhắn phụ huynh.
9. needsAttention(student, latestExam) theo F02.

Kiểm tra: pnpm test (độ phủ packages/core ≥ 90% dòng, thêm script coverage), pnpm typecheck, pnpm lint.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 3), commit "step-03: logic nghiệp vụ thuần và unit test".
```

**Nhật ký bước 3** – hoàn thành ngày 2026-12-21 · model: Claude Sonnet 5.5 · effort: high
- Đã làm: 9 nhóm hàm thuần trong `packages/core` (không I/O, không đổi dữ liệu đầu vào), mỗi nhóm có test Vitest đủ nhánh:
  - `suggestMix` + `splitMix` + `estimateMinutes`: đúng bảng shift −2..+2, đề đầu vào 3/4/3, `mcq = round(n/2)`, hai đề liên tiếp cùng đánh giá thì dịch thêm một bậc, kẹp [−2, 2], lý do tiếng Việt có ngày dd/MM, thêm "Phân tích gần nhất: …".
  - `examStats`, `normalizeAnswer`, `answersMatch` (F06), `examSignature` + `questionSignature`.
  - `computeSkillMap`, `summarizeSkillMap`, `attemptsFromGradedExams` (F09).
  - `historyDigest` (≤ 4500 ký tự, cắt theo dòng), `buildReportSummary` (F10), `needsAttention` (F02), `formatDayMonth`.
- File/thư mục chính: `packages/core/src/{difficulty,stats,answers,signature,skill-map,history-digest,report-summary,attention,format,graded,types,index}.ts`, test cạnh từng file (`*.test.ts`), tiện ích test `testing.ts`, cấu hình coverage trong `vitest.config.ts`.
- Phiên bản thư viện quan trọng: @vitest/coverage-v8@5.1.2 (devDependency ở gốc).
- Kiểm tra đã chạy:
  - `pnpm lint` ✔ · `pnpm typecheck` (7 package) ✔ · `pnpm test` → 14 file, 196 test ✔ (core: 9 file, 133 test).
  - `pnpm coverage` (script mới, chỉ đo `packages/core`, ngưỡng dòng/câu lệnh/hàm 90%, nhánh 85%) → dòng 100%, câu lệnh 99,6%, hàm 100%, nhánh 98,1%.
- Số liệu: 133 test cho core; 9 hàm nghiệp vụ chính + 6 hàm phụ trợ được export.
- Khác với kế hoạch / quyết định quan trọng (đặc tả chưa nói rõ, cần biết khi dùng ở bước 4, 5, 9):
  - **Kiểu đầu vào**: `GradedExam = { exam, grading, analysis? }` (kiểu `Pick` tối thiểu nên `Exam`/`Grading` đầy đủ truyền thẳng được). `fit` cho phép vắng mặt để còn nhánh "chưa đánh giá → dựa vào tỉ lệ đúng" của F04 dù schema chấm bài bắt buộc `fit`.
  - **"Đề gần nhất"** = theo `grading.gradedAt` (không phải `createdAt`); ngày dd/MM trong lý do và `historyDigest` cũng là ngày chấm, tính theo **giờ Việt Nam (UTC+7)** để kết quả không phụ thuộc múi giờ máy chủ.
  - **Bản đồ kỹ năng, đơn vị là đề**: nhiều câu cùng kỹ năng trong một đề gộp thành một kết quả (đúng khi mọi câu đúng). "Đã lấp" = đúng ở 2 đề gần nhất liên tiếp; "Vững" = đúng mọi đề và ≥ 2 đề. **F09 không nói rõ trường hợp kỹ năng mới đúng đúng 1 đề (chưa từng sai): tạm xếp "Đang lấp"** (chưa đủ bằng chứng để "Đã lấp"). Kỹ năng chưa có dữ liệu không có mặt trong Map (= chưa kiểm tra); `summarizeSkillMap(map, allSkillIds?)` đếm thêm "chưa kiểm tra" nếu truyền danh sách kỹ năng.
  - **`buildReportSummary`**: nhận thêm tham số tùy chọn `analyses` (để lấy `plan` từ `nextSuggestion` mới nhất; chữ ký trong prompt không có analyses). Tỉ lệ đúng đầu/cuối kỳ cần ≥ 2 đề trong kỳ, không đủ thì cả hai là `null`. `skillMapBefore` phải tính từ các lần chấm `gradedAt < period.start`, `skillMapAfter` từ `gradedAt ≤ period.end`. `skillCounts.untested` luôn 0. Chỉ đề của đúng học sinh mới được tính.
  - **`needsAttention`**: đề gần nhất "Quá khó" hoặc tỉ lệ đúng < 40%; học sinh đã lưu trữ hoặc chưa có đề thì không gắn cờ. Quy tắc "14 ngày chưa có đề mới" của F15 thuộc dashboard (bước 9), không nằm trong hàm này.
  - **`examSignature` không phụ thuộc thứ tự câu** (đổi chỗ câu không làm kết quả kiểm tra chéo sai đi) và chỉ phụ thuộc text + choices + answer; băm cyrb53 thuần JS (53 bit, không phải băm mật mã).
  - **`normalizeAnswer`** theo F06 nhưng `\left`/`\right` chỉ bị bỏ khi đứng riêng (không làm hỏng `\rightarrow`). `answersMatch` với trắc nghiệm lấy chữ cái A–D đứng riêng đầu tiên ("B.", "Đáp án: C"); đáp án rỗng không bao giờ khớp.
  - Cấu hình coverage: glob `include` của Vitest tính theo thư mục project (`packages/core`), không theo gốc repo; chạy bằng `pnpm coverage`.
- Tồn đọng: có 1 việc, ghi ở mục Vấn đề tồn đọng (tên gọi trong báo cáo, bước 4/13).
- Commit: `step-03: logic nghiệp vụ thuần và unit test` (xem `git log`)

---

<a id="buoc-4"></a>

## Bước 4 – Backend nền: env, CSDL, xác thực, học sinh
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 4 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F01, F02, F16, §5, §7), docs/02 (§1, §3, §4, §6, §9).

Yêu cầu trong apps/api:
1. src/env.ts: đọc .env ở gốc repo (dùng cơ chế có sẵn của Node như process.loadEnvFile hoặc dotenv), kiểm tra bằng Zod, export env đã chuẩn hóa và hàm resolveAiMode(env) đúng quy tắc docs/02 §3 (có test 5 trường hợp + AI_FORCE_MOCK). Log một dòng chế độ AI khi khởi động, không bao giờ in key. Nếu thiếu BETTER_AUTH_SECRET ở dev thì tự sinh tạm và cảnh báo; thêm script `pnpm gen:secret` in chuỗi ngẫu nhiên.
2. Drizzle ORM + libSQL (@libsql/client), file DB theo DATABASE_URL. Viết src/db/schema.ts cho tất cả bảng nghiệp vụ ở docs/02 §4 (JSON lưu dạng text với mode json, timestamp dạng integer ms), chỉ mục như mô tả. drizzle.config.ts, script db:generate, db:migrate (tạo thư mục data nếu chưa có).
3. Better Auth (bản mới nhất, adapter Drizzle, email + mật khẩu), mount ở /api/auth/*, cookie httpOnly, CORS chỉ cho WEB_ORIGIN với credentials. Middleware requireAuth đặt user vào context. Tạo các bảng của Better Auth bằng công cụ của nó (hoặc schema Drizzle tương ứng) và gộp vào migration.
4. Routes (Hono, @hono/zod-validator, schema từ @dvs/shared):
   - GET /api/health → { ok, ai: { mode, model, fastModel } } (đọc từ env, chưa cần gọi AI).
   - GET /api/curriculum (từ @dvs/curriculum, có Cache-Control).
   - CRUD /api/students và /api/students/:id đúng F02 (lọc theo tutorId; danh sách kèm examCount, lastAccuracy, needsAttention dùng @dvs/core – hiện chưa có đề thì trả giá trị rỗng hợp lý; xóa 2 bước làm ở UI, API chỉ cần DELETE; có PATCH archived).
   - POST /api/demo/login: đăng nhập tài khoản demo@lumath.vn (tạo nếu chưa có) và đặt cookie phiên.
5. Xử lý lỗi thống nhất: mọi lỗi trả { error: { code, message } } với message tiếng Việt; lỗi validation trả 400 kèm chi tiết trường.
6. Export type AppType từ src/app.ts để web dùng hc<AppType>.
7. Script db:seed tạm thời chỉ tạo tài khoản demo (bước 8 sẽ nạp dữ liệu đầy đủ).

Test (Vitest, DB SQLite trong bộ nhớ hoặc file tạm): resolveAiMode; đăng ký → đăng nhập → tạo học sinh → không đọc được học sinh của người khác (R5).
Kiểm tra: pnpm db:migrate, pnpm test, pnpm typecheck, pnpm lint; chạy pnpm dev và dùng curl thử đăng ký/đăng nhập/tạo học sinh với cookie.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 4), commit "step-04: backend nền, CSDL, xác thực, học sinh".
```

**Nhật ký bước 4** – hoàn thành ngày 2026-12-21 · model: Claude Sonnet 5.5 · effort: high
- Đã làm:
  - `env.ts`: đọc `.env` ở gốc repo bằng `process.loadEnvFile` (biến có sẵn trong môi trường được ưu tiên), kiểm tra bằng Zod (ô trống = chưa đặt), `resolveAiMode` đúng docs/02 §3, `describeAi`, `formatAiModeLog` (không bao giờ có key). Thiếu `BETTER_AUTH_SECRET` ở dev thì sinh khóa tạm và cảnh báo khi máy chủ khởi động; ở production thì dừng với thông báo. `pnpm gen:secret` in chuỗi ngẫu nhiên 43 ký tự.
  - Drizzle + libSQL: `src/db/schema.ts` có 4 bảng Better Auth và 10 bảng nghiệp vụ (JSON dạng text, timestamp integer ms, đủ chỉ mục), khóa ngoại xóa dây chuyền. Migration `drizzle/0000_*.sql` gộp cả bảng Better Auth. `db:generate`, `db:migrate` (tự tạo thư mục `data`), `db:seed` (chỉ tài khoản demo, chạy lại được).
  - Better Auth: email + mật khẩu (≥ 8 ký tự), adapter Drizzle, mount ở `/api/auth/*`, cookie httpOnly + SameSite=Lax, CORS chỉ cho `WEB_ORIGIN` kèm credentials, kiểm tra Origin/CSRF bật tường minh. Lỗi của Better Auth được Việt hóa. Middleware `requireAuth` đặt `user` vào context.
  - Routes: `GET /api/health`, `GET /api/curriculum` (Cache-Control + ETag), CRUD `/api/students` (lọc theo tutorId, có `PATCH` với `archived`, danh sách kèm `examCount`, `lastAccuracy`, `needsAttention` tính bằng `@dvs/core` qua 3 truy vấn), `POST /api/demo/login`.
  - Lỗi thống nhất `{ error: { code, message } }` tiếng Việt; lỗi kiểm tra dữ liệu trả 400 kèm `fields[{path,message}]` (Zod dùng locale `vi`). `AppType` export từ `src/app.ts`.
- File/thư mục chính: `apps/api/src/{env,app,auth,runtime,index,testing}.ts`, `apps/api/src/db/{schema,client,migrate,seed}.ts`, `apps/api/src/routes/{public,students}.ts`, `apps/api/src/services/{demo,studentStats}.ts`, `apps/api/src/lib/{errors,validate,authErrors}.ts`, `apps/api/src/middleware/auth.ts`, `apps/api/drizzle/`, `apps/api/drizzle.config.ts`, `apps/api/scripts/gen-secret.mjs`; thêm `StudentPatchSchema`, `StudentSummarySchema` vào `packages/shared`.
- Phiên bản thư viện quan trọng: better-auth@1.7.31 · drizzle-orm@0.45.4 · drizzle-kit@0.31.11 · @libsql/client@0.18.0 · @hono/zod-validator@0.9.2. (drizzle-orm bản `latest` vẫn là 0.45; v1 mới ở dạng beta nên không dùng.)
- Kiểm tra đã chạy: `pnpm db:migrate` ✔ · `pnpm db:seed` (2 lần, idempotent) ✔ · `pnpm lint` ✔ · `pnpm typecheck` (7 package) ✔ · `pnpm test` → 15 file, 231 test ✔ (api: 34). `pnpm dev` + curl qua proxy `:5173`: đăng ký → đăng nhập (cookie HttpOnly) → tạo học sinh → danh sách; gia sư khác nhận 404; dữ liệu sai nhận 400 tiếng Việt; chưa đăng nhập nhận 401; `/api/demo/login` đặt cookie và đọc được `/api/students`. Đã dừng server và xóa `.env` tạm.
- Số liệu: 34 test API (17 env, 17 luồng đăng ký/học sinh/R5/demo/lỗi/CORS/CSRF/kiểu `hc`), 14 bảng.
- Khác với kế hoạch / quyết định quan trọng:
  - `env.ts` không đọc `.env` lúc import mà qua `getEnv()` (chạy một lần) để test không đụng `.env` thật; `index.ts`, `db:migrate`, `db:seed` gọi hàm này. Cảnh báo khóa tạm chỉ in khi máy chủ khởi động.
  - `DATABASE_URL` dạng `file:./…` được tính **theo gốc repo** (không theo thư mục chạy), nên chạy từ `apps/api` hay gốc đều dùng cùng một file DB.
  - `createApp(runtime)` nhận env/DB/auth làm tham số (test dùng DB SQLite tạm, không có biến toàn cục); `AppType = ReturnType<typeof createApp>`. `src/testing.ts` là tiện ích test, bước sau dùng lại.
  - Tài khoản demo **không có mật khẩu công khai**: mật khẩu suy ra bằng HMAC từ `BETTER_AUTH_SECRET`; nếu khóa đổi (hoặc dùng khóa tạm của dev) thì `demo/login` tự đặt lại mật khẩu rồi đăng nhập. Lưu ý Better Auth với `asResponse` trả phản hồi 401 chứ không ném lỗi.
  - Better Auth tự tắt kiểm tra Origin khi `NODE_ENV=test`; đã đặt `disableOriginCheck/disableCSRFCheck: false` tường minh để test phản ánh đúng production. Better Auth chỉ kiểm tra Origin khi yêu cầu có cookie.
  - Lỗi của `/api/auth/*` giữ `{ code, message }` ở gốc (client Better Auth đọc ở đó) và thêm `error: { code, message }` để khớp định dạng chung.
  - Học sinh của người khác trả **404** (không phải 403) để không lộ sự tồn tại (R5).
  - Cột `custom_errors.wrong_example` (docs/02 §4 ghi `example`) và `exams.custom_topic` (mới) đã xử lý hai việc tồn đọng của bước 2. Thêm chỉ mục `exams(tutorId)`, `analyses(examId, createdAt)`, `verifications(examId)`, `reports(studentId)`, unique `question_results(gradingId, questionId)`.
  - `/api/health` ở chế độ mock trả `model: "mock"`, `fastModel: "mock"`.
  - Chưa làm (đúng phạm vi): ghi log yêu cầu HTTP, phục vụ `apps/web/dist` ở production (bước 15), `POST /api/demo/reset` (bước 8), trường "xưng hô mặc định" của gia sư (F16, bước 9/10).
- Tồn đọng: không có việc mới; cập nhật mục Vấn đề tồn đọng bên dưới.
- Commit: `step-04: backend nền, CSDL, xác thực, học sinh` (xem `git log`)

---

<a id="buoc-5"></a>

## Bước 5 – Lớp AI: Claude, Gemini, Mock + prompts
**Model:** Opus · **Effort:** xhigh

```text
Bạn đang làm BƯỚC 5 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F03, F06, F08, F10, F13, F14, §5 R7–R8, §6), docs/02 §3 và §7, docs/05 (toàn bộ), và các hàm buildPrompt, buildAnalysisPrompt, generate, verify, analyze, sampleErrorText trong docs/reference/lumath-ban-thu.html.

Mục tiêu: hoàn thiện packages/ai với interface AiProvider (docs/02 §7) và 3 provider. Dữ liệu mock thật sẽ được tạo ở bước 6–8; ở bước này tạo khung packages/mock-data và một file mẫu nhỏ để chạy test.

1. packages/ai/src/types.ts: interface AiProvider, AiEnv, lỗi chuẩn AiError có code: 'rate_limited' | 'auth' | 'invalid_output' | 'network' | 'attachment' | 'aborted' | 'unknown' (map sang thông báo tiếng Việt ở docs/01 §6).
2. prompts/ (tiếng Việt, mỗi tác vụ một file, hàm thuần trả { system, user }): generateExam, fillMissing (chỉ xin bổ sung câu thiếu, kèm danh sách câu đã có), solveIndependently, analyzeResults, writeParentMessage (chỉ dùng số liệu trong ReportSummary, cấm bịa số), gradeFromPhotos, drawFigure. Port ý tưởng từ bản thử nhưng bỏ định dạng @@ vì dùng structured output. Đưa vào prompt: ghi chú hồ sơ, lý do độ khó, historyDigest, danh sách kỹ năng hợp lệ của chủ đề (id + tên), lỗi thường gặp của chủ đề, các câu đã giao gần đây, yêu cầu viết LaTeX trong $...$ chỉ dùng lệnh KaTeX cơ bản, số thập phân dùng {,}, lời giải ≤ 4 dòng, phương án nhiễu là lỗi thường gặp và gắn errorId.
3. providers/claude.ts với @anthropic-ai/sdk (bản mới nhất): đọc kiểu trong node_modules để dùng đúng API structured output hiện hành của Messages API; nếu không có thì dùng tool use bắt buộc với input_schema = JSON Schema của output. Dùng streaming để phát onProgress (đếm số câu đã hoàn chỉnh). Model: CLAUDE_MODEL (deep/soạn đề), CLAUDE_MODEL_FAST (kiểm tra chéo, tin nhắn phụ huynh). Ảnh base64, PDF dạng document. Hỗ trợ AbortSignal. Map lỗi SDK → AiError.
4. providers/gemini.ts với @google/genai (KHÔNG dùng @google/generative-ai): đọc kiểu trong node_modules để dùng đúng trường cấu hình JSON output + schema của phiên bản đã cài; streaming với generateContentStream để phát onProgress. Model GEMINI_MODEL / GEMINI_MODEL_FAST. Ảnh/PDF qua inlineData. Map lỗi.
5. retry.ts: parse bằng Zod; sai → gọi lại 1 lần kèm lời nhắc lỗi định dạng; kiểm tra skillId hợp lệ (isValidSkillId), số câu đúng mix (cắt thừa; thiếu → fillMissing tối đa 2 lần); answer của mcq ∈ A–D.
6. providers/mock.ts: dùng packages/mock-data (loader + pick + render theo docs/05 §5, §9), giả lập độ trễ MOCK_LATENCY_MS chia đều cho từng câu và gọi onProgress, tôn trọng AbortSignal. Kiểm tra chéo: trả đúng đáp án, trừ câu mockVerifyMismatch → trả đáp án khác. Phân tích/báo cáo/chấm ảnh: chọn kịch bản khớp điều kiện và thay biến bằng dữ liệu thật.
7. index.ts: createAiProvider(env) theo resolveAiMode.
8. packages/mock-data: tạo khung loader.ts (đọc YAML bằng thư viện yaml, cache trong bộ nhớ), validate.ts (Zod + kiểm tra skillId tồn tại + kiểm tra độ phủ có thể bật/tắt), pick.ts, render.ts (thay biến {ten}…), script `pnpm mock:validate` ở gốc. Tạo tạm 1 file fixtures/exams/g6/luy-thua.yaml (khoảng 12 câu đúng định dạng docs/05 §3) và 1–2 kịch bản phân tích/báo cáo/chấm ảnh để test chạy được.
9. Ghi lại token sử dụng trả về từ SDK (inputTokens, outputTokens) trong kết quả trả về để API lưu ai_usage.

Test: prompts là hàm thuần (snapshot ngắn), retry (giả lập output sai rồi đúng), mock provider với 20 tổ hợp yêu cầu ngẫu nhiên (đúng cơ cấu, đúng skill, không trùng câu), createAiProvider chọn đúng provider. Viết thêm script `pnpm ai:smoke` (apps/api/scripts) gọi thử generateExam với 3 câu bằng provider hiện hành và in kết quả – nếu chưa có key thì chạy mock.
Kiểm tra: pnpm test, pnpm typecheck, pnpm lint, pnpm mock:validate, pnpm ai:smoke.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 5, ghi rõ cách SDK Claude/Gemini làm structured output ở phiên bản đã cài), commit "step-05: lớp AI Claude/Gemini/Mock".
```

**Nhật ký bước 5** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.5 · effort: xhigh
- Đã làm:
  - `types.ts`: `AiProvider` (generateExam, solveIndependently, analyzeResults, writeParentMessage, gradeFromPhotos, drawFigure), `AiEnv`, `AiResult<T> = { output, usage }` với `usage = { provider, model, inputTokens, outputTokens, calls }` cho bảng `ai_usage`, `AiError(code)` với 7 mã và thông báo tiếng Việt của docs/01 §6; lỗi cũng mang `usage` (token đã tiêu trước khi lỗi).
  - `prompts/` (hàm thuần trả `{ system, user }`): soạn đề, xin bổ sung câu thiếu, giải độc lập, phân tích lỗi, tin nhắn phụ huynh, chấm ảnh, vẽ hình, lời nhắc khi gọi lại. Port ý của `buildPrompt`/`buildAnalysisPrompt` trong bản thử, bỏ định dạng `@@`. Câu lệnh soạn đề có ghi chú hồ sơ, lý do độ khó (F04), historyDigest, kỹ năng đang hổng, kỹ năng hợp lệ (id + tên), lỗi thường gặp (errorId), lỗi riêng của gia sư, câu đã giao gần đây, văn bản trích từ Word, và quy tắc LaTeX `$...$` / KaTeX cơ bản / `2{,}5` / lời giải ≤ 4 dòng. Soạn đề không gửi tên học sinh. Phân tích và tin nhắn chỉ gửi tên gọi.
  - Nhà cung cấp thật dùng chung `providers/remote.ts` trên một `LlmClient` tối thiểu (`complete(request)` → văn bản JSON + token): `claude.ts`, `gemini.ts` chỉ dựng request, stream và đổi lỗi.
  - **Claude (@anthropic-ai/sdk 1.24.0):** structured output đã GA trong Messages API qua `output_config: { format: { type: 'json_schema', schema } }`, không cần header beta hay tool use bắt buộc. Schema đi qua `transformJSONSchema` (`@anthropic-ai/sdk/lib/transform-json-schema`). Hàm này ép `additionalProperties: false`, đổi `oneOf` thành `anyOf`, và chuyển ràng buộc không hỗ trợ (maxLength, pattern, maxItems, minItems > 1…) vào `description`. Stream bằng `client.messages.stream(params, { signal })`, nghe `.on('text')` và lấy kết quả ở `.finalMessage()`. Soạn kỹ dùng `thinking: { type: 'adaptive' }`. `stop_reason` là `refusal`, `max_tokens` hoặc `schema_enforcement_failed` thì trả `invalid_output`. Token = `input_tokens` + cache creation/read, cộng `output_tokens`. Ảnh gửi dạng `image/base64`, PDF dạng `document/base64`. Lỗi: 401/403 → auth, 402/429 → rate_limited, 413 hoặc `error_code` `image_*`/`media_*`/`document_*` → attachment, ≥ 500 hoặc mất kết nối → network, `APIUserAbortError` → aborted.
  - **Gemini (@google/genai 3.12.0):** `ai.models.generateContentStream({ model, contents, config })` với `config.responseMimeType: 'application/json'` + `config.responseJsonSchema` (JSON Schema thường; trường `responseSchema` kiểu OpenAPI cũ không dùng), `systemInstruction`, `maxOutputTokens`, `abortSignal`. Soạn kỹ dùng `thinkingConfig.thinkingLevel: HIGH`. `responseJsonSchema` chỉ nhận một tập con từ khóa ($id, $defs, $ref, type, format, title, description, enum, items, prefixItems, min/maxItems, minimum/maximum, anyOf, oneOf, properties, additionalProperties, required), nên `sanitizeGeminiSchema` lọc theo danh sách này, đổi `const` → `enum` và thêm `propertyOrdering`. Văn bản lấy từ các part không phải `thought`. Token lấy từ `usageMetadata` (prompt; candidates + thoughts). `finishReason` khác STOP hoặc có `promptFeedback.blockReason` thì trả `invalid_output`. Ảnh/PDF đi qua `inlineData`. `ApiError.status`: 400 có chữ "API key" → auth, 429 → rate_limited, 413 hoặc 400 liên quan file → attachment.
  - `wire.ts` giải quyết việc tồn đọng của bước 2: schema "dây" cho AI lấy từ schema chuẩn, có `skillId`/`type`/`questionId` dạng `enum`, bỏ `sourceId`, và `items` của phân tích là mảng `{questionId, note}` (vì structured output ép `additionalProperties: false` nên Record sẽ bị thành `{}`). Kết quả luôn được `parse` lại bằng schema của `packages/shared` (R8).
  - `retry.ts`: `callStructured` gồm JSON.parse (chịu được khối ```json), kiểm tra Zod, rồi gọi lại 1 lần kèm `formatReminder` liệt kê lỗi; vẫn sai thì trả `invalid_output` kèm token. `exam-check.ts` chuẩn hóa lỗi vặt (chữ cái đáp án, "A." ở đầu phương án, nhiễu gắn vào đáp án đúng, errorId không tồn tại → null), loại câu sai schema, sai `skillId` (isValidSkillId + thuộc danh sách hợp lệ), sai loại hoặc trùng. `exam-pipeline.ts` khớp cơ cấu (`mix-fit.ts`): cắt câu thừa (`trimmed`), xin bổ sung câu thiếu tối đa 2 lần (`missing`), xếp trắc nghiệm trước, dễ → khó. Tiến độ "Đã xong n/N câu" đếm phần tử đã đóng ngoặc trong mảng `questions` của JSON đang stream (`progress.ts`). Tin nhắn phụ huynh có con số ngoài `ReportSummary` (`facts.ts`) hoặc quá độ dài thì bị gọi lại.
  - Mock (`providers/mock.ts` + `mock/*`): soạn đề bằng `pickQuestions`, hạt giống `hash(studentId + ngày giờ VN)`, độ trễ `MOCK_LATENCY_MS` chia đều cho từng câu kèm `onProgress`, tôn trọng AbortSignal; tiêu đề và lý do lấy từ `generation/rationales.yaml`. Giải độc lập trả đáp án đúng, trừ câu `mockVerifyMismatch`. Phân tích, tin nhắn và chấm ảnh chọn kịch bản khớp nhất rồi thay biến bằng số liệu thật; mẫu cần biến không có dữ liệu thì bị bỏ qua.
  - `createAiProvider(env, deps?)` chọn theo `resolveAiMode`. `resolveAiMode` chuyển sang `@dvs/ai/mode` (subpath không nạp SDK) và `apps/api/src/env.ts` re-export lại.
  - `packages/mock-data`: `loader.ts` (YAML, cache theo thư mục, gom lỗi kèm đường dẫn file), `schemas.ts`, `validate.ts` (Zod + kỹ năng thuộc chủ đề + nhiễu cho mọi phương án sai + biến hợp lệ trong mẫu + mẫu tin nhắn không có chữ số + kịch bản mặc định; độ phủ docs/05 §4 bật bằng `--coverage`), `pick.ts` (docs/05 §9), `render.ts` (không đụng ngoặc LaTeX), `random.ts`, `cli.ts`. Fixture tạm: `exams/g6/luy-thua.yaml` (12 câu, 2 câu mỗi loại × mức, 2 câu mismatch), 3 kịch bản phân tích, 4 mẫu tin nhắn, 3 kịch bản chấm ảnh, 3 tiêu đề + 6 lý do soạn đề.
  - `pnpm ai:smoke` (`apps/api/scripts/ai-smoke.ts`): soạn đề 3 câu Lũy thừa bằng provider hiện hành, in tiến độ, đề, token; không in key.
- File/thư mục chính: `packages/ai/src/{types,mode,input,retry,exam-check,exam-pipeline,mix-fit,progress,facts,wire,sleep,index,testing}.ts`, `packages/ai/src/prompts/`, `packages/ai/src/providers/{llm,remote,claude,gemini,mock}.ts`, `packages/ai/src/mock/`, `packages/mock-data/src/`, `packages/mock-data/fixtures/`, `apps/api/scripts/ai-smoke.ts`.
- Phiên bản thư viện quan trọng: @anthropic-ai/sdk@1.24.0 · @google/genai@3.12.0 · yaml@2.9.1 · tsx@4.23.16 (mock-data, dev). pnpm báo bỏ qua build script của `protobufjs@7.6.6` (phụ thuộc của @google/genai); không cần cho việc gọi API.
- Kiểm tra đã chạy: `pnpm lint` ✔ · `pnpm typecheck` (7 package) ✔ · `pnpm test` → 31 file, 371 test ✔ · `pnpm mock:validate` ✔ (`--coverage=6` báo thiếu chủ đề, đúng như mong đợi khi chưa có dữ liệu bước 6) · `pnpm ai:smoke` ✔ (chế độ mock vì chưa có key: 3 câu, tiến độ 0→3/3, 1,2 giây).
- Số liệu: 140 test mới (ai 122: retry/pipeline 16, mock 35 gồm 20 tổ hợp ngẫu nhiên, Claude 19, Gemini 13, remote 7, prompts 11, createAiProvider 7, các hàm nhỏ 14; mock-data 18). 12 câu mẫu, 2 snapshot câu lệnh.
- Khác với kế hoạch / quyết định quan trọng:
  - Đổi mã lỗi trong `packages/shared` từ `bad_format`/`internal` sang `invalid_output`/`unknown` theo đề bài bước 5.
  - Thêm vào `packages/shared`: `GeneratedQuestion.sourceId?` (mã câu mẫu hoặc ngân hàng, API lưu vào `questions.sourceQuestionId`, AI không được điền), `SolveQuestion.sourceId?` (để mock trả đúng đáp án mà không gửi đáp án; không đưa vào câu lệnh), `PhotoGradeQuestion.level/skillId`, `GenerateExamInput.suggestionShift/suggestionReasons/customErrors`.
  - Kết quả soạn đề có thêm `trimmed`, `missing` để UI báo "đã bỏ X câu thừa / còn thiếu Y câu" (F03). Mock không đủ câu thì báo `missing`, không nhân bản câu; không có câu nào phù hợp thì trả `AiError('unknown')` với lời nhắn tiếng Việt.
  - Model chính cho soạn đề, phân tích, chấm ảnh, vẽ hình; model nhanh cho giải độc lập và tin nhắn phụ huynh. "Soạn kỹ" không đổi model mà bật suy nghĩ sâu (Claude adaptive thinking, Gemini thinkingLevel HIGH) và tăng `max_tokens`.
  - Lần xin bổ sung câu không có lượt gọi lại riêng, mỗi lần tính là một lượt. Lỗi khi bổ sung (trừ khi bị hủy) chỉ dừng việc bổ sung và trả đề đang có.
  - Chấm ảnh: câu AI bỏ sót được điền `skipped`, độ tin cậy 0 để gia sư chú ý. Câu trả lời có mã câu lạ bị bỏ.
  - Test không gọi API thật: client SDK được thay bằng bản giả cùng giao diện (`ClaudeStreamApi`, `GeminiStreamApi`).
- Tồn đọng: xem mục Vấn đề tồn đọng (chạy thử với key thật; việc cho bước 7, 8, 9).
- Commit: `step-05: lớp AI Claude/Gemini/Mock` (xem `git log`)

---

<a id="buoc-6"></a>

## Bước 6 – Dữ liệu mẫu (1): câu hỏi lớp 6 và lớp 7
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 6 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/05-du-lieu-mau.md (toàn bộ, đặc biệt §3, §4), packages/curriculum (chủ đề và kỹ năng lớp 6, 7) và file mẫu packages/mock-data/fixtures/exams/g6/luy-thua.yaml.

Nhiệm vụ: viết bộ câu hỏi YAML cho MỌI chủ đề lớp 6 và lớp 7 trong packages/curriculum, mỗi chủ đề một file trong fixtures/exams/g6/ và g7/ (hoàn thiện lại cả luy-thua.yaml).
Yêu cầu bắt buộc:
- Mỗi chủ đề ≥ 12 câu, có ≥ 2 câu cho mỗi tổ hợp {easy, medium, hard} × {mcq, essay}; chủ đề trọng tâm (lũy thừa, phân số, số nguyên, tính chia hết, tam giác bằng nhau, biểu thức đại số/đa thức một biến, số hữu tỉ) ≥ 20 câu.
- Mọi kỹ năng của chủ đề có ≥ 2 câu. skillId và errorId phải tồn tại trong packages/curriculum.
- Đa dạng dạng bài: tính toán, điền khuyết, so sánh, tìm x, chứng minh ngắn, câu nhiều ý a/b/c, toán thực tế gần gũi với học sinh Việt Nam (tiền điện, mua sắm giảm giá, chia kẹo, diện tích vườn, nhiệt độ âm, độ cao so với mực nước biển, quãng đường…). Không lặp khuôn câu.
- ≥ 30% số câu có target; trắc nghiệm có distractors gắn errorId cho từng phương án sai (nếu không có lỗi phù hợp thì null).
- Văn phong đề chuẩn sách giáo khoa Việt Nam, đúng phạm vi kiến thức từng lớp. LaTeX trong $...$, chỉ lệnh KaTeX cơ bản, số thập phân viết 2{,}5. Lời giải ≤ 4 dòng.
- Đánh dấu mockVerifyMismatch: true cho đúng 2 câu ở lớp 6 và 2 câu ở lớp 7 (ghi chú # lý do).
- TỰ KIỂM TRA: sau khi viết mỗi file, tự giải lại từng câu một cách độc lập và so với answer; sửa mọi sai sót. Ghi số câu đã sửa vào nhật ký.

Kiểm tra: pnpm mock:validate (bật kiểm tra độ phủ cho lớp 6, 7), pnpm test.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 6 với bảng số câu theo chủ đề), commit "step-06: dữ liệu mẫu lớp 6–7".
```

**Nhật ký bước 6** – hoàn thành ngày 2026-12-22 · model: Claude Sonnet 5.6 · effort: high
- Đã làm:
  - Viết câu hỏi YAML cho đủ 27 chủ đề lớp 6 và 7 (12 + 15 file trong `fixtures/exams/g6/`, `g7/`); hoàn thiện `luy-thua.yaml` từ 12 lên 20 câu.
  - Cân lại chữ cái đáp án trắc nghiệm (ban đầu dồn vào A, B) bằng cách đổi chỗ phương án cùng `distractors`: lớp 6 A22 B23 C22 D23, lớp 7 A27 B26 C26 D26. Đã đối chiếu: nội dung đáp án đúng và cặp (phương án sai → errorId) không đổi.
  - `pnpm mock:validate` bật `--coverage=6,7`.
  - Sửa test cũ vốn giả định kho chỉ có 12 câu: `pick.test.ts` và `providers/mock.test.ts` dùng một kho nhỏ cố định; `validate.test.ts` kiểm lớp 6–7 đạt độ phủ, lớp 8 còn thiếu. Không nới lỏng điều kiện kiểm tra nào.
- Tự kiểm tra: giải lại từng câu khi đã ẩn đáp án rồi đối chiếu (trắc nghiệm đối chiếu bằng script, tự luận so bằng mắt) → không câu nào sai đáp án; sửa 14 chỗ: 13 câu (ra ngoài phạm vi lớp, lời giải, diễn đạt, đơn vị, phương án nhiễu, `target` lệch nội dung, chữ tiếng Việt trong công thức làm KaTeX báo lỗi) và 1 chú thích ghi sai số. Người giải lại cũng là model đã viết câu hỏi, chưa có người hoặc model khác kiểm độc lập.
- Số câu theo chủ đề:

| Lớp | Chủ đề | Tổng | Trắc nghiệm | Tự luận | Có `target` |
|---|---|---|---|---|---|
| 6 | Tập hợp | 12 | 6 | 6 | 8 |
| 6 | Số tự nhiên và các phép tính | 14 | 6 | 8 | 13 |
| 6 | Lũy thừa với số mũ tự nhiên | 20 | 10 | 10 | 15 |
| 6 | Tính chia hết trong tập hợp số tự nhiên | 23 | 11 | 12 | 21 |
| 6 | Số nguyên | 22 | 10 | 12 | 20 |
| 6 | Hình phẳng trong thực tiễn | 14 | 6 | 8 | 12 |
| 6 | Tính đối xứng của hình phẳng | 12 | 6 | 6 | 12 |
| 6 | Phân số | 22 | 10 | 12 | 21 |
| 6 | Số thập phân, tỉ số và tỉ số phần trăm | 17 | 7 | 10 | 17 |
| 6 | Điểm, đường thẳng, tia, đoạn thẳng và góc | 14 | 6 | 8 | 13 |
| 6 | Thu thập, tổ chức và biểu diễn dữ liệu | 12 | 6 | 6 | 12 |
| 6 | Kết quả có thể, sự kiện và xác suất thực nghiệm | 12 | 6 | 6 | 11 |
| 7 | Số hữu tỉ | 21 | 10 | 11 | 20 |
| 7 | Số thực | 14 | 7 | 7 | 13 |
| 7 | Góc ở vị trí đặc biệt và tia phân giác | 12 | 6 | 6 | 11 |
| 7 | Hai đường thẳng song song, tiên đề Euclid và định lí | 12 | 6 | 6 | 12 |
| 7 | Tổng ba góc của tam giác và hai tam giác bằng nhau | 20 | 9 | 11 | 20 |
| 7 | Tam giác cân, tam giác đều, đường trung trực | 12 | 6 | 6 | 11 |
| 7 | Biểu đồ hình quạt tròn | 12 | 6 | 6 | 12 |
| 7 | Biểu đồ đoạn thẳng | 12 | 6 | 6 | 12 |
| 7 | Tỉ lệ thức và dãy tỉ số bằng nhau | 12 | 6 | 6 | 12 |
| 7 | Đại lượng tỉ lệ thuận, tỉ lệ nghịch | 13 | 6 | 7 | 12 |
| 7 | Biểu thức đại số | 20 | 10 | 10 | 18 |
| 7 | Đa thức một biến | 20 | 9 | 11 | 20 |
| 7 | Biến cố và xác suất | 12 | 6 | 6 | 11 |
| 7 | Quan hệ trong tam giác, đường đồng quy | 14 | 6 | 8 | 14 |
| 7 | Hình khối (hộp chữ nhật, lập phương, lăng trụ đứng) | 14 | 6 | 8 | 14 |

- File/thư mục chính: `packages/mock-data/fixtures/exams/g6/`, `packages/mock-data/fixtures/exams/g7/`.
- Kiểm tra đã chạy: `pnpm mock:validate` (độ phủ lớp 6, 7) ✔ không cảnh báo · `pnpm test` → 31 file, 372 test ✔ · `pnpm lint` ✔ · `pnpm typecheck` ✔ · `pnpm build` ✔ · kiểm 3211 công thức bằng KaTeX ở chế độ strict (script tạm, không đưa vào repo) → không lỗi.
- Số liệu: 414 câu (lớp 6: 194, lớp 7: 220) · 387 câu có `target` · 4 câu `mockVerifyMismatch` (`g6-lt-006`, `g6-lt-012`, `g7-sht-011`, `g7-tgbn-003`) · 0 hình.
- Khác với kế hoạch / quyết định quan trọng:
  - Câu hình học của lớp 6, 7 mô tả bằng lời, chưa có hình SVG.
  - Kho lớn hơn nên khi một chủ đề thiếu câu mới, mock mượn câu của chủ đề khác cùng lớp (đúng thứ tự ưu tiên của `pick.ts`, docs/05 §9).
- Tồn đọng: xem mục Vấn đề tồn đọng (giới hạn `recentQuestions` ở bước 9; kiểm toán độc lập).
- Commit: `step-06: dữ liệu mẫu lớp 6–7` (xem `git log`)

---

<a id="buoc-7"></a>

## Bước 7 – Dữ liệu mẫu (2): câu hỏi lớp 8 và lớp 9 + hình SVG
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 7 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/05-du-lieu-mau.md, packages/curriculum (lớp 8, 9) và các file đã làm ở fixtures/exams/g6, g7 để giữ thống nhất phong cách.

Nhiệm vụ: làm giống hệt bước 6 cho MỌI chủ đề lớp 8 và lớp 9 (fixtures/exams/g8/, g9/). Chủ đề trọng tâm ≥ 20 câu: hằng đẳng thức, phân thức, phương trình bậc nhất một ẩn, tam giác đồng dạng, căn thức, hệ hai phương trình bậc nhất hai ẩn, phương trình bậc hai và hệ thức Vi-ét, đường tròn và góc với đường tròn. Lớp 9 thêm các bài toán thực tế kiểu đề thi vào lớp 10 (lập phương trình/hệ phương trình, hình học thực tế).
Thêm hình minh họa:
- fixtures/figures/*.yaml: ≥ 10 hình SVG cho các câu hình học (lớp 7–9), mỗi hình có id, questionId, svg. SVG tối giản: viewBox, line/circle/path/polygon/text, stroke màu tối, không script, không href ngoài, có aria-label tiếng Việt. Câu tương ứng thêm trường figureId.
- Đánh dấu mockVerifyMismatch: true cho 2 câu lớp 8 và 2 câu lớp 9.
- TỰ KIỂM TRA toán học như bước 6.

Kiểm tra: pnpm mock:validate (bật kiểm tra độ phủ cho cả 4 lớp, tổng ≥ 400 câu), pnpm test.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 7, bảng số câu theo chủ đề và tổng), commit "step-07: dữ liệu mẫu lớp 8–9 và hình minh họa".
```

**Nhật ký bước 7** – hoàn thành ngày 2026-12-22 · model: Claude Sonnet 5.6 · effort: high

- Đã làm:
  - Viết câu hỏi YAML cho đủ 13 chủ đề lớp 8 và 15 chủ đề lớp 9 (`fixtures/exams/g8/`, `g9/`), 9 chủ đề trọng tâm đều ≥ 20 câu; lớp 9 có các bài thực tế kiểu thi vào lớp 10 (lập phương trình/hệ phương trình, hình học thực tế).
  - 15 hình SVG trong `fixtures/figures/` (lớp 7: 3, lớp 8: 5, lớp 9: 7); câu tương ứng có `figureId`, gồm 3 câu cũ `g7-tgbn-007`, `009`, `013`.
  - `mock:validate` bật độ phủ cả 4 lớp và kiểm SVG: chỉ cho thẻ `svg/line/circle/path/polygon/text`, cấm sự kiện `on*`, `href`, `style`, `url()`, bắt buộc `viewBox` và `aria-label`.
  - Sửa phần của bước 6: đổi đề trùng nhau "Khẳng định nào sau đây đúng?" ở `g6-hh-001`, `g7-goc-002`, `g7-sht-001` (chống trùng và `drawFigure` dò theo nội dung đề).
  - Sửa test cũ: `providers/mock.test.ts` dùng kho nhỏ cố định cho ca "chủ đề không có trong kho mẫu"; `validate.test.ts` kiểm đạt độ phủ cả 4 lớp và thêm test SVG không an toàn.
- Tự kiểm tra: giải lại 212 câu trắc nghiệm mới khi đã ẩn đáp án → không lệch; đọc lại đề và đáp án các câu tự luận (không ẩn đáp án); 97 phép tính đối chiếu độc lập bằng script; xem hình đã dựng so với dữ kiện. Đã sửa khoảng 14 chỗ (đề toán sai hoặc vô lí, phương án và lời giải lỗi, `target` lệch, diễn đạt, điều kiện ẩn) và bổ sung 10 câu cho đủ tổ hợp độ khó × dạng. Người giải lại cũng là model đã viết câu hỏi, chưa có người hoặc model khác kiểm độc lập.
- Số câu theo chủ đề:

| Lớp | Chủ đề | Tổng | Trắc nghiệm | Tự luận | Có `target` |
|---|---|---|---|---|---|
| 8 | Đơn thức và đa thức nhiều biến | 16 | 8 | 8 | 16 |
| 8 | Hằng đẳng thức đáng nhớ | 20 | 10 | 10 | 20 |
| 8 | Phân tích đa thức thành nhân tử | 13 | 6 | 7 | 13 |
| 8 | Tứ giác và các tứ giác đặc biệt | 14 | 7 | 7 | 14 |
| 8 | Định lí Thales, đường trung bình, đường phân giác | 13 | 6 | 7 | 13 |
| 8 | Thu thập, biểu diễn và phân tích dữ liệu | 14 | 7 | 7 | 14 |
| 8 | Phân thức đại số | 20 | 10 | 10 | 20 |
| 8 | Phương trình bậc nhất một ẩn | 20 | 10 | 10 | 20 |
| 8 | Hàm số và đồ thị, hàm số bậc nhất | 14 | 6 | 8 | 14 |
| 8 | Mở đầu về tính xác suất của biến cố | 13 | 6 | 7 | 13 |
| 8 | Tam giác đồng dạng | 20 | 10 | 10 | 20 |
| 8 | Định lí Pythagore và ứng dụng | 13 | 6 | 7 | 13 |
| 8 | Hình chóp tam giác đều, tứ giác đều | 13 | 6 | 7 | 13 |
| 9 | Phương trình và hệ hai phương trình bậc nhất hai ẩn | 22 | 10 | 12 | 22 |
| 9 | Phương trình quy về phương trình bậc nhất một ẩn | 13 | 6 | 7 | 13 |
| 9 | Bất đẳng thức và bất phương trình bậc nhất một ẩn | 13 | 6 | 7 | 13 |
| 9 | Căn bậc hai và căn bậc ba | 21 | 11 | 10 | 21 |
| 9 | Hệ thức lượng trong tam giác vuông | 15 | 7 | 8 | 15 |
| 9 | Đường tròn, cung và dây, độ dài cung, hình quạt | 12 | 6 | 6 | 12 |
| 9 | Đường thẳng và đường tròn, tiếp tuyến, hai đường tròn | 20 | 10 | 10 | 20 |
| 9 | Hàm số y = ax² và đồ thị | 12 | 6 | 6 | 12 |
| 9 | Phương trình bậc hai một ẩn và định lí Viète | 22 | 11 | 11 | 22 |
| 9 | Tần số, tần số tương đối và dữ liệu ghép nhóm | 12 | 6 | 6 | 12 |
| 9 | Phép thử ngẫu nhiên và xác suất | 12 | 6 | 6 | 12 |
| 9 | Góc nội tiếp, tứ giác nội tiếp, đa giác đều | 20 | 11 | 9 | 20 |
| 9 | Hình trụ | 12 | 6 | 6 | 12 |
| 9 | Hình nón | 12 | 6 | 6 | 12 |
| 9 | Hình cầu | 12 | 6 | 6 | 12 |

| Lớp | Số chủ đề | Tổng câu | Trắc nghiệm | Tự luận | Có `target` |
|---|---|---|---|---|---|
| 8 (bước 7) | 13 | 203 | 98 | 105 | 203 |
| 9 (bước 7) | 15 | 230 | 114 | 116 | 230 |
| 6–7 (bước 6) | 27 | 414 | – | – | 387 |
| **Cả kho** | **55** | **847** | – | – | **820** |

- File/thư mục chính: `packages/mock-data/fixtures/exams/g8/`, `g9/`, `fixtures/figures/`, `packages/mock-data/src/validate.ts`.
- Kiểm tra đã chạy: `pnpm mock:validate` (độ phủ lớp 6–9) ✔ · `pnpm test` → 31 file, 379 test ✔ · `pnpm lint` ✔ · `pnpm typecheck` ✔ · `pnpm build` ✔ · kiểm 6446 công thức bằng KaTeX ở chế độ strict (script tạm, không đưa vào repo) → không lỗi.
- Số liệu: 8 câu `mockVerifyMismatch` (mới: `g8-hdt-007`, `g8-ptbn-003`, `g9-ct-003`, `g9-pt2-016`) · 15 hình.
- Khác với kế hoạch / quyết định quan trọng:
  - Chỉ một phần câu hình học có hình; các câu còn lại vẫn mô tả bằng lời.
  - `FigureFixture` có thêm trường `alt` (theo schema có từ bước 5) ngoài `aria-label` trong SVG.
- Tồn đọng: xem mục Vấn đề tồn đọng (API cần tra hình cho câu có `figureId`; kiểm toán độc lập).
- Commit: `step-07: dữ liệu mẫu lớp 8–9 và hình minh họa` (xem `git log`)

---

<a id="buoc-8"></a>

## Bước 8 – Dữ liệu mẫu (3): phân tích, báo cáo, chấm ảnh, seed demo, kiểm tra toán
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 8 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/04-san-pham-hoan-thien.md §3–§4, docs/05-du-lieu-mau.md §5–§9, packages/ai/src/providers/mock.ts và packages/core.

Phần A – Kịch bản AI giả lập:
1. fixtures/analyses/scenarios.yaml: ≥ 24 kịch bản theo docs/05 §5, điều kiện `when` rõ ràng, có kịch bản mặc định. Văn phong như một giáo viên Toán giàu kinh nghiệm, cụ thể, không chung chung.
2. fixtures/reports/templates.yaml: ≥ 12 mẫu theo docs/05 §6 (tình huống × xưng hô × độ dài), mỗi tin ≤ 900 ký tự khi đã thay biến, lịch sự, phù hợp gửi qua Zalo. Không có số liệu nằm ngoài biến.
3. fixtures/photo-grading/scenarios.yaml: ≥ 6 kịch bản theo docs/05 §7.
4. fixtures/generation/rationales.yaml: ≥ 15 câu giải thích "AI hiểu ghi chú thế nào/đã điều chỉnh ra sao" theo loại đề và hướng điều chỉnh độ khó.

Phần B – Seed demo (seed/demo-students.yaml + apps/api/src/db/seed.ts):
- 3 học sinh Minh An (lớp 6), Gia Hân (lớp 7), Quốc Bảo (lớp 9) đúng tình huống ở docs/04 §3, ghi chú hồ sơ tự nhiên. Các đề tham chiếu id câu có thật trong fixtures, kết quả chấm có ghi chú tự nhiên ("Em cộng cả cơ số", "làm 6 phút"…), độ vừa sức, phân tích (lấy từ kịch bản phù hợp), Gia Hân có 1 báo cáo đã chia sẻ (token cố định "demo-gia-han"). Ngày tương đối (daysAgo).
- `pnpm db:seed` xóa và tạo lại dữ liệu của tài khoản demo (idempotent), không đụng tài khoản khác. Thêm POST /api/demo/reset (chỉ tài khoản demo) dùng chung logic.
- Sau khi seed, kiểm tra bằng code: bản đồ lỗ hổng của Minh An có ≥ 1 kỹ năng gap và ≥ 1 filling; Gia Hân có ≥ 1 filled; Quốc Bảo có 1 đề chưa chấm và 1 câu mismatch.

Phần C – Rà soát toán học toàn bộ:
- Viết script packages/mock-data/scripts/review-report.ts xuất danh sách mọi câu (id, lớp, kỹ năng, đề, đáp án) ra file tạm, rồi bạn tự rà soát theo từng chủ đề: giải độc lập, đối chiếu đáp án, kiểm tra phương án nhiễu thực sự sai và gắn đúng lỗi, kiểm tra không vượt chương trình. Sửa mọi sai sót. Ghi số câu đã sửa theo lớp vào nhật ký.

Kiểm tra: pnpm mock:validate, pnpm db:migrate && pnpm db:seed, pnpm test, pnpm ai:smoke (chế độ mock) cho mỗi học sinh demo.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 8, thống kê toàn bộ dữ liệu mẫu), commit "step-08: kịch bản mock, seed demo, rà soát toán".
```

**Nhật ký bước 8** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - Kịch bản giả lập: 30 phân tích (đủ 18 ô vừa sức × tỉ lệ đúng × ghi chú, 11 tình huống đặc biệt, 1 mặc định), 30 mẫu tin nhắn phụ huynh, 9 kịch bản chấm ảnh, 19 lý do soạn đề.
  - Seed demo: Minh An (lớp 6), Gia Hân (lớp 7), Quốc Bảo (lớp 9), tổng 7 đề, 1 báo cáo đã chia sẻ (token `demo-gia-han`), ngày tương đối. `pnpm db:seed` chỉ xóa và tạo lại dữ liệu của tài khoản demo.
  - `POST /api/demo/reset` dùng chung logic với `db:seed`; chưa đăng nhập trả 401, tài khoản khác trả 403.
  - Rà soát toán cả 55 chủ đề: giải lại từng câu, đối chiếu đáp án, phương án nhiễu, mã lỗi, `target` và phạm vi chương trình.
  - Thêm 17 câu mới để đề tiếp theo của học sinh demo không hết câu đúng chủ đề.
  - `pnpm ai:smoke --demo` soạn thử đề tiếp theo cho cả ba học sinh demo và đếm câu trùng đề cũ.
- File/thư mục chính: `packages/mock-data/fixtures/{analyses,reports,photo-grading,generation}/`, `packages/mock-data/seed/demo-students.yaml`, `packages/mock-data/src/seed.ts`, `packages/mock-data/scripts/review-report.ts`, `apps/api/src/services/{demoData,demoRecords}.ts`, `apps/api/src/routes/demo.ts`, `apps/api/scripts/{ai-smoke,demo-requests}.ts`.
- Kiểm tra đã chạy: `pnpm mock:validate` ✔ · `pnpm db:migrate && pnpm db:seed` (chạy lại cho cùng kết quả, tài khoản khác giữ nguyên) ✔ · `pnpm test` → 34 file, 444 test ✔ · `pnpm coverage` → `packages/core` 99,57% câu lệnh, 98,06% nhánh ✔ · `pnpm ai:smoke` và `pnpm ai:smoke --demo` (mock) → cả ba học sinh nhận đề đúng chủ đề, 0 câu trùng đề cũ ✔ · `pnpm lint`, `pnpm typecheck`, `pnpm build` ✔ · kiểm 6641 công thức bằng KaTeX strict (script tạm) → không lỗi.
- Điều kiện sau seed (`apps/api/src/demo.test.ts`): Minh An có kỹ năng `gap` và `filling`; Gia Hân có kỹ năng `filled`; Quốc Bảo có 1 đề chưa chấm và 1 câu lệch kiểm tra chéo.

Kết quả rà soát toán (không gặp đáp án sai; 60 câu phải sửa ở phương án nhiễu, mã lỗi gắn sai, `target` hoặc lời văn):

| Lớp | Số câu đã sửa | Mã câu |
|---|---|---|
| 6 | 7 | `g6-ch-023`, `g6-dx-006`, `g6-sn-004`, `g6-sn-021`, `g6-stn-003`, `g6-stn-005`, `g6-xs-008` |
| 7 | 12 | `g7-btds-006`, `g7-dltl-004`, `g7-dt-005`, `g7-hk-005`, `g7-quat-006`, `g7-sht-004`, `g7-sht-017`, `g7-st-013`, `g7-tgbn-002`, `g7-tlt-003`, `g7-tlt-004`, `g7-tlt-005` |
| 8 | 12 | `g8-dt-003`, `g8-dt-005`, `g8-dt-006`, `g8-hdt-010`, `g8-hsbn-001`, `g8-hsbn-002`, `g8-pt-002`, `g8-pt-007`, `g8-pyt-011`, `g8-tg-001`, `g8-tgdd-003`, `g8-tgdd-008` |
| 9 | 29 | `g9-bdt-003`, `g9-bdt-006`, `g9-ct-006`, `g9-ct-007`, `g9-dtr-003`, `g9-dtr-004`, `g9-dtr-006`, `g9-dtr-007`, `g9-dtr-009`, `g9-gdt-003`, `g9-hcau-003`, `g9-hcau-006`, `g9-hnon-008`, `g9-hnon-011`, `g9-hpt-005`, `g9-hpt-008`, `g9-hs2-006`, `g9-htl-001`, `g9-htl-002`, `g9-htl-005`, `g9-htru-001`, `g9-htru-011`, `g9-pt2-002`, `g9-pt2-006`, `g9-pt2-010`, `g9-ptq-005`, `g9-ptq-006`, `g9-xs-001`, `g9-xs-004` |

Thống kê toàn bộ câu hỏi mẫu sau bước 8:

| Lớp | Số chủ đề | Tổng câu | Trắc nghiệm | Tự luận | Dễ | Trung bình | Khó |
|---|---|---|---|---|---|---|---|
| 6 | 12 | 198 | 93 | 105 | 68 | 68 | 62 |
| 7 | 15 | 228 | 111 | 117 | 73 | 82 | 73 |
| 8 | 13 | 203 | 98 | 105 | 74 | 67 | 62 |
| 9 | 15 | 235 | 119 | 116 | 80 | 81 | 74 |
| **Cả kho** | **55** | **864** | **421** | **443** | **295** | **298** | **271** |

- Số liệu khác: 837 câu có `target` · 8 câu `mockVerifyMismatch` · 15 hình.
- Khác với kế hoạch / quyết định quan trọng:
  - Phương án nhiễu không suy ra được từ lỗi nào trong kho thì để `null`, không gắn gượng. 14 câu trắc nghiệm vì vậy không có mã lỗi ở phương án nào.
  - Cờ `mockVerifyMismatch` chuyển từ `g9-ct-003` sang `g9-hpt-018` để đề chưa chấm của Quốc Bảo có câu lệch.
  - Kịch bản phân tích có thêm điều kiện `sameSkillMissedMin`, `noteKeywords` và trường `priority` (docs/05 §5).
  - `compact()` trong prompt cắt chữ ở ranh giới từ.
- Tồn đọng: đáp án vẫn cần một người dạy Toán kiểm độc lập (xem mục Vấn đề tồn đọng).
- Commit: `step-08: kịch bản mock, seed demo, rà soát toán` (xem `git log`)

---

<a id="buoc-9"></a>

## Bước 9 – API nghiệp vụ đầy đủ
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 9 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (toàn bộ), docs/02 §4, §6, §7, mã hiện có trong apps/api, packages/core, packages/ai.

Hiện thực mọi endpoint còn lại ở docs/02 §6 (đã có health, auth, curriculum, students, demo):
1. GET /api/students/:id/suggestion?kind= (core.suggestMix), /skill-map (core.computeSkillMap + tên kỹ năng/chủ đề), /progress (chuỗi tỉ lệ đúng theo đề + số kỹ năng filled/solid tích lũy).
2. POST /api/exams/generate – SSE (dùng streamSSE của Hono): kiểm tra input (R1), lấy hồ sơ, đề đã chấm, câu đã giao, kỹ năng/lỗi của chủ đề, file đính kèm; gọi provider.generateExam với onProgress → gửi sự kiện progress và question; lưu exam + questions trong transaction; gửi done {examId}. Lỗi → sự kiện error {code,message} tiếng Việt. Hủy khi client ngắt kết nối (AbortSignal).
3. GET /api/exams?studentId= ; GET/PATCH/DELETE /api/exams/:id (chi tiết gồm questions, grading + results, analysis mới nhất, verification); PUT /api/exams/:id/questions (thay toàn bộ, kiểm tra schema, đánh dấu verifyStatus=stale nếu nội dung đổi – R3).
4. POST /api/exams/:id/verify (F06; dùng examSignature để bỏ qua nếu không đổi) ; POST /api/exams/:id/figure/:questionId (P2: làm sạch SVG bằng danh sách trắng thẻ/thuộc tính, mock lấy từ fixtures/figures).
5. PUT /api/exams/:id/grading (R2, lưu results + fit + durationSec; với mcq tự tính correct/wrong từ chosenOption và gợi ý errorId từ distractors) → tự gọi analyzeResults và lưu analyses (R4). POST /api/exams/:id/analyze chạy lại.
6. POST /api/exams/:id/photo-grade (multipart 1–4 ảnh ≤ 5 MB) → PhotoGradeOutput (không lưu kết quả chấm, chỉ trả đề xuất).
7. POST /api/uploads (ảnh/PDF/docx theo F13; docx trích văn bản bằng mammoth; lưu vào apps/api/data/uploads theo tutorId; trả fileId) – generate nhận danh sách fileId.
8. GET /api/bank (tìm theo q trong text + lọc grade/level/skillId/type; tài khoản demo thấy thêm câu từ mock-data) ; POST /api/exams/compose (kind=composed, sao chép câu, sourceQuestionId).
9. GET/POST/DELETE /api/errors (lỗi chuẩn từ curriculum + custom_errors của gia sư).
10. GET/POST /api/students/:id/reports (core.buildReportSummary → provider.writeParentMessage; lưu) ; PATCH /api/reports/:id (sửa message, share → tạo token ngẫu nhiên 24 ký tự, revoke) ; GET /api/public/reports/:token (không cần đăng nhập, chỉ trả dữ liệu theo R6).
11. GET /api/dashboard (F15) ; GET /api/usage.
12. Rate limit R7 theo tutorId cho mọi endpoint gọi AI (đếm trong bảng ai_usage hoặc bộ nhớ, trả lỗi rate_limited); ghi ai_usage sau mỗi lần gọi.
13. Mọi truy vấn lọc theo tutorId (R5). Export AppType cập nhật.

Test API (Vitest, chế độ mock, DB tạm): luồng đầy đủ đăng nhập demo → tạo học sinh → generate (đọc SSE tới done) → verify → grading → có analysis → skill-map đổi trạng thái → tạo report → share → public đọc được và không lộ email/ghi chú (R6) → revoke → public 404; R2, R3, R5 có test riêng.
Kiểm tra: pnpm test, pnpm typecheck, pnpm lint. Nếu có API key trong .env, chạy thêm pnpm ai:smoke với provider thật và ghi kết quả vào nhật ký (không ghi key).
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 9, danh sách endpoint đã xong), commit "step-09: API nghiệp vụ đầy đủ".
```

**Nhật ký bước 9** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - Mọi endpoint còn lại ở docs/02 §6 (danh sách bên dưới), mọi truy vấn lọc theo `tutorId` (R5), `AppType` đã cập nhật.
  - Soạn đề qua SSE: `progress` → `question` → `done`/`error`; client ngắt kết nối thì hủy lượt AI và không lưu đề.
  - Mọi lượt AI đi qua `createAiCalls().run()`: giới hạn R7 (tính cả lượt đang chạy song song) và ghi `ai_usage`, kể cả khi lỗi mà đã tốn token.
  - Chấm bài: tự tính đúng/sai câu trắc nghiệm, gợi ý lỗi từ phương án nhiễu, lưu rồi phân tích. AI hỏng thì kết quả chấm vẫn được lưu, trả kèm `analysisError`.
  - File tải lên: nhận dạng theo nội dung file, Word đọc bằng mammoth, lưu riêng theo gia sư. Hình SVG của AI được lọc theo danh sách trắng.
  - Báo cáo phụ huynh: tạo, sửa, chia sẻ bằng token 24 ký tự, thu hồi; trang công khai chỉ trả dữ liệu theo R6.
  - Rà soát mã và bảo mật bằng hai agent; các lỗi tìm được đã sửa kèm test (xem "Lỗi đã sửa sau rà soát").
- File/thư mục chính: `apps/api/src/{routes,services,tests}/`, `apps/api/src/db/batch.ts`, `apps/api/src/lib/{fileType,params,svgSanitize}.ts`, `packages/shared/src/schemas/api.ts`, `packages/core/src/{call-name,mix-of-questions}.ts`.
- Phiên bản thư viện mới cài: mammoth@1.13.1 · sanitize-html@2.19.0 · unpdf@3.1.0 · fflate@0.8.4.
- Kiểm tra đã chạy: `pnpm test` → 41 file, 536 test ✔ · `pnpm typecheck` ✔ · `pnpm lint` ✔ · `pnpm coverage` → `packages/core` 99,6% câu lệnh, 97,63% nhánh ✔ · `pnpm build`, `pnpm mock:validate` ✔ · chạy máy chủ thật với CSDL tạm, sự kiện SSE về dần từng câu ✔ · `pnpm ai:smoke --demo` (mock) → 0 câu trùng đề cũ ✔.
- **Chưa chạy** `pnpm ai:smoke` với Claude/Gemini thật: máy không có file `.env` và không có key.

Endpoint đã xong (tiền tố `/api`):

| Nhóm | Endpoint |
|---|---|
| Học sinh | `GET /students/:id/suggestion` · `GET /students/:id/skill-map` · `GET /students/:id/progress` |
| Soạn đề | `POST /exams/generate` (SSE) · `POST /exams/compose` · `POST /uploads` · `GET /bank` |
| Đề | `GET /exams` · `GET/PATCH/DELETE /exams/:id` · `PUT /exams/:id/questions` · `POST /exams/:id/verify` · `POST /exams/:id/figure/:questionId` |
| Chấm và phân tích | `PUT /exams/:id/grading` · `POST /exams/:id/analyze` · `POST /exams/:id/photo-grade` |
| Kho lỗi | `GET /errors` · `POST /errors` · `DELETE /errors/:id` |
| Báo cáo | `GET/POST /students/:id/reports` · `PATCH /reports/:id` · `GET /public/reports/:token` |
| Tổng quan | `GET /dashboard` · `GET /usage` |
| Có từ bước 4 và 8 | `GET /health` · `/auth/*` · `GET /curriculum` · `GET/POST /students` · `GET/PATCH/DELETE /students/:id` · `POST /demo/login` · `POST /demo/reset` |

- Khác với kế hoạch / quyết định quan trọng:
  - Dùng `db.batch` (`runBatch`) thay cho `db.transaction`: thử 16 lượt ghi song song thì `db.transaction` chỉ thành công 1, `runBatch` thành công cả 16.
  - Lỗi trước khi gọi AI (dữ liệu sai, không có quyền, file hỏng) là lỗi HTTP; từ lúc gọi AI trở đi mọi lỗi là sự kiện SSE `error`, kể cả hết lượt.
  - Đề đã chấm: sửa nội dung câu được và trả `regradeNeeded`; thêm hoặc xóa câu → 409 `exam_graded`.
  - Chấm lại giữ ngày chấm đầu tiên. Mỗi đề chỉ giữ một bản phân tích và một lần kiểm tra chéo mới nhất.
  - `chosenOption` quyết định đúng/sai, bỏ qua `status` client gửi; `errorId: null` nghĩa là không nhận lỗi gợi ý.
  - AI trả dưới 3 câu hợp lệ thì báo lỗi, không lưu đề. Chỉ gửi AI 30 câu đã giao gần nhất cùng chủ đề.
  - Báo cáo mặc định lấy 28 ngày gần nhất; kỳ chưa có đề đã chấm → 409 `no_graded_exam`. Chia sẻ lại sau khi thu hồi tạo token mới.
  - `callName` bỏ họ trước khi tên ra ngoài ứng dụng (AI, trang công khai). Họ hay dùng trong tên đôi (Hoàng, Mai, Hà, Dương, Lý, Đào) không bị bỏ ở tên hai tiếng.
  - File tải lên: PDF tối đa 10 trang, tài liệu tối đa 10 MB, xóa sau 7 ngày, mỗi gia sư giữ 30 file mới nhất.
  - Ngân hàng câu hỏi có thêm bộ lọc `topicId` và `hasFigure`.
- Lỗi đã sửa sau rà soát:
  - Phân tích của lần chấm cũ về muộn đè lên lần chấm mới → nay bỏ kết quả cũ, trả 409 `grading_changed`.
  - Đổi phương án trong lúc đang kiểm tra chéo vẫn bị ghi "khớp" → nay so cả phương án và loại câu.
  - Xóa lỗi riêng làm bài đã gắn lỗi đó không chấm lại được → nay gỡ mã lỗi khỏi bài chấm.
  - Hai lần chấm đầu tiên cùng lúc gây lỗi khóa ngoại → nay dùng chung mã bài chấm suy ra từ đề.
  - Lưu tin nhắn cùng lúc với thu hồi làm liên kết sống lại → nay chỉ ghi trường được sửa.
  - File Word nén quá mức có thể làm tràn bộ nhớ → nay giới hạn phần XML giải nén 2 MB.
  - Phần kế hoạch trong báo cáo có thể lộ ghi chú hồ sơ → gia sư sửa hoặc ẩn được, và câu lệnh AI cấm nhắc tới ghi chú.
- Tồn đọng: xem mục Vấn đề tồn đọng (key thật, giới hạn AI toàn hệ thống, xưng hô mặc định, công thức Word, việc cho bước 12 và 13).
- Commit: `step-09: API nghiệp vụ đầy đủ` (xem `git log`)

---

<a id="buoc-10"></a>

## Bước 10 – Frontend nền + design system + xác thực + tổng quan
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 10 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/03-thiet-ke-giao-dien.md (toàn bộ), docs/01 (F01, F15, F16, §7), docs/02 §1–§2, §6. 
Dùng skill frontend-design trong .claude/skills/frontend-design cho toàn bộ phần giao diện của bước này. KHÔNG sao chép giao diện của docs/reference/lumath-ban-thu.html.

1. Cài và cấu hình trong apps/web: TanStack Router (định tuyến theo file, plugin Vite), TanStack Query, shadcn/ui (khởi tạo cho Tailwind v4, chỉ thêm thành phần cần dùng), lucide-react, motion, KaTeX, Recharts (hoặc visx), dnd-kit, thư viện form (TanStack Form hoặc React Hook Form + Zod). Font Be Vietnam Pro và Source Serif 4 (tự host qua @fontsource hoặc fontsource-variable, không gọi CDN lúc chạy).
2. Design system "Vở ô li của gia sư" trong src/styles/app.css bằng @theme (màu, font, bán kính, bóng, khoảng cách, lưới ô li dạng utility `bg-grid-paper`, dải dạ quang `highlight-stroke`), chế độ tối theo data-theme + nút chuyển, prefers-reduced-motion. Tùy biến lại các thành phần shadcn theo token. Ghi quyết định thiết kế cuối cùng vào src/styles/DESIGN.md.
3. Thư viện thành phần dùng chung trong src/components: AppShell (sidebar máy tính, bottom nav điện thoại), PageHeader, StatCard, EmptyState (có minh họa SVG tự vẽ đơn giản theo phong cách vở), ErrorState, Skeleton theo hình dạng, Toast, ConfirmDialog 2 bước, AiModeBadge (đọc /api/health), Math (render KaTeX an toàn từ chuỗi có $...$ và $$...$$), LevelPill, StatusStamp (dấu mộc trạng thái kỹ năng).
4. src/lib/api.ts dùng hc<AppType> với credentials 'include'; hàm readSSE(url, body, handlers) dùng fetch + ReadableStream; xử lý lỗi chuẩn hiển thị thông báo tiếng Việt.
5. Trang: /dang-nhap, /dang-ky (Better Auth client), nút lớn "Dùng thử với dữ liệu mẫu" (POST /api/demo/login), bảo vệ route cần đăng nhập; / (Tổng quan F15 từ /api/dashboard); /cai-dat (F16: hồ sơ, xưng hô báo cáo, chế độ AI chỉ đọc, khôi phục dữ liệu demo). Các route còn lại tạo trang tạm có PageHeader để điều hướng chạy được.
6. Đủ trạng thái tải/rỗng/lỗi; responsive 360 px → 1440 px; điều hướng bằng bàn phím và nhãn ARIA.

Kiểm tra: pnpm typecheck, pnpm lint, pnpm build; chạy pnpm dev, mở trình duyệt (nếu có công cụ Playwright thì chụp ảnh màn hình /dang-nhap và / ở 390 px và 1280 px, cả chế độ sáng/tối, lưu docs/screenshots/step10-*.png) và tự xem lại ảnh để chỉnh giao diện cho đẹp, đúng hướng thiết kế.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 10 kèm tóm tắt design system), commit "step-10: frontend nền và design system".
```

**Nhật ký bước 10** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - Cấu hình `apps/web`: TanStack Router (theo file, tự tách mã), TanStack Query, TanStack Form + Zod, shadcn/ui cho Tailwind v4, phông tự lưu trữ.
  - Design system "Vở ô li của gia sư" (tóm tắt bên dưới, đầy đủ ở `apps/web/src/styles/DESIGN.md`), sáng/tối, giảm chuyển động.
  - Thành phần dùng chung: AppShell, PageHeader, Sheet, StatStrip/StatCard, EmptyState, ErrorState, khung chờ, toast, ConfirmDialog 2 bước, AiModeBadge, MathText, LevelPill, StatusStamp.
  - `lib/api.ts` (`client` + `request` kiểm tra phản hồi bằng Zod), `lib/sse.ts` (`readSSE`), lỗi chuẩn tiếng Việt.
  - Trang `/dang-nhap`, `/dang-ky`, `/`, `/cai-dat`; bảo vệ route, quay lại đúng trang sau khi đăng nhập; 11 trang tạm cho các bước sau.
  - Thanh trên có ô tìm học sinh (gõ không dấu được) và nút "Soạn đề nhanh".
  - API: thêm cột `user.address_term` cho xưng hô mặc định (F16), báo cáo dùng giá trị này khi yêu cầu không chỉ định; kiểm tra tên gia sư ở máy chủ.
- File/thư mục chính: `apps/web/src/{routes,features,components,lib,styles}/`, `packages/shared/src/schemas/{auth,responses}.ts`, `apps/api/src/auth.ts`, `apps/api/drizzle/0001_*.sql`.
- Phiên bản thư viện mới cài: @tanstack/react-router@1.171.0 · react-query@5.108.9 · react-form@1.33.6 · radix-ui@1.9.1 · lucide-react@1.95.0 · motion@15.0.3 · katex@0.19.1 · recharts@3.11.3 · @dnd-kit/react@0.5.4 · sonner@2.0.8 · cmdk@1.1.1 · cn@0.5.2.
- Kiểm tra đã chạy: `pnpm test` → 47 file, 585 test ✔ · `pnpm typecheck`, `pnpm lint`, `pnpm build` ✔ · Playwright (cài ngoài repo) chạy các luồng đăng ký, đăng nhập, demo, đổi tài khoản ở tab khác, hết phiên, API lỗi/tắt, và đo tràn ngang ở 360/390/768/1024/1280/1440 px ✔ · ảnh ở `docs/screenshots/step10-*.png`.
- **Sau khi lấy mã mới về máy khác:** chạy `pnpm install` rồi `pnpm db:migrate`; thiếu bước này đăng nhập sẽ báo lỗi 500.

Tóm tắt design system:

| Phần | Quyết định |
|---|---|
| Ý tưởng | Bìa vở mực xanh (thanh bên, nửa trang đăng nhập) + trang giấy ngà; mục đang mở là tab giấy nối với trang |
| Màu | Giấy `#FBF8F1`, mực `#1B2A41`, cam dạ quang `#FF7A1A` chỉ làm nền (chữ mực), vàng `#FFD84D` cho nét dạ quang và mục đang chọn; chữ trạng thái dùng bản đậm hơn để đạt AA |
| Chữ | Be Vietnam Pro (giao diện), Source Serif 4 (đề in), Playwrite VN (số, phép tính của học sinh), Mali (lời phê) |
| Utility | `bg-grid-paper`, `highlight-stroke`, `on-cover`, `notebook-label` |
| Chuyển động | Một đoạn duy nhất ở trang đăng nhập; còn lại chỉ phản hồi thao tác |

- Khác với kế hoạch / quyết định quan trọng:
  - Chọn TanStack Form thay React Hook Form (hợp với React Compiler), Recharts thay visx, `@dnd-kit/react` thay `@dnd-kit/core`. Recharts và dnd-kit mới cài, bước 11–14 mới dùng.
  - Thành phần công thức tên `MathText` (tên `Math` che mất đối tượng `Math` của JavaScript), hỗ trợ thêm `**đậm**` vì kho mẫu có dùng.
  - Token `--color-solid` trong docs/03 đổi thành `--color-mastered` vì trùng lớp `border-solid` của Tailwind.
  - "Hoạt động gần đây" suy ra từ `GET /exams`, không thêm endpoint.
  - Khôi phục dữ liệu demo trả lại cả tên và xưng hô của tài khoản demo.
- Lỗi đã sửa sau rà soát (một agent): hết phiên sau 5 phút không được nhận ra; đổi tài khoản ở tab khác làm lẫn dữ liệu; lưu hồ sơ làm mất focus; nhãn vở không hiện focus; tải lại nền bị lỗi thì mất dữ liệu đang xem; `readSSE` báo nhầm lỗi lập trình thành mất mạng.
- Tồn đọng: xem mục Vấn đề tồn đọng (401 khi soạn đề qua SSE, kích thước gói JS).
- Commit: `step-10: frontend nền và design system` (xem `git log`)

---

<a id="buoc-11"></a>

## Bước 11 – UI học sinh + soạn đề
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 11 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F02, F03, F04, F13), docs/03 §3–§5, src/styles/DESIGN.md và các thành phần đã có trong apps/web. Dùng skill frontend-design.

1. /hoc-sinh: lưới thẻ học sinh (tên, lớp, chấm tròn màu, sparkline tỉ lệ đúng, nhãn "cần chú ý", số đề), tìm kiếm, lọc lớp, hiện/ẩn đã lưu trữ; ngăn kéo "Thêm học sinh" với 4 ô ghi chú có placeholder gợi ý; sửa/lưu trữ/xóa (xác nhận 2 bước).
2. /hoc-sinh/$id: tiêu đề + tab (Tổng quan · Soạn đề · Lịch sử đề · Bản đồ lỗ hổng · Báo cáo phụ huynh). Tab Tổng quan: ghi chú sửa tại chỗ, phân tích gần nhất, biểu đồ tiến độ (/progress), 3 kỹ năng hổng nhất, nút "Soạn đề lấp lỗ hổng". Tab Lịch sử: danh sách đề (ngày, chủ đề, số câu, đúng x/y, độ vừa sức, loại).
3. /hoc-sinh/$id/soan-de: trình hướng dẫn 4 bước theo F03 ở cột trái + cột phải "bản xem trước sống" (thanh cơ cấu Dễ/TB/Khó, thời gian ước tính, khung "Vì sao đề này?" từ /suggestion). Chọn chủ đề theo mục lục lớp (accordion chủ đề → kỹ năng có ô chọn), "Nội dung khác", bộ đếm số câu mcq/essay × mức (tổng 3–20), "Gia sư muốn tập trung", "Yêu cầu/mẫu đề", tải file đính kèm (kéo thả, xem trước tên/loại/kích thước, gọi /api/uploads), công tắc "Soạn kỹ". Hỗ trợ query ?skills=… để mở sẵn kỹ năng (từ nút "Soạn đề lấp lỗ hổng").
4. Màn hình chờ khi soạn: đọc SSE, hiển thị "Đã xong n/m câu", các thẻ câu xuất hiện dần với hiệu ứng nhẹ, nút Dừng (hủy fetch), xử lý lỗi bằng thông báo chuẩn + Thử lại; xong → chuyển sang /de/$id.
5. Cập nhật cache TanStack Query hợp lý (invalidate danh sách học sinh/đề).

Kiểm tra: pnpm typecheck, pnpm lint, pnpm build; chạy pnpm dev ở chế độ mock, đăng nhập demo, tạo học sinh mới, soạn 1 đề đầu vào và 1 đề luyện cho Minh An; chụp ảnh màn hình các trang mới (390 px và 1280 px) vào docs/screenshots/step11-*.png, tự xem lại và chỉnh.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 11), commit "step-11: UI học sinh và soạn đề".
```

**Nhật ký bước 11** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - `/hoc-sinh`: lưới thẻ (sparkline, "Cần chú ý", số đề), tìm không dấu, lọc lớp, hiện em đã lưu trữ; ngăn kéo thêm/sửa; lưu trữ có "Hoàn tác"; xóa xác nhận 2 bước.
  - `/hoc-sinh/$id`: phần đầu và 5 tab. Tổng quan có ghi chú sửa tại chỗ, phân tích gần nhất, biểu đồ tiến độ, 3 kỹ năng hổng nhất, nút "Soạn đề lấp lỗ hổng". Lịch sử đề ở `/hoc-sinh/$id/lich-su`. Hai tab Bản đồ và Báo cáo là trang tạm (bước 13).
  - `/hoc-sinh/$id/soan-de`: trình soạn 4 bước, bản xem trước sống, khung "Vì sao đề này?", tải file kéo thả, "Soạn kỹ", mở sẵn kỹ năng từ `?skills=a,b`.
  - Màn hình chờ theo tiến độ thật từ SSE: "Đã xong n/m câu", Dừng, Thử lại, hỏi trước khi rời trang, xong thì mở `/de/$id`.
  - Cache: tạo/sửa ghi thẳng hồ sơ vào cache; mọi thay đổi và mọi lượt soạn (kể cả lỗi, dừng) đều làm mới danh sách học sinh, đề, trang tổng quan, lượt AI.
- File/thư mục chính: `apps/web/src/features/{students,compose}/`, `apps/web/src/routes/_app/hoc-sinh/`, `apps/web/src/components/{charts,ui}/`, `apps/web/src/lib/queries.ts`, `packages/shared/src/schemas/responses.ts`.
- Phiên bản thư viện mới cài: không có. `apps/web` dùng thêm `@dvs/core` (ước tính thời gian làm bài); `core` và `curriculum` khai báo `sideEffects: false`, đã kiểm tra dữ liệu chương trình không lọt vào gói JS.
- Kiểm tra đã chạy: `pnpm test` → 51 file, 609 test ✔ · `pnpm typecheck`, `pnpm lint`, `pnpm build` ✔ · Playwright (ngoài repo) ở 1280 và 390 px: thêm học sinh, sửa ghi chú, soạn đề đầu vào cho em mới và đề luyện cho Minh An, lưu trữ, xóa ✔ · ở 1280 px: tải file, dừng, lỗi, mất mạng, hết phiên giữa chừng, trả focus ✔ · đo tràn ngang ở 360/390/1280 px, xem chế độ tối ở 1280 px ✔ · ảnh ở `docs/screenshots/step11-*.png`.
- Khác với kế hoạch / quyết định quan trọng:
  - Thử trên một bản chạy riêng (cổng 8788/5174, CSDL tạm, ép chế độ mock) thay cho `pnpm dev`, để không đụng dữ liệu của bản `pnpm dev` đang mở.
  - Máy chủ gửi nội dung các câu cùng lúc khi cả đề đã hợp lệ, nên trong lúc chờ mỗi ô chỉ ghi "Đã soạn xong"; nội dung hiện lần lượt ở cuối.
  - Một đề chỉ lấy nội dung của một lớp. Em hổng ở nhiều lớp thì nút "Soạn đề lấp lỗ hổng" chọn lớp hổng nhiều nhất và báo số kỹ năng còn lại.
  - Mất mạng thì mọi thao tác ghi báo lỗi ngay (`networkMode: 'always'`), không treo rồi tự chạy lại khi có mạng.
  - Đổi loại đề thì số câu trở về gợi ý của loại đó.
- Lỗi đã sửa sau rà soát (một agent): lưu một ghi chú làm mất chữ đang gõ ở ô khác; soạn đề lúc mất mạng thì treo; lỗ hổng khác lớp bị bỏ mà không báo; đóng ngăn kéo hoặc hộp xác nhận thì mất focus; bấm lại tab đang mở làm mất yêu cầu đang điền.
- Tồn đọng: xem mục Vấn đề tồn đọng (chuyển tab mất yêu cầu soạn đề, thứ tự Tab trên điện thoại).
- Commit: `step-11: UI học sinh và soạn đề` (xem `git log`)

---

<a id="buoc-12"></a>

## Bước 12 – UI đề: xem, sửa, in, kiểm tra chéo, chấm, kết quả
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 12 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F05, F06, F07, F08, §5 R2–R4), docs/03 §4–§5, src/styles/DESIGN.md. Dùng skill frontend-design.

1. /de/$id: trang giấy A4 (font có chân, Math KaTeX, hình SVG nếu có) ; thanh công cụ: bật/tắt đáp án, 1/2 cột trắc nghiệm, In đề, In đáp án, Kiểm tra đáp án, Chấm bài/Sửa kết quả chấm. Trạng thái kiểm tra chéo trên từng câu (✓ / ⚠ kèm đáp án AI / "đã cũ").
2. Chế độ sửa: bấm câu → ngăn bên với các trường (nội dung, 4 phương án, đáp án, lời giải, mức, kỹ năng chọn từ danh sách của chủ đề), xem trước trực tiếp, thanh chèn công thức (theo danh sách FORMULAS trong bản thử), thêm/xóa câu, kéo thả đổi thứ tự (dnd-kit), Lưu (PUT /questions) – cảnh báo kết quả kiểm tra chéo sẽ cũ (R3). Nút "Tạo hình minh họa" cho câu hình học (P2).
3. In: CSS @media print khổ A4, lề 2 cm, phần đầu Họ tên/Lớp/Ngày, ẩn mọi thành phần giao diện; bản "đáp án" in kèm lời giải. Kiểm tra 10 câu vừa 2 trang.
4. /de/$id/cham: tối ưu điện thoại; mỗi câu một thẻ: nội dung tóm tắt, với mcq có hàng nút A/B/C/D "học sinh chọn" (tự xác định đúng/sai và gợi ý nguyên nhân từ distractors), nút dấu chấm Đúng/Sai/Bỏ trống, ô ghi chú + "Không ghi chú", chip lỗi gợi ý theo kỹ năng (GET /api/errors?skillId=); phím tắt 1/2/3/N/↓; độ vừa sức (bắt buộc); đồng hồ chấm; nút Lưu chỉ bật khi đủ điều kiện R2 → PUT /grading → chuyển /de/$id/ket-qua. Nút "Chấm từ ảnh" để trống (làm ở bước 14).
5. /de/$id/ket-qua: điểm lớn, danh sách câu đúng/sai, khối phân tích AI (overview, patterns, gợi ý đề kế tiếp, nhận xét từng câu), nút Phân tích lại, nút "Soạn đề tiếp theo" (mở soạn đề với gợi ý mới).

Kiểm tra: pnpm typecheck, pnpm lint, pnpm build; chế độ mock: mở đề của Quốc Bảo, kiểm tra đáp án (thấy 1 cảnh báo), sửa 1 câu, in thử (dùng Playwright page.pdf để xuất docs/screenshots/step12-print.pdf và tự kiểm tra không vỡ công thức), chấm đề chưa chấm, xem kết quả; chụp ảnh màn hình (390 px, 1280 px) vào docs/screenshots/step12-*.png, tự xem lại và chỉnh.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 12), commit "step-12: UI đề, chấm bài và kết quả".
```

**Nhật ký bước 12** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - `/de/$id`: trang giấy A4 có công thức và hình, bật/tắt đáp án, 1/2 cột, dấu kiểm tra chéo ngoài lề từng câu (khớp, lệch kèm đáp án AI, đã cũ).
  - Chế độ sửa: bấm câu mở ngăn sửa có xem trước sống và thanh công thức; thêm, xóa, kéo thả bằng chuột hoặc bàn phím; "Tạo hình minh họa", vẽ lại, bỏ hình cho câu hình học.
  - In đề và in đáp án: khổ A4, lề 2 cm, có số trang, ẩn giao diện.
  - `/de/$id/cham`: thẻ từng câu, khoanh A/B/C/D tự ra đúng sai và nguyên nhân, chip lỗi, ghi chú, phím 1/2/3/N/↓/↑, đồng hồ, nút Lưu theo R2.
  - `/de/$id/ket-qua`: khung điểm, nhận xét, lỗi lặp lại, gợi ý, nhận xét từng câu, "Phân tích lại", "Soạn đề tiếp theo" (mở sẵn kỹ năng của câu chưa đúng).
- File/thư mục chính: `apps/web/src/features/{exam,grading,results}/`, `apps/web/src/styles/exam-paper.css`, `apps/web/src/components/GradeMark.tsx`, `apps/web/src/components/ui/select.tsx`, `apps/web/src/lib/useErrorLabels.ts`, `packages/shared/src/schemas/responses.ts`.
- Phiên bản thư viện mới cài: không có. `apps/web` thêm `@dvs/curriculum` ở devDependencies, chỉ dùng trong test.
- Kiểm tra đã chạy: `pnpm test` → 60 file, 658 test ✔ · `pnpm typecheck`, `pnpm lint`, `pnpm build` ✔ · Playwright (ngoài repo, chế độ mock): kiểm tra đáp án đề của Quốc Bảo (1 cảnh báo), sửa câu, thêm, xóa, đổi thứ tự, chấm đề chưa chấm ở 1280 và 390 px, sửa kết quả chấm, phân tích lại, soạn đề tiếp ✔ · tràn ngang 0 ở 360/390 px (trang đề đo ở 390 px) và ở trang kết quả 1280 px · xem chế độ tối ở 1280 px · đề 10 câu in ra 2 trang, bản đáp án cũng 2 trang, không có công thức lỗi · đề có 2 hình in đúng · ảnh và PDF ở `docs/screenshots/step12-*`.
- Khác với kế hoạch / quyết định quan trọng:
  - Mỗi câu sửa được lưu ngay khi bấm "Lưu câu hỏi", không có bản nháp chung cho cả đề.
  - Lỗi gợi ý tải theo chủ đề rồi lọc theo kỹ năng, thay cho `?skillId=`: 8 phương án nhiễu trong dữ liệu mẫu trỏ tới lỗi của kỹ năng khác cùng chủ đề.
  - Đủ 24 công thức của bản thử: hiện 17 công thức THCS, 7 công thức còn lại nằm sau nút "Thêm".
  - Sửa một phương án hoặc chọn nó làm đáp án thì bỏ nguyên nhân sai gắn với phương án đó.
  - Chạm chip lỗi thì điền luôn ghi chú nếu gia sư chưa tự gõ. Chấm "Đúng" lần đầu thì tự sang câu sau, chấm "Sai" thì ở lại.
  - Đồng hồ chỉ chạy khi tab đang mở; chấm lại thì cộng tiếp thời gian cũ. Trên điện thoại, trang chấm ẩn thanh trên và thanh dưới.
  - Tờ đề luôn dùng màu sáng, kể cả ở chế độ tối.
- Lỗi đã sửa sau khi tự thử và sau rà soát (một agent): in từ chế độ tối bị lề đen; bấm trúng công thức thì không mở được ngăn sửa; ghi chú do chip điền còn sót lại khi đổi sang "Đúng"; sửa thêm trong lúc đang lưu thì mất; lưu chấm xong kéo gia sư về trang kết quả dù đã sang trang khác; phím tắt chấm nhầm câu cuối khi đang chọn độ vừa sức; báo "mọi đáp án đều khớp" dù có câu vừa sửa trong lúc AI giải; mất focus sau khi kéo hoặc xóa.
- Tồn đọng: xem mục Vấn đề tồn đọng (câu tự luận đổi đáp án sau khi chấm, nhãn lỗi trong bản đồ kỹ năng).
- Commit: `step-12: UI đề, chấm bài và kết quả` (xem `git log`)

---

<a id="buoc-13"></a>

## Bước 13 – UI bản đồ lỗ hổng + báo cáo phụ huynh + trang công khai
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 13 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F09, F10, §5 R6), docs/03 §1, §4, src/styles/DESIGN.md. Dùng skill frontend-design – đây là hai màn hình "trưng bày" quan trọng nhất khi thuyết trình, hãy làm thật đẹp và có cá tính.

1. /hoc-sinh/$id/ban-do: lưới chủ đề × kỹ năng, mỗi ô là một StatusStamp tô màu theo 5 trạng thái (nhãn trực tiếp, không dùng chú giải tách rời), hiệu ứng "tô dạ quang" khi trạng thái đổi; dòng tóm tắt số lượng theo trạng thái; lọc lớp/chủ đề; bấm ô → ngăn bên lịch sử (ngày, đề, đúng/sai, ghi chú) và nút "Luyện kỹ năng này". Biểu đồ tiến độ: tỉ lệ đúng theo đề (đường) + số kỹ năng đã lấp/vững tích lũy (cột). Nút "Soạn đề lấp lỗ hổng" (mở soạn đề với ?skills= các kỹ năng gap).
2. /hoc-sinh/$id/bao-cao: chọn khoảng thời gian (mặc định 4 tuần), Tạo báo cáo, khung xem trước tin nhắn (sửa được, đếm ký tự ≤ 900), Sao chép (navigator.clipboard, có thông báo), Tạo liên kết chia sẻ / Sao chép liên kết / Thu hồi; khối số liệu tổng hợp (ReportSummary) bên cạnh để gia sư đối chiếu; lịch sử báo cáo.
3. /bao-cao/$token (công khai, không cần đăng nhập, không có AppShell): thiết kế như "phiếu liên lạc" in trên giấy vở: lời nhắn của gia sư, số liệu lớn (số buổi, tỉ lệ đúng đầu → cuối kỳ có mũi tên), các kỹ năng đã lấp (dấu mộc xanh), đang luyện, kế hoạch tuần tới; đẹp trên điện thoại (phụ huynh mở từ Zalo); thẻ meta Open Graph cơ bản; trang 404 thân thiện khi token sai/đã thu hồi. Tuân thủ R6.

Kiểm tra: pnpm typecheck, pnpm lint, pnpm build; chế độ mock: xem bản đồ của Minh An và Gia Hân, tạo báo cáo cho Gia Hân, mở liên kết công khai trong ngữ cảnh trình duyệt không đăng nhập; chụp ảnh màn hình (390 px và 1280 px, sáng/tối) vào docs/screenshots/step13-*.png, tự xem lại và tinh chỉnh tới khi hài lòng.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 13), commit "step-13: bản đồ lỗ hổng và báo cáo phụ huynh".
```

**Nhật ký bước 13** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - `/hoc-sinh/$id/ban-do`: bản đồ là tờ giấy ô li được tô dần; mỗi ô có dấu mộc trạng thái và dấu đúng/sai của từng đề. Có dòng tóm tắt, lọc lớp và chủ đề, nút "Soạn đề lấp lỗ hổng", biểu đồ tiến độ.
  - Bấm ô mở ngăn lịch sử (ngày, đề, đúng/sai, lỗi, ghi chú) và nút "Luyện kỹ năng này".
  - `/hoc-sinh/$id/bao-cao`: chọn 2, 4, 8 tuần hoặc tự chọn ngày; sửa tin nhắn, đếm ký tự, sao chép; sửa hoặc ẩn kế hoạch; tạo, sao chép, thu hồi liên kết; số liệu đối chiếu và lịch sử báo cáo.
  - `/bao-cao/$token`: phiếu liên lạc in trên giấy vở, mực đen là phần in, bút xanh là gia sư, bút đỏ là điểm. Có trang riêng khi liên kết sai hoặc đã thu hồi, thẻ Open Graph, `noindex` và `no-referrer`.
  - API: lịch sử trong bản đồ kỹ năng trả thêm `errorId`.
- File/thư mục chính: `apps/web/src/features/{skill-map,reports,public-report}/`, `apps/web/src/routes/bao-cao/$token.tsx`, `apps/web/src/lib/{clipboard,openGraph,useFocusWhenLost}.ts`, `apps/web/src/styles/app.css`, `apps/api/src/services/students.ts`, `packages/shared/src/schemas/responses.ts`.
- Phiên bản thư viện mới cài: không có.
- Kiểm tra đã chạy: `pnpm test` → 64 file, 685 test ✔ · `pnpm typecheck`, `pnpm lint`, `pnpm build` ✔ · Playwright (ngoài repo, chế độ mock, CSDL tạm): bản đồ của Minh An và Gia Hân, tạo báo cáo cho Gia Hân, sửa, sao chép, chia sẻ, ẩn kế hoạch, thu hồi; mở liên kết trong trình duyệt không đăng nhập, trang không chứa email, tên gia sư, ghi chú hồ sơ hay mã học sinh ✔ · tràn ngang 0 ở 390 và 1280 px, sáng và tối (phiếu liên lạc đo thêm ở 360 px) · học sinh chưa có bài nào ✔ · 24 ảnh ở `docs/screenshots/step13-*.png`.
- Khác với kế hoạch / quyết định quan trọng:
  - Hiệu ứng tô dạ quang chạy khi mở trang, ở những ô mà đề chấm gần nhất làm đổi trạng thái (tính lại bản đồ khi bỏ đề đó). Trạng thái chỉ đổi sau khi chấm ở trang khác, nên nếu chỉ chờ đổi tại chỗ thì gia sư gần như không bao giờ thấy.
  - Chủ đề chưa có bài làm gập thành một dòng, có nút "Mở tất cả". Ô lọc Lớp chỉ liệt kê các lớp có trên bản đồ.
  - "Số buổi" trong đề bài hiện là "Số đề đã chấm", vì ứng dụng không lưu số buổi dạy.
  - Trên phiếu, khung điểm đứng trước lời nhắn để phụ huynh thấy ngay khi mở từ Zalo.
  - Sao chép tin đã sửa thì lưu luôn bản đó. Tạo liên kết thì lưu phần đang sửa trong cùng yêu cầu, để trang phụ huynh đúng như gia sư đang thấy.
- Lỗi đã sửa sau khi tự thử và sau rà soát (một agent): phiếu tràn khung ở 360 px; phiếu ghi "tới nay" và "đề gần nhất" trong khi số liệu dừng ở cuối kỳ; focus rơi về đầu trang sau khi lưu, chia sẻ, thu hồi; chuyển tab làm mất phần đang sửa (nay hỏi trước khi rời); lỗi của lần tạo trước còn hiện khi đã đổi khoảng thời gian; tắt kế hoạch rồi lưu là xóa hẳn mà không báo trước.
- Tồn đọng: xem mục Vấn đề tồn đọng (xem trước liên kết trên Zalo, ẩn kế hoạch là xóa).
- Commit: `step-13: bản đồ lỗ hổng và báo cáo phụ huynh` (xem `git log`)

---

<a id="buoc-14"></a>

## Bước 14 – UI ngân hàng câu hỏi + kho lỗi + chấm từ ảnh
**Model:** Opus · **Effort:** high

```text
Bạn đang làm BƯỚC 14 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/01 (F11, F12, F14), docs/03 §4, src/styles/DESIGN.md. Dùng skill frontend-design.

1. /ngan-hang: cột trái bộ lọc (ô tìm, lớp, mức, loại, kỹ năng) + danh sách câu (Math, thẻ tự động, nút "+ Thêm"), cuộn ảo nếu nhiều; cột phải "Đề tự ghép" dạng trang giấy: kéo thả từ danh sách sang (dnd-kit, có hỗ trợ bàn phím), đổi thứ tự, xóa, đặt tên đề, chọn học sinh, Lưu đề (POST /api/exams/compose) → mở /de/$id. Trên điện thoại: khung đề tự ghép là ngăn kéo dưới.
2. /kho-loi: cây chủ đề → kỹ năng → lỗi (label, ví dụ sai có Math, cách nhắc), tìm kiếm, lọc lớp; thêm/xóa lỗi riêng (custom) có nhãn "Của bạn".
3. Chấm từ ảnh trong /de/$id/cham: nút "Chấm từ ảnh" mở hộp thoại tải 1–4 ảnh (kéo thả/chọn file, xem trước, nén ảnh phía client nếu > 2 MB), gọi /photo-grade, điền sẵn kết quả vào các thẻ với nhãn "AI đề xuất" và mức tin cậy; câu tin cậy < 0,6 được làm nổi bật cần xem lại; gia sư vẫn phải bấm Lưu (source=photo).

Kiểm tra: pnpm typecheck, pnpm lint, pnpm build; chế độ mock: ghép đề 5 câu từ ngân hàng cho Gia Hân, thêm 1 lỗi riêng rồi thấy nó xuất hiện ở chip gợi ý khi chấm, chạy chấm từ ảnh với 1 ảnh bất kỳ; chụp ảnh màn hình vào docs/screenshots/step14-*.png, tự xem lại và chỉnh.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 14), commit "step-14: ngân hàng câu hỏi, kho lỗi, chấm từ ảnh".
```

**Nhật ký bước 14** – hoàn thành ngày 2026-12-22 · model: Claude Opus 5.6 · effort: high (theo kế hoạch)
- Đã làm:
  - `/ngan-hang`: tìm và lọc theo lớp, mức, loại, kỹ năng; danh sách cuộn ảo, tải thêm khi gần cuối. "Đề tự ghép" là tờ đề: kéo thả bằng chuột hoặc bàn phím, đổi thứ tự, bỏ câu, đặt tên, chọn học sinh, lưu rồi mở đề. Trên điện thoại là ngăn kéo dưới.
  - `/kho-loi`: cây chủ đề → kỹ năng → lỗi kèm ví dụ sai và cách nhắc; tìm, lọc lớp; thêm, xóa lỗi riêng có nhãn "Của bạn".
  - Chấm từ ảnh ở `/de/$id/cham`: chọn hoặc thả 1–4 ảnh, xem trước, nén ảnh trên 2 MB ngay trên máy, điền sẵn kết quả với nhãn "AI đề xuất" và độ tin cậy; dưới 60% thì tô vàng. Gia sư bấm Lưu mới ghi, `source = photo`.
  - `searchItems` trong `@dvs/core`: tìm không dấu dùng chung cho ngân hàng (API) và kho lỗi.
- File/thư mục chính: `apps/web/src/features/{bank,error-library,grading}/`, `apps/web/src/components/{GradeChips.tsx,skills/SkillOptions.tsx,ui/bottom-sheet.tsx,ui/search-input.tsx}`, `apps/web/src/lib/{dnd,useDebounced,useMediaQuery}.ts`, `packages/core/src/search.ts`, `apps/api/src/services/bank.ts`, `packages/shared/src/schemas/responses.ts`.
- Phiên bản thư viện mới cài: `@dnd-kit/dom@0.5.4`, `@tanstack/react-virtual@3.15.4`.
- Kiểm tra đã chạy: `pnpm test` → 70 file, 711 test ✔ · `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm mock:validate` ✔ · độ phủ `packages/core` 99,6% · Playwright (ngoài repo, chế độ mock, CSDL tạm), 390 và 1280 px, sáng và tối: ghép đề 5 câu cho Gia Hân, thêm lỗi riêng rồi thấy ở chip khi chấm, chấm từ ảnh (ảnh 14,8 MB nén còn khoảng 0,6 MB cho cả hai ảnh gửi đi), không tràn ngang, console sạch · 34 ảnh ở `docs/screenshots/step14-*.png`.
- Khác với kế hoạch / quyết định quan trọng:
  - Bấm "Thêm" thì câu trắc nghiệm đứng trước tự luận; kéo thả thì đặt đâu cũng được.
  - AI không ghi đè câu gia sư đã chấm trong lượt này. Câu AI không chắc được tô vàng và có liên kết "Xem lại câu …", nhưng không chặn nút Lưu.
  - Lời AI viết cho câu đúng hoặc bỏ trống chỉ để đọc, không lưu thành ghi chú của gia sư.
  - Ở chế độ mock, hộp thoại ghi rõ kết quả là ví dụ, không đọc từ ảnh thật.
  - Tìm kiếm ưu tiên khớp cả cụm, không có mới khớp từng từ. Trước đó (API bước 9) gõ "tỉ lệ thức" ra cả câu về biểu thức số hữu tỉ.
  - Xóa `components/layout/ComingSoon.tsx`: trang chờ tạm từ bước 10, không còn nơi nào dùng. Câu đọc cho trình đọc màn hình khi kéo thả ở trang sửa đề (bước 12) đổi sang tiếng Việt.
- Lỗi đã sửa sau khi tự thử và sau rà soát (một agent): con trỏ nằm trên tờ đề thì không cuộn được trang; thêm lỗi xong trang nhảy về đầu, trên điện thoại lỗi mới bị thanh đầu trang che; focus mất khi đóng hộp thoại ảnh và khi thả câu bằng bàn phím; câu thêm trong lúc đang lưu bị mất; từ khóa quá 200 ký tự báo lỗi tải; Esc khi đang kéo đóng luôn ngăn kéo; thả ảnh trượt ra ngoài làm mất trang đang chấm; URL ảnh không được giải phóng khi rời trang giữa lúc nén (chỉ kiểm tra bằng đọc mã).
- Tồn đọng: xem mục Vấn đề tồn đọng (chấm ảnh với AI thật, lỗi riêng trùng tên).
- Commit: `step-14: ngân hàng câu hỏi, kho lỗi, chấm từ ảnh` (xem `git log`)

---

<a id="buoc-15"></a>

## Bước 15 – Kiểm thử E2E, hoàn thiện, production build, README
**Model:** Sonnet · **Effort:** high

```text
Bạn đang làm BƯỚC 15 trong docs/PROGRESS.md. Đọc CLAUDE.md, docs/04-san-pham-hoan-thien.md (toàn bộ), docs/01 §7, docs/02 §8–§9.

1. Playwright (thư mục e2e/, chạy ở chế độ mock với AI_FORCE_MOCK=true, DB tạm, tự khởi động server): kịch bản demo 5 phút ở docs/04 §4 thành test; thêm test điện thoại (viewport 390×844) cho luồng chấm bài; test trang công khai không lộ dữ liệu (R6). Script pnpm test:e2e.
2. Khả dụng: chạy kiểm tra a11y tự động (@axe-core/playwright) trên các trang chính, sửa mọi lỗi mức serious/critical.
3. Hiệu năng: tách code theo route (lazy), kiểm tra kích thước bundle, preload font; trang đầu tải nhanh.
4. Production: apps/api phục vụ apps/web/dist (SPA fallback trừ /api), pnpm build && pnpm start chạy trên một cổng; (tùy chọn) Dockerfile nhiều tầng + .dockerignore + hướng dẫn volume data/.
5. Rà lại mọi thông báo lỗi tiếng Việt, trạng thái rỗng/tải/lỗi ở mọi trang.
6. README.md đầy đủ: giới thiệu, ảnh chụp màn hình (chụp lại các trang chính ở trạng thái đẹp nhất vào docs/screenshots/final-*.png), tính năng, cách chạy (có/không có API key, chọn provider), lệnh, cấu trúc repo, công nghệ, liên kết docs/.
7. Chạy toàn bộ: pnpm lint, pnpm typecheck, pnpm test, pnpm test:e2e, pnpm build; thử lại từ máy "sạch": xóa node_modules và DB, cài lại theo README.
Khi xong: cập nhật docs/PROGRESS.md (✅ + Nhật ký bước 15), commit "step-15: kiểm thử e2e, hoàn thiện, production".
```

**Nhật ký bước 15** – hoàn thành ngày 2026-12-22 · model: Claude Sonnet 5.6 · effort: high
- Đã làm:
  - Playwright (`e2e/`, tự khởi động máy chủ production với CSDL tạm và `AI_FORCE_MOCK=true`): kịch bản demo 5 phút, chấm bài 390×844, R6 trang công khai, axe trên các trang/ngăn kéo (sáng, tối, 1280 và 360 px), bản production.
  - Sửa mọi lỗi axe serious/critical: danh sách định nghĩa ở ghi chú, nhãn không khớp chữ hiển thị (thanh công thức, lịch sử đề, logo), tương phản ở nền tối, `h1` cho trang lỗi và không tìm thấy.
  - Production: API phục vụ `apps/web/dist` cùng cổng (SPA fallback, cache, nén, CSP, thẻ Open Graph theo từng phiếu); `TRUST_PROXY` và địa chỉ người gọi cho giới hạn đăng nhập; Dockerfile nhiều tầng + `.dockerignore` (volume `apps/api/data`).
  - Hiệu năng: tách gói `react`, `vendor`; biểu đồ tải khi cần; preload 6 file phông Be Vietnam Pro.
  - Lỗi thật tìm được và sửa: rời trang giữa lúc đọc phản hồi bị báo "sai định dạng"; yêu cầu bị CSRF chặn trả 500 (nay 403 tiếng Việt); web chưa đặt Zod tiếng Việt; lỗi truy vấn CSDL ghi cả giá trị (có thể gồm mã chia sẻ) ra log.
  - README mới kèm 15 ảnh `docs/screenshots/final-*.png` (chụp lại bằng `pnpm --filter @dvs/e2e screenshots`).
- File/thư mục chính: `e2e/`, `apps/api/src/{web.ts,index.ts,lib/clientIp.ts,lib/errors.ts}`, `packages/core/src/public-report.ts`, `apps/web/vite.config.ts`, `apps/web/src/lib/zodSetup.ts`, `Dockerfile`, `.dockerignore`, `README.md`.
- Phiên bản thư viện quan trọng: @playwright/test@1.66.1, @axe-core/playwright@4.14.1; `tsx` chuyển sang `dependencies` của `apps/api` (bản production chạy bằng nó).
- Kiểm tra đã chạy (sau khi xóa `node_modules`, bản build, CSDL rồi cài lại): `pnpm install` → `db:migrate && db:seed` ✔ · dev và `pnpm build && pnpm start` phản hồi đúng ✔ · `pnpm lint` ✔ · `pnpm typecheck` ✔ · `pnpm test` → 75 file, 746 test ✔ · `pnpm coverage` → `packages/core` 99,64% câu lệnh, 97,32% nhánh ✔ · `pnpm mock:validate` ✔ · `pnpm test:e2e` → 19/19 ✔. Docker: `docker build` và chạy thử (migration, đăng nhập demo, seed, phiếu công khai) ✔, trước khi review sửa thêm `.dockerignore` và mã API, chưa build lại.
- Số liệu: gói chính từ 567 kB (182 kB nén) còn 94 kB (32 kB nén) + `react` 218 kB (68) + `vendor` 216 kB (66); `MathText` 263 kB (78) và biểu đồ 446 kB (125) chỉ tải khi cần; CSS chính 80 kB (15). Trang đăng nhập đạt ngưỡng test < 2 s (đo trên localhost).
- Khác với kế hoạch / quyết định quan trọng:
  - `BETTER_AUTH_URL` không còn bắt buộc, để trống = `http://localhost:PORT`.
  - Khi thử chế độ dev, cổng 5173 đang bị dự án khác dùng nên web chạy ở cổng 5180.
  - Một lượt review bằng agent: 1 HIGH (sau proxy mọi người chung hạn mức đăng nhập), 2 MEDIUM, 3 LOW, đã sửa hết.
- Tồn đọng: xem mục Vấn đề tồn đọng (tài khoản demo khi công khai, trình duyệt khác Chromium, `og:image`).
- Commit: `step-15: kiểm thử e2e, hoàn thiện, production` (xem `git log`)

---

<a id="buoc-16"></a>

## Bước 16 – Rà soát cuối theo đặc tả
**Model:** Opus · **Effort:** xhigh

```text
Bạn đang làm BƯỚC 16 (bước cuối) trong docs/PROGRESS.md. Đọc CLAUDE.md, toàn bộ docs/ và nhật ký các bước trước.

Thực hiện rà soát độc lập như một reviewer khó tính:
1. Đối chiếu từng tính năng F01–F16, từng quy tắc R1–R8, từng yêu cầu phi chức năng (docs/01 §7) và checklist "Định nghĩa hoàn thành" (docs/04 §6) với mã nguồn và ứng dụng đang chạy. Lập bảng: mục – đạt/chưa đạt – bằng chứng (file, test, ảnh chụp).
2. Bảo mật: tìm mọi chỗ có thể lộ API key, thiếu kiểm tra tutorId, SVG/HTML chưa làm sạch, upload không giới hạn kích thước/kiểu, trang công khai lộ dữ liệu.
3. Chất lượng dữ liệu mẫu: lấy ngẫu nhiên 40 câu trong mock-data, giải độc lập, báo cáo và sửa câu sai.
4. Trải nghiệm: chạy kịch bản demo docs/04 §4 ở 390 px và 1280 px, chụp ảnh, ghi các điểm còn thô và sửa những điểm sửa được trong phạm vi nhỏ.
5. Nếu có API key trong .env: chạy thử soạn đề, kiểm tra chéo, phân tích, báo cáo với provider thật; ghi nhận chất lượng và thời gian (không ghi key).
6. Sửa mọi lỗi tìm được (ưu tiên lỗi nghiêm trọng), chạy lại toàn bộ kiểm tra.
7. Ghi kết quả rà soát vào docs/REVIEW.md (bảng đối chiếu, lỗi đã sửa, hạn chế còn lại, hướng phát triển).
Khi xong: cập nhật docs/PROGRESS.md (✅ bước 16, Nhật ký, đổi các bước còn tồn đọng thành ⚠️ nếu có), commit "step-16: rà soát cuối".
```

**Nhật ký bước 16:** _(Claude Code điền)_

---

## Vấn đề tồn đọng (Claude Code cập nhật khi phát hiện)
- [Bước 5 – đã xử lý] Ràng buộc JSON Schema mà structured output không hỗ trợ: dùng schema "dây" (`packages/ai/src/wire.ts`: `items` thành mảng, `skillId`/`questionId` thành enum, bỏ `sourceId`), SDK Claude tự chuyển ràng buộc thừa vào `description`, schema cho Gemini được lọc theo tập từ khóa hỗ trợ; kết quả luôn `parse` lại bằng schema chuẩn.
- [Bước 5 → khi có key] Chưa chạy thử với API thật (máy chưa có key). Cần chạy `pnpm ai:smoke` với `ANTHROPIC_API_KEY` và với `GEMINI_API_KEY` để xác nhận: structured output đi cùng `thinking: adaptive` (soạn kỹ), Gemini nhận được `responseJsonSchema` có `anyOf`/`enum`. `thinkingLevel` chỉ có ở Gemini 3; nếu đặt `GEMINI_MODEL` là dòng 2.5 thì "soạn kỹ" có thể bị từ chối.
- [Bước 7 – đã xử lý ở bước 9: API tra hình theo `sourceId` khi lưu đề] `GeneratedQuestion` chưa có trường hình. Câu mẫu có `figureId` thì API cần tra hình theo `sourceId` (hoặc thêm `figureSvg` vào kết quả mock) khi lưu đề. `drawFigure` ở mock tìm hình theo nội dung đề.
- [Bước 6 – đã xử lý] Cả `g7.bieu-thuc-dai-so` và `g7.da-thuc-mot-bien` trong `FOCUS_TOPIC_IDS` đều đã có 20 câu.
- [Bước 8 → trước khi dùng thật] Bước 8 đã giải lại cả kho và sửa 60 câu, nhưng người rà soát vẫn là model AI và nhìn thấy sẵn đáp án trong lúc rà. Cần một người dạy Toán xem lại, ưu tiên câu Khó và câu có hình.
- [Bước 9 – đã xử lý] `recentQuestions` nhận tối đa `RECENT_QUESTIONS_MAX` = 30 câu; API phải cắt danh sách trước khi gọi lớp AI, nếu không đầu vào bị từ chối.
- [Bước 8 – đã xử lý] Fixture phân tích/báo cáo/chấm ảnh/lý do soạn đề đã đủ số lượng (30/30/9/19). Biến `{buoc}` không được hỗ trợ vì kết quả chấm không ghi bước sai; ví dụ trong docs/05 §5 đã đổi theo.
- [Bước 9 – đã xử lý] Khi gọi lớp AI, API cần: truyền `recentQuestions` (mới nhất trước, kèm `sourceId`) và `SolveQuestion.sourceId`; lưu `sourceId` vào `questions.sourceQuestionId`; ghi `ai_usage` từ `result.usage`, và từ `error.usage` khi lỗi; đổi `AiError.code` sang mã HTTP (rate_limited → 429, auth → 502/503, aborted → 499…). Đầu vào sai schema ở lớp AI trả `AiError('unknown', 'Dữ liệu gửi cho AI không hợp lệ.')`.
- [Bước 9 – đã xử lý] Lệch `null`/`undefined` giữa CSDL và schema (đã xử lý với `Student` vì mọi trường nullable đều khai báo `.nullable()`): khi đọc `exams`, `questions`, `question_results`, `custom_errors`… tầng repository phải đổi `null` → `undefined` cho các trường `.optional()` (customTopic, focusText, requestText, figureSvg, verifyAiAnswer, note, chosenOption, errorId, tip, wrongExample) trước khi `parse`.
- [Bước 4/13 – đã xử lý: API ở bước 9 bằng `callName`, gợi ý ở ô tên trong form học sinh ở bước 11] `buildReportSummary` dùng `student.name` làm `displayName` (R6: chỉ tên gọi, không họ tên đầy đủ) mà không tự đoán tên gọi từ họ tên. Form học sinh nên ghi rõ ô tên là "tên gọi" (ví dụ Minh An), và API không gửi họ tên đầy đủ cho nhà cung cấp AI.
- [Bước 9 – đã xử lý ở bước 10] Xưng hô mặc định của gia sư (F16) lưu ở `user.address_term`, sửa trong Cài đặt; `POST /students/:id/reports` không gửi `addressTerm` thì dùng giá trị này.
- [Bước 10 – đã xử lý ở bước 11 bằng `useGenerateExam`] `readSSE` báo lỗi qua `onError`, không qua TanStack Query, nên 401 lúc soạn đề chưa tự chuyển về trang đăng nhập. Nên bọc lượt soạn trong `useMutation` và ném lại lỗi từ `onError`.
- [Bước 10 – đã xử lý ở bước 15] Gói JS chính quá 500 kB: đã tách, gói lớn nhất tải ở trang đầu còn 218 kB; trang đăng nhập đạt < 2 s trên localhost. Chưa đo trên mạng chậm hay máy yếu.
- [Bước 11] Đang điền yêu cầu soạn đề mà chuyển sang tab khác thì mất phần đã điền. Nếu gia sư thấy phiền thì lưu nháp theo học sinh.
- [Bước 11 – đã xử lý ở bước 15] Tab Tổng quan trên điện thoại: thứ tự trong DOM nay trùng thứ tự đang thấy.
- [Bước 10] `turbo run dev` không chuyển biến môi trường đặt ở dòng lệnh (ví dụ `DATABASE_URL=… pnpm dev`) xuống API; cần đặt trong `.env`.
- [Bước 9 – đã xử lý ở bước 12] Giao diện chấm cần xử lý `regradeNeeded` (đề đã chấm bị sửa nội dung), `analysisError` (mời bấm "Phân tích lại") và 409 `grading_changed` (tải lại đề).
- [Bước 12] Sửa đáp án câu tự luận sau khi đã chấm thì chỉ có thông báo lúc lưu, không có dải nhắc ở trang đề và trang kết quả như câu trắc nghiệm. Muốn có thì API phải lưu cờ "cần chấm lại".
- [Bước 12 – đã xử lý ở bước 13 bằng `errorId`] Lịch sử trong bản đồ kỹ năng chỉ trả `note`, không trả nhãn lỗi đã gắn khi chấm. Muốn hiện nguyên nhân sai thì thêm nhãn lỗi vào API.
- [Bước 9 – đã xử lý ở bước 13] Trước khi chia sẻ báo cáo, giao diện cần cho gia sư xem, sửa hoặc ẩn phần `plan`, vì phần này do AI viết từ dữ liệu có ghi chú hồ sơ.
- [Bước 13 – đã xử lý ở bước 15] Máy chủ chèn `og:title`/`og:description` theo từng phiếu. Còn thiếu `og:image`, cần tên miền thật.
- [Bước 13] Ẩn kế hoạch rồi lưu là xóa hẳn khỏi báo cáo (giao diện có báo trước). Muốn bật lại được thì API phải lưu riêng cờ ẩn/hiện.
- [Bước 14 → khi có key] Chấm từ ảnh mới thử ở chế độ mock. Cần thử với ảnh vở thật để biết AI đọc chữ viết tay đúng tới đâu và ngưỡng 60% có hợp lý không.
- [Bước 14] Thêm hai lỗi riêng cùng tên trong một kỹ năng thì cả hai đều hiện ở chip gợi ý; API chưa chặn trùng.
- [Bước 9 → trước khi triển khai công khai] Giới hạn R7 tính theo tài khoản mà ai cũng đăng ký được, nên cần thêm trần lượt gọi AI cho toàn hệ thống.
- [Bước 9] Công thức soạn bằng Equation của Word (OMML) không được trích ra khi tải file docx; đề có nhiều công thức nên tải lên dạng PDF hoặc ảnh.
- [Bước 9] `pnpm audit --prod` báo 1 lỗ hổng mức trung bình ở esbuild, đi theo drizzle-kit.
- [Bước 15 → trước khi triển khai công khai] Nút "Dùng thử" mở cho mọi người (chung một tài khoản demo, gọi được AI thật nếu có key) và `db:seed` tạo liên kết phiếu cố định `demo-gia-han`. Cần biến tắt demo hoặc chặn AI thật cho tài khoản demo.
- [Bước 15] E2E và kiểm tra khả dụng mới chạy trên Chromium, bằng công cụ tự động; chưa thử Firefox, Safari, trình đọc màn hình thật.
- [Bước 15] `TRUST_PROXY` chỉ tính một lớp proxy; có thêm CDN phía trước thì hạn mức đăng nhập tính theo địa chỉ của CDN.
- [Sau bước 15] Đã thêm `DATABASE_AUTH_TOKEN` để dùng CSDL rời trên Turso (hướng dẫn ở README). Đã chạy migration, seed và thử xóa dây chuyền trên database Turso thật ✔; chưa thử toàn bộ ứng dụng với Turso. Ảnh tải lên vẫn nằm trên ổ đĩa máy chủ.
- [Sau bước 15] Đã thêm `AI_UNLIMITED_EMAILS` (tài khoản không giới hạn lượt AI). Ứng dụng không xác minh email nên phải đăng ký các tài khoản đó trước khi điền biến; vẫn chưa có trần lượt AI cho toàn hệ thống.

## MẪU NHẬT KÝ (Claude Code dùng mẫu này cho mỗi bước)
```markdown
**Nhật ký bước N** – hoàn thành ngày YYYY-MM-DD · model: <tên model thực tế> · effort: <mức>
- Đã làm: <3–8 gạch đầu dòng ngắn>
- File/thư mục chính: <đường dẫn>
- Phiên bản thư viện quan trọng (nếu mới cài): <tên@phiên bản>
- Kiểm tra đã chạy: <lệnh> → <kết quả>
- Số liệu: <ví dụ số test, số câu mock, số kỹ năng…>
- Khác với kế hoạch / quyết định quan trọng: <nếu có>
- Tồn đọng: <nếu có, đồng thời thêm vào mục Vấn đề tồn đọng>
- Commit: <hash ngắn> step-NN: …
```
