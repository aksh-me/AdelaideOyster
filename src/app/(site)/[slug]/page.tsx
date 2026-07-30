import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

/* ==========================================================================
   PHASE 2 PLACEHOLDERS

   One route file rather than six stub pages. These exist so no navigation
   link 404s during the Gate 2 review — a reviewer clicking "Menu" and hitting
   a Next.js error page will read that as a broken site, not an unbuilt one.

   `dynamicParams = false` means anything not in this list still 404s
   properly, so the catch-all does not swallow genuine typos.
   ========================================================================== */

const PAGES = {
  story: {
    title: 'Our Story',
    line: 'First in the province to serve a Newfoundland oyster — and the people who run the room.',
  },
  gallery: {
    title: 'Gallery',
    line: 'The room, the food and the faces. Waiting on photography.',
  },
  'private-events': {
    title: 'Private Events',
    line: 'Capacities, buyouts and the enquiry form.',
  },
} as const

type Slug = keyof typeof PAGES

export const dynamicParams = false

export function generateStaticParams() {
  return (Object.keys(PAGES) as Slug[]).map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = PAGES[slug as Slug]
  return page ? { title: page.title, robots: { index: false } } : {}
}

export default async function PlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const page = PAGES[slug as Slug]
  if (!page) notFound()

  return (
    <div className="shell section-y">
      <div className="grid-adelaide">
        <div className="col-narrow">
          <p className="label" style={{ color: 'var(--color-persimmon)' }}>
            Phase 2
          </p>
          <h1
            style={{
              marginTop: '0.75rem',
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1--line-height)',
              letterSpacing: 'var(--text-h1--letter-spacing)',
            }}
          >
            {page.title}
          </h1>
          <p
            className="measure"
            style={{
              marginTop: '1.25rem',
              fontSize: 'var(--text-lede)',
              lineHeight: 'var(--text-lede--line-height)',
              color: 'var(--color-stone)',
            }}
          >
            {page.line}
          </p>
          <p
            style={{
              marginTop: '1.5rem',
              fontSize: 'var(--text-small)',
              color: 'var(--color-stone)',
            }}
          >
            This page is built once the homepage direction is signed off.
          </p>
          <Link href="/" className="btn btn-secondary" style={{ marginTop: '2rem' }}>
            Back to the homepage
          </Link>
        </div>
      </div>
    </div>
  )
}
