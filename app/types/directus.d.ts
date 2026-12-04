// types/directus.d.ts
import type { RestClient, DirectusClient, readItems } from '@directus/sdk'

declare module '#app' {
  interface NuxtApp {
    $directus: DirectusClient<any> & RestClient<any>
    $readItems: typeof readItems
  }
}

export {}