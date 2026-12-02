// cms/src/collections/Subscribers.ts
// Newsletter signups. By default with double opt-in (Kenya Data Protection Act 2019: consent you can
// prove); Site settings → Marketing → "Ask new subscribers to confirm by email" can switch it off.
//
//   site  → POST /api/subscribers/subscribe   { email, source }   → "please confirm" (or welcome) email
//   email → site /newsletter/confirm?token=…  → POST /api/subscribers/confirm     { token }
//   email → site /newsletter/unsubscribe?token=… → POST /api/subscribers/unsubscribe { token }
//   admin → GET /api/subscribers/export        → CSV of confirmed subscribers
//   admin → POST /api/subscribers/sync-listmonk → two-way sync with Listmonk now (also every 5 min)
//
// Subscribe answers the same whether or not the address exists, so the form can't be used to
// find out who is on the list. With Listmonk configured, both lists stay in step (lib/newsletterSync.ts).
import { randomBytes } from 'node:crypto'
import type { CollectionConfig, PayloadRequest } from 'payload'
import { isEditor } from '../access'
import { listmonkEnabled, syncToListmonk } from '../lib/listmonk'
import { FROM_LISTMONK, syncWithListmonk } from '../lib/newsletterSync'
import { fromSite } from '../lib/siteSecret'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const newToken = () => randomBytes(24).toString('base64url')
const json = (body: unknown, status = 200) => Response.json(body, { status })

async function readBody(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    return ((await req.json?.()) ?? {}) as Record<string, unknown>
  } catch {
    return {}
  }
}

async function newsletterSettings(req: PayloadRequest) {
  const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req }).catch(() => null)
  return {
    brand: (settings?.brand as { name?: string } | undefined)?.name ?? 'our newsletter',
    // Default on: only an explicit "off" in Site settings skips the confirmation email.
    requireConfirmation:
      (settings?.newsletter as { requireConfirmation?: boolean } | undefined)?.requireConfirmation !== false,
  }
}

const siteUrl = () => (process.env.SITE_PUBLIC_URL || process.env.SITE_URL || '').replace(/\/$/, '')

/** Without confirmation, a welcome email still goes out: it tells people they're on the list and how to leave. */
async function sendWelcome(req: PayloadRequest, email: string, token: string, brand: string) {
  const unsubscribe = `${siteUrl()}/newsletter/unsubscribe?token=${token}`
  await req.payload.sendEmail({
    to: email,
    subject: `You're subscribed to ${brand}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;line-height:1.6">
<h2>Welcome!</h2>
<p>You'll now receive news from <strong>${brand}</strong> at this address.</p>
<p style="color:#666;font-size:13px">Didn't sign up, or changed your mind? <a href="${unsubscribe}">Unsubscribe</a> with one click.</p></div>`,
    text: `You're subscribed to ${brand}.\n\nTo unsubscribe: ${unsubscribe}`,
  })
}

async function sendConfirmation(req: PayloadRequest, email: string, token: string, brand: string) {
  const site = siteUrl()
  const confirm = `${site}/newsletter/confirm?token=${token}`
  const unsubscribe = `${site}/newsletter/unsubscribe?token=${token}`
  await req.payload.sendEmail({
    to: email,
    subject: `Please confirm your subscription to ${brand}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;line-height:1.6">
<h2>One more step</h2>
<p>Someone (hopefully you) asked to receive news from <strong>${brand}</strong> at this address.</p>
<p><a href="${confirm}" style="display:inline-block;padding:12px 20px;background:#111;color:#fff;border-radius:6px;text-decoration:none">Yes, subscribe me</a></p>
<p style="color:#666;font-size:13px">If this wasn't you, ignore this email and you won't hear from us.
You can unsubscribe at any time: <a href="${unsubscribe}">${unsubscribe}</a></p></div>`,
    text: `Confirm your subscription to ${brand}: ${confirm}\n\nIf this wasn't you, ignore this email.`,
  })
}

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'source', 'createdAt'],
    group: 'Content',
    description: 'Newsletter signups. Only "Confirmed" people clicked the link in their confirmation email.',
    components: { beforeListTable: ['/components/ExportSubscribers#ExportSubscribers'] },
  },
  access: { read: isEditor, create: isEditor, update: isEditor, delete: isEditor },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Waiting for confirmation', value: 'pending' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Unsubscribed', value: 'unsubscribed' },
          ],
        },
        { name: 'source', type: 'text', admin: { description: 'Where they signed up, e.g. footer, /blog' } },
        { name: 'confirmedAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    // Secret link token: never shown or sent to the site.
    { name: 'token', type: 'text', index: true, admin: { hidden: true }, access: { read: () => false } },
  ],
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req, operation, context }) => {
        if (!listmonkEnabled() || context[FROM_LISTMONK]) return doc // the sync's own writes don't echo back
        if (operation === 'update' && previousDoc?.status === doc.status) return doc
        if (doc.status === 'confirmed' || doc.status === 'unsubscribed') {
          await syncToListmonk(doc.email, doc.status, req.payload.logger)
        }
        return doc
      },
    ],
  },
  endpoints: [
    {
      path: '/subscribe',
      method: 'post',
      handler: async (req) => {
        if (!fromSite(req)) return json({ error: 'Forbidden' }, 403)
        const body = await readBody(req)
        const email = String(body.email ?? '')
          .trim()
          .toLowerCase()
        if (!EMAIL.test(email) || email.length > 254) return json({ error: 'Invalid email' }, 422)
        const source = String(body.source ?? '').slice(0, 100)

        const found = await req.payload.find({
          collection: 'subscribers',
          where: { email: { equals: email } },
          limit: 1,
          req,
        })
        const existing = found.docs[0]
        const { brand, requireConfirmation } = await newsletterSettings(req)
        const answer = { ok: true, status: requireConfirmation ? 'pending' : 'confirmed' }
        if (existing?.status === 'confirmed') return json(answer) // same answer as a new signup

        const token = newToken()
        const data = requireConfirmation
          ? { status: 'pending' as const, token }
          : { status: 'confirmed' as const, token, confirmedAt: new Date().toISOString() }
        if (existing) {
          await req.payload.update({ collection: 'subscribers', id: existing.id, data, req })
        } else {
          await req.payload.create({ collection: 'subscribers', data: { email, source, ...data }, req })
        }
        if (requireConfirmation) await sendConfirmation(req, email, token, brand)
        else await sendWelcome(req, email, token, brand)
        return json(answer)
      },
    },
    ...(['confirm', 'unsubscribe'] as const).map((action) => ({
      path: `/${action}`,
      method: 'post' as const,
      handler: async (req: PayloadRequest) => {
        if (!fromSite(req)) return json({ error: 'Forbidden' }, 403)
        const token = String((await readBody(req)).token ?? '')
        if (token.length < 20) return json({ status: 'invalid' }, 404)
        const found = await req.payload.find({
          collection: 'subscribers',
          where: { token: { equals: token } },
          limit: 1,
          req,
        })
        const sub = found.docs[0]
        if (!sub) return json({ status: 'invalid' }, 404)
        const status = action === 'confirm' ? 'confirmed' : 'unsubscribed'
        // Confirming again, or confirming after unsubscribing with the same link, is not allowed.
        if (action === 'confirm' && sub.status === 'unsubscribed') return json({ status: 'invalid' }, 404)
        if (sub.status !== status) {
          await req.payload.update({
            collection: 'subscribers',
            id: sub.id,
            data: { status, ...(status === 'confirmed' ? { confirmedAt: new Date().toISOString() } : {}) },
            req,
          })
        }
        return json({ status })
      },
    })),
    {
      path: '/sync-listmonk',
      method: 'post',
      handler: async (req) => {
        const role = (req.user as { role?: string } | null)?.role
        if (!role || !['admin', 'editor'].includes(role)) return json({ error: 'Log in as an editor' }, 403)
        if (!listmonkEnabled()) return json({ error: 'Listmonk is not set up (LISTMONK_* in .env)' }, 400)
        try {
          return json(await syncWithListmonk(req.payload, req))
        } catch (err) {
          return json({ error: `Could not reach Listmonk: ${(err as Error).message}` }, 502)
        }
      },
    },
    {
      path: '/export',
      method: 'get',
      handler: async (req) => {
        const role = (req.user as { role?: string } | null)?.role
        if (!role || !['admin', 'editor'].includes(role)) return json({ error: 'Log in as an editor' }, 403)
        const { docs } = await req.payload.find({
          collection: 'subscribers',
          where: { status: { equals: 'confirmed' } },
          limit: 0,
          pagination: false,
          req,
        })
        const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
        const rows = docs.map((d) => [d.email, d.source, d.confirmedAt].map(cell).join(','))
        return new Response(['email,source,confirmed_at', ...rows].join('\n'), {
          headers: {
            'content-type': 'text/csv; charset=utf-8',
            'content-disposition': `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
          },
        })
      },
    },
  ],
}
