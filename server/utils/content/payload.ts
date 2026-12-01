// server/utils/content/payload.ts
// Reads the Payload REST API and maps its documents to the shapes in shared/types/site.ts.
// Payload returns null for empty fields, `blockType` instead of `type`, and media as objects;
// the mapper turns all of that into what the Vue blocks expect. The mapper is pure (no fetch),
// so it is unit-tested against real API responses in tests/fixtures.
import type { Campaign, NavbarOptions, Page, Preset, Redirect, SiteSettings } from '#shared/types/site'
import type { ContentSource, Post } from './types'

type Doc = Record<string, unknown>
type List<T = Doc> = { docs: T[] }

export function createPayloadMapper(publicUrl: string) {
  const base = publicUrl.replace(/\/$/, '')

  const media = (m: Doc): { src: string; alt: string } => {
    const sizes = m.sizes as Record<string, { url?: string | null }> | undefined
    const url = (sizes?.hero?.url || m.url) as string
    // Payload may return absolute URLs built from its own server URL; always use the public CMS address.
    const path = url.startsWith('http') ? new URL(url).pathname + new URL(url).search : url
    return { src: `${base}${path}`, alt: String(m.alt ?? '') }
  }

  /** Drop nulls/empty values, rename blockType → type, flatten media, drop half-empty links. */
  const normalize = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      const items = value.map(normalize).filter((v) => v !== undefined)
      return items.length ? items : undefined
    }
    if (value === null || value === '') return undefined
    if (typeof value !== 'object') return value
    const obj = value as Doc
    if ('mimeType' in obj && 'url' in obj) return media(obj)
    const out: Doc = {}
    for (const [key, raw] of Object.entries(obj)) {
      if (key === 'blockName' || key === 'createdAt' || key === 'updatedAt') continue
      const v = normalize(raw)
      if (v === undefined) continue
      if (key === 'blockType') out.type = v
      else out[key] = v
    }
    const keys = Object.keys(out)
    if (keys.length === 0) return undefined
    // A link group ({ label, to } only) missing either half is "no link".
    if (keys.every((k) => k === 'label' || k === 'to') && keys.length < 2) return undefined
    return out
  }

  const toBlocks = (blocks: unknown): Page['blocks'] =>
    ((normalize(blocks) as Doc[] | undefined) ?? []).map((b) => {
      if (b.type === 'features') {
        const items = (b.items as Doc[] | undefined)?.map((i) => ({
          ...i,
          bullets: (i.bullets as { text: string }[] | undefined)?.map((x) => x.text),
        }))
        return { ...b, columns: Number(b.columns ?? 3), items } as unknown as Page['blocks'][number]
      }
      return b as unknown as Page['blocks'][number]
    })

  const toPreset = (d: Doc): Preset => {
    const p = normalize(d) as Doc
    return {
      id: String(p.key),
      name: String(p.name),
      description: String(p.description ?? ''),
      header: p.header as Preset['header'],
      footer: p.footer as Preset['footer'],
      navbar: p.navbar as NavbarOptions,
      theme: p.theme as Preset['theme'],
    }
  }

  const tri = (v: unknown) => (v === 'on' ? true : v === 'off' ? false : undefined)

  const toSettings = (doc: Doc): SiteSettings => {
    const s = normalize(doc) as Doc
    const navbar = (s.navbar ?? {}) as Doc
    const navbarOverrides: Partial<NavbarOptions> = Object.fromEntries(
      Object.entries({
        transparent: tri(navbar.transparent),
        sticky: tri(navbar.sticky),
        shrinkOnScroll: tri(navbar.shrinkOnScroll),
        topBar: tri(navbar.topBar),
        mobileMenu: navbar.mobileMenu === 'preset' ? undefined : navbar.mobileMenu,
      }).filter(([, v]) => v !== undefined),
    )
    const footerLinks = (s.footerLinks ?? {}) as Partial<SiteSettings['footerLinks']>
    return {
      brand: s.brand as SiteSettings['brand'],
      preset: String((s.preset as Doc | undefined)?.key ?? 'corporate'),
      header: s.header === 'preset' ? undefined : (s.header as SiteSettings['header']),
      footer: s.footer === 'preset' ? undefined : (s.footer as SiteSettings['footer']),
      navbar: navbarOverrides,
      themeOverrides: s.themeOverrides as SiteSettings['themeOverrides'],
      cta: s.cta as SiteSettings['cta'],
      nav: (s.nav as SiteSettings['nav']) ?? [],
      footerLinks: {
        company: footerLinks.company ?? [],
        resources: footerLinks.resources ?? [],
        legal: footerLinks.legal ?? [],
      },
      contact: s.contact as SiteSettings['contact'],
      socials: (s.socials as SiteSettings['socials']) ?? [],
      seo: s.seo as SiteSettings['seo'],
    }
  }

  const toCampaign = (d: Doc): Campaign => {
    const c = normalize(d) as Doc
    const acc = c.accessory as Doc | undefined
    // "None" is a real option in the admin; the site treats it as no accessory.
    const accessory =
      acc?.kind && acc.kind !== 'none'
        ? { corner: 'top-left', size: 'md', tilt: 0, offsetX: 0, offsetY: 0, ...acc }
        : undefined
    return { ...c, id: String(c.id), accessory } as unknown as Campaign
  }

  const toPage = (d: Doc): Page => ({
    slug: String(d.slug),
    title: String(d.title),
    seo: normalize(d.seo) as Page['seo'],
    blocks: toBlocks(d.blocks),
  })

  const toPost = (d: Doc): Post => {
    const p = normalize(d) as Doc
    return {
      slug: String(p.slug),
      title: String(p.title),
      excerpt: String(p.excerpt ?? ''),
      publishedAt: String(p.publishedAt),
      html: String(p.html ?? ''),
      cover: p.cover as Post['cover'],
      // normalize() drops timestamps (they are noise in blocks); the sitemap needs this one.
      updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
      seo: p.seo as Post['seo'],
    }
  }

  const toRedirect = (d: Doc): Redirect => ({
    from: String(d.from),
    to: String(d.to),
    permanent: d.type !== '302',
  })

  return { normalize, toBlocks, toPreset, toSettings, toCampaign, toPage, toPost, toRedirect }
}

export function createPayloadSource(opts: { apiUrl: string; publicUrl: string }): ContentSource {
  const api = opts.apiUrl.replace(/\/$/, '')
  const map = createPayloadMapper(opts.publicUrl)
  const get = <T>(path: string, query: Record<string, string | number> = {}) =>
    $fetch<T>(`${api}/api${path}`, { query, timeout: 5000 })

  return {
    name: 'payload',
    getSettings: async () => map.toSettings(await get<Doc>('/globals/site-settings', { depth: 1 })),
    getPresets: async () => {
      const { docs } = await get<List>('/presets', { limit: 100, depth: 0 })
      return Object.fromEntries(docs.map((d) => [String(d.key), map.toPreset(d)]))
    },
    // depth 1: seasonal logos and hero images come back as media objects, not ids.
    getCampaigns: async () => (await get<List>('/campaigns', { limit: 200, depth: 1 })).docs.map(map.toCampaign),
    getPage: async (slug) => {
      const { docs } = await get<List>('/pages', { 'where[slug][equals]': slug, depth: 2, limit: 1 })
      return docs[0] ? map.toPage(docs[0]) : null
    },
    listPosts: async () => {
      const { docs } = await get<List>('/posts', { limit: 100, depth: 1, sort: '-publishedAt' })
      return docs.map((d) => {
        const { html: _html, ...rest } = map.toPost(d)
        return rest
      })
    },
    getPost: async (slug) => {
      const { docs } = await get<List>('/posts', { 'where[slug][equals]': slug, depth: 1, limit: 1 })
      return docs[0] ? map.toPost(docs[0]) : null
    },
    listPages: async () => {
      const { docs } = await get<List>('/pages', {
        limit: 1000,
        depth: 0,
        'select[slug]': 'true',
        'select[updatedAt]': 'true',
        'select[seo][noindex]': 'true',
      })
      return docs.map((d) => ({
        slug: String(d.slug),
        updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
        noindex: Boolean((d.seo as Doc | null)?.noindex),
      }))
    },
    getRedirects: async () => (await get<List>('/redirects', { limit: 1000, depth: 0 })).docs.map(map.toRedirect),
  }
}
