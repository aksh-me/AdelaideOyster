'use client'

import { useEffect, useState } from 'react'
import { directionsUrl } from '@/lib/venue'

/**
 * Platform-aware directions without costing static rendering.
 *
 * Reading the user-agent header on the server works, but it opts the whole
 * route out of static rendering — the page stops being a cacheable file and
 * becomes a server render on every visit. Steep price for one link.
 *
 * So the server emits the universal Google URL, which is correct everywhere
 * and works with no JavaScript, and this upgrades it to Apple Maps on iOS and
 * macOS after hydration. Never wrong, only sometimes not yet optimal.
 */
export function DirectionsButton({
  className = 'btn btn-primary',
  children = 'Get directions',
}: {
  className?: string
  children?: React.ReactNode
}) {
  const [href, setHref] = useState(() => directionsUrl(null))

  useEffect(() => setHref(directionsUrl(navigator.userAgent)), [])

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}
