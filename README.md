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

**Database.** SQLite for the spec build. Production swaps one adapter call in
`src/payload.config.ts` for `postgresAdapter`; no collection or field changes.

**Hours.** `src/lib/hours.ts` resolves everything against `America/St_Johns`,
which is UTC-3:30 in winter and UTC-2:30 on daylight time. It also handles
services running past midnight and holiday exceptions. Covered by tests —
`npm run test` — because a half-hour offset is wrong in a way that does not look
like a bug.

## Design system

Palette **Bone & Persimmon**, typography **Fraunces + Instrument Sans**, both
open-source. `/specimen` computes every contrast ratio live from the tokens, so
a palette edit that breaks accessibility fails visibly on reload.

Three rules the system enforces:

1. Nothing you read sits below 15px. 13px exists for short labels only.
2. The display face never sets UI — no nav, buttons, labels or form fields.
3. No text below 4.5:1 anywhere. `--color-hairline` is barred from text and
   `/specimen` asserts it rather than labelling it.

## Before this goes live

Content in the repository is **reconstructed**, not supplied by the restaurant.
All of it needs replacing:

- [x] ~~Hours~~ — now real, from the business Google profile: seven days, noon to midnight.
- [x] ~~Rating~~ — now real: 4.5 across 886 Google reviews, sourced and dated.
- [ ] **Menu prices are invented.** Plausible for St. John's, entirely fabricated.
- [ ] **The Newfoundland oyster farm name is a placeholder.**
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
