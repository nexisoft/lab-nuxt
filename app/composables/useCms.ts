// app/composables/useCms.ts
export function useCms() {
  const config = useRuntimeConfig()
  const baseUrl = String(
    config.public?.directusUrl ||
      config.public?.directus?.url ||
      'http://localhost:8055'
  ).replace(/\/+$/, '')

  async function fetchItems<T>(
    collection: string,
    query: Record<string, string | number | boolean> = {}
  ): Promise<T[]> {
    const res = await $fetch<{ data: T[] }>(`${baseUrl}/items/${collection}`, {
      query,
    })
    return res?.data ?? []
  }

  async function fetchSingleton<T>(
    singleton: string,
    query: Record<string, string | number | boolean> = {}
  ): Promise<T | null> {
    const res = await $fetch<{ data: T }>(`${baseUrl}/items/${singleton}`, {
      query,
    })
    return res?.data ?? null
  }

  function assetUrl(fileId?: string | null): string | null {
    if (!fileId) return null
    if (fileId.startsWith('http://') || fileId.startsWith('https://')) {
      return fileId
    }
    return `${baseUrl}/assets/${fileId}`
  }

  return {
    baseUrl,
    fetchItems,
    fetchSingleton,
    assetUrl,
  }
}