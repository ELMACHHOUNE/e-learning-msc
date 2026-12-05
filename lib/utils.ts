import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function htmlToPlainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

export function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && OBJECT_ID_PATTERN.test(value)
}

export function safeUrl(url: string | undefined | null): string {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) return url
  return ''
}

export function safeMailto(email: string | undefined | null): string {
  if (!email) return ''
  const cleaned = email.replace(/[^a-zA-Z0-9@._+-]/g, '')
  if (!cleaned.includes('@')) return ''
  return `mailto:${cleaned}`
}

export function safePhoneUrl(phone: string | undefined | null): string {
  if (!phone) return ''
  const cleaned = phone.replace(/[^0-9]/g, '')
  if (!cleaned) return ''
  return `https://wa.me/${cleaned}`
}
