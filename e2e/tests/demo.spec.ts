/** Kịch bản demo 5 phút (docs/04 §4), bấm đúng như khi thuyết trình. */
import { expect, horizontalOverflow, signInFreshDemo, test } from './support'

const SKILL = 'Nhân hai lũy thừa cùng cơ số'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

test('kịch bản demo 5 phút', async ({ page, context, browser }) => {
  await signInFreshDemo(context.request)
  await context.clearCookies()

  await test.step('1. Trang đăng nhập, dùng thử với dữ liệu mẫu', async () => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/dang-nhap$/)
    await page.getByRole('button', { name: 'Dùng thử với dữ liệu mẫu' }).click()
    await expect(page.getByRole('heading', { name: 'Tổng quan' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Chế độ AI: Dữ liệu mẫu' })).toBeVisible()
  })

  await test.step('2. Tổng quan: Minh An cần chú ý', async () => {
    const attention = page.getByRole('region', { name: 'Cần chú ý' })
    await expect(attention.getByRole('link', { name: 'Minh An', exact: true })).toBeVisible()
    await expect(attention).toContainText('quá khó')
    await attention.getByRole('link', { name: 'Minh An', exact: true }).click()
  })

  await test.step('3. Bản đồ lỗ hổng: kỹ năng đang hổng và lịch sử sai', async () => {
    await page.getByRole('link', { name: 'Bản đồ lỗ hổng' }).click()
    const cell = page.getByRole('button', { name: new RegExp(`^${SKILL} Đang hổng`) })
    await cell.click()
    const drawer = page.getByRole('dialog', { name: SKILL })
    await expect(drawer).toContainText('Em cộng cả cơ số')
    await drawer.getByRole('button', { name: 'Đóng' }).click()
    await expect(drawer).toBeHidden()
  })

  await test.step('4. Soạn đề lấp lỗ hổng, các câu hiện dần', async () => {
    await page.getByRole('link', { name: 'Soạn đề lấp lỗ hổng' }).click()
    const preview = page.getByRole('region', { name: 'Bản xem trước' })
    await expect(preview.getByRole('heading', { name: 'Vì sao đề này?' })).toBeVisible()
    await expect(preview).toContainText('quá khó')
    await expect(preview).toContainText('Giảm câu khó')
    await preview.getByRole('button', { name: 'Soạn đề', exact: true }).click()
    await expect(page.getByText(/Đã xong \d+\/\d+ câu/).first()).toBeVisible()
    await expect(page).toHaveURL(/\/de\/[\w-]+$/, { timeout: 30_000 })
  })

  await test.step('5. Đề: công thức, kiểm tra đáp án, in A4', async () => {
    const paper = page.getByRole('article', { name: 'Trang đề' })
    await expect(paper.locator('.katex').first()).toBeVisible()
    await expect(page.locator('.katex-error')).toHaveCount(0)

    await page.getByRole('button', { name: 'Kiểm tra đáp án' }).click()
    await expect(page.getByText(/Kiểm tra ngày .*: \d+ câu khớp\./)).toBeVisible()
    await expect(paper.getByRole('img', { name: /không khớp|lệch/i })).toHaveCount(0)

    // Không mở được hộp thoại in trong test: ghi lại lời gọi rồi tự dựng bản in A4.
    await page.evaluate(() => {
      window.print = () => {
        document.body.dataset.printed = 'yes'
      }
    })
    await page.getByRole('button', { name: 'In đề' }).click()
    await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByRole('region', { name: 'Công cụ của đề' })).toBeHidden()
    const pdf = await page.pdf({ preferCSSPageSize: true })
    const pageCount = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0
    expect(pageCount, 'đề 8 câu in gọn trong 2 trang A4').toBeGreaterThan(0)
    expect(pageCount).toBeLessThanOrEqual(2)
    await page.emulateMedia({ media: 'screen' })
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  })

  await test.step('6. Chấm bài đề của Quốc Bảo, có gợi ý nguyên nhân sai', async () => {
    await page
      .getByRole('link', { name: /Tổng quan/ })
      .first()
      .click()
    await page.getByRole('link', { name: /^Chấm bài: Luyện tập: Hệ phương trình/ }).click()
    await expect(page.getByRole('heading', { name: 'Chấm bài của Quốc Bảo' })).toBeVisible()

    for (let number = 1; number <= 8; number++) {
      const card = page.getByRole('listitem', { name: `Câu ${number}`, exact: true })
      const choices = card.getByRole('group', { name: 'Em khoanh' })
      if ((await choices.count()) > 0) {
        await choices.getByRole('button', { name: 'B', exact: true }).click()
      } else {
        await card.getByRole('button', { name: 'Đúng', exact: true }).click()
      }
    }
    // Câu 2 khoanh B là sai: app gợi ý đúng nguyên nhân từ phương án nhiễu.
    await expect(page.getByRole('listitem', { name: 'Câu 2', exact: true })).toContainText(
      /dấu khi trừ .*vế theo vế/i,
    )
    const save = page.getByRole('button', { name: 'Lưu kết quả' })
    await expect(save).toBeDisabled()
    await page.getByRole('radio', { name: 'Vừa sức' }).click()
    await save.click()
    await expect(page).toHaveURL(/\/ket-qua$/)
    const review = page.getByRole('region', { name: 'Điểm và nhận xét' })
    await expect(review).toContainText('Quốc Bảo làm đúng')
  })

  const shareUrl = await test.step('7a. Báo cáo phụ huynh của Gia Hân', async () => {
    await page.goto('/hoc-sinh/demo-gia-han/bao-cao')
    const message = page.getByRole('textbox', { name: 'Nội dung tin nhắn' })
    await expect(message).toHaveValue(/Gia Hân/)
    await page.getByRole('button', { name: 'Tạo báo cáo' }).click()
    // Báo cáo mới chưa chia sẻ nên có nút tạo liên kết.
    await page.getByRole('button', { name: 'Tạo liên kết chia sẻ' }).click()
    await page.getByRole('button', { name: 'Sao chép tin nhắn' }).click()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toBe(await message.inputValue())
    return page.getByRole('textbox', { name: 'Liên kết cho phụ huynh' }).inputValue()
  })

  await test.step('7b. Phụ huynh mở liên kết trong cửa sổ ẩn danh', async () => {
    const parent = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const phone = await parent.newPage()
    await phone.goto(shareUrl)
    await expect(phone.getByRole('heading', { name: 'Phiếu liên lạc' })).toBeVisible()
    await expect(phone.getByRole('region', { name: 'Lời nhắn của gia sư' })).toContainText(
      'Gia Hân',
    )
    expect(await horizontalOverflow(phone)).toBe(0)
    await parent.close()
  })

  await test.step('8. Ngân hàng câu hỏi: ghép 3 câu thành đề mới', async () => {
    await page.goto('/ngan-hang')
    const bank = page.getByRole('region', { name: 'Danh sách câu hỏi' })
    const paper = page.getByRole('complementary', { name: 'Đề tự ghép' })
    const picked = paper.getByRole('list', { name: 'Các câu trong đề' }).getByRole('listitem')
    await bank.getByRole('button', { name: 'Thêm', exact: true }).first().click()
    await bank.getByRole('button', { name: 'Thêm', exact: true }).first().click()

    // Câu thứ ba kéo bằng chuột sang tờ đề.
    const handle = bank
      .locator('article', { has: page.getByRole('button', { name: 'Thêm', exact: true }) })
      .first()
      .getByRole('button', { name: 'Kéo câu này sang đề' })
    const from = await handle.boundingBox()
    const to = await picked.last().boundingBox()
    if (!from || !to) throw new Error('Không thấy tay kéo hoặc tờ đề')
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(to.x + to.width / 2, to.y + to.height - 4, { steps: 20 })
    await page.mouse.up()
    await expect(picked.filter({ has: page.getByRole('button', { name: /^Bỏ câu/ }) })).toHaveCount(
      3,
    )

    await paper.getByRole('combobox', { name: 'Họ tên:' }).selectOption({ label: 'Gia Hân' })
    await paper.getByRole('textbox', { name: 'Tên đề' }).fill('Đề ghép khi thuyết trình')
    await paper.getByRole('button', { name: 'Lưu đề' }).click()
    await expect(page).toHaveURL(/\/de\/[\w-]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Đề ghép khi thuyết trình')
  })
})
