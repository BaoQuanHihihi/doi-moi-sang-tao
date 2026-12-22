import { GradeMark } from '@/components/GradeMark'
import { MathText } from '@/components/math/MathText'
import { Sheet } from '@/components/Sheet'
import { LevelPill } from '@/components/skills/LevelPill'
import { useErrorLabels } from '@/lib/useErrorLabels'
import { answerText, topicIdOf } from '../exam/questionList'
import type { ReviewItem } from './review'

const chosenText = ({ question, result }: ReviewItem): string | null =>
  result.chosenOption ? answerText({ ...question, answer: result.chosenOption }) : null

function ReviewRow({ item, cause }: { item: ReviewItem; cause: string | undefined }) {
  const { number, question, result, remark } = item
  const isMissed = result.status !== 'correct'
  const chosen = isMissed ? chosenText(item) : null
  // Chạm chip khi chấm thì ghi chú trùng nhãn lỗi: chỉ hiện một lần.
  const note = result.note === cause ? undefined : result.note
  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] sm:grid-cols-[5.5rem_minmax(0,1fr)]">
      <div className="flex flex-col items-center gap-1 border-r border-margin-red py-4">
        <span className="text-sm font-semibold">Câu {number}</span>
        <GradeMark status={result.status} className={isMissed ? 'size-9' : 'size-7'} />
      </div>
      <div className="px-4 py-4 sm:px-5">
        <LevelPill level={question.level} className="float-right ml-3" />
        <p className="font-exam text-lg text-pretty">
          <MathText>{question.text}</MathText>
        </p>
        {isMissed && (
          <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            {chosen && (
              <>
                <dt className="text-ink-soft">Em khoanh</dt>
                <dd className="font-exam text-base">
                  <MathText>{chosen}</MathText>
                </dd>
              </>
            )}
            <dt className="text-ink-soft">Đáp án</dt>
            <dd className="font-exam text-base">
              <MathText>{answerText(question)}</MathText>
            </dd>
            {cause && (
              <>
                <dt className="text-ink-soft">Lỗi</dt>
                <dd className="font-semibold">
                  <MathText>{cause}</MathText>
                </dd>
              </>
            )}
          </dl>
        )}
        {note && (
          <p className="mt-1.5 text-sm">
            <span className="text-ink-soft">Ghi chú:</span> <MathText>{note}</MathText>
          </p>
        )}
        {remark && (
          <p className="mt-2 max-w-[70ch] font-remark text-pretty text-pen-red">
            <MathText>{remark}</MathText>
          </p>
        )}
      </div>
    </li>
  )
}

interface ReviewListProps {
  title: string
  items: readonly ReviewItem[]
  /** Chú thích ở góc phải tiêu đề. */
  hint?: string
}

/** Danh sách câu, dấu chấm ghi ngoài lề, nhận xét từng câu bằng bút đỏ. */
export function ReviewList({ title, items, hint }: ReviewListProps) {
  const labels = useErrorLabels(
    items.filter((item) => item.result.errorId).map((item) => topicIdOf(item.question.skillId)),
  )
  if (items.length === 0) return null
  return (
    <Sheet
      title={`${title} (${items.length})`}
      aside={hint && <span className="text-right text-sm text-ink-soft">{hint}</span>}
    >
      <ul className="divide-y divide-rule">
        {items.map((item) => (
          <ReviewRow
            key={item.question.id}
            item={item}
            cause={item.result.errorId ? labels.get(item.result.errorId) : undefined}
          />
        ))}
      </ul>
    </Sheet>
  )
}
