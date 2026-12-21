import { defineConfig } from 'vitest/config'

// Mỗi thư mục trong apps/* và packages/* là một project; chỉ cần thêm file *.test.ts.
export default defineConfig({
  test: {
    projects: ['apps/*', 'packages/*'],
    passWithNoTests: true,
  },
})
