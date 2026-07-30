'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useMotion } from './MotionProvider'

/* ==========================================================================
   VIEW TRANSITIONS

   Real page transitions using the browser's View Transitions API: the old and
   new states are captured as snapshots and morphed by the compositor. That is
   why this feels different from an overlay wipe — it is not a curtain hiding a
   reload, it is the same page becoming another one.

   HOW IT HOOKS UP
   Next 15.4 does not ship the `next/view-transition` integration, so instead of
   wrapping every Link in a custom component this listens for clicks on the
   document and handles internal navigations itself. One listener, zero
   refactor, and it automatically covers links added later.

   THE GUARD THAT MATTERS
   `startViewTransition` holds the OLD frame on screen until its callback
   resolves. If a route were slow, that would freeze the site — the exact
   "transition made everything feel sluggish" failure. So the promise races
   against a 450ms timeout: if the new route has not painted by then, the
   transition gives up and the navigation completes normally. A dropped
   transition is invisible; a frozen page is not.

   WHAT IS DELIBERATELY EXCLUDED
   The header, scroll progress bar and mobile action bar each get their own
   `view-transition-name`, which lifts them out of the root snapshot so they
   stay put instead of cross-fading with the content. Persistent chrome that
   holds still while the page changes underneath is what makes this read as an
   application rather than a slideshow.
   ========================================================================== */

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void> }
}

export function ViewTransitions() {
  const router = useRouter()
  const pathname = usePathname()
  const { reduced } = useMotion()

  // Resolver for the in-flight transition, settled when the route commits.
  const pending = useRef<(() => void) | null>(null)

  // Release the held frame as soon as the new pathname lands.
  useEffect(() => {
    pending.current?.()
    pending.current = null
  }, [pathname])

  useEffect(() => {
    const doc = document as DocWithVT
    if (reduced || typeof doc.startViewTransition !== 'function') return

    const onClick = (e: MouseEvent) => {
      // Let the browser own anything that is not a plain left-click.
      if (e.defaultPrevented || e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      const anchor = (e.target as Element | null)?.closest?.('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href) return

      // Skip new tabs, downloads, external hosts, hash jumps and non-http
      // schemes — mailto: and tel: in particular must never be intercepted.
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return
      if (!href.startsWith('/')) return
      if (href.startsWith('/#')) return

      const url = new URL(href, location.href)
      if (url.origin !== location.origin) return
      if (url.pathname === location.pathname) return // same page, nothing to morph
      if (url.pathname.startsWith('/admin')) return // Payload owns its own shell

      e.preventDefault()

      doc.startViewTransition!(
        () =>
          new Promise<void>((resolve) => {
            let settled = false
            const done = () => {
              if (settled) return
              settled = true
              resolve()
            }
            pending.current = done
            // The guard. Never hold the old frame longer than this.
            setTimeout(done, 450)
            router.push(url.pathname + url.search)
          }),
      )
    }

    /* CAPTURE PHASE, not bubble.
       React attaches its handlers to the root container, so a Next <Link>
       calls preventDefault() to take over the navigation before a
       document-level bubble listener ever sees the event — at which point the
       `defaultPrevented` guard above rejects every internal link and no
       transition ever runs. Capturing puts this ahead of React, so it claims
       the navigation first and drives router.push itself. */
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [router, reduced])

  return null
}
