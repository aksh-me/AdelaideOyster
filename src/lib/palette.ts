/**
 * BONE & PERSIMMON — v2 palette.
 *
 * Replaces "Candlelit Brass". That system was dark-dominant, and the client's
 * verdict was that it was not readable. Two things went wrong there and both
 * are structurally prevented here:
 *
 *   1. A colour rated "fill only" on the specimen page was then used for 11px
 *      body text in six places, at 3.2:1. Here exactly ONE token is barred
 *      from text, it is named `hairline` so it cannot be reached for by
 *      accident, and the specimen fails loudly if it is ever used as type.
 *
 *   2. Hover states brightened. On a light ground brightening drops label
 *      contrast — the first persimmon considered here computed to 3.62:1 and
 *      was discarded. On this palette hover goes DARKER.
 *
 * tokens.css is the source of truth for rendering; this is the source of truth
 * for anything that reasons about colour. The specimen page catches drift.
 */
export const PALETTE = {
  /* --- Grounds ---------------------------------------------------------- */
  bone: '#F7F3EC', // primary ground — warm, never pure white
  sand: '#EDE5D8', // cards, raised surfaces, secondary bands

  /* --- Text on light ---------------------------------------------------- */
  ink: '#241F1B', // primary text — warm charcoal, not black
  stone: '#5C544C', // secondary text

  /* --- Contrast band ---------------------------------------------------- */
  sea: '#0E3B3F', // full-width dark bands — punctuation, not the page
  mist: '#9DB3AE', // secondary text ON sea

  /* --- Accent ----------------------------------------------------------- */
  persimmon: '#C43C18', // CTA fill and accent text
  persimmonDeep: '#A93214', // hover — darker, never brighter

  /* --- Status ----------------------------------------------------------- */
  kelp: '#1E6B4F', // open
  rust: '#8A4B32', // closed — warm, states a fact, not an alarm

  /* --- Non-text --------------------------------------------------------- */
  hairline: '#D8CFC0', // borders and rules ONLY — never type
} as const

export type PaletteKey = keyof typeof PALETTE

/** Grounds. Measuring these against themselves is meaningless. */
export const GROUNDS: PaletteKey[] = ['bone', 'sand', 'sea']

/** Legal as text on the light ground. Every one must clear 4.5:1. */
export const TEXT_ON_BONE: PaletteKey[] = [
  'ink',
  'stone',
  'sea',
  'persimmon',
  'persimmonDeep',
  'kelp',
  'rust',
]

/** Legal as text on the sea band. */
export const TEXT_ON_SEA: PaletteKey[] = ['bone', 'sand', 'mist']

/**
 * Barred from text at any size. The entire v1 readability failure lives in
 * this one rule, so it is a list of exactly one item and the specimen page
 * asserts it rather than merely labelling it.
 */
export const NEVER_TEXT: PaletteKey[] = ['hairline']
