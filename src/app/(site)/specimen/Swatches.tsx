import {
  PALETTE,
  GROUNDS,
  TEXT_ON_BONE,
  TEXT_ON_SEA,
  NEVER_TEXT,
  type PaletteKey,
} from '@/lib/palette'
import { judge, formatRatio, contrastRatio } from '@/lib/contrast'

const ROLE: Record<PaletteKey, string> = {
  bone: 'Primary ground',
  sand: 'Cards, raised surfaces',
  ink: 'Primary text',
  stone: 'Secondary text',
  sea: 'Contrast bands',
  mist: 'Secondary text on sea',
  persimmon: 'CTA fill, accent text',
  persimmonDeep: 'Hover — darker',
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
  const onSea = TEXT_ON_SEA.includes(token)
  const ground = onSea ? PALETTE.sea : PALETTE.bone
  const groundName = onSea ? 'sea' : 'bone'
  const verdict = judge(hex, ground)
  const banned = NEVER_TEXT.includes(token)
  const declaredText = TEXT_ON_BONE.includes(token) || onSea

  // The assertion. A token declared usable as text that does not clear AA is
  // a defect, and it is rendered as one.
  const violation = declaredText && !verdict.aaText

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
          state={
            banned ? 'banned' : isGround ? 'ground' : verdict.aaText ? 'pass' : 'warn'
          }
        >
          {banned
            ? 'never text'
            : isGround
              ? 'ground'
              : `${verdict.label} on ${groundName}`}
        </Badge>
      </div>

      {violation && (
        <p
          className="mt-2 font-semibold"
          style={{ fontSize: 'var(--text-label)', color: PALETTE.persimmonDeep }}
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
  const styles = {
    pass: { bg: PALETTE.kelp, fg: PALETTE.bone },
    warn: { bg: PALETTE.persimmonDeep, fg: PALETTE.bone },
    ground: { bg: PALETTE.sand, fg: PALETTE.stone },
    banned: { bg: PALETTE.rust, fg: PALETTE.bone },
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
 * States the two v1 defects in numbers, so the fix is checkable rather than
 * claimed. "Not readable" was the client's word; these are the measurements
 * behind it.
 */
export function RegressionPanel() {
  const v1CreamFaint = contrastRatio('#6B6358', '#14100D')
  const v1Brass = contrastRatio('#C9A227', '#14100D')
  const v2Stone = contrastRatio(PALETTE.stone, PALETTE.bone)

  const rows = [
    {
      what: 'Smallest text in the system',
      v1: '11px, uppercase, condensed',
      v2: '15px floor · 13px labels only',
      fixed: true,
    },
    {
      what: 'Body text size',
      v1: '16px on dark',
      v2: '17px on light, 1.65 line-height',
      fixed: true,
    },
    {
      what: 'Caption / footer copy contrast',
      v1: `${formatRatio(v1CreamFaint)} — FAILED AA`,
      v2: `${formatRatio(v2Stone)} — AAA`,
      fixed: true,
    },
    {
      what: 'UI set in a display face',
      v1: 'Nav, CTAs, labels, badges — all of it',
      v2: 'Never. Display is display-size only.',
      fixed: true,
    },
    {
      what: 'Accent contrast',
      v1: `${formatRatio(v1Brass)} on near-black`,
      v2: `${formatRatio(contrastRatio(PALETTE.persimmon, PALETTE.bone))} on bone`,
      fixed: true,
    },
  ]

  return (
    <div className="card overflow-hidden">
      <table className="w-full border-collapse" style={{ fontSize: 'var(--text-small)' }}>
        <thead>
          <tr>
            {['', 'v1 — rejected', 'v2'].map((h) => (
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
                  color: PALETTE.rust,
                }}
              >
                {r.v1}
              </td>
              <td
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: `1px solid ${PALETTE.hairline}`,
                  color: PALETTE.kelp,
                  fontWeight: 600,
                }}
              >
                {r.v2}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
