/** Chấm bài trên điện thoại: gia sư chấm ngay tại bàn học, chỉ chạm. */
import { devices } from '@playwright/test'
import { expect, horizontalOverflow, signInFreshDemo, test } from './support'

/** docs/01 §7: điều khiển cảm ứng ≥ 44 px. */
const TOUCH_MIN = 44

test.use({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  defaultBrowserType: 'chromium',
})

test('chấm bài ở 390×844', async ({ page, context }) => {
  await signInFreshDemo(context.request)
  await page.goto('/')
  await page.getByRole('link', { name: /^Chấm bài: / }).tap()
  await expect(page.getByRole('heading', { name: 'Chấm bài của Quốc Bảo' })).toBeVisible()

  // Màn hình chấm chiếm trọn điện thoại: không còn thanh trên, thanh dưới.
  await expect(page.getByRole('navigation', { name: 'Điều hướng chính' })).toBeHidden()
  expect(await horizontalOverflow(page)).toBe(0)

  const save = page.getByRole('button', { name: 'Lưu kết quả' })
  for (let number = 1; number <= 8; number++) {
    const card = page.getByRole('listitem', { name: `Câu ${number}`, exact: true })
    const choices = card.getByRole('group', { name: 'Em khoanh' })
    const mark =
      (await choices.count()) > 0
        ? choices.getByRole('button', { name: 'A', exact: true })
        : card.getByRole('button', { name: 'Sai', exact: true })
    await mark.tap()
    await expect(mark).toHaveAttribute('aria-pressed', 'true')
    const box = await mark.boundingBox()
    expect(box?.height, `nút chấm câu ${number}`).toBeGreaterThanOrEqual(TOUCH_MIN)
    expect(box?.width, `nút chấm câu ${number}`).toBeGreaterThanOrEqual(TOUCH_MIN)
  }
  await expect(save).toBeDisabled()
  await page.getByRole('radio', { name: 'Vừa sức' }).tap()
  expect(await horizontalOverflow(page)).toBe(0)
  await save.tap()

  await expect(page).toHaveURL(/\/ket-qua$/)
  await expect(page.getByRole('region', { name: 'Điểm và nhận xét' })).toContainText(/\/8\s*đúng/)
  expect(await horizontalOverflow(page)).toBe(0)
})
