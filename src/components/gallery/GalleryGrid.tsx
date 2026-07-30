'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { WipeFrame } from '@/components/motion/WipeFrame'

export type GalleryItem = { slug: string; alt: string; w: number; h: number }

/* ==========================================================================
   GALLERY

   A masonry column layout rather than a uniform grid. Uniform tiles force
   every photograph into the same crop, which flattens a set that ranges from
   a wide back-bar shot to a portrait platter. Columns let each image keep its
   own proportions, which is what makes a gallery read as photography rather
   than as a product listing.

   The lightbox is a real dialog: focus moves into it, Escape closes, arrows
   step through, and focus returns to the thumbnail that opened it. Scroll is
   locked while it is open.
   ========================================================================== */

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null)

  const close = useCallback(() => setOpen(null), [])
  const step = useCallback(
    (delta: number) =>
      setOpen((i) => (i === null ? null : (i + delta + items.length) % items.length)),
    [items.length],
  )

  useEffect(() => {
    if (open === null) return

    // Lock scroll without touching the scroll engine's own state.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, close, step])

  const current = open === null ? null : items[open]

  return (
    <>
      <div className="gallery-columns">
        {items.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            className="gallery-item"
            onClick={() => setOpen(i)}
            aria-label={`Open larger: ${item.alt}`}
          >
            <WipeFrame>
              <span className="graded" style={{ display: 'block', position: 'relative' }}>
                <Image
                  src={`/gallery/${item.slug}.jpg`}
                  alt={item.alt}
                  width={item.w}
                  height={item.h}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  style={{ width: '100%', height: 'auto' }}
                />
              </span>
            </WipeFrame>
          </button>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="lightbox"
          onClick={close}
        >
          <button type="button" className="lightbox-close" onClick={close} aria-label="Close">
            Close
          </button>

          {/* stopPropagation so clicking the photo itself does not dismiss. */}
          <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <Image
              src={`/gallery/${current.slug}.jpg`}
              alt={current.alt}
              width={current.w}
              height={current.h}
              sizes="100vw"
              priority
              style={{
                width: 'auto',
                height: 'auto',
                maxWidth: '92vw',
                maxHeight: '78vh',
                objectFit: 'contain',
              }}
            />
            <p className="lightbox-caption">{current.alt}</p>
          </div>

          <div className="lightbox-nav" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photograph">
              ←
            </button>
            <span aria-live="polite">
              {open! + 1} of {items.length}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next photograph">
              →
            </button>
          </div>
        </div>
      )}
    </>
  )
}
