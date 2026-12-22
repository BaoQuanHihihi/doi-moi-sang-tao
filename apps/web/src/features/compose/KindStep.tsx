import { EXAM_KIND_LABELS, type GeneratedExamKind, GeneratedExamKindSchema } from '@dvs/shared'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useId } from 'react'

const KIND_TEXT: Readonly<Record<GeneratedExamKind, string>> = {
  diagnostic:
    'Trải đều các kỹ năng để biết em vững chỗ nào, hổng chỗ nào. Không cài bẫy theo lỗi riêng.',
  practice: 'Bám ghi chú về em và kết quả đề trước, nhắm vào chỗ em hay sai.',
}

interface KindStepProps {
  value: GeneratedExamKind
  recommended: GeneratedExamKind
  onChange: (kind: GeneratedExamKind) => void
}

/** Bước 1: loại đề. */
export function KindStep({ value, recommended, onChange }: KindStepProps) {
  const baseId = useId()
  return (
    <>
      <RadioGroupPrimitive.Root
        aria-label="Loại đề"
        value={value}
        onValueChange={(kind) => onChange(GeneratedExamKindSchema.parse(kind))}
        className="grid gap-3 sm:grid-cols-2"
      >
        {GeneratedExamKindSchema.options.map((kind) => (
          <RadioGroupPrimitive.Item
            key={kind}
            value={kind}
            aria-labelledby={`${baseId}-${kind}`}
            aria-describedby={`${baseId}-${kind}-mo-ta`}
            className="group flex flex-col items-start rounded-md border-[1.5px] border-rule-strong bg-sheet p-4 text-left transition-colors hover:border-ink data-[state=checked]:border-ink dark:data-[state=checked]:border-marker"
          >
            <span
              id={`${baseId}-${kind}`}
              className="font-bold group-data-[state=checked]:highlight-stroke"
            >
              {EXAM_KIND_LABELS[kind]}
            </span>
            <span id={`${baseId}-${kind}-mo-ta`} className="mt-1 text-sm text-pretty text-ink-soft">
              {KIND_TEXT[kind]}
            </span>
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
      {recommended === 'diagnostic' && (
        <p className="mt-3 text-sm text-pretty">
          Em chưa có đề nào được chấm, nên bắt đầu bằng đề kiểm tra đầu vào.
        </p>
      )}
    </>
  )
}
