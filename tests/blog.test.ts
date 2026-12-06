import { describe, expect, it } from 'vitest'
import { htmlToLexical } from '../cms/src/seed/lexical'
import { addHeadingIds, headingId, highlightCode, preparePostHtml, readingMinutes } from '../server/utils/postHtml'
import { rssXml } from '../server/utils/rss'
import { categoryPages } from '../server/utils/sitemap'
import { listOf, postsInCategory, relatedPosts, usedCategories } from '../shared/utils/blog'
import { articleLd, breadcrumbItemsLd } from '../shared/utils/schema'

const SITE = 'https://acme.co.ke/'

describe('post HTML', () => {
  it('adds ids to h2 and h3 and lists them, keeping existing ids and making repeats unique', () => {
    const { html, toc } = addHeadingIds(
      '<h2>Why eTIMS?</h2><p>x</p><h3 class="a">Step&nbsp;1 &amp; 2</h3><h2>Why eTIMS?</h2><h2 id="own">Own</h2><h4>Skip</h4>',
    )
    expect(toc).toEqual([
      { id: 'why-etims', text: 'Why eTIMS?', level: 2 },
      { id: 'step-1-2', text: 'Step 1 & 2', level: 3 },
      { id: 'why-etims-2', text: 'Why eTIMS?', level: 2 },
      { id: 'own', text: 'Own', level: 2 },
    ])
    expect(html).toContain('<h2 id="why-etims">Why eTIMS?</h2>')
    expect(html).toContain('<h3 class="a" id="step-1-2">')
    expect(html).toContain('<h2 id="own">Own</h2>')
    expect(html).toContain('<h4>Skip</h4>')
  })

  it('makes readable ids', () => {
    expect(headingId("What's new in PAYE (2026)?")).toBe('whats-new-in-paye-2026')
    expect(headingId('Ödeme')).toBe('odeme')
    expect(headingId('???')).toBe('section')
  })

  it('highlights known languages and leaves others alone', () => {
    const html = highlightCode(
      '<pre><code class="language-typescript">const a = &quot;x&quot; &lt; 2</code></pre><pre><code class="language-cobol">MOVE</code></pre>',
    )
    expect(html).toContain('<code class="hljs language-typescript">')
    expect(html).toContain('<span class="hljs-keyword">const</span>')
    expect(html).toContain('&lt;') // still escaped after highlighting
    expect(html).toContain('<code class="language-cobol">MOVE</code>')
  })

  it('works out reading time, at least one minute', () => {
    expect(readingMinutes('<p>short</p>')).toBe(1)
    expect(readingMinutes(`<p>${'word '.repeat(660)}</p>`)).toBe(3)
    const prepared = preparePostHtml('<h2>A</h2><p>x</p>')
    expect(prepared.toc).toHaveLength(1)
    expect(prepared.readingMinutes).toBe(1)
  })
})

describe('blog lists', () => {
  const p = (slug: string, publishedAt: string, category?: string) => ({
    slug,
    publishedAt,
    ...(category ? { category: { slug: category } } : {}),
  })
  const posts = [
    p('a', '2026-01-01', 'tax'),
    p('b', '2026-05-01', 'eng'),
    p('c', '2026-03-01', 'tax'),
    p('d', '2026-06-01'),
    p('e', '2026-02-01', 'tax'),
  ]

  it('lists a category newest first, or everything without one', () => {
    expect(postsInCategory(posts, 'tax').map((x) => x.slug)).toEqual(['c', 'e', 'a'])
    expect(postsInCategory(posts).map((x) => x.slug)).toEqual(['d', 'b', 'c', 'e', 'a'])
  })

  it('suggests the same category first, then the newest, never the post itself', () => {
    expect(relatedPosts(posts, posts[0]!).map((x) => x.slug)).toEqual(['c', 'e', 'd'])
    expect(relatedPosts(posts, posts[3]!, 2).map((x) => x.slug)).toEqual(['b', 'c'])
  })

  it('keeps only categories with posts, and joins names as a sentence', () => {
    const cats = [{ slug: 'eng' }, { slug: 'news' }, { slug: 'tax' }]
    expect(usedCategories(cats, posts).map((c) => c.slug)).toEqual(['eng', 'tax'])
    expect(listOf(['Engineering', 'Tax', 'News'])).toBe('Engineering, Tax and News')
    expect(listOf(['Tax'])).toBe('Tax')
    expect(listOf([])).toBe('')
  })

  it('adds category pages to the sitemap, dated by their newest post', () => {
    expect(categoryPages([{ slug: 'tax' }, { slug: 'news' }], posts)).toEqual([
      { slug: 'blog/category/tax', updatedAt: '2026-03-01' },
    ])
  })
})

describe('RSS feed', () => {
  it('lists posts with links, dates, category and author, escaped, without hidden posts', () => {
    const xml = rssXml({
      siteUrl: SITE,
      title: 'Acme & Co blog',
      posts: [
        {
          slug: 'etims',
          title: 'eTIMS <guide>',
          excerpt: 'What to do',
          publishedAt: '2026-11-28T08:00:00.000Z',
          category: { slug: 'tax', name: 'Tax' },
          author: { slug: 'cm', name: 'Catherine Mamba' },
        },
        { slug: 'hidden', title: 'H', excerpt: '', publishedAt: '2026-11-01', seo: { noindex: true } },
      ],
    })
    expect(xml).toContain('<title>Acme &amp; Co blog</title>')
    expect(xml).toContain('<link>https://acme.co.ke/blog/etims</link>')
    expect(xml).toContain('<title>eTIMS &lt;guide&gt;</title>')
    expect(xml).toContain('<pubDate>Sat, 28 Nov 2026 08:00:00 GMT</pubDate>')
    expect(xml).toContain('<category>Tax</category>')
    expect(xml).toContain('<dc:creator>Catherine Mamba</dc:creator>')
    expect(xml).toContain('<atom:link href="https://acme.co.ke/rss.xml" rel="self"')
    expect(xml).not.toContain('hidden')
  })
})

describe('blog structured data', () => {
  it('names the author as a Person working for the organisation', () => {
    const ld = articleLd(SITE, {
      title: 'T',
      excerpt: 'E',
      publishedAt: '2026-11-01',
      slug: 't',
      author: { slug: 'cm', name: 'Catherine Mamba', role: 'Director', url: 'https://linkedin.com/in/x' },
      category: { name: 'Tax' },
    }) as Record<string, unknown>
    expect(ld.author).toEqual({
      '@type': 'Person',
      name: 'Catherine Mamba',
      jobTitle: 'Director',
      url: 'https://linkedin.com/in/x',
      sameAs: ['https://linkedin.com/in/x'],
      worksFor: { '@id': 'https://acme.co.ke/#organization' },
    })
    expect(ld.articleSection).toBe('Tax')
  })

  it('builds a breadcrumb from explicit items', () => {
    const ld = breadcrumbItemsLd(SITE, [
      { name: 'Blog', path: '/blog' },
      { name: 'Tax', path: '/blog/category/tax' },
    ]) as { itemListElement: { name: string; item: string }[] }
    expect(ld.itemListElement.map((i) => [i.name, i.item])).toEqual([
      ['Home', 'https://acme.co.ke/'],
      ['Blog', 'https://acme.co.ke/blog'],
      ['Tax', 'https://acme.co.ke/blog/category/tax'],
    ])
  })
})

describe('seed HTML → Lexical', () => {
  it('keeps bold, italic and links inside paragraphs and list items', () => {
    const doc = htmlToLexical(
      '<p>A <strong>bold <em>and italic</em></strong> word and <a href="/work/yard">a link</a>.</p><ol><li><strong>Gate in.</strong> Recorded.</li></ol>',
    )
    const [p, list] = doc.root.children as { type: string; children: Record<string, unknown>[] }[]
    expect(p!.children.map((n) => [n.type, n.text ?? (n.fields as { url: string }).url, n.format])).toEqual([
      ['text', 'A ', 0],
      ['text', 'bold ', 1],
      ['text', 'and italic', 3],
      ['text', ' word and ', 0],
      ['link', '/work/yard', ''],
      ['text', '.', 0],
    ])
    const item = list!.children[0] as { children: { text: string; format: number }[] }
    expect(item.children.map((t) => [t.text, t.format])).toEqual([
      ['Gate in.', 1],
      [' Recorded.', 0],
    ])
  })

  it('turns headings, lists, inline code and code blocks into Lexical nodes', () => {
    const doc = htmlToLexical(
      '<p>Run <code>npm ci</code> first.</p><h2>Build</h2><ul><li>One</li><li>Two</li></ul><pre><code class="language-bash">echo &quot;hi&quot;</code></pre><p>After.</p>',
    )
    expect(doc.root.children).toHaveLength(5)
    type Node = { type: string; tag?: string; listType?: string; children: { text: string; format: number }[] }
    const [p, h, list, code] = doc.root.children as (Node & { fields?: Record<string, unknown> })[]
    expect(p!.type).toBe('paragraph')
    expect(p!.children.map((t) => [t.text, t.format])).toEqual([
      ['Run ', 0],
      ['npm ci', 16],
      [' first.', 0],
    ])
    expect([h!.type, h!.tag]).toEqual(['heading', 'h2'])
    expect([list!.listType, list!.children.length]).toEqual(['bullet', 2])
    expect(code!.fields).toEqual(expect.objectContaining({ blockType: 'code', language: 'bash', code: 'echo "hi"' }))
  })
})
