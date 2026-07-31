import Link from 'next/link'
import { Reveal } from '@/components/motion/Reveal'
import { REGION_LABELS, type BoardOyster } from '@/lib/rawbar'

/* ==========================================================================
   03 — TONIGHT ON THE BOARD

   This replaced a horizontal drag rail of cards. The rail was wrong twice
   over:

   • CHOPPY. Seven cards each carrying three progress meters put 21 little bars
     on screen at once. Individually fine, collectively noise — and a
     drag-scroll region inside a vertically scrolling page is a fight the page
     usually wins, which is what made it feel jerky.

   • OFF-THEME. A swipeable carousel of data-dense cards is the visual language
     of a dashboard or a product grid. This is a warm, bright, editorial site
     about a restaurant, and the raw bar already has a real-world form: a board
     on the wall.

   So it is a board. Typographic, calm, two columns, with dot leaders running
   from the name to the price the way a printed menu does. No drag, no meters,
   no chips — and no client JavaScript at all, which is the quiet bonus.

   The taste axes and the guided finder still exist in full on /raw-bar, where
   there is room for them and where someone has actually asked for detail.
   ========================================================================== */

const WORDS = [
  'None',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
]

/** "Seven on ice tonight" reads warmer than "7 varietals on ice". */
function countWord(n: number): string {
  return WORDS[n] ?? String(n)
}

export function BoardList({ oysters }: { oysters: BoardOyster[] }) {
  if (oysters.length === 0) {
    return (
      <section
        aria-labelledby="board-heading"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBlock: '1px solid var(--color-hairline)',
        }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide">
            <div className="col-main">
              <p className="label" style={{ color: 'var(--color-persimmon)' }}>
                Tonight on the board
              </p>
              <h2
                id="board-heading"
                style={{
                  marginTop: '0.75rem',
                  fontSize: 'var(--text-h2)',
                  lineHeight: 'var(--text-h2--line-height)',
                }}
              >
                Nothing on ice just now.
              </h2>
              <p
                className="measure"
                style={{
                  marginTop: '1.25rem',
                  fontSize: 'var(--text-lede)',
                  lineHeight: 'var(--text-lede--line-height)',
                  color: 'var(--color-stone)',
                }}
              >
                The board goes back up when the next delivery lands. Call the
                room and we&rsquo;ll tell you what&rsquo;s coming.
              </p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const local = oysters.filter((o) => o.localGrown)

  return (
    <section
      aria-labelledby="board-heading"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderBlock: '1px solid var(--color-hairline)',
      }}
    >
      <div className="shell section-y">
        <div className="grid-adelaide">
          <div className="col-main">
            <Reveal>
              <p className="label" style={{ color: 'var(--color-persimmon)' }}>
                Tonight on the board
              </p>
              <h2
                id="board-heading"
                style={{
                  marginTop: '0.75rem',
                  fontSize: 'var(--text-h2)',
                  lineHeight: 'var(--text-h2--line-height)',
                  letterSpacing: 'var(--text-h2--letter-spacing)',
                }}
              >
                {countWord(oysters.length)} on ice tonight.
              </h2>
              <p
                className="measure"
                style={{
                  marginTop: '1.25rem',
                  fontSize: 'var(--text-lede)',
                  lineHeight: 'var(--text-lede--line-height)',
                  color: 'var(--color-stone)',
                }}
              >
                Whatever came in today, shucked to order. When one runs out it
                comes off the board.
              </p>
            </Reveal>

            {/* Two columns of rows rather than a grid of cards. Column-count
                keeps the rows reading top-to-bottom-then-across, like a menu,
                instead of left-to-right like a table. */}
            <Reveal items className="board-columns">
              {oysters.map((o) => (
                <div key={o.id} data-reveal className="board-row">
                  <span className="board-name">
                    {o.name}
                    {o.localGrown && (
                      <>
                        {' '}
                        <span
                          className="board-flag"
                          title="Grown in Newfoundland"
                          aria-label="Grown in Newfoundland"
                        >
                          NL
                        </span>
                      </>
                    )}
                  </span>

                  {/* The dot leader. A printed-menu detail, and it does real
                      work: it ties a name to a price across a gap that varies
                      row to row. */}
                  <span className="board-leader" aria-hidden="true" />

                  <span className="board-price">${o.price?.toFixed(2)}</span>

                  <span className="board-origin">
                    {o.farm}
                    {o.region ? ` · ${REGION_LABELS[o.region] ?? o.region}` : ''}
                  </span>
                </div>
              ))}
            </Reveal>

            <Reveal>
              <div
                className="rule-t"
                style={{
                  marginTop: '2.5rem',
                  paddingTop: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                }}
              >
                <p
                  className="measure"
                  style={{ fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}
                >
                  {local.length > 0 ? (
                    <>
                      <span style={{ color: 'var(--color-persimmon)', fontWeight: 600 }}>NL</span>{' '}
                      marks Newfoundland water —{' '}
                      {local.map((o) => o.name).join(' and ')} tonight.
                    </>
                  ) : (
                    'Brine, sweetness and stone notes for every one of these are on the raw bar page.'
                  )}
                </p>

                <Link
                  href="/raw-bar"
                  className="tap nudge"
                  style={{
                    fontSize: 'var(--text-small)',
                    fontWeight: 600,
                    color: 'var(--color-persimmon)',
                  }}
                >
                  Tasting notes and the finder <span className="arrow">→</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
