/** Phần dùng chung: `test` tự bắt lỗi console, đăng nhập tài khoản demo và khôi phục dữ liệu mẫu. */
import { type APIRequestContext, test as base, expect, type Page } from '@playwright/test'
import { BASE_URL } from '../env'

export { BASE_URL, expect }

/** API chặn yêu cầu ghi không có Origin (chống CSRF); trình duyệt tự gửi, `request` thì không. */
export const ORIGIN = { origin: BASE_URL }

export interface Options {
  /** Test cố ý gọi địa chỉ lỗi thì trình duyệt tự ghi "Failed to load resource". */
  allowFailedRequests: boolean
}

export const test = base.extend<Options & { consoleErrors: string[] }>({
  allowFailedRequests: [false, { option: true }],
  consoleErrors: [
    async ({ context, allowFailedRequests }, use) => {
      const errors: string[] = []
      context.on('weberror', (error) => errors.push(String(error.error())))
      context.on('console', (message) => {
        if (message.type() !== 'error' && message.type() !== 'warning') return
        // React còn ghi ra lỗi mà trang đã bắt và hiển thị (ví dụ phiếu đã thu hồi).
        if (allowFailedRequests && /^(Failed to load resource|ApiError:)/.test(message.text()))
          return
        errors.push(message.text())
      })
      await use(errors)
      expect(errors, 'trình duyệt không được báo lỗi hay cảnh báo').toEqual([])
    },
    { auto: true },
  ],
})

export async function ok<T = unknown>(response: {
  ok(): boolean
  url(): string
  status(): number
  text(): Promise<string>
  json(): Promise<unknown>
}): Promise<T> {
  if (!response.ok()) {
    throw new Error(`${response.status()} ${response.url()}: ${await response.text()}`)
  }
  return (await response.json()) as T
}

/** Đăng nhập tài khoản demo rồi đưa dữ liệu về như lúc đầu, để các test không phụ thuộc nhau. */
export async function signInFreshDemo(request: APIRequestContext): Promise<void> {
  await ok(await request.post('/api/demo/login', { headers: ORIGIN }))
  await ok(await request.post('/api/demo/reset', { headers: ORIGIN }))
}

/** Số px nội dung tràn khỏi bề ngang màn hình (0 = không phải cuộn ngang). */
export const horizontalOverflow = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
