import type { ApiBranch } from './api/types'
import type { Product } from './data/types'

/** WhatsApp link for the given number (the last active branch, see useWhatsappNumber). Inert until the number is known. */
export const waLink = (text: string, number: string) => number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : '#'
export const productUrl = (slug: string) => `${window.location.origin}/ehtiyat-hisseleri/${slug}`

const FOLD: Record<string, string> = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g' }
/** Lower-cases and replaces Azerbaijani letters with their ASCII look-alikes. */
export const fold = (s: string) => s.toLowerCase().replace(/[əıöüşçğ]/g, c => FOLD[c])

/** "+994 99 213 30 99" style formatting for Azerbaijani numbers; other numbers are returned as plain digits. */
export const formatPhone = (raw?: string | null) =>
  (raw || '').replace(/\D/g, '').replace(/^994(\d{2})(\d{3})(\d{2})(\d{2})$/, '+994 $1 $2 $3 $4')

/** "<Car brand> <model> - <part name>", without dangling separators when brand/model are missing. */
export const productTitle = (p: Product, name: string) => [[p.brandName, p.model].filter(Boolean).join(' '), name].filter(Boolean).join(' - ')

const AZ_DAY_LABELS = ['B.e', 'Ç.a', 'Çər', 'C.a', 'Cüm', 'Şən', 'Baz'] as const
const DAY_ID_INDEX: Record<string, number> = {
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
}

const DAY_TOKEN_REPLACEMENTS: [RegExp, string][] = [
  [/\b(Monday|Mon|Понедельник|Пн)\b/gi, 'B.e'],
  [/\b(Tuesday|Tue|Tues|Вторник|Вт)\b/gi, 'Ç.a'],
  [/\b(Wednesday|Wed|Weds|Среда|Ср)\b/gi, 'Çər'],
  [/\b(Thursday|Thu|Thur|Thurs|Четверг|Чт)\b/gi, 'C.a'],
  [/\b(Friday|Fri|Пятница|Пт)\b/gi, 'Cüm'],
  [/\b(Saturday|Sat|Суббота|Сб)\b/gi, 'Şən'],
  [/\b(Sunday|Sun|Воскресенье|Вс)\b/gi, 'Baz'],
  [/\b(Every\s*day|Everyday|Daily|Каждый день)\b/gi, 'B.e - Baz'],
  [/\b(Weekdays|Будни)\b/gi, 'B.e - Cüm'],
  [/\b(Weekends|Weekend|Выходные)\b/gi, 'Şən - Baz'],
  [/\b(Closed|Закрыто)\b/gi, 'Bağlı'],
]

export interface OpeningHoursRow {
  days: string
  hours: string
  closed?: boolean
}

/** Returns structured Azerbaijani day/hour rows for clean UI display on branch cards. */
export function getOpeningHoursLinesAz(oh?: ApiBranch['opening_hours']): OpeningHoursRow[] {
  if (!oh) return []

  if (Array.isArray(oh.schedule) && oh.schedule.length > 0) {
    const ordered = [...oh.schedule].sort((a, b) => {
      const ia = typeof a.dayIdx === 'number' ? a.dayIdx : (DAY_ID_INDEX[a.day] ?? 99)
      const ib = typeof b.dayIdx === 'number' ? b.dayIdx : (DAY_ID_INDEX[b.day] ?? 99)
      return ia - ib
    })
    const openDays = ordered.filter(item => item.isOpen)
    if (openDays.length === 0) {
      return [{ days: 'B.e – Baz', hours: 'Bağlı', closed: true }]
    }

    const groups: { startIdx: number; endIdx: number; open: string; close: string }[] = []
    for (const item of ordered) {
      const idx = typeof item.dayIdx === 'number' ? item.dayIdx : DAY_ID_INDEX[item.day]
      if (idx === undefined || !item.isOpen) continue
      const open = item.open || '09:00'
      const close = item.close || '19:00'
      const last = groups[groups.length - 1]
      if (last && last.endIdx === idx - 1 && last.open === open && last.close === close) {
        last.endIdx = idx
      } else {
        groups.push({ startIdx: idx, endIdx: idx, open, close })
      }
    }

    if (groups.length > 0) {
      return groups.map(g => ({
        days:
          g.startIdx === g.endIdx
            ? AZ_DAY_LABELS[g.startIdx]
            : `${AZ_DAY_LABELS[g.startIdx]} – ${AZ_DAY_LABELS[g.endIdx]}`,
        hours: `${g.open} – ${g.close}`,
      }))
    }
  }

  let text = oh.display || (oh.days && oh.open && oh.close ? `${oh.days} (${oh.open} - ${oh.close})` : oh.days || '')
  if (!text) return []
  for (const [pattern, replacement] of DAY_TOKEN_REPLACEMENTS) {
    text = text.replace(pattern, replacement)
  }

  return text
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
    .map(part => {
      const m = part.match(/^(.+?)\s*\(([^)]+)\)$/)
      if (m) {
        const hoursStr = m[2].trim().replace(/\s*-\s*/, ' – ')
        return {
          days: m[1].trim().replace(/\s*-\s*/, ' – '),
          hours: hoursStr,
          closed: hoursStr.toLowerCase() === 'bağlı',
        }
      }
      return { days: part.replace(/\s*-\s*/, ' – '), hours: '' }
    })
}

/** Formats stored opening hours (English/structured schedule) into Azerbaijani for single-line display. */
export function formatOpeningHoursAz(oh?: ApiBranch['opening_hours']): string {
  const rows = getOpeningHoursLinesAz(oh)
  if (rows.length === 0) return ''
  return rows.map(r => (r.hours ? `${r.days}: ${r.hours}` : r.days)).join(' · ')
}
