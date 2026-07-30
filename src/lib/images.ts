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
   There used to be three, one under each featured dish name and price. It
   started as a stock-photography problem — no Unsplash result matches a
   specific dish, so the caption contradicts the picture.

   The client's own photography removed half of that objection but not the
   other half: the menu names and prices in the seed are reconstructed, and
   pairing a real photograph with an invented dish name is a worse lie than
   pairing it with nothing. The dishes stay as text until the menu is real.
   Per-dish photography is already available as a CMS upload on the menu item
   itself.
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

/* Every slot below now holds the restaurant's own photography, taken from
   theadelaideoysterhouse.com/gallery. The filenames are the original stock
   slot names and are deliberately unchanged — they are the contract with
   /public/stock, and renaming them would only move the same files around.
   Alt text describes the photograph that is actually there. */
export const SLOTS: Record<SlotKey, Slot> = {
  hero: {
    file: 'hero-room.jpg',
    alt: 'Dressed oysters lined along a wooden board on a bar table, exposed brick behind',
    label: 'Oysters on the board',
  },
  room: {
    file: 'room-night.jpg',
    alt: 'The back bar, arched shelving stacked with bottles under warm bulbs',
    label: 'The bar after nine',
  },
  story: {
    file: 'oyster-farm.jpg',
    alt: 'Hands shucking oysters at the bar, opened shells lined up on the board',
    label: 'Shucking, at the bar',
  },
  events: {
    file: 'long-table.jpg',
    alt: 'The Water Street storefront at night, lit from inside',
    label: 'The room from the street',
  },
  plates: {
    file: 'small-plates.jpg',
    alt: 'A crisp fried plate with sesame, chilli and pickled slaw',
    label: 'Off the small plates menu',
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
