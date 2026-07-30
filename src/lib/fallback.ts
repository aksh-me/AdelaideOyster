import { HOURS_SEED, HOME_SEED, OYSTERS_SEED, MENU_SEED } from '@/payload/seed/data'
import type { HoursDoc } from './hours'
import type { Home, MenuItem, Oyster } from '@/payload-types'

/* ==========================================================================
   CONTENT WITHOUT A DATABASE

   The site used to render empty states when Payload was unreachable: no menu,
   no board, no hours, and a status pill reading "Closed" every hour of every
   day. That is correct behaviour for a build machine and completely wrong
   behaviour for a live deploy — a visitor cannot tell "our database is not
   provisioned" from "this restaurant is closed and has no food", and the
   second reading is the one that costs the client a booking.

   So the seed content is now the fallback. It is the same data `npm run seed`
   writes, imported directly, shaped into the document types the components
   already consume. A deploy with no DATABASE_URI serves a complete, correct
   site; the moment a database is connected, Payload wins and the CMS becomes
   the source of truth. Nothing about the components changes either way.

   THE HONEST LIMIT
   This makes the site *look* right, so the build warning matters more, not
   less. Menu prices in the seed are still invented, and the editor cannot
   change anything until a database exists — edits in the admin panel would
   have nothing to write to. The warning in content.ts says so explicitly.
   ========================================================================== */

const STAMP = '2026-07-30T00:00:00.000Z'

export const FALLBACK_HOURS: HoursDoc = HOURS_SEED

export const FALLBACK_HOME: Home = {
  id: 1,
  ...HOME_SEED,
  updatedAt: STAMP,
  createdAt: STAMP,
} as Home

/* Ids are positional and stable. Nothing links to them across a request, but
   React needs a key and the map markers need a distinct value. */
export const FALLBACK_OYSTERS: Oyster[] = OYSTERS_SEED.map((o, i) => ({
  ...o,
  id: i + 1,
  slug: o.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  updatedAt: STAMP,
  createdAt: STAMP,
}))

/* sortOrder mirrors the seed's own stride, so the fallback ordering and the
   seeded ordering are the same list. */
export const FALLBACK_MENU: MenuItem[] = MENU_SEED.map((m, i) => ({
  ...m,
  id: i + 1,
  dietary: [...m.dietary],
  available: true,
  sortOrder: (i + 1) * 10,
  updatedAt: STAMP,
  createdAt: STAMP,
}))
