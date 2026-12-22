import type { Curriculum, CustomErrorInput, ErrorList } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useDeferredValue, useRef, useState } from 'react'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { GradeChips } from '@/components/GradeChips'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'
import { SearchInput } from '@/components/ui/search-input'
import { Skeleton } from '@/components/ui/skeleton'
import { curriculumQuery, errorLibraryQuery } from '@/lib/queries'
import { topicIdOf } from '../exam/questionList'
import { ErrorForm } from './ErrorForm'
import {
  buildErrorTree,
  countErrors,
  type ErrorFilter,
  filterErrorTree,
  type LibraryError,
} from './errorTree'
import { TopicErrors } from './TopicErrors'
import { useAddError, useDeleteError } from './useErrorActions'

const NO_FILTER: ErrorFilter = { query: '', grade: null }

function LibrarySkeleton() {
  return (
    <div className="divide-y divide-rule rounded-sheet border border-rule bg-sheet shadow-sheet">
      <span role="status" className="sr-only">
        Đang tải kho lỗi
      </span>
      {[0, 1, 2, 3, 4, 5].map((key) => (
        <div key={key} className="flex h-14 items-center justify-between px-5">
          <Skeleton className="h-5 w-56 max-w-1/2" />
          <Skeleton className="h-4 w-14" />
        </div>
      ))}
    </div>
  )
}

/** Tập mới có hoặc không có `id`. */
function toggled(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  return set.has(id) ? new Set([...set].filter((entry) => entry !== id)) : new Set([...set, id])
}

/** `session` tăng mỗi lần mở để biểu mẫu bắt đầu trống. */
interface FormState {
  isOpen: boolean
  skillId: string
  session: number
}

function Library({ grades, list }: { grades: Curriculum['grades']; list: ErrorList }) {
  const tree = buildErrorTree(grades, list)
  const [filter, setFilter] = useState(NO_FILTER)
  const [openTopics, setOpenTopics] = useState<ReadonlySet<string>>(
    () => new Set(tree.slice(0, 1).map(({ id }) => id)),
  )
  /** Lúc tìm thì mọi chủ đề khớp đều mở sẵn; đây là những chủ đề gia sư gập lại. */
  const [closedInSearch, setClosedInSearch] = useState<ReadonlySet<string>>(new Set())
  const [form, setForm] = useState<FormState>({ isOpen: false, skillId: '', session: 0 })
  const [newErrorId, setNewErrorId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<LibraryError | null>(null)
  const [isDeleteOpen, setDeleteOpen] = useState(false)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement>(null)
  const add = useAddError()
  const remove = useDeleteError()

  // Vẽ lại hàng trăm công thức chậm hơn tốc độ gõ, nên danh sách theo sau ô tìm một nhịp.
  const query = useDeferredValue(filter.query)
  const isSearching = query.trim() !== ''
  const shown = filterErrorTree(tree, { ...filter, query })

  const changeFilter = (next: ErrorFilter) => {
    setFilter(next)
    setClosedInSearch(new Set())
    setNewErrorId(null)
  }
  const openForm = (skillId: string, trigger: HTMLButtonElement) => {
    openerRef.current = trigger
    setForm(({ session }) => ({ isOpen: true, skillId, session: session + 1 }))
  }
  const submit = (input: CustomErrorInput) =>
    add.mutate(input, {
      onSuccess: ({ id, skillId }) => {
        // Bộ lọc đang bật có thể che mất lỗi vừa thêm.
        changeFilter(NO_FILTER)
        setOpenTopics((current) => new Set([...current, topicIdOf(skillId)]))
        setNewErrorId(id)
        setForm((current) => ({ ...current, isOpen: false }))
      },
    })
  const confirmDelete = async () => {
    if (!deleting) return
    await remove.mutateAsync(deleting.id)
    // Nút xóa mất theo lỗi vừa xóa.
    openerRef.current = addButtonRef.current
  }

  return (
    <>
      <PageHeader
        title="Kho lỗi"
        description="Lỗi hay gặp theo từng kỹ năng, kèm cách nhắc. Khi chấm câu sai, các lỗi này hiện ra để bạn chọn nhanh nguyên nhân."
        actions={
          <Button ref={addButtonRef} onClick={(event) => openForm('', event.currentTarget)}>
            <Plus aria-hidden />
            Thêm lỗi riêng
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SearchInput
          aria-label="Tìm lỗi"
          placeholder="Tìm lỗi, kỹ năng, cách nhắc"
          className="w-full sm:w-80"
          value={filter.query}
          onChange={(event) => changeFilter({ ...filter, query: event.target.value })}
        />
        <GradeChips value={filter.grade} onChange={(grade) => changeFilter({ ...filter, grade })} />
        <p role="status" className="text-sm text-ink-soft tabular-nums">
          {countErrors(shown)} lỗi trong {shown.length} chủ đề
        </p>
      </div>
      <div className="rounded-sheet border border-rule bg-sheet shadow-sheet">
        {shown.length === 0 ? (
          <EmptyState
            title="Không có lỗi nào khớp"
            description="Thử từ khác, hoặc thêm lỗi này vào kho của riêng bạn."
            action={
              <Button variant="outline" onClick={() => changeFilter(NO_FILTER)}>
                Bỏ bộ lọc
              </Button>
            }
          />
        ) : (
          shown.map((topic) => (
            <TopicErrors
              key={topic.id}
              topic={topic}
              showGrade={filter.grade === null}
              isOpen={isSearching ? !closedInSearch.has(topic.id) : openTopics.has(topic.id)}
              onToggle={() =>
                isSearching
                  ? setClosedInSearch((current) => toggled(current, topic.id))
                  : setOpenTopics((current) => toggled(current, topic.id))
              }
              // Chờ danh sách bỏ lọc xong mới cuộn tới, không thì phần vẽ thêm phía trên đẩy lỗi đi chỗ khác.
              newErrorId={query === filter.query ? newErrorId : null}
              returnFocusRef={openerRef}
              onAdd={openForm}
              onDelete={(error, trigger) => {
                openerRef.current = trigger
                setDeleting(error)
                setDeleteOpen(true)
              }}
            />
          ))
        )}
      </div>
      <Drawer
        open={form.isOpen}
        onOpenChange={(isOpen) => {
          if (!add.isPending) setForm((current) => ({ ...current, isOpen }))
        }}
        title="Thêm lỗi riêng"
        description="Chỉ mình bạn thấy lỗi này."
        returnFocusRef={openerRef}
      >
        <ErrorForm
          key={form.session}
          grades={grades}
          initialSkillId={form.skillId}
          pending={add.isPending}
          onSubmit={submit}
        />
      </Drawer>
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setDeleteOpen}
        returnFocusRef={openerRef}
        first={{
          title: 'Xóa lỗi này?',
          description: `Lỗi "${deleting?.label ?? ''}" sẽ không còn trong kho và trong gợi ý khi chấm bài.`,
        }}
        second={{
          title: 'Xóa hẳn khỏi kho lỗi?',
          description:
            'Những bài đã chấm có gắn lỗi này sẽ mất nguyên nhân, chỉ còn ghi chú. Không lấy lại được.',
        }}
        confirmLabel="Xóa lỗi"
        onConfirm={confirmDelete}
      />
    </>
  )
}

/** Kho lỗi thường gặp (F12): chủ đề → kỹ năng → lỗi, và lỗi riêng của gia sư. */
export function ErrorLibraryPage() {
  const curriculum = useQuery(curriculumQuery)
  const errors = useQuery(errorLibraryQuery)
  if (curriculum.data && errors.data) {
    return <Library grades={curriculum.data} list={errors.data} />
  }
  const error = curriculum.error ?? errors.error
  return (
    <>
      <PageHeader title="Kho lỗi" />
      {error ? (
        <ErrorState
          error={error}
          title="Chưa tải được kho lỗi"
          onRetry={() => {
            if (!curriculum.data) void curriculum.refetch()
            if (!errors.data) void errors.refetch()
          }}
          retrying={curriculum.isFetching || errors.isFetching}
        />
      ) : (
        <LibrarySkeleton />
      )}
    </>
  )
}
