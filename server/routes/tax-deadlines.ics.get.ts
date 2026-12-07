// server/routes/tax-deadlines.ics.get.ts → the next 12 months of tax deadlines as a calendar file,
// for "Add to my calendar". All-day events; dates already moved off weekends and holidays.
import { dueDates, todayInNairobi, toIcs } from '#shared/utils/deadlines'

export default defineEventHandler(async (event) => {
  const content = useContent()
  const [tools, settings] = await Promise.all([content.getTaxTools(), content.getSettings()])
  if (!tools) throw createError({ statusCode: 404, statusMessage: 'Tax tools are not set up' })
  const host = new URL(String(useRuntimeConfig(event).public.siteUrl || 'http://localhost')).hostname
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  const ics = toIcs(dueDates(tools.deadlines, todayInNairobi(), 12, tools.holidays), {
    name: settings.brand.name,
    host,
    stamp,
  })
  setResponseHeaders(event, {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': 'attachment; filename="tax-deadlines.ics"',
    'Cache-Control': 'public, max-age=0, s-maxage=3600',
  })
  return ics
})
