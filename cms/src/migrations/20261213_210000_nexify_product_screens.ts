// Nexify, 13 December 2026: a picture of each product's screen (NexiHR, NexyPOS and the hotel,
// hospital, school and rental systems), shown instead of the preview drawn from text. Drawn
// pictures with demo data, each labelled "Demo data". See content-updates/README.md.
// Fills only products without a screen picture, so a real screenshot uploaded later is kept.
// Needs the "Screen picture" field (20261213_150000_product_screenshot), which runs first.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const DIR = path.join(process.cwd(), 'content-updates', '2026-12-product-screens')
const LOG = '[content update 2026-12 product screens]'

type Picture = { file: string; alt: string }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const file = path.join(DIR, 'content.json')
  if (!existsSync(file)) return payload.logger.warn(`${LOG} ${file} is missing, nothing changed`)
  const screens = (JSON.parse(readFileSync(file, 'utf8')) as { screens: Record<string, Picture> }).screens
  const opts = { req, depth: 0, context: { skipRevalidate: true } }

  let added = 0
  for (const [slug, pic] of Object.entries(screens)) {
    const doc = (await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, ...opts }))
      .docs[0]
    if (!doc || doc.screenshot) continue
    const found = await payload.find({
      collection: 'media',
      where: { filename: { equals: pic.file } },
      limit: 1,
      ...opts,
    })
    let id = found.docs[0]?.id as number | undefined
    const filePath = path.join(DIR, 'pictures', pic.file)
    if (id === undefined && existsSync(filePath))
      id = (await payload.create({ collection: 'media', data: { alt: pic.alt }, filePath, ...opts })).id as number
    if (id === undefined) continue
    await payload.update({
      collection: 'products',
      id: doc.id,
      data: { screenshot: id, _status: 'published' },
      ...opts,
    })
    added++
  }
  payload.logger.info(`${LOG} done, ${added} screen pictures in place`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; restore the backup taken before the deploy if needed`)
}
