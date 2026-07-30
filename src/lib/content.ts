import { getPayload } from 'payload'
import config from '@payload-config'
import { getVenueStatus, type HoursDoc, type VenueStatus } from './hours'

/**
 * Server-side content access.
 *
 * Uses Payload's local API rather than HTTP — same process, no network hop, no
 * serialisation round trip. Every consumer is a Server Component, so none of
 * this reaches the client bundle.
 */

async function client() {
  return getPayload({ config })
}

export async function getHours(): Promise<HoursDoc> {
  const payload = await client()
  const doc = await payload.findGlobal({ slug: 'hours', depth: 0 })
  return doc as unknown as HoursDoc
}

export async function getStatus(now: Date = new Date()): Promise<VenueStatus> {
  return getVenueStatus(await getHours(), now)
}

/** Homepage copy and media. depth 1 resolves the video and poster uploads. */
export async function getHome() {
  const payload = await client()
  return payload.findGlobal({ slug: 'home', depth: 1 })
}

/** Tonight's board — availability is the daily toggle, house picks lead. */
export async function getBoard(limit = 24) {
  const payload = await client()
  const res = await payload.find({
    collection: 'oysters',
    where: { available: { equals: true } },
    sort: ['-housePick', 'name'],
    limit,
    depth: 0,
  })
  return res.docs
}

/**
 * Published review quotes. Expected to return zero rows for now — see the
 * Reviews collection for why this one is never seeded.
 */
export async function getReviews(limit = 3) {
  const payload = await client()
  const res = await payload.find({
    collection: 'reviews',
    where: { published: { equals: true } },
    limit,
    depth: 0,
  })
  return res.docs
}

export async function getFeaturedMenu(limit = 3) {
  const payload = await client()
  const res = await payload.find({
    collection: 'menu-items',
    where: { featured: { equals: true }, available: { equals: true } },
    sort: 'sortOrder',
    limit,
    depth: 1,
  })
  return res.docs
}
