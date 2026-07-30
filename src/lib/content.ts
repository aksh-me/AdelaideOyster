import { getPayload } from 'payload'
import config from '@payload-config'
import { getVenueStatus, type HoursDoc, type VenueStatus } from './hours'
import {
  FALLBACK_HOURS,
  FALLBACK_HOME,
  FALLBACK_MENU,
  FALLBACK_OYSTERS,
} from './fallback'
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

   WHY THEY FALL BACK TO CONTENT AND NOT TO NOTHING
   They used to degrade to empty values. The build survived, but the deployed
   site had no menu, no oysters and a status pill reading "Closed" at every
   hour of every day — and a visitor reads that as a closed restaurant with no
   food, not as an unprovisioned database. The empty state was designed for
   "the kitchen sold out", which is a different sentence entirely.

   So each getter now degrades to the seed content in src/lib/fallback.ts.
   Payload always wins when it is reachable; the fallback only ever fills a
   hole. See that file for the limits of the arrangement.

   The logging is deliberately not silent, and matters MORE now that the site
   looks complete without a database: nothing on screen will tell you the CMS
   is not connected, so the build log has to.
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
      `\n[content] Payload unavailable — serving the built-in seed content.\n` +
        `[content] Failed on: ${what}\n` +
        `[content]\n` +
        `[content]   PAYLOAD_SECRET  ${process.env.PAYLOAD_SECRET ? 'set' : '*** NOT SET ***'}\n` +
        `[content]   DATABASE_URI    ${process.env.DATABASE_URI ? 'set' : '*** NOT SET ***'}\n` +
        `[content]\n` +
        `[content] Serving the seed content from src/lib/fallback.ts instead, so\n` +
        `[content] the site is complete — but NOTHING IS EDITABLE until a\n` +
        `[content] database exists. The admin panel will have nowhere to write.\n` +
        `[content]\n` +
        `[content] Both vars are required. On Vercel: Project Settings ->\n` +
        `[content] Environment Variables. DATABASE_URI must be a Postgres\n` +
        `[content] connection string; SQLite cannot run on serverless.\n` +
        `[content] Locally: cp .env.example .env, then npm run seed.\n` +
        `[content] Cause: ${error instanceof Error ? error.message : String(error)}\n`,
    )
  }
}

/**
 * A global that has never been written returns an empty object rather than
 * throwing, so "the database is connected but nobody ran the seed" arrives
 * here as a document with no service windows. A restaurant with zero opening
 * hours is not a state worth rendering — it prints "Closed" forever — so it
 * takes the fallback too.
 */
export async function getHours(): Promise<HoursDoc> {
  try {
    const payload = await client()
    const doc = (await payload.findGlobal({ slug: 'hours', depth: 0 })) as unknown as HoursDoc
    return doc?.services?.length ? doc : FALLBACK_HOURS
  } catch (error) {
    warn('hours', error)
    return FALLBACK_HOURS
  }
}

export async function getStatus(now: Date = new Date()): Promise<VenueStatus> {
  return getVenueStatus(await getHours(), now)
}

/** Homepage copy and media. depth 1 resolves the video and poster uploads. */
export async function getHome(): Promise<Home> {
  try {
    const payload = await client()
    const doc = (await payload.findGlobal({ slug: 'home', depth: 1 })) as Home
    // An unseeded global comes back as a bare row. The thesis is the one field
    // whose absence guts a whole section, so it is the tell.
    return doc?.thesis ? doc : FALLBACK_HOME
  } catch (error) {
    warn('home', error)
    return FALLBACK_HOME
  }
}

/**
 * Distinguishes "the collection was never seeded" from "everything sold out".
 * Only the first deserves the fallback — an empty board on a Tuesday night is
 * real information, and overwriting it with seed data would be a lie.
 */
async function isCollectionEmpty(
  payload: Awaited<ReturnType<typeof client>>,
  collection: 'oysters' | 'menu-items',
) {
  const res = await payload.count({ collection })
  return res.totalDocs === 0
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
    if (res.docs.length === 0 && (await isCollectionEmpty(payload, 'oysters'))) {
      return FALLBACK_OYSTERS.filter((o) => o.available).slice(0, limit)
    }
    return res.docs
  } catch (error) {
    warn('oysters', error)
    return FALLBACK_OYSTERS.filter((o) => o.available).slice(0, limit)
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
    if (res.docs.length === 0 && (await isCollectionEmpty(payload, 'menu-items'))) {
      return FALLBACK_MENU.filter((m) => m.featured).slice(0, limit)
    }
    return res.docs
  } catch (error) {
    warn('featured menu', error)
    return FALLBACK_MENU.filter((m) => m.featured).slice(0, limit)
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
    if (res.docs.length === 0 && (await isCollectionEmpty(payload, 'menu-items'))) {
      return FALLBACK_MENU.slice(0, limit)
    }
    return res.docs
  } catch (error) {
    warn('menu', error)
    return FALLBACK_MENU.slice(0, limit)
  }
}
