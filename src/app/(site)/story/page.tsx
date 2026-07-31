import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/PageHeader'
import { Figure } from '@/components/ui/Figure'
import { WipeFrame } from '@/components/motion/WipeFrame'
import { image } from '@/lib/images'
import { getBoard, getHome } from '@/lib/content'

/* ==========================================================================
   OUR STORY

   WHAT THIS PAGE DELIBERATELY DOES NOT CONTAIN

   No founder names, no opening anecdote, no "it started when two friends…".
   Every one of those would be invented, and inventing a personal history for
   real, named people is a different order of fabrication from writing menu
   copy — it puts words in someone's mouth on their own website.

   So the page is built on what is actually established: the room, the
   provenance claim, what is on ice, and how the place runs. It reads as
   restraint rather than as a gap, and it becomes richer the moment the owner
   supplies two paragraphs and a date.

   The homepage hero still says "since 2013". That figure was reconstructed
   and is NOT repeated here — see the launch checklist in the README.
   ========================================================================== */

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Our Story',
  description:
    'The first room in Newfoundland to put a locally grown oyster on ice. How The Adelaide Oyster House runs, and what is on the board.',
}

export default async function StoryPage() {
  const [board, home] = await Promise.all([getBoard(), getHome()])

  const local = board.filter((o) => o.localGrown)
  const regions = new Set(board.map((o) => o.region))
  const story = image('story')
  const room = image('room')

  return (
    <>
      <PageHeader
        eyebrow="Our Story"
        title="First in the province."
        lede="We were the first room in Newfoundland to serve an oyster grown in Newfoundland water. That is still the thing we are proudest of, and it is still on the board."
      />

      <section className="shell section-y" aria-label="Provenance">
        <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
            <h2 style={{ fontSize: 'var(--text-h2)' }}>The oyster came home.</h2>
            <div
              className="measure"
              style={{
                marginTop: '1.25rem',
                display: 'grid',
                gap: '1rem',
                fontSize: 'var(--text-body)',
                lineHeight: 'var(--text-body--line-height)',
                color: 'var(--color-stone)',
              }}
            >
              <p>
                For most of the province&rsquo;s history you could eat an oyster
                in Newfoundland, but you could not eat a Newfoundland oyster.
                They came from PEI, from New Brunswick, from Nova Scotia — good
                oysters, all of them, and all of them from somewhere else.
              </p>
              <p>
                When the first local farms started pulling market-size oysters
                out of cold Atlantic water here, we put them on ice. Nobody in
                the province had done it before. It is a small thing to say out
                loud and it took years of somebody else&rsquo;s patience to make
                possible.
              </p>
              <p>
                {local.length > 0
                  ? 'It is on the board tonight, under the Newfoundland flag on the map, and it is worth ordering before anything else.'
                  : 'It is not always available — cold water grows slowly, and when a season runs out it runs out. Ask what came in.'}
              </p>
            </div>

            <Link href="/raw-bar" className="btn btn-secondary" style={{ marginTop: '2rem' }}>
              See tonight&rsquo;s board
            </Link>
          </div>

          <div className="col-half-b">
            <WipeFrame>
              <Figure
                src={story.src}
                alt={story.alt}
                ratio="editorial"
                label={story.label}
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </WipeFrame>
          </div>
        </div>
      </section>

      {/* Numbers pulled from the live board rather than typed in, so this
          section cannot drift out of date the way a hand-written "we serve
          seven varietals" line always does. */}
      <section
        aria-label="The board, by the numbers"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBlock: '1px solid var(--color-hairline)',
        }}
      >
        <div className="shell" style={{ paddingBlock: 'clamp(2rem, 5vh, 3.5rem)' }}>
          <div
            style={{
              display: 'grid',
              gap: 'var(--grid-gutter)',
              gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))',
            }}
          >
            <Stat value={String(board.length)} label="varietals on ice tonight" />
            <Stat value={String(regions.size)} label="Atlantic growing regions" />
            <Stat value={local.length > 0 ? 'Yes' : 'Ask'} label="Newfoundland-grown on the board" />
            {typeof home.rating === 'number' && (
              <Stat
                value={`${home.rating}★`}
                label={`across ${home.reviewCount?.toLocaleString('en-CA') ?? ''} Google reviews`}
              />
            )}
          </div>
        </div>
      </section>

      <section className="shell section-y" aria-label="The room">
        <div className="grid-adelaide" style={{ rowGap: '2.5rem' }}>
          <div className="col-half-a">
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

          <div className="col-half-b">
            <h2 style={{ fontSize: 'var(--text-h2)' }}>
              {home.thesis ?? 'We shuck. You sit. It gets loud.'}
            </h2>
            <div
              className="measure"
              style={{
                marginTop: '1.25rem',
                display: 'grid',
                gap: '1rem',
                fontSize: 'var(--text-body)',
                lineHeight: 'var(--text-body--line-height)',
                color: 'var(--color-stone)',
              }}
            >
              <p>
                Water Street has been the front door of this city for four
                hundred years. Number 334 is a narrow room with a long bar, and
                on a Friday it is louder at ten than it was at seven, which is
                the point rather than an apology.
              </p>
              <p>
                The kitchen is not a seafood kitchen in the white-tablecloth
                sense. It borrows from wherever the good ideas are — Korean
                heat, a taco, a bowl of noodles with an unreasonable amount of
                garlic — and sends it all out as small plates meant to be
                pulled apart by four people at once.
              </p>
              <p>
                The oysters stay simple. Cold, raw, opened to order, with
                mignonette and lemon and nothing else asked of them.
              </p>
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link href="/menu" className="btn btn-primary">
                The menu
              </Link>
              <Link href="/gallery" className="btn btn-secondary">
                See the room
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-h2)',
          lineHeight: 1,
        }}
      >
        {value}
      </p>
      <p
        style={{
          marginTop: '0.5rem',
          fontSize: 'var(--text-small)',
          lineHeight: 1.5,
          color: 'var(--color-stone)',
        }}
      >
        {label}
      </p>
    </div>
  )
}
