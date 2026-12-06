// GET /sitemap.xml → every indexable page, blog post and category, case study and service.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [cmsPages, blog, work, services, categories] = await Promise.all([
    content.listPages(),
    content.listPosts(),
    content.listCaseStudies(),
    content.listServices(),
    content.listCategories(),
  ])
  // Category pages (/blog/category/<slug>) that have posts, dated by their newest post.
  const pages = [...cmsPages, ...categoryPages(categories, blog)]
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=3600')
  return sitemapXml(sitemapEntries(siteUrl, pages, { blog, work, services }))
})
