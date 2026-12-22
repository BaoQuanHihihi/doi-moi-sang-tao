/** R6: trang công khai chỉ có tên gọi và số liệu học tập, không lộ gì khác của gia sư hay học sinh. */
import type { APIRequestContext } from '@playwright/test'
import { expect, ORIGIN, ok, signInFreshDemo, test } from './support'

test.use({ allowFailedRequests: true })

/** Mỗi chuỗi "mật" là một chỗ dữ liệu có thể lọt ra; không chuỗi nào được xuất hiện ở trang công khai. */
const SECRET = {
  familyName: 'Nguyễn Trần',
  level: 'MAT-HOC-LUC giữa kỳ 3 điểm',
  mistake: 'MAT-LOI hay quên dấu',
  attitude: 'MAT-THAI-DO hay nói chuyện riêng',
  goal: 'MAT-MUC-TIEU gia đình ly thân',
  gradingNote: 'MAT-GHI-CHU-CHAM con khóc',
}

const PUBLIC_KEYS = [
  'accuracyEnd',
  'accuracyStart',
  'createdAt',
  'displayName',
  'examCount',
  'filledSkills',
  'gapSkills',
  'grade',
  'message',
  'periodEnd',
  'periodStart',
  'plan',
  'practicingSkills',
  'skillCounts',
]

async function createSharedReport(request: APIRequestContext) {
  const post = (url: string, data: unknown) => request.post(url, { data, headers: ORIGIN })
  const { student } = await ok<{ student: { id: string } }>(
    await post('/api/students', {
      name: `${SECRET.familyName} Kim Chi`,
      grade: 6,
      notes: {
        level: SECRET.level,
        commonMistakes: SECRET.mistake,
        attitude: SECRET.attitude,
        goal: SECRET.goal,
      },
    }),
  )
  // Sự kiện SSE: chờ hết luồng rồi lấy mã đề trong sự kiện `done`.
  const stream = await (
    await post('/api/exams/generate', {
      studentId: student.id,
      kind: 'diagnostic',
      gradeOfContent: 6,
      topicIds: ['g6.luy-thua'],
      mix: { mcq: { easy: 2, medium: 2, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } },
    })
  ).text()
  const examId = /"examId":"([^"]+)"/.exec(stream)?.[1]
  if (!examId) throw new Error(`Soạn đề không xong: ${stream}`)

  const { exam } = await ok<{ exam: { questions: { id: string }[] } }>(
    await request.get(`/api/exams/${examId}`),
  )
  const { questions } = exam
  await ok(
    await request.put(`/api/exams/${examId}/grading`, {
      headers: ORIGIN,
      data: {
        fit: 'ok',
        durationSec: 60,
        results: questions.map(({ id }) => ({
          questionId: id,
          status: 'wrong',
          chosenOption: 'A',
          note: SECRET.gradingNote,
        })),
      },
    }),
  )
  const { report } = await ok<{ report: { id: string } }>(
    await post(`/api/students/${student.id}/reports`, {}),
  )
  const shared = await ok<{ report: { shareToken: string } }>(
    await request.patch(`/api/reports/${report.id}`, { headers: ORIGIN, data: { share: true } }),
  )
  return { token: shared.report.shareToken, studentId: student.id, examId, reportId: report.id }
}

test('trang công khai không lộ dữ liệu, thu hồi là hết xem', async ({ context, browser }) => {
  await signInFreshDemo(context.request)
  const created = await createSharedReport(context.request)
  expect(created.token.length).toBeGreaterThanOrEqual(24)
  const forbidden = [
    ...Object.values(SECRET),
    'demo@devuasuc.vn',
    'Cô Thu Hà',
    created.studentId,
    created.examId,
    created.reportId,
  ]
  const expectClean = (text: string, where: string) => {
    for (const value of forbidden) expect(text, `${where} lộ "${value}"`).not.toContain(value)
  }

  const parent = await browser.newContext()
  const errors: string[] = []
  parent.on('weberror', (error) => errors.push(String(error.error())))

  const response = await parent.request.get(`/api/public/reports/${created.token}`)
  const body = await ok<{ report: Record<string, unknown> }>(response)
  expect(Object.keys(body)).toEqual(['report'])
  expect(Object.keys(body.report).sort()).toEqual(PUBLIC_KEYS)
  expect(body.report.displayName).toBe('Kim Chi')
  expectClean(JSON.stringify(body), 'API công khai')
  expect(response.headers()['cache-control']).toBe('no-store')

  // HTML máy chủ trả về (thứ Zalo đọc) có thẻ xem trước đúng phiếu và cũng sạch.
  const html = await (await parent.request.get(`/bao-cao/${created.token}`)).text()
  expect(html).toContain('<meta property="og:title" content="Phiếu liên lạc môn Toán của Kim Chi"')
  expectClean(html, 'HTML máy chủ')

  const phone = await parent.newPage()
  await phone.goto(`/bao-cao/${created.token}`)
  await expect(phone.getByRole('heading', { name: 'Phiếu liên lạc' })).toBeVisible()
  expectClean(await phone.content(), 'trang đã vẽ')

  for (const path of ['/api/students', `/api/students/${created.studentId}`, '/api/dashboard']) {
    expect((await parent.request.get(path)).status(), path).toBe(401)
  }

  await ok(
    await context.request.patch(`/api/reports/${created.reportId}`, {
      headers: ORIGIN,
      data: { revoke: true },
    }),
  )
  expect((await parent.request.get(`/api/public/reports/${created.token}`)).status()).toBe(404)
  await phone.reload()
  await expect(phone.getByRole('heading', { name: 'Phiếu liên lạc' })).toBeHidden()
  await expect(
    phone.getByRole('heading', { name: 'Phiếu liên lạc này không mở được' }),
  ).toBeVisible()
  expect(errors).toEqual([])
  await parent.close()
})
