/** Yêu cầu soạn "đề tiếp theo" cho từng học sinh demo, dựng từ seed đúng như ứng dụng sẽ làm. */
import type { GenerateExamRequest } from '@dvs/ai'
import {
  attemptsFromGradedExams,
  computeSkillMap,
  type GradedExam,
  historyDigest,
  suggestMix,
} from '@dvs/core'
import { RECENT_QUESTIONS_MAX } from '@dvs/shared'
import { buildDemoRecords, type DemoRecords } from '../src/services/demoRecords'

type StudentRecord = DemoRecords['students'][number]

function gradedExamsOf(records: DemoRecords, studentId: string): GradedExam[] {
  return records.exams
    .filter((exam) => exam.studentId === studentId)
    .flatMap((exam) => {
      const grading = records.gradings.find((row) => row.examId === exam.id)
      if (!grading) return []
      const analysis = records.analyses.find((row) => row.examId === exam.id)
      return [
        {
          exam: {
            id: exam.id,
            title: exam.title,
            topicIds: exam.topicIds,
            questions: records.questions.filter((question) => question.examId === exam.id),
          },
          grading: {
            gradedAt: grading.gradedAt,
            fit: grading.fit,
            results: records.questionResults
              .filter((row) => row.gradingId === grading.id)
              .map(({ questionId, status, note }) => ({
                questionId,
                status,
                ...(note ? { note } : {}),
              })),
          },
          analysis: analysis ?? null,
        },
      ]
    })
}

function requestFor(records: DemoRecords, student: StudentRecord): GenerateExamRequest {
  const graded = gradedExamsOf(records, student.id)
  const suggestion = suggestMix({ kind: 'practice', gradedExams: graded })
  const skillMap = computeSkillMap(attemptsFromGradedExams(graded))
  const exams = records.exams.filter((exam) => exam.studentId === student.id)
  const examIds = new Set(exams.map((exam) => exam.id))
  return {
    studentId: student.id,
    student: { displayName: student.name, grade: student.grade, notes: student.notes ?? {} },
    kind: 'practice',
    gradeOfContent: student.grade,
    topicIds: exams.at(-1)?.topicIds ?? [],
    skillIds: [],
    gapSkillIds: [...skillMap].flatMap(([id, state]) => (state.status === 'gap' ? [id] : [])),
    mix: suggestion.mix,
    suggestionShift: suggestion.shift,
    suggestionReasons: suggestion.reasons,
    historyDigest: historyDigest(graded),
    // Mới nhất trước, đúng thứ tự `recentQuestions` cần.
    recentQuestions: records.questions
      .filter((question) => examIds.has(question.examId))
      .reverse()
      .slice(0, RECENT_QUESTIONS_MAX)
      .map(({ text, sourceQuestionId }) => ({
        text,
        ...(sourceQuestionId ? { sourceId: sourceQuestionId } : {}),
      })),
  }
}

export async function demoRequests(now: number = Date.now()): Promise<GenerateExamRequest[]> {
  const records = await buildDemoRecords({ tutorId: 'smoke-test', now })
  return records.students.map((student) => requestFor(records, student))
}
