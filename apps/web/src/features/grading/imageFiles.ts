/** Chuẩn bị ảnh bài làm trước khi gửi (F14): kiểm tra đọc được, nén ảnh lớn ngay trên máy gia sư. */
import { IMAGE_MAX_BYTES, ImageMediaTypeSchema } from '@dvs/shared'

/** Ảnh nặng hơn mức này mới nén; ảnh nhỏ gửi nguyên để giữ nét chữ. */
export const COMPRESS_OVER_BYTES = 2 * 1024 * 1024
/** Đủ nét để đọc chữ viết tay trên một trang vở. */
export const MAX_EDGE_PX = 2400
const JPEG_TYPE = 'image/jpeg'
/** Thử lần lượt tới khi ảnh xuống dưới ngưỡng nén. */
const JPEG_QUALITIES = [0.85, 0.7, 0.55] as const

export const PHOTO_ACCEPT = ImageMediaTypeSchema.options.join(',')

/** Lỗi có thông báo hiển thị thẳng cho gia sư. */
export class ImageError extends Error {}

export interface Size {
  width: number
  height: number
}

/** Thu nhỏ giữ tỉ lệ cho cạnh dài không quá `maxEdge`; ảnh nhỏ hơn thì giữ nguyên. */
export function fitWithin({ width, height }: Size, maxEdge: number): Size {
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, JPEG_TYPE, quality))

async function compress(bitmap: ImageBitmap): Promise<Blob | null> {
  const { width, height } = fitWithin(bitmap, MAX_EDGE_PX)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null
  // JPEG không có nền trong suốt; để trống thì ảnh PNG chụp màn hình thành nền đen.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  let smallest: Blob | null = null
  for (const quality of JPEG_QUALITIES) {
    smallest = await toJpeg(canvas, quality)
    if (smallest && smallest.size <= COMPRESS_OVER_BYTES) break
  }
  return smallest
}

const isSupported = (file: File) => ImageMediaTypeSchema.safeParse(file.type).success

/** Ảnh sẵn sàng để gửi; ném `ImageError` khi file không dùng được. */
export async function prepareImage(file: File): Promise<File> {
  if (!isSupported(file)) throw new ImageError('Chỉ nhận ảnh PNG, JPG hoặc WebP.')
  // Ảnh chụp bằng điện thoại thường nằm ngang kèm ghi chú xoay; đọc theo ghi chú đó.
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new ImageError('Không đọc được ảnh này. File có thể bị hỏng.')
  })
  try {
    if (file.size <= COMPRESS_OVER_BYTES) return file
    const blob = await compress(bitmap)
    const smaller = blob && blob.size < file.size ? blob : null
    if (!smaller && file.size <= IMAGE_MAX_BYTES) return file
    if (!smaller || smaller.size > IMAGE_MAX_BYTES) {
      throw new ImageError('Ảnh quá lớn, không nén được. Thử chụp lại hoặc cắt bớt.')
    }
    return new File([smaller], file.name.replace(/\.[^.]*$/, '.jpg'), { type: JPEG_TYPE })
  } finally {
    bitmap.close()
  }
}
