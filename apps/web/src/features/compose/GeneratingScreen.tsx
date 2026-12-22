import type { DoneEvent, GeneratedQuestion } from '@dvs/shared'
import { useNavigate } from '@tanstack/react-router'
import { Check, LoaderCircle, RotateCcw, Square } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { MathText } from '@/components/math/MathText'
import { LevelPill } from '@/components/skills/LevelPill'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { messageOf } from '@/lib/errors'
import type { GenerationProgress } from './useGenerateExam'

/** Máy chủ gửi nội dung các câu cùng lúc khi đề đã hợp lệ; hiện lần lượt để kịp nhìn. */
const REVEAL_STEP_SEC = 0.08
const REVEAL_MAX_SEC = 1.2
/** Chừng này sau khi câu cuối hiện ra thì mở đề. */
const HOLD_SEC = 0.8

const revealDelay = (index: number) => Math.min(index * REVEAL_STEP_SEC, REVEAL_MAX_SEC)

function doneNote({ trimmed, missing }: DoneEvent): string | undefined {
  if (missing > 0) return `Thiếu ${missing} câu so với yêu cầu. Bạn có thể thêm câu khi sửa đề.`
  if (trimmed > 0) return `AI viết thừa ${trimmed} câu, đã bỏ bớt cho đúng số câu bạn chọn.`
  return undefined
}

function QuestionSlot({ index, question }: { index: number; question?: GeneratedQuestion }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 0.8, 0.3, 1] }}
      className="grid grid-cols-[4.25rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
    >
      <span className="flex justify-end border-r border-margin-red pt-4 pr-2.5 text-sm font-semibold">
        Câu {index + 1}
      </span>
      <div className="min-h-20 border-b border-rule px-4 py-3.5 sm:px-5">
        {question ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: revealDelay(index), duration: 0.25 }}
            className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2"
          >
            <p className="line-clamp-3 min-w-0 flex-1 basis-64 font-exam text-lg text-pretty">
              <MathText>{question.text}</MathText>
            </p>
            <LevelPill level={question.level} />
          </motion.div>
        ) : (
          <p className="flex items-center gap-2 pt-0.5 text-sm font-medium text-filled">
            <Check className="size-[1.125rem]" strokeWidth={3} aria-hidden />
            Đã soạn xong
          </p>
        )}
      </div>
    </motion.li>
  )
}

function WritingSlot({ index }: { index: number }) {
  return (
    <li
      aria-hidden
      className="grid grid-cols-[4.25rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
    >
      <span className="flex justify-end border-r border-margin-red pt-4 pr-2.5 text-sm font-medium text-ink-soft">
        Câu {index + 1}
      </span>
      <div className="grid min-h-20 content-center gap-2.5 px-4 sm:px-5">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/5" />
      </div>
    </li>
  )
}

function statusText({ done, total }: GenerationProgress, isDone: boolean): string {
  if (isDone) return 'Đã soạn xong, đang mở đề'
  return done === 0 ? 'Đang đọc ghi chú và chọn nội dung' : `Đã xong ${done}/${total} câu`
}

interface GeneratingScreenProps {
  studentName: string
  progress: GenerationProgress
  error: Error | null
  result: DoneEvent | null
  onRetry: () => void
  /** Dừng khi đang soạn, hoặc quay lại sửa yêu cầu sau khi lỗi. */
  onLeave: () => void
}

/** Màn hình chờ (F03 bước 5): tờ đề được viết dần từng câu theo tiến độ thật từ SSE. */
export function GeneratingScreen({
  studentName,
  progress,
  error,
  result,
  onRetry,
  onLeave,
}: GeneratingScreenProps) {
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { done, total, questions } = progress
  const shownCount = Math.max(done, questions.length)
  const questionCount = questions.length

  // Biểu mẫu vừa biến mất nên đưa focus về tiêu đề màn hình chờ, đồng thời cuộn lên đầu.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!result) return
    const wait = (revealDelay(questionCount) + HOLD_SEC) * 1000
    const timer = setTimeout(() => {
      const description = doneNote(result)
      toast.success('Đã soạn xong đề', description ? { description } : undefined)
      void navigate({ to: '/de/$id', params: { id: result.examId } })
    }, wait)
    return () => clearTimeout(timer)
  }, [result, questionCount, navigate])

  return (
    <section
      aria-labelledby="dang-soan"
      className="mx-auto max-w-4xl overflow-clip rounded-sheet border border-rule bg-sheet shadow-sheet"
    >
      <header className="sticky top-16 z-10 border-b border-rule bg-sheet px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="dang-soan"
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-24 text-lg font-bold outline-none"
            >
              {error ? 'Chưa soạn được đề' : `Soạn đề cho ${studentName}`}
            </h2>
            {!error && (
              <p role="status" className="text-sm text-ink-soft tabular-nums">
                {statusText(progress, result !== null)}
              </p>
            )}
          </div>
          {!error && !result && (
            <Button variant="outline" className="shrink-0" onClick={onLeave}>
              <Square className="fill-current" aria-hidden />
              Dừng
            </Button>
          )}
          {result && (
            <LoaderCircle className="size-5 shrink-0 animate-spin text-ink-soft" aria-hidden />
          )}
        </div>
        {!error && (
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-deep" aria-hidden>
            <div
              className="h-full origin-left bg-marker transition-transform duration-300 ease-pen"
              style={{ transform: `scaleX(${total === 0 ? 0 : done / total})` }}
            />
          </div>
        )}
      </header>
      {error ? (
        <div role="alert" className="px-5 py-8">
          <p className="max-w-[60ch] text-pretty">{messageOf(error)}</p>
          <p className="mt-1 text-sm text-ink-soft">Những gì bạn đã chọn vẫn còn nguyên.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={onRetry}>
              <RotateCcw aria-hidden />
              Thử lại
            </Button>
            <Button variant="outline" onClick={onLeave}>
              Sửa yêu cầu
            </Button>
          </div>
        </div>
      ) : (
        <ol className="bg-grid-paper">
          {Array.from({ length: shownCount }, (_, index) => {
            const question = questions[index]
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: thứ tự câu là danh tính của ô, câu không đổi chỗ khi đang soạn
              <QuestionSlot key={index} index={index} {...(question ? { question } : {})} />
            )
          })}
          {shownCount < total && !result && <WritingSlot index={shownCount} />}
        </ol>
      )}
    </section>
  )
}
