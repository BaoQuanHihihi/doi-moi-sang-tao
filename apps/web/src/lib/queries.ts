/**
 * Truy vấn dùng ở nhiều màn hình. Khóa: ['health'], ['curriculum'], ['usage'], ['dashboard'], ['students', …], ['exams', …], ['errors', …], ['bank', …].
 * Mọi thứ của học sinh nằm dưới 'students', mọi thứ của đề nằm dưới 'exams', nên làm mới theo tiền tố là đủ.
 */
import {
  BankPageSchema,
  CurriculumSchema,
  DashboardSchema,
  ErrorListSchema,
  ExamDetailSchema,
  ExamListSchema,
  type GeneratedExamKind,
  HealthSchema,
  type Level,
  ProgressSeriesSchema,
  type QuestionType,
  ReportListSchema,
  SkillMapSchema,
  StudentDetailSchema,
  StudentListSchema,
  SuggestionSchema,
  UsageSchema,
} from '@dvs/shared'
import { infiniteQueryOptions, type QueryClient, queryOptions } from '@tanstack/react-query'
import { client, request } from './api'

/** Chế độ AI chỉ đổi khi khởi động lại máy chủ. */
export const healthQuery = queryOptions({
  queryKey: ['health'],
  queryFn: () => request(client.health.$get(), HealthSchema),
  staleTime: Number.POSITIVE_INFINITY,
})

export const usageQuery = queryOptions({
  queryKey: ['usage'],
  queryFn: () => request(client.usage.$get(), UsageSchema),
})

export const dashboardQuery = queryOptions({
  queryKey: ['dashboard'],
  queryFn: () => request(client.dashboard.$get(), DashboardSchema),
})

export const studentsQuery = queryOptions({
  queryKey: ['students'],
  queryFn: async () =>
    (await request(client.students.$get({ query: {} }), StudentListSchema)).students,
})

/** Kèm cả học sinh đã lưu trữ. */
export const allStudentsQuery = queryOptions({
  queryKey: ['students', 'all'],
  queryFn: async () =>
    (await request(client.students.$get({ query: { includeArchived: 'true' } }), StudentListSchema))
      .students,
})

/** Tiền tố khóa của mọi dữ liệu riêng một em. */
export const studentKey = (id: string) => ['students', 'detail', id] as const

export const studentQuery = (id: string) =>
  queryOptions({
    queryKey: studentKey(id),
    queryFn: async () =>
      (await request(client.students[':id'].$get({ param: { id } }), StudentDetailSchema)).student,
  })

export const suggestionQuery = (id: string, kind: GeneratedExamKind) =>
  queryOptions({
    queryKey: [...studentKey(id), 'suggestion', kind],
    queryFn: () =>
      request(
        client.students[':id'].suggestion.$get({ param: { id }, query: { kind } }),
        SuggestionSchema,
      ),
  })

export const skillMapQuery = (id: string) =>
  queryOptions({
    queryKey: [...studentKey(id), 'skill-map'],
    queryFn: () =>
      request(client.students[':id']['skill-map'].$get({ param: { id } }), SkillMapSchema),
  })

export const progressQuery = (id: string) =>
  queryOptions({
    queryKey: [...studentKey(id), 'progress'],
    queryFn: async () =>
      (await request(client.students[':id'].progress.$get({ param: { id } }), ProgressSeriesSchema))
        .points,
  })

/** Báo cáo phụ huynh của một em, mới nhất trước. */
export const studentReportsQuery = (id: string) =>
  queryOptions({
    queryKey: [...studentKey(id), 'reports'],
    queryFn: async () =>
      (await request(client.students[':id'].reports.$get({ param: { id } }), ReportListSchema))
        .reports,
  })

export const examsQuery = queryOptions({
  queryKey: ['exams'],
  queryFn: async () => (await request(client.exams.$get({ query: {} }), ExamListSchema)).exams,
})

export const studentExamsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ['exams', 'student', studentId],
    queryFn: async () =>
      (await request(client.exams.$get({ query: { studentId } }), ExamListSchema)).exams,
  })

export const examQuery = (id: string) =>
  queryOptions({
    queryKey: ['exams', 'detail', id],
    queryFn: () => request(client.exams[':id'].$get({ param: { id } }), ExamDetailSchema),
  })

/** Kho lỗi của một chủ đề, cả lỗi chuẩn lẫn lỗi riêng của gia sư. */
export const topicErrorsQuery = (topicId: string) =>
  queryOptions({
    queryKey: ['errors', 'topic', topicId],
    queryFn: async () => {
      const { common, custom } = await request(
        client.errors.$get({ query: { topicId } }),
        ErrorListSchema,
      )
      return [...custom, ...common]
    },
  })

/** Cả kho lỗi (F12). */
export const errorLibraryQuery = queryOptions({
  queryKey: ['errors', 'all'],
  queryFn: () => request(client.errors.$get({ query: {} }), ErrorListSchema),
})

/** Bộ lọc ngân hàng câu hỏi; trường vắng là không lọc. */
export interface BankFilter {
  q?: string
  /** Tham số truy vấn luôn là chuỗi. */
  grade?: string
  level?: Level
  type?: QuestionType
  topicId?: string
  skillId?: string
}

/** Ngân hàng câu hỏi (F11), tải dần từng trang khi cuộn. */
export const bankQuery = (filter: BankFilter) =>
  infiniteQueryOptions({
    queryKey: ['bank', filter],
    queryFn: ({ pageParam, signal }) =>
      request(
        client.bank.$get({ query: { ...filter, offset: String(pageParam) } }, { init: { signal } }),
        BankPageSchema,
      ),
    initialPageParam: 0,
    getNextPageParam: ({ total }, pages) => {
      const loaded = pages.reduce((sum, { items }) => sum + items.length, 0)
      return loaded < total ? loaded : undefined
    },
  })

/** Mục lục chương trình chỉ đổi khi phát hành bản mới. */
export const curriculumQuery = queryOptions({
  queryKey: ['curriculum'],
  queryFn: async () => (await request(client.curriculum.$get(), CurriculumSchema)).grades,
  staleTime: Number.POSITIVE_INFINITY,
})

/** Học sinh hoặc đề vừa đổi: làm mới danh sách, hồ sơ, tổng quan, ngân hàng câu và lượt AI. */
export function refreshRecords(queryClient: QueryClient): Promise<unknown> {
  return Promise.all(
    ['students', 'exams', 'dashboard', 'usage', 'bank'].map((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  )
}
