import { defineConfig } from 'drizzle-kit'

// Chỉ dùng để sinh migration (`pnpm db:generate`); việc áp dụng do src/db/migrate.ts đảm nhiệm.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/schema.ts',
  out: './drizzle',
})
