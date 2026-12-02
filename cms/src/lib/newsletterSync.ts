// cms/src/lib/newsletterSync.ts
// Keeps the CMS subscriber list and Listmonk in step, so they behave like one system.
//
//   CMS → Listmonk: instantly, from the Subscribers afterChange hook (confirm / unsubscribe).
//   Listmonk → CMS: this reconcile, every 5 minutes (jobs in payload.config.ts) and from the
//                   "Sync with Listmonk now" button. It picks up unsubscribes made with Listmonk's
//                   own links, blocklisting (bounces, spam complaints) and people added in Listmonk.
//
// When the two disagree, "unsubscribed" wins: nobody is emailed after saying stop.
import type { Payload, PayloadRequest } from 'payload'
import { listmonkEnabled, listmonkSubscribers, syncToListmonk } from './listmonk'

export interface SyncResult {
  copiedToListmonk: number
  unsubscribedInCms: number
  unsubscribedInListmonk: number
  importedFromListmonk: number
  failed: number
}

/** Writes made by the sync must not bounce straight back to Listmonk. */
export const FROM_LISTMONK = 'fromListmonk'

/** Pure: what to change on each side. Unit-tested (tests/newsletter-sync.test.ts). */
export function planSync(
  local: { email: string; status: 'pending' | 'confirmed' | 'unsubscribed' }[],
  remote: { email: string; off: boolean }[],
) {
  const remoteByEmail = new Map(remote.map((r) => [r.email.toLowerCase(), r]))
  const localEmails = new Set(local.map((l) => l.email.toLowerCase()))
  const plan = {
    pushConfirmed: [] as string[],
    pushUnsubscribed: [] as string[],
    unsubscribeLocally: [] as string[],
    importLocally: [] as string[],
  }
  for (const l of local) {
    const email = l.email.toLowerCase()
    const r = remoteByEmail.get(email)
    if (l.status === 'confirmed') {
      if (r?.off) plan.unsubscribeLocally.push(email)
      else if (!r) plan.pushConfirmed.push(email)
    } else if (l.status === 'unsubscribed' && r && !r.off) {
      plan.pushUnsubscribed.push(email)
    }
  }
  for (const r of remote) if (!r.off && !localEmails.has(r.email)) plan.importLocally.push(r.email)
  return plan
}

export async function syncWithListmonk(payload: Payload, req?: Partial<PayloadRequest>): Promise<SyncResult> {
  const result: SyncResult = {
    copiedToListmonk: 0,
    unsubscribedInCms: 0,
    unsubscribedInListmonk: 0,
    importedFromListmonk: 0,
    failed: 0,
  }
  if (!listmonkEnabled()) return result

  const remote = await listmonkSubscribers()
  const { docs } = await payload.find({ collection: 'subscribers', limit: 0, pagination: false, depth: 0, req })
  const local = docs.map((d) => ({ email: d.email, status: d.status as 'pending' | 'confirmed' | 'unsubscribed' }))
  const plan = planSync(local, remote)
  const context = { [FROM_LISTMONK]: true }

  const push = async (emails: string[], status: 'confirmed' | 'unsubscribed') => {
    for (let i = 0; i < emails.length; i += 5) {
      const ok = await Promise.all(emails.slice(i, i + 5).map((e) => syncToListmonk(e, status, payload.logger)))
      const done = ok.filter(Boolean).length
      if (status === 'confirmed') result.copiedToListmonk += done
      else result.unsubscribedInListmonk += done
      result.failed += ok.length - done
    }
  }
  await push(plan.pushConfirmed, 'confirmed')
  await push(plan.pushUnsubscribed, 'unsubscribed')

  if (plan.unsubscribeLocally.length) {
    await payload.update({
      collection: 'subscribers',
      where: { email: { in: plan.unsubscribeLocally } },
      data: { status: 'unsubscribed' },
      context,
      req,
    })
    result.unsubscribedInCms = plan.unsubscribeLocally.length
  }
  for (const email of plan.importLocally) {
    await payload.create({
      collection: 'subscribers',
      data: { email, status: 'confirmed', source: 'listmonk', confirmedAt: new Date().toISOString() },
      context,
      req,
    })
    result.importedFromListmonk++
  }

  const changed = Object.values(result).some((n) => n > 0)
  if (changed) payload.logger.info(`[newsletter sync] ${JSON.stringify(result)}`)
  return result
}
