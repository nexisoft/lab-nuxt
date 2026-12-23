// Nexify, 23 December 2026: a Christmas people can see. Asked for: show it now (it was set to start
// on the 25th, when the office is closed), snow that keeps falling instead of one burst of confetti,
// string lights, its own picture as the first banner slide, a green announcement bar with a WhatsApp
// link. Start date and effect are changed only while they hold the values seen when this was asked;
// every other field is filled only when empty. Wording and pictures are in
// content-updates/2026-12-home-and-christmas/.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const DIR = path.join(process.cwd(), 'content-updates', '2026-12-home-and-christmas')
const LOG = '[content update 2026-12 christmas]'

type Link = { label: string; to: string }
type Content = {
  pictures: Record<string, string>
  christmas: {
    campaign: string
    startsAt: string
    replacesStart: string
    snowColors: string[]
    announcementBackground: string
    announcementLink: Link
    text: string
    cta: Link
    image: string
    imageMobile: string
  }
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const file = path.join(DIR, 'content.json')
  if (!existsSync(file)) return payload.logger.warn(`${LOG} ${file} is missing, nothing changed`)
  const { pictures, christmas: x } = JSON.parse(readFileSync(file, 'utf8')) as Content
  const opts = { req, depth: 0, context: { skipRevalidate: true } }

  const found = await payload.find({ collection: 'campaigns', where: { name: { equals: x.campaign } }, limit: 1, ...opts })
  const campaign = found.docs[0]
  if (!campaign) return payload.logger.warn(`${LOG} no "${x.campaign}" campaign, nothing changed`)

  /** The picture's id, uploading it first if the media library has none by that name. */
  const picture = async (filename: string) => {
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, ...opts })
    const filePath = path.join(DIR, 'pictures', filename)
    if (existing.docs[0] || !existsSync(filePath)) return existing.docs[0]?.id as number | undefined
    const data = { alt: pictures[filename] ?? 'Christmas' }
    return (await payload.create({ collection: 'media', data, filePath, ...opts })).id as number
  }

  const data: Record<string, unknown> = {}
  if (Date.parse(String(campaign.startsAt)) === Date.parse(x.replacesStart)) data.startsAt = x.startsAt
  if (campaign.decoration === 'confetti') {
    data.decoration = 'snow'
    data.decorationOptions = {
      colors: x.snowColors.map((color) => ({ color })),
      amount: 'lots',
      speed: 'slow',
      size: 'md',
    }
  }
  if (campaign.lights === null || campaign.lights === undefined) data.lights = true

  const bar = campaign.announcement ?? {}
  data.announcement = {
    ...bar,
    background: bar.background || x.announcementBackground,
    link: bar.link?.to ? bar.link : x.announcementLink,
  }
  const hero = campaign.hero ?? {}
  data.hero = {
    ...hero,
    text: hero.text || x.text,
    cta: hero.cta?.to ? hero.cta : x.cta,
    image: hero.image ?? (await picture(x.image)),
    imageMobile: hero.imageMobile ?? (await picture(x.imageMobile)),
  }

  await payload.update({ collection: 'campaigns', id: campaign.id, data: data as never, ...opts })
  payload.logger.info(`${LOG} done: ${Object.keys(data).join(', ')}`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; restore the backup taken before the deploy if needed`)
}
