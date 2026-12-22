import { MutationCache, QueryCache, QueryClient, type QueryFilters } from '@tanstack/react-query'
import { sessionQuery } from './auth'
import { ApiError, isUnauthorized } from './errors'
import { curriculumQuery, healthQuery } from './queries'

const STALE_MS = 30 * 1000
const MAX_RETRIES = 1

/** Chỉ thử lại khi mất mạng hoặc máy chủ lỗi; lỗi 4xx có thử lại cũng vậy. */
const shouldRetry = (failures: number, error: Error) =>
  failures < MAX_RETRIES &&
  !(error instanceof ApiError && error.status >= 400 && error.status < 500)

/** `onSignedOut` chạy khi máy chủ báo phiên đã hết hạn (401) ở bất kỳ lời gọi nào. */
export function createQueryClient(onSignedOut: () => void): QueryClient {
  const handleError = (error: Error) => {
    // `null` = đã xử lý ở lời gọi 401 trước đó.
    if (!isUnauthorized(error) || queryClient.getQueryData(sessionQuery.queryKey) === null) return
    queryClient.setQueryData(sessionQuery.queryKey, null)
    onSignedOut()
  }
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: { staleTime: STALE_MS, retry: shouldRetry },
      // Mất mạng thì báo lỗi ngay. Mặc định của thư viện là treo rồi tự chạy lại khi có mạng, nghĩa là
      // có thể soạn đề hoặc xóa học sinh vào lúc gia sư không còn chờ nữa.
      mutations: { networkMode: 'always' },
    },
  })
  return queryClient
}

/** Khóa không thuộc tài khoản nào, giữ lại khi đổi tài khoản. */
const SHARED_KEYS: readonly unknown[] = [
  healthQuery.queryKey[0],
  sessionQuery.queryKey[0],
  curriculumQuery.queryKey[0],
]
const ACCOUNT_QUERIES: QueryFilters = {
  predicate: ({ queryKey }) => !SHARED_KEYS.includes(queryKey[0]),
}

/** Bỏ mọi dữ liệu của tài khoản vừa rời đi (đăng nhập, đăng xuất). */
export function clearAccountData(queryClient: QueryClient): void {
  queryClient.removeQueries(ACCOUNT_QUERIES)
}

/** Như trên nhưng màn hình đang mở tải lại ngay; `removeQueries` không báo cho màn hình đang mở. */
export function reloadAccountData(queryClient: QueryClient): Promise<void> {
  return queryClient.resetQueries(ACCOUNT_QUERIES)
}
