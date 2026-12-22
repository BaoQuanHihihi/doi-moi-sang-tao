import { useQuery } from '@tanstack/react-query'
import { useId } from 'react'
import { Field } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { healthQuery } from '@/lib/queries'
import { Attachments } from './Attachments'
import type { ExamDraft } from './draft'
import type { useUploads } from './useUploads'

const FOCUS_MAX = 500
const REQUEST_MAX = 2000

interface OptionsStepProps {
  draft: ExamDraft
  files: ReturnType<typeof useUploads>
  onChange: (patch: Partial<ExamDraft>) => void
}

/** Bước 4: điều gia sư muốn nhấn, yêu cầu riêng, đề mẫu và "Soạn kỹ". Không ô nào bắt buộc. */
export function OptionsStep({ draft, files, onChange }: OptionsStepProps) {
  const deepId = useId()
  const deepHintId = useId()
  const { data: health } = useQuery(healthQuery)
  return (
    <div className="grid gap-5">
      <Field label="Gia sư muốn tập trung">
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            maxLength={FOCUS_MAX}
            placeholder="Ví dụ: đổi dấu khi chuyển vế, nhầm 2⁵ với 2 × 5"
            value={draft.focusText}
            onChange={(event) => onChange({ focusText: event.target.value })}
          />
        )}
      </Field>
      <Field label="Yêu cầu hoặc mẫu đề">
        {(control) => (
          <Textarea
            {...control}
            maxLength={REQUEST_MAX}
            placeholder="Ví dụ: Phần 1 trắc nghiệm, phần 2 tự luận có ý a, b. Cuối đề có một bài toán thực tế."
            value={draft.requestText}
            onChange={(event) => onChange({ requestText: event.target.value })}
          />
        )}
      </Field>
      <Attachments {...files} />
      <div className="flex items-start gap-4">
        <Switch
          id={deepId}
          aria-describedby={deepHintId}
          className="mt-0.5"
          checked={draft.deep}
          onCheckedChange={(deep) => onChange({ deep })}
        />
        <div>
          <label htmlFor={deepId} className="font-semibold">
            Soạn kỹ
          </label>
          <p id={deepHintId} className="text-sm text-pretty text-ink-soft">
            Dùng mô hình AI mạnh hơn, chờ lâu hơn.
          </p>
        </div>
      </div>
      {health?.ai.mode === 'mock' && (
        <p className="border-t border-rule pt-4 text-sm text-pretty text-ink-soft">
          Đang dùng dữ liệu mẫu: câu hỏi lấy từ kho có sẵn, nên file đính kèm và Soạn kỹ chưa có tác
          dụng.
        </p>
      )}
    </div>
  )
}
