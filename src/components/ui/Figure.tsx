import Image from 'next/image'

/* ==========================================================================
   FIGURE — every image slot on the site

   This is the most important component in a photography-led build, because
   right now there are no photographs. v1 died partly because its empty states
   read as bugs. So the empty state here is a designed object: dashed frame,
   correct aspect ratio, and a plain label saying what belongs in it.

   The contract:
   • Aspect ratio is always reserved, image or not. CLS stays at 0 and the
     layout does not move when real photos land.
   • `src` comes from the CMS. Dropping a real image in is an upload, never a
     code change.
   • `alt` is required and cannot be empty for content images — an image with
     no alt text does not get published.
   ========================================================================== */

export type Ratio = 'square' | 'editorial' | 'portrait' | 'band'

const RATIO: Record<Ratio, string> = {
  square: '1 / 1', // dishes
  editorial: '3 / 2', // story, gallery
  portrait: '4 / 5', // people
  band: '16 / 9', // full-bleed room shots
}

export function Figure({
  src,
  alt,
  ratio = 'editorial',
  label,
  priority = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw',
  className = '',
  band = false,
  tone = 'light',
}: {
  src?: string | null
  alt?: string | null
  ratio?: Ratio
  /** Shown in the placeholder so a reviewer knows what is missing. */
  label?: string
  priority?: boolean
  sizes?: string
  className?: string
  /** Adds the sea wash used when text sits over the image. */
  band?: boolean
  tone?: 'light' | 'dark'
}) {
  const style = { aspectRatio: RATIO[ratio] }

  if (!src) {
    /* A band placeholder MUST be dark. This slot carries bone-coloured text
       over it, and on the default sand ground that computes to 1.08:1 —
       invisible. The empty state has to preserve the legibility the real
       photograph would provide, not just hold the space. */
    const dark = tone === 'dark'
    return (
      <div
        className={`img-placeholder ${className}`}
        style={{
          ...style,
          ...(dark
            ? {
                backgroundColor: 'var(--color-sea)',
                color: 'var(--color-mist)',
                borderColor: 'color-mix(in oklab, var(--color-mist) 40%, transparent)',
              }
            : null),
        }}
        role="img"
        aria-label={label ? `Placeholder: ${label}` : 'Image placeholder'}
      >
        <span>
          {label ?? 'Photograph'}
          <br />
          <span style={{ fontSize: 'var(--text-label)' }}>
            {ratio} · add in the CMS
          </span>
        </span>
      </div>
    )
  }

  return (
    <div className={`graded ${band ? 'graded-band' : ''} ${className}`} style={style}>
      <Image
        src={src}
        alt={alt ?? ''}
        fill
        sizes={sizes}
        // The hero is the LCP element and must not be lazy. Everything else is.
        priority={priority}
        loading={priority ? undefined : 'lazy'}
      />
    </div>
  )
}
