<!-- app/pages/blog/[slug].vue -->
<!-- One post: category, title, author, date and reading time; the contents list beside the article on
     wide screens; then the author, related posts and one next step. -->
<script setup lang="ts">
import { relatedPosts } from '#shared/utils/blog'

const route = useRoute()
const slug = String(route.params.slug || '')

const [{ data: post, error }, { data: all }] = await Promise.all([
  useFetch(`/api/posts/${slug}`, { key: `post:${slug}` }),
  useFetch('/api/posts', { key: 'posts', default: () => [] }),
])

if (error.value || !post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', data: { path: route.path }, fatal: true })
}

const related = computed(() => (post.value ? relatedPosts(all.value, post.value) : []))
// A contents list only helps when there is something to jump between.
const showToc = computed(() => (post.value?.toc.length ?? 0) >= 3)
const crumbs = computed(() => [
  { label: 'Blog', to: '/blog' },
  ...(post.value?.category
    ? [{ label: post.value.category.name, to: `/blog/category/${post.value.category.slug}` }]
    : []),
])

const { siteUrl, cta } = useSite()
usePageSeo(() => {
  const p = post.value!
  return {
    title: p.title,
    description: p.excerpt,
    seo: p.seo,
    share: { kind: 'blog', slug: p.slug, eyebrow: shareEyebrow('blog', p) },
    fallbackImage: p.cover,
    type: 'article',
    publishedTime: p.publishedAt,
    modifiedTime: p.updatedAt,
    jsonLd: [
      articleLd(siteUrl.value, p, pickShareImage(p.seo?.image, p.cover)),
      breadcrumbItemsLd(siteUrl.value, [
        ...crumbs.value.map((c) => ({ name: c.label, path: c.to })),
        { name: p.title, path: route.path },
      ]),
    ],
  }
})
</script>

<template>
  <article v-if="post" class="container-site pt-10 pb-20 sm:pt-14">
    <header class="max-w-3xl">
      <PageBreadcrumb :items="crumbs" all-links />
      <h1 class="mt-8 font-heading text-4xl leading-tight font-semibold tracking-tight text-fg sm:text-5xl">
        {{ post.title }}
      </h1>
      <p class="mt-5 text-lg text-muted">{{ post.excerpt }}</p>
      <p class="mt-6 text-sm text-muted">
        <span v-if="post.author" class="font-medium text-fg">{{ post.author.name }} · </span>
        <time :datetime="post.publishedAt">{{ formatPostDate(post.publishedAt) }}</time>
        · {{ post.readingMinutes }} min read
      </p>
    </header>

    <SiteImage
      v-if="post.cover"
      :image="post.cover"
      sizes="(min-width: 1280px) 1216px, 100vw"
      class="mt-10 aspect-[2/1] w-full rounded-card border border-border bg-surface object-cover"
      fetchpriority="high"
    />

    <div class="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
      <aside v-if="showToc" class="lg:order-2 lg:col-span-4">
        <PostToc :items="post.toc" class="lg:sticky lg:top-24" />
      </aside>
      <div class="lg:col-span-8">
        <!-- eslint-disable-next-line vue/no-v-html -- trusted HTML from the CMS editor -->
        <div class="prose-site [&>*:first-child]:mt-0" v-html="post.html" />
        <AuthorCard v-if="post.author" :author="post.author" class="mt-12" />
      </div>
    </div>

    <section v-if="related.length" class="mt-20">
      <h2 class="font-heading text-2xl font-semibold text-fg">Read next</h2>
      <div class="mt-6 divide-y divide-border border-y border-border">
        <PostRow v-for="r in related" :key="r.slug" :post="r" as="h3" />
      </div>
    </section>

    <ContentCta
      class="mt-20"
      heading="Have a question about this?"
      text="Tell us what you are working on and we will get back to you."
      :to="cta.to"
      :label="cta.label"
    />
  </article>
</template>
