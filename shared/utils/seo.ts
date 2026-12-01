// shared/utils/seo.ts
// Small SEO helpers shared by the server routes and the pages. Pure (unit-tested).
import type { Block, Image } from '../types/site'

/** Env values arrive as strings: NUXT_PUBLIC_INDEXABLE=false must mean false. */
export const isIndexable = (value: unknown) => value !== false && value !== 'false'

export function absoluteUrl(siteUrl: string, src: string): string {
  if (/^https?:\/\//.test(src)) return src
  return `${siteUrl.replace(/\/$/, '')}/${src.replace(/^\//, '')}`
}

// Facebook, WhatsApp, LinkedIn and X don't show SVG share images.
const shareable = (img?: Image) => Boolean(img?.src && !/\.svg(\?|$)/i.test(img.src))

/** The page's first image a visitor would see: hero image, first slide, or an image banner. */
export function firstBlockImage(blocks: Block[]): Image | undefined {
  for (const b of blocks) {
    if (b.type === 'hero') {
      const img = b.variant === 'slider' ? b.slides?.[0]?.image : b.image
      if (img) return img
    }
    if (b.type === 'imageBanner') return b.image
  }
  return undefined
}

/** First usable share image from most to least specific, or undefined (no og:image is better than a broken one). */
export function pickShareImage(...candidates: (Image | undefined)[]): Image | undefined {
  return candidates.find(shareable)
}
