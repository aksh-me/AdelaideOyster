'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { useIsoLayoutEffect } from './useIsoLayoutEffect'
import { useMotion } from './MotionProvider'

/**
 * Sequences the hero's non-heading elements on one timeline.
 *
 * The heading runs its own line cascade inside SplitText; this handles the
 * status chip, lede, buttons and varietal line so they arrive AFTER it rather
 * than with it. That ordering is the difference between a hero that feels
 * authored and one that feels like everything had `animate-fade-in` applied.
 *
 * Offsets are set here at runtime, never in CSS. If this never runs, the hero
 * is simply already composed — which is also exactly what a reduced-motion
 * visitor gets.
 */
export function HeroStage({
  children,
  className,
  style,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  const root = useRef<HTMLDivElement>(null)
  const { reduced } = useMotion()

  useIsoLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return

    const targets = el.querySelectorAll<HTMLElement>('[data-hero]')
    if (targets.length === 0) return

    const ctx = gsap.context(() => {
      gsap.set(targets, { opacity: 0, y: 12 })

      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.5 } })
      tl.to('[data-hero="status"]', { opacity: 1, y: 0 }, 0)
        // Starts at 0.55s: after the heading's first two lines have lifted, so
        // the eye finishes the sentence before the supporting copy appears.
        .to('[data-hero="lede"]', { opacity: 1, y: 0 }, 0.55)
        .to('[data-hero="actions"]', { opacity: 1, y: 0 }, 0.68)
        .to('[data-hero="varietals"]', { opacity: 1, y: 0 }, 0.78)
    }, el)

    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={root} className={className} style={style}>
      {children}
    </div>
  )
}
