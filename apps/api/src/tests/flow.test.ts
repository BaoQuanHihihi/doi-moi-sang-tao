/** Luồng nghiệp vụ đầy đủ ở chế độ mock: từ đăng nhập demo tới thu hồi báo cáo công khai. */
import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { aiUsage, students } from '../db/schema'
import { DEMO_EMAIL } from '../services/demo'
import { createTestServer, type TestServer } from '../testing'
import { generateBody, gradeAll, json, newExam, readEvents, type Session } from './helpers'

let server: TestServer
let demo: Session

beforeAll(async () => {
  server = await createTestServer()
  demo = server.session()
})
afterAll(() => server.close())

test('demo → học sinh → soạn đề → kiểm tra chéo → chấm → bản đồ → báo cáo → chia sẻ → thu hồi', async () => {
  expect((await demo.post('/api/demo/login')).status).toBe(200)
  const created = await demo.post('/api/students', {
    name: 'Nguyễn Minh Khôi',
    grade: 6,
    notes: { level: 'GHI-CHU-BI-MAT học trung bình', goal: 'GHI-CHU-BI-MAT thi giữa kỳ' },
  })
  const studentId: string = (await json(created)).student.id

  // Chưa chấm đề nào: gợi ý đề đầu vào, mọi kỹ năng chưa kiểm tra.
  const suggestion = await json(await demo.get(`/api/students/${studentId}/suggestion`))
  expect(suggestion).toMatchObject({ kind: 'diagnostic', recommendedKind: 'diagnostic', shift: 0 })
  const before = await json(await demo.get(`/api/students/${studentId}/skill-map`))
  expect(before.summary.tested).toBe(0)

  // Soạn đề qua SSE.
  const response = await demo.post('/api/exams/generate', generateBody(studentId))
  expect(response.headers.get('content-type')).toContain('text/event-stream')
  const events = await readEvents(response)
  const progress = events.filter((event) => event.type === 'progress')
  expect(progress.map((event) => event.done)).toEqual([0, 1, 2, 3, 4])
  expect(events.filter((event) => event.type === 'question')).toHaveLength(4)
  const done = events.at(-1)
  if (done?.type !== 'done') throw new Error('thiếu sự kiện done')
  expect(done).toMatchObject({ trimmed: 0, missing: 0 })
  const examUrl = `/api/exams/${done.examId}`

  const detail = await json(await demo.get(examUrl))
  expect(detail).toMatchObject({ grading: null, analysis: null, verification: null })
  expect(detail.exam).toMatchObject({ studentId, kind: 'practice', provider: 'mock' })
  expect(detail.exam.questions).toHaveLength(4)

  // Kiểm tra chéo; lần hai không gọi lại AI vì đề chưa đổi.
  const verified = await json(await demo.post(`${examUrl}/verify`))
  expect(verified.skipped).toBe(false)
  expect(verified.items).toHaveLength(4)
  expect((await json(await demo.post(`${examUrl}/verify`))).skipped).toBe(true)
  expect((await json(await demo.get(examUrl))).verification.current).toBe(true)

  // Chấm sai hết → có phân tích, kỹ năng thành "đang hổng".
  const graded = await gradeAll(demo, done.examId, 'wrong', 'hard')
  expect(graded.status).toBe(200)
  const outcome = await json(graded)
  expect(outcome.analysisError).toBeNull()
  expect(outcome.analysis.overview).toBeTruthy()
  const gapMap = await json(await demo.get(`/api/students/${studentId}/skill-map`))
  expect(gapMap.summary.counts.gap).toBeGreaterThan(0)
  expect(gapMap.summary.counts.gap).toBe(gapMap.summary.tested)

  // Đề hai làm đúng hết → có kỹ năng chuyển sang "đang lấp" hoặc mới; biểu đồ có hai điểm.
  const second = await newExam(demo, studentId)
  expect((await gradeAll(demo, second, 'correct')).status).toBe(200)
  const progressBody = await json(await demo.get(`/api/students/${studentId}/progress`))
  expect(progressBody.points.map((point: { accuracy: number }) => point.accuracy)).toEqual([0, 1])
  const filling = await json(await demo.get(`/api/students/${studentId}/skill-map`))
  expect(filling.summary.counts.filling).toBeGreaterThan(0)

  // Báo cáo → chia sẻ.
  const report = (await json(await demo.post(`/api/students/${studentId}/reports`))).report
  expect(report.summary).toMatchObject({ examCount: 2, accuracyStart: 0, accuracyEnd: 1 })
  expect(report.message.length).toBeLessThanOrEqual(900)
  expect(report.shareToken).toBeNull()
  const shared = (await json(await demo.patch(`/api/reports/${report.id}`, { share: true }))).report
  expect(shared.shareToken).toMatch(/^[\w-]{24}$/)

  // Phụ huynh đọc không cần đăng nhập; không lộ email, ghi chú, họ, mã nội bộ (R6).
  const publicUrl = `/api/public/reports/${shared.shareToken}`
  const opened = await server.app.request(publicUrl)
  expect(opened.status).toBe(200)
  expect(opened.headers.get('cache-control')).toBe('no-store')
  const text = await opened.text()
  expect(JSON.parse(text).report).toMatchObject({ displayName: 'Minh Khôi', examCount: 2 })
  for (const secret of [DEMO_EMAIL, 'GHI-CHU-BI-MAT', 'Nguyễn', studentId, report.id]) {
    expect(text).not.toContain(secret)
  }

  // Thu hồi → 404; chia sẻ lại sinh mã mới, mã cũ vẫn chết.
  await demo.patch(`/api/reports/${report.id}`, { revoke: true })
  expect((await server.app.request(publicUrl)).status).toBe(404)
  const again = (await json(await demo.patch(`/api/reports/${report.id}`, { share: true }))).report
  expect(again.shareToken).not.toBe(shared.shareToken)
  expect((await server.app.request(publicUrl)).status).toBe(404)
  expect((await server.app.request(`/api/public/reports/${again.shareToken}`)).status).toBe(200)

  // Mỗi lượt gọi AI để lại một dòng ai_usage; lượt kiểm tra chéo bị bỏ qua thì không.
  const [student] = await server.runtime.db
    .select()
    .from(students)
    .where(eq(students.id, studentId))
  const usage = await server.runtime.db
    .select()
    .from(aiUsage)
    .where(eq(aiUsage.tutorId, student?.tutorId ?? ''))
  expect(usage.map((row) => row.kind).sort()).toEqual(
    ['analyze', 'analyze', 'generate', 'generate', 'report', 'verify'].sort(),
  )
})
