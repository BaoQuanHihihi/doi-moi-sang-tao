/** Tiện ích cho test API nghiệp vụ: đọc JSON/SSE và tạo nhanh học sinh, đề, kết quả chấm. */
import { GenerateEventSchema, type GenerateExamRequestInput, type Question } from '@dvs/shared'
import { expect } from 'vitest'
import type { TestServer } from '../testing'

export type Session = ReturnType<TestServer['session']>

/** Đọc JSON của phản hồi; kiểu lỏng vì test chỉ cần truy cập nhanh các trường để so sánh. */
export async function json(response: Response) {
  // biome-ignore lint/suspicious/noExplicitAny: kiểu lỏng có chủ đích trong test, kết quả luôn được expect() kiểm tra
  return (await response.json()) as Record<string, any>
}

export async function readEvents(response: Response) {
  const text = await response.text()
  return text
    .split('\n\n')
    .filter(Boolean)
    .map((block) => {
      const lines = block.split('\n')
      const data = lines.find((line) => line.startsWith('data: '))?.slice('data: '.length) ?? ''
      const event = GenerateEventSchema.parse(JSON.parse(data))
      expect(lines).toContain(`event: ${event.type}`)
      return event
    })
}

export const MIX = {
  mcq: { easy: 1, medium: 1, hard: 0 },
  essay: { easy: 1, medium: 1, hard: 0 },
}

export async function newStudent(session: Session, name = 'Nguyễn Minh Khôi'): Promise<string> {
  const response = await session.post('/api/students', {
    name,
    grade: 6,
    notes: { level: 'GHI-CHU-BI-MAT: đang học trung bình' },
  })
  expect(response.status).toBe(201)
  return (await json(response)).student.id
}

export function generateBody(
  studentId: string,
  overrides: Partial<GenerateExamRequestInput> = {},
): GenerateExamRequestInput {
  return {
    studentId,
    kind: 'practice',
    gradeOfContent: 6,
    topicIds: ['g6.luy-thua'],
    mix: MIX,
    ...overrides,
  }
}

export async function newExam(
  session: Session,
  studentId: string,
  overrides: Partial<GenerateExamRequestInput> = {},
): Promise<string> {
  const response = await session.post('/api/exams/generate', generateBody(studentId, overrides))
  const last = (await readEvents(response)).at(-1)
  if (last?.type !== 'done') throw new Error(`Không soạn được đề: ${JSON.stringify(last)}`)
  return last.examId
}

export async function questionsOf(session: Session, examId: string): Promise<Question[]> {
  return (await json(await session.get(`/api/exams/${examId}`))).exam.questions
}

/** Chấm mọi câu cùng một trạng thái. */
export async function gradeAll(
  session: Session,
  examId: string,
  status: 'correct' | 'wrong' | 'skipped',
  fit: 'easy' | 'ok' | 'hard' = 'ok',
) {
  const questions = await questionsOf(session, examId)
  return session.put(`/api/exams/${examId}/grading`, {
    fit,
    durationSec: 72,
    results: questions.map(({ id }) => ({ questionId: id, status })),
  })
}

export async function tutor(server: TestServer, email: string): Promise<Session> {
  const session = server.session()
  expect((await session.signUp(email)).status).toBe(200)
  return session
}
