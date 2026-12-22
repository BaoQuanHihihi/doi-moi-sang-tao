/** Bản production: một cổng cho cả web và API (docs/02 §9), trang đầu tải dưới 2 giây (docs/01 §7). */
import { expect, signInFreshDemo, test } from './support'

/** docs/01 §7. */
const FIRST_LOAD_MAX_MS = 2000

test.describe('máy chủ', () => {
  test('đường dẫn của ứng dụng trả index.html, /api không khớp trả JSON 404', async ({
    request,
  }) => {
    const page = await request.get('/hoc-sinh/bat-ky/ban-do')
    expect(page.status()).toBe(200)
    expect(page.headers()['content-type']).toContain('text/html')
    expect(page.headers()['content-security-policy']).toContain("default-src 'self'")

    const missing = await request.get('/api/khong-co')
    expect(missing.status()).toBe(404)
    expect(await missing.json()).toMatchObject({ error: { code: 'not_found' } })

    expect((await request.get('/assets/khong-co.js')).status()).toBe(404)
  })

  test('mã đã đóng gói được nén và giữ cache lâu', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const script = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1]
    expect(script).toBeTruthy()
    const response = await request.get(script ?? '', { headers: { 'accept-encoding': 'gzip' } })
    expect(response.headers()['content-encoding']).toBe('gzip')
    expect(response.headers()['cache-control']).toContain('immutable')
  })
})

test('trang đầu hiện ra dưới 2 giây, phông chữ chính được tải sớm', async ({ page }) => {
  await page.goto('/dang-nhap')
  await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible()
  const elapsed = await page.evaluate(() => performance.now())
  expect(elapsed).toBeLessThan(FIRST_LOAD_MAX_MS)
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(6)
  // Biểu đồ và công thức là hai thư viện nặng nhất, trang đăng nhập không được tải chúng.
  const scripts = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => entry.name),
  )
  expect(scripts.filter((name) => /ProgressChart|MathText/.test(name))).toEqual([])
})

test.describe('điện thoại', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('hồ sơ học sinh: thứ tự đọc bằng bàn phím trùng thứ tự đang thấy', async ({
    page,
    context,
  }) => {
    await signInFreshDemo(context.request)
    await page.goto('/hoc-sinh/demo-minh-an')
    await expect(page.getByRole('heading', { name: 'Ghi chú về em' })).toBeVisible()
    const sections = page.getByRole('heading', { level: 2 })
    const inDocument = await sections.allTextContents()
    const tops = await sections.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().top),
    )
    expect(inDocument[0]).toBe('Kỹ năng hổng nhất')
    expect(tops).toEqual([...tops].sort((a, b) => a - b))
  })
})
