'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ROUTES } from '@/lib/routes'
import { VENUE } from '@/lib/venue'
import { Hamburger } from './Hamburger'

/* ==========================================================================
   HEADER

   Conventional on purpose. v1 hid every route behind a full-screen overlay,
   which is a fashion choice that costs discoverability — and discoverability
   is exactly what a first-time visitor needs.

   Links are 15px sentence case in the text face. v1 set them at 11px
   condensed uppercase, which is the specific thing the client called
   unreadable.
   ========================================================================== */

export function SiteHeader({ statusLabel, isOpen }: { statusLabel: string; isOpen: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [sheet, setSheet] = useState(false)
  const pathname = usePathname()

  useEffect(() => setSheet(false), [pathname])

  // The header changes height on scroll. Anything sticky below it must track
  // that, so the real value is published as a custom property rather than
  // duplicated as a magic number in every consumer.
  useEffect(() => {
    document.documentElement.style.setProperty('--header-h', scrolled ? '3.75rem' : '4.5rem')
  }, [scrolled])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [sheet])

  return (
    <header
      className="site-header sticky top-0 z-50"
      style={{
        backgroundColor: 'var(--color-ground)',
        borderBottom: scrolled ? '1px solid var(--color-hairline)' : '1px solid transparent',
        transition: 'border-color var(--duration-base) var(--ease-out)',
      }}
    >
      <div className="site-header-inner shell flex items-center justify-between" style={{ minHeight: scrolled ? '3.75rem' : '4.5rem' }}>
        <Link
          href="/"
          className="tap"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.375rem',
            letterSpacing: '-0.01em',
          }}
        >
          The Adelaide
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {ROUTES.map((r) => {
            const active = pathname === r.href
            return (
              <Link
                key={r.href}
                href={r.href}
                aria-current={active ? 'page' : undefined}
                className="tap sweep"
                style={{
                  fontSize: 'var(--text-small)',
                  color: active ? 'var(--color-persimmon)' : 'var(--color-text)',
                }}
              >
                {r.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span
            className="label hidden xl:inline-flex"
            style={{
              color: isOpen ? 'var(--color-kelp)' : 'var(--color-rust)',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Dot open={isOpen} />
            {statusLabel}
          </span>

          <a
            href={VENUE.openTableUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary hidden sm:inline-flex"
          >
            Book a table
          </a>

          <Hamburger open={sheet} onClick={() => setSheet((v) => !v)} controls="nav-sheet" />
        </div>
      </div>

      {/* Stays mounted so it can animate OUT. `inert` while closed makes it
          unreachable by keyboard and invisible to assistive tech even though it
          is still in the DOM — which is what unmounting was buying, without
          losing the close animation. */}
      <div id="nav-sheet" className="sheet lg:hidden" data-open={sheet ? 'true' : 'false'} inert={!sheet}>
        <div className="sheet-inner">
        <nav aria-label="Mobile" className="shell" style={{ paddingBlock: '0.5rem 1.5rem' }}>
          <ul className="flex flex-col">
            {ROUTES.map((r, i) => (
              <li
                key={r.href}
                className="sheet-item rule-b"
                style={{ '--i': i } as React.CSSProperties}
              >
                <Link
                  href={r.href}
                  className="tap sweep"
                  style={{ fontSize: '1.25rem', width: '100%', minHeight: '3.25rem' }}
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
          <div
            className="sheet-item sm:hidden"
            style={{ '--i': ROUTES.length, marginTop: '1.25rem' } as React.CSSProperties}
          >
            <a
              href={VENUE.openTableUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Book a table
            </a>
          </div>
        </nav>
        </div>
      </div>
    </header>
  )
}

function Dot({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 7,
        height: 7,
        borderRadius: 999,
        display: 'block',
        backgroundColor: open ? 'var(--color-kelp)' : 'var(--color-rust)',
      }}
    />
  )
}
