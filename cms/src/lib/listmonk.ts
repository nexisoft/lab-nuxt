// cms/src/lib/listmonk.ts
// Optional: copy confirmed subscribers to Listmonk, for clients who send newsletters.
// Off unless LISTMONK_URL, LISTMONK_API_USER, LISTMONK_API_TOKEN and LISTMONK_LIST_ID are set.
// Failures are logged and never block a signup: the subscriber is safe in Payload either way.

interface Logger {
  info: (msg: string) => void
  warn: (msg: string) => void
}

const config = () => {
  const { LISTMONK_URL, LISTMONK_API_USER, LISTMONK_API_TOKEN, LISTMONK_LIST_ID } = process.env
  if (!LISTMONK_URL || !LISTMONK_API_USER || !LISTMONK_API_TOKEN || !LISTMONK_LIST_ID) return null
  return {
    url: LISTMONK_URL.replace(/\/$/, ''),
    auth: `token ${LISTMONK_API_USER}:${LISTMONK_API_TOKEN}`,
    listId: Number(LISTMONK_LIST_ID),
  }
}

export const listmonkEnabled = () => config() !== null

async function call(path: string, method: string, body?: unknown) {
  const c = config()!
  const res = await fetch(`${c.url}/api${path}`, {
    method,
    headers: { authorization: c.auth, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(5000),
  })
  return res
}

async function findId(email: string): Promise<number | null> {
  const query = encodeURIComponent(`subscribers.email = '${email.replace(/'/g, "''")}'`)
  const res = await call(`/subscribers?query=${query}&per_page=1`, 'GET')
  if (!res.ok) return null
  const json = (await res.json()) as { data?: { results?: { id: number }[] } }
  return json.data?.results?.[0]?.id ?? null
}

export async function syncToListmonk(
  email: string,
  status: 'confirmed' | 'unsubscribed',
  logger: Logger,
): Promise<boolean> {
  const c = config()
  if (!c) return false
  try {
    if (status === 'confirmed') {
      const res = await call('/subscribers', 'POST', {
        email,
        name: email.split('@')[0],
        status: 'enabled',
        lists: [c.listId],
        // They already confirmed with us (double opt-in): don't make Listmonk ask again.
        preconfirm_subscriptions: true,
      })
      if (res.status === 409) {
        const id = await findId(email)
        if (id) {
          await call('/subscribers/lists', 'PUT', {
            ids: [id],
            action: 'add',
            target_list_ids: [c.listId],
            status: 'confirmed',
          })
        }
      } else if (!res.ok) {
        throw new Error(`Listmonk answered ${res.status}`)
      }
    } else {
      const id = await findId(email)
      if (id) await call('/subscribers/lists', 'PUT', { ids: [id], action: 'unsubscribe', target_list_ids: [c.listId] })
    }
    logger.info(`[listmonk] ${email} → ${status}`)
    return true
  } catch (err) {
    logger.warn(`[listmonk] could not sync ${email}: ${(err as Error).message}`)
    return false
  }
}

/**
 * Copies every confirmed subscriber to Listmonk. For clients who switch Listmonk on later, or after
 * Listmonk was down: the live sync only runs when someone confirms or unsubscribes. Safe to re-run.
 */
export async function syncAllToListmonk(emails: string[], logger: Logger) {
  let copied = 0
  // Five at a time: quick for a few thousand people, gentle on Listmonk.
  for (let i = 0; i < emails.length; i += 5) {
    const results = await Promise.all(emails.slice(i, i + 5).map((e) => syncToListmonk(e, 'confirmed', logger)))
    copied += results.filter(Boolean).length
  }
  return { total: emails.length, copied, failed: emails.length - copied }
}
