import { DEMO_EMAIL } from '@dvs/shared'
import { hc } from 'hono/client'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { AppType } from './app'
import { analyses, exams, gradings, questionResults, questions, students } from './db/schema'
import { createTestServer, type TestServer } from './testing'

let server: TestServer

beforeAll(async () => {
  server = await createTestServer()
})
afterAll(() => server.close())

/** Đọc JSON của phản hồi; kiểu lỏng vì test chỉ cần truy cập nhanh các trường để so sánh. */
async function json(response: Response) {
  // biome-ignore lint/suspicious/noExplicitAny: kiểu lỏng có chủ đích trong test, kết quả luôn được expect() kiểm tra
  return (await response.json()) as Record<string, any>
}

describe('công khai', () => {
  test('yêu cầu bị chặn CSRF → 403 tiếng Việt, không tính là lỗi máy chủ', async () => {
    const res = await server.app.request('/api/students', {
      method: 'POST',
      headers: { origin: 'http://trang-la.test', 'content-type': 'text/plain' },
      body: 'x',
    })
    expect(res.status).toBe(403)
    expect((await json(res)).error).toEqual({
      code: 'forbidden',
      message:
        'Yêu cầu đến từ địa chỉ không được phép. Mở lại đúng địa chỉ của ứng dụng rồi thử lại.',
    })
  })

  test('GET /api/health trả chế độ AI (mock khi chưa có key) và không lộ key', async () => {
    const res = await server.app.request('/api/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ok: true,
      ai: { mode: 'mock', model: 'mock', fastModel: 'mock' },
    })
  })

  test('GET /api/curriculum có Cache-Control và đủ 4 lớp', async () => {
    const res = await server.app.request('/api/curriculum')
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toContain('max-age')
    const body = await json(res)
    expect(body.grades.map((g: { grade: number }) => g.grade)).toEqual([6, 7, 8, 9])
  })

  test('địa chỉ không tồn tại → 404 theo định dạng lỗi chung, tiếng Việt', async () => {
    const res = await server.app.request('/api/khong-co')
    expect(res.status).toBe(404)
    const body = await json(res)
    expect(body.error.code).toBe('not_found')
    expect(body.error.message).toMatch(/Không tìm thấy/)
  })

  test('chưa đăng nhập → 401', async () => {
    const res = await server.app.request('/api/students')
    expect(res.status).toBe(401)
    expect((await json(res)).error).toEqual({
      code: 'unauthorized',
      message: 'Bạn cần đăng nhập để tiếp tục.',
    })
  })

  test('CORS chỉ cho WEB_ORIGIN, có credentials', async () => {
    const res = await server.app.request('/api/health', {
      headers: { origin: 'http://localhost:5173' },
    })
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:5173')
    expect(res.headers.get('access-control-allow-credentials')).toBe('true')
  })
})

describe('xác thực', () => {
  test('đăng ký → đặt cookie httpOnly → đăng xuất → đăng nhập lại', async () => {
    const tutor = server.session()
    const signUp = await tutor.signUp('xacthuc@example.com')
    expect(signUp.status).toBe(200)
    const cookie = signUp.headers.getSetCookie().join('\n')
    expect(cookie).toMatch(/HttpOnly/i)
    expect(cookie).toMatch(/SameSite=Lax/i)
    expect((await tutor.get('/api/students')).status).toBe(200)

    expect((await tutor.post('/api/auth/sign-out')).status).toBe(200)
    const fresh = server.session()
    expect((await fresh.get('/api/students')).status).toBe(401)
    expect((await fresh.signIn('xacthuc@example.com')).status).toBe(200)
    expect((await fresh.get('/api/students')).status).toBe(200)
  })

  test('sai mật khẩu → lỗi tiếng Việt, không đặt cookie', async () => {
    const tutor = server.session()
    await tutor.signUp('saimk@example.com')
    const other = server.session()
    const res = await other.signIn('saimk@example.com', 'sai-mat-khau')
    expect(res.status).toBe(401)
    const body = await json(res)
    expect(body.message).toBe('Email hoặc mật khẩu chưa đúng.')
    expect(body.error).toEqual({
      code: 'invalid_email_or_password',
      message: 'Email hoặc mật khẩu chưa đúng.',
    })
    expect(other.hasCookies()).toBe(false)
  })

  test('mật khẩu ngắn và email trùng bị từ chối bằng tiếng Việt', async () => {
    const tutor = server.session()
    const short = await tutor.request('/api/auth/sign-up/email', {
      method: 'POST',
      body: { email: 'ngan@example.com', name: 'A', password: '123' },
    })
    expect(short.status).toBe(400)
    expect((await json(short)).message).toBe('Mật khẩu cần có ít nhất 8 ký tự.')

    await tutor.signUp('trung@example.com')
    const dup = await server.session().signUp('trung@example.com')
    expect(dup.status).toBeGreaterThanOrEqual(400)
    expect((await json(dup)).message).toMatch(/đã được đăng ký/)
  })

  test('đã đăng nhập mà POST từ Origin lạ → bị chặn (403) và phiên không bị đăng xuất', async () => {
    const tutor = server.session()
    await tutor.signUp('csrf@example.com')
    const res = await tutor.request('/api/auth/sign-out', {
      method: 'POST',
      body: {},
      headers: { origin: 'https://ke-xau.example' },
    })
    expect(res.status).toBe(403)
    expect((await tutor.get('/api/students')).status).toBe(200)
  })
})

describe('học sinh (F02)', () => {
  test('tạo → xem → sửa → lưu trữ → bỏ lưu trữ → xóa', async () => {
    const tutor = server.session()
    await tutor.signUp('gs1@example.com')

    const created = await tutor.post('/api/students', {
      name: '  Minh An ',
      grade: 6,
      notes: { level: 'Khá', commonMistakes: 'Cộng cả cơ số' },
    })
    expect(created.status).toBe(201)
    const { student } = await json(created)
    expect(student).toMatchObject({
      name: 'Minh An',
      grade: 6,
      archivedAt: null,
      examCount: 0,
      lastAccuracy: null,
      needsAttention: false,
    })
    expect(student.avatarColor).toMatch(/^oklch\(/)
    expect(student.notes.level).toBe('Khá')
    expect(student).not.toHaveProperty('tutorId')

    const list = await json(await tutor.get('/api/students'))
    expect(list.students.map((s: { id: string }) => s.id)).toEqual([student.id])

    const patched = await json(
      await tutor.patch(`/api/students/${student.id}`, { grade: 7, notes: { goal: 'Vào lớp 10' } }),
    )
    expect(patched.student).toMatchObject({
      name: 'Minh An',
      grade: 7,
      notes: { goal: 'Vào lớp 10' },
    })
    expect(patched.student.updatedAt).toBeGreaterThanOrEqual(student.updatedAt)

    const archived = await json(
      await tutor.patch(`/api/students/${student.id}`, { archived: true }),
    )
    expect(archived.student.archivedAt).toEqual(expect.any(Number))
    expect((await json(await tutor.get('/api/students'))).students).toHaveLength(0)
    const all = await json(await tutor.get('/api/students?includeArchived=true'))
    expect(all.students).toHaveLength(1)

    const restored = await json(
      await tutor.patch(`/api/students/${student.id}`, { archived: false }),
    )
    expect(restored.student.archivedAt).toBeNull()

    expect((await tutor.delete(`/api/students/${student.id}`)).status).toBe(200)
    expect((await tutor.get(`/api/students/${student.id}`)).status).toBe(404)
  })

  test('kiểm tra dữ liệu: 400 kèm chi tiết từng trường bằng tiếng Việt', async () => {
    const tutor = server.session()
    await tutor.signUp('gs2@example.com')
    const res = await tutor.post('/api/students', { name: '', grade: 5 })
    expect(res.status).toBe(400)
    const { error } = await json(res)
    expect(error.code).toBe('validation_error')
    expect(error.message).toMatch(/chưa hợp lệ/)
    expect(error.fields.map((f: { path: string }) => f.path).sort()).toEqual(['grade', 'name'])

    const empty = await tutor.patch('/api/students/abc', {})
    expect(empty.status).toBe(400)
  })

  test('JSON hỏng → 400 tiếng Việt', async () => {
    const tutor = server.session()
    await tutor.signUp('gs3@example.com')
    const res = await tutor.request('/api/students', { method: 'POST', rawBody: '{hỏng' })
    expect(res.status).toBe(400)
    expect((await json(res)).error.code).toBe('bad_request')
  })

  test('R5: gia sư không đọc/sửa/xóa được học sinh của người khác', async () => {
    const lan = server.session()
    const minh = server.session()
    await lan.signUp('lan@example.com')
    await minh.signUp('minh@example.com')

    const { student } = await json(await lan.post('/api/students', { name: 'Gia Hân', grade: 7 }))
    await minh.post('/api/students', { name: 'Quốc Bảo', grade: 9 })

    expect((await minh.get(`/api/students/${student.id}`)).status).toBe(404)
    expect((await minh.patch(`/api/students/${student.id}`, { name: 'Bị đổi' })).status).toBe(404)
    expect((await minh.delete(`/api/students/${student.id}`)).status).toBe(404)

    const minhList = await json(await minh.get('/api/students?includeArchived=true'))
    expect(minhList.students.map((s: { name: string }) => s.name)).toEqual(['Quốc Bảo'])

    const after = await json(await lan.get(`/api/students/${student.id}`))
    expect(after.student.name).toBe('Gia Hân')
  })

  test('số liệu danh sách dùng @dvs/core: đề quá khó → cần chú ý; xóa học sinh xóa dây chuyền', async () => {
    const tutor = server.session()
    const signUp = await json(await tutor.signUp('stats@example.com'))
    const tutorId: string = signUp.user.id
    const { student } = await json(await tutor.post('/api/students', { name: 'Em Út', grade: 6 }))
    const { db } = server.runtime

    const now = Date.now()
    const mkExam = (id: string, createdAt: number) =>
      db.insert(exams).values({
        id,
        tutorId,
        studentId: student.id,
        kind: 'practice',
        title: `Đề ${id}`,
        gradeOfContent: 6,
        topicIds: ['g6.luy-thua'],
        skillIds: [],
        mix: {
          mcq: { easy: 1, medium: 0, hard: 0 },
          essay: { easy: 0, medium: 1, hard: 0 },
        },
        attachments: [],
        rationale: [],
        suggestionReasons: [],
        createdAt,
      })
    await mkExam('e1', now - 2000)
    await mkExam('e2', now - 1000)
    await db.insert(questions).values([
      {
        id: 'q1',
        examId: 'e1',
        position: 0,
        type: 'essay',
        level: 'easy',
        skillId: 's',
        text: 't',
        answer: 'a',
        solution: 's',
      },
      {
        id: 'q2',
        examId: 'e1',
        position: 1,
        type: 'essay',
        level: 'easy',
        skillId: 's',
        text: 't',
        answer: 'a',
        solution: 's',
      },
    ])
    await db.insert(gradings).values({
      id: 'g1',
      examId: 'e1',
      fit: 'hard',
      durationSec: 60,
      gradedAt: now,
    })
    await db.insert(questionResults).values([
      { id: 'r1', gradingId: 'g1', questionId: 'q1', status: 'correct' },
      { id: 'r2', gradingId: 'g1', questionId: 'q2', status: 'wrong' },
    ])
    await db.insert(analyses).values({
      id: 'a1',
      examId: 'e1',
      overview: 'o',
      patterns: [],
      nextSuggestion: 'n',
      items: {},
      provider: 'mock',
      createdAt: now,
    })

    const { students: list } = await json(await tutor.get('/api/students'))
    expect(list[0]).toMatchObject({ examCount: 2, lastAccuracy: 0.5, needsAttention: true })

    expect((await tutor.delete(`/api/students/${student.id}`)).status).toBe(200)
    for (const table of [exams, questions, gradings, questionResults, analyses]) {
      expect(await db.select().from(table)).toHaveLength(0)
    }
    expect(await db.select().from(students)).not.toContainEqual(
      expect.objectContaining({ id: student.id }),
    )
  })
})

describe('demo (F01)', () => {
  test('POST /api/demo/login đặt cookie phiên; gọi lại vẫn đăng nhập được', async () => {
    const guest = server.session()
    const res = await guest.post('/api/demo/login')
    expect(res.status).toBe(200)
    expect((await json(res)).user.email).toBe(DEMO_EMAIL)
    expect(res.headers.getSetCookie().join('\n')).toMatch(/HttpOnly/i)
    expect((await guest.get('/api/students')).status).toBe(200)

    const again = server.session()
    expect((await again.post('/api/demo/login')).status).toBe(200)
  })

  test('mật khẩu demo không còn khớp (ví dụ đổi BETTER_AUTH_SECRET) → tự đặt lại rồi đăng nhập', async () => {
    const first = await server.session().post('/api/demo/login')
    const userId: string = (await json(first)).user.id
    const ctx = await server.runtime.auth.$context
    await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash('mat-khau-cu-khac'))

    const guest = server.session()
    const res = await guest.post('/api/demo/login')
    expect(res.status).toBe(200)
    expect((await guest.get('/api/students')).status).toBe(200)
  })
})

describe('AppType', () => {
  test('hc<AppType> có kiểu đầy đủ cho các route đã làm (kiểm tra lúc biên dịch)', () => {
    const client = hc<AppType>('http://localhost:8787')
    expect(typeof client.api.students.$get).toBe('function')
    expect(typeof client.api.students[':id'].$patch).toBe('function')
    expect(typeof client.api.health.$get).toBe('function')
    expect(typeof client.api.demo.login.$post).toBe('function')
    expect(typeof client.api.demo.reset.$post).toBe('function')
    expect(typeof client.api.students[':id']['skill-map'].$get).toBe('function')
    expect(typeof client.api.exams[':id'].grading.$put).toBe('function')
    expect(typeof client.api.exams.generate.$post).toBe('function')
    expect(typeof client.api.bank.$get).toBe('function')
    expect(typeof client.api.public.reports[':token'].$get).toBe('function')
  })
})
