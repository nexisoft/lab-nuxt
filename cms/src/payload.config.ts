// cms/src/payload.config.ts
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { Authors } from './collections/Authors'
import { Campaigns } from './collections/Campaigns'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { CaseStudies } from './collections/CaseStudies'
import { Posts } from './collections/Posts'
import { Presets } from './collections/Presets'
import { Products } from './collections/Products'
import { Services } from './collections/Services'
import { Redirects } from './collections/Redirects'
import { Subscribers } from './collections/Subscribers'
import { formBuilderConfig } from './fields/forms'
import { listmonkEnabled } from './lib/listmonk'
import { syncWithListmonk } from './lib/newsletterSync'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { TaxTools } from './globals/TaxTools'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const secret = process.env.PAYLOAD_SECRET
// Required when the server runs in production; not during `next build` (no secrets in images).
const building = process.env.NEXT_PHASE === 'phase-production-build'
if (!secret && process.env.NODE_ENV === 'production' && !building) {
  throw new Error('PAYLOAD_SECRET is required in production')
}

// Email over any SMTP provider (Brevo, Zoho, the domain's mailbox ...), chosen per client.
// Development: Mailpit (docker-compose.dev.yml) catches everything at http://localhost:8025.
// Without SMTP_HOST, Payload prints emails to the console instead of sending them.
const smtpPort = Number(process.env.SMTP_PORT || 587)
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM || 'no-reply@example.com',
      defaultFromName: process.env.SMTP_FROM_NAME || 'Website',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      },
    })
  : undefined

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_URL || 'http://localhost:3200',
  // Pages of the site load some CMS files with CORS (the CSS masks of one-colour client logos,
  // previews), so the site's public address is allowed as well as the internal one. Without it the
  // logo strip is empty in production, where the two differ.
  cors: [process.env.SITE_URL || 'http://localhost:3000', process.env.SITE_PUBLIC_URL]
    .filter((origin): origin is string => Boolean(origin))
    .map((origin) => origin.replace(/\/+$/, '')),
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Website CMS' },
    // "Send a newsletter ↗" (only when LISTMONK_PUBLIC_URL is set).
    components: { afterNavLinks: ['/components/ListmonkNavLink#ListmonkNavLink'] },
  },
  collections: [
    Pages,
    Posts,
    Categories,
    Authors,
    CaseStudies,
    Services,
    Products,
    Media,
    Campaigns,
    Presets,
    Redirects,
    Subscribers,
    Users,
  ],
  globals: [SiteSettings, TaxTools],
  editor: lexicalEditor(),
  secret: secret || 'dev-only-secret-change-me',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // In development the schema follows the config automatically; production uses migrations only,
    // applied on startup (the slim Docker image has no Payload CLI).
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  email,
  // Background jobs (Payload's built-in queue). Only runs when Listmonk is configured.
  jobs: {
    tasks: [
      {
        slug: 'syncListmonk',
        label: 'Sync newsletter subscribers with Listmonk',
        // Picks up unsubscribes and blocklisting done in Listmonk (CMS → Listmonk is instant already).
        schedule: [{ cron: '0 */5 * * * *', queue: 'newsletter' }],
        retries: 0,
        handler: async ({ req }) => {
          await syncWithListmonk(req.payload, req)
          return { output: {} }
        },
      },
    ],
    autoRun: [{ cron: '0 * * * * *', queue: 'newsletter' }],
    shouldAutoRun: () => listmonkEnabled(),
  },
  plugins: [
    formBuilderPlugin(formBuilderConfig),
    // Only the SEO plugin's "auto-fill" and preview logic; the fields themselves are placed by
    // fields/seo.ts, so the data stays in each document's `seo` group.
    seoPlugin({
      collections: [],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => String((doc as { title?: string }).title ?? ''),
      generateDescription: ({ doc }) => {
        const d = doc as { excerpt?: string; summary?: string }
        return String(d.excerpt ?? d.summary ?? '')
      },
      generateURL: ({ doc, collectionSlug }) => {
        const site = (process.env.SITE_PUBLIC_URL || process.env.SITE_URL || '').replace(/\/$/, '')
        const slug = String((doc as { slug?: string }).slug ?? '')
        const prefix: Record<string, string> = {
          posts: 'blog',
          'case-studies': 'work',
          services: 'services',
          products: 'products',
        }
        const section = collectionSlug ? prefix[collectionSlug] : undefined
        if (section) return `${site}/${section}/${slug}`
        return slug === 'home' ? `${site}/` : `${site}/${slug}`
      },
    }),
  ],
  sharp,
  graphQL: { disable: true },
  telemetry: false,
})
