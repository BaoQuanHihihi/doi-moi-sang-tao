/** Dữ liệu demo (docs/04 §3): seed idempotent, chỉ đụng tài khoản demo, đúng tình huống từng em. */
import { attemptsFromGradedExams, computeSkillMap } from '@dvs/core'
import { SkillMapSchema, type SkillStatus } from '@dvs/shared'
import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import * as schema from './db/schema'
import { DEMO_NAME, ensureDemoUser } from './services/demo'
import { resetDemoData } from './services/demoData'
import { createTestServer, type TestServer } from './testing'

const NOW = Date.UTC(2026, 11, 22, 3)
const TABLES = [
  schema.students,
  schema.exams,
  schema.questions,
  schema.gradings,
  schema.questionResults,
  schema.analyses,
  schema.verifications,
  schema.reports,
] as const

let server: TestServer
let demoId: string

beforeAll(async () => {
  server = await createTestServer()
  demoId = await ensureDemoUser(server.runtime.auth, server.env.betterAuthSecret)
})
beforeEach(async () => {
  await resetDemoData(server.runtime.db, demoId, NOW)
})
afterAll(() => server.close())

test('đăng nhập demo không lưu địa chỉ IP do người gọi tự đặt', async () => {
  const { db } = server.runtime
  await db.delete(schema.session)
  const response = await server.app.request('/api/demo/login', {
    method: 'POST',
    headers: { origin: 'http://localhost:5173', 'x-dvs-client-ip': '1.2.3.4' },
  })
  expect(response.status).toBe(200)
  const rows = await db.select().from(schema.session)
  expect(rows.map((row) => row.ipAddress)).not.toContain('1.2.3.4')
})

const snapshot = () => Promise.all(TABLES.map((table) => server.runtime.db.select().from(table)))

/** Trạng thái kỹ năng của một em, tính từ CSDL bằng đúng hàm của @dvs/core. */
async function skillStates(studentId: string): Promise<SkillStatus[]> {
  const { db } = server.runtime
  const exams = await db.select().from(schema.exams).where(eq(schema.exams.studentId, studentId))
  const graded = await Promise.all(
    exams.map(async (exam) => {
      const [grading] = await db
        .select()
        .from(schema.gradings)
        .where(eq(schema.gradings.examId, exam.id))
      if (!grading) return []
      const questions = await db
        .select()
        .from(schema.questions)
        .where(eq(schema.questions.examId, exam.id))
      const results = await db
        .select()
        .from(schema.questionResults)
        .where(eq(schema.questionResults.gradingId, grading.id))
      return [
        {
          exam: { id: exam.id, title: exam.title, questions },
          grading: {
            gradedAt: grading.gradedAt,
            results: results.map(({ questionId, status }) => ({ questionId, status })),
          },
        },
      ]
    }),
  )
  return [...computeSkillMap(attemptsFromGradedExams(graded.flat())).values()].map(
    (entry) => entry.status,
  )
}

describe('nội dung demo', () => {
  test('Minh An có kỹ năng đang hổng và đang lấp', async () => {
    const states = await skillStates('demo-minh-an')
    expect(states).toContain('gap')
    expect(states).toContain('filling')
  })

  test('Gia Hân có kỹ năng đã lấp và một báo cáo đang chia sẻ, tin nhắn đủ ngắn', async () => {
    expect(await skillStates('demo-gia-han')).toContain('filled')
    const reports = await server.runtime.db.select().from(schema.reports)
    expect(reports).toHaveLength(1)
    expect(reports[0]).toMatchObject({
      studentId: 'demo-gia-han',
      shareToken: 'demo-gia-han',
      revokedAt: null,
    })
    expect(reports[0]?.message.length).toBeLessThanOrEqual(900)
  })

  test('Quốc Bảo có đúng một đề chưa chấm, trong đó đúng một câu lệch đáp án', async () => {
    const { db } = server.runtime
    const exams = await db
      .select()
      .from(schema.exams)
      .where(eq(schema.exams.studentId, 'demo-quoc-bao'))
    const graded = new Set((await db.select().from(schema.gradings)).map((row) => row.examId))
    const ungraded = exams.filter((exam) => !graded.has(exam.id))
    expect(ungraded).toHaveLength(1)
    const examIds = new Set(exams.map((exam) => exam.id))
    const mismatches = (await db.select().from(schema.questions)).filter(
      (question) => examIds.has(question.examId) && question.verifyStatus === 'mismatch',
    )
    expect(mismatches).toHaveLength(1)
    expect(mismatches[0]?.examId).toBe(ungraded[0]?.id)
    expect(mismatches[0]?.verifyAiAnswer).toBeTruthy()
  })

  test('mọi mốc thời gian đều ở quá khứ', async () => {
    const { db } = server.runtime
    const times = [
      ...(await db.select().from(schema.exams)).map((row) => row.createdAt),
      ...(await db.select().from(schema.gradings)).map((row) => row.gradedAt),
      ...(await db.select().from(schema.reports)).map((row) => row.createdAt),
    ]
    expect(Math.max(...times)).toBeLessThan(NOW)
  })
})

describe('resetDemoData', () => {
  test('chạy lại cho kết quả y hệt, dọn sạch thứ người dùng demo đã thêm', async () => {
    const before = await snapshot()
    const guest = server.session()
    await guest.post('/api/demo/login')
    const added = await guest.post('/api/students', { name: 'Em thử', grade: 8 })
    expect(added.status).toBe(201)
    await resetDemoData(server.runtime.db, demoId, NOW)
    expect(await snapshot()).toEqual(before)
  })

  test('không đụng gia sư khác; giữ nguyên lượt dùng AI của tài khoản demo (R7)', async () => {
    const { db } = server.runtime
    const tutor = server.session()
    const signUp = await tutor.signUp('khac@example.com')
    const otherId = ((await signUp.json()) as { user: { id: string } }).user.id
    await tutor.post('/api/students', { name: 'Em của gia sư khác', grade: 7 })
    const own = () => db.select().from(schema.students).where(eq(schema.students.tutorId, otherId))
    const studentsBefore = await own()
    const usageBefore = await db.select().from(schema.aiUsage)

    await resetDemoData(db, demoId, NOW)

    expect(studentsBefore).toHaveLength(1)
    expect(await own()).toEqual(studentsBefore)
    expect(await db.select().from(schema.aiUsage)).toEqual(usageBefore)
  })
})

describe('POST /api/demo/reset', () => {
  test('trả lại tên và xưng hô mặc định của tài khoản demo', async () => {
    const guest = server.session()
    await guest.post('/api/demo/login')
    await guest.post('/api/auth/update-user', { name: 'Tên lạ', addressTerm: 'anh' })
    await guest.post('/api/demo/reset')
    const session = await (await guest.get('/api/auth/get-session')).json()
    expect(session).toMatchObject({ user: { name: DEMO_NAME, addressTerm: 'cô' } })
  })

  test('chưa đăng nhập → 401', async () => {
    expect((await server.session().post('/api/demo/reset')).status).toBe(401)
  })

  test('tài khoản thường → 403, dữ liệu không đổi', async () => {
    const tutor = server.session()
    await tutor.signUp('thuong@example.com')
    const before = await snapshot()
    const res = await tutor.post('/api/demo/reset')
    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({ error: { code: 'forbidden' } })
    expect(await snapshot()).toEqual(before)
  })

  test('tài khoản demo → 200, khôi phục học sinh đã xóa', async () => {
    const guest = server.session()
    await guest.post('/api/demo/login')
    expect((await guest.delete('/api/students/demo-minh-an')).status).toBeLessThan(300)
    const res = await guest.post('/api/demo/reset')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, students: 3, exams: 7, reports: 1 })
    expect((await guest.get('/api/students/demo-minh-an')).status).toBe(200)
  })
})

test('lịch sử trong bản đồ kỹ năng kèm ghi chú và lỗi đã gắn khi chấm', async () => {
  const session = server.session()
  await session.post('/api/demo/login')
  const map = SkillMapSchema.parse(
    await (await session.get('/api/students/demo-minh-an/skill-map')).json(),
  )
  const history = map.topics.flatMap((topic) => topic.skills).flatMap((skill) => skill.history)
  expect(history).toContainEqual(
    expect.objectContaining({
      status: 'wrong',
      note: 'Em cộng cả cơ số, câu a ra 6 mũ 6',
      errorId: 'g6.luy-thua.err.cong-ca-co-so',
    }),
  )
})
