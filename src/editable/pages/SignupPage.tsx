import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Get started', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-warm)]">
        <section className={`${dc.shell.section} grid min-h-[calc(100vh-12rem)] items-center gap-16 py-20 lg:grid-cols-[0.9fr_1fr]`}>
          <EditableReveal index={0}>
            <div className={`${dc.surface.card} p-8 sm:p-10`}>
              <h1 className="editable-display text-[2rem] leading-[1]">{pagesContent.auth.signup.formTitle}</h1>
              <EditableLocalSignupForm />
              <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">
                Already registered? <Link href="/login" className="font-semibold text-[var(--slot4-page-text)] underline underline-offset-4 decoration-[var(--slot4-accent)]">{pagesContent.auth.signup.loginCta}</Link>
              </p>
            </div>
          </EditableReveal>
          <div>
            <EditableReveal index={1}>
              <p className={dc.type.eyebrow}>{pagesContent.auth.signup.badge}</p>
            </EditableReveal>
            <EditableReveal index={2}>
              <h2 className={`${dc.type.heroTitle} mt-8 max-w-xl`}>{pagesContent.auth.signup.title}</h2>
            </EditableReveal>
            <EditableReveal index={3}>
              <p className="mt-8 max-w-lg text-lg leading-[1.7] text-[var(--slot4-muted-text)]">
                {pagesContent.auth.signup.description}
              </p>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
