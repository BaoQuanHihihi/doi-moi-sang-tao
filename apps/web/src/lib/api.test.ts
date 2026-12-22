import { AI_ERROR_MESSAGES } from '@dvs/shared'
import { describe, expect, test, vi } from 'vitest'
import { z } from 'zod'
import { request } from './api'
import { ApiError, messageOf } from './errors'

const Schema = z.object({ value: z.number() })
const failure = (call: Promise<Response>) => request(call, Schema).catch((error: unknown) => error)

describe('request', () => {
  test('trả dữ liệu đã kiểm tra, bỏ trường lạ', async () => {
    const call = Promise.resolve(Response.json({ value: 1, extra: true }))
    expect(await request(call, Schema)).toEqual({ value: 1 })
  })

  test('lỗi HTTP giữ mã, thông báo và danh sách ô sai', async () => {
    const fields = [{ path: 'name', message: 'Thiếu tên' }]
    const error = await failure(
      Promise.resolve(
        Response.json(
          { error: { code: 'validation_error', message: 'Chưa hợp lệ', fields } },
          { status: 400 },
        ),
      ),
    )
    expect(error).toMatchObject({ status: 400, code: 'validation_error', fields })
    expect(messageOf(error)).toBe('Chưa hợp lệ')
  })

  test('mất mạng, hoặc proxy báo API chưa chạy → thông báo mạng chuẩn', async () => {
    const offline = await failure(Promise.reject(new TypeError('Failed to fetch')))
    const badGateway = await failure(Promise.resolve(new Response('', { status: 502 })))
    expect(messageOf(offline)).toBe(AI_ERROR_MESSAGES.network)
    expect(messageOf(badGateway)).toBe(AI_ERROR_MESSAGES.network)
  })

  test('bị hủy khi đang đọc thân phản hồi → giữ AbortError, không báo dữ liệu hỏng', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const aborted = new DOMException('The operation was aborted.', 'AbortError')
    const response = { ok: true, status: 200, json: () => Promise.reject(aborted) }
    const error = await request(Promise.resolve(response), Schema).catch((reason) => reason)
    expect(error).toBe(aborted)
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })

  test('phản hồi sai dạng → ApiError, chi tiết chỉ ghi ở console', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const error = await failure(Promise.resolve(Response.json({ value: 'chữ' })))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ code: 'invalid_response' })
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })

  test('lỗi lạ không lộ chi tiết kỹ thuật cho người dùng', () => {
    expect(messageOf(new Error('SQLITE_BUSY at line 5'))).not.toContain('SQLITE')
  })
})
