import type { ContactMethod } from '../types'

export const formatContactMethod = (contactMethod: ContactMethod | null): string => {
  if (!contactMethod?.value.trim()) {
    return ''
  }

  if (contactMethod.type === 'telegram') {
    return `Telegram: ${contactMethod.value}`
  }
  if (contactMethod.type === 'email') {
    return `Email: ${contactMethod.value}`
  }
  return `${contactMethod.socialPlatform || 'Соцсеть'}: ${contactMethod.value}`
}

export const extractExcerpt = (text: string, max = 140): string => {
  const plain = text.replace(/\s+/g, ' ').trim()
  if (plain.length <= max) return plain
  return `${plain.slice(0, max).trim()}...`
}

export const formatBlogDate = (date: string): string =>
  new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(new Date(date))
    .toUpperCase()
