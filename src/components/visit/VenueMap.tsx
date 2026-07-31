'use client'

import { useEffect, useRef, useState } from 'react'
import { VENUE } from '@/lib/venue'

/* ==========================================================================
   VENUE MAP

   Mapbox GL JS when a token exists, a designed static plate when it does not.

   The library is never bundled — it is ~200kb gzipped, loaded from a CDN only
   after the section is approached, and only if a token is configured. On this
   build there is no token, so what renders is the plate below.

   That plate is not a placeholder. It carries the street geometry, the cross
   street and the marker, which is everything a map actually has to do for
   someone deciding whether to walk. The tiles are polish.
   ========================================================================== */

const MAPBOX_VERSION = '3.9.0'

export function VenueMap({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    const styleUrl = process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL
    const el = ref.current
    if (!token || !el) return

    let map: { remove: () => void } | null = null
    let cancelled = false

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || cancelled) return
        io.disconnect()
        try {
          const [{ default: mapboxgl }] = await Promise.all([
            import(/* webpackIgnore: true */ `https://esm.sh/mapbox-gl@${MAPBOX_VERSION}`),
            loadCss(`https://api.mapbox.com/mapbox-gl-js/v${MAPBOX_VERSION}/mapbox-gl.css`),
          ])
          if (cancelled) return
          mapboxgl.accessToken = token
          map = new mapboxgl.Map({
            container: el,
            style: styleUrl || 'mapbox://styles/mapbox/light-v11',
            center: [VENUE.lng, VENUE.lat],
            zoom: 15.4,
            // The map sits inside a conversion module; it must not hijack the
            // page scroll when somebody swipes past it.
            scrollZoom: false,
            cooperativeGestures: true,
          })
          const marker = document.createElement('div')
          marker.style.cssText =
            'width:16px;height:16px;border-radius:999px;background:#C43C18;border:3px solid #F7F3EC;'
          new mapboxgl.Marker({ element: marker }).setLngLat([VENUE.lng, VENUE.lat]).addTo(map)
          setLive(true)
        } catch {
          // Blocked network, CSP, bad token — all mean the same thing to a
          // visitor, and the plate below is already showing.
        }
      },
      { rootMargin: '300px 0px' },
    )

    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      map?.remove()
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-hairline)',
        borderRadius: 'var(--radius-md)',
      }}
      role="img"
      aria-label={`Map showing ${VENUE.name} at ${VENUE.street}, St. John's`}
    >
      {!live && <StaticPlate />}
    </div>
  )
}

function loadCss(href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`link[href="${href}"]`)) return resolve()
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.onload = () => resolve()
    link.onerror = () => reject(new Error('css failed'))
    document.head.appendChild(link)
  })
}

/**
 * Water Street runs the harbour edge; the block grid climbs the hill north of
 * it. Abstracted, but the geometry is the real geometry — enough to orient
 * yourself without a tile server.
 */
function StaticPlate() {
  return (
    <>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Harbour */}
        <path
          d="M-20 198 C 90 188, 170 216, 260 204 S 390 170, 430 184 L 430 300 L -20 300 Z"
          fill="var(--color-sea)"
          opacity="0.12"
        />
        <path
          d="M-20 198 C 90 188, 170 216, 260 204 S 390 170, 430 184"
          fill="none"
          stroke="var(--color-sea)"
          strokeWidth="1.2"
          opacity="0.45"
        />

        {/* Water Street */}
        <path
          d="M-20 172 C 90 162, 170 190, 260 178 S 390 144, 430 158"
          fill="none"
          stroke="var(--color-stone)"
          strokeWidth="2.4"
          opacity="0.55"
        />

        {/* Streets climbing the hill */}
        {[140, 110, 82, 56].map((y, i) => (
          <path
            key={y}
            d={`M-20 ${y} C 90 ${y - 10}, 170 ${y + 18}, 260 ${y + 6} S 390 ${y - 28}, 430 ${y - 14}`}
            fill="none"
            stroke="var(--color-stone)"
            strokeWidth="1"
            opacity={0.35 - i * 0.06}
          />
        ))}

        {/* Cross streets */}
        {[40, 110, 180, 250, 320].map((x) => (
          <line
            key={x}
            x1={x}
            y1="30"
            x2={x + 26}
            y2="200"
            stroke="var(--color-stone)"
            strokeWidth="0.9"
            opacity="0.25"
          />
        ))}

        {/* The room */}
        <line x1="196" y1="174" x2="196" y2="126" stroke="var(--color-persimmon)" strokeWidth="1.2" opacity="0.6" />
        <circle cx="196" cy="174" r="7" fill="var(--color-persimmon)" />
        <circle cx="196" cy="174" r="15" fill="none" stroke="var(--color-persimmon)" strokeWidth="1.2" opacity="0.5" />
        <text
          x="196"
          y="118"
          textAnchor="middle"
          fill="var(--color-text)"
          fontSize="11"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-ui)' }}
        >
          334 Water Street
        </text>
        <text
          x="16"
          y="232"
          fill="var(--color-stone)"
          fontSize="10"
          style={{ fontFamily: 'var(--font-ui)' }}
        >
          St John&rsquo;s Harbour
        </text>
      </svg>
    </>
  )
}
