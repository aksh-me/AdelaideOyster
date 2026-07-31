# The Adelaide Oyster House

Website for [The Adelaide Oyster House](https://theadelaideoysterhouse.com/),
334 Water Street, St. John's, Newfoundland.

Next.js 15 · React 19 · Payload 3 · Tailwind v4

---

## Getting started

```bash
npm install
cp .env.example .env        # then set PAYLOAD_SECRET to any long random string
npm run seed                # creates the admin user and reconstructed content
npm run dev
```

- Site — http://localhost:3000
- Admin — http://localhost:3000/admin
- Design system — http://localhost:3000/specimen

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build (writes to `.next-prod`, see below) |
| `npm run test` | Node test runner — currently the hours engine |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run seed` | Idempotent content seed |
| `npm run check` | Read-only integrity check on the database |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after a schema change |

**Builds write to `.next-prod`, not `.next`.** Sharing one directory means
`next build` deletes the chunks a running dev server is still serving — the page
then returns 200 with valid HTML while `main-app.js` 404s, so React never
hydrates and every client component silently does nothing. It looks exactly like
a component bug.

## Architecture

```
src/
  app/(site)/       public routes
  app/(payload)/    admin panel — its own route group, no shared styling
  app/actions/      server actions (enquiry form, subscribe)
  components/
    home/ menu/ nav/ rawbar/ visit/ motion/ ui/
  lib/              hours engine, schema.org, palette, contrast, venue, images
  payload/          collections, globals, seed
  styles/           tokens · grid · texture · motion · app
```

**Database.** SQLite locally, Postgres in production — chosen from
`DATABASE_URI` at startup in `src/payload.config.ts`, no code change either way.

**The site renders without a database.** Every read in `src/lib/content.ts`
falls back to the seed content in `src/lib/fallback.ts`, so a deploy with no
`DATABASE_URI` still serves the full menu, board and hours instead of an empty
restaurant that reads as permanently closed. Payload always wins when it is
reachable. The build log says loudly when the fallback is in use, because
nothing on screen will — and until a database exists, the client cannot edit
anything.

**Hours.** `src/lib/hours.ts` resolves everything against `America/St_Johns`,
which is UTC-3:30 in winter and UTC-2:30 on daylight time. It also handles
services running past midnight and holiday exceptions. Covered by tests —
`npm run test` — because a half-hour offset is wrong in a way that does not look
like a bug.

## Design system

Palette **Ink & Ember** — dark, at the client's request — typography
**Fraunces + Instrument Sans**, both open-source. `/specimen` computes every
contrast ratio live from the tokens, so a palette edit that breaks
accessibility fails visibly on reload.

**On going dark.** v1 was dark and was rejected as "not readable", so the
regression table on `/specimen` exists to show what actually went wrong there:
11px type, a condensed display face doing UI work, and body copy at 3.2:1. The
ground is the same near-black; every one of those failures is fixed. Nothing on
the site is below 4.5:1 and most of it is AAA.

Four rules the system enforces:

1. Nothing you read sits below 15px. 13px exists for short labels only.
2. The display face never sets UI — no nav, buttons, labels or form fields.
3. No text below 4.5:1 anywhere. `--color-hairline` is barred from text and
   `/specimen` asserts it rather than labelling it.
4. Hover moves *away* from the ground — brighter here, darker on a light
   theme. A filled control whose label washes out on hover is the same bug
   either way.

Token names are roles, not colours: `--color-ground`, `--color-surface`,
`--color-text`, `--color-stone`. Restoring a light theme is a matter of
re-pointing those four plus the accent — the components do not care.

## Before this goes live

Content in the repository is **reconstructed**, not supplied by the restaurant.
All of it needs replacing:

- [x] ~~Hours~~ — now real, from the business Google profile: seven days, noon to midnight.
- [x] ~~Rating~~ — now real: 4.5 across 886 Google reviews, sourced and dated.
- [ ] **Menu prices are invented.** Plausible for St. John's, entirely fabricated.
- [ ] **The Newfoundland oyster farm name is a placeholder.**
- [ ] **"since 2013" in the homepage hero is unverified** and needs confirming
      or cutting. It is deliberately not repeated on `/story`.
- [ ] **No capacity figures anywhere**, on purpose — see the note at the top of
      `/private-events`. A wrong capacity is the most expensive thing a
      restaurant site can publish. They belong on that page once confirmed.
- [ ] The footer's gift-cards link was removed rather than left pointing at a
      404. It goes back when there is a page behind it.
- [x] ~~Photography is licensed stock~~ — now the client's own, pulled from
      their gallery page. Two gaps remain, listed in `public/stock/CREDITS.md`:
      a full room with people in it, and a long table for private events.
- [ ] Review quotes are deliberately empty. They get copied verbatim with
      attribution and a link, or they do not appear. See
      `src/payload/collections/Reviews.ts`.
- [ ] Gift cards need the client's Stripe account.
- [ ] `NEXT_PUBLIC_MAPBOX_TOKEN` is unset; `/visit` renders a designed static
      street plate instead. That is a supported state, not a failure.

## Licence

Private client work. All photography belongs to the restaurant — provenance and
what was deliberately excluded in `public/stock/CREDITS.md`.
