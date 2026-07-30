import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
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

const DATABASE_URI = process.env.DATABASE_URI ?? ''

/* Deliberately startsWith rather than a regex. The obvious pattern here ends
   in `://`, and a regex literal containing `//` terminates early and turns the
   rest of the line into a comment — leaving a truthy RegExp object behind and
   silently forcing Postgres everywhere, including local dev. */
const isPostgres =
  DATABASE_URI.startsWith('postgres://') || DATABASE_URI.startsWith('postgresql://')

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

  /* The adapter is chosen by the shape of DATABASE_URI, not by a code change.

     SQLite is right for local work — zero infrastructure, the file is in the
     project, and the schemas are adapter-agnostic.

     SQLite is NOT deployable to Vercel. Serverless filesystems are ephemeral
     and read-only: a committed .db would not survive ISR revalidation, and
     every form write would fail. So any DATABASE_URI that looks like Postgres
     switches adapters automatically, which means the deploy needs an
     environment variable rather than an edit to this file. */
  db: isPostgres
    ? postgresAdapter({ pool: { connectionString: DATABASE_URI } })
    : sqliteAdapter({ client: { url: DATABASE_URI || 'file:./adelaide.db' } }),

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
