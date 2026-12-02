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

export interface RemoteSubscriber {
  email: string
  /** Unsubscribed from our list, or blocklisted (e.g. after bounces or spam complaints). */
  off: boolean
}

/** Everyone in our Listmonk list, page by page. Throws when Listmonk can't be reached. */
export async function listmonkSubscribers(): Promise<RemoteSubscriber[]> {
  const c = config()
  if (!c) return []
  const out: RemoteSubscriber[] = []
  for (let page = 1; ; page++) {
    const res = await call(`/subscribers?list_id=${c.listId}&per_page=500&page=${page}`, 'GET')
    if (!res.ok) throw new Error(`Listmonk answered ${res.status}`)
    const json = (await res.json()) as {
      data: {
        results: {
          email: string
          status: string
          lists: { id: number; subscription_status: string }[]
        }[]
        total: number
      }
    }
    for (const s of json.data.results) {
      const membership = s.lists.find((l) => l.id === c.listId)
      out.push({
        email: s.email.toLowerCase(),
        off: s.status === 'blocklisted' || membership?.subscription_status === 'unsubscribed',
      })
    }
    if (page * 500 >= json.data.total || json.data.results.length === 0) break
  }
  return out
}
