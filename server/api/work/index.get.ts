// server/api/work/index.get.ts → published case studies, newest first (list fields only)
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return useContent().listCaseStudies()
})
