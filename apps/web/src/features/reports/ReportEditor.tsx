import type { Report } from '@dvs/shared'
import { toast } from 'sonner'
import { copyText } from '@/lib/clipboard'
import { MessageSheet } from './MessageSheet'
import { changesOf, messageError, planError, type ReportDraft, shareStateOf } from './reportDraft'
import { SaveBar } from './SaveBar'
import { ShareSheet } from './ShareSheet'
import { usePatchReport } from './useReportActions'

const COPY_BLOCKED = 'Trình duyệt không cho sao chép tự động. Chữ đã được chọn, bạn chép tay nhé'

interface ReportEditorProps {
  report: Report
  draft: ReportDraft
  onDraftChange: (draft: ReportDraft) => void
  onDiscard: () => void
}

/** Sửa tin nhắn, kế hoạch và chia sẻ một báo cáo. */
export function ReportEditor({ report, draft, onDraftChange, onDiscard }: ReportEditorProps) {
  const patch = usePatchReport(report.id)
  const changes = changesOf(report, draft)
  const isValid = !messageError(draft.message) && !planError(draft)
  const isShared = shareStateOf(report) === 'shared'

  const save = () => {
    if (changes) patch.mutate(changes, { onSuccess: () => toast.success('Đã lưu thay đổi') })
  }
  const copyMessage = async () => {
    const copied = await copyText(draft.message.trim())
    if (copied) toast.success('Đã sao chép tin nhắn')
    else toast.error(COPY_BLOCKED)
    // Lưu luôn bản vừa gửi đi, để lịch sử khớp với tin phụ huynh nhận được.
    if (copied && changes?.message !== undefined) patch.mutate({ message: changes.message })
    return copied
  }
  const copyLink = async (url: string) => {
    const copied = await copyText(url)
    if (copied) toast.success('Đã sao chép liên kết')
    else toast.error(COPY_BLOCKED)
    return copied
  }
  // Lưu phần đang sửa cùng lúc với chia sẻ: trang phụ huynh phải đúng như những gì gia sư đang thấy.
  const share = () =>
    patch.mutate(
      { ...changes, share: true },
      { onSuccess: () => toast.success('Đã tạo liên kết chia sẻ') },
    )
  const revoke = async () => {
    await patch.mutateAsync({ revoke: true })
    toast.success('Đã thu hồi liên kết')
  }

  const saveBar = (
    <SaveBar
      isShared={isShared}
      canSave={isValid}
      pending={patch.isPending}
      onSave={save}
      onDiscard={onDiscard}
    />
  )
  return (
    <>
      <MessageSheet
        message={draft.message}
        onChange={(message) => onDraftChange({ ...draft, message })}
        onCopy={copyMessage}
        saveBar={changes?.message !== undefined && saveBar}
      />
      <ShareSheet
        report={report}
        draft={draft}
        onChange={onDraftChange}
        isValid={isValid}
        isSharing={patch.isPending}
        onShare={share}
        onCopyLink={copyLink}
        onRevoke={revoke}
        saveBar={changes?.plan !== undefined && saveBar}
      />
    </>
  )
}
