// server/utils/content/payload.ts
// Reads the Payload REST API and maps its documents to the shapes in shared/types/site.ts.
// Payload returns null for empty fields, `blockType` instead of `type`, and media as objects;
// the mapper turns all of that into what the Vue blocks expect. The mapper is pure (no fetch),
// so it is unit-tested against real API responses in tests/fixtures.
import type {
  Campaign,
  CaseStudy,
  FormField,
  Image,
  NavbarOptions,
  Page,
  Post,
  PostAuthor,
  PostCategory,
  Preset,
  Product,
  ProductScreen,
  Redirect,
  Service,
  SiteForm,
  SiteSettings,
} from '#shared/types/site'
import { toCaseStudySummary } from '#shared/utils/caseStudies'
import { cleanMark } from '#shared/utils/mark'
import { cleanPreview, sortProducts, toProductSummary } from '#shared/utils/products'
import { sortServices, toServiceSummary } from '#shared/utils/services'
import { preparePostHtml } from '../postHtml'
import { toTaxTools } from './taxTools'
import type { ContentSource } from './types'

type Doc = Record<string, unknown>
type List<T = Doc> = { docs: T[] }

export function createPayloadMapper(publicUrl: string) {
  const base = publicUrl.replace(/\/$/, '')

  // Payload may return absolute URLs built from its own server URL; always use the public CMS address.
  const publicFileUrl = (url: string) => {
    const path = url.startsWith('http') ? new URL(url).pathname + new URL(url).search : url
    return `${base}${path}`
  }

  type Size = { url?: string | null; width?: number | null; height?: number | null }
  /**
   * An upload → { src, alt, width, height, srcset }. src is the largest generated size (hero), or the
   * original when none were made (SVGs, small uploads). srcset lists every generated size by width.
   */
  const media = (m: Doc): Image => {
    const sizes = Object.values((m.sizes as Record<string, Size> | undefined) ?? {}).filter(
      (sz): sz is Size & { url: string; width: number } => Boolean(sz?.url && sz.width),
    )
    const hero = (m.sizes as Record<string, Size> | undefined)?.hero
    const src = publicFileUrl(String(hero?.url || m.url))
    const candidates = sizes.sort((a, b) => a.width - b.width).map((sz) => `${publicFileUrl(sz.url)} ${sz.width}w`)
    const width = typeof m.width === 'number' ? m.width : undefined
    const height = typeof m.height === 'number' ? m.height : undefined
    return {
      src,
      alt: String(m.alt ?? ''),
      ...(width && height ? { width, height } : {}),
      ...(candidates.length > 1 ? { srcset: candidates.join(', ') } : {}),
    }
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

  /** Form builder document → SiteForm. Accepts raw or already-normalized documents. */
  const toForm = (d: Doc): SiteForm => {
    const f = normalize(d) as Doc
    let steps = 0
    const fields = ((f.fields as Doc[] | undefined) ?? []).map((field) => {
      const { id: _id, type, blockType, options, blockName: _blockName, ...rest } = field
      const choices = (options as Doc[] | undefined)?.map((o) => ({
        label: String(o.label),
        value: String(o.value),
        ...(o.description ? { description: String(o.description) } : {}),
      }))
      const kind = (type ?? blockType) as FormField['type']
      return {
        // A step has no name of its own; it needs one only as a list key.
        ...(kind === 'step' ? { name: `step-${++steps}` } : {}),
        ...rest,
        type: kind,
        ...(choices ? { options: choices } : {}),
      } as FormField
    })
    const confirmation: SiteForm['confirmation'] =
      f.confirmationType === 'redirect' && (f.redirect as Doc | undefined)?.url
        ? { type: 'redirect', url: String((f.redirect as Doc).url) }
        : { type: 'message', html: String(f.confirmationHtml ?? '') }
    return {
      id: String(f.id),
      title: String(f.title ?? ''),
      submitLabel: f.submitButtonLabel ? String(f.submitButtonLabel) : undefined,
      fields,
      confirmation,
    }
  }

  const toBlocks = (blocks: unknown): Page['blocks'] =>
    ((normalize(blocks) as Doc[] | undefined) ?? []).map((b) => {
      if ((b.type === 'contact' || b.type === 'form') && b.form && typeof b.form === 'object') {
        return { ...b, form: toForm(b.form as Doc) } as unknown as Page['blocks'][number]
      }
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

  const tidySpaces = (v: unknown) =>
    String(v ?? '')
      .replace(/\s+/g, ' ')
      .trim()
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
        search: tri(navbar.search),
        mobileMenu: navbar.mobileMenu === 'preset' ? undefined : navbar.mobileMenu,
      }).filter(([, v]) => v !== undefined),
    )
    const footerLinks = (s.footerLinks ?? {}) as Partial<SiteSettings['footerLinks']>
    const brand = s.brand as SiteSettings['brand']
    return {
      // Names saved before the CMS tidied spaces ("Nexify  Solutions") still show tidily.
      brand: {
        ...brand,
        name: tidySpaces(brand.name),
        tagline: tidySpaces(brand.tagline),
        mark: cleanMark(brand.mark),
      },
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
      newsletter: s.newsletter as SiteSettings['newsletter'],
      tracking: s.tracking as SiteSettings['tracking'],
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
    // The admin stores decoration colours as rows ({ color }); the site wants a plain list.
    const options = c.decorationOptions as Doc | undefined
    const decorationOptions = options
      ? { ...options, colors: ((options.colors as Doc[] | undefined) ?? []).map((r) => String(r.color)) }
      : undefined
    return { ...c, id: String(c.id), accessory, decorationOptions } as unknown as Campaign
  }

  const toPage = (d: Doc): Page => ({
    slug: String(d.slug),
    title: String(d.title),
    seo: normalize(d.seo) as Page['seo'],
    blocks: toBlocks(d.blocks),
  })

  // A relationship is an object at depth >= 1; a bare id means it was deleted or not loaded.
  const toCategory = (v: unknown): PostCategory | undefined => {
    const c = v as Doc | undefined
    if (!c || typeof c !== 'object' || !c.slug) return undefined
    const description = typeof c.description === 'string' && c.description ? c.description : undefined
    return { slug: String(c.slug), name: String(c.name ?? c.slug), ...(description ? { description } : {}) }
  }
  const toAuthor = (v: unknown): PostAuthor | undefined => {
    const a = v as Doc | undefined
    if (!a || typeof a !== 'object' || !a.slug) return undefined
    return {
      slug: String(a.slug),
      name: String(a.name ?? ''),
      role: a.role as string | undefined,
      bio: a.bio as string | undefined,
      // At depth 1 the photo is only an id; it needs depth 2.
      photo: typeof a.photo === 'object' ? (a.photo as PostAuthor['photo']) : undefined,
      url: a.url as string | undefined,
    }
  }

  const toPost = (d: Doc): Post => {
    const p = normalize(d) as Doc
    return {
      slug: String(p.slug),
      title: String(p.title),
      excerpt: String(p.excerpt ?? ''),
      publishedAt: String(p.publishedAt),
      ...preparePostHtml(String(p.html ?? '')),
      category: toCategory(p.category),
      author: toAuthor(p.author),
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

  const toCaseStudy = (d: Doc): CaseStudy => {
    const c = normalize(d) as Doc
    const rows = <T>(v: unknown) => (v as T[] | undefined) ?? []
    return {
      slug: String(c.slug),
      title: String(c.title),
      client: String(c.client ?? ''),
      clientLogo: c.clientLogo as CaseStudy['clientLogo'],
      industry: String(c.industry ?? ''),
      services: rows<string>(c.services),
      summary: String(c.summary ?? ''),
      cover: c.cover as CaseStudy['cover'],
      facts: rows<CaseStudy['facts'][number]>(c.facts),
      challengeHtml: String(c.challengeHtml ?? ''),
      solutionHtml: String(c.solutionHtml ?? ''),
      resultHtml: String(c.resultHtml ?? ''),
      // A gallery row whose image was deleted has nothing to show.
      gallery: rows<CaseStudy['gallery'][number]>(c.gallery).filter((g) => g.image?.src),
      steps: rows<CaseStudy['steps'][number]>(c.steps),
      quote: (c.quote as Doc | undefined)?.text ? (c.quote as CaseStudy['quote']) : undefined,
      role: c.role as string | undefined,
      stack: rows<string>(c.stack),
      website: c.website as string | undefined,
      featured: Boolean(c.featured),
      publishedAt: String(c.publishedAt),
      updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
      seo: c.seo as CaseStudy['seo'],
    }
  }

  const toService = (d: Doc): Service => {
    const c = normalize(d) as Doc
    const rows = <T>(v: unknown) => (v as T[] | undefined) ?? []
    return {
      slug: String(c.slug),
      title: String(c.title),
      category: c.category as string | undefined,
      sortOrder: typeof c.sortOrder === 'number' ? c.sortOrder : undefined,
      summary: String(c.summary ?? ''),
      price: c.price as string | undefined,
      cover: c.cover as Service['cover'],
      bodyHtml: String(c.bodyHtml ?? ''),
      includes: rows<Service['includes'][number]>(c.includes),
      steps: rows<Service['steps'][number]>(c.steps),
      faqs: rows<Service['faqs'][number]>(c.faqs),
      workServices: rows<string>(c.workServices),
      ctaHeading: c.ctaHeading as string | undefined,
      ctaText: c.ctaText as string | undefined,
      updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
      seo: c.seo as Service['seo'],
    }
  }

  const toProduct = (d: Doc): Product => {
    const c = normalize(d) as Doc
    const rows = <T>(v: unknown) => (v as T[] | undefined) ?? []
    const preview = c.preview as Doc | undefined
    const screens = rows<Doc>(preview?.screens).map((sc): ProductScreen => ({
      tab: String(sc.tab ?? ''),
      ...(sc.title ? { title: String(sc.title) } : {}),
      ...(sc.note ? { note: String(sc.note) } : {}),
      figures: rows<ProductScreen['figures'][number]>(sc.figures).filter((f) => f.label && f.value),
      rows: rows<ProductScreen['rows'][number]>(sc.rows).filter((r) => r.label && r.value),
    }))
    const link = c.link as Product['link']
    return {
      slug: String(c.slug),
      title: String(c.title),
      category: c.category as string | undefined,
      sortOrder: typeof c.sortOrder === 'number' ? c.sortOrder : undefined,
      tagline: String(c.tagline ?? ''),
      summary: String(c.summary ?? ''),
      logo: c.logo as Product['logo'],
      facts: rows<string>(c.facts),
      link: link?.label && link.to ? link : undefined,
      screenshot: c.screenshot as Product['screenshot'],
      preview: cleanPreview({ tabsLabel: preview?.tabsLabel as string | undefined, screens }),
      bodyHtml: String(c.bodyHtml ?? ''),
      features: rows<Product['features'][number]>(c.features),
      listTitle: c.listTitle as string | undefined,
      list: rows<string>(c.list),
      steps: rows<Product['steps'][number]>(c.steps),
      faqs: rows<Product['faqs'][number]>(c.faqs),
      ctaHeading: c.ctaHeading as string | undefined,
      ctaText: c.ctaText as string | undefined,
      updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
      seo: c.seo as Product['seo'],
    }
  }

  return {
    normalize,
    toBlocks,
    toForm,
    toPreset,
    toSettings,
    toCampaign,
    toPage,
    toPost,
    toRedirect,
    toCaseStudy,
    toService,
    toProduct,
    toCategory,
  }
}

export function createPayloadSource(opts: { apiUrl: string; publicUrl: string; apiSecret?: string }): ContentSource {
  const api = opts.apiUrl.replace(/\/$/, '')
  const map = createPayloadMapper(opts.publicUrl)
  const get = <T>(path: string, query: Record<string, string | number> = {}) =>
    $fetch<T>(`${api}/api${path}`, { query, timeout: 5000 })
  // Writes on behalf of visitors (after the site's spam checks) carry the shared secret.
  const post = <T>(path: string, body: Record<string, unknown>) => {
    if (!opts.apiSecret) throw createError({ statusCode: 503, statusMessage: 'NUXT_CMS_API_SECRET is not set' })
    return $fetch<T>(`${api}/api${path}`, {
      method: 'POST',
      body,
      timeout: 10000,
      headers: { 'x-site-secret': opts.apiSecret },
    })
  }
  const tokenAction = async <S extends string>(action: string, token: string, ok: S): Promise<S | 'invalid'> => {
    try {
      const res = await post<{ status: string }>(`/subscribers/${action}`, { token })
      return res.status === ok ? ok : 'invalid'
    } catch (err) {
      if ((err as { statusCode?: number }).statusCode === 404) return 'invalid'
      throw err
    }
  }

  return {
    name: 'payload',
    getSettings: async () => map.toSettings(await get<Doc>('/globals/site-settings', { depth: 1 })),
    getTaxTools: async () => toTaxTools(map.normalize(await get<Doc>('/globals/tax-tools', { depth: 0 }))),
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
    // depth 2: the author's photo comes back as a media object.
    listPosts: async () => {
      const { docs } = await get<List>('/posts', { limit: 200, depth: 2, sort: '-publishedAt' })
      return docs.map((d) => {
        const { html: _html, toc: _toc, ...rest } = map.toPost(d)
        return rest
      })
    },
    getPost: async (slug) => {
      const { docs } = await get<List>('/posts', { 'where[slug][equals]': slug, depth: 2, limit: 1 })
      return docs[0] ? map.toPost(docs[0]) : null
    },
    listCategories: async () => {
      const { docs } = await get<List>('/categories', { limit: 100, depth: 0, sort: 'sortOrder' })
      return docs.map(map.toCategory).filter((c): c is PostCategory => Boolean(c))
    },
    listCaseStudies: async () => {
      const { docs } = await get<List>('/case-studies', { limit: 200, depth: 1, sort: '-publishedAt' })
      return docs.map((d) => toCaseStudySummary(map.toCaseStudy(d)))
    },
    getCaseStudy: async (slug) => {
      const { docs } = await get<List>('/case-studies', { 'where[slug][equals]': slug, depth: 1, limit: 1 })
      return docs[0] ? map.toCaseStudy(docs[0]) : null
    },
    listServices: async () => {
      const { docs } = await get<List>('/services', { limit: 200, depth: 1, sort: 'sortOrder' })
      return sortServices(docs.map((d) => toServiceSummary(map.toService(d))))
    },
    getService: async (slug) => {
      const { docs } = await get<List>('/services', { 'where[slug][equals]': slug, depth: 1, limit: 1 })
      return docs[0] ? map.toService(docs[0]) : null
    },
    listProducts: async () => {
      const { docs } = await get<List>('/products', { limit: 100, depth: 1, sort: 'sortOrder' })
      return sortProducts(docs.map((d) => toProductSummary(map.toProduct(d))))
    },
    getProduct: async (slug) => {
      const { docs } = await get<List>('/products', { 'where[slug][equals]': slug, depth: 1, limit: 1 })
      return docs[0] ? map.toProduct(docs[0]) : null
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
    getForm: async (id) => {
      if (!/^\d+$/.test(id)) return null
      try {
        return map.toForm(await get<Doc>(`/forms/${id}`, { depth: 0 }))
      } catch (err) {
        if ((err as { statusCode?: number }).statusCode === 404) return null
        throw err
      }
    },
    submitForm: async (id, values) => {
      // Payload stores values as text and fills {{field}} placeholders in the form's emails.
      const submissionData = values.map((v) => ({ field: v.field, value: String(v.value) }))
      await post('/form-submissions', { form: Number(id), submissionData })
    },
    subscribe: async (email, source) => {
      const res = await post<{ status?: string }>('/subscribers/subscribe', { email, source })
      return res.status === 'confirmed' ? 'confirmed' : 'pending'
    },
    confirmSubscription: (token) => tokenAction('confirm', token, 'confirmed'),
    unsubscribe: (token) => tokenAction('unsubscribe', token, 'unsubscribed'),
  }
}
