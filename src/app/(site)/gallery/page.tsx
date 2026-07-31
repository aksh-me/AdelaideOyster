import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/PageHeader'
import { GalleryGrid, type GalleryItem } from '@/components/gallery/GalleryGrid'
import manifest from '@/lib/gallery.generated.json'

/* ==========================================================================
   GALLERY

   Every photograph here is the restaurant's own, taken from
   theadelaideoysterhouse.com/gallery and re-encoded — the only route on the
   site with no licensed stock on it.

   The manifest is generated, not hand-maintained: dimensions come from the
   encoded files, so the browser reserves the right box and the page cannot
   shift while it loads.
   ========================================================================== */

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'The room, the bar and the plates at The Adelaide Oyster House, 334 Water Street, St. John’s.',
}

const ITEMS = manifest as GalleryItem[]

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="The room, and what leaves the pass."
        lede="Shot at 334 Water Street. The bar, the ice, and the plates that go with it."
      />

      <section className="shell section-y" aria-labelledby="page-heading">
        <div className="grid-adelaide">
          <div className="col-main">
            <GalleryGrid items={ITEMS} />
          </div>
        </div>
      </section>

      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBlock: '1px solid var(--color-hairline)',
        }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide">
            <div className="col-main">
              <h2 style={{ fontSize: 'var(--text-h2)' }}>Come see it in person.</h2>
              <p
                className="measure"
                style={{
                  marginTop: '1rem',
                  fontSize: 'var(--text-body)',
                  lineHeight: 'var(--text-body--line-height)',
                  color: 'var(--color-stone)',
                }}
              >
                Open seven days, noon until midnight. Reservations are recommended
                for dinner — there is usually a wait without one.
              </p>
              <div
                style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}
              >
                <Link href="/visit" className="btn btn-primary">
                  Plan your visit
                </Link>
                <Link href="/menu" className="btn btn-secondary">
                  See the menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
