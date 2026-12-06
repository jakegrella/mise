import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Groups } from './collections/Groups'
import { Concepts } from './collections/Concepts'
import { Locations } from './collections/Locations'
import { KnowledgeDocuments } from './collections/KnowledgeDocuments'
import { Assignments } from './collections/Assignments'
import { Departments } from './collections/Departments'
import { Positions } from './collections/Positions'
import { AdminGrants } from './collections/AdminGrants'
import { Media } from './collections/Media'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const corsOrigins = [
  process.env.PAYLOAD_CORS_ORIGINS,
  // Expo web / Metro defaults for local employee app
  'http://localhost:8081',
  'http://localhost:19006',
  'http://127.0.0.1:8081',
  'http://127.0.0.1:19006',
  process.env.NEXT_PUBLIC_SERVER_URL,
  process.env.EXPO_PUBLIC_WEB_ORIGIN,
]
  .flatMap((value) => (value ? value.split(',') : []))
  .map((value) => value.trim())
  .filter(Boolean)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  cors: corsOrigins,
  csrf: corsOrigins,
  collections: [
    Users,
    Groups,
    Concepts,
    Locations,
    KnowledgeDocuments,
    Assignments,
    Departments,
    Positions,
    AdminGrants,
    Media,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
