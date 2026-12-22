import type { Grade, SkillMap } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { skillMapQuery, studentQuery } from '@/lib/queries'
import { ProgressSheet } from '../students/overview/ProgressSheet'
import { MapFilters } from './MapFilters'
import { MapSummary } from './MapSummary'
import {
  gradesOf,
  isTested,
  latestChange,
  type MapFilter,
  type MapSkill,
  type MapTopic,
  visibleTopics,
} from './model'
import type { CellChange } from './SkillCell'
import { SkillDrawer } from './SkillDrawer'
import { BlankTopicRow, TopicRow } from './TopicRow'

/** Các ô vừa đổi được tô lần lượt, cách nhau một nhịp ngắn. */
const SWEEP_START_MS = 250
const SWEEP_STEP_MS = 110

function MapSkeleton() {
  return (
    <div className="rounded-sheet border border-rule bg-sheet p-5 shadow-sheet">
      <span role="status" className="sr-only">
        Đang tải bản đồ lỗ hổng
      </span>
      <Skeleton className="h-6 w-60" />
      <Skeleton className="mt-4 h-9 w-full max-w-xl" />
      <div className="mt-8 grid grid-cols-2 gap-2 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: các khối chờ giống hệt nhau
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
    </div>
  )
}

interface MapSheetProps {
  map: SkillMap
  studentId: string
  studentGrade: Grade
}

function MapSheet({ map, studentId, studentGrade }: MapSheetProps) {
  const titleId = useId()
  const grades = gradesOf(map.topics)
  const [filter, setFilter] = useState<MapFilter>({ grade: null, topicId: null })
  const [openTopics, setOpenTopics] = useState<ReadonlySet<string>>(new Set())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isDrawerOpen, setDrawerOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const topics = visibleTopics(map.topics, filter)
  // Lọc còn đúng một chủ đề thì mở sẵn, không bắt bấm thêm.
  const isFull = (topic: MapTopic) => filter.topicId !== null || isTested(topic)
  const full = topics.filter(isFull)
  const folded = topics.filter((topic) => !isFull(topic))
  const isAllOpen = folded.every((topic) => openTopics.has(topic.topicId))

  const change = latestChange(map.topics)
  const changedIds = topics
    .flatMap((topic) => topic.skills.map((skill) => skill.skillId))
    .filter((id) => change?.previous.has(id))
  const changes = new Map(
    changedIds.flatMap((id, index): [string, CellChange][] => {
      const from = change?.previous.get(id)
      if (!change || !from) return []
      return [
        [id, { from, examId: change.examId, delayMs: SWEEP_START_MS + index * SWEEP_STEP_MS }],
      ]
    }),
  )

  // Tra lại theo mã để ngăn kéo luôn hiện dữ liệu mới nhất.
  const selection =
    map.topics
      .flatMap((topic) => topic.skills.map((skill) => ({ skill, topic })))
      .find(({ skill }) => skill.skillId === selectedId) ?? null
  const from = selectedId === null ? undefined : change?.previous.get(selectedId)

  const openSkill = (skill: MapSkill, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger
    setSelectedId(skill.skillId)
    setDrawerOpen(true)
  }
  const rowProps = { showGrade: grades.length > 1, changes, onOpenSkill: openSkill }
  const toggleTopic = (topicId: string) =>
    setOpenTopics((current) =>
      current.has(topicId)
        ? new Set([...current].filter((id) => id !== topicId))
        : new Set([...current, topicId]),
    )

  return (
    <section
      aria-labelledby={titleId}
      className="relative overflow-hidden rounded-sheet border border-rule-strong/60 bg-sheet shadow-sheet"
    >
      <h2 id={titleId} className="sr-only">
        Bản đồ lỗ hổng
      </h2>
      <MapSummary map={map} studentId={studentId} studentGrade={studentGrade} change={change} />
      <MapFilters topics={map.topics} grades={grades} filter={filter} onChange={setFilter} />
      <div>
        {full.map((topic) => (
          <TopicRow key={topic.topicId} topic={topic} {...rowProps} />
        ))}
        {folded.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-rule bg-paper/60 py-2 pr-2 pl-5">
            <h3 className="font-bold">{folded.length} chủ đề chưa có bài làm</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setOpenTopics(isAllOpen ? new Set() : new Set(folded.map((topic) => topic.topicId)))
              }
            >
              {isAllOpen ? 'Thu gọn tất cả' : 'Mở tất cả'}
            </Button>
          </div>
        )}
        {folded.map((topic) => (
          <BlankTopicRow
            key={topic.topicId}
            topic={topic}
            {...rowProps}
            isOpen={openTopics.has(topic.topicId)}
            onToggle={() => toggleTopic(topic.topicId)}
          />
        ))}
      </div>
      <SkillDrawer
        selection={selection}
        open={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        returnFocusRef={triggerRef}
        studentId={studentId}
        change={change && from ? { from, gradedAt: change.gradedAt } : undefined}
      />
    </section>
  )
}

/** Tab Bản đồ lỗ hổng (F09). */
export function SkillMapPage({ studentId }: { studentId: string }) {
  const map = useQuery(skillMapQuery(studentId))
  const student = useQuery(studentQuery(studentId))
  return (
    <div className="grid gap-6">
      {map.isPending || student.isPending ? (
        <MapSkeleton />
      ) : map.data && student.data ? (
        <MapSheet map={map.data} studentId={studentId} studentGrade={student.data.grade} />
      ) : (
        <ErrorState
          error={map.error ?? student.error}
          title="Chưa tải được bản đồ lỗ hổng"
          onRetry={() => {
            void map.refetch()
            void student.refetch()
          }}
          retrying={map.isFetching || student.isFetching}
          className="rounded-sheet border border-rule bg-sheet"
        />
      )}
      <ProgressSheet studentId={studentId} />
    </div>
  )
}
