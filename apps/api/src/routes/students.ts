/** CRUD học sinh (F02). Mọi truy vấn lọc theo tutorId (R5): học sinh của người khác trả 404. */
import { randomUUID } from 'node:crypto'
import {
  StudentInputSchema,
  StudentPatchSchema,
  StudentSchema,
  type StudentSummary,
} from '@dvs/shared'
import { and, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import type { Auth } from '../auth'
import type { Db } from '../db/client'
import { students } from '../db/schema'
import { notFound } from '../lib/errors'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { computeStudentStats } from '../services/studentStats'

const STUDENT_NOT_FOUND = 'Không tìm thấy học sinh này.'

/** Tông màu avatar: giữ độ sáng/độ đậm đồng đều, chỉ đổi sắc độ. */
const AVATAR_HUES = [20, 55, 95, 150, 190, 230, 270, 310, 345] as const

function pickAvatarColor(): string {
  const hue = AVATAR_HUES[Math.floor(Math.random() * AVATAR_HUES.length)]
  return `oklch(0.72 0.11 ${hue})`
}

const ListQuerySchema = z.object({
  includeArchived: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
})

const IdParamSchema = z.object({ id: z.string().trim().min(1).max(100) })

type StudentRow = typeof students.$inferSelect

function toStudent(row: StudentRow) {
  return StudentSchema.parse(row)
}

export function studentRoutes(db: Db, auth: Auth) {
  /** Tìm học sinh của đúng gia sư; không có (hoặc của người khác) thì 404. */
  async function findOwned(tutorId: string, id: string): Promise<StudentRow> {
    const [row] = await db
      .select()
      .from(students)
      .where(and(eq(students.id, id), eq(students.tutorId, tutorId)))
      .limit(1)
    if (!row) throw notFound(STUDENT_NOT_FOUND)
    return row
  }

  async function summarize(tutorId: string, rows: StudentRow[]): Promise<StudentSummary[]> {
    const stats = await computeStudentStats(db, tutorId, rows)
    return rows.map((row) => {
      const stat = stats.get(row.id)
      return {
        ...toStudent(row),
        examCount: stat?.examCount ?? 0,
        lastAccuracy: stat?.lastAccuracy ?? null,
        needsAttention: stat?.needsAttention ?? false,
      }
    })
  }

  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .get('/', validate('query', ListQuerySchema), async (c) => {
      const tutorId = c.get('user').id
      const { includeArchived } = c.req.valid('query')
      const rows = await db.select().from(students).where(eq(students.tutorId, tutorId))
      const visible = rows
        .filter((row) => includeArchived || row.archivedAt === null)
        .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      return c.json({ students: await summarize(tutorId, visible) }, 200)
    })
    .post('/', validate('json', StudentInputSchema), async (c) => {
      const tutorId = c.get('user').id
      const input = c.req.valid('json')
      const now = Date.now()
      const [row] = await db
        .insert(students)
        .values({
          id: randomUUID(),
          tutorId,
          name: input.name,
          grade: input.grade,
          notes: input.notes,
          avatarColor: pickAvatarColor(),
          archivedAt: null,
          createdAt: now,
          updatedAt: now,
        })
        .returning()
      if (!row) throw new Error('Không tạo được học sinh.')
      const [summary] = await summarize(tutorId, [row])
      return c.json({ student: summary }, 201)
    })
    .get('/:id', validate('param', IdParamSchema), async (c) => {
      const tutorId = c.get('user').id
      const row = await findOwned(tutorId, c.req.valid('param').id)
      const [summary] = await summarize(tutorId, [row])
      return c.json({ student: summary }, 200)
    })
    .patch(
      '/:id',
      validate('param', IdParamSchema),
      validate('json', StudentPatchSchema),
      async (c) => {
        const tutorId = c.get('user').id
        const current = await findOwned(tutorId, c.req.valid('param').id)
        const patch = c.req.valid('json')
        const now = Date.now()
        const archivedAt =
          patch.archived === undefined
            ? current.archivedAt
            : patch.archived
              ? (current.archivedAt ?? now)
              : null
        const [row] = await db
          .update(students)
          .set({
            name: patch.name ?? current.name,
            grade: patch.grade ?? current.grade,
            notes: patch.notes ?? current.notes,
            archivedAt,
            updatedAt: now,
          })
          .where(and(eq(students.id, current.id), eq(students.tutorId, tutorId)))
          .returning()
        if (!row) throw notFound(STUDENT_NOT_FOUND)
        const [summary] = await summarize(tutorId, [row])
        return c.json({ student: summary }, 200)
      },
    )
    .delete('/:id', validate('param', IdParamSchema), async (c) => {
      const tutorId = c.get('user').id
      const current = await findOwned(tutorId, c.req.valid('param').id)
      // Đề, kết quả chấm, báo cáo của em bị xóa dây chuyền theo khóa ngoại.
      await db
        .delete(students)
        .where(and(eq(students.id, current.id), eq(students.tutorId, tutorId)))
      return c.json({ ok: true as const }, 200)
    })
}
