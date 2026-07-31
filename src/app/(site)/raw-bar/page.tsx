import type { Metadata } from 'next'
import { PageHeader } from '@/components/PageHeader'
import { GuidedFinder } from '@/components/rawbar/GuidedFinder'
import { MerroirMap } from '@/components/rawbar/MerroirMap'
import { TasteMeter } from '@/components/rawbar/TasteMeter'
import { Reveal } from '@/components/motion/Reveal'
import { getBoard } from '@/lib/content'
import { REGION_LABELS, type BoardOyster } from '@/lib/rawbar'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Raw Bar',
  description:
    'Tonight’s oysters at The Adelaide Oyster House — varietal, farm, brine and where each one was grown.',
}

export default async function RawBarPage() {
  const board = (await getBoard(50)) as BoardOyster[]

  return (
    <>
      <PageHeader
        eyebrow="Raw bar"
        title="Tonight, on ice."
        lede="Whatever came in today. When it runs out it comes off the board — this page is the same list the shuckers are working from."
      />

      <section className="shell section-y" aria-label="Find your oyster">
        <div className="grid-adelaide">
          <div className="col-main">
            <GuidedFinder oysters={board} />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="merroir-heading"
        style={{ backgroundColor: 'var(--color-surface)', borderBlock: '1px solid var(--color-hairline)' }}
      >
        <div className="shell section-y">
          <div className="grid-adelaide">
            <div className="col-main">
              <p className="label" style={{ color: 'var(--color-persimmon)' }}>
                Merroir
              </p>
              <h2
                id="merroir-heading"
                style={{
                  marginTop: '0.75rem',
                  fontSize: 'var(--text-h2)',
                  lineHeight: 'var(--text-h2--line-height)',
                }}
              >
                Everything here came from cold Atlantic water.
              </h2>
            </div>
          </div>
          <div style={{ marginTop: '2.5rem' }}>
            <MerroirMap oysters={board} />
          </div>
        </div>
      </section>

      <section className="shell section-y" aria-labelledby="board-heading">
        <div className="grid-adelaide">
          <div className="col-main">
            <h2
              id="board-heading"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 'var(--text-h2--line-height)' }}
            >
              The whole board — {board.length}
            </h2>

            {board.length === 0 ? (
              <p
                className="measure"
                style={{ marginTop: '1.5rem', fontSize: 'var(--text-lede)', color: 'var(--color-stone)' }}
              >
                Nothing on ice right now. The board goes back up when the next
                delivery lands.
              </p>
            ) : (
              <Reveal items className="mt-10">
                <ul style={{ display: 'flex', flexDirection: 'column' }}>
                  {board.map((o) => (
                    <li key={o.id} data-reveal className="rule-t" style={{ paddingBlock: '2rem' }}>
                      <div
                        style={{
                          display: 'grid',
                          gap: '1.5rem',
                          gridTemplateColumns: 'minmax(0,1fr)',
                        }}
                        className="md:!grid-cols-[1fr_16rem]"
                      >
                        <div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem' }}>
                            <h3 style={{ fontSize: 'var(--text-h3)' }}>{o.name}</h3>
                            {o.localGrown && (
                              <span
                                className="label"
                                style={{
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: 'var(--radius-sm)',
                                  backgroundColor: 'var(--color-persimmon)',
                                  color: 'var(--color-bone)',
                                }}
                              >
                                Newfoundland-grown
                              </span>
                            )}
                            {o.housePick && (
                              <span className="label" style={{ color: 'var(--color-stone)' }}>
                                House pick
                              </span>
                            )}
                          </div>

                          <p style={{ marginTop: '0.4rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
                            {o.farm}
                            {o.region ? ` · ${REGION_LABELS[o.region] ?? o.region}` : ''}
                            {o.size ? ` · ${o.size}` : ''}
                          </p>

                          <p className="measure" style={{ marginTop: '0.85rem', fontSize: 'var(--text-body)', lineHeight: 1.6 }}>
                            {o.tastingNote}
                          </p>

                          {o.shellNotes && (
                            <p className="measure" style={{ marginTop: '0.5rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
                              {o.shellNotes}
                            </p>
                          )}
                        </div>

                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--color-persimmon)', fontSize: 'var(--text-body)' }}>
                            ${o.price?.toFixed(2)} each
                          </p>
                          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            <TasteMeter label="Brine" value={o.salinity ?? 3} low="mild" high="big and briny" />
                            <TasteMeter label="Sweet" value={o.sweetness ?? 3} low="lean" high="sweet" />
                            <TasteMeter label="Stone" value={o.minerality ?? 3} low="soft" high="sharp and stony" />
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
