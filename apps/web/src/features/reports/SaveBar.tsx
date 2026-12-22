import { Button } from '@/components/ui/button'

interface SaveBarProps {
  /** Trang phụ huynh đang mở và còn hiện nội dung cũ. */
  isShared: boolean
  canSave: boolean
  pending: boolean
  onSave: () => void
  onDiscard: () => void
}

/** Hiện khi có phần chưa lưu. */
export function SaveBar({ isShared, canSave, pending, onSave, onDiscard }: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-sm bg-marker/25 py-2 dark:bg-marker/10 pr-2 pl-3.5">
      <p className="text-sm font-medium">
        {isShared ? 'Trang phụ huynh vẫn hiện bản cũ tới khi bạn lưu.' : 'Có thay đổi chưa lưu.'}
      </p>
      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={onDiscard} disabled={pending}>
          Bỏ thay đổi
        </Button>
        <Button variant="ink" size="sm" onClick={onSave} disabled={!canSave} pending={pending}>
          Lưu thay đổi
        </Button>
      </div>
    </div>
  )
}
