// server/plugins/cache-storage.ts
// With NUXT_REDIS_URL set, cached CMS data lives in Redis, so every web container shares one
// cache and a single revalidate clears it everywhere. Without it, Nitro keeps it in memory.
import redisDriver from 'unstorage/drivers/redis'

export default defineNitroPlugin(() => {
  const url = useRuntimeConfig().redisUrl
  if (!url) return
  useStorage().mount('cache', redisDriver({ url, base: 'site-cache' }))
})
