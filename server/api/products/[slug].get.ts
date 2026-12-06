// server/api/products/[slug].get.ts → one product, or 404
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const product = /^[a-z0-9-]+$/.test(slug) ? await useContent().getProduct(slug) : null
  if (!product)
    throw createError({ statusCode: 404, statusMessage: 'Product not found', data: { path: `/products/${slug}` } })
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return product
})
