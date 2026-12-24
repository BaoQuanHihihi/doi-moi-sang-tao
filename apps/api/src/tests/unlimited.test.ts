/** Tài khoản trong AI_UNLIMITED_EMAILS không bị giới hạn lượt AI (R7); tài khoản khác vẫn bị. */
import { UsageSchema } from '@dvs/shared'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { createTestServer } from '../testing'
import { newExam, newStudent, questionsOf, tutor } from './helpers'

let server: Awaited<ReturnType<typeof createTestServer>>

beforeAll(async () => {
  server = await createTestServer({
    AI_RATE_LIMIT_PER_HOUR: '1',
    AI_UNLIMITED_EMAILS: 'nhom@example.com',
  })
})
afterAll(() => server.close())

/** Soạn một đề (hết lượt duy nhất) rồi gọi AI thêm một lần nữa. */
async function secondCall(email: string) {
  const session = await tutor(server, email)
  const examId = await newExam(session, await newStudent(session))
  expect((await questionsOf(session, examId)).length).toBeGreaterThan(0)
  const response = await session.post(`/api/exams/${examId}/verify`)
  const usage = UsageSchema.parse(await (await session.get('/api/usage')).json())
  return { status: response.status, usage }
}

test('tài khoản thường hết lượt → 429', async () => {
  const { status, usage } = await secondCall('thuong@example.com')
  expect(status).toBe(429)
  expect(usage).toMatchObject({ limit: 1, used: 1, remaining: 0 })
})

test('tài khoản đặc biệt gọi tiếp được, vẫn đếm số lượt đã dùng', async () => {
  const { status, usage } = await secondCall('Nhom@Example.com')
  expect(status).toBe(200)
  expect(usage).toMatchObject({ limit: null, used: 2, remaining: null })
})
