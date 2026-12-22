import { useQueries } from '@tanstack/react-query'
import { topicErrorsQuery } from './queries'

export type ErrorLabels = ReadonlyMap<string, string>

/** Nhãn của mọi lỗi trong các chủ đề, tra theo mã lỗi. Chủ đề chưa tải xong thì chưa có nhãn. */
export function useErrorLabels(topicIds: Iterable<string>): ErrorLabels {
  return useQueries({
    queries: [...new Set(topicIds)].map(topicErrorsQuery),
    combine: (queries) =>
      new Map(
        queries.flatMap(({ data }) =>
          (data ?? []).map((error): [string, string] => [error.id, error.label]),
        ),
      ),
  })
}
