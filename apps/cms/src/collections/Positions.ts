import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminPositions = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const Positions: CollectionConfig = {
  slug: 'positions',
  access: {
    read: isAdminOrSelf,
    create: isAdminPositions,
    update: isAdminPositions,
    delete: () => false, // TODO
  },
  admin: {
    useAsTitle: 'name',
    hidden: ({ user }) =>
      // don't show collection to users with no admin grants
      user && user.adminGrants && user.adminGrants.docs && user.adminGrants.docs.length === 0,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'departments',
      type: 'relationship',
      relationTo: 'departments',
      hasMany: true, // a position can belong to multiple departments
      required: false, // a position does not need to belong to a department
    },
  ],
}
