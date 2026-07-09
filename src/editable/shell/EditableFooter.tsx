'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Acilav-style footer.
  Big dark band with a large brand mark, a CTA strip, multi-column links,
  social row, and a bottom rule. Uses renamed task labels under Discover.
*/
export function EditableFooter() {
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()
  const cta = globalContent.footer.ctaStrip

  return (
    <footer className="bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      {/* CTA strip */}
      <section className="border-b border-white/10">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <h2 className="editable-display max-w-3xl text-[3rem] leading-[0.95] sm:text-[4.5rem]">
            {cta.headline}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={cta.primary.href}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-on-accent)] transition hover:brightness-95"
            >
              {cta.primary.label} <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={cta.secondary.href}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-[var(--slot4-cream)] transition hover:bg-white/10"
            >
              {cta.secondary.label}
            </Link>
          </div>
        </div>
      </section>

      {/* Columns */}
      <div className="mx-auto grid w-full max-w-[var(--editable-container)] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-12">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center  bg-[var(--slot4-accent)]">
              <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-10 w-10 object-contain" />
            </span>
            <span className="editable-display text-3xl leading-none">{SITE_CONFIG.name}</span>
          </Link>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
            {globalContent.footer.description}
          </p>
          
        </div>

        {globalContent.footer.columns.map((col) => (
          <div key={col.title}>
            <h3 className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
              {col.title}
            </h3>
            <ul className="mt-6 grid gap-3">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-white/80 transition hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
              {col.title === 'Account' && session ? (
                <li>
                  <button
                    type="button"
                    onClick={logout}
                    className="text-left text-sm font-medium text-white/80 transition hover:text-white"
                  >
                    Sign out
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        ))}
      </div>

      {/* Massive display mark */}
      <div className="mx-auto w-full max-w-[var(--editable-container)] overflow-hidden px-5 pb-4 sm:px-8 lg:px-12">
        <p className="editable-display leading-none tracking-tight text-white/8 text-[clamp(3rem,20vw,18rem)]" style={{ color: 'rgba(255,252,245,0.06)' }}>
          {SITE_CONFIG.name}
        </p>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start justify-between gap-4 px-5 py-8 text-xs text-white/55 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <p>© {year} {SITE_CONFIG.name}. {globalContent.footer.bottomNote}</p>
          <p className="editable-mono uppercase tracking-[0.22em]">{globalContent.footer.tagline}</p>
        </div>
      </div>
    </footer>
  )
}
