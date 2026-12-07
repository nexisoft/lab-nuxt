// server/api/tax-tools.get.ts → payroll rates, deadline rules and extra holidays from the CMS,
// plus today's date in Nairobi (so the page and the browser agree on which deadlines are next).
import { todayInNairobi } from '#shared/utils/deadlines'

export default defineEventHandler(async (event) => {
  const tools = await useContent().getTaxTools()
  if (!tools) throw createError({ statusCode: 404, statusMessage: 'Tax tools are not set up' })
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=300')
  return { ...tools, today: todayInNairobi() }
})
