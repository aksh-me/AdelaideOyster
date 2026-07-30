'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useMotion } from './MotionProvider'

/**
 * Fallback route animation for browsers without View Transitions.
 *
 * When `startViewTransition` exists, ViewTransitions handles navigation and
 * this must stand down — otherwise the content animates twice, once by the
 * compositor and once by CSS, which reads as a stutter rather than a
 * transition.
 *
 * Support is checked in an effect rather than during render: reading a browser
 * API while rendering makes the server and client output disagree, which is a
 * hydration mismatch. So the first paint always includes the fallback class and
 * it is dropped immediately afterwards if the real API is available.
 */
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { reduced } = useMotion()
  const [nativeSupported, setNativeSupported] = useState(false)

  useEffect(() => {
    setNativeSupported(
      typeof (document as Document & { startViewTransition?: unknown })
        .startViewTransition === 'function',
    )
  }, [])

  if (reduced || nativeSupported) return <>{children}</>

  // Re-keying remounts the subtree, which restarts the CSS animation.
  return (
    <div key={pathname} className="route-enter">
      {children}
    </div>
  )
}
