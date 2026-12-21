// In một chuỗi ngẫu nhiên 43 ký tự dùng làm BETTER_AUTH_SECRET.
import { randomBytes } from 'node:crypto'

console.log(randomBytes(32).toString('base64url'))
