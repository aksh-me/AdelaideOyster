import { Fraunces, Instrument_Sans } from 'next/font/google'

/* ==========================================================================
   TYPE SYSTEM — v2

   Both faces are open-source, so there is no licence to buy and no stand-in
   to swap later. v1 shipped metric-matched placeholders for Canela, Druk and
   Söhne; that indirection is gone.

   THE FACES

   Fraunces — display only. A warm variable serif with real optical sizing, so
   it holds its colour at 5.5rem and at 1.75rem without looking like two
   different fonts. Chosen over the usual Playfair/Cormorant defaults because
   this project must not read as generated, and those two are the first
   suggestions any generator makes.

   Instrument Sans — body and UI. Deliberately NOT Inter. Inter is the default
   of every AI-produced layout, and "not generative" is a stated constraint.
   Instrument Sans is a touch warmer, holds up at 15px, and pairs with Fraunces
   without either fighting for attention.

   THE RULE THAT MATTERS
   Fraunces never sets a label, a button, a nav item, or a form field. v1 set
   every one of those in an 11px condensed display face and the client's word
   for the result was "not readable". Display faces go at display size. UI is
   Instrument Sans, sentence case, 15px floor.
   ========================================================================== */

export const fontDisplay = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display-src',
  // opsz lets the face self-adjust between hero and sub-head sizes.
  // SOFT rounds the terminals slightly — this is the "warm, not austere"
  // correction to v1 in a single axis value.
  axes: ['SOFT', 'opsz'],
  weight: 'variable',
})

export const fontUi = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-ui-src',
  weight: 'variable',
})

export const fontVariables = [fontDisplay.variable, fontUi.variable].join(' ')

/**
 * Surfaced so the specimen page can state which faces are actually rendering.
 * Both are live — there is no pending licence, unlike v1.
 */
export const TYPE_STATUS = [
  {
    token: '--font-display',
    face: 'Fraunces',
    role: 'Display and headings only. Never UI.',
    licensed: true,
  },
  {
    token: '--font-ui',
    face: 'Instrument Sans',
    role: 'Body, UI, labels, forms. Everything you read.',
    licensed: true,
  },
] as const
