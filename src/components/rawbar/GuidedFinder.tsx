'use client'

import { useMemo, useState } from 'react'
import { TasteMeter } from './TasteMeter'
import { REGION_LABELS, type BoardOyster } from '@/lib/rawbar'

/* ==========================================================================
   GUIDED FINDER — two questions, never three

   Mirrors what good staff already do: ask clean or briny, ask whether you've
   done this before, hand you two. It queries the real taste axes on tonight's
   board rather than walking a hardcoded tree, so it stays correct when the
   board changes.

   EDGE CASES, BUILT FIRST — this is where these modules usually break:
     • empty board    → the finder never renders
     • one match      → returns what exists rather than an empty state
     • ties           → broken by house pick, then name, so the same answer
                        never shuffles between renders
     • keyboard / SR  → real radio semantics, results in a live region
   ========================================================================== */

type Brine = 'clean' | 'balanced' | 'briny'
type Experience = 'first' | 'regular'

const TARGET: Record<Brine, { salinity: number; sweetness: number }> = {
  clean: { salinity: 2, sweetness: 4.5 },
  balanced: { salinity: 3, sweetness: 3 },
  briny: { salinity: 5, sweetness: 2 },
}

export function GuidedFinder({ oysters }: { oysters: BoardOyster[] }) {
  const [brine, setBrine] = useState<Brine | null>(null)
  const [experience, setExperience] = useState<Experience | null>(null)

  const picks = useMemo(() => {
    if (!brine || !experience) return []
    const target = TARGET[brine]

    const scored = oysters.map((o) => {
      const salinity = o.salinity ?? 3
      const sweetness = o.sweetness ?? 3
      const minerality = o.minerality ?? 3

      let distance =
        (salinity - target.salinity) ** 2 + (sweetness - target.sweetness) ** 2

      // A five-minerality oyster is the one that makes a first-timer decide
      // they hate oysters, however well it matches on brine.
      if (experience === 'first') distance += Math.max(0, minerality - 3) ** 2
      else distance -= minerality * 0.25

      return { oyster: o, distance }
    })

    scored.sort((a, b) => {
      if (Math.abs(a.distance - b.distance) > 0.001) return a.distance - b.distance
      if (a.oyster.housePick !== b.oyster.housePick) return a.oyster.housePick ? -1 : 1
      return a.oyster.name.localeCompare(b.oyster.name)
    })

    return scored.slice(0, 2).map((s) => s.oyster)
  }, [brine, experience, oysters])

  if (oysters.length === 0) return null

  return (
    <div className="card" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
      <p className="label" style={{ color: 'var(--color-persimmon)' }}>
        Not sure where to start?
      </p>
      <h2
        style={{
          marginTop: '0.75rem',
          fontSize: 'var(--text-h3)',
          lineHeight: 'var(--text-h3--line-height)',
        }}
      >
        Two questions and we&rsquo;ll pick for you.
      </h2>

      <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        <Choice
          legend="How do you like them?"
          name="brine"
          value={brine}
          onChange={(v) => setBrine(v as Brine)}
          options={[
            { value: 'clean', label: 'Clean and sweet' },
            { value: 'balanced', label: 'Balanced' },
            { value: 'briny', label: 'Big and briny' },
          ]}
        />
        <Choice
          legend="Is this your first time?"
          name="experience"
          value={experience}
          onChange={(v) => setExperience(v as Experience)}
          options={[
            { value: 'first', label: 'First time' },
            { value: 'regular', label: 'I know my way around' },
          ]}
        />
      </div>

      <div aria-live="polite" style={{ marginTop: '2rem' }}>
        {picks.length > 0 && (
          <>
            <p className="label" style={{ color: 'var(--color-stone)' }}>
              Start with {picks.length === 1 ? 'this one' : 'these two'}
            </p>
            <ul
              style={{
                marginTop: '1rem',
                display: 'grid',
                gap: 'var(--grid-gutter)',
                gridTemplateColumns: picks.length > 1 ? 'repeat(auto-fit, minmax(15rem, 1fr))' : '1fr',
              }}
            >
              {picks.map((o) => (
                <li
                  key={o.id}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-hairline)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
                    <h3 style={{ fontSize: 'var(--text-h3)' }}>{o.name}</h3>
                    <span style={{ fontWeight: 600, color: 'var(--color-persimmon)' }}>
                      ${o.price?.toFixed(2)}
                    </span>
                  </div>
                  <p style={{ marginTop: '0.35rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
                    {o.farm}
                    {o.region ? ` · ${REGION_LABELS[o.region] ?? o.region}` : ''}
                  </p>
                  <p style={{ marginTop: '0.75rem', fontSize: 'var(--text-small)', lineHeight: 1.55 }}>
                    {o.tastingNote}
                  </p>
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <TasteMeter label="Brine" value={o.salinity ?? 3} low="mild" high="big and briny" />
                    <TasteMeter label="Sweet" value={o.sweetness ?? 3} low="lean" high="sweet" />
                    <TasteMeter label="Stone" value={o.minerality ?? 3} low="soft" high="sharp and stony" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

/** Real fieldset/legend/radio semantics — not styled divs with click handlers. */
function Choice({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string
  name: string
  value: string | null
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend style={{ fontSize: 'var(--text-body)', fontWeight: 600 }}>{legend}</legend>
      <div style={{ marginTop: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
        {options.map((opt) => {
          const on = value === opt.value
          return (
            <label
              key={opt.value}
              className="tap chip cursor-pointer"
              style={{
                paddingInline: '1rem',
                borderRadius: 'var(--radius-pill)',
                border: `1px solid ${on ? 'var(--color-persimmon)' : 'var(--color-hairline)'}`,
                backgroundColor: on ? 'var(--color-persimmon)' : 'var(--color-surface)',
                color: on ? 'var(--color-ground)' : 'var(--color-text)',
                fontSize: 'var(--text-small)',
                fontWeight: 600,
                transition: 'background-color var(--duration-fast) var(--ease-out)',
              }}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={on}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
