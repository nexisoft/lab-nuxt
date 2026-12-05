// GET /sitemap.xml → every indexable page, blog post and case study, built from the content source.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [pages, posts, caseStudies] = await Promise.all([
    content.listPages(),
    content.listPosts(),
    content.listCaseStudies(),
  ])
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=3600')
  return sitemapXml(sitemapEntries(siteUrl, pages, posts, caseStudies))
})
