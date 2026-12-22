/** Chụp ảnh các trang chính vào docs/screenshots/final-*.png (dùng cho README). Không phải test. */
import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  testDir: './screenshots',
  testMatch: '*.shots.ts',
  reporter: 'list',
})
