import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    post?.summary ||
    ''
  const clean = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return clean.length > limit ? `${clean.slice(0, limit).trim()}…` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

// -------- Editorial hero feature (used on home) --------
export function EditorialFeatureCard({
  post,
  href,
  label = 'In focus',
}: {
  post: SitePost
  href: string
  label?: string
}) {
  return (
    <Link href={href} className={`group relative block overflow-hidden ${dc.surface.dark}`}>
      <div className="relative min-h-[520px] p-8 sm:p-10 lg:min-h-[640px]">
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,18,16,0.05),rgba(14,18,16,0.85))]" />
        <div className="relative z-10 flex h-full min-h-[440px] flex-col justify-end lg:min-h-[560px]">
          <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">{label}</span>
          <h3 className="editable-display mt-6 max-w-3xl text-[3rem] leading-[0.92] sm:text-[4.5rem] lg:text-[5.5rem]">
            {post.title}
          </h3>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">{getEditableExcerpt(post, 210)}</p>
          <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 py-3 text-sm font-semibold text-[var(--slot4-on-accent)]">
            Open <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

// -------- Rail card (horizontal scroller) --------
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group ${dc.layout.minRailCard} block ${dc.surface.card} ${dc.motion.lift}`}>
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className={`absolute inset-0 h-full w-full object-cover ${dc.motion.zoom}`}
        />
        <span className={`absolute left-4 top-4 ${dc.badge.accentPill}`}>
          No.{String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-6">
        <p className={dc.type.eyebrowMuted}>{getEditableCategory(post)}</p>
        <h3 className="editable-display mt-3 line-clamp-2 text-[1.75rem] leading-[1.02]">{post.title}</h3>
        <p className={`mt-3 line-clamp-3 text-sm leading-6 ${pal.mutedText}`}>{getEditableExcerpt(post, 130)}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
          Keep reading <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

// -------- Compact list card (index rows) --------
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group block ${dc.surface.soft} p-6 ${dc.motion.lift}`}>
      <div className="flex items-start gap-5">
        <span className="editable-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--editable-border)] text-2xl leading-none">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <p className={dc.type.eyebrowMuted}>{getEditableCategory(post)}</p>
          <h3 className="editable-display mt-2 line-clamp-2 text-[1.5rem] leading-[1.05]">{post.title}</h3>
          <p className={`mt-2 line-clamp-2 text-sm leading-6 ${pal.mutedText}`}>{getEditableExcerpt(post, 120)}</p>
        </div>
      </div>
    </Link>
  )
}

// -------- Editorial list card (article list rows) --------
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className={`group grid min-w-0 gap-6 overflow-hidden ${dc.surface.card} p-4 ${dc.motion.lift} sm:grid-cols-[280px_minmax(0,1fr)] sm:p-5`}
    >
      <div className={`${dc.media.frame} aspect-[4/3] sm:min-h-[220px]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className={`absolute inset-0 h-full w-full object-cover ${dc.motion.zoom}`}
        />
      </div>
      <div className="min-w-0 p-2 sm:py-5 sm:pr-6">
        <p className={dc.type.eyebrowMuted}>No.{String(index + 1).padStart(2, '0')} · {getEditableCategory(post)}</p>
        <h2 className="editable-display mt-4 line-clamp-3 text-[2rem] leading-[1] sm:text-[2.5rem]">{post.title}</h2>
        <p className={`mt-4 line-clamp-3 text-[15px] leading-7 ${pal.mutedText}`}>{getEditableExcerpt(post, 200)}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
          Read the piece <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
