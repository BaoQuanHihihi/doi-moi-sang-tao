import { cn } from 'cn'
import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import { type RefObject, useEffect, useId, useRef } from 'react'
import { MathText } from '@/components/math/MathText'
import { Button } from '@/components/ui/button'
import { type ErrorSkill, type ErrorTopic, errorsOf, type LibraryError } from './errorTree'

interface ErrorRowProps {
  error: LibraryError
  /** Vừa thêm xong: cuộn tới và tô dạ quang. */
  isNew: boolean
  /** Ngăn kéo thêm lỗi đóng lại thì trả focus về đây. */
  returnFocusRef: RefObject<HTMLElement | null>
  onDelete: (error: LibraryError, trigger: HTMLButtonElement) => void
}

/** Một lỗi như trên bài đã chấm: chỗ em viết bằng bút xanh, lời nhắc của gia sư bằng bút đỏ. */
function ErrorRow({ error, isNew, returnFocusRef, onDelete }: ErrorRowProps) {
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (!isNew) return
    ref.current?.scrollIntoView({ block: 'center' })
    // Trả focus về nút đã mở ngăn kéo thì trang lại cuộn ngược lên, mất dấu lỗi vừa thêm.
    returnFocusRef.current = ref.current
  }, [isNew, returnFocusRef])
  return (
    <li
      ref={ref}
      tabIndex={isNew ? -1 : undefined}
      className={cn(
        'relative grid scroll-my-20 gap-x-8 gap-y-1.5 px-5 py-4 xl:grid-cols-2',
        error.isCustom && 'pr-14',
        isNew && 'bg-marker/25 dark:bg-marker/10',
      )}
    >
      <div className="min-w-0">
        <p className="font-semibold text-pretty">
          <MathText>{error.label}</MathText>
          {error.isCustom && (
            <span className="ml-2 inline-block rounded-sm bg-marker px-1.5 text-xs font-semibold whitespace-nowrap text-[#1b2a41]">
              Của bạn
            </span>
          )}
        </p>
        {error.wrongExample && (
          <p className="mt-1 overflow-x-auto overflow-y-hidden font-exam text-lg text-pen-blue">
            <span className="sr-only">Ví dụ sai: </span>
            <MathText>{error.wrongExample}</MathText>
          </p>
        )}
      </div>
      {error.tip && (
        <p className="min-w-0 font-remark text-sm font-medium text-pretty text-pen-red">
          <span className="sr-only">Cách nhắc: </span>
          <MathText>{error.tip}</MathText>
        </p>
      )}
      {error.isCustom && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 text-ink-soft hover:text-pen-red"
          aria-label={`Xóa lỗi "${error.label}"`}
          onClick={(event) => onDelete(error, event.currentTarget)}
        >
          <Trash2 aria-hidden />
        </Button>
      )}
    </li>
  )
}

interface RowActions {
  newErrorId: string | null
  returnFocusRef: ErrorRowProps['returnFocusRef']
  onAdd: (skillId: string, trigger: HTMLButtonElement) => void
  onDelete: ErrorRowProps['onDelete']
}

function SkillRow({
  skill,
  newErrorId,
  returnFocusRef,
  onAdd,
  onDelete,
}: { skill: ErrorSkill } & RowActions) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="grid border-t border-rule lg:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <div className="flex items-start justify-between gap-3 border-margin-red px-5 pt-3 max-lg:border-l-4 max-lg:pb-1 lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:py-4">
        <h3 id={titleId} className="text-sm font-bold text-pretty max-lg:pt-1.5">
          {skill.title}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="-mr-2 text-ink-soft lg:-ml-3"
          aria-label={`Thêm lỗi riêng cho kỹ năng ${skill.title}`}
          onClick={(event) => onAdd(skill.id, event.currentTarget)}
        >
          <Plus aria-hidden />
          Thêm lỗi
        </Button>
      </div>
      {skill.errors.length > 0 ? (
        <ul className="divide-y divide-rule max-lg:border-l-4 max-lg:border-margin-red">
          {skill.errors.map((error) => (
            <ErrorRow
              key={error.id}
              error={error}
              isNew={error.id === newErrorId}
              returnFocusRef={returnFocusRef}
              onDelete={onDelete}
            />
          ))}
        </ul>
      ) : (
        <p className="px-5 py-4 text-sm text-ink-soft max-lg:border-l-4 max-lg:border-margin-red">
          Chưa ghi lỗi nào.
        </p>
      )}
    </section>
  )
}

interface TopicErrorsProps extends RowActions {
  topic: ErrorTopic
  showGrade: boolean
  isOpen: boolean
  onToggle: () => void
}

/** Một chủ đề của cây: bấm để mở các kỹ năng và lỗi bên trong. */
export function TopicErrors({ topic, showGrade, isOpen, onToggle, ...actions }: TopicErrorsProps) {
  const panelId = useId()
  const errors = errorsOf(topic)
  const customCount = errors.filter(({ isCustom }) => isCustom).length
  return (
    <section className="border-b border-rule-strong/50 last:border-b-0">
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-14 w-full items-center gap-4 px-5 py-3 text-left outline-offset-[-3px] hover:bg-paper-deep/60"
        >
          <span className="min-w-0 flex-1 font-bold text-pretty">
            {topic.title}
            {showGrade && <span className="font-normal text-ink-soft"> (lớp {topic.grade})</span>}
          </span>
          <span className="shrink-0 text-right text-sm text-ink-soft tabular-nums">
            {errors.length} lỗi
            {customCount > 0 && (
              <span className="font-semibold text-ink max-sm:block">
                <span className="max-sm:hidden">, </span>
                {customCount} của bạn
              </span>
            )}
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              'size-5 shrink-0 text-ink-soft transition-transform',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h2>
      <div id={panelId} hidden={!isOpen}>
        {isOpen &&
          topic.skills.map((skill) => <SkillRow key={skill.id} skill={skill} {...actions} />)}
      </div>
    </section>
  )
}
