import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Filter, Search as SearchIcon } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { pagesContent } from '@/editable/content/pages.content'
import { getTaskDisplayLabel } from '@/editable/content/task-pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

const pickRandom = (sizes: string[]) => sizes[Math.floor(Math.random() * sizes.length)]

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (v: string) => v.replace(/<[^>]*>/g, ' ')
const compactText = (v: unknown) => typeof v === 'string' ? stripHtml(v).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const compactRaw = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((i) => typeof i?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? (content.images.find((i) => typeof i === 'string') as string | undefined) : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const summaryOf = (post: SitePost) => {
  const raw = post.summary || compactRaw(getContent(post).description) || compactRaw(getContent(post).excerpt) || ''
  return stripHtml(raw).replace(/\s+/g, ' ').trim()
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((v) => compactText(v).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((i) => i.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const taskLabel = task ? getTaskDisplayLabel(task) : 'Post'

  return (
    <Link href={href} className={`group block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      {image ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--slot4-media-bg)]">
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
          <span className="editable-mono absolute left-4 top-4 rounded-full bg-[var(--slot4-cream)] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
            {taskLabel}
          </span>
        </div>
      ) : null}
      <div className="p-6">
        {!image ? (
          <span className="editable-mono inline-flex rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
            {taskLabel}
          </span>
        ) : null}
        <p className="editable-mono mt-4 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">Result · {String(index + 1).padStart(2, '0')}</p>
        <h2 className="editable-display mt-3 line-clamp-3 text-[1.75rem] leading-[1.05]">{post.title}</h2>
        {summary ? <p className="mt-4 line-clamp-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p> : null}
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">Open <ArrowUpRight className="h-4 w-4" /></span>
      </div>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((i) => i.enabled).flatMap((i) => getMockPostsForTask(i.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((i) => i.enabled)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)]">
        <section className={`${dc.shell.section} py-20 sm:py-24`}>
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{pagesContent.search.hero.badge}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className={`${dc.type.heroTitle} mt-8 max-w-4xl`}>{pagesContent.search.hero.title}</h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-8 max-w-2xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
              {pagesContent.search.hero.description}
            </p>
          </EditableReveal>

          <EditableReveal index={3}>
            <form action="/search" className={`mt-12 grid gap-3 rounded-[1.25rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-5 sm:grid-cols-[1fr_auto_auto_auto]`}>
              <input type="hidden" name="master" value="1" />
              <label className="flex items-center gap-2.5 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5">
                <SearchIcon className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
                <input name="q" defaultValue={query} placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[var(--slot4-soft-muted-text)]" />
              </label>
              <label className="flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4">
                <Filter className="h-4 w-4 text-[var(--slot4-muted-text)]" />
                <input name="category" defaultValue={category} placeholder="Category" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[var(--slot4-soft-muted-text)]" />
              </label>
              <select name="task" defaultValue={task} className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3 text-sm outline-none">
                <option value="">All shelves</option>
                {enabledTasks.map((i) => <option key={i.key} value={i.key}>{getTaskDisplayLabel(i.key as TaskKey)}</option>)}
              </select>
              <button type="submit" className={dc.button.primary}>
                Search
              </button>
            </form>
          </EditableReveal>

          <EditableReveal index={4}>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="editable-mono text-[11px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                  {results.length} result{results.length === 1 ? '' : 's'}
                </p>
                <h2 className={`${dc.type.subTitle} mt-4`}>
                  {query ? `For "${query}"` : pagesContent.search.resultsTitle}
                </h2>
              </div>
              <Link href="/listing" className={dc.button.ghost}>
                Open the {getTaskDisplayLabel('listing')} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </EditableReveal>

          {results.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index} delayStep={50}>
                  <SearchResultCard post={post} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className={`mt-10 ${dc.surface.soft} px-8 py-14 text-center`}>
              <h3 className="editable-display text-[2rem] leading-[1]">Nothing matched</h3>
              <p className="mt-4 text-sm text-[var(--slot4-muted-text)]">Try a different keyword, shelf, or category.</p>
            </div>
          )}

          <div className="mt-16">
            <Ads slot="footer" size={pickRandom(getSlotSizes('footer'))} showLabel className="mx-auto w-full" />
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
