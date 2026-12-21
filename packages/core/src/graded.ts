import type { Fit } from '@dvs/shared'
import type { GradedExam } from './types'

/** Sắp các đề đã chấm từ mới nhất đến cũ nhất theo thời điểm chấm (ổn định khi bằng nhau). */
export function sortLatestFirst(gradedExams: readonly GradedExam[]): GradedExam[] {
  return [...gradedExams].sort((a, b) => b.grading.gradedAt - a.grading.gradedAt)
}

/** Bước dịch độ khó theo đánh giá độ vừa sức: quá dễ +1, vừa sức 0, quá khó −1. */
export function fitStep(fit: Fit | null | undefined): -1 | 0 | 1 | undefined {
  if (fit === 'easy') return 1
  if (fit === 'hard') return -1
  if (fit === 'ok') return 0
  return undefined
}
