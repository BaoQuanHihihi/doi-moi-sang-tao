/** Quy tắc nghiệp vụ R1–R5 ở tầng API. */
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { createTestServer, type TestServer } from '../testing'
import {
  generateBody,
  gradeAll,
  json,
  newExam,
  newStudent,
  questionsOf,
  type Session,
  tutor,
} from './helpers'

let server: TestServer
let session: Session
let studentId: string

beforeAll(async () => {
  server = await createTestServer({ AI_RATE_LIMIT_PER_HOUR: '1000' })
  session = await tutor(server, 'quy-tac@example.com')
  studentId = await newStudent(session)
})
afterAll(() => server.close())

describe('R1 – yêu cầu soạn đề', () => {
  const none = { easy: 0, medium: 0, hard: 0 }

  test.each([
    ['ít hơn 3 câu', { mix: { mcq: { ...none, easy: 2 }, essay: none } }],
    ['nhiều hơn 20 câu', { mix: { mcq: { ...none, easy: 20 }, essay: { ...none, easy: 1 } } }],
    ['không có chủ đề', { topicIds: [] }],
    ['chủ đề của lớp khác', { gradeOfContent: 7 as const }],
    ['kỹ năng ngoài chủ đề', { skillIds: ['g6.so-nguyen.khong-co'] }],
  ])('%s → 400, không mở luồng SSE', async (_name, overrides) => {
    const res = await session.post('/api/exams/generate', generateBody(studentId, overrides))
    expect(res.status).toBe(400)
    expect((await json(res)).error.code).toBe('validation_error')
  })
})

describe('R2 – chỉ chấm khi đủ câu và đủ độ vừa sức', () => {
  test('thiếu một câu → 400 và không lưu gì', async () => {
    const examId = await newExam(session, studentId)
    const [, ...rest] = await questionsOf(session, examId)
    const res = await session.put(`/api/exams/${examId}/grading`, {
      fit: 'ok',
      durationSec: 10,
      results: rest.map(({ id }) => ({ questionId: id, status: 'correct' })),
    })
    expect(res.status).toBe(400)
    const { error } = await json(res)
    expect(error.code).toBe('grading_incomplete')
    expect(error.message).toContain('Còn câu chưa chấm: 1.')
    expect((await json(await session.get(`/api/exams/${examId}`))).grading).toBeNull()
  })

  test('thiếu độ vừa sức → 400', async () => {
    const examId = await newExam(session, studentId)
    const results = (await questionsOf(session, examId)).map(({ id }) => ({
      questionId: id,
      status: 'correct',
    }))
    const res = await session.put(`/api/exams/${examId}/grading`, { durationSec: 1, results })
    expect(res.status).toBe(400)
    expect((await json(res)).error.fields[0].path).toBe('fit')
  })

  test('câu của đề khác hoặc câu chấm hai lần → 400', async () => {
    const examId = await newExam(session, studentId)
    const questions = await questionsOf(session, examId)
    const results = questions.map(({ id }) => ({ questionId: id, status: 'correct' }))
    for (const extra of [{ questionId: 'cau-la', status: 'correct' }, results[0]]) {
      const res = await session.put(`/api/exams/${examId}/grading`, {
        fit: 'ok',
        durationSec: 1,
        results: [...results, extra],
      })
      expect(res.status).toBe(400)
    }
  })

  test('trắc nghiệm: phương án đã khoanh quyết định đúng/sai và gợi ý lỗi từ phương án nhiễu', async () => {
    const examId = await newExam(session, studentId, {
      mix: { mcq: { easy: 4, medium: 4, hard: 2 }, essay: { easy: 0, medium: 0, hard: 0 } },
    })
    const questions = await questionsOf(session, examId)
    const target = questions.find((question) =>
      Object.values(question.distractors ?? {}).some((value) => value?.includes('.err.')),
    )
    const trap = Object.entries(target?.distractors ?? {}).find(([, v]) => v?.includes('.err.'))
    if (!target || !trap) throw new Error('đề mẫu không có phương án gắn mã lỗi')
    const save = async (forTarget: object) => {
      const res = await session.put(`/api/exams/${examId}/grading`, {
        fit: 'ok',
        durationSec: 30,
        results: questions.map(({ id, answer }) =>
          id === target.id
            ? { questionId: id, ...forTarget }
            : { questionId: id, chosenOption: answer },
        ),
      })
      expect(res.status).toBe(200)
      const { results } = await json(res)
      return {
        target: results.find((r: { questionId: string }) => r.questionId === target.id),
        others: results.filter((r: { questionId: string }) => r.questionId !== target.id),
      }
    }
    // Trạng thái client gửi kèm bị bỏ qua khi đã có phương án.
    const suggested = await save({ chosenOption: trap[0], status: 'correct' })
    expect(suggested.target).toMatchObject({ status: 'wrong', errorId: trap[1] })
    expect(suggested.others.every((r: { status: string }) => r.status === 'correct')).toBe(true)
    // Gia sư bỏ gợi ý bằng `errorId: null`.
    const declined = await save({ chosenOption: trap[0], errorId: null })
    expect(declined.target.errorId).toBeUndefined()
  })
})

describe('R3 – sửa đề sau khi kiểm tra chéo', () => {
  test('chỉ câu đổi nội dung thành "đã cũ", kiểm tra lại thì gọi AI', async () => {
    const examId = await newExam(session, studentId)
    await session.post(`/api/exams/${examId}/verify`)
    const [first, second, ...rest] = await questionsOf(session, examId)
    if (!first || !second) throw new Error('đề thiếu câu')

    // Đổi thứ tự và lời giải không làm kết quả kiểm tra cũ đi.
    const reordered = [second, { ...first, solution: 'Lời giải viết lại.' }, ...rest]
    const same = await json(
      await session.put(`/api/exams/${examId}/questions`, { questions: reordered }),
    )
    expect(same.verification.current).toBe(true)
    expect(same.exam.questions.map((q: { id: string }) => q.id)).toEqual(reordered.map((q) => q.id))

    const edited = [second, { ...first, text: `${first.text} (đã sửa)` }, ...rest]
    const res = await session.put(`/api/exams/${examId}/questions`, { questions: edited })
    const body = await json(res)
    expect(body.verification.current).toBe(false)
    expect(body.regradeNeeded).toBe(false)
    const statuses = body.exam.questions.map((q: { verifyStatus: string }) => q.verifyStatus)
    expect(statuses[1]).toBe('stale')
    expect(statuses.filter((status: string) => status === 'stale')).toHaveLength(1)
    expect((await json(await session.post(`/api/exams/${examId}/verify`))).skipped).toBe(false)
    expect((await json(await session.get(`/api/exams/${examId}`))).verification.current).toBe(true)
  })

  test('thêm, xóa câu cập nhật cơ cấu; mã câu của đề khác không bị chiếm', async () => {
    const examId = await newExam(session, studentId)
    const otherId = await newExam(session, studentId)
    const [stolen] = await questionsOf(session, otherId)
    const [, ...kept] = await questionsOf(session, examId)
    const added = { ...kept[0], id: stolen?.id, text: 'Câu gia sư tự viết: $2^3 = ?$' }
    const body = await json(
      await session.put(`/api/exams/${examId}/questions`, { questions: [...kept, added] }),
    )
    expect(body.exam.questions).toHaveLength(4)
    expect(body.exam.questions[3].id).not.toBe(stolen?.id)
    expect((await questionsOf(session, otherId))[0]).toEqual(stolen)
    const { mcq, essay } = body.exam.mix
    const total = [mcq, essay].flatMap((part) => Object.values(part) as number[])
    expect(total.reduce((sum, value) => sum + value, 0)).toBe(4)
  })

  test('sai schema hoặc kỹ năng lạ → 400', async () => {
    const examId = await newExam(session, studentId)
    const questions = await questionsOf(session, examId)
    const put = (list: unknown[]) =>
      session.put(`/api/exams/${examId}/questions`, { questions: list })
    expect((await put(questions.slice(0, 2))).status).toBe(400)
    const [first, ...rest] = questions
    expect((await put([{ ...first, skillId: 'g6.luy-thua.khong-co' }, ...rest])).status).toBe(400)
    expect((await put([{ ...first, choices: ['1', '2'] }, ...rest])).status).toBe(400)
  })

  test('đề đã chấm: sửa nội dung được (báo cần chấm lại), thêm/xóa câu → 409', async () => {
    const examId = await newExam(session, studentId)
    await gradeAll(session, examId, 'correct')
    const questions = await questionsOf(session, examId)
    const put = (list: unknown[]) =>
      session.put(`/api/exams/${examId}/questions`, { questions: list })
    const removed = await put(questions.slice(1))
    expect(removed.status).toBe(409)
    expect((await json(removed)).error.code).toBe('exam_graded')
    const [first, ...rest] = questions
    const edited = await json(await put([{ ...first, text: 'Đề bài đã sửa' }, ...rest]))
    expect(edited.regradeNeeded).toBe(true)
    expect(edited.grading.results).toHaveLength(4)
  })
})

describe('R4 – chấm lại', () => {
  test('thay kết quả, phân tích mới, giữ ngày chấm đầu tiên, bản đồ tính lại', async () => {
    const own = await newStudent(session, 'Bình')
    const examId = await newExam(session, own)
    await gradeAll(session, examId, 'wrong', 'hard')
    const first = await json(await session.get(`/api/exams/${examId}`))
    await gradeAll(session, examId, 'correct', 'easy')
    const second = await json(await session.get(`/api/exams/${examId}`))
    expect(second.grading).toMatchObject({ fit: 'easy', gradedAt: first.grading.gradedAt })
    expect(second.analysis.id).not.toBe(first.analysis.id)
    const map = await json(await session.get(`/api/students/${own}/skill-map`))
    expect(map.summary.counts.gap).toBe(0)
  })

  test('POST /analyze: chưa chấm → 409, đã chấm → bản phân tích mới', async () => {
    const examId = await newExam(session, studentId)
    expect((await session.post(`/api/exams/${examId}/analyze`)).status).toBe(409)
    const { analysis } = await json(await gradeAll(session, examId, 'wrong'))
    const again = await json(await session.post(`/api/exams/${examId}/analyze`))
    expect(again.analysis.id).not.toBe(analysis.id)
  })
})

describe('R5 – gia sư chỉ thấy dữ liệu của mình', () => {
  test('mọi endpoint theo mã trả 404 cho gia sư khác, dữ liệu không đổi', async () => {
    const examId = await newExam(session, studentId)
    await gradeAll(session, examId, 'correct')
    const [question] = await questionsOf(session, examId)
    const report = (await json(await session.post(`/api/students/${studentId}/reports`))).report
    const customError = (
      await json(
        await session.post('/api/errors', { skillId: question?.skillId, label: 'Lỗi riêng' }),
      )
    ).customError
    const snapshot = await json(await session.get(`/api/exams/${examId}`))

    const other = await tutor(server, 'nguoi-khac@example.com')
    const otherStudent = await newStudent(other)
    const photo = new FormData()
    photo.append('images', new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'a.jpg'))
    const results = [{ questionId: question?.id, status: 'wrong' }]
    const exam = `/api/exams/${examId}`
    const student = `/api/students/${studentId}`
    const attempts: [string, Promise<Response>][] = [
      ['suggestion', other.get(`${student}/suggestion`)],
      ['skill-map', other.get(`${student}/skill-map`)],
      ['progress', other.get(`${student}/progress`)],
      ['reports', other.get(`${student}/reports`)],
      ['create report', other.post(`${student}/reports`)],
      ['generate', other.post('/api/exams/generate', generateBody(studentId))],
      ['list exams', other.get(`/api/exams?studentId=${studentId}`)],
      ['exam', other.get(exam)],
      ['patch exam', other.patch(exam, { title: 'Chiếm' })],
      ['delete exam', other.delete(exam)],
      ['put questions', other.put(`${exam}/questions`, { questions: snapshot.exam.questions })],
      ['verify', other.post(`${exam}/verify`)],
      ['figure', other.post(`${exam}/figure/${question?.id}`)],
      ['grading', other.put(`${exam}/grading`, { fit: 'ok', durationSec: 1, results })],
      ['analyze', other.post(`${exam}/analyze`)],
      ['photo-grade', other.upload(`${exam}/photo-grade`, photo)],
      ['patch report', other.patch(`/api/reports/${report.id}`, { share: true })],
      ['delete error', other.delete(`/api/errors/${customError.id}`)],
      [
        'compose câu của người khác',
        other.post('/api/exams/compose', {
          studentId: otherStudent,
          title: 'Đề ghép',
          questionIds: snapshot.exam.questions.map((q: { id: string }) => q.id),
        }),
      ],
    ]
    for (const [name, attempt] of attempts) {
      expect((await attempt).status, name).toBe(404)
    }
    expect((await json(await other.get('/api/exams'))).exams).toEqual([])
    expect((await json(await other.get('/api/bank'))).total).toBe(0)
    expect((await json(await other.get('/api/errors'))).custom).toEqual([])
    expect((await json(await other.get('/api/dashboard'))).stats.studentCount).toBe(1)
    expect(await json(await session.get(exam))).toEqual(snapshot)
  })

  test('chưa đăng nhập → 401 ở mọi nhóm endpoint', async () => {
    const guest = server.session()
    for (const path of ['exams', 'bank', 'errors', 'dashboard', 'usage', `exams/x`]) {
      expect((await guest.get(`/api/${path}`)).status, path).toBe(401)
    }
    expect((await guest.post('/api/exams/generate', generateBody('x'))).status).toBe(401)
    expect((await guest.upload('/api/uploads', new FormData())).status).toBe(401)
    expect((await guest.patch('/api/reports/x', { share: true })).status).toBe(401)
  })
})
