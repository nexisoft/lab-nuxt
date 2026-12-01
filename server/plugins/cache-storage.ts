// server/plugins/cache-storage.ts
// With NUXT_REDIS_URL set, cached CMS data lives in Redis, so every web container shares one
// cache and a single revalidate clears it everywhere. Without it, Nitro keeps it in memory.
//
// `nuxt dev` already mounts a file-system driver at `cache` (production builds don't), and
// unstorage refuses to mount twice, so we unmount whatever is there first.
import redisDriver from 'unstorage/drivers/redis'

export default defineNitroPlugin(async () => {
  const url = useRuntimeConfig().redisUrl
  if (!url) return
  const storage = useStorage()
  if (storage.getMounts('cache:').some((m) => m.base === 'cache:')) await storage.unmount('cache', false)
  storage.mount('cache', redisDriver({ url, base: 'site-cache' }))
})
