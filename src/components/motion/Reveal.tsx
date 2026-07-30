'use client'

import { useLayoutEffect, useEffect, useRef } from 'react'
import type { ElementType, ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from './MotionProvider'

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/* ==========================================================================
   REVEAL — one entrance for the whole site

   Fade plus an 8px rise. That is the entire motion vocabulary outside the
   hero. v1 had masked line lifts, word cascades, pinned parallax and a
   diagonal page wipe; the result drew attention to the mechanism instead of
   the content.

   THE RULE: content is never hidden by CSS at rest. The start state is set by
   GSAP at runtime, so if JavaScript fails, is blocked, or the trigger never
   fires, the section is simply already there. A reveal system that can leave
   content permanently invisible is a liability, not a flourish.
   ========================================================================== */

export function Reveal({
  children,
  as: Tag = 'div',
  className,
  delay = 0,
  stagger = 0.06,
  /** Animate direct children individually rather than the block as a whole. */
  items = false,
}: {
  children: ReactNode
  as?: ElementType
  className?: string
  delay?: number
  stagger?: number
  items?: boolean
}) {
  const root = useRef<HTMLElement>(null)
  const { reduced } = useMotion()

  useIsoLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return

    gsap.registerPlugin(ScrollTrigger)

    const targets: Element[] = items
      ? Array.from(el.querySelectorAll('[data-reveal]'))
      : [el]
    if (targets.length === 0) return

    const ctx = gsap.context(() => {
      gsap.set(targets, { opacity: 0, y: 8 })
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power3.out',
        stagger,
        delay,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          // Once. Replaying on every scroll-past is the tell of a template.
          once: true,
        },
      })
    }, el)

    return () => ctx.revert()
  }, [reduced, items, delay, stagger])

  return (
    <Tag ref={root} className={className}>
      {children}
    </Tag>
  )
}
