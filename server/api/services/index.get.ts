// server/api/services/index.get.ts → published services in their sort order (list fields only)
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return useContent().listServices()
})
