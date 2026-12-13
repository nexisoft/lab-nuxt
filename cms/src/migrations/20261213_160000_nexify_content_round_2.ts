// Nexify, feedback round 2 (13 December 2026): a one-time content update for the live site, so
// nobody has to type it into the CMS. See content-updates/README.md.
//   - CCTV, cybersecurity and VoIP in "Security & Communication", solar in "Green Energy", and the
//     Services menu in six groups; the four new systems as products, all six in the Products menu
//   - home: the new group lines, five clients by name in the logo strip, two products in rows,
//     the top picture beside the text and two sections on the brand colour
//   - about: the industries as a moving strip of names
//   - a picture for every service, case study and post that has none
// Safe on any database: it skips what it can't find, fills only empty pictures, keeps editors' work
// and does nothing on a fresh install (the seed has this content already). There is no "down":
// content edits are not undone; restore the backup the deploy takes if needed.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { htmlToParagraphs, paragraphsToLexical } from '../seed/lexical'

const DIR = path.join(process.cwd(), 'content-updates', '2026-12-nexify-round-2')
const LOG = '[content update 2026-12 round 2]'

type Doc = Record<string, any>
type Picture = { file: string; alt: string }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const file = path.join(DIR, 'content.json')
  if (!existsSync(file)) return payload.logger.warn(`${LOG} ${file} is missing, nothing changed`)
  if ((await payload.count({ collection: 'services', req })).totalDocs === 0)
    return payload.logger.info(`${LOG} no content yet (fresh install), nothing to change`)
  const c = JSON.parse(readFileSync(file, 'utf8')) as Doc
  const opts = { req, depth: 0, context: { skipRevalidate: true } }

  // An upload, once: found by file name, or added from content-updates/.
  const uploaded = new Map<string, number>()
  const picture = async ({ file: name, alt }: Picture): Promise<number | undefined> => {
    if (uploaded.has(name)) return uploaded.get(name)
    const found = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, ...opts })
    let id = found.docs[0]?.id as number | undefined
    const filePath = path.join(DIR, 'pictures', name)
    if (id === undefined && existsSync(filePath))
      id = (await payload.create({ collection: 'media', data: { alt }, filePath, ...opts })).id as number
    if (id !== undefined) uploaded.set(name, id)
    return id
  }
  const bySlug = async (collection: 'services' | 'products' | 'posts' | 'case-studies' | 'pages', slug: string) =>
    (await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, ...opts })).docs[0] as
      Doc | undefined

  // Services: new groups, and a cover where there is none
  const coverSlugs: Record<string, Picture> = c.pictures.services
  for (const slug of new Set([...Object.keys(c.services), ...Object.keys(coverSlugs)])) {
    const doc = await bySlug('services', slug)
    if (!doc) continue
    const data: Doc = { ...(c.services[slug] ?? {}) }
    if (!doc.cover && coverSlugs[slug]) data.cover = await picture(coverSlugs[slug])
    if (Object.keys(data).length)
      await payload.update({ collection: 'services', id: doc.id, data: { ...data, _status: 'published' }, ...opts })
  }

  // Case studies and posts: a cover where there is none
  for (const [collection, list] of [
    ['case-studies', c.pictures.caseStudies],
    ['posts', c.pictures.posts],
  ] as const) {
    for (const [slug, pic] of Object.entries(list as Record<string, Picture>)) {
      const doc = await bySlug(collection, slug)
      if (!doc || doc.cover) continue
      await payload.update({
        collection,
        id: doc.id,
        data: { cover: await picture(pic), _status: 'published' },
        ...opts,
      })
    }
  }

  // New products (an existing slug is left as it is)
  for (const { bodyHtml, ...product } of c.products as Doc[]) {
    if (await bySlug('products', product.slug)) continue
    const body = bodyHtml ? paragraphsToLexical(htmlToParagraphs(bodyHtml)) : undefined
    // The JSON is the seed's product format, which matches the collection's fields.
    await payload.create({ collection: 'products', data: { ...product, body, _status: 'published' } as any, ...opts }) // eslint-disable-line @typescript-eslint/no-explicit-any
  }

  // Menu: Products and Services, matched by their link
  const settings = (await payload.findGlobal({ slug: 'site-settings', ...opts })) as Doc
  const strip = (item: Doc) => JSON.parse(JSON.stringify(item, (k, v) => (k === 'id' ? undefined : v))) as Doc
  const nav = ((settings.nav as Doc[] | undefined) ?? []).map((item) => {
    if (item.to === '/products')
      return { ...item, children: strip(c.nav.products).children, allLabel: c.nav.products.allLabel }
    if (item.to === '/services') return { ...item, children: strip(c.nav.services).children }
    return item
  })
  if (nav.length) await payload.updateGlobal({ slug: 'site-settings', data: { nav }, ...opts })

  // Home page
  const home = await bySlug('pages', 'home')
  if (home) {
    const blocks = (home.blocks as Doc[]).map((b) => ({ ...b }))
    for (const b of blocks) {
      if (b.blockType === 'hero' && !b.image) {
        const id = await picture(c.pictures.hero)
        if (id !== undefined) Object.assign(b, { variant: 'split', image: id })
      }
      if (b.blockType === 'logos') {
        const names = new Set((b.items as Doc[]).map((i) => i.name))
        b.items = [
          ...b.items,
          ...(c.home.clients as string[]).filter((n) => !names.has(n)).map((name) => ({ name, size: 'medium' })),
        ]
      }
      if (b.blockType === 'services' && b.variant === 'tabs') {
        const lines = new Map((b.groupLines as Doc[] | undefined)?.map((l) => [l.group, l]))
        b.groupLines = (c.home.groupLines as Doc[]).map((l) => ({ ...lines.get(l.group), ...l }))
      }
      if (b.blockType === 'products') Object.assign(b, c.home.products)
      if (
        (c.home.brandColour as string[]).includes(b.blockType) &&
        (!b.settings?.background || ['none', 'surface'].includes(b.settings.background))
      )
        b.settings = { ...b.settings, background: 'primary' }
    }
    await payload.update({ collection: 'pages', id: home.id, data: { blocks, _status: 'published' }, ...opts })
  }

  // About page: the industries paragraph becomes a moving strip of names
  const about = await bySlug('pages', 'about')
  if (about) {
    const { id: _id, type: _type, ...industries } = c.about.industries as Doc
    let changed = false
    const blocks = (about.blocks as Doc[]).map((b) => {
      if (b.blockType !== 'richText' || b.heading !== industries.heading) return b
      changed = true
      return { blockType: 'logos', ...industries }
    })
    if (changed)
      await payload.update({ collection: 'pages', id: about.id, data: { blocks, _status: 'published' }, ...opts })
  }

  payload.logger.info(`${LOG} done, ${uploaded.size} pictures in place`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; restore the backup taken before the deploy if needed`)
}
