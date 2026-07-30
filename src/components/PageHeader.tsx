/**
 * Shared masthead for interior routes.
 *
 * Interior pages deliberately do not repeat the homepage hero. Running the
 * same split-image treatment on every route would turn a signature into
 * wallpaper. They get type, space and a rule instead.
 */
export function PageHeader({
  eyebrow,
  title,
  lede,
  id = 'page-heading',
}: {
  eyebrow: string
  title: string
  lede?: string
  id?: string
}) {
  return (
    <header className="shell" style={{ paddingBlock: 'clamp(2.5rem, 6vh, 4.5rem) 0' }}>
      <div className="grid-adelaide">
        <div className="col-main">
          <p className="label" style={{ color: 'var(--color-persimmon)' }}>
            {eyebrow}
          </p>
          <h1
            id={id}
            style={{
              marginTop: '0.85rem',
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1--line-height)',
              letterSpacing: 'var(--text-h1--letter-spacing)',
            }}
          >
            {title}
          </h1>
          {lede && (
            <p
              className="measure"
              style={{
                marginTop: '1.25rem',
                fontSize: 'var(--text-lede)',
                lineHeight: 'var(--text-lede--line-height)',
                color: 'var(--color-stone)',
              }}
            >
              {lede}
            </p>
          )}
        </div>
      </div>
    </header>
  )
}
