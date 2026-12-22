import type { Question } from '@dvs/shared'
import { cn } from 'cn'
import { MathText } from '@/components/math/MathText'
import { Figure } from './Figure'
import { LETTERS } from './questionDraft'

export type ChoiceColumns = 1 | 2

export type QuestionContent = Pick<Question, 'type' | 'text' | 'answer' | 'solution'> &
  Partial<Pick<Question, 'choices' | 'figureSvg'>>

interface QuestionBodyProps {
  /** Số thứ tự, từ 1. */
  number: number
  question: QuestionContent
  columns: ChoiceColumns
  /** Khoanh đáp án đúng và in lời giải ngay dưới câu. */
  showAnswer: boolean
}

function ChoiceList({ question, columns, showAnswer }: Omit<QuestionBodyProps, 'number'>) {
  return (
    <ol
      className={cn('mt-1 grid gap-x-6 gap-y-0.5', columns === 2 ? 'grid-cols-2' : 'grid-cols-1')}
    >
      {question.choices?.map((choice, index) => {
        const letter = LETTERS[index]
        const isAnswer = showAnswer && letter === question.answer
        return (
          <li key={letter} className="flex min-w-0 items-baseline gap-1.5">
            <span
              className={cn(
                '-ml-1 inline-grid size-[1.6em] shrink-0 place-items-center rounded-full border-[1.5px] border-transparent font-semibold',
                isAnswer && 'border-pen-red text-pen-red',
              )}
            >
              {letter}.
            </span>
            <MathText className="min-w-0">{choice}</MathText>
          </li>
        )
      })}
    </ol>
  )
}

/** Một câu trên trang đề: đề bài, hình, phương án, và đáp án kèm lời giải nếu được bật. */
export function QuestionBody({ number, question, columns, showAnswer }: QuestionBodyProps) {
  return (
    <>
      <p className="text-pretty">
        <strong className="mr-1.5 font-bold">Câu {number}.</strong>
        <MathText>{question.text}</MathText>
      </p>
      {question.figureSvg && <Figure svg={question.figureSvg} />}
      {question.type === 'mcq' && (
        <ChoiceList question={question} columns={columns} showAnswer={showAnswer} />
      )}
      {showAnswer && (
        <div className="mt-1.5 text-[0.94em]">
          <p>
            <strong className="font-semibold text-pen-red">Đáp án:</strong>{' '}
            <MathText>{question.answer}</MathText>
          </p>
          <p>
            <strong className="font-semibold text-pen-red">Lời giải:</strong>{' '}
            <MathText>{question.solution}</MathText>
          </p>
        </div>
      )}
    </>
  )
}
