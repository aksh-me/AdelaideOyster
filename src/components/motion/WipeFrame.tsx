'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from './MotionProvider'

/**
 * Reveals its contents with a clip-path uncover when it enters the viewport.
 *
 * A fade reads as "still loading". An uncover reads as "being presented" —
 * which is the right register for a site whose whole direction rests on
 * photography.
 *
 * IntersectionObserver rather than a scroll handler, and it disconnects after
 * firing once. The CSS resting state under reduced motion is fully revealed,
 * so nothing here can hide an image permanently.
 */
export function WipeFrame({
  children,
  className = '',
  /** Skip the observer for above-the-fold images that should show at once. */
  immediate = false,
}: {
  children: React.ReactNode
  className?: string
  immediate?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { reduced } = useMotion()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (reduced || immediate) {
      setShown(true)
      return
    }
    const el = ref.current
    if (!el) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced, immediate])

  return (
    <div
      ref={ref}
      className={`${reduced ? '' : 'wipe'} ${className}`}
      data-shown={shown ? 'true' : 'false'}
    >
      {children}
    </div>
  )
}
