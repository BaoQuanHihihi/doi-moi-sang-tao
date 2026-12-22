import { defineConfig, devices } from '@playwright/test'
import { BASE_URL } from './env'

export default defineConfig({
  testDir: './tests',
  // Mọi test dùng chung một máy chủ và một tài khoản demo, nên chạy lần lượt.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 800 },
    baseURL: BASE_URL,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'tsx server.ts',
    url: `${BASE_URL}/api/health`,
    // Luôn khởi động máy chủ riêng: dùng lại máy chủ đang mở là ghi vào dữ liệu thật.
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
    stdout: 'pipe',
  },
})
