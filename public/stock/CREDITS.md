# Image provenance

**The stock photography is gone.** Every image in this directory, and every
image in `/public/gallery`, is now the restaurant's own, taken from
[theadelaideoysterhouse.com/gallery](https://theadelaideoysterhouse.com/gallery/)
and re-encoded (max 1600px, mozjpeg q78–80). The directory is still called
`stock` because that name is the contract between `src/lib/images.ts` and the
filesystem; renaming it would only move the same files around.

| File | What it is | Where it appears |
|---|---|---|
| `hero-room.jpg` | Dressed oysters along a wooden board, exposed brick behind | Homepage hero |
| `room-night.jpg` | The back bar, arched shelving stacked with bottles | "After nine" band |
| `oyster-farm.jpg` | Hands shucking at the bar, shells lined up | Provenance section |
| `long-table.jpg` | The Water Street storefront at night, lit from inside | Private events teaser |
| `small-plates.jpg` | A crisp fried plate with sesame, chilli and pickled slaw | Small plates section |

Alt text in `src/lib/images.ts` was rewritten to match — it previously described
the stock photographs, and stale alt text is worse than none.

## Excluded from the client's own gallery page

Nine of the twenty-six images on their gallery page are hosted on
`angelbuttery56153dc027-gityk.wordpress.com`, an unrelated third-party
WordPress site. Provenance and licence unknown, so none of them were taken.
Only the fifteen served from the restaurant's own domain were used.

## Still no per-dish photography

The client's photographs are real, but the menu names and prices in the seed
are **reconstructed**. Pairing a real photograph with an invented dish name is
a worse misrepresentation than pairing it with nothing, so the featured dishes
stay as type. Per-dish photography is an image upload on the menu item itself
in the CMS, ready the moment the real menu lands.

## Still worth asking the client for

- A full room on a busy Thursday, with people in it. Nothing in their gallery
  shows the room full, and the "it gets loud after nine" band is making a
  claim its photograph cannot support.
- A long table set for a group, for the private events section — the storefront
  is standing in for it.
