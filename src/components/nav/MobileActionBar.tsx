'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { VENUE, directionsUrl } from '@/lib/venue'

/**
 * Built for one person: standing on Water Street at 5:40pm, one thumb free,
 * deciding in the next two minutes. Book first because it is the conversion,
 * Call last because it is the fallback.
 *
 * z-40 keeps it under the sticky header (z-50) so an open nav sheet is never
 * covered by a floating bar.
 */
export function MobileActionBar() {
  const [directions, setDirections] = useState(() => directionsUrl(null))

  // Server renders the universal Google URL — correct everywhere, works with
  // no JS. iOS upgrades to Apple Maps after hydration. Reading the user-agent
  // header instead would opt the whole route out of static rendering.
  useEffect(() => setDirections(directionsUrl(navigator.userAgent)), [])

  return (
    <nav
      data-action-bar
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
      style={{
        backgroundColor: 'var(--color-ground)',
        borderTop: '1px solid var(--color-hairline)',
        boxShadow: 'var(--shadow-2)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <ul className="grid grid-cols-4">
        <li><Item href={VENUE.openTableUrl} label="Book" external accent /></li>
        <li><Item href="/menu" label="Menu" /></li>
        <li><Item href={directions} label="Directions" external /></li>
        <li><Item href={`tel:${VENUE.phone}`} label="Call" /></li>
      </ul>
    </nav>
  )
}

function Item({
  href,
  label,
  external = false,
  accent = false,
}: {
  href: string
  label: string
  external?: boolean
  accent?: boolean
}) {
  const className =
    'flex min-h-[3.5rem] w-full items-center justify-center text-center'
  const style = {
    fontSize: 'var(--text-small)',
    fontWeight: 600,
    color: accent ? 'var(--color-persimmon)' : 'var(--color-text)',
  }

  if (external || href.startsWith('tel:')) {
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className={className}
        style={style}
      >
        {label}
      </a>
    )
  }
  return (
    <Link href={href} className={className} style={style}>
      {label}
    </Link>
  )
}
