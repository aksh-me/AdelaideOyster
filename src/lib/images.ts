import fs from 'node:fs'
import path from 'node:path'

/* ==========================================================================
   IMAGE SLOTS

   Drop a file into /public/stock/ with the matching filename and it appears.
   No code change, no CMS step, no rebuild of anything but the page. If the
   file is not there, the designed placeholder renders instead.

   Existence is checked on the server at render time rather than assumed,
   because <Image src="/stock/missing.jpg"> renders a broken frame at runtime
   instead of failing loudly at build. A missing photograph should degrade to
   the placeholder, never to a broken image icon.

   WHY THERE IS NO PER-DISH SLOT
   There used to be three, one under each featured dish name and price. Two
   problems killed them.

   First, pairing a stock photograph with a named dish and a real price
   misrepresents the restaurant's food.

   Second — and this is what settled it — the matches do not exist. Searching
   "Korean fried chicken" on Unsplash returns Southern fried chicken on black
   backgrounds: wrong dish, wrong light, and obvious to anyone who reads the
   caption beneath it.

   So the section carries ONE honest atmosphere image of a shared table and the
   dishes stay as text. Per-dish photography remains available as a CMS upload
   on the menu item itself, for when the client supplies their own.
   ========================================================================== */

export type SlotKey =
  | 'hero'
  | 'room'
  | 'story'
  | 'events'
  | 'plates'

type Slot = {
  file: string
  alt: string
  /** Shown in the placeholder so a reviewer knows what is missing. */
  label: string
}

export const SLOTS: Record<SlotKey, Slot> = {
  hero: {
    file: 'hero-room.jpg',
    alt: 'The dining room at The Adelaide Oyster House during evening service',
    label: 'The room, mid-service',
  },
  room: {
    file: 'room-night.jpg',
    alt: 'A busy bar at night, guests talking over drinks',
    label: 'The room after nine',
  },
  story: {
    file: 'oyster-farm.jpg',
    alt: 'Freshly harvested oysters in a basket by cold Atlantic water',
    label: 'Oysters, close and cold',
  },
  events: {
    file: 'long-table.jpg',
    alt: 'A long table set for a large group',
    label: 'A full table',
  },
  plates: {
    file: 'small-plates.jpg',
    alt: 'A table of shared small plates with hands reaching in',
    label: 'A table of small plates',
  },
}

const STOCK_DIR = path.join(process.cwd(), 'public', 'stock')

/** Accepts any common extension, so .jpg / .jpeg / .webp / .avif all work. */
function resolveFile(base: string): string | null {
  const stem = base.replace(/\.[^.]+$/, '')
  for (const ext of ['.avif', '.webp', '.jpg', '.jpeg', '.png']) {
    const candidate = `${stem}${ext}`
    try {
      if (fs.existsSync(path.join(STOCK_DIR, candidate))) return `/stock/${candidate}`
    } catch {
      // Filesystem unavailable (edge runtime); fall through to the placeholder.
    }
  }
  return null
}

export type ResolvedSlot = {
  src: string | null
  alt: string
  label: string
}

export function image(key: SlotKey): ResolvedSlot {
  const slot = SLOTS[key]
  return { src: resolveFile(slot.file), alt: slot.alt, label: slot.label }
}

/** Slots still waiting on a photograph. Surfaced in the launch checks. */
export function emptySlots(): SlotKey[] {
  return (Object.keys(SLOTS) as SlotKey[]).filter((k) => resolveFile(SLOTS[k].file) === null)
}
