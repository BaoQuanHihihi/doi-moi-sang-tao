import type { Question } from '@dvs/shared'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Figure } from './Figure'
import { useDrawFigure } from './useExamActions'

interface FigureFieldProps {
  examId: string
  /** Vắng khi là câu mới chưa lưu. */
  question: Question | undefined
  /** Đề bài đang gõ khác bản đã lưu: máy chủ vẽ theo bản đã lưu nên phải lưu trước. */
  isTextChanged: boolean
  isRemoved: boolean
  onRemovedChange: (isRemoved: boolean) => void
}

/** Hình minh họa của câu hình học (P2): vẽ bằng AI, vẽ lại, bỏ hình. */
export function FigureField({
  examId,
  question,
  isTextChanged,
  isRemoved,
  onRemovedChange,
}: FigureFieldProps) {
  const draw = useDrawFigure(examId)
  const svg = isRemoved ? undefined : question?.figureSvg
  const mustSave = !question || isTextChanged
  return (
    <div>
      <p className="text-sm font-semibold">Hình minh họa</p>
      {svg && (
        <div className="light-paper mt-2 rounded-sm border border-rule bg-sheet p-2">
          <Figure svg={svg} className="max-h-48" />
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          pending={draw.isPending}
          disabled={mustSave}
          onClick={() =>
            question && draw.mutate(question.id, { onSuccess: () => onRemovedChange(false) })
          }
        >
          {!draw.isPending && <ImagePlus aria-hidden />}
          {svg ? 'Vẽ lại hình' : 'Tạo hình minh họa'}
        </Button>
        {svg && (
          <Button variant="ghost" size="sm" onClick={() => onRemovedChange(true)}>
            <Trash2 aria-hidden />
            Bỏ hình
          </Button>
        )}
        {isRemoved && question?.figureSvg && (
          <Button variant="ghost" size="sm" onClick={() => onRemovedChange(false)}>
            Giữ lại hình cũ
          </Button>
        )}
      </div>
      {mustSave && (
        <p className="mt-1.5 text-sm text-ink-soft">
          Lưu câu hỏi trước, AI sẽ vẽ theo đề bài đã lưu.
        </p>
      )}
    </div>
  )
}
