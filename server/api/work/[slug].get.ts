// server/api/work/[slug].get.ts → one case study, or 404
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const caseStudy = /^[a-z0-9-]+$/.test(slug) ? await useContent().getCaseStudy(slug) : null
  if (!caseStudy)
    throw createError({ statusCode: 404, statusMessage: 'Case study not found', data: { path: `/work/${slug}` } })
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return caseStudy
})
