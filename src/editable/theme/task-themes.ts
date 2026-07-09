import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Acilav-style task surfaces — one shared visual language.
  Only kicker/note copy varies per task; the palette, radii, and fonts stay
  uniform so the redesign feels intentional across every task page.
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY = "'Anton', 'Impact', 'Bebas Neue', 'Helvetica Neue', Arial, sans-serif"
const BODY = "'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY,
  fontBody: BODY,
  bg: '#fffcf5',
  surface: '#fffcf7',
  raised: '#fff7e8',
  text: '#0e1210',
  muted: '#5c5c5c',
  line: '#e5e2d9',
  accent: '#ffc552',
  accentSoft: '#fff3cc',
  onAccent: '#0e1210',
  glow: 'rgba(255,197,82,0.20)',
  radius: '1rem',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: {
    ...base,
    kicker: 'Journal',
    note: 'Long-form stories & guides — read them slowly, keep what stays with you.',
  },
  listing: {
    ...base,
    kicker: 'Directory',
    note: 'Local businesses worth visiting — verified details, honest signals, a real map.',
  },
  classified: {
    ...base,
    kicker: 'Marketplace',
    note: 'Time-sensitive offers, moves, and deals happening right now.',
  },
  image: {
    ...base,
    kicker: 'Portfolio',
    note: 'Image-led posts and galleries curated for the eye.',
  },
  sbm: {
    ...base,
    kicker: 'Shelf',
    note: 'Curated resources and links worth saving.',
  },
  pdf: {
    ...base,
    kicker: 'Library',
    note: 'Downloadable guides, reports and references.',
  },
  profile: {
    ...base,
    kicker: 'People',
    note: 'Creators, businesses and identities worth knowing.',
  },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
