// shared/utils/phone.ts
// Phone and map links for contact details. Pure (unit-tested).

/** A tel: link a phone can dial ("+254 723 602 705" → "tel:+254723602705"). */
export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

/** The site's phone numbers in order, without blanks or repeats. */
export function phoneNumbers(contact: { phone?: string; phone2?: string }): string[] {
  const list = [contact.phone, contact.phone2].map((p) => p?.trim() ?? '').filter(Boolean)
  return [...new Set(list)]
}

/** A Google Maps search for the address, for a "Get directions" link (nothing is embedded). */
export const directionsUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`
