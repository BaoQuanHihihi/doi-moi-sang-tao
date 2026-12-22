/** Production: một cổng phục vụ cả API lẫn bản web đã build. */
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { Hono } from 'hono'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { createWebApp, joinApiAndWeb, type LinkPreview } from './web'

const INDEX_HTML = `<!doctype html>
<html lang="vi">
  <head>
    <meta property="og:title" content="Đề Vừa Sức" />
    <meta property="og:description" content="Sổ theo dõi của gia sư." />
  </head>
  <body><div id="root"></div><script>document.title = 'x'</script></body>
</html>
`
const SCRIPT = `console.log(${JSON.stringify('x'.repeat(4000))})`
const PREVIEW: LinkPreview = {
  title: 'Phiếu của <Hân> & "Mẹ" $& $1',
  description: '3 đề đã chấm.',
}

let dir: string
let serve: (path: string, init?: RequestInit) => Response | Promise<Response>

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'dvs-web-'))
  const dist = join(dir, 'dist')
  mkdirSync(join(dist, 'assets'), { recursive: true })
  writeFileSync(join(dist, 'index.html'), INDEX_HTML)
  writeFileSync(join(dist, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
  writeFileSync(join(dist, 'assets', 'app-abc123.js'), SCRIPT)
  writeFileSync(join(dir, 'secret.txt'), 'bí mật')

  const api = new Hono()
    .basePath('/api')
    .get('/health', (c) => c.json({ ok: true }))
    .notFound((c) => c.json({ error: { code: 'not_found', message: 'Không tìm thấy.' } }, 404))
  const web = createWebApp({
    distDir: dist,
    previewOf: async (token) => {
      if (token === 'hong') throw new Error('CSDL lỗi')
      return token === 'dung' ? PREVIEW : null
    },
  })
  const fetch = joinApiAndWeb(api.fetch, web.fetch)
  serve = (path, init) => fetch(new Request(`http://localhost${path}`, init))
})

afterAll(() => rmSync(dir, { recursive: true, force: true }))

describe('tệp tĩnh và SPA fallback', () => {
  test.each(['/', '/hoc-sinh/abc/ban-do', '/dang-nhap', '/index.html'])(
    '%s trả index.html và không cho giữ cache',
    async (path) => {
      const response = await serve(path)
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toContain('text/html')
      expect(response.headers.get('cache-control')).toBe('no-cache')
      expect(await response.text()).toContain('<div id="root">')
    },
  )

  test('file trong assets có tên theo nội dung nên được giữ cache một năm', async () => {
    const response = await serve('/assets/app-abc123.js')
    expect(response.headers.get('content-type')).toContain('javascript')
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(await response.text()).toBe(SCRIPT)
  })

  test('nén gzip khi trình duyệt chấp nhận', async () => {
    const response = await serve('/assets/app-abc123.js', {
      headers: { 'accept-encoding': 'gzip' },
    })
    expect(response.headers.get('content-encoding')).toBe('gzip')
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(gunzipSync(bytes).toString()).toBe(SCRIPT)
  })

  test('file assets không còn (bản build cũ) trả 404, không trả HTML', async () => {
    const response = await serve('/assets/cu-000.js')
    expect(response.status).toBe(404)
    expect(response.headers.get('cache-control')).not.toContain('immutable')
    expect(await response.text()).not.toContain('<div id="root">')
  })

  test('file ở gốc bản build được phục vụ đúng loại', async () => {
    const response = await serve('/favicon.svg')
    expect(response.headers.get('content-type')).toContain('image/svg+xml')
  })

  test.each(['/%2e%2e/secret.txt', '/..%2fsecret.txt', '/assets/%2e%2e/%2e%2e/secret.txt'])(
    '%s không đọc được file ngoài bản build',
    async (path) => {
      expect(await (await serve(path)).text()).not.toContain('bí mật')
    },
  )

  test('có tiêu đề bảo mật cơ bản', async () => {
    const response = await serve('/')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('SAMEORIGIN')
  })

  test('CSP chỉ cho chạy mã của ứng dụng và đúng đoạn mã viết sẵn trong index.html', async () => {
    const policy = (await serve('/')).headers.get('content-security-policy') ?? ''
    const hash = createHash('sha256').update("document.title = 'x'").digest('base64')
    expect(policy).toContain("default-src 'self'")
    expect(policy).toContain(`script-src 'self' 'sha256-${hash}'`)
    expect(policy).toContain("object-src 'none'")
    expect(policy).not.toContain('unsafe-eval')
  })

  test('chỉ GET và HEAD mới nhận trang web', async () => {
    expect((await serve('/', { method: 'POST' })).status).toBe(404)
    expect((await serve('/hoc-sinh', { method: 'HEAD' })).status).toBe(200)
  })
})

describe('/api đi thẳng tới API', () => {
  test('đường dẫn có thật', async () => {
    expect(await (await serve('/api/health')).json()).toEqual({ ok: true })
  })

  test.each(['/api', '/api/khong-co'])('%s trả 404 JSON, không trả index.html', async (path) => {
    const response = await serve(path)
    expect(response.status).toBe(404)
    expect(response.headers.get('content-type')).toContain('application/json')
  })
})

describe('/bao-cao/:token', () => {
  test('chèn thẻ xem trước liên kết của đúng phiếu, đã thoát ký tự HTML', async () => {
    const response = await serve('/bao-cao/dung')
    const html = await response.text()
    expect(html).toContain(
      '<meta property="og:title" content="Phiếu của &lt;Hân&gt; &amp; &quot;Mẹ&quot; $&amp; $1" />',
    )
    expect(html).toContain('<meta property="og:description" content="3 đề đã chấm." />')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    expect(response.headers.get('referrer-policy')).toBe('no-referrer')
  })

  test('liên kết có dấu / ở cuối vẫn là trang riêng tư của đúng phiếu', async () => {
    const response = await serve('/bao-cao/dung/')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    expect(await response.text()).toContain('content="3 đề đã chấm."')
  })

  test.each(['sai', 'hong'])(
    'phiếu %s (đã thu hồi hoặc lỗi) vẫn mở được trang với thẻ chung',
    async (token) => {
      const response = await serve(`/bao-cao/${token}`)
      expect(response.status).toBe(200)
      expect(await response.text()).toContain('<meta property="og:title" content="Đề Vừa Sức" />')
      expect(response.headers.get('cache-control')).toBe('no-store')
    },
  )
})
