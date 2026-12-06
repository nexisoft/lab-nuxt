// server/api/services/[slug].get.ts → one service, or 404
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const service = /^[a-z0-9-]+$/.test(slug) ? await useContent().getService(slug) : null
  if (!service)
    throw createError({ statusCode: 404, statusMessage: 'Service not found', data: { path: `/services/${slug}` } })
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return service
})
