/** Biểu mẫu tài khoản gia sư (F01) và hồ sơ trong Cài đặt (F16). */
import { z } from 'zod'
import { PASSWORD_MAX, PASSWORD_MIN, TUTOR_NAME_MAX } from '../constants'
import { AddressTermSchema } from './enums'

export const TutorNameSchema = z
  .string()
  .trim()
  .min(1, 'Nhập họ tên của bạn.')
  .max(TUTOR_NAME_MAX, `Họ tên tối đa ${TUTOR_NAME_MAX} ký tự.`)

const EmailSchema = z
  .string()
  .trim()
  .min(1, 'Nhập địa chỉ email.')
  .pipe(z.email('Email chưa đúng dạng, ví dụ ten@gmail.com.'))

export const SignInSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'Nhập mật khẩu.'),
})
export type SignIn = z.infer<typeof SignInSchema>

export const SignUpSchema = z.object({
  name: TutorNameSchema,
  email: EmailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN, `Mật khẩu cần có ít nhất ${PASSWORD_MIN} ký tự.`)
    .max(PASSWORD_MAX, `Mật khẩu tối đa ${PASSWORD_MAX} ký tự.`),
})
export type SignUp = z.infer<typeof SignUpSchema>

export const TutorProfileSchema = z.object({
  name: TutorNameSchema,
  addressTerm: AddressTermSchema,
})
export type TutorProfile = z.infer<typeof TutorProfileSchema>
