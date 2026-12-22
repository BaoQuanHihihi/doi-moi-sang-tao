import { describe, expect, test } from 'vitest'
import { CLIENT_IP_HEADER, withClientIp } from './clientIp'

const socket = (remoteAddress: string) => ({ incoming: { socket: { remoteAddress } } })
const request = (headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/auth/sign-in/email', { method: 'POST', body: '{}', headers })

describe('withClientIp', () => {
  test('gắn địa chỉ lấy từ kết nối và giữ nguyên thân yêu cầu', async () => {
    const result = withClientIp(request(), socket('203.0.113.7'))
    expect(result.headers.get(CLIENT_IP_HEADER)).toBe('203.0.113.7')
    expect(await result.text()).toBe('{}')
  })

  test('không tin giá trị người gọi tự đặt, để khỏi né giới hạn đăng nhập', () => {
    const spoofed = { [CLIENT_IP_HEADER]: '1.2.3.4' }
    expect(
      withClientIp(request(spoofed), socket('203.0.113.7')).headers.get(CLIENT_IP_HEADER),
    ).toBe('203.0.113.7')
    expect(withClientIp(request(spoofed), undefined).headers.has(CLIENT_IP_HEADER)).toBe(false)
  })

  const ipOf = (headers: Record<string, string>, trustProxy: boolean) =>
    withClientIp(request(headers), socket('10.0.0.2'), trustProxy).headers.get(CLIENT_IP_HEADER)

  test('mặc định không đọc X-Forwarded-For (ai gọi thẳng cũng tự đặt được)', () => {
    expect(ipOf({ 'x-forwarded-for': '1.2.3.4' }, false)).toBe('10.0.0.2')
  })

  test('sau proxy đã khai báo, mỗi người dùng một hạn mức: lấy địa chỉ proxy ghi cuối cùng', () => {
    expect(ipOf({ 'x-forwarded-for': '1.2.3.4, 203.0.113.7' }, true)).toBe('203.0.113.7')
    expect(ipOf({ 'x-forwarded-for': '2001:db8::1' }, true)).toBe('2001:db8::1')
  })

  test('proxy không gửi hoặc gửi giá trị lạ thì dùng địa chỉ kết nối', () => {
    expect(ipOf({}, true)).toBe('10.0.0.2')
    expect(ipOf({ 'x-forwarded-for': 'khong-phai-ip' }, true)).toBe('10.0.0.2')
  })
})
