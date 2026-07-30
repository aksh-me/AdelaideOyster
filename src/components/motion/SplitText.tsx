'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useIsoLayoutEffect } from './useIsoLayoutEffect'
import { useMotion } from './MotionProvider'

/* ==========================================================================
   SPLIT TEXT — heading reveal by line

   Lines lift out of an overflow mask on a 70ms cascade. The effect everyone
   recognises from award sites, with the two things most implementations get
   wrong handled properly:

   1. LINES ARE MEASURED, NOT GUESSED. The text is split into words, then the
      words are grouped by their measured offsetTop, so the mask boundaries
      match the real wrap points at that viewport. Hardcoded <br> splits break
      the moment the container changes width.

   2. IT IS INVISIBLE TO ASSISTIVE TECH. The split markup is aria-hidden and a
      single unbroken string sits alongside it in an sr-only span, so a screen
      reader reads one sentence rather than a stack of fragments.

   Resting state is the finished state, so if JS never runs the heading is
   simply there. GSAP applies the offset at runtime and takes it away again.
   ========================================================================== */

export function SplitText({
  text,
  className,
  style,
  as: Tag = 'span',
  delay = 0,
  /** Fire on scroll instead of immediately — for headings below the fold. */
  onScroll = false,
}: {
  text: string
  className?: string
  style?: React.CSSProperties
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'
  delay?: number
  onScroll?: boolean
}) {
  const root = useRef<HTMLElement>(null)
  const { reduced } = useMotion()

  useIsoLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return

    const words = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'))
    if (words.length === 0) return

    // Group words into lines by measured vertical position.
    const lines = new Map<number, HTMLElement[]>()
    for (const w of words) {
      const top = Math.round(w.offsetTop)
      if (!lines.has(top)) lines.set(top, [])
      lines.get(top)!.push(w)
    }
    const groups = [...lines.values()]

    const ctx = gsap.context(() => {
      gsap.set(words, { yPercent: 110 })
      const tl = gsap.timeline({
        delay,
        scrollTrigger: onScroll ? { trigger: el, start: 'top 88%', once: true } : undefined,
      })
      groups.forEach((group, i) => {
        tl.to(group, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, i * 0.07)
      })
    }, el)

    return () => ctx.revert()
  }, [reduced, text, delay, onScroll])

  if (reduced) {
    return (
      <Tag ref={root as never} className={className} style={style}>
        {text}
      </Tag>
    )
  }

  const words = text.split(' ')

  return (
    <Tag ref={root as never} className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            {/* The mask. overflow:hidden on an inline-block clips the lift. */}
            <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom' }}>
              <span data-word style={{ display: 'inline-block' }}>
                {word}
              </span>
            </span>
            {/* Space sits OUTSIDE the mask — inside, it is clipped and adds
                phantom width to every word's overflow box. */}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </Tag>
  )
}
