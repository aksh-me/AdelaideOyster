/**
 * A 1–5 taste axis.
 *
 * 6px rounded bar, visible track, and the value spelled out beside it. v1 drew
 * these as five 2px hairlines with no numeric value — legible in a screenshot,
 * not at a glance on a phone, and part of what the client meant by "not
 * readable".
 *
 * The bar is aria-hidden and paired with a full sentence for assistive tech,
 * so a screen reader gets "Brine 4 out of 5, where 1 is mild and 5 is big and
 * briny" rather than a row of meaningless marks.
 */
export function TasteMeter({
  label,
  value,
  low,
  high,
  labelWidth = '3.25rem',
}: {
  label: string
  value: number
  low: string
  high: string
  labelWidth?: string
}) {
  const v = Math.max(1, Math.min(5, Math.round(value)))

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
      <span className="label" style={{ width: labelWidth, color: 'var(--color-stone)' }}>
        {label}
      </span>

      <span
        aria-hidden="true"
        style={{
          flex: 1,
          height: 6,
          borderRadius: 999,
          backgroundColor: 'var(--color-hairline)',
          display: 'block',
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            display: 'block',
            height: '100%',
            width: `${(v / 5) * 100}%`,
            backgroundColor: 'var(--color-persimmon)',
            borderRadius: 999,
          }}
        />
      </span>

      <span
        aria-hidden="true"
        style={{ fontSize: 'var(--text-small)', color: 'var(--color-stone)', width: '2.25rem' }}
      >
        {v}/5
      </span>

      <span className="sr-only">
        {label} {v} out of 5, where 1 is {low} and 5 is {high}.
      </span>
    </div>
  )
}

export const AXES = [
  { key: 'salinity', label: 'Brine', low: 'mild', high: 'big and briny' },
  { key: 'sweetness', label: 'Sweet', low: 'lean', high: 'sweet' },
  { key: 'minerality', label: 'Stone', low: 'soft', high: 'sharp and stony' },
] as const
