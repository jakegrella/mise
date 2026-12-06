import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminAdminGrants = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const AdminGrants: CollectionConfig = {
  slug: 'admin-grants',
  access: {
    read: isAdminOrSelf,
    create: isAdminAdminGrants,
    update: isAdminAdminGrants,
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
      required: true,
    },
    {
      name: 'scope',
      type: 'relationship',
      relationTo: ['groups', 'concepts', 'locations'],
      required: true,
    },
    {
      name: 'group', // every admin grant belongs directly to a group
      type: 'relationship',
      relationTo: 'groups',
      required: true,
    },
  ],
}
