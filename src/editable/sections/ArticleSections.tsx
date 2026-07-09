import Link from 'next/link'
import { ArrowUpRight, ChevronLeft } from 'lucide-react'
import type { SitePost, SiteFeedPagination } from '@/lib/site-connector'
import { CATEGORY_OPTIONS } from '@/lib/categories'
import { taskPageVoices, getTaskDisplayLabel } from '@/editable/content/task-pages.content'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { ArticleListCard, postHref } from '@/editable/cards/PostCards'

// Legacy shells kept for exported-symbol compatibility. Prefer TaskArchivePage
// and TaskDetailPage. These are unused in the current routes but preserved.

export function EditableArticleArchive({
  posts,
  pagination,
  category = 'all',
  basePath = '/article',
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category?: string
  basePath?: string
}) {
  const voice = taskPageVoices.article
  const label = getTaskDisplayLabel('article')
  const page = pagination.page || 1
  const pageHref = (nextPage: number) =>
    `${basePath}?${new URLSearchParams({ ...(category && category !== 'all' ? { category } : {}), page: String(nextPage) }).toString()}`
  return (
    <main className={dc.shell.page}>
      <section className={`${dc.shell.section} pt-20 sm:pt-28`}>
        <p className={dc.type.eyebrow}>{voice.eyebrow}</p>
        <h1 className={`${dc.type.heroTitle} mt-8 max-w-4xl`}>{voice.headline}</h1>
        <p className="mt-8 max-w-2xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">{voice.description}</p>
        <form action={basePath} className="mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
          <select
            name="category"
            defaultValue={category || 'all'}
            className="min-w-0 flex-1 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-5 py-3 text-sm outline-none"
          >
            <option value="all">All categories</option>
            {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
          <button className={dc.button.primary}>Filter</button>
        </form>
      </section>

      <section className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        {posts.length ? (
          <div className="grid gap-6">
            {posts.map((post, index) => (
              <ArticleListCard key={post.id} post={post} href={postHref('article', post, basePath)} index={index + (page - 1) * pagination.limit} />
            ))}
          </div>
        ) : (
          <div className={`${dc.surface.soft} p-10 text-center`}>
            <h2 className="editable-display text-[2.5rem] leading-[1]">Nothing on the shelf yet</h2>
            <p className="mt-4 text-sm text-[var(--slot4-muted-text)]">Try another category, or come back later.</p>
          </div>
        )}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
          {pagination.hasPrevPage ? <Link href={pageHref(page - 1)} className={dc.button.ghost}>Previous</Link> : null}
          <span className="editable-mono rounded-full border border-[var(--editable-border)] px-5 py-3 text-xs uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">Page {page} of {pagination.totalPages || 1}</span>
          {pagination.hasNextPage ? <Link href={pageHref(page + 1)} className={dc.button.ghost}>Next</Link> : null}
        </div>
      </section>
    </main>
  )
}

export function EditableArticleDetailShell({ slug, post }: { slug: string; post: SitePost | null }) {
  const voice = taskPageVoices.article
  const label = getTaskDisplayLabel('article')
  return (
    <main className={dc.shell.page}>
      <section className={`${dc.shell.section} pt-14 sm:pt-20`}>
        <Link href="/article" className={dc.button.ghost}>
          <ChevronLeft className="h-4 w-4" /> {label}
        </Link>
        <p className={`mt-10 ${dc.type.eyebrow}`}>{voice.eyebrow}</p>
        <h1 className={`${dc.type.heroTitle} mt-6 max-w-5xl`}>
          {post?.title || pagesContent.detailPages.article.fallbackTitle}
        </h1>
      </section>
      <section className={`mx-auto w-full max-w-4xl px-5 pb-20 pt-8 sm:px-8 lg:pb-28`}>
        <div className={`${dc.surface.card} p-8 sm:p-12`}>
          <p className="text-[15px] leading-7 text-[var(--slot4-muted-text)]">
            {post?.summary || `Content for ${slug} will render through the editable detail page.`}
          </p>
          <Link href="/contact" className={`${dc.button.primary} mt-8`}>Contact <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </main>
  )
}
