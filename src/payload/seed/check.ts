import { getPayload } from 'payload'
import config from '../../payload.config'

/**
 * Read-only integrity check. Run with:  npm run check
 *
 * Confirms the collections a public visitor must never be able to read are
 * populated and reachable through the LOCAL API only. The REST equivalents
 * return 403 by design — see the access rules on Leads and Subscribers.
 */
const payload = await getPayload({ config })

const counts = await Promise.all(
  (['oysters', 'menu-items', 'reviews', 'leads', 'subscribers', 'events'] as const).map(
    async (collection) => {
      const res = await payload.count({ collection })
      return `${collection.padEnd(12)} ${res.totalDocs}`
    },
  ),
)

payload.logger.info('Collection counts:')
counts.forEach((c) => payload.logger.info('  ' + c))

const subs = await payload.find({ collection: 'subscribers', limit: 5 })
subs.docs.forEach((d) => payload.logger.info(`  subscriber: ${d.email} (${d.status}, ${d.source})`))

process.exit(0)
