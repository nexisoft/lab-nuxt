import { describe, expect, it } from 'vitest'
import type { OpeningHours, SiteSettings } from '../shared/types/site'
import { contactHours, formatDays, formatOpeningHours, formatTime, openingHoursLd } from '../shared/utils/hours'
import { organizationLd } from '../shared/utils/schema'
import { whatsappUrl } from '../shared/utils/whatsapp'
import siteJson from '../server/data/site.json'

const weekdays: OpeningHours = { days: ['mon', 'tue', 'wed', 'thu', 'fri'], opens: '09:00', closes: '17:00' }
const saturday: OpeningHours = { days: ['sat'], opens: '09:00', closes: '13:30' }

describe('opening hours', () => {
  it('writes times the way people say them', () => {
    expect(formatTime('09:00')).toBe('9 am')
    expect(formatTime('17:30')).toBe('5:30 pm')
    expect(formatTime('12:00')).toBe('12 pm')
    expect(formatTime('00:00')).toBe('12 am')
  })
  it('turns three or more days in a row into a range, and lists the rest', () => {
    expect(formatDays(['fri', 'mon', 'wed', 'tue', 'thu'])).toBe('Monday to Friday')
    expect(formatDays(['sat', 'sun'])).toBe('Saturday and Sunday')
    expect(formatDays(['mon', 'wed', 'fri'])).toBe('Monday, Wednesday and Friday')
    expect(formatDays(['mon', 'tue', 'wed', 'sat'])).toBe('Monday to Wednesday and Saturday')
  })
  it('joins the rows into one sentence, skipping incomplete ones', () => {
    expect(formatOpeningHours([weekdays])).toBe('Monday to Friday, 9 am to 5 pm')
    expect(formatOpeningHours([weekdays, saturday, { days: [], opens: '09:00', closes: '17:00' }])).toBe(
      'Monday to Friday, 9 am to 5 pm; Saturday, 9 am to 1:30 pm',
    )
  })
  it("uses the editor's own text when there is one", () => {
    const contact = { email: '', phone: '', address: '', openingHours: [weekdays] }
    expect(contactHours(contact)).toBe('Monday to Friday, 9 am to 5 pm')
    expect(contactHours({ ...contact, hours: 'By appointment' })).toBe('By appointment')
    expect(contactHours({ ...contact, hours: '  ' })).toBe('Monday to Friday, 9 am to 5 pm')
  })
  it('gives Google one specification per row', () => {
    expect(openingHoursLd([saturday])).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '09:00', closes: '13:30' },
    ])
  })
})

describe('opening hours in structured data', () => {
  const settings = { ...siteJson, contact: { ...siteJson.contact, openingHours: [weekdays] } } as SiteSettings
  it('adds them for a business people can visit', () => {
    const org = organizationLd({ ...settings, seo: { organizationType: 'ProfessionalService' } }, 'https://acme.co.ke')
    expect(org.openingHoursSpecification).toEqual(openingHoursLd([weekdays]))
  })
  it('leaves them out where schema.org does not allow them', () => {
    const org = organizationLd({ ...settings, seo: { organizationType: 'Organization' } }, 'https://acme.co.ke')
    expect(org.openingHoursSpecification).toBeUndefined()
  })
})

describe('whatsappUrl', () => {
  it('builds a wa.me link from an international number', () => {
    expect(whatsappUrl('+254 723 602 705')).toBe('https://wa.me/254723602705')
    expect(whatsappUrl('254-723-602-705')).toBe('https://wa.me/254723602705')
  })
  it('starts the chat with a message', () => {
    expect(whatsappUrl('+254723602705', 'Hello, I have a question')).toBe(
      'https://wa.me/254723602705?text=Hello%2C%20I%20have%20a%20question',
    )
  })
  it('refuses local, short or non-numbers', () => {
    expect(whatsappUrl('0723 602 705')).toBeNull()
    expect(whatsappUrl('+254 72')).toBeNull()
    expect(whatsappUrl('call us')).toBeNull()
    expect(whatsappUrl(undefined)).toBeNull()
  })
})
