'use client'

import { useState } from 'react'
import { REGION_LABELS, type BoardOyster } from '@/lib/rawbar'
import { VENUE } from '@/lib/venue'

/* ==========================================================================
   MERROIR MAP — where tonight's board came from

   Hand-drawn SVG rather than Mapbox, on purpose. This map has exactly one
   job: show relative positions of a dozen farms against the restaurant. An
   SVG does that in about 2kb with no token, no network request and no failure
   mode. Mapbox earns its weight on /visit, where the job is navigation.

   Light theme now — ink marks on bone, persimmon for the room and for
   Newfoundland-grown. The lines from each farm to the room ARE the argument
   of the section: this all came from close by.

   Projection is a plain equirectangular fit to the bounding box. At this
   scale the distortion is invisible and the maths stays legible.
   ========================================================================== */

const BOUNDS = { west: -67.5, east: -52.0, south: 43.2, north: 51.8 }
const W = 600
const H = 440

function project(lat: number, lng: number) {
  return {
    x: ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W,
    y: ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H,
  }
}

export function MerroirMap({ oysters }: { oysters: BoardOyster[] }) {
  const [active, setActive] = useState<string | number | null>(null)

  const plotted = oysters.filter((o) => typeof o.lat === 'number' && typeof o.lng === 'number')
  if (plotted.length === 0) return null

  const venue = project(VENUE.lat, VENUE.lng)
  const current = plotted.find((o) => o.id === active) ?? null

  return (
    <div className="grid-adelaide" style={{ rowGap: '2rem', alignItems: 'start' }}>
      <div className="col-half-a">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', height: 'auto' }}
          role="img"
          aria-label={`Map of where tonight's ${plotted.length} varietals were grown`}
        >
          {/* Faint graticule — engraving, not cartography. */}
          <g opacity="0.5">
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={`h${f}`} x1="0" y1={H * f} x2={W} y2={H * f} stroke="var(--color-hairline)" strokeWidth="1" />
            ))}
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={`v${f}`} x1={W * f} y1="0" x2={W * f} y2={H} stroke="var(--color-hairline)" strokeWidth="1" />
            ))}
          </g>

          {plotted.map((o) => {
            const p = project(o.lat!, o.lng!)
            const on = active === o.id
            return (
              <line
                key={`l-${o.id}`}
                x1={p.x}
                y1={p.y}
                x2={venue.x}
                y2={venue.y}
                stroke={o.localGrown ? 'var(--color-persimmon)' : 'var(--color-stone)'}
                strokeWidth={on ? 1.6 : 0.8}
                opacity={on ? 0.9 : 0.3}
              />
            )
          })}

          {/* The room. Mist rather than sea: the sea token is a background
              colour and computes 1.7:1 against the ground, so on a dark map
              the one mark that has to be findable was the one that vanished. */}
          <circle cx={venue.x} cy={venue.y} r="6" fill="var(--color-mist)" />
          <circle cx={venue.x} cy={venue.y} r="14" fill="none" stroke="var(--color-mist)" strokeWidth="1" opacity="0.5" />
          {/* St. John's is the easternmost point on this map, so the label has
              to run back into the frame or it clips at the viewBox edge. */}
          <text
            x={venue.x - 20}
            y={venue.y + 5}
            textAnchor="end"
            fill="var(--color-text)"
            fontSize="13"
            fontWeight="600"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            The Adelaide
          </text>

          {plotted.map((o) => {
            const p = project(o.lat!, o.lng!)
            const on = active === o.id
            return (
              <g
                key={o.id}
                onMouseEnter={() => setActive(o.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(o.id)}
                onBlur={() => setActive(null)}
                tabIndex={0}
                role="button"
                aria-label={`${o.name}, ${o.farm ?? ''}`}
                style={{ cursor: 'pointer' }}
              >
                {/* Generous invisible hit area — the visible dot is 5px. */}
                <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={on ? 7 : 5}
                  fill={o.localGrown ? 'var(--color-persimmon)' : 'var(--color-text)'}
                />
                {on && (
                  <circle cx={p.x} cy={p.y} r="13" fill="none" stroke="var(--color-persimmon)" strokeWidth="1.5" />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="col-half-b">
        {/* Fixed min-height so hovering never reflows the page. */}
        <div className="card" style={{ padding: '1.5rem', minHeight: '11rem' }}>
          {current ? (
            <>
              <h3 style={{ fontSize: 'var(--text-h3)' }}>{current.name}</h3>
              <p style={{ marginTop: '0.35rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
                {current.farm}
                {current.region ? ` · ${REGION_LABELS[current.region] ?? current.region}` : ''}
              </p>
              <p style={{ marginTop: '0.75rem', fontSize: 'var(--text-small)', lineHeight: 1.55 }}>
                {current.tastingNote}
              </p>
            </>
          ) : (
            <p style={{ fontSize: 'var(--text-small)', lineHeight: 1.6, color: 'var(--color-stone)' }}>
              Hover or tab through the marks to see where each one was grown.
              Marks in <span style={{ color: 'var(--color-persimmon)', fontWeight: 600 }}>persimmon</span>{' '}
              are Newfoundland water.
            </p>
          )}
        </div>

        <ul style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {plotted.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                onMouseEnter={() => setActive(o.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(o.id)}
                onBlur={() => setActive(null)}
                className="tap"
                style={{
                  paddingInline: '0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  border: `1px solid ${active === o.id ? 'var(--color-persimmon)' : 'var(--color-hairline)'}`,
                  fontSize: 'var(--text-small)',
                  color: active === o.id ? 'var(--color-persimmon)' : 'var(--color-text)',
                  backgroundColor: 'transparent',
                }}
              >
                {o.name}
                {o.localGrown && <span style={{ color: 'var(--color-persimmon)' }}> · NL</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
