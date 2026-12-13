// Nexify, 13 December 2026: two service covers that round 2 left alone because they were not
// empty. Both were stand-ins from before each service had its own picture:
//   - Custom software showed the old technology drawing (solar panels and a camera), which now
//     heads the Software & Technology tab on the home page although solar and CCTV moved out
//   - Business growth showed the HR & payroll drawing, so the two looked the same
// Each is swapped only while it is still that exact stand-in, so a picture an editor has chosen
// since is kept. Uses the pictures in content-updates/2026-12-nexify-round-2/.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const DIR = path.join(process.cwd(), 'content-updates', '2026-12-nexify-round-2')
const LOG = '[content update 2026-12 stand-in covers]'
const SWAPS = [
  { service: 'custom-software', from: '05-service-technology.jpg' },
  { service: 'business-growth', from: '08-service-people-data.jpg' },
]

type Picture = { file: string; alt: string }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const file = path.join(DIR, 'content.json')
  if (!existsSync(file)) return payload.logger.warn(`${LOG} ${file} is missing, nothing changed`)
  const pictures = (JSON.parse(readFileSync(file, 'utf8')) as { pictures: { services: Record<string, Picture> } })
    .pictures.services
  const opts = { req, depth: 0, context: { skipRevalidate: true } }
  const mediaId = async (filename: string) =>
    (await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, ...opts })).docs[0]
      ?.id as number | undefined

  let swapped = 0
  for (const { service, from } of SWAPS) {
    const doc = (
      await payload.find({ collection: 'services', where: { slug: { equals: service } }, limit: 1, ...opts })
    ).docs[0]
    const standIn = await mediaId(from)
    const pic = pictures[service]
    if (!doc || standIn === undefined || !pic || doc.cover !== standIn) continue
    let id = await mediaId(pic.file)
    const filePath = path.join(DIR, 'pictures', pic.file)
    if (id === undefined && existsSync(filePath))
      id = (await payload.create({ collection: 'media', data: { alt: pic.alt }, filePath, ...opts })).id as number
    if (id === undefined) continue
    await payload.update({ collection: 'services', id: doc.id, data: { cover: id, _status: 'published' }, ...opts })
    swapped++
  }
  payload.logger.info(`${LOG} done, ${swapped} covers swapped`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; restore the backup taken before the deploy if needed`)
}
