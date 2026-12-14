// Nexify, 14 December 2026: the old nexify.co.ke was a PHP site, and its robots.txt pointed search
// engines at /sitemap.php. These send the old sitemap and home page on, so a search engine (or a
// link) that still asks for them lands on the new ones. Each is added only if no redirect from that
// address exists yet, so one an editor has made is kept. Works since demo 78abf9e: before that,
// addresses with an extension skipped the redirect check.
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const LOG = '[content update 2026-12 old site redirects]'
const REDIRECTS = [
  { from: '/sitemap.php', to: '/sitemap.xml' },
  { from: '/index.php', to: '/' },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const opts = { req, depth: 0, context: { skipRevalidate: true } }
  let added = 0
  for (const { from, to } of REDIRECTS) {
    const existing = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, ...opts })
    if (existing.docs.length) continue
    await payload.create({ collection: 'redirects', data: { from, to, type: '301' }, ...opts })
    added++
  }
  payload.logger.info(`${LOG} done, ${added} redirects added`)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(`${LOG} content is not undone; delete the redirects in the CMS if needed`)
}
