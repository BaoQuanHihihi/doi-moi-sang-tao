/**
 * Phần dùng nội bộ của schema câu hỏi: hình dạng trường và quy tắc trắc nghiệm/tự luận.
 * Không re-export ra ngoài package; dùng các schema đã ráp sẵn trong `question.ts` và `ai.ts`.
 */
import { z } from 'zod'
import { SkillIdSchema } from './common'
import {
  type ChoiceLetter,
  ChoiceLetterSchema,
  LevelSchema,
  type QuestionType,
  QuestionTypeSchema,
} from './enums'

const DistractorValueSchema = z.string().trim().min(1).max(200).nullable()

/**
 * Phương án nhiễu của câu trắc nghiệm: mỗi phương án sai gắn mã lỗi thường gặp
 * (`g6.luy-thua.err.…`), một mô tả ngắn, hoặc `null` nếu không rõ lỗi.
 */
export const DistractorsSchema = z.object({
  A: DistractorValueSchema.optional(),
  B: DistractorValueSchema.optional(),
  C: DistractorValueSchema.optional(),
  D: DistractorValueSchema.optional(),
})
export type Distractors = z.infer<typeof DistractorsSchema>

/** Đúng 4 phương án trắc nghiệm, theo thứ tự A, B, C, D. */
export const ChoicesSchema = z.array(z.string().trim().min(1).max(500)).length(4)

/** Các trường nội dung chung của câu hỏi (AI sinh, lưu trữ, ngân hàng). */
export const questionContentShape = {
  type: QuestionTypeSchema,
  level: LevelSchema,
  /** Bắt buộc chọn từ danh sách kỹ năng của chủ đề. */
  skillId: SkillIdSchema,
  /** Lỗ hổng mà câu nhắm tới, hoặc `null` nếu là câu thường. */
  target: z.string().trim().min(1).max(200).nullable(),
  /** Đề bài: Markdown + LaTeX trong `$...$`. */
  text: z.string().trim().min(1).max(4000),
  /** Chỉ có ở câu trắc nghiệm. */
  choices: ChoicesSchema.optional(),
  /** Trắc nghiệm: chữ cái A–D; tự luận: đáp án cuối (có thể chứa LaTeX). */
  answer: z.string().trim().min(1).max(1000),
  /** Lời giải ngắn (tối đa khoảng 4 dòng). */
  solution: z.string().trim().min(1).max(2000),
  /** Chỉ có ở câu trắc nghiệm. */
  distractors: DistractorsSchema.optional(),
}

type ShapeFields = {
  type: QuestionType
  choices?: readonly string[] | undefined
  answer?: string | undefined
  distractors?: Distractors | undefined
}

function isChoiceLetter(value: string | undefined): value is ChoiceLetter {
  return ChoiceLetterSchema.safeParse(value).success
}

/**
 * Ràng buộc chéo giữa các trường:
 * trắc nghiệm có đúng 4 phương án và đáp án là A–D (phương án đúng không gắn lỗi nhiễu);
 * tự luận không có phương án và không có phương án nhiễu.
 */
export function checkQuestionShape(question: ShapeFields, ctx: z.RefinementCtx): void {
  if (question.type === 'essay') {
    if (question.choices !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['choices'],
        message: 'Câu tự luận không có phương án.',
      })
    }
    if (question.distractors !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['distractors'],
        message: 'Câu tự luận không có phương án nhiễu.',
      })
    }
    return
  }

  if (question.choices === undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['choices'],
      message: 'Câu trắc nghiệm cần đúng 4 phương án.',
    })
  }
  if (question.answer === undefined) return
  if (!isChoiceLetter(question.answer)) {
    ctx.addIssue({
      code: 'custom',
      path: ['answer'],
      message: 'Đáp án câu trắc nghiệm phải là A, B, C hoặc D.',
    })
    return
  }
  if (question.distractors?.[question.answer] !== undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['distractors', question.answer],
      message: 'Phương án đúng không được gắn lỗi nhiễu.',
    })
  }
}
