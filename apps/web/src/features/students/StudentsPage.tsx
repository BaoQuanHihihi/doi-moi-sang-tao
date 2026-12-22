import { GradeSchema, type StudentSummary } from '@dvs/shared'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { allStudentsQuery, examsQuery, studentsQuery } from '@/lib/queries'
import { accuracyByStudent, filterStudents } from './insights'
import { StudentCard } from './StudentCard'
import { CreateStudentDrawer } from './StudentDrawers'

const ALL_GRADES = 'all'
const GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'

interface Filters {
  query: string
  grade: number | null
  showArchived: boolean
}
const NO_FILTERS: Filters = { query: '', grade: null, showArchived: false }

function FilterBar({ value, onChange }: { value: Filters; onChange: (next: Filters) => void }) {
  const switchId = useId()
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="relative w-full sm:w-72">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-[1.125rem] -translate-y-1/2 text-ink-soft"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Tìm học sinh theo tên"
          placeholder="Tìm theo tên"
          className="pl-10"
          value={value.query}
          onChange={(event) => onChange({ ...value, query: event.target.value })}
        />
      </div>
      <RadioGroup
        aria-label="Lọc theo lớp"
        value={value.grade === null ? ALL_GRADES : String(value.grade)}
        onValueChange={(grade) =>
          onChange({ ...value, grade: grade === ALL_GRADES ? null : Number(grade) })
        }
      >
        <RadioChip value={ALL_GRADES} className="px-3">
          Mọi lớp
        </RadioChip>
        {GradeSchema.def.values.map((grade) => (
          <RadioChip
            key={grade}
            value={String(grade)}
            className="px-3.5"
            aria-label={`Lớp ${grade}`}
          >
            {grade}
          </RadioChip>
        ))}
      </RadioGroup>
      <label htmlFor={switchId} className="flex h-11 items-center gap-3 text-sm font-medium">
        <Switch
          id={switchId}
          checked={value.showArchived}
          onCheckedChange={(showArchived) => onChange({ ...value, showArchived })}
        />
        Hiện cả em đã lưu trữ
      </label>
    </div>
  )
}

function StudentGridSkeleton() {
  return (
    <div className={GRID}>
      <span role="status" className="sr-only">
        Đang tải danh sách học sinh
      </span>
      {[0, 1, 2].map((key) => (
        <div key={key} className="rounded-sheet border border-rule bg-sheet shadow-sheet">
          <div className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-11 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-2 h-4 w-12" />
            </div>
          </div>
          <Skeleton className="h-21 rounded-none" />
          <div className="flex h-12 items-center px-4">
            <Skeleton className="h-4 w-14" />
          </div>
        </div>
      ))}
    </div>
  )
}

interface StudentGridProps {
  students: readonly StudentSummary[]
  filters: Filters
  onAdd: () => void
  onClearFilters: () => void
}

function StudentGrid({ students, filters, onAdd, onClearFilters }: StudentGridProps) {
  const exams = useQuery(examsQuery)
  const accuracies = accuracyByStudent(exams.data ?? [])
  const shown = filterStudents(students, filters)
  if (students.length === 0) {
    return (
      <EmptyState
        illustration="notebook"
        title="Chưa có học sinh nào"
        description="Ghi lớp và vài dòng về chỗ em hay sai. Đề soạn ra sẽ bám theo những ghi chú đó."
        action={
          <Button variant="outline" onClick={onAdd}>
            <Plus aria-hidden />
            Thêm học sinh đầu tiên
          </Button>
        }
      />
    )
  }
  if (shown.length === 0) {
    return (
      <EmptyState
        illustration="sheet"
        title="Không có em nào khớp"
        description="Thử tên khác hoặc bỏ lọc theo lớp."
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Bỏ bộ lọc
          </Button>
        }
      />
    )
  }
  return (
    <ul className={GRID}>
      {shown.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          // Danh sách đề tải riêng; trong lúc chờ vẫn có tỉ lệ đúng của đề gần nhất.
          accuracies={
            accuracies.get(student.id) ??
            (student.lastAccuracy === null ? [] : [student.lastAccuracy])
          }
        />
      ))}
    </ul>
  )
}

/** Danh sách học sinh (F02). */
export function StudentsPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [isAdding, setIsAdding] = useState(false)
  const addRef = useRef<HTMLButtonElement>(null)
  const { data, error, isPending, isFetching, refetch } = useQuery({
    ...(filters.showArchived ? allStudentsQuery : studentsQuery),
    placeholderData: keepPreviousData,
  })
  return (
    <>
      <PageHeader
        title="Học sinh"
        actions={
          <Button ref={addRef} onClick={() => setIsAdding(true)}>
            <Plus aria-hidden />
            Thêm học sinh
          </Button>
        }
      />
      <FilterBar value={filters} onChange={setFilters} />
      {isPending ? (
        <StudentGridSkeleton />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được danh sách học sinh"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : (
        <StudentGrid
          students={data}
          filters={filters}
          onAdd={() => setIsAdding(true)}
          onClearFilters={() => setFilters({ ...NO_FILTERS, showArchived: filters.showArchived })}
        />
      )}
      <CreateStudentDrawer open={isAdding} onOpenChange={setIsAdding} returnFocusRef={addRef} />
    </>
  )
}
