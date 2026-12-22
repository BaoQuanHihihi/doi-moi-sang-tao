import { AI_MODE_LABELS, type Health } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Database, Sparkles } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { healthQuery } from '@/lib/queries'

const MOCK_NOTE = 'Chưa cấu hình API key nên đề được lấy từ kho mẫu. Mọi tính năng vẫn dùng được.'

/** Câu giải thích chế độ AI, dùng chung cho huy hiệu và trang Cài đặt. */
export function describeAiMode({ mode }: Health['ai']): string {
  return mode === 'mock'
    ? MOCK_NOTE
    : `Đề, phân tích và tin nhắn báo cáo do ${AI_MODE_LABELS[mode]} viết. Bạn luôn xem và sửa được trước khi dùng.`
}

/** Huy hiệu chế độ AI trên thanh trên cùng (F16), đọc từ /api/health. Bấm để xem giải thích. */
export function AiModeBadge() {
  const { data, isPending } = useQuery(healthQuery)
  if (isPending) return <Skeleton className="h-9 w-32 max-sm:w-11" />

  const label = data ? AI_MODE_LABELS[data.ai.mode] : 'Mất kết nối'
  const model = data && data.ai.mode !== 'mock' ? data.ai.model : null
  const Icon = data?.ai.mode === 'mock' ? Database : Sparkles
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Chế độ AI: ${label}${model ? `, ${model}` : ''}`}
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-dashed border-rule-strong px-3 text-sm font-medium whitespace-nowrap hover:border-ink hover:bg-paper-deep pointer-coarse:h-11 max-sm:size-11 max-sm:justify-center max-sm:border-transparent max-sm:px-0',
          !data && 'text-pen-red',
        )}
      >
        <Icon className="size-[1.125rem] shrink-0" aria-hidden />
        <span className="max-sm:hidden">{label}</span>
        {model && <span className="text-ink-soft max-xl:hidden">{model}</span>}
      </PopoverTrigger>
      <PopoverContent>
        <p className="text-base font-bold">{label}</p>
        {model && <p className="text-ink-soft">{model}</p>}
        <p className="mt-2 text-pretty">
          {data
            ? describeAiMode(data.ai)
            : 'Không tới được máy chủ. Kiểm tra lại kết nối rồi tải lại trang.'}
        </p>
      </PopoverContent>
    </Popover>
  )
}
