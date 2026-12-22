/** Truy vấn dùng ở nhiều màn hình. Khóa: ['health'], ['usage'], ['dashboard'], ['students'], ['exams']. */
import {
  DashboardSchema,
  ExamListSchema,
  HealthSchema,
  StudentListSchema,
  UsageSchema,
} from '@dvs/shared'
import { queryOptions } from '@tanstack/react-query'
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

export const examsQuery = queryOptions({
  queryKey: ['exams'],
  queryFn: async () => (await request(client.exams.$get({ query: {} }), ExamListSchema)).exams,
})
