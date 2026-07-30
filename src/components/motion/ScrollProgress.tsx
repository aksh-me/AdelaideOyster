'use client'

import { useEffect, useRef } from 'react'
import { useMotion } from './MotionProvider'

/**
 * A 2px persimmon bar at the top of the viewport.
 *
 * The only permanently-moving element on the site, and it earns that by being
 * information rather than decoration: on a long page it tells you how much is
 * left. Driven by a transform on a composited layer, so it never triggers
 * layout and costs effectively nothing per frame.
 *
 * Hidden entirely under reduced motion — a bar that tracks scrolling is
 * motion, and the preference covers it.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)
  const { reduced } = useMotion()

  useEffect(() => {
    if (reduced) return
    const el = ref.current
    if (!el) return

    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? window.scrollY / max : 0
      el.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`
    }

    // rAF-coalesced: scroll fires far more often than the screen refreshes.
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  if (reduced) return null

  return <div ref={ref} className="progress" aria-hidden="true" />
}
