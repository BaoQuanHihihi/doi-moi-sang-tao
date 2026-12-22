import { move } from '@dnd-kit/helpers'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'
import type { BankItem } from '@dvs/shared'
import { useBlocker, useNavigate } from '@tanstack/react-router'
import { ChevronUp } from 'lucide-react'
import { useRef, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MathText } from '@/components/math/MathText'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { dragDropOptions } from '@/lib/dnd'
import { useDebounced } from '@/lib/useDebounced'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { BankFilterBar } from './BankFilterBar'
import { BankList } from './BankList'
import { BankQuestion } from './BankQuestion'
import { type BankFilters, NO_FILTERS, toBankFilter } from './bankFilter'
import { ComposePaper } from './ComposePaper'
import {
  addItem,
  type ComposeDraft,
  EMPTY_DRAFT,
  insertItem,
  isFull,
  removeItem,
  reorderItems,
  toComposeRequest,
} from './composeDraft'
import { dropIndexOf, isFromBank, jumpToPaper } from './drag'
import { useComposeExam } from './useComposeExam'

const SEARCH_DELAY_MS = 250
const LEAVE_WARNING = 'Đề tự ghép chưa được lưu. Rời trang thì phải ghép lại. Vẫn rời đi?'

/** Mẩu giấy đi theo con trỏ khi kéo một câu từ danh sách. */
function DragSlip({ item }: { item: BankItem }) {
  return (
    <div className="light-paper exam-paper w-80 rounded-sheet border border-ink px-4 py-3 shadow-pop">
      <p className="line-clamp-2">
        <MathText>{item.text}</MathText>
      </p>
    </div>
  )
}

/** Ngân hàng câu hỏi (F11): lọc câu bên trái, ghép thành đề bên phải (điện thoại: ngăn kéo dưới). */
export function BankPage() {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const navigate = useNavigate()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [draft, setDraft] = useState<ComposeDraft>(EMPTY_DRAFT)
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const [openAnswers, setOpenAnswers] = useState<ReadonlySet<string>>(new Set())
  const [isSheetOpen, setSheetOpen] = useState(false)
  const sheetTriggerRef = useRef<HTMLButtonElement>(null)
  const listTopRef = useRef<HTMLElement>(null)
  const isSaved = useRef(false)
  const isDragging = useRef(false)
  const compose = useComposeExam()
  const query = useDebounced(filters.query, SEARCH_DELAY_MS)

  const filter = toBankFilter({ ...filters, query })
  const { items } = draft
  const ids = items.map(({ id }) => id)
  const setItems = (change: (current: readonly BankItem[]) => readonly BankItem[]) =>
    setDraft((current) => ({ ...current, items: change(current.items) }))

  useBlocker({
    shouldBlockFn: () =>
      items.length > 0 && !compose.isPending && !isSaved.current && !window.confirm(LEAVE_WARNING),
    enableBeforeUnload: () => items.length > 0 && !isSaved.current,
  })

  const changeFilters = (next: BankFilters) => {
    setFilters(next)
    // Đang ở giữa danh sách cũ thì về đầu danh sách mới.
    const top = listTopRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) listTopRef.current?.scrollIntoView({ block: 'start' })
  }

  const save = () => {
    const request = toComposeRequest(draft)
    if (!request) return
    compose.mutate(request, {
      onSuccess: ({ examId }) => {
        isSaved.current = true
        void navigate({ to: '/de/$id', params: { id: examId } })
      },
    })
  }

  const toggleAnswer = (id: string) =>
    setOpenAnswers((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const paper = (
    <ComposePaper
      draft={draft}
      onChange={setDraft}
      dropIndex={dropIndex}
      isSaving={compose.isPending}
      onSave={save}
      className={isDesktop ? 'max-h-[calc(100dvh-8.5rem)]' : 'flex-1 px-3'}
    />
  )

  return (
    <DragDropProvider
      {...dragDropOptions}
      onDragStart={() => {
        isDragging.current = true
      }}
      onDragMove={(event, manager) => {
        if (jumpToPaper(event, manager)) event.preventDefault()
        setDropIndex(dropIndexOf(manager.dragOperation, ids))
      }}
      onDragOver={(_event, manager) => setDropIndex(dropIndexOf(manager.dragOperation, ids))}
      onDragEnd={(event) => {
        isDragging.current = false
        setDropIndex(null)
        const { operation, canceled } = event
        if (canceled) return
        if (isFromBank(operation.source)) {
          const index = dropIndexOf(operation, ids)
          const item: BankItem | undefined = operation.source?.data.item
          if (item && index !== null) setItems((current) => insertItem(current, item, index))
          return
        }
        const next = move(ids, event)
        setItems((current) => reorderItems(current, next))
      }}
    >
      <PageHeader
        title="Ngân hàng câu hỏi"
        description="Mọi câu trong các đề của bạn, đã gắn sẵn lớp và kỹ năng. Chọn câu hợp với em rồi ghép thành đề mới."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(21rem,26rem)] max-lg:pb-16">
        <section
          ref={listTopRef}
          aria-label="Danh sách câu hỏi"
          // Đang lưu thì khóa lại: câu thêm lúc này sẽ không có trong đề đã gửi.
          inert={compose.isPending}
          className="min-w-0 scroll-mt-20 rounded-sheet border border-rule bg-sheet shadow-sheet"
        >
          <BankFilterBar value={filters} onChange={changeFilters} />
          <BankList
            filter={filter}
            isFiltered={Object.keys(filter).length > 0}
            onClearFilters={() => changeFilters(NO_FILTERS)}
            renderItem={(item) => (
              <BankQuestion
                item={item}
                isPicked={ids.includes(item.id)}
                isPaperFull={isFull(items)}
                isAnswerOpen={openAnswers.has(item.id)}
                onToggleAnswer={() => toggleAnswer(item.id)}
                onAdd={() => setItems((current) => addItem(current, item))}
                onRemove={() => setItems((current) => removeItem(current, item.id))}
                onFilterSkill={() => changeFilters({ ...NO_FILTERS, scope: item.skillId })}
              />
            )}
          />
        </section>
        {isDesktop && (
          <aside aria-labelledby="de-tu-ghep-tieu-de" className="sticky top-20">
            <h2 id="de-tu-ghep-tieu-de" className="mb-2 text-lg font-bold">
              Đề tự ghép
            </h2>
            {paper}
          </aside>
        )}
      </div>
      {!isDesktop && (
        <>
          <button
            ref={sheetTriggerRef}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setSheetOpen(true)}
            // Mép tờ đề ló lên ngay trên thanh điều hướng.
            className="fixed inset-x-3 bottom-[calc(3.875rem+env(safe-area-inset-bottom))] z-30 flex h-14 items-center justify-between rounded-t-lg border border-b-0 border-ink bg-sheet px-4 text-left shadow-pop"
          >
            <span className="font-bold">Đề tự ghép</span>
            <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
              {items.length} câu
              <ChevronUp className="size-5" aria-hidden />
            </span>
          </button>
          <BottomSheet
            open={isSheetOpen}
            onOpenChange={setSheetOpen}
            title="Đề tự ghép"
            returnFocusRef={sheetTriggerRef}
            keepOnEscapeRef={isDragging}
          >
            {paper}
          </BottomSheet>
        </>
      )}
      <DragOverlay dropAnimation={null} disabled={(source) => !isFromBank(source)}>
        {(source) => {
          const item: BankItem | undefined = source.data.item
          return item ? <DragSlip item={item} /> : null
        }}
      </DragOverlay>
    </DragDropProvider>
  )
}
