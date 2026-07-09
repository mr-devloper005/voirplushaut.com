'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  index?: number
  as?: 'div' | 'section' | 'article' | 'header' | 'aside' | 'span' | 'li' | 'ul'
  className?: string
  delayStep?: number
}

export function EditableReveal({
  children,
  index = 0,
  as: Tag = 'div',
  className = '',
  delayStep = 90,
}: Props) {
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setReady(true)
    const el = ref.current
    if (!el) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const cls = ready
    ? `editable-reveal ${visible ? 'is-visible' : 'is-hidden'} ${className}`
    : className
  const style = ready ? { transitionDelay: `${index * delayStep}ms` } : undefined

  const Component = Tag as 'div'
  return (
    <Component ref={ref as any} className={cls} style={style}>
      {children}
    </Component>
  )
}
