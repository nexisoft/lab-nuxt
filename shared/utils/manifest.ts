// shared/utils/manifest.ts
// The web app manifest (/manifest.webmanifest): lets visitors add the site to their phone's home
// screen with its own name, icon and colours. Built from Site settings. Pure (unit-tested).
import type { Image, ResolvedSite } from '../types/site'

const TYPES: Record<string, string> = { png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', jpg: 'image/jpeg' }
const typeOf = (src: string) => TYPES[src.split(/[?#]/)[0]!.split('.').pop()?.toLowerCase() ?? '']

/** Home-screen labels are short: the whole name if it fits (12 characters), otherwise its first word. */
export function shortName(name: string): string {
  return name.length <= 12 ? name : (name.split(/\s+/)[0] ?? name)
}

export function webManifest(site: Pick<ResolvedSite, 'settings' | 'theme' | 'logo'>): Record<string, unknown> {
  const { brand } = site.settings
  const icon = (img: Image | undefined, purpose: 'any' | 'maskable') =>
    img?.src && typeOf(img.src)
      ? [{ src: img.src, sizes: typeOf(img.src) === TYPES.svg ? 'any' : '512x512', type: typeOf(img.src), purpose }]
      : []
  // Without an app icon, an SVG favicon still works: it scales to any size.
  const favicon = site.logo.favicon
  const fallback = !brand.appIcon && favicon && typeOf(favicon.src) === TYPES.svg ? icon(favicon, 'any') : []
  return {
    name: brand.name,
    short_name: shortName(brand.name),
    description: brand.description,
    start_url: '/',
    scope: '/',
    // Keeps the browser's back button and address: this is a website, not an app.
    display: 'minimal-ui',
    theme_color: site.theme.colors.light.primary,
    background_color: site.theme.colors.light.bg,
    icons: [...icon(brand.appIcon, 'any'), ...icon(brand.appIconMaskable, 'maskable'), ...fallback],
  }
}
