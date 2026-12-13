// Mapping tests against real Payload API responses (tests/fixtures, captured from the seeded CMS).
// If a CMS field changes shape, these fail before a page breaks.
import { describe, expect, it } from 'vitest'
import { createPayloadMapper } from '../server/utils/content/payload'
import campaignsRes from './fixtures/payload-campaigns.json'
import caseStudyRes from './fixtures/payload-case-study.json'
import contactFormRes from './fixtures/payload-form-contact.json'
import plannerFormRes from './fixtures/payload-form-planner.json'
import productRes from './fixtures/payload-product.json'
import serviceRes from './fixtures/payload-service.json'
import homeRes from './fixtures/payload-page-home.json'
import homeN33Res from './fixtures/payload-page-home-n33.json'
import servicesRes from './fixtures/payload-page-services.json'
import postRes from './fixtures/payload-post.json'
import presetsRes from './fixtures/payload-presets.json'
import settingsRes from './fixtures/payload-site-settings.json'
import corporateJson from '../server/data/presets/corporate.json'
import type { CtaBlock, DividerBlock, FeaturesBlock, HeroBlock, LogosBlock, ServicesBlock } from '../shared/types/site'
import { contrastProblems } from '../shared/utils/theme'

const map = createPayloadMapper('https://cms.example.co.ke/')
type Doc = Record<string, unknown>

describe('Payload → site mapping', () => {
  it('maps the home page: block types, slider slides and absolute media URLs', () => {
    const page = map.toPage(homeRes.docs[0] as Doc)
    expect(page.slug).toBe('home')
    expect(page.blocks.map((b) => b.type)).toEqual(['hero', 'features', 'stats', 'testimonials', 'imageBanner', 'cta'])
    const hero = page.blocks[0] as HeroBlock
    expect(hero.variant).toBe('slider')
    expect(hero.slides).toHaveLength(3)
    expect(hero.slides![0]!.image.src).toMatch(/^https:\/\/cms\.example\.co\.ke\/api\/media\/file\/.+\.webp$/)
    expect(hero.slides![1]!.showUntil).toBe('2026-12-23T21:00:00.000Z')
  })

  it('gives images their size and smaller copies, so phones download less and nothing jumps', () => {
    const hero = map.toPage(homeRes.docs[0] as Doc).blocks[0] as HeroBlock
    const image = hero.slides![0]!.image
    expect([image.width, image.height]).toEqual([1920, 1080])
    expect(image.srcset).toBe(
      [
        'https://cms.example.co.ke/api/media/file/sample-coast-400x225.webp 400w',
        'https://cms.example.co.ke/api/media/file/sample-coast-800x450.webp 800w',
        'https://cms.example.co.ke/api/media/file/sample-coast-1920x1080.webp 1920w',
      ].join(', '),
    )
    // An SVG has no generated sizes: just the file.
    const svg = map.normalize({
      image: {
        url: '/api/media/file/logo.svg',
        mimeType: 'image/svg+xml',
        alt: 'Logo',
        sizes: { hero: { url: null } },
      },
    }) as { image: Record<string, unknown> }
    expect(svg.image).toEqual({ src: 'https://cms.example.co.ke/api/media/file/logo.svg', alt: 'Logo' })
  })

  it('drops nulls and Payload-only keys so blocks look like the mock data', () => {
    const json = JSON.stringify(map.toPage(homeRes.docs[0] as Doc))
    expect(json).not.toContain('null')
    expect(json).not.toContain('blockType')
    expect(json).not.toContain('blockName')
  })

  it('turns feature columns into numbers and bullets into strings', () => {
    const page = map.toPage(servicesRes.docs[0] as Doc)
    const features = page.blocks.find((b) => b.type === 'features') as FeaturesBlock
    expect(features.columns).toBe(3)
    expect(features.items[0]!.bullets).toEqual(['Responsive UI', 'SEO metadata', 'Fast SSR delivery'])
    expect(features.settings?.anchor).toBe('packages')
  })

  it('maps presets identically to the Phase 1 JSON', () => {
    const corporate = map.toPreset(presetsRes.docs.find((d) => d.key === 'corporate') as Doc)
    expect(corporate).toEqual(corporateJson)
    expect(contrastProblems(corporate.theme.colors.light)).toEqual([])
  })

  it('maps navbar overrides: "On" and "Off" win over the preset, "As preset" is left out', () => {
    const doc = {
      ...(settingsRes as Doc),
      navbar: { search: 'off', topBar: 'on', sticky: 'preset', mobileMenu: 'preset' },
    }
    expect(map.toSettings(doc).navbar).toEqual({ search: false, topBar: true })
  })

  it('maps site settings: preset key, "As preset" overrides removed, menus kept', () => {
    const s = map.toSettings(settingsRes as Doc)
    expect(s.preset).toBe('corporate')
    expect(s.header).toBeUndefined()
    expect(s.navbar).toEqual({})
    // Payload adds an id to every list row; compare the content only.
    const stripIds = (v: unknown) => JSON.parse(JSON.stringify(v, (k, val) => (k === 'id' ? undefined : val)))
    const nav = stripIds(s.nav)
    expect(nav.map((n: { label: string }) => n.label)).toEqual(['Home', 'Services', 'Blog', 'About', 'Contact'])
    // Empty dropdowns are dropped; filled ones keep every field.
    expect(nav[0]).toEqual({ label: 'Home', to: '/' })
    expect(nav[1].children[0]).toEqual({
      label: 'Marketing websites',
      to: '/services/marketing-websites',
      description: 'Websites for companies, products and campaigns',
    })
    expect(stripIds(s.footerLinks).legal).toEqual([
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ])
  })

  it('maps menus with descriptions and columns, dropping empty dropdowns and blank fields', () => {
    const nav = [
      { id: 'n1', label: 'Work', to: '/work', allLabel: null, children: [] },
      {
        id: 'n2',
        label: 'Services',
        to: '/services',
        allLabel: 'All services',
        children: [
          {
            id: 'c1',
            label: 'Software',
            to: '/services#software',
            description: null,
            links: [{ id: 'g1', label: 'Websites', to: '/services/websites' }],
          },
          {
            id: 'c2',
            label: 'Audit',
            to: '/services#audit',
            description: 'Statutory and systems audits',
            children: [],
          },
        ],
      },
    ]
    const s = map.toSettings({ ...settingsRes, nav } as Doc)
    const stripIds = (v: unknown) => JSON.parse(JSON.stringify(v, (k, val) => (k === 'id' ? undefined : val)))
    expect(stripIds(s.nav)).toEqual([
      { label: 'Work', to: '/work' },
      {
        label: 'Services',
        to: '/services',
        allLabel: 'All services',
        children: [
          { label: 'Software', to: '/services#software', links: [{ label: 'Websites', to: '/services/websites' }] },
          { label: 'Audit', to: '/services#audit', description: 'Statutory and systems audits' },
        ],
      },
    ])
  })

  it('maps a case study: media made absolute, rows kept, rich text as HTML, empty parts left out', () => {
    // The fixture is a real response for the demo's "guest-house-bookings" case study.
    const cs = map.toCaseStudy(caseStudyRes as Doc)
    expect(cs.slug).toBe('guest-house-bookings')
    expect(cs.cover?.src).toBe('https://cms.example.co.ke/api/media/file/coast.svg')
    expect(cs.facts).toEqual([
      expect.objectContaining({ value: '12', label: 'rooms bookable online' }),
      expect.objectContaining({ value: 'M-Pesa', label: 'deposits' }),
      expect.objectContaining({ label: 'One list of bookings' }),
    ])
    expect(cs.facts[2]).not.toHaveProperty('value')
    expect(cs.services).toEqual(['Websites', 'Payments'])
    expect(cs.steps).toHaveLength(3)
    expect(cs.challengeHtml).toMatch(/^<div class="payload-richtext"><p>Bookings arrived by phone/)
    expect(cs.gallery).toEqual([])
    expect(cs.quote).toBeUndefined()
    expect(cs.featured).toBe(true)
  })

  it('maps a service: rows kept, "What we do" as HTML, empty fields left out', () => {
    // The fixture is a real document for the demo's "marketing-websites" service.
    const svc = map.toService(serviceRes as Doc)
    expect(svc.slug).toBe('marketing-websites')
    expect(svc.category).toBe('Websites')
    expect(svc.sortOrder).toBe(10)
    expect(svc.price).toBe('From KSh 65,000')
    expect(svc.bodyHtml).toMatch(/^<div class="payload-richtext"><p>We design and build websites/)
    expect(svc.includes[0]).toEqual(expect.objectContaining({ title: 'Design for phones first' }))
    expect(svc.steps).toHaveLength(4)
    expect(svc.faqs[0]).toEqual(expect.objectContaining({ q: 'How long does a website take?' }))
    expect(svc.workServices).toEqual(['Websites'])
    expect(svc.cover).toBeUndefined()
    expect(svc.seo).toBeUndefined()
    expect('ctaHeading' in svc && svc.ctaHeading).toBeFalsy()
  })

  it('maps a product: preview screens, facts and list, empty badges and link halves left out', () => {
    // The fixture is a real document for the demo's "rota" product.
    const p = map.toProduct(productRes as Doc)
    expect(p.slug).toBe('rota')
    expect(p.title).toBe('Acme Rota')
    expect(p.category).toBe('Staff scheduling')
    expect(p.sortOrder).toBe(10)
    expect(p.facts).toEqual(['Works on any phone', 'Exports to payroll', '30-day free trial'])
    expect(p.link).toEqual({ label: 'Start a free trial', to: '/contact' })
    expect(p.preview?.tabsLabel).toBe('Acme Rota screens')
    expect(p.preview?.screens.map((s) => s.tab)).toEqual(['Rota', 'Timesheets', 'Leave'])
    const first = p.preview!.screens[0]!
    expect(first).toEqual({
      tab: 'Rota',
      title: 'Week of 14 December',
      note: 'Main branch',
      figures: [
        expect.objectContaining({ label: 'Shifts', value: '86' }),
        expect.objectContaining({ label: 'Open shifts', value: '3' }),
      ],
      rows: [
        expect.objectContaining({ label: 'Monday, early', value: '6 staff' }),
        expect.objectContaining({ label: 'Monday, late', value: '5 staff' }),
        expect.objectContaining({ label: 'Tuesday, early', value: '4 of 6', badge: 'Open' }),
      ],
    })
    expect('badge' in first.rows[0]!).toBe(false)
    expect(p.bodyHtml).toMatch(/^<div class="payload-richtext"><p>Acme Rota replaces the rota/)
    expect(p.features).toHaveLength(6)
    expect(p.listTitle).toBe('Suits')
    expect(p.list).toContain('Clinics')
    expect(p.steps).toHaveLength(3)
    expect(p.faqs[0]).toEqual(expect.objectContaining({ q: 'Do my staff need to install an app?' }))
    expect(p.logo).toBeUndefined()
    expect(p.screenshot).toBeUndefined()
    expect(p.seo).toBeUndefined()
  })

  it('maps a product screen picture like any other upload', () => {
    // Borrow a real upload from the case study fixture.
    const upload = (caseStudyRes as Doc).cover
    const p = map.toProduct({ ...(productRes as Doc), screenshot: upload })
    expect(p.screenshot?.src).toBe('https://cms.example.co.ke/api/media/file/coast.svg')
    expect(map.toProduct({ ...(productRes as Doc), screenshot: null }).screenshot).toBeUndefined()
  })

  it('treats a product with a half-filled link and empty preview as having neither', () => {
    const p = map.toProduct({
      ...(productRes as Doc),
      link: { label: 'Try it', to: null },
      preview: { tabsLabel: 'Screens', screens: [{ tab: 'Empty', figures: [], rows: [] }] },
    })
    expect(p.link).toBeUndefined()
    expect(p.preview).toBeUndefined()
  })

  it('maps a post: category and author kept, contents list, highlighted code, reading time', () => {
    // The fixture is a real document for the demo's "deploying-a-nuxt-site-with-docker" post.
    const post = map.toPost(postRes as Doc)
    expect(post.category).toEqual({
      slug: 'engineering',
      name: 'Engineering',
      description: 'How we build and run websites and systems: Nuxt, databases, Docker and deployment.',
    })
    expect(post.author).toEqual({
      slug: 'amina-otieno',
      name: 'Amina Otieno',
      role: 'Lead developer',
      bio: 'Amina builds the websites and web apps, and looks after hosting and deployments.',
    })
    expect(post.toc.map((t) => `${t.level}:${t.id}`)).toEqual([
      '2:the-build-stage',
      '2:the-runtime-stage',
      '3:settings-at-runtime',
      '2:a-health-check',
    ])
    expect(post.html).toContain('<h2 id="the-build-stage">')
    expect(post.html).toContain('<code class="hljs language-dockerfile">')
    expect(post.html).toContain('<span class="hljs-keyword">FROM</span>')
    expect(post.readingMinutes).toBe(1)
  })

  it('treats a deleted category or author (a bare id) as none', () => {
    const post = map.toPost({ ...postRes, category: 4, author: null } as Doc)
    expect(post.category).toBeUndefined()
    expect(post.author).toBeUndefined()
  })

  it('maps contact details: opening times kept, empty optional fields left out', () => {
    const contact = {
      ...settingsRes.contact,
      hours: null,
      openingHours: [{ id: 'a1', days: ['mon', 'tue', 'wed', 'thu', 'fri'], opens: '09:00', closes: '17:00' }],
      whatsapp: '+254 723 602 705',
      whatsappButton: 'phones',
      whatsappMessage: null,
    }
    const s = map.toSettings({ ...settingsRes, contact } as Doc)
    expect(s.contact.openingHours).toEqual([contact.openingHours[0]])
    expect(s.contact.whatsapp).toBe('+254 723 602 705')
    expect('hours' in s.contact).toBe(false)
    expect('whatsappMessage' in s.contact).toBe(false)
  })

  it('maps campaigns with string ids and keeps their theme overrides', () => {
    const campaigns = campaignsRes.docs.map((d) => map.toCampaign(d as Doc))
    const jamhuri = campaigns.find((c) => c.name === 'Jamhuri Day')!
    expect(typeof jamhuri.id).toBe('string')
    expect(jamhuri.recurringYearly).toBe(true)
    expect(jamhuri.theme?.colors?.light?.primary).toBe('#006600')
    expect(campaigns.find((c) => c.status === 'draft')).toBeDefined()
  })

  it('maps logo accessories, and treats "None" as no accessory', () => {
    const campaigns = campaignsRes.docs.map((d) => map.toCampaign(d as Doc))
    expect(campaigns.find((c) => c.name === 'Christmas')!.accessory).toEqual({
      kind: 'santa-hat',
      corner: 'top-left',
      size: 'md',
      tilt: -20,
      offsetX: 2,
      offsetY: 2,
    })
    expect(campaigns.find((c) => c.name === 'Mashujaa Day')!.accessory).toBeUndefined()
  })

  it('removes extra spaces from the brand name, even when saved before the CMS tidied them', () => {
    const doc = structuredClone(settingsRes) as Doc
    ;(doc.brand as Doc).name = '  Nexify   Solutions '
    expect(map.toSettings(doc).brand.name).toBe('Nexify Solutions')
  })

  it('turns decoration colour rows into a plain list, and keeps campaigns without options working', () => {
    const doc = structuredClone(campaignsRes.docs.find((d) => d.name === 'New Year')) as Doc
    doc.decorationOptions = {
      colors: [
        { id: 'a1', color: '#d4af37' },
        { id: 'a2', color: '#c0c0c0' },
      ],
      amount: 'lots',
      speed: 'fast',
      loop: true,
    }
    doc.announcement = { text: 'Hi', background: '#111827', textColor: null }
    const c = map.toCampaign(doc)
    expect(c.decorationOptions).toEqual({ colors: ['#d4af37', '#c0c0c0'], amount: 'lots', speed: 'fast', loop: true })
    expect(c.announcement?.background).toBe('#111827')
    const old = map.toCampaign(campaignsRes.docs.find((d) => d.name === 'Christmas') as Doc)
    expect(old.decorationOptions).toBeUndefined()
  })

  it('maps steps and choice cards to the same shape as the mock planner form', () => {
    // The fixture is the demo's project planner, as an anonymous request reads it.
    const form = map.toForm(plannerFormRes as Doc)
    // Steps get names in order (only list keys); their title and line come through.
    expect(form.fields.filter((f) => f.type === 'step')).toEqual([
      { name: 'step-1', type: 'step', label: 'What you need', description: 'Pick everything that applies.' },
      {
        name: 'step-2',
        type: 'step',
        label: 'About the project',
        description: 'Who will use it, and what should it help them do? A few lines is enough.',
      },
      { name: 'step-3', type: 'step', label: 'Your details' },
    ])
    const cards = form.fields.find((f) => f.type === 'cards')!
    expect(cards).toMatchObject({ name: 'needs', label: 'What do you need?', required: true, multiple: true })
    expect(cards.options?.[0]).toEqual({
      label: 'Marketing website',
      value: 'marketing-websites',
      description: 'A site for your company, a product or a campaign',
    })
    // No Payload-only keys (blockType, blockName, ids) leak into fields or options.
    expect(Object.keys(cards).sort()).toEqual(['label', 'multiple', 'name', 'options', 'required', 'type'])
    expect(form.fields.map((f) => f.name)).toEqual([
      'step-1',
      'needs',
      'step-2',
      'goal',
      'timeline',
      'budget',
      'step-3',
      'name',
      'email',
      'phone',
      'company',
    ])
    expect((plannerFormRes as Doc).emails).toEqual([])
  })

  it('maps a form builder form to the same shape as the mock forms', () => {
    // The fixture is the demo's contact form, as the form builder returns it.
    const form = map.toForm(contactFormRes as Doc)
    expect(form.id).toBe('1')
    expect(form.submitLabel).toBe('Send message')
    expect(form.fields.map((f) => [f.name, f.type, Boolean(f.required), f.width])).toEqual([
      ['name', 'text', true, 50],
      ['email', 'email', true, 50],
      ['phone', 'text', false, 50],
      ['service', 'select', false, 50],
      ['message', 'textarea', true, undefined],
    ])
    expect(form.fields[3]!.options?.[0]).toEqual({ label: 'Marketing website', value: 'marketing-websites' })
    // No Payload-only keys (blockType, id) leak into the fields.
    expect(Object.keys(form.fields[0]!).sort()).toEqual(['label', 'name', 'required', 'type', 'width'])
    expect(form.confirmation.type).toBe('message')
    expect(form.confirmation.type === 'message' && form.confirmation.html).toContain('Thanks for reaching out!')
    // Who receives the emails is never exposed to the public API.
    expect((contactFormRes as Doc).emails).toEqual([])
  })

  it('maps logos, services in tabs, the swoosh line and a call to action with contact details', () => {
    const blocks = map.toPage(homeN33Res.docs[0] as Doc).blocks
    expect(blocks.map((b) => b.type)).toEqual(['logos', 'services', 'divider', 'cta'])
    const [logos, services, divider, cta] = blocks as [LogosBlock, ServicesBlock, DividerBlock, CtaBlock]
    expect(logos.variant).toBe('marquee')
    expect(logos.tone).toBe('mono')
    expect(logos.items).toHaveLength(6)
    const first = logos.items[0]!
    expect(first.name).toBe('Northwind')
    expect(first.size).toBe('medium')
    // An SVG keeps its size, so the logo can be drawn at the right width before it loads.
    expect(first.image).toMatchObject({ alt: 'Northwind', width: 180, height: 40 })
    expect(first.image?.src).toMatch(/^https:\/\/cms\.example\.co\.ke\/api\/media\/file\/northwind\.svg$/)
    expect(first.url).toBeUndefined()
    expect(services.variant).toBe('tabs')
    expect(services.groupLines?.map(({ group, text }) => ({ group, text }))).toEqual([
      { group: 'Software', text: 'Systems built around how your business already works.' },
      { group: 'Websites', text: 'Fast sites your team can edit without calling us.' },
    ])
    expect(divider.variant).toBe('swoosh')
    expect(cta.showContact).toBe(true)
    // An unticked box comes back empty and is left out.
    expect(cta.whatsapp).toBeUndefined()
  })

  it('keeps a logo strip entry without a picture as a name only', () => {
    const doc = structuredClone(homeN33Res.docs[0]) as Doc
    const strip = (doc.blocks as Doc[]).find((b) => b.blockType === 'logos') as Doc
    ;(strip.items as Doc[])[1]!.image = null
    const logos = map.toPage(doc).blocks[0] as LogosBlock
    expect(logos.items).toHaveLength(6)
    expect(logos.items[1]!.name).toBeTruthy()
    expect(logos.items[1]!.image).toBeUndefined()
  })

  it('keeps the brand mark as plain paths: Payload row ids dropped, anything else left out', () => {
    const brand = {
      ...((settingsRes as Doc).brand as Doc),
      mark: {
        viewBox: '0 0 10 10',
        paths: [
          { id: 'a1', d: 'M0 0H10V10Z', tone: 'accent' },
          { id: 'a2', d: 'M0 0" onload="alert(1)', tone: 'primary' },
        ],
      },
    }
    const s = map.toSettings({ ...settingsRes, brand } as Doc)
    expect(s.brand.mark).toEqual({ viewBox: '0 0 10 10', paths: [{ d: 'M0 0H10V10Z', tone: 'accent' }] })
    expect(map.toSettings(settingsRes as Doc).brand.mark).toBeUndefined()
  })

  it('maps team photos (a missing photo left out) and five columns of large letters', () => {
    const photo = {
      id: 3,
      alt: 'Catherine Mamba',
      url: '/api/media/file/catherine.webp',
      mimeType: 'image/webp',
      width: 287,
      height: 359,
    }
    const page = map.toPage({
      slug: 'about',
      title: 'About',
      blocks: [
        {
          id: 'v',
          blockType: 'features',
          variant: 'letters',
          columns: '5',
          heading: 'Values',
          items: [{ id: 'x', title: 'Performance', text: 'Results.', bullets: [] }],
        },
        {
          id: 't',
          blockType: 'team',
          variant: 'grid',
          heading: 'Our leaders',
          duotone: true,
          items: [
            { id: 'a', name: 'Catherine Mamba', role: 'Director', initials: 'CM', bio: null, photo },
            { id: 'b', name: 'Antony Kilonzo', role: 'Director', initials: 'AK', bio: null, photo: null },
          ],
        },
      ],
    } as Doc)
    const [values, team] = page.blocks as [FeaturesBlock, TeamBlock]
    expect(values.variant).toBe('letters')
    expect(values.columns).toBe(5)
    expect(team.duotone).toBe(true)
    expect(team.items[0]!.photo).toEqual({
      src: 'https://cms.example.co.ke/api/media/file/catherine.webp',
      alt: 'Catherine Mamba',
      width: 287,
      height: 359,
    })
    expect(team.items[1]).toEqual({ id: 'b', name: 'Antony Kilonzo', role: 'Director', initials: 'AK' })
  })

  it('treats a half-filled link as no link, but keeps other label-only objects', () => {
    expect(map.normalize({ cta: { label: 'Go', to: null } })).toBeUndefined()
    expect(map.normalize({ value: '45+', label: 'Projects' })).toEqual({ value: '45+', label: 'Projects' })
  })
})
