import type { ExamListItem } from '@dvs/shared'

export interface Activity {
  id: string
  at: number
  kind: 'graded' | 'created'
  exam: ExamListItem
}

/** Hoạt động gần đây (soạn đề, chấm đề), mới nhất trước; suy ra từ danh sách đề. */
export function recentActivities(exams: readonly ExamListItem[], limit: number): Activity[] {
  return exams
    .flatMap((exam): Activity[] => [
      { id: `${exam.id}-created`, at: exam.createdAt, kind: 'created', exam },
      ...(exam.graded
        ? [{ id: `${exam.id}-graded`, at: exam.graded.gradedAt, kind: 'graded' as const, exam }]
        : []),
    ])
    .sort((a, b) => b.at - a.at)
    .slice(0, limit)
}
