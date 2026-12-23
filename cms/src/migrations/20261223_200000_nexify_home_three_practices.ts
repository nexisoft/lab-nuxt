// Nexify, 23 December 2026. Feedback: the home page showed software and forgot accounting and audit.
//   - The top of the home page becomes a full-screen banner with one slide per practice, each with
//     its own picture (and one made for phones), under a heading naming all three
//   - A "Three practices, one firm" section follows the client logos
// The top is replaced only while it is still the software picture placed by the round 2 update, and
// the section is added only if the page has none, so a page changed since by an editor is kept.
// Text and pictures are in content-updates/2026-12-home-and-christmas/.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const DIR = path.join(process.cwd(), 'content-updates', '2026-12-home-and-christmas')
const LOG = '[content update 2026-12 home practices]'

type Link = { label: string; to: string }
type Slide = { label: string; eyebrow: string; heading: string; text: string; cta: Link; image: string; imageMobile: string }
type Content = {
  pictures: Record<string, string>
  home: {
    replaces: string
    heading: string
    slides: Slide[]
    practices: {
      anchor: string
      eyebrow: string
      heading: string
      text: string
      items: { title: string; text: string; image: string; links: Link[]; link: Link }[]
    }
  }
}
type Block = Record<string, unknown> & { blockType: string; settings?: { anchor?: string | null } }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const file = path.join(DIR, 'content.json')
  if (!existsSync(file)) return payload.logger.warn(`${LOG} ${file} is missing, nothing changed`)
  const { pictures, home } = JSON.parse(readFileSync(file, 'utf8')) as Content
  const opts = { req, depth: 0, context: { skipRevalidate: true } }

  const page = (await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, ...opts }))
    .docs[0]
  if (!page) return payload.logger.warn(`${LOG} no home page, nothing changed`)

  const mediaId = async (filename: string) =>
    (await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, ...opts })).docs[0]
      ?.id as number | undefined
  /** The picture's id, uploading it first if the media library has none by that name. */
  const picture = async (filename: string) => {
    const found = await mediaId(filename)
    const filePath = path.join(DIR, 'pictures', filename)
    if (found !== undefined || !existsSync(filePath)) return found
    const data = { alt: pictures[filename] ?? 'Nexify Solutions' }
    return (await payload.create({ collection: 'media', data, filePath, ...opts })).id as number
  }

  const blocks = [...((page.blocks ?? []) as unknown as Block[])]
  const changed: string[] = []

  const hero = blocks[0]
  const standIn = await mediaId(home.replaces)
  if (hero?.blockType === 'hero' && hero.variant === 'split' && standIn !== undefined && hero.image === standIn) {
    const slides = []
    for (const s of home.slides) {
      const image = await picture(s.image)
      if (image === undefined) break
      slides.push({ ...s, image, imageMobile: await picture(s.imageMobile) })
    }
    if (slides.length === home.slides.length) {
      blocks[0] = {
        ...hero,
        variant: 'slider',
        heading: home.heading,
        showHeading: true,
        image: null,
        textPosition: 'left',
        height: 'full',
        overlay: 0,
        autoplaySeconds: 7,
        slides,
      }
      changed.push('banner')
    }
  } else {
    payload.logger.info(`${LOG} the top of the home page was changed by hand, kept as it is`)
  }

  const { anchor, items, ...section } = home.practices
  if (!blocks.some((b) => b.settings?.anchor === anchor)) {
    const cards = []
    for (const item of items) cards.push({ ...item, image: await mediaId(item.image) })
    const logos = blocks.findIndex((b) => b.blockType === 'logos')
    blocks.splice(logos < 0 ? 1 : logos + 1, 0, {
      blockType: 'features',
      variant: 'cards',
      columns: '3',
      ...section,
      items: cards,
      settings: { anchor },
    })
    changed.push('practices section')
  }

  if (changed.length) {
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { blocks: blocks as never, _status: 'published' },
      ...opts,
    })
  }
  payload.logger.info(`${LOG} done: ${changed.join(', ') || 'nothing to change'}`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; restore the backup taken before the deploy if needed`)
}
