import type { Metadata } from 'next'
import { PALETTE } from '@/lib/palette'
import { TYPE_STATUS } from '../../fonts'
import { Swatches, RegressionPanel } from './Swatches'

export const metadata: Metadata = {
  title: 'Design System — Ink & Ember',
  robots: { index: false, follow: false },
}

/**
 * GATE 1.
 *
 * The client approves palette and type here, before a single page layout is
 * built. v1 built twelve routes and then asked — which is why we are on v2.
 */
export default function SpecimenPage() {
  return (
    <main className="shell" style={{ paddingBlock: '5rem 8rem' }}>
      <Header />
      <Section n="01" title="Colour" note="Every ratio computed live from the tokens.">
        <Swatches />
      </Section>

      <Section
        n="02"
        title="What changed, and why"
        note="The client's word was “not readable”. These are the numbers behind it."
      >
        <RegressionPanel />
      </Section>

      <Section n="03" title="Typography" note="Two open-source faces. No licence pending.">
        <TypeStatus />
        <TypeScale />
      </Section>

      <Section n="04" title="Components" note="Every control clears 44px and 4.5:1.">
        <Components />
      </Section>

      <Section n="05" title="On the sea band" note="The one cool surface in a warm system.">
        <SeaBand />
      </Section>
    </main>
  )
}

/* ========================================================================== */

function Header() {
  return (
    <header style={{ paddingBlockEnd: '4rem' }}>
      <p className="label" style={{ color: PALETTE.persimmon }}>
        The Adelaide Oyster House · Design system v3
      </p>
      <h1
        style={{
          fontSize: 'var(--text-display)',
          lineHeight: 'var(--text-display--line-height)',
          letterSpacing: 'var(--text-display--letter-spacing)',
          marginTop: '1.5rem',
        }}
      >
        Ink &amp; Ember
      </h1>
      <p
        className="measure"
        style={{
          fontSize: 'var(--text-lede)',
          lineHeight: 'var(--text-lede--line-height)',
          color: PALETTE.stone,
          marginTop: '1.5rem',
        }}
      >
        Dark, warm and photography-led. v1 was dark too and was rejected as
        &ldquo;not readable&rdquo; — so the point of this page is to show that
        the darkness was never the defect. Same near-black ground; 11px type,
        display-face UI and 3.2:1 body copy all gone. Nothing you read sits
        below 15px and no text anywhere is below 4.5:1. The regression table
        below carries the numbers.
      </p>
    </header>
  )
}

function Section({
  n,
  title,
  note,
  children,
}: {
  n: string
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section className="rule-t" style={{ paddingBlock: '3.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
        <span className="label" style={{ color: PALETTE.persimmon }}>
          {n}
        </span>
        <h2 style={{ fontSize: 'var(--text-h2)', lineHeight: 'var(--text-h2--line-height)' }}>
          {title}
        </h2>
      </div>
      {note && (
        <p
          className="measure"
          style={{ fontSize: 'var(--text-small)', color: PALETTE.stone, marginTop: '0.75rem' }}
        >
          {note}
        </p>
      )}
      <div style={{ marginTop: '2.5rem' }}>{children}</div>
    </section>
  )
}

/* ========================================================================== */

function TypeStatus() {
  return (
    <div className="grid gap-[var(--grid-gutter)] sm:grid-cols-2">
      {TYPE_STATUS.map((t) => (
        <div key={t.token} className="card" style={{ padding: '1.25rem' }}>
          <p className="font-mono" style={{ fontSize: 'var(--text-label)', color: PALETTE.stone }}>
            {t.token}
          </p>
          <p
            style={{
              fontFamily: t.token === '--font-display' ? 'var(--font-display)' : 'var(--font-ui)',
              fontSize: 'var(--text-h3)',
              marginTop: '0.5rem',
            }}
          >
            {t.face}
          </p>
          <p style={{ fontSize: 'var(--text-small)', color: PALETTE.stone, marginTop: '0.5rem' }}>
            {t.role}
          </p>
        </div>
      ))}
    </div>
  )
}

const SCALE = [
  { token: '--text-display', px: 'clamp 44→88px', face: 'display', sample: 'An island, alive' },
  { token: '--text-h1', px: 'clamp 36→64px', face: 'display', sample: 'Tonight on the board' },
  { token: '--text-h2', px: 'clamp 28→44px', face: 'display', sample: 'What to order' },
  { token: '--text-h3', px: 'clamp 22→28px', face: 'display', sample: 'Beau Soleil' },
  {
    token: '--text-lede',
    px: '18→22px',
    face: 'ui',
    sample: 'Six varietals on ice tonight, most of them grown within a day’s drive.',
  },
  {
    token: '--text-body',
    px: '17px',
    face: 'ui',
    sample:
      'Body copy sits at seventeen pixels with a 1.65 line-height. A light ground needs more air than a dark one, and this is the size the whole system is tuned around.',
  },
  {
    token: '--text-small',
    px: '15px — floor',
    face: 'ui',
    sample:
      'Fifteen pixels is the hard floor for anything that forms a sentence. In v1 this text was eleven pixels, uppercase, and condensed.',
  },
  { token: '--text-label', px: '13px — labels only', face: 'label', sample: 'Raw bar' },
]

function TypeScale() {
  return (
    <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {SCALE.map((s) => (
        <div key={s.token}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: 'var(--text-label)', color: PALETTE.stone }}>
              {s.token}
            </span>
            <span className="font-mono" style={{ fontSize: 'var(--text-label)', color: PALETTE.persimmon }}>
              {s.px}
            </span>
          </div>
          {s.face === 'label' ? (
            <p className="label">{s.sample}</p>
          ) : (
            <p
              className={s.face === 'ui' ? 'measure' : undefined}
              style={{
                fontFamily: s.face === 'display' ? 'var(--font-display)' : 'var(--font-ui)',
                fontSize: `var(${s.token})`,
                lineHeight: `var(${s.token}--line-height, 1.5)`,
                letterSpacing: `var(${s.token}--letter-spacing, normal)`,
              }}
            >
              {s.sample}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

/* ========================================================================== */

function Components() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <Row label="Buttons">
        <button className="btn btn-primary">Book a table</button>
        <button className="btn btn-secondary">See the menu</button>
      </Row>

      <Row label="Status">
        <span
          className="label"
          style={{
            color: PALETTE.kelp,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Dot color={PALETTE.kelp} /> Open until midnight
        </span>
        <span
          className="label"
          style={{
            color: PALETTE.rust,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Dot color={PALETTE.rust} /> Closed · opens at 5pm
        </span>
      </Row>

      <Row label="Input">
        <input className="field" placeholder="you@example.com" style={{ maxWidth: '22rem' }} />
      </Row>

      <div className="grid gap-[var(--grid-gutter)] sm:grid-cols-3">
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="img-placeholder" style={{ aspectRatio: '1/1' }}>
            Dish photograph
            <br />
            1:1 · CMS-swappable
          </div>
          <h3 style={{ fontSize: 'var(--text-h3)', marginTop: '1rem' }}>Kimchi hushpuppies</h3>
          <p style={{ fontSize: 'var(--text-small)', color: PALETTE.stone, marginTop: '0.4rem' }}>
            Fermented cabbage, cornmeal, buttermilk dip.
          </p>
          <p style={{ fontSize: 'var(--text-body)', color: PALETTE.persimmon, marginTop: '0.6rem', fontWeight: 600 }}>
            $14
          </p>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <p className="label" style={{ color: PALETTE.stone }}>
            Taste meter
          </p>
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <Meter label="Brine" value={4} />
            <Meter label="Sweet" value={2} />
            <Meter label="Stone" value={5} />
          </div>
          <p style={{ fontSize: 'var(--text-label)', color: PALETTE.stone, marginTop: '1rem' }}>
            v1 drew these as 2px hairlines. Part of “not readable”.
          </p>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <p className="label" style={{ color: PALETTE.stone }}>
            Image placeholder
          </p>
          <div className="img-placeholder" style={{ aspectRatio: '3/2', marginTop: '1rem' }}>
            Room photograph
            <br />
            3:2 · stock until the client’s own arrives
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label" style={{ color: PALETTE.stone, marginBottom: '0.9rem' }}>
        {label}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        {children}
      </div>
    </div>
  )
}

function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: color, display: 'block' }}
    />
  )
}

/** 6px rounded bars with a visible track, and the value in text beside them. */
function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <span className="label" style={{ width: '3.5rem', color: PALETTE.stone }}>
        {label}
      </span>
      <span
        aria-hidden="true"
        style={{
          flex: 1,
          height: 6,
          borderRadius: 999,
          backgroundColor: PALETTE.hairline,
          overflow: 'hidden',
          display: 'block',
        }}
      >
        <span
          style={{
            display: 'block',
            height: '100%',
            width: `${(value / 5) * 100}%`,
            backgroundColor: PALETTE.persimmon,
            borderRadius: 999,
          }}
        />
      </span>
      <span style={{ fontSize: 'var(--text-small)', color: PALETTE.stone, width: '2.5rem' }}>
        {value}/5
      </span>
    </div>
  )
}

/* ========================================================================== */

function SeaBand() {
  return (
    <div
      className="band-sea"
      style={{ padding: '3rem', borderRadius: 'var(--radius-md)' }}
    >
      <p className="label" style={{ color: PALETTE.mist }}>
        Private events
      </p>
      <h3
        style={{
          fontSize: 'var(--text-h2)',
          lineHeight: 'var(--text-h2--line-height)',
          marginTop: '1rem',
        }}
      >
        Take the whole room.
      </h3>
      <p
        className="measure"
        style={{ fontSize: 'var(--text-body)', color: PALETTE.mist, marginTop: '1rem' }}
      >
        Bone on sea computes to 9.9:1 and mist to 5.0:1, so both clear AA
        comfortably. The ember is deliberately not used for text here — against
        sea it sits too close in value, so the call to action inverts instead.
      </p>
      <button className="btn btn-on-sea" style={{ marginTop: '1.75rem' }}>
        Enquire
      </button>
    </div>
  )
}
