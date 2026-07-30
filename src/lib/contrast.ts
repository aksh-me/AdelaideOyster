/**
 * WCAG 2.1 contrast maths.
 *
 * These ratios are COMPUTED, not transcribed. The specimen page renders them
 * live from the same hex values the tokens use, so a palette edit that breaks
 * accessibility shows up the moment the page reloads rather than in an audit
 * three weeks later.
 */

export type Rgb = { r: number; g: number; b: number }

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

/** Relative luminance per WCAG 2.1 §Relative luminance. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const channel = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Contrast ratio between two hex colours, 1–21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

export type WcagVerdict = {
  ratio: number
  /** Normal-size body text, ≥4.5:1 */
  aaText: boolean
  /** Large text (≥24px, or ≥18.66px bold), ≥3:1 */
  aaLarge: boolean
  /** Enhanced, ≥7:1 */
  aaaText: boolean
  /** UI components and graphical objects, ≥3:1 */
  uiComponent: boolean
  label: string
}

export function judge(fg: string, bg: string): WcagVerdict {
  const ratio = contrastRatio(fg, bg)
  const aaText = ratio >= 4.5
  const aaLarge = ratio >= 3
  const aaaText = ratio >= 7
  const uiComponent = ratio >= 3

  let label: string
  if (aaaText) label = 'AAA'
  else if (aaText) label = 'AA'
  else if (aaLarge) label = 'AA Large only'
  else label = 'FAIL'

  return { ratio, aaText, aaLarge, aaaText, uiComponent, label }
}

export const formatRatio = (n: number) => `${n.toFixed(2)}:1`
