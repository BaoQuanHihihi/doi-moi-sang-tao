import { estimateMinutes } from '@dvs/core'
import {
  EXAM_KIND_LABELS,
  type GeneratedExamKind,
  LEVEL_LABELS,
  type Level,
  LevelSchema,
  type Mix,
  mixTotal,
  type StudentSummary,
  type Suggestion,
} from '@dvs/shared'
import { cn } from 'cn'
import { PencilLine, RotateCcw } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { describeLevels } from './describe'
import { levelTotal } from './draft'

/** Mức khó hơn thì mực đậm hơn; không dùng màu cam/xanh vì để dành cho trạng thái kỹ năng. */
const LEVEL_FILL: Readonly<Record<Level, string>> = {
  easy: 'bg-ink/25',
  medium: 'bg-ink/55',
  hard: 'bg-ink',
}

function MixBar({ mix }: { mix: Mix }) {
  const shown = LevelSchema.options.filter((level) => levelTotal(mix, level) > 0)
  return (
    <div>
      <div className="flex h-7 gap-0.5" aria-hidden>
        {shown.length === 0 && <span className="flex-1 rounded-sm bg-paper-deep" />}
        {shown.map((level) => (
          <span
            key={level}
            style={{ flexGrow: levelTotal(mix, level) }}
            className={cn(
              'basis-0 rounded-sm transition-[flex-grow] duration-300 ease-pen',
              LEVEL_FILL[level],
            )}
          />
        ))}
      </div>
      <dl className="mt-2.5 grid grid-cols-[repeat(3,auto)] gap-2">
        {LevelSchema.options.map((level) => (
          <div key={level} className="flex flex-col-reverse">
            <dt className="flex items-center gap-1.5 text-sm whitespace-nowrap text-ink-soft">
              <span className={cn('size-2.5 rounded-[2px]', LEVEL_FILL[level])} aria-hidden />
              {LEVEL_LABELS[level]}
            </dt>
            <dd className="text-xl font-bold tabular-nums">{levelTotal(mix, level)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const sumOf = (counts: Mix['mcq']) => counts.easy + counts.medium + counts.hard

interface ExamPreviewProps {
  student: StudentSummary
  kind: GeneratedExamKind
  /** Tên các phần nội dung đã chọn. */
  content: readonly string[]
  mix: Mix
  suggestion: Suggestion
  /** Gia sư đã sửa số câu so với gợi ý. */
  isCustomMix: boolean
  isUploading: boolean
  onUseSuggestion: () => void
  onCompose: () => void
}

/** Bản xem trước sống: tờ đề đang thành hình theo từng lựa chọn, kèm lý do của cơ cấu độ khó (F04). */
export function ExamPreview({
  student,
  kind,
  content,
  mix,
  suggestion,
  isCustomMix,
  isUploading,
  onUseSuggestion,
  onCompose,
}: ExamPreviewProps) {
  return (
    <Sheet title="Bản xem trước">
      <div className="border-b border-rule bg-grid-paper px-5 py-4 font-exam">
        <p className="text-lg font-semibold">{EXAM_KIND_LABELS[kind]}</p>
        <p className="mt-0.5">
          Họ tên: <span className="font-semibold">{student.name}</span>
          <span className="ml-6">
            Lớp: <span className="font-semibold">{student.grade}</span>
          </span>
        </p>
        <p className="mt-0.5 line-clamp-4 text-pretty">
          Nội dung:{' '}
          {content.length > 0 ? (
            content.join('; ')
          ) : (
            <span className="text-ink-soft italic">chưa chọn</span>
          )}
        </p>
      </div>
      <div className="grid gap-4 p-5">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4" aria-live="polite">
          <span className="font-semibold tabular-nums">{mixTotal(mix)} câu</span>
          <span className="text-sm tabular-nums">Khoảng {estimateMinutes(mix)} phút làm bài</span>
        </p>
        <MixBar mix={mix} />
        <p className="text-sm text-ink-soft tabular-nums">
          {sumOf(mix.mcq)} trắc nghiệm, {sumOf(mix.essay)} tự luận
        </p>
      </div>
      <div className="px-5 pb-5">
        <Button size="lg" className="w-full" pending={isUploading} onClick={onCompose}>
          {!isUploading && <PencilLine aria-hidden />}
          {isUploading ? 'Đang tải file lên' : 'Soạn đề'}
        </Button>
      </div>
      <div className="border-t border-rule px-5 py-4">
        <h3 className="font-bold">Vì sao đề này?</h3>
        <ul className="mt-1.5 grid gap-1.5 text-sm">
          {suggestion.reasons.map((reason) => (
            <li key={reason} className="text-pretty">
              <MathText>{reason}</MathText>
            </li>
          ))}
        </ul>
        {isCustomMix && (
          <div className="mt-3 border-t border-rule pt-3 text-sm">
            <p>Bạn đã sửa số câu. Gợi ý là {describeLevels(suggestion.mix)}.</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={onUseSuggestion}>
              <RotateCcw aria-hidden />
              Dùng lại gợi ý
            </Button>
          </div>
        )}
      </div>
    </Sheet>
  )
}
