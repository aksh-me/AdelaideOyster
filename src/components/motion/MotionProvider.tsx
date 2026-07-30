'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/* ==========================================================================
   MOTION PROVIDER v2 — deliberately smaller than v1

   v1 ran a WebGL shader, a page-transition wipe, pinned sequences and a
   heavy inertia curve. It was the most engineered part of the build and it
   showed the customer nothing. Here motion serves the photography: things
   arrive, and that is all.

   One raf loop still — GSAP's ticker drives Lenis, ScrollTrigger updates off
   Lenis. Running them on separate loops is the usual cause of the jitter you
   see on sites that use both.

   Reduced motion tears the engine down entirely rather than shortening it.
   ========================================================================== */

type MotionState = { reduced: boolean; lenis: Lenis | null }

const MotionContext = createContext<MotionState>({ reduced: false, lenis: null })
export const useMotion = () => useContext(MotionContext)

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    if (reduced) {
      // Every tween completes on its first tick. Nothing moves, but all end
      // states are applied, so no layout is ever left half-built.
      gsap.defaults({ duration: 0, ease: 'none' })
      gsap.globalTimeline.timeScale(200)
      return () => {
        gsap.defaults({})
        gsap.globalTimeline.timeScale(1)
      }
    }

    // Matches --ease-out and --duration-slow. Lighter than v1's 1.15s expo:
    // a bright, friendly site should not feel like it is wading.
    gsap.defaults({ ease: 'power3.out', duration: 0.4 })

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      wheelMultiplier: 1,
      syncTouch: false, // native touch beats anything reimplemented
      autoRaf: false,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      lenisRef.current = null
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [reduced])

  return (
    <MotionContext.Provider value={{ reduced, lenis: lenisRef.current }}>
      {children}
    </MotionContext.Provider>
  )
}
