/**
 * Production: phục vụ bản web đã build (apps/web/dist) cùng cổng với API (docs/02 §9).
 * Đường dẫn ngoài /api không trỏ tới file thì trả index.html để router phía trình duyệt xử lý.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { compress } from 'hono/compress'
import { secureHeaders } from 'hono/secure-headers'
import { loggable } from './lib/errors'

/** Tên file trong assets/ đổi theo nội dung nên giữ được mãi. */
const IMMUTABLE = 'public, max-age=31536000, immutable'
/** File tên cố định ở gốc bản build (favicon). */
const ONE_HOUR = 'public, max-age=3600'
/** index.html trỏ tới tên file của bản build hiện tại nên lần nào cũng phải hỏi lại máy chủ. */
const REVALIDATE = 'no-cache'

/** Thẻ xem trước khi dán liên kết vào Zalo, Messenger… */
export interface LinkPreview {
  title: string
  description: string
}

export interface WebAppOptions {
  distDir: string
  /** Thẻ riêng của một phiếu liên lạc; `null` khi liên kết sai hoặc đã thu hồi. */
  previewOf: (token: string) => Promise<LinkPreview | null>
}

type FetchHandler = (request: Request, env?: object) => Response | Promise<Response>

const HTML_ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => HTML_ENTITIES[char] ?? char)

/** Đổi `content` của thẻ có sẵn: thêm thẻ thứ hai thì trình đọc liên kết vẫn lấy thẻ đầu. */
function withPreview(html: string, preview: LinkPreview): string {
  return (['title', 'description'] as const).reduce(
    (result, name) =>
      result.replace(
        new RegExp(`(<meta\\s+property="og:${name}"\\s+content=")[^"]*(")`),
        // Dùng hàm để `$` trong tên học sinh không bị hiểu là ký hiệu thay thế.
        (_match, open: string, close: string) => `${open}${escapeHtml(preview[name])}${close}`,
      ),
    html,
  )
}

/** Mã băm của các đoạn `<script>` viết thẳng trong index.html (đặt chế độ sáng/tối trước khi vẽ). */
function inlineScriptHashes(html: string): string[] {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, code = '']) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
  )
}

/**
 * Chỉ chạy mã của chính ứng dụng, không eval. `data:` và `blob:` cho hình SVG, phông nhỏ và ảnh xem trước;
 * style viết trong thẻ là do React, KaTeX và thư viện giao diện.
 */
function contentSecurityPolicy(indexHtml: string) {
  return {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", ...inlineScriptHashes(indexHtml)],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:'],
    fontSrc: ["'self'", 'data:'],
    connectSrc: ["'self'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'self'"],
  }
}

export function createWebApp({ distDir, previewOf }: WebAppOptions) {
  const indexPath = join(distDir, 'index.html')
  const readIndex = () => readFile(indexPath, 'utf8')

  /** Lỗi đọc CSDL không được làm phụ huynh mất trang; không ghi mã chia sẻ ra log. */
  const safePreview = (token: string) =>
    previewOf(token).catch((error: unknown) => {
      console.error('[phiếu liên lạc] Không dựng được thẻ xem trước:', loggable(error))
      return null
    })

  return (
    new Hono()
      // Đăng ký trước secureHeaders để ghi đè sau cùng: mã chia sẻ nằm trong địa chỉ, không để lộ.
      .use('/bao-cao/*', async (c, next) => {
        await next()
        c.res.headers.set('Referrer-Policy', 'no-referrer')
      })
      .use(
        secureHeaders({
          contentSecurityPolicy: contentSecurityPolicy(readFileSync(indexPath, 'utf8')),
          referrerPolicy: 'same-origin',
          // HTTPS do máy chủ đứng trước (reverse proxy) quyết định.
          strictTransportSecurity: false,
        }),
      )
      .use(compress())
      // Hono phân biệt dấu / ở cuối: liên kết dán thêm dấu vẫn phải là trang riêng tư.
      .on('GET', ['/bao-cao/:token', '/bao-cao/:token/'], async (c) => {
        const token = c.req.param('token') ?? ''
        const [html, preview] = await Promise.all([readIndex(), safePreview(token)])
        // Cùng quy tắc với API công khai: thu hồi có hiệu lực ngay, không lọt vào tìm kiếm.
        c.header('Cache-Control', 'no-store')
        c.header('X-Robots-Tag', 'noindex, nofollow')
        return c.html(preview ? withPreview(html, preview) : html)
      })
      .use(
        '/assets/*',
        serveStatic({ root: distDir, onFound: (_path, c) => c.header('Cache-Control', IMMUTABLE) }),
      )
      // Bản build cũ còn mở trong trình duyệt: trả 404 thật, không trả HTML thay cho mã.
      .get('/assets/*', (c) => {
        c.header('Cache-Control', 'no-store')
        return c.text('Không tìm thấy file.', 404)
      })
      .use(
        '*',
        serveStatic({
          root: distDir,
          onFound: (path, c) =>
            c.header('Cache-Control', path.endsWith('.html') ? REVALIDATE : ONE_HOUR),
        }),
      )
      .get('*', async (c) => {
        c.header('Cache-Control', REVALIDATE)
        return c.html(await readIndex())
      })
      .notFound((c) => c.text('Không tìm thấy trang này.', 404))
  )
}

/** `/api/*` vào API, mọi đường dẫn khác vào bản web. Tách ở đây để `AppType` của API giữ nguyên. */
export function joinApiAndWeb(api: FetchHandler, web: FetchHandler): FetchHandler {
  return (request, env) => {
    const { pathname } = new URL(request.url)
    const isApi = pathname === '/api' || pathname.startsWith('/api/')
    return isApi ? api(request, env) : web(request, env)
  }
}
