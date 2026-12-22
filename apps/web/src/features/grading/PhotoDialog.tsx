import { PHOTO_IMAGES_MAX, type PhotoGradeItem } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { ImagePlus, LoaderCircle, ScanText, X } from 'lucide-react'
import { type DragEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { messageOf } from '@/lib/errors'
import { healthQuery } from '@/lib/queries'
import { PHOTO_ACCEPT } from './imageFiles'
import { usePhotoGrade } from './usePhotoGrade'
import type { Photo, usePhotos } from './usePhotos'

interface PhotoTileProps {
  photo: Photo
  number: number
  onRemove: () => void
}

function PhotoTile({ photo, number, onRemove }: PhotoTileProps) {
  return (
    <li className="relative aspect-[3/4] overflow-hidden rounded-sheet border border-rule bg-grid-paper">
      {photo.ready ? (
        <img
          src={photo.ready.url}
          alt={`Ảnh ${number}: ${photo.name}`}
          className="size-full object-cover"
        />
      ) : photo.error ? (
        <p className="px-3 pt-13 text-sm font-medium text-pretty text-pen-red">{photo.error}</p>
      ) : (
        <span role="status" className="grid size-full place-items-center">
          <LoaderCircle className="size-6 animate-spin text-ink-soft" aria-hidden />
          <span className="sr-only">Đang chuẩn bị ảnh {number}</span>
        </span>
      )}
      <button
        type="button"
        aria-label={`Bỏ ảnh ${number}`}
        onClick={onRemove}
        className="absolute top-1 right-1 grid size-11 place-items-center"
      >
        <span className="grid size-8 place-items-center rounded-full border border-rule-strong bg-sheet text-ink">
          <X className="size-4" aria-hidden />
        </span>
      </button>
    </li>
  )
}

const preventDefault = (event: Event) => event.preventDefault()

/** Thả ảnh trượt ra ngoài khung thì trình duyệt mở ảnh đè lên trang, mất bài đang chấm. */
function useBlockStrayDrops() {
  useEffect(() => {
    window.addEventListener('dragover', preventDefault)
    window.addEventListener('drop', preventDefault)
    return () => {
      window.removeEventListener('dragover', preventDefault)
      window.removeEventListener('drop', preventDefault)
    }
  }, [])
}

interface PhotoPickerProps extends Pick<ReturnType<typeof usePhotos>, 'photos' | 'add' | 'remove'> {
  isLocked: boolean
}

/** Khu thả ảnh, cũng là nơi xem trước; ô cuối là nút chọn thêm. */
function PhotoPicker({ photos, add, remove, isLocked }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const pickRef = useRef<HTMLButtonElement>(null)
  const [isOver, setIsOver] = useState(false)
  const isFull = photos.length >= PHOTO_IMAGES_MAX
  useBlockStrayDrops()

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setIsOver(false)
    add([...event.dataTransfer.files])
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: kéo thả chỉ là cách nhanh; nút bên trong làm được cùng việc bằng bàn phím
    <div
      inert={isLocked}
      onDragOver={(event) => {
        event.preventDefault()
        setIsOver(!isFull)
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={drop}
      className={cn('rounded-sheet', isOver && 'outline-2 outline-offset-4 outline-ink')}
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, index) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            number={index + 1}
            onRemove={() => {
              remove(photo.id)
              // Nút vừa bấm mất theo ảnh.
              requestAnimationFrame(() => pickRef.current?.focus())
            }}
          />
        ))}
        {!isFull && (
          <li className={cn(photos.length === 0 && 'col-span-full')}>
            <button
              ref={pickRef}
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cn(
                'flex size-full flex-col items-center justify-center gap-2 rounded-sheet border-[1.5px] border-dashed border-rule-strong px-3 text-center text-sm hover:border-ink hover:bg-paper-deep',
                photos.length === 0 ? 'min-h-48' : 'aspect-[3/4]',
              )}
            >
              <ImagePlus className="size-7" aria-hidden />
              <span className="font-semibold">
                {photos.length === 0 ? 'Chọn hoặc chụp ảnh bài làm' : 'Thêm ảnh'}
              </span>
              {photos.length === 0 && (
                <span className="max-w-[40ch] text-pretty text-ink-soft">
                  <span className="pointer-coarse:hidden">Kéo thả vào đây cũng được. </span>
                  Chụp thẳng, đủ sáng, thấy rõ số câu.
                </span>
              )}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={PHOTO_ACCEPT}
        aria-label="Ảnh bài làm"
        className="hidden"
        onChange={(event) => {
          add([...(event.target.files ?? [])])
          // Chọn lại đúng ảnh vừa bỏ vẫn phải nhận.
          event.target.value = ''
        }}
      />
    </div>
  )
}

interface PhotoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  examId: string
  photos: ReturnType<typeof usePhotos>
  /** AI đọc xong: điền kết quả vào các thẻ. */
  onRead: (items: PhotoGradeItem[]) => void
  /** Chạy khi hộp thoại đóng hẳn; trả `true` nếu đã tự đưa focus đi nơi khác. */
  onClosed: () => boolean
  /** Nút đã mở hộp thoại; đóng lại thì trả focus về đây. */
  returnFocusRef: RefObject<HTMLElement | null>
}

/** Hộp thoại "Chấm từ ảnh" (F14). */
export function PhotoDialog({
  open,
  onOpenChange,
  examId,
  photos,
  onRead,
  onClosed,
  returnFocusRef,
}: PhotoDialogProps) {
  const { data: health } = useQuery(healthQuery)
  const { read, stop } = usePhotoGrade(examId)
  const { files, isPreparing } = photos
  const isMock = health?.ai.mode === 'mock'

  const start = () =>
    read.mutate(files, {
      onSuccess: (items) => {
        if (items) onRead(items)
      },
    })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          stop()
          read.reset()
        }
        onOpenChange(next)
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto"
        // Bấm trượt ra ngoài không được làm dở lượt đọc.
        onInteractOutside={(event) => {
          if (read.isPending) event.preventDefault()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (!onClosed()) returnFocusRef.current?.focus()
        }}
      >
        <DialogTitle className="pr-10">Chấm từ ảnh</DialogTitle>
        <DialogDescription className="mt-1 mb-5 text-pretty">
          Tối đa {PHOTO_IMAGES_MAX} ảnh. AI đọc bài rồi điền sẵn kết quả từng câu; bạn xem lại và
          bấm Lưu thì mới tính.
        </DialogDescription>
        <PhotoPicker {...photos} isLocked={read.isPending} />
        <div aria-live="polite">
          {read.error && (
            <p className="mt-4 text-sm font-medium text-pretty text-pen-red">
              {messageOf(read.error)}
            </p>
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="min-w-0 flex-1 basis-60 text-sm text-pretty text-ink-soft">
            {isMock
              ? 'Đang dùng dữ liệu mẫu: kết quả là ví dụ, không đọc từ ảnh thật.'
              : 'Ảnh được gửi cho dịch vụ AI để đọc và không lưu lại trong ứng dụng.'}
          </p>
          <div className="flex gap-2 max-sm:w-full">
            {read.isPending && (
              <Button variant="outline" onClick={stop}>
                Dừng
              </Button>
            )}
            <Button
              className="max-sm:flex-1"
              pending={read.isPending}
              disabled={files.length === 0 || isPreparing}
              onClick={start}
            >
              {!read.isPending && <ScanText aria-hidden />}
              {read.isPending ? 'AI đang đọc bài' : 'Đọc bài làm'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
