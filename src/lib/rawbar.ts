/**
 * Shared raw-bar types and labels.
 *
 * Lives outside the components because the board, the merroir map, the guided
 * finder and the homepage rail all need the same region vocabulary — and a
 * second copy of it is how "PE" and "PEI" end up on the same page.
 */

export type Region = 'nl' | 'pe' | 'nb' | 'ns' | 'qc' | 'bc' | 'other'

export const REGION_LABELS: Record<string, string> = {
  nl: 'Newfoundland & Labrador',
  pe: 'Prince Edward Island',
  nb: 'New Brunswick',
  ns: 'Nova Scotia',
  qc: 'Québec',
  bc: 'British Columbia',
  other: 'Elsewhere',
}

/** The shape the board UI actually consumes — narrower than the Payload doc. */
export type BoardOyster = {
  id: string | number
  name: string
  farm?: string | null
  region?: string | null
  localGrown?: boolean | null
  housePick?: boolean | null
  price?: number | null
  salinity?: number | null
  sweetness?: number | null
  minerality?: number | null
  size?: string | null
  tastingNote?: string | null
  shellNotes?: string | null
  lat?: number | null
  lng?: number | null
}
