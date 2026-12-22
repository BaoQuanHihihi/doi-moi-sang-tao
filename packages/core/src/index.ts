/**
 * @dvs/core – logic nghiệp vụ thuần (không I/O): gợi ý độ khó, chấm điểm, bản đồ lỗ hổng,
 * tóm tắt lịch sử cho AI và số liệu báo cáo phụ huynh. Dùng được ở cả API lẫn web.
 */
export { answersMatch, normalizeAnswer } from './answers'
export { needsAttention } from './attention'
export { callName } from './call-name'
export { estimateMinutes, type MixSuggestion, type Shift, splitMix, suggestMix } from './difficulty'
export { formatDayMonth } from './format'
export { historyDigest, topicLabelOf } from './history-digest'
export { mixOfQuestions } from './mix-of-questions'
export {
  type Accuracy,
  accuracyOf,
  publicReportPreview,
  publicReportTitle,
  type Trend,
} from './public-report'
export {
  type BuildReportSummaryInput,
  buildReportSummary,
  newlyFilledSkillIds,
  type ReportExam,
  type ReportGrading,
  type ReportPeriod,
  type SkillMapLike,
} from './report-summary'
export { foldText, searchItems } from './search'
export { examSignature, questionSignature, type SignedQuestion } from './signature'
export {
  attemptsFromGradedExams,
  computeSkillMap,
  type SkillAttempt,
  type SkillState,
  summarizeSkillMap,
} from './skill-map'
export { type ExamStats, examStats } from './stats'
export type { GradedExam, QuestionRef, ResultRef } from './types'
