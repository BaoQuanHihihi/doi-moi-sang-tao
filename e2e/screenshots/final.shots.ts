import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { expect, signInFreshDemo, test } from '../tests/support'

const OUT_DIR = new URL('../../docs/screenshots/', import.meta.url)
const PHONE = { width: 390, height: 844 }

test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Chờ phông và khung xương tải xong rồi chụp. */
async function shoot(page: Page, name: string, fullPage = false): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('[data-slot="skeleton"]')).toHaveCount(0)
  await page.mouse.move(0, 0)
  await page.screenshot({
    path: fileURLToPath(new URL(`final-${name}.png`, OUT_DIR)),
    animations: 'disabled',
    fullPage,
  })
}

async function gradeExam(page: Page): Promise<void> {
  for (let number = 1; number <= 8; number++) {
    const card = page.getByRole('listitem', { name: `Câu ${number}`, exact: true })
    const choices = card.getByRole('group', { name: 'Em khoanh' })
    if ((await choices.count()) > 0) {
      await choices.getByRole('button', { name: 'B', exact: true }).click()
    } else {
      await card.getByRole('button', { name: 'Đúng', exact: true }).click()
    }
  }
}

test('ảnh các trang chính', async ({ page, context }) => {
  await signInFreshDemo(context.request)
  await context.clearCookies()

  await page.goto('/dang-nhap')
  await expect(page.getByRole('button', { name: 'Dùng thử với dữ liệu mẫu' })).toBeVisible()
  await shoot(page, '01-dang-nhap')

  await page.getByRole('button', { name: 'Dùng thử với dữ liệu mẫu' }).click()
  await expect(page.getByRole('region', { name: 'Cần chú ý' })).toBeVisible()
  await shoot(page, '02-tong-quan')

  await page.goto('/hoc-sinh')
  await expect(page.getByRole('link', { name: /Minh An/ }).first()).toBeVisible()
  await shoot(page, '03-hoc-sinh')

  await page.goto('/hoc-sinh/demo-gia-han')
  await expect(page.locator('.recharts-surface').first()).toBeVisible()
  await shoot(page, '04-ho-so')

  await page.goto('/hoc-sinh/demo-minh-an/ban-do')
  await expect(page.getByRole('button', { name: /Đang hổng/ }).first()).toBeVisible()
  await shoot(page, '05-ban-do')

  await page.getByRole('link', { name: 'Soạn đề lấp lỗ hổng' }).click()
  await expect(page.getByRole('heading', { name: 'Vì sao đề này?' })).toBeVisible()
  await shoot(page, '06-soan-de')

  await page
    .getByRole('region', { name: 'Bản xem trước' })
    .getByRole('button', { name: 'Soạn đề', exact: true })
    .click()
  await expect(page).toHaveURL(/\/de\/[\w-]+$/, { timeout: 30_000 })
  await expect(page.locator('.katex').first()).toBeVisible()
  // Thông báo "đã soạn xong" tự tắt; chờ để không che góc đề.
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 })
  await shoot(page, '07-de')

  await page.goto('/')
  await page.getByRole('link', { name: /^Chấm bài: Luyện tập: Hệ phương trình/ }).click()
  await expect(page.getByRole('heading', { name: 'Chấm bài của Quốc Bảo' })).toBeVisible()
  const gradingUrl = page.url()
  await gradeExam(page)
  await page.getByRole('radio', { name: 'Vừa sức' }).click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await shoot(page, '08-cham-bai')

  await page.setViewportSize(PHONE)
  await page.goto(gradingUrl)
  await expect(page.getByRole('heading', { name: 'Chấm bài của Quốc Bảo' })).toBeVisible()
  await gradeExam(page)
  await page.getByRole('radio', { name: 'Vừa sức' }).click()
  await page.getByRole('listitem', { name: 'Câu 2', exact: true }).scrollIntoViewIfNeeded()
  await shoot(page, '09-cham-bai-dien-thoai')
  await page.setViewportSize({ width: 1280, height: 800 })

  await page.goto(gradingUrl)
  await gradeExam(page)
  await page.getByRole('radio', { name: 'Vừa sức' }).click()
  await page.getByRole('button', { name: 'Lưu kết quả' }).click()
  await expect(page.getByRole('region', { name: 'Điểm và nhận xét' })).toBeVisible()
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 })
  await shoot(page, '10-ket-qua')

  await page.goto('/hoc-sinh/demo-gia-han/bao-cao')
  await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toHaveValue(/Gia Hân/)
  await shoot(page, '11-bao-cao')

  await page.goto('/ngan-hang')
  const bank = page.getByRole('region', { name: 'Danh sách câu hỏi' })
  for (let index = 0; index < 2; index++) {
    await bank.getByRole('button', { name: 'Thêm', exact: true }).first().click()
  }
  await shoot(page, '12-ngan-hang')

  await page.goto('/kho-loi')
  await expect(page.getByRole('heading', { name: 'Kho lỗi' })).toBeVisible()
  await shoot(page, '13-kho-loi')

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Cần chú ý' })).toBeVisible()
  await shoot(page, '14-tong-quan-toi')
  await page.emulateMedia({ colorScheme: 'light' })

  await page.setViewportSize(PHONE)
  await page.goto('/bao-cao/demo-gia-han')
  await expect(page.getByRole('heading', { name: 'Phiếu liên lạc' })).toBeVisible()
  await shoot(page, '15-phieu-phu-huynh', true)
})
