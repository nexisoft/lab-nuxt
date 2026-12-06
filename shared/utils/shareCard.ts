// shared/utils/shareCard.ts
// What an automatic share image says (the picture WhatsApp, LinkedIn and X show with a link) and
// its address. The page and the image route (server/routes/og/[kind]/[slug].get.ts) build the same
// card, so the ?v= in the address changes whenever the picture would: a new title, colour, font or
// brand name. Pure (unit-tested).
import type { ColorTokens, ThemeTokens } from '../types/site'

export const SHARE_KINDS = ['blog', 'work', 'services', 'products'] as const
export type ShareKind = (typeof SHARE_KINDS)[number]

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const

export interface ShareCard {
  brand: string
  /** The small line above the title: blog category, client and industry, service group or product kind. */
  eyebrow: string
  title: string
  /** The site address without "https://" and "www.", printed at the bottom. */
  domain: string
  colors: Pick<ColorTokens, 'bg' | 'fg' | 'muted' | 'primary'>
  fonts: ThemeTokens['fonts']
}

export const isShareKind = (kind: unknown): kind is ShareKind => SHARE_KINDS.includes(kind as ShareKind)

interface EyebrowSource {
  category?: string | { name: string }
  client?: string
  industry?: string
}

/** Blog: the category. Work: client and industry. Services: the group. Products: the kind. */
export function shareEyebrow(kind: ShareKind, item: EyebrowSource): string {
  if (kind === 'work') return [item.client, item.industry].filter(Boolean).join(' · ') || 'Our work'
  const category = typeof item.category === 'string' ? item.category : item.category?.name
  return category || { blog: 'Blog', services: 'Services', products: 'Products' }[kind]
}

const host = (siteUrl: string) => {
  try {
    return new URL(siteUrl).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function shareCard(input: {
  brand: string
  siteUrl: string
  theme: ThemeTokens
  title: string
  eyebrow: string
}): ShareCard {
  const { bg, fg, muted, primary } = input.theme.colors.light
  return {
    brand: input.brand,
    eyebrow: input.eyebrow,
    title: input.title,
    domain: host(input.siteUrl),
    colors: { bg, fg, muted, primary },
    fonts: { heading: input.theme.fonts.heading, body: input.theme.fonts.body },
  }
}

/** A short hash of everything drawn on the card (FNV-1a), so a changed card gets a new address. */
export function shareCardVersion(card: ShareCard): string {
  const text = JSON.stringify(card)
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

export const shareImagePath = (kind: ShareKind, slug: string, card: ShareCard) =>
  `/og/${kind}/${encodeURIComponent(slug)}.png?v=${shareCardVersion(card)}`

/** Shorter titles are set larger; three lines at most. */
export const shareTitleSize = (title: string) => (title.length <= 40 ? 76 : title.length <= 70 ? 64 : 52)
