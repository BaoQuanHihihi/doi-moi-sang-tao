import { createFileRoute } from '@tanstack/react-router'
import { BankPage } from '@/features/bank/BankPage'

export const Route = createFileRoute('/_app/ngan-hang')({
  head: () => ({ meta: [{ title: 'Ngân hàng câu hỏi | Đề Vừa Sức' }] }),
  component: BankPage,
})
