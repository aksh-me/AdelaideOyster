import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/PageHeader'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { VenueMap } from '@/components/visit/VenueMap'
import { DirectionsButton } from '@/components/visit/DirectionsButton'
import { getStatus, getHours } from '@/lib/content'
import { VENUE, FULL_ADDRESS } from '@/lib/venue'

/* ==========================================================================
   CONTACT

   The page leads with the phone number, not the form. A restaurant's real
   contact channel is the phone — a table tonight, an allergy, a party of ten
   at seven — and a form that takes a day to answer is the wrong tool for all
   three. The form is for the things that genuinely can wait.

   It writes to the same Leads collection as the private-events enquiry, so
   the owner watches one inbox instead of two. `source` is what separates
   them in the admin panel.

   This is NOT a duplicate of /visit. Visit answers "how do I get there and
   when are you open"; this answers "how do I reach a person". They link to
   each other rather than repeating each other, which is why there is no
   hours table here.
   ========================================================================== */

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Call, email or message The Adelaide Oyster House — 334 Water Street, St. John’s NL. (709) 722-7222.',
}

export default async function ContactPage() {
  const [status, hours] = await Promise.all([getStatus(), getHours()])
  const services = hours.services ?? []

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Talk to the room."
        lede="The fastest way to reach us is the phone. Everything else lands in an inbox somebody here actually reads."
      />

      <section className="shell section-y" aria-label="How to reach us">
        <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
            <div style={{ display: 'grid', gap: '2rem' }}>
              <Channel
                label="Call"
                value={VENUE.phoneDisplay}
                href={`tel:${VENUE.phone}`}
                note={
                  status.open
                    ? `Someone is in the room right now — ${status.closesLabel ?? 'open until midnight'}.`
                    : status.opensLabel
                      ? `Closed at the moment. Opens ${status.opensLabel}.`
                      : 'Closed at the moment.'
                }
              />
              <Channel
                label="Email"
                value={VENUE.email}
                href={`mailto:${VENUE.email}`}
                note="Best for anything that is not about tonight."
              />
              <Channel
                label="Find us"
                value={FULL_ADDRESS}
                href={VENUE.googleMapsUrl}
                external
                note="Downtown, harbour side, a few doors east of Prescott."
              />
              <div>
                <p className="label" style={{ color: 'var(--color-persimmon)' }}>
                  Social
                </p>
                <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
                  <a
                    className="tap"
                    href={VENUE.social.instagram}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 'var(--text-body)', textDecoration: 'underline' }}
                  >
                    Instagram
                  </a>
                  <a
                    className="tap"
                    href={VENUE.social.facebook}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 'var(--text-body)', textDecoration: 'underline' }}
                  >
                    Facebook
                  </a>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <a href={`tel:${VENUE.phone}`} className="btn btn-primary">
                Call the room
              </a>
              <DirectionsButton />
            </div>
          </div>

          <div className="col-half-b">
            <VenueMap className="aspect-[3/2] w-full" />

            <p
              style={{
                marginTop: '1.25rem',
                fontSize: 'var(--text-small)',
                lineHeight: 1.6,
                color: 'var(--color-stone)',
              }}
            >
              {services.length > 0
                ? 'Open seven days, noon until midnight. '
                : ''}
              Full hours, parking and accessibility are on the{' '}
              <Link href="/visit" className="tap" style={{ textDecoration: 'underline' }}>
                Visit page
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="message-heading"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBlock: '1px solid var(--color-hairline)',
        }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
            <div className="col-half-a">
              <h2 id="message-heading" style={{ fontSize: 'var(--text-h2)' }}>
                Send a message.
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
                Questions about the menu, an allergy we should know about,
                feedback on a visit, or something we got wrong. We answer these
                ourselves, usually within a day.
              </p>

              <dl style={{ marginTop: '2rem', display: 'grid', gap: '1.25rem' }}>
                <Detail term="Booking a table">
                  Reservations run through{' '}
                  <a
                    href={VENUE.openTableUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="tap"
                    style={{ textDecoration: 'underline' }}
                  >
                    OpenTable
                  </a>
                  , or call — do not use this form for a table tonight.
                </Detail>
                <Detail term="A group or a buyout">
                  That has its own form with the right questions on it, over on{' '}
                  <Link
                    href="/private-events"
                    className="tap"
                    style={{ textDecoration: 'underline' }}
                  >
                    private events
                  </Link>
                  .
                </Detail>
              </dl>
            </div>

            <div className="col-half-b">
              <EnquiryForm variant="contact" source="/contact" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Channel({
  label,
  value,
  href,
  note,
  external = false,
}: {
  label: string
  value: string
  href: string
  note: string
  external?: boolean
}) {
  return (
    <div>
      <p className="label" style={{ color: 'var(--color-persimmon)' }}>
        {label}
      </p>
      <a
        className="tap"
        href={href}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        style={{
          marginTop: '0.35rem',
          display: 'block',
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-h3)',
          lineHeight: 1.25,
        }}
      >
        {value}
      </a>
      <p
        style={{
          marginTop: '0.35rem',
          fontSize: 'var(--text-small)',
          lineHeight: 1.6,
          color: 'var(--color-stone)',
        }}
      >
        {note}
      </p>
    </div>
  )
}

function Detail({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="label" style={{ color: 'var(--color-stone)' }}>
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
