import { getPayload } from 'payload'
import config from '@payload-config'
import { getVenueStatus, type HoursDoc, type VenueStatus } from './hours'
import type { Home } from '@/payload-types'

/* ==========================================================================
   SERVER-SIDE CONTENT ACCESS

   Uses Payload's local API rather than HTTP — same process, no network hop,
   no serialisation round trip. Every consumer is a Server Component, so none
   of this reaches the client bundle.

   WHY EVERY READ IS WRAPPED
   These run during static generation. A clean CI clone has no database, so an
   unguarded query throws `no such table: hours` and takes the whole build
   down — which is exactly how the first Vercel deploy failed.

   A missing database is a configuration problem, not a reason for the site to
   be unbuildable. So each getter degrades to a safe empty value and logs
   loudly. The empty states are already designed: "Nothing on ice just now",
   the board's closed copy, an absent proof bar. The site renders, and the
   warning in the build log says precisely what is wrong.

   The logging is deliberately not silent. Swallowing this quietly would mean
   a production deploy could serve an empty restaurant and look fine.
   ========================================================================== */

async function client() {
  return getPayload({ config })
}

let warned = false

function warn(what: string, error: unknown) {
  // One warning per build, not one per query — six identical stack traces
  // bury the signal.
  if (!warned) {
    warned = true
    console.warn(
      `\n[content] Payload unavailable — rendering empty states.\n` +
        `[content] Failed on: ${what}\n` +
        `[content]\n` +
        `[content]   PAYLOAD_SECRET  ${process.env.PAYLOAD_SECRET ? 'set' : '*** NOT SET ***'}\n` +
        `[content]   DATABASE_URI    ${process.env.DATABASE_URI ? 'set' : '*** NOT SET ***'}\n` +
        `[content]\n` +
        `[content] Both are required. On Vercel: Project Settings -> Environment\n` +
        `[content] Variables. DATABASE_URI must be a Postgres connection string;\n` +
        `[content] SQLite cannot run on serverless.\n` +
        `[content] Locally: cp .env.example .env, then npm run seed.\n` +
        `[content] Cause: ${error instanceof Error ? error.message : String(error)}\n`,
    )
  }
}

const EMPTY_HOURS: HoursDoc = { services: [], exceptions: [], barWalkInOnly: true }

export async function getHours(): Promise<HoursDoc> {
  try {
    const payload = await client()
    return (await payload.findGlobal({ slug: 'hours', depth: 0 })) as unknown as HoursDoc
  } catch (error) {
    warn('hours', error)
    return EMPTY_HOURS
  }
}

export async function getStatus(now: Date = new Date()): Promise<VenueStatus> {
  return getVenueStatus(await getHours(), now)
}

/** Homepage copy and media. depth 1 resolves the video and poster uploads. */
export async function getHome(): Promise<Home> {
  try {
    const payload = await client()
    return (await payload.findGlobal({ slug: 'home', depth: 1 })) as Home
  } catch (error) {
    warn('home', error)
    // Every field on this global is optional at the type level, so an empty
    // object is a valid shape. Sections that read a missing field already
    // handle it — the thesis and captions are all conditionally rendered.
    return {} as Home
  }
}

/** Tonight's board — availability is the daily toggle, house picks lead. */
export async function getBoard(limit = 24) {
  try {
    const payload = await client()
    const res = await payload.find({
      collection: 'oysters',
      where: { available: { equals: true } },
      sort: ['-housePick', 'name'],
      limit,
      depth: 0,
    })
    return res.docs
  } catch (error) {
    warn('oysters', error)
    return []
  }
}

/**
 * Published review quotes. Expected to return zero rows — see the Reviews
 * collection for why this one is never seeded.
 */
export async function getReviews(limit = 3) {
  try {
    const payload = await client()
    const res = await payload.find({
      collection: 'reviews',
      where: { published: { equals: true } },
      limit,
      depth: 0,
    })
    return res.docs
  } catch (error) {
    warn('reviews', error)
    return []
  }
}

export async function getFeaturedMenu(limit = 3) {
  try {
    const payload = await client()
    const res = await payload.find({
      collection: 'menu-items',
      where: { featured: { equals: true }, available: { equals: true } },
      sort: 'sortOrder',
      limit,
      depth: 1,
    })
    return res.docs
  } catch (error) {
    warn('featured menu', error)
    return []
  }
}

/** The full menu, for /menu. */
export async function getMenu(limit = 300) {
  try {
    const payload = await client()
    const res = await payload.find({
      collection: 'menu-items',
      where: { available: { equals: true } },
      sort: 'sortOrder',
      limit,
      depth: 0,
    })
    return res.docs
  } catch (error) {
    warn('menu', error)
    return []
  }
}
