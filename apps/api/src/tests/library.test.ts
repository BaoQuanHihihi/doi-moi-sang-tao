/** File tải lên (F13), chấm từ ảnh (F14), ngân hàng câu hỏi (F11), kho lỗi (F12), tổng quan (F15), báo cáo. */
import { mkdir, readdir, utimes, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createMockProvider } from '@dvs/ai'
import { DashboardSchema } from '@dvs/shared'
import { eq } from 'drizzle-orm'
import { zipSync } from 'fflate'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import { exams, gradings, students, user } from '../db/schema'
import { createAiCalls } from '../services/aiCalls'
import { startOfVietnamWeek } from '../services/dashboard'
import { saveGrading } from '../services/grading'
import { updateReport } from '../services/reports'
import { createTestServer, type TestServer } from '../testing'
import { gradeAll, json, newExam, newStudent, questionsOf, type Session, tutor } from './helpers'

const DAY_MS = 24 * 60 * 60 * 1000
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])

const mock = createMockProvider({ latencyMs: 0 })
const generateExam = vi.fn(mock.generateExam)

let server: TestServer
let session: Session
let demo: Session
let studentId: string

beforeAll(async () => {
  server = await createTestServer(
    { AI_RATE_LIMIT_PER_HOUR: '1000' },
    { ai: { ...mock, generateExam } },
  )
  session = await tutor(server, 'thu-vien@example.com')
  studentId = await newStudent(session)
  demo = server.session()
  await demo.post('/api/demo/login')
})
afterAll(() => server.close())

function form(field: string, ...files: File[]): FormData {
  const data = new FormData()
  for (const file of files) data.append(field, file)
  return data
}
const upload = (file: File) => session.upload('/api/uploads', form('file', file))

/** PDF tối thiểu có `pages` trang trắng. */
function pdf(pages: number): Uint8Array<ArrayBuffer> {
  const kids = Array.from({ length: pages }, (_, index) => `${index + 3} 0 R`).join(' ')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages} /Kids [${kids}] >>`,
    ...Array.from(
      { length: pages },
      () => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>',
    ),
  ]
  const body = objects.map((object, index) => `${index + 1} 0 obj\n${object}\nendobj\n`).join('')
  return new TextEncoder().encode(
    `%PDF-1.4\n${body}trailer\n<< /Root 1 0 R /Size ${objects.length + 1} >>\n%%EOF`,
  )
}

function docx(text: string): Uint8Array<ArrayBuffer> {
  const encode = (value: string) => new TextEncoder().encode(value)
  const types = 'http://schemas.openxmlformats.org/package/2006/content-types'
  const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships'
  const office =
    'http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument'
  const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  return new Uint8Array(
    zipSync({
      '[Content_Types].xml': encode(
        `<Types xmlns="${types}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
      ),
      '_rels/.rels': encode(
        `<Relationships xmlns="${relationships}"><Relationship Id="r1" Type="${office}" Target="word/document.xml"/></Relationships>`,
      ),
      'word/document.xml': encode(
        `<w:document xmlns:w="${word}"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`,
      ),
    }),
  )
}

describe('POST /api/uploads', () => {
  test('nhận ảnh, PDF, Word; soạn đề nhận đúng nội dung và lưu tên file', async () => {
    const image = await json(await upload(new File([PNG], 'mau.png')))
    const document = await json(await upload(new File([pdf(2)], 'mau.pdf')))
    const word = await json(await upload(new File([docx('Câu 1. Tính nhanh.')], 'mau.docx')))
    expect(image).toMatchObject({ kind: 'image', name: 'mau.png' })
    expect(document).toMatchObject({ kind: 'pdf', pages: 2 })
    expect(word).toMatchObject({ kind: 'docx', chars: 18 })

    const fileIds = [image.fileId, document.fileId, word.fileId]
    const examId = await newExam(session, studentId, { fileIds })
    const attachments = generateExam.mock.lastCall?.[0].attachments ?? []
    expect(attachments.map((file) => file.kind)).toEqual(['image', 'pdf', 'text'])
    expect(attachments[2]).toMatchObject({ text: 'Câu 1. Tính nhanh.' })
    const { exam } = await json(await session.get(`/api/exams/${examId}`))
    expect(exam.attachments).toEqual(['mau.png', 'mau.pdf', 'mau.docx'])
  })

  test.each([
    ['file lạ đội lốt ảnh', () => new File(['<script>'], 'anh.png')],
    ['PDF quá 10 trang', () => new File([pdf(11)], 'dai.pdf')],
    ['PDF hỏng', () => new File(['%PDF-1.4 hỏng'], 'hong.pdf')],
    ['zip không phải Word', () => new File([zipSync({ a: new Uint8Array(1) }).slice()], 'a.docx')],
    ['Word không có chữ', () => new File([docx('')], 'rong.docx')],
    ['Word nén bom', () => new File([docx('<w:r/>'.repeat(500_000)).slice()], 'bom.docx')],
    ['ảnh quá 5 MB', () => new File([PNG, new Uint8Array(5 * 1024 * 1024)], 'to.png')],
  ])('%s → 422 "attachment"', async (_name, file) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await upload(file())
    log.mockRestore()
    expect(res.status).toBe(422)
    expect((await json(res)).error.code).toBe('attachment')
  })

  test('mỗi gia sư chỉ giữ 30 file mới nhất; file quá 7 ngày của người khác cũng bị dọn', async () => {
    const root = server.runtime.uploadsDir
    const stale = join(root, 'gia-su-bo-khong')
    await mkdir(stale, { recursive: true })
    await writeFile(join(stale, 'cu.bin'), 'x')
    const old = new Date(Date.now() - 8 * DAY_MS)
    await utimes(join(stale, 'cu.bin'), old, old)
    const own = await tutor(server, 'nhieu-file@example.com')
    for (let index = 0; index < 32; index += 1) {
      const res = await own.upload('/api/uploads', form('file', new File([PNG], 'a.png')))
      expect(res.status).toBe(201)
    }
    expect(await readdir(stale)).toEqual([])
    const [row] = await server.runtime.db
      .select()
      .from(user)
      .where(eq(user.email, 'nhieu-file@example.com'))
    expect(await readdir(join(root, row?.id ?? ''))).toHaveLength(60)
  })

  test('thiếu file → 400', async () => {
    expect((await session.upload('/api/uploads', new FormData())).status).toBe(400)
  })

  test('file của gia sư khác không dùng được; mã file không thể là đường dẫn', async () => {
    const { fileId } = await json(await upload(new File([PNG], 'rieng.png')))
    const other = await tutor(server, 'muon-file@example.com')
    const otherStudent = await newStudent(other)
    const attempt = (id: string) =>
      other.post('/api/exams/generate', {
        studentId: otherStudent,
        kind: 'practice',
        gradeOfContent: 6,
        topicIds: ['g6.luy-thua'],
        mix: { mcq: { easy: 3, medium: 0, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } },
        fileIds: [id],
      })
    expect((await attempt(fileId)).status).toBe(422)
    expect((await attempt(`../${fileId}`)).status).toBe(400)
  })
})

describe('POST /api/exams/:id/photo-grade', () => {
  test('trả đề xuất cho từng câu, không lưu kết quả chấm', async () => {
    const examId = await newExam(session, studentId)
    const files = [new File([PNG], '1.png'), new File([PNG], '2.png')]
    const res = await session.upload(`/api/exams/${examId}/photo-grade`, form('images', ...files))
    expect(res.status).toBe(200)
    const ids = (await questionsOf(session, examId)).map((question) => question.id)
    const { items } = await json(res)
    expect(items.map((item: { questionId: string }) => item.questionId)).toEqual(ids)
    expect((await json(await session.get(`/api/exams/${examId}`))).grading).toBeNull()
  })

  test('không có ảnh, quá 4 ảnh → 400; không phải ảnh → 422', async () => {
    const examId = await newExam(session, studentId)
    const send = (...files: File[]) =>
      session.upload(`/api/exams/${examId}/photo-grade`, form('images', ...files))
    expect((await send()).status).toBe(400)
    const five = Array.from({ length: 5 }, () => new File([PNG], 'a.png'))
    expect((await send(...five)).status).toBe(400)
    expect((await send(new File(['chữ'], 'a.png'))).status).toBe(422)
  })
})

describe('ngân hàng câu hỏi và ghép đề', () => {
  test('gia sư thường chỉ thấy câu trong đề của mình, không trùng lặp', async () => {
    const own = await tutor(server, 'ngan-hang@example.com')
    expect(await json(await own.get('/api/bank'))).toEqual({ items: [], total: 0 })
    await newExam(own, await newStudent(own))
    const { items, total } = await json(await own.get('/api/bank'))
    expect(total).toBe(4)
    expect(items.every((item: { source: string }) => item.source === 'exam')).toBe(true)
  })

  test('tài khoản demo thấy thêm câu mẫu; tìm không dấu, lọc và phân trang', async () => {
    const all = await json(await demo.get('/api/bank?limit=5'))
    expect(all.total).toBeGreaterThan(800)
    expect(all.items).toHaveLength(5)
    const next = await json(await demo.get('/api/bank?limit=5&offset=5'))
    expect(next.items[0].id).not.toBe(all.items[0].id)

    const query = 'grade=9&level=easy&type=mcq&q=phuong%20trinh'
    const filtered = await json(await demo.get(`/api/bank?${query}`))
    expect(filtered.total).toBeGreaterThan(0)
    for (const item of filtered.items) {
      expect(item).toMatchObject({ grade: 9, level: 'easy', type: 'mcq' })
    }
    // Tìm cả cụm: không lẫn câu chỉ có từng từ rời ("biểu thức… số hữu tỉ… thứ tự").
    const byPhrase = await json(await demo.get('/api/bank?limit=100&q=ti%20le%20thuc'))
    expect(byPhrase.total).toBeGreaterThan(0)
    for (const item of byPhrase.items) {
      expect(`${item.text} ${item.skillTitle} ${item.topicTitle}`).toMatch(/tỉ lệ thức/i)
    }
    const skillId = 'g6.luy-thua.nhan-cung-co-so'
    const bySkill = await json(await demo.get(`/api/bank?skillId=${skillId}`))
    expect(bySkill.items.every((item: { skillId: string }) => item.skillId === skillId)).toBe(true)
    expect((await demo.get('/api/bank?grade=5')).status).toBe(400)
  })

  test('ghép đề sao chép câu, giữ thứ tự và mã câu gốc; kiểm tra chéo và chấm được', async () => {
    const student = await newStudent(demo, 'Em ghép')
    const search = async (hasFigure: boolean) =>
      (await json(await demo.get(`/api/bank?grade=7&limit=2&hasFigure=${hasFigure}`))).items
    const [figure] = await search(true)
    const others = await search(false)
    const picked = [others[0], figure, others[1]]
    const questionIds = picked.map((item) => item.id)
    const res = await demo.post('/api/exams/compose', {
      studentId: student,
      title: 'Đề ghép tuần 3',
      questionIds,
    })
    expect(res.status).toBe(201)
    const { examId } = await json(res)
    const { exam } = await json(await demo.get(`/api/exams/${examId}`))
    expect(exam).toMatchObject({ kind: 'composed', title: 'Đề ghép tuần 3', provider: null })
    expect(exam.gradeOfContent).toBe(7)
    expect(exam.questions.map((q: { text: string }) => q.text)).toEqual(picked.map((q) => q.text))
    expect(exam.questions[1].figureSvg).toContain('<svg')
    const { items: verified } = await json(await demo.post(`/api/exams/${examId}/verify`))
    expect(verified).toHaveLength(3)
    expect((await gradeAll(demo, examId, 'correct')).status).toBe(200)
  })

  test('câu lặp → 400; câu mẫu với tài khoản thường → 404', async () => {
    const compose = (who: Session, id: string, questionIds: string[]) =>
      who.post('/api/exams/compose', { studentId: id, title: 'Đề', questionIds })
    const samples = ['g6-lt-001', 'g6-lt-002', 'g6-lt-003']
    expect((await compose(session, studentId, samples)).status).toBe(404)
    expect((await compose(session, studentId, ['a', 'a', 'b'])).status).toBe(400)
  })
})

test('hai lần chấm đầu tiên cùng lúc: không lỗi khóa ngoại, giữ đúng một kết quả', async () => {
  const own = await newStudent(session, 'Em chấm đôi')
  const examId = await newExam(session, own)
  const questions = await questionsOf(session, examId)
  const { db, ai } = server.runtime
  const [row] = await db.select().from(students).where(eq(students.id, own))
  const deps = { db, aiCalls: createAiCalls(db, ai, 1000) }
  const grade = (status: 'correct' | 'wrong') =>
    saveGrading(deps, row?.tutorId ?? '', examId, {
      fit: 'ok',
      durationSec: 60,
      source: 'manual',
      results: questions.map(({ id }) => ({ questionId: id, status })),
    })
  const outcomes = await Promise.allSettled([grade('correct'), grade('wrong')])
  const failures = outcomes.flatMap((o) => (o.status === 'rejected' ? [o.reason] : []))
  // Lần bị thay thế được phép báo "đã có lần chấm mới hơn", không được lỗi CSDL.
  expect(failures.every((error) => error.code === 'grading_changed')).toBe(true)
  const { grading, analysis } = await json(await session.get(`/api/exams/${examId}`))
  expect(grading.results).toHaveLength(questions.length)
  expect(analysis).not.toBeNull()
})

describe('kho lỗi', () => {
  test('lọc theo kỹ năng, chủ đề; thêm và xóa lỗi riêng', async () => {
    const skillId = 'g6.luy-thua.nhan-cung-co-so'
    const added = await session.post('/api/errors', { skillId, label: 'Quên số mũ 1' })
    expect(added.status).toBe(201)
    const { customError } = await json(added)

    const bySkill = await json(await session.get(`/api/errors?skillId=${skillId}`))
    expect(bySkill.common.length).toBeGreaterThanOrEqual(2)
    expect(bySkill.custom).toEqual([customError])
    const byTopic = await json(await session.get('/api/errors?topicId=g6.luy-thua'))
    expect(byTopic.common.length).toBeGreaterThan(bySkill.common.length)
    expect(byTopic.custom).toHaveLength(1)
    expect((await json(await session.get('/api/errors?topicId=g6.so-nguyen'))).custom).toEqual([])

    expect((await session.delete(`/api/errors/${customError.id}`)).status).toBe(200)
    expect((await session.delete(`/api/errors/${customError.id}`)).status).toBe(404)
    expect((await session.delete(`/api/errors/${bySkill.common[0].id}`)).status).toBe(404)
  })

  test('xóa lỗi riêng đã gắn vào bài chấm: chấm lại đúng như dữ liệu đang có vẫn được', async () => {
    const skillId = 'g6.luy-thua.nhan-cung-co-so'
    const { customError } = await json(
      await session.post('/api/errors', { skillId, label: 'Quên số mũ 1' }),
    )
    const examId = await newExam(session, studentId)
    const results = (await questionsOf(session, examId)).map(({ id }) => ({
      questionId: id,
      status: 'wrong',
      errorId: customError.id,
    }))
    const grade = (list: unknown) =>
      session.put(`/api/exams/${examId}/grading`, { fit: 'ok', durationSec: 60, results: list })
    expect((await grade(results)).status).toBe(200)

    // Gia sư khác không xóa được, và không làm mất mã lỗi đã gắn.
    expect((await demo.delete(`/api/errors/${customError.id}`)).status).toBe(404)
    const stored = async () =>
      (await json(await session.get(`/api/exams/${examId}`))).grading.results
    expect((await stored())[0].errorId).toBe(customError.id)

    expect((await session.delete(`/api/errors/${customError.id}`)).status).toBe(200)
    expect((await stored())[0].errorId).toBeUndefined()
    expect((await grade(await stored())).status).toBe(200)
  })

  test('kỹ năng không có trong chương trình → 400', async () => {
    const body = { skillId: 'g6.luy-thua.khong-co', label: 'Lỗi' }
    expect((await session.post('/api/errors', body)).status).toBe(400)
  })
})

describe('danh sách, sửa, xóa đề', () => {
  test('GET theo học sinh, PATCH tiêu đề, DELETE', async () => {
    const own = await newStudent(session, 'Em có hai đề')
    const first = await newExam(session, own)
    const second = await newExam(session, own)
    await gradeAll(session, first, 'correct', 'easy')
    const { exams: list } = await json(await session.get(`/api/exams?studentId=${own}`))
    const byId = new Map(list.map((exam: { id: string }) => [exam.id, exam]))
    expect(byId.get(second)).toMatchObject({ questionCount: 4, graded: null })
    expect(byId.get(first)).toMatchObject({
      studentName: 'Em có hai đề',
      graded: { fit: 'easy', correct: 4, accuracy: 1 },
    })
    const patched = await json(await session.patch(`/api/exams/${first}`, { title: 'Tên mới' }))
    expect(patched.exam.title).toBe('Tên mới')
    expect((await session.patch(`/api/exams/${first}`, { title: ' ' })).status).toBe(400)
    expect((await session.delete(`/api/exams/${first}`)).status).toBe(200)
    expect((await session.get(`/api/exams/${first}`)).status).toBe(404)
  })
})

describe('báo cáo', () => {
  test('kỳ chưa có đề đã chấm → 409; kỳ sai → 400; sửa tin nhắn được', async () => {
    const own = await newStudent(session, 'Em báo cáo')
    const create = (body: object) => session.post(`/api/students/${own}/reports`, body)
    expect((await json(await create({}))).error.code).toBe('no_graded_exam')
    expect((await create({ periodStart: 5, periodEnd: 1 })).status).toBe(400)
    await gradeAll(session, await newExam(session, own), 'correct')
    const { report } = await json(await create({ addressTerm: 'thầy', length: 'short' }))
    const url = `/api/reports/${report.id}`
    const { report: edited } = await json(await session.patch(url, { message: 'Tin đã sửa' }))
    expect(edited).toMatchObject({ message: 'Tin đã sửa', shareToken: null })
    const { report: hidden } = await json(await session.patch(url, { plan: null, share: true }))
    expect(hidden.summary.plan).toBeNull()
    const open = await server.app.request(`/api/public/reports/${hidden.shareToken}`)
    expect((await json(open)).report).toMatchObject({ message: 'Tin đã sửa', plan: null })
    expect((await session.patch(url, {})).status).toBe(400)
    expect((await session.patch(url, { share: true, revoke: true })).status).toBe(400)
    const { reports } = await json(await session.get(`/api/students/${own}/reports`))
    expect(reports).toEqual([hidden])
  })

  test('lưu tin nhắn cùng lúc với thu hồi không làm liên kết sống lại', async () => {
    const own = await newStudent(session, 'Em thu hồi')
    await gradeAll(session, await newExam(session, own), 'correct')
    const { report } = await json(await session.post(`/api/students/${own}/reports`))
    const { db } = server.runtime
    const [row] = await db.select().from(students).where(eq(students.id, own))
    const tutorId = row?.tutorId ?? ''
    await updateReport(db, tutorId, report.id, { share: true })
    await Promise.all([
      updateReport(db, tutorId, report.id, { revoke: true }),
      updateReport(db, tutorId, report.id, { message: 'Sửa cùng lúc' }),
    ])
    const { reports } = await json(await session.get(`/api/students/${own}/reports`))
    expect(reports[0]).toMatchObject({ message: 'Sửa cùng lúc', revokedAt: expect.any(Number) })
  })
})

describe('xưng hô mặc định (F16)', () => {
  test('lưu vào hồ sơ gia sư và dùng cho báo cáo khi yêu cầu không chỉ định', async () => {
    const own = await tutor(server, 'xung-ho@example.com')
    const term = async () => (await json(await own.get('/api/auth/get-session'))).user.addressTerm
    expect(await term()).toBe('cô')
    const saved = await own.post('/api/auth/update-user', { addressTerm: 'thầy' })
    expect(saved.status).toBe(200)
    expect(await term()).toBe('thầy')

    const id = await newStudent(own, 'Em báo cáo')
    await gradeAll(own, await newExam(own, id), 'correct')
    const { report } = await json(await own.post(`/api/students/${id}/reports`))
    expect(report.message).toMatch(/thầy/i)
  })

  test('từ chối tên rỗng hoặc quá dài, cả khi đăng ký lẫn khi sửa hồ sơ', async () => {
    const own = await tutor(server, 'ten-sai@example.com')
    for (const name of ['   ', 'a'.repeat(61)]) {
      const updated = await own.post('/api/auth/update-user', { name })
      expect(updated.status).toBe(400)
      expect((await json(updated)).error.message).toContain('họ tên')
      expect((await server.session().signUp(`moi-${name.length}@example.com`, name)).status).toBe(
        400,
      )
    }
    const { user: saved } = await json(await own.get('/api/auth/get-session'))
    expect(saved.name).toBe('Cô Lan')
  })

  test('từ chối xưng hô ngoài danh sách', async () => {
    const own = await tutor(server, 'xung-ho-sai@example.com')
    const res = await own.post('/api/auth/update-user', { addressTerm: 'ông' })
    expect(res.status).toBe(400)
  })
})

describe('GET /api/dashboard', () => {
  test('tài khoản demo có số liệu, học sinh cần chú ý và đề chưa chấm', async () => {
    await demo.post('/api/demo/reset')
    const body = DashboardSchema.parse(await json(await demo.get('/api/dashboard')))
    expect(body.stats.studentCount).toBe(3)
    expect(body.stats.averageGradingSec).toBeGreaterThan(0)
    expect(body.stats.skillsFilled30Days).toBeGreaterThan(0)
    expect(body.ungradedExams).toHaveLength(1)
    expect(body.ungradedExams[0]?.studentId).toBe('demo-quoc-bao')
  })

  test('đánh dấu em có đề quá khó và em 14 ngày chưa có đề; bỏ qua em đã lưu trữ', async () => {
    const own = await tutor(server, 'tong-quan@example.com')
    const hard = await newStudent(own, 'Quá khó')
    const idle = await newStudent(own, 'Lâu chưa học')
    const archived = await newStudent(own, 'Đã nghỉ')
    await newStudent(own, 'Mới vào')
    await gradeAll(own, await newExam(own, hard), 'wrong', 'hard')
    const idleExam = await newExam(own, idle)
    await gradeAll(own, idleExam, 'correct')
    const { db } = server.runtime
    const old = Date.now() - 20 * DAY_MS
    await db.update(exams).set({ createdAt: old }).where(eq(exams.id, idleExam))
    await db.update(gradings).set({ gradedAt: old }).where(eq(gradings.examId, idleExam))
    await db.update(students).set({ createdAt: old }).where(eq(students.id, archived))
    await own.patch(`/api/students/${archived}`, { archived: true })

    const body = await json(await own.get('/api/dashboard'))
    expect(body.stats).toMatchObject({ studentCount: 3, examsThisWeek: 1, averageGradingSec: 72 })
    const reasons = Object.fromEntries(
      body.attention.map((item: { student: { name: string }; reasons: string[] }) => [
        item.student.name,
        item.reasons,
      ]),
    )
    expect(reasons).toEqual({ 'Quá khó': ['too_hard'], 'Lâu chưa học': ['inactive'] })
  })

  test('tuần bắt đầu từ 0 giờ thứ Hai theo giờ Việt Nam', () => {
    const monday = Date.UTC(2026, 11, 20, 17) // 0 giờ thứ Hai 21/12/2026 ở Việt Nam
    expect(startOfVietnamWeek(monday)).toBe(monday)
    expect(startOfVietnamWeek(monday + 3 * DAY_MS + 1)).toBe(monday)
    expect(startOfVietnamWeek(monday - 1)).toBe(monday - 7 * DAY_MS)
  })
})
