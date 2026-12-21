import {
  FIT_LABELS,
  type GeneratedExamKind,
  type Level,
  type LevelCounts,
  type Mix,
} from '@dvs/shared'
import { formatDayMonth } from './format'
import { fitStep, sortLatestFirst } from './graded'
import { examStats } from './stats'
import type { GradedExam } from './types'

/** Độ dịch độ khó, từ −2 (giảm mạnh) đến +2 (tăng mạnh). */
export type Shift = -2 | -1 | 0 | 1 | 2

/** Kết quả gợi ý cơ cấu đề (F04), kèm lý do tiếng Việt để hiển thị cho gia sư. */
export interface MixSuggestion {
  mix: Mix
  shift: Shift
  reasons: string[]
}

/** Tổng số câu theo mức (chưa tách trắc nghiệm/tự luận). */
type LevelTotals = Readonly<Record<Level, number>>

/** Bảng cơ cấu theo shift (docs/01 F04). */
const MIX_BY_SHIFT: Readonly<Record<Shift, LevelTotals>> = {
  [-2]: { easy: 5, medium: 2, hard: 1 },
  [-1]: { easy: 4, medium: 3, hard: 1 },
  0: { easy: 3, medium: 3, hard: 2 },
  1: { easy: 2, medium: 3, hard: 3 },
  2: { easy: 1, medium: 3, hard: 4 },
}

/** Cơ cấu mặc định của đề kiểm tra đầu vào. */
const DIAGNOSTIC_TOTALS: LevelTotals = { easy: 3, medium: 4, hard: 3 }

/** Phút làm một câu theo mức (docs/01 F03 bước 3). */
const MINUTES_PER_QUESTION: Readonly<Record<Level, number>> = { easy: 2, medium: 4, hard: 7 }

/** Ngưỡng tỉ lệ đúng khi gia sư chưa đánh giá độ vừa sức. */
const HIGH_ACCURACY = 0.9
const LOW_ACCURACY = 0.4

const MAX_SHIFT = 2
const PATTERNS_IN_REASON = 2

/** Chia mỗi mức thành trắc nghiệm/tự luận: `mcq = round(n/2)`, `essay = n − mcq`. */
export function splitMix(totals: LevelTotals): Mix {
  const split = (level: Level) => Math.round(totals[level] / 2)
  const mcq: LevelCounts = {
    easy: split('easy'),
    medium: split('medium'),
    hard: split('hard'),
  }
  return {
    mcq,
    essay: {
      easy: totals.easy - mcq.easy,
      medium: totals.medium - mcq.medium,
      hard: totals.hard - mcq.hard,
    },
  }
}

function clampShift(value: number): Shift {
  return Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, value)) as Shift
}

function describeFit(fit: GradedExam['grading']['fit']): string {
  return fit ? FIT_LABELS[fit].toLowerCase() : 'chưa nhận xét độ vừa sức'
}

function describeDirection(shift: Shift): string {
  if (shift < 0) return 'Giảm câu khó, thêm câu dễ để em lấy lại đà.'
  if (shift > 0) return 'Tăng câu khó để em thử sức.'
  return 'Giữ mức cân bằng.'
}

function patternsReason(latestFirst: readonly GradedExam[]): string | undefined {
  const patterns = latestFirst.find((graded) => graded.analysis)?.analysis?.patterns
  if (!patterns || patterns.length === 0) return undefined
  const top = patterns.slice(0, PATTERNS_IN_REASON).map((p) => p.trim().replace(/\.+$/, ''))
  return `Phân tích gần nhất: ${top.join('; ')}.`
}

/**
 * Gợi ý cơ cấu độ khó cho đề kế tiếp bằng quy tắc minh bạch (F04), không dùng AI.
 *
 * - Đề kiểm tra đầu vào: luôn 3 dễ / 4 trung bình / 3 khó.
 * - Đề luyện: `shift` tính từ đề đã chấm gần nhất (theo `gradedAt`):
 *   đánh giá vừa sức nếu có, nếu không thì theo tỉ lệ đúng (≥ 90% → +1, < 40% → −1);
 *   hai đề gần nhất cùng đánh giá "quá dễ"/"quá khó" thì dịch thêm một bậc; kẹp trong [−2, 2].
 */
export function suggestMix(input: {
  kind: GeneratedExamKind
  gradedExams: readonly GradedExam[]
}): MixSuggestion {
  if (input.kind === 'diagnostic') {
    return {
      mix: splitMix(DIAGNOSTIC_TOTALS),
      shift: 0,
      reasons: [
        'Đề kiểm tra đầu vào: trải đều các kỹ năng với 3 câu dễ, 4 câu trung bình, 3 câu khó.',
      ],
    }
  }

  const latestFirst = sortLatestFirst(input.gradedExams)
  const [last, previous] = latestFirst
  if (!last) {
    return {
      mix: splitMix(MIX_BY_SHIFT[0]),
      shift: 0,
      reasons: [
        'Chưa có kết quả nào, nên dùng mức cân bằng. Sau khi chấm, đề kế tiếp sẽ tự điều chỉnh.',
      ],
    }
  }

  const stats = examStats(last.exam, last.grading)
  const lastStep = fitStep(last.grading.fit)
  const reasons = [
    `Đề gần nhất (${formatDayMonth(last.grading.gradedAt)}): ${describeFit(last.grading.fit)}, đúng ${stats.correct}/${stats.total} câu.`,
  ]

  let shift: number = lastStep ?? accuracyStep(stats.accuracy)
  const previousStep = previous ? fitStep(previous.grading.fit) : undefined
  if (lastStep !== undefined && lastStep !== 0 && previousStep === lastStep) {
    shift += lastStep
    reasons.push(
      `Hai đề liên tiếp cùng nhận xét «${describeFit(last.grading.fit)}», nên điều chỉnh mạnh hơn.`,
    )
  }

  const clamped = clampShift(shift)
  reasons.push(describeDirection(clamped))
  const patterns = patternsReason(latestFirst)
  if (patterns) reasons.push(patterns)

  return { mix: splitMix(MIX_BY_SHIFT[clamped]), shift: clamped, reasons }
}

function accuracyStep(accuracy: number): -1 | 0 | 1 {
  if (accuracy >= HIGH_ACCURACY) return 1
  if (accuracy < LOW_ACCURACY) return -1
  return 0
}

/** Ước tính thời gian làm bài (phút): Dễ 2, Trung bình 4, Khó 7 phút mỗi câu. */
export function estimateMinutes(mix: Mix): number {
  const levels = Object.keys(MINUTES_PER_QUESTION) as Level[]
  return levels.reduce(
    (sum, level) => sum + (mix.mcq[level] + mix.essay[level]) * MINUTES_PER_QUESTION[level],
    0,
  )
}
