import Link from 'next/link'
import { Figure } from '@/components/ui/Figure'
import { Reveal } from '@/components/motion/Reveal'
import { WipeFrame } from '@/components/motion/WipeFrame'
import { VENUE } from '@/lib/venue'
import { image } from '@/lib/images'
import type { VenueStatus } from '@/lib/hours'

/* Shared section heading. Display face at heading size only — never UI. */
export function Heading({
  eyebrow,
  title,
  id,
  action,
}: {
  eyebrow: string
  title: string
  id: string
  action?: { href: string; label: string }
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '1rem',
      }}
    >
      <div>
        <p className="label" style={{ color: 'var(--color-persimmon)' }}>
          {eyebrow}
        </p>
        <h2
          id={id}
          style={{
            marginTop: '0.75rem',
            fontSize: 'var(--text-h2)',
            lineHeight: 'var(--text-h2--line-height)',
            letterSpacing: 'var(--text-h2--letter-spacing)',
          }}
        >
          {title}
        </h2>
      </div>
      {action && (
        <Link
          href={action.href}
          className="tap nudge"
          style={{ fontSize: 'var(--text-small)', fontWeight: 600, color: 'var(--color-persimmon)' }}
        >
          {action.label} <span className="arrow">→</span>
        </Link>
      )}
    </div>
  )
}

/* ========================================================================== */

type Dish = {
  id: string | number
  name: string
  description?: string | null
  price?: number | null
}

/**
 * 04 — What to order.
 *
 * ONE image, not three. This began as a 3-up grid of dish cards, each with its
 * own photograph slot beneath a real dish name and a real price. That could
 * not be filled honestly: stock food photography of "Korean fried chicken"
 * returns Southern fried chicken on a black background, and a caption naming
 * gochujang and scallion over a picture of neither is a mismatch anyone spots.
 *
 * So the photograph carries the appetite and makes no specific claim — a table
 * of shared plates, hands reaching in — and the three dishes are set as type
 * beside it, which is where their real names, descriptions and prices belong
 * anyway. When the client supplies their own dish photography, the per-item
 * CMS upload is already there for it.
 */
export function DishGrid({ dishes }: { dishes: Dish[] }) {
  if (dishes.length === 0) return null

  return (
    <section className="shell section-y" aria-labelledby="order-heading">
      <Heading
        eyebrow="What to order"
        title="Start with these three."
        id="order-heading"
        action={{ href: '/menu', label: 'Full menu' }}
      />

      <div className="grid-adelaide items-center" style={{ marginTop: '3rem', rowGap: '2.5rem' }}>
        <div className="col-half-a">
          <WipeFrame>
            <Figure
              src={image('plates').src}
              alt={image('plates').alt}
              ratio="editorial"
              label={image('plates').label}
              sizes="(max-width: 1024px) 100vw, 45vw"
            />
          </WipeFrame>
        </div>

        <div className="col-half-b">
          <Reveal items>
            <ol style={{ display: 'flex', flexDirection: 'column', listStyle: 'none', margin: 0, padding: 0 }}>
              {dishes.slice(0, 3).map((d, i) => (
                <li
                  key={d.id}
                  data-reveal
                  className={i === 0 ? undefined : 'rule-t'}
                  style={{ paddingBlock: i === 0 ? '0 1.5rem' : '1.5rem' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: '1.5rem',
                    }}
                  >
                    <h3 style={{ fontSize: 'var(--text-h3)', lineHeight: 1.2 }}>{d.name}</h3>
                    {typeof d.price === 'number' && (
                      <span
                        style={{
                          fontSize: 'var(--text-body)',
                          fontWeight: 600,
                          color: 'var(--color-persimmon)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        ${d.price}
                      </span>
                    )}
                  </div>
                  {d.description && (
                    <p
                      className="measure"
                      style={{
                        marginTop: '0.4rem',
                        fontSize: 'var(--text-small)',
                        lineHeight: 1.55,
                        color: 'var(--color-stone)',
                      }}
                    >
                      {d.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </Reveal>

          <p
            style={{
              marginTop: '2rem',
              fontSize: 'var(--text-small)',
              lineHeight: 1.6,
              color: 'var(--color-stone)',
            }}
          >
            Dietary tags are a guide, not a guarantee — this is a shellfish
            kitchen. Tell your server about any allergy.
          </p>
        </div>
      </div>
    </section>
  )
}


/* ========================================================================== */

/** 05 — The room. Sells the night out rather than the food. */
export function RoomBand({ caption }: { caption?: string | null }) {
  return (
    <section aria-label="The room" style={{ backgroundColor: 'var(--color-sea)' }}>
      <div className="relative">
        <Figure
          src={image('room').src}
          alt={image('room').alt}
          ratio="band"
          tone="dark"
          label={image('room').label}
          band
          sizes="100vw"
          className="!rounded-none"
        />
        <div
          className="shell"
          style={{
            position: 'absolute',
            inset: 'auto 0 0 0',
            paddingBottom: '2.5rem',
            color: 'var(--color-bone)',
          }}
        >
          <p
            className="measure"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-h2)',
              lineHeight: 'var(--text-h2--line-height)',
            }}
          >
            It gets loud after nine. That&rsquo;s the point.
          </p>
          {caption && (
            <p style={{ marginTop: '0.75rem', fontSize: 'var(--text-small)', color: 'var(--color-mist)' }}>
              {caption}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

/* ========================================================================== */

/**
 * 06 — Our story. The uncopiable claim.
 *
 * This is the ONE place asymmetry appears — image offset against text. v1
 * used an optical offset as the spine of every page and it read as
 * disorienting. Used once, it reads as editorial.
 */
export function StoryTeaser({ localGrown }: { localGrown: string[] }) {
  return (
    <section className="shell section-y" aria-labelledby="story-heading">
      <div className="grid-adelaide items-center" style={{ rowGap: '2.5rem' }}>
        <div className="col-half-a">
          <WipeFrame><Figure src={image('story').src} alt={image('story').alt} ratio="editorial" label={image('story').label} sizes="(max-width: 1024px) 100vw, 45vw" /></WipeFrame>
        </div>

        <div className="col-half-b" style={{ paddingLeft: '0' }}>
          <Reveal>
            <p className="label" style={{ color: 'var(--color-persimmon)' }}>
              Our story
            </p>
            <h2
              id="story-heading"
              style={{
                marginTop: '0.75rem',
                fontSize: 'var(--text-h2)',
                lineHeight: 'var(--text-h2--line-height)',
                letterSpacing: 'var(--text-h2--letter-spacing)',
              }}
            >
              The first room in the province to serve a Newfoundland oyster.
            </h2>
            <p
              className="measure"
              style={{
                marginTop: '1.25rem',
                fontSize: 'var(--text-body)',
                lineHeight: 'var(--text-body--line-height)',
                color: 'var(--color-stone)',
              }}
            >
              Cold water grows an oyster slowly — three years here against one
              somewhere warm. For a long time nobody farmed them in
              Newfoundland at all. When the first local grower had something
              worth serving, we put it on the board.
              {localGrown.length > 0 && (
                <>
                  {' '}
                  <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                    {localGrown.join(' and ')} {localGrown.length === 1 ? 'is' : 'are'} on ice tonight.
                  </span>
                </>
              )}
            </p>
            <Link href="/story" className="btn btn-secondary" style={{ marginTop: '2rem' }}>
              Read the story
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ========================================================================== */

/** 07 — Private events. Highest-margin traffic, unserved by the old site. */
export function EventsBand() {
  return (
    <section className="band-sea" aria-labelledby="events-heading">
      <div className="shell section-y">
        <div className="grid-adelaide items-center" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
            <p className="label" style={{ color: 'var(--color-mist)' }}>
              Private events
            </p>
            <h2
              id="events-heading"
              style={{
                marginTop: '0.75rem',
                fontSize: 'var(--text-h2)',
                lineHeight: 'var(--text-h2--line-height)',
              }}
            >
              Take the whole room.
            </h2>
            <p
              className="measure"
              style={{
                marginTop: '1.25rem',
                fontSize: 'var(--text-body)',
                lineHeight: 'var(--text-body--line-height)',
                color: 'var(--color-mist)',
              }}
            >
              Birthdays that got out of hand, company nights nobody dreaded, and
              the occasional wedding party who wanted oysters instead of a
              sit-down. Tell us roughly what you have in mind.
            </p>
            {/* Persimmon on sea sits too close in value, so the CTA inverts. */}
            <Link href="/private-events" className="btn btn-on-sea" style={{ marginTop: '2rem' }}>
              Start a conversation
            </Link>
          </div>

          <div className="col-half-b">
            <WipeFrame><Figure src={image('events').src} alt={image('events').alt} ratio="editorial" label={image('events').label} sizes="(max-width: 1024px) 100vw, 45vw" /></WipeFrame>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ========================================================================== */

const DAYS = [
  ['1', 'Mon'],
  ['2', 'Tue'],
  ['3', 'Wed'],
  ['4', 'Thu'],
  ['5', 'Fri'],
  ['6', 'Sat'],
  ['0', 'Sun'],
] as const

type Service = { day?: string | null; opens?: string | null; closes?: string | null }

/** 08 — Find us. Closes the in-market visitor. */
export function FindUs({
  status,
  services,
  directionsHref,
}: {
  status: VenueStatus
  services: Service[]
  directionsHref: string
}) {
  return (
    <section className="shell section-y" aria-labelledby="find-heading">
      <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
        <div className="col-half-a">
          <Heading eyebrow="Find us" title="334 Water Street, St. John’s." id="find-heading" />

          <p
            style={{
              marginTop: '1.25rem',
              fontSize: 'var(--text-body)',
              color: 'var(--color-stone)',
            }}
          >
            Downtown on the harbour side, a few doors east of Prescott.
            {status.barWalkInOnly && ' Bar seating is walk-in only.'}
          </p>

          <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Get directions
            </a>
            <a href={`tel:${VENUE.phone}`} className="btn btn-secondary">
              {VENUE.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="col-half-b">
          <div className="card" style={{ padding: '1.5rem' }}>
            <p className="label" style={{ color: 'var(--color-stone)' }}>
              Hours
            </p>
            <dl style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {DAYS.map(([key, name]) => {
                const rows = services.filter((s) => s?.day === key)
                return (
                  <div
                    key={key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      fontSize: 'var(--text-small)',
                    }}
                  >
                    <dt style={{ color: 'var(--color-stone)' }}>{name}</dt>
                    <dd style={{ textAlign: 'right' }}>
                      {rows.length === 0
                        ? 'Closed'
                        : rows.map((r) => `${fmt(r.opens)}–${fmt(r.closes)}`).join(', ')}
                    </dd>
                  </div>
                )
              })}
            </dl>
            <p style={{ marginTop: '1rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
              All times Newfoundland. Kitchen closes before the bar.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** "17:00" → "5pm", "00:00" → "midnight". */
function fmt(hhmm?: string | null): string {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  if (h === 0 && m === 0) return 'midnight'
  if (h === 12 && m === 0) return 'noon'
  const suffix = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${hour}${suffix}` : `${hour}:${String(m).padStart(2, '0')}${suffix}`
}
