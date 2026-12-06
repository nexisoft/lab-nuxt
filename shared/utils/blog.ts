// shared/utils/blog.ts
// Blog lists: posts in a category, related posts under a post, rows for the Posts block. Pure (unit-tested).

interface PostLike {
  slug: string
  publishedAt: string
  category?: { slug: string }
}

const newestFirst = <T extends PostLike>(list: T[]) =>
  [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

/** The posts in one category (all posts when no category is given), newest first. */
export function postsInCategory<T extends PostLike>(list: T[], category?: string): T[] {
  return newestFirst(category ? list.filter((p) => p.category?.slug === category) : list)
}

/** Other posts to read next: the same category first, then the newest. Never the post itself. */
export function relatedPosts<T extends PostLike>(list: T[], current: PostLike, count = 3): T[] {
  const same = (p: T) => (current.category && p.category?.slug === current.category.slug ? 1 : 0)
  return newestFirst(list.filter((p) => p.slug !== current.slug))
    .map((p, i) => ({ p, i }))
    .sort((a, b) => same(b.p) - same(a.p) || a.i - b.i)
    .slice(0, count)
    .map(({ p }) => p)
}

/** The categories that have at least one post, in the given order. */
export function usedCategories<C extends { slug: string }>(categories: C[], posts: PostLike[]): C[] {
  const used = new Set(posts.map((p) => p.category?.slug).filter(Boolean))
  return categories.filter((c) => used.has(c.slug))
}

/** ["Engineering", "Tax", "News"] → "Engineering, Tax and News" */
export function listOf(items: string[]): string {
  if (items.length < 2) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}
