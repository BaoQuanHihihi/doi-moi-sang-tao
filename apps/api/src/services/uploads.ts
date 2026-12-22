/**
 * File đính kèm khi soạn đề (F13): kiểm tra loại thật, kích thước, số trang; Word được trích văn bản
 * ngay khi tải lên. Lưu ở `uploads/<tutorId>/<fileId>.{bin,json}`, chỉ gia sư đó đọc lại được.
 */
import { randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  AI_ERROR_MESSAGES,
  type Attachment,
  AttachmentSchema,
  DOCUMENT_MAX_BYTES,
  IMAGE_MAX_BYTES,
  type ImageInput,
  ImageMediaTypeSchema,
  PDF_MAX_PAGES,
} from '@dvs/shared'
import { unzipSync, zipSync } from 'fflate'
import mammoth from 'mammoth'
import { getDocumentProxy } from 'unpdf'
import { z } from 'zod'
import { AppError } from '../lib/errors'
import { detectFileType, isImageType } from '../lib/fileType'

const DAY_MS = 24 * 60 * 60 * 1000
/** File cũ hơn chừng này bị dọn ở lần tải lên kế tiếp: chỉ cần trong lúc soạn đề. */
const KEEP_MS = 7 * DAY_MS
/** Khớp giới hạn của `AttachmentSchema`. */
const TEXT_MAX = 50_000
const NAME_MAX = 255
const DOCX_EXTENSION = /\.docx$/i
const DOCX_XML_PART = /\.(?:xml|rels)$/i
/** Đủ cho tài liệu vài chục trang; lớn hơn thì mammoth chiếm luồng chính quá lâu. */
const DOCX_XML_MAX_BYTES = 2 * 1024 * 1024
/** Mỗi gia sư giữ tối đa chừng này file; tải thêm thì file cũ nhất bị dọn. */
const FILES_PER_TUTOR_MAX = 30

const StoredFileSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('image'), name: z.string(), mediaType: ImageMediaTypeSchema }),
  z.object({ kind: z.literal('pdf'), name: z.string(), pages: z.number().int() }),
  z.object({ kind: z.literal('text'), name: z.string(), chars: z.number().int() }),
])
type StoredFile = z.infer<typeof StoredFileSchema>

export interface UploadedFile {
  fileId: string
  name: string
  kind: 'image' | 'pdf' | 'docx'
  /** Số trang (PDF). */
  pages?: number
  /** Số ký tự trích được (Word). */
  chars?: number
}

const attachmentError = (message: string) => new AppError(422, 'attachment', message)

const megabytes = (bytes: number) => Math.round(bytes / (1024 * 1024))

function assertSize(file: File, max: number): void {
  if (file.size > max) {
    throw attachmentError(`File "${file.name}" quá lớn, tối đa ${megabytes(max)} MB.`)
  }
}

/** Đọc một ảnh từ biểu mẫu (F13, F14): đúng loại, không quá 5 MB. */
export async function readImage(file: File): Promise<{ image: ImageInput; bytes: Buffer }> {
  assertSize(file, IMAGE_MAX_BYTES)
  const bytes = Buffer.from(await file.arrayBuffer())
  const mediaType = detectFileType(bytes)
  if (!isImageType(mediaType)) {
    throw attachmentError(`File "${file.name}" không phải ảnh PNG, JPG hoặc WebP.`)
  }
  return { image: { mediaType, dataBase64: bytes.toString('base64') }, bytes }
}

async function countPdfPages(bytes: Buffer, name: string): Promise<number> {
  try {
    // Chép ra mảng mới vì pdf.js chiếm luôn bộ nhớ của mảng truyền vào.
    const pdf = await getDocumentProxy(new Uint8Array(bytes))
    const pages = pdf.numPages
    await pdf.loadingTask.destroy()
    return pages
  } catch (error) {
    console.error('[file đính kèm] không đọc được PDF', error)
    throw attachmentError(`Không đọc được file "${name}". File có thể bị hỏng hoặc đặt mật khẩu.`)
  }
}

/**
 * Đóng gói lại file Word, chỉ giữ phần XML và chặn tổng kích thước sau giải nén. Mammoth dựng cả cây
 * XML trong bộ nhớ nên file nén bom vài chục KB cũng đủ treo máy chủ. fflate không ghi quá kích thước
 * khai báo, nên cộng kích thước khai báo là đủ để chặn.
 */
function boundedDocx(bytes: Buffer): Buffer {
  let total = 0
  const parts = unzipSync(bytes, {
    filter: ({ name, size, originalSize }) => {
      if (!DOCX_XML_PART.test(name)) return false
      total += Math.max(size, originalSize)
      if (total > DOCX_XML_MAX_BYTES) throw new Error('Phần XML sau giải nén vượt giới hạn.')
      return true
    },
  })
  return Buffer.from(zipSync(parts, { level: 0 }))
}

async function extractDocxText(bytes: Buffer, name: string): Promise<string> {
  let text: string
  try {
    text = (await mammoth.extractRawText({ buffer: boundedDocx(bytes) })).value.trim()
  } catch (error) {
    console.error('[file đính kèm] không đọc được Word', error)
    throw attachmentError(
      `Không đọc được file "${name}". File bị hỏng hoặc quá dài, thử tách nhỏ rồi lưu lại dạng .docx.`,
    )
  }
  if (text === '') {
    throw attachmentError(`File "${name}" không có chữ nào đọc được. Thử gửi ảnh hoặc PDF.`)
  }
  return text.slice(0, TEXT_MAX)
}

async function inspect(file: File): Promise<{ meta: StoredFile; content: Buffer }> {
  const name = file.name.trim().slice(-NAME_MAX) || 'tep-dinh-kem'
  assertSize(file, DOCUMENT_MAX_BYTES)
  const bytes = Buffer.from(await file.arrayBuffer())
  const type = detectFileType(bytes)
  if (isImageType(type)) {
    assertSize(file, IMAGE_MAX_BYTES)
    return { meta: { kind: 'image', name, mediaType: type }, content: bytes }
  }
  if (type === 'application/pdf') {
    const pages = await countPdfPages(bytes, name)
    if (pages > PDF_MAX_PAGES) {
      throw attachmentError(`File "${name}" có ${pages} trang, tối đa ${PDF_MAX_PAGES} trang.`)
    }
    return { meta: { kind: 'pdf', name, pages }, content: bytes }
  }
  if (type === 'application/zip' && DOCX_EXTENSION.test(name)) {
    const text = await extractDocxText(bytes, name)
    return { meta: { kind: 'text', name, chars: text.length }, content: Buffer.from(text, 'utf8') }
  }
  throw attachmentError(`Không hỗ trợ file "${name}". Chỉ nhận ảnh PNG/JPG/WebP, PDF hoặc .docx.`)
}

const hasCode = (error: unknown, code: string) =>
  error instanceof Error && 'code' in error && error.code === code

interface StoredEntry {
  fileId: string
  savedAt: number
}

async function listEntries(dir: string): Promise<StoredEntry[]> {
  const names = (await readdir(dir)).filter((name) => name.endsWith('.bin'))
  const entries = await Promise.all(
    names.map(async (name) => {
      const info = await stat(join(dir, name)).catch(() => undefined)
      return info ? [{ fileId: name.slice(0, -'.bin'.length), savedAt: info.mtimeMs }] : []
    }),
  )
  return entries.flat().sort((a, b) => b.savedAt - a.savedAt)
}

async function removeEntries(dir: string, entries: readonly StoredEntry[]): Promise<void> {
  const paths = entries.flatMap(({ fileId }) => [`${fileId}.bin`, `${fileId}.json`])
  await Promise.all(paths.map((name) => rm(join(dir, name), { force: true })))
}

/** Dọn file quá hạn của mọi gia sư (kể cả tài khoản bỏ không) và phần vượt số lượng của người đang tải. */
async function cleanUp(root: string, tutorId: string): Promise<void> {
  const cutoff = Date.now() - KEEP_MS
  const folders = await readdir(root, { withFileTypes: true })
  for (const folder of folders.filter((entry) => entry.isDirectory())) {
    const dir = join(root, folder.name)
    const keep = folder.name === tutorId ? FILES_PER_TUTOR_MAX - 1 : Number.POSITIVE_INFINITY
    const entries = await listEntries(dir)
    await removeEntries(
      dir,
      entries.filter(({ savedAt }, index) => savedAt < cutoff || index >= keep),
    )
  }
}

export async function saveUpload(root: string, tutorId: string, file: File): Promise<UploadedFile> {
  const { meta, content } = await inspect(file)
  const dir = join(root, tutorId)
  await mkdir(dir, { recursive: true })
  await cleanUp(root, tutorId)
  const fileId = randomUUID()
  await writeFile(join(dir, `${fileId}.bin`), content)
  await writeFile(join(dir, `${fileId}.json`), JSON.stringify(meta))
  return {
    fileId,
    name: meta.name,
    kind: meta.kind === 'text' ? 'docx' : meta.kind,
    ...(meta.kind === 'pdf' ? { pages: meta.pages } : {}),
    ...(meta.kind === 'text' ? { chars: meta.chars } : {}),
  }
}

async function loadUpload(dir: string, fileId: string): Promise<Attachment> {
  let content: Buffer
  let meta: StoredFile
  try {
    content = await readFile(join(dir, `${fileId}.bin`))
    meta = StoredFileSchema.parse(JSON.parse(await readFile(join(dir, `${fileId}.json`), 'utf8')))
  } catch (error) {
    if (hasCode(error, 'ENOENT')) throw attachmentError(AI_ERROR_MESSAGES.attachment)
    throw error
  }
  const { kind, name } = meta
  if (kind === 'text') return AttachmentSchema.parse({ kind, name, text: content.toString('utf8') })
  const dataBase64 = content.toString('base64')
  return kind === 'image'
    ? { kind, name, mediaType: meta.mediaType, dataBase64 }
    : { kind, name, dataBase64 }
}

/** Đọc lại các file theo mã (mã là UUID đã kiểm tra). File của gia sư khác nằm ở thư mục khác nên không thấy. */
export function loadAttachments(
  root: string,
  tutorId: string,
  fileIds: readonly string[],
): Promise<Attachment[]> {
  const dir = join(root, tutorId)
  return Promise.all(fileIds.map((fileId) => loadUpload(dir, fileId)))
}
