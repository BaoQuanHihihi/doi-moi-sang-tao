/** Chế độ sáng/tối: lưu lựa chọn, đặt `data-theme` trên <html>. index.html đặt giá trị đầu trước khi vẽ. */
import { useSyncExternalStore } from 'react'

export type ThemeChoice = 'light' | 'dark' | 'system'
export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'dvs-theme'
const listeners = new Set<() => void>()

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)')

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    // Trình duyệt chặn localStorage (chế độ riêng tư): dùng theo máy.
    return 'system'
  }
}

let choice: ThemeChoice = readChoice()

const resolve = (value: ThemeChoice): Theme =>
  value === 'system' ? (systemDark().matches ? 'dark' : 'light') : value

function apply(): void {
  document.documentElement.dataset.theme = resolve(choice)
  for (const listener of listeners) listener()
}

export function setTheme(next: ThemeChoice): void {
  choice = next
  try {
    if (next === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Không lưu được thì vẫn đổi cho phiên này.
  }
  apply()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const media = systemDark()
  media.addEventListener('change', apply)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', apply)
  }
}

export function useTheme(): { choice: ThemeChoice; theme: Theme } {
  const current = useSyncExternalStore(subscribe, () => choice)
  const theme = useSyncExternalStore(subscribe, () => resolve(choice))
  return { choice: current, theme }
}
