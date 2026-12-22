import { ATTACHMENTS_MAX, PDF_MAX_PAGES } from '@dvs/shared'
import { cn } from 'cn'
import { FileText, FileUp, Image, LoaderCircle, X } from 'lucide-react'
import { type DragEvent, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { formatFileSize } from '@/lib/format'
import type { Upload, useUploads } from './useUploads'

const ACCEPT = '.png,.jpg,.jpeg,.webp,.pdf,.docx'
const IMAGE_NAME = /\.(?:png|jpe?g|webp)$/i

/** "PDF, 3 trang, 1,2 MB" */
function describeFile({ file, name, size }: Upload): string {
  const extension = name.split('.').at(-1)?.toUpperCase() ?? 'File'
  const kind = file?.kind === 'docx' ? 'Word' : file?.kind === 'pdf' ? 'PDF' : extension
  const pages = file?.pages ? `${file.pages} trang` : null
  return [kind, pages, formatFileSize(size)].filter(Boolean).join(', ')
}

function UploadRow({ upload, onRemove }: { upload: Upload; onRemove: () => void }) {
  const Icon = IMAGE_NAME.test(upload.name) ? Image : FileText
  return (
    <li className="flex items-center gap-3 py-1.5">
      {upload.status === 'uploading' ? (
        <LoaderCircle className="size-5 shrink-0 animate-spin text-ink-soft" aria-hidden />
      ) : (
        <Icon className="size-5 shrink-0 text-ink-soft" aria-hidden />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{upload.name}</p>
        <p
          className={cn(
            'text-sm text-pretty',
            upload.status === 'failed' ? 'font-medium text-pen-red' : 'text-ink-soft',
          )}
        >
          {upload.status === 'failed'
            ? upload.error
            : `${describeFile(upload)}${upload.status === 'uploading' ? ', đang tải' : ''}`}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="text-ink-soft hover:text-ink"
        aria-label={`Bỏ file ${upload.name}`}
        onClick={onRemove}
      >
        <X aria-hidden />
      </Button>
    </li>
  )
}

type AttachmentsProps = Pick<ReturnType<typeof useUploads>, 'uploads' | 'add' | 'remove'>

/** Khu thả hoặc chọn file đề mẫu (F13). */
export function Attachments({ uploads, add, remove }: AttachmentsProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const hintId = useId()
  const [isOver, setIsOver] = useState(false)
  const isFull = uploads.length >= ATTACHMENTS_MAX

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setIsOver(false)
    if (!isFull) add([...event.dataTransfer.files])
  }

  return (
    <div className="grid gap-1.5">
      <p className="text-sm font-semibold">File đề mẫu</p>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: kéo thả chỉ là cách nhanh; nút bên trong làm được cùng việc bằng bàn phím */}
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setIsOver(!isFull)
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={drop}
        className={cn(
          'rounded-md border-[1.5px] border-dashed border-rule-strong px-4 py-3 transition-colors',
          isOver && 'border-solid border-ink bg-paper-deep',
        )}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            variant="outline"
            disabled={isFull}
            aria-describedby={hintId}
            onClick={() => inputRef.current?.click()}
          >
            <FileUp aria-hidden />
            Chọn file
          </Button>
          <p id={hintId} className="min-w-0 flex-1 basis-52 text-sm text-pretty text-ink-soft">
            Hoặc kéo thả vào đây. Ảnh, PDF tối đa {PDF_MAX_PAGES} trang hoặc Word (.docx), nhiều
            nhất {ATTACHMENTS_MAX} file.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(event) => {
            add([...(event.target.files ?? [])])
            // Chọn lại đúng file vừa gỡ vẫn phải nhận.
            event.target.value = ''
          }}
        />
        {/* Luôn có mặt, kể cả khi trống, để trình đọc màn hình kịp theo dõi và đọc được file đầu tiên. */}
        <ul
          className={cn('divide-y divide-rule', uploads.length > 0 && 'mt-3 border-t border-rule')}
          aria-live="polite"
        >
          {uploads.map((upload) => (
            <UploadRow key={upload.id} upload={upload} onRemove={() => remove(upload.id)} />
          ))}
        </ul>
      </div>
    </div>
  )
}
