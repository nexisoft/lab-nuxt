// GET /sitemap.xml → every indexable page, blog post, case study and service, from the content source.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [pages, blog, work, services] = await Promise.all([
    content.listPages(),
    content.listPosts(),
    content.listCaseStudies(),
    content.listServices(),
  ])
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=3600')
  return sitemapXml(sitemapEntries(siteUrl, pages, { blog, work, services }))
})
