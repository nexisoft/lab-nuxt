// GET /api/search → everything quick search looks through: menu pages, products, services, case
// studies and posts, one short entry each (shared/utils/search.ts). The browser fetches it when search opens.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [settings, products, services, caseStudies, posts] = await Promise.all([
    content.getSettings(),
    content.listProducts(),
    content.listServices(),
    content.listCaseStudies(),
    content.listPosts(),
  ])
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return buildSearchIndex({ nav: settings.nav, products, services, caseStudies, posts })
})
