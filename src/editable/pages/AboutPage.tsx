import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getTaskDisplayLabel } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-24 sm:py-32`}>
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{pagesContent.about.badge}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className={`${dc.type.heroTitle} mt-8 max-w-5xl`}>
              About {SITE_CONFIG.name}.
            </h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-8 max-w-3xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
              {pagesContent.about.description}
            </p>
          </EditableReveal>
        </section>

        <section className="bg-[var(--slot4-warm)]">
          <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
            <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
              <EditableReveal index={0}>
                <h2 className={dc.type.sectionTitle}>Two shelves, one calm home.</h2>
              </EditableReveal>
              <div className="space-y-6">
                {pagesContent.about.paragraphs.map((p, i) => (
                  <EditableReveal key={i} index={i + 1}>
                    <p className="text-lg leading-[1.75] text-[var(--slot4-muted-text)]">{p}</p>
                  </EditableReveal>
                ))}
                <EditableReveal index={pagesContent.about.paragraphs.length + 1}>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href="/listing" className={dc.button.primary}>
                      Open the {getTaskDisplayLabel('listing')} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link href="/article" className={dc.button.secondary}>
                      Open the {getTaskDisplayLabel('article')}
                    </Link>
                  </div>
                </EditableReveal>
              </div>
            </div>
          </div>
        </section>

        <section className={`${dc.shell.section} ${dc.shell.sectionY}`}>
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>What we care about</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h2 className={`${dc.type.sectionTitle} mt-6`}>Fewer things, better told.</h2>
          </EditableReveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pagesContent.about.values.map((v, i) => (
              <EditableReveal key={v.title} index={i}>
                <article className={`${dc.surface.card} p-8 h-full`}>
                  <span className="editable-display text-[3rem] leading-none text-[var(--slot4-accent)]">
                    0{i + 1}
                  </span>
                  <h3 className="editable-display mt-8 text-[1.75rem] leading-[1.05]">{v.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[var(--slot4-muted-text)]">{v.description}</p>
                </article>
              </EditableReveal>
            ))}
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
