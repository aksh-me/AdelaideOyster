'use client'

import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useIsoLayoutEffect } from './useIsoLayoutEffect'
import { useMotion } from './MotionProvider'

/* ==========================================================================
   COUNTER

   Counts up once, on entry. Two rules:

   1. ONLY REAL NUMBERS. The rating and review count come from a sourced,
      dated field in the CMS. Animating a fabricated figure to make it feel
      impressive is the kind of thing that turns a rating into a lie, and this
      site already refuses to invent review quotes for the same reason.

   2. THE FINAL VALUE IS THE SERVER-RENDERED VALUE. The element ships with the
      real number in the HTML, so search engines, answer engines and a visitor
      with no JavaScript all see 1,722 — not 0. The animation only replaces
      what is already correct.
   ========================================================================== */

export function Counter({
  value,
  decimals = 0,
  suffix = '',
  className,
  style,
}: {
  value: number
  decimals?: number
  suffix?: string
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const { reduced } = useMotion()
  const [display] = useState(() => format(value, decimals))

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || reduced) return

    const ctx = gsap.context(() => {
      const counter = { n: 0 }
      gsap.to(counter, {
        n: value,
        duration: 1.1,
        ease: 'expo.out',
        // Snap so the digits never show a fractional flicker mid-count.
        snap: { n: decimals > 0 ? 0.1 : 1 },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
          el.textContent = format(counter.n, decimals) + suffix
        },
        onComplete: () => {
          el.textContent = format(value, decimals) + suffix
        },
      })
    }, el)

    return () => ctx.revert()
  }, [value, decimals, suffix, reduced])

  return (
    <span ref={ref} className={className} style={style}>
      {display}
      {suffix}
    </span>
  )
}

function format(n: number, decimals: number): string {
  return decimals > 0
    ? n.toFixed(decimals)
    : Math.round(n).toLocaleString('en-CA')
}
