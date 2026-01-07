import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isValid } from 'date-fns'
import { zhTW } from 'date-fns/locale'

// Tailwind class merge utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Date formatting utilities
export function formatDate(date: string | Date | null | undefined, pattern = 'yyyy/MM/dd'): string {
  if (!date) return ''
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return ''
  return format(d, pattern, { locale: zhTW })
}

export function formatDateTime(date: string | Date | null | undefined): string {
  return formatDate(date, 'yyyy/MM/dd HH:mm')
}

export function formatDateLong(date: string | Date | null | undefined): string {
  return formatDate(date, 'yyyy年M月d日')
}

// Number formatting utilities
export function formatNumber(num: number | null | undefined): string {
  if (num == null) return ''
  return new Intl.NumberFormat('zh-TW').format(num)
}

export function formatCurrency(num: number | null | undefined): string {
  if (num == null) return ''
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num)
}

export function formatPercent(num: number | null | undefined): string {
  if (num == null) return ''
  return `${num.toFixed(1)}%`
}

// String utilities
export function truncate(str: string, length: number): string {
  if (!str) return ''
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function getInitials(name: string): string {
  if (!name) return ''
  return name.charAt(0).toUpperCase()
}

// Generate unique ID
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return prefix ? `${prefix}-${timestamp}${random}` : `${timestamp}${random}`
}

// Debounce utility
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>
  return function (...args: Parameters<T>) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

// Progress color based on value and delay status
export function getProgressColor(progress: number, isDelayed = false): string {
  if (isDelayed) return '#ef4444' // Red
  if (progress >= 80) return '#7cc332' // Green
  if (progress >= 50) return '#00a1e6' // Blue
  if (progress >= 20) return '#f4d00c' // Yellow
  return '#6b7280' // Gray
}

// Status mapping utilities
export const PROJECT_STATUS = {
  '0': { label: '計劃尚未啟動', class: 'status-not-started', dotClass: 'bg-gray-400' },
  '1': { label: '0.PR單請購', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '2': { label: '1.合約執行中', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '3': { label: '2.招標/審標中', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '4': { label: '3.RFA流程中', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '5': { label: '4.RFA準備中', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '6': { label: '5.廢標或銷案', class: 'status-cancelled', dotClass: 'bg-yellow-500' },
  '7': { label: '6.合約已完成專案後續進行中', class: 'status-in-progress', dotClass: 'bg-blue-500' },
  '8': { label: '7.已結案', class: 'status-completed', dotClass: 'bg-green-500' },
  '9': { label: '8.自辦執行中', class: 'status-in-progress', dotClass: 'bg-blue-500' }
} as const

export type ProjectStatusCode = keyof typeof PROJECT_STATUS

export function getStatusLabel(status: string): string {
  return PROJECT_STATUS[status as ProjectStatusCode]?.label || status
}

export function getStatusClass(status: string): string {
  return PROJECT_STATUS[status as ProjectStatusCode]?.class || 'status-not-started'
}

export function getStatusDotClass(status: string): string {
  return PROJECT_STATUS[status as ProjectStatusCode]?.dotClass || 'bg-gray-400'
}
