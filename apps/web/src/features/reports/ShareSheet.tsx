import type { Report } from '@dvs/shared'
import { Copy, ExternalLink, Link2 } from 'lucide-react'
import { type ReactNode, useId, useRef } from 'react'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { formatShortDate } from '@/lib/format'
import { useFocusWhenLost } from '@/lib/useFocusWhenLost'
import { planError, type ReportDraft, shareStateOf, shareUrl } from './reportDraft'

interface PlanEditorProps {
  draft: ReportDraft
  onChange: (draft: ReportDraft) => void
  /** Thanh lưu, khi kế hoạch đã sửa. */
  saveBar: ReactNode
}

/** Kế hoạch do AI viết từ dữ liệu có ghi chú hồ sơ, nên gia sư phải đọc, sửa hoặc ẩn được (R6). */
function PlanEditor({ draft, onChange, saveBar }: PlanEditorProps) {
  const id = useId()
  const switchRef = useRef<HTMLButtonElement>(null)
  useFocusWhenLost(switchRef, Boolean(saveBar))
  const error = planError(draft)
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={`${id}-switch`}>Hiện kế hoạch tuần tới</Label>
        <Switch
          ref={switchRef}
          id={`${id}-switch`}
          checked={draft.showPlan}
          onCheckedChange={(showPlan) => onChange({ ...draft, showPlan })}
        />
      </div>
      {draft.showPlan ? (
        <>
          <Textarea
            aria-label="Kế hoạch tuần tới"
            aria-describedby={`${id}-hint`}
            aria-invalid={error ? true : undefined}
            value={draft.plan}
            placeholder="Ví dụ: Ôn lại trường hợp g.c.g, mỗi buổi hai bài chứng minh ngắn."
            onChange={(event) => onChange({ ...draft, plan: event.target.value })}
            className="mt-2"
          />
          <p
            id={`${id}-hint`}
            className={
              error ? 'mt-1.5 text-sm font-medium text-pen-red' : 'mt-1.5 text-sm text-ink-soft'
            }
          >
            {error ??
              'AI viết phần này cho gia sư. Đọc lại, sửa cho hợp với phụ huynh hoặc tắt đi.'}
          </p>
        </>
      ) : (
        saveBar && (
          <p className="mt-1.5 text-sm text-pretty text-ink-soft">
            Lưu khi đang tắt thì kế hoạch bị xóa khỏi báo cáo này. Muốn giữ lại, bạn chép ra trước.
          </p>
        )
      )}
      {saveBar && <div className="mt-4">{saveBar}</div>}
    </div>
  )
}

interface SharedLinkProps {
  token: string
  onCopy: (url: string) => Promise<boolean>
  onRevoke: () => Promise<unknown>
}

function SharedLink({ token, onCopy, onRevoke }: SharedLinkProps) {
  const url = shareUrl(token)
  const fieldRef = useRef<HTMLInputElement>(null)
  return (
    <div>
      <Input
        ref={fieldRef}
        aria-label="Liên kết cho phụ huynh"
        readOnly
        value={url}
        onFocus={(event) => event.target.select()}
        className="text-sm"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="ink"
          onClick={async () => {
            if (!(await onCopy(url))) fieldRef.current?.select()
          }}
        >
          <Copy aria-hidden />
          Sao chép liên kết
        </Button>
        <Button asChild variant="outline">
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden />
            Xem trang phụ huynh
          </a>
        </Button>
        <ConfirmDialog
          trigger={
            <Button variant="ghost" className="text-pen-red">
              Thu hồi
            </Button>
          }
          first={{
            title: 'Thu hồi liên kết này?',
            description: 'Phụ huynh đang giữ liên kết sẽ không mở được báo cáo nữa.',
          }}
          second={{
            title: 'Chắc chắn thu hồi?',
            description:
              'Liên kết đã thu hồi không dùng lại được. Muốn chia sẻ tiếp, bạn tạo liên kết mới rồi gửi lại.',
          }}
          confirmLabel="Thu hồi"
          onConfirm={onRevoke}
        />
      </div>
    </div>
  )
}

interface ShareSheetProps extends PlanEditorProps {
  report: Report
  /** Tin nhắn hoặc kế hoạch đang quá dài hoặc trống. */
  isValid: boolean
  isSharing: boolean
  onShare: () => void
  onCopyLink: (url: string) => Promise<boolean>
  onRevoke: () => Promise<unknown>
}

/** Trang công khai cho phụ huynh: chọn nội dung, tạo, sao chép, thu hồi liên kết. */
export function ShareSheet({
  report,
  draft,
  onChange,
  isValid,
  isSharing,
  onShare,
  onCopyLink,
  onRevoke,
  saveBar,
}: ShareSheetProps) {
  const state = shareStateOf(report)
  const linkAreaRef = useRef<HTMLFieldSetElement>(null)
  useFocusWhenLost(linkAreaRef, state)
  return (
    <Sheet
      title="Trang phiếu liên lạc"
      aside={
        state === 'shared' && (
          <span className="text-sm font-semibold text-filled">Đang chia sẻ</span>
        )
      }
    >
      <div className="grid gap-5 p-5">
        <p className="text-sm text-pretty text-ink-soft">
          Một trang gồm lời nhắn, tỉ lệ đúng và các kỹ năng của em. Phụ huynh mở liên kết là xem
          được, không cần tài khoản. Trang chỉ ghi tên gọi, không có ghi chú hồ sơ.
        </p>
        <PlanEditor draft={draft} onChange={onChange} saveBar={saveBar} />
        <fieldset
          ref={linkAreaRef}
          tabIndex={-1}
          aria-label="Liên kết chia sẻ"
          className="min-w-0 border-t border-rule pt-5"
        >
          {state === 'shared' && report.shareToken !== null ? (
            <SharedLink token={report.shareToken} onCopy={onCopyLink} onRevoke={onRevoke} />
          ) : (
            <>
              {report.revokedAt !== null && (
                <p className="mb-3 text-sm text-pretty">
                  Liên kết cũ đã thu hồi ngày {formatShortDate(report.revokedAt)}.
                </p>
              )}
              <Button variant="ink" onClick={onShare} pending={isSharing} disabled={!isValid}>
                {!isSharing && <Link2 aria-hidden />}
                {state === 'revoked' ? 'Tạo liên kết mới' : 'Tạo liên kết chia sẻ'}
              </Button>
            </>
          )}
        </fieldset>
      </div>
    </Sheet>
  )
}
