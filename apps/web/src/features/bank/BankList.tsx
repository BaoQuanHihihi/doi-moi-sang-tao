import { useDragOperation } from '@dnd-kit/react'
import type { BankItem } from '@dvs/shared'
import { useInfiniteQuery } from '@tanstack/react-query'
import { defaultRangeExtractor, useWindowVirtualizer } from '@tanstack/react-virtual'
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { type BankFilter, bankQuery } from '@/lib/queries'
import { bankDragId } from './drag'

/** Chiều cao ước lượng trước khi đo thật. */
const ROW_ESTIMATE = 230
const OVERSCAN = 4
/** Còn chừng này câu nữa là hết trang đã tải thì tải trang kế. */
const LOAD_AHEAD = 10

function BankSkeleton() {
  return (
    <div>
      <span role="status" className="sr-only">
        Đang tải câu hỏi
      </span>
      {[0, 1, 2, 3].map((key) => (
        <div key={key} className="border-b border-rule px-4 py-4 lg:pl-15">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="mt-3 h-5 w-11/12" />
          <Skeleton className="mt-2 h-5 w-3/5" />
          <Skeleton className="mt-5 h-9 w-full" />
        </div>
      ))}
    </div>
  )
}

interface VirtualRowsProps {
  items: readonly BankItem[]
  renderItem: (item: BankItem) => ReactNode
  /** Đang xem gần hết phần đã tải. */
  onNearEnd: () => void
}

/** Cuộn ảo theo cửa sổ: ngân hàng có hàng trăm câu đầy công thức, vẽ hết một lượt sẽ giật. */
function VirtualRows({ items, renderItem, onNearEnd }: VirtualRowsProps) {
  // `useWindowVirtualizer` trả về đối tượng tự đổi bên trong nên React Compiler không được ghi nhớ.
  'use no memo'
  const listRef = useRef<HTMLUListElement>(null)
  const [scrollMargin, setScrollMargin] = useState(0)
  const { source } = useDragOperation()
  const draggedIndex = source ? items.findIndex(({ id }) => bankDragId(id) === source.id) : -1

  useLayoutEffect(() => {
    // Phần phía trên danh sách có thể đổi chiều cao, nên đo lại sau mỗi lần vẽ.
    const top = listRef.current?.getBoundingClientRect().top ?? 0
    setScrollMargin(Math.round(top + window.scrollY))
  })

  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => ROW_ESTIMATE,
    overscan: OVERSCAN,
    scrollMargin,
    getItemKey: (index) => items[index]?.id ?? index,
    // Câu đang kéo phải còn trên trang dù danh sách đã cuộn đi xa, nếu không lượt kéo bị hủy.
    rangeExtractor: (range) => {
      const shown = defaultRangeExtractor(range)
      return draggedIndex < 0 || shown.includes(draggedIndex)
        ? shown
        : [...shown, draggedIndex].sort((a, b) => a - b)
    },
  })
  const rows = virtualizer.getVirtualItems()
  const isNearEnd =
    virtualizer.range !== null && virtualizer.range.endIndex >= items.length - LOAD_AHEAD
  useEffect(() => {
    if (isNearEnd) onNearEnd()
  }, [isNearEnd, onNearEnd])

  return (
    <ul ref={listRef} className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {rows.map((row) => {
        const item = items[row.index]
        return (
          item && (
            <li
              key={row.key}
              ref={virtualizer.measureElement}
              data-index={row.index}
              aria-setsize={items.length}
              aria-posinset={row.index + 1}
              className="absolute inset-x-0"
              style={{ top: row.start - scrollMargin }}
            >
              {renderItem(item)}
            </li>
          )
        )
      })}
    </ul>
  )
}

interface BankListProps {
  filter: BankFilter
  isFiltered: boolean
  onClearFilters: () => void
  renderItem: (item: BankItem) => ReactNode
}

/** Danh sách câu khớp bộ lọc, tải thêm khi cuộn tới gần cuối. */
export function BankList({ filter, isFiltered, onClearFilters, renderItem }: BankListProps) {
  const {
    data,
    error,
    isPending,
    isFetching,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery(bankQuery(filter))
  if (isPending) return <BankSkeleton />
  if (!data) {
    return (
      <ErrorState
        error={error}
        title="Chưa tải được câu hỏi"
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }
  const items = data.pages.flatMap((page) => page.items)
  const total = data.pages[0]?.total ?? 0
  if (items.length === 0) {
    return isFiltered ? (
      <EmptyState
        title="Không có câu nào khớp"
        description="Thử từ khác hoặc bỏ bớt bộ lọc."
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Bỏ bộ lọc
          </Button>
        }
      />
    ) : (
      <EmptyState
        illustration="notebook"
        title="Ngân hàng chưa có câu nào"
        description="Mỗi đề bạn soạn sẽ tự góp câu hỏi vào đây, đã gắn sẵn lớp, chủ đề và kỹ năng."
      />
    )
  }
  return (
    <>
      <p
        role="status"
        className="border-y border-rule bg-paper/60 px-4 py-2 text-sm text-ink-soft tabular-nums"
      >
        {total} câu
      </p>
      <VirtualRows
        items={items}
        renderItem={renderItem}
        onNearEnd={() => {
          // Trang trước vừa hỏng thì chờ gia sư bấm thử lại, không tự gọi liên tục.
          if (hasNextPage && !isFetching && !isFetchNextPageError) void fetchNextPage()
        }}
      />
      {isFetchNextPageError && (
        <p className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
          Chưa tải được các câu tiếp theo.
          <Button
            variant="outline"
            size="sm"
            pending={isFetching}
            onClick={() => void fetchNextPage()}
          >
            Thử lại
          </Button>
        </p>
      )}
    </>
  )
}
