// server/api/categories.get.ts → blog categories in their set order
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return useContent().listCategories()
})
