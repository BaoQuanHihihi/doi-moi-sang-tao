# Đề Vừa Sức

Ứng dụng web giúp gia sư dạy kèm Toán THCS (lớp 6–9) nắm lỗ hổng kiến thức của từng học sinh, soạn đề luyện vừa sức bằng AI, chấm nhanh, theo dõi bản đồ lỗ hổng kỹ năng và gửi báo cáo tiến bộ cho phụ huynh.

> Trạng thái: đang xây dựng theo từng bước, xem [docs/PROGRESS.md](docs/PROGRESS.md). Hiện mới có khung monorepo, chưa có tính năng.

## Yêu cầu

- Node.js ≥ 24 (xem `.nvmrc`)
- pnpm 10 (bật bằng `corepack enable`)

## Chạy thử

```bash
pnpm install
cp .env.example .env   # tùy chọn; không có API key vẫn chạy ở chế độ dữ liệu mẫu
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:8787 (kiểm tra: `curl http://localhost:8787/api/health`)

## Lệnh thường dùng

| Lệnh | Việc làm |
|---|---|
| `pnpm dev` | Chạy song song API và web |
| `pnpm build` | Build toàn bộ |
| `pnpm start` | Chạy API ở chế độ production |
| `pnpm typecheck` | Kiểm tra kiểu TypeScript |
| `pnpm lint` | Biome (lint + kiểm tra định dạng) |
| `pnpm format` | Biome tự sửa định dạng và lỗi lint an toàn |
| `pnpm test` | Vitest cho mọi package |

## Cấu trúc

```
apps/api        Hono (REST + SSE)
apps/web        React 19 + Vite + Tailwind CSS v4
packages/shared       Schema Zod và type dùng chung
packages/curriculum   Chương trình Toán 6–9, kỹ năng, kho lỗi
packages/core         Logic nghiệp vụ thuần
packages/ai           Lớp nhà cung cấp AI (Claude, Gemini, mock)
packages/mock-data    Dữ liệu giả cho chế độ không có API key
```

## Tài liệu

Đặc tả, kiến trúc, thiết kế giao diện và kế hoạch triển khai nằm trong [docs/](docs/README.md).
