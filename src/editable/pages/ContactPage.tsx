'use client'

import { Building2, FileText, Image as ImageIcon, Mail, MapPin, Phone, Sparkles, Bookmark } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { getFactoryState } from '@/design/factory/get-factory-state'
import { getProductKind } from '@/design/factory/get-product-kind'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

function getLanes(kind: ReturnType<typeof getProductKind>) {
  if (kind === 'directory') {
    return [
      { icon: Building2, title: 'Add a place', body: 'Submit a business, verify the details, and we handle the rest.' },
      { icon: MapPin, title: 'Fix a listing', body: 'Hours changed? Wrong address? Send a nudge and we correct it.' },
      { icon: Phone, title: 'Partnerships', body: 'Bulk publishing, sponsorships, and neighbourhood collaborations.' },
    ]
  }
  if (kind === 'editorial') {
    return [
      { icon: FileText, title: 'Pitch a story', body: 'Long-form ideas, city guides, and quiet columns welcome.' },
      { icon: Mail, title: 'Newsletter', body: 'Sponsorships, cross-posts, and issue-level campaigns.' },
      { icon: Sparkles, title: 'Contributors', body: 'Get help with voice, formatting, and workflow.' },
    ]
  }
  if (kind === 'visual') {
    return [
      { icon: ImageIcon, title: 'Portfolio drops', body: 'Feature galleries, creator spotlights, seasonal shoots.' },
      { icon: Sparkles, title: 'Licensing', body: 'Usage rights and commercial requests.' },
      { icon: Mail, title: 'Media kits', body: 'Decks, features, and placement notes.' },
    ]
  }
  return [
    { icon: Bookmark, title: 'Suggest a link', body: 'Send a resource for the shelf — we curate before we add.' },
    { icon: Mail, title: 'Collaborations', body: 'Curated collections and reference partnerships.' },
    { icon: Sparkles, title: 'Curator help', body: 'Board layout, tagging, and structure notes.' },
  ]
}

export default function ContactPage() {
  const { recipe } = getFactoryState()
  const productKind = getProductKind(recipe)
  const lanes = getLanes(productKind)

  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-24 sm:py-28`}>
          <EditableReveal index={0}>
            <p className={dc.type.eyebrow}>{pagesContent.contact.eyebrow}</p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className={`${dc.type.heroTitle} mt-8 max-w-4xl`}>{pagesContent.contact.title}</h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-8 max-w-3xl text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
              {pagesContent.contact.description}
            </p>
          </EditableReveal>
        </section>

        <section className={`${dc.shell.section} pb-24`}>
          <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="space-y-4">
              {lanes.map((lane, i) => (
                <EditableReveal key={lane.title} index={i}>
                  <div className={`${dc.surface.soft} p-6`}>
                    <lane.icon className="h-5 w-5 text-[var(--slot4-accent)]" />
                    <h2 className="editable-display mt-5 text-[1.5rem] leading-[1.05]">{lane.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{lane.body}</p>
                  </div>
                </EditableReveal>
              ))}
            </div>

            <EditableReveal index={0}>
              <div className={`${dc.surface.card} p-8 sm:p-10`}>
                <h2 className="editable-display text-[2rem] leading-[1]">{pagesContent.contact.formTitle}</h2>
                <EditableContactLeadForm />
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
