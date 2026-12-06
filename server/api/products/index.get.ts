// server/api/products/index.get.ts → published products in their sort order (list fields and preview)
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return useContent().listProducts()
})
