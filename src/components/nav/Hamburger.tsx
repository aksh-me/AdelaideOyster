'use client'

/* ==========================================================================
   HAMBURGER

   Two lines, not three. Three-line icons need the middle bar to fade out
   separately, which produces a visible dead frame mid-morph; two lines rotate
   directly into the X with nothing to hide.

   ICON ONLY, NO LABEL — deliberately. This site already has a nav item called
   "Menu" that means food. A button reading "Menu" next to it is genuinely
   ambiguous, so the trigger is an icon with an accessible name instead.

   The morph is pure CSS on data-open, so it costs no JavaScript per frame and
   the reduced-motion path is a plain instant swap.
   ========================================================================== */

export function Hamburger({
  open,
  onClick,
  controls,
}: {
  open: boolean
  onClick: () => void
  controls: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close navigation' : 'Open navigation'}
      className="burger tap lg:hidden"
      data-open={open ? 'true' : 'false'}
    >
      <span className="burger-box" aria-hidden="true">
        <span className="burger-line" />
        <span className="burger-line" />
      </span>
    </button>
  )
}
