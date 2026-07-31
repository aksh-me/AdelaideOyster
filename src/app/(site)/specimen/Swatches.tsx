import {
  PALETTE,
  GROUNDS,
  TEXT_ON_GROUND,
  TEXT_ON_SEA,
  NEVER_TEXT,
  type PaletteKey,
} from '@/lib/palette'
import { judge, formatRatio, contrastRatio } from '@/lib/contrast'

const ROLE: Record<PaletteKey, string> = {
  ground: 'The page',
  surface: 'Cards, fields, bands',
  shade: 'Scrims and overlays',
  text: 'Primary text',
  stone: 'Secondary text',
  bone: 'Text on dark fills',
  sea: 'Contrast bands',
  mist: 'Secondary text on sea',
  persimmon: 'CTA fill, accent text',
  persimmonLift: 'Hover — brighter',
  kelp: 'Open status',
  rust: 'Closed status',
  hairline: 'Borders only — never text',
}

/**
 * Live contrast proof.
 *
 * Every ratio is computed from the token values at render time, so a palette
 * edit that breaks accessibility fails visibly on reload rather than in an
 * audit weeks later. v1 had this and I still shipped 3.2:1 body copy — because
 * the page merely *labelled* a colour "fill only" instead of asserting it.
 * This version asserts.
 */
export function Swatches() {
  const keys = Object.keys(PALETTE) as PaletteKey[]

  return (
    <div className="grid grid-cols-2 gap-x-[var(--grid-gutter)] gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {keys.map((key) => (
        <Swatch key={key} token={key} />
      ))}
    </div>
  )
}

function Swatch({ token }: { token: PaletteKey }) {
  const hex = PALETTE[token]
  const isGround = GROUNDS.includes(token)

  // Measured against the surface it is actually used on. `mist` only ever
  // appears inside the sea band, so grading it against the page would report
  // a number nothing on the site depends on.
  const onSea = token === 'mist'
  const ground = onSea ? PALETTE.sea : PALETTE.ground
  const groundName = onSea ? 'sea' : 'ground'

  const verdict = judge(hex, ground)
  const banned = NEVER_TEXT.includes(token)
  const declaredText = TEXT_ON_GROUND.includes(token) || TEXT_ON_SEA.includes(token)

  // The assertion. A token declared usable as text that does not clear AA is
  // a defect, and it is rendered as one.
  const violation = declaredText && !banned && !verdict.aaText

  return (
    <div>
      <div
        className="h-16 w-full"
        style={{
          backgroundColor: hex,
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-hairline)',
        }}
      />

      <p className="mt-3 font-semibold" style={{ fontSize: 'var(--text-small)' }}>
        {token}
      </p>
      <p style={{ fontSize: 'var(--text-label)', color: PALETTE.stone }}>
        <span className="font-mono uppercase">{hex}</span>
      </p>
      <p className="mt-1" style={{ fontSize: 'var(--text-label)', color: PALETTE.stone }}>
        {ROLE[token]}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono" style={{ fontSize: 'var(--text-label)' }}>
          {isGround ? '—' : formatRatio(verdict.ratio)}
        </span>
        <Badge
          state={banned ? 'banned' : isGround ? 'ground' : verdict.aaText ? 'pass' : 'warn'}
        >
          {banned ? 'never text' : isGround ? 'ground' : `${verdict.label} on ${groundName}`}
        </Badge>
      </div>

      {violation && (
        <p
          className="mt-2 font-semibold"
          style={{ fontSize: 'var(--text-label)', color: PALETTE.persimmonLift }}
        >
          FAILS — declared as text but below 4.5:1. Fix the token.
        </p>
      )}
    </div>
  )
}

function Badge({
  state,
  children,
}: {
  state: 'pass' | 'warn' | 'ground' | 'banned'
  children: React.ReactNode
}) {
  // Every badge is a bright fill, so every label on one is the GROUND colour.
  // A bone label on kelp computes 1.9:1 — the badge that reports contrast
  // failures must not be one.
  const styles = {
    pass: { bg: PALETTE.kelp, fg: PALETTE.ground },
    warn: { bg: PALETTE.persimmonLift, fg: PALETTE.ground },
    ground: { bg: PALETTE.surface, fg: PALETTE.stone },
    banned: { bg: PALETTE.rust, fg: PALETTE.ground },
  }[state]

  return (
    <span
      className="label"
      style={{
        backgroundColor: styles.bg,
        color: styles.fg,
        padding: '0.2rem 0.45rem',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      {children}
    </span>
  )
}

/**
 * The regression panel.
 *
 * This is the most load-bearing thing on the page now that v3 is dark again.
 * The client rejected v1 as "not readable" and has since asked for a dark
 * site, so the obvious worry is that this is v1 returning. It is not, and
 * these are the numbers that show why: the same near-black ground, and every
 * single failure fixed anyway. Darkness was never the defect.
 */
export function RegressionPanel() {
  const v1CreamFaint = contrastRatio('#6B6358', '#14100D')
  const v1Brass = contrastRatio('#C9A227', '#14100D')
  const v3Stone = contrastRatio(PALETTE.stone, PALETTE.ground)
  const v3Text = contrastRatio(PALETTE.text, PALETTE.ground)
  const v3Accent = contrastRatio(PALETTE.persimmon, PALETTE.ground)

  const rows = [
    {
      what: 'Ground',
      v1: '#14100D near-black',
      v3: `${PALETTE.ground} near-black — the same call`,
      note: 'unchanged',
    },
    {
      what: 'Smallest text in the system',
      v1: '11px, uppercase, condensed',
      v3: '15px floor · 13px labels only',
      note: 'fixed',
    },
    {
      what: 'Body text',
      v1: `16px at ${formatRatio(v1CreamFaint)} in places`,
      v3: `17px at ${formatRatio(v3Text)}`,
      note: 'fixed',
    },
    {
      what: 'Caption / footer copy contrast',
      v1: `${formatRatio(v1CreamFaint)} — FAILED AA`,
      v3: `${formatRatio(v3Stone)} — AAA`,
      note: 'fixed',
    },
    {
      what: 'UI set in a display face',
      v1: 'Nav, CTAs, labels, badges — all of it',
      v3: 'Never. Display is display-size only.',
      note: 'fixed',
    },
    {
      what: 'Accent contrast',
      v1: `${formatRatio(v1Brass)} brass on near-black`,
      v3: `${formatRatio(v3Accent)} ember on near-black`,
      note: 'fixed',
    },
  ]

  return (
    <div className="card overflow-hidden">
      <table className="w-full border-collapse" style={{ fontSize: 'var(--text-small)' }}>
        <thead>
          <tr>
            {['', 'v1 — rejected', 'v3 — this build'].map((h) => (
              <th
                key={h}
                className="label"
                style={{
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  color: PALETTE.stone,
                  borderBottom: `1px solid ${PALETTE.hairline}`,
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.what}>
              <td
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: `1px solid ${PALETTE.hairline}`,
                  fontWeight: 600,
                }}
              >
                {r.what}
              </td>
              <td
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: `1px solid ${PALETTE.hairline}`,
                  color: r.note === 'unchanged' ? PALETTE.stone : PALETTE.rust,
                }}
              >
                {r.v1}
              </td>
              <td
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: `1px solid ${PALETTE.hairline}`,
                  color: r.note === 'unchanged' ? PALETTE.stone : PALETTE.kelp,
                  fontWeight: 600,
                }}
              >
                {r.v3}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
