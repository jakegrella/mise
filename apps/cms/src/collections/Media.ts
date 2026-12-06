import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: () => false, // TODO
  },
  admin: {
    hidden: ({ user }) =>
      // don't show collection to users with no admin grants
      user && user.adminGrants && user.adminGrants.docs && user.adminGrants.docs.length === 0,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}
