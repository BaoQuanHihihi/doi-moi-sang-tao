/** Câu ngân hàng mẫu cho test. */
import type { BankItem } from '@dvs/shared'

export const bankItem = (id: string, patch: Partial<BankItem> = {}): BankItem => ({
  id,
  source: 'sample',
  type: 'mcq',
  level: 'easy',
  skillId: 'g9.he-phuong-trinh.cong-dai-so',
  skillTitle: 'Giải hệ bằng phương pháp cộng đại số',
  topicId: 'g9.he-phuong-trinh',
  topicTitle: 'Hệ hai phương trình bậc nhất hai ẩn',
  grade: 9,
  text: `Câu ${id}`,
  choices: ['1', '2', '3', '4'],
  answer: 'A',
  solution: 'Lời giải.',
  hasFigure: false,
  figureSvg: null,
  ...patch,
})
