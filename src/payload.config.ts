import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

import { Users } from './payload/collections/Users'
import { Media } from './payload/collections/Media'
import { Oysters } from './payload/collections/Oysters'
import { MenuItems } from './payload/collections/MenuItems'
import { Events } from './payload/collections/Events'
import { Reviews } from './payload/collections/Reviews'
import { Leads } from './payload/collections/Leads'
import { Subscribers } from './payload/collections/Subscribers'
import { Hours, VENUE_TIMEZONE } from './payload/globals/Hours'
import { Home } from './payload/globals/Home'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: '· The Adelaide',
    },
  },

  collections: [Oysters, MenuItems, Events, Reviews, Leads, Subscribers, Media, Users],
  globals: [Home, Hours],

  editor: lexicalEditor(),

  /* SQLite for the spec build — zero infrastructure, and the schemas are
     adapter-agnostic. Production swaps this single call for
     postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI } })
     against Neon. No collection or field definition changes. */
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URI || 'file:./adelaide.db' },
  }),

  sharp,

  secret: process.env.PAYLOAD_SECRET || '',

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  /* Surfaced to the front end so the "Open now" logic and schema.org output
     both read the venue timezone from one place. St. John's is UTC-3:30/-2:30
     and resolving it against the visitor's clock is the classic failure. */
  custom: {
    venueTimezone: VENUE_TIMEZONE,
  },

  cors: [process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'],
})
