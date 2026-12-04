// shared/utils/whatsapp.ts
// WhatsApp chat links from the number in Site settings → Contact. Pure (unit-tested).

/**
 * A wa.me link for a number in international format ("+254 723 602 705" → https://wa.me/254723602705),
 * optionally starting the chat with a message. Null when the number is missing or local ("0723 …"),
 * because wa.me needs the country code.
 */
export function whatsappUrl(number?: string, message?: string): string | null {
  const raw = (number ?? '').trim()
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 15 || digits.startsWith('0')) return null
  const text = message?.trim()
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
