import type { ResultStatus, SkillStatus } from '@dvs/shared'
import type { GradedExam } from './types'

/** Một lần làm câu gắn với một kỹ năng, lấy từ đề đã chấm. */
export interface SkillAttempt {
  examId: string
  gradedAt: number
  skillId: string
  status: ResultStatus
  /** Giúp tầng API ghép ghi chú chấm vào lịch sử. */
  questionId?: string
}

/** Trạng thái và lịch sử (cũ → mới) của một kỹ năng đã có dữ liệu. */
export interface SkillState {
  status: SkillStatus
  history: readonly SkillAttempt[]
}

/** Mọi trạng thái, theo thứ tự hiển thị trên bản đồ. */
const ALL_STATUSES: readonly SkillStatus[] = ['untested', 'gap', 'filling', 'filled', 'solid']

/** Số đề liên tiếp gần nhất cùng đúng để thành "Đã lấp"; cũng là số đề tối thiểu để "Vững". */
const CONSECUTIVE_FOR_FILLED = 2

/** Chuyển các đề đã chấm thành danh sách lần làm theo từng câu (câu chưa có kết quả = bỏ trống). */
export function attemptsFromGradedExams(gradedExams: readonly GradedExam[]): SkillAttempt[] {
  return gradedExams.flatMap(({ exam, grading }) => {
    const statusByQuestion = new Map(grading.results.map((r) => [r.questionId, r.status]))
    return exam.questions.map(
      (question): SkillAttempt => ({
        examId: exam.id,
        gradedAt: grading.gradedAt,
        skillId: question.skillId,
        status: statusByQuestion.get(question.id) ?? 'skipped',
        questionId: question.id,
      }),
    )
  })
}

/**
 * Phân loại theo kết quả từng đề (cũ → mới; `true` = đúng hết các câu của kỹ năng trong đề đó):
 * - lần gần nhất sai/bỏ trống → đang hổng;
 * - đúng ở mọi đề và có ≥ 2 đề → vững;
 * - đúng ở 2 đề gần nhất liên tiếp → đã lấp;
 * - còn lại (đúng lần gần nhất nhưng trước đó từng sai, hoặc mới đúng một đề) → đang lấp.
 */
function classify(outcomes: readonly boolean[]): SkillStatus {
  const latest = outcomes[outcomes.length - 1]
  if (latest === undefined) return 'untested'
  if (!latest) return 'gap'
  if (outcomes.length >= CONSECUTIVE_FOR_FILLED && outcomes.every(Boolean)) return 'solid'
  if (outcomes.slice(-CONSECUTIVE_FOR_FILLED).every(Boolean) && outcomes.length >= 2) {
    return 'filled'
  }
  return 'filling'
}

/** Kết quả từng đề của một kỹ năng, cũ → mới; mỗi đề chỉ đúng khi mọi câu của kỹ năng đó đúng. */
function outcomesByExam(history: readonly SkillAttempt[]): boolean[] {
  const byExam = new Map<string, boolean>()
  for (const attempt of history) {
    byExam.set(attempt.examId, (byExam.get(attempt.examId) ?? true) && attempt.status === 'correct')
  }
  return [...byExam.values()]
}

/**
 * Tính bản đồ lỗ hổng (F09) bằng quy tắc, không dùng AI. Chỉ kỹ năng đã có dữ liệu mới có
 * mặt trong Map; kỹ năng vắng mặt là "chưa kiểm tra".
 * Đơn vị là **đề**: nhiều câu cùng kỹ năng trong một đề được gộp thành một kết quả của đề đó.
 */
export function computeSkillMap(attempts: readonly SkillAttempt[]): Map<string, SkillState> {
  const bySkill = new Map<string, SkillAttempt[]>()
  for (const attempt of attempts) {
    const list = bySkill.get(attempt.skillId)
    if (list) list.push(attempt)
    else bySkill.set(attempt.skillId, [attempt])
  }

  const map = new Map<string, SkillState>()
  for (const [skillId, list] of bySkill) {
    const history = list.sort((a, b) => a.gradedAt - b.gradedAt)
    map.set(skillId, { status: classify(outcomesByExam(history)), history })
  }
  return map
}

/**
 * Đếm số kỹ năng theo từng trạng thái (luôn đủ 5 khóa).
 * Truyền `allSkillIds` (tập kỹ năng cần xét) để đếm cả kỹ năng chưa kiểm tra; nếu không,
 * "chưa kiểm tra" là 0 vì Map không biết tổng số kỹ năng.
 */
export function summarizeSkillMap(
  map: ReadonlyMap<string, Pick<SkillState, 'status'>>,
  allSkillIds?: Iterable<string>,
): Record<SkillStatus, number> {
  const counts = Object.fromEntries(ALL_STATUSES.map((s) => [s, 0])) as Record<SkillStatus, number>
  for (const { status } of map.values()) counts[status] += 1
  if (allSkillIds) {
    for (const id of new Set(allSkillIds)) if (!map.has(id)) counts.untested += 1
  }
  return counts
}
