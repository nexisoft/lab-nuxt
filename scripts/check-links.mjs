// scripts/check-links.mjs
// Crawls a running site and fails on broken internal links and missing SEO basics.
//
//   node scripts/check-links.mjs http://localhost:3000
//
// Starts from / and every URL in /sitemap.xml, follows internal links (up to MAX_PAGES), and checks:
//   errors:   a link or image that answers 4xx/5xx · a page without <title>, meta description,
//             canonical link or exactly one <h1> · a sitemap URL that is not a 200
//   warnings: internal links that hit a redirect (link to the final address instead)
// No dependencies: plain fetch and regular expressions, good enough for HTML we render ourselves.

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const MAX_PAGES = 300

const errors = []
const warnings = []
const status = new Map() // path → HTTP status
const queue = ['/']
const seen = new Set(queue)

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]
const internalPath = (href) => {
  if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) return null
  const url = new URL(href, `${base}/`)
  return url.origin === base ? url.pathname + url.search : null
}

async function head(path) {
  if (status.has(path)) return status.get(path)
  const res = await fetch(base + path, { redirect: 'manual' }).catch(() => ({ status: 0 }))
  status.set(path, res.status)
  return res.status
}

function checkSeo(path, html) {
  const problems = []
  if (!/<title>[^<]+<\/title>/i.test(html)) problems.push('no <title>')
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) problems.push('no meta description')
  if (!/<link[^>]+rel="canonical"/i.test(html)) problems.push('no canonical link')
  const h1 = (html.match(/<h1[\s>]/gi) || []).length
  if (h1 !== 1) problems.push(`${h1} <h1> tags (want 1)`)
  for (const p of problems) errors.push(`${path}: ${p}`)
}

async function crawl(path) {
  const res = await fetch(base + path, { redirect: 'manual' })
  status.set(path, res.status)
  if (res.status >= 300 && res.status < 400) return
  if (res.status !== 200) return errors.push(`${path}: page answers ${res.status}`)
  const html = await res.text()
  checkSeo(path, html)

  const links = [...html.matchAll(/<a\s[^>]*>/gi)].map((m) => attr(m[0], 'href'))
  const images = [...html.matchAll(/<img\s[^>]*>/gi)].map((m) => attr(m[0], 'src'))
  for (const href of links) {
    const target = internalPath(href)
    if (!target) continue
    const code = await head(target)
    if (code >= 400 || code === 0) errors.push(`${path}: broken link → ${target} (${code})`)
    else if (code >= 300) warnings.push(`${path}: link → ${target} redirects (${code})`)
    const page = target.split('?')[0]
    if (code === 200 && !seen.has(page) && seen.size < MAX_PAGES && !/\.\w{2,5}$/.test(page)) {
      seen.add(page)
      queue.push(page)
    }
  }
  for (const src of images) {
    const target = internalPath(src)
    if (target && (await head(target)) >= 400) errors.push(`${path}: broken image → ${target}`)
  }
}

// Every sitemap URL must be a live page; they also seed the crawl.
const sitemap = await fetch(`${base}/sitemap.xml`).then((r) => (r.ok ? r.text() : ''))
if (!sitemap) errors.push('/sitemap.xml is missing')
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const path = new URL(loc).pathname
  if (!seen.has(path)) {
    seen.add(path)
    queue.push(path)
  }
}

while (queue.length) await crawl(queue.shift())
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const code = status.get(new URL(loc).pathname)
  if (code !== 200) errors.push(`sitemap: ${loc} answers ${code}`)
}

console.log(`Checked ${seen.size} pages and ${status.size} URLs on ${base}`)
for (const w of [...new Set(warnings)]) console.log(`  warn  ${w}`)
for (const e of [...new Set(errors)]) console.log(`  error ${e}`)
if (errors.length) {
  console.log(`\n${new Set(errors).size} problem(s) found.`)
  process.exit(1)
}
console.log('No broken links or missing SEO basics.')
