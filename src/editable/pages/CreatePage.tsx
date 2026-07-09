'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, FileText, ImageIcon, Lock, PlusCircle, Send, Sparkles } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { getTaskDisplayLabel } from '@/editable/content/task-pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Sparkles,
  classified: PlusCircle,
  image: ImageIcon,
  profile: Sparkles,
  pdf: FileText,
  sbm: ArrowUpRight,
}

const fieldClass =
  'w-full rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-5 py-3 text-sm text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-soft-muted-text)] focus:border-[var(--slot4-page-text)]'
const textareaClass =
  'w-full rounded-[1rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-5 py-4 text-sm text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-soft-muted-text)] focus:border-[var(--slot4-page-text)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((t) => t.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTask = enabledTasks.find((t) => t.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="bg-[var(--slot4-warm)]">
          <section className={`${dc.shell.section} grid min-h-[calc(100vh-12rem)] items-center gap-14 py-20 lg:grid-cols-[0.9fr_1.1fr]`}>
            <EditableReveal index={0}>
              <div className={`${dc.surface.card} flex aspect-square items-center justify-center bg-[var(--slot4-page-text)] text-[var(--slot4-cream)]`}>
                <Lock className="h-24 w-24 opacity-70" />
              </div>
            </EditableReveal>
            <div>
              <EditableReveal index={1}>
                <p className={dc.type.eyebrow}>{pagesContent.create.locked.badge}</p>
              </EditableReveal>
              <EditableReveal index={2}>
                <h1 className={`${dc.type.heroTitle} mt-8 max-w-xl`}>{pagesContent.create.locked.title}</h1>
              </EditableReveal>
              <EditableReveal index={3}>
                <p className="mt-8 max-w-xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
                  {pagesContent.create.locked.description}
                </p>
              </EditableReveal>
              <EditableReveal index={4}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/login" className={dc.button.primary}>Sign in <ArrowUpRight className="h-4 w-4" /></Link>
                  <Link href="/signup" className={dc.button.secondary}>Get started</Link>
                </div>
              </EditableReveal>
            </div>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-20`}>
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{pagesContent.create.hero.badge}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className={`${dc.type.heroTitle} mt-8 max-w-4xl`}>{pagesContent.create.hero.title}</h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-8 max-w-3xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
              {pagesContent.create.hero.description}
            </p>
          </EditableReveal>

          <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <aside>
              <p className={dc.type.eyebrowMuted}>Choose the shelf</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {enabledTasks.map((item, i) => {
                  const Icon = taskIcon[item.key] || FileText
                  const active = item.key === task
                  return (
                    <EditableReveal key={item.key} index={i}>
                      <button
                        type="button"
                        onClick={() => setTask(item.key as TaskKey)}
                        className={`w-full rounded-[1rem] border p-5 text-left transition ${
                          active
                            ? 'border-[var(--slot4-page-text)] bg-[var(--slot4-page-text)] text-[var(--slot4-cream)]'
                            : 'border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] hover:border-[var(--slot4-page-text)]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="editable-display mt-4 block text-[1.5rem] leading-[1.05]">
                          {getTaskDisplayLabel(item.key as TaskKey)}
                        </span>
                        <span className={`mt-2 block text-xs ${active ? 'opacity-80' : 'text-[var(--slot4-muted-text)]'}`}>
                          {item.description}
                        </span>
                      </button>
                    </EditableReveal>
                  )
                })}
              </div>
            </aside>

            <EditableReveal index={0}>
              <form onSubmit={submit} className={`${dc.surface.card} p-8 sm:p-10`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className={dc.type.eyebrowMuted}>New submission</p>
                    <h2 className="editable-display mt-3 text-[2rem] leading-[1]">
                      Send to {activeTask ? getTaskDisplayLabel(activeTask.key as TaskKey) : 'the shelf'}
                    </h2>
                  </div>
                  <span className="editable-mono rounded-full border border-[var(--editable-border)] px-4 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                    {session.name}
                  </span>
                </div>

                <div className="mt-8 grid gap-4">
                  <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
                    <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Website or source URL" />
                  </div>
                  <input className={fieldClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="Cover image URL" />
                  <textarea className={`${textareaClass} min-h-24`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary" required />
                  <textarea className={`${textareaClass} min-h-48`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Main copy, details, notes, or full description" required />
                </div>

                {created ? (
                  <div className="mt-6 flex items-center gap-2 rounded-[1rem] border border-[var(--slot4-accent)] bg-[var(--slot4-accent-soft)] px-5 py-4 text-sm font-semibold text-[var(--slot4-page-text)]">
                    <CheckCircle2 className="h-5 w-5" /> {pagesContent.create.successTitle}
                  </div>
                ) : null}

                <button type="submit" className={`${dc.button.primary} mt-6 w-full`}>
                  <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
                </button>
              </form>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
