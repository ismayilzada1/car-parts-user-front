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
