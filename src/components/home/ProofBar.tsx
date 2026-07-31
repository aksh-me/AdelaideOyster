import { Counter } from '@/components/motion/Counter'
/**
 * 02 — Proof bar. Trust, early.
 *
 * v1 put its social proof at section 07, below the fold by a mile. A
 * first-time visitor asks "is this any good?" second, right after "what is
 * this?", so the answer sits second.
 *
 * The two real figures count up once on entry. Both come from a sourced,
 * dated CMS field — the site refuses to animate anything it invented, for the
 * same reason it refuses to write its own review quotes. The final value is
 * server-rendered, so a visitor with no JavaScript sees 1,722, not 0.
 */
export function ProofBar({
  rating,
  reviewCount,
  source,
}: {
  rating?: number | null
  reviewCount?: number | null
  source?: string | null
}) {
  const facts = [
    rating && reviewCount
      ? { node: (<><Counter value={rating} decimals={1} />★</>), small: (<><Counter value={reviewCount} /> reviews{source ? ` · ${source}` : ''}</>) }
      : null,
    { big: 'First in NL', small: 'to serve locally grown oysters' },
    { big: 'Noon–midnight', small: 'seven days a week' },
    { big: '334 Water St', small: 'downtown, harbour side' },
  ].filter(Boolean) as { big?: string; node?: React.ReactNode; small: React.ReactNode }[]

  return (
    <section
      aria-label="At a glance"
      style={{ backgroundColor: 'var(--color-surface)', borderBlock: '1px solid var(--color-hairline)' }}
    >
      <div className="shell" style={{ paddingBlock: '2rem' }}>
        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '1.5rem 1rem',
          }}
          className="md:!grid-cols-4"
        >
          {facts.map((f, i) => (
            <div key={i}>
              <dt
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-h3)',
                  lineHeight: 1.1,
                }}
              >
                {f.node ?? f.big}
              </dt>
              <dd
                style={{
                  marginTop: '0.35rem',
                  fontSize: 'var(--text-small)',
                  color: 'var(--color-stone)',
                }}
              >
                {f.small}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
