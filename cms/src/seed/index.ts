// cms/src/seed/index.ts
// npm run seed → loads the Phase 1 content (server/data/*.json and the intern's blog posts)
// into Payload. Safe to run again: documents are matched by key/slug/name and updated.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'
import type { TaxTool } from '../payload-types'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../payload.config'
import { htmlToLexical, htmlToParagraphs, paragraphsToLexical } from './lexical'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(dirname, '../../..')
const readJson = <T>(rel: string): T => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8')) as T

type Doc = Record<string, any>

async function upsert(payload: Payload, collection: any, where: Doc, data: Doc) {
  const found = await payload.find({ collection, where, limit: 1, depth: 0 })
  const existing = found.docs[0]
  if (existing) return payload.update({ collection, id: existing.id, data, depth: 0 })
  return payload.create({ collection, data, depth: 0 })
}

async function seedAdmin(payload: Payload) {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com'
  const password = process.env.SEED_ADMIN_PASSWORD
  const { totalDocs } = await payload.count({ collection: 'users' })
  if (totalDocs > 0) return payload.logger.info('Users exist, skipping admin user')
  if (!password) throw new Error('Set SEED_ADMIN_PASSWORD in cms/.env to create the first admin user')
  await payload.create({ collection: 'users', data: { email, password, name: 'Admin', role: 'admin' } })
  payload.logger.info(`Created admin user ${email}`)
}

/** Sample SVG artwork → WebP uploads. Returns a map of "/samples/x.svg" → media id. */
async function seedMedia(payload: Payload) {
  const ids: Record<string, number> = {}
  for (const name of ['coast', 'city', 'savanna']) {
    const src = `/samples/${name}.svg`
    const filename = `sample-${name}.webp`
    const found = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
    if (found.docs[0]) {
      ids[src] = found.docs[0].id as number
      continue
    }
    const data = await sharp(readFileSync(path.join(ROOT, 'public', src)))
      .resize(1920, 1080)
      .webp({ quality: 80 })
      .toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data: { alt: `Decorative ${name} artwork` },
      file: { data, mimetype: 'image/webp', name: filename, size: data.length },
    })
    ids[src] = doc.id as number
  }
  return ids
}

/** Forms (server/data/forms.json) → Payload form builder documents. Returns "contact" → id. */
const MIME: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}

/**
 * The JSON data points at images in public/ ({ src: "/brand/logo.svg" }); the CMS stores uploads.
 * Uploads each file once, as is (SVG stays SVG), and returns its media id.
 */
async function upload(payload: Payload, img: unknown) {
  const { src, alt } = (img ?? {}) as { src?: string; alt?: string }
  const mimetype = MIME[path.extname(src ?? '').toLowerCase()]
  if (!src?.startsWith('/') || !mimetype) return undefined
  const name = path.basename(src)
  const found = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1 })
  if (found.docs[0]) return found.docs[0].id
  const data = readFileSync(path.join(ROOT, 'public', src))
  const doc = await payload.create({
    collection: 'media',
    data: { alt: alt || name },
    file: { data, mimetype, name, size: data.length },
  })
  return doc.id
}

/** Site settings: logo, favicon, app icons and share image become uploads. */
async function seedSiteImages(payload: Payload, site: Doc): Promise<Doc> {
  const brand = { ...(site.brand as Doc) }
  for (const key of ['logo', 'logoOnDark', 'favicon', 'appIcon', 'appIconMaskable'])
    if (brand[key]) brand[key] = await upload(payload, brand[key])
  const seo = site.seo as Doc | undefined
  return { ...site, brand, ...(seo ? { seo: { ...seo, shareImage: await upload(payload, seo.shareImage) } } : {}) }
}

async function seedForms(payload: Payload, businessEmail: string) {
  const ids: Record<string, number> = {}
  for (const f of readJson<Doc[]>('server/data/forms.json')) {
    const doc = await upsert(
      payload,
      'forms',
      { title: { equals: f.title } },
      {
        title: f.title,
        submitButtonLabel: f.submitLabel,
        // A step has a title and a line only (its "name" in the JSON is a list key for the site).
        fields: f.fields.map(({ type, ...field }: Doc) =>
          type === 'step'
            ? { blockType: 'step', label: field.label, description: field.description }
            : { blockType: type, ...field },
        ),
        confirmationType: 'message',
        confirmationMessage: paragraphsToLexical(htmlToParagraphs(f.confirmation.html)),
        emails: [
          {
            emailTo: businessEmail,
            replyTo: '{{email}}',
            subject: `New message from {{name}} (${f.title} form)`,
            // {{*:table}} = every field the visitor filled in, as a table.
            message: paragraphsToLexical(['New message from the website:', '{{*:table}}']),
          },
        ],
      },
    )
    ids[f.id] = doc.id as number
  }
  return ids
}

/** Phase 1 block JSON → Payload block data. */
function toPayloadBlock(block: Doc, media: Record<string, number>, forms: Record<string, number> = {}): Doc {
  const image = (img?: { src: string }) => (img ? media[img.src] : undefined)
  const { id: _id, type, ...rest } = block
  const out: Doc = { blockType: type, ...rest }
  if (block.image) out.image = image(block.image)
  if (typeof block.form === 'string') out.form = forms[block.form]
  if (type === 'hero' && block.slides) {
    out.slides = block.slides.map(({ id: _sid, ...s }: Doc) => ({ ...s, image: image(s.image) }))
  }
  if (type === 'logos') out.items = block.items.map((i: Doc) => ({ ...i, image: image(i.image) }))
  if (type === 'team') out.items = block.items.map((i: Doc) => ({ ...i, photo: image(i.photo) }))
  if (type === 'features') {
    out.columns = String(block.columns ?? 3)
    out.items = block.items.map((i: Doc) => ({ ...i, bullets: i.bullets?.map((t: string) => ({ text: t })) }))
  }
  if (type === 'richText') {
    out.content = paragraphsToLexical(htmlToParagraphs(block.html))
    delete out.html
  }
  return out
}

async function run() {
  // Seeding writes many documents; skip the per-save "clear the site cache" call.
  delete process.env.SITE_URL
  const payload = await getPayload({ config })

  await seedAdmin(payload)
  const media = await seedMedia(payload)

  // Presets
  const presetIds: Record<string, number> = {}
  for (const key of ['corporate', 'creative', 'hospitality', 'community', 'nexify']) {
    const p = readJson<Doc>(`server/data/presets/${key}.json`)
    const doc = await upsert(
      payload,
      'presets',
      { key: { equals: key } },
      {
        key: p.id,
        name: p.name,
        description: p.description,
        header: p.header,
        footer: p.footer,
        navbar: p.navbar,
        theme: p.theme,
      },
    )
    presetIds[key] = doc.id as number
  }

  // Campaigns
  for (const c of readJson<Doc[]>('server/data/campaigns.json')) {
    const { id: _id, decorationOptions, ...rest } = c
    // The JSON has a plain colour list; the admin stores rows ({ color }).
    const data = decorationOptions
      ? {
          ...rest,
          decorationOptions: {
            ...decorationOptions,
            colors: (decorationOptions.colors ?? []).map((color: string) => ({ color })),
          },
        }
      : rest
    await upsert(payload, 'campaigns', { name: { equals: c.name } }, data)
  }

  // Site settings
  const s = await seedSiteImages(payload, readJson<Doc>('server/data/site.json'))
  const forms = await seedForms(payload, s.contact.email)
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { ...s, preset: presetIds[s.preset], header: 'preset', footer: 'preset' },
  })

  // Tax tools: payroll rates and deadline rules (months are stored as "1"–"12")
  type Month = NonNullable<NonNullable<TaxTool['deadlines']>[number]['month']>
  const tax = readJson<Doc>('server/data/tax-tools.json')
  await payload.updateGlobal({
    slug: 'tax-tools',
    data: {
      ...tax,
      deadlines: (tax.deadlines as Doc[]).map((d) => ({
        ...d,
        ...(d.month ? { month: String(d.month) as Month } : {}),
        ...(d.months ? { months: (d.months as number[]).map((m) => String(m) as Month) } : {}),
      })),
    },
  })

  // Redirects
  for (const r of readJson<Doc[]>('server/data/redirects.json')) {
    await upsert(
      payload,
      'redirects',
      { from: { equals: r.from } },
      { from: r.from, to: r.to, type: r.permanent ? '301' : '302' },
    )
  }

  // Pages: every file in server/data/pages
  const pageFiles = readdirSync(path.join(ROOT, 'server/data/pages')).filter((f) => f.endsWith('.json'))
  for (const file of pageFiles) {
    const p = readJson<Doc>(`server/data/pages/${file}`)
    const slug = p.slug as string
    // Logos and team photos in public/ become uploads first, so the blocks can point at them.
    const files = (p.blocks as Doc[]).flatMap((b: Doc) =>
      b.type === 'logos'
        ? (b.items as Doc[]).map((i) => i.image).filter(Boolean)
        : b.type === 'team'
          ? (b.items as Doc[]).map((i) => i.photo).filter(Boolean)
          : [],
    )
    for (const img of files) {
      const id = media[img.src] ?? (await upload(payload, img))
      if (id !== undefined) media[img.src] = id as number
    }
    await upsert(
      payload,
      'pages',
      { slug: { equals: slug } },
      {
        title: p.title,
        slug: p.slug,
        seo: p.seo,
        blocks: p.blocks.map((b: Doc) => toPayloadBlock(b, media, forms)),
        _status: 'published',
      },
    )
  }

  // Case studies (server/data/case-studies.json); the HTML sections become rich text paragraphs.
  const lexical = (html?: string) => (html ? paragraphsToLexical(htmlToParagraphs(html)) : undefined)
  for (const cs of readJson<Doc[]>('server/data/case-studies.json')) {
    const gallery = (cs.gallery as Doc[] | undefined) ?? []
    await upsert(
      payload,
      'case-studies',
      { slug: { equals: cs.slug } },
      {
        ...cs,
        cover: await upload(payload, cs.cover),
        clientLogo: await upload(payload, cs.clientLogo),
        gallery: await Promise.all(gallery.map(async (g) => ({ ...g, image: await upload(payload, g.image) }))),
        challenge: lexical(cs.challengeHtml as string),
        solution: lexical(cs.solutionHtml as string),
        result: lexical(cs.resultHtml as string),
        _status: 'published',
      },
    )
  }

  // Services (server/data/services.json); "What we do" becomes rich text paragraphs.
  for (const svc of readJson<Doc[]>('server/data/services.json')) {
    await upsert(
      payload,
      'services',
      { slug: { equals: svc.slug } },
      {
        ...svc,
        cover: await upload(payload, svc.cover),
        body: lexical(svc.bodyHtml as string),
        _status: 'published',
      },
    )
  }

  // Products (server/data/products.json); "What it does" becomes rich text paragraphs.
  for (const product of readJson<Doc[]>('server/data/products.json')) {
    await upsert(
      payload,
      'products',
      { slug: { equals: product.slug } },
      {
        ...product,
        logo: await upload(payload, product.logo),
        screenshot: await upload(payload, product.screenshot),
        body: lexical(product.bodyHtml as string),
        _status: 'published',
      },
    )
  }

  // Blog: categories, authors, then posts (server/data). Posts refer to both by slug.
  const categoryIds: Record<string, number> = {}
  for (const [i, c] of readJson<Doc[]>('server/data/categories.json').entries()) {
    const doc = await upsert(payload, 'categories', { slug: { equals: c.slug } }, { ...c, sortOrder: (i + 1) * 10 })
    categoryIds[c.slug as string] = doc.id as number
  }
  const authorIds: Record<string, number> = {}
  for (const a of readJson<Doc[]>('server/data/authors.json')) {
    const doc = await upsert(
      payload,
      'authors',
      { slug: { equals: a.slug } },
      { ...a, photo: await upload(payload, a.photo) },
    )
    authorIds[a.slug as string] = doc.id as number
  }
  for (const post of readJson<Doc[]>('server/data/posts.json')) {
    const { html, category, author, ...rest } = post
    await upsert(
      payload,
      'posts',
      { slug: { equals: post.slug } },
      {
        ...rest,
        category: category ? categoryIds[category as string] : undefined,
        author: author ? authorIds[author as string] : undefined,
        cover: await upload(payload, post.cover),
        content: htmlToLexical(html as string),
        _status: 'published',
      },
    )
  }

  payload.logger.info('Seed complete')
  process.exit(0)
}

// `payload run` exits when the module finishes evaluating, so the seed must be awaited at top level.
try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
