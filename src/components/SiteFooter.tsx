import Link from 'next/link'
import { ROUTES } from '@/lib/routes'
import { VENUE, FULL_ADDRESS } from '@/lib/venue'

/**
 * Footer — the last sea band.
 *
 * Every size here is 15px or above. v1's footer set its copyright, hours note
 * and captions at 11px in a colour that computed to 3.2:1, which is a plain
 * AA failure and part of what the client meant by "not readable".
 */
export function SiteFooter() {
  return (
    <footer className="band-sea">
      <div className="shell" style={{ paddingBlock: 'var(--spacing-section) 3rem' }}>
        <div className="grid-adelaide" style={{ rowGap: '3rem' }}>
          <div className="col-half-a">
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h2)' }}>
              The Adelaide Oyster House
            </p>

            <address
              className="not-italic"
              style={{
                marginTop: '1.5rem',
                fontSize: 'var(--text-small)',
                lineHeight: 1.7,
                color: 'var(--color-mist)',
              }}
            >
              {FULL_ADDRESS}
              <br />
              <a href={`tel:${VENUE.phone}`} className="tap" style={{ color: 'var(--color-bone)' }}>
                {VENUE.phoneDisplay}
              </a>
              <br />
              <a href={`mailto:${VENUE.email}`} className="tap" style={{ color: 'var(--color-bone)' }}>
                {VENUE.email}
              </a>
            </address>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
              <Ext href={VENUE.social.instagram}>Instagram</Ext>
              <Ext href={VENUE.social.facebook}>Facebook</Ext>
              <Ext href={VENUE.openTableUrl}>Reservations</Ext>
            </div>
          </div>

          <div className="col-half-b">
            <nav aria-label="Footer">
              <ul style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem 1rem' }}>
                {ROUTES.map((r) => (
                  <li key={r.href}>
                    <Link
                      href={r.href}
                      className="tap"
                      style={{ fontSize: 'var(--text-small)', color: 'var(--color-mist)' }}
                    >
                      {r.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/gift-cards"
                    className="tap"
                    style={{ fontSize: 'var(--text-small)', color: 'var(--color-bone)' }}
                  >
                    Gift cards
                  </Link>
                </li>
              </ul>
            </nav>

            <div style={{ marginTop: '2.5rem' }}>
              <p className="label" style={{ color: 'var(--color-mist)' }}>
                Stay in touch
              </p>
              <p
                style={{
                  marginTop: '0.6rem',
                  fontSize: 'var(--text-small)',
                  color: 'var(--color-mist)',
                }}
              >
                New varietals and one-off dinners. We don&rsquo;t email often.
              </p>
              {/* Wired to the existing Server Action in Phase 2, alongside the
                  other forms. Static markup here keeps the homepage a pure
                  design review rather than a half-connected app. */}
              <form style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  placeholder="you@example.com"
                  className="field"
                  style={{ flex: '1 1 14rem', backgroundColor: 'var(--color-bone)' }}
                />
                <button type="submit" className="btn btn-on-sea">
                  Join
                </button>
              </form>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '4rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid color-mix(in oklab, var(--color-mist) 30%, transparent)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            justifyContent: 'space-between',
            fontSize: 'var(--text-small)',
            color: 'var(--color-mist)',
          }}
        >
          <p>
            &copy; {new Date().getFullYear()} The Adelaide Oyster House. On the traditional
            territory of the Beothuk and the Mi&rsquo;kmaq.
          </p>
          <Link href="/specimen" className="tap" style={{ color: 'var(--color-mist)' }}>
            Design system
          </Link>
        </div>
      </div>
    </footer>
  )
}

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="tap"
      style={{ fontSize: 'var(--text-small)', color: 'var(--color-bone)' }}
    >
      {children}
    </a>
  )
}
