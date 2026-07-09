'use client'

import { useEffect, useState } from 'react'
import { Bookmark, Check, Heart, Share2 } from 'lucide-react'

/*
  Small client-side action button used across Article and Listing detail
  pages. Three kinds:

  - share : uses the Web Share API when available, falls back to copying the
            current URL to the clipboard. Icon briefly flips to a check.
  - save  : toggles the post in localStorage under `slot4:saved-posts`.
  - like  : toggles the post in localStorage under `slot4:liked-posts`.

  Active state is reflected via the icon (fill-current + accent color) and
  an optional `activeClassName` on the button. A short in-place text
  feedback ("Copied", "Saved", "Removed"...) replaces the label for ~1.6s.
*/

type Kind = 'share' | 'save' | 'like'

const STORAGE_KEYS: Record<'save' | 'like', string> = {
  save: 'slot4:saved-posts',
  like: 'slot4:liked-posts',
}

type SavedEntry = { title: string; href: string; savedAt: string }
type SavedMap = Record<string, SavedEntry>

function readMap(key: string): SavedMap {
  try {
    const raw = JSON.parse(window.localStorage.getItem(key) || '{}')
    return raw && typeof raw === 'object' ? (raw as SavedMap) : {}
  } catch {
    return {}
  }
}

function writeMap(key: string, map: SavedMap) {
  try {
    window.localStorage.setItem(key, JSON.stringify(map))
    window.dispatchEvent(new Event('slot4-share-change'))
  } catch {
    /* storage disabled — keep the in-memory state */
  }
}

const ICON: Record<Kind, typeof Share2> = {
  share: Share2,
  save: Bookmark,
  like: Heart,
}

const LABEL: Record<Kind, string> = {
  share: 'Share',
  save: 'Save',
  like: 'Like',
}

type Props = {
  kind: Kind
  postSlug: string
  postTitle: string
  className?: string
  iconClassName?: string
  showLabel?: boolean
  labelClassName?: string
  activeClassName?: string
}

export function EditableShareAction({
  kind,
  postSlug,
  postTitle,
  className = '',
  iconClassName = 'h-4 w-4',
  showLabel = false,
  labelClassName = '',
  activeClassName = '',
}: Props) {
  const [active, setActive] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    if (kind === 'share') return
    const key = STORAGE_KEYS[kind]
    const sync = () => setActive(!!readMap(key)[postSlug])
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('slot4-share-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('slot4-share-change', sync)
    }
  }, [kind, postSlug])

  const flash = (msg: string) => {
    setFeedback(msg)
    window.setTimeout(() => setFeedback(null), 1600)
  }

  const onClick = async () => {
    if (kind === 'share') {
      const url = typeof window !== 'undefined' ? window.location.href : ''
      const nav = typeof navigator !== 'undefined'
        ? (navigator as Navigator & { share?: (data: ShareData) => Promise<void> })
        : null
      if (nav?.share) {
        try {
          await nav.share({ title: postTitle, url })
          return
        } catch {
          /* user cancelled or share failed — fall through to clipboard */
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        flash('Copied')
      } catch {
        flash('Copy failed')
      }
      return
    }

    const key = STORAGE_KEYS[kind]
    const map = readMap(key)
    if (map[postSlug]) {
      delete map[postSlug]
      setActive(false)
      flash(kind === 'save' ? 'Removed' : 'Unliked')
    } else {
      map[postSlug] = {
        title: postTitle,
        href: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '',
        savedAt: new Date().toISOString(),
      }
      setActive(true)
      flash(kind === 'save' ? 'Saved' : 'Liked')
    }
    writeMap(key, map)
  }

  const IconToRender = kind === 'share' && feedback === 'Copied' ? Check : ICON[kind]
  const filled = kind !== 'share' && active
  const iconClasses = [iconClassName, filled ? 'fill-current' : ''].filter(Boolean).join(' ')
  const labelText = feedback || LABEL[kind]
  const combined = [className, active ? activeClassName : ''].filter(Boolean).join(' ')

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={LABEL[kind]}
      aria-pressed={kind === 'share' ? undefined : active}
      title={feedback || undefined}
      className={combined}
    >
      <IconToRender className={iconClasses} />
      {showLabel ? <span className={labelClassName}>{labelText}</span> : null}
    </button>
  )
}
