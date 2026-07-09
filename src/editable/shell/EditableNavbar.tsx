'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bookmark, Instagram, LogIn, LogOut, Menu, PlusCircle, Search, Twitter,
  UserPlus, X,
} from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Premium two-tier navbar.

  Row 1 — thin dark meta strip:
    · pulsing live dot + "Live" label
    · one-line rotating status
    · social micro-icons + dismiss X

  Row 2 — main nav (shrinks on scroll):
    · brand mark w/ mono sub-line
    · animated-underline centered nav (About + Contact only — no task links)
    · expand-in-place search (icon → inline input)
    · saved counter chip (reads slot4:saved-posts)
    · pill sign-in / signup / submit / avatar + logout
    · gold hairline underneath the whole row

  Mobile drawer is full-viewport, Anton oversized links.
*/

const STATIC_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const

function useSavedCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const read = () => {
      try {
        const raw = JSON.parse(window.localStorage.getItem('slot4:saved-posts') || '{}')
        setCount(Object.keys(raw && typeof raw === 'object' ? raw : {}).length)
      } catch {
        setCount(0)
      }
    }
    read()
    window.addEventListener('storage', read)
    window.addEventListener('slot4-share-change', read)
    return () => {
      window.removeEventListener('storage', read)
      window.removeEventListener('slot4-share-change', read)
    }
  }, [])
  return count
}

function useScrollShrink(threshold = 40) {
  const [shrunk, setShrunk] = useState(false)
  useEffect(() => {
    const on = () => setShrunk(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return shrunk
}

export function EditableNavbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [announceDismissed, setAnnounceDismissed] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const { session, logout } = useEditableLocalAuthSession()
  const shrunk = useScrollShrink()
  const savedCount = useSavedCount()

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  const sessionInitial = (session?.name || session?.email || 'M').trim()[0]?.toUpperCase() || 'M'
  const showAnnounce = !announceDismissed && !shrunk

  return (
    <header className="sticky top-0 z-50">
      {/* Row 1 — meta / announcement strip */}
      <div
        className={`overflow-hidden bg-[var(--slot4-page-text)] text-[var(--slot4-cream)] transition-[max-height,opacity] duration-500 ${
          showAnnounce ? 'max-h-12 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] items-center gap-4 px-5 py-2.5 sm:px-8 lg:px-12">
          <span className="editable-mono flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--slot4-accent)] opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--slot4-accent)]" />
            </span>
            Live
          </span>
          <span className="editable-mono hidden flex-1 truncate text-center text-[10px] uppercase tracking-[0.28em] text-white/60 md:block">
            New reads land in the Journal each week · Directory verified daily
          </span>
          <div className="hidden items-center gap-3 sm:flex">
            
            <span className="h-3 w-px bg-white/20" />
          </div>
          <button
            type="button"
            onClick={() => setAnnounceDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-white/60 transition hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2 — main navigation */}
      <div
        className={`relative border-b border-[var(--editable-border)] bg-[var(--editable-nav-bg)]/95 backdrop-blur transition-[height,box-shadow] duration-500 ${
          shrunk ? 'shadow-[0_4px_18px_rgba(14,18,16,0.05)]' : ''
        }`}
      >
        <nav
          className={`mx-auto flex w-full max-w-[var(--editable-container)] items-center gap-6 px-5 transition-[height] duration-500 sm:px-8 lg:px-12 ${
            shrunk ? 'h-[64px]' : 'h-[84px]'
          }`}
        >
          {/* Brand */}
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <span
              className={`relative flex items-center justify-center rounded-full bg-[var(--slot4-accent)] transition-all duration-500 ${
                shrunk ? 'h-9 w-9' : 'h-11 w-11'
              }`}
            >
              <img
                src="/favicon.png?v=20260413"
                alt={SITE_CONFIG.name}
                className={`object-contain transition-all duration-500 ${shrunk ? 'h-7 w-7' : 'h-9 w-9'}`}
              />
            </span>
            <div className="hidden flex-col leading-none sm:flex">
              <span
                className={`editable-display truncate text-[var(--slot4-page-text)] transition-all duration-500 ${
                  shrunk ? 'text-xl' : 'text-2xl'
                }`}
              >
                {SITE_CONFIG.name}
              </span>
              <span className="editable-mono mt-1 text-[9px] uppercase tracking-[0.32em] text-[var(--slot4-muted-text)]">
              
              </span>
            </div>
          </Link>

          <span className="hidden h-8 w-px bg-[var(--editable-border)] lg:block" />

          {/* Center nav with animated underline */}
          <div className="hidden items-center gap-8 lg:flex">
            {STATIC_LINKS.map((item) => {
              const active = isActive(item.href)
              return (
                <Link key={item.href} href={item.href} className="group relative py-2">
                  <span
                    className={`editable-mono text-[12px] uppercase tracking-[0.24em] transition ${
                      active
                        ? 'text-[var(--slot4-page-text)]'
                        : 'text-[var(--slot4-muted-text)] group-hover:text-[var(--slot4-page-text)]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`absolute -bottom-0.5 left-0 h-[2px] bg-[var(--slot4-accent)] transition-all duration-500 ${
                      active ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              )
            })}
          </div>

          {/* Right cluster */}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {/* Expand-in-place search */}
            <div className="hidden items-center sm:flex">
              {searchOpen ? (
                <form
                  action="/search"
                  onSubmit={() => setSearchOpen(false)}
                  className="flex w-64 items-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-[var(--slot4-surface-bg)] pl-4 pr-1"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-[var(--slot4-page-text)]" />
                  <input
                    ref={searchInputRef}
                    name="q"
                    placeholder="Search a place, a topic…"
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-page-text)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-page-text)]"
                >
                  <Search className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Saved counter chip */}
           

            {/* Auth cluster */}
            {session ? (
              <>
                <Link
                  href="/create"
                  className="hidden items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-5 py-2.5 text-[13px] font-semibold text-[var(--slot4-on-accent)] transition hover:brightness-95 sm:inline-flex"
                >
                  <PlusCircle className="h-4 w-4" /> Submit
                </Link>
                <div className="hidden items-center gap-2 sm:flex">
                  <span
                    className="editable-display flex h-10 w-10 items-center justify-center rounded-full bg-[var(--slot4-page-text)] text-[15px] leading-none text-[var(--slot4-cream)]"
                    title={session.name || session.email}
                  >
                    {sessionInitial}
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Sign out"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-muted-text)] transition hover:border-[var(--slot4-page-text)] hover:text-[var(--slot4-page-text)]"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden items-center gap-2 rounded-full border border-[var(--editable-border)] px-4 py-2.5 text-[13px] font-semibold text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-page-text)] sm:inline-flex"
                >
                  <LogIn className="h-4 w-4" /> Sign in
                </Link>
                <Link
                  href="/signup"
                  className="hidden items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-5 py-2.5 text-[13px] font-semibold text-[var(--slot4-on-accent)] transition hover:brightness-95 sm:inline-flex"
                >
                  <UserPlus className="h-4 w-4" /> Get started
                </Link>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-page-text)] lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Gold hairline under the nav */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-px w-full max-w-[var(--editable-container)] bg-[linear-gradient(90deg,transparent_0%,var(--slot4-accent)_50%,transparent_100%)] opacity-50" />
      </div>

      {/* Full-viewport mobile drawer */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-[var(--slot4-page-bg)] transition-all duration-500 lg:hidden ${
          menuOpen ? 'top-[64px] opacity-100' : 'pointer-events-none top-full opacity-0'
        }`}
      >
        <div className="mx-auto flex min-h-full w-full max-w-[var(--editable-container)] flex-col gap-10 px-5 py-10 sm:px-8">
          <form
            action="/search"
            onSubmit={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-full border border-[var(--slot4-page-text)] bg-[var(--slot4-surface-bg)] px-5"
          >
            <Search className="h-4 w-4 shrink-0" />
            <input
              name="q"
              placeholder="Search a place, a topic, a story…"
              className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
            />
          </form>

          <nav className="grid gap-1">
            {STATIC_LINKS.map((item, index) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`editable-display group flex items-center justify-between border-b border-[var(--editable-border)] py-6 text-[3rem] leading-none transition ${
                    active ? 'text-[var(--slot4-accent)]' : 'text-[var(--slot4-page-text)] hover:text-[var(--slot4-accent)]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]">
                    0{index + 1}
                  </span>
                </Link>
              )
            })}
          </nav>

          <div className="flex flex-wrap gap-3">
            {session ? (
              <>
                <Link
                  href="/create"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 py-3.5 text-sm font-semibold text-[var(--slot4-on-accent)]"
                >
                  <PlusCircle className="h-4 w-4" /> Submit
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMenuOpen(false)
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] px-6 py-3.5 text-sm font-semibold text-[var(--slot4-page-text)]"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] px-6 py-3.5 text-sm font-semibold text-[var(--slot4-page-text)]"
                >
                  <LogIn className="h-4 w-4" /> Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 py-3.5 text-sm font-semibold text-[var(--slot4-on-accent)]"
                >
                  <UserPlus className="h-4 w-4" /> Get started
                </Link>
              </>
            )}
          </div>

          <div className="mt-auto border-t border-[var(--editable-border)] pt-8">
            <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]">
              Two shelves · one calm home
            </p>
            <p className="editable-display mt-4 text-[2rem] leading-[1.02] text-[var(--slot4-page-text)]">
              {SITE_CONFIG.name}
            </p>
            <div className="mt-6 flex items-center gap-4 text-[var(--slot4-muted-text)]">
              <Link href="#" aria-label="Instagram" className="transition hover:text-[var(--slot4-page-text)]">
                <Instagram className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Twitter" className="transition hover:text-[var(--slot4-page-text)]">
                <Twitter className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
