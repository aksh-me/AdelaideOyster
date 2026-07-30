'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { useMotion } from './MotionProvider'

/**
 * Subtle pointer attraction on primary calls to action.
 *
 * The button leans toward the cursor by at most 4px. Restraint is the whole
 * point — the common version of this effect throws elements 20px around and
 * makes them hard to actually click, which is a usability cost dressed up as
 * craft.
 *
 * Fine pointers only. On touch there is no cursor to lean toward, and the
 * listener would be dead weight.
 */
export function Magnetic({
  children,
  strength = 4,
}: {
  children: React.ReactNode
  strength?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const { reduced } = useMotion()

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== 'mouse') return
    const el = ref.current?.firstElementChild
    if (!el) return
    const r = el.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    gsap.to(el, {
      x: dx * strength,
      y: dy * strength,
      duration: 0.4,
      ease: 'power3.out',
    })
  }

  const onLeave = () => {
    const el = ref.current?.firstElementChild
    if (!el) return
    // Slower on release than on approach, so it settles rather than snaps.
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
  }

  if (reduced) return <>{children}</>

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ display: 'inline-block' }}
    >
      {children}
    </span>
  )
}
