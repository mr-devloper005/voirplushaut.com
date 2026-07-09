import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft, ArrowUpRight, Award, Bookmark, Camera, CheckCircle2, ChevronRight, Clock,
  Download, ExternalLink, FileText, Globe2, Mail, MapPin, Phone, Quote,
  ShieldCheck, Sparkles, Star, Tag, UserRound,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { EditableShareAction } from '@/editable/components/EditableShareActions'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { getTaskDisplayLabel } from '@/editable/content/task-pages.content'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

const pickRandom = (sizes: string[]) => sizes[Math.floor(Math.random() * sizes.length)]

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

/* -------- data helpers -------- */
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((i) => i?.url).filter((u): u is string => typeof u === 'string' && isUrl(u)) : []
  const images = Array.isArray(content.images) ? content.images.filter((u): u is string => typeof u === 'string' && isUrl(u)) : []
  const singles = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((k) => asText(content[k])).filter((u) => u && isUrl(u))
  return [...media, ...images, ...singles].filter(Boolean).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const c = getContent(post)
  return asText(c.body) || asText(c.description) || asText(c.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : '#')
const linkifyMarkdown = (value: string) =>
  value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_m, l, u) => `<a href="${safeUrl(u)}" target="_blank" rel="nofollow noopener noreferrer">${l}</a>`)
const linkifyText = (value: string) =>
  linkifyMarkdown(value).replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_m, p, u) => `${p}<a href="${safeUrl(u)}" target="_blank" rel="nofollow noopener noreferrer">${u}</a>`)
const hardenLinks = (html: string) =>
  html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_m, attrs) => {
    let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    if (!/\starget=/i.test(next)) next += ' target="_blank"'
    if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
    return `<a ${next}>`
  })
const sanitizeHtml = (html: string) =>
  hardenLinks(
    html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"')
  )

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const leadText = (post: SitePost) => {
  const s = summaryText(post)
  if (!s) return ''
  const lead = stripHtml(s)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback

const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

const readingTime = (post: SitePost) => {
  const body = stripHtml(getBody(post))
  const words = body.split(/\s+/).filter(Boolean).length
  const min = Math.max(1, Math.round(words / 220))
  return `${min} min read`
}

function scanHeadings(html: string) {
  const items: string[] = []
  const rex = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi
  let m: RegExpExecArray | null
  while ((m = rex.exec(html))) {
    const t = stripHtml(m[1]).slice(0, 80)
    if (t) items.push(t)
    if (items.length >= 6) break
  }
  return items
}

/* -------- root view -------- */
export function TaskDetailView({
  task,
  post,
  related,
  comments = [],
}: {
  task: TaskKey
  post: SitePost
  related: SitePost[]
  comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

/* -------- shared micro components -------- */
function Kicker({ task, children }: { task: TaskKey; children: React.ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="editable-mono flex items-center gap-2.5 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-text)]">
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--tk-accent)]" />
      <span>{theme.kicker}</span>
      <span className="text-[var(--tk-muted)]">· {children}</span>
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  const label = getTaskDisplayLabel(task)
  return (
    <Link href={taskConfig?.route || '/'} className="editable-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]">
      <ArrowLeft className="h-3.5 w-3.5" /> Back to {label}
    </Link>
  )
}

/* ==========================================================================
   Article detail — cinematic magazine cover, oversized standfirst, sticky
   share rail, editorial gutter, in-piece pull-quote, subscribe CTA
   ========================================================================== */
function ArticleDetail({
  post,
  related,
  comments,
}: {
  post: SitePost
  related: SitePost[]
  comments: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  const images = getImages(post)
  const heroImage = images[0]
  const inlineFigure = images[1]
  const galleryImages = images.slice(2, 6)
  const category = categoryOf(post, 'Story')
  const label = getTaskDisplayLabel('article')
  const rt = readingTime(post)
  const bodyHtml = formatPlainText(getBody(post))
  const contents = scanHeadings(bodyHtml)
  const author = getField(post, ['author', 'byline', 'writer']) || SITE_CONFIG.name
  const authorInitial = author.trim()[0]?.toUpperCase() || 'A'
  const bodyParts = splitBodyForPullQuote(bodyHtml)
  const pullQuote = derivePullQuote(post, bodyHtml)

  return (
    <>
      {/* Cinematic hero cover */}
      <section className="relative overflow-hidden bg-[var(--tk-text)] text-[var(--tk-bg)]">
        {heroImage ? (
          <>
            <img
              src={heroImage}
              alt={post.title}
              className="absolute inset-0 h-full w-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,18,16,0.35)_0%,rgba(14,18,16,0.55)_45%,rgba(14,18,16,0.92)_100%)]" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,var(--tk-glow),transparent_70%)]" />
        )}

        <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-5 pb-24 pt-14 sm:px-8 sm:pb-32 sm:pt-20 lg:px-12 lg:pb-40 lg:pt-24">
          <EditableReveal index={0}>
            <div className="flex flex-wrap items-center gap-4 text-white/85">
              <Link
                href={getTaskConfig('article')?.route || '/article'}
                className="editable-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> {label}
              </Link>
              <span className="h-3 w-px bg-white/30" />
              <span className="editable-mono text-[11px] uppercase tracking-[0.24em] text-white/70">
                {category}
              </span>
            </div>
          </EditableReveal>

          <EditableReveal index={1}>
            <div className="mt-14 flex flex-wrap gap-2">
              <span className="editable-mono rounded-full bg-[var(--tk-accent)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-on-accent)]">
                {label}
              </span>
              <span className="editable-mono rounded-full border border-white/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em] text-white/85">
                {category}
              </span>
              <span className="editable-mono inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em] text-white/85">
                <Clock className="h-3 w-3" /> {rt}
              </span>
            </div>
          </EditableReveal>

          <EditableReveal index={2}>
            <h1 className="editable-display mt-10 max-w-6xl text-white text-[2.75rem] leading-[0.94] sm:text-[5rem] lg:text-[7rem] xl:text-[8rem]">
              {post.title}
            </h1>
          </EditableReveal>

          <EditableReveal index={3}>
            <div className="mt-14 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-4">
                <span className="editable-display flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[1.5rem] leading-none text-[var(--tk-on-accent)]">
                  {authorInitial}
                </span>
                <div>
                  <p className="editable-mono text-[10px] uppercase tracking-[0.24em] text-white/60">Written by</p>
                  <p className="mt-1 text-sm font-semibold text-white">{author}</p>
                </div>
              </div>
              <span className="hidden h-8 w-px bg-white/30 sm:block" />
              <div className="hidden sm:block">
                <p className="editable-mono text-[10px] uppercase tracking-[0.24em] text-white/60">Sections</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {contents.length || 1} · {rt}
                </p>
              </div>
            </div>
          </EditableReveal>
        </div>

        {/* Scroll hint */}
        <span className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-white/60 lg:inline-flex">
          <span className="editable-mono">Keep reading</span>
          <span className="block h-6 w-px bg-white/30" />
        </span>
      </section>

      {/* Editorial body grid */}
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-5 pb-28 pt-16 sm:px-8 sm:pb-32 sm:pt-24 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-[64px_minmax(0,1fr)_320px] lg:gap-16">
          {/* Vertical share rail */}
          <aside className="hidden lg:sticky lg:top-32 lg:flex lg:h-max lg:flex-col lg:gap-3 lg:self-start">
            <p className="editable-mono rotate-180 py-2 text-center text-[9px] uppercase tracking-[0.32em] text-[var(--tk-muted)]" style={{ writingMode: 'vertical-rl' }}>
              Share this piece
            </p>
            <div className="grid gap-2">
              {(['share', 'save', 'like'] as const).map((kind) => (
                <EditableShareAction
                  key={kind}
                  kind={kind}
                  postSlug={post.slug}
                  postTitle={post.title}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] text-[var(--tk-text)] transition hover:border-[var(--tk-text)] hover:bg-[var(--tk-text)] hover:text-[var(--tk-bg)]"
                  activeClassName="!border-[var(--tk-accent)] !bg-[var(--tk-accent-soft)] !text-[var(--tk-accent)]"
                  iconClassName="h-4 w-4"
                />
              ))}
            </div>
          </aside>

          {/* Main article column */}
          <article className="min-w-0">
            {/* Standfirst — commanding lead */}
            {leadText(post) ? (
              <EditableReveal index={0}>
                <p className="editable-display text-[2rem] leading-[1.08] text-[var(--tk-text)] sm:text-[2.75rem] lg:text-[3.25rem]">
                  {leadText(post)}
                </p>
                <div className="mt-10 flex items-center gap-4">
                  <span className="h-px w-16 bg-[var(--tk-accent)]" />
                  <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                    The piece
                  </span>
                </div>
              </EditableReveal>
            ) : null}

            {/* First half of body — with drop cap */}
            <EditableReveal index={1}>
              <div
                className="article-content article-content--dropcap mt-10 text-[1.125rem] leading-[1.85] text-[var(--tk-text)]"
                dangerouslySetInnerHTML={{ __html: bodyParts.first }}
              />
            </EditableReveal>

            {/* In-line hero image (second image) */}
            {inlineFigure ? (
              <EditableReveal index={2}>
                <figure className="my-14 overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
                  <img src={inlineFigure} alt="" className="aspect-[16/10] w-full object-cover" />
                  <figcaption className="editable-mono border-t border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-4 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    Photograph · from the piece
                  </figcaption>
                </figure>
              </EditableReveal>
            ) : null}

            {/* Pull quote — halfway break */}
            {pullQuote ? (
              <EditableReveal index={3}>
                <blockquote className="my-16 grid grid-cols-[auto_1fr] gap-6 border-y border-[var(--tk-line)] py-12">
                  <Quote className="h-10 w-10 shrink-0 text-[var(--tk-accent)]" strokeWidth={1.5} />
                  <p className="editable-display text-[2rem] leading-[1.05] text-[var(--tk-text)] sm:text-[2.75rem]">
                    {pullQuote}
                  </p>
                </blockquote>
              </EditableReveal>
            ) : null}

            {/* Second half of body */}
            {bodyParts.second ? (
              <EditableReveal index={4}>
                <div
                  className="article-content mt-8 text-[1.125rem] leading-[1.85] text-[var(--tk-text)]"
                  dangerouslySetInnerHTML={{ __html: bodyParts.second }}
                />
              </EditableReveal>
            ) : null}

            {/* Inline gallery */}
            {galleryImages.length ? (
              <EditableReveal index={5}>
                <section className="mt-16">
                  <div className="flex items-center gap-4">
                    <span className="h-px w-16 bg-[var(--tk-accent)]" />
                    <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                      From the shoot
                    </span>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {galleryImages.map((image, i) => (
                      <figure key={i} className={`overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] ${i === 0 ? 'sm:col-span-2 sm:aspect-[16/9]' : ''}`}>
                        <img src={image} alt="" className={`w-full object-cover ${i === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`} />
                      </figure>
                    ))}
                  </div>
                </section>
              </EditableReveal>
            ) : null}

            {/* Tags */}
            {post.tags?.length ? (
              <EditableReveal index={6}>
                <div className="mt-14 flex flex-wrap items-center gap-2">
                  <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Filed under</span>
                  {post.tags.slice(0, 6).map((t) => (
                    <span key={t} className="editable-mono rounded-full border border-[var(--tk-line)] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                      {t}
                    </span>
                  ))}
                </div>
              </EditableReveal>
            ) : null}

            {/* Repeated CTA callout — dark */}
            <EditableReveal index={7}>
              <aside className="relative mt-20 overflow-hidden rounded-[1.5rem] bg-[var(--tk-text)] p-10 text-[var(--tk-bg)] sm:p-14">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[var(--tk-accent)] opacity-20 blur-3xl" />
                <div className="relative">
                  <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                    <Sparkles className="mr-2 inline h-3.5 w-3.5" />
                    Stay in the loop
                  </p>
                  <h3 className="editable-display mt-5 text-[2.25rem] leading-[1] sm:text-[3.25rem]">
                    New reads from the {label} — no noise.
                  </h3>
                  <p className="mt-5 max-w-xl text-sm leading-6 opacity-80">
                    One quiet email a week when there is something worth the click. Unsubscribe with a single tap.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-7 py-3.5 text-sm font-semibold text-[var(--tk-on-accent)]">
                      Get updates <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link href={getTaskConfig('article')?.route || '/article'} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold">
                      Read more pieces
                    </Link>
                  </div>
                </div>
              </aside>
            </EditableReveal>

            {/* Article-bottom ad */}
            <div className="mt-16">
              <Ads slot="article-bottom" size={pickRandom(getSlotSizes('article-bottom'))} showLabel className="mx-auto w-full" />
            </div>

            {/* Author bio card at the end */}
            <EditableReveal index={8}>
              <section className="mt-16 grid gap-6 rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8 sm:grid-cols-[96px_1fr] sm:p-10">
                <span className="editable-display flex h-24 w-24 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[3rem] leading-none text-[var(--tk-text)]">
                  {authorInitial}
                </span>
                <div>
                  <p className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">About the writer</p>
                  <p className="editable-display mt-3 text-[1.75rem] leading-[1.05]">{author}</p>
                  <p className="mt-4 text-[15px] leading-7 text-[var(--tk-muted)]">
                    Editorial voice of the {label}. Writes slow reads, city guides, and quiet columns for {SITE_CONFIG.name}.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href="/contact" className="editable-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] px-4 py-2 text-[10px] uppercase tracking-[0.24em] transition hover:border-[var(--tk-text)]">
                      Say hello <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link href={getTaskConfig('article')?.route || '/article'} className="editable-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] px-4 py-2 text-[10px] uppercase tracking-[0.24em] transition hover:border-[var(--tk-text)]">
                      More by this writer
                    </Link>
                  </div>
                </div>
              </section>
            </EditableReveal>

            <EditableArticleComments slug={post.slug} comments={comments} />
          </article>

          {/* Sticky right sidebar */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-32 lg:self-start">
            {/* Reading meta */}
            <div className="rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
              <div className="flex items-center gap-3">
                <span className="editable-display flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[1.25rem] leading-none text-[var(--tk-text)]">
                  {authorInitial}
                </span>
                <div className="min-w-0">
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Written by</p>
                  <p className="mt-1 truncate text-sm font-semibold">{author}</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--tk-line)] pt-4">
                <div>
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Read time</p>
                  <p className="editable-display mt-1 text-[1.25rem] leading-none">{rt}</p>
                </div>
                <div>
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Sections</p>
                  <p className="editable-display mt-1 text-[1.25rem] leading-none">{contents.length || 1}</p>
                </div>
              </div>
            </div>

            {/* Table of contents */}
            {contents.length ? (
              <div className="rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                <div className="flex items-center gap-2">
                  <span className="h-px w-6 bg-[var(--tk-accent)]" />
                  <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                    In this piece
                  </p>
                </div>
                <ol className="mt-5 grid gap-3 text-sm">
                  {contents.map((item, i) => (
                    <li key={i} className="group flex items-start gap-3 text-[var(--tk-text)]">
                      <span className="editable-mono mt-0.5 text-[10px] leading-5 text-[var(--tk-accent)]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="line-clamp-2 flex-1 leading-6">{item}</span>
                      <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--tk-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--tk-text)]" />
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {/* Mobile share row */}
            <div className="flex gap-2 lg:hidden">
              {(['share', 'save', 'like'] as const).map((kind) => (
                <EditableShareAction
                  key={kind}
                  kind={kind}
                  postSlug={post.slug}
                  postTitle={post.title}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] text-[var(--tk-text)] transition hover:border-[var(--tk-text)]"
                  activeClassName="!border-[var(--tk-accent)] !bg-[var(--tk-accent-soft)] !text-[var(--tk-accent)]"
                  iconClassName="h-4 w-4"
                  showLabel
                  labelClassName="editable-mono text-[10px] uppercase tracking-[0.24em]"
                />
              ))}
            </div>

            {/* Subscribe CTA */}
            <div className="rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6">
              <Sparkles className="h-5 w-5 text-[var(--tk-accent)]" />
              <p className="editable-display mt-4 text-[1.5rem] leading-[1.05]">Subscribe for slow reads.</p>
              <p className="mt-3 text-sm leading-6 text-[var(--tk-muted)]">
                Weekly, unhurried, and only when the {label} has a new piece worth your click.
              </p>
              <Link href="/signup" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-3 text-sm font-semibold text-[var(--tk-on-accent)]">
                Get started <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <RelatedStrip task="article" related={related} title="Also in the Journal" />
    </>
  )
}

/* ==========================================================================
   Listing detail — cinematic hero, action bar, sticky booking-style sidebar,
   feature chips, testimonial pull, gallery, map, trust panel, sidebar ad
   ========================================================================== */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const heroImage = images[0]
  const inlineImage = images[1]
  const gallery = images.slice(2, 8)
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hours = getField(post, ['hours', 'openingHours', 'schedule']) || 'By appointment'
  const category = getField(post, ['category']) || 'Verified place'
  const priceRange = getField(post, ['priceRange', 'price', 'budget'])
  const founded = getField(post, ['founded', 'since', 'established'])
  const mapSrc = mapSrcFor(post)
  const bodyHtml = formatPlainText(getBody(post))
  const listingLabel = getTaskDisplayLabel('listing')
  const kickerHours = shortHours(hours)
  const testimonial = derivePullQuote(post, bodyHtml)
  const websiteHost = website ? website.replace(/^https?:\/\//, '').replace(/\/$/, '') : ''

  return (
    <>
      {/* Cinematic hero */}
      <section className="relative overflow-hidden bg-[var(--tk-text)] text-[var(--tk-bg)]">
        {heroImage ? (
          <>
            <img
              src={heroImage}
              alt={post.title}
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,18,16,0.15)_0%,rgba(14,18,16,0.55)_55%,rgba(14,18,16,0.95)_100%)]" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,var(--tk-glow),transparent_70%)]" />
        )}

        <div className="relative mx-auto flex w-full max-w-[var(--editable-container)] flex-col justify-between gap-16 px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:min-h-[640px] lg:px-12 lg:pb-32 lg:pt-24">
          {/* Top row: breadcrumb + verified pill */}
          <EditableReveal index={0}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href={getTaskConfig('listing')?.route || '/listing'}
                className="editable-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-white/85 transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> {listingLabel}
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-4 py-1.5 text-[10px] editable-mono uppercase tracking-[0.24em] text-[var(--tk-on-accent)]">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified place
              </span>
            </div>
          </EditableReveal>

          {/* Big title block, bottom-anchored */}
          <div>
            <EditableReveal index={1}>
              <div className="flex flex-wrap items-center gap-3 text-white/85">
                <span className="editable-mono rounded-full border border-white/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em]">
                  {category}
                </span>
                {founded ? (
                  <span className="editable-mono inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em]">
                    <Award className="h-3 w-3" /> Since {founded}
                  </span>
                ) : null}
                <span className="editable-mono inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em]">
                  <Star className="h-3 w-3 fill-[var(--tk-accent)] text-[var(--tk-accent)]" /> Editor's shelf
                </span>
              </div>
            </EditableReveal>

            <EditableReveal index={2}>
              <h1 className="editable-display mt-10 max-w-6xl text-white text-[3rem] leading-[0.96] sm:text-[5.5rem] lg:text-[7rem]">
                {post.title}
              </h1>
            </EditableReveal>

            {leadText(post) ? (
              <EditableReveal index={3}>
                <p className="mt-8 max-w-3xl text-lg leading-[1.6] text-white/85">
                  {leadText(post)}
                </p>
              </EditableReveal>
            ) : null}

            {/* Bottom overlay meta */}
            <EditableReveal index={4}>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/20 pt-8 text-white/85">
                {address ? (
                  <HeroMeta icon={MapPin} label="Neighbourhood" value={address} />
                ) : null}
                {kickerHours ? (
                  <HeroMeta icon={Clock} label="Open now" value={kickerHours} />
                ) : null}
                {phone ? (
                  <HeroMeta icon={Phone} label="Direct" value={phone} />
                ) : null}
                {priceRange ? (
                  <HeroMeta icon={Sparkles} label="Range" value={priceRange} />
                ) : null}
              </div>
            </EditableReveal>
          </div>
        </div>
      </section>

      {/* Action bar */}
      <section className="border-b border-[var(--tk-line)] bg-[var(--tk-surface)]">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
          <div className="editable-mono hidden text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)] sm:block">
            Quick actions
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <ActionButton
              href={website || (phone ? `tel:${phone}` : undefined)}
              external={!!website}
              primary
              icon={website ? ExternalLink : Phone}
            >
              {website ? 'Visit website' : phone ? 'Call now' : 'Get in touch'}
            </ActionButton>
            {mapSrc ? (
              <ActionButton href={`https://maps.google.com/?q=${encodeURIComponent(address || post.title)}`} external icon={MapPin}>
                Directions
              </ActionButton>
            ) : null}
            {email ? (
              <ActionButton href={`mailto:${email}`} icon={Mail}>
                Email
              </ActionButton>
            ) : null}
            <EditableShareAction
              kind="share"
              postSlug={post.slug}
              postTitle={post.title}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tk-text)] transition hover:border-[var(--tk-text)]"
              activeClassName="!border-[var(--tk-accent)] !text-[var(--tk-accent)]"
              iconClassName="h-4 w-4"
              showLabel
            />
          </div>
        </div>
      </section>

      {/* Body grid */}
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <article className="min-w-0">
            <EditableReveal index={0}>
              <div className="flex items-center gap-3">
                <span className="h-px w-12 bg-[var(--tk-accent)]" />
                <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                  Overview
                </span>
              </div>
              <h2 className="editable-display mt-6 text-[2.25rem] leading-[1] sm:text-[3rem]">
                About this place
              </h2>
            </EditableReveal>
            <EditableReveal index={1}>
              <div
                className="article-content mt-8 text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />
            </EditableReveal>

            {inlineImage ? (
              <EditableReveal index={2}>
                <figure className="mt-12 overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
                  <img src={inlineImage} alt="" className="aspect-[16/10] w-full object-cover" />
                  <figcaption className="editable-mono border-t border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-4 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    Photograph · shot on site
                  </figcaption>
                </figure>
              </EditableReveal>
            ) : null}

            {/* Features / amenities as chip grid */}
            {post.tags?.length ? (
              <EditableReveal index={3}>
                <section className="mt-16">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-12 bg-[var(--tk-accent)]" />
                    <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                      Highlights
                    </span>
                  </div>
                  <h3 className="editable-display mt-6 text-[1.75rem] leading-[1.05] sm:text-[2rem]">
                    What makes it worth the visit
                  </h3>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {post.tags.slice(0, 8).map((t) => (
                      <div key={t} className="flex items-center gap-3 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-sm font-medium capitalize">{t}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </EditableReveal>
            ) : null}

            {/* Testimonial-style pull */}
            {testimonial ? (
              <EditableReveal index={4}>
                <blockquote className="mt-16 grid grid-cols-[auto_1fr] gap-6 rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-8 sm:p-12">
                  <Quote className="h-10 w-10 shrink-0 text-[var(--tk-accent)]" strokeWidth={1.5} />
                  <div>
                    <p className="editable-display text-[1.75rem] leading-[1.1] text-[var(--tk-text)] sm:text-[2.25rem]">
                      {testimonial}
                    </p>
                    <p className="editable-mono mt-6 text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                      From the shelf notes · {SITE_CONFIG.name}
                    </p>
                  </div>
                </blockquote>
              </EditableReveal>
            ) : null}

            {/* Gallery masonry */}
            {gallery.length ? (
              <EditableReveal index={5}>
                <section className="mt-20">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="h-px w-12 bg-[var(--tk-accent)]" />
                        <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                          Gallery
                        </span>
                      </div>
                      <h3 className="editable-display mt-6 text-[1.75rem] leading-[1.05] sm:text-[2rem]">
                        In and around
                      </h3>
                    </div>
                    <span className="editable-mono hidden text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)] sm:inline-block">
                      {gallery.length} photo{gallery.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:grid-rows-2">
                    {gallery.map((image, i) => (
                      <figure
                        key={i}
                        className={`overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] ${
                          i === 0 ? 'col-span-2 row-span-2' : ''
                        }`}
                      >
                        <img
                          src={image}
                          alt=""
                          className={`h-full w-full object-cover ${i === 0 ? 'aspect-square sm:aspect-auto' : 'aspect-square'}`}
                        />
                      </figure>
                    ))}
                  </div>
                </section>
              </EditableReveal>
            ) : null}

            {/* Map */}
            {mapSrc ? (
              <EditableReveal index={6}>
                <section className="mt-20">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-12 bg-[var(--tk-accent)]" />
                    <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                      Find it
                    </span>
                  </div>
                  <h3 className="editable-display mt-6 text-[1.75rem] leading-[1.05] sm:text-[2rem]">
                    On the map
                  </h3>
                  {address ? <p className="mt-4 text-sm text-[var(--tk-muted)]">{address}</p> : null}
                  <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)]">
                    <iframe src={mapSrc} title="Map" loading="lazy" className="h-[420px] w-full border-0" />
                  </div>
                </section>
              </EditableReveal>
            ) : null}
          </article>

          {/* Sticky booking-style sidebar */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-32 lg:self-start">
            {/* Master contact card */}
            <div className="overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_44px_rgba(14,18,16,0.08)]">
              <div className="border-b border-[var(--tk-line)] bg-[var(--tk-raised)] p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                    Directory record
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent-soft)] px-3 py-1 text-[10px] editable-mono uppercase tracking-[0.24em] text-[var(--tk-text)]">
                    <Star className="h-3 w-3 fill-[var(--tk-accent)] text-[var(--tk-accent)]" />
                    Editor's pick
                  </span>
                </div>
                <p className="editable-display mt-4 text-[1.5rem] leading-[1.1]">{post.title}</p>
                {category ? (
                  <p className="editable-mono mt-2 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    {category}
                  </p>
                ) : null}
              </div>

              <div className="divide-y divide-[var(--tk-line)] p-2">
                <ContactRow icon={MapPin} label="Address" value={address} />
                <ContactRow icon={Phone} label="Phone" value={phone} href={phone ? `tel:${phone}` : undefined} />
                <ContactRow icon={Mail} label="Email" value={email} href={email ? `mailto:${email}` : undefined} />
                <ContactRow icon={Globe2} label="Website" value={websiteHost} href={website} external />
                <ContactRow icon={Clock} label="Hours" value={hours} />
              </div>

              <div className="border-t border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                {website || phone ? (
                  <Link
                    href={website || `tel:${phone}`}
                    target={website ? '_blank' : undefined}
                    rel={website ? 'noreferrer' : undefined}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-3.5 text-sm font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95"
                  >
                    {website ? 'Visit website' : 'Call now'} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ) : null}
                <div className="mt-3 grid grid-cols-1 gap-2">
                  <EditableShareAction
                    kind="share"
                    postSlug={post.slug}
                    postTitle={post.title}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--tk-line)] px-4 py-2.5 text-sm font-semibold text-[var(--tk-text)] transition hover:border-[var(--tk-text)]"
                    activeClassName="!border-[var(--tk-accent)] !text-[var(--tk-accent)]"
                    iconClassName="h-4 w-4"
                    showLabel
                  />
                </div>
              </div>
            </div>

            {/* Trust panel */}
            <div className="rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
                  Signals
                </p>
              </div>
              <ul className="mt-6 grid gap-3.5 text-sm">
                <TrustItem>Verified address & hours</TrustItem>
                <TrustItem>Direct contact — no middlemen</TrustItem>
                <TrustItem>Photos taken on site</TrustItem>
              </ul>
            </div>

            {/* Sidebar ad */}
            <div>
              <Ads slot="sidebar" size={pickRandom(getSlotSizes('sidebar'))} showLabel className="mx-auto w-full" />
            </div>
          </aside>
        </div>
      </section>

      <RelatedStrip task="listing" related={related} title="More from the Directory" />
    </>
  )
}

/* -------- helpers unique to premium detail views -------- */
function splitBodyForPullQuote(html: string) {
  if (!html) return { first: '', second: '' }
  const parts = html.split(/<\/p>/i).filter(Boolean).map((p) => `${p}</p>`)
  if (parts.length < 3) return { first: html, second: '' }
  const half = Math.max(1, Math.floor(parts.length / 2))
  return { first: parts.slice(0, half).join(''), second: parts.slice(half).join('') }
}

function derivePullQuote(post: SitePost, html: string) {
  const source = leadText(post) || stripHtml(html)
  if (!source) return ''
  const sentences = source
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 40 && s.length < 200)
  return sentences[1] || sentences[0] || ''
}

function shortHours(hours: string) {
  if (!hours || hours === 'By appointment') return hours
  return hours.length > 40 ? `${hours.slice(0, 40).trim()}…` : hours
}

function HeroMeta({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-white/60">{label}</p>
        <p className="mt-1 max-w-[220px] truncate text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  )
}

function ActionButton({
  children,
  href,
  external,
  primary,
  button,
  icon: Icon,
}: {
  children: React.ReactNode
  href?: string
  external?: boolean
  primary?: boolean
  button?: boolean
  icon: typeof MapPin
}) {
  const cls = primary
    ? 'inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95'
    : 'inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tk-text)] transition hover:border-[var(--tk-text)]'
  const inner = (
    <>
      <Icon className="h-4 w-4" />
      {children}
    </>
  )
  if (button || !href) {
    return (
      <button type="button" className={cls}>
        {inner}
      </button>
    )
  }
  return (
    <Link href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className={cls}>
      {inner}
    </Link>
  )
}

function QuickFact({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold">{value}</p>
      </div>
    </div>
  )
}

function ContactRow({ icon: Icon, label, value, href, external }: { icon: typeof MapPin; label: string; value?: string; href?: string; external?: boolean }) {
  if (!value) return null
  const inner = (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tk-raised)] text-[var(--tk-text)]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium">{value}</p>
      </div>
      {href ? <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--tk-muted)]" /> : null}
    </div>
  )
  if (!href) return inner
  return (
    <Link href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="block transition hover:bg-[var(--tk-raised)]">
      {inner}
    </Link>
  )
}

function TrustItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[var(--tk-text)]">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
      <span>{children}</span>
    </li>
  )
}

/* ==========================================================================
   Other task detail views (kept aligned to the same tokens)
   ========================================================================== */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  return (
    <>
      <section className="mx-auto grid w-full max-w-[var(--editable-container)] gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BackLink task="classified" />
          <div className="mt-8 rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
            <Kicker task="classified">Live offer</Kicker>
            <h1 className="editable-display mt-6 text-[2rem] leading-[1.02]">{post.title}</h1>
            <p className="editable-display mt-6 text-[3.25rem] leading-none text-[var(--tk-accent)]">{price || 'Open'}</p>
            {location ? (
              <p className="mt-5 inline-flex items-center gap-2 text-sm text-[var(--tk-muted)]">
                <MapPin className="h-4 w-4 text-[var(--tk-accent)]" /> {location}
              </p>
            ) : null}
            <div className="mt-7 flex flex-wrap gap-2.5">
              {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--tk-on-accent)]"><Phone className="h-4 w-4" /> Call</a> : null}
              {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-2.5 text-sm font-semibold"><Mail className="h-4 w-4" /> Email</a> : null}
              {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-2.5 text-sm font-semibold"><Globe2 className="h-4 w-4" /> Website</Link> : null}
            </div>
          </div>
        </aside>
        <article className="min-w-0">
          {images.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {images.slice(0, 4).map((image, i) => (
                <figure key={i} className="overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
                  <img src={image} alt="" className="aspect-[4/3] w-full object-cover" />
                </figure>
              ))}
            </div>
          ) : null}
          <div
            className="article-content mt-10 text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
            dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
          />
        </article>
      </section>
      <RelatedStrip task="classified" related={related} />
    </>
  )
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <BackLink task="image" />
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2">
            {gallery.map((image, i) => (
              <figure key={i} className="mb-5 break-inside-avoid overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="editable-mono inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
              <Camera className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Portfolio
            </div>
            <h1 className="editable-display mt-6 text-[3rem] leading-[1] sm:text-[4rem]">{post.title}</h1>
            {leadText(post) ? <p className="mt-6 text-lg leading-[1.7] text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <div
              className="article-content mt-6 text-[15px] leading-[1.75] text-[var(--tk-text)]"
              dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
            />
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
        <BackLink task="sbm" />
        <div className="mt-10 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
          <Bookmark className="h-7 w-7" />
        </div>
        <div className="mt-6"><Kicker task="sbm">Shelf</Kicker></div>
        <h1 className="editable-display mt-6 text-[3rem] leading-[1] sm:text-[4rem]">{post.title}</h1>
        {leadText(post) ? <p className="mt-6 text-lg leading-[1.7] text-[var(--tk-muted)]">{leadText(post)}</p> : null}
        {website ? (
          <Link href={website} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-3 text-sm font-semibold text-[var(--tk-on-accent)]">
            Open resource <ExternalLink className="h-4 w-4" />
          </Link>
        ) : null}
        <div
          className="article-content mt-10 text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
          dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
        />
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return (
    <section className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
      <BackLink task="pdf" />
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]"><FileText className="h-7 w-7" /></div>
            <div className="min-w-0">
              <Kicker task="pdf">{categoryOf(post, 'Document')}</Kicker>
              <h1 className="editable-display mt-4 text-[2.5rem] leading-[1]">{post.title}</h1>
            </div>
          </div>
          <div
            className="article-content mt-10 text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
            dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
          />
          {fileUrl ? (
            <div className="mt-10 overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                <span className="text-sm font-semibold">Document preview</span>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-4 py-2 text-xs font-semibold text-[var(--tk-on-accent)]">
                  Download <Download className="h-4 w-4" />
                </Link>
              </div>
              <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] w-full bg-[var(--tk-raised)]" />
            </div>
          ) : null}
        </article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {fileUrl ? (
            <div className="rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
              <p className="editable-display text-[1.5rem] leading-[1.05]">Get this file</p>
              <p className="mt-3 text-sm leading-6 text-[var(--tk-muted)]">Open or download in a new tab.</p>
              <Link href={fileUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-3 text-sm font-semibold text-[var(--tk-on-accent)]">
                Download <Download className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  )
}

function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <>
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <BackLink task="profile" />
        <div className="mt-8 grid gap-12 lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8 text-center">
              <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)]">
                {images[0] ? <img src={images[0]} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-14 w-14 text-[var(--tk-muted)]" />}
              </div>
              <h1 className="editable-display mt-8 text-[2rem] leading-[1.05]">{post.title}</h1>
              {role ? <p className="editable-mono mt-2 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">{role}</p> : null}
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--tk-on-accent)]">Website <ExternalLink className="h-4 w-4" /></Link> : null}
                {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-2.5 text-sm font-semibold"><Mail className="h-4 w-4" /> Email</a> : null}
              </div>
            </div>
          </aside>
          <article className="min-w-0">
            <Kicker task="profile">Profile</Kicker>
            <div
              className="article-content mt-8 text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
              dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
            />
          </article>
        </div>
      </section>
      <RelatedStrip task="profile" related={related} />
    </>
  )
}

/* -------- Related strip -------- */
function RelatedStrip({ task, related, title }: { task: TaskKey; related: SitePost[]; title?: string }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const displayLabel = getTaskDisplayLabel(task)
  return (
    <section className="border-t border-[var(--tk-line)] bg-[var(--tk-raised)]">
      <div className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-20 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="editable-display text-[2.5rem] leading-[1]">{title || `More from ${displayLabel}`}</h2>
          <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-1.5 text-sm font-semibold">
            See all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item, i) => (
            <EditableReveal key={item.id || item.slug} index={i}>
              <RelatedCard task={task} post={item} />
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  const category = getField(post, ['category']) || post.tags?.[0] || ''
  const rt = task === 'article' ? readingTime(post) : ''
  return (
    <Link href={href} className="group block overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--tk-raised)]">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center"><FileText className="h-8 w-8 text-[var(--tk-muted)]" /></div>
        )}
      </div>
      <div className="p-5">
        <p className="editable-mono flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
          {category ? <span className="inline-flex items-center gap-1"><Tag className="h-3 w-3" />{category}</span> : null}
          {rt ? <span>· {rt}</span> : null}
        </p>
        <h3 className="editable-display mt-3 line-clamp-2 text-[1.25rem] leading-[1.05]">{post.title}</h3>
      </div>
    </Link>
  )
}
