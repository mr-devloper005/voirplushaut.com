'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { MessageSquare, Search as SearchIcon } from 'lucide-react'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { getTaskDisplayLabel } from '@/editable/content/task-pages.content'

type StoredComment = {
  id: string
  name: string
  email?: string
  comment: string
  createdAt: string
  postTitle?: string
  postSlug?: string
}

const COMMENTS_PER_PAGE = 8
const COMMENT_KEY_PREFIX = 'slot4:article-comments:'

const formatDate = (value: string) => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return 'Just now'
  }
}

const readCommentsFromStorage = (): StoredComment[] => {
  const items: StoredComment[] = []
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key?.startsWith(COMMENT_KEY_PREFIX)) continue
    const postSlug = key.replace(COMMENT_KEY_PREFIX, '')
    try {
      const parsed = JSON.parse(window.localStorage.getItem(key) || '[]')
      if (!Array.isArray(parsed)) continue
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue
        if (typeof item.name !== 'string' || typeof item.comment !== 'string') continue
        items.push({
          id: typeof item.id === 'string' ? item.id : `${postSlug}-${items.length}`,
          name: item.name,
          email: typeof item.email === 'string' ? item.email : undefined,
          comment: item.comment,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
          postTitle: typeof item.articleTitle === 'string' ? item.articleTitle : undefined,
          postSlug: typeof item.articleSlug === 'string' ? item.articleSlug : postSlug,
        })
      }
    } catch {}
  }
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export default function CommentsPage() {
  const [comments, setComments] = useState<StoredComment[]>([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const journalLabel = getTaskDisplayLabel('article')

  useEffect(() => {
    setComments(readCommentsFromStorage())
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return comments
    return comments.filter((item) =>
      [item.name, item.email, item.comment, item.postTitle, item.postSlug]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [comments, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / COMMENTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * COMMENTS_PER_PAGE, currentPage * COMMENTS_PER_PAGE)

  const refresh = () => {
    setComments(readCommentsFromStorage())
    setPage(1)
  }

  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-20`}>
          <EditableReveal index={0}>
            <p className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
              <MessageSquare className="h-4 w-4" /> Comments saved locally
            </p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className={`${dc.type.heroTitle} mt-8 max-w-4xl`}>Local comments</h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-8 max-w-2xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
              Every note you have left on a piece from the {journalLabel} sits in this browser — nothing leaves the device.
            </p>
          </EditableReveal>

          <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative w-full sm:max-w-md">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                placeholder="Search notes…"
                className="h-12 w-full rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] pl-11 pr-5 text-sm outline-none"
              />
            </label>
            <div className="flex items-center gap-3 text-sm text-[var(--slot4-muted-text)]">
              <span className="editable-mono text-[10px] uppercase tracking-[0.22em]">
                {filtered.length} note{filtered.length === 1 ? '' : 's'}
              </span>
              <button type="button" className={dc.button.ghost} onClick={refresh}>Refresh</button>
            </div>
          </div>

          {visible.length ? (
            <div className="mt-10 grid gap-4">
              {visible.map((item, i) => (
                <EditableReveal key={`${item.postSlug}-${item.id}`} index={i}>
                  <article className={`${dc.surface.card} p-6`}>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="editable-mono mt-1 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                      {item.postSlug ? (
                        <Link href={`/article/${item.postSlug}`} className="text-sm font-semibold underline underline-offset-4 decoration-[var(--slot4-accent)]">
                          Open the piece
                        </Link>
                      ) : null}
                    </div>
                    {item.postTitle ? <p className="editable-display mt-4 text-[1.25rem] leading-[1.1]">{item.postTitle}</p> : null}
                    <p className="mt-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{item.comment}</p>
                  </article>
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className={`mt-10 ${dc.surface.soft} p-10 text-center`}>
              <h2 className="editable-display text-[2rem] leading-[1]">No notes yet</h2>
              <p className="mt-4 text-sm text-[var(--slot4-muted-text)]">
                Add a note on any piece in the {journalLabel} — it will appear here.
              </p>
            </div>
          )}

          {filtered.length > COMMENTS_PER_PAGE ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button type="button" className={dc.button.ghost} disabled={currentPage <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))}>
                  Previous
                </button>
                <button type="button" className={dc.button.ghost} disabled={currentPage >= totalPages} onClick={() => setPage((v) => Math.min(totalPages, v + 1))}>
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}
