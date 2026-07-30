import { getPayload } from 'payload'
import config from '../../payload.config'
import { HOURS_SEED, OYSTERS_SEED, MENU_SEED } from './data'

/**
 * Idempotent seed for the spec build. Run with:  npm run seed
 *
 * Wipes and rewrites the oyster and menu collections so repeated runs
 * converge rather than duplicate. The admin user is created only if none
 * exists — re-running never resets a password you have already changed.
 */
const run = async () => {
  const payload = await getPayload({ config })

  /* --- Admin user ------------------------------------------------------- */
  const existingUsers = await payload.count({ collection: 'users' })
  if (existingUsers.totalDocs === 0) {
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@theadelaide.local'
    const password = process.env.SEED_ADMIN_PASSWORD || 'adelaide-spec-build'
    await payload.create({
      collection: 'users',
      data: { email, password, name: 'Spec Build Admin', role: 'admin' },
    })
    payload.logger.info(`Created admin user  ${email}  /  ${password}`)
  } else {
    payload.logger.info('Admin user already exists — left untouched.')
  }

  /* --- Hours ------------------------------------------------------------ */
  await payload.updateGlobal({ slug: 'hours', data: HOURS_SEED })
  payload.logger.info(`Hours set — ${HOURS_SEED.services.length} service windows.`)

  /* --- Homepage copy ---------------------------------------------------- */
  await payload.updateGlobal({
    slug: 'home',
    data: {
      thesis: 'We shuck. You sit. It gets loud.',
      thesisBody:
        'Six or seven varietals on ice, most of them pulled out of water within a day’s drive. Small plates that borrow from everywhere and apologise to nobody. A room that is louder at ten than it was at seven, on purpose.',
      roomCaption: 'Thursday, 9:40pm',
      rawBarIntro: 'Whatever came in today, on ice, until it runs out.',
      // Real, sourced aggregate — Restaurant Guru, checked July 2026.
      // Dated on purpose so a stale figure is visible on the page itself.
      rating: 4.5,
      reviewCount: 1722,
      ratingSource: 'Restaurant Guru',
      ratingSourceUrl: 'https://restaurantguru.com/Adelaide-Oyster-House-St-Johns',
      ratingCheckedOn: '2026-07-01T00:00:00.000Z',
    },
  })
  payload.logger.info('Homepage copy set.')

  /* --- Reviews: intentionally NOT seeded ---------------------------------
     Inventing customer quotes for a real, operating, named restaurant is
     fabricating testimonials attributed to real members of the public. The
     Proof section renders its honest empty state instead. See the Reviews
     collection for the full reasoning. */
  const reviewCount = await payload.count({ collection: 'reviews' })
  payload.logger.info(
    `Reviews left empty by design (${reviewCount.totalDocs} in database).`,
  )

  /* --- Oysters ---------------------------------------------------------- */
  const oldOysters = await payload.find({ collection: 'oysters', limit: 500 })
  for (const doc of oldOysters.docs) {
    await payload.delete({ collection: 'oysters', id: doc.id })
  }
  for (const oyster of OYSTERS_SEED) {
    await payload.create({ collection: 'oysters', data: { ...oyster } })
  }
  const onBoard = OYSTERS_SEED.filter((o) => o.available).length
  payload.logger.info(
    `Seeded ${OYSTERS_SEED.length} oysters — ${onBoard} on the board tonight.`,
  )

  /* --- Menu ------------------------------------------------------------- */
  const oldItems = await payload.find({ collection: 'menu-items', limit: 500 })
  for (const doc of oldItems.docs) {
    await payload.delete({ collection: 'menu-items', id: doc.id })
  }
  let order = 0
  for (const item of MENU_SEED) {
    await payload.create({
      collection: 'menu-items',
      data: { ...item, dietary: [...item.dietary], available: true, sortOrder: (order += 10) },
    })
  }
  payload.logger.info(`Seeded ${MENU_SEED.length} menu items.`)

  payload.logger.info('')
  payload.logger.info('SEED DATA IS RECONSTRUCTED — see src/payload/seed/data.ts.')
  payload.logger.info('Prices are invented. Hours are from aggregators, not the restaurant.')
  payload.logger.info('The Newfoundland oyster farm name is a placeholder.')
}

/* Top-level await, not `void run()`. The Payload CLI evaluates this module and
   exits without awaiting floating promises — a fire-and-forget call here exits
   0 having written nothing at all, which looks exactly like success. */
await run()
process.exit(0)
