/**
 * INK & EMBER — v3 palette. Dark, at the client's request.
 *
 * v1 was also dark and was rejected as "not readable", so the important thing
 * to be clear about is what actually went wrong there, because it was not the
 * darkness:
 *
 *   1. A colour rated "fill only" on the specimen page was then used for 11px
 *      body text in six places, at 3.2:1. Here exactly ONE token is barred
 *      from text, it is named `hairline` so it cannot be reached for by
 *      accident, and the specimen fails loudly if it is ever used as type.
 *
 *   2. Type was 11px in a condensed display face. That rule lives in
 *      tokens.css and is unchanged by the theme.
 *
 * What DID have to change going dark is the direction of every hover and the
 * pairing on the accent. #C43C18 — the light build's persimmon — computes
 * 2.8:1 on this ground and fails as text outright. The ember replaces it, and
 * because the ember is bright, a filled button now takes a GROUND-coloured
 * label rather than a bone one: 6.13:1 instead of 2.77:1.
 *
 * tokens.css is the source of truth for rendering; this is the source of truth
 * for anything that reasons about colour. The specimen page catches drift.
 */
export const PALETTE = {
  /* --- Grounds ---------------------------------------------------------- */
  ground: '#14110F', // the page — warm near-black, never #000
  surface: '#221D1A', // cards, fields, raised bands
  shade: '#0C0A09', // scrims and overlays — deeper than the page

  /* --- Text on the ground ----------------------------------------------- */
  text: '#F4EFE6', // primary type
  stone: '#B0A497', // secondary type

  /* --- The light material ------------------------------------------------
     No longer the page. This is what sits ON dark things: button labels,
     type inside the sea band, lightbox captions. */
  bone: '#F7F3EC',

  /* --- Contrast band ----------------------------------------------------- */
  sea: '#0F4348', // the one cool surface in a warm system
  mist: '#9DB3AE', // secondary text ON sea

  /* --- Accent ------------------------------------------------------------ */
  persimmon: '#EE6C3C', // CTA fill and accent text
  persimmonLift: '#F5875C', // hover — BRIGHTER, away from the ground

  /* --- Status ------------------------------------------------------------ */
  kelp: '#5FC79A', // open
  rust: '#D9906B', // closed — warm, states a fact, not an alarm

  /* --- Non-text ---------------------------------------------------------- */
  hairline: '#3A322B', // borders and rules ONLY — never type
} as const

export type PaletteKey = keyof typeof PALETTE

/** Grounds. Measuring these against themselves is meaningless. */
export const GROUNDS: PaletteKey[] = ['ground', 'surface', 'shade', 'sea']

/** Legal as text on the page ground. Every one must clear 4.5:1. */
export const TEXT_ON_GROUND: PaletteKey[] = [
  'text',
  'stone',
  'bone',
  'persimmon',
  'persimmonLift',
  'kelp',
  'rust',
]

/** Legal as text on the sea band. */
export const TEXT_ON_SEA: PaletteKey[] = ['bone', 'text', 'mist']

/**
 * Barred from text at any size. The entire v1 readability failure lives in
 * this one rule, so it is a list of exactly one item and the specimen page
 * asserts it rather than merely labelling it.
 */
export const NEVER_TEXT: PaletteKey[] = ['hairline']
