// server/api/posts/[slug].get.ts → one blog post, or 404
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const post = /^[a-z0-9-]+$/.test(slug) ? await useContent().getPost(slug) : null
  if (!post) throw createError({ statusCode: 404, statusMessage: 'Post not found', data: { path: `/blog/${slug}` } })
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return post
})
