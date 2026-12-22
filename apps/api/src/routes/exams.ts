/** Đề (F05, F06, F07, F08, F14): danh sách, chi tiết, sửa, kiểm tra chéo, chấm, phân tích. */
import {
  ComposeExamSchema,
  ExamPatchSchema,
  FigureRequestSchema,
  GradingRequestSchema,
  IdSchema,
  PHOTO_IMAGES_MAX,
  QuestionsPutSchema,
} from '@dvs/shared'
import { and, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { exams } from '../db/schema'
import { badRequest } from '../lib/errors'
import { IdParamSchema } from '../lib/params'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { analyzeExam } from '../services/analysis'
import { composeExam } from '../services/bank'
import { isDemoUser } from '../services/demo'
import { listExams, loadExamDetail, loadQuestions } from '../services/examStore'
import { drawQuestionFigure } from '../services/figures'
import { saveGrading } from '../services/grading'
import { findExam, findStudent } from '../services/ownership'
import { replaceQuestions } from '../services/questionEdits'
import { readImage } from '../services/uploads'
import { verifyExam } from '../services/verify'
import type { RouteDeps } from './deps'

const ListQuerySchema = z.object({ studentId: IdSchema.optional() })
const FigureParamSchema = IdParamSchema.extend({ questionId: IdSchema })

/** Trường `images` lặp lại 1–4 lần trong biểu mẫu multipart. */
const PhotoFormSchema = z.object({
  images: z.preprocess(
    (value) => (value === undefined || Array.isArray(value) ? value : [value]),
    z
      .array(z.instanceof(File, { message: 'Cần gửi file ảnh.' }))
      .min(1)
      .max(PHOTO_IMAGES_MAX, `Gửi tối đa ${PHOTO_IMAGES_MAX} ảnh mỗi lần.`),
  ),
})

export function examRoutes(deps: RouteDeps) {
  const { db, aiCalls } = deps

  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(deps.auth))
    .get('/', validate('query', ListQuerySchema), async (c) => {
      const tutorId = c.get('user').id
      const { studentId } = c.req.valid('query')
      if (studentId) await findStudent(db, tutorId, studentId)
      return c.json({ exams: await listExams(db, tutorId, studentId) }, 200)
    })
    .post('/compose', validate('json', ComposeExamSchema), async (c) => {
      const user = c.get('user')
      const scope = { tutorId: user.id, includeSamples: isDemoUser(user) }
      const examId = await composeExam(db, scope, c.req.valid('json'))
      return c.json({ examId }, 201)
    })
    .get('/:id', validate('param', IdParamSchema), async (c) =>
      c.json(await loadExamDetail(db, c.get('user').id, c.req.valid('param').id), 200),
    )
    .patch(
      '/:id',
      validate('param', IdParamSchema),
      validate('json', ExamPatchSchema),
      async (c) => {
        const tutorId = c.get('user').id
        const exam = await findExam(db, tutorId, c.req.valid('param').id)
        const { title } = c.req.valid('json')
        await db
          .update(exams)
          .set({ title })
          .where(and(eq(exams.id, exam.id), eq(exams.tutorId, tutorId)))
        return c.json(await loadExamDetail(db, tutorId, exam.id), 200)
      },
    )
    .delete('/:id', validate('param', IdParamSchema), async (c) => {
      const tutorId = c.get('user').id
      const exam = await findExam(db, tutorId, c.req.valid('param').id)
      // Câu hỏi, kết quả chấm, phân tích bị xóa dây chuyền theo khóa ngoại.
      await db.delete(exams).where(and(eq(exams.id, exam.id), eq(exams.tutorId, tutorId)))
      return c.json({ ok: true as const }, 200)
    })
    .put(
      '/:id/questions',
      validate('param', IdParamSchema),
      validate('json', QuestionsPutSchema),
      async (c) => {
        const tutorId = c.get('user').id
        const { id } = c.req.valid('param')
        const { regradeNeeded } = await replaceQuestions(
          db,
          tutorId,
          id,
          c.req.valid('json').questions,
        )
        return c.json({ ...(await loadExamDetail(db, tutorId, id)), regradeNeeded }, 200)
      },
    )
    .post('/:id/verify', validate('param', IdParamSchema), async (c) =>
      c.json(await verifyExam(deps, c.get('user').id, c.req.valid('param').id), 200),
    )
    .post(
      '/:id/figure/:questionId',
      validate('param', FigureParamSchema),
      validate('json', FigureRequestSchema),
      async (c) => {
        const { id, questionId } = c.req.valid('param')
        const { hint } = c.req.valid('json')
        const figureSvg = await drawQuestionFigure(deps, c.get('user').id, {
          examId: id,
          questionId,
          hint,
        })
        return c.json({ figureSvg }, 200)
      },
    )
    .put(
      '/:id/grading',
      validate('param', IdParamSchema),
      validate('json', GradingRequestSchema),
      async (c) => {
        const { id } = c.req.valid('param')
        return c.json(await saveGrading(deps, c.get('user').id, id, c.req.valid('json')), 200)
      },
    )
    .post('/:id/analyze', validate('param', IdParamSchema), async (c) => {
      const analysis = await analyzeExam(deps, c.get('user').id, c.req.valid('param').id)
      return c.json({ analysis }, 200)
    })
    .post(
      '/:id/photo-grade',
      validate('param', IdParamSchema),
      validate('form', PhotoFormSchema),
      async (c) => {
        const tutorId = c.get('user').id
        const exam = await findExam(db, tutorId, c.req.valid('param').id)
        const { images: files } = c.req.valid('form')
        const images = (await Promise.all(files.map(readImage))).map(({ image }) => image)
        const rows = await loadQuestions(db, exam.id)
        if (rows.length === 0) throw badRequest('Đề này không có câu nào để chấm.')
        const { output } = await aiCalls.run(tutorId, 'photo-grade', (provider) =>
          provider.gradeFromPhotos(
            {
              images,
              questions: rows.map((row) => ({
                ...row,
                choices: row.choices ?? undefined,
                distractors: row.distractors ?? undefined,
              })),
            },
            { signal: c.req.raw.signal },
          ),
        )
        // Chỉ là đề xuất: gia sư duyệt ở màn hình chấm rồi mới lưu bằng PUT /grading (F14).
        return c.json(output, 200)
      },
    )
}
