/** Kho lỗi (F12): lỗi chuẩn của chương trình + lỗi riêng của gia sư. */
import { randomUUID } from 'node:crypto'
import {
  COMMON_ERRORS,
  type CommonError,
  getError,
  getErrorsBySkill,
  getErrorsByTopic,
  getSkill,
} from '@dvs/curriculum'
import { type CustomError, type CustomErrorInput, CustomErrorSchema } from '@dvs/shared'
import { and, asc, eq } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { customErrors, questionResults } from '../db/schema'
import { notFound } from '../lib/errors'

type CustomErrorRow = typeof customErrors.$inferSelect

function toCustomError(row: CustomErrorRow): CustomError {
  return CustomErrorSchema.parse({
    ...row,
    wrongExample: row.wrongExample ?? undefined,
    tip: row.tip ?? undefined,
  })
}

export async function loadCustomErrors(db: Db, tutorId: string): Promise<CustomError[]> {
  const rows = await db
    .select()
    .from(customErrors)
    .where(eq(customErrors.tutorId, tutorId))
    .orderBy(asc(customErrors.createdAt))
  return rows.map(toCustomError)
}

export async function listErrors(
  db: Db,
  tutorId: string,
  filter: { skillId?: string | undefined; topicId?: string | undefined },
): Promise<{ common: CommonError[]; custom: CustomError[] }> {
  const { skillId, topicId } = filter
  const matches = (error: { skillId: string }) =>
    (!skillId || error.skillId === skillId) &&
    (!topicId || getSkill(error.skillId)?.topicId === topicId)
  const pool = skillId
    ? getErrorsBySkill(skillId)
    : topicId
      ? getErrorsByTopic(topicId)
      : COMMON_ERRORS
  return {
    common: pool.filter(matches),
    custom: (await loadCustomErrors(db, tutorId)).filter(matches),
  }
}

export async function addCustomError(
  db: Db,
  tutorId: string,
  input: CustomErrorInput,
): Promise<CustomError> {
  const row: CustomErrorRow = {
    id: randomUUID(),
    tutorId,
    skillId: input.skillId,
    label: input.label,
    wrongExample: input.wrongExample ?? null,
    tip: input.tip ?? null,
    createdAt: Date.now(),
  }
  await db.insert(customErrors).values(row)
  return toCustomError(row)
}

/** Xóa lỗi riêng và gỡ mã lỗi khỏi các bài đã chấm, nếu không lần chấm lại sẽ bị từ chối. */
export async function deleteCustomError(db: Db, tutorId: string, id: string): Promise<void> {
  const owned = and(eq(customErrors.id, id), eq(customErrors.tutorId, tutorId))
  const [found] = await db.select({ id: customErrors.id }).from(customErrors).where(owned).limit(1)
  if (!found) throw notFound('Không tìm thấy lỗi riêng này.')
  await runBatch(db, [
    // Mã lỗi riêng là UUID và chỉ gia sư sở hữu mới gắn được, nên không đụng bài của người khác.
    db.update(questionResults).set({ errorId: null }).where(eq(questionResults.errorId, id)),
    db.delete(customErrors).where(owned),
  ])
}

/** Hàm tra nhãn lỗi theo mã, cả lỗi chuẩn lẫn lỗi riêng của gia sư. */
export async function errorLabels(
  db: Db,
  tutorId: string,
): Promise<(id: string) => string | undefined> {
  const custom = new Map((await loadCustomErrors(db, tutorId)).map((e) => [e.id, e.label]))
  return (id) => getError(id)?.label ?? custom.get(id)
}
