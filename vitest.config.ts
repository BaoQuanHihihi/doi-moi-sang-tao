import { defineConfig } from 'vitest/config'

// Mỗi thư mục trong apps/* và packages/* là một project; chỉ cần thêm file *.test.ts.
export default defineConfig({
  test: {
    projects: ['apps/*', 'packages/*'],
    passWithNoTests: true,
    // `pnpm coverage` chỉ đo packages/core (logic thuần, yêu cầu ≥ 90% dòng).
    // Glob tính theo thư mục của project đang chạy (packages/core), không phải thư mục gốc repo.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['**/*.test.ts', 'src/testing.ts', 'src/index.ts'],
      reporter: ['text', 'html'],
      thresholds: { lines: 90, statements: 90, functions: 90, branches: 85 },
    },
  },
})
