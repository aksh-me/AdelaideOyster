'use client'

import { useMemo, useState } from 'react'

type Item = {
  id: string | number
  name: string
  description?: string | null
  price?: number | null
  section?: string | null
  dietary?: string[] | null
}

const FILTERS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'spicy', label: 'Spicy' },
] as const

const TAGS: Record<string, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'gluten-free': 'Gluten-free',
  'gf-optional': 'GF on request',
  shellfish: 'Shellfish',
  nuts: 'Nuts',
  spicy: 'Spicy',
}

/**
 * The menu.
 *
 * This component is the whole reason the JPEG had to die. Every dish is real
 * HTML text — readable by search engines, by answer engines, by screen
 * readers, and by somebody standing outside at 5pm.
 *
 * Filters are client-side over already-rendered rows, so the complete menu is
 * in the initial HTML. Filtering hides; it never fetches.
 */
export function MenuBoard({
  items,
  sectionLabels,
  sectionOrder,
}: {
  items: Item[]
  sectionLabels: Record<string, string>
  sectionOrder: string[]
}) {
  const [active, setActive] = useState<string[]>([])

  const toggle = (v: string) =>
    setActive((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]))

  const filtered = useMemo(() => {
    if (active.length === 0) return items
    // AND, not OR. Someone filtering vegan AND gluten-free needs both; an OR
    // here hands them a list they cannot eat from.
    return items.filter((item) =>
      active.every(
        (tag) =>
          item.dietary?.includes(tag) ||
          (tag === 'gluten-free' && item.dietary?.includes('gf-optional')),
      ),
    )
  }, [items, active])

  const grouped = useMemo(() => {
    const map = new Map<string, Item[]>()
    for (const item of filtered) {
      const key = item.section ?? 'other'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(item)
    }
    return sectionOrder.filter((s) => map.has(s)).map((s) => ({ section: s, items: map.get(s)! }))
  }, [filtered, sectionOrder])

  return (
    <>
      {/* Sticky offset tracks the header's LIVE height. It was hardcoded at
          4.5rem while the header condenses to 3.75rem on scroll, which opened a
          12px window between the two — menu rows were visibly sliding through
          the gap. --header-h is published by SiteHeader. */}
      <div
        style={{
          position: 'sticky',
          top: 'var(--header-h, 4.5rem)',
          zIndex: 20,
          backgroundColor: 'var(--color-ground)',
          borderBottom: '1px solid var(--color-hairline)',
        }}
      >
        {/* Same shell + grid + col-main as the list below, so the filter pills
            sit on the identical left edge as the dish names. Previously these
            were in .shell directly and the list was indented to column 2. */}
        <div className="shell grid-adelaide" style={{ paddingBlock: '1rem' }}>
          <fieldset className="col-main" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="sr-only">Filter the menu by dietary need</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              {FILTERS.map((f) => {
                const on = active.includes(f.value)
                return (
                  <label
                    key={f.value}
                    className="tap chip cursor-pointer"
                    style={{
                      paddingInline: '0.95rem',
                      borderRadius: 'var(--radius-pill)',
                      border: `1px solid ${on ? 'var(--color-persimmon)' : 'var(--color-hairline)'}`,
                      backgroundColor: on ? 'var(--color-persimmon)' : 'transparent',
                      color: on ? 'var(--color-ground)' : 'var(--color-text)',
                      fontSize: 'var(--text-small)',
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(f.value)}
                      className="sr-only"
                    />
                    {f.label}
                  </label>
                )
              })}
              {active.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActive([])}
                  className="tap"
                  style={{
                    fontSize: 'var(--text-small)',
                    color: 'var(--color-stone)',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    paddingInline: '0.5rem',
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </fieldset>
          <p className="sr-only" aria-live="polite">
            {filtered.length} of {items.length} items shown.
          </p>
        </div>
      </div>

      <div className="shell section-y">
        <div className="grid-adelaide">
          <div className="col-main">
            {grouped.length === 0 ? (
              <p className="measure" style={{ fontSize: 'var(--text-lede)', color: 'var(--color-stone)' }}>
                Nothing matches all of those at once. Clear a filter, or ask your
                server — the kitchen adapts more than this page can.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
                {grouped.map(({ section, items: rows }) => (
                  <section key={section} aria-labelledby={`sec-${section}`}>
                    <h2
                      id={`sec-${section}`}
                      style={{
                        fontSize: 'var(--text-h2)',
                        lineHeight: 'var(--text-h2--line-height)',
                        // Clear the header AND the sticky filter bar, so an
                        // anchor jump does not park the heading underneath them.
                        scrollMarginTop: 'calc(var(--header-h, 4.5rem) + 5.5rem)',
                      }}
                    >
                      {sectionLabels[section] ?? section}
                    </h2>

                    <ul style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                      {rows.map((item) => (
                        <li
                          key={item.id}
                          className="rule-t"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto',
                            gap: '0 1.5rem',
                            paddingBlock: '1.25rem',
                            alignItems: 'baseline',
                          }}
                        >
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--text-body)', fontWeight: 600 }}>
                              {item.name}
                            </h3>
                            {item.description && (
                              <p
                                className="measure"
                                style={{
                                  marginTop: '0.3rem',
                                  fontSize: 'var(--text-small)',
                                  lineHeight: 1.55,
                                  color: 'var(--color-stone)',
                                }}
                              >
                                {item.description}
                              </p>
                            )}
                            {item.dietary && item.dietary.length > 0 && (
                              <ul style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                {item.dietary.map((tag) => (
                                  <li
                                    key={tag}
                                    className="label"
                                    style={{
                                      padding: '0.2rem 0.45rem',
                                      borderRadius: 'var(--radius-sm)',
                                      border: '1px solid var(--color-hairline)',
                                      color: 'var(--color-stone)',
                                    }}
                                  >
                                    {TAGS[tag] ?? tag}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <span
                            style={{
                              fontSize: 'var(--text-body)',
                              fontWeight: 600,
                              color: 'var(--color-persimmon)',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {typeof item.price === 'number' ? `$${item.price}` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}

            <p
              className="rule-t"
              style={{
                marginTop: '3rem',
                paddingTop: '1.5rem',
                fontSize: 'var(--text-small)',
                lineHeight: 1.6,
                color: 'var(--color-stone)',
              }}
            >
              Dietary tags are a guide, not a guarantee — this is a shellfish
              kitchen and everything shares a space. Tell your server about any
              allergy and they will walk you through what is genuinely safe.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
