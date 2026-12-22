# syntax=docker/dockerfile:1
# Đề Vừa Sức: một container phục vụ cả web lẫn API trên cổng 8787. Cách chạy ở README.md.

FROM node:24-slim AS base
WORKDIR /app
RUN corepack enable

# Tầng dựng: cần đủ devDependencies để build web.
FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile && pnpm build

# Tầng chạy: chỉ phụ thuộc lúc chạy của API (kèm tsx để chạy TypeScript) và bản web đã build.
FROM base AS runtime
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig*.json ./
COPY apps/api apps/api
COPY packages packages
RUN pnpm install --frozen-lockfile --prod --filter "@dvs/api..."
COPY --from=build /app/apps/web/dist apps/web/dist
# CSDL và ảnh tải lên nằm ở đây; gắn volume để không mất khi tạo lại container.
RUN mkdir -p apps/api/data && chown node:node apps/api/data
VOLUME /app/apps/api/data
USER node
WORKDIR /app/apps/api
EXPOSE 8787
# Gọi thẳng node (không qua pnpm) để lúc khởi động không phải tải gì; `exec` để nhận được tín hiệu dừng.
CMD ["sh", "-c", "node --import tsx src/db/migrate.ts && exec node --import tsx src/index.ts"]
