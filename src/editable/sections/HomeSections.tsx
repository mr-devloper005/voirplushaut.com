import Link from 'next/link'
import { ArrowUpRight, Check, MapPin, Search } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { globalContent } from '@/editable/content/global.content'
import { getTaskDisplayLabel, taskPageVoices } from '@/editable/content/task-pages.content'
import { getEditablePostImage, postHref } from '@/editable/cards/PostCards'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

function getExcerpt(post?: SitePost | null, limit = 130) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    post?.summary ||
    ''
  const clean = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return clean.length > limit ? `${clean.slice(0, limit).trim()}…` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || ''
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

const listingRoute = SITE_CONFIG.taskViews?.listing || '/listing'
const articleRoute = SITE_CONFIG.taskViews?.article || '/article'

/* --------------------------------- Hero --------------------------------- */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const coverPost = pool.find((p) => {
    const img = getEditablePostImage(p)
    return img && !img.includes('placeholder')
  }) || pool[0]
  const coverImage = coverPost ? getEditablePostImage(coverPost) : ''
  const title = pagesContent.home.hero.title
  const hero = pagesContent.home.hero

  return (
    <section className="relative overflow-hidden bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} pt-16 pb-16 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-24`}>
        <EditableReveal index={0}>
          <p className={dc.type.eyebrow}>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--slot4-accent)]" />
            {hero.badge}
          </p>
        </EditableReveal>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <EditableReveal index={1}>
              <h1 className={dc.type.heroTitle}>
                <span className="block">{title?.[0] || 'Local places.'}</span>
                <span className="block text-[var(--slot4-accent)]">{title?.[1] || 'Slow reads.'}</span>
              </h1>
            </EditableReveal>
          </div>
          <div className="flex flex-col gap-6">
            <EditableReveal index={2}>
              <p className="max-w-md text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
                {hero.description}
              </p>
            </EditableReveal>
            <EditableReveal index={3}>
              <div className="flex flex-wrap gap-3">
                <Link href={hero.primaryCta.href} className={dc.button.primary}>
                  {hero.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href={hero.secondaryCta.href} className={dc.button.secondary}>
                  {hero.secondaryCta.label}
                </Link>
              </div>
            </EditableReveal>
            <EditableReveal index={4}>
              <form action="/search" className="flex w-full max-w-lg overflow-hidden rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)]">
                <div className="flex flex-1 items-center gap-3 px-5">
                  <Search className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
                  <input
                    name="q"
                    placeholder={hero.searchPlaceholder}
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
                  />
                </div>
                <button className="shrink-0 bg-[var(--slot4-page-text)] px-6 text-sm font-semibold text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent)] hover:text-[var(--slot4-on-accent)]">
                  Search
                </button>
              </form>
            </EditableReveal>
          </div>
        </div>

        {coverImage ? (
          <EditableReveal index={5}>
            <div className="relative mt-16 overflow-hidden rounded-[1.5rem] bg-[var(--slot4-media-bg)]">
              <div className="aspect-[21/9] w-full">
                <img src={coverImage} alt={coverPost?.title || ''} className="h-full w-full object-cover" />
              </div>
              {coverPost ? (
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,18,16,0)_50%,rgba(14,18,16,0.75))]" />
              ) : null}
              {coverPost ? (
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                  <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                    {hero.featureCardBadge}
                  </p>
                  <h3 className="editable-display mt-3 line-clamp-2 max-w-3xl text-[1.75rem] leading-[1.02] text-[var(--slot4-cream)] sm:text-[2.5rem]">
                    {coverPost.title}
                  </h3>
                  <Link
                    href={postHref(primaryTask, coverPost, primaryRoute)}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--slot4-on-accent)]"
                  >
                    Open <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : null}
            </div>
          </EditableReveal>
        ) : null}
      </div>
    </section>
  )
}

/* ---------------------------- Trust / logos strip ---------------------- */
export function EditableTrustStrip() {
  const items = ['Local first', 'Curated shelf', 'Editorial voice', 'Verified details', 'No filler', 'Small on purpose']
  return (
    <section className="border-y border-[var(--editable-border)] bg-[var(--slot4-warm)]">
      <div className={`${dc.shell.section} flex flex-wrap items-center justify-center gap-x-12 gap-y-4 py-8`}>
        {items.map((item, i) => (
          <EditableReveal key={item} index={i} delayStep={40}>
            <span className="editable-mono text-[11px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
              {item}
            </span>
          </EditableReveal>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------- About -------------------------------- */
export function EditableHomeAbout() {
  const intro = pagesContent.home.intro
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <EditableReveal index={0}>
              <p className={dc.type.eyebrow}>{intro.badge}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className={`${dc.type.sectionTitle} mt-6`}>{intro.title}</h2>
            </EditableReveal>
            <EditableReveal index={2}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={intro.primaryLink.href} className={dc.button.primary}>
                  {intro.primaryLink.label} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href={intro.secondaryLink.href} className={dc.button.ghost}>
                  {intro.secondaryLink.label}
                </Link>
              </div>
            </EditableReveal>
          </div>
          <div className="space-y-6">
            {intro.paragraphs.map((p, i) => (
              <EditableReveal key={i} index={i + 3}>
                <p className="text-lg leading-[1.75] text-[var(--slot4-muted-text)]">{p}</p>
              </EditableReveal>
            ))}
            <EditableReveal index={intro.paragraphs.length + 3}>
              <ul className="mt-4 grid gap-3">
                {intro.sidePoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[15px] leading-7">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent)]">
                      <Check className="h-3 w-3 text-[var(--slot4-on-accent)]" />
                    </span>
                    <span className="text-[var(--slot4-page-text)]">{point}</span>
                  </li>
                ))}
              </ul>
            </EditableReveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Stats band ------------------------------ */
export function EditableStatsBand({ posts, timeSections }: HomeSectionProps) {
  const stats = pagesContent.home.stats
  // Try to derive one real number from post pool; fall back to the copy.
  const total = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).length
  const items: Array<{ value: string; label: string }> = stats.items.map((i) => ({ value: i.value, label: i.label }))
  if (total > 0) items[0] = { value: String(total), label: 'On the shelves' }
  return (
    <section className="bg-[var(--slot4-page-text)] text-[var(--slot4-cream)]">
      <div className={`${dc.shell.section} py-20 sm:py-24`}>
        <EditableReveal index={0}>
          <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">{stats.eyebrow}</p>
        </EditableReveal>
        <EditableReveal index={1}>
          <h2 className={`${dc.type.sectionTitle} mt-6 max-w-3xl`}>{stats.title}</h2>
        </EditableReveal>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <EditableReveal key={item.label} index={i + 2}>
              <div className="border-l border-white/20 pl-6">
                <p className="editable-display text-[3.5rem] leading-none text-[var(--slot4-accent)] sm:text-[4.5rem]">{item.value}</p>
                <p className="editable-mono mt-3 text-[11px] uppercase tracking-[0.28em] text-white/70">{item.label}</p>
              </div>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Value cards ----------------------------- */
export function EditableValueSection() {
  const value = pagesContent.home.value
  return (
    <section className="bg-[var(--slot4-warm)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{value.eyebrow}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h2 className={dc.type.sectionTitle}>{value.title}</h2>
          </EditableReveal>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {value.items.map((item, i) => (
            <EditableReveal key={item.title} index={i}>
              <article className={`h-full ${dc.surface.card} p-8`}>
                <span className="editable-display text-[3rem] leading-none text-[var(--slot4-accent)]">
                  0{i + 1}
                </span>
                <h3 className="editable-display mt-8 text-[1.5rem] leading-[1.05]">{item.title}</h3>
                <p className="mt-4 text-sm leading-6 text-[var(--slot4-muted-text)]">{item.description}</p>
              </article>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------- Directory showcase ------------------------- */
export function EditableDirectoryShowcase({ posts, timeSections }: HomeSectionProps) {
  const listingPool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).slice(0, 6)
  if (!listingPool.length) return null
  const [feature, ...rest] = listingPool
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <EditableReveal index={0}>
              <p className={dc.type.eyebrow}>{taskPageVoices.listing.eyebrow}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className={`${dc.type.sectionTitle} mt-6 max-w-2xl`}>Places worth visiting.</h2>
            </EditableReveal>
          </div>
          <EditableReveal index={2}>
            <Link href={listingRoute} className={dc.button.ghost}>
              Open the {getTaskDisplayLabel('listing')} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <EditableReveal index={3}>
            <Link
              href={postHref('listing', feature, listingRoute)}
              className={`group relative block overflow-hidden ${dc.surface.card}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={getEditablePostImage(feature)}
                  alt={feature.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-8">
                <p className={dc.type.eyebrowMuted}>{categoryOf(feature) || 'Featured place'}</p>
                <h3 className="editable-display mt-4 text-[2.5rem] leading-[1] sm:text-[3rem]">{feature.title}</h3>
                <p className="mt-4 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{getExcerpt(feature, 220)}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
                  Open the record <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </EditableReveal>

          <div className="grid gap-4">
            {rest.slice(0, 4).map((post, i) => (
              <EditableReveal key={post.id || post.slug} index={i + 4}>
                <Link
                  href={postHref('listing', post, listingRoute)}
                  className={`group flex gap-5 overflow-hidden ${dc.surface.card} p-4`}
                >
                  <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-[0.75rem] bg-[var(--slot4-media-bg)]">
                    <img
                      src={getEditablePostImage(post)}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="min-w-0 py-2">
                    <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                      {categoryOf(post) || 'Place'}
                    </p>
                    <h4 className="editable-display mt-2 line-clamp-2 text-[1.25rem] leading-[1.05]">{post.title}</h4>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--slot4-muted-text)]">{getExcerpt(post, 110)}</p>
                  </div>
                </Link>
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------- Journal showcase -------------------------- */
export function EditableJournalShowcase({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).slice(0, 6)
  if (!pool.length) return null
  return (
    <section className="bg-[var(--slot4-warm)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <EditableReveal index={0}>
              <p className={dc.type.eyebrow}>{taskPageVoices.article.eyebrow}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className={`${dc.type.sectionTitle} mt-6 max-w-2xl`}>Fresh from {getTaskDisplayLabel('article')}.</h2>
            </EditableReveal>
          </div>
          <EditableReveal index={2}>
            <Link href={articleRoute} className={dc.button.ghost}>
              Open the Journal <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {pool.slice(0, 6).map((post, i) => (
            <EditableReveal key={post.id || post.slug} index={i}>
              <Link
                href={postHref('article', post, articleRoute)}
                className="group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1rem] bg-[var(--slot4-media-bg)]">
                  <img
                    src={getEditablePostImage(post)}
                    alt={post.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-cream)] px-3 py-1 text-[10px] editable-mono uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
                    {categoryOf(post) || 'Story'}
                  </span>
                </div>
                <h3 className="editable-display mt-6 line-clamp-2 text-[1.75rem] leading-[1.05]">
                  {post.title}
                </h3>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--slot4-muted-text)]">
                  {getExcerpt(post, 160)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                  Keep reading <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Process --------------------------------- */
export function EditableProcessSteps() {
  const process = pagesContent.home.process
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{process.eyebrow}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h2 className={dc.type.sectionTitle}>{process.title}</h2>
          </EditableReveal>
        </div>
        <div className="mt-16 grid gap-6 lg:grid-cols-4">
          {process.steps.map((step, i) => (
            <EditableReveal key={step.number} index={i}>
              <article className={`h-full ${dc.surface.plate} p-8`}>
                <p className="editable-mono text-[11px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">Step {step.number}</p>
                <h3 className="editable-display mt-6 text-[1.75rem] leading-[1.05]">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{step.body}</p>
              </article>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------- Time-based discovery sections -------------------- */
const sectionCopy: Record<string, { eyebrow: string; title: string }> = {
  spotlight: { eyebrow: 'Fresh this week', title: 'New on the shelves' },
  browse: { eyebrow: 'This month', title: 'Kept getting opened' },
  index: { eyebrow: 'From the archive', title: 'Worth another look' },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((s) => s.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, idx) => {
        const copy = sectionCopy[section.key] || { eyebrow: 'Discover', title: 'More to open' }
        const bg = idx % 2 === 0 ? 'bg-[var(--slot4-page-bg)]' : 'bg-[var(--slot4-warm)]'
        return (
          <section key={section.key} className={bg}>
            <div className={`${dc.shell.section} ${dc.shell.sectionYTight}`}>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <EditableReveal index={0}>
                    <p className={dc.type.eyebrow}>{copy.eyebrow}</p>
                  </EditableReveal>
                  <EditableReveal index={1}>
                    <h2 className={`${dc.type.subTitle} mt-4`}>{copy.title}</h2>
                  </EditableReveal>
                </div>
                <EditableReveal index={2}>
                  <Link href={section.href || primaryRoute} className={dc.button.ghost}>
                    {globalContent.commonLabels.viewAll} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </EditableReveal>
              </div>
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {section.posts.slice(0, 8).map((post, i) => (
                  <EditableReveal key={post.id || post.slug} index={i}>
                    <Link
                      href={postHref(primaryTask, post, primaryRoute)}
                      className={`group block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)]">
                        <img
                          src={getEditablePostImage(post)}
                          alt={post.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-5">
                        <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                          {categoryOf(post) || 'Fresh'}
                        </p>
                        <h3 className="editable-display mt-3 line-clamp-2 text-[1.375rem] leading-[1.05]">{post.title}</h3>
                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getExcerpt(post, 110)}</p>
                      </div>
                    </Link>
                  </EditableReveal>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* ---------------------------------- FAQ --------------------------------- */
export function EditableFaqSection() {
  const faq = pagesContent.home.faq
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <EditableReveal index={0}>
              <p className={dc.type.eyebrow}>{faq.eyebrow}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className={`${dc.type.sectionTitle} mt-6`}>{faq.title}</h2>
            </EditableReveal>
          </div>
          <div className="divide-y divide-[var(--editable-border)]">
            {faq.items.map((item, i) => (
              <EditableReveal key={item.q} index={i} as="div">
                <details className="group py-6">
                  <summary className="editable-display flex cursor-pointer list-none items-start justify-between gap-4 text-[1.5rem] leading-[1.1]">
                    <span>{item.q}</span>
                    <span className="editable-display mt-2 text-[var(--slot4-accent)] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{item.a}</p>
                </details>
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------- Home CTA (yellow band) ---------------------- */
export function EditableHomeCta() {
  const cta = pagesContent.home.cta
  return (
    <section className="bg-[var(--slot4-accent)] text-[var(--slot4-on-accent)]">
      <div className={`${dc.shell.section} py-24 sm:py-32`}>
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <EditableReveal index={0}>
            <h2 className="editable-display text-[3rem] leading-[0.95] sm:text-[4.5rem] lg:text-[5.5rem]">
              {cta.title}
            </h2>
          </EditableReveal>
          <div>
            <EditableReveal index={1}>
              <p className="max-w-md text-lg leading-[1.7]">{cta.description}</p>
            </EditableReveal>
            <EditableReveal index={2}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={cta.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-cream)] transition hover:opacity-90"
                >
                  {cta.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={cta.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-on-accent)] px-7 py-3.5 text-sm font-semibold transition hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-cream)]"
                >
                  {cta.secondaryCta.label}
                </Link>
              </div>
            </EditableReveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Kept exports (backwards compat for other pages) ------- */
export const EditableMagazineSplit = EditableJournalShowcase
export const EditableStoryRail = EditableDirectoryShowcase
