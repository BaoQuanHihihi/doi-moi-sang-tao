/** Số liệu của một học sinh: gợi ý độ khó (F04), bản đồ lỗ hổng (F09), tiến độ. */
import {
  attemptsFromGradedExams,
  computeSkillMap,
  estimateMinutes,
  examStats,
  type SkillState,
  suggestMix,
  summarizeSkillMap,
} from '@dvs/core'
import { getSkill, type Skill, TOPICS } from '@dvs/curriculum'
import type { Fit, GeneratedExamKind, Grade, ResultStatus, SkillStatus } from '@dvs/shared'
import type { Db } from '../db/client'
import { type GradedRecord, loadGradedRecords } from './examStore'
import { findStudent } from './ownership'

export function skillMapOf(records: readonly GradedRecord[]): Map<string, SkillState> {
  return computeSkillMap(attemptsFromGradedExams(records))
}

export async function getSuggestion(
  db: Db,
  tutorId: string,
  studentId: string,
  kind?: GeneratedExamKind,
) {
  await findStudent(db, tutorId, studentId)
  const gradedExams = await loadGradedRecords(db, tutorId, [studentId])
  // Chưa có đề nào được chấm thì gợi ý làm đề đầu vào trước (F03 bước 1).
  const recommendedKind: GeneratedExamKind = gradedExams.length === 0 ? 'diagnostic' : 'practice'
  const chosen = kind ?? recommendedKind
  const suggestion = suggestMix({ kind: chosen, gradedExams })
  return {
    kind: chosen,
    recommendedKind,
    ...suggestion,
    estimatedMinutes: estimateMinutes(suggestion.mix),
  }
}

export interface SkillHistoryItem {
  examId: string
  examTitle: string
  gradedAt: number
  questionId: string | undefined
  status: ResultStatus
  note?: string | undefined
  /** Lỗi thường gặp đã gắn khi chấm. */
  errorId?: string | undefined
}

export interface SkillMapSkill {
  skillId: string
  title: string
  status: SkillStatus
  /** Cũ → mới. */
  history: SkillHistoryItem[]
}

export interface SkillMapTopic {
  topicId: string
  title: string
  grade: Grade
  skills: SkillMapSkill[]
}

function historyOf(state: SkillState | undefined, byExam: ReadonlyMap<string, GradedRecord>) {
  return (state?.history ?? []).map((attempt): SkillHistoryItem => {
    const record = byExam.get(attempt.examId)
    const result = record?.grading.results.find((r) => r.questionId === attempt.questionId)
    return {
      examId: attempt.examId,
      examTitle: record?.exam.title ?? '',
      gradedAt: attempt.gradedAt,
      questionId: attempt.questionId,
      status: attempt.status,
      note: result?.note,
      errorId: result?.errorId,
    }
  })
}

/** Mọi chủ đề của lớp em đang học, cộng các chủ đề lớp khác đã từng có câu được chấm. */
export async function getSkillMap(db: Db, tutorId: string, studentId: string) {
  const student = await findStudent(db, tutorId, studentId)
  const records = await loadGradedRecords(db, tutorId, [studentId])
  const map = skillMapOf(records)
  const byExam = new Map(records.map((record) => [record.exam.id, record]))
  const testedTopics = new Set([...map.keys()].map((id) => getSkill(id)?.topicId))
  const shown = TOPICS.filter(
    (topic) => topic.grade === student.grade || testedTopics.has(topic.id),
  )
  const toSkill = (skill: Skill): SkillMapSkill => {
    const state = map.get(skill.id)
    return {
      skillId: skill.id,
      title: skill.title,
      status: state?.status ?? 'untested',
      history: historyOf(state, byExam),
    }
  }
  const topics = shown.map(
    (topic): SkillMapTopic => ({
      topicId: topic.id,
      title: topic.title,
      grade: topic.grade,
      skills: topic.skills.map(toSkill),
    }),
  )
  const counts = summarizeSkillMap(
    map,
    topics.flatMap((topic) => topic.skills.map((skill) => skill.skillId)),
  )
  return { summary: { tested: map.size, counts }, topics }
}

export interface ProgressPoint {
  examId: string
  title: string
  gradedAt: number
  fit: Fit
  correct: number
  total: number
  accuracy: number
  /** Số kỹ năng Đã lấp / Vững tính tới hết đề này. */
  filled: number
  solid: number
}

export async function getProgress(db: Db, tutorId: string, studentId: string) {
  await findStudent(db, tutorId, studentId)
  const records = await loadGradedRecords(db, tutorId, [studentId])
  const points = records.map((record, index): ProgressPoint => {
    const { correct, total, accuracy } = examStats(record.exam, record.grading)
    const counts = summarizeSkillMap(skillMapOf(records.slice(0, index + 1)))
    return {
      examId: record.exam.id,
      title: record.exam.title,
      gradedAt: record.grading.gradedAt,
      fit: record.grading.fit,
      correct,
      total,
      accuracy,
      filled: counts.filled,
      solid: counts.solid,
    }
  })
  return { points }
}
