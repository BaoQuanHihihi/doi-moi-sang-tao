/** Phân tích lỗi bằng AI sau khi chấm (F08). Mỗi đề chỉ giữ bản phân tích mới nhất. */
import { randomUUID } from 'node:crypto'
import type { AnalyzeRequest } from '@dvs/ai'
import { callName } from '@dvs/core'
import { getSkill } from '@dvs/curriculum'
import type { Analysis, Grading, Question } from '@dvs/shared'
import { and, eq, notExists } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { analyses, gradings, questionResults } from '../db/schema'
import { conflict } from '../lib/errors'
import type { AiCalls } from './aiCalls'
import { errorLabels } from './errorLibrary'
import { loadExamDetail } from './examStore'
import { findStudent } from './ownership'

function analyzeItem(
  question: Question,
  grading: Grading,
  labelOf: (id: string) => string | undefined,
): AnalyzeRequest['results'][number] {
  const result = grading.results.find((item) => item.questionId === question.id)
  const status = result?.status ?? 'skipped'
  // Câu đúng không có ghi chú thì không cần gửi nội dung (docs/01 F08).
  const needsContent = status !== 'correct' || result?.note !== undefined
  return {
    questionId: question.id,
    position: question.position,
    type: question.type,
    level: question.level,
    skillId: question.skillId,
    skillTitle: getSkill(question.skillId)?.title,
    status,
    note: result?.note,
    text: needsContent ? question.text : undefined,
    answer: needsContent ? question.answer : undefined,
    chosenOption: result?.chosenOption,
    errorLabel: result?.errorId ? labelOf(result.errorId) : undefined,
  }
}

/**
 * Dấu nhận biết lần chấm hiện tại: mỗi lần chấm đều ghi lại toàn bộ `question_results` với mã mới,
 * nên mã của một dòng bất kỳ đổi khi và chỉ khi đề được chấm lại (hoặc đề đã bị xóa).
 */
async function gradingVersion(db: Db, examId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ id: questionResults.id })
    .from(questionResults)
    .innerJoin(gradings, eq(gradings.id, questionResults.gradingId))
    .where(eq(gradings.examId, examId))
    .limit(1)
  return row?.id
}

/** Phân tích lần chấm đang lưu; nếu đề được chấm lại trong lúc AI chạy thì bỏ kết quả (R4). */
export async function analyzeExam(
  { db, aiCalls }: { db: Db; aiCalls: AiCalls },
  tutorId: string,
  examId: string,
): Promise<Analysis> {
  // Đọc dấu trước nội dung: chấm lại xen giữa thì cùng lắm bỏ một bản phân tích, không lưu nhầm.
  const version = await gradingVersion(db, examId)
  const { exam, grading } = await loadExamDetail(db, tutorId, examId)
  if (!grading || !version)
    throw conflict('not_graded', 'Đề chưa được chấm nên chưa phân tích được.')
  const [student, labelOf] = await Promise.all([
    findStudent(db, tutorId, exam.studentId),
    errorLabels(db, tutorId),
  ])
  const { output } = await aiCalls.run(tutorId, 'analyze', (provider) =>
    provider.analyzeResults({
      student: {
        displayName: callName(student.name),
        grade: student.grade,
        notes: student.notes,
      },
      examTitle: exam.title,
      kind: exam.kind,
      topicIds: exam.topicIds,
      fit: grading.fit,
      durationSec: grading.durationSec,
      results: exam.questions.map((question) => analyzeItem(question, grading, labelOf)),
    }),
  )
  const analysis: Analysis = {
    ...output,
    id: randomUUID(),
    examId: exam.id,
    provider: aiCalls.provider.mode,
    createdAt: Date.now(),
  }
  if ((await gradingVersion(db, exam.id)) !== version) {
    throw conflict(
      'grading_changed',
      'Đề vừa được chấm lại hoặc bị xóa nên bản phân tích này đã cũ. Tải lại để xem kết quả mới nhất.',
    )
  }
  await runBatch(db, [
    db.delete(analyses).where(eq(analyses.examId, exam.id)),
    db.insert(analyses).values(analysis),
    // Chặn nốt khe hở giữa lần kiểm tra trên và batch này.
    db
      .delete(analyses)
      .where(
        and(
          eq(analyses.id, analysis.id),
          notExists(
            db
              .select({ id: questionResults.id })
              .from(questionResults)
              .where(eq(questionResults.id, version)),
          ),
        ),
      ),
  ])
  return analysis
}
