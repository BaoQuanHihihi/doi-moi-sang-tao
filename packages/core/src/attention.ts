import type { Student } from '@dvs/shared'
import { examStats } from './stats'
import type { GradedExam } from './types'

/** Dưới ngưỡng này thì đề gần nhất được coi là quá khó với em. */
const LOW_ACCURACY = 0.4

/**
 * Học sinh có "cần chú ý" không (F02): đề đã chấm gần nhất bị đánh giá Quá khó
 * hoặc tỉ lệ đúng < 40%. Học sinh đã lưu trữ và học sinh chưa có đề nào không bao giờ được gắn cờ.
 */
export function needsAttention(
  student: Pick<Student, 'archivedAt'>,
  latestExam: GradedExam | null | undefined,
): boolean {
  if (student.archivedAt !== null || !latestExam) return false
  const { total, accuracy } = examStats(latestExam.exam, latestExam.grading)
  if (latestExam.grading.fit === 'hard') return true
  return total > 0 && accuracy < LOW_ACCURACY
}
