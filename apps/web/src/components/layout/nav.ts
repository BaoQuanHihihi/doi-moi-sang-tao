import { BookOpen, Library, type LucideIcon, Settings, TriangleAlert, Users } from 'lucide-react'

interface NavItem {
  to: '/' | '/hoc-sinh' | '/ngan-hang' | '/kho-loi' | '/cai-dat'
  label: string
  /** Nhãn ngắn cho thanh dưới của điện thoại. */
  shortLabel: string
  icon: LucideIcon
}

export const SETTINGS_ITEM: NavItem = {
  to: '/cai-dat',
  label: 'Cài đặt',
  shortLabel: 'Cài đặt',
  icon: Settings,
}

/** Bốn mục chính; Cài đặt nằm cuối thanh bên (máy tính) hoặc trong menu tài khoản (điện thoại). */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: BookOpen },
  { to: '/hoc-sinh', label: 'Học sinh', shortLabel: 'Học sinh', icon: Users },
  { to: '/ngan-hang', label: 'Ngân hàng câu hỏi', shortLabel: 'Câu hỏi', icon: Library },
  { to: '/kho-loi', label: 'Kho lỗi', shortLabel: 'Kho lỗi', icon: TriangleAlert },
]
