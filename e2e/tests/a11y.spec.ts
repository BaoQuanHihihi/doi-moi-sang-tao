/**
 * Khả dụng (docs/01 §7): axe trên mọi trang chính ở hai chế độ sáng/tối, máy tính và điện thoại 360 px;
 * không còn lỗi mức serious hoặc critical, không trang nào phải cuộn ngang.
 */
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, horizontalOverflow, signInFreshDemo, test } from './support'

interface Screen {
  name: string
  path: string
  /** Chờ phần nội dung thật hiện ra (không phải khung chờ). */
  ready: (page: Page) => Promise<void>
}

const heading = (name: string | RegExp) => (page: Page) =>
  expect(page.getByRole('heading', { name }).first()).toBeVisible()

const GUEST_SCREENS: Screen[] = [
  { name: 'đăng nhập', path: '/dang-nhap', ready: heading('Đăng nhập') },
  { name: 'đăng ký', path: '/dang-ky', ready: heading('Tạo tài khoản') },
  { name: 'phiếu liên lạc', path: '/bao-cao/demo-gia-han', ready: heading('Phiếu liên lạc') },
  {
    name: 'phiếu đã thu hồi',
    path: '/bao-cao/khong-co-phieu-nay',
    ready: heading('Phiếu liên lạc này không mở được'),
  },
]

const STUDENT = '/hoc-sinh/demo-minh-an'

const APP_SCREENS: Screen[] = [
  { name: 'tổng quan', path: '/', ready: heading('Cần chú ý') },
  { name: 'danh sách học sinh', path: '/hoc-sinh', ready: heading('Minh An') },
  { name: 'hồ sơ', path: STUDENT, ready: heading('Ghi chú về em') },
  { name: 'soạn đề', path: `${STUDENT}/soan-de`, ready: heading('Bản xem trước') },
  { name: 'lịch sử đề', path: `${STUDENT}/lich-su`, ready: heading('Minh An') },
  { name: 'bản đồ lỗ hổng', path: `${STUDENT}/ban-do`, ready: heading(/Lũy thừa/) },
  {
    name: 'báo cáo',
    path: '/hoc-sinh/demo-gia-han/bao-cao',
    ready: heading('Số liệu để đối chiếu'),
  },
  { name: 'đề', path: '/de/demo-quoc-bao-2', ready: heading('Phần I. Trắc nghiệm') },
  { name: 'chấm bài', path: '/de/demo-quoc-bao-2/cham', ready: heading(/^Chấm bài của/) },
  { name: 'kết quả', path: '/de/demo-minh-an-2/ket-qua', ready: heading('Điểm') },
  {
    name: 'ngân hàng',
    path: '/ngan-hang',
    ready: (page) => expect(page.getByRole('article').first()).toBeVisible(),
  },
  { name: 'kho lỗi', path: '/kho-loi', ready: heading(/^Tập hợp/) },
  { name: 'cài đặt', path: '/cai-dat', ready: heading('Chế độ AI') },
  { name: 'không tìm thấy', path: '/khong-co-trang-nay', ready: heading(/Không có trang này/) },
]

/** Ngăn kéo và hộp thoại chỉ xuất hiện sau khi bấm. */
const OVERLAYS: (Screen & { open: (page: Page) => Promise<void> })[] = [
  {
    name: 'ngăn thêm học sinh',
    path: '/hoc-sinh',
    ready: heading('Minh An'),
    open: (page) => page.getByRole('button', { name: 'Thêm học sinh' }).click(),
  },
  {
    name: 'ngăn lịch sử kỹ năng',
    path: `${STUDENT}/ban-do`,
    ready: heading(/Lũy thừa/),
    open: (page) =>
      page.getByRole('button', { name: /^Nhân hai lũy thừa cùng cơ số Đang hổng/ }).click(),
  },
  {
    name: 'ngăn sửa câu hỏi',
    path: '/de/demo-quoc-bao-2',
    ready: heading('Phần I. Trắc nghiệm'),
    open: async (page) => {
      await page.getByRole('button', { name: 'Sửa đề' }).click()
      await page.getByRole('button', { name: /^Sửa câu 1/ }).click()
    },
  },
  {
    name: 'hộp thoại chấm từ ảnh',
    path: '/de/demo-quoc-bao-2/cham',
    ready: heading(/^Chấm bài của/),
    open: (page) => page.getByRole('button', { name: 'Chấm từ ảnh' }).click(),
  },
  {
    name: 'thêm lỗi riêng',
    path: '/kho-loi',
    ready: heading(/^Tập hợp/),
    open: (page) => page.getByRole('button', { name: 'Thêm lỗi riêng', exact: true }).click(),
  },
  {
    name: 'tìm học sinh',
    path: '/',
    ready: heading('Cần chú ý'),
    open: (page) => page.getByRole('button', { name: 'Tìm học sinh' }).click(),
  },
]

/** Chờ hết hiệu ứng mờ dần, nếu không axe đo độ tương phản của chữ đang hiện dở. */
const settle = async (page: Page) => {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) => animation.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY,
        )
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )
}

async function seriousViolations(page: Page, name: string): Promise<string[]> {
  await settle(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(
      ({ id, impact, help, nodes }) =>
        `[${name}] ${impact} ${id}: ${help} → ${nodes
          .slice(0, 4)
          .map((node) => `${node.target.join(' ')} {${node.any[0]?.message ?? ''}}`)
          .join(' | ')}`,
    )
}

const VARIANTS = [
  { label: 'máy tính, nền sáng', theme: 'light', viewport: { width: 1280, height: 800 } },
  { label: 'máy tính, nền tối', theme: 'dark', viewport: { width: 1280, height: 800 } },
  { label: 'điện thoại 360 px, nền sáng', theme: 'light', viewport: { width: 360, height: 780 } },
  { label: 'điện thoại 360 px, nền tối', theme: 'dark', viewport: { width: 360, height: 780 } },
] as const

for (const { label, theme, viewport } of VARIANTS) {
  test.describe(label, () => {
    test.use({ viewport, reducedMotion: 'reduce', allowFailedRequests: true })

    test.beforeEach(async ({ context }) => {
      await context.addInitScript((value) => {
        // Script cũng chạy trong tài liệu trống, nơi không được đụng tới localStorage.
        try {
          localStorage.setItem('dvs-theme', value)
        } catch {}
      }, theme)
    })

    async function check(page: Page, screens: Screen[]): Promise<string[]> {
      const problems: string[] = []
      for (const screen of screens) {
        await page.goto(screen.path)
        await screen.ready(page)
        problems.push(...(await seriousViolations(page, screen.name)))
        const overflow = await horizontalOverflow(page)
        if (overflow > 0) problems.push(`[${screen.name}] tràn ngang ${overflow}px`)
      }
      return problems
    }

    test('trang khách và phiếu phụ huynh', async ({ page }) => {
      expect(await check(page, GUEST_SCREENS)).toEqual([])
    })

    test('các trang của gia sư', async ({ page, context }) => {
      test.slow()
      await signInFreshDemo(context.request)
      expect(await check(page, APP_SCREENS)).toEqual([])
    })

    test('ngăn kéo và hộp thoại', async ({ page, context }) => {
      await signInFreshDemo(context.request)
      const problems: string[] = []
      for (const overlay of OVERLAYS) {
        await page.goto(overlay.path)
        await overlay.ready(page)
        await overlay.open(page)
        await expect(page.getByRole('dialog').first()).toBeVisible()
        problems.push(...(await seriousViolations(page, overlay.name)))
      }
      expect(problems).toEqual([])
    })
  })
}
