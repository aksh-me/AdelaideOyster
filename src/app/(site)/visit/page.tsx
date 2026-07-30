import type { Metadata } from 'next'
import { PageHeader } from '@/components/PageHeader'
import { VenueMap } from '@/components/visit/VenueMap'
import { DirectionsButton } from '@/components/visit/DirectionsButton'
import { getStatus, getHours } from '@/lib/content'
import { VENUE } from '@/lib/venue'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Visit',
  description:
    'The Adelaide Oyster House, 334 Water Street, St. John’s NL. Hours, directions and parking.',
}

const DAYS = [
  ['1', 'Monday'],
  ['2', 'Tuesday'],
  ['3', 'Wednesday'],
  ['4', 'Thursday'],
  ['5', 'Friday'],
  ['6', 'Saturday'],
  ['0', 'Sunday'],
] as const

export default async function VisitPage() {
  const [status, hours] = await Promise.all([getStatus(), getHours()])
  const services = hours.services ?? []

  return (
    <>
      <PageHeader
        eyebrow="Visit"
        title="334 Water Street."
        lede="Downtown, harbour side, a few doors east of Prescott. If you are already on Water Street you are probably ninety seconds away."
      />

      <section className="shell section-y" aria-label="Location and hours">
        <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
            <VenueMap className="aspect-[3/2] w-full" />

            <p
              style={{
                marginTop: '1.5rem',
                fontSize: 'var(--text-body)',
                lineHeight: 'var(--text-body--line-height)',
              }}
            >
              {status.open
                ? `Open now — ${status.closesLabel ?? ''}.`
                : status.opensLabel
                  ? `Closed. Opens ${status.opensLabel}.`
                  : 'Closed.'}
              {status.barWalkInOnly && ' Bar seating is walk-in only.'}
            </p>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <DirectionsButton />
              <a href={`tel:${VENUE.phone}`} className="btn btn-secondary">
                {VENUE.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="col-half-b">
            <div className="card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontSize: 'var(--text-h3)' }}>Hours</h2>
              <dl style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {DAYS.map(([key, name]) => {
                  const rows = services.filter((s) => s?.day === key)
                  return (
                    <div
                      key={key}
                      className="rule-t"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        paddingTop: '0.5rem',
                        fontSize: 'var(--text-small)',
                      }}
                    >
                      <dt style={{ color: 'var(--color-stone)' }}>{name}</dt>
                      <dd style={{ textAlign: 'right', fontWeight: 500 }}>
                        {rows.length === 0
                          ? 'Closed'
                          : rows.map((r) => `${fmt(r.opens)}–${fmt(r.closes)}`).join(', ')}
                      </dd>
                    </div>
                  )
                })}
              </dl>
              <p style={{ marginTop: '1.25rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
                All times Newfoundland. The kitchen closes before the bar does.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="getting-here"
        style={{ backgroundColor: 'var(--color-sand)', borderBlock: '1px solid var(--color-hairline)' }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide">
            <div className="col-main">
              <h2 id="getting-here" style={{ fontSize: 'var(--text-h2)' }}>
                Getting here
              </h2>

              <div
                style={{ marginTop: '2rem', display: 'grid', gap: 'var(--grid-gutter)' }}
                className="md:!grid-cols-3"
              >
                <Note title="Parking">
                  Metered street parking on Water Street is free after 6pm and on
                  Sundays. The municipal lots on Water Street West and Harbour
                  Drive are a two-minute walk and considerably less optimistic
                  than circling.
                </Note>
                <Note title="Walking">
                  Five to ten minutes from most downtown hotels and about the same
                  from the harbourfront. Water Street is on a hill — wear the
                  shoes you would wear for a hill.
                </Note>
                <Note title="Bar seating">
                  Walk-in only. If the dining room is booked out the bar is
                  genuinely the better seat: you can watch the shucking and the
                  bartenders will talk you through the board.
                </Note>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--text-body)', fontWeight: 600 }}>
        {title}
      </h3>
      <p
        style={{
          marginTop: '0.5rem',
          fontSize: 'var(--text-small)',
          lineHeight: 1.6,
          color: 'var(--color-stone)',
        }}
      >
        {children}
      </p>
    </div>
  )
}

/** "17:00" → "5pm", "00:00" → "midnight". Wall-clock in, human out. */
function fmt(hhmm?: string | null): string {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  if (h === 0 && m === 0) return 'midnight'
  if (h === 12 && m === 0) return 'noon'
  const suffix = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${hour}${suffix}` : `${hour}:${String(m).padStart(2, '0')}${suffix}`
}
