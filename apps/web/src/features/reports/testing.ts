/** Báo cáo mẫu cho test. */
import type { Report } from '@dvs/shared'

export const report = (patch: Partial<Report> = {}, plan: string | null = 'Ôn c.g.c'): Report => ({
  id: 'bc-1',
  studentId: 'hs-1',
  periodStart: 1,
  periodEnd: 2,
  summary: {
    displayName: 'Hân',
    grade: 7,
    periodStart: 1,
    periodEnd: 2,
    examCount: 3,
    accuracyStart: 0.5,
    accuracyEnd: 0.875,
    filledSkills: [],
    practicingSkills: [],
    gapSkills: [],
    skillCounts: { untested: 0, gap: 0, filling: 0, filled: 0, solid: 0 },
    plan,
  },
  message: 'Chào anh chị',
  shareToken: null,
  revokedAt: null,
  createdAt: 2,
  ...patch,
})
