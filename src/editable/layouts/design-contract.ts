import type { CSSProperties } from 'react'

/*
  Acilav reference — warm cream page, gold accent, near-black ink.
  Anton display + Inter body. Pill buttons, soft-cream cards with hairline
  borders. Aggressive vertical rhythm on section padding.
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#fffcf5',
  '--slot4-page-text': '#0e1210',
  '--slot4-panel-bg': '#fff7e8',
  '--slot4-surface-bg': '#fffcf7',
  '--slot4-muted-text': '#5c5c5c',
  '--slot4-soft-muted-text': '#8c8a83',
  '--slot4-accent': '#ffc552',
  '--slot4-accent-fill': '#ffc552',
  '--slot4-accent-soft': '#fff3cc',
  '--slot4-accent-ink': '#0e1210',
  '--slot4-on-accent': '#0e1210',
  '--slot4-dark-bg': '#0e1210',
  '--slot4-dark-text': '#fffcf5',
  '--slot4-media-bg': '#efebe5',
  '--slot4-cream': '#fffcf5',
  '--slot4-warm': '#fff9e5',
  '--slot4-lavender': '#efebe5',
  '--slot4-gray': '#f2ede4',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#fffcf5',
  '--editable-page-text': '#0e1210',
  '--editable-container': '82.5rem',
  '--editable-border': '#e5e2d9',
  '--editable-line-strong': '#cecac2',
  '--editable-nav-bg': '#fffcf5',
  '--editable-nav-text': '#0e1210',
  '--editable-nav-active': '#0e1210',
  '--editable-nav-active-text': '#ffc552',
  '--editable-cta-bg': '#ffc552',
  '--editable-cta-text': '#0e1210',
  '--editable-search-bg': '#fffcf7',
  '--editable-footer-bg': '#0e1210',
  '--editable-footer-text': '#fffcf5',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-accent)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-accent)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  darkBorder: 'border-white/10',
  shadow: 'shadow-[0_1px_2px_rgba(14,18,16,0.05)]',
  shadowStrong: 'shadow-[0_18px_44px_rgba(14,18,16,0.12)]',
  overlay: 'bg-[linear-gradient(180deg,rgba(14,18,16,0.04),rgba(14,18,16,0.72))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-8 lg:px-12',
    sectionY: 'py-20 sm:py-28 lg:py-32',
    sectionYTight: 'py-14 sm:py-20',
  },
  layout: {
    safeGrid: 'grid gap-8 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center',
    rail: 'flex snap-x gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[300px] shrink-0 snap-start sm:w-[340px]',
  },
  type: {
    eyebrow:
      'editable-mono text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--slot4-page-text)]',
    eyebrowMuted:
      'editable-mono text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]',
    heroTitle:
      'editable-display text-[3.5rem] leading-[0.92] sm:text-[5.5rem] lg:text-[7rem]',
    sectionTitle:
      'editable-display text-[2.75rem] leading-[0.95] sm:text-[4rem] lg:text-[5rem]',
    subTitle:
      'editable-display text-[2rem] leading-[1] sm:text-[2.5rem]',
    body: 'text-base leading-[1.7]',
    emphasis: 'editable-display text-[1.5rem] leading-[1.1]',
    label:
      'editable-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]',
  },
  surface: {
    card: `rounded-[1rem] border ${editablePalette.border} ${editablePalette.surfaceBg} ${editablePalette.shadow}`,
    soft: `rounded-[1rem] border ${editablePalette.border} ${editablePalette.panelBg}`,
    dark: `rounded-[1.25rem] ${editablePalette.darkBg} ${editablePalette.darkText} ${editablePalette.shadowStrong}`,
    plate: `rounded-[1rem] ${editablePalette.warmBg}`,
  },
  button: {
    primary:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-300 hover:brightness-95 active:scale-[0.98]',
    secondary:
      'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-transparent px-7 py-3.5 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-cream)] active:scale-[0.98]',
    accent:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-cream)] transition duration-300 hover:bg-[var(--slot4-accent)] hover:text-[var(--slot4-on-accent)] active:scale-[0.98]',
    ghost:
      'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--editable-border)] bg-transparent px-6 py-3 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-300 hover:border-[var(--slot4-page-text)]',
  },
  badge: {
    pill:
      'inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] editable-mono uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]',
    accentPill:
      'inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-soft)] px-4 py-1.5 text-[11px] editable-mono uppercase tracking-[0.22em] text-[var(--slot4-page-text)]',
  },
  media: {
    frame: `relative overflow-hidden rounded-[1rem] ${editablePalette.mediaBg}`,
    frameFull: `relative overflow-hidden rounded-[1.25rem] ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/5]',
    ratioWide: 'aspect-[16/10]',
    ratioSquare: 'aspect-[1/1]',
  },
  motion: {
    lift: 'transition duration-500 hover:-translate-y-1',
    fade: 'transition duration-500 hover:opacity-85',
    zoom: 'transition duration-700 group-hover:scale-[1.04]',
  },
} as const

export const aiLayoutRules = [
  'Change the full site color palette in editableRootStyle first; all sections consume those CSS variables.',
  'Keep page structure in section files so AI can redesign the whole experience in one place.',
  'Never hardcode colors or fonts in JSX; consume tokens via CSS vars.',
  'Preserve dynamic post fetching intact; do not replace posts with mock arrays.',
] as const
