// server/api/posts/index.get.ts → blog post list (newest first)
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')
  return useContent().listPosts()
})
