import Link from 'next/link'
import { Figure } from '@/components/ui/Figure'
import { SplitText } from '@/components/motion/SplitText'
import { HeroStage } from '@/components/motion/HeroStage'
import { WipeFrame } from '@/components/motion/WipeFrame'
import { Magnetic } from '@/components/motion/Magnetic'
import { VENUE } from '@/lib/venue'
import type { VenueStatus } from '@/lib/hours'

/**
 * 01 — Hero.
 *
 * Split, not centred: a centred headline over a full-bleed image with two
 * buttons beneath is the most generated layout on the web.
 *
 * The entrance is CHOREOGRAPHED, not simultaneous. Status, then the heading
 * lines, then the lede, then the buttons, with the photograph uncovering
 * alongside. Everything arriving at once is what an animation library does by
 * default; sequencing is what makes it feel authored.
 *
 * The heading is real text in the initial HTML and is the LCP candidate — the
 * offset is applied by script after paint, never by CSS at rest.
 */
export function Hero({
  status,
  varietals,
  imageUrl,
  imageAlt,
}: {
  status: VenueStatus
  varietals: string[]
  imageUrl?: string | null
  imageAlt?: string | null
}) {
  return (
    <section className="shell" aria-labelledby="hero-heading">
      <div
        className="grid-adelaide items-center"
        style={{
          paddingBlock: 'clamp(2.5rem, 6vh, 5rem) clamp(3.5rem, 8vh, 7rem)',
          rowGap: '2.5rem',
        }}
      >
        <HeroStage className="col-half-a" style={{ paddingRight: '1rem' }}>
          <p
            data-hero="status"
            className="label"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: status.open ? 'var(--color-kelp)' : 'var(--color-rust)',
            }}
          >
            <span
              className="breathe"
              data-open={status.open ? 'true' : 'false'}
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                display: 'block',
                backgroundColor: 'currentColor',
              }}
            />
            {status.open
              ? `Open now${status.closesLabel ? ` · ${status.closesLabel}` : ''}`
              : `Closed${status.opensLabel ? ` · opens ${status.opensLabel}` : ''}`}
          </p>

          <SplitText
            as="h1"
            text="Oysters, cocktails, and the loudest room on Water Street."
            delay={0.15}
            style={{
              marginTop: '1.25rem',
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1--line-height)',
              letterSpacing: 'var(--text-h1--letter-spacing)',
            }}
          />

          <p
            data-hero="lede"
            className="measure"
            style={{
              marginTop: '1.5rem',
              fontSize: 'var(--text-lede)',
              lineHeight: 'var(--text-lede--line-height)',
              color: 'var(--color-stone)',
            }}
          >
            Fresh Atlantic oysters, small plates worth fighting over, and a bar
            that gets properly busy after nine. Downtown St. John&rsquo;s, since 2013.
          </p>

          <div
            data-hero="actions"
            style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}
          >
            <Magnetic>
              <a
                href={VENUE.openTableUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Book a table
              </a>
            </Magnetic>
            <Link href="/raw-bar" className="btn btn-secondary nudge">
              Tonight&rsquo;s oysters <span className="arrow">→</span>
            </Link>
          </div>

          {varietals.length > 0 && (
            <p
              data-hero="varietals"
              style={{
                marginTop: '1.5rem',
                fontSize: 'var(--text-small)',
                color: 'var(--color-stone)',
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>
                On ice tonight —{' '}
              </span>
              {varietals.slice(0, 3).join(', ')}
              {varietals.length > 3 && ` and ${varietals.length - 3} more`}.
            </p>
          )}
        </HeroStage>

        <div className="col-half-b">
          {/* immediate: this is the LCP image. It must not wait on an observer. */}
          <WipeFrame immediate>
            <Figure
              src={imageUrl}
              alt={imageAlt}
              ratio="editorial"
              label="The room, mid-service"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </WipeFrame>
        </div>
      </div>
    </section>
  )
}
