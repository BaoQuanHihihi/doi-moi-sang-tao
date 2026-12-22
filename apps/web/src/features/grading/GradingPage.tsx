import {
  type ExamDetail,
  FIT_LABELS,
  FitSchema,
  type PhotoGradeItem,
  type ResultStatus,
} from '@dvs/shared'
import { useBlocker, useNavigate } from '@tanstack/react-router'
import { Camera, Check } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { useErrorLabels } from '@/lib/useErrorLabels'
import { ExamGate } from '../exam/ExamGate'
import { BackToStudent } from '../exam/ExamHeader'
import { topicIdOf } from '../exam/questionList'
import { GradingClock } from './GradingClock'
import {
  clearNote,
  createGradingDraft,
  gradeOf,
  type QuestionGrade,
  setStatus,
  toGradingRequest,
  ungradedNumbers,
  withGrade,
} from './gradingDraft'
import { PhotoDialog } from './PhotoDialog'
import {
  type Applied,
  applySuggestions,
  markReviewed,
  reviewNumbers,
  type Suggestions,
  withoutStaleNote,
} from './photoSuggestions'
import { QuestionCard } from './QuestionCard'
import { useGradingKeys } from './useGradingKeys'
import { usePhotos } from './usePhotos'
import { isGradingOutdated, useSaveGrading } from './useSaveGrading'

const LEAVE_WARNING = 'Kết quả chấm chưa được lưu. Rời trang thì phải chấm lại. Vẫn rời đi?'

/** Còn ít câu mới liệt kê, để dòng chữ cạnh nút Lưu không quá dài. */
const MISSING_SHOWN_MAX = 3

/** Đưa phần tử vào tầm nhìn và nhận focus, để bàn phím và trình đọc màn hình đi theo. */
function reveal(element: HTMLElement | null | undefined) {
  if (!element) return
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  element.focus({ preventScroll: true })
  element.scrollIntoView({ block: 'start', behavior: isReduced ? 'auto' : 'smooth' })
}

/** Việc còn thiếu trước khi lưu được (R2). */
function missingNote(ungraded: readonly number[], hasFit: boolean): string | null {
  if (ungraded.length > 0) return `Còn câu ${ungraded.join(', ')} chưa chấm.`
  return hasFit ? null : 'Chọn đề có vừa sức không rồi lưu.'
}

/** "Đã điền 5 câu. Giữ nguyên 2 câu bạn đã chấm." */
function appliedMessage({ filled, kept }: Applied, total: number): string {
  const unread = total - filled - kept
  return [
    filled > 0 ? `AI đã điền ${filled} câu, bạn xem lại rồi lưu.` : 'AI chưa điền câu nào.',
    kept > 0 && `Giữ nguyên ${kept} câu bạn đã chấm.`,
    unread > 0 && `${unread} câu AI không đọc được, bạn tự chấm nhé.`,
  ]
    .filter(Boolean)
    .join(' ')
}

function GradingWorkspace({ detail }: { detail: ExamDetail }) {
  const { exam, student, grading } = detail
  const { questions } = exam
  const navigate = useNavigate()
  const fitId = useId()
  const [initial] = useState(() => createGradingDraft(questions, grading))
  const [draft, setDraft] = useState(initial)
  // Bằng số câu khi đang ở phần chọn độ vừa sức: lúc đó phím chấm không được đụng tới câu nào.
  const [current, setCurrent] = useState(0)
  const cards = useRef<(HTMLLIElement | null)[]>([])
  const fitRef = useRef<HTMLElement>(null)
  // Chấm lại thì cộng tiếp vào thời gian đã chấm lần trước.
  const secondsRef = useRef(grading?.durationSec ?? 0)
  const isSaved = useRef(false)

  const [suggestions, setSuggestions] = useState<Suggestions>({})
  const [isPhotoOpen, setPhotoOpen] = useState(false)
  const photos = usePhotos()
  const photoButtonRef = useRef<HTMLButtonElement>(null)
  /** Câu sẽ mở ra khi hộp thoại ảnh đóng lại. */
  const revealAfterPhotos = useRef<number | null>(null)

  const labels = useErrorLabels(questions.map((question) => topicIdOf(question.skillId)))
  const save = useSaveGrading(exam.id)

  const isDirty = draft !== initial
  useBlocker({
    // Đang lưu thì bản chấm đã gửi đi, rời trang không mất gì.
    shouldBlockFn: () =>
      isDirty && !save.isPending && !isSaved.current && !window.confirm(LEAVE_WARNING),
    enableBeforeUnload: () => isDirty && !isSaved.current,
  })

  const goTo = (index: number) => {
    if (index < 0) return
    if (index >= questions.length) {
      setCurrent(questions.length)
      reveal(fitRef.current)
      return
    }
    setCurrent(index)
    reveal(cards.current[index])
  }

  const update = (index: number, change: (grade: QuestionGrade) => QuestionGrade) => {
    const question = questions[index]
    if (!question) return
    const suggestion = suggestions[question.id]
    const revise = (grade: QuestionGrade) => withoutStaleNote(change(grade), suggestion)
    const before = gradeOf(draft, question.id)
    const after = revise(before)
    setDraft((state) => withGrade(state, question.id, revise(gradeOf(state, question.id))))
    // Bấm lại đúng kết quả AI đã điền cũng là xác nhận.
    setSuggestions((state) => markReviewed(state, question.id))
    // Vừa chấm đúng lần đầu thì sang câu sau luôn; câu sai thì ở lại để chọn nguyên nhân.
    if (before.status === null && after.status === 'correct') goTo(index + 1)
  }

  const skipNote = (index: number) => {
    const question = questions[index]
    if (!question || gradeOf(draft, question.id).status === null) return
    update(index, clearNote)
    goTo(index + 1)
  }

  const applyPhotos = (items: PhotoGradeItem[]) => {
    const applied = applySuggestions({ questions, initial, draft, suggestions, items, labels })
    setDraft(applied.draft)
    setSuggestions(applied.suggestions)
    const [firstUnsure = 1] = reviewNumbers(questions, applied.suggestions)
    revealAfterPhotos.current = firstUnsure - 1
    setPhotoOpen(false)
    if (applied.filled > 0) toast.success(appliedMessage(applied, questions.length))
    else toast.warning(appliedMessage(applied, questions.length))
  }

  useGradingKeys({
    isEnabled: !save.isPending && !isPhotoOpen,
    onStatus: (status: ResultStatus) => {
      const question = questions[current]
      if (question) update(current, (grade) => setStatus(question, grade, status, labels))
    },
    onSkipNote: () => skipNote(current),
    onMove: (step) => goTo(current + step),
  })

  const ungraded = ungradedNumbers(questions, draft)
  const missing = missingNote(ungraded, draft.fit !== null)
  const toReview = reviewNumbers(questions, suggestions)
  const submit = () => {
    const request = toGradingRequest(
      questions,
      draft,
      secondsRef.current,
      Object.keys(suggestions).length > 0 ? 'photo' : 'manual',
    )
    if (!request) return
    const openResults = () => {
      isSaved.current = true
      void navigate({ to: '/de/$id/ket-qua', params: { id: exam.id } })
    }
    save.mutate(request, {
      onSuccess: openResults,
      onError: (error) => {
        if (isGradingOutdated(error)) openResults()
      },
    })
  }

  return (
    <div className="mx-auto max-w-[46rem]">
      <header className="mb-5">
        <BackToStudent student={student} />
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1 basis-72">
            <h1 className="text-2xl font-bold">
              <span className="highlight-stroke">
                {grading ? 'Sửa kết quả chấm' : 'Chấm bài'} của {student.name}
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-pretty text-ink-soft">{exam.title}</p>
          </div>
          <Button
            ref={photoButtonRef}
            variant="outline"
            disabled={save.isPending}
            onClick={() => setPhotoOpen(true)}
          >
            <Camera aria-hidden />
            Chấm từ ảnh
          </Button>
        </div>
        <p className="mt-3 text-sm text-ink-soft pointer-coarse:hidden">
          Phím tắt: <kbd className="font-sans font-semibold text-ink">1</kbd> Đúng,{' '}
          <kbd className="font-sans font-semibold text-ink">2</kbd> Sai,{' '}
          <kbd className="font-sans font-semibold text-ink">3</kbd> Bỏ trống,{' '}
          <kbd className="font-sans font-semibold text-ink">N</kbd> Không ghi chú,{' '}
          <kbd className="font-sans font-semibold text-ink">↓</kbd> câu sau.
        </p>
      </header>
      {/* Đang lưu thì khóa lại: chữ sửa thêm lúc này sẽ không có trong bản đã gửi. */}
      <ol className="grid gap-4" inert={save.isPending}>
        {questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            ref={(element) => {
              cards.current[index] = element
            }}
            number={index + 1}
            question={question}
            grade={gradeOf(draft, question.id)}
            suggestion={suggestions[question.id]}
            onConfirmSuggestion={() => {
              setSuggestions((state) => markReviewed(state, question.id))
              const next = toReview.find((number) => number > index + 1)
              goTo(next ? next - 1 : index)
            }}
            labels={labels}
            isCurrent={index === current}
            onFocus={() => setCurrent(index)}
            onChange={(grade) => update(index, () => grade)}
            onSkipNote={() => skipNote(index)}
          />
        ))}
      </ol>
      <section
        ref={fitRef}
        tabIndex={-1}
        inert={save.isPending}
        onFocus={() => setCurrent(questions.length)}
        aria-labelledby={fitId}
        className="mt-6 scroll-mt-20 rounded-sheet border border-rule bg-sheet p-5 shadow-sheet outline-none"
      >
        <h2 id={fitId} className="text-lg font-bold">
          Đề này có vừa sức không?
        </h2>
        <p className="mt-0.5 text-sm text-ink-soft">
          Đề kế tiếp sẽ tăng hoặc giảm câu khó theo lựa chọn này.
        </p>
        <RadioGroup
          aria-labelledby={fitId}
          className="mt-3 grid grid-cols-3"
          value={draft.fit ?? ''}
          onValueChange={(value) => {
            const fit = FitSchema.safeParse(value)
            if (fit.success) setDraft((state) => ({ ...state, fit: fit.data }))
          }}
        >
          {FitSchema.options.map((fit) => (
            <RadioChip key={fit} value={fit} className="h-14 justify-center px-2 whitespace-nowrap">
              {FIT_LABELS[fit]}
            </RadioChip>
          ))}
        </RadioGroup>
      </section>
      <footer className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center justify-between gap-4 border-t border-rule bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:-mb-28 sm:-mx-1 sm:px-1">
        <div className="min-w-0 text-sm">
          <p className="font-semibold tabular-nums" aria-live="polite">
            Đã chấm {questions.length - ungraded.length}/{questions.length} câu
            {missing && ungraded.length <= MISSING_SHOWN_MAX && (
              <span className="block font-normal text-ink-soft">{missing}</span>
            )}
          </p>
          {toReview.length > 0 && (
            <button
              type="button"
              onClick={() => goTo((toReview[0] ?? 1) - 1)}
              className="min-h-9 font-semibold underline underline-offset-4 pointer-coarse:min-h-11"
            >
              Xem lại câu {toReview.join(', ')}
            </button>
          )}
          <p className="text-ink-soft">
            <GradingClock secondsRef={secondsRef} />
          </p>
        </div>
        <Button size="lg" pending={save.isPending} disabled={missing !== null} onClick={submit}>
          {!save.isPending && <Check aria-hidden />}
          {save.isPending ? 'Đang lưu và phân tích' : 'Lưu kết quả'}
        </Button>
      </footer>
      <PhotoDialog
        open={isPhotoOpen}
        onOpenChange={setPhotoOpen}
        examId={exam.id}
        photos={photos}
        onRead={applyPhotos}
        returnFocusRef={photoButtonRef}
        onClosed={() => {
          const index = revealAfterPhotos.current
          revealAfterPhotos.current = null
          if (index !== null) goTo(index)
          return index !== null
        }}
      />
    </div>
  )
}

/** Chấm nhanh một đề (F07). */
export function GradingPage({ examId }: { examId: string }) {
  return (
    <ExamGate examId={examId}>
      {(detail) => <GradingWorkspace key={detail.exam.id} detail={detail} />}
    </ExamGate>
  )
}
