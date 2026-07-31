import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/PageHeader'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { Figure } from '@/components/ui/Figure'
import { WipeFrame } from '@/components/motion/WipeFrame'
import { image } from '@/lib/images'
import { VENUE } from '@/lib/venue'

/* ==========================================================================
   PRIVATE EVENTS

   NO CAPACITY NUMBERS ANYWHERE ON THIS PAGE, deliberately.

   The obvious version of this page says "seats 60, 80 standing, buyouts from
   $X". Not one of those figures is known, and a wrong capacity is the single
   most expensive thing a restaurant site can publish: someone books a
   fortieth birthday against a number that was invented, and the room finds
   out on the night.

   So the page inverts it — the visitor supplies the number and the room
   answers. That is also how the enquiry actually works in practice, which is
   why it does not read as an evasion. The moment the client confirms real
   capacities, they belong here as a short table.
   ========================================================================== */

export const metadata: Metadata = {
  title: 'Private Events',
  description:
    'Group bookings, buyouts and work dinners at The Adelaide Oyster House, 334 Water Street, St. John’s. Tell us your numbers and we will tell you what fits.',
}

const KINDS = [
  {
    title: 'A table for the group',
    body: 'Birthdays, a crowd in from out of town, the dinner nobody wants to organise. Oysters land first, small plates keep coming, everyone shares.',
  },
  {
    title: 'The whole room',
    body: 'A buyout is the loud version. The bar is yours, the board is yours, and nobody has to shout across a stranger to finish a story.',
  },
  {
    title: 'Something for work',
    body: 'Client dinners and end-of-quarter nights that people actually turn up to. We can keep it to a set number of courses and one bill.',
  },
]

export default function PrivateEventsPage() {
  const room = image('room')

  return (
    <>
      <PageHeader
        eyebrow="Private Events"
        title="Take the whole room."
        lede="Or a long corner of it. Tell us roughly how many people and roughly when, and we will tell you honestly what fits."
      />

      <section className="shell section-y" aria-label="What we host">
        <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
            <div style={{ display: 'grid', gap: '2rem' }}>
              {KINDS.map((k) => (
                <div key={k.title}>
                  <h2 style={{ fontSize: 'var(--text-h3)' }}>{k.title}</h2>
                  <p
                    className="measure"
                    style={{
                      marginTop: '0.6rem',
                      fontSize: 'var(--text-body)',
                      lineHeight: 'var(--text-body--line-height)',
                      color: 'var(--color-stone)',
                    }}
                  >
                    {k.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="col-half-b">
            <WipeFrame>
              <Figure
                src={room.src}
                alt={room.alt}
                ratio="editorial"
                label={room.label}
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </WipeFrame>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="enquiry-heading"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBlock: '1px solid var(--color-hairline)',
        }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
            <div className="col-half-a">
              <h2 id="enquiry-heading" style={{ fontSize: 'var(--text-h2)' }}>
                Start a conversation.
              </h2>
              <p
                className="measure"
                style={{
                  marginTop: '1rem',
                  fontSize: 'var(--text-body)',
                  lineHeight: 'var(--text-body--line-height)',
                  color: 'var(--color-stone)',
                }}
              >
                There is no form-letter reply at the end of this. Somebody who
                works in the room reads it and writes back, usually within a
                day.
              </p>

              <dl style={{ marginTop: '2rem', display: 'grid', gap: '1.25rem' }}>
                <Detail term="Or just call">
                  <a href={`tel:${VENUE.phone}`} className="tap" style={{ fontWeight: 500 }}>
                    {VENUE.phoneDisplay}
                  </a>
                  {' '}— faster than any form, especially for a date this week.
                </Detail>
                <Detail term="Where">
                  {VENUE.street}, {VENUE.city}. Wheelchair-accessible entrance
                  and washroom.
                </Detail>
                <Detail term="Smaller than a group?">
                  A regular table needs none of this —{' '}
                  <Link href="/visit" className="tap" style={{ textDecoration: 'underline' }}>
                    book on the Visit page
                  </Link>
                  .
                </Detail>
              </dl>
            </div>

            <div className="col-half-b">
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Detail({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="label" style={{ color: 'var(--color-persimmon)' }}>
        {term}
      </dt>
      <dd
        style={{
          marginTop: '0.35rem',
          fontSize: 'var(--text-small)',
          lineHeight: 1.6,
          color: 'var(--color-stone)',
        }}
      >
        {children}
      </dd>
    </div>
  )
}
